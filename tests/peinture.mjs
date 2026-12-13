// Test automatique : estimation de peinture (surfaces, litres, pots, coût, courses).
// Lancer depuis la racine du dépôt : node tests/peinture.mjs  (Playwright + Chromium requis)
import { createRequire } from 'node:module';
const { chromium } = createRequire(import.meta.url)('playwright'); // require() trouve aussi un Playwright installé globalement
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

// Combinaison de pots la moins chère
const pots = (...a) => page.evaluate(a => __deco.pePots(...a), a);
let p = await pots(11, 10, 79, 2.5, 29); ok(p.nb === 1 && p.ns === 1 && p.cost === 108, '11 L → 1 × 10 L + 1 × 2,5 L (108 €)');
p = await pots(8, 10, 79, 2.5, 29); ok(p.nb === 1 && p.ns === 0, '8 L → un grand pot plutôt que 4 petits (79 € < 116 €)');
p = await pots(4, 10, 79, 2.5, 29); ok(p.nb === 0 && p.ns === 2 && p.cost === 58, '4 L → 2 petits pots (58 €)');
p = await pots(12, 10, 79, 0, 0); ok(p.nb === 2 && p.ns === 0, 'sans petit pot : 12 L → 2 grands pots');

// Pièce de test : 400 × 300, hauteur 250, une porte 83 × 204 et une fenêtre 120 × 135
await page.evaluate(() => { const r = __deco.room(); r.walls = [{ len: 400, turn: 90, label: '' }, { len: 300, turn: 90, label: '' }, { len: 400, turn: 90, label: '' }, { len: 300, turn: 90, label: '' }]; r.height = 250;
  r.ops = [{ id: 'p1', type: 'porte', wall: 0, offset: 20, width: 83, height: 204 }, { id: 'f1', type: 'fenetre', wall: 2, offset: 100, width: 120, height: 135, sill: 90 }]; r.paint = { all: '', walls: [] }; r.peinture = {}; r.shop = []; __deco.save(); });
await page.click('nav [data-go="courses"]'); await page.waitForSelector('#peintCard h2');
let R = await page.evaluate(() => __deco.peinture());
const net = 14 * 2.5 - 0.83 * 2.04 - 1.2 * 1.35; // 31,6868 m²
ok(Math.abs(R.tot.a - net) < 1e-6, `surface nette des murs ${R.tot.a.toFixed(2)} m² (portes et fenêtres déduites)`);
ok(Math.abs(R.tot.need - net * 2 / 10 * 1.1) < 1e-6, `litres : 2 couches, 10 m²/L, 10 % de perte = ${R.tot.need.toFixed(2)} L`);
ok(R.g[0].pots.nb === 1 && R.g[0].pots.ns === 0 && R.tot.cost === 79, '7 L → 1 pot de 10 L, 79 € (moins cher que 3 petits)');
ok((await page.textContent('#peintCard')).includes('79 €'), 'coût affiché');

// Réglages : 3 couches, rendement 12, plafond
await page.fill('[data-pe="p.couches"]', '3'); await page.dispatchEvent('[data-pe="p.couches"]', 'change');
await page.fill('[data-pe="q.rend"]', '12'); await page.dispatchEvent('[data-pe="q.rend"]', 'change');
R = await page.evaluate(() => __deco.peinture());
ok(Math.abs(R.tot.need - net * 3 / 12 * 1.1) < 1e-6, 'couches et rendement pris en compte');
await page.click('[data-peplaf]'); R = await page.evaluate(() => __deco.peinture());
const pl = R.g.find(g => g.plaf); ok(pl && Math.abs(pl.a - 12) < 1e-6 && pl.c === 2, 'plafond 12 m² ajouté en 2 couches');
// Exclure le mur A
await page.click('[data-pewall="0"]'); R = await page.evaluate(() => __deco.peinture());
ok(R.g[0].walls.join() === '1,2,3', 'mur A exclu');
// Couleurs essayées en 3D → une ligne par teinte
await page.evaluate(() => { const r = __deco.room(); r.paint = { all: '#f3efe6', walls: ['', '#a3b1a0', '', ''] }; __deco.save(); });
await page.click('[data-pewall="0"]'); R = await page.evaluate(() => __deco.peinture());
ok(R.g.filter(g => !g.plaf).length === 2, 'une ligne par couleur de mur');
// Courses
await page.click('[data-peshop]'); const shop = await page.evaluate(() => __deco.room().shop);
ok(shop.length >= 3 && shop.every(s => /^Peinture/.test(s.name) && s.qty > 0 && s.price > 0), `${shop.length} lignes de peinture ajoutées aux courses`);
// Conservation après rechargement
await page.waitForTimeout(500); await page.reload(); await page.waitForFunction(() => window.__deco && __deco.state());
const kept = await page.evaluate(() => { const r = __deco.room(); return [r.peinture.couches, r.peinture.plafond, __deco.state().profile.peinture.rend]; });
ok(kept.join() === '3,true,12', 'réglages gardés après rechargement');
await page.click('nav [data-go="courses"]'); await page.waitForSelector('#peintCard h2');
await page.locator('#peintCard').screenshot({ path: '/tmp/peinture.png' });
ok(!errs.length, 'aucune erreur JavaScript' + (errs.length ? ' : ' + errs.join(' | ') : ''));
await browser.close(); srv.close(); process.exit(fails ? 1 : 0);
