// Test automatique : réagencer une pièce déjà meublée (inventaire, contraintes, petit budget, déplacement pas à pas, avant / après).
// Lancer depuis la racine du dépôt : node tests/reagencer.mjs [dossier de captures]  (Playwright + Chromium requis)
import { createRequire } from 'node:module';
const { chromium } = createRequire(import.meta.url)('playwright');
import http from 'node:http';
import { readFile } from 'node:fs/promises';
import { extname, join, normalize } from 'node:path';

const ROOT = process.cwd(), TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.svg': 'image/svg+xml', '.png': 'image/png', '.webmanifest': 'application/manifest+json', '.woff2': 'font/woff2' };
const srv = http.createServer(async (q, r) => { try { const f = join(ROOT, normalize(decodeURIComponent(new URL(q.url, 'http://x').pathname)).replace(/^\/+/, '') || 'index.html'); r.writeHead(200, { 'content-type': TYPES[extname(f)] || 'application/octet-stream' }); r.end(await readFile(f)); } catch { r.writeHead(404); r.end(); } });
await new Promise(ok => srv.listen(0, '127.0.0.1', ok));
let fails = 0; const ok = (c, m) => { console.log((c ? '✔ ' : '✘ ') + m); if (!c) fails++; };
const browser = await chromium.launch();
const page = await (await browser.newContext({ viewport: { width: 412, height: 915 }, isMobile: true, hasTouch: true, deviceScaleFactor: 1 })).newPage();
const errs = []; page.on('pageerror', e => errs.push(e.message));
const SHOT = process.argv[2];
await page.goto(`http://127.0.0.1:${srv.address().port}/index.html`); await page.click('#planNav [data-psec="meubler"]'); await page.waitForSelector('#reagCard h3');

// Chambre d'exemple : on ajoute une armoire et un chevet pour avoir des meubles à réagencer
await page.evaluate(() => { const r = __deco.room(); r.items.push({ id: 'arm', name: 'Armoire', w: 120, d: 60, h: 200, x: 250, y: 290, rot: 0 }, { id: 'chv', name: 'Chevet', w: 45, d: 40, h: 55, x: 200, y: 130, rot: 0 }); __deco.save(); __deco.drawPlan(); });
await page.click('[data-rg="start"]'); await page.waitForTimeout(300);
let st = await page.evaluate(() => { const r = __deco.room(); return { n: r.scens.length, base: r.reag.base, after: r.reag.after, cur: r.scen, names: r.scens.map(s => s.name) }; });
ok(st.n === 2 && st.base && st.after && st.cur === st.after, `« Avant » figé et « Après » actif (${st.names.join(', ')})`);
ok(await page.locator('#reagCard [data-rgdec]').count() === 4, 'inventaire : 4 meubles existants');

// Décisions : vendre le chevet, garder le lit, l'armoire fixe
const key = await page.evaluate(() => { const r = __deco.room(), b = r.scens.find(s => s.id === r.reag.base); return Object.fromEntries(b.items.map(i => [i.name, i.key || i.id])); });
await page.selectOption(`[data-rgdec="${key.Chevet}"]`, 'vendre');
await page.fill(`[data-rgprice="${key.Chevet}"]`, '25'); await page.dispatchEvent(`[data-rgprice="${key.Chevet}"]`, 'change');
await page.check(`[data-rgfix="${key.Armoire}"]`);
await page.click('[data-rg="apply"]'); await page.waitForTimeout(200);
st = await page.evaluate(() => __deco.room().items.map(i => i.name));
ok(!st.includes('Chevet') && st.includes('Lit'), 'appliquer : le chevet à vendre est retiré de « Après »');
ok(/25 €/.test(await page.textContent('#reagCard')), 'ventes estimées affichées');
ok(/Meubles qui partent, ne pas les représenter : Chevet/.test(await page.evaluate(() => __deco.buildPrompt())), 'prompt Gemini : meubles qui partent');

// Contraintes et zone à dégager
await page.click('#reagCard details[data-rgsec="cons"] summary');
const cons = await page.evaluate(() => __deco.rg.cons());
ok(cons.some(c => /Porte du mur C/.test(c.t)) && cons.some(c => /Radiateur/.test(c.t)) && cons.some(c => /Prise/.test(c.t)) && cons.some(c => /Armoire est fixe/.test(c.t)), 'contraintes : porte, radiateur, prise, meuble fixe');
await page.selectOption('[data-rgzp]', 'Devant le placard'); await page.click('[data-rg="zadd"]'); await page.waitForTimeout(200);
const zid = await page.evaluate(() => __deco.room().reag.zones[0].id);
await page.selectOption(`[data-rgz="${zid}"][data-k="wall"]`, '2');
await page.fill(`[data-rgz="${zid}"][data-k="offset"]`, '80'); await page.dispatchEvent(`[data-rgz="${zid}"][data-k="offset"]`, 'change');
await page.waitForTimeout(300);
ok(await page.locator('#planBox svg [data-rgzone]').count() === 1, 'zone hachurée sur le plan');
const zc = await page.evaluate(() => __deco.rg.cons().find(c => c.zone));
ok(zc && !zc.ok && /Armoire/.test(zc.t), `zone occupée par l'armoire détectée : ${zc && zc.t}`);
ok(await page.evaluate(() => __deco.room().items.length && document.querySelector('#checks').textContent.includes('zone à dégager')), 'blocage signalé par le vérificateur');
await page.fill(`[data-rgz="${zid}"][data-k="offset"]`, '20'); await page.dispatchEvent(`[data-rgz="${zid}"][data-k="offset"]`, 'change'); await page.fill(`[data-rgz="${zid}"][data-k="width"]`, '30'); await page.dispatchEvent(`[data-rgz="${zid}"][data-k="width"]`, 'change');

// Petit budget : propositions sans achat
await page.click('#reagCard details[data-rgsec="bud"] summary');
await page.check('[data-rgpetit]'); await page.waitForTimeout(200);
await page.evaluate(() => { const r = __deco.room(), l = r.items.find(i => i.name === 'Lit'); l.x = 190; l.y = 160; l.rot = 0; __deco.save(); __deco.drawPlan(); });
const t0 = Date.now(); await page.click('[data-rg="propose"]'); await page.waitForSelector('#rgProps .res, #rgProps .msg', { timeout: 20000 });
const props = await page.evaluate(() => __deco.rg.propose());
ok(props.list.length >= 1 && props.list[0].sc.s < props.cur.s, `propositions sans achat (${props.list.length}, ${Date.now() - t0} ms) : score ${Math.round(props.cur.s)} → ${Math.round(props.list[0]?.sc.s)}`);
const fixedOk = await page.evaluate(() => { const r = __deco.room(), a = r.items.find(i => i.name === 'Armoire'); return __deco.rg.propose().list.every(p => { const b = p.items.find(i => i.name === 'Armoire'); return b.x === a.x && b.y === a.y && b.rot === a.rot; }); });
ok(fixedOk, "l'armoire fixe ne bouge dans aucune proposition");
ok(/PETIT BUDGET/.test(await page.evaluate(() => __deco.buildPrompt())), 'prompt Gemini : petit budget');
if (SHOT) await page.locator('#reagCard').screenshot({ path: `${SHOT}/reagencer-petit-budget.png` });
await page.click('[data-rg="useprop"][data-i="0"]'); await page.waitForTimeout(300);
st = await page.evaluate(() => { const r = __deco.room(); return { name: r.scens.find(s => s.id === r.scen).name, after: r.reag.after === r.scen }; });
ok(/Sans achat/.test(st.name) && st.after, `proposition essayée : « ${st.name} » devient « Après »`);

// Déplacement pas à pas
const P = await page.evaluate(() => { const r = __deco.room(), x = __deco.rg.plan(r.reag.base, r.reag.after); return { k: x.steps.map(s => s.k), kg: x.steps.map(s => s.kg), rt: x.steps.map(s => s.rt && s.rt.ok), heavy: x.heavy }; });
ok(P.k.includes('out') && P.k.includes('move'), `étapes : ${P.k.join(', ')}`);
ok(P.kg.every(k => k > 0) && P.heavy >= 1, `poids estimés ${P.kg.join(', ')} kg, ${P.heavy} lourd(s)`);
ok(P.rt.every(x => x === true || x === null || x === false), `chemins vérifiés : ${P.rt.join(', ')}`);
await page.click('#reagCard [data-rg="move"]'); await page.waitForSelector('#modalBody .rgstep');
ok(await page.locator('#modalBody .rgstep svg').count() === P.k.filter(k => k !== 'conf').length, 'un plan par étape');
await page.locator('#modalBody [data-rgdone]').first().check();
if (SHOT) await page.locator('#modalBody').screenshot({ path: `${SHOT}/reagencer-deplacement.png` });
await page.click('#modalBody [data-close]');

// Avant / après
await page.click('#reagCard [data-rg="ba"]'); await page.waitForSelector('#rgBa');
ok(await page.locator('#rgBa svg').count() === 2 && await page.locator('.rgtab tr').count() >= 5, 'avant / après : deux plans et le tableau');
await page.fill('#rgBaR', '20'); await page.dispatchEvent('#rgBaR', 'input');
ok(/20%/.test(await page.getAttribute('#rgBa .rgtop', 'style')), 'curseur avant / après');
if (SHOT) await page.locator('#modalBody').screenshot({ path: `${SHOT}/reagencer-avant-apres.png` });
await page.click('#modalBody [data-rg="show"]'); await page.waitForTimeout(200);
st = await page.evaluate(() => { const r = __deco.room(); return r.scen === r.reag.base; });
ok(st, '« Voir Avant sur le plan » active le scénario d\'origine');

// Conservation après rechargement
await page.waitForTimeout(600); await page.reload(); await page.waitForSelector('#reagCard h3'); await page.waitForTimeout(300);
st = await page.evaluate(() => { const r = __deco.room(), o = r.reag; return { z: o.zones.length, fix: o.fix.length, petit: o.petit, dec: Object.values(o.dec).some(d => d.st === 'vendre' && d.price === 25), done: o.done.length }; });
ok(st.z === 1 && st.fix === 1 && st.petit && st.dec && st.done === 1, `réglages conservés après rechargement ${JSON.stringify(st)}`);

ok(!errs.length, 'aucune erreur JavaScript' + (errs.length ? ' : ' + errs.join(' | ') : ''));
await browser.close(); srv.close(); process.exit(fails ? 1 : 0);
