// Test automatique : onglet Plan en cinq entrées, recherche d'outil, démarrage guidé, retouche d'une zone, pièce vidée, contrôle de fidélité.
// Lancer depuis la racine du dépôt : node tests/plan-demarrage-retouche.mjs [dossier de captures]  (Playwright + Chromium requis). Les appels réseau sont simulés.
import { createRequire } from 'node:module';
const { chromium } = createRequire(import.meta.url)('playwright');
import http from 'node:http';
import { activerIA, validerApercu } from './commun/ia.mjs';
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
const calls = []; let reply = '';
await page.route(/googleapis\.com|api\.openai\.com/, async route => {
  const q = route.request(); calls.push({ url: q.url(), body: q.postData() || '' });
  if (q.url().includes(':generateContent')) return route.fulfill({ json: { candidates: [{ content: { parts: [{ inlineData: { mimeType: 'image/png', data: reply } }] } }] } });
  return route.fulfill({ json: { models: [{ name: 'models/gemini-nano-banana-3' }] } });
});
await page.goto(URL0); await page.waitForSelector('#planNav [data-psec]');

/* ---------- Démarrage guidé ---------- */
ok(await page.isVisible('#guideCard [data-gd="next"]'), 'premier lancement : le démarrage guidé est proposé');
await shot('guide-0');
await page.click('[data-gd="next"]');
await page.selectOption('[data-gdf="type"]', 'Salon'); await page.fill('[data-gdf="l"]', '520'); await page.fill('[data-gdf="w"]', '10');
await page.click('[data-gd="next"]');
ok(await page.isVisible('[data-gdf="w"]'), 'une cote impossible est refusée');
await page.fill('[data-gdf="w"]', '400'); await page.fill('[data-gdf="h"]', '260'); await page.selectOption('[data-gdf="door"]', '0'); await shot('guide-1');
await page.click('[data-gd="next"]');
let r = await page.evaluate(() => { const s = __deco.state(); return { n: s.rooms.length, demo: s.demo, w: s.rooms[0].walls.map(x => x.len), h: s.rooms[0].height, ops: s.rooms[0].ops.length }; });
ok(r.n === 1 && !r.demo && r.w.join() === '520,400,520,400' && r.h === 260 && r.ops === 1, 'étape 1 : la pièce mesurée remplace l\'exemple');
for (const i of [0, 1, 2]) await page.click(`[data-gdfurn="${i}"]`);
await page.click('[data-gdfurn="3"]'); ok(await page.locator('[data-gdfurn].on').count() === 3, 'étape 2 : trois meubles au plus');
await shot('guide-2'); await page.click('[data-gd="next"]');
r = await page.evaluate(() => { const s = __deco.room(); return { it: s.items.length, bad: [...document.querySelectorAll('#checks .iss.e')].length }; });
ok(r.it === 3 && r.bad === 0, 'les trois meubles sont placés sans blocage');
await page.click('[data-gd="back"]'); await page.click('[data-gd="next"]');
ok(await page.evaluate(() => __deco.room().items.length) === 3, 'revenir en arrière ne pose pas les meubles en double');
await page.click('[data-gdstyle="Japandi"]'); await page.click('[data-gdpal="1"]'); await shot('guide-3'); await page.click('[data-gd="next"]');
ok(await page.evaluate(() => __deco.state().profile.liked.includes('Japandi') && __deco.state().profile.palette[0] === '#f5f5f2'), 'étape 3 : style et palette enregistrés');
await shot('guide-4'); await page.click('[data-gd="3d"]'); await page.waitForSelector('#three canvas');
ok(calls.length === 0 && !(await page.isVisible('#guideCard')), 'étape 4 : première image en 3D, sans aucun envoi');
await page.click('[data-view="2d"]'); await page.waitForTimeout(500);
await page.reload(); await page.waitForSelector('#planNav [data-psec]'); ok(!(await page.isVisible('#guideCard')), 'terminé : il ne revient pas au lancement suivant');
await page.evaluate(() => __deco.openCard('donnees', 'dataCard')); await page.click('[data-gd="start"]');
await page.click('[data-gd="next"]'); ok(await page.evaluate(() => __deco.state().rooms.length) === 2, 'relancé, il ajoute une pièce sans toucher aux autres');
await page.click('[data-gd="skip"]'); ok(!(await page.isVisible('#guideCard')), 'on peut le passer');

/* ---------- Onglet Plan ---------- */
for (const [k, c] of [['meubler', 'itemCard'], ['verifier', 'checks'], ['eclairer', 'lightCard'], ['travaux', 'techCard'], ['mesurer', 'wallCard']]) { await page.click(`#planNav [data-psec="${k}"]`); ok(await page.isVisible('#' + c) && await page.isVisible('#planBox svg'), `entrée ${k} : ses outils et le plan sont visibles`); if (k === 'verifier') await shot('plan-verifier'); }
ok(!(await page.isVisible('#itemCard')) && !(await page.isVisible('#lightCard')), 'les autres entrées sont masquées');
const H = await page.evaluate(() => document.documentElement.scrollHeight); ok(H < 6000, `la page Plan est plus courte (${H} px)`);
for (const [q, id] of [['prise', 'openCard'], ['PEINTURE', 'peintCard'], ['canape', 'itemCard'], ['fenetre', 'openCard'], ['zone', 'galCard']]) ok((await page.evaluate(x => __deco.findTools(x), q)).slice(0, 2).includes(id), `recherche « ${q} » : ${id}`);
await page.fill('#toolQ', 'peinture'); await shot('plan-recherche'); await page.click('#toolRes button'); await page.waitForTimeout(700);
ok(await page.isVisible('#peintCard'), 'un résultat ouvre l\'outil, même dans un autre onglet');
await page.click('nav [data-go="piece"]'); await page.fill('#toolQ', 'zzzz'); ok((await page.textContent('#toolRes')).includes('Aucun outil'), 'recherche sans résultat signalée'); await page.fill('#toolQ', '');

/* ---------- Photo d'essai : un mur, une fenêtre, une porte, une lampe ---------- */
const make = (dx, win, w = 1200, h = 900) => page.evaluate(async ([dx, win, w, h]) => { const c = document.createElement('canvas'); c.width = w; c.height = h; const x = c.getContext('2d'); x.fillStyle = '#d9d2c4'; x.fillRect(0, 0, w, h); x.fillStyle = '#8d6f4f'; x.fillRect(0, 700, w, h - 700);
  x.fillStyle = '#6fa3cf'; if (win) x.fillRect(200 + dx, 180, 300, 280); x.fillStyle = '#4c4038'; x.fillRect(760 + dx, 250, 170, 450); x.fillStyle = '#c22'; x.fillRect(560 + dx, 560, 80, 140);
  const b = await new Promise(r => c.toBlob(r, 'image/png')), u = new Uint8Array(await b.arrayBuffer()); let s = ''; for (const v of u) s += String.fromCharCode(v); return btoa(s); }, [dx, win, w, h]);
const add = (b64, o) => page.evaluate(async ([b, o]) => { const u = Uint8Array.from(atob(b), c => c.charCodeAt(0)); return (await __deco.putImage(new Blob([u], { type: 'image/png' }), { room: __deco.room().id, ...o })).id; }, [b64, o]);
const photo = await add(await make(0, true), { kind: 'room' });
await page.click('nav [data-go="gouts"]'); await page.click('[data-go="photos"]');

/* ---------- Retouche d'une zone ---------- */
await page.click(`[data-phmore="${photo}"]`); await page.click('[data-pht="zone"]');
ok(await page.isVisible('[data-aiyes="gemini"]') && (await page.textContent('#modalBody')).includes('éteinte'), 'IA éteinte : la retouche explique pourquoi elle est indisponible'); await page.click('[data-aiyes="gemini"]');
await page.click(`[data-phmore="${photo}"]`); await page.click('[data-pht="zone"]'); await page.waitForSelector('#zn:not([hidden])');
ok((await page.textContent('#znPanel')).includes('clé'), 'sans clé : la retouche explique quoi faire'); await page.click('[data-znclose]');
await page.click('nav [data-go="rendu"]'); await page.fill('#gemKey', 'AIza' + 'b'.repeat(35)); await page.click('[data-gemsave]'); await page.waitForSelector('#gemModel');
await page.selectOption('#gemModel', 'gemini-nano-banana-3'); ok((await page.textContent('#iaCard')).includes('0,034'), 'Nano Banana 3 proposé, avec son prix'); calls.length = 0;
await page.evaluate(id => __deco.znOpen(id, 'zone'), photo); await page.waitForSelector('#znReq');
const box = await page.locator('#znWrap').boundingBox(), k = Math.min(box.width / 1200, box.height / 900), P = (x, y) => [box.x + (box.width - 1200 * k) / 2 + x * k, box.y + (box.height - 900 * k) / 2 + y * k];
await page.mouse.move(...P(520, 520)); await page.mouse.down(); for (const q of [[680, 520], [680, 740], [520, 740], [520, 525]]) await page.mouse.move(...P(...q), { steps: 6 }); await page.mouse.up();
await page.click('[data-znq="0"]'); await shot('zone-1'); await page.click('[data-znask]'); await page.waitForSelector('[data-apgo]'); await shot('zone-2');
ok(calls.length === 0 && (await page.textContent('#modalBody')).includes('quittent ton téléphone') && await page.locator('[data-apim] img').count() === 2, 'rien ne part avant la confirmation, qui dit ce qui est envoyé');
const fr = await page.evaluate(() => { const z = __deco.zn(), f = __deco.frameFor([400, 400, 800, 850], 1200, 900); return { f, s: z.strokes.length }; });
ok(fr.f.w < 1200 && fr.f.x >= 0 && fr.f.x + fr.f.w <= 1200.01 && fr.f.y + fr.f.h <= 900.01, 'le cadre envoyé est une partie de l\'image, sans déborder');
reply = await page.evaluate(() => { const c = document.createElement('canvas'); c.width = 300; c.height = 200; const x = c.getContext('2d'); x.fillStyle = '#0a0'; x.fillRect(0, 0, 300, 200); return c.toDataURL('image/png').split(',')[1]; });
await validerApercu(page); await page.waitForSelector('#baBox');
const g = JSON.parse(calls.find(c => c.url.includes(':generateContent')).body), imgs = g.contents[0].parts.filter(p => p.inline_data).length;
ok(calls.length === 1 && imgs === 2 && calls[0].url.includes('gemini-nano-banana-3') && /^\d:\d$/.test(g.generationConfig.imageConfig.aspectRatio), 'un seul envoi : la partie cadrée et sa version marquée');
const px = await page.evaluate(async id => { const s = __deco.state(), ps = await new Promise(r => { const q = indexedDB.open('atelier-deco', 1); q.onsuccess = () => { const a = q.result.transaction('ph').objectStore('ph').getAll(); a.onsuccess = () => r(a.result); }; }); const p = ps.find(x => x.kind === 'render'); const i = await createImageBitmap(p.blob), c = document.createElement('canvas'); c.width = i.width; c.height = i.height; const x = c.getContext('2d'); x.drawImage(i, 0, 0); const at = (a, b) => [...x.getImageData(a, b, 1, 1).data].slice(0, 3); return { w: i.width, before: p.before === id, inn: at(600, 630), out: at(300, 300), out2: at(850, 400), near: at(745, 620) }; }, photo);
const near = (a, b, t = 6) => a.every((v, i) => Math.abs(v - b[i]) <= t);
ok(px.w === 1200 && near(px.inn, [0, 170, 0], 8), 'la zone entourée est remplacée');
ok(near(px.out, [111, 163, 207]) && near(px.out2, [76, 64, 56]) && near(px.near, [217, 210, 196]), 'hors de la zone, l\'image de départ est conservée');
ok(px.before, 'le résultat garde le lien avec la photo d\'avant'); await shot('zone-3'); await page.click('#modal [data-close]');

/* ---------- Vider la pièce ---------- */
calls.length = 0; reply = await make(0, true); await page.click('nav [data-go="gouts"]'); await page.click('[data-go="photos"]');
await page.click(`[data-phmore="${photo}"]`); await page.click('[data-pht="empty"]'); await page.waitForSelector('[data-apgo]'); await shot('vider-1');
ok(calls.length === 0 && (await page.textContent('#modalBody')).includes('invente'), 'vider la pièce : confirmation et avertissement avant l\'envoi');
await validerApercu(page); await page.waitForSelector('#modal [data-pick]'); await page.click('#modal [data-pick]');
ok(calls.length === 1 && (await page.evaluate(() => __deco.room().photo)) !== photo, 'la pièce vidée devient la photo de base');
ok((await page.locator('#photoGrid .ph').count()) === 2, 'la photo d\'origine est conservée');

/* ---------- Contrôle de fidélité ---------- */
const same = await add(await make(0, true), { kind: 'render', before: photo }), noWin = await add(await make(0, false), { kind: 'render', before: photo }), moved = await add(await make(30, true), { kind: 'render', before: photo });
const fid = async id => { await page.evaluate(i => __deco.fidOpen(i), id); await page.waitForSelector('#fidCv'); return page.evaluate(() => { const F = __deco.fid(); return { n: F.lines.length, s: F.s0, bad: F.m.filter(x => x < .35).length, shift: F.shift }; }); };
calls.length = 0; const a = await fid(same), b = await fid(noWin); await shot('fidelite'); const c = await fid(moved);
ok(a.n >= 8 && a.s > .97 && !a.shift, `rendu identique : ${Math.round(a.s * 100)} % des lignes retrouvées`);
ok(b.bad >= 3 && b.s < a.s - .15, `fenêtre disparue : ${b.bad} lignes signalées (${Math.round(b.s * 100)} %)`);
ok(c.shift && c.shift.dx > 0, 'rendu décalé : le décalage est signalé'); ok(calls.length === 0, 'contrôle local, aucun envoi');

/* ---------- Sauvegarde ---------- */
ok(errs.length === 0, 'aucune erreur JavaScript' + (errs.length ? ' : ' + errs.slice(0, 3).join(' | ') : ''));
await browser.close(); srv.close(); console.log(fails ? `\n${fails} échec(s)` : '\nTout est bon.'); process.exit(fails ? 1 : 0);
