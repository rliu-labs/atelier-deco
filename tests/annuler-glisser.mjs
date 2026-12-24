// Test automatique : glisser-déposer des meubles au doigt et annuler / rétablir.
// Lancer depuis la racine du dépôt : node tests/annuler-glisser.mjs  (Playwright + Chromium requis)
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
const cdp = await ctx.newCDPSession(page);
const touch = (type, pts) => cdp.send('Input.dispatchTouchEvent', { type, touchPoints: pts.map(([x, y], id) => ({ x, y, id })) });
async function swipe(x, y, dx, dy, steps = 12) { await touch('touchStart', [[x, y]]); for (let i = 1; i <= steps; i++) { await touch('touchMove', [[x + dx * i / steps, y + dy * i / steps]]); await page.waitForTimeout(16); } await touch('touchEnd', []); await page.waitForTimeout(400); }
const items = () => page.evaluate(() => __deco.room().items.map(i => ({ id: i.id, name: i.name, x: i.x, y: i.y })));
async function center(name) { const id = (await items()).find(i => i.name === name).id; const b = await page.locator(`#planBox [data-item="${id}"] path`).first().boundingBox(); return [b.x + b.width / 2, b.y + b.height / 2]; }
const pxPerCm = await page.evaluate(() => { const s = document.querySelector('#planBox svg'); return s.getBoundingClientRect().width / s.viewBox.baseVal.width; });

await page.locator('#sheet').scrollIntoViewIfNeeded();
const before = await items(); const com0 = before.find(i => i.name === 'Commode');
ok(await page.locator('#undoBtn').isDisabled(), 'Annuler grisé au démarrage');

// 1. un simple appui sélectionne sans déplacer
let [cx, cy] = await center('Commode');
await touch('touchStart', [[cx, cy]]); await touch('touchMove', [[cx + 2, cy + 1]]); await touch('touchEnd', []); await page.waitForTimeout(400);
let c1 = (await items()).find(i => i.name === 'Commode');
ok(c1.x === com0.x && c1.y === com0.y, 'appui court : la commode ne bouge pas');
ok((await page.locator('#selBar').innerText()).includes('Commode sélectionné'), 'appui court : la commode est sélectionnée');
ok(await page.locator('#undoBtn').isDisabled(), 'appui court : rien à annuler');

// 2. glisser au doigt de 100 px vers la gauche
[cx, cy] = await center('Commode');
await swipe(cx, cy, -100, 0);
c1 = (await items()).find(i => i.name === 'Commode');
const exp = Math.round((com0.x - 100 / pxPerCm) / 5) * 5;
ok(Math.abs(c1.x - exp) <= 5 && c1.y === com0.y, `glisser : x ${com0.x} → ${c1.x} cm (attendu ≈ ${exp}), y inchangé`);
ok(c1.x % 5 === 0, 'glisser : calé sur le pas de 5 cm');
await page.screenshot({ path: 'tests/apres-glisser.png' });

// 3. glisser loin hors de la pièce : le meuble reste dans l'emprise
[cx, cy] = await center('Lit');
await swipe(cx, cy, 0, 600, 20);
const lit = (await items()).find(i => i.name === 'Lit');
ok(lit.y + 160 / 2 <= 320 && lit.y + 160 / 2 >= 315, `vers le mur : le lit s'arrête contre le mur (bord à ${lit.y + 80} cm, mur à 320)`);

// 4. annuler deux fois, puis rétablir
ok(await page.locator('#undoBtn').isEnabled(), 'Annuler actif après un déplacement');
await page.locator('#undoBtn').tap(); await page.waitForTimeout(400);
ok((await items()).find(i => i.name === 'Lit').y === before.find(i => i.name === 'Lit').y, 'annuler : le lit revient');
await page.locator('#undoBtn').tap(); await page.waitForTimeout(400);
ok((await items()).find(i => i.name === 'Commode').x === com0.x, 'annuler : la commode revient');
ok(await page.locator('#undoBtn').isDisabled(), 'Annuler grisé en bout de pile');
await page.locator('#redoBtn').tap(); await page.waitForTimeout(400);
ok((await items()).find(i => i.name === 'Commode').x === c1.x, 'rétablir : la commode reprend sa place');

// 5. une saisie dans un formulaire s'annule aussi, et une nouvelle modification vide « rétablir »
await page.evaluate(() => { __deco.state().profile.budget = 4321; __deco.save(); }); await page.waitForTimeout(400);
ok(await page.locator('#redoBtn').isDisabled(), 'nouvelle modification : Rétablir grisé');
await page.locator('#undoBtn').tap(); await page.waitForTimeout(400);
ok(await page.evaluate(() => __deco.state().profile.budget) === 1500, 'annuler : budget revenu à 1500');

// 6. Ctrl+Z / Ctrl+Y (clavier)
await page.keyboard.press('Control+y'); await page.waitForTimeout(300);
ok(await page.evaluate(() => __deco.state().profile.budget) === 4321, 'Ctrl+Y rétablit');
await page.keyboard.press('Control+z'); await page.waitForTimeout(300);
ok(await page.evaluate(() => __deco.state().profile.budget) === 1500, 'Ctrl+Z annule');

// 7. l'état annulé est bien enregistré (rechargement)
await page.waitForTimeout(500); await page.reload(); await page.waitForSelector('#planBox [data-item]');
ok((await items()).find(i => i.name === 'Commode').x === c1.x && await page.evaluate(() => __deco.state().profile.budget) === 1500, 'après rechargement : état annulé/rétabli conservé');
await page.locator('#sheet').scrollIntoViewIfNeeded(); await page.screenshot({ path: 'tests/plan-412.png' });

ok(errs.length === 0, 'aucune erreur JavaScript' + (errs.length ? ' : ' + errs.join(' | ') : ''));
await browser.close(); srv.close();
console.log(fails ? `\n${fails} échec(s)` : '\nTous les tests passent'); process.exit(fails ? 1 : 0);
