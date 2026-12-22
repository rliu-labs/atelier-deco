// Test automatique : sécurité. Une sauvegarde piégée ne doit jamais ajouter de balise ni d'attribut à la page (en français
// et en anglais), le tableur ne doit recevoir aucune formule, et le cache hors ligne ne touche qu'aux caches de l'app.
// Lancer depuis la racine du dépôt : node tests/securite.mjs  (Playwright + Chromium requis)
import { createRequire } from 'node:module';
const { chromium } = createRequire(import.meta.url)('playwright');
import http from 'node:http';
import { readFile } from 'node:fs/promises';
import { extname, join, normalize } from 'node:path';

const ROOT = process.cwd(), TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.svg': 'image/svg+xml', '.png': 'image/png', '.webmanifest': 'application/manifest+json', '.woff2': 'font/woff2' };
const srv = http.createServer(async (q, r) => { try { const f = join(ROOT, normalize(decodeURIComponent(new URL(q.url, 'http://x').pathname)).replace(/^\/+/, '') || 'index.html'); const b = await readFile(f); r.writeHead(200, { 'content-type': TYPES[extname(f)] || 'application/octet-stream' }); r.end(b); } catch { r.writeHead(404); r.end(); } });
await new Promise(ok => srv.listen(0, '127.0.0.1', ok));
const URL0 = `http://127.0.0.1:${srv.address().port}/index.html`;
let fails = 0; const ok = (c, m) => { console.log((c ? '✔ ' : '✘ ') + m); if (!c) fails++; };
const browser = await chromium.launch();

// Deux charges : une balise complète, et un guillemet qui sort d'un attribut (« Lit » est traduit en anglais).
const TAG = '"><img src=x data-pwn=1>\'', QUOTE = 'Lit, x" data-pwn="1';

async function hostile(lang) {
  const ctx = await browser.newContext({ viewport: { width: 412, height: 915 }, serviceWorkers: 'block' }), out = [];
  await ctx.route(/^https:/, r => { out.push(r.request().url()); return r.abort(); });
  await ctx.addInitScript(l => {
    localStorage.setItem('atelier-deco-langue', l); window.__hits = [];
    // Chaque morceau de HTML écrit par l'app est relu : la charge ne doit y être que du texte.
    const d = Object.getOwnPropertyDescriptor(Element.prototype, 'innerHTML'), ins = Element.prototype.insertAdjacentHTML;
    const check = h => { if (!String(h).includes('pwn')) return; const t = document.createElement('template'); d.set.call(t, h); const e = t.content.querySelector('[data-pwn]'); if (e) window.__hits.push(e.outerHTML.slice(0, 200)); };
    Object.defineProperty(Element.prototype, 'innerHTML', { get: d.get, set(h) { check(h); d.set.call(this, h); } });
    Element.prototype.insertAdjacentHTML = function (p, h) { check(h); return ins.call(this, p, h); };
  }, lang);
  const page = await ctx.newPage(); page.on('popup', p => p.close().catch(() => {}));
  await page.goto(URL0); await page.waitForSelector('#iaCard h2', { state: 'attached' });
  for (const load of [TAG, QUOTE]) {
    const hits = await page.evaluate(async v => {
      window.__hits = [];
      const o = JSON.parse(JSON.stringify(__deco.state())), r = o.rooms[0], W = r.walls.length;
      o.demo = false; o.profile = { ...o.profile, avoid: v, notes: v, light: v, liked: [v], disliked: [v], mats: [v] };
      o.inv = [{ id: 'm1', name: v, w: 90, d: 200, h: 45, finish: v, note: v, brand: v, store: v, url: 'https://exemple.fr/' + v, status: 'acheter', price: 100 }, { id: 'm2', name: v, w: 60, d: 40, h: 70, finish: v, status: v, ouv: v }];
      const items = k => [{ id: 'i1' + k, inv: 'm1', name: v, w: 90, d: 200, h: 45, x: 100, y: 200, rot: 90, key: 'a' }, { id: 'i2' + k, inv: 'm2', name: v, w: 60, d: 40, h: 70, x: 250 - 60 * k, y: 60, rot: 0, key: 'b', multi: v }];
      Object.assign(r, { name: v, type: v, extra: v, floor: v, wallFin: v, items: items(0), scen: 's1', scens: [{ id: 's1', name: v, items: items(0) }, { id: 's2', name: v, items: items(1) }],
        shop: [{ id: 'a1', name: v, store: v, url: 'https://exemple.fr/' + v, note: v, w: 80, d: 30, h: 90, qty: 2, price: 50, poste: v }, { id: 'a2', name: v, w: v, d: v, h: v, qty: v, price: v, url: 'javascript:alert(1)' }],
        chantier: { from: 's2', custom: [{ id: 'c1', t: v, ph: v, dur: v }], done: { [v]: true }, works: { ceil: true, repair: true, sol: v, pl: v } },
        reag: { base: 's1', after: 's2', zones: [{ id: 'z1', name: v, wall: v, offset: v, width: v, depth: v }], cap: v }, sol: { mat: v, pose: v, marge: v, pack: v, price: v }, mes: { tool: 'scan', src: v, uw: [v, 1], grade: v },
        parts: [{ id: 'p1', genre: v, x1: v, y1: v, x2: 200, y2: 100, ep: v, ht: v, name: v }], zones: [{ id: 'z2', zk: v, name: v, x: v, y: v, w: v, d: v }],
        tech: { pts: [{ id: 't1', t: 'prise', wall: 0, offset: 50, h: 30, app: v, note: v }] }, lamps: [{ id: 'l1', type: 'suspension', x: 100, y: 100, k: v, lm: v, on: true }], ambs: [{ id: 'b1', name: v, paint: { all: v, walls: Array(W).fill(v) }, floor: v, wallFin: v, solMat: v, extra: v }] });
      r.walls.forEach(w => { w.label = v; });
      o.trav = { cal: v, start: v, lead: { cuis: v, meub: v }, custom: [{ id: 'x1', t: v, tr: v, room: r.id, j: v, who: v }], ov: { [v]: v } };
      o.rooms.push({ ...JSON.parse(JSON.stringify(r)), id: 'autre' });
      __deco.importJSON(JSON.stringify(o));
      if (__deco.state().rooms.length < 2) return ['sauvegarde piégée non importée : le test ne vérifie rien'];
      const skip = /suppr|delete|effac|télécharg|download|partag|share|import|langu/i, seen = new Set(), end = performance.now() + 9000; let n = 0;
      for (const tab of ['piece', 'gouts', 'photos', 'rendu', 'courses', 'donnees']) {
        document.querySelector(`[data-go="${tab}"]`)?.click();
        for (; performance.now() < end;) {
          const b = [...document.querySelectorAll('main button, #modal button, summary')].find(e => { const k = JSON.stringify(e.dataset) + e.textContent; return e.offsetParent && !e.disabled && !seen.has(k) && !skip.test(k) && !e.matches('[data-close],[data-ar],[data-arscan],[data-arf]'); });
          if (!b) break; seen.add(JSON.stringify(b.dataset) + b.textContent); b.click(); n++; await new Promise(f => setTimeout(f, 3));
        }
        document.querySelector('#modal').style.display = 'none';
      }
      return n < 30 ? ['parcours trop court : ' + n + ' boutons'] : [...new Set(window.__hits)];
    }, load);
    ok(!hits.length, `${lang} : sauvegarde piégée (${load === TAG ? 'balise' : 'guillemet'}) affichée comme du texte${hits.length ? ' : ' + hits.slice(0, 3).join(' | ') : ''}`);
  }
  // Protection conservée quand un texte déjà protégé passe par deux gabarits traduits
  const nested = await page.evaluate(q => { const e = q.replace(/"/g, '&quot;'), t = document.createElement('template'); t.innerHTML = $h`<b title="${$h`${e}`}">x</b>`; return t.content.firstChild.hasAttribute('data-pwn'); }, QUOTE);
  ok(!nested, `${lang} : un nom ne peut pas sortir d'un attribut après traduction`);
  ok(!out.length, `${lang} : aucune requête externe sans action${out.length ? ' : ' + out[0] : ''}`);
  // Tableur
  const csv = await page.evaluate(() => { const r = __deco.room(); r.shop = [{ id: 'f1', name: '=HYPERLINK("https://exemple.fr")', store: '@x', price: 5, qty: 1 }]; return __deco.listCSV(); });
  ok(csv.includes('"\'=HYPERLINK(') && csv.includes('"\'@x"') && !/(^|;)"\s*[=@]/m.test(csv), `${lang} : aucune formule dans l'export tableur`);
  await ctx.close();
}
await Promise.all([hostile('fr'), hostile('en')]);

// Règle de sécurité de la page : aucun script extérieur, aucun envoi hors des deux fournisseurs d'images
const csp = /Content-Security-Policy" content="([^"]+)"/.exec(await readFile(join(ROOT, 'index.html'), 'utf8'))?.[1] || '';
ok(csp.includes("script-src 'self';") && csp.includes("object-src 'none'") && csp.includes("base-uri 'none'"), 'CSP : scripts de l\'app seulement');
ok(/connect-src 'self' https:\/\/generativelanguage\.googleapis\.com https:\/\/api\.openai\.com;/.test(csp), 'CSP : envois limités à Gemini et OpenAI');

// Cache hors ligne : l'ancien cache de l'app part, celui d'un autre site de la même adresse reste
const c2 = await browser.newContext(), p2 = await c2.newPage(); await p2.goto(URL0);
const caches2 = await p2.evaluate(async () => { await caches.open('atelier-deco-v1'); await caches.open('autre-site'); await navigator.serviceWorker.register('sw.js'); const reg = await navigator.serviceWorker.ready; while (reg.active.state !== 'activated') await new Promise(f => setTimeout(f, 30)); return caches.keys(); });
ok(!caches2.includes('atelier-deco-v1') && caches2.includes('autre-site'), 'cache : seuls les anciens caches de l\'app sont supprimés');

await browser.close(); srv.close();
console.log(fails ? `${fails} échec(s)` : 'Tout est bon'); process.exit(fails ? 1 : 0);
