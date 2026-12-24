// Test automatique : budget global par poste, liste de courses complète qui suit les plans, meubles du commerce.
// Lancer depuis la racine du dépôt : node tests/budget-courses.mjs  (Playwright + Chromium requis)
import { createRequire } from 'node:module';
const { chromium } = createRequire(import.meta.url)('playwright');
import http from 'node:http';
import { readFile } from 'node:fs/promises';
import { extname, join, normalize } from 'node:path';

const ROOT = process.cwd(), TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.svg': 'image/svg+xml', '.png': 'image/png', '.webmanifest': 'application/manifest+json', '.woff2': 'font/woff2' };
const srv = http.createServer(async (q, r) => { try { const f = join(ROOT, normalize(decodeURIComponent(new URL(q.url, 'http://x').pathname)).replace(/^\/+/, '') || 'index.html'); r.writeHead(200, { 'content-type': TYPES[extname(f)] || 'application/octet-stream' }); r.end(await readFile(f)); } catch { r.writeHead(404); r.end(); } });
await new Promise(ok => srv.listen(0, '127.0.0.1', ok));
let fails = 0; const ok = (c, m) => { console.log((c ? '✔ ' : '✘ ') + m); if (!c) fails++; };
const browser = await chromium.launch();
const page = await (await browser.newContext({ viewport: { width: 412, height: 915 }, isMobile: true, hasTouch: true })).newPage();
const errs = []; page.on('pageerror', e => errs.push(e.message));
const URL0 = `http://127.0.0.1:${srv.address().port}/index.html`;
await page.goto(URL0); await page.click('#planNav [data-psec="meubler"]'); await page.waitForSelector('#itemCard h3');
const shop = () => page.evaluate(() => __deco.room().shop.map(s => ({ name: s.name, qty: s.qty, price: s.price, auto: !!s.auto, bought: !!s.bought, w: s.w })));

// Meubles du commerce : recherche et pose sur le plan
await page.click('nav [data-go="gouts"]'); await page.click('#invCard [data-refopen]');
await page.fill('#refQ', 'kallax 2 × 4');
const RL = await page.textContent('#refList'); ok(RL.includes('KALLAX étagère 2 × 4') && !RL.includes('4 × 4') && !RL.includes('BILLY'), 'recherche « kallax 2 × 4 » : tous les mots doivent correspondre');
await page.click('[data-refplace="ikea-kallax-2x4"]');
let it = await page.evaluate(() => __deco.room().items.find(i => /KALLAX/.test(i.name)));
ok(it && it.w === 77 && it.d === 39 && it.h === 147, 'KALLAX posé sur le plan avec ses cotes 77 × 39 × 147');
ok(await page.evaluate(() => __deco.state().inv.some(v => v.ref === 'ikea-kallax-2x4' && v.status === 'acheter' && v.price === 79)), 'KALLAX ajouté au catalogue « à acheter » avec son prix');

// Les courses suivent le plan
await page.click('nav [data-go="courses"]');
let S1 = await shop(); let k = S1.find(s => /KALLAX/.test(s.name));
ok(k && k.auto && k.qty === 1 && k.price === 79, 'ligne de courses créée toute seule (1 × 79 €)');
ok(await page.locator('#shopCard .item', { hasText: '' }).locator('text=suit le plan').count() >= 1, 'repère « suit le plan » sur la ligne');
ok((await page.textContent('#bgCard')).includes('Rangement'), 'budget global : poste Rangement affiché');
await page.click('nav [data-go="gouts"]'); await page.click('#invCard [data-refopen]'); await page.click('[data-refplace="ikea-kallax-2x4"]');
await page.click('nav [data-go="courses"]');
k = (await shop()).find(s => /KALLAX/.test(s.name));
ok(k.qty === 2 && (await shop()).filter(s => /KALLAX/.test(s.name)).length === 1, 'deuxième KALLAX posé : même ligne, quantité 2');
await page.evaluate(() => { const r = __deco.room(); r.items.splice(r.items.findIndex(i => /KALLAX/.test(i.name)), 1); __deco.save(); });
await page.click('nav [data-go="piece"]'); await page.click('nav [data-go="courses"]');
ok((await shop()).find(s => /KALLAX/.test(s.name)).qty === 1, 'un KALLAX retiré du plan : quantité 1');
await page.evaluate(() => { const r = __deco.room(); r.items = r.items.filter(i => !/KALLAX/.test(i.name)); __deco.save(); });
await page.click('nav [data-go="piece"]'); await page.click('nav [data-go="courses"]');
ok(!(await shop()).some(s => /KALLAX/.test(s.name)), 'plus aucun KALLAX sur le plan : ligne retirée');

// Postes devinés
const G = await page.evaluate(() => ['Peinture murs blanc cassé', 'Plafonnier en lin', 'Tapis en laine 160 x 230', 'Plinthes 2,40 m', 'Prises à créer (électricien) : 2', 'Chevilles et vis', 'Canapé convertible', 'Truc'].map(n => __deco.guessPoste({ name: n })));
ok(G.join() === 'peinture,eclairage,deco,sol,elec,outils,meubles,divers', 'postes devinés : ' + G.join(', '));

// Lignes manuelles et choix du poste
await page.click('[data-addshop]');
const sid = await page.evaluate(() => __deco.room().shop.at(-1).id);
for (const [f, v] of [['name', 'Peinture murs blanc cassé'], ['price', '60'], ['qty', '2']]) { await page.fill(`[data-b="shop.${sid}.${f}"]`, v); await page.locator(`[data-b="shop.${sid}.${f}"]`).dispatchEvent('change'); }
await page.waitForTimeout(250);
ok((await page.textContent('#bgCard')).includes('Peinture et murs'), 'ligne manuelle comptée dans « Peinture et murs »');
await page.selectOption(`[data-b="shop.${sid}.poste"]`, 'divers');
ok(await page.evaluate(id => __deco.room().shop.find(s => s.id === id).poste === 'divers', sid), 'poste choisi à la main sur la ligne');
const T1 = await page.evaluate(() => { const t = __deco.budget(); return { t: t.t, div: t.by.divers.t }; });
ok(T1.div === 120, 'divers : 2 × 60 € = 120 €');

// Budget total et répartition par poste
await page.fill('[data-bgtot]', '3000'); await page.locator('[data-bgtot]').dispatchEvent('change');
await page.click('[data-bgsplit]');
const A = await page.evaluate(() => { const t = __deco.budget(); return { alloc: t.alloc, total: t.total, m: __deco.state().budg.postes.meubles }; });
ok(A.alloc === 3000 && A.total === 3000 && A.m === 1140, `répartition : ${A.alloc} € dont ${A.m} € de meubles`);
await page.fill('[data-bgp="divers"]', '50'); await page.locator('[data-bgp="divers"]').dispatchEvent('change');
ok((await page.textContent('#bgCard')).includes('+70 €'), 'dépassement du poste divers affiché (+70 €)');
ok((await page.textContent('#bgCard')).includes('non répartis'), 'écart entre postes et budget total signalé');

// Liste complète : acheté, filtre, copie et export
await page.check(`[data-bgbuy$=":${sid}"]`);
ok(await page.evaluate(id => __deco.room().shop.find(s => s.id === id).bought, sid), 'coché « acheté » depuis la liste complète');
await page.click('[data-bgleft="1"]');
ok(!(await page.textContent('#allShopCard')).includes('Peinture murs blanc cassé'), 'filtre « reste à acheter »');
const csv = await page.evaluate(() => __deco.listCSV());
ok(csv.includes('"Poste";') && csv.includes('"Divers";"Chambre (exemple)";"Peinture murs blanc cassé"'), 'export tableur');
const dl = page.waitForEvent('download'); await page.click('[data-bgcsv]'); ok((await dl).suggestedFilename() === 'liste-de-courses.csv', 'téléchargement du fichier tableur');

// Désactiver le suivi
await page.uncheck('[data-bgsync]');
await page.click('nav [data-go="gouts"]'); await page.click('#invCard [data-refopen]'); await page.fill('#refQ', 'malm chevet'); await page.click('[data-refplace="ikea-malm-chevet"]');
await page.click('nav [data-go="courses"]');
ok(!(await shop()).some(s => /MALM chevet/.test(s.name)), 'suivi désactivé : pas de ligne ajoutée');
await page.check('[data-bgsync]');
ok((await shop()).some(s => /MALM chevet/.test(s.name) && s.auto), 'suivi réactivé : ligne ajoutée');

// Références modifiables et ajoutées
await page.click('nav [data-go="gouts"]'); await page.click('#invCard [data-refopen]'); await page.fill('#refQ', 'billy 80');
await page.click('[data-refedit="ikea-billy-80"]'); await page.fill('[data-refb="ikea-billy-80.w"]', '81'); await page.click('[data-refedit=""]');
ok(await page.evaluate(() => __deco.state().refs.find(r => r.id === 'ikea-billy-80').w === 81), 'cote d\'une référence modifiée');
await page.click('[data-refadd]'); await page.fill('#refList [data-refb$=".name"]', 'Banc coffre Maisons'); await page.click('[data-refedit=""]');
await page.fill('#refQ', 'banc coffre');
ok(await page.locator('#refList .item').count() === 1, 'référence personnelle ajoutée et trouvée');
await page.click('[data-close]');

// Conservation après rechargement et validation
await page.waitForTimeout(600); await page.reload(); await page.waitForSelector('#itemCard h3', { state: 'attached' }); await page.waitForTimeout(300);
const R2 = await page.evaluate(() => { const s = __deco.state(); return { m: s.budg.postes.meubles, refs: s.refs.length, billy: s.refs.find(r => r.id === 'ikea-billy-80').w, sync: s.budg.sync }; });
ok(R2.m === 1140 && R2.billy === 81 && R2.sync === true && R2.refs === 36, 'budget, suivi et références conservés après rechargement');
const C = await page.evaluate(async () => { const s = JSON.parse(JSON.stringify(__deco.state())); s.budg.postes.meubles = 'abc'; s.budg.postes.sol = -5; s.refs.push({ id: 'x y<', name: 'mauvais' }, { id: 'ok-1', name: 'Bon', w: '90', url: 'javascript:alert(1)', cat: 'zzz' }); s.rooms[0].shop.push({ id: 'p1', name: 'x', poste: 'nimporte' });
  __deco.importJSON(JSON.stringify(s)); const t = __deco.state(); const o = t.refs.find(r => r.id === 'ok-1');
  return { m: t.budg.postes.meubles, sol: t.budg.postes.sol, bad: t.refs.some(r => r.id === 'x y<'), o, p: (t.rooms[0].shop.find(x => x.id === 'p1') || {}).poste }; });
ok(C.m === '' && C.sol === '' && !C.bad && C.o && C.o.w === 90 && C.o.url === '' && C.o.cat === 'rangement' && C.p === '', 'import : valeurs invalides écartées ' + JSON.stringify(C));
ok(!errs.length, 'aucune erreur JavaScript' + (errs.length ? ' : ' + errs.join(' | ') : ''));
await browser.close(); srv.close();
console.log(fails ? `${fails} échec(s)` : 'Tous les tests passent'); process.exit(fails ? 1 : 0);
