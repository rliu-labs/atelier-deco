// Test automatique : fournisseur d'images (Gemini / OpenAI), clé locale, confirmation avant envoi, consignes de mesures.
// Lancer depuis la racine du dépôt : node tests/fournisseur-ia.mjs  (Playwright + Chromium requis). Les appels réseau sont simulés.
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
const browser = await chromium.launch();
const page = await (await browser.newContext({ viewport: { width: 412, height: 915 }, isMobile: true, hasTouch: true })).newPage();
const errs = []; page.on('pageerror', e => errs.push(e.message));
await page.goto(`http://127.0.0.1:${srv.address().port}/index.html`); await page.waitForSelector('#iaCard h2', { state: 'attached' });
// Appels réseau simulés : aucune donnée ne sort du test
const calls = [];
await page.route(/googleapis\.com|api\.openai\.com/, async route => {
  const q = route.request(); calls.push({ url: q.url(), auth: q.headers()['authorization'] || '', gkey: q.headers()['x-goog-api-key'] || '', body: q.postData() || '' });
  const png = 'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==';
  const u = q.url();
  if (u.includes('api.openai.com/v1/models')) return route.fulfill({ json: { data: [] } });
  if (u.includes('images/edits')) return route.fulfill({ json: { data: [{ b64_json: png }] } });
  if (u.includes(':generateContent')) return route.fulfill({ json: { candidates: [{ content: { parts: [{ inlineData: { mimeType: 'image/png', data: png } }] } }] } });
  return route.fulfill({ json: { models: [] } });
});
await page.evaluate(() => document.querySelector('[data-go="rendu"]').click());
await page.waitForSelector('#gemProv'); await page.click('[data-mode="plan3d"]'); await activerIA(page, 'gemini'); await activerIA(page, 'openai');
ok((await page.textContent('#iaCard')).includes('Fournisseur'), 'sélecteur de fournisseur affiché');
// OpenAI : clé locale, jamais dans l'état exporté
await page.selectOption('#gemProv', 'openai');
await page.fill('#gemKey', 'sk-test-' + 'a'.repeat(30)); await page.click('[data-gemsave]');
await page.waitForSelector('#oaiModel'); await page.waitForFunction(() => /Clé valide/.test(document.querySelector('#gemOut')?.textContent || ''));
ok(calls.some(c => c.url.endsWith('/v1/models') && c.auth.startsWith('Bearer sk-test')), 'vérification de la clé OpenAI (gratuite, en-tête Authorization)');
const state = await page.evaluate(() => JSON.stringify(__deco.state()));
ok(!state.includes('sk-test-'), 'la clé n\'est pas dans l\'état sauvegardé');
// Confirmation avant envoi
await page.selectOption('#gemSize', '1K');
const n0 = calls.length; await page.click('[data-gemgo]');
await page.waitForSelector('[data-apgo]');
ok(calls.length === n0, 'rien n\'est envoyé avant la confirmation');
await validerApercu(page);
await page.waitForFunction(() => /ajoutée/.test(document.querySelector('#gemOut')?.textContent || ''), null, { timeout: 30000 });
const edit = calls.find(c => c.url.includes('images/edits'));
ok(edit && edit.auth.startsWith('Bearer sk-test'), 'génération OpenAI via images/edits');
const champ = n => (edit.body.match(new RegExp(`name="${n}"\\r\\n\\r\\n([^\\r]*)`)) || [])[1];
ok(champ('model') === 'gpt-image-2.6-sunburst' && champ('quality') === 'high' && champ('size') === '1536x1024' && champ('n') === '1' && /name="image\[\]"/.test(edit.body), 'OpenAI : modèle d\'images actuel et paramètres attendus');
ok(!/name="(?:input_fidelity|response_format|style)"/.test(edit.body), 'OpenAI : aucun paramètre abandonné');
await page.fill('#oaiModel', 'gpt-image-1'); await page.dispatchEvent('#oaiModel', 'change');
ok(await page.inputValue('#oaiModel') === 'gpt-image-2.6-sunburst', 'OpenAI : un modèle arrêté est refusé');
ok(edit.body.includes('Contraintes de mesures'), 'consignes de mesures ajoutées à la demande');
// Gemini : autre clé, autre fournisseur
await page.selectOption('#gemProv', 'gemini');
await page.fill('#gemKey', 'AIza' + 'b'.repeat(35)); await page.click('[data-gemsave]');
await page.waitForSelector('#gemModel');
await page.click('[data-gemn="1"]'); await page.click('[data-gemgo]'); await validerApercu(page);
await page.waitForFunction(() => /ajoutée/.test(document.querySelector('#gemOut')?.textContent || ''), null, { timeout: 30000 });
const g = calls.find(c => c.url.includes(':generateContent'));
ok(g && g.gkey.startsWith('AIza') && g.body.includes('Contraintes de mesures'), 'génération Gemini avec consignes de mesures');
ok(g.body.split('inline_data').length - 1 >= 1, 'images jointes à la demande Gemini');
// Mise à jour : un réglage enregistré avec un modèle arrêté passe au modèle actuel ; un autre identifiant est gardé
for (const [avant, apres] of [['gpt-image-1', 'gpt-image-2.6-sunburst'], ['gpt-image-1.5', 'gpt-image-2.6-sunburst'], ['gpt-image-2.6-flare', 'gpt-image-2.6-flare']]) {
  await page.evaluate(m => new Promise(ok => { const r = indexedDB.open('atelier-deco', 1); r.onsuccess = () => { const t = r.result.transaction('kv', 'readwrite'); t.objectStore('kv').put({ provider: 'openai', omodel: m, n: 1 }, 'gemcfg'); t.oncomplete = () => { r.result.close(); ok(); }; }; }), avant);
  await page.reload(); await page.waitForSelector('#iaCard h2', { state: 'attached' }); await page.evaluate(() => document.querySelector('[data-go="rendu"]').click());
  ok(await page.inputValue('#oaiModel') === apres, `réglage enregistré « ${avant} » : modèle ${apres}`);
}
await page.selectOption('#gemProv', 'gemini'); await page.waitForTimeout(300);
// Persistance du choix
await page.reload(); await page.waitForSelector('#iaCard h2', { state: 'attached' });
await page.evaluate(() => document.querySelector('[data-go="rendu"]').click());
ok(await page.evaluate(() => document.querySelector('#gemProv')?.value) === 'gemini', 'fournisseur conservé après rechargement');
ok(errs.length === 0, 'aucune erreur JavaScript ' + errs.join('|'));
await browser.close(); srv.close(); process.exit(fails ? 1 : 0);
