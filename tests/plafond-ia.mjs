// Test automatique : plafond de dépense IA (garde-fou local par mois) pour les appels payants Gemini / OpenAI.
// Lancer depuis la racine du dépôt : node tests/plafond-ia.mjs  (Playwright + Chromium requis). Les appels réseau sont simulés.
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
const URL0 = `http://127.0.0.1:${srv.address().port}/index.html`;
const calls = [];
const png = 'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==';
let oaiUsage = { input_tokens: 1000, input_tokens_details: { text_tokens: 400, image_tokens: 600 }, output_tokens: 4160 }; // = 0,0020 + 0,0048 + 0,1248 $
await page.route(/googleapis\.com|api\.openai\.com/, async route => {
  const u = route.request().url(); calls.push(u);
  if (u.includes('images/edits')) return route.fulfill({ json: { data: [{ b64_json: png }], usage: oaiUsage } });
  if (u.includes(':generateContent')) return route.fulfill({ json: { candidates: [{ content: { parts: [{ inlineData: { mimeType: 'image/png', data: png } }] } }], usageMetadata: { promptTokenCount: 2000 } } });
  return route.fulfill({ json: { models: [], data: [] } });
});
const load = async () => { await page.goto(URL0); await page.waitForSelector('#iaCard h2', { state: 'attached' }); await page.evaluate(() => document.querySelector('[data-go="rendu"]').click()); };
await load();
await page.waitForSelector('#gemProv'); await page.click('[data-mode="plan3d"]'); await activerIA(page, 'gemini'); await activerIA(page, 'openai');
await page.selectOption('#gemProv', 'gemini'); await page.fill('#gemKey', 'AIza' + 'b'.repeat(35)); await page.click('[data-gemsave]'); await page.waitForSelector('#budCap');
const bud = () => page.evaluate(() => { const b = __deco.bud; return { ...JSON.parse(JSON.stringify(b.get())), spent: b.spent(), st: b.state() }; });
const addSpent = usd => page.evaluate(v => { const b = __deco.bud, t = b.reserve(0); b.commit(t, v); }, usd);
const go1 = async () => { await page.click('[data-gemn="1"]'); await page.click('[data-gemgo]'); await validerApercu(page); };
const out = () => page.evaluate(() => document.querySelector('#gemOut')?.textContent || '');

// 1. Valeurs par défaut
let b = await bud();
ok(b.cap === 5 && b.on === true && b.spent === 0 && b.st === 'ok', 'plafond par défaut : 5 €, actif, compteur à 0');
ok((await page.textContent('#budCard')).includes('Plafond de dépense IA') && (await page.textContent('#budCard')).includes('vraie protection reste un plafond de budget chez le fournisseur'), 'la carte explique que c\'est une estimation et que le plafond du fournisseur reste la vraie protection');

// 2. Estimation depuis l'usage renvoyé (OpenAI, en jetons) et depuis le tarif par image (Gemini)
ok(near(await page.evaluate(u => __deco.bud.oaiUsd(u), oaiUsage), 0.0020 + 0.0048 + 0.1248), 'coût OpenAI calculé à partir des jetons renvoyés');
ok(near(await page.evaluate(() => __deco.bud.oaiUsd(null)), 0.25), 'coût OpenAI prudent (0,25 $) si l\'usage n\'est pas renvoyé');
ok(near(await page.evaluate(() => __deco.bud.gemTokUsd({ promptTokenCount: 1e6, candidatesTokenCount: 1e6 })), 3.5), 'coût Gemini texte calculé à partir des jetons');
await go1(); await page.waitForFunction(() => /ajoutée/.test(document.querySelector('#gemOut')?.textContent || ''), null, { timeout: 30000 });
b = await bud(); ok(near(b.spent, 0.034 + 2000 * .5 / 1e6, 1e-4), `image Gemini comptée au tarif (${b.spent} $)`);
ok(!(await page.evaluate(() => JSON.stringify(__deco.state()))).includes('gembudget'), 'le compteur n\'est pas dans l\'état du projet (ni sauvegardes)');

// 3. Changer le plafond, refus d'une valeur invalide
await page.fill('#budCap', '0.5'); await page.dispatchEvent('#budCap', 'change');
b = await bud(); ok(b.cap === 0.5, 'plafond modifiable (0,5 €)');
await page.fill('#budCap', '-3'); await page.dispatchEvent('#budCap', 'change');
b = await bud(); ok(b.cap === 0.5, 'valeur invalide refusée');

// 4. Avertissement à 80 %
await addSpent(0.4 - b.spent);
b = await bud(); ok(b.st === 'warn', 'état « avertissement » dès 80 %');
ok((await page.textContent('#budCard')).includes('plus de 80 %'), 'avertissement affiché');
await addSpent(0.05); b = await bud(); ok(b.spent > 0.44 && b.st === 'warn', 'sous le plafond : toujours autorisé');

// 5. Demande qui dépasserait : refusée avant tout envoi, avec le nombre de variantes possibles
await page.selectOption('#gemModel', 'gemini-3-pro-image'); await page.click('[data-gemn="4"]');
let n0 = calls.length; await page.click('[data-gemgo]');
ok(calls.length === n0 && !(await page.isVisible('[data-apgo]')), 'demande trop chère : aucun envoi, pas de confirmation');
ok(/dépasserait le plafond/.test(await out()), 'message clair en français : ' + (await out()).slice(0, 90));
await page.selectOption('#gemModel', 'gemini-nano-banana-2.1');

// 6. Plafond atteint : blocage total, aucun appel réseau
await addSpent(1); b = await bud(); ok(b.st === 'block', 'état « bloqué » une fois le plafond atteint');
ok(await page.evaluate(() => document.querySelector('[data-gemgo]').disabled), 'bouton « Générer » désactivé');
n0 = calls.length;
const blocked = await page.evaluate(async () => { try { __deco.bud.reserve(0.001); return false } catch (e) { return !!e.budget && /Plafond de dépense IA atteint/.test(e.message) } });
ok(blocked && calls.length === n0, 'tout appel payant est refusé par le garde-fou (aucun appel réseau)');
ok((await page.textContent('#budCard')).includes('Plafond atteint'), 'bannière « plafond atteint » affichée');

// 7. Anglais
await page.evaluate(() => localStorage.setItem('atelier-deco-langue', 'en')); await load();
await page.waitForSelector('#budCard');
const en = await page.textContent('#budCard');
ok(en.includes('AI spending cap') && en.includes('Cap reached') && !/Plafond/.test(en), 'carte et message de blocage en anglais');
const msgEn = await page.evaluate(() => { try { __deco.bud.reserve(0.001) } catch (e) { return e.message } return '' });
ok(/AI spending cap reached/.test(msgEn), 'message d\'erreur en anglais');
await page.evaluate(() => localStorage.setItem('atelier-deco-langue', 'fr')); await load();

// 8. Persistance, remise à zéro, désactivation
b = await bud(); ok(b.cap === 0.5 && b.st === 'block', 'plafond et compteur conservés après rechargement');
await page.click('[data-budreset]'); await page.click('[data-budresetok]');
b = await bud(); ok(b.spent === 0 && b.st === 'ok', 'remise à zéro du mois');
await page.fill('#budCap', '0.5'); await page.dispatchEvent('#budCap', 'change');
await addSpent(1); await page.uncheck('#budOn'); b = await bud();
ok(b.on === false && b.st === 'off', 'garde-fou désactivable (le compteur continue)');
await page.selectOption('#gemModel', 'gemini-nano-banana-2.1'); n0 = calls.length; await go1();
await page.waitForFunction(() => /ajoutée/.test(document.querySelector('#gemOut')?.textContent || ''), null, { timeout: 30000 });
ok(calls.length > n0, 'désactivé : les appels partent');

// 9. Données mémorisées corrompues
const clean = await page.evaluate(() => [__deco.bud.clean({ cap: 'x', months: { '2026-12': { spent: -4 }, bad: { spent: 1 } } }), __deco.bud.clean({ cap: 9999 }), __deco.bud.clean(null)].map(o => [o.cap, Object.keys(o.months).length]));
ok(JSON.stringify(clean) === '[[5,0],[5,0],[5,0]]', 'valeurs corrompues remplacées par les valeurs par défaut');
ok(errs.length === 0, 'aucune erreur JavaScript' + (errs.length ? ' : ' + errs[0] : ''));
await browser.close(); srv.close();
console.log(fails ? `\n${fails} échec(s)` : '\nTout est bon.'); process.exit(fails ? 1 : 0);
