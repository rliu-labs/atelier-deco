// Test automatique : tableaux et étagères (composition sur un mur, cotes, glisser, export, persistance).
// Lancer depuis la racine du dépôt : node tests/tableaux-etageres.mjs  (Playwright + Chromium requis)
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
const ctx = await browser.newContext({ viewport: { width: 412, height: 915 }, deviceScaleFactor: 1, isMobile: true, hasTouch: true, acceptDownloads: true });
const page = await ctx.newPage(); const errs = []; page.on('pageerror', e => errs.push(e.message));
await page.goto(URL0); await page.click('#planNav [data-psec="meubler"]'); await page.waitForSelector('#artCard svg');
const art = () => page.evaluate(() => { const X = __deco.art(); return { wall: X.a.wall, ax: X.a.ax, vr: X.a.vr, n: X.a.els.length, x0: X.x0, y0: X.y0, TW: X.TW, TH: X.TH, f: X.f && X.f.it.name, iss: X.iss.map(i => i.l + ' ' + i.t) }; });
const change = async (sel, v) => { const l = page.locator(sel); if (await l.evaluate(e => e.tagName) === 'SELECT') await l.selectOption(v); else { await l.fill(v); await l.dispatchEvent('change'); } await page.waitForTimeout(250); };

// 1. exemple : trio de cadres centré sur le lit, centre à 145 cm
let A = await art();
ok(A.f === 'Lit' && A.ax === 'meuble', 'par défaut : composition centrée sur le lit');
ok(A.n === 3 && A.TW === 136 && A.TH === 50, 'trio 40 × 50 avec 8 cm d\'espace : 136 × 50 cm');
ok(A.y0 + A.TH / 2 === 145, 'centre à 145 cm du sol');
const txt = await page.evaluate(() => __deco.artText());
ok(/Perçage 3 \(crochet\) : à \d+ cm du coin 4, à 167 cm du sol/.test(txt), 'cotes : perçage à 3 cm sous le haut du cadre');

// 2. au-dessus du meuble : bas à 20 cm au-dessus du lit (45 cm)
await change('#artCard [data-art="vr"]', 'meuble');
A = await art(); ok(A.y0 === 65, 'au-dessus du lit : bas à 65 cm');

// 3. mur fenêtre : chevauchement signalé
await change('#artCard [data-art="wall"]', '0');
A = await art(); ok(A.ax === 'centre' && A.iss.some(t => t.startsWith('e ') && t.includes('fenêtre')), 'mur A : la composition empiète sur la fenêtre');

// 4. grille 2 × 2 et espacements
await page.click('#artCard [data-arttpl="g22"]'); await change('#artCard [data-art="gx"]', '10'); await change('#artCard [data-art="gy"]', '4');
A = await art(); ok(A.TW === 90 && A.TH === 104, 'grille 2 × 2 : 90 × 104 cm avec 10 et 4 cm d\'espace');

// 5. étagères depuis le sol, avec équerres
await page.click('#artCard [data-arttpl="etag"]'); await change('#artCard [data-art="vr"]', 'sol'); await change('#artCard [data-art="floor"]', '100');
A = await art(); ok(A.y0 === 100 && A.TH === 79, '3 étagères à 35 cm d\'écart, bas à 100 cm');
ok((await page.evaluate(() => __deco.artText())).includes('haut de l\'équerre'), 'étagères : points de perçage des équerres');

// 6. glisser au doigt puis annuler
await change('#artCard [data-art="wall"]', '3'); await page.click('#artCard [data-arttpl="trio"]'); await page.waitForTimeout(300);
const b0 = await art(); await page.locator('#artBox').scrollIntoViewIfNeeded();
const bb = await page.locator('#artBox [data-artg] rect').first().boundingBox(), cdp = await ctx.newCDPSession(page);
const touch = (type, pts) => cdp.send('Input.dispatchTouchEvent', { type, touchPoints: pts.map(([x, y], id) => ({ x, y, id })) });
let x = bb.x + bb.width / 2, y = bb.y + bb.height / 2; await touch('touchStart', [[x, y]]);
for (let i = 1; i <= 10; i++) { await touch('touchMove', [[x + 3 * i, y]]); await page.waitForTimeout(16); } await touch('touchEnd', []); await page.waitForTimeout(500);
const b1 = await art(); ok(b1.ax === 'coin' && b1.x0 > b0.x0, 'glisser : composition décalée vers la droite');
await page.click('#undoBtn'); await page.waitForTimeout(600); ok((await art()).x0 === b0.x0, 'annuler : composition revenue');

// 7. export image et courses
const [dl] = await Promise.all([page.waitForEvent('download'), page.click('#artCard [data-artpng]')]);
ok(/^mur-D-.*\.png$/.test(dl.suggestedFilename()), 'export PNG du mur');
await page.click('#artCard [data-artshop]'); await page.waitForTimeout(300);
ok((await page.evaluate(() => __deco.room().shop.some(s => s.name === 'Cadre 40 × 50 cm' && s.qty === 3))), 'courses : 3 cadres 40 × 50 regroupés');

// 8. 3D et conservation après rechargement
await page.click('#artCard [data-art3d]'); await page.waitForTimeout(1500);
ok(await page.locator('#three canvas').isVisible(), 'vue 3D ouverte face au mur');
await page.waitForTimeout(800); await page.reload(); await page.waitForSelector('#artCard svg');
A = await art(); ok(A.wall === 3 && A.n === 3, 'composition gardée après rechargement');

ok(!errs.length, 'aucune erreur JavaScript' + (errs.length ? ' : ' + errs.join(' | ') : ''));
await browser.close(); srv.close(); process.exit(fails ? 1 : 0);
