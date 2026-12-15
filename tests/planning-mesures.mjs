// Test automatique : planning de travaux (lots, dépendances, artisans, calendrier) et mesures fiables
// (assistant laser, compensation des diagonales, import de scan PLY / OBJ / RoomPlan).
// Lancer depuis la racine du dépôt : node tests/planning-mesures.mjs [dossier-captures]  (Playwright + Chromium requis)
import { createRequire } from 'node:module';
const { chromium } = createRequire(import.meta.url)('playwright');
import http from 'node:http';
import { readFile, writeFile, mkdtemp } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { extname, join, normalize } from 'node:path';

const ROOT = process.cwd(), SHOTS = process.argv[2], TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.svg': 'image/svg+xml', '.png': 'image/png', '.webmanifest': 'application/manifest+json', '.woff2': 'font/woff2' };
const srv = http.createServer(async (q, r) => { try { const f = join(ROOT, normalize(decodeURIComponent(new URL(q.url, 'http://x').pathname)).replace(/^\/+/, '') || 'index.html'); r.writeHead(200, { 'content-type': TYPES[extname(f)] || 'application/octet-stream' }); r.end(await readFile(f)); } catch { r.writeHead(404); r.end(); } });
await new Promise(ok => srv.listen(0, '127.0.0.1', ok));
const URL0 = `http://127.0.0.1:${srv.address().port}/index.html`;
let fails = 0; const ok = (c, m) => { console.log((c ? '✔ ' : '✘ ') + m); if (!c) fails++; };
const browser = await chromium.launch();
const ctx = await browser.newContext({ viewport: { width: 412, height: 915 }, deviceScaleFactor: 1, isMobile: true, hasTouch: true });
const page = await ctx.newPage(); const errs = []; page.on('pageerror', e => errs.push(e.message));
await page.goto(URL0); await page.waitForSelector('#planBox [data-item]');

// ---------- 1. Planning de travaux ----------
// Studio : pièce principale (exemple) + salle d'eau 2 × 1,8 m + kitchenette
await page.evaluate(() => { const S = __deco.state(); const mk = (name, type, w, d) => ({ id: name.replace(/\W/g, ''), name, type, height: 250, diag: '', walls: [{ len: w, turn: 90, label: '' }, { len: d, turn: 90, label: '' }, { len: w, turn: 90, label: '' }, { len: d, turn: 90, label: '' }], ops: [], items: [], photo: null, extra: '' });
  S.rooms.push(mk('Salle d eau', 'Salle de bain', 200, 180), mk('Kitchenette', 'Cuisine', 240, 160)); S.trav = { start: '2027-01-04', cal: 'we' }; __deco.save(); });
await page.waitForTimeout(900); await page.reload(); await page.waitForSelector('#planBox [data-item]');
await page.locator('nav [data-go="courses"]').tap(); await page.waitForTimeout(200);
const card = page.locator('#travauxCard');
ok((await card.locator('h2').innerText()).startsWith('Planning de travaux'), 'le planning est dans l\'onglet Courses');
await card.locator('[data-tvpreset="full"]').tap(); await page.waitForTimeout(150);
let P = await page.evaluate(() => __deco.travaux());
const T = (room, lot) => P.tasks.find(x => x.room === room && x.lot === lot);
ok(P.tasks.length > 25, `rénovation complète : ${P.tasks.length} étapes sur 3 pièces`);
ok(T('Salle d eau', 'spec') && T('Salle d eau', 'faience') && T('Kitchenette', 'cuisine') && !T('Chambre (exemple)', 'cuisine'), 'lots adaptés au type de pièce (étanchéité en salle d\'eau, cuisine dans la kitchenette)');
const before = (a, b) => a && b && a.end + a.lag * 2 <= b.start;
const room0 = 'Chambre (exemple)';
ok(before(T(room0, 'elec1'), T(room0, 'peintprep')) && before(T(room0, 'peintfin'), T(room0, 'sol')) && before(T(room0, 'sol'), T(room0, 'plinthes')) && before(T(room0, 'nett'), T(room0, 'meubles')), 'dépendances respectées : électricité → peinture → sol → plinthes, nettoyage → meubles');
ok(before(T('Salle d eau', 'ragreage'), T('Salle d eau', 'spec')) && before(T('Salle d eau', 'spec'), T('Salle d eau', 'faience')) && before(T('Salle d eau', 'faience'), T('Salle d eau', 'plomb2')), 'salle d\'eau : ragréage (séchage) → étanchéité → faïence → appareils');
ok(T('Kitchenette', 'cuisine').start >= 5 * 14, 'la cuisine attend son délai de livraison (5 semaines)');
// une équipe ne fait qu'une chose à la fois
const res = {}; P.tasks.forEach(x => { const k = x.who === 'moi' ? 'moi' : x.tr; (res[k] = res[k] || []).push(x); });
ok(Object.values(res).every(L => L.sort((a, b) => a.start - b.start).every((x, i) => i === 0 || L[i - 1].end <= x.start)), 'aucun artisan (ni toi) sur deux tâches à la fois');
// les artisans travaillent en semaine, l'utilisateur le week-end (début lundi 4 janvier 2027)
const dow = s => (1 + Math.floor(s / 2)) % 7;
ok(P.tasks.filter(x => x.who === 'pro').every(x => dow(x.start) >= 1 && dow(x.start) <= 5), 'artisans : débuts en semaine');
ok(P.tasks.filter(x => x.who === 'moi').every(x => dow(x.start) === 0 || dow(x.start) === 6), 'toi : débuts le week-end (rythme « week-ends »)');
ok(P.tasks.some(x => x.crit) && P.days > 0, `chemin critique trouvé, durée ${P.days} jours`);
const txt = await card.innerText();
ok(/Artisans à réserver/.test(txt) && /Électricien/.test(txt) && /Carreleur/.test(txt), 'liste des artisans à réserver');
ok(await card.locator('#tvGantt rect').count() > 30, 'diagramme de Gantt dessiné');
// modifier une durée et l'intervenant
const k0 = T(room0, 'peintfin').key;
await card.locator(`details[data-tvroom]`).first().locator('summary').tap();
await card.locator(`[data-tvwho="${k0}"]`).selectOption('pro'); await page.waitForTimeout(100);
await card.locator(`[data-tvj="${k0}"]`).fill('4'); await card.locator(`[data-tvj="${k0}"]`).dispatchEvent('change'); await page.waitForTimeout(100);
P = await page.evaluate(() => __deco.travaux());
ok(T(room0, 'peintfin').who === 'pro' && T(room0, 'peintfin').j === 4 && T(room0, 'peintfin').tr === 'peint', 'peinture confiée à un peintre, 4 jours');
// étape ajoutée à la main après la dépose
await card.locator('[data-tvnew]').fill('Changer le tableau électrique'); await card.locator('[data-tvnewtr]').selectOption('elec');
await card.locator('[data-tvnewafter]').selectOption(T(room0, 'depose').key); await card.locator('[data-tvadd]').tap(); await page.waitForTimeout(100);
P = await page.evaluate(() => __deco.travaux());
const cu = P.tasks.find(x => x.key.startsWith('c:'));
ok(cu && cu.start >= T(room0, 'depose').end && cu.tr === 'elec', 'étape perso placée après la dépose, chez l\'électricien');
ok(/Planning de travaux/.test(await page.evaluate(() => __deco.tvText())) && /BEGIN:VEVENT/.test(await page.evaluate(() => __deco.tvICS())), 'copie texte et agenda .ics');
await card.locator(`[data-tvdone="${T(room0, 'depose').key}"]`).check(); await page.waitForTimeout(900);
await page.reload(); await page.waitForSelector('#planBox [data-item]', { state: 'attached' });
P = await page.evaluate(() => __deco.travaux());
ok(P.tasks.length > 25 && T(room0, 'peintfin').j === 4 && P.tasks.some(x => x.key.startsWith('c:')) && await page.evaluate(() => !!__deco.state().trav.done[Object.keys(__deco.state().trav.done)[0]]), 'tout est conservé après rechargement');
if (SHOTS) { await page.locator('nav [data-go="courses"]').tap(); await page.waitForTimeout(200); await card.scrollIntoViewIfNeeded(); await page.screenshot({ path: join(SHOTS, 'planning-travaux.png'), fullPage: false }); await card.screenshot({ path: join(SHOTS, 'planning-travaux-carte.png') }); }

// ---------- 2. Assistant de mesures ----------
await page.evaluate(() => { const S = __deco.state(); S.cur = S.rooms[0].id; __deco.save(); });
await page.locator('nav [data-go="piece"]').tap(); await page.waitForTimeout(150);
await page.locator('#wallCard [data-mzopen]').tap(); await page.waitForSelector('[data-mzv="w0a"]');
// pièce réelle : 381,2 × 319,6 cm, coin 2 à 90,8° (trapèze léger) ; valeurs au laser (en mètres, comme lues sur l'écran)
const quad = await page.evaluate(() => { const a = 381.2, b = 319.6, ang = 90.8 * Math.PI / 180; const A = [0, 0], B = [a, 0], C = [a - b * Math.cos(ang), b * Math.sin(ang)], D = [0, 318.9];
  const d = (p, q) => Math.hypot(p[0] - q[0], p[1] - q[1]); return { AB: d(A, B), BC: d(B, C), CD: d(C, D), DA: d(D, A), AC: d(A, C), BD: d(B, D) }; });
const m = v => (v / 100).toFixed(3).replace('.', ',');
const fill = async (k, v) => { const f = page.locator(`[data-mzv="${k}"]`); await f.fill(v); await f.dispatchEvent('change'); await page.waitForTimeout(60); };
await fill('w0a', m(quad.AB)); await fill('w0b', m(quad.AB + .1)); await fill('w1a', m(quad.BC)); await fill('w1b', m(quad.BC - .1));
await fill('w2a', m(quad.CD)); await fill('w2b', m(quad.CD)); await fill('w3a', m(quad.DA)); await fill('w3b', m(quad.DA + .2));
await fill('h0', '2,512'); await fill('h1', '2,508');
let A = await page.evaluate(() => __deco.mz.analyse());
ok(A.warn.some(w => /diagonale/.test(w)), 'sans diagonale : l\'app demande de la mesurer');
await fill('d13', m(quad.AC)); await fill('d24', m(quad.BD));
A = await page.evaluate(() => __deco.mz.analyse());
ok(A.fit && A.fit.redund && Math.abs(A.len[0] - quad.AB) < .3 && Math.abs(A.len[1] - quad.BC) < .3, `murs compensés : A ${A.len[0].toFixed(1)}, B ${A.len[1].toFixed(1)} cm`);
const ang2 = 180 - Math.abs(A.turns[0]);
ok(Math.abs(ang2 - 90.8) < .2, `angle réel du coin 2 retrouvé : ${ang2.toFixed(2)}° (attendu 90,8°)`);
ok(A.ul.every(u => u > 0 && u < .5) && A.ua > 0 && A.ua < .05, `marges d'erreur : ± ${A.ul.map(u => (u * 10).toFixed(1)).join(' / ')} mm, surface ± ${A.ua.toFixed(3)} m²`);
ok(A.grade[0] === 'très bonne' && A.ok.some(t => /Contrôle croisé/.test(t)), 'fiabilité très bonne, contrôle croisé OK');
// une diagonale fausse de 4 cm est repérée
await fill('d24', m(quad.BD + 4)); A = await page.evaluate(() => __deco.mz.analyse());
ok(A.warn.some(w => /ne collent pas/.test(w)), 'une mesure fausse de 4 cm est signalée');
await fill('d24', m(quad.BD));
// mur pas droit : une 3e case apparaît
await fill('w2b', m(quad.CD + 2.5));
ok(await page.locator('[data-mzv="w2c"]').count() === 1, 'écart de 2,5 cm bas / haut : une 3e mesure est demandée');
await fill('w2c', m(quad.CD)); A = await page.evaluate(() => __deco.mz.analyse());
ok(Math.abs(A.len[2] - quad.CD) < .5, 'avec 3 mesures, la médiane écarte la valeur aberrante');
if (SHOTS) await page.locator('#modalBody').screenshot({ path: join(SHOTS, 'mesures-fiables.png') });
await page.locator('[data-mzapply]').tap(); await page.waitForTimeout(200);
const r = await page.evaluate(() => { const r = __deco.room(); return { walls: r.walls, height: r.height, mes: r.mes }; });
ok(Math.abs(r.walls[0].len - quad.AB) < .3 && Math.abs(r.walls[0].turn - 89.2) < .2 && Math.abs(r.height - 251) < .1 && r.mes && r.mes.tool === 'laser', 'appliqué au plan : longueurs, angle mesuré, hauteur 251 cm');
const wc = await page.locator('#wallCard').innerText();
ok(/Cotes prises au mètre laser/.test(wc) && /\(mesuré\)/.test(wc), 'la carte des murs affiche la fiabilité et l\'angle mesuré');
ok(await page.evaluate(() => { const p = __deco.room(); const v = (() => { let x = 0, y = 0, a = 0; for (const w of p.walls) { x += w.len * Math.cos(a); y += w.len * Math.sin(a); a += w.turn * Math.PI / 180; } return Math.hypot(x, y); })(); return v < 1; }), 'le contour se referme avec les angles mesurés');
// coller depuis l'app du laser
await page.locator('#wallCard [data-mzopen]').tap(); await page.locator('[data-mzclear]').tap(); await page.waitForTimeout(80);
await page.locator('#modalBody details summary').tap(); await page.locator('[data-mzpaste]').fill('3,812\n3,811 m\n3196 mm\n319,7 cm');
await page.locator('[data-mzfill]').tap(); await page.waitForTimeout(80);
const V = await page.evaluate(() => __deco.mz.state().vals);
ok(V.w0a === '381,2' && V.w0b === '381,1' && V.w1a === '319,6' && V.w1b === '319,7', 'valeurs collées réparties dans l\'ordre, unités converties');
await page.locator('[data-close]').last().tap();

// ---------- 3. Import de scan ----------
// Pièce en L de 420 × 360 cm avec un retrait de 120 × 140, hauteur 248, axe Y vertical, en mètres
const L = [[0, 0], [4.2, 0], [4.2, 2.2], [3.0, 2.2], [3.0, 3.6], [0, 3.6]];
const pts = []; let seed = 7; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
for (let i = 0; i < L.length; i++) { const [a, b] = [L[i], L[(i + 1) % L.length]], len = Math.hypot(b[0] - a[0], b[1] - a[1]);
  for (let k = 0; k < len * 900; k++) { const t = rnd(), h = rnd() * 2.48; if (i === 0 && t > .3 && t < .6 && h < 2.05) continue; // porte ouverte : trou dans le mur
    pts.push(a[0] + (b[0] - a[0]) * t + (rnd() - .5) * .01, h, a[1] + (b[1] - a[1]) * t + (rnd() - .5) * .01); } }
for (let k = 0; k < 20000; k++) { const x = rnd() * 4.2, z = rnd() * 3.6; if (x > 3 && z > 2.2) continue; pts.push(x, 0, z, x, 2.48, z); }
for (let k = 0; k < 6000; k++) pts.push(1 + rnd() * 1.6, rnd() * .45, .5 + rnd() * 2); // un lit
const ang = 23 * Math.PI / 180; for (let i = 0; i < pts.length; i += 3) { const x = pts[i], z = pts[i + 2]; pts[i] = x * Math.cos(ang) - z * Math.sin(ang) + 10; pts[i + 2] = x * Math.sin(ang) + z * Math.cos(ang) - 4; }
const n = pts.length / 3, head = `ply\nformat binary_little_endian 1.0\nelement vertex ${n}\nproperty float x\nproperty float y\nproperty float z\nproperty uchar red\nproperty uchar green\nproperty uchar blue\nend_header\n`;
const buf = Buffer.alloc(head.length + n * 15); buf.write(head, 0, 'latin1'); for (let i = 0; i < n; i++) { const o = head.length + i * 15; buf.writeFloatLE(pts[i * 3], o); buf.writeFloatLE(pts[i * 3 + 1], o + 4); buf.writeFloatLE(pts[i * 3 + 2], o + 8); buf.writeUInt8(200, o + 12); }
const dir = await mkdtemp(join(tmpdir(), 'scan-')), ply = join(dir, 'chambre.ply'); await writeFile(ply, buf);
await page.locator('#wallCard [data-mzopen]').tap(); await page.waitForTimeout(80);
const fc = page.waitForEvent('filechooser'); await page.locator('[data-mzscan]').tap(); await (await fc).setFiles(ply);
await page.waitForSelector('[data-scanapply]', { timeout: 20000 });
const SW = await page.evaluate(() => __deco.mz.scanWalls(__deco.mz.scan()));
const lens = SW.walls.map(w => w.len).sort((a, b) => b - a), want = [420, 360, 300, 220, 140, 120];
ok(SW.walls.length === 6 && lens.every((l, i) => Math.abs(l - want[i]) < 3), `scan PLY en L : ${SW.walls.length} murs, ${SW.walls.map(w => Math.round(w.len)).join(' / ')} cm (± 3 cm)`);
ok(Math.abs(SW.height - 248) <= 2 && SW.walls.filter(w => w.turn < 0).length === 1, `hauteur ${SW.height} cm, un angle rentrant`);
if (SHOTS) await page.locator('#modalBody').screenshot({ path: join(SHOTS, 'import-scan.png') });
await page.locator('[data-scanref]').fill('840'); await page.waitForTimeout(100);
ok(Math.abs(await page.evaluate(() => __deco.mz.scanWalls(__deco.mz.scan()).walls[0].len) - 840) < .5, 'recalage d\'échelle par une cote mesurée');
await page.locator('[data-scanref]').fill(''); await page.waitForTimeout(100);
const nR = await page.evaluate(() => __deco.state().rooms.length);
await page.locator('[data-scanapply="new"]').tap(); await page.waitForTimeout(200);
ok(await page.evaluate(() => __deco.state().rooms.length) === nR + 1 && await page.evaluate(() => __deco.room().walls.length) === 6, 'nouvelle pièce créée depuis le scan');
// OBJ (unités en cm, axe Z vertical) et RoomPlan JSON
const objTxt = []; for (let i = 0; i < pts.length; i += 3) objTxt.push(`v ${(pts[i] * 100).toFixed(1)} ${(-pts[i + 2] * 100).toFixed(1)} ${(pts[i + 1] * 100).toFixed(1)}`);
const O = await page.evaluate(t => { const R = __deco.mz.meshPlan(__deco.mz.objPts(t)); return { ...__deco.mz.scanWalls(R), unit: R.unit }; }, objTxt.join('\n'));
ok(O.walls.length === 6 && O.unit === 'cm' && Math.abs(O.height - 248) <= 2, `OBJ en cm, axe Z vertical : ${O.walls.length} murs, hauteur ${O.height} cm`);
const RP = await page.evaluate(() => { const wall = (x0, z0, x1, z1) => { const cx = (x0 + x1) / 2, cz = (z0 + z1) / 2, l = Math.hypot(x1 - x0, z1 - z0), ux = (x1 - x0) / l, uz = (z1 - z0) / l; return { dimensions: [l, 2.5, 0], transform: [ux, 0, uz, 0, 0, 1, 0, 0, -uz, 0, ux, 0, cx, 1.25, cz, 1] }; };
  const j = { walls: [wall(0, 0, 3.8, 0), wall(3.8, 0, 3.8, 3.2), wall(3.8, 3.2, 0, 3.2), wall(0, 3.2, 0, 0)], doors: [{ dimensions: [.83, 2.04, 0], transform: [1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 1.0, 1.02, 3.2, 1] }], windows: [{ dimensions: [1.2, 1.35, 0], transform: [1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 2.0, 1.575, 0, 1] }] };
  return __deco.mz.scanWalls(__deco.mz.roomPlanPlan(j)); });
ok(RP.walls.length === 4 && Math.abs(RP.walls[0].len - 380) < .5 && RP.height === 250 && RP.ops.length === 2 && RP.ops.some(o => o.type === 'fenetre' && Math.abs(o.sill - 90) < 1 && Math.abs(o.width - 120) < 1), 'RoomPlan JSON : murs, hauteur, porte et fenêtre (allège 90 cm)');

ok(!errs.length, 'aucune erreur JavaScript' + (errs.length ? ' : ' + errs.join(' | ') : ''));
await browser.close(); srv.close();
console.log(fails ? `\n${fails} échec(s)` : '\nTous les tests passent.'); process.exit(fails ? 1 : 0);
