// Test automatique : essai de peinture sur une photo (remplissage du mur, ombres gardées, intensité, annuler / rétablir, avant / après).
// Lancer depuis la racine du dépôt : node tests/peinture-photo.mjs  (Playwright + Chromium requis)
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

// Photo de synthèse 800 × 600 : plafond presque blanc (y < 130), mur beige éclairé de la gauche avec du grain (130–450),
// canapé bleu (x 250–550, y 330–450), sol bois (y > 450). Le mur et le plafond ont des couleurs proches : l'arête doit arrêter la peinture.
const W = 800, H = 600;
const photoB64 = await page.evaluate(([W, H]) => { const c = document.createElement('canvas'); c.width = W; c.height = H; const x = c.getContext('2d'), im = x.createImageData(W, H), d = im.data; let s = 7; const rnd = () => (s = (s * 16807) % 2147483647) / 2147483647;
  for (let y = 0; y < H; y++) for (let X = 0; X < W; X++) { const i = (y * W + X) * 4, n = (rnd() - .5) * 6, light = 1 - X / W * .28; let r, g, b;
    if (y < 130) { r = 238; g = 236; b = 230 } else if (y > 450) { r = 150; g = 105; b = 70 } else if (X > 250 && X < 550 && y > 330) { r = 50; g = 70; b = 120 } else { r = 226; g = 214; b = 192 }
    d[i] = r * light + n; d[i + 1] = g * light + n; d[i + 2] = b * light + n; d[i + 3] = 255 }
  x.putImageData(im, 0, 0); return c.toDataURL('image/png').split(',')[1] }, [W, H]);
await page.evaluate(() => document.querySelector('nav button[data-go="photos"]').click());
await page.locator('input[data-addphoto][multiple]').setInputFiles({ name: 'chambre.png', mimeType: 'image/png', buffer: Buffer.from(photoB64, 'base64') });
await page.waitForSelector('[data-ptphoto]'); await page.locator('[data-ptphoto]').first().click();
await page.waitForFunction(() => __deco.pt() && __deco.pt().out);
const pt = () => page.evaluate(() => { const P = __deco.pt(); return { W: P.W, H: P.H, zones: P.zones.map(z => ({ ...z })), sel: P.sel, cmp: P.cmp, hist: P.hist.length, fut: P.fut.length } });
const st0 = await pt(); const k = st0.W / W; // la photo peut être réduite
async function tapPhoto(px, py) { const b = await page.locator('#ptCv').boundingBox(), s = Math.min(b.width / st0.W, b.height / st0.H), ox = (b.width - st0.W * s) / 2, oy = (b.height - st0.H * s) / 2; await page.touchscreen.tap(b.x + ox + px * k * s, b.y + oy + py * k * s); await page.waitForTimeout(250); }
const cover = (x0, y0, x1, y1) => page.evaluate(([x0, y0, x1, y1]) => { const P = __deco.pt(); let c = 0, n = 0; for (let y = y0; y < y1; y++) for (let x = x0; x < x1; x++) { n++; if (P.zone[y * P.W + x]) c++ } return c / n }, [x0, y0, x1, y1].map(v => Math.round(v * k)));
const px = (x, y) => page.evaluate(([x, y]) => { const d = document.querySelector('#ptCv').getContext('2d').getImageData(x, y, 1, 1).data; return [d[0], d[1], d[2]] }, [Math.round(x * k), Math.round(y * k)]);

// 1. toucher le mur : le mur est repeint, pas le plafond, le canapé ni le sol
await page.locator('[data-ptbrush]').first().tap();
await tapPhoto(120, 250);
let s = await pt();
ok(s.zones.length === 1 && s.sel === s.zones[0].id, 'une zone créée et sélectionnée');
const cw = await cover(10, 140, 790, 320), cc = await cover(0, 0, 800, 125), cs = await cover(260, 340, 540, 445), cf = await cover(0, 455, 800, 600);
ok(cw > .97, `mur couvert à ${(cw * 100).toFixed(1)} %`);
ok(cc < .01 && cs < .01 && cf < .01, `pas de débordement (plafond ${(cc * 100).toFixed(1)} %, canapé ${(cs * 100).toFixed(1)} %, sol ${(cf * 100).toFixed(1)} %)`);

// 2. les ombres sont gardées : le côté droit (moins éclairé) reste plus sombre que le gauche
const lum = c => .2126 * c[0] + .7152 * c[1] + .0722 * c[2];
const left = await px(40, 250), right = await px(760, 250), ceil = await px(400, 60);
ok(lum(left) - lum(right) > 15, `dégradé de lumière conservé (gauche ${lum(left).toFixed(0)}, droite ${lum(right).toFixed(0)})`);
ok(Math.abs(lum(ceil) - lum([238 * .86, 236 * .86, 230 * .86])) < 6, 'plafond inchangé');

// 3. intensité : 50 % rapproche la couleur de la photo d'origine
const full = await px(120, 250);
await page.locator('#ptMix').fill('50'); await page.locator('#ptMix').dispatchEvent('change'); await page.waitForTimeout(150);
const half = await px(120, 250), orig = [226 * (1 - 120 / 800 * .28), 214 * (1 - 120 / 800 * .28), 192 * (1 - 120 / 800 * .28)];
const dist = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);
s = await pt(); ok(s.zones[0].mix === 50, 'intensité 50 % enregistrée sur la zone');
ok(dist(half, orig) < dist(full, orig) * .7, 'intensité 50 % : mélange avec la couleur d\'origine');

// 4. changer la teinte de la zone sélectionnée, puis annuler / rétablir
const col0 = s.zones[0].col;
await page.locator('[data-ptbrush]').nth(2).tap(); s = await pt();
ok(s.zones[0].col !== col0, 'nouvelle teinte appliquée à la zone sélectionnée');
await page.locator('[data-ptundo]').tap(); s = await pt();
ok(s.zones[0].col === col0, 'annuler : teinte précédente');
await page.locator('[data-ptundo]').tap(); s = await pt();
ok(s.zones[0].mix === 100, 'annuler : intensité revenue à 100 % (un seul pas pour le geste du curseur)');
await page.locator('[data-ptundo]').tap(); s = await pt();
ok(s.zones.length === 0 && (await cover(10, 140, 790, 320)) === 0, 'annuler : plus aucune zone');
await page.locator('[data-ptredo]').tap(); await page.locator('[data-ptredo]').tap(); s = await pt();
ok(s.zones.length === 1 && s.zones[0].mix === 50 && (await cover(10, 140, 790, 320)) > .97, 'rétablir : zone et intensité reviennent');
await page.keyboard.press('Control+z'); s = await pt();
ok(s.zones[0].mix === 100, 'Ctrl+Z annule dans l\'essai de peinture');
await page.keyboard.press('Control+y'); s = await pt();
ok(s.zones[0].mix === 50, 'Ctrl+Y rétablit');

// 5. avant / après : à gauche de la ligne la photo d'origine, à droite l'essai
await page.locator('[data-ptcmp]').tap(); s = await pt();
ok(s.cmp === .5, 'comparaison active, ligne au milieu');
const b = await page.locator('#ptCv').boundingBox(), sc = Math.min(b.width / st0.W, b.height / st0.H), oy = (b.height - st0.H * sc) / 2;
await page.touchscreen.tap(b.x + b.width * .7, b.y + oy + 250 * k * sc); await page.waitForTimeout(200); s = await pt();
ok(Math.abs(s.cmp - .7) < .03 && s.zones.length === 1, `ligne déplacée au doigt (${s.cmp.toFixed(2)}), sans peindre`);
const a1 = await px(300, 250), a2 = await px(700, 250), o1 = [226 * (1 - 300 / 800 * .28), 214 * (1 - 300 / 800 * .28), 192 * (1 - 300 / 800 * .28)];
ok(dist(a1, o1) < 8 && dist(a2, [226 * (1 - 700 / 800 * .28), 214 * (1 - 700 / 800 * .28), 192 * (1 - 700 / 800 * .28)]) > 8, 'avant à gauche, après à droite');
await page.screenshot({ path: 'tests/peinture-avant-apres.png' });
await page.locator('[data-ptcmp]').tap();

// 6. tolérance de la zone sélectionnée, effacer la zone, enregistrer
await tapPhoto(400, 60); s = await pt();
ok(s.zones.length === 2, 'deuxième zone : le plafond');
await page.locator('[data-ptdel]').tap(); s = await pt();
ok(s.zones.length === 1 && (await cover(0, 0, 800, 125)) < .01, 'effacer la zone sélectionnée');
await page.screenshot({ path: 'tests/peinture-412.png' });
await page.locator('[data-ptsave]').tap(); await page.waitForTimeout(600);
ok(await page.locator('#pt').isHidden(), 'essai enregistré dans les rendus');

ok(errs.length === 0, 'aucune erreur JavaScript' + (errs.length ? ' : ' + errs.join(' | ') : ''));
await browser.close(); srv.close();
console.log(fails ? `\n${fails} échec(s)` : '\nTous les tests passent'); process.exit(fails ? 1 : 0);
