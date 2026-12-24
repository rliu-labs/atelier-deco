// Test automatique : interface en français et en anglais. Chaque texte de l'app doit exister dans les deux langues,
// le français est la langue par défaut, le choix est mémorisé sur l'appareil et rien ne part vers un service externe.
// Lancer depuis la racine du dépôt : node tests/langues.mjs [dossier de captures]  (Playwright + Chromium requis)
import { createRequire } from 'node:module';
const { chromium } = createRequire(import.meta.url)('playwright');
import http from 'node:http';
import { readFileSync } from 'node:fs';
import { readFile } from 'node:fs/promises';
import { extname, join, normalize } from 'node:path';

const ROOT = process.cwd(), SHOTS = process.argv[2] || '';
let fails = 0; const ok = (c, m) => { console.log((c ? '✔ ' : '✘ ') + m); if (!c) fails++; };
const list = a => a.length ? ` : ${a.slice(0, 8).map(x => `\n    ${x}`).join('')}${a.length > 8 ? `\n    … et ${a.length - 8} de plus` : ''}` : '';
const read = f => readFileSync(join(ROOT, f), 'utf8');

/* ---------- 1. Les clés : mêmes textes dans les deux langues ---------- */
(0, eval)(read('lang-en.js')); (0, eval)(read('i18n.js'));
const EN = globalThis.LANG_EN, { keysOf, core, words } = globalThis.I18N;

// Petit lecteur de JavaScript : relève les chaînes et les gabarits (avec leur étiquette), en sautant commentaires et expressions régulières.
function scan(src) {
  const strs = [], tpls = []; let i = 0;
  const cook = s => { try { return Function('"use strict";return `' + s + '`')() } catch { return s } };
  const regexOk = () => { let j = i - 1; while (j >= 0 && /\s/.test(src[j])) j--; if (j < 0) return true; if (/[\w$)\]}]/.test(src[j])) return /(?:^|[^\w$.])(?:return|typeof|case|in|of|else)$/.test(src.slice(Math.max(0, j - 10), j + 1)); return true };
  function code(end) {
    for (let depth = 0; i < src.length;) {
      const c = src[i];
      if (c === '/' && src[i + 1] === '/') { i = src.indexOf('\n', i); if (i < 0) i = src.length }
      else if (c === '/' && src[i + 1] === '*') i = src.indexOf('*/', i) + 2;
      else if (c === '/' && regexOk()) { let set = false; for (i++; src[i] !== '/' || set; i++) { if (src[i] === '\\') i++; else if (src[i] === '[') set = true; else if (src[i] === ']') set = false } i++ }
      else if (c === '"' || c === "'") { const s = i; for (i++; src[i] !== c; i++) if (src[i] === '\\') i++; i++; strs.push(Function('"use strict";return ' + src.slice(s, i))()) }
      else if (c === '`') { const tag = src.slice(i - 2, i) === '$h'; i++; template(tag) }
      else if (end && c === '{') { depth++; i++ }
      else if (end && c === '}') { i++; if (!depth--) return }
      else i++;
    }
  }
  function template(tag) {
    const parts = []; let s = i;
    for (;;) {
      if (src[i] === '\\') i += 2;
      else if (src[i] === '`') { parts.push(cook(src.slice(s, i))); i++; break }
      else if (src[i] === '$' && src[i + 1] === '{') { parts.push(cook(src.slice(s, i))); i += 2; code(true); s = i }
      else i++;
    }
    tpls.push({ tag, parts });
  }
  code(false); return { strs, tpls };
}
// Une chaîne est un texte lisible si elle ressemble à du français, et non à du code (CSS, sélecteur, police, PDF, adresse…).
const isCode = v => /^#|^\.[a-z]|^\[(?![ÀO])|^data-|^[a-z-]+\[|\{|^[Mm][\d .-]|^https?:|image\/|^\d+(\.\d+)?px|font|rgba?\(|^<|%PDF|^xref|endstream|\brg$|^ ?(stroke|opacity|style|selected|disabled|checked|class|open|pointer|on|done|qzlater)\b[^é]*$|Inter,|Inter Tight|^(NotFound|AbortError|Escape|Content-Type|Bearer|PRODID|nav )|^Enter$|^ ?px |property\|name|content=/.test(v);
const isText = v => /[A-Za-zÀ-ÿ]{2}/.test(v) && (/[À-ÿ’«»]/.test(v) || /\S\s+\S/.test(v) || /^[\s·,:;(+＋]*[A-ZÀ-Ý][a-zà-ÿ]+/.test(v) || /^\s|\s$/.test(v)) && !isCode(v);

const app = scan(read('app.js')), keys = new Set();
for (const t of app.tpls) if (t.tag) for (const k of keysOf(t.parts)) if (!/^(?:[a-z-]+="|\](?:\+|\*)|https?:|plan-\{|SUMMARY:|DESCRIPTION:)/.test(k)) keys.add(k);
for (const s of app.strs) if (isText(s) && words(core(s)).length) keys.add(core(s));
const html = read('index.html').replace(/<(script|style)[\s\S]*?<\/\1>/g, '').replace(/^[\s\S]*<body[^>]*>/, '').replace(/&amp;/g, '&');
for (const k of keysOf([html])) keys.add(k);
ok(keys.size > 2500, `${keys.size} textes français relevés dans l'app`);
const missing = [...keys].filter(k => !Object.hasOwn(EN, k)); ok(!missing.length, `chaque texte français a sa traduction anglaise${list(missing)}`);
const empty = Object.keys(EN).filter(k => typeof EN[k] !== 'string' || !EN[k].trim()); ok(!empty.length, `aucune traduction vide${list(empty)}`);
// Les mots seuls en minuscules (« blanc », « nord »…) servent aussi de codes : on vérifie seulement qu'ils existent encore dans l'app.
const all = new Set(app.strs.flatMap(s => [s, core(s)])), source = read('app.js') + read('tarifs-ia.js');
const orphan = Object.keys(EN).filter(k => !keys.has(k) && !all.has(k) && !source.includes(k)); ok(!orphan.length, `aucune traduction sans texte français correspondant${list(orphan)}`);
const ids = s => new Set([...s.matchAll(/\{(\d+)/g)].map(m => m[1]));
const badVal = Object.entries(EN).filter(([k, v]) => { const a = ids(k); return [...ids(v)].some(i => !a.has(i)) || /\{(?!\d+(?:\?[^:{}]*:[^{}]*)?\})/.test(v) }).map(([k, v]) => `${k} → ${v}`);
ok(!badVal.length, `valeurs {0}, {1}… cohérentes entre les deux langues${list(badVal)}`);
const lost = Object.entries(EN).filter(([k, v]) => { const b = ids(v); return [...ids(k)].some(i => !b.has(i) && !new RegExp(`[A-Za-zÀ-ÿ]\\{${i}\\}`).test(k)) }).map(([k, v]) => `${k} → ${v}`);
ok(!lost.length, `aucune valeur perdue en anglais (hors accords)${list(lost)}`);
const tags = s => (s.match(/<[^>]*>/g) || []).sort().join(''), badTags = Object.entries(EN).filter(([k, v]) => tags(k) !== tags(v)).map(([k]) => k);
ok(!badTags.length, `mêmes balises dans les deux langues${list(badTags)}`);

/* ---------- 2. L'app : défaut, bascule, mémorisation ---------- */
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.svg': 'image/svg+xml', '.png': 'image/png', '.webmanifest': 'application/manifest+json', '.woff2': 'font/woff2' };
const srv = http.createServer(async (q, r) => { try { const f = join(ROOT, normalize(decodeURIComponent(new URL(q.url, 'http://x').pathname)).replace(/^\/+/, '') || 'index.html'); r.writeHead(200, { 'content-type': TYPES[extname(f)] || 'application/octet-stream' }); r.end(await readFile(f)); } catch { r.writeHead(404); r.end(); } });
await new Promise(ok => srv.listen(0, '127.0.0.1', ok));
const base = `http://127.0.0.1:${srv.address().port}`, browser = await chromium.launch();
const page = await (await browser.newContext({ viewport: { width: 412, height: 915 }, isMobile: true, hasTouch: true, locale: 'en-GB' })).newPage();
const errs = [], out = []; page.on('pageerror', e => errs.push(e.message)); page.on('request', q => { if (/^https?:/.test(q.url()) && !q.url().startsWith(base)) out.push(q.url()) });
const ready = () => page.waitForSelector('#studioCard h3', { state: 'attached' }), nav = () => page.locator('nav').last().innerText();
const change = async l => { await Promise.all([page.waitForEvent('load'), page.selectOption('#langSel', l)]); await ready() };
await page.goto(`${base}/index.html`); await ready();
ok(await page.evaluate(() => document.documentElement.lang === 'fr' && document.querySelector('#langSel').value === 'fr') && /Projet/.test(await nav()), 'français par défaut, même sur un appareil réglé en anglais');
await page.click('#planNav [data-psec="meubler"]'); await page.click('[data-stdemo]'); await page.waitForTimeout(300);
const facts = () => page.evaluate(() => { const r = __deco.room(); return JSON.stringify([r.type, r.name, r.walls, r.items, r.parts, r.zones]) });
const picture = () => page.evaluate(() => { const a = __deco.evalAll ? __deco.evalAll(__deco.room()) : null; return JSON.stringify([document.querySelectorAll('#planBox svg *').length, Array.isArray(a) ? a.length : 0]) });
const f0 = await facts(), p0 = await picture();
await change('en');
ok(/Project/.test(await nav()) && await page.evaluate(() => document.documentElement.lang === 'en'), 'bascule en anglais');
ok(await facts() === f0, 'le projet enregistré est intact après la bascule');
ok(await picture() === p0, 'même plan et mêmes contrôles dans les deux langues');
ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), 'aucun débordement à 412 px en anglais');
if (SHOTS) await page.screenshot({ path: join(SHOTS, 'langue-en-412.png') });
await page.reload(); await ready(); ok(await page.evaluate(() => I18N.lang) === 'en', 'choix mémorisé sur l\'appareil');

// Aucun texte français ne reste dans les onglets (les textes identiques dans les deux langues sont permis)
const left = await page.evaluate(() => {
  const fr = new Set(Object.keys(LANG_EN).filter(k => LANG_EN[k] !== k && k.length > 3 && !Object.values(LANG_EN).includes(k))), out = new Set();
  const see = s => { s = (s || '').replace(/\s+/g, ' ').trim(); if (fr.has(s) || fr.has(I18N.core(s)) || /[«»]/.test(s)) out.add(s) };
  const w = document.createTreeWalker(document.body, 4); let n; while ((n = w.nextNode())) if (!/SCRIPT|STYLE|TEXTAREA/.test(n.parentNode.nodeName) && !n.parentNode.closest('#langSel')) see(n.data);
  document.querySelectorAll('[aria-label],[title],[placeholder],[alt]').forEach(e => { if (!e.closest('#langSel')) ['aria-label', 'title', 'placeholder', 'alt'].forEach(a => see(e.getAttribute(a))) });
  return [...out];
});
ok(!left.length, `aucun texte français dans les écrans en anglais${list(left)}`);
const prompt = await page.evaluate(() => __deco.buildPrompt()); ok(/interior designer/.test(prompt) && !/\b(?:pièce|mur|meubles|à garder)\b/i.test(prompt), 'demande de rendu rédigée en anglais');

// Un meuble nommé en anglais est reconnu comme en français
const same = await page.evaluate(() => { const r = __deco.room(), t = n => { r.items = [{ id: 'a', name: n, w: 160, d: 200, h: 45, x: 200, y: 200, rot: 0 }]; return __deco.lpPlan(r).L.map(l => l.t).join() }; return [t('Lit'), t('Bed')] });
ok(same[0] === same[1] && same[1].includes('chevet'), 'un meuble nommé « Bed » est reconnu comme un lit');
await page.reload(); await ready(); await change('fr');
ok(/Projet/.test(await nav()) && await facts() === f0, 'retour au français, projet intact');
await page.evaluate(() => localStorage.setItem('atelier-deco-langue', 'xx')); await page.reload(); await ready();
ok(await page.evaluate(() => I18N.lang) === 'fr', 'valeur mémorisée inconnue : français');
const sw = read('sw.js'); ok(['i18n.js', 'lang-en.js'].every(f => sw.includes(`'${f}'`)), 'fichiers de langue disponibles hors ligne');
ok(!out.length, `aucun service externe appelé${list(out)}`);
ok(!errs.length, `aucune erreur JavaScript${list(errs)}`);

await browser.close(); srv.close();
console.log(fails ? `\n${fails} échec(s)` : '\nTout est bon'); process.exit(fails ? 1 : 0);
