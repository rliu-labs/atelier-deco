// Test automatique : plan d'éclairage (lumens, emplacements, prises, envoi vers la 3D et les courses).
// Lancer depuis la racine du dépôt : node tests/eclairage.mjs  (Playwright + Chromium requis)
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
const page = await (await browser.newContext({ viewport: { width: 412, height: 915 }, isMobile: true, hasTouch: true })).newPage();
const errs = []; page.on('pageerror', e => errs.push(e.message));
await page.goto(`http://127.0.0.1:${srv.address().port}/index.html`); await page.click('#planNav [data-psec="eclairer"]'); await page.waitForSelector('#lightCard h3');

// Chambre d'exemple (12,2 m², lit contre le mur D, une prise sur le mur B)
let P = await page.evaluate(() => { const x = __deco.lpPlan(); return { target: x.target, tot: x.tot, types: x.L.map(l => l.t), newSoc: x.soc.filter(s => !s.ex).length, fil: x.fil.length, need: x.norm.need }; });
ok(P.target > 2500 && P.target < 4500, `chambre : objectif ${P.target} lm`);
ok(Math.abs(P.tot - P.target) <= P.target * .1, `chambre : proposition ${P.tot} lm proche de l'objectif`);
ok(P.types.includes('plafonnier') && P.types.includes('chevet'), 'chambre : plafonnier et lampe de chevet proposés');
ok(P.types.includes('applique') && P.fil === 1, 'chambre : côté du lit contre le mur → applique avec sortie de câble');
ok(P.newSoc >= 1 && P.need === 3, 'chambre : prise à créer et repère de 3 prises');

await page.click('[data-lpshow]'); await page.waitForTimeout(200);
ok(await page.locator('#planBox svg [data-lp]').count() === 1, 'affichage des luminaires sur le plan');

// Le niveau « Lumineux » relève l'objectif
await page.selectOption('[data-lplvl]', 'fort');
const t2 = await page.evaluate(() => __deco.lpPlan().target);
ok(t2 > P.target, `ambiance lumineuse : ${t2} lm > ${P.target} lm`);
await page.selectOption('[data-lplvl]', 'standard');

// Spots au lieu du plafonnier
await page.selectOption('[data-lpmain]', 'spots');
ok(await page.evaluate(() => __deco.lpPlan().L.filter(l => l.t === 'spots').length >= 2), 'spots encastrés répartis');
await page.selectOption('[data-lpmain]', 'auto');

// Envoi vers la 3D et les courses
await page.click('[data-lp3d]');
ok(await page.evaluate(() => __deco.room().lamps.length >= 3), 'lampes placées dans la 3D');
await page.click('[data-lpshop]');
ok(await page.evaluate(() => __deco.room().shop.some(s => /Plafonnier/.test(s.name))), 'luminaires ajoutés aux courses');

// Salon avec canapé, télé, table et bureau
const Q = await page.evaluate(() => { const r = __deco.room(); r.type = 'Salon'; r.walls = [600, 420, 600, 420].map(len => ({ len, turn: 90, label: '' }));
  r.items = [{ id: 's1', name: 'Canapé', w: 220, d: 90, h: 80, x: 300, y: 360, rot: 180 }, { id: 't1', name: 'Meuble TV', w: 160, d: 40, h: 50, x: 300, y: 22, rot: 0 }, { id: 't2', name: 'Table à manger', w: 160, d: 90, h: 75, x: 500, y: 200, rot: 90 }, { id: 'd1', name: 'Bureau', w: 120, d: 60, h: 75, x: 60, y: 200, rot: 90 }];
  const x = __deco.lpPlan(); return { types: x.L.map(l => l.t), need: x.norm.need }; });
ok(['lampadaire', 'bureau', 'bandeau', 'suspension'].every(t => Q.types.includes(t)), 'salon : lampadaire, lampe de bureau, bandeau TV et suspension');
ok(Q.need === 7, 'salon de 25 m² : 7 prises conseillées');
ok(!errs.length, 'aucune erreur JavaScript' + (errs.length ? ' : ' + errs.join(' | ') : ''));
await browser.close(); srv.close();
console.log(fails ? `${fails} échec(s)` : 'Tous les tests passent'); process.exit(fails ? 1 : 0);
