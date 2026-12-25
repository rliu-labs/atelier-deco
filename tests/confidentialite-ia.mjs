// Test automatique : IA éteinte au départ, information, choix « Données limitées » / « Données complètes », aperçu,
// retrait de la date et du lieu, et surtout : une donnée interdite ne part pas, même si l'écran est contourné.
// Lancer depuis la racine du dépôt : node tests/confidentialite-ia.mjs [dossier de captures]  (Playwright + Chromium requis).
// Les appels réseau sont simulés et les images sont dessinées par le test : aucune vraie photo.
import { createRequire } from 'node:module';
const { chromium } = createRequire(import.meta.url)('playwright');
import http from 'node:http';
import { readFile } from 'node:fs/promises';
import { extname, join, normalize } from 'node:path';
import { activerIA, validerApercu } from './commun/ia.mjs';

const ROOT = process.cwd(), SHOTS = process.argv[2] || '', TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.svg': 'image/svg+xml', '.png': 'image/png', '.webmanifest': 'application/manifest+json', '.woff2': 'font/woff2' };
const srv = http.createServer(async (q, r) => { try { const f = join(ROOT, normalize(decodeURIComponent(new URL(q.url, 'http://x').pathname)).replace(/^\/+/, '') || 'index.html'); r.writeHead(200, { 'content-type': TYPES[extname(f)] || 'application/octet-stream' }); r.end(await readFile(f)); } catch { r.writeHead(404); r.end(); } });
await new Promise(ok => srv.listen(0, '127.0.0.1', ok));
let fails = 0; const ok = (c, m) => { console.log((c ? '✔ ' : '✘ ') + m); if (!c) fails++; };
const browser = await chromium.launch(), URL0 = `http://127.0.0.1:${srv.address().port}/index.html`;
const ctx = await browser.newContext({ viewport: { width: 412, height: 915 }, isMobile: true, hasTouch: true, serviceWorkers: 'block' });
await ctx.addInitScript(() => { window.__shared = []; navigator.canShare = () => true; navigator.share = async d => { window.__shared.push(d); }; });
const page = await ctx.newPage(); page.setDefaultTimeout(8000);
const errs = []; page.on('pageerror', e => errs.push(e.message));
const shot = async n => { if (SHOTS) await page.screenshot({ path: `${SHOTS}/${n}.png` }); };
const FURN = [{ nom: 'Lit', largeur: 160, profondeur: 200, hauteur: 45, box_2d: [1, 1, 500, 500], mur: 'A', confiance: .9 }, { nom: 'Homme assis', largeur: 50, profondeur: 50, hauteur: 120, box_2d: [1, 1, 500, 500], mur: 'A', confiance: .9 }];
const calls = [], out = [], png = 'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==';
await ctx.route(u => !u.href.startsWith('http://127.0.0.1') && /^https?:/.test(u.href), async route => {
  const q = route.request(), u = q.url(); out.push(u);
  calls.push({ url: u, post: q.method() === 'POST', auth: q.headers()['authorization'] || '', gkey: q.headers()['x-goog-api-key'] || '', body: q.postData() || '' });
  if (u.includes('images/edits')) return route.fulfill({ json: { data: [{ b64_json: png }] } });
  if (u.includes('chat/completions')) return route.fulfill({ json: { choices: [{ finish_reason: 'stop', message: { content: JSON.stringify({ meubles: FURN }) } }], usage: { prompt_tokens: 3000, completion_tokens: 1000 } } });
  if (/flash(-preview)?:generateContent/.test(u)) return route.fulfill({ json: { candidates: [{ content: { parts: [{ text: JSON.stringify({ meubles: FURN }) }] } }] } });
  if (u.includes(':generateContent')) return route.fulfill({ json: { candidates: [{ content: { parts: [{ inlineData: { mimeType: 'image/png', data: png } }] } }] } });
  return route.fulfill({ json: { models: [], data: [] } });
});
const posts = () => calls.filter(c => c.post), load = async () => { await page.goto(URL0); await page.waitForSelector('#aiCard h2', { state: 'attached' }); };
const kv = (k, v) => page.evaluate(([k, v]) => new Promise((ok, ko) => { const r = indexedDB.open('atelier-deco', 1); r.onerror = ko; r.onsuccess = () => { const t = r.result.transaction('kv', 'readwrite'); t.objectStore('kv').put(v, k); t.oncomplete = () => { r.result.close(); ok(); }; }; }), [k, v]);
const go = t => page.evaluate(t => document.querySelector(`[data-go="${t}"]`).click(), t), text = s => page.textContent(s), hide = () => page.evaluate(() => { document.querySelector('#modal').style.display = 'none'; });
const settle = () => page.waitForTimeout(400);
// Dernier contrôle avant envoi : le test clique même si le bouton est grisé.
const forceSend = () => page.evaluate(() => { const b = document.querySelector('[data-apgo]'); b.disabled = false; b.click(); });

/* ---------- 1. Éteinte au départ, y compris après une mise à jour ---------- */
await load(); let P = await page.evaluate(() => __deco.ia.prefs());
ok(!Object.keys(P.ok).length && P.mode === 'limite', 'première ouverture : IA éteinte, « Données limitées »');
await kv('gemkey', 'AIza' + 'b'.repeat(35)); await kv('oaikey', 'sk-test-' + 'a'.repeat(30)); await kv('gemcfg', { provider: 'gemini', model: 'gemini-nano-banana-2.1', n: 1, size: '1K', furn: true, guide: true });
await load(); P = await page.evaluate(() => __deco.ia.prefs());
ok(!Object.keys(P.ok).length && P.mode === 'limite', 'mise à jour avec des clés déjà enregistrées : IA éteinte, « Données limitées »');
ok(await page.evaluate(() => { const c = __deco.ia.clean; return [null, 'x', { v: 0, ok: { gemini: true }, mode: 'complet' }, { v: 1, ok: { gemini: 'oui', autre: true }, mode: 'tout' }].every(o => { const r = c(o); return !Object.keys(r.ok).length && r.mode === 'limite'; }); }), 'réglage illisible, ancien ou modifié : retour à éteinte et limitées');

// Une photo de synthèse avec un bloc EXIF (date et lieu), rangée telle quelle comme le ferait une ancienne sauvegarde
const photo = await page.evaluate(async () => { const c = document.createElement('canvas'); c.width = 800; c.height = 600; const x = c.getContext('2d'); x.fillStyle = '#d9d2c4'; x.fillRect(0, 0, 800, 600); x.fillStyle = '#c22'; x.fillRect(300, 200, 200, 200);
  const u = new Uint8Array(await (await new Promise(r => c.toBlob(r, 'image/jpeg', .9))).arrayBuffer()), s = new TextEncoder().encode('Exif\0\0GPS-TEST 2026:12:25 10:00:00'), seg = new Uint8Array([0xFF, 0xE1, 0, s.length + 2, ...s]);
  const p = await __deco.putImage(new Blob([u.slice(0, 2), seg, u.slice(2)], { type: 'image/jpeg' }), { room: __deco.room().id, kind: 'room' }); __deco.room().photo = p.id; __deco.save(); return p.id; });
ok(!(await page.evaluate(async id => { const q = await new Promise(r => { const o = indexedDB.open('atelier-deco', 1); o.onsuccess = () => { const g = o.result.transaction('ph').objectStore('ph').get(id); g.onsuccess = () => r(g.result); }; }); return __deco.ia.plain(new Uint8Array(await q.blob.arrayBuffer())); }, photo)), 'la photo de test porte bien une date et un lieu cachés');

/* ---------- 2. Rien ne part tant que l'IA est éteinte ---------- */
await go('rendu'); await page.click('[data-mode="photo"]');
ok(/éteinte/.test(await text('#iaCard')) && !(await page.locator('[data-gemgo]').count()), 'rendus : la carte dit que l\'IA est éteinte');
await page.click('[data-share]'); ok(/éteinte/.test(await text('#modalBody')) && await page.isVisible('[data-aiyes="partage"]'), 'partage : indisponible, avec la raison'); await hide();
await page.evaluate(id => document.querySelector(`[data-detphoto="${id}"]`).click(), photo); ok(/éteinte/.test(await text('#modalBody')), 'détection des meubles : indisponible, avec la raison'); await hide();
await go('donnees'); ok((await text('#aiCard')).split('indisponible').length - 1 === 5, 'réglages : chacune des 5 fonctions explique pourquoi elle est indisponible');
const direct = await page.evaluate(async () => { const r = [], t = async f => { try { await f(); r.push('parti'); } catch (e) { r.push(e.ia ? 'bloqué' : String(e)); } }, u = 'https://generativelanguage.googleapis.com/v1beta/models/x:generateContent';
  await t(() => __deco.ia.fetch(u, { method: 'POST', body: '{}' })); await t(() => __deco.ia.fetch('https://generativelanguage.googleapis.com/v1beta/models?pageSize=1', {})); return r; });
ok(direct.every(x => x === 'bloqué') && !calls.length, 'IA éteinte : l\'appel direct est bloqué, même la vérification de clé');

/* ---------- 3. Information à l'activation ---------- */
await page.click('#aiCard [data-aiinfo="gemini"]'); await shot('ia-1-information'); const info = await text('#modalBody');
ok(['Chez qui', 'Ce qui part', 'Ce qui ne part jamais', '55 jours', 'améliorer', 'Payant', 'ne peut plus être reprise', 'éteindre l\'IA', '25 décembre 2026'].every(x => info.includes(x)), 'information : service, données, durée, entraînement, coût, irréversible, extinction, date de vérification');
ok(await page.locator('#modalBody button').allTextContents().then(b => b.join('|')) === 'Activer|Pas maintenant', 'deux boutons : « Activer » et « Pas maintenant »');
await page.click('#modalBody [data-close]'); ok(!(await page.evaluate(() => __deco.ia.prefs().ok.gemini)), '« Pas maintenant » : l\'IA reste éteinte');
await activerIA(page, 'gemini'); P = await page.evaluate(() => __deco.ia.prefs()); ok(P.ok.gemini && !P.ok.openai && !P.ok.partage, '« Activer » n\'allume que le service présenté');
await page.click('#aiCard [data-aiinfo="gemini"]'); ok((await text('#modalBody')).includes('55 jours'), 'information relisible dans les réglages'); await hide(); await shot('ia-2-reglages');

/* ---------- 4. Données limitées : une image interdite ne part pas ---------- */
const openGen = async () => { await go('rendu'); await page.click('[data-gemgo]'); await page.waitForSelector('[data-apgo]'); };
await openGen(); await page.waitForSelector('[data-apwho]');
ok(await page.isDisabled('[data-apgo]') && !posts().length, 'aperçu : envoi impossible tant que la question sur les personnes n\'a pas de réponse');
await page.evaluate(() => { document.querySelector('#apTxt').open = true; }); await shot('ia-3-apercu');
const shown = await text('#apTxt pre'); ok(shown.includes('Contraintes de mesures') && shown.includes('ne l\'identifie pas'), 'l\'aperçu montre tout le texte, consigne sur les personnes comprise');
await forceSend(); await settle(); ok(!posts().length, 'bouton forcé sans réponse : rien ne part');
await page.click('[data-apwho="0:oui"]'); ok(await page.isDisabled('[data-apgo]') && /ne peut pas partir/.test(await text('#apWhy')), 'personne visible : envoi refusé, avec la raison'); await shot('ia-4-refus');
await forceSend(); await settle(); ok(!posts().length, 'PREUVE 1 · personne visible, bouton forcé : aucune requête');

// Masquer : le noir est dans l'image envoyée
await page.click('[data-apmask="0"]'); const bx = await page.locator('[data-apim="0"] img').boundingBox();
await page.mouse.move(bx.x + bx.width * .3, bx.y + bx.height * .25); await page.mouse.down(); await page.mouse.move(bx.x + bx.width * .7, bx.y + bx.height * .75, { steps: 5 }); await page.mouse.up();
await page.waitForSelector('[data-apunmask="0"]'); ok(await page.isDisabled('[data-apgo]'), 'après un masque, la question est reposée');
await validerApercu(page); await page.waitForFunction(() => /ajoutée/.test(document.querySelector('#gemOut')?.textContent || ''));
const imgsOf = c => JSON.parse(c.body).contents[0].parts.filter(p => p.inline_data).map(p => p.inline_data.data), textOf = c => JSON.parse(c.body).contents[0].parts[0].text;
const look = b => page.evaluate(async b => { const u = Uint8Array.from(atob(b), c => c.charCodeAt(0)), i = await createImageBitmap(new Blob([u], { type: 'image/jpeg' })), c = document.createElement('canvas'); c.width = i.width; c.height = i.height; const x = c.getContext('2d'); x.drawImage(i, 0, 0); return { plain: __deco.ia.plain(u), mid: [...x.getImageData(i.width >> 1, i.height >> 1, 1, 1).data].slice(0, 3), w: i.width }; }, b);
ok(posts().length === 1 && textOf(posts()[0]).startsWith(shown.slice(0, 400)) && textOf(posts()[0]) === shown, 'le texte envoyé est exactement celui de l\'aperçu');
let im = await look(imgsOf(posts()[0])[0]); ok(im.mid.every(v => v < 12), 'la zone masquée est noire dans l\'image envoyée');
ok(im.plain && !Buffer.from(imgsOf(posts()[0])[0], 'base64').includes('GPS-TEST'), 'date et lieu retirés de l\'image envoyée');

/* ---------- 5. Données complètes, et changement de réglage au dernier moment ---------- */
await go('donnees'); await page.click('input[name="aimode"][value="complet"]');
ok((await page.evaluate(() => __deco.ia.prefs().mode)) === 'limite' && /Passer en données complètes/.test(await text('#modalBody')), '« Données complètes » demande une confirmation'); await page.click('[data-aifull]');
ok((await page.evaluate(() => __deco.ia.prefs().mode)) === 'complet', 'puis s\'active'); calls.length = 0;
await openGen(); ok(await page.isEnabled('[data-apgo]') && (await text('#modalBody')).includes('son image part aussi'), 'complètes : envoi possible, l\'aperçu reste obligatoire et prévient');
await kv('iaprefs', { v: 1, ok: { gemini: true }, mode: 'limite' }); await page.click('[data-apgo]'); await settle();
await page.waitForFunction(() => /Données limitées/.test(document.querySelector('#gemOut')?.textContent || '')); ok(!posts().length, 'PREUVE 2 · repassé en « limitées » dans un autre onglet après l\'aperçu : aucune requête');
await kv('iaprefs', { v: 1, ok: {}, mode: 'complet' }); await openGen(); await page.click('[data-apgo]'); await settle(); ok(!posts().length, 'PREUVE 3 · IA éteinte dans un autre onglet après l\'aperçu : aucune requête');
const forged = await page.evaluate(async () => { const b = new Blob([new Uint8Array([0xFF, 0xD8, 0xFF, 0xDA, 0, 0])]); try { await __deco.ia.fetch('https://generativelanguage.googleapis.com/v1beta/models/x:generateContent', { method: 'POST', body: 'x' }, { prov: 'gemini', text: 'x', suffix: [], imgs: [{ blob: b, person: false }] }); return 'parti'; } catch (e) { return e.ia ? 'bloqué' : String(e); } });
ok(forged === 'bloqué' && !posts().length, 'PREUVE 4 · demande fabriquée sans passer par l\'aperçu : aucune requête');
await kv('iaprefs', { v: 1, ok: { gemini: true }, mode: 'complet' }); await openGen(); await page.click('[data-apgo]'); await page.waitForFunction(() => /ajoutée/.test(document.querySelector('#gemOut')?.textContent || ''));
im = await look(imgsOf(posts()[0])[0]); ok(posts().length === 1 && im.plain && im.mid[0] > 150, 'complètes, tout en accord : l\'image part, sans date ni lieu');

/* ---------- 6. Détection : le fournisseur choisi, sa clé seule, la même protection ---------- */
const host = c => new URL(c.url).hostname, detect = async () => { await page.evaluate(id => document.querySelector(`[data-detphoto="${id}"]`).click(), photo); await page.click('[data-detgo]'); await page.waitForSelector('[data-apgo]'); };
await go('rendu'); await page.selectOption('#gemProv', 'openai'); calls.length = 0;
await page.evaluate(id => document.querySelector(`[data-detphoto="${id}"]`).click(), photo);
ok(await page.isVisible('[data-aiyes="openai"]') && !calls.length, 'détection avec OpenAI : l\'accord donné à Google ne vaut pas pour OpenAI'); await page.click('[data-aiyes="openai"]');
await go('donnees'); await page.click('input[name="aimode"][value="limite"]'); await detect();
ok(!calls.length && (await text('#modalBody')).includes('OpenAI (API)') && await page.isDisabled('[data-apgo]'), 'détection avec OpenAI : aperçu avant l\'envoi, au nom d\'OpenAI');
await page.click('[data-apwho="0:oui"]'); await forceSend(); await settle(); ok(!calls.length, 'PREUVE 5 · détection avec OpenAI, personne visible, bouton forcé : aucune requête');
await page.click('[data-apwho="0:non"]'); await page.click('[data-apgo]'); await page.waitForSelector('[data-detplace]');
let c0 = posts()[0], b0 = JSON.parse(c0.body), part = b0.messages[0].content;
ok(calls.length === 1 && host(c0) === 'api.openai.com' && c0.auth.startsWith('Bearer sk-test') && !c0.gkey && !c0.body.includes('AIza'), 'OpenAI choisi : la photo va chez OpenAI, avec sa clé seule ; rien ne part chez Google');
const url = part.find(x => x.type === 'image_url').image_url.url; im = await look(url.split(',')[1]);
ok(b0.store === false && im.plain && part[0].text.includes('identifie pas'), 'OpenAI : sans conservation demandée, image sans date ni lieu, consigne sur les personnes');
const strict = s => s.type === 'object' ? s.additionalProperties === false && Object.keys(s.properties).join() === s.required.join() && Object.values(s.properties).every(strict) : s.type === 'array' ? strict(s.items) : true;
ok(b0.response_format.json_schema.strict === true && strict(b0.response_format.json_schema.schema), 'OpenAI : format de réponse strict bien formé');
const people = async n => ok(await page.locator('[data-detf$=".nom"]').count() === 1 && await page.inputValue('[data-detf="0.nom"]') === 'Lit', `${n} : le meuble est proposé, une personne n'est jamais listée comme un meuble`); await people('OpenAI');
const lg = await page.evaluate(() => __deco.bud.log().at(-1)); ok(lg.fn === 'detection' && lg.m === b0.model && lg.i === 3000 && lg.o === 1000 && Math.abs(lg.c - .008) < 1e-6, 'OpenAI : la détection est comptée dans le coût IA'); await hide();
await go('rendu'); await page.selectOption('#gemProv', 'gemini'); calls.length = 0; await detect(); await page.click('[data-apwho="0:non"]'); await page.click('[data-apgo]'); await page.waitForSelector('[data-detplace]');
ok(calls.length === 1 && host(posts()[0]) === 'generativelanguage.googleapis.com' && posts()[0].gkey.startsWith('AIza') && !posts()[0].auth && !JSON.stringify(calls).includes('sk-test'), 'Gemini choisi : la clé OpenAI ne part jamais chez Google'); await people('Gemini'); await hide();
await go('donnees'); await page.click('input[name="aimode"][value="complet"]'); await page.click('[data-aifull]'); await go('rendu'); await page.selectOption('#gemProv', 'openai');
calls.length = 0; await page.click('[data-gemn="1"]'); await openGen(); await page.click('[data-apgo]'); await page.waitForFunction(() => /ajoutée/.test(document.querySelector('#gemOut')?.textContent || ''));
ok(posts().length === 1 && posts()[0].auth.startsWith('Bearer sk-test') && !posts()[0].gkey && posts()[0].body.includes('identifie pas'), 'OpenAI : sa clé seule, et la consigne sur les personnes');

/* ---------- 7. Partage vers l'appli Gemini ---------- */
await activerIA(page, 'partage'); await go('donnees'); await page.click('input[name="aimode"][value="limite"]'); await go('rendu'); await page.click('[data-share]'); await page.waitForSelector('[data-apwho="0:oui"]'); await page.click('[data-apwho="0:oui"]'); await forceSend(); await settle();
ok(!(await page.evaluate(() => __shared.length)), 'partage, données limitées : une image avec une personne n\'est pas partagée');
await page.click('[data-apwho="0:non"]'); await page.click('[data-apgo]'); await page.waitForFunction(() => __shared.length === 1);
const sh = await page.evaluate(async () => { const f = __shared[0].files; return { names: f.map(x => x.name).join(), plain: (await Promise.all(f.map(async x => __deco.ia.plain(new Uint8Array(await x.arrayBuffer()))))).every(Boolean) }; });
ok(sh.plain && /^image-1\.jpg/.test(sh.names), 'partage : images sans date ni lieu, noms neutres');

/* ---------- 8. Éteindre, sauvegardes, page de confidentialité ---------- */
await go('donnees'); await page.click('[data-aioff="tout"]'); calls.length = 0; await load();
ok(!(await page.evaluate(() => Object.keys(__deco.ia.prefs().ok).length)) && /éteinte/.test(await text('#iaCard')), '« Tout éteindre » : conservé après rechargement');
ok(!(await page.evaluate(() => JSON.stringify(__deco.state()))).includes('iaprefs'), 'le réglage n\'est pas dans l\'état du projet (ni sauvegardes)');
await page.evaluate(() => { const o = JSON.parse(JSON.stringify(__deco.state())); o.iaprefs = { v: 1, ok: { gemini: true }, mode: 'complet' }; o.AIP = o.iaprefs; __deco.importJSON(JSON.stringify(o)); });
await settle(); await load(); P = await page.evaluate(() => __deco.ia.prefs()); ok(!Object.keys(P.ok).length && P.mode === 'limite', 'une sauvegarde importée n\'allume pas l\'IA');
const html = await readFile(join(ROOT, 'index.html'), 'utf8'), app = await readFile(join(ROOT, 'app.js'), 'utf8'), priv = await readFile(join(ROOT, 'confidentialite.html'), 'utf8');
ok(html.match(/connect-src ([^;"]+)/)[1] === "'self' https://generativelanguage.googleapis.com https://api.openai.com", 'aucun service de plus autorisé');
ok(!/geolocation|getUserMedia|Notification\.requestPermission/.test(app), 'aucune nouvelle permission');
ok((app.match(/\bfetch\(/g) || []).length === 1 && !/XMLHttpRequest|sendBeacon|WebSocket/.test(app), 'un seul point de sortie réseau dans l\'app');
const src = [...app.slice(app.indexOf('const AI_SVC='), app.indexOf('const aiHas=')).matchAll(/https:\/\/[^']+/g)].map(m => m[0]); ok(src.length === 5 && src.every(u => priv.split(u).length === 3) && priv.includes('25 décembre 2026') && app.includes("AI_CHECK='2026-12-25'"), 'page de confidentialité : mêmes sources et même date que l\'app, dans les deux langues');
ok(!/<script/i.test(priv) && !/src="https?:|url\(/.test(priv), 'page de confidentialité : aucun script ni ressource externe');
await page.evaluate(() => localStorage.setItem('atelier-deco-langue', 'en')); await load(); await go('donnees'); await page.click('#aiCard [data-aiinfo="openai"]');
const en = await text('#modalBody') + await text('#aiCard'); ok(/Turn AI on\?/.test(en) && /30 days/.test(en) && /Limited data/.test(en) && !/Activer|Données|jours|éteinte/.test(en), 'tout existe en anglais');
if (SHOTS) { await page.goto(URL0.replace('index', 'confidentialite')); await shot('ia-5-page'); }
ok(!calls.length && out.every(u => /googleapis\.com|api\.openai\.com/.test(u)), 'aucun autre site contacté');
ok(!errs.length, 'aucune erreur JavaScript' + (errs.length ? ' : ' + errs.slice(0, 3).join(' | ') : ''));
await browser.close(); srv.close(); console.log(fails ? `\n${fails} échec(s)` : '\nTout est bon.'); process.exit(fails ? 1 : 0);
