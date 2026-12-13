// Test automatique : vue 3D réaliste (textures, palette, ombres) et retour au mode simple.
// Lancer depuis la racine du dépôt : node tests/rendu-3d.mjs [dossier-captures]  (Playwright + Chromium requis)
import { createRequire } from 'node:module';
const { chromium } = createRequire(import.meta.url)('playwright');
import http from 'node:http';
import { readFile } from 'node:fs/promises';
import { extname, join, normalize } from 'node:path';

const ROOT = process.cwd(), OUT = process.argv[2] || '', TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.svg': 'image/svg+xml', '.png': 'image/png', '.webmanifest': 'application/manifest+json', '.woff2': 'font/woff2' };
const srv = http.createServer(async (q, r) => { try { const f = join(ROOT, normalize(decodeURIComponent(new URL(q.url, 'http://x').pathname)).replace(/^\/+/, '') || 'index.html'); r.writeHead(200, { 'content-type': TYPES[extname(f)] || 'application/octet-stream' }); r.end(await readFile(f)); } catch { r.writeHead(404); r.end(); } });
await new Promise(ok => srv.listen(0, '127.0.0.1', ok));
const URL0 = `http://127.0.0.1:${srv.address().port}/index.html`;
let fails = 0; const ok = (c, m) => { console.log((c ? '✔ ' : '✘ ') + m); if (!c) fails++; };
const browser = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
const ctx = await browser.newContext({ viewport: { width: 412, height: 915 }, deviceScaleFactor: 1, isMobile: true, hasTouch: true });
const page = await ctx.newPage(); const errs = []; page.on('pageerror', e => errs.push(e.message));
await page.goto(URL0); await page.waitForSelector('#planBox [data-item]');
const shot = async n => { if (OUT) await page.locator('#three').screenshot({ path: join(OUT, n + '.png') }); };
const stats = () => page.evaluate(() => { let tex = 0, std = 0; const V = window.__deco.v3d(); V.B.sc.traverse(o => { if (o.material && o.material.map) tex++; if (o.material && o.material.isMeshStandardMaterial) std++; }); return { tex, std, real: V.B.real }; });

await page.click('[data-view="3d"]'); await page.waitForSelector('#three canvas'); await page.waitForTimeout(600);
ok(!(await page.locator('#r3dBar').isHidden()), 'barre « Rendu de la 3D » affichée en 3D');
let s = await stats(); ok(s.real && s.tex >= 5 && s.std > 10, `réaliste par défaut : ${s.tex} surfaces texturées`);
await shot('reel-jour');
const t = await page.evaluate(() => { const V = window.__deco.v3d(), t0 = performance.now(); for (let i = 0; i < 10; i++) V.draw(); return (performance.now() - t0) / 10; });
console.log(`  (rendu d'une image : ${t.toFixed(1)} ms en logiciel, sans GPU)`);

await page.selectOption('#r3dFloor', 'carrelage'); await page.waitForTimeout(400);
ok(await page.evaluate(() => window.__deco.room().floor === 'carrelage'), 'sol changé et enregistré dans la pièce');
await page.selectOption('#r3dWall', 'chaux'); await page.waitForTimeout(400); await shot('reel-carrelage-chaux');
await page.selectOption('#r3dFloor', 'ciment'); await page.waitForTimeout(400); await shot('reel-ciment');
await page.selectOption('#r3dFloor', 'chene'); await page.selectOption('#r3dWall', 'peinture'); await page.waitForTimeout(300);

await page.click('[data-eve="1"]'); await page.waitForTimeout(300); await shot('reel-soiree'); await page.click('[data-eve="0"]');

await page.click('[data-q3d="simple"]'); await page.waitForTimeout(400);
s = await stats(); ok(!s.real && s.std === 0, 'mode simple : maquette d\'origine (aucune matière réaliste)');
ok(await page.evaluate(() => { window.__deco.state().mode = 'plan3d'; return window.__deco.buildPrompt().includes('boîtes beiges'); }), 'mode simple : le prompt garde la description d\'origine');
await shot('simple');
await page.reload(); await page.waitForSelector('#three canvas'); await page.waitForTimeout(400);
ok(await page.evaluate(() => window.__deco.state().q3d === 'simple'), 'choix « Simple » conservé après rechargement');
await page.click('[data-q3d="real"]'); await page.waitForTimeout(400);
ok(await page.evaluate(() => { window.__deco.state().mode = 'plan3d'; return window.__deco.buildPrompt().includes('parquet chêne clair'); }), 'mode réaliste : le prompt décrit le sol et la palette');
ok(errs.length === 0, 'aucune erreur JavaScript' + (errs.length ? ' : ' + errs.join(' | ') : ''));
await browser.close(); srv.close(); process.exit(fails ? 1 : 0);
