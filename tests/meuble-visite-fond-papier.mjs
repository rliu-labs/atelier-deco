// Test automatique : du rendu au vrai meuble, visite à hauteur d'yeux, plan existant en fond, papier peint.
// Lancer depuis la racine du dépôt : node tests/meuble-visite-fond-papier.mjs [dossier de captures]  (Playwright + Chromium requis)
import { createRequire } from 'node:module';
const { chromium } = createRequire(import.meta.url)('playwright');
import http from 'node:http';
import { readFile } from 'node:fs/promises';
import { extname, join, normalize } from 'node:path';

const ROOT = process.cwd(), SHOTS = process.argv[2] || '', TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.svg': 'image/svg+xml', '.png': 'image/png', '.webmanifest': 'application/manifest+json', '.woff2': 'font/woff2' };
const srv = http.createServer(async (q, r) => { try { const f = join(ROOT, normalize(decodeURIComponent(new URL(q.url, 'http://x').pathname)).replace(/^\/+/, '') || 'index.html'); r.writeHead(200, { 'content-type': TYPES[extname(f)] || 'application/octet-stream' }); r.end(await readFile(f)); } catch { r.writeHead(404); r.end(); } });
await new Promise(ok => srv.listen(0, '127.0.0.1', ok));
let fails = 0; const ok = (c, m) => { console.log((c ? '✔ ' : '✘ ') + m); if (!c) fails++; };
const browser = await chromium.launch(), URL0 = `http://127.0.0.1:${srv.address().port}/index.html`;
const page = await (await browser.newContext({ viewport: { width: 412, height: 915 }, isMobile: true, hasTouch: true })).newPage();
page.setDefaultTimeout(8000);
const errs = []; page.on('pageerror', e => errs.push(e.message));
const shot = async n => { if (SHOTS) await page.screenshot({ path: `${SHOTS}/${n}.png` }); };
const out = []; await page.context().route(u => !u.href.startsWith('http://127.0.0.1') && !/^(blob|data):/.test(u.href), route => { out.push(route.request().url()); return route.fulfill({ body: 'ok' }); });
await page.goto(URL0); await page.waitForSelector('#planNav [data-psec]'); await page.click('[data-gd="skip"]');
const file = (name, fn, w, h) => page.evaluate(async ([f, w, h]) => { const c = document.createElement('canvas'); c.width = w; c.height = h; new Function('x', 'w', 'h', f)(c.getContext('2d'), w, h); return c.toDataURL('image/png').split(',')[1]; }, [fn, w, h]).then(b => ({ name, mimeType: 'image/png', buffer: Buffer.from(b, 'base64') }));

/* ---------- Taille maximale et recherche ---------- */
const fit = await page.evaluate(() => { const r = __deco.room(), F = (w, t) => { const f = __deco.maxFit(r, w, t); return f && { w: f.w, d: f.d, h: f.h, win: !!f.win, p: f.p }; }; const bed = r.items.find(i => i.name === 'Lit'), t0 = performance.now(); return { b: F('i:' + bed.id, 'lit'), a: F('w0', 'commode'), c: F('w2', 'canape'), ms: performance.now() - t0 }; });
ok(fit.b && fit.b.w >= 140 && fit.b.w <= 200, `à la place du lit : au plus ${fit.b && fit.b.w} × ${fit.b && fit.b.d} cm`);
ok(fit.ms < 6000, `calcul rapide (${Math.round(fit.ms)} ms)`);
const bad = await page.evaluate(F => { const r = __deco.room(), bed = r.items.find(i => i.name === 'Lit'); const keep = { w: bed.w, d: bed.d, x: bed.x, y: bed.y, rot: bed.rot }; Object.assign(bed, { w: F.w, d: F.d, x: F.p.x, y: F.p.y, rot: F.p.rot }); __deco.drawPlan(); const e = document.querySelectorAll('#checks .iss.e').length; Object.assign(bed, keep); __deco.drawPlan(); return e; }, fit.b);
ok(bad === 0, 'un lit de cette taille ne crée aucun blocage');
const big = await page.evaluate(() => __deco.maxFit({ ...__deco.room(), walls: [100, 90, 100, 90].map(len => ({ len, turn: 90 })), ops: [], items: [], height: 250 }, 'w0', 'canape')); ok(big === null, 'pièce trop petite : l\'app dit que ça ne passe pas');
const img = await file('r.png', "x.fillStyle='#ddd';x.fillRect(0,0,w,h);x.fillStyle='#486';x.fillRect(300,300,400,200)", 900, 600);
await page.evaluate(async b => { const u = Uint8Array.from(atob(b), c => c.charCodeAt(0)); await __deco.putImage(new Blob([u], { type: 'image/png' }), { room: __deco.room().id, kind: 'render' }); }, img.buffer.toString('base64'));
await page.click('nav [data-go="rendu"]'); await page.click('#galCard [data-phmore]'); await page.click('[data-pht="meuble"]'); await page.waitForSelector('#zn:not([hidden])');
const zb = await page.locator('#znWrap').boundingBox(); await page.mouse.click(zb.x + zb.width / 2, zb.y + zb.height / 2); await page.waitForSelector('[data-rm="ty"]');
await page.selectOption('[data-rm="ty"]', 'lit'); ok((await page.textContent('#znPanel')).includes('Au plus'), 'la place maximale est affichée'); await shot('meuble-1');
await page.click('[data-rmgo]'); const txt = await page.textContent('#modalBody'); await shot('meuble-2');
ok(out.length === 0 && /lit \d+ cm/.test(txt), 'la recherche exacte est montrée avant d\'ouvrir le site');
const [pop] = await Promise.all([page.context().waitForEvent('page'), page.click('[data-rmopen]')]); await pop.waitForLoadState().catch(() => {});
ok(out.some(u => /^https:\/\/www\.ikea\.com\/fr\/fr\/search\/\?q=lit%20\d+%20cm$/.test(u)), 'seuls les mots et la largeur partent'); ok(await pop.evaluate(() => window.opener === null).catch(() => true), 'le site ouvert ne peut pas agir sur l\'app'); await pop.close();
await page.waitForTimeout(300); ok(await page.isVisible('#shopCard'), 'retour sur la liste de courses pour vérifier le produit trouvé');

/* ---------- Visite à hauteur d'yeux ---------- */
await page.click('nav [data-go="piece"]'); await page.click('[data-view="3d"]'); await page.waitForSelector('#three canvas'); await page.waitForSelector('[data-vis="door"]'); await page.waitForTimeout(500);
const cam = () => page.evaluate(() => ({ ...__deco.vis }));
await page.click('[data-vis="door"]'); let v = await cam(); await page.locator('#sheet').scrollIntoViewIfNeeded(); await page.waitForTimeout(200); await shot('visite-porte');
ok(v.on && v.h === 1.6 && v.z > 2 && v.z < 3.2, 'on entre par la porte, les yeux à 160 cm');
const cv = await page.locator('#three canvas').boundingBox();
await page.mouse.move(cv.x + 150, cv.y + 120); await page.mouse.down(); await page.mouse.move(cv.x + 210, cv.y + 120, { steps: 4 }); await page.mouse.up(); let v2 = await cam();
ok(Math.abs(v2.yaw - v.yaw) > .05 && v2.x === v.x, 'glisser tourne la tête sans avancer');
await page.evaluate(() => { __deco.visGo(250, 150); }); await page.waitForTimeout(700); v = await cam(); ok(Math.hypot(v.x - 2.5, v.z - 1.5) < .3, 'on avance jusqu\'au point touché');
const paint = await page.evaluate(() => JSON.stringify(__deco.room().paint)); await page.mouse.click(cv.x + cv.width / 2, cv.y + cv.height * .8); await page.waitForTimeout(700); v2 = await cam();
ok(await page.evaluate(() => __deco.visFree(__deco.room(), __deco.vis.x * 100, __deco.vis.z * 100)) && paint === await page.evaluate(() => JSON.stringify(__deco.room().paint)), 'toucher le sol n\'entre ni dans un mur ni dans un meuble, et ne peint rien');
await page.evaluate(() => { __deco.visGo(250, 900); }); await page.waitForTimeout(600); v2 = await cam(); ok(v2.z < 3.2, 'on ne traverse pas les murs');
await page.click('[data-vis="bed"]'); v = await cam(); await page.waitForTimeout(150); await shot('visite-lit'); ok(v.h === 1.1, 'depuis le lit : yeux à 110 cm');
await page.click('[data-vis="end"]'); ok(!(await cam()).on, 'on ressort de la pièce');
await page.click('[data-view="2d"]');

/* ---------- Plan en fond ---------- */
const TW = await page.evaluate(() => { const w = (p, k, s) => { const R = __deco.traceWalls(p, k, s); return { l: R.walls.map(x => x.len), t: R.walls.map(x => x.turn), rot: R.rot }; }; const r = 10 * Math.PI / 180, rot = ([x, y]) => [x * Math.cos(r) - y * Math.sin(r) + 300, x * Math.sin(r) + y * Math.cos(r) + 50];
  return { rect: w([[100, 100], [502, 103], [500, 398], [99, 400]], 1), rev: w([[100, 100], [100, 400], [500, 400], [500, 100]], 1), L: w([[0, 0], [500, 0], [500, 300], [200, 300], [200, 450], [0, 450]].map(rot), 1), free: w([[0, 0], [400, 0], [300, 300], [0, 300]], 2) }; });
ok(TW.rect.l[0] === TW.rect.l[2] && TW.rect.l[1] === TW.rect.l[3] && TW.rect.t.every(t => t === 90), `tracé à main levée redressé : ${TW.rect.l.join(' × ')}`);
ok(TW.rev.t.every(t => t === 90) && TW.rev.l.join() === '400,300,400,300', 'coins touchés dans l\'autre sens : même pièce');
ok(TW.L.l.join() === '500,300,300,150,200,450' && TW.L.t.filter(t => t === -90).length === 1, 'pièce en L sur un plan penché de 10°');
ok(TW.free.l[0] === 800 && Math.abs(TW.free.t[0] - 108.43) < .1, 'un vrai angle en biais est conservé');
await page.click('#planNav [data-psec="mesurer"]');
await page.setInputFiles('[data-fondnew]', await file('plan.png', "x.fillStyle='#fff';x.fillRect(0,0,w,h);x.strokeStyle='#000';x.lineWidth=8;x.strokeRect(200,150,800,600)", 1200, 900)); await page.waitForSelector('#fondCm');
const wb = await page.locator('#znWrap').boundingBox();
const tap = async (x, y) => { const p = await page.evaluate(([x, y]) => { const w = document.querySelector('#znWrap'), k = Math.min(w.clientWidth / 1200, w.clientHeight / 900); return [(w.clientWidth - 1200 * k) / 2 + x * k, (w.clientHeight - 900 * k) / 2 + y * k]; }, [x, y]); const b = await page.locator('#znWrap').boundingBox(); await page.mouse.click(b.x + p[0], b.y + p[1]); };
await tap(200, 150); await tap(1000, 150); await page.fill('#fondCm', '400'); await shot('fond-1'); await page.click('[data-fd="cal"]');
for (const q of [[204, 154], [996, 154], [996, 746], [204, 746]]) await tap(...q); await shot('fond-2'); await page.click('[data-fd="ok"]'); await page.waitForSelector('#planBox [data-fond]');
const fr = await page.evaluate(() => { const r = __deco.room(); return { w: r.walls.map(x => x.len), f: r.fond }; });
ok(Math.abs(fr.w[0] - 396) <= 6 && Math.abs(fr.w[1] - 296) <= 6, `murs créés d'après le plan : ${fr.w.join(' × ')} cm`);
ok(Math.abs(fr.f.x + 102) < 5 && Math.abs(fr.f.y + 77) < 5, 'l\'image est calée sous les murs'); await page.waitForTimeout(700); await shot('fond-3');
ok(!(await page.evaluate(() => __deco.cleanState(JSON.parse(JSON.stringify(__deco.state()))).rooms[0].fond.show !== true)), 'le calage survit à une sauvegarde');
ok(await page.evaluate(() => { const s = JSON.parse(JSON.stringify(__deco.state())); s.rooms[0].fond = { ph: '"><img src=x>', x: 'a' }; s.rooms[0].papier = { ph: '../x', walls: ['z'] }; const c = __deco.cleanState(s).rooms[0]; return c.fond === null && c.papier === null; }), 'des données modifiées à la main sont écartées');

/* ---------- Papier peint ---------- */
const PC = await page.evaluate(() => { const c = (p, w = 380, h = 250) => __deco.paperCalc({ height: h, walls: [{ len: w }, { len: 320 }], papier: { walls: [0], lw: 53, rl: 1005, rap: 0, saut: false, prix: 20, ...p } }); return { a: c({}), b: c({ rap: 64 }), s: c({ rap: 64, saut: true }), two: c({ walls: [0, 1] }), court: c({ rl: 200 }) }; });
ok(PC.a.strips === 8 && PC.a.per === 3 && PC.a.rolls === 3 && PC.a.cost === 60, 'uni : 8 lés de 260 cm, 3 par rouleau, 3 rouleaux');
ok(PC.b.cut === 320 && PC.b.per === 3 && PC.s.cut === 352 && PC.s.per === 2 && PC.s.rolls === 4, 'raccord de 64 cm : lés allongés, un rouleau de plus si le raccord est sauté');
ok(PC.two.strips === 15 && PC.two.rolls === 5 && PC.court.per === 0, 'deux murs additionnés ; rouleau trop court signalé');
await page.click('#planNav [data-psec="travaux"]');
await page.setInputFiles('[data-ppnew]', await file('pp.png', "x.fillStyle='#e8d9b5';x.fillRect(0,0,w,h);x.fillStyle='#24603f';x.beginPath();x.arc(w/2,h/2,w/4,0,7);x.fill()", 400, 400)); await page.waitForSelector('[data-ppwall="1"]');
await page.click('[data-ppwall="1"]'); await page.waitForTimeout(200); await page.locator('#paperCard').scrollIntoViewIfNeeded(); await shot('papier-1');
const pe = await page.evaluate(() => document.querySelector('#paperCard .big').textContent); ok(/rouleau/.test(pe), `quantité affichée : ${pe}`);
await page.click('[data-pp3d]'); await page.waitForSelector('#three canvas'); await page.waitForTimeout(900);
const tx = await page.evaluate(() => { const m = __deco.v3d().B.wallMats; return { a: m[0].map.repeat.x, col: m[0].color.getHexString(), c: m[2].color.getHexString() }; });
ok(Math.abs(tx.a - 1 / .53) < .01 && tx.col === 'ffffff' && tx.c !== 'ffffff', 'motif à l\'échelle réelle, sur les murs choisis seulement'); await page.locator('#sheet').scrollIntoViewIfNeeded(); await page.evaluate(() => __deco.visStart('x')); await page.waitForTimeout(300); await shot('papier-2');
ok(out.length === 1, 'aucun autre envoi vers l\'extérieur');
ok(errs.length === 0, 'aucune erreur JavaScript' + (errs.length ? ' : ' + errs.slice(0, 3).join(' | ') : ''));
await browser.close(); srv.close(); console.log(fails ? `\n${fails} échec(s)` : '\nTout est bon.'); process.exit(fails ? 1 : 0);
