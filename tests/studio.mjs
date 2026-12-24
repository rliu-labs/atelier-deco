// Test automatique : studio (cloisons modifiables, sens d'ouverture des portes et fenêtres, zones jour / nuit, meubles 2 en 1).
// Lancer depuis la racine du dépôt : node tests/studio.mjs [dossier de captures]  (Playwright + Chromium requis)
import { createRequire } from 'node:module';
const { chromium } = createRequire(import.meta.url)('playwright');
import http from 'node:http';
import { readFile } from 'node:fs/promises';
import { extname, join, normalize } from 'node:path';

const ROOT = process.cwd(), TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.svg': 'image/svg+xml', '.png': 'image/png', '.webmanifest': 'application/manifest+json', '.woff2': 'font/woff2' };
const srv = http.createServer(async (q, r) => { try { const f = join(ROOT, normalize(decodeURIComponent(new URL(q.url, 'http://x').pathname)).replace(/^\/+/, '') || 'index.html'); r.writeHead(200, { 'content-type': TYPES[extname(f)] || 'application/octet-stream' }); r.end(await readFile(f)); } catch { r.writeHead(404); r.end(); } });
await new Promise(ok => srv.listen(0, '127.0.0.1', ok));
let fails = 0; const ok = (c, m) => { console.log((c ? '✔ ' : '✘ ') + m); if (!c) fails++; };
const SHOTS = process.argv[2] || '';
const browser = await chromium.launch();
const page = await (await browser.newContext({ viewport: { width: 412, height: 915 }, isMobile: true, hasTouch: true })).newPage();
const errs = []; page.on('pageerror', e => errs.push(e.message));
await page.goto(`http://127.0.0.1:${srv.address().port}/index.html`); await page.click('#planNav [data-psec="meubler"]'); await page.waitForSelector('#studioCard h3');

// 1. Studio d'exemple
await page.click('[data-stdemo]'); await page.waitForTimeout(300);
let D = await page.evaluate(() => { const r = __deco.room(), st = __deco.studio; return { type: r.type, parts: r.parts.length, zk: r.zones.map(z => z.zk), bed: r.items.find(i => i.multi === 'lit-escamotable'), mom: st.moment(r) }; });
ok(D.type === 'Studio' && D.parts === 1 && D.zk.includes('nuit') && D.zk.includes('jour'), `studio d'exemple : verrière et zones ${D.zk.join(', ')}`);
ok(D.bed && !D.bed.ouvert && D.bed.d === 45 && D.mom === 'jour', 'lit escamotable replié en mode jour (45 cm)');
ok(await page.locator('#planBox svg [data-part]').count() === 1 && await page.locator('#planBox svg [data-zone]').count() >= 2, 'verrière et zones dessinées sur le plan');

// 2. Meuble 2 en 1 : le dos reste contre le mur quand on le déplie
await page.click('[data-stmom="nuit"]'); await page.waitForTimeout(200);
D = await page.evaluate(() => { const b = __deco.room().items.find(i => i.multi === 'lit-escamotable'); return { o: b.ouvert, d: b.d, back: b.x + b.d / 2 }; });
ok(D.o && D.d === 215 && Math.abs(D.back - 600) <= 1, `mode nuit : lit déplié sur 215 cm, dos toujours au mur (${D.back})`);
await page.click('[data-stmom="jour"]'); await page.waitForTimeout(200);
D = await page.evaluate(() => { const b = __deco.room().items.find(i => i.multi === 'lit-escamotable'); return { o: b.ouvert, back: b.x + b.d / 2, x: b.x }; });
ok(!D.o && Math.abs(D.back - 600) <= 1, 'mode jour : lit replié, même dos');

// 3. Les deux états sont contrôlés : un pouf devant l'armoire-lit ne gêne que la nuit
await page.evaluate(() => { const r = __deco.room(); r.items.push({ id: 'pouf', name: 'Pouf', w: 50, d: 50, h: 40, x: 470, y: 210, rot: 0 }); __deco.save(); __deco.drawPlan(); });
D = await page.evaluate(() => { const r = __deco.room(), T = __deco.studio.twoStateIssues(r), cur = __deco.evalTxt(); return { night: (T.find(x => x.m === 'nuit') || { iss: [] }).iss.map(i => i.t), cur }; });
ok(D.night.some(t => /Pouf/.test(t) && /chevauche/.test(t)) && !D.cur.some(t => /Pouf.*chevauche|chevauche.*Pouf/.test(t)), 'pouf : rien le jour, chevauche le lit déplié la nuit');
ok(await page.locator('#checks').getByText('En mode nuit').count() >= 1, 'section « les deux états » dans le contrôle');
await page.evaluate(() => { const r = __deco.room(); r.items = r.items.filter(i => i.id !== 'pouf'); r.scens.find(s => s.id === r.scen).items = r.items; __deco.save(); __deco.drawPlan(); });

// 4. Sens d'ouverture de la porte d'entrée : un meuble derrière la porte bloque vers l'intérieur, plus vers l'extérieur
await page.evaluate(() => { const r = __deco.room(); r.items.push({ id: 'meuble', name: 'Meuble à chaussures', w: 60, d: 30, h: 100, x: 220, y: 400, rot: 0 }); __deco.save(); __deco.drawPlan(); });
const doorBlock = () => page.evaluate(() => __deco.evalTxt().some(t => /Meuble à chaussures bloque l'ouverture de la porte/.test(t)));
ok(await doorBlock(), 'porte battante vers l\'intérieur : le meuble bloque son débattement');
const doorId = await page.evaluate(() => __deco.room().ops.find(o => o.type === 'porte').id);
await page.click('#planNav [data-psec="mesurer"]');
await page.selectOption(`[data-b="op.${doorId}.sens"]`, 'ext'); await page.waitForTimeout(200);
ok(!(await doorBlock()), 'porte ouvrant vers l\'extérieur : plus de débattement dans la pièce');
await page.selectOption(`[data-b="op.${doorId}.sens"]`, 'int');
await page.evaluate(() => { const it = __deco.room().items.find(i => i.id === 'meuble'); Object.assign(it, { w: 20, d: 20, x: 165, y: 345 }); __deco.save(); __deco.drawPlan(); });
const hingeA = await doorBlock();
await page.selectOption(`[data-b="op.${doorId}.gond"]`, 'b'); await page.waitForTimeout(200);
ok(!hingeA && await doorBlock(), 'gonds de l\'autre côté : le battant balaie l\'autre coin (quart de cercle)');
await page.selectOption(`[data-b="op.${doorId}.ouvre"]`, 'coulissante'); await page.waitForTimeout(200);
D = await page.evaluate(() => { const z = __deco.studio.zones(__deco.room()).find(z => z.o.type === 'porte'); return z && z.poly; });
ok(D && Math.abs(D[0][1] - D[2][1]) < 10, 'porte coulissante : seule une bande le long du mur reste à laisser libre');
await page.selectOption(`[data-b="op.${doorId}.ouvre"]`, 'battante'); await page.selectOption(`[data-b="op.${doorId}.gond"]`, 'a');
await page.evaluate(() => { const r = __deco.room(); r.items = r.items.filter(i => i.id !== 'meuble'); r.scens.find(s => s.id === r.scen).items = r.items; __deco.save(); __deco.drawPlan(); });

// 5. Fenêtre à vantaux : un meuble haut devant empêche de l'ouvrir ; coulissante, il ne fait que la masquer
await page.evaluate(() => { const r = __deco.room(); r.items.push({ id: 'arm', name: 'Armoire', w: 90, d: 40, h: 180, x: 470, y: 21, rot: 0 }); __deco.save(); __deco.drawPlan(); });
D = await page.evaluate(() => __deco.evalTxt().filter(t => /Armoire/.test(t) && /fenêtre/.test(t)));
ok(D.some(t => /empêche d'ouvrir la fenêtre/.test(t)) && !D.some(t => /masque/.test(t)), 'fenêtre à 2 vantaux : « empêche d\'ouvrir » remplace « masque »');
const winId = await page.evaluate(() => __deco.room().ops.find(o => o.type === 'fenetre').id);
await page.selectOption(`[data-b="op.${winId}.ouvre"]`, 'coulissante'); await page.waitForTimeout(200);
D = await page.evaluate(() => __deco.evalTxt().filter(t => /Armoire/.test(t) && /fenêtre/.test(t)));
ok(D.length === 1 && /masque/.test(D[0]), 'fenêtre coulissante : le meuble la masque seulement');
await page.evaluate(() => { const r = __deco.room(); r.items = r.items.filter(i => i.id !== 'arm'); r.scens.find(s => s.id === r.scen).items = r.items; __deco.save(); __deco.drawPlan(); });

// 6. Cloisons : ajout, meuble qui la traverse, passage avec porte, extrémité au milieu d'une fenêtre
D = await page.evaluate(() => { const r = __deco.room(); r.parts.push({ id: 'cl', genre: 'cloison', x1: 300, y1: 320, x2: 300, y2: 420, ep: 7, ht: 0, pw: 0, po: 0, ouvre: 'battante', gond: 'a', cote: 'g', ouvert: false }); __deco.save(); __deco.drawPlan(); return __deco.evalTxt(); });
ok(D.some(t => /Lit escamotable 140 : aucun passage/.test(t)), 'cloison qui ferme le passage vers le coin nuit : lit inaccessible signalé');
D = await page.evaluate(() => { const p = __deco.room().parts.find(p => p.id === 'cl'); p.pw = 73; p.po = 15; __deco.save(); __deco.drawPlan(); return __deco.evalTxt().filter(t => /aucun passage|atteint pas/.test(t)); });
ok(!D.length, 'avec une porte de 73 cm dans la cloison, on rejoint le coin nuit');
D = await page.evaluate(() => { const r = __deco.room(); r.items.push({ id: 'chaise', name: 'Chaise', w: 45, d: 45, h: 90, x: 270, y: 375, rot: 0 }); __deco.save(); __deco.drawPlan(); return __deco.evalTxt(); });
ok(D.some(t => /Chaise empêche d'ouvrir la porte de la cloison/.test(t)), 'chaise dans le débattement de la porte de cloison');
D = await page.evaluate(() => { const r = __deco.room(); r.items = r.items.filter(i => i.id !== 'chaise'); r.scens.find(s => s.id === r.scen).items = r.items; r.items.push({ id: 'buf', name: 'Buffet', w: 120, d: 45, h: 80, x: 300, y: 250, rot: 90 }); __deco.save(); __deco.drawPlan(); return __deco.evalTxt(); });
ok(D.some(t => /Buffet traverse la verrière/.test(t)), 'meuble qui traverse la verrière');
await page.evaluate(() => { const r = __deco.room(); r.items = r.items.filter(i => i.id !== 'buf'); r.scens.find(s => s.id === r.scen).items = r.items; r.parts = r.parts.filter(p => p.id !== 'cl'); r.scens.find(s => s.id === r.scen).parts = r.parts; __deco.save(); __deco.drawPlan(); });
D = await page.evaluate(() => { const p = __deco.room().parts[0], o = { ...p }; p.x1 = p.x2 = 470; const t = __deco.evalTxt(); Object.assign(p, o); __deco.drawPlan(); return t; });
ok(D.some(t => /arrive au milieu de la fenêtre du mur A/.test(t)), 'cloison qui tombe au milieu d\'une fenêtre');

// 7. Glisser une extrémité de la verrière au doigt (mode Cloisons) : calage 5 cm et accroche au mur
await page.click('#planNav [data-psec="meubler"]'); await page.click('[data-stmode="cloisons"]'); await page.waitForTimeout(150);
const pid = await page.evaluate(() => __deco.room().parts[0].id);
await page.click(`[data-stpsel="${pid}"]`); await page.waitForTimeout(300);
await page.locator('#sheet').scrollIntoViewIfNeeded(); await page.evaluate(() => document.querySelector('#sheet').scrollIntoView({ block: 'center' })); await page.waitForTimeout(800);
const cdp = await page.context().newCDPSession(page);
const touch = async (type, x, y) => cdp.send('Input.dispatchTouchEvent', { type, touchPoints: type === 'touchEnd' ? [] : [{ x, y }] });
const dragEnd = async (X, Y) => { const bb = await page.locator(`[data-ph="${pid}:2"]`).boundingBox(), svgBox = await page.locator('#planBox svg').boundingBox(), vb = await page.evaluate(() => { const v = document.querySelector('#planBox svg').viewBox.baseVal; return [v.x, v.y, v.width, v.height]; });
  const tx = svgBox.x + (X - vb[0]) / vb[2] * svgBox.width, ty = svgBox.y + (Y - vb[1]) / vb[3] * svgBox.height, sx = bb.x + bb.width / 2, sy = bb.y + bb.height / 2;
  await touch('touchStart', sx, sy); for (let k = 1; k <= 8; k++) await touch('touchMove', sx + (tx - sx) * k / 8, sy + (ty - sy) * k / 8); await touch('touchEnd'); await page.waitForTimeout(300); };
await dragEnd(300, 233);
D = await page.evaluate(() => __deco.room().parts[0]);
ok(D.x2 === 300 && D.y2 % 5 === 0 && Math.abs(D.y2 - 233) <= 8, `extrémité glissée et calée à 5 cm (${D.x2} ; ${D.y2})`);
await dragEnd(300, 411);
D = await page.evaluate(() => __deco.room().parts[0]);
ok(D.y2 === 420, `extrémité accrochée au mur C (y = ${D.y2})`);
await page.click('#undoBtn'); await page.waitForTimeout(300);
D = await page.evaluate(() => __deco.room().parts[0]);
ok(D.y2 !== 420, 'annuler revient en arrière');
await page.evaluate(() => { const p = __deco.room().parts[0]; p.y2 = 320; __deco.save(); __deco.drawPlan(); });
await page.click('[data-stmode="meubles"]');

// 8. Zones : le lit visible depuis l'entrée, puis caché par un claustra
D = await page.evaluate(() => __deco.studio.zoneReport(__deco.room()).msgs.map(m => m.t));
ok(D.some(t => /depuis la porte d'entrée/.test(t)), 'lit visible depuis l\'entrée signalé');
D = await page.evaluate(() => { const r = __deco.room(); r.items.push({ id: 'bib', name: 'Bibliothèque', w: 40, d: 30, h: 180, x: 345, y: 290, rot: 0 }); const t = __deco.studio.zoneReport(r).msgs.map(m => m.t); r.items.pop(); return t; });
ok(!D.some(t => /depuis la porte d'entrée/.test(t)), 'bibliothèque haute sur la ligne de vue : le lit est caché');
D = await page.evaluate(() => { const r = __deco.room(); const z = r.zones.find(z => z.zk === 'nuit'), j = r.zones.find(z => z.zk === 'jour'), o = [{ ...z }, { ...j }]; [z.x, j.x] = [0, 300]; const t = __deco.studio.zoneReport(r).msgs.map(m => m.t); Object.assign(z, o[0]); Object.assign(j, o[1]); return t; });
ok(D.some(t => /n'est pas dans la zone nuit/.test(t)) && D.some(t => /donne directement sur la zone nuit/.test(t)), 'zones inversées : lit hors zone nuit et entrée sur la zone nuit');
D = await page.evaluate(() => { const r = __deco.room(), v = r.parts[0], o = { ...v }; Object.assign(v, { genre: 'cloison', x1: 300, y1: 0, x2: 300, y2: 420, pw: 80, po: 330, ouvre: 'battante' }); const ops = r.ops, sv = ops.slice(); r.ops = ops.filter(o => o.type !== 'fenetre'); const t = __deco.studio.zoneReport(r).msgs.map(m => m.t); r.ops = sv; Object.assign(v, o); return t; });
ok(D.some(t => /zone nuit n'a pas de fenêtre/.test(t) && /cloison pleine/.test(t)), 'coin nuit fermé sans fenêtre : conseil de verrière');
// Proposition automatique
D = await page.evaluate(() => { const z = __deco.studio.zoneAuto(__deco.room()), n = z.find(x => x.zk === 'nuit'); return n && [n.x, n.w]; });
ok(D && D[0] === 300 && D[1] === 300, 'proposition : coin nuit calé sur la verrière');

// 9. Panneaux coulissants : ouverts le jour, fermés la nuit
await page.evaluate(() => { const p = __deco.room().parts[0]; p.genre = 'mobile'; p.ouvert = true; __deco.save(); __deco.drawPlan(); });
D = await page.evaluate(() => { const r = __deco.room(), st = __deco.studio; const a = st.partSpans(r.parts[0]); st.applyMoment(r.items, r.parts, 'nuit'); const b = st.partSpans(r.parts[0]); st.applyMoment(r.items, r.parts, 'jour'); return [a[0][1] - a[0][0], b[0][1] - b[0][0]]; });
ok(D[0] < 120 && D[1] === 320, `panneaux : repliés sur ${Math.round(D[0])} cm le jour, fermés sur 320 cm la nuit`);
await page.evaluate(() => { const p = __deco.room().parts[0]; p.genre = 'verriere'; p.ouvert = false; __deco.save(); __deco.drawPlan(); });

// 10. Ajouter un canapé convertible depuis la carte : posé dos au mur, à un endroit où il se déplie
// (le lit escamotable est mis de côté : on ne met pas deux lits doubles dans 25 m²)
await page.evaluate(() => { const r = __deco.room(), i = r.items.findIndex(x => x.multi === 'lit-escamotable'); window.__bed = r.items.splice(i, 1)[0]; __deco.save(); __deco.drawPlan(); });
await page.click('[data-maddm="canape-lit"]'); await page.waitForTimeout(300);
D = await page.evaluate(() => { const r = __deco.room(), it = r.items.find(i => i.multi === 'canape-lit'), a = __deco.studio.altItem(it), T = __deco.studio.twoStateIssues(r), cur = __deco.evalAll(); return { o: it.ouvert, d: it.d, d2: a.d, bad: [...cur, ...T.flatMap(x => x.iss)].filter(i => i.lv === 'e' && i.ids.includes(it.id)).length }; });
ok(!D.o && D.d === 95 && D.d2 === 215 && D.bad === 0, `canapé convertible posé replié, sans blocage déplié (${D.bad})`);

await page.evaluate(() => { const r = __deco.room(); r.items.splice(r.items.findIndex(x => x.multi === 'canape-lit'), 1, window.__bed); __deco.save(); __deco.drawPlan(); });
// 11. Prompt
D = await page.evaluate(() => __deco.buildPrompt());
ok(/Sens d'ouverture : .*porte du mur C : battante \(1 vantail\), gonds côté coin 3/.test(D) && /Séparations intérieures/.test(D) && /verrière atelier de 320 cm/.test(D) && /Zones de vie du studio : jour/.test(D) && /Meubles 2 en 1 : .*Lit escamotable 140 \(replié \(armoire\) 156 × 45 cm, déplié \(lit\) 156 × 215 cm\)/.test(D), 'prompt : sens d\'ouverture, séparations, zones et meubles 2 en 1');

// 12. Scénario dupliqué : il garde ses propres cloisons
await page.click('[data-dupscen]'); await page.waitForTimeout(300);
D = await page.evaluate(() => { const r = __deco.room(); r.parts[0].x1 = r.parts[0].x2 = 280; __deco.save(); const a = r.scens.map(s => s.parts[0].x1); return a; });
ok(D.length === 2 && D[0] === 300 && D[1] === 280, 'scénario 2 : cloison déplacée sans toucher au scénario 1');

// 13. 3D
await page.click('[data-view="3d"]'); await page.waitForTimeout(2500);
if (SHOTS) await page.locator('#sheet').screenshot({ path: `${SHOTS}/studio-3d.png` });
ok(await page.evaluate(() => { const v = __deco.v3d(); return !!(v && v.B && v.B.sc.children.length > 20); }), 'vue 3D construite avec la verrière et les meubles');
await page.click('[data-view="2d"]'); await page.waitForTimeout(300);
if (SHOTS) await page.locator('#sheet').screenshot({ path: `${SHOTS}/studio-plan.png` });

// 14. Rechargement
await page.waitForTimeout(900); await page.reload(); await page.waitForSelector('#studioCard h3');
D = await page.evaluate(() => { const r = __deco.room(); return { p: r.parts.length, z: r.zones.length, m: r.items.filter(i => i.multi).length, sc: r.scens.map(s => (s.parts || []).length) }; });
ok(D.p === 1 && D.z >= 2 && D.m === 2 && D.sc.join() === '1,1', `conservé après rechargement (${JSON.stringify(D)})`);

ok(!errs.length, 'aucune erreur JavaScript' + (errs.length ? ' : ' + errs.join(' | ') : ''));
await browser.close(); srv.close();
console.log(fails ? `${fails} échec(s)` : 'Tous les tests passent'); process.exit(fails ? 1 : 0);
