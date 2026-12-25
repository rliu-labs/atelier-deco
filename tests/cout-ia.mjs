// Test automatique : journal local des appels IA, écran « Coût IA », plafond relevable, tarifs dans un seul fichier.
// Lancer depuis la racine du dépôt : node tests/cout-ia.mjs  (Playwright + Chromium requis). Les appels réseau sont simulés.
import { createRequire } from 'node:module';
const { chromium } = createRequire(import.meta.url)('playwright');
import http from 'node:http';
import { activerIA, validerApercu } from './commun/ia.mjs';
import { readFile } from 'node:fs/promises';
import { extname, join, normalize } from 'node:path';

const ROOT = process.cwd(), TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.svg': 'image/svg+xml', '.png': 'image/png', '.webmanifest': 'application/manifest+json', '.woff2': 'font/woff2' };
const srv = http.createServer(async (q, r) => { try { const f = join(ROOT, normalize(decodeURIComponent(new URL(q.url, 'http://x').pathname)).replace(/^\/+/, '') || 'index.html'); r.writeHead(200, { 'content-type': TYPES[extname(f)] || 'application/octet-stream' }); r.end(await readFile(f)); } catch { r.writeHead(404); r.end(); } });
await new Promise(ok => srv.listen(0, '127.0.0.1', ok));
let fails = 0; const ok = (c, m) => { console.log((c ? '✔ ' : '✘ ') + m); if (!c) fails++; };
const near = (a, b, e = 1e-6) => Math.abs(a - b) <= e;
const browser = await chromium.launch();
const ctx = await browser.newContext({ viewport: { width: 412, height: 915 }, isMobile: true, hasTouch: true });
const page = await ctx.newPage();
const errs = []; page.on('pageerror', e => errs.push(e.message));
const hosts = new Set(); page.on('request', q => { const u = new URL(q.url()); if (!/^(127\.0\.0\.1|localhost)$/.test(u.hostname) && /^https?:$/.test(u.protocol)) hosts.add(u.hostname); });
const URL0 = `http://127.0.0.1:${srv.address().port}/index.html`;
const png = 'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==';
const SECRET_PROMPT = 'MOT-DE-PASSE-DE-TEST-ZZZ';
let oaiUsage = { input_tokens: 1000, input_tokens_details: { text_tokens: 400, image_tokens: 600 }, output_tokens: 4160 };
await page.route(/googleapis\.com|api\.openai\.com/, async route => {
  const u = route.request().url();
  if (u.includes('images/edits')) return route.fulfill({ json: { data: [{ b64_json: png }], usage: oaiUsage } });
  if (u.includes(':generateContent')) return route.fulfill({ json: { candidates: [{ content: { parts: [{ inlineData: { mimeType: 'image/png', data: png } }] } }], usageMetadata: { promptTokenCount: 2000, candidatesTokenCount: 1300, thoughtsTokenCount: 200 } } });
  return route.fulfill({ json: { models: [], data: [] } });
});
const load = async () => { await page.goto(URL0); await page.waitForSelector('#iaCard h2', { state: 'attached' }); await page.evaluate(() => document.querySelector('[data-go="rendu"]').click()); };
await load();
await page.waitForSelector('#gemProv'); await page.click('[data-mode="plan3d"]'); await activerIA(page, 'gemini'); await activerIA(page, 'openai');
await page.selectOption('#gemProv', 'gemini'); await page.fill('#gemKey', 'AIza' + 'b'.repeat(35)); await page.click('[data-gemsave]'); await page.waitForSelector('#budCap');
const log = () => page.evaluate(() => JSON.parse(JSON.stringify(__deco.bud.log())));
const bud = () => page.evaluate(() => { const b = __deco.bud; return { cap: b.get().cap, spent: b.spent(), st: b.state() }; });
const gen = async () => { await page.click('[data-gemn="1"]'); await page.click('[data-gemgo]'); await validerApercu(page); await page.waitForFunction(() => /ajoutée|Plafond|dépasserait/.test(document.querySelector('#gemOut')?.textContent || ''), null, { timeout: 30000 }); };
const modalText = () => page.evaluate(() => document.querySelector('#modalBody').textContent);
const openCost = async () => { await page.evaluate(() => document.querySelector('[data-logshow]').click()); await page.waitForFunction(() => /Coût IA/.test(document.querySelector('#modalBody')?.textContent || '')); };
const closeModal = () => page.evaluate(() => { document.querySelector('#modal').style.display = 'none'; });

// 1. Le journal enregistre date, fonction, modèle, jetons et coût estimé
ok((await log()).length === 0, 'journal vide au départ');
await gen();
let L = await log(), e = L[0];
ok(L.length === 1 && e.fn === 'rendu' && e.m === 'gemini-nano-banana-2.1' && e.i === 2000 && e.o === 1500, `appel Gemini journalisé (fonction ${e?.fn}, modèle ${e?.m}, ${e?.i} → ${e?.o} jetons)`);
ok(near(e.c, 0.034 + 2000 * .5 / 1e6, 1e-4) && /^\d{4}-\d{2}-\d{2}T/.test(e.t) && Math.abs(Date.now() - Date.parse(e.t)) < 120000, `date et coût estimé (${e.c} €) enregistrés`);
ok(JSON.stringify(Object.keys(e).sort()) === '["c","fn","i","m","o","t"]', 'seuls date, fonction, modèle, jetons et coût sont stockés');
await page.selectOption('#gemProv', 'openai'); await page.fill('#gemKey', 'sk-' + 'c'.repeat(40)); await page.click('[data-gemsave]'); await page.waitForSelector('#budCap');
await page.evaluate(t => { const p = document.querySelector('#prompt'); if (p) p.value = t; }, SECRET_PROMPT);
await gen(); L = await log(); e = L[1];
ok(L.length === 2 && e.m === 'gpt-image-2.6-sunburst' && e.i === 1000 && e.o === 4160 && near(e.c, 0.1316, 1e-4), `appel OpenAI journalisé (${e?.i} → ${e?.o} jetons, ${e?.c} €)`);
const dump = await page.evaluate(() => JSON.stringify(__deco.bud.log()) + JSON.stringify(__deco.bud.get()));
ok(!dump.includes(SECRET_PROMPT) && !dump.includes(png.slice(0, 20)) && !/AIza|sk-c/.test(dump), 'ni texte de demande, ni image, ni clé dans le journal');
ok(!(await page.evaluate(() => JSON.stringify(__deco.state()))).includes('"gemlog"'), 'le journal n\'est pas dans l\'état du projet (ni sauvegardes)');
await page.selectOption('#gemProv', 'gemini'); await page.waitForSelector('#budCap');

// 2. Écran « Coût IA » : total, par fonction, nombre d'appels, mois précédent
await page.evaluate(() => { const b = __deco.bud, d = new Date(); d.setUTCDate(1); d.setUTCMonth(d.getUTCMonth() - 1);
  b.logAdd({ fn: 'detection', model: 'gemini-test', tin: 10, tout: 20 }, 0.5); b.log()[b.log().length - 1].t = d.toISOString();
  b.logAdd({ fn: 'vider', model: 'gemini-test', tin: 5, tout: 5 }, 0.25); });
await openCost();
let t = await modalText();
const total = (0.034 + 0.001) + 0.1316 + 0.25;
ok(t.includes('Coût IA') && t.includes('3 appels') && t.includes('Rendu d\'image') && t.includes('Pièce vidée') && (await page.evaluate(() => document.querySelector('#modalBody table').textContent)).indexOf('Détection') < 0, 'écran : nombre d\'appels et coût par fonction (le mois précédent n\'est pas mélangé)');
ok(/0,45\s*€/.test(t) || /0,46\s*€/.test(t) || /0,4[0-9]\s*€/.test(t), 'total du mois affiché');
ok(/par rapport au mois précédent/.test(t) && /0,50\s*€/.test(t), 'comparaison avec le mois précédent');
ok(t.includes('estimations') && t.includes('tarifs-ia.js'), 'indique que le coût est une estimation et d\'où viennent les tarifs');
const ver = await page.evaluate(() => __deco.bud.tar().verifie);
ok(/^\d{4}-\d{2}-\d{2}$/.test(ver) && t.includes(String(+ver.slice(0, 4))), `date de dernière vérification des tarifs affichée (${ver})`);
await closeModal();

// 3. Tarifs : un seul fichier de configuration, sans secret, bien formé
const tar = await page.evaluate(() => JSON.parse(JSON.stringify(__deco.bud.tar())));
const nums = [tar.euroParDollar, tar.gemini.imageInconnue, tar.gemini.texte.entree, tar.gemini.texte.sortie, tar.openai.imageRepli, ...Object.values(tar.openai.jetons), tar.detection.repli, tar.detection.minimum, ...tar.gemini.modeles.flatMap(m => Object.values(m.p))];
ok(nums.every(n => typeof n === 'number' && n > 0 && isFinite(n)) && tar.gemini.modeles.length >= 3, 'tarifs bien formés (nombres positifs)');
const src = await readFile(join(ROOT, 'tarifs-ia.js'), 'utf8'), app = await readFile(join(ROOT, 'app.js'), 'utf8');
ok(!/AIza[\w-]{20}|sk-[\w-]{20}|@|password|token\s*[:=]\s*['"]/i.test(src.replace(/jetons|tokens/g, '')), 'aucun secret ni adresse dans le fichier de tarifs');
ok(!/\.034|\.134|\.051/.test(app), 'plus aucun prix en dur dans app.js');
await page.evaluate(() => { __deco.bud.tar().gemini.modeles[0].p['1K'] = 0.1; });
const before = (await log()).length; await gen(); L = await log();
ok(L.length === before + 1 && near(L[L.length - 1].c, 0.1 + 0.001, 1e-4), 'changer un tarif dans le fichier change le coût estimé');
await page.evaluate(() => { __deco.bud.tar().gemini.modeles[0].p['1K'] = 0.034; });

// 4. Plafond : 80 %, 100 %, bouton pour relever
await page.fill('#budCap', '2'); await page.dispatchEvent('#budCap', 'change');
let b = await bud();
await page.evaluate(v => { const k = __deco.bud, tk = k.reserve(0); k.commit(tk, v); }, 1.6 - b.spent);
b = await bud(); ok(b.st === 'warn', 'avertissement à 80 %');
await openCost(); t = await modalText();
ok(t.includes('plus de 80 %') && t.includes('Relever le plafond'), 'l\'écran Coût IA prévient à 80 % et propose de relever le plafond'); await closeModal();
await page.evaluate(() => { const k = __deco.bud, tk = k.reserve(0); k.commit(tk, 1); });
b = await bud(); ok(b.st === 'block', 'coupure à 100 %');
const n0 = (await log()).length; await page.click('[data-gemn="1"]'); await page.evaluate(() => document.querySelector('[data-gemgo]')?.disabled);
ok(await page.evaluate(() => document.querySelector('[data-gemgo]').disabled), 'bouton « Générer » désactivé à 100 %');
ok(await page.isVisible('#budCard [data-budraise]'), 'bouton « Relever le plafond » dans la carte');
await page.evaluate(() => document.querySelector('#budCard [data-budraise]').click());
await page.fill('#budNew', '0'); await page.click('[data-budraiseok]');
b = await bud(); ok(b.cap === 2 && b.st === 'block', 'nouveau plafond invalide refusé');
await page.fill('#budNew', '10'); await page.click('[data-budraiseok]');
b = await bud(); ok(b.cap === 10 && b.st === 'ok', 'plafond relevé : les appels sont de nouveau permis');
ok(!(await page.evaluate(() => document.querySelector('[data-gemgo]').disabled)), 'bouton « Générer » réactivé');
ok((await log()).length === n0, 'aucun appel parti pendant le blocage');
// relever depuis l'écran Coût IA
await page.fill('#budCap', '1'); await page.dispatchEvent('#budCap', 'change');
await openCost(); await page.evaluate(() => document.querySelector('#modalBody [data-budraise]').click());
await page.fill('#budNew', '20'); await page.click('[data-budraiseok="cout"]');
await page.waitForFunction(() => /Coût IA/.test(document.querySelector('#modalBody')?.textContent || ''));
b = await bud(); ok(b.cap === 20, 'relever depuis l\'écran Coût IA, puis retour à l\'écran'); await closeModal();

// 5. Persistance, effacement, données corrompues
await load(); await page.waitForSelector('#budCard');
const n1 = (await log()).length; ok(n1 >= 5, `journal conservé après rechargement (${n1} entrées)`);
await page.evaluate(() => document.querySelector('[data-logshow]').click()); await page.evaluate(() => document.querySelector('[data-logclear]').click());
await page.evaluate(() => document.querySelector('[data-logclearok]').click());
ok((await log()).length === 0, 'journal effaçable');
const cl = await page.evaluate(() => __deco.bud.logClean([{ t: '2026-12-01T10:00:00Z', fn: 'rendu', m: 'ok', i: 1, o: 2, c: 1, texte: 'secret' }, { t: 'x', fn: 'rendu', c: 1 }, { t: '2026-12-01T10:00:00Z', fn: 'inconnu', c: 1 }, { t: '2026-12-01T10:00:00Z', fn: 'rendu', c: -1 }, null, 'a']).map(o => Object.keys(o).sort().join()));
ok(JSON.stringify(cl) === '["c,fn,i,m,o,t"]', 'entrées corrompues écartées, champs inconnus supprimés');
ok(JSON.stringify(await page.evaluate(() => __deco.bud.logClean('x'))) === '[]', 'journal illisible remplacé par un journal vide');

// 6. Anglais
await page.evaluate(() => localStorage.setItem('atelier-deco-langue', 'en')); await load(); await page.waitForSelector('#budCard');
await page.evaluate(() => { const k = __deco.bud; k.logAdd({ fn: 'rendu', model: 'm', tin: 1, tout: 2 }, 0.1); });
await page.evaluate(() => document.querySelector('[data-logshow]').click());
t = await modalText();
ok(t.includes('AI cost') && t.includes('By feature') && t.includes('estimates') && !/Coût|Par fonction|estimations/.test(t), 'écran Coût IA en anglais');
await page.evaluate(() => localStorage.setItem('atelier-deco-langue', 'fr')); await load();

// 7. Contraintes : aucune permission, aucun service de plus
const csp = (await readFile(join(ROOT, 'index.html'), 'utf8')).match(/connect-src ([^;"]+)/)[1];
ok(csp === "'self' https://generativelanguage.googleapis.com https://api.openai.com", 'CSP : aucun nouveau service autorisé');
const man = JSON.parse(await readFile(join(ROOT, 'manifest.webmanifest'), 'utf8'));
ok(!('permissions' in man) && !/geolocation|notifications/.test(JSON.stringify(man)), 'aucune permission ajoutée');
ok([...hosts].every(h => /googleapis\.com$|openai\.com$/.test(h)), `seuls les services IA existants sont contactés (${[...hosts].join(', ') || 'aucun'})`);
ok(errs.length === 0, 'aucune erreur JavaScript' + (errs.length ? ' : ' + errs[0] : ''));
await browser.close(); srv.close();
console.log(fails ? `\n${fails} échec(s)` : '\nTout est bon.'); process.exit(fails ? 1 : 0);
