// Test automatique : scan de la pièce à la caméra (RA coin par coin). Le calcul (dérive, redressement,
// hauteur, portes) est testé avec des points synthétiques ; la session RA elle-même ne peut pas tourner
// dans Chromium sans ARCore : elle se vérifie sur le téléphone.
// Lancer depuis la racine du dépôt : node tests/scan-camera.mjs  (Playwright + Chromium requis)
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
await page.goto(`http://127.0.0.1:${srv.address().port}/index.html`); await page.waitForSelector('#planBox [data-item]');

// 1. Rectangle 3,80 × 3,20 m avec un peu de bruit et une dérive de 6 cm : redressé, dérive répartie, hauteur, porte
const R = await page.evaluate(() => {
  const P = [[0.01, 0.02], [3.81, -0.01], [3.79, 3.22], [0.02, 3.19]];
  return __deco.ars.plan(P, { close: [0.06, 0.02], floorY: -1.2, ceilY: 1.31, doors: [{ a: [1, 3.2], b: [1.83, 3.2] }] });
});
ok(R.n === 4 && R.snapped, 'quatre coins, rectangle redressé à 90°');
const L = i => Math.hypot(R.poly[(i + 1) % 4][0] - R.poly[i][0], R.poly[(i + 1) % 4][1] - R.poly[i][1]);
ok(Math.abs(L(0) - L(2)) < .01 && Math.abs(L(1) - L(3)) < .01, 'côtés opposés égaux après redressement');
ok(Math.abs(L(0) - 380) < 6 && Math.abs(L(1) - 320) < 6, `cotes proches de 380 × 320 cm (${L(0).toFixed(1)} × ${L(1).toFixed(1)})`);
ok(Math.abs(R.drift - 5) < 1 && R.grade === 'bonne', `dérive d'environ 5 cm mesurée, fiabilité bonne (${R.drift.toFixed(1)} cm)`);
ok(R.H === 251 && R.ceil, 'hauteur sous plafond 251 cm lue entre le sol et le plafond');
ok(R.ops.length === 1 && R.ops[0].w === 83 && R.ops[0].type === 'porte', 'porte de 83 cm ajoutée');

// 2. Grande dérive : fiabilité faible ; coin ajouté (pièce en L) : angles gardés, pas de redressement ; points doublés ignorés
const R2 = await page.evaluate(() => __deco.ars.plan([[0, 0], [0.05, 0.02], [4, 0], [4, 2], [2, 2], [2, 4], [0, 4]], { close: [0.3, 0.2] }));
ok(R2.n === 6 && !R2.snapped, 'pièce en L : 6 coins, point doublé ignoré, angles gardés');
ok(R2.grade === 'faible' && R2.u > 5, 'dérive de 36 cm : fiabilité faible, marge élargie');
const R3 = await page.evaluate(() => __deco.ars.plan([[0, 0], [4, 0], [4, 3], [0, 3]]));
ok(R3.grade === 'moyenne' && R3.H === 250 && !R3.ceil, 'sans repassage ni hauteur : fiabilité moyenne, hauteur par défaut');
ok(await page.evaluate(() => { try { __deco.ars.plan([[0, 0], [1, 0]]); return false } catch (e) { return e.message === 'murs' } }), 'moins de 3 coins refusé');

// 3. Aperçu puis nouvelle pièce, avec la marge d'erreur gardée
await page.evaluate(() => document.querySelector('nav [data-go="piece"]')?.click());
const n0 = await page.evaluate(() => __deco.state().rooms.length);
await page.evaluate(r => __deco.ars.show(r), R);
ok((await page.locator('#modal').innerText()).includes('Relevé à la caméra'), 'aperçu du scan caméra avec précision annoncée');
await page.locator('[data-scanapply="new"]').click();
const st = await page.evaluate(() => { const S = __deco.state(), r = S.rooms.at(-1); return { n: S.rooms.length, tool: r.mes.tool, src: r.mes.src, grade: r.mes.grade, walls: r.walls.length, h: r.height, ops: r.ops.length } });
ok(st.n === n0 + 1 && st.tool === 'scan' && st.src === 'RA' && st.grade === 'bonne' && st.walls === 4 && st.h === 251 && st.ops === 1, 'nouvelle pièce créée : 4 murs, 251 cm, 1 porte, marge enregistrée');

// 4. Bouton présent, repli sans RA
await page.evaluate(() => document.querySelector('nav [data-go="piece"]')?.click());
ok(await page.locator('[data-arscan]').count() > 0, 'bouton « Scanner la pièce avec la caméra » dans la carte des murs');
await page.locator('[data-arscan]').first().click(); await page.waitForTimeout(300);
ok((await page.locator('#modal').innerText()).includes("La RA n'est pas disponible"), 'sans ARCore : explication et repli sur la photo / les mesures fiables');
ok(errs.length === 0, 'aucune erreur JavaScript' + (errs.length ? ' : ' + errs[0] : ''));
await browser.close(); srv.close(); process.exit(fails ? 1 : 0);
