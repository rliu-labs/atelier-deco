// Test automatique : check-list de chantier (ordre des étapes, travaux, étapes perso, progression, déménagement).
// Lancer depuis la racine du dépôt : node tests/check-list-chantier.mjs  (Playwright + Chromium requis)
import { createRequire } from 'node:module';
const { chromium } = createRequire(import.meta.url)('playwright');
import http from 'node:http';
import { readFile } from 'node:fs/promises';
import { extname, join, normalize } from 'node:path';

const ROOT = process.cwd(), TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.svg': 'image/svg+xml', '.png': 'image/png', '.webmanifest': 'application/manifest+json', '.woff2': 'font/woff2' };
const srv = http.createServer(async (q, r) => { try { const f = join(ROOT, normalize(decodeURIComponent(new URL(q.url, 'http://x').pathname)).replace(/^\/+/, '') || 'index.html'); r.writeHead(200, { 'content-type': TYPES[extname(f)] || 'application/octet-stream' }); r.end(await readFile(f)); } catch { r.writeHead(404); r.end(); } });
await new Promise(ok => srv.listen(0, '127.0.0.1', ok));
const URL0 = `http://127.0.0.1:${srv.address().port}/index.html`;

let fails = 0; const ok = (c, m) => { console.log((c ? '✔ ' : '✘ ') + m); if (!c) fails++; };
const browser = await chromium.launch();
const ctx = await browser.newContext({ viewport: { width: 412, height: 915 }, deviceScaleFactor: 1, isMobile: true, hasTouch: true });
const page = await ctx.newPage(); const errs = []; page.on('pageerror', e => errs.push(e.message));
await page.goto(URL0); await page.waitForSelector('#planBox [data-item]');
const card = page.locator('#chantierCard');
const keys = () => page.evaluate(() => __deco.chantier().map(s => s.k));
const prog = () => page.evaluate(() => __deco.chProgress(__deco.room()));
const tab = async () => { await page.locator('nav [data-go="courses"]').tap(); await page.waitForTimeout(200); };

await tab();
ok((await card.locator('h2').innerText()).startsWith('Check-list de chantier'), 'la check-list est dans l\'onglet Courses');

// 1. murs peints en 3D + travaux cochés : l'ordre suit vider → protéger → réparer → poncer → sous-couche → peinture → sol → plinthes → luminaires → meubles → déco
await page.evaluate(() => { const r = __deco.room(); r.paint = { all: '#a3b1a0', walls: [] }; r.lamps = [{ id: 'l1', type: 'suspension', x: 190, y: 160, z: null, lm: 600, k: 2700, on: true }, { id: 'l2', type: 'chevet', x: 60, y: 160, z: null, lm: 300, k: 2700, on: true }]; __deco.save(); });
await tab();
if (await card.locator('details').getAttribute('open') === null) await card.locator('details summary').tap();
await card.locator('[data-chw="primer"]').check(); await card.locator('[data-chw="ceil"]').check();
await card.locator('[data-chsol]').selectOption('stratifie');
let k = await keys();
const order = ['prep-room', 'prep-tape', 'prep-repair', 'prep-walls', 'prep-primer', 'paint-ceil', 'paint-1', 'paint-2', 'sol-prep', 'sol-pose', 'plinthes', 'lum', 'place', 'deco', 'end'];
ok(order.every(x => k.includes(x)), 'toutes les étapes attendues sont là : ' + order.filter(x => !k.includes(x)).join(', '));
ok(order.every((x, i) => i === 0 || k.indexOf(order[i - 1]) < k.indexOf(x)), 'étapes dans le bon ordre : ' + k.join(' → '));
ok(k.includes('buy-paint') && k.includes('buy-sol'), 'achats : peinture et sol');
const txt = await card.innerText();
ok(/Parquet flottant ou stratifié : 13,5 m²/.test(txt), 'quantité de sol calculée depuis le plan (12,2 m² + 10 %)');
ok(txt.includes('Reposer les plinthes') && /suspension \(600 lm, 2700 K\)/.test(txt), 'plinthes à reposer et suspension de la vue 3D reprises');
await card.locator('[data-chpl]').selectOption('poser');
ok((await card.innerText()).includes('Poser les plinthes neuves'), 'plinthes neuves au choix');

// 2. cocher : progression et « à faire ensuite »
let p0 = await prog();
await card.locator('[data-chk="prep-room"]').check(); await card.locator('[data-chk="prep-tape"]').check();
let p1 = await prog();
ok(p1.d === p0.d + 2 && p1.pc > p0.pc, `progression : ${p0.d}/${p0.n} → ${p1.d}/${p1.n} (${p1.pc} %)`);
ok((await card.innerText()).includes('Ensuite : Acheter la peinture et le matériel'), 'prochaine étape indiquée');
ok((await card.locator('h3', { hasText: 'Préparation' }).innerText()).includes('2/4'), 'avancement par phase (Préparation 2/4)');

// 3. étapes personnalisables : ajouter, cocher, supprimer ; retirer puis rétablir une étape
await card.locator('[data-chnew]').fill('Changer les prises');
await card.locator('[data-chnewph]').selectOption('Finitions'); await card.locator('[data-chnewh]').fill('1.5');
await card.locator('[data-chadd]').tap(); await page.waitForTimeout(150);
k = await keys(); const ck = k.find(x => x.startsWith('c-'));
ok(ck && k.indexOf(ck) > k.indexOf('lum') && k.indexOf(ck) < k.indexOf('place'), 'étape ajoutée à la fin de la phase Finitions');
await card.locator(`[data-chk="${ck}"]`).check();
ok((await prog()).d === p1.d + 1, 'étape ajoutée cochable et comptée');
await card.locator('[data-chhide="prep-primer"]').tap(); await page.waitForTimeout(150);
ok(!(await keys()).includes('prep-primer') && (await card.innerText()).includes('Rétablir « Passer la sous-couche »'), 'étape retirée, proposée au rétablissement');
await card.locator('[data-chshow="prep-primer"]').tap(); await page.waitForTimeout(150);
ok((await keys()).includes('prep-primer'), 'étape rétablie');

// 4. plan de déménagement : disposition actuelle → scénario actif
await page.evaluate(() => { const r = __deco.room(); const cur = r.scens.find(s => s.id === r.scen); r.scens.unshift({ id: 'avant', name: 'Avant travaux', items: cur.items.map(i => ({ ...i, x: i.name === 'Commode' ? 60 : i.x })) }); __deco.save(); });
await tab();
await card.locator('[data-chfrom]').selectOption('avant');
const placeTxt = await card.locator('.item', { has: page.locator('[data-chk="place"]') }).innerText();
ok(/De « Avant travaux » à .*1 meuble à déplacer/.test(placeTxt) && placeTxt.includes('Déplacer Commode'), 'étape « Placer les meubles » reprend le plan de déménagement');
await card.locator('[data-chmove]').tap(); await page.waitForTimeout(200);
ok(await page.locator('#modal h3', { hasText: 'Plan de déménagement' }).isVisible() && await page.locator('#mvFrom').inputValue() === 'avant', 'bouton : ouvre le plan de déménagement depuis « Avant travaux »');
await page.locator('#modal [data-close]').tap();

// 5. tout est gardé après rechargement
await page.waitForTimeout(600); await page.reload(); await page.waitForFunction(() => window.__deco && __deco.state()); await tab();
const st = await page.evaluate(() => __deco.room().chantier);
ok(st.works.sol === 'stratifie' && st.works.pl === 'poser' && st.custom.length === 1 && st.done['prep-room'] && st.from === 'avant', 'après rechargement : travaux, étapes ajoutées, cases et départ conservés');
await card.locator(`[data-chdel="${ck.slice(2)}"]`).tap(); await page.waitForTimeout(150);
ok(!(await keys()).includes(ck), 'étape ajoutée supprimée');
await card.scrollIntoViewIfNeeded(); await card.screenshot({ path: 'tests/check-list-412.png' });

ok(errs.length === 0, 'aucune erreur JavaScript' + (errs.length ? ' : ' + errs.join(' | ') : ''));
await browser.close(); srv.close();
console.log(fails ? `\n${fails} échec(s)` : '\nTous les tests passent'); process.exit(fails ? 1 : 0);
