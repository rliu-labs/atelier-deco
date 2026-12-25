// Cache hors ligne : l'app, la librairie 3D et les polices sont servies depuis le site lui-même.
const P='atelier-deco-',C=P+'v22',CORE=['./','index.html','app.js','i18n.js','lang-en.js','manifest.webmanifest','icon.svg','icon-192.png','icon-512.png','saison.js','tarifs-ia.js','confidentialite.html','icons-saison/noel-1-plan-enneige.svg','icons-saison/noel-1-plan-enneige-192.png','icons-saison/halloween-1-citrouille.svg','icons-saison/halloween-1-citrouille-192.png',
  'vendor/three/three.min.js','vendor/fonts/inter-latin-400-normal.woff2','vendor/fonts/inter-latin-500-normal.woff2',
  'vendor/fonts/inter-latin-600-normal.woff2','vendor/fonts/inter-tight-latin-600-normal.woff2','vendor/fonts/inter-tight-latin-700-normal.woff2'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(C).then(c=>c.addAll(CORE)));self.skipWaiting()});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x.startsWith(P)&&x!==C).map(x=>caches.delete(x)))));self.clients.claim()});
self.addEventListener('fetch',e=>{if(e.request.method!=='GET')return;const u=new URL(e.request.url);
  if(u.origin!==location.origin)return;// rien d'extérieur n'est mis en cache
  e.respondWith(fetch(e.request).then(r=>{if(r.ok&&r.type==='basic'){const cp=r.clone();caches.open(C).then(c=>c.put(e.request,cp))}return r}).catch(()=>caches.open(C).then(c=>c.match(e.request))))});
