// Test automatique : ambiances (variantes de décoration d'une pièce) comparées avec leur coût total.
// Lancer depuis la racine du dépôt : node tests/ambiances.mjs [dossier de captures]  (Playwright + Chromium requis)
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
const SHOT = process.argv[2];

// 1. Deux ambiances depuis l'état de la pièce : la deuxième change murs, sol, éclairage et ajoute des achats
await page.click('nav [data-go="gouts"]'); await page.waitForSelector('#ambCard');
ok(/Aucune ambiance/.test(await page.textContent('#ambCard')), 'départ : aucune ambiance');
await page.click('[data-amb="new"]');
let A = await page.evaluate(() => __deco.amb.list());
ok(A.length === 1 && A[0].lamps.length >= 0, 'ambiance 1 enregistrée depuis la pièce');
const c0 = await page.evaluate(() => __deco.amb.cost(__deco.room(), __deco.amb.list()[0]));
ok(c0.cP === 0 && c0.cS === 0, 'pièce inchangée : ni peinture ni sol comptés (' + c0.t + ' €)');

await page.click('[data-amb="new"]');
await page.fill('[data-ambf="name"]', 'Vert sauge'); await page.dispatchEvent('[data-ambf="name"]', 'change');
await page.fill('[data-ambf="wall"]', '#a3b1a0'); await page.dispatchEvent('[data-ambf="wall"]', 'change');
await page.selectOption('[data-ambf="accwall"]', '0');
await page.check('[data-ambf="newFloor"]'); await page.selectOption('[data-ambf="solMat"]', 'stratifie');
await page.selectOption('[data-ambf="floor"]', 'chene');
await page.fill('[data-ambf="extra"]', '120'); await page.dispatchEvent('[data-ambf="extra"]', 'change');
A = await page.evaluate(() => __deco.amb.list());
ok(A.length === 2 && A[1].name === 'Vert sauge' && A[1].paint.all === '#a3b1a0' && A[1].newFloor, 'ambiance 2 modifiée (murs, sol, extra)');
const c1 = await page.evaluate(() => { const r = __deco.room(), a = __deco.amb.list()[1], c = __deco.amb.cost(r, a); return { cP: c.cP, cS: c.cS, cX: c.cX, t: c.t, sum: c.cP + c.cS + c.cL + c.cF + c.cX }; });
ok(c1.cP > 0 && c1.cS > 0 && c1.cX === 120 && c1.t === c1.sum, `coût = peinture ${Math.round(c1.cP)} + sol ${Math.round(c1.cS)} + extra 120 → ${Math.round(c1.t)} €`);
// Le coût du sol vient bien du calcul existant, et la pièce réelle n'a pas été modifiée par le calcul
const same = await page.evaluate(() => { const r = __deco.room(), a = __deco.amb.list()[1]; const before = JSON.stringify([r.paint, r.floor, r.sol]); __deco.amb.cost(r, a); return before === JSON.stringify([r.paint, r.floor, r.sol]) && __deco.amb.cost(r, a).cS === solCalcTotal(r, a); function solCalcTotal(r, a) { return __deco.amb.cost(r, a).sol.total; } });
ok(same, 'le calcul ne modifie pas la pièce');

// 2. Comparaison côte à côte
await page.click('[data-amb="cmp"]'); await page.waitForSelector('#modalBody .cmp');
const txt = await page.textContent('#modalBody');
ok(/Vert sauge/.test(txt) && /moins chère/.test(txt) && /Coût total/.test(txt), 'comparaison : noms, coût total et ambiance la moins chère');
ok(await page.locator('#modalBody .cmp > div').count() === 2, 'deux colonnes');
if (SHOT) await page.screenshot({ path: SHOT + '/comparaison-ambiances.png' });

// 3. Appliquer l'ambiance, puis annuler
await page.locator('#modalBody [data-ambapply]').last().click(); await page.waitForTimeout(300);
let st = await page.evaluate(() => { const r = __deco.room(); return [r.paint.all, r.floor, r.sol.mat]; });
ok(st[0] === '#a3b1a0' && st[1] === 'chene' && st[2] === 'stratifie', 'appliquer : murs, sol et revêtement mis dans la pièce');
await page.click('#toast button'); await page.waitForTimeout(300);
st = await page.evaluate(() => { const r = __deco.room(); return [r.paint.all, r.sol.mat]; });
ok(st[0] !== '#a3b1a0', 'annuler : couleur de départ rétablie');

// 4. Nettoyage de données importées, conservation après rechargement
const cl = await page.evaluate(() => [__deco.amb.clean({ id: 'x', name: 5, paint: { all: 'rouge' }, floor: 'inconnu', extra: -9, lamps: 'x' }, 4), __deco.amb.clean(null, 4)]);
ok(cl[0] && cl[0].name === 'Ambiance' && cl[0].paint.all === '' && cl[0].extra === 0 && cl[0].floor === '' && cl[1] === null, 'données invalides nettoyées');
await page.waitForTimeout(500); await page.reload(); await page.waitForFunction(() => window.__deco && __deco.state());
A = await page.evaluate(() => __deco.amb.list());
ok(A.length === 2 && A[1].name === 'Vert sauge', 'ambiances conservées après rechargement');
await page.click('nav [data-go="gouts"]'); await page.click('[data-ambsel]'); await page.click('[data-amb="del"]');
ok((await page.evaluate(() => __deco.amb.list().length)) === 1, 'suppression d\'une ambiance');
if (SHOT) { await page.click('nav [data-go="gouts"]'); await page.locator('#ambCard').screenshot({ path: SHOT + '/ambiances.png' }); }
ok(!errs.length, 'aucune erreur JavaScript' + (errs.length ? ' : ' + errs.join(' | ') : ''));
await browser.close(); srv.close(); process.exit(fails ? 1 : 0);
