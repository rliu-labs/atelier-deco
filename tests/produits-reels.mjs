// Test automatique : produits réels (magasin, lien, prix, cotes), vérification qu'ils rentrent dans la pièce et impact sur le budget.
// Lancer depuis la racine du dépôt : node tests/produits-reels.mjs  (Playwright + Chromium requis)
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
const pp = (u, t) => page.evaluate(([u, t]) => __deco.parseProduct(u, t), [u, t]);
// Lecture d'une adresse et d'un texte de fiche, sans réseau
let R = await pp('https://www.ikea.com/fr/fr/p/kallax-etagere-blanc-80275887/', '');
ok(R.p && R.p.store === 'IKEA' && /^Kallax/.test(R.p.name) && !/\d{5}/.test(R.p.name), 'adresse IKEA : magasin et nom lus ' + JSON.stringify(R.p));
R = await pp('https://www.leroymerlin.fr/produits/meuble/bureau-chene-120x60-cm.html', '');
ok(R.p && R.p.store === 'Leroy Merlin' && R.p.w === 120 && R.p.d === 60, 'cotes lues dans l\'adresse (120x60)');
R = await pp('https://www.maisonsdumonde.com/FR/fr/p/canape-gris', 'Canapé Gris\nPrix : 1 299,90 €\nLargeur : 210 cm\nProfondeur : 90 cm\nHauteur : 85 cm');
ok(R.p && R.p.price === 1299.9 && R.p.w === 210 && R.p.d === 90 && R.p.h === 85 && R.p.store === 'Maisons du Monde', 'prix et cotes lus dans le texte collé ' + JSON.stringify(R.p));
R = await pp('https://exemple.fr/p/table', `<script type="application/ld+json">{"@type":"Product","name":"Table ronde","offers":{"@type":"Offer","price":"249.00"},"width":{"value":1100,"unitCode":"MMT"},"depth":{"value":1100,"unitCode":"MMT"},"height":{"value":"75","unitCode":"CMT"}}</script>`);
ok(R.p && R.p.name === 'Table ronde' && R.p.price === 249 && R.p.w === 110 && R.p.h === 75, 'données structurées de la fiche (JSON-LD, mm convertis)');
R = await pp('http://pas-securise.fr/x', ''); ok(!!R.err, 'lien non https refusé');
R = await pp('', ''); ok(!!R.err, 'rien collé : message d\'erreur');

// Ajout par lien dans l'interface
await page.evaluate(() => { __deco.state().profile.budget = 1000; __deco.save(); });
await page.click('nav [data-go="courses"]');
await page.waitForSelector('#liUrl');
await page.fill('#liUrl', 'https://www.ikea.com/fr/fr/p/hemnes-commode-8-tiroirs-blanc-00000000/');
await page.fill('#liTxt', 'HEMNES commode\n349,00 €\nLargeur : 160 cm\nProfondeur : 50 cm\nHauteur : 96 cm');
await page.click('[data-liadd]');
await page.waitForTimeout(500);
let L = await page.evaluate(() => __deco.room().shop.at(-1));
ok(L.store === 'IKEA' && L.price === 349 && L.w === 160 && L.d === 50 && L.h === 96 && /^https:/.test(L.url), 'ligne créée depuis le lien : ' + JSON.stringify({ n: L.name, s: L.store, p: L.price, w: L.w }));
const room = await page.evaluate(() => { const r = __deco.room(); return r.walls.map(w => w.len); });
let txt = await page.textContent('#shopCard .prodcheck >> nth=-1');
ok(/Rentre|compromis|Ne rentre pas/.test(txt), 'verdict d\'encombrement affiché : ' + txt.slice(0, 90) + ' (murs ' + room.join('/') + ')');
ok(/349 €/.test(txt.replace(/\u202f|\u00a0/g, ' ')) && /35 % du budget/.test(txt), 'impact budget : 349 € = 35 % de 1000 €');
ok((await page.textContent('#shopSum')).includes('Vérification de la liste'), 'résumé de la liste');

// Un meuble démesuré ne rentre pas ; un gros prix dépasse le budget
await page.click('[data-addshop]');
const id = await page.evaluate(() => __deco.room().shop.at(-1).id);
for (const [f, v] of [['name', 'Armoire géante'], ['w', '900'], ['d', '600'], ['h', '200'], ['price', '900']]) { await page.fill(`[data-b="shop.${id}.${f}"]`, v); await page.locator(`[data-b="shop.${id}.${f}"]`).dispatchEvent('change'); await page.waitForTimeout(80); }
await page.waitForTimeout(500);
txt = await page.textContent(`#shopCard .prodcheck[data-pid="${id}"]`);
ok(/Ne rentre pas/.test(txt) || /Plus haut/.test(txt), 'armoire 900 × 600 : ne rentre pas');
ok(/dépasse de/.test(txt), 'armoire 900 €, total > 1000 € : dépassement annoncé');
// Dimensions et prix manquants
await page.click('[data-addshop]');
await page.waitForTimeout(300);
txt = await page.textContent('#shopCard .prodcheck >> nth=-1');
ok(/Dimensions manquantes/.test(txt) && /Prix manquant/.test(txt), 'ligne vide : dimensions et prix manquants signalés');
// Mise à jour en direct
for (const [f, v] of [['w', '60'], ['d', '30'], ['h', '80']]) { await page.fill(`[data-b="shop.${id}.${f}"]`, v); await page.locator(`[data-b="shop.${id}.${f}"]`).dispatchEvent('change'); await page.waitForTimeout(120); }
await page.waitForTimeout(700);
txt = await page.textContent(`#shopCard .prodcheck[data-pid="${id}"]`);
ok(!/Ne rentre pas/.test(txt), 'cotes corrigées à 60 × 30 : la vérification se met à jour sans quitter le champ ' + txt.slice(0, 200));
// Exports
const csv = await page.evaluate(() => __deco.listCSV()), lt = await page.evaluate(() => __deco.listText());
ok(/Magasin/.test(csv) && /IKEA/.test(csv) && /IKEA/.test(lt), 'magasin présent dans le CSV et la liste copiée');
// Persistance : rechargement
await page.reload(); await page.waitForSelector('#shopCard h2'); await page.click('nav [data-go="courses"]');
ok(await page.evaluate(() => __deco.room().shop.some(s => s.store === 'IKEA' && s.price === 349)), 'données gardées après rechargement (stockage local)');
ok(!errs.length, 'aucune erreur JavaScript' + (errs.length ? ' : ' + errs.join(' | ') : ''));
await browser.close(); srv.close();
console.log(fails ? `${fails} échec(s)` : 'Tous les tests passent'); process.exit(fails ? 1 : 0);
