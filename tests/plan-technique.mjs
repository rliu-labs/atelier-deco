// Test automatique : plan technique électricité et plomberie (proposition, contrôles NF C 15-100 indicatifs,
// volumes de la salle d'eau, pentes d'évacuation, tableau, pose au doigt, conservation après rechargement).
// Lancer depuis la racine du dépôt : node tests/plan-technique.mjs [dossier-captures]  (Playwright + Chromium requis)
import { createRequire } from 'node:module';
const { chromium } = createRequire(import.meta.url)('playwright');
import http from 'node:http';
import { readFile } from 'node:fs/promises';
import { extname, join, normalize } from 'node:path';

const ROOT = process.cwd(), SHOTS = process.argv[2], TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.svg': 'image/svg+xml', '.png': 'image/png', '.webmanifest': 'application/manifest+json', '.woff2': 'font/woff2' };
const srv = http.createServer(async (q, r) => { try { const f = join(ROOT, normalize(decodeURIComponent(new URL(q.url, 'http://x').pathname)).replace(/^\/+/, '') || 'index.html'); r.writeHead(200, { 'content-type': TYPES[extname(f)] || 'application/octet-stream' }); r.end(await readFile(f)); } catch { r.writeHead(404); r.end(); } });
await new Promise(ok => srv.listen(0, '127.0.0.1', ok));
let fails = 0; const ok = (c, m) => { console.log((c ? '✔ ' : '✘ ') + m); if (!c) fails++; };
const browser = await chromium.launch();
const ctx = await browser.newContext({ viewport: { width: 412, height: 915 }, isMobile: true, hasTouch: true });
await ctx.grantPermissions(['clipboard-read', 'clipboard-write']);
const page = await ctx.newPage();
const errs = []; page.on('pageerror', e => errs.push(e.message));
const url = `http://127.0.0.1:${srv.address().port}/index.html`;
await page.goto(url); await page.click('#planNav [data-psec="travaux"]'); await page.waitForSelector('#techCard h3');

// 1. Chambre d'exemple
await page.click('[data-tkauto]'); await page.waitForTimeout(250);
let A = await page.evaluate(() => { const p = __deco.room().tech.pts, k = __deco.techChecks(); return { t: p.map(x => x.t), ex: p.filter(x => x.ex).length, e: k.out.filter(c => c.lv === 'e').map(c => c.t), w: k.out.filter(c => c.lv === 'w').map(c => c.t) }; });
ok(A.t.includes('dcl') && A.t.includes('vv') && A.t.includes('rj45'), `chambre : point lumineux, va-et-vient, RJ45 (${A.t.join(' ')})`);
ok(A.t.filter(t => t === 'prise' || t === 'prise2').length >= 3, 'chambre : au moins 3 prises');
ok(A.ex === 1, 'chambre : la prise existante est reprise');
ok(!A.e.length && !A.w.some(t => /Prises :|interrupteur/.test(t)), 'chambre : aucun contrôle en défaut' + (A.e.length + A.w.length ? ' : ' + [...A.e, ...A.w].join(' | ') : ''));
ok(await page.locator('#planBox svg [data-tk]').count() === 1, 'calque technique affiché sur le plan');

// 2. Pose au doigt : une prise touchée près du mur B
await page.selectOption('[data-tktype]', 'prise');
await page.click('[data-tkplace]'); await page.waitForTimeout(900);
const n0 = await page.evaluate(() => __deco.room().tech.pts.length);
let y0 = -1; for (let i = 0; i < 30; i++) { await page.waitForTimeout(150); const y = await page.evaluate(() => scrollY); if (y === y0) break; y0 = y; }
const box = await page.evaluate(() => { const svg = document.querySelector('#planBox svg'), r = __deco.room(), m = svg.getScreenCTM(), p = svg.createSVGPoint(); p.x = 380 - 5; p.y = 250; const q = p.matrixTransform(m); return { x: q.x, y: q.y }; });
await page.mouse.click(box.x, box.y); await page.waitForTimeout(200);
const placed = await page.evaluate(() => __deco.room().tech.pts.at(-1));
ok(await page.evaluate(() => __deco.room().tech.pts.length) === n0 + 1 && placed.t === 'prise' && placed.wall === 1 && Math.abs(placed.offset - 250) <= 10, `prise posée au doigt sur le mur B à ${placed.offset} cm`);
// corriger sa hauteur dans la liste
await page.fill(`[data-tkrow="${placed.id}"] [data-tkf="h"]`, '2'); await page.dispatchEvent(`[data-tkrow="${placed.id}"] [data-tkf="h"]`, 'change');
ok(await page.evaluate(id => __deco.techChecks().out.some(c => c.lv === 'e' && /trop bas/.test(c.t)), placed.id), 'prise à 2 cm du sol signalée');
await page.click(`[data-tkrow="${placed.id}"] [data-tkdel]`);

// 3. Studio : pièce principale avec coin cuisine, lave-linge, lit, canapé, bureau
const B = await page.evaluate(() => { const r = __deco.room(); r.type = 'Autre'; r.name = 'Studio'; r.walls = [600, 450, 600, 450].map(len => ({ len, turn: 90, label: '' }));
  r.ops = [{ id: 'd1', type: 'porte', wall: 2, offset: 450, width: 83, height: 204, sill: 0 }, { id: 'f1', type: 'fenetre', wall: 0, offset: 380, width: 140, height: 135, sill: 90 }];
  r.items = [{ id: 'k1', name: 'Évier', w: 100, d: 60, h: 90, x: 50, y: 30, rot: 0 }, { id: 'k2', name: 'Plan de travail', w: 100, d: 60, h: 90, x: 150, y: 30, rot: 0 }, { id: 'k3', name: 'Plaque de cuisson', w: 60, d: 60, h: 90, x: 230, y: 30, rot: 0 },
    { id: 'k4', name: 'Lave-linge', w: 60, d: 60, h: 85, x: 290, y: 30, rot: 0 }, { id: 'k5', name: 'Réfrigérateur', w: 60, d: 65, h: 180, x: 33, y: 140, rot: 270 },
    { id: 'b1', name: 'Lit', w: 140, d: 200, h: 45, x: 500, y: 300, rot: 90 }, { id: 's1', name: 'Canapé', w: 200, d: 90, h: 80, x: 250, y: 400, rot: 180 }, { id: 'o1', name: 'Bureau', w: 120, d: 60, h: 75, x: 570, y: 100, rot: 90 }];
  r.tech = { pts: [] }; r.tech.pts = __deco.techAuto(); __deco.save(); __deco.drawPlan();
  const p = r.tech.pts, k = __deco.techChecks(); return { t: p.map(x => x.t), spe: p.filter(x => x.t === 'spe').map(x => x.app), hotte: p.some(x => x.app === 'hotte' && x.h >= 180), top: p.filter(x => (x.t === 'prise' || x.t === 'prise2') && x.h === 110).length, e: k.out.filter(c => c.lv === 'e').map(c => c.t), w: k.out.filter(c => c.lv === 'w').map(c => c.t), k: k.out.filter(c => c.lv === 'k').map(c => c.t) }; });
ok(B.spe.includes('plaque') && B.spe.includes('ll'), `studio : circuits spécialisés plaque et lave-linge (${B.spe.join(', ')})`);
ok(B.hotte && B.top >= 2, `studio : prise de hotte à 1,80 m et ${B.top} prises au-dessus du plan de travail`);
ok(['ef', 'ec', 'evac', 'vmc', 'rj45', 'tv'].every(t => B.t.includes(t)) || ['ef', 'ec', 'evac', 'vmc', 'rj45'].every(t => B.t.includes(t)), 'studio : eau froide, eau chaude, évacuation, VMC, RJ45');
ok(!B.e.length, 'studio : rien d\'interdit dans la proposition' + (B.e.length ? ' : ' + B.e.join(' | ') : ''));
ok(B.k.some(t => /Prises : \d+ pour 5/.test(t)) && B.k.some(t => /Coin cuisine/.test(t)), 'studio : 5 prises (pièce principale) et coin cuisine conformes');
ok(B.w.some(t => /chute/.test(t)), 'studio : invitation à placer la chute');
// prise au-dessus de l'évier
const bad = await page.evaluate(() => { const r = __deco.room(); r.tech.pts.push({ id: 'zz', t: 'prise', wall: 0, offset: 50, h: 110, app: '', ex: false, sol: false, note: '' }); const k = __deco.techChecks(); r.tech.pts.pop(); return k.out.some(c => c.lv === 'e' && /au-dessus de l'évier/.test(c.t)) && k.bad.has('zz'); });
ok(bad, 'prise au-dessus de l\'évier interdite');
// chute et pentes
const S1 = await page.evaluate(() => { const r = __deco.room(); r.tech.pts.push({ id: 'ch', t: 'chute', wall: 0, offset: 10, h: 0, app: '', ex: false, sol: false, note: '' }); const k = __deco.techChecks(); return k.out.filter(c => /jusqu'à la chute/.test(c.t)).map(c => c.lv + ' ' + c.t); });
ok(S1.length >= 2 && S1.some(t => /^k .*ça passe/.test(t)), `pentes calculées (${S1.length} évacuations)`);

// 4. Salle d'eau : volumes de la douche
const C = await page.evaluate(() => { const r = __deco.room(); r.type = 'Salle de bain'; r.name = 'Salle d\'eau'; r.walls = [220, 200, 220, 200].map(len => ({ len, turn: 90, label: '' }));
  r.ops = [{ id: 'd2', type: 'porte', wall: 2, offset: 30, width: 73, height: 204, sill: 0 }];
  r.items = [{ id: 'u1', name: 'Douche', w: 90, d: 90, h: 10, x: 45, y: 45, rot: 0 }, { id: 'u2', name: 'Lavabo', w: 60, d: 45, h: 85, x: 160, y: 23, rot: 0 }, { id: 'u3', name: 'WC', w: 40, d: 65, h: 80, x: 187, y: 150, rot: 270 }];
  r.tech = { pts: __deco.techAuto() }; const k1 = __deco.techChecks();
  r.tech.pts.push({ id: 'pv', t: 'prise', wall: 0, offset: 100, h: 110, app: '', ex: false, sol: false, note: '' }); const k2 = __deco.techChecks(); r.tech.pts.pop(); __deco.save(); __deco.drawPlan();
  return { t: r.tech.pts.map(x => x.t), wc: r.tech.pts.some(x => x.t === 'evac' && x.app === 'wc' && x.sol), e1: k1.out.filter(c => c.lv === 'e').map(c => c.t), e2: k2.out.some(c => c.lv === 'e' && /volume 2/.test(c.t)) && k2.bad.has('pv'), vmc: r.tech.pts.some(x => x.t === 'vmc') }; });
ok(!C.e1.length, 'salle d\'eau : proposition sans prise dans les volumes' + (C.e1.length ? ' : ' + C.e1.join(' | ') : ''));
ok(C.e2, 'salle d\'eau : prise à 55 cm du receveur refusée (volume 2)');
ok(C.wc && C.vmc && C.t.filter(t => t === 'ef').length >= 3, 'salle d\'eau : WC Ø 100 au sol, VMC, arrivées douche, lavabo et WC');
ok(await page.locator('#planBox svg [data-tk] polygon').count() >= 1, 'volume 2 dessiné sur le plan');

// 5. Tableau, copie, toutes les pièces
const T = await page.evaluate(() => __deco.techBoard());
ok(T && T.n >= 3 && T.cL >= 1 && T.cP >= 1 && T.cV === 1, `tableau : ≈ ${T && T.n} circuits`);
await page.click('[data-tkcopy]'); await page.waitForTimeout(200);
const txt = await page.evaluate(() => navigator.clipboard.readText());
ok(/PLOMBERIE/.test(txt) && /NF C 15-100/.test(txt) && /TABLEAU/.test(txt), 'texte copié pour l\'artisan');
if (SHOTS) { await page.locator('#sheet').screenshot({ path: join(SHOTS, 'plan-technique-salle-eau.png') }); await page.locator('#techCard').screenshot({ path: join(SHOTS, 'plan-technique-carte.png') }); }

// 6. Conservation après rechargement, données invalides filtrées
await page.evaluate(() => { const r = __deco.room(); r.tech.pts.push({ id: 'bad1', t: 'bidon', wall: 0, offset: 1 }, { id: 'bad2', t: 'prise', wall: 99, offset: 1 }); __deco.save(); });
await page.waitForTimeout(900); await page.reload(); await page.waitForSelector('#techCard h3');
const R = await page.evaluate(() => { const p = __deco.room().tech.pts; return { n: p.length, bad: p.some(x => x.id === 'bad1' || x.id === 'bad2') }; });
ok(R.n >= 8 && !R.bad, `plan conservé après rechargement (${R.n} points), points invalides écartés`);
ok(!errs.length, 'aucune erreur JavaScript' + (errs.length ? ' : ' + errs.join(' | ') : ''));
await browser.close(); srv.close();
console.log(fails ? `${fails} échec(s)` : 'Tous les tests passent'); process.exit(fails ? 1 : 0);
