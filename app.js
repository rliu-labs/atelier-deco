{
I18N.page(document);
const LOC=I18N.locale,DEC=I18N.lang==='en'?'.':',',SEMI=I18N.lang==='en'?'; ':' ; ';// format des nombres et des dates, séparateur décimal
const $=s=>document.querySelector(s), $$=s=>[...document.querySelectorAll(s)];
const uid=()=>Math.random().toString(36).slice(2,9);
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const fmt=n=>Math.round(n).toLocaleString(LOC);
const L=i=>String.fromCharCode(65+i);

/* ---------- Référentiels ---------- */
const STYLES=['Scandinave','Japandi','Minimaliste','Contemporain chaleureux','Industriel','Bohème','Mid-century','Méditerranéen','Wabi-sabi','Classique chic','Art déco','Campagne moderne','Éclectique','Haussmannien'];
const MATS=['Bois clair','Bois foncé','Lin','Coton','Velours','Laine / bouclette','Rotin / cannage','Métal noir','Laiton','Marbre','Travertin','Béton ciré','Céramique','Verre'];
const PRESETS=[['Naturel doux',['#efe8dc','#c9b79c','#8a7b66','#3e3a35']],['Scandinave',['#f5f5f2','#d9d4cc','#a3b1a6','#2f3437']],['Chaleureux',['#f2e3d0','#c9714a','#7a4b35','#2e2622']],['Contraste',['#ffffff','#d8d8d8','#222222','#b08d57']],['Bleu profond',['#eef0f2','#9bb0c4','#2c4a6b','#c69c6d']]];
const CNAMES=[['blanc','#ffffff'],['blanc cassé','#f3efe6'],['crème','#efe3c8'],['beige','#d8c8ac'],['sable','#c9b28a'],['taupe','#8b7d6b'],['brun','#6b4a35'],['chocolat','#3e2a20'],['terracotta','#c4673f'],['rouille','#9c4a26'],['ocre','#c89b3c'],['jaune moutarde','#d1a32a'],['vert sauge','#a3b1a0'],['vert olive','#6b7041'],['vert forêt','#2f4a36'],['bleu ciel','#a9c4dc'],['bleu gris','#7f93a6'],['bleu marine','#22324f'],['bleu canard','#1f5f66'],['rose poudré','#e3c2bc'],['bordeaux','#6b2430'],['gris clair','#d6d6d4'],['gris','#9a9a98'],['anthracite','#3a3d40'],['noir','#151515'],['laiton','#b08d57']];
const OPS={porte:['Porte',83,204,0],fenetre:['Fenêtre',120,135,90],'porte-fenetre':['Porte-fenêtre',140,215,0],radiateur:['Radiateur',80,60,15],prise:['Prise',8,8,30]};
const RTYPES=['Chambre','Chambre d\'enfant','Salon','Séjour','Salle à manger','Cuisine','Bureau','Salle de bain','Entrée','Autre'];
const LIGHT=['chaleureuse (2700 K)','neutre (4000 K)','lumineuse et naturelle','tamisée et cosy'];
const LEVEL=['Léger : déco, textiles, couleurs, sans changer les meubles','Moyen : déco + quelques meubles nouveaux','Complet : tout peut changer sauf les meubles à garder'];
const QUICK=['Garder le lit à sa place','Plus de rangement','Un coin lecture','Éclairage indirect','Peindre un seul mur','Des plantes faciles','Pas de tapis','Rideaux occultants'];

/* ---------- État ---------- */
function rect(Lg,W){return[{len:Lg,turn:90,label:''},{len:W,turn:90,label:''},{len:Lg,turn:90,label:''},{len:W,turn:90,label:''}]}
function demo(){
  const bed=uid(),com=uid(),rid=uid();
  return{v:1,cur:rid,tab:'piece',view:'2d',sel:null,demo:true,
   profile:{liked:['Japandi','Scandinave'],disliked:['Industriel'],palette:['#efe8dc','#c9b79c','#a3b1a0','#3e3a35'],avoid:'rose vif, gris froid',budget:1500,mats:['Bois clair','Lin','Céramique'],light:LIGHT[0],level:1,passage:60,notes:'Je veux une chambre apaisante pour bien dormir. Rangement fermé de préférence.'},
   inv:[{id:bed,name:'Lit',w:160,d:200,h:45,finish:'chêne clair, tête de lit basse',photo:null},{id:com,name:'Commode',w:100,d:45,h:80,finish:'blanche, 3 tiroirs',photo:null}],
   rooms:[{id:rid,name:'Chambre (exemple)',type:'Chambre',height:250,diag:496,walls:rect(380,320).map((w,i)=>({...w,label:['mur fenêtre','','mur porte',''][i]})),
     ops:[{id:uid(),type:'fenetre',wall:0,offset:120,width:140,height:135,sill:90},{id:uid(),type:'radiateur',wall:0,offset:150,width:80,height:60,sill:15},{id:uid(),type:'porte',wall:2,offset:40,width:83,height:204,sill:0},{id:uid(),type:'prise',wall:1,offset:30,width:8,height:8,sill:30}],
     items:[{id:uid(),inv:bed,name:'Lit',w:160,d:200,h:45,x:100,y:235,rot:90},{id:uid(),inv:com,name:'Commode',w:100,d:45,h:80,x:355,y:115,rot:90,ouv:'tiroirs'}],
     photo:null,extra:''}],
   apt:{wall:10,pos:{},links:[]},mode:'photo'};
}
/* ---------- Validation des données (import, restauration, chargement) ----------
   Une sauvegarde est un fichier que l'on peut modifier à la main : on n'en garde que
   des valeurs du bon type, pour qu'aucun texte ne se glisse là où l'app attend un nombre. */
const NUMK=new Set(['x','y','w','d','h','rot','height','diag','len','turn','offset','width','sill','budget','level','passage','qty','price','wall','north','v','clr']);
const BOOLK=new Set(['test','bought','fav','use','demo','prop']);
const IDK=new Set(['id','cur','sel','scen','inv','shop','photo','before','det']);
const ENUMS={tab:['piece','gouts','photos','rendu','courses','donnees'],view:['2d','3d','apt'],mode:['photo','plan3d','agencement'],psec:['mesurer','meubler','verifier','eclairer','travaux'],ouv:['','tiroirs','battantes','coulissantes','abattant'],q3d:['real','simple'],floor:['','chene','noyer','carrelage','ciment','beton','moquette'],wallFin:['','peinture','chaux']};
const BADK=new Set(['__proto__','constructor','prototype']);
function cleanVal(v,k){
  if(v===null||v===undefined)return null;
  if(Array.isArray(v))return v.slice(0,5000).map(x=>cleanVal(x,k));
  if(typeof v==='object'){const o={};for(const[kk,x]of Object.entries(v)){if(!BADK.has(kk))o[kk]=cleanVal(x,kk)}return o}
  if(NUMK.has(k)){if(v==='')return'';const n=+v;return Number.isFinite(n)?n:''}
  if(BOOLK.has(k))return v===true;
  if(IDK.has(k))return String(v).replace(/[^\w-]/g,'').slice(0,64)||null;
  if(ENUMS[k])return ENUMS[k].includes(v)?v:ENUMS[k][0];
  if(typeof v==='number')return Number.isFinite(v)?v:'';
  if(typeof v==='boolean')return v;
  return String(v).slice(0,20000);
}
const arr=v=>Array.isArray(v)?v:[];
const obj=v=>v&&typeof v==='object'&&!Array.isArray(v);
function cleanState(raw){
  if(!obj(raw)||!Array.isArray(raw.rooms))return null;
  const o=cleanVal(raw,'');
  const P=obj(o.profile)?o.profile:{};
  o.profile=P;P.liked=arr(P.liked).filter(x=>typeof x==='string');P.disliked=arr(P.disliked).filter(x=>typeof x==='string');P.mats=arr(P.mats).filter(x=>typeof x==='string');
  P.palette=arr(P.palette).filter(c=>typeof c==='string'&&/^#[0-9a-f]{6}$/i.test(c));
  P.level=Math.min(LEVEL.length-1,Math.max(0,Math.round(+P.level||0)));
  P.boardSeed=Number.isFinite(P.boardSeed)?Math.max(0,Math.round(P.boardSeed))%1e6:0;
  ['avoid','light','notes'].forEach(k=>{if(typeof P[k]!=='string')P[k]=k==='light'?LIGHT[0]:''});
  o.inv=arr(o.inv).filter(v=>obj(v)&&v.id);
  const items=l=>arr(l).filter(it=>obj(it)&&it.id).map(it=>{['x','y','w','d','h'].forEach(k=>{if(typeof it[k]!=='number')it[k]=k==='x'||k==='y'?0:it[k]}); if(typeof it.rot!=='number')it.rot=0;if(typeof it.name!=='string')it.name=$t('Meuble');return it});
  o.rooms=o.rooms.filter(r=>obj(r)&&r.id&&Array.isArray(r.walls)&&r.walls.length>=3).map(r=>{
    r.walls=r.walls.filter(obj).map(w=>({...w,len:typeof w.len==='number'?w.len:0,turn:typeof w.turn==='number'?w.turn:90,label:typeof w.label==='string'?w.label:''}));
    r.ops=arr(r.ops).filter(x=>obj(x)&&x.id&&Object.prototype.hasOwnProperty.call(OPS,x.type)&&typeof x.wall==='number'&&x.wall>=0&&x.wall<r.walls.length);
    r.items=items(r.items);r.shop=arr(r.shop).filter(x=>obj(x)&&x.id);
    if(Array.isArray(r.scens))r.scens=r.scens.filter(s=>obj(s)&&s.id).map(s=>({...s,name:typeof s.name==='string'?s.name:$t('Scénario'),items:items(s.items)}));
    r.paint=cleanPaint(r.paint,r.walls.length);r.lamps=cleanLamps(r.lamps);r.ambs=arr(r.ambs).slice(0,6).map(a=>cleanAmb(a,r.walls.length)).filter(Boolean);r.tech=cleanTech(r.tech,r.walls.length);
    if(typeof r.name!=='string')r.name=$t('Pièce');if(typeof r.type!=='string')r.type=RTYPES[0];if(typeof r.extra!=='string')r.extra='';
    return r});
  if(!o.rooms.length||!obj(o.profile))return null;
  if(o.fit!=null&&!obj(o.fit))o.fit=null;
  o.apt=cleanApt(o.apt,o.rooms);
  return o;
}
let S=null;

/* ---------- Stockage (IndexedDB, repli en mémoire) ---------- */
let db=null;const mem={kv:new Map(),ph:new Map()};let persistOK=false;
const rq=r=>new Promise((res,rej)=>{r.onsuccess=()=>res(r.result);r.onerror=()=>rej(r.error)});
function openDB(){return new Promise(res=>{try{const r=indexedDB.open('atelier-deco',1);r.onupgradeneeded=()=>{const d=r.result;d.createObjectStore('kv');d.createObjectStore('ph',{keyPath:'id'})};r.onsuccess=()=>res(r.result);r.onerror=()=>res(null);r.onblocked=()=>res(null)}catch(e){res(null)}})}
async function kvGet(k){try{if(db)return await rq(db.transaction('kv').objectStore('kv').get(k))}catch(e){}return mem.kv.get(k)}
async function kvSet(k,v){mem.kv.set(k,v);try{if(db){await rq(db.transaction('kv','readwrite').objectStore('kv').put(v,k));return true}}catch(e){}return false}
async function phPut(p){mem.ph.set(p.id,p);try{if(db)await rq(db.transaction('ph','readwrite').objectStore('ph').put(p))}catch(e){}}
async function phDel(id){mem.ph.delete(id);try{if(db)await rq(db.transaction('ph','readwrite').objectStore('ph').delete(id))}catch(e){}}
async function phAll(){try{if(db)return await rq(db.transaction('ph').objectStore('ph').getAll())}catch(e){}return[...mem.ph.values()]}
let saveT=null;function save(){clearTimeout(saveT);saveT=setTimeout(async()=>{undoTrack();persistOK=await kvSet('state',JSON.parse(JSON.stringify(S)));autoHist()},250)}
/* ---------- Annuler / rétablir ----------
   Chaque enregistrement compare l'état aux données précédentes (sans l'onglet, la vue ni la sélection) :
   s'il a changé, l'ancien état part sur la pile « annuler ». Les modifications rapprochées (saisie, glisser)
   forment une seule étape. Piles gardées en mémoire pour la session, 60 étapes au plus. */
const UNDO={u:[],r:[],last:null,max:60};
function undoKey(o){const{tab,view,sel,cur,mode,psec,...d}=o;return JSON.stringify(d)}
function undoTrack(){if(!S)return;const k=undoKey(S);if(UNDO.last===null){UNDO.last={k,s:JSON.stringify(S)};return}if(k===UNDO.last.k)return;
  UNDO.u.push(UNDO.last.s);if(UNDO.u.length>UNDO.max)UNDO.u.shift();UNDO.r=[];UNDO.last={k,s:JSON.stringify(S)};renderUndo()}
function undoStep(back){clearTimeout(saveT);undoTrack();const from=back?UNDO.u:UNDO.r,to=back?UNDO.r:UNDO.u;if(!from.length)return;
  const prev=S,snap=JSON.parse(from.pop());to.push(JSON.stringify(prev));
  // on garde l'onglet et la vue en cours ; on va dans la pièce modifiée si ce n'est pas celle affichée
  const was=new Map(prev.rooms.map(r=>[r.id,JSON.stringify(r)])),chg=snap.rooms.filter(r=>was.get(r.id)!==JSON.stringify(r)).map(r=>r.id);
  S={...snap,tab:prev.tab,view:prev.view,psec:prev.psec,mode:prev.mode,sel:prev.sel,cur:snap.rooms.some(r=>r.id===prev.cur)&&!(chg.length===1&&chg[0]!==prev.cur)?prev.cur:(chg[0]||snap.cur)};
  if(S.sel&&!room().items.some(i=>i.id===S.sel))S.sel=null;
  UNDO.last={k:undoKey(S),s:JSON.stringify(S)};drag=null;all();renderUndo();save();toast(back?$t('Modification annulée'):$t('Modification rétablie'))}
function renderUndo(){const u=$('#undoBtn'),r=$('#redoBtn');if(u)u.disabled=!UNDO.u.length;if(r)r.disabled=!UNDO.r.length}
const PH=new Map();// id -> {id,room,inv,blob,url,date}
function addPhotoMem(p){p.url=URL.createObjectURL(p.blob);PH.set(p.id,p)}

/* ---------- Géométrie ---------- */
const room=()=>S.rooms.find(r=>r.id===S.cur)||S.rooms[0];
function verts(r){let x=0,y=0,a=0;const p=[[0,0]];for(const w of r.walls){x+=(+w.len||0)*Math.cos(a);y+=(+w.len||0)*Math.sin(a);p.push([x,y]);a+=(+w.turn||0)*Math.PI/180}return p}
function poly(r){const p=verts(r);return p.slice(0,r.walls.length)}
function area(pts){let s=0;for(let i=0;i<pts.length;i++){const[a,b]=pts[i],[c,d]=pts[(i+1)%pts.length];s+=a*d-c*b}return s/2}
function gap(r){const p=verts(r),e=p[p.length-1];return Math.hypot(e[0],e[1])}
function inPoly(x,y,pts){let c=false;for(let i=0,j=pts.length-1;i<pts.length;j=i++){const[xi,yi]=pts[i],[xj,yj]=pts[j];if((yi>y)!==(yj>y)&&x<(xj-xi)*(y-yi)/(yj-yi)+xi)c=!c}return c}
function dSeg(px,py,ax,ay,bx,by){const dx=bx-ax,dy=by-ay,l=dx*dx+dy*dy||1;let t=((px-ax)*dx+(py-ay)*dy)/l;t=Math.max(0,Math.min(1,t));return Math.hypot(px-ax-t*dx,py-ay-t*dy)}
// Contour au sol d'un meuble. Une forme en L porte en plus ses deux rectangles (parts), car les tests de recouvrement veulent des contours convexes.
function corners(it){const a=(it.rot||0)*Math.PI/180,c=Math.cos(a),s=Math.sin(a),hw=it.w/2,hd=it.d/2,at=P=>P.map(([u,v])=>[it.x+u*c-v*s,it.y+u*s+v*c]),F=shapeOf(it);
  if(F==='ovale')return at(Array.from({length:24},(_,i)=>[hw*Math.cos(i*Math.PI/12),hd*Math.sin(i*Math.PI/12)]));
  if(F==='L'){const o=at(shapeL(it));o.parts=shapeLParts(it).map(at);return o}
  return at([[-hw,-hd],[hw,-hd],[hw,hd],[-hw,hd]])}
function wallInfo(r){const p=verts(r),sg=area(poly(r))>=0?1:-1;return r.walls.map((w,i)=>{const A=p[i],B=p[i+1],l=Math.hypot(B[0]-A[0],B[1]-A[1])||1,ux=(B[0]-A[0])/l,uy=(B[1]-A[1])/l;return{A,B,len:+w.len||0,ux,uy,nx:-uy*sg,ny:ux*sg,sg}})}
function nearWall(r,it){const W=wallInfo(r),cs=corners(it);let best=null;W.forEach((w,i)=>{const d=Math.min(...cs.map(([x,y])=>dSeg(x,y,w.A[0],w.A[1],w.B[0],w.B[1])));if(!best||d<best.d)best={i,d}});return best}

/* ---------- Plan 2D (SVG, couleurs fixes pour l'export) ---------- */
function planSVG(r,opt={}){
  const p=poly(r),W=wallInfo(r),IT=opt.items||r.items;if(!p.length)return'';
  const{x0,y0,vw,vh}=opt.box||planBox(r,IT),fs=Math.max(9,Math.max(vw,vh)/30);
  const size=opt.px?$h` width="${opt.px}" height="${Math.round(opt.px*vh/vw)}"`:$h` style="aspect-ratio:${vw}/${vh}"`;
  let s=`<svg xmlns="http://www.w3.org/2000/svg" viewBox="${x0} ${y0} ${vw} ${vh}"${size} font-family="Inter,Arial,sans-serif"><defs><pattern id="g" width="50" height="50" patternUnits="userSpaceOnUse"><path d="M50 0H0V50" fill="none" stroke="#e6e1d6" stroke-width="1"/></pattern></defs><rect x="${x0}" y="${y0}" width="${vw}" height="${vh}" fill="#fbfaf6"/><rect x="${x0}" y="${y0}" width="${vw}" height="${vh}" fill="url(#g)"/>`;
  s+=`<polygon points="${p.map(q=>q.join(',')).join(' ')}" fill="#f1e7d6" stroke="#1f2a2e" stroke-width="12" stroke-linejoin="miter"/>`;
  const g=gap(r);if(g>1){const e=verts(r).at(-1);s+=`<line x1="${e[0]}" y1="${e[1]}" x2="0" y2="0" stroke="#b4441f" stroke-width="4" stroke-dasharray="10 8"/>`}
  // ouvertures (dessinées selon leur sens : studio.js)
  s+=opsSVG(r,W);
  // cotes
  W.forEach((w,i)=>{const mx=(w.A[0]+w.B[0])/2-w.nx*fs*2.1,my=(w.A[1]+w.B[1])/2-w.ny*fs*2.1;let ang=Math.atan2(w.uy,w.ux)*180/Math.PI;if(ang>90)ang-=180;if(ang<-90)ang+=180;
    s+=$h`<text x="${mx}" y="${my}" font-size="${fs}" text-anchor="middle" dominant-baseline="middle" fill="#1f2a2e" transform="rotate(${ang} ${mx} ${my})"><tspan font-weight="700">${L(i)}</tspan> · ${fmt(w.len)} cm</text>`});
  p.forEach((q,i)=>{const a=W[i],b=W[(i-1+W.length)%W.length];const ox=-(a.nx+b.nx),oy=-(a.ny+b.ny),l=Math.hypot(ox,oy)||1;const cx=q[0]+ox/l*fs*1.3,cy=q[1]+oy/l*fs*1.3;s+=$h`<circle cx="${cx}" cy="${cy}" r="${fs*.62}" fill="#1f2a2e"/><text x="${cx}" y="${cy}" font-size="${fs*.7}" fill="#fbfaf6" text-anchor="middle" dominant-baseline="central">${i+1}</text>`});
  // zones jour / nuit et cloisons (studio.js), sous les meubles
  s+=studioUnder(r,IT,fs,opt);
  // meubles
  const iss=evaluate(r,IT),eI=new Set(iss.filter(i=>i.lv==='e').flatMap(i=>i.ids)),wI=new Set(iss.filter(i=>i.lv==='w').flatMap(i=>i.ids));
  if(showCirc&&!opt.px&&!opt.items)s+=circSVG(r,IT);
  IT.forEach(it=>{const dep=ouvDep(it);if(!it.ouv||!OUV[it.ouv])return;const bad=iss.some(i=>i.lv==='e'&&i.ids[0]===it.id&&/ouvrir|open/.test(i.t));if(dep)s+=`<polygon points="${frontPoly(it,dep).map(q=>q.join(',')).join(' ')}" fill="${bad?'#b4441f':'#2f5bea'}" fill-opacity=".1" stroke="${bad?'#b4441f':'#2f5bea'}" stroke-width="1.5" stroke-dasharray="5 4" pointer-events="none"/>`});
  IT.forEach(it=>{const out=eI.has(it.id)&&!opt.px,wr=wI.has(it.id)&&!opt.px,sel=S.sel===it.id&&!opt.px&&!opt.items,kept=!!it.inv&&invStatus(it.inv)==='garder',st=sel?'#2f5bea':out?'#b4441f':wr?'#c98a12':it.test?'#2f5bea':it.prop?'#c98a12':'#1f2a2e';
    const FO=shapeOf(it),ty=FO==='L'?shapeLd(it)/2-it.d/2:0;s+=$h`<g data-item="${esc(it.id)}" transform="translate(${+it.x||0} ${+it.y||0}) rotate(${+it.rot||0})" style="cursor:grab"><path d="${shapePath(it)}" fill="${it.prop?'#fbe3b5':kept?'#d9c3a0':it.test?'#dbe5ff':it.shop?'#e3d4ec':'#c9d3dc'}" fill-opacity=".92" stroke="${st}" stroke-width="${sel||out||wr?5:2}"${out||it.test||it.prop?' stroke-dasharray="10 6"':''}/>${it.ouv&&OUV[it.ouv]?`<line x1="${-it.w/2+4}" y1="${it.d/2-4}" x2="${it.w/2-4}" y2="${it.d/2-4}" stroke="#2f5bea" stroke-width="3" stroke-linecap="round"/>`:''}${FO==='esc'?stairSVG(it):''}<text font-size="${Math.min(fs*.8,it.w/5)}" text-anchor="middle" fill="#1f2a2e" font-weight="600" y="${ty-2}">${it.prop&&!opt.px?'? ':''}${esc(it.name)}</text><text font-size="${Math.min(fs*.62,it.w/6)}" text-anchor="middle" fill="#1f2a2e" y="${ty+fs*.85}">${fmt(it.w)}×${fmt(it.d)}</text></g>`});
  s+=studioOver(r,IT,fs,opt);
  if(opt.badges)Object.entries(opt.badges).forEach(([id,n])=>{const it=IT.find(i=>i.id===id);if(it)s+=$h`<circle cx="${+it.x||0}" cy="${+it.y||0}" r="${fs*.85}" fill="#2f5bea" stroke="#fff" stroke-width="2"/><text x="${+it.x||0}" y="${+it.y||0}" font-size="${fs*.9}" font-weight="700" fill="#fff" text-anchor="middle" dominant-baseline="central">${n}</text>`});
  if(r.north!==''&&r.north!=null&&W[0]){const na=Math.atan2(-W[0].ny,-W[0].nx)-(+r.north)*Math.PI/180,cx=x0+vw-fs*1.7,cy=y0+fs*1.7,ux=Math.cos(na),uy=Math.sin(na);s+=`<circle cx="${cx}" cy="${cy}" r="${fs*1.4}" fill="#fbfaf6" stroke="#1f2a2e" stroke-width="1.5"/><line x1="${cx-ux*fs*.9}" y1="${cy-uy*fs*.9}" x2="${cx+ux*fs*.35}" y2="${cy+uy*fs*.35}" stroke="#b4441f" stroke-width="${fs*.2}" stroke-linecap="round"/><text x="${cx+ux*fs*.85}" y="${cy+uy*fs*.85}" font-size="${fs*.7}" font-weight="700" fill="#b4441f" text-anchor="middle" dominant-baseline="central">N</text>`}
  return s+'</svg>';
}
function drawPlan(){if(S.view==='apt')return drawApt();const r=room();$('#planBox').innerHTML=planSVG(r);renderChecks();renderSun();renderSelBar();$('#roomSum').textContent=$t(summary(r))}
function summary(r){const a=Math.abs(area(poly(r)))/1e4;return $h`${r.type} · ${a.toLocaleString(LOC,{maximumFractionDigits:1})} m² · plafond ${fmt(r.height)} cm`}
function renderChecks(){const r=room(),g=gap(r),out=[];
  if(g>2)out.push($h`<div class="msg w">Le plan ne se referme pas : il manque ${fmt(g)} cm (tirets rouges). Vérifie une longueur ou un angle.</div>`);
  else out.push($h`<div class="msg k">Le contour se referme${g>0.5?$h` à ${fmt(g)} cm près`:''}. Les cotes sont cohérentes.</div>`);
  if(r.walls.length===4&&+r.diag>0){const p=verts(r),c=Math.hypot(p[2][0],p[2][1]),d=+r.diag-c;out.push($h`<div class="msg ${Math.abs(d)>2?'w':'k'}">Diagonale coin 1 → coin 3 : calculée ${fmt(c)} cm, mesurée ${fmt(+r.diag)} cm (écart ${d>0?'+':''}${fmt(d)} cm).${Math.abs(d)>2?$t(' La pièce n\'est pas tout à fait d\'équerre, ou une cote est à reprendre.'):''}</div>`)}
  const W=wallInfo(r);r.ops.forEach(o=>{const w=W[o.wall];if(w&&(+o.offset)+(+o.width)>w.len+0.5)out.push($h`<div class="msg w">${OPS[o.type][0]} du mur ${L(o.wall)} : ${fmt(+o.offset)} + ${fmt(+o.width)} cm dépasse la longueur du mur (${fmt(w.len)} cm).</div>`)});
  const iss=evaluate(r),ne=iss.filter(i=>i.lv==='e').length,nw=iss.length-ne;
  out.push($h`<h3 style="margin:16px 0 4px">Vérification de l'agencement</h3><p class="small" style="margin:0">Passage minimum : <select data-b="profile.passage" data-n style="min-height:36px;padding:4px 8px">${[60,70,80,90].map(v=>$h`<option value="${v}"${(+S.profile.passage||60)===v?' selected':''}>${v} cm</option>`).join('')}</select> · ${iss.length?$h`${ne} blocage${ne>1?'s':''}, ${nw} gêne${nw>1?'s':''}`:$t('aucun problème')} · <button class="ghost" data-circ style="min-height:36px;padding:4px 10px">${showCirc?$t('Masquer'):$t('Voir')} la circulation</button></p>${showCirc?$h`<p class="small" style="margin:4px 0 0">En vert : là où l'on circule depuis la porte avec ${+S.profile.passage||60} cm de large. Le trait bleu marque l'avant des meubles qui s'ouvrent, les pointillés leur dégagement.</p>`:''}`);
  if(!iss.length&&r.items.length)out.push($h`<div class="msg k">Rien ne bloque les portes, fenêtres et radiateurs, tous les passages font au moins ${+S.profile.passage||60} cm, on atteint chaque meuble depuis la porte et les tiroirs et portes de meubles s'ouvrent.</div>`);
  iss.sort((a,b)=>a.lv<b.lv?-1:1).forEach(i=>out.push($h`<button class="iss ${i.lv}" ${i.ids.length?`data-selitem="${esc(i.ids[0])}"`:''}><b><span>${i.lv==='e'?$t('Bloque'):$t('Gêne')}</span></b><span>${esc(i.t)}</span></button>`));
  $('#checks').innerHTML=out.join('')}
function renderSelBar(){const r=room(),it=r.items.find(i=>i.id===S.sel);
  $('#selBar').innerHTML=it?$h`<span class="small" style="align-self:center">${esc(it.name)} sélectionné</span><button data-rot="${esc(it.id)}">Tourner 90°</button><button data-sugg="${esc(it.id)}">Suggérer une place</button>${it.test?$h`<button data-keep="${esc(it.id)}">Garder</button>`:''}${it.prop?$h`<button class="pri" data-detok="${esc(it.id)}">Confirmer</button><button class="danger" data-detno="${esc(it.id)}">Rejeter</button>`:''}<button data-unsel>OK</button>`:$h`<span class="small">Fais glisser un meuble pour le déplacer (pas de 5 cm). Touche-le pour le tourner.</span>`}

/* glisser-déposer des meubles */
/* Au doigt : le meuble ne bouge qu'après 6 px de glissement (un simple appui le sélectionne sans le décaler),
   il reste sous le doigt au même point, se cale par pas de 5 cm, s'arrête contre les murs (emprise de la pièce),
   et un second doigt est ignoré. Le relâcher enregistre une étape annulable. */
let drag=null;
$('#planBox').addEventListener('pointerdown',e=>{if(drag||(e.pointerType==='mouse'&&e.button!==0))return;const g=e.target.closest('[data-item]');if(!g)return;const svg=$('#planBox svg'),r=room(),it=r.items.find(i=>i.id===g.dataset.item);if(!it)return;
  const pt=svgPt(svg,e),p=poly(r),xs=p.map(q=>q[0]),ys=p.map(q=>q[1]);drag={g,it,pid:e.pointerId,cx:e.clientX,cy:e.clientY,dx:(+it.x||0)-pt.x,dy:(+it.y||0)-pt.y,x0:it.x,y0:it.y,box:(()=>{const t=(+it.rot||0)*Math.PI/180,c=Math.abs(Math.cos(t)),sn=Math.abs(Math.sin(t)),hx=(c*(+it.w||0)+sn*(+it.d||0))/2,hy=(sn*(+it.w||0)+c*(+it.d||0))/2,R=Math.round,L=R(Math.min(...xs)),T=R(Math.min(...ys)),Rr=R(Math.max(...xs)),B=R(Math.max(...ys)),f=(lo,hi,h)=>lo+h<=hi-h?[lo+h,hi-h]:[(lo+hi)/2,(lo+hi)/2],X=f(L,Rr,hx),Y=f(T,B,hy);return[X[0],Y[0],X[1],Y[1]]})(),moved:false};
  try{g.setPointerCapture(e.pointerId)}catch(_){}if(S.sel!==it.id){S.sel=it.id;renderSelBar()}e.preventDefault()});
$('#planBox').addEventListener('pointermove',e=>{if(!drag||e.pointerId!==drag.pid)return;
  if(!drag.moved){if(Math.hypot(e.clientX-drag.cx,e.clientY-drag.cy)<6)return;drag.moved=true;drag.g.classList.add('dragging');drag.g.parentNode.appendChild(drag.g);if(navigator.vibrate)try{navigator.vibrate(8)}catch(_){}}
  const pt=svgPt($('#planBox svg'),e),sn=v=>Math.round(v/5)*5,[a,b,c,d]=drag.box,cl=(v,lo,hi)=>Math.max(lo,Math.min(hi,v));
  drag.it.x=Math.round(cl(sn(pt.x+drag.dx),a,c));drag.it.y=Math.round(cl(sn(pt.y+drag.dy),b,d));drag.g.setAttribute('transform',`translate(${drag.it.x} ${drag.it.y}) rotate(${drag.it.rot||0})`);e.preventDefault()});
const endDrag=e=>{if(!drag||(e&&e.pointerId!==drag.pid))return;const{moved,it,x0,y0}=drag;drag=null;
  if(e&&e.type==='pointercancel'&&moved){it.x=x0;it.y=y0}// geste interrompu par le système : le meuble revient
  if(moved&&(it.x!==x0||it.y!==y0))save();drawPlan();renderItems()};
$('#planBox').addEventListener('pointerup',endDrag);$('#planBox').addEventListener('pointercancel',endDrag);
$('.undoBar').addEventListener('click',e=>{const b=e.target.closest('#undoBtn,#redoBtn');if(b)undoStep(b.id==='undoBtn')});
addEventListener('keydown',e=>{if(!(e.ctrlKey||e.metaKey)||e.altKey)return;const t=e.target,ed=t&&(t.isContentEditable||/^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName));if(ed)return;const k=e.key.toLowerCase();
  if(k==='z'&&!e.shiftKey){e.preventDefault();undoStep(true)}else if(k==='y'||(k==='z'&&e.shiftKey)){e.preventDefault();undoStep(false)}});
function svgPt(svg,e){const p=svg.createSVGPoint();p.x=e.clientX;p.y=e.clientY;return p.matrixTransform(svg.getScreenCTM().inverse())}

/* Position du soleil (formules simplifiées de l'almanach astronomique, précision d'environ 0,5°) */
const CITIES={paris:['Paris / Île-de-France',48.86,2.35],lille:['Lille / Nord',50.63,3.06],rouen:['Rouen / Caen',49.3,.5],rennes:['Rennes / Bretagne',48.11,-1.68],nantes:['Nantes',47.22,-1.55],tours:['Tours / Orléans',47.4,1.2],strasbourg:['Strasbourg / Alsace',48.57,7.75],dijon:['Dijon / Bourgogne',47.32,5.04],lyon:['Lyon',45.76,4.84],grenoble:['Grenoble / Alpes',45.19,5.72],clermont:['Clermont-Ferrand',45.78,3.08],bordeaux:['Bordeaux',44.84,-.58],toulouse:['Toulouse',43.6,1.44],montpellier:['Montpellier',43.61,3.88],marseille:['Marseille',43.3,5.37],nice:['Nice',43.7,7.27],ajaccio:['Ajaccio / Corse',41.93,8.74]};
const city=()=>CITIES[S.profile.city]||CITIES.paris;
function sunPos(lat,lon,t){const R=Math.PI/180,d=t/864e5-10957.5,g=(357.529+.98560028*d)*R,q=280.459+.98564736*d,l=(q+1.915*Math.sin(g)+.02*Math.sin(2*g))*R,e=(23.439-3.6e-7*d)*R,
  ra=Math.atan2(Math.cos(e)*Math.sin(l),Math.cos(l)),dec=Math.asin(Math.sin(e)*Math.sin(l)),H=(280.46061837+360.98564736629*d+lon)*R-ra,f=lat*R,
  alt=Math.asin(Math.sin(f)*Math.sin(dec)+Math.cos(f)*Math.cos(dec)*Math.cos(H)),az=Math.atan2(-Math.sin(H)*Math.cos(dec),Math.sin(dec)*Math.cos(f)-Math.cos(dec)*Math.sin(f)*Math.cos(H));
  return{alt:alt/R,az:((az/R)%360+360)%360}}
// Instant correspondant à l'heure légale française (heure d'été du dernier dimanche de mars au dernier dimanche d'octobre).
const lastSun=(y,m)=>{const d=new Date(Date.UTC(y,m+1,0));return d.getUTCDate()-d.getUTCDay()};
function frTime(y,doy,h){const base=Date.UTC(y,0,1)+(doy-1)*864e5,dt=new Date(base),m=dt.getUTCMonth(),dd=dt.getUTCDate(),ete=(m>2&&m<9)||(m===2&&dd>=lastSun(y,2))||(m===9&&dd<lastSun(y,9));return base+(h-(ete?2:1))*36e5}
const SUNY=new Date().getFullYear(),doyOf=d=>Math.round((Date.UTC(d.getFullYear(),d.getMonth(),d.getDate())-Date.UTC(d.getFullYear(),0,1))/864e5)+1;
const sunAt=(doy,h)=>{const[,la,lo]=city();return sunPos(la,lo,frTime(SUNY,doy,h))};
const angDiff=(a,b)=>Math.abs((((a-b)%360)+540)%360-180);
// Le soleil entre directement par une fenêtre quand il est assez haut et à moins de 75° de l'axe de la fenêtre.
const sunIn=(p,b)=>p.alt>2&&angDiff(p.az,b)<75;
const SEASONS=[['Hiver',355],['Mi-saison',265],['Été',172]];
// Plages de soleil direct (une fenêtre au nord peut en avoir deux en été : tôt le matin et en fin de soirée).
function sunHours(b){return SEASONS.map(([n,doy])=>{const spans=[];let cur=null;for(let h=4;h<=23;h+=.25){if(sunIn(sunAt(doy,h),b)){if(!cur)spans.push(cur=[h,h]);cur[1]=h}else cur=null}return{n,first:spans.length?spans[0][0]:null,last:spans.length?spans[spans.length-1][1]:null,spans}})}
const spanTxt=x=>x.spans.map(([a,b])=>$h`${hh(a)} – ${hh(b)}`).join($t(' et '));
function sunTimes(doy){let rise=null,set=null;for(let h=3;h<=23;h+=1/12){if(sunAt(doy,h).alt>-.83){if(rise==null)rise=h;set=h}}return{rise,set}}

/* ---------- Vue 3D (three.js chargé à la demande) ---------- */
let threeP=null;function loadThree(){if(window.THREE)return Promise.resolve();if(threeP)return threeP;threeP=new Promise((res,rej)=>{const s=document.createElement('script');s.src='vendor/three/three.min.js';s.onload=res;s.onerror=()=>{threeP=null;rej(new Error('three'))};document.head.appendChild(s)});return threeP}
function buildScene(r){const T=THREE,sc=new T.Scene();sc.background=new T.Color('#e8e3d8');const H=(+r.height||250)/100,th=.1,p=poly(r),W=wallInfo(r),walls=[],real=is3DReal();
  const wallMats=r.walls.map((_,i)=>{const m=real?new T.MeshStandardMaterial({color:wallColor(r,i),map:wallTex(wallFinOf(r)),roughness:.95}):new T.MeshLambertMaterial({color:wallColor(r,i)});m.userData.wall=i;return m});
  const hemi=new T.HemisphereLight(0xffffff,0x8a7a66,.7),dl=new T.DirectionalLight(0xffffff,.55);dl.position.set(3,6,4);dl.castShadow=true;dl.shadow.mapSize.set(2048,2048);dl.shadow.bias=-.0004;dl.shadow.normalBias=.02;sc.add(hemi,dl,dl.target);
  const fk=floorOf(r),sh=new T.Shape(p.map(([x,y])=>new T.Vector2(x/100,-y/100)));const fl=new T.Mesh(new T.ShapeGeometry(sh),real?new T.MeshStandardMaterial({map:floorTex(fk),roughness:{chene:.55,noyer:.5,carrelage:.3,ciment:.6,beton:.65,moquette:1}[fk],side:T.DoubleSide}):new T.MeshLambertMaterial({color:'#b89b78',side:T.DoubleSide}));fl.rotation.x=-Math.PI/2;fl.receiveShadow=true;sc.add(fl);
  const glass=real?new T.MeshStandardMaterial({color:'#cfe6f7',transparent:true,opacity:.42,roughness:.6,metalness:0,emissive:new T.Color('#9fc4e2'),emissiveIntensity:.35}):new T.MeshLambertMaterial({color:'#9cc3e6',transparent:true,opacity:.35}),edge=new T.LineBasicMaterial({color:'#1f2a2e'});
  const trim=real?new T.MeshStandardMaterial({color:'#f6f4ef',roughness:.5}):null;
  const ghost=new T.MeshBasicMaterial({colorWrite:false,depthWrite:false});const box=(grp,w,s0,s1,z0,z1,dep,inset,m)=>{if(s1-s0<=.001||z1-z0<=.001)return;const mid=(s0+s1)/2,ge=new T.BoxGeometry(s1-s0,z1-z0,dep);if(real||paperOn(r,m.userData.wall))boxUV(ge,mid,(z0+z1)/2);const me=new T.Mesh(ge,m);if(m.userData.wall!=null)me.userData.wall=m.userData.wall;me.castShadow=m!==glass;me.receiveShadow=true;const o=inset;me.position.set(w.A[0]/100+w.ux*mid+w.nx*o,(z0+z1)/2,w.A[1]/100+w.uy*mid+w.ny*o);me.rotation.y=-Math.atan2(w.uy,w.ux);grp.add(me);if(real)return;const ed=new T.LineSegments(new T.EdgesGeometry(ge),edge);ed.position.copy(me.position);ed.rotation.copy(me.rotation);grp.add(ed)};
  const xs=p.map(q=>q[0]/100),zs=p.map(q=>q[1]/100),cx=(Math.min(...xs)+Math.max(...xs))/2,cz=(Math.min(...zs)+Math.max(...zs))/2,rad=Math.max(Math.max(...xs)-Math.min(...xs),Math.max(...zs)-Math.min(...zs),2);
  const fills=[];
  W.forEach((w,i)=>{const grp=new T.Group(),mat=wallMats[i],Lm=w.len/100,holes=r.ops.filter(o=>o.wall===i&&!['radiateur','prise'].includes(o.type)).sort((a,b)=>a.offset-b.offset);let s=-th;
    // Sens vers l'intérieur de la pièce (pour poser plinthes, encadrements et ombres du bon côté).
    const sg=((cx-w.A[0]/100)*w.nx+(cz-w.A[1]/100)*w.ny)>=0?1:-1,inn=[w.nx*sg,w.ny*sg];
    holes.forEach(o=>{const a=Math.max(0,o.offset/100),b=Math.min(Lm,(+o.offset+ +o.width)/100),sl=(+o.sill||0)/100,top=Math.min(H,sl+(+o.height||0)/100);box(grp,w,s,a,0,H,th,-th/2,mat);box(grp,w,a,b,0,sl,th,-th/2,mat);box(grp,w,a,b,top,H,th,-th/2,mat);if(o.type!=='porte')box(grp,w,a,b,sl,top,.02,-th/2,glass);else box(grp,w,a,b,sl,top,.02,-th/2,ghost);s=b;
      if(real){const fw=.05,io=.012*sg;box(grp,w,a-fw,a,Math.max(0,sl-(sl>0?fw:0)),Math.min(H,top+fw),.024,io,trim);box(grp,w,b,b+fw,Math.max(0,sl-(sl>0?fw:0)),Math.min(H,top+fw),.024,io,trim);box(grp,w,a-fw,b+fw,top,Math.min(H,top+fw),.024,io,trim);
        if(sl>0){box(grp,w,a-fw,b+fw,sl-.03,sl,.06,.02*sg,trim);if(b-a>.9)box(grp,w,(a+b)/2-.025,(a+b)/2+.025,sl,top,.05,-th/2,trim)}
        if(o.type!=='porte'&&fills.length<3){const m=(a+b)/2,P=[w.A[0]/100+w.ux*m+inn[0]*.7,(sl+top)/2,w.A[1]/100+w.uy*m+inn[1]*.7];fills.push({P,area:(b-a)*(top-sl)})}}});
    box(grp,w,s,Lm+th,0,H,th,-th/2,mat);
    r.ops.filter(o=>o.wall===i&&o.type==='radiateur').forEach(o=>box(grp,w,o.offset/100,(+o.offset+ +o.width)/100,(+o.sill||15)/100,((+o.sill||15)+(+o.height||60))/100,.1,real?.06*sg:.06,real?new T.MeshStandardMaterial({color:'#f5f5f2',roughness:.4}):new T.MeshLambertMaterial({color:'#f5f5f2'})));
    if(real){// Plinthes (coupées aux portes) et ombres douces au pied du mur et sous le plafond.
      const doors=r.ops.filter(o=>o.wall===i&&(o.type==='porte'||(+o.sill||0)<8)&&!['radiateur','prise'].includes(o.type)).map(o=>[o.offset/100,(+o.offset+ +o.width)/100]).sort((a,b)=>a[0]-b[0]);let q=0;
      doors.forEach(([a,b])=>{box(grp,w,q,a,0,.08,.014,.007*sg,trim);q=Math.max(q,b)});box(grp,w,q,Lm,0,.08,.014,.007*sg,trim);
      const A=[w.A[0]/100,w.A[1]/100],B2=[w.B[0]/100,w.B[1]/100];sc.add(aoStrip(A,B2,inn,0,.32,false));grp.add(aoStrip(A,B2,inn,.08,.22,true));const cs=aoStrip(B2,A,inn,H-.2,.2,true);cs.geometry.attributes.uv.array.set([0,0,1,0,0,1,1,1]);grp.add(cs)}
    sc.add(grp);walls.push({grp,ghost,mx:(w.A[0]+w.B[0])/200,mz:(w.A[1]+w.B[1])/200,nx:w.nx,nz:w.ny})});
  if(real)r.items.forEach((it,i)=>sc.add(realItem(it,i)));
  else r.items.forEach(it=>{const ge=shapeGeo(it),me=new T.Mesh(ge,new T.MeshLambertMaterial({color:it.inv?'#c49a63':'#a9b6c2'}));me.castShadow=me.receiveShadow=true;me.position.set(it.x/100,(+it.h||50)/200,it.y/100);me.rotation.y=-(it.rot||0)*Math.PI/180;sc.add(me);const ed=new T.LineSegments(new T.EdgesGeometry(ge),edge);ed.position.copy(me.position);ed.rotation.copy(me.rotation);sc.add(ed)});
  // Plafond invisible à l'écran mais qui fait de l'ombre : le soleil n'entre que par les fenêtres.
  {const ce=new T.Mesh(new T.ShapeGeometry(sh),new T.MeshBasicMaterial({side:T.DoubleSide,colorWrite:false,depthWrite:false}));ce.rotation.x=-Math.PI/2;ce.position.y=H+.001;ce.castShadow=true;sc.add(ce)}
  // Lumière du ciel qui entre par les fenêtres (sans ombre, pour rester fluide) : les côtés fenêtre sont plus clairs, comme en vrai.
  const sky=fills.map(f=>{const pl=new T.PointLight(0xdfeaf5,0,Math.max(3,rad*1.3),1.4);pl.position.set(...f.P);pl.userData.area=f.area;sc.add(pl);return pl});
  const B={sc,walls,cx,cz,H,rad,hemi,dl,wallMats,real,glass,sky};applySun(B,r);applyLamps(B,r);return B}
/* ---------- Rendu 3D réaliste ----------
   Textures dessinées dans l'app (aucune image téléchargée, aucun appel IA) : parquet, carrelage, carreaux de ciment, béton ciré,
   moquette, peinture mate ou enduit à la chaux. Couleurs reprises de la palette de goûts, plinthes, encadrements, ombres douces
   au pied des meubles et des murs, lumière du ciel qui entre par les fenêtres. Le mode « Simple » garde la maquette d'origine. */
const FLOORS={chene:'Parquet chêne clair',noyer:'Parquet noyer (foncé)',carrelage:'Grand carrelage clair 60 × 60',ciment:'Carreaux de ciment',beton:'Béton ciré',moquette:'Moquette / jonc de mer'};
const WALLF={peinture:'Peinture mate',chaux:'Enduit à la chaux'};
const is3DReal=()=>S.q3d!=='simple';
const floorOf=r=>FLOORS[r.floor]?r.floor:/bain|cuisine|entr/i.test(r.type||'')?'carrelage':S.profile.mats.includes('Bois foncé')&&!S.profile.mats.includes('Bois clair')?'noyer':S.profile.mats.includes('Béton ciré')?'beton':'chene';
const wallFinOf=r=>WALLF[r.wallFin]?r.wallFin:'peinture';
// Bruit de valeur raccordable (les bords se rejoignent) : base de toutes les matières.
function tileNoise(n,cells,seed,oct=4){const out=new Float32Array(n*n);let amp=1,tot=0;
  for(let o=0;o<oct;o++){const c=cells<<o,R=rng(seed+o*977),g=new Float32Array(c*c);for(let i=0;i<g.length;i++)g[i]=R();
    for(let y=0;y<n;y++){const fy=y/n*c,y0=Math.floor(fy),ty=fy-y0,sy=ty*ty*(3-2*ty),y1=(y0+1)%c;
      for(let x=0;x<n;x++){const fx=x/n*c,x0=Math.floor(fx),tx=fx-x0,sx=tx*tx*(3-2*tx),x1=(x0+1)%c,a=g[y0*c+x0]+(g[y0*c+x1]-g[y0*c+x0])*sx,b=g[y1*c+x0]+(g[y1*c+x1]-g[y1*c+x0])*sx;out[y*n+x]+=(a+(b-a)*sy)*amp}}
    tot+=amp;amp*=.5}
  for(let i=0;i<out.length;i++)out[i]/=tot;return out}
const hexRGB=h=>{const c=new THREE.Color(h);return[c.r*255,c.g*255,c.b*255]};
const TEXC=new Map();
// Texture de n px qui couvre m mètres (les coordonnées de texture des surfaces sont en mètres).
function canvasTex(key,n,m,paint,after,clamp){let t=TEXC.get(key);if(t)return t;const cv=document.createElement('canvas');cv.width=cv.height=n;const x=cv.getContext('2d');
  if(paint){const im=x.createImageData(n,n);paint(im.data,n);x.putImageData(im,0,0)}if(after)after(x,n);
  t=new THREE.CanvasTexture(cv);t.wrapS=t.wrapT=clamp?THREE.ClampToEdgeWrapping:THREE.RepeatWrapping;t.repeat.set(1/m,1/m);t.anisotropy=8;TEXC.set(key,t);return t}
const put=(d,i,r,g,b,a=255)=>{d[i]=r;d[i+1]=g;d[i+2]=b;d[i+3]=a};
// Lames de bois : rangées de 15 cm, longueurs décalées, veinage étiré dans le sens des lames, joints sombres.
function woodPaint(base,plank,seed,gaps,amp=1,tv=.24){return(d,n)=>{const R=rng(seed),N=tileNoise(n,8,seed+1,5),F=tileNoise(n,32,seed+2,3),rows=plank<1?Math.round(1/plank):1,rh=n/rows,B=hexRGB(base),rowsB=[];
  for(let r=0;r<rows;r++){const k=plank<1?2+Math.floor(R()*2):1,fr=Array.from({length:k},()=>.7+R()*.6),sum=fr.reduce((a,b)=>a+b,0),st=R()*n,cuts=[];let p=st;fr.forEach(f=>{cuts.push(p%n);p+=f/sum*n});cuts.sort((a,b)=>a-b);
    rowsB.push({cuts,pl:cuts.map(()=>[1-tv/2+R()*tv,R()*1e4|0,(R()*.06-.03)*amp])})}
  for(let y=0;y<n;y++){const r=Math.floor(y/rh),ry=y-r*rh,{cuts,pl}=rowsB[r],L=cuts.length;
    for(let x=0;x<n;x++){let j=L-1;for(let q=0;q<L;q++)if(x>=cuts[q])j=q;const st=x>=cuts[j]?cuts[j]:cuts[L-1]-n,[tone,sd,hue]=pl[j],dx=(x-st+n)%n;
      const g=N[(((ry*7+sd)|0)%n)*n+((dx+sd*3)|0)%n],f=F[y*n+x];let k=tone*(1-.18*amp+.3*amp*g+.06*f)*(1+.1*amp*Math.sin(g*14));
      if(gaps){const ex=Math.min(ry,rh-1-ry),ey=Math.min(dx,(cuts[(j+1)%L]-x+n)%n||n);if(ex<1.2||ey<1.2)k*=.55;else if(ex<2.5||ey<2.5)k*=.85}
      put(d,(y*n+x)*4,B[0]*k*(1+hue),B[1]*k,B[2]*k*(1-hue))}}}}
function floorTex(f){const P=S.profile.palette;
  if(f==='chene')return canvasTex('f-chene',1024,2.4,woodPaint('#c9ad8a',1/16,11,true,.7,.14));
  if(f==='noyer')return canvasTex('f-noyer',1024,2.4,woodPaint('#73513b',1/16,23,true,.7,.14));
  if(f==='carrelage')return canvasTex('f-carr',1024,1.2,(d,n)=>{const N=tileNoise(n,6,5,4),R=rng(7),t=[R(),R(),R(),R()],s=n/2,G=Math.max(2,n/1.2*.003);
    for(let y=0;y<n;y++)for(let x=0;x<n;x++){const ix=x%s,iy=y%s,g=ix<G/2||iy<G/2||ix>s-G/2||iy>s-G/2,tt=t[(y>=s)*2+(x>=s)],v=.93+.05*N[y*n+x]+.03*tt;
      put(d,(y*n+x)*4,...(g?[170,165,158]:[226*v,221*v,212*v]))}});
  if(f==='ciment'){const a=P[2]||'#3f5a6b',b=P[3]||'#b6684a';return canvasTex('f-cim'+a+b,512,.4,null,(x,n)=>{const s=n/2;
    for(let i=0;i<2;i++)for(let j=0;j<2;j++){const X=i*s,Y=j*s;x.save();x.beginPath();x.rect(X,Y,s,s);x.clip();x.fillStyle='#ece4d4';x.fillRect(X,Y,s,s);x.fillStyle=a;
      [[0,0],[s,0],[0,s],[s,s]].forEach(([cx,cy])=>{x.beginPath();x.arc(X+cx,Y+cy,s*.36,0,Math.PI*2);x.fill()});
      x.fillStyle=b;x.beginPath();x.moveTo(X+s/2,Y+s*.18);x.lineTo(X+s*.82,Y+s/2);x.lineTo(X+s/2,Y+s*.82);x.lineTo(X+s*.18,Y+s/2);x.closePath();x.fill();
      x.fillStyle='#ece4d4';x.beginPath();x.arc(X+s/2,Y+s/2,s*.12,0,Math.PI*2);x.fill();x.strokeStyle='rgba(90,80,70,.55)';x.lineWidth=3;x.strokeRect(X,Y,s,s);x.restore()}
    const im=x.getImageData(0,0,n,n),dd=im.data,N=tileNoise(n,8,3,4);for(let k=0;k<n*n;k++){const v=.9+.14*N[k];dd[k*4]*=v;dd[k*4+1]*=v;dd[k*4+2]*=v}x.putImageData(im,0,0)})}
  if(f==='beton')return canvasTex('f-beton',1024,2.4,(d,n)=>{const N=tileNoise(n,4,9,6),F=tileNoise(n,64,10,2);for(let k=0;k<n*n;k++){const v=.78+.26*N[k]+.06*F[k];put(d,k*4,182*v,178*v,171*v)}});
  return canvasTex('f-moq',512,.5,(d,n)=>{const N=tileNoise(n,4,4,4),F=tileNoise(n,128,6,2);for(let y=0;y<n;y++)for(let x=0;x<n;x++){const k=y*n+x,w=.9+.1*Math.sin(x*.8)*Math.sin(y*.8),v=(.8+.2*N[k])*(.85+.2*F[k])*w;put(d,k*4,200*v,184*v,155*v)}})}
// Murs : texture presque blanche, teintée par la couleur du mur (la peinture choisie reste exacte en moyenne).
function wallTex(f){if(f==='chaux')return canvasTex('w-chaux',512,2,(d,n)=>{const N=tileNoise(n,3,31,6);for(let k=0;k<n*n;k++){const v=255*(.86+.16*N[k]);put(d,k*4,v,v,v)}});
  return canvasTex('w-peint',512,1,(d,n)=>{const N=tileNoise(n,32,41,3);for(let k=0;k<n*n;k++){const v=255*(.965+.035*N[k]);put(d,k*4,v,v,v)}})}
const woodTex=k=>k==='fonce'?canvasTex('m-noyer',512,1,woodPaint('#6b4630',1,51,false,.45)):canvasTex('m-chene',512,1,woodPaint('#cdb08c',1,61,false,.45));
const fabricTex=()=>canvasTex('m-tissu',256,.25,(d,n)=>{const N=tileNoise(n,16,71,3);for(let y=0;y<n;y++)for(let x=0;x<n;x++){const k=y*n+x,v=255*(.8+.12*N[k]+.07*((x>>1)%2^(y>>1)%2));put(d,k*4,v,v,v)}});
// Ombre douce posée au sol (rectangle flou) et dégradé pour le pied et le haut des murs.
const blobTex=()=>canvasTex('o-blob',128,1,null,(x,n)=>{x.filter='blur(12px)';x.fillStyle='#000';x.fillRect(n*.2,n*.2,n*.6,n*.6);x.filter='none'},true);
const gradTex=()=>canvasTex('o-grad',64,1,null,(x,n)=>{const g=x.createLinearGradient(0,0,0,n);g.addColorStop(0,'rgba(0,0,0,1)');g.addColorStop(.35,'rgba(0,0,0,.45)');g.addColorStop(1,'rgba(0,0,0,0)');x.fillStyle=g;x.fillRect(0,0,n,n)},true);
// Coordonnées de texture en mètres pour une boîte (u le long de la boîte, v en hauteur), décalées pour que les morceaux d'un mur se raccordent.
function boxUV(ge,u0=0,v0=0){const p=ge.attributes.position,nm=ge.attributes.normal,uv=ge.attributes.uv;for(let i=0;i<p.count;i++){const ax=Math.abs(nm.getX(i)),ay=Math.abs(nm.getY(i));let u,v;
  if(ay>.5){u=p.getX(i);v=p.getZ(i)}else if(ax>.5){u=p.getZ(i);v=p.getY(i)}else{u=p.getX(i);v=p.getY(i)}uv.setXY(i,u+u0,v+v0)}uv.needsUpdate=true;return ge}
// Matière d'un meuble : finition saisie (chêne, noyer, blanc, noir, tissu…) pour les meubles gardés, palette de goûts pour les meubles prévus.
function itemLook(it,i){const inv=it.inv&&S.inv.find(v=>v.id===it.inv),f=$fr((inv&&inv.finish)||it.finish),P=S.profile.palette,nm=$fr(it.name),soft=/canap|sofa|fauteuil|pouf|tapis|banquette/i.test(nm);
  const pal=P.length>1?P[1+i%(P.length-1)]:P[0]||'#a9b6c2';
  if(/velours|lin\b|tissu|coton|laine|bouclette|tapis/i.test(f)||soft&&!/bois|chêne|noyer|métal|cuir/i.test(f))return{col:/blanc/i.test(f)?'#eeebe4':/gris/i.test(f)?'#9a9894':pal,fab:true};
  if(/blanc|laqu/i.test(f))return{col:'#eeebe4',rough:.6};
  if(/noir/i.test(f))return{col:'#2b2a28',rough:.55};
  if(/gris/i.test(f))return{col:'#9a9894'};
  if(/noyer|wengé|wenge|teck|acajou|palissandre|bois fonc/i.test(f))return{wood:'fonce'};
  if(/chêne|chene|hêtre|hetre|bouleau|\bpin\b|frêne|frene|bois|rotin|bambou|cannage/i.test(f)||inv)return{wood:'clair'};
  return{col:pal,fab:soft}}
function lookMat(lk){const T=THREE;if(lk.wood)return new T.MeshStandardMaterial({map:woodTex(lk.wood),roughness:.62});return new T.MeshStandardMaterial({color:lk.col,map:lk.fab?fabricTex():null,roughness:lk.rough||(lk.fab?1:.8)})}
// Meuble en volume : lit (cadre, matelas, couette, oreillers, tête de lit) et canapé (assise, dossier, accoudoirs) dessinés, les autres en caisson.
// Côté « dos » d'un lit ou d'un canapé : celui qui est le plus près d'un mur (tête de lit, dossier).
function backFlip(it){const Pl=poly(room()),a=-(it.rot||0)*Math.PI/180,sx=Math.sin(a),sz=Math.cos(a),dist=k=>{const x=it.x+k*sx*it.d/2,y=it.y+k*sz*it.d/2;let m=1e9;Pl.forEach((p,j)=>{const q=Pl[(j+1)%Pl.length];m=Math.min(m,dSeg(x,y,p[0],p[1],q[0],q[1]))});return m};return dist(1)<dist(-1)}
function realItem(it,i){const T=THREE,g0=new T.Group(),g=new T.Group(),w=it.w/100,d=it.d/100,h=(+it.h||50)/100,lk=itemLook(it,i),m=lookMat(lk),nm=$fr(it.name),P=S.profile.palette;
  const add=(bw,bh,bd,x,y,z,mat)=>{if(bw<=0||bh<=0||bd<=0)return;const ge=boxUV(new T.BoxGeometry(bw,bh,bd),x+i*1.7,y),me=new T.Mesh(ge,mat);me.position.set(x,y,z);me.castShadow=me.receiveShadow=true;g.add(me);return me};
  if(/\blit\b/i.test(nm)&&w>.7&&d>1.5){const fh=Math.max(.12,h*.5),mt=Math.max(.12,h-fh),fab=c=>new T.MeshStandardMaterial({color:c,map:fabricTex(),roughness:1});
    add(w,fh,d,0,fh/2,0,m);add(w-.04,mt,d-.1,0,fh+mt/2,.04,fab('#f2efe8'));
    add(w+.02,.05,d*.66,0,h+.025,d/2-d*.33+.01,fab(P[2]||P[1]||'#c9b79c'));add(w+.03,.02,.24,0,h+.045,d/2-d*.66,fab(P[1]||'#e6ddd0'));
    const n=w<1.2?1:2,pw=Math.min(.62,(w-.14)/n-.04);for(let k=0;k<n;k++)add(pw,.11,.36,(k-(n-1)/2)*(pw+.05),h+.06,-d/2+.3,fab('#f7f4ee'));
    add(w+.04,h+.45,.06,0,(h+.45)/2,-d/2+.03,m)}
  else if(/canap|sofa|banquette/i.test(nm)&&w>.8){const sh=Math.min(.44,h*.55),aw=Math.min(.16,w*.12),bt=Math.min(.22,d*.25),sm=new T.MeshStandardMaterial({color:lk.col||P[1]||'#a3b1a0',map:fabricTex(),roughness:1});
    add(w,sh-.12,d,0,(sh-.12)/2+.06,0,sm);add(w-2*aw-.02,.12,d-bt-.02,0,sh-.06,bt/2,sm);add(w,h-.06,bt,0,(h-.06)/2+.06,-d/2+bt/2,sm);
    add(aw,h*.72-.06,d,-w/2+aw/2,(h*.72-.06)/2+.06,0,sm);add(aw,h*.72-.06,d,w/2-aw/2,(h*.72-.06)/2+.06,0,sm);
    const pm=new T.MeshStandardMaterial({color:'#2b2a28',roughness:.5});[[-1,-1],[1,-1],[-1,1],[1,1]].forEach(([a,b])=>add(.04,.06,.04,a*(w/2-.06),.03,b*(d/2-.06),pm))}
  else{add(w,h,d,0,h/2,0,m);if(h>.4&&d>.25&&!lk.fab){const e=new T.LineSegments(new T.EdgesGeometry(new T.BoxGeometry(w,h,d)),new T.LineBasicMaterial({color:'#000',transparent:true,opacity:.18}));e.position.y=h/2;g.add(e)}}
  const sh=new T.Mesh(new T.PlaneGeometry(w*1.45+.12,d*1.45+.12),new T.MeshBasicMaterial({color:0,map:blobTex(),transparent:true,opacity:.55,depthWrite:false}));sh.rotation.x=-Math.PI/2;sh.position.y=.003;sh.renderOrder=1;g.add(sh);
  if(/\blit\b|canap|sofa|banquette/i.test(nm)&&backFlip(it))g.rotation.y=Math.PI;g0.add(g);g0.position.set(it.x/100,0,it.y/100);g0.rotation.y=-(it.rot||0)*Math.PI/180;return g0}
// Bande d'ombre douce le long d'un mur, en coordonnées du monde : au sol (pied de mur) ou sur le mur.
function aoStrip(A,B,n,y0,wide,onWall){const T=THREE,ge=new T.BufferGeometry(),o=.003,p=onWall?[[A[0]+n[0]*o,y0,A[1]+n[1]*o],[B[0]+n[0]*o,y0,B[1]+n[1]*o],[A[0]+n[0]*o,y0+wide,A[1]+n[1]*o],[B[0]+n[0]*o,y0+wide,B[1]+n[1]*o]]
  :[[A[0],.0025,A[1]],[B[0],.0025,B[1]],[A[0]+n[0]*wide,.0025,A[1]+n[1]*wide],[B[0]+n[0]*wide,.0025,B[1]+n[1]*wide]];
  ge.setAttribute('position',new T.Float32BufferAttribute(p.flat(),3));ge.setAttribute('uv',new T.Float32BufferAttribute([0,1,1,1,0,0,1,0],2));ge.setIndex([0,2,1,1,2,3]);
  const me=new T.Mesh(ge,new T.MeshBasicMaterial({color:0,map:gradTex(),transparent:true,opacity:onWall?.22:.32,depthWrite:false,side:T.DoubleSide}));me.renderOrder=1;return me}
function renderR3D(){const el=$('#r3dBar');if(!el)return;const show=S.view==='3d'&&S.tab==='piece';el.hidden=!show;if(!show)return;const r=room(),real=is3DReal(),P=S.profile.palette;
  el.innerHTML=$h`<h3 style="margin:0 0 6px">Rendu de la 3D</h3><div class="chips" role="group" aria-label="Rendu de la 3D"><button class="chip${real?' on':''}" data-q3d="real" aria-pressed="${real}">Réaliste</button><button class="chip${real?'':' on'}" data-q3d="simple" aria-pressed="${!real}">Simple (maquette)</button></div>
  ${real?$h`<div style="display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-top:8px"><label class="f" style="margin:0">Sol<select id="r3dFloor">${Object.entries(FLOORS).map(([k,v])=>$h`<option value="${k}"${k===floorOf(r)?' selected':''}>${v}</option>`).join('')}</select></label>
  <label class="f" style="margin:0">Murs<select id="r3dWall">${Object.entries(WALLF).map(([k,v])=>$h`<option value="${k}"${k===wallFinOf(r)?' selected':''}>${v}</option>`).join('')}</select></label></div>
  <p class="small" style="margin:8px 0 0">Murs en ${esc(cname(wallColor(r,0)).toLowerCase())}${painted(r)?$t(' (essai de peinture)'):P.length?$h` (1<sup>re</sup> couleur de ta palette)`:''}. Meubles prévus aux couleurs de ta palette${P.length>1?$h` : ${P.slice(1).map(c=>`<i class="dot" style="display:inline-block;width:12px;height:12px;border-radius:50%;vertical-align:-2px;border:1px solid var(--line);background:${esc(c)}"></i>`).join(' ')}`:''} ; meubles gardés selon leur finition (chêne, noyer, blanc, noir, tissu…). Si la 3D rame, repasse en « Simple ».</p>`
  :$h`<p class="small" style="margin:8px 0 0">Maquette légère : boîtes beiges pour les meubles gardés, grises pour les meubles prévus.</p>`}`}
$('#r3dBar').addEventListener('click',e=>{const b=e.target.closest('[data-q3d]');if(!b)return;e.stopPropagation();if(S.q3d===b.dataset.q3d||(!S.q3d&&b.dataset.q3d==='real'))return;S.q3d=b.dataset.q3d;save();show3D()});
$('#r3dBar').addEventListener('change',e=>{const t=e.target,r=room();if(t.id==='r3dFloor')r.floor=t.value;else if(t.id==='r3dWall')r.wallFin=t.value;else return;e.stopPropagation();save();show3D()});
const cam3={yaw:.7,pitch:.75,dist:0};let V=null;
function place(cam,B,walls){const d=cam3.dist||B.rad*1.7;cam.position.set(B.cx+d*Math.cos(cam3.pitch)*Math.sin(cam3.yaw),d*Math.sin(cam3.pitch),B.cz+d*Math.cos(cam3.pitch)*Math.cos(cam3.yaw));cam.lookAt(B.cx,B.H*.3,B.cz);
  // Un mur masqué pour voir dans la pièce reste là pour les ombres : on ne fait que le rendre transparent à l'écran.
  walls.forEach(w=>{const hide=(cam.position.x-w.mx)*w.nx+(cam.position.z-w.mz)*w.nz<0&&cam3.pitch<1.35;w.grp.children.forEach(o=>{if(o.isMesh){if(!o.userData.m)o.userData.m=o.material;o.material=hide?w.ghost:o.userData.m}else o.visible=!hide})})}
async function show3D(){leaveApt();const box=$('#three');box.hidden=false;$('#planBox').hidden=true;if(!window.THREE){box.innerHTML=$h`<p class="small" style="padding:16px">Chargement de la 3D…</p>`}
  try{await loadThree()}catch(e){box.innerHTML=$h`<p class="msg w" style="margin:16px">La 3D n'a pas pu se charger (pas de connexion ?). Le plan 2D reste disponible.</p>`;return}
  if(V){V.ro.disconnect();V.ren.dispose()}box.innerHTML='';const T=THREE,ren=new T.WebGLRenderer({antialias:true,preserveDrawingBuffer:true});ren.shadowMap.enabled=true;ren.shadowMap.type=T.PCFSoftShadowMap;ren.setPixelRatio(Math.min(devicePixelRatio,2));box.appendChild(ren.domElement);
  const B=buildScene(room()),cam=new T.PerspectiveCamera(55,1,.05,100);ren.clippingPlanes=B.clip||[];const draw=()=>{place(cam,B,B.walls);ren.render(B.sc,cam)};
  const ro=new ResizeObserver(()=>{const w=box.clientWidth,h=box.clientHeight;if(!w||!h)return;ren.setSize(w,h,false);cam.aspect=w/h;cam.updateProjectionMatrix();draw()});ro.observe(box);
  const pts=new Map();let pinch=0;const c=ren.domElement;c.style.touchAction='none';
  let tap=null;c.addEventListener('pointerdown',e=>{c.setPointerCapture(e.pointerId);pts.set(e.pointerId,[e.clientX,e.clientY]);tap=pts.size===1?[e.clientX,e.clientY]:null});
  c.addEventListener('pointermove',e=>{if(!pts.has(e.pointerId))return;const[px,py]=pts.get(e.pointerId);pts.set(e.pointerId,[e.clientX,e.clientY]);
    if(pts.size===1&&visOn())visLook(e.clientX-px,e.clientY-py,c.clientHeight);
    else if(pts.size===1){cam3.yaw-=(e.clientX-px)*.008;cam3.pitch=Math.max(.08,Math.min(1.5,cam3.pitch+(e.clientY-py)*.006))}
    else if(pts.size===2){const[a,b]=[...pts.values()],d=Math.hypot(a[0]-b[0],a[1]-b[1]);if(pinch){cam3.dist=Math.max(1,Math.min(30,(cam3.dist||B.rad*1.7)*pinch/d))}pinch=d}draw()});
  const up=e=>{pts.delete(e.pointerId);pinch=0;if(e.type==='pointerup'&&tap&&Math.hypot(e.clientX-tap[0],e.clientY-tap[1])<8&&!lampTap(e,c,cam,B)&&!visTap(e,c,cam))paintTap(e,c,cam,B);tap=null};c.addEventListener('pointerup',up);c.addEventListener('pointercancel',up);
  c.addEventListener('wheel',e=>{e.preventDefault();cam3.dist=Math.max(1,Math.min(30,(cam3.dist||B.rad*1.7)*(1+Math.sign(e.deltaY)*.1)));draw()},{passive:false});
  V={ren,ro,draw,B};renderR3D();renderSunBar();renderSun();draw();renderPaint();renderLamps()}
function show2D(){leaveApt();sunStop();EVE.placing=false;$('#r3dBar').hidden=true;$('#sunBar').hidden=true;$('#paintCard').hidden=true;$('#lampCard').hidden=true;$('#three').hidden=true;$('#planBox').hidden=false;drawPlan()}
async function snap3D(w=1280,h=960){await loadThree();await paperReady(room());await glbReady(room());const T=THREE,ren=new T.WebGLRenderer({antialias:true,preserveDrawingBuffer:true});ren.shadowMap.enabled=true;ren.shadowMap.type=T.PCFSoftShadowMap;ren.setSize(w,h,false);const B=buildScene(room()),cam=new T.PerspectiveCamera(55,w/h,.05,100);ren.clippingPlanes=B.clip||[];place(cam,B,B.walls);ren.render(B.sc,cam);const b=await new Promise(res=>ren.domElement.toBlob(res,'image/png'));ren.dispose();return b}
/* ---------- Lumière du jour dans la vue 3D ---------- */
const SUN={doy:doyOf(new Date()),h:null,raf:0};
const dayLabel=doy=>new Date(Date.UTC(SUNY,0,doy)).toLocaleDateString(LOC,{day:'numeric',month:'long',timeZone:'UTC'});
const hasNorth=r=>r.north!==''&&r.north!=null&&r.walls.length>0;
const mix=(a,b,k)=>{const A=new THREE.Color(a),B2=new THREE.Color(b);return A.lerp(B2,Math.max(0,Math.min(1,k)))};
function sunHour(){if(SUN.h==null){const n=new Date(),h=Math.round((n.getHours()+n.getMinutes()/60)*4)/4;SUN.h=sunAt(SUN.doy,h).alt>5?h:15}return SUN.h}
function applySun(B,r){const{hemi,dl,sc}=B;
  // Soirée : plus de soleil, un reste de ciel nocturne très faible ; seules les lampes éclairent.
  if(EVE.on){hemi.color.set('#2b3554');hemi.groundColor.set('#0e0f13');hemi.intensity=.12;dl.visible=false;dl.castShadow=false;dl.intensity=0;sc.background.set('#14161d');skyFill(B,0);return null}
  dl.visible=true;
  if(!hasNorth(r)){hemi.color.set(0xffffff);hemi.groundColor.set(0x8a7a66);hemi.intensity=B.real?.6:.7;dl.color.set(0xffffff);dl.intensity=.55;dl.castShadow=false;dl.position.set(B.cx+3,6,B.cz+4);dl.target.position.set(B.cx,0,B.cz);sc.background.set('#e8e3d8');skyFill(B,1);return null}
  const P=sunAt(SUN.doy,sunHour()),R=Math.PI/180,W=wallInfo(r),a=Math.atan2(-W[0].ny,-W[0].nx)+(P.az-(+r.north))*R,ca=Math.cos(P.alt*R),D=B.rad*2+B.H*2,
    day=Math.max(0,Math.min(1,(P.alt+6)/12)),hi=Math.max(0,Math.min(1,P.alt/30));
  hemi.color.copy(mix('#3a4766','#e4ecf6',day));hemi.groundColor.copy(mix('#1c1f26','#8a7a66',day));hemi.intensity=.3+.3*day;skyFill(B,day);
  sc.background.copy(mix('#2a3040','#e8e3d8',day));
  dl.visible=P.alt>0;dl.castShadow=P.alt>0;dl.intensity=P.alt>0?.3+.7*Math.min(1,P.alt/15):0;dl.color.copy(mix('#ffa860','#fff5e6',hi));
  dl.position.set(B.cx+Math.cos(a)*ca*D,Math.sin(P.alt*R)*D,B.cz+Math.sin(a)*ca*D);dl.target.position.set(B.cx,0,B.cz);
  const c=dl.shadow.camera,e=B.rad*.8+B.H;c.left=c.bottom=-e;c.right=c.top=e;c.near=.1;c.far=D*2.5;c.updateProjectionMatrix();return P}
// Rendu réaliste : lumière du ciel par les fenêtres et vitres plus ou moins claires selon l'heure.
function skyFill(B,day){if(!B.real)return;(B.sky||[]).forEach(pl=>{pl.intensity=day*(.18+.22*Math.min(1,pl.userData.area/1.6));pl.color.copy(mix('#ffcf9e','#e3eefa',day))});
  if(B.glass){B.glass.color.copy(mix('#1a2232','#cfe6f7',day));B.glass.emissive.copy(mix('#000000','#9fc4e2',day))}}
function sunInfo(r){if(!hasNorth(r))return'';const P=sunAt(SUN.doy,sunHour()),T=sunTimes(SUN.doy),B=bearings(r),wins=r.ops.filter(o=>o.type==='fenetre'||o.type==='porte-fenetre');
  const t=T.rise==null?'':$h`Lever ${hh(T.rise)}, coucher ${hh(T.set)}. `;
  if(P.alt<=0)return t+(P.alt>-6?$t('Le soleil est sous l\'horizon : lumière du crépuscule.'):$t('Il fait nuit.'));
  const inn=wins.filter(o=>sunIn(P,B[o.wall]));
  return t+$h`Soleil à ${Math.round(P.alt)}° de hauteur, ${dirArt(dirName(P.az))}. `+(inn.length?$h`Il entre par : ${inn.map(o=>$h`${OPS[o.type][0].toLowerCase()} du mur ${L(o.wall)}`).join(', ')}.`:wins.length?$t('Il n\'entre par aucune fenêtre à cette heure : lumière indirecte.'):'')}
function renderSunBar(){const bar=$('#sunBar'),r=room();bar.hidden=false;const ok=hasNorth(r);
  bar.innerHTML=$h`<h3 style="margin:0 0 6px">Lumière du jour</h3>${ok?$h`
  <label class="f">Jour : <b id="sunDl">${esc(dayLabel(SUN.doy))}</b><input type="range" id="sunDoy" min="1" max="365" value="${SUN.doy}"></label>
  <div class="bar" style="margin:-4px 0 10px"><button class="chip" data-sunday="355">Hiver</button><button class="chip" data-sunday="80">Printemps</button><button class="chip" data-sunday="172">Été</button><button class="chip" data-sunday="265">Automne</button><button class="chip" data-sunday="today">Aujourd'hui</button></div>
  <label class="f">Heure (heure légale) : <b id="sunHl">${hh(sunHour())}</b><input type="range" id="sunHr" min="0" max="24" step="0.25" value="${sunHour()}"></label>
  <div class="bar" style="margin-top:0"><button data-sunplay>${SUN.raf?$t('Arrêter'):$t('Faire défiler la journée')}</button></div>
  <p class="small" id="sunInfo" aria-live="polite">${esc(sunInfo(r))}</p>
  <p class="note">Calculé pour ${esc(city()[0])} (à changer dans « Lumière, prises et chauffage »), ciel dégagé, sans les immeubles ou arbres en face.</p>`
  :$h`<p class="small" style="margin:0">Indique vers où donne le mur A dans « Lumière, prises et chauffage » plus bas : la vue 3D montrera alors le soleil qui entre par tes fenêtres, à l'heure et au jour de ton choix.</p><div class="bar"><button data-sungo>Régler l'orientation</button></div>`}`}
function sunUpdate(){if(!V||!V.B)return;const r=room();applySun(V.B,r);V.draw();const q=id=>document.getElementById(id);
  if(q('sunHl')){q('sunHl').textContent=$t(hh(SUN.h));q('sunHr').value=SUN.h;q('sunDl').textContent=$t(dayLabel(SUN.doy));q('sunDoy').value=SUN.doy;q('sunInfo').textContent=$t(sunInfo(r))}}
function sunStop(){if(SUN.raf){cancelAnimationFrame(SUN.raf);SUN.raf=0;const b=document.querySelector('[data-sunplay]');if(b)b.textContent=$t('Faire défiler la journée')}}
function sunPlay(){if(SUN.raf)return sunStop();const T=sunTimes(SUN.doy);if(T.rise==null)return;const h0=T.rise-.25,h1=T.set+.25,t0=performance.now(),dur=12000;
  document.querySelector('[data-sunplay]').textContent=$t('Arrêter');
  const step=now=>{if($('#three').hidden){SUN.raf=0;return}const k=Math.min(1,(now-t0)/dur);SUN.h=Math.round((h0+(h1-h0)*k)*12)/12;sunUpdate();if(k<1)SUN.raf=requestAnimationFrame(step);else sunStop()};SUN.raf=requestAnimationFrame(step)}
$('#sunBar').addEventListener('input',e=>{const t=e.target;if(EVE.on&&(t.id==='sunHr'||t.id==='sunDoy')){EVE.on=false;renderLamps()}if(t.id==='sunHr'){sunStop();SUN.h=+t.value;sunUpdate()}else if(t.id==='sunDoy'){sunStop();SUN.doy=+t.value;sunUpdate()}});
$('#sunBar').addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;e.stopPropagation();const d=b.dataset;
  if(EVE.on&&(d.sunday||d.sunplay!=null)){EVE.on=false;renderLamps()}
  if(d.sunday){SUN.doy=d.sunday==='today'?doyOf(new Date()):+d.sunday;sunUpdate()}
  else if(d.sunplay!=null)sunPlay();
  else if(d.sungo!=null)$('#sunCard').scrollIntoView({behavior:'smooth',block:'start'})});
/* ---------- Éclairage du soir dans la vue 3D ----------
   Lampes placées dans la pièce (plafonnier, suspension, lampadaire, lampes à poser, appliques), flux en lumens et
   température de couleur en kelvins. Le mode « Soirée » coupe la lumière du jour pour ne garder que les lampes. */
const LAMPS={plafonnier:['Plafonnier',800,-12,'principal'],suspension:['Suspension',600,-70,'principal'],lampadaire:['Lampadaire',1000,155,'appoint'],poser:['Lampe à poser',450,95,'appoint'],chevet:['Lampe de chevet',300,75,'appoint'],applique:['Applique murale',400,170,'appoint']};
const KELV=[[2200,'Très chaude (bougie)'],[2700,'Chaude'],[3000,'Blanc chaud'],[4000,'Neutre'],[5000,'Froide'],[6500,'Très froide (lumière du jour)']];
const LUX={Chambre:[100,150],'Chambre d\'enfant':[150,300],Salon:[150,300],'Séjour':[150,300],'Salle à manger':[200,300],Cuisine:[300,500],Bureau:[300,500],'Salle de bain':[200,300],'Entrée':[100,150],Autre:[100,300]};
const EVE={on:false,sel:null,placing:false};
function cleanLamps(l){return arr(l).filter(x=>obj(x)&&x.id&&Object.prototype.hasOwnProperty.call(LAMPS,x.type)).slice(0,24).map(x=>({id:String(x.id),type:x.type,x:Number.isFinite(x.x)?x.x:0,y:Number.isFinite(x.y)?x.y:0,
  z:Number.isFinite(x.z)?Math.max(5,Math.min(600,x.z)):null,lm:Number.isFinite(x.lm)?Math.max(50,Math.min(5000,Math.round(x.lm))):LAMPS[x.type][1],k:Number.isFinite(x.k)?Math.max(1800,Math.min(6500,Math.round(x.k))):2700,on:x.on!==false}))}
const lampsOf=r=>(r.lamps=Array.isArray(r.lamps)?r.lamps:[]);
// Hauteur de l'ampoule (cm) : saisie, sinon valeur type ; plafonnier et suspension se calent sous le plafond.
const lampZ=(r,l)=>{const H=+r.height||250,d=LAMPS[l.type][2];return l.z!=null?Math.min(H-5,l.z):d<0?H+d:Math.min(H-10,d)};
// Couleur d'une ampoule à partir de sa température (approximation du corps noir de Tanner Helland).
function kRGB(k){const t=k/100;let r,g,b;if(t<=66){r=255;g=99.47*Math.log(t)-161.12;b=t<=19?0:138.52*Math.log(t-10)-305.04}else{r=329.7*Math.pow(t-60,-.1332);g=288.12*Math.pow(t-60,-.0755);b=255}
  const c=v=>Math.max(0,Math.min(255,Math.round(v)));return`rgb(${c(r)},${c(g)},${c(b)})`}
const kName=k=>(KELV.find(x=>x[0]===k)||KELV.reduce((a,b)=>Math.abs(b[0]-k)<Math.abs(a[0]-k)?b:a))[1];
const roomM2=r=>Math.abs(area(poly(r)))/1e4;
// Éclairement moyen au sol (méthode des lumens) : facteur d'utilisation 0,45 (murs clairs, pièce d'habitation) × maintenance 0,8.
function luxAvg(r){const a=roomM2(r);if(!a)return 0;return lampsOf(r).filter(l=>l.on).reduce((s,l)=>s+l.lm,0)*.45*.8/a}
function lampAdvice(r){const L0=lampsOf(r).filter(l=>l.on),tips=[],rec=LUX[r.type]||LUX.Autre,lx=luxAvg(r),bed=/chambre/i.test(r.type);if(!L0.length)return tips;
  tips.push([lx<rec[0]*.8?'w':lx>rec[1]*1.5?'w':'k',$h`≈ ${fmt(lx)} lux en moyenne au sol (${fmt(L0.reduce((s,l)=>s+l.lm,0))} lm pour ${fmtM2(roomM2(r))}). Conseillé pour ${r.type.toLowerCase()} : ${rec[0]} à ${rec[1]} lux${lx<rec[0]*.8?$t(' : un peu sombre, ajoute une lampe ou monte la puissance.'):lx>rec[1]*1.5?$t(' : très lumineux, pense à un variateur.'):'.'}`]);
  const ks=L0.map(l=>l.k);if(Math.max(...ks)-Math.min(...ks)>=1000)tips.push(['w',$h`Températures mélangées (${Math.min(...ks)} K et ${Math.max(...ks)} K) : les zones auront des teintes différentes. Garde un écart de 300 K au plus dans une même pièce.`]);
  if(bed&&L0.some(l=>l.k>3000))tips.push(['w',$t('Le soir dans une chambre, préfère 2 700 K ou moins : une lumière froide retarde l\'endormissement.')]);
  const main=L0.filter(l=>LAMPS[l.type][3]==='principal'),app=L0.filter(l=>LAMPS[l.type][3]==='appoint');
  if(main.length&&!app.length)tips.push(['w',$t('Seulement un éclairage principal : ajoute une ou deux lampes d\'appoint basses pour une ambiance du soir plus douce.')]);
  if(!main.length&&roomM2(r)>14)tips.push(['w',$t('Pas d\'éclairage principal dans une pièce de plus de 14 m² : prévois un plafonnier ou une suspension pour le ménage et les rangements.')]);
  return tips}
function lampLine(r){const L0=lampsOf(r).filter(l=>l.on);if(!L0.length)return'';return $h`Éclairage artificiel prévu : ${L0.map(l=>$h`${LAMPS[l.type][0].toLowerCase()} ${fmt(l.lm)} lm en ${l.k} K (${kName(l.k).toLowerCase()}) à ${fmt(lampZ(r,l))} cm du sol`).join(SEMI)}.${EVE.on&&S.mode==='plan3d'?$t(' La maquette 3D montre l\'ambiance du soir avec ces lampes seules allumées : garde leurs positions, leurs halos et leur couleur de lumière.'):''}`}
// Construit (ou reconstruit) les lumières et les luminaires dans la scène 3D.
function applyLamps(B,r){const T=THREE;if(B.lampGrp){B.sc.remove(B.lampGrp);B.lampGrp.traverse(o=>{if(o.geometry)o.geometry.dispose();if(o.material)o.material.dispose()})}
  const g=new T.Group();B.lampGrp=g;B.sc.add(g);const L0=lampsOf(r),H=B.H;
  // Ombres portées pour les deux lampes allumées les plus puissantes seulement (chaque ombre ponctuelle coûte six rendus).
  const shad=new Set(L0.filter(l=>l.on).sort((a,b)=>b.lm-a.lm).slice(0,2).map(l=>l.id));
  L0.forEach(l=>{const col=new T.Color(kRGB(l.k)),x=l.x/100,z=l.y/100,y=lampZ(r,l)/100,on=l.on,sel=EVE.sel===l.id;
    const mat=c=>new T.MeshLambertMaterial({color:c}),add=(ge,m,px,py,pz)=>{const me=new T.Mesh(ge,m);me.position.set(px,py,pz);me.castShadow=false;me.receiveShadow=false;g.add(me);return me};
    const shade=new T.MeshLambertMaterial({color:'#f3ece0',emissive:on?col.clone().multiplyScalar(.85):new T.Color(0),side:T.DoubleSide,transparent:true,opacity:.92}),dark=mat(sel?'#c2410c':'#3b3b3b');
    const t=l.type;
    if(t==='plafonnier'){add(new T.CylinderGeometry(.2,.22,.08,24),shade,x,H-.05,z)}
    else if(t==='suspension'){add(new T.CylinderGeometry(.006,.006,H-y-.1,6),dark,x,(H+y+.1)/2,z);add(new T.ConeGeometry(.2,.2,24,1,true),shade,x,y+.05,z)}
    else if(t==='lampadaire'){add(new T.CylinderGeometry(.14,.14,.02,20),dark,x,.01,z);add(new T.CylinderGeometry(.012,.012,y,8),dark,x,y/2,z);add(new T.CylinderGeometry(.16,.22,.3,24,1,true),shade,x,y,z)}
    else if(t==='applique'){add(new T.CylinderGeometry(.1,.06,.16,20,1,true),shade,x,y,z)}
    else{const s=t==='chevet'?.8:1;add(new T.CylinderGeometry(.05*s,.07*s,.22*s,16),dark,x,y-.2*s,z);add(new T.CylinderGeometry(.1*s,.15*s,.2*s,24,1,true),shade,x,y,z)}
    if(sel)add(new T.RingGeometry(.22,.27,32),new T.MeshBasicMaterial({color:'#c2410c',side:T.DoubleSide}),x,.004,z).rotation.x=-Math.PI/2;
    if(!on)return;add(new T.SphereGeometry(.035,12,8),new T.MeshBasicMaterial({color:col}),x,y,z);
    // Intensité réglée sur le flux : 800 lm donnent l'éclairage d'un plafonnier ordinaire ; portée de 3 à 8 m selon la puissance.
    const pl=new T.PointLight(col,(EVE.on?1:.35)*Math.pow(l.lm/800,.8),Math.max(3,Math.min(8,2.2*Math.sqrt(l.lm/100))),1.6);pl.position.set(x,t==='plafonnier'?y-.08:y,z);
    if(shad.has(l.id)){pl.castShadow=true;pl.shadow.mapSize.set(512,512);pl.shadow.camera.near=.08;pl.shadow.bias=-.002;pl.shadow.normalBias=.03}g.add(pl)})}
function lampsRefresh(){const r=room();if(V&&V.B){applySun(V.B,r);applyLamps(V.B,r);V.draw()}renderLamps();save()}
function renderLamps(){const el=$('#lampCard');if(!el)return;const show=S.view==='3d'&&S.tab==='piece';el.hidden=!show;if(!show)return;const r=room(),L0=lampsOf(r),sel=L0.find(l=>l.id===EVE.sel);
  el.innerHTML=$h`<h3 style="margin:14px 0 4px">Éclairage du soir</h3><p class="small" style="margin:0 0 8px">Place tes lampes, choisis la puissance et la couleur des ampoules, puis passe en soirée pour voir l'ambiance avec les lampes seules.</p>
  <div class="chips"><button class="chip${EVE.on?'':' on'}" data-eve="0" aria-pressed="${!EVE.on}">Jour</button><button class="chip${EVE.on?' on':''}" data-eve="1" aria-pressed="${EVE.on}">Soirée : lampes seules</button>${L0.length?$h`<button class="chip" data-lampall>${L0.some(l=>l.on)?$t('Tout éteindre'):$t('Tout allumer')}</button>`:''}</div>
  <label class="f" style="margin-top:10px">Ajouter une lampe<select id="lampNew"><option value="">Choisir…</option>${Object.entries(LAMPS).map(([k,v])=>$h`<option value="${k}">${v[0]} (${v[3]==='principal'?$t('éclairage principal'):'appoint'}, ${fmt(v[1])} lm)</option>`).join('')}</select></label>
  ${EVE.placing&&sel?$h`<div class="msg w" role="status">Touche le sol dans la 3D pour placer : ${esc(LAMPS[sel.type][0].toLowerCase())}${sel.type==='applique'?$t(' (touche le mur à la hauteur voulue)'):sel.type==='poser'||sel.type==='chevet'?$t(' (sur un meuble, elle se pose dessus)'):''}. <button class="ghost" data-lampdone>Annuler</button></div>`:''}
  ${L0.length?$h`<div class="chips" style="margin-top:4px">${L0.map((l,i)=>$h`<button class="chip wchip${l.id===EVE.sel?' on':''}" data-lampsel="${esc(l.id)}" aria-pressed="${l.id===EVE.sel}"><i style="background:${l.on?kRGB(l.k):'#555'}"></i>${i+1}. ${esc(LAMPS[l.type][0])}</button>`).join('')}</div>`:$h`<p class="small">Aucune lampe pour l'instant.</p>`}
  ${sel?$h`<div class="sunbar" style="margin-top:10px">
    <label class="f">Ampoule : <b id="lampKl">${sel.k} K · ${esc(kName(sel.k))}</b><select id="lampK">${KELV.map(([k,n])=>$h`<option value="${k}"${k===sel.k?' selected':''}>${k} K · ${n}</option>`).join('')}</select></label>
    <label class="f">Puissance : <b id="lampLl">${fmt(sel.lm)} lm ≈ ${fmt(sel.lm/100)} W LED (${fmt(sel.lm/13.5)} W ancienne ampoule)</b><input type="range" id="lampLm" min="100" max="3000" step="50" value="${sel.lm}"></label>
    <label class="f">Hauteur de l'ampoule : <b id="lampZl">${fmt(lampZ(r,sel))} cm</b><input type="range" id="lampZ" min="20" max="${Math.max(30,(+r.height||250)-5)}" step="5" value="${Math.round(lampZ(r,sel))}"></label>
    <div class="bar" style="margin-top:0"><button data-lampon>${sel.on?$t('Éteindre'):$t('Allumer')}</button><button data-lampmove>Déplacer</button><button class="ghost danger" data-lampdel>Suppr.</button></div></div>`:''}
  ${lampAdvice(r).map(([lv,t])=>$h`<div class="msg ${lv}">${esc(t)}</div>`).join('')}
  ${L0.length?$h`<p class="note">Lux estimés par la méthode des lumens (murs clairs, facteur 0,36) : un ordre de grandeur, pas une mesure. Les ombres sont calculées pour les deux lampes les plus puissantes.</p>`:''}`}
// Touche dans la 3D pendant le placement : la lampe va au point du sol visé.
function lampTap(e,c,cam,B){if(!EVE.placing)return false;const r=room(),l=lampsOf(r).find(x=>x.id===EVE.sel);if(!l){EVE.placing=false;return false}
  const T=THREE,rc=c.getBoundingClientRect(),v=new T.Vector2((e.clientX-rc.left)/rc.width*2-1,-(e.clientY-rc.top)/rc.height*2+1),ray=new T.Raycaster();ray.setFromCamera(v,cam);
  // Applique : on vise directement le mur, à la hauteur touchée.
  if(l.type==='applique'){const ms=[];B.walls.forEach(w=>w.grp.children.forEach(m=>{if(m.isMesh&&m.userData.wall!=null&&m.material!==w.ghost)ms.push(m)}));const h=ray.intersectObjects(ms,false)[0];
    if(h){const w=wallInfo(r)[h.object.userData.wall];l.x=Math.round(h.point.x*100+w.nx*10);l.y=Math.round(h.point.z*100+w.ny*10);l.z=Math.max(40,Math.min((+r.height||250)-15,Math.round(h.point.y*100)));EVE.placing=false;lampsRefresh();return true}}
  const p=new T.Vector3();if(!ray.ray.intersectPlane(new T.Plane(new T.Vector3(0,1,0),0),p))return true;let x=p.x*100,y=p.z*100;const P=poly(r);
  if(!inPoly(x,y,P))return toast($t('Touche le sol à l\'intérieur de la pièce.')),true;
  if(l.type==='applique'){const W=wallInfo(r);let best=null;W.forEach(w=>{const d=dSeg(x,y,w.A[0],w.A[1],w.B[0],w.B[1]);if(!best||d<best.d)best={w,d}});const w=best.w,t=Math.max(0,Math.min(Math.hypot(w.B[0]-w.A[0],w.B[1]-w.A[1]),(x-w.A[0])*w.ux+(y-w.A[1])*w.uy));x=w.A[0]+w.ux*t+w.nx*10;y=w.A[1]+w.uy*t+w.ny*10}
  if(l.type==='lampadaire'&&r.items.some(i=>inPoly(x,y,corners(i))))return toast($t('Un lampadaire se pose au sol : touche à côté du meuble.')),true;
  if(l.type==='poser'||l.type==='chevet'){const it=r.items.find(i=>inPoly(x,y,corners(i)));l.z=it?(+it.h||50)+(l.type==='chevet'?30:38):null}
  l.x=Math.round(x);l.y=Math.round(y);EVE.placing=false;lampsRefresh();return true}
$('#lampCard').addEventListener('change',e=>{const t=e.target,r=room(),l=lampsOf(r).find(x=>x.id===EVE.sel);
  if(t.id==='lampNew'&&t.value){const p=poly(r),ty=t.value,n={id:uid(),type:ty,x:Math.round(p.reduce((s,q)=>s+q[0],0)/p.length),y:Math.round(p.reduce((s,q)=>s+q[1],0)/p.length),z:null,lm:LAMPS[ty][1],k:/chambre/i.test(r.type)?2700:3000,on:true};
    lampsOf(r).push(n);EVE.sel=n.id;EVE.placing=LAMPS[ty][2]>0||lampsOf(r).some(o=>o!==n&&o.type===ty);lampsRefresh()}
  else if(t.id==='lampK'&&l){l.k=+t.value;lampsRefresh()}
  else if((t.id==='lampLm'||t.id==='lampZ')&&l)lampsRefresh()});
$('#lampCard').addEventListener('input',e=>{const t=e.target,r=room(),l=lampsOf(r).find(x=>x.id===EVE.sel);if(!l)return;
  if(t.id==='lampLm'){l.lm=+t.value;$('#lampLl').textContent=$h`${fmt(l.lm)} lm ≈ ${fmt(l.lm/100)} W LED (${fmt(l.lm/13.5)} W ancienne ampoule)`}
  else if(t.id==='lampZ'){l.z=+t.value;$('#lampZl').textContent=`${fmt(l.z)} cm`}else return;
  if(V&&V.B){applyLamps(V.B,r);V.draw()}});
$('#lampCard').addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;e.stopPropagation();const d=b.dataset,r=room(),L0=lampsOf(r),l=L0.find(x=>x.id===EVE.sel);
  if(d.eve!=null){EVE.on=d.eve==='1';if(EVE.on)sunStop();lampsRefresh();if(EVE.on&&!L0.some(x=>x.on))toast($t('Aucune lampe allumée : la pièce est dans le noir.'))}
  else if(d.lampall!=null){const on=!L0.some(x=>x.on);L0.forEach(x=>x.on=on);lampsRefresh()}
  else if(d.lampsel){EVE.sel=EVE.sel===d.lampsel?null:d.lampsel;EVE.placing=false;lampsRefresh()}
  else if(d.lampdone!=null){EVE.placing=false;renderLamps()}
  else if(!l)return;
  else if(d.lampon!=null){l.on=!l.on;lampsRefresh()}
  else if(d.lampmove!=null){EVE.placing=true;renderLamps()}
  else if(d.lampdel!=null){const i=L0.indexOf(l);L0.splice(i,1);EVE.sel=null;EVE.placing=false;lampsRefresh();toast($h`${LAMPS[l.type][0]} retiré`,()=>{L0.splice(i,0,l);lampsRefresh()})}});
function planPNG(){return new Promise((res,rej)=>{const svg=planSVG(room(),{px:1600}),img=new Image();img.onload=()=>{const c=document.createElement('canvas');c.width=img.width||1600;c.height=img.height||1200;const x=c.getContext('2d');x.fillStyle='#fbfaf6';x.fillRect(0,0,c.width,c.height);x.drawImage(img,0,0,c.width,c.height);c.toBlob(res,'image/png')};img.onerror=rej;img.src='data:image/svg+xml;charset=utf-8,'+encodeURIComponent(svg)})}

/* ---------- Rendus des sections ---------- */
function renderRoomSel(){$('#roomSel').innerHTML=S.rooms.map(r=>$h`<option value="${esc(r.id)}"${r.id===S.cur?' selected':''}>${esc(r.name)}</option>`).join('')+$h`<option value="__new">＋ Nouvelle pièce</option>`}
function renderRoom(){const r=room();$('#roomTitle').textContent=$t(r.name);
  $('#roomCard').innerHTML=$h`<h3>La pièce</h3><div class="row"><label class="f">Nom<input data-b="room.name" value="${esc(r.name)}"></label><label class="f">Type<select data-b="room.type">${RTYPES.map(t=>$h`<option value="${esc(t)}"${t===r.type?' selected':''}>${esc(t)}</option>`).join('')}</select></label><label class="f">Hauteur sous plafond (cm)<input type="number" inputmode="decimal" data-b="room.height" value="${esc(r.height)}"></label></div>`}
function renderWalls(){const r=room();
  $('#wallCard').innerHTML=$h`<h3>1. Les murs, au mètre ruban</h3><p class="lead">Mesure chaque mur au ras du sol, de coin à coin, au centimètre. Tourne dans la pièce en partant du coin 1 : le mur A va du coin 1 au coin 2, et ainsi de suite.</p>
  <p class="small" style="margin:0 0 4px">Pièce rectangulaire ? Remplis tout d'un coup :</p><div class="row3" style="margin:0 0 12px;align-items:end"><label class="f" style="margin:0">Longueur<input type="number" inputmode="decimal" id="rl" placeholder="380"></label><label class="f" style="margin:0">Largeur<input type="number" inputmode="decimal" id="rw" placeholder="320"></label><button data-rect>Appliquer</button></div>
  <div class="scroll"><table><thead><tr><th style="width:28px"></th><th style="width:26%">Longueur (cm)</th><th style="width:36%">Puis tourner à</th><th>Repère</th></tr></thead><tbody>${r.walls.map((w,i)=>$h`<tr><td class="wl">${L(i)}</td><td><input type="number" inputmode="decimal" data-b="room.walls.${i}.len" value="${esc(w.len)}"></td><td><select data-b="room.walls.${i}.turn" data-n>${[[90,$t('droite 90°')],[-90,$t('gauche 90°')],[45,$t('droite 45°')],[-45,$t('gauche 45°')],[135,$t('droite 135°')],[-135,$t('gauche 135°')],[0,$t('tout droit')]].map(([v,t])=>$h`<option value="${v}"${+w.turn===v?' selected':''}>${t}</option>`).join('')}</select></td><td><input data-b="room.walls.${i}.label" value="${esc(w.label)}" placeholder="ex. mur fenêtre"></td></tr>`).join('')}</tbody></table></div>
  <div class="bar"><button data-arscan class="pri">Scanner la pièce avec la caméra</button><button data-ar>Mesurer un mur en RA</button><button data-pmopen>Mesurer sur une photo</button></div><p class="note">« Scanner la pièce » : tu touches chaque coin au sol en faisant le tour, l'app dessine les murs, la hauteur et les portes. La RA du S24 donne une mesure à quelques centimètres près. Sur une photo, il faut une porte ou une feuille A4 comme repère : l'app propose les cotes, tu les confirmes au mètre ruban.</p>
  <div class="bar"><button data-addwall>Ajouter un mur</button><button data-delwall class="danger"${r.walls.length<=3?' disabled':''}>Retirer le dernier mur</button></div>
  <label class="f" style="margin-top:12px">Contrôle d'équerre (pièce à 4 murs) : diagonale mesurée du coin 1 au coin 3, en cm<input type="number" inputmode="decimal" data-b="room.diag" value="${esc(r.diag||'')}" placeholder="facultatif"></label>`}
function renderOps(){const r=room();
  $('#openCard').innerHTML=$h`<h3>2. Portes, fenêtres et équipements</h3><p class="lead">La distance se mesure depuis le coin de départ du mur (ex. mur B : depuis le coin 2) jusqu'au bord de l'ouverture, sans l'encadrement.</p>
  ${r.ops.map(o=>$h`<div class="item"><div class="top"><strong style="flex:1">${OPS[o.type][0]}</strong><button class="ghost danger" data-delop="${esc(o.id)}">Suppr.</button></div><label class="f">Sur quel mur<select data-b="op.${esc(o.id)}.wall" data-n>${r.walls.map((w,i)=>$h`<option value="${i}"${o.wall===i?' selected':''}>Mur ${L(i)}${w.label?' · '+esc(w.label):''}</option>`).join('')}</select></label>
  <div class="row"><label class="f">Depuis le coin ${(o.wall||0)+1} (cm)<input type="number" inputmode="decimal" data-b="op.${esc(o.id)}.offset" value="${esc(o.offset)}"></label><label class="f">Largeur (cm)<input type="number" inputmode="decimal" data-b="op.${esc(o.id)}.width" value="${esc(o.width)}"></label><label class="f">Hauteur (cm)<input type="number" inputmode="decimal" data-b="op.${esc(o.id)}.height" value="${esc(o.height)}"></label><label class="f">${o.type==='fenetre'?$t('Allège : du sol au bas (cm)'):$t('Du sol (cm)')}<input type="number" inputmode="decimal" data-b="op.${esc(o.id)}.sill" value="${esc(o.sill)}"></label></div></div>`).join('')||$h`<p class="small">Aucune ouverture pour l'instant.</p>`}
  <div class="chips">${Object.entries(OPS).map(([k,v])=>$h`<button class="chip" data-addop="${k}">＋ ${v[0]}</button>`).join('')}</div>`}
function renderItems(){const r=room();
  $('#itemCard').innerHTML=$h`<h3>3. Meubles dans la pièce</h3><p class="lead">Position du centre du meuble, en cm depuis le coin 1. Le plus simple : glisser le meuble sur le plan.</p>
  ${detBanner(r)}${r.items.map(it=>$h`<div class="item"><div class="top"><input data-b="item.${esc(it.id)}.name" value="${esc(it.name)}" aria-label="Nom"><span class="small">${it.prop?$t('détecté, à confirmer'):it.test?$t('en test'):it.inv?(ST[invStatus(it.inv)]||'catalogue').toLowerCase():it.shop?'achat':'nouveau'}</span>${it.prop?$h`<button class="ghost" data-detok="${esc(it.id)}">Confirmer</button>`:''}${!it.inv&&!it.test&&!it.prop?$h`<button class="ghost" data-tocat="${esc(it.id)}">Au catalogue</button>`:''}${!it.test&&+it.w>0&&+it.d>0?$h`<button class="ghost" data-arf="${it.inv?'inv:'+esc(it.inv):'item:'+esc(it.id)}" aria-label="Voir ${esc(it.name)} en réalité augmentée">RA</button>`:''}<button class="ghost danger" data-delitem="${esc(it.id)}">Suppr.</button></div>
  <div class="row3"><label class="f">Largeur<input type="number" inputmode="decimal" data-b="item.${esc(it.id)}.w" value="${esc(it.w)}"></label><label class="f">Profondeur<input type="number" inputmode="decimal" data-b="item.${esc(it.id)}.d" value="${esc(it.d)}"></label><label class="f">Hauteur<input type="number" inputmode="decimal" data-b="item.${esc(it.id)}.h" value="${esc(it.h)}"></label><label class="f">Rotation<select data-b="item.${esc(it.id)}.rot" data-n>${[0,90,180,270].map(v=>$h`<option value="${v}"${(+it.rot||0)===v?' selected':''}>${v}°</option>`).join('')}</select></label><label class="f">x (cm)<input type="number" inputmode="decimal" data-b="item.${esc(it.id)}.x" value="${esc(it.x)}"></label><label class="f">y (cm)<input type="number" inputmode="decimal" data-b="item.${esc(it.id)}.y" value="${esc(it.y)}"></label></div>
  <div class="row3"><label class="f">Ouverture<select data-b="item.${esc(it.id)}.ouv">${Object.entries(OUV).map(([k,t])=>$h`<option value="${k}"${(it.ouv||'')===k?' selected':''}>${t}</option>`).join('')}</select></label>${it.ouv&&it.ouv!=='coulissantes'?$h`<label class="f">Dégagement (cm)<input type="number" inputmode="decimal" data-b="item.${esc(it.id)}.clr" value="${esc(it.clr)}" placeholder="auto : ${ouvAuto(it)}"></label>`:''}</div></div>`).join('')||$h`<p class="small">Aucun meuble placé.</p>`}
  <div class="row" style="align-items:end"><label class="f" style="margin:0">Depuis le catalogue<select data-placesel><option value="">Choisir un meuble…</option>${Object.entries(ST).map(([k,t])=>{const g=S.inv.filter(v=>(v.status||'garder')===k);return g.length?$h`<optgroup label="${t}">${g.map(v=>$h`<option value="${esc(v.id)}">${esc(v.name||$t('Meuble'))} · ${fmt(+v.w||0)}×${fmt(+v.d||0)}</option>`).join('')}</optgroup>`:''}).join('')}</select></label><button data-newitem>＋ Nouveau meuble</button></div><div class="bar"><button data-detopen>Détecter les meubles sur la photo</button></div><p class="note">Le catalogue se gère dans l'onglet Style.</p>`}
function renderStyles(){const P=S.profile;
  $('#styleCard').innerHTML=$h`<h2>Ta fiche de goûts</h2><p class="lead">Touche un style une fois s'il te plaît, deux fois si tu n'en veux pas, trois fois pour l'effacer.</p><div class="chips">${STYLES.map(s=>$h`<button class="chip ${P.liked.includes(s)?'on':P.disliked.includes(s)?'no':''}" data-style="${esc(s)}">${esc(s)}</button>`).join('')}</div>
  <h3 style="margin-top:18px">Matières que tu aimes</h3><div class="chips">${MATS.map(s=>$h`<button class="chip ${P.mats.includes(s)?'on':''}" data-mat="${esc(s)}">${esc(s)}</button>`).join('')}</div>`;renderBoards()}
function renderColors(){const P=S.profile;
  $('#colorCard').innerHTML=$h`<h3>Palette</h3><div class="chips" style="align-items:center">${P.palette.map((c,i)=>$h`<button class="sw" style="background:${esc(c)}" data-delcol="${i}" aria-label="Retirer ${esc(cname(c))}"><b>×</b></button>`).join('')}<input type="color" id="addcol" value="#a3b1a0" aria-label="Ajouter une couleur"></div>
  <p class="small">${P.palette.map(c=>esc(cname(c))).join(', ')||$t('Aucune couleur')}</p>
  <div class="chips">${PRESETS.map((p,i)=>$h`<button class="chip" data-preset="${i}">${esc(p[0])}</button>`).join('')}</div>
  <div class="bar"><label class="btn">Extraire d'une photo d'inspiration<input type="file" accept="image/*" data-inspi></label></div>
  <label class="f" style="margin-top:12px">Couleurs à éviter<input data-b="profile.avoid" value="${esc(P.avoid)}" placeholder="ex. rose vif, gris froid"></label>`;renderBoards()}
function renderBudget(){const P=S.profile;
  $('#budgetCard').innerHTML=$h`<h3>Budget et ambiance</h3><div class="row"><label class="f">Budget pour la pièce (€)<input type="number" inputmode="numeric" data-b="profile.budget" value="${esc(P.budget)}"></label><label class="f">Lumière<select data-b="profile.light">${LIGHT.map(l=>$h`<option value="${esc(l)}"${l===P.light?' selected':''}>${esc(l)}</option>`).join('')}</select></label></div>
  <div class="chips" style="margin-bottom:12px">${[300,800,1500,3000,6000].map(b=>$h`<button class="chip ${+P.budget===b?'on':''}" data-budget="${b}">${fmt(b)} €</button>`).join('')}</div>
  <label class="f">Ampleur du changement<select data-b="profile.level" data-n>${LEVEL.map((l,i)=>$h`<option value="${i}"${+P.level===i?' selected':''}>${esc(l)}</option>`).join('')}</select></label>
  <label class="f">Tes envies et contraintes, en vrac<textarea data-b="profile.notes" placeholder="ex. j'ai un chat, je travaille parfois dans la chambre…">${esc(P.notes)}</textarea></label>`}
/* ---------- Assistant de style : 4 questions → suggestions précises, sans IA ----------
   Règles simples et lisibles : l'ambiance donne styles, matières et finitions, les couleurs
   donnent palette et peintures, l'usage ajoute des meubles, le budget choisit la gamme. */
const QZ_AMB={cocon:{t:'Cocon apaisant',d:'doux, enveloppant, pour bien dormir',styles:['Contemporain chaleureux','Japandi'],mats:['Lin','Laine / bouclette','Bois clair'],light:3,bois:'chêne clair',tissu:'lin lavé',lampe:'lampe à abat-jour en lin',tapis:'tapis épais à poils mi-longs'},
  nature:{t:'Nature et lumière',d:'clair, frais, des plantes',styles:['Scandinave','Méditerranéen'],mats:['Bois clair','Rotin / cannage','Coton','Céramique'],light:2,bois:'pin ou chêne clair',tissu:'coton et lin',lampe:'lampe en rotin',tapis:'tapis en jute ou laine naturelle'},
  zen:{t:'Épuré et zen',d:'peu d\'objets, lignes simples',styles:['Japandi','Minimaliste','Wabi-sabi'],mats:['Bois clair','Lin','Céramique','Travertin'],light:0,bois:'frêne clair',tissu:'lin naturel',lampe:'lampe en papier façon washi',tapis:'tapis tissé plat ton sur ton'},
  chic:{t:'Chic et feutré',d:'velours, laiton, lumière tamisée',styles:['Art déco','Classique chic'],mats:['Velours','Laiton','Marbre','Bois foncé'],light:3,bois:'noyer',tissu:'velours',lampe:'lampe globe en opaline et laiton',tapis:'tapis à motifs géométriques'},
  vintage:{t:'Vintage chaleureux',d:'bois foncé, formes années 60',styles:['Mid-century','Éclectique'],mats:['Bois foncé','Velours','Rotin / cannage'],light:0,bois:'teck ou noyer',tissu:'velours côtelé',lampe:'lampe champignon',tapis:'tapis berbère'},
  boheme:{t:'Bohème voyageur',d:'textiles, motifs, objets chinés',styles:['Bohème','Éclectique'],mats:['Rotin / cannage','Coton','Laine / bouclette','Céramique'],light:0,bois:'manguier',tissu:'coton tissé',lampe:'lampe en rotin tressé',tapis:'kilim ou tapis berbère'}};
const QZ_COL={neutres:{t:'Neutres chauds',pal:['#efe8dc','#d8c8ac','#8b7d6b','#3e3a35'],mur:'#e9dfcf',acc:'#b9a588',avoid:'gris froid, blanc bleuté'},
  blancs:{t:'Blancs et bois clair',pal:['#f5f5f2','#e6ddd0','#c9b79c','#2f3437'],mur:'#f3efe6',acc:'#d9d4cc',avoid:'blanc pur très froid'},
  verts:{t:'Verts naturels',pal:['#f2efe6','#a3b1a0','#6b7041','#3e3a35'],mur:'#f2efe6',acc:'#a3b1a0',avoid:'vert pomme, couleurs fluo'},
  bleus:{t:'Bleus profonds',pal:['#eef0f2','#9bb0c4','#2c4a6b','#c69c6d'],mur:'#eef0f2',acc:'#2c4a6b',avoid:'rouge vif, orange'},
  terre:{t:'Terracotta et ocres',pal:['#f2e3d0','#c9714a','#c89b3c','#5a3a2a'],mur:'#f2e3d0',acc:'#c9714a',avoid:'gris froid, bleu électrique'},
  contraste:{t:'Noir et blanc',pal:['#ffffff','#d8d8d8','#222222','#b08d57'],mur:'#f5f4f0',acc:'#222222',avoid:'couleurs pastel'}};
const QZ_USE={dormir:'Surtout dormir',travail:'Travailler',lecture:'Lire, se poser',rangement:'Beaucoup ranger',sport:'Yoga, sport',partage:'Chambre à deux',animaux:'Un animal'};
const QZ_BUD=[[500,'Moins de 500 €'],[1500,'500 à 1 500 €'],[3000,'1 500 à 3 000 €'],[6000,'Plus de 3 000 €']];
const QZ_Q=[['amb','Quelle ambiance veux-tu ressentir en entrant ?'],['col','Quelles couleurs t\'attirent ?'],['use','À quoi sert la chambre ? (plusieurs choix)'],['bud','Quel budget pour la refaire ?']];
const QZ_TIER=['entrée de gamme','milieu de gamme','haut de gamme'];
function quiz(){const P=S.profile;if(!obj(P.quiz))P.quiz={};const q=P.quiz;
  if(!QZ_AMB[q.amb])q.amb='';if(!QZ_COL[q.col])q.col='';q.usages=arr(q.usages).filter(u=>QZ_USE[u]);if(!QZ_BUD.some(b=>b[0]===+q.bud))q.bud='';
  q.step=Math.min(4,Math.max(0,Math.round(+q.step||0)));return q}
const qzHas=(...k)=>S.inv.find(v=>k.some(w=>$fr(`${v.name} ${v.cat||''}`).toLowerCase().includes(w)));
function quizSuggest(){const q=quiz(),A=QZ_AMB[q.amb],C=QZ_COL[q.col],U=new Set(q.usages),r=room(),bud=+q.bud,small=roomArea(r)<10;
  const bedIt=r.items.find(it=>/\blit\b/i.test($fr(it.name))),bedInv=qzHas('lit'),bedW=+(bedIt||bedInv||{}).w||140,two=bedW>=140||U.has('partage');
  const win=r.ops.find(o=>o.type==='fenetre'||o.type==='porte-fenetre'),H=+r.height||250,out=[];
  // [priorité, nom, l, p, h, quantité, finition, prix unitaire par gamme, catégorie, pourquoi, mots déjà au catalogue]
  const add=(pr,name,w,d,h,n,fin,px,cat,why,kw)=>{const own=kw&&qzHas(...kw);out.push({pr,name,w,d,h,n,fin,px,cat,why,own:own?own.name:''})};
  add(1,small?$t('Tables de chevet murales'):$t('Tables de chevet'),small?40:45,small?25:35,small?15:55,two?2:1,`${A.bois}${small?$t(', fixées au mur pour libérer le sol'):''}`,[40,120,300],'chevet','Une à portée de main de chaque côté du lit',['chevet']);
  add(2,'Lampes de chevet',25,25,45,two?2:1,$h`${A.lampe}, ampoule 2700 K`,[25,60,150],'luminaire','Lumière douce pour lire et s\'endormir',[$t('lampe de chevet'),'liseuse']);
  const[tw,td]=bedW<=140?[160,230]:bedW<=160?[200,290]:[240,340];
  add(3,'Tapis sous le lit',tw,td,1,1,`${A.tapis}${U.has('animaux')?$t(', poils ras faciles à aspirer'):''}`,[80,220,600],'textile',$h`Dépasse de 50 cm environ de chaque côté d'un lit de ${fmt(bedW)} cm`,['tapis']);
  const nCur=win?Math.max(2,Math.ceil((+win.width||120)*1.8/140)):2;
  add(4,'Rideaux occultants',140,2,H-5,nCur,$h`${A.tissu} doublé, couleur ${cname(C.pal[1])}, du plafond au sol`,[25,60,140],'textile',win?$h`Pour la fenêtre de ${fmt(+win.width)} cm : ${nCur} panneaux de 140 cm, environ 2 fois sa largeur pour un beau drapé`:$t('Accrochés haut, ils agrandissent la pièce'),['rideau','voilage']);
  add(5,'Linge de lit',bedW<=140?240:260,bedW<=140?220:240,1,1,$h`${A.tissu}, ${cname(C.pal[0])} avec un plaid ${cname(C.pal[2])}`,[40,90,200],'textile',$h`Housse de couette pour lit de ${fmt(bedW)} cm`,['couette','linge']);
  if(U.has('travail')){add(2,'Bureau',small?90:110,small?45:55,75,1,$h`${A.bois}, pieds fins`,[80,250,600],'bureau','Prévois 70 cm derrière pour reculer la chaise, idéalement lumière de côté',['bureau']);
    add(3,'Chaise de bureau',50,52,80,1,$h`${A.mats.includes('Velours')?'velours':A.tissu}, sans roulettes pour rester discrète`,[40,120,300],'assise','Assise réglable si tu y passes plus de 2 h par jour',['chaise']);
    add(6,'Lampe de bureau',20,20,45,1,'métal, bras orientable, 4000 K',[20,60,150],'luminaire','Lumière plus neutre pour la concentration',[$t('lampe de bureau')])}
  if(U.has('lecture')){add(4,'Fauteuil de lecture',small?65:75,small?70:80,85,1,$h`${A.mats.includes('Velours')?'velours':A.tissu}, dossier haut`,[120,350,900],'assise','Dans un coin près de la fenêtre',['fauteuil']);
    add(6,'Lampadaire liseuse',30,30,150,1,'tête orientable, 2700 K',[40,120,350],'luminaire','Éclaire le livre sans éblouir',['lampadaire'])}
  if(U.has('rangement')){add(2,small?$t('Penderie étroite'):$t('Armoire'),small?80:100,small?45:58,small?190:200,1,$h`${A.bois}, portes ${small?'coulissantes':'battantes'}`,[180,550,1400],'rangement',small?$t('Portes coulissantes : pas de dégagement à prévoir'):$t('Prévois 60 cm devant pour ouvrir les portes'),['armoire','penderie','dressing']);
    add(5,'Banc-coffre de bout de lit',Math.min(120,bedW-20),40,45,1,$h`${A.bois}, assise rembourrée`,[70,180,450],'rangement','Range le linge et sert à s\'asseoir pour s\'habiller',['banc','coffre'])}
  if(U.has('sport'))add(6,'Tapis de yoga et panier',183,61,1,1,$h`liège ou caoutchouc naturel, panier en ${A.mats.includes('Rotin / cannage')?'rotin':'coton'}`,[20,45,100],'sport','Garde une zone libre de 200 × 100 cm au sol',['yoga']);
  add(7,'Plantes faciles',30,30,90,U.has('animaux')?1:2,$h`${U.has('animaux')?$t('non toxique pour les animaux (calathea, kentia)'):$t('pothos, sansevieria')}, cache-pot ${A.mats.includes('Céramique')?$t('céramique'):$t('en fibre naturelle')}`,[20,50,120],'deco','Peu de lumière et d\'arrosage suffisent',['plante']);
  out.sort((a,b)=>a.pr-b.pr);
  const buy=out.filter(x=>!x.own),cost=t=>buy.reduce((s,x)=>s+x.px[t]*x.n,0);let tier=0;for(let t=2;t>=0;t--)if(cost(t)<=bud){tier=t;break}
  let run=0;buy.forEach(x=>{x.price=x.px[tier]*x.n;run+=x.price;x.later=run>bud});
  let accWall=null;if(bedIt){const nw=nearWall(r,bedIt);if(nw&&nw.d<=30)accWall=nw.i}
  return{q,A,C,U,items:out,tier,total:buy.filter(x=>!x.later).reduce((s,x)=>s+x.price,0),bud,accWall,mats:A.mats.filter(m=>!(U.has('animaux')&&m==='Laine / bouclette'))}}
function renderQuiz(){const el=$('#quizCard');if(!el||!S)return;const q=quiz();
  if(q.step<4){const[k,t]=QZ_Q[q.step],opts=k==='amb'?Object.entries(QZ_AMB).map(([v,a])=>[v,a.t,a.d]):k==='col'?Object.entries(QZ_COL).map(([v,c])=>[v,c.t,'',c.pal]):k==='use'?Object.entries(QZ_USE).map(([v,t])=>[v,t]):QZ_BUD.map(([v,t])=>[String(v),t]);
    const on=v=>k==='use'?q.usages.includes(v):String(q[k])===v;
    el.innerHTML=$h`<h2>Assistant de style</h2><p class="lead">4 questions, puis des meubles et des couleurs précis pour ta chambre, calculés ici, sans IA.</p>
    <p class="small" style="margin:0 0 6px">Question ${q.step+1} sur 4</p><h3 style="margin-top:0">${esc(t)}</h3>
    <div class="qzopts">${opts.map(([v,t,dd,pal])=>$h`<button class="qzo ${on(v)?'on':''}" data-qz="pick" data-k="${k}" data-v="${esc(v)}" aria-pressed="${on(v)}">${pal?$h`<span class="qzpal">${pal.map(c=>`<i style="background:${c}"></i>`).join('')}</span>`:''}<span><b>${esc(t)}</b>${dd?$h`<small>${esc(dd)}</small>`:''}</span></button>`).join('')}</div>
    <div class="bar">${q.step?$h`<button data-qz="prev">Précédent</button>`:''}${k==='use'?$h`<button class="pri" data-qz="next"${q.usages.length?'':' disabled'}>Suivant</button>`:''}</div>`;return}
  const s=quizSuggest(),A=s.A,C=s.C,P=S.profile,r=room();
  const inCat=x=>S.inv.some(v=>v.name===x.name&&(v.status||'garder')!=='garder');
  el.innerHTML=$h`<h2>Assistant de style</h2><p class="lead">${esc(A.t)} · ${esc(C.t)} · ${esc(s.q.usages.map(u=>QZ_USE[u].toLowerCase()).join(', '))} · ${fmt(s.bud)} € max.</p>
  <h3>Styles et matières</h3><div class="chips">${A.styles.map(x=>$h`<span class="chip on">${esc(x)}</span>`).join('')}${s.mats.map(x=>$h`<span class="chip">${esc(x)}</span>`).join('')}</div>
  <h3 style="margin-top:16px">Couleurs</h3><div class="chips" style="align-items:center">${C.pal.map(c=>$h`<span class="sw" style="background:${c}" title="${esc(cname(c))}"></span>`).join('')}</div>
  <p class="small">${C.pal.map(c=>esc(cname(c))).join(', ')}. À éviter : ${esc(C.avoid)}.</p>
  <div class="item"><b>Peinture</b><p class="small" style="margin:4px 0 0"><span class="qzdot" style="background:${C.mur}"></span>Murs : ${esc(cname(C.mur))} (${C.mur}), finition mate.<br><span class="qzdot" style="background:${C.acc}"></span>Mur d'accent : ${esc(cname(C.acc))} (${C.acc}), ${s.accWall!=null?$h`le mur ${L(s.accWall)} derrière la tête de lit`:$t('le mur derrière la tête de lit')}.<br>Plafond blanc mat. Essaie-les sur ta photo ou en 3D avec le bouton Peindre.</p></div>
  <h3 style="margin-top:16px">Meubles et déco, ${esc(QZ_TIER[s.tier])}</h3>
  ${s.items.map((x,i)=>$h`<div class="item${x.later?' qzlater':''}"><div class="top"><strong style="flex:1">${esc(x.name)}${x.n>1?$h` × ${x.n}`:''}</strong>${x.own?$h`<span class="small">déjà au catalogue</span>`:$h`<span class="small">≈ ${fmt(x.price)} €${x.later?$t(' · plus tard'):''}</span>`}</div>
  <p class="small" style="margin:4px 0">${x.h>1&&x.d>2?$h`${fmt(x.w)} × ${fmt(x.d)} × ${fmt(x.h)} cm`:$h`${fmt(x.w)} × ${fmt(x.h>1?x.h:x.d)} cm`} · ${esc(x.fin)}</p><p class="small" style="margin:0">${x.own?$h`Tu as déjà « ${esc(x.own)} ».`:esc(x.why)}</p>
  ${x.own?'':$h`<div class="bar" style="margin-top:8px"><button data-qz="cat" data-i="${i}"${inCat(x)?' disabled':''}>${inCat(x)?$t('Au catalogue ✓'):$t('＋ Au catalogue')}</button></div>`}</div>`).join('')}
  <div class="msg ${s.total<=s.bud?'k':'w'}">Total estimé : ${fmt(s.total)} € pour ${fmt(s.bud)} € de budget${s.items.some(x=>x.later)?$t('. Les articles « plus tard » dépassent le budget.'):'.'} Prix indicatifs, à vérifier en magasin.</div>
  <div class="bar"><button class="pri" data-qz="apply">Appliquer à ma fiche de goûts</button><button data-qz="allcat">Tout ajouter au catalogue</button><button class="ghost" data-qz="redo">Refaire le questionnaire</button></div>
  <p class="note">« Appliquer » ajoute ces styles, matières et couleurs à ta fiche (annulable). Les meubles ajoutés au catalogue sont « à acheter » : tu peux ensuite les placer sur le plan pour vérifier qu'ils rentrent.</p>`}
function quizToInv(x){if(x.own||S.inv.some(v=>v.name===x.name&&(v.status||'garder')!=='garder'))return 0;
  S.inv.push({id:uid(),name:x.name,w:x.w,d:x.d,h:x.h,finish:x.fin+(x.n>1?$h` (× ${x.n})`:''),photo:null,status:'acheter',cat:x.cat,price:x.price,url:''});return 1}
function quizClick(d){const q=quiz(),P=S.profile;
  if(d.qz==='pick'){const k=d.k,v=d.v;if(k==='use'){q.usages=q.usages.includes(v)?q.usages.filter(x=>x!==v):[...q.usages,v]}else{q[k]=k==='bud'?+v:v;q.step++}save();renderQuiz();if(k!=='use')$('#quizCard').scrollIntoView({block:'nearest'});return}
  if(d.qz==='prev'){q.step=Math.max(0,q.step-1);save();renderQuiz();return}
  if(d.qz==='next'){if(q.usages.length){q.step++;save();renderQuiz()}return}
  if(d.qz==='redo'){q.step=0;save();renderQuiz();$('#quizCard').scrollIntoView({block:'start'});return}
  const s=quizSuggest();
  if(d.qz==='cat'){const x=s.items[+d.i];if(x&&quizToInv(x)){save();renderQuiz();renderInv();toast($h`${x.name} ajouté au catalogue, à acheter`)}return}
  if(d.qz==='allcat'){const n=s.items.reduce((a,x)=>a+quizToInv(x),0);save();renderQuiz();renderInv();toast(n?$h`${n} article${n>1?'s':''} ajouté${n>1?'s':''} au catalogue`:$t('Tout est déjà au catalogue'));return}
  if(d.qz==='apply'){const old=JSON.parse(JSON.stringify(P));
    s.A.styles.forEach(x=>{P.disliked=P.disliked.filter(y=>y!==x);if(!P.liked.includes(x))P.liked.push(x)});
    s.mats.forEach(x=>{if(!P.mats.includes(x))P.mats.push(x)});P.palette=[...s.C.pal];
    if(!P.avoid.includes(s.C.avoid))P.avoid=P.avoid?$h`${P.avoid}, ${s.C.avoid}`:s.C.avoid;
    P.light=LIGHT[s.A.light];P.budget=s.bud;P.level=s.bud<=500?0:s.bud>=6000?2:1;
    const line=$h`Usage de la chambre : ${s.q.usages.map(u=>QZ_USE[u].toLowerCase()).join(', ')}.`;P.notes=(P.notes||'').replace(/(^|\n)(Usage de la chambre : |Bedroom use: )[^\n]*/,'').trim();P.notes=P.notes?`${P.notes}\n${line}`:line;
    const re=()=>{save();renderStyles();renderColors();renderBudget();renderRendu()};re();
    toast($t('Fiche de goûts mise à jour'),()=>{S.profile=old;re();renderQuiz()});return}}
function renderPhotos(){const r=room(),list=[...PH.values()].filter(p=>kind(p)==='room'&&p.room===r.id).sort((a,b)=>b.date-a.date);
  $('#photoGrid').innerHTML=list.map(p=>$h`<div class="ph ${r.photo===p.id?'sel':''}"><img src="${p.url}" alt="Photo de ${esc(r.name)}">${r.photo===p.id?$h`<span class="tag">Pour le rendu</span>`:p.gen?$h`<span class="tag">Vidée par l'IA</span>`:''}<div class="bar"><button data-pick="${esc(p.id)}">${r.photo===p.id?$t('Choisie'):$t('Choisir')}</button><button data-pmphoto="${esc(p.id)}">Mesurer</button><button data-detphoto="${esc(p.id)}">Meubles</button><button data-ptphoto="${esc(p.id)}">Peindre</button><button data-phmore="${esc(p.id)}">Plus…</button><button class="danger" data-delphoto="${esc(p.id)}">Suppr.</button></div></div>`).join('')||$h`<p class="small">Pas encore de photo pour « ${esc(r.name)} ».</p>`}
function renderRendu(){const r=room(),ph=r.photo&&PH.get(r.photo);
  $('#renduCard').innerHTML=$h`<h2>Préparer le rendu Gemini</h2><p class="lead">L'app écrit la demande à partir de ton plan coté et de ta fiche de goûts. Tu peux la partager vers l'appli Gemini, après un aperçu.</p>
  <div class="chips" role="group" aria-label="Type de rendu">${[['photo',$t('Redécorer ma photo')],['plan3d',$t('Depuis la vue 3D')],['agencement',$t('Idées d\'agencement')]].map(([k,t])=>$h`<button data-mode="${k}" class="chip ${S.mode===k?'on':''}">${t}</button>`).join('')}</div>
  <div style="margin:12px 0">${S.mode==='photo'?(ph?`<img src="${ph.url}" alt="" style="width:100%;max-height:260px;object-fit:cover;border-radius:10px">`:$h`<div class="msg w">Choisis d'abord une photo de la pièce dans l'onglet Style › Images.</div>`):S.mode==='plan3d'?$h`<p class="small">L'image jointe sera une vue 3D de ta pièce et de tes meubles, avec le point de vue réglé dans l'onglet Plan.</p>`:$h`<p class="small">Gemini te proposera trois agencements cotés, que tu pourras reproduire sur le plan.</p>`}</div>
  <label class="f">Consignes pour ce rendu<textarea data-b="room.extra" id="extra" placeholder="ex. garder le lit contre le mur C, ajouter une liseuse">${esc(r.extra)}</textarea></label>
  <div class="chips" style="margin-bottom:12px">${QUICK.map(q=>$h`<button class="chip" data-quick="${esc(q)}">＋ ${esc(q)}</button>`).join('')}</div>
  <label class="f">Prompt (modifiable)<textarea id="prompt" style="min-height:220px;font-size:14px">${esc(buildPrompt())}</textarea></label>
  <div class="bar"><button class="pri" data-share>${canShareFiles()?$t('Copier et partager vers Gemini'):$t('Copier le prompt et préparer l\'image')}</button><button data-copy>Copier le prompt seul</button><button data-regen class="ghost">Régénérer</button></div>
  <ol class="steps small" style="margin-top:14px"><li>Appuie sur le premier bouton, vérifie l'aperçu, puis envoie : le prompt est copié.</li><li>${canShareFiles()?$t('Choisis Gemini dans le menu de partage : l\'image part avec.'):$t('Garde l\'image affichée (appui long pour l\'enregistrer).')}</li><li>Dans <a href="https://gemini.google.com/app" target="_blank" rel="noopener">Gemini</a>, joins l'image si besoin, colle le prompt et envoie.</li><li>Pas satisfait ? Réponds à Gemini « garde la pièce identique, change seulement… ».</li></ol>`;renderIA()}
function renderData(){setTimeout(renderHist);
  $('#dataCard').innerHTML=$h`<h2>Données et installation</h2>
  <p class="lead">Tes données sont enregistrées sur ce téléphone. Rien n'en sort sans ton action : IA (éteinte au départ), partage, sauvegarde. ${persistOK||db?$t('Stockage local actif.'):$h`<strong>Stockage local indisponible ici</strong> : exporte tes données avant de fermer.`}</p>
  <div class="bar"><button class="pri" data-install ${installEvt?'':'hidden'}>Installer l'app sur l'écran d'accueil</button></div>
  <p class="small" id="instHint">${installEvt?'':$t('Pour l\'installer : ouvre l\'app depuis son adresse web dans Chrome, menu ⋮, puis « Ajouter à l\'écran d\'accueil ».')}</p>
  <h3 style="margin-top:16px">Sauvegarde hors du téléphone</h3>
  <p class="small">Un fichier avec tout : profil, pièces, meubles et photos. Envoie-le sur Google Drive (ou un autre cloud, ou par e-mail) pour ne rien perdre si Chrome est effacé.</p>
  <div class="msg ${BK.last&&bkDays(BK.last)<=(BK.every||7)?'k':'w'}" style="margin:0 0 10px">${esc(bkAgo())}</div>
  <div class="bar"><button class="pri" data-bkfull>Sauvegarder maintenant</button><label class="btn">Importer un fichier<input type="file" accept="application/json,.json,text/plain,.txt" data-importfile></label></div>
  <label class="f" style="margin-top:10px">Me le rappeler<select id="bkEvery">${[[3,$t('tous les 3 jours')],[7,$t('chaque semaine')],[14,$t('toutes les 2 semaines')],[30,$t('chaque mois')],[0,'jamais']].map(([v,t])=>$h`<option value="${v}"${BK.every===v?' selected':''}>${t}</option>`).join('')}</select></label>
  <p class="note">Le rappel n'apparaît que si tu as changé quelque chose depuis la dernière sauvegarde. Rien n'est envoyé sans ton geste : c'est toi qui choisis où va le fichier.</p>
  <details style="margin-top:10px"><summary class="small">Sauvegarde rapide sans photos (texte)</summary><div class="bar" style="margin-top:8px"><button data-export>Copier le texte</button><button data-dl>Télécharger (.json)</button></div>
  <label class="f" style="margin-top:10px">Ou colle une sauvegarde ici<textarea id="impTxt" placeholder='{"v":1,…}'></textarea></label><button data-import>Importer le texte collé</button></details>
  <h3 style="margin-top:16px">Historique des versions</h3><p class="small">Une version est enregistrée automatiquement toutes les 5 minutes d'utilisation (40 gardées), plus celles que tu nommes. Les photos ne sont pas versionnées.</p>
  <div class="row" style="align-items:end;margin-bottom:10px"><label class="f" style="margin:0">Nom de la version<input id="histName" placeholder="ex. avant de tout changer"></label><button class="pri" data-snap>Enregistrer cette version</button></div><div id="histList"></div>
  <h3 style="margin-top:16px">Pièces</h3><div class="bar">${S.demo?$h`<button data-cleardemo>Effacer l'exemple et partir de zéro</button>`:''}<button class="danger" data-delroom${S.rooms.length<2?' disabled':''}>Supprimer « ${esc(room().name)} »</button></div>`}

/* ---------- Prompt ---------- */
function cname(h){const v=h.replace('#',''),rgb=[0,2,4].map(i=>parseInt(v.slice(i,i+2),16));let b=null;for(const[n,c]of CNAMES){const q=[1,3,5].map(i=>parseInt(c.slice(i,i+2),16)),d=q.reduce((s,x,i)=>s+(x-rgb[i])**2,0);if(!b||d<b[1])b=[n,d]}return b[0]}
// Description de la vue 3D jointe, selon le mode de rendu choisi.
function mock3D(){const r=room();return is3DReal()?$h`une maquette 3D de ma pièce aux bonnes dimensions (sol : ${FLOORS[floorOf(r)].toLowerCase()}, murs en ${WALLF[wallFinOf(r)].toLowerCase()}) : les meubles gardés ont leur finition réelle, les meubles prévus sont des volumes simplifiés aux couleurs de ma palette`:$t('une maquette 3D simplifiée de ma pièce : les boîtes beiges sont mes meubles à garder, les grises des meubles prévus')}
function buildPrompt(){const r=room(),P=S.profile,W=wallInfo(r),a=Math.abs(area(poly(r)))/1e4,rectish=r.walls.length===4&&r.walls.every(w=>Math.abs(Math.abs(w.turn)-90)<1.5);
  const walls=W.map((w,i)=>$h`mur ${L(i)} ${fmt(w.len)} cm${r.walls[i].label?$h` (${r.walls[i].label})`:''}`).join(', ');
  const ops=r.ops.map(o=>{const t=OPS[o.type][0];return o.type==='prise'?$h`prise sur le mur ${L(o.wall)} à ${fmt(o.offset)} cm du coin ${o.wall+1}`:$h`${t.toLowerCase()} sur le mur ${L(o.wall)}, à ${fmt(o.offset)} cm du coin ${o.wall+1}, ${fmt(o.width)} cm de large × ${fmt(o.height)} cm de haut${+o.sill?$h`, à ${fmt(o.sill)} cm du sol`:''}`});
  const keep=[],other=[];r.items.forEach(it=>{if(it.test||it.forme==='esc')return;const nw=nearWall(r,it),inv=S.inv.find(v=>v.id===it.inv),pos=nw?(nw.d<=12?$h`contre le mur ${L(nw.i)}`:$h`à ${fmt(nw.d)} cm du mur ${L(nw.i)}`):'';const t=$h`${it.name} ${fmt(it.w)} × ${fmt(it.d)} cm, ${fmt(it.h)} cm de haut${inv&&inv.finish?$h` (${inv.finish})`:''}, ${pos}`;(it.inv&&invStatus(it.inv)==='garder'?keep:other).push(t)});
  S.inv.filter(v=>!r.items.some(it=>it.inv===v.id)).forEach(v=>{});
  const pal=P.palette.map(c=>$h`${cname(c)} (${c})`).join(', ');
  const task={photo:$h`Redécore la pièce de la photo jointe. Garde exactement la même architecture, le même cadrage et la même perspective : murs, plafond, sol, fenêtres, portes et radiateurs restent à leur place et à leur taille. Produis une image photoréaliste, lumière naturelle, même format que la photo.`,
    plan3d:$h`L'image jointe est ${mock3D()}. Transforme-la en rendu photoréaliste décoré, depuis le même point de vue, sans déplacer les murs, les ouvertures ni les meubles.`,
    agencement:$h`Propose 3 agencements différents pour cette pièce, sans image. Pour chaque meuble, donne sa position en cm depuis le coin 1 (x le long du mur A, y le long du mur ${L(W.length-1)}) et son orientation. Respecte des passages de 60 à 90 cm, le débattement des portes, le dégagement devant les tiroirs et portes des meubles, l'accès aux fenêtres et aux radiateurs. Termine par le plan que tu recommandes et pourquoi.`}[S.mode];
  const L1=[$h`Tu es architecte d'intérieur. ${task}`,'',
   $h`PIÈCE : ${r.type.toLowerCase()}, ${rectish?$h`rectangulaire de ${fmt(W[0].len)} × ${fmt(W[1].len)} cm`:$h`à ${r.walls.length} murs`}, ${a.toLocaleString(LOC,{maximumFractionDigits:1})} m², hauteur sous plafond ${fmt(r.height)} cm.`,
   $h`Murs (dans l'ordre, depuis le coin 1) : ${walls}.`];
  if(ops.length)L1.push($h`Ouvertures et équipements : ${ops.join(SEMI)}.`);
  {const nb=aptNeighbours(r);if(nb.length)L1.push($h`La pièce communique avec : ${nb.join(SEMI)}.`)}
  if(keep.length)L1.push($h`Meubles à garder, dimensions réelles à respecter : ${keep.join(SEMI)}.`);
  if(other.length)L1.push($h`Meubles prévus : ${other.join(SEMI)}.`);
  L1.push('',$h`MES GOÛTS : styles aimés : ${P.liked.join(', ')||'ouvert'}${P.disliked.length?$h` ; à éviter : ${P.disliked.join(', ')}`:''}.`,$h`Palette : ${pal||'libre'}${P.avoid?$h` ; couleurs à éviter : ${P.avoid}`:''}.`);
  {const A=sunAdvice(r);if(A.rows.length)L1.push($h`Exposition : ${A.rows.map(x=>$h`${OPS[x.o.type][0].toLowerCase()} du mur ${L(x.o.wall)} orientée ${x.dir}${x.hrs[1].first!=null?$h` (soleil direct vers ${spanTxt(x.hrs[1])} à la mi-saison)`:$t(' (pas de soleil direct)')}`).join(SEMI)}. Rends la lumière naturelle cohérente avec cette orientation.`)}
  if(S.mode==='plan3d'&&hasNorth(r)){const p=sunAt(SUN.doy,sunHour());L1.push(p.alt>0?$h`La maquette 3D simule le soleil du ${dayLabel(SUN.doy)} à ${hh(SUN.h)} (${dirArt(dirName(p.az))}, ${Math.round(p.alt)}° de hauteur) : garde la même direction de lumière et les mêmes taches de soleil au sol.`:$h`La maquette 3D est réglée le ${dayLabel(SUN.doy)} à ${hh(SUN.h)}, soleil couché : rendu en lumière du soir, éclairage artificiel allumé.`)}
  if(P.mats.length)L1.push($h`Matières préférées : ${P.mats.join(', ')}.`);
  {const pt=paintLine(r);if(pt)L1.push(pt)}
  {const ll=lampLine(r);if(ll)L1.push(ll)}
  L1.push($h`Ambiance lumineuse : ${P.light}. Ampleur : ${LEVEL[+P.level||0].toLowerCase()}.`);
  if(P.notes)L1.push($h`Envies : ${P.notes}`);
  L1.push($h`BUDGET : ${fmt(+P.budget||0)} € maximum pour l'ensemble.`);
  const sh=(r.shop||[]).filter(x=>!r.items.some(it=>it.shop===x.id));if(sh.length)L1.push($h`Achats envisagés : ${sh.map(x=>`${$t(x.name)}${+x.w?$h` ${fmt(x.w)} × ${fmt(x.d)} cm`:''}${+x.price?$h` (~${fmt(x.price)} €)`:''}`).join(SEMI)}.`);
  if(r.extra)L1.push($h`CONSIGNES POUR CE RENDU : ${r.extra}`);
  const mo=moods(r).filter(p=>p.use);if(mo.length&&S.mode!=='agencement')L1.push($h`Je joins aussi ${mo.length} image${mo.length>1?'s':''} d'inspiration : reprends l'ambiance, les couleurs et les matières, pas l'architecture.`);
  if(S.mode!=='agencement')L1.push('',$h`Sous l'image, liste chaque élément ajouté avec ses dimensions et un prix estimé en euros, en restant dans le budget.`);
  return L1.join('\n')}

/* ---------- Partage ---------- */
function canShareFiles(){try{return !!(navigator.canShare&&navigator.canShare({files:[new File(['x'],'x.png',{type:'image/png'})]}))}catch(e){return false}}
/* ---------- Langue ---------- */
$('#langSel').value=I18N.lang;
$('#langSel').addEventListener('change',async e=>{const l=e.target.value;
  // l'état est enregistré avant de recharger la page dans l'autre langue
  if(S&&db){clearTimeout(saveT);if(!await kvSet('state',JSON.parse(JSON.stringify(S)))){e.target.value=I18N.lang;return toast('Stockage local indisponible : la langue ne peut pas être changée.')}}
  if(!db||!I18N.setLang(l)){e.target.value=I18N.lang;return toast('Stockage local indisponible : la langue ne peut pas être changée.')}
  location.reload()});
async function copy(t){try{await navigator.clipboard.writeText(t);return true}catch(e){return false}}
async function doShare(){if(!aiNeed('partage'))return;const r=room();let blob=null,what='',app=false;
  try{if(S.mode==='photo'){const ph=r.photo&&PH.get(r.photo);if(ph){blob=ph.blob;what=$t('la photo de la pièce')}}else if(S.mode==='plan3d'){blob=await snap3D();what=$t('la vue 3D de la pièce');app=appOnly(r)}else{blob=await planPNG();what=$t('le plan coté');app=true}}catch(e){}
  const extra=S.mode==='agencement'?[]:moods(r).filter(p=>p.use);
  try{await aiPreview({prov:'partage',title:$t('Vérifie avant de partager'),text:$('#prompt').value,imgs:[...(blob?[{blob,what,app}]:[]),...extra.map(p=>({blob:p.blob,what:$t('une image d\'inspiration (ambiance, couleurs, matières seulement)')}))],run:shareRun})}catch(e){toast($t('Une image n\'a pas pu être préparée.'))}}
async function shareRun(tk){const text=aiTxt(tk);try{await aiGuard('partage',tk)}catch(e){return toast(e.message)}const ok=await copy(text);
  if(tk.imgs.length&&canShareFiles()){try{const files=tk.imgs.map((x,i)=>new File([x.blob],`image-${i+1}.jpg`,{type:'image/jpeg'}));await navigator.share({files:navigator.canShare({files})?files:files.slice(0,1),text});toast(ok?$t('Prompt copié. Colle-le dans Gemini si le texte n\'est pas passé.'):$t('Partage lancé.'));return}catch(e){if(e.name==='AbortError')return}}
  const urls=tk.imgs.map(x=>URL.createObjectURL(x.blob));
  modal($h`<h3>${ok?$t('Prompt copié'):$t('Copie le prompt ci-dessous')}</h3>${urls.length?$h`<p class="small">Appui long sur l'image pour l'enregistrer, puis joins-la dans Gemini.</p>${urls.map(u=>$h`<img src="${u}" alt="Image à joindre">`).join('')}`:''}${ok?'':$h`<textarea readonly style="min-height:200px">${esc(text)}</textarea>`}<div class="bar"><a class="btn pri" href="https://gemini.google.com/app" target="_blank" rel="noopener">Ouvrir Gemini</a><button data-close>Fermer</button></div>`)}

/* ---------- UI utilitaires ---------- */
let undoFn=null,toastT=null;
function toast(m,undo){const t=$('#toast');t.querySelector('span').textContent=$t(m);const b=t.querySelector('button');b.hidden=!undo;undoFn=undo||null;t.style.display='flex';clearTimeout(toastT);toastT=setTimeout(()=>{t.style.display='none';undoFn=null},5000)}
$('#toast button').onclick=()=>{if(undoFn)undoFn();undoFn=null;$('#toast').style.display='none'};
function modal(h,wide){$('#modalBody').innerHTML=h;$('#modalBody').classList.remove('bafs');$('#modal').classList.remove('bafs');$('#modalBody').classList.toggle('wide',!!wide);$('#modal').style.display='block'}
$('#modal').addEventListener('click',e=>{if(e.target.id==='modal'||e.target.closest('[data-close]'))$('#modal').style.display='none'});
function all(){S.rooms.forEach(migrateRoom);S.inv.forEach(v=>{if(!v.status)v.status='garder'});renderRoomSel();renderScen();renderFit();renderShop();renderMood();renderGal();renderRoom();renderWalls();renderOps();renderItems();renderQuiz();renderStyles();renderColors();renderBudget();renderAmb();renderInv();renderPhotos();renderRendu();renderData();if(S.view==='3d'&&S.tab==='piece')show3D();else drawPlan()}
const GRP={piece:'piece',gouts:'style',photos:'style',rendu:'rendu',courses:'projet',donnees:'projet'},grp=t=>GRP[t]||'piece';
function go(t){if(!GRP[t])t='piece';S.tab=t;const g=grp(t);$$('section[data-tab]').forEach(s=>s.classList.toggle('on',grp(s.dataset.tab)===g));$$('nav button').forEach(b=>b.classList.toggle('on',grp(b.dataset.go)===g));$$('.subnav [data-go]').forEach(b=>b.classList.toggle('on',b.dataset.go===t));if(g==='rendu'){renderRendu();renderGal()}if(g==='projet'){renderShop();renderData()}if(t==='piece'&&S.view==='3d')show3D();if(t==='photos'||t==='donnees')$(`section[data-tab="${t}"]`).scrollIntoView();else scrollTo(0,0);save()}
function find(path){const[k,id]=path.split('.');const r=room();if(k==='room')return r;if(k==='profile')return S.profile;if(k==='inv')return S.inv.find(v=>v.id===id);if(k==='op')return r.ops.find(o=>o.id===id);if(k==='item')return r.items.find(o=>o.id===id);if(k==='shop')return r.shop.find(o=>o.id===id);if(k==='scen')return r.scens.find(x=>x.id===r.scen);if(k==='fit')return S.fit}
function setB(el){const path=el.dataset.b.split('.'),k=path[0];let obj=find(el.dataset.b),keys=path.slice(['room','profile','scen','fit'].includes(k)?1:2);if(!obj)return;
  for(let i=0;i<keys.length-1;i++)obj=obj[keys[i]];const last=keys.at(-1);let v=el.value;if(el.type==='checkbox')v=el.checked;else if(el.type==='number'||'n' in el.dataset)v=v===''?'':+v;obj[last]=v;
  if(k==='inv'){S.rooms.forEach(r=>r.items.filter(it=>it.inv===path[1]).forEach(it=>{if(['name','w','d','h'].includes(last))it[last]=v}))}
  return k}

/* ---------- Événements ---------- */
document.addEventListener('input',e=>{const el=e.target;if(!el.dataset||!el.dataset.b)return;const k=setB(el);save();
  if(k==='room'||k==='op'||k==='item'||k==='inv'){if(S.view==='3d'&&S.tab==='piece'){}else drawPlan();if(el.dataset.b==='room.name'){$('#roomTitle').textContent=$t(room().name);renderRoomSel()}}
  if(/^item\.[^.]+\.(ouv|w|d)$/.test(el.dataset.b)&&e.type==='input'&&el.tagName==='SELECT')renderItems();
  if(el.id==='extra'){$('#prompt').value=buildPrompt()}
  if(el.dataset.b==='profile.avoid'||el.dataset.b==='profile.light'){clearTimeout(boardT);boardT=setTimeout(renderBoards,400)}
  if(k==='shop')renderShopTotals()});
document.addEventListener('input',e=>{if(e.target.id==='baR')setBA(+e.target.value);if(e.target.id==='catQ'){CATQ=e.target.value;renderCatList()}});
document.addEventListener('change',e=>{const el=e.target;
  if(el.dataset&&el.dataset.b){setB(el);save();if(el.tagName==='SELECT'){if(el.dataset.b.startsWith('op.'))renderOps();if(el.dataset.b==='profile.budget')renderBudget()}if(el.dataset.b.startsWith('shop.')){renderShop();return}if(el.dataset.b.startsWith('scen.')){renderScen();return}if(el.dataset.b.startsWith('fit.'))return;if(el.dataset.b.startsWith('inv.')&&el.tagName==='SELECT'){renderCatList();renderItems()}if(S.view==='3d'&&S.tab==='piece')show3D();else drawPlan();return}
  if(el.id==='roomSel'){if(el.value==='__new'){const r={id:uid(),name:$h`Pièce ${S.rooms.length+1}`,type:'Chambre',height:250,diag:'',walls:rect(300,300),ops:[],items:[],photo:null,extra:''};S.rooms.push(r);S.cur=r.id;S.sel=null;save();all();go('piece');toast($t('Nouvelle pièce créée : saisis ses murs.'))}else{S.cur=el.value;S.sel=null;save();all()}return}
  if(el.id==='addcol'){S.profile.palette.push(el.value);save();renderColors();return}
  if(el.matches('[data-addphoto]')){addPhotos([...el.files],room().id,null);el.value='';return}
  if(el.matches('[data-invphoto]')){const f=el.files[0];if(f)addPhotos([f],null,el.dataset.invphoto);el.value='';return}
  if(el.matches('[data-placesel]')){if(el.value)placeInv(el.value);return}
  if(el.id==='mvFrom'||el.id==='mvTo'){MV[el.id==='mvFrom'?'from':'to']=el.value;openMove();return}
  if(el.matches('[data-addmood]')){addPhotos([...el.files],room().id,null,'mood');el.value='';return}
  if(el.matches('[data-addrender]')){addPhotos([...el.files],room().id,null,'render');el.value='';return}
  if(el.matches('[data-inspi]')){const f=el.files[0];el.value='';if(f)inspiPalette(f);return}
  if(el.matches('[data-importfile]')){const f=el.files[0];if(f)f.text().then(importText);el.value=''}
  if(el.id==='bkEvery'){const v=+el.value;BK.every=[0,3,7,14,30].includes(v)?v:7;kvSet('backup',BK);renderBKBanner();toast(BK.every?$h`Rappel tous les ${BK.every} jours si tu as fait des changements`:$t('Rappel désactivé'));return}});
document.addEventListener('click',async e=>{const b=e.target.closest('button,[data-go]');if(!b)return;const d=b.dataset,r=room(),P=S.profile;
  if(d.go)return go(d.go);
  if(d.qz){quizClick(d);return}
  if(d.view){S.view=d.view;$$('[data-view]').forEach(x=>x.classList.toggle('on',x===b));d.view==='3d'?show3D():d.view==='apt'?drawApt():show2D();save();return}
  if(d.style){const s=d.style;if(P.liked.includes(s)){P.liked=P.liked.filter(x=>x!==s);P.disliked.push(s)}else if(P.disliked.includes(s))P.disliked=P.disliked.filter(x=>x!==s);else P.liked.push(s);save();renderStyles();return}
  if(d.mat){P.mats=P.mats.includes(d.mat)?P.mats.filter(x=>x!==d.mat):[...P.mats,d.mat];save();renderStyles();return}
  if(d.delcol!=null){const old=[...P.palette];P.palette.splice(+d.delcol,1);save();renderColors();toast($t('Couleur retirée'),()=>{P.palette=old;save();renderColors()});return}
  if(d.preset!=null){const old=[...P.palette];P.palette=[...PRESETS[+d.preset][1]];save();renderColors();toast($h`Palette « ${PRESETS[+d.preset][0]} » appliquée`,()=>{P.palette=old;save();renderColors()});return}
  if(d.budget){P.budget=+d.budget;save();renderBudget();return}
  if('rect' in d){const l=+$('#rl').value,w=+$('#rw').value;if(!(l>0&&w>0))return toast($t('Indique la longueur et la largeur en cm.'));const old=r.walls;r.walls=rect(l,w).map((x,i)=>({...x,label:old[i]?.label||''}));r.ops.forEach(o=>{if(o.wall>3)o.wall=3});save();renderWalls();renderOps();drawPlan();toast($t('Murs remplis'),()=>{r.walls=old;save();renderWalls();drawPlan()});return}
  if('addwall' in d){r.walls.push({len:100,turn:90,label:''});save();renderWalls();renderOps();drawPlan();return}
  if('delwall' in d){if(r.walls.length<=3)return;const w=r.walls.pop();save();renderWalls();renderOps();drawPlan();toast($t('Mur retiré'),()=>{r.walls.push(w);save();renderWalls();drawPlan()});return}
  if(d.addop){const[,w,h,s]=OPS[d.addop];r.ops.push({id:uid(),type:d.addop,wall:0,offset:20,width:w,height:h,sill:s});save();renderOps();drawPlan();return}
  if(d.delop){const i=r.ops.findIndex(o=>o.id===d.delop),o=r.ops.splice(i,1)[0],ap=JSON.parse(JSON.stringify(S.apt||null));aptPrune();save();renderOps();drawPlan();toast($t('Ouverture supprimée'),()=>{r.ops.splice(i,0,o);S.apt=ap;aptPrune();save();renderOps();drawPlan()});return}
  if(d.place){placeInv(d.place);return}
  if('circ' in d){showCirc=!showCirc;drawPlan();return}
  if('newitem' in d){const p=poly(r),it={id:uid(),inv:null,name:'Nouveau meuble',w:80,d:40,h:75,x:Math.round(p.reduce((s,q)=>s+q[0],0)/p.length),y:Math.round(p.reduce((s,q)=>s+q[1],0)/p.length),rot:0};r.items.push(it);S.sel=it.id;save();renderItems();drawPlan();return}
  if(d.delitem){const i=r.items.findIndex(o=>o.id===d.delitem),it=r.items.splice(i,1)[0];if(S.sel===it.id)S.sel=null;save();renderItems();drawPlan();toast($h`${it.name} retiré du plan`,()=>{r.items.splice(i,0,it);save();renderItems();drawPlan()});return}
  if(d.rot){const it=r.items.find(o=>o.id===d.rot);it.rot=((it.rot||0)+90)%360;save();S.view==='3d'?show3D():drawPlan();return}
  if('unsel' in d){S.sel=null;drawPlan();return}
  if('addinv' in d){S.inv.push({id:uid(),name:'',w:'',d:'',h:'',finish:'',photo:null,status:CATF==='all'?'garder':CATF,cat:''});save();renderInv();renderItems();return}
  if(d.delinv){const i=S.inv.findIndex(v=>v.id===d.delinv),v=S.inv.splice(i,1)[0];S.rooms.forEach(x=>x.items.forEach(it=>{if(it.inv===v.id)it.inv=null}));save();renderInv();renderItems();toast($h`${v.name||$t('Meuble')} supprimé`,()=>{S.inv.splice(i,0,v);save();renderInv();renderItems()});return}
  if(d.selitem){S.sel=d.selitem;if(S.view!=='2d')S.view='2d',show2D(),$$('[data-view]').forEach(x=>x.classList.toggle('on',x.dataset.view==='2d'));drawPlan();$('#sheet').scrollIntoView({behavior:'smooth',block:'center'});return}
  if(baClick(b,d)||extraClick(b,d,r,P)||extraClick2(b,d,r,P)||aptClick(b,d)||extraClick3(b,d)||gemClick(b,d)||boardClick(b,d,r,P))return;
  if(d.pick){r.photo=d.pick;save();renderPhotos();toast($t('Photo choisie pour le rendu'));return}
  if(d.delphoto){const p=PH.get(d.delphoto);PH.delete(p.id);if(r.photo===p.id)r.photo=null;refreshImgs();save();let undone=false;toast($t('Image supprimée'),()=>{undone=true;PH.set(p.id,p);refreshImgs()});setTimeout(()=>{if(!undone)phDel(p.id)},5200);return}
  if(d.mode){S.mode=d.mode;save();renderRendu();return}
  if(d.quick){r.extra=(r.extra?r.extra.trim().replace(/[.;]?$/,'. '):'')+d.quick+'.';save();renderRendu();return}
  if('regen' in d){$('#prompt').value=buildPrompt();return}
  if('copy' in d){const ok=await copy($('#prompt').value);ok?toast($t('Prompt copié')):modal($h`<h3>Copie le prompt</h3><textarea readonly style="min-height:240px">${esc($('#prompt').value)}</textarea><div class="bar"><button data-close>Fermer</button></div>`);return}
  if('share' in d){doShare();return}
  if('export' in d){const t=JSON.stringify(S);(await copy(t))?toast($t('Sauvegarde copiée')):modal($h`<h3>Sauvegarde</h3><textarea readonly style="min-height:240px">${esc(t)}</textarea><div class="bar"><button data-close>Fermer</button></div>`);return}
  if('dl' in d){try{const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([JSON.stringify(S,null,1)],{type:'application/json'}));a.download=`atelier-deco-${new Date().toLocaleDateString('fr-CA')}.json`;document.body.appendChild(a);a.click();a.remove();toast($t('Téléchargement lancé (sinon, utilise « Copier la sauvegarde »).'))}catch(e){toast($t('Téléchargement impossible ici : utilise « Copier la sauvegarde ».'))}return}
  if('import' in d){importText($('#impTxt').value);return}
  if('cleardemo' in d){const old=S;const id=uid();S={...demo(),demo:false,cur:id,profile:{liked:[],disliked:[],palette:[],avoid:'',budget:1000,mats:[],light:LIGHT[0],level:1,notes:''},inv:[],rooms:[{id,name:'Ma chambre',type:'Chambre',height:250,diag:'',walls:rect(300,300),ops:[],items:[],photo:null,extra:''}]};save();all();go('piece');toast($t('Exemple effacé'),()=>{S=old;save();all()});return}
  if('delroom' in d){if(S.rooms.length<2)return;const i=S.rooms.indexOf(r),ap=JSON.parse(JSON.stringify(S.apt||null));S.rooms.splice(i,1);aptPrune();S.cur=S.rooms[0].id;save();all();toast($h`« ${r.name} » supprimée`,()=>{S.rooms.splice(i,0,r);S.apt=ap;aptPrune();S.cur=r.id;save();all()});return}
  if('install' in d&&installEvt){installEvt.prompt();installEvt=null;renderData();return}
});
function importJSON(t){try{const o=cleanState(JSON.parse(t));if(!o)throw 0;const old=S;S=o;S.rooms.forEach(migrateRoom);S.cur=S.rooms.some(r=>r.id===S.cur)?S.cur:S.rooms[0].id;save();all();toast($t('Sauvegarde importée'),()=>{S=old;save();all()})}catch(e){toast($t('Ce texte n\'est pas une sauvegarde valide.'))}}
async function addPhotos(files,roomId,invId,kd){const added=[];for(const f of files){try{const blob=await shrink(f,2048);const r0=S.rooms.find(x=>x.id===roomId);const p={id:uid(),room:roomId,inv:invId,blob,date:Date.now(),kind:kd||(invId?'inv':'room')};if(kd==='render'){p.before=r0&&r0.photo;p.scen=r0&&r0.scen;p.mode=S.mode;p.fav=false}if(kd==='mood')p.use=false;added.push(p);await phPut(p);addPhotoMem(p);if(kd==='mood'||kd==='render'){}else if(invId){const v=S.inv.find(x=>x.id===invId);if(v)v.photo=p.id}else{const r=S.rooms.find(x=>x.id===roomId);if(r&&!r.photo)r.photo=p.id}}catch(e){toast($t('Une image n\'a pas pu être lue.'))}}save();renderPhotos();renderInv();renderMood();renderGal();if(!invId)toast($h`${files.length} image${files.length>1?'s':''} ajoutée${files.length>1?'s':''}`);return added}
function shrink(file,max){return new Promise((res,rej)=>{const u=URL.createObjectURL(file),img=new Image();img.onload=()=>{const k=Math.min(1,max/Math.max(img.naturalWidth,img.naturalHeight)),c=document.createElement('canvas');c.width=Math.round(img.naturalWidth*k);c.height=Math.round(img.naturalHeight*k);c.getContext('2d').drawImage(img,0,0,c.width,c.height);URL.revokeObjectURL(u);c.toBlob(b=>b?res(b):rej(),'image/jpeg',.86)};img.onerror=()=>{URL.revokeObjectURL(u);rej()};img.src=u})}

let installEvt=null;
addEventListener('beforeinstallprompt',e=>{e.preventDefault();installEvt=e;if(S&&grp(S.tab)==='projet')renderData()});

/* ---------- Migration (scénarios, courses) ---------- */
const kind=p=>p.kind||(p.inv?'inv':'room');
const moods=r=>[...PH.values()].filter(p=>kind(p)==='mood'&&p.room===r.id).sort((a,b)=>b.date-a.date);
function migrateRoom(r){r.ops=r.ops||[];r.items=r.items||[];r.shop=r.shop||[];
  if(!Array.isArray(r.scens)||!r.scens.length){const id=uid();r.scens=[{id,name:'Scénario 1',items:r.items}];r.scen=id}
  const sc=r.scens.find(x=>x.id===r.scen)||r.scens[0];r.scen=sc.id;r.items=sc.items}
function refreshImgs(){renderPhotos();renderMood();renderGal();renderInv()}

/* ---------- Vérificateur d'agencement ---------- */
function sepAxis(a,b){for(const Pg of[a,b])for(let i=0;i<Pg.length;i++){const[x1,y1]=Pg[i],[x2,y2]=Pg[(i+1)%Pg.length],nx=y1-y2,ny=x2-x1,l=Math.hypot(nx,ny)||1;let a0=1e9,a1=-1e9,b0=1e9,b1=-1e9;for(const[x,y]of a){const v=(x*nx+y*ny)/l;a0=Math.min(a0,v);a1=Math.max(a1,v)}for(const[x,y]of b){const v=(x*nx+y*ny)/l;b0=Math.min(b0,v);b1=Math.max(b1,v)}if(a1-b0<=.5||b1-a0<=.5)return true}return false}
const cvx=P=>P.parts||[P],overlap=(a,b)=>cvx(a).some(p=>cvx(b).some(q=>!sepAxis(p,q)));
function pdist(a,b){if(overlap(a,b))return 0;let m=1e9;for(const[A,B]of[[a,b],[b,a]])for(const[x,y]of A)for(let i=0;i<B.length;i++){const[ax,ay]=B[i],[bx,by]=B[(i+1)%B.length];m=Math.min(m,dSeg(x,y,ax,ay,bx,by))}return m}
function zones(r){const W=wallInfo(r),z=[];r.ops.forEach(o=>{const w=W[o.wall];if(!w)return;const a=+o.offset||0,b=a+(+o.width||0),t=o.type,dep=t==='porte'?(+o.width||80):t==='porte-fenetre'?Math.min(+o.width||0,90):t==='fenetre'?40:t==='radiateur'?15:0;if(!dep)return;const Pt=(u,k)=>[w.A[0]+w.ux*u+w.nx*k,w.A[1]+w.uy*u+w.ny*k];z.push({o,poly:[Pt(a,1),Pt(b,1),Pt(b,dep),Pt(a,dep)]})});return z}
/* Ouverture des meubles : l'avant est le côté +profondeur (dos contre le mur quand « Suggérer une place » le pose). */
const OUV={'':'Aucune',tiroirs:'Tiroirs',battantes:'Battantes',coulissantes:'Coulissantes',abattant:'Abattant'};
const OUVT={tiroirs:'les tiroirs',battantes:'les portes',coulissantes:'les portes',abattant:"l'abattant"},OUVO={tiroirs:'ses tiroirs ouverts',battantes:'ses portes ouvertes',abattant:'son abattant ouvert'};
function ouvAuto(it){const t=it.ouv,w=+it.w||0,d=+it.d||0;return t==='tiroirs'?Math.max(30,Math.round(d-5)):t==='battantes'?Math.round(Math.min(w>70?w/2:w,60)):t==='abattant'?40:0}
function ouvDep(it){return it.ouv&&OUV[it.ouv]?(+it.clr>0?+it.clr:ouvAuto(it)):0}
function frontPoly(it,dep){const a=(it.rot||0)*Math.PI/180,c=Math.cos(a),s=Math.sin(a),hw=it.w/2,v0=it.d/2+1,v1=it.d/2+Math.max(1.5,dep);return[[-hw,v0],[hw,v0],[hw,v1],[-hw,v1]].map(([u,v])=>[it.x+u*c-v*s,it.y+u*s+v*c])}
function openIssues(r,it,items,Z,Pl){const out=[],dep=ouvDep(it);if(!dep)return out;const nm=it.name||$t('Meuble'),what=OUVT[it.ouv],fz=frontPoly(it,dep),others=items.filter(o=>o!==it&&o.id!==it.id);
  const blockedAt=k=>{const z=frontPoly(it,k);if(z.some(([x,y])=>!inPoly(x,y,Pl)))return{wall:true};const o=others.find(o=>overlap(z,corners(o)));return o?{o}:null};
  const b=blockedAt(dep);if(b){let k=0;while(k+5<dep&&!blockedAt(k+5))k+=5;const ids=b.o?[it.id,b.o.id]:[it.id];
    out.push({lv:'e',ids,t:$h`${nm} : ${b.o?nmOf(b.o.name):$t('le mur')} empêche d'ouvrir ${what} (${fmt(k)} cm libres devant, il en faut ${fmt(dep)}).`})}
  Z.forEach(z=>{const t=z.o.type;if((t==='porte'||t==='porte-fenetre')&&overlap(fz,z.poly))out.push({lv:'w',ids:[it.id],t:$h`${nm} : ${OUVO[it.ouv]} et la ${OPS[t][0].toLowerCase()} du mur ${L(z.o.wall)} se gênent, impossible d'ouvrir les deux en même temps.`})});
  others.forEach(o=>{const d2=ouvDep(o);if(!d2||overlap(fz,corners(o)))return;const fo=frontPoly(o,d2);if(!overlap(fo,corners(it))&&overlap(fz,fo))out.push({lv:'w',ids:[it.id,o.id],t:$h`${nm} et ${o.name} ne peuvent pas être ouverts en même temps : leurs dégagements se croisent.`})});
  return out}
const nmOf=s=>String(s||$t('Meuble'));
/* Circulation : grille de points où une personne (disque de « passage minimum » de diamètre) tient, parcourue depuis la porte. */
function ptPolyDist(x,y,P){if(inPoly(x,y,P))return 0;let m=1e9;for(let i=0;i<P.length;i++){const[a,b]=P[i],[c,d]=P[(i+1)%P.length];m=Math.min(m,dSeg(x,y,a,b,c,d))}return m}
function circGrid(r,items,skip){const Pl=poly(r),W=wallInfo(r),R=(+S.profile.passage||60)/2,ar=Math.abs(area(Pl));if(!Pl.length||ar<1)return null;
  const st=Math.max(2.5,Math.sqrt(ar/40000)),xs=Pl.map(q=>q[0]),ys=Pl.map(q=>q[1]),x0=Math.min(...xs),y0=Math.min(...ys),nx=Math.ceil((Math.max(...xs)-x0)/st)+1,ny=Math.ceil((Math.max(...ys)-y0)/st)+1,tol=st/2+.01;
  const obs=items.filter(o=>o.id!==skip).map(o=>{const c=corners(o),xs=c.map(q=>q[0]),ys=c.map(q=>q[1]);return{c,bx0:Math.min(...xs)-R,bx1:Math.max(...xs)+R,by0:Math.min(...ys)-R,by1:Math.max(...ys)+R}});
  const free=new Uint8Array(nx*ny);for(let j=0;j<ny;j++)for(let i=0;i<nx;i++){const x=x0+i*st,y=y0+j*st;if(!inPoly(x,y,Pl))continue;let ok=true;
    for(const w of W){if(dSeg(x,y,w.A[0],w.A[1],w.B[0],w.B[1])<R-tol){ok=false;break}}
    if(ok)for(const o of obs){if(x<o.bx0||x>o.bx1||y<o.by0||y>o.by1)continue;if(ptPolyDist(x,y,o.c)<R-tol){ok=false;break}}
    if(ok)free[j*nx+i]=1}
  return{x0,y0,nx,ny,st,R,free,W}}
function circSeed(G,x,y,rad){let best=-1,bd=1e9;const{x0,y0,nx,ny,st}=G,i0=Math.max(0,Math.floor((x-rad-x0)/st)),i1=Math.min(nx-1,Math.ceil((x+rad-x0)/st)),j0=Math.max(0,Math.floor((y-rad-y0)/st)),j1=Math.min(ny-1,Math.ceil((y+rad-y0)/st));
  for(let j=j0;j<=j1;j++)for(let i=i0;i<=i1;i++){if(!G.free[j*nx+i])continue;const d=Math.hypot(x0+i*st-x,y0+j*st-y);if(d<=rad&&d<bd){bd=d;best=j*nx+i}}return best}
function circFlood(G,seed){const{nx,ny,free}=G,reach=new Uint8Array(nx*ny);if(seed<0)return reach;const q=[seed];reach[seed]=1;
  while(q.length){const k=q.pop(),i=k%nx,j=(k-i)/nx;for(let dj=-1;dj<=1;dj++)for(let di=-1;di<=1;di++){const a=i+di,b=j+dj;if(a<0||b<0||a>=nx||b>=ny)continue;const n=b*nx+a;if(free[n]&&!reach[n]){reach[n]=1;q.push(n)}}}return reach}
function circNear(G,reach,P,lim){const{x0,y0,nx,st}=G;for(let k=0;k<reach.length;k++){if(!reach[k])continue;const i=k%nx,j=(k-i)/nx;if(ptPolyDist(x0+i*st,y0+j*st,P)<=lim)return true}return false}
function doorPts(r,G){const W=G.W;return r.ops.filter(o=>(o.type==='porte'||o.type==='porte-fenetre')&&W[o.wall]).map(o=>{const w=W[o.wall],m=(+o.offset||0)+(+o.width||0)/2,k=G.R+G.st;return{o,x:w.A[0]+w.ux*m+w.nx*k,y:w.A[1]+w.uy*m+w.ny*k,rad:Math.max(G.st*2,(+o.width||0)/2)}})}
function circRun(r,items,skip){const G=circGrid(r,items,skip);if(!G)return null;const D=doorPts(r,G);D.forEach(d=>d.seed=circSeed(G,d.x,d.y,d.rad));
  const src=D.find(d=>d.o.type==='porte'&&d.seed>=0)||D.find(d=>d.seed>=0);const reach=src?circFlood(G,src.seed):new Uint8Array(G.nx*G.ny);
  const lim=G.R+G.st*1.5,tgt=items.filter(o=>o.id!==skip).map(o=>{const dep=ouvDep(o),P=o.ouv&&OUV[o.ouv]?frontPoly(o,dep):corners(o);return{o,ok:!!src&&circNear(G,reach,P,lim)}});
  const win=r.ops.filter(o=>o.type==='fenetre'&&G.W[o.wall]).map(o=>{const w=G.W[o.wall],a=+o.offset||0,b2=a+(+o.width||0),A=[w.A[0]+w.ux*a,w.A[1]+w.uy*a],B=[w.A[0]+w.ux*b2,w.A[1]+w.uy*b2];let ok=false;if(src){const{x0,y0,nx,st}=G;for(let k=0;k<reach.length&&!ok;k++){if(!reach[k])continue;const i=k%nx,j=(k-i)/nx;if(dSeg(x0+i*st,y0+j*st,A[0],A[1],B[0],B[1])<=G.R+60)ok=true}}return{o,ok}});
  return{G,D,src,reach,tgt,win,doorsOk:D.map(d=>d.seed>=0&&!!reach[d.seed])}}
let circMemo={k:'',v:null};
function circulation(r,items=r.items){const key=JSON.stringify([r.walls,r.ops,r.pentes,r.height,items.map(i=>[i.id,i.x,i.y,i.w,i.d,i.rot,i.ouv,i.clr,i.forme,i.lw,i.ld,i.lc]),S.profile.passage]);if(circMemo.k===key)return circMemo.v;
  const C=circRun(r,items),out=[],min=+S.profile.passage||60;if(C&&C.D.length){
    const SK=new Map(),culprits=test=>{const ids=[];items.forEach(o=>{if(!SK.has(o.id))SK.set(o.id,circRun(r,items,o.id));const c2=SK.get(o.id);if(c2&&test(c2))ids.push(o.id)});return ids},nm=id=>nmOf((items.find(o=>o.id===id)||{}).name),hint=ids=>ids.length?$h` Déplace ${ids.map(nm).join($t(' ou '))} pour libérer le passage.`:'';
    C.D.forEach((d,i)=>{const lab=$h`la ${OPS[d.o.type][0].toLowerCase()} du mur ${L(d.o.wall)}`;
      if(d.seed<0){const ids=culprits(c2=>c2.D[i].seed>=0);out.push({lv:'e',ids,t:$h`On ne peut pas entrer par ${lab} : moins de ${min} cm de passage juste derrière.${hint(ids)}`})}
      else if(C.src&&d!==C.src&&!C.doorsOk[i]){const ids=culprits(c2=>c2.doorsOk[i]);out.push({lv:'e',ids,t:$h`Pas de passage de ${min} cm entre la ${OPS[C.src.o.type][0].toLowerCase()} du mur ${L(C.src.o.wall)} et ${lab}.${hint(ids)}`})}});
    if(C.src)C.tgt.forEach(({o,ok})=>{if(ok)return;const ids=culprits(c2=>{const t=c2.tgt.find(x=>x.o.id===o.id);return t&&t.ok});const op=o.ouv&&OUV[o.ouv];
      out.push({lv:op?'e':'w',ids:[o.id,...ids],t:op?$h`${nmOf(o.name)} : aucun passage de ${min} cm ne mène devant pour ouvrir ${OUVT[o.ouv]}.${hint(ids)}`:$h`${nmOf(o.name)} : aucun passage de ${min} cm ne mène jusqu'à ce meuble depuis la porte.${hint(ids)}`})});
    if(C.src)C.win.forEach(({o,ok},i)=>{if(ok)return;const ids=culprits(c2=>c2.win[i]&&c2.win[i].ok);out.push({lv:'w',ids,t:$h`On ne peut pas approcher la fenêtre du mur ${L(o.wall)} pour l'ouvrir : aucun passage de ${min} cm n'y mène.${hint(ids)}`})})}
  circMemo={k:key,v:{C,out}};return circMemo.v}
function circSVG(r,items){const v=circulation(r,items),C=v&&v.C;if(!C||!C.src)return'';const{G,reach}=C,{x0,y0,nx,ny,st}=G;let s='';
  for(let j=0;j<ny;j++){let i=0;while(i<nx){if(!reach[j*nx+i]){i++;continue}let e=i;while(e+1<nx&&reach[j*nx+e+1])e++;s+=`<rect x="${x0+(i-.5)*st}" y="${y0+(j-.5)*st}" width="${(e-i+1)*st}" height="${st}"/>`;i=e+1}}
  return $h`<g fill="#3a9a5b" fill-opacity=".22" pointer-events="none">${s}</g>`}
function issuesFor(r,it,items,Z,W,Pl){const out=[],c=corners(it),min=+S.profile.passage||60,nm=it.name||$t('Meuble');
  const outside=c.some(([x,y])=>!inPoly(x,y,Pl));if(outside)out.push({lv:'e',ids:[it.id],t:$h`${nm} dépasse des murs.`});
  if(+it.h>+r.height)out.push({lv:'e',ids:[it.id],t:$h`${nm} (${fmt(it.h)} cm) est plus haut que le plafond.`});
  Z.forEach(z=>{if(!overlap(c,z.poly))return;const o=z.o,t=o.type;
    if(t==='porte'||t==='porte-fenetre')out.push({lv:'e',ids:[it.id],t:$h`${nm} bloque l'ouverture de la ${OPS[t][0].toLowerCase()} (mur ${L(o.wall)}).`});
    else if(t==='fenetre'&&+it.h>(+o.sill||0)-2)out.push({lv:'w',ids:[it.id],t:$h`${nm} (${fmt(it.h)} cm de haut) masque la fenêtre du mur ${L(o.wall)}, dont l'allège est à ${fmt(o.sill)} cm.`});
    else if(t==='radiateur')out.push({lv:'w',ids:[it.id],t:$h`${nm} est collé au radiateur du mur ${L(o.wall)} : laisse 15 cm pour la chaleur.`})});
  if(!outside)W.forEach((w,i)=>{const d=Math.min(...c.map(([x,y])=>dSeg(x,y,w.A[0],w.A[1],w.B[0],w.B[1])));if(d>5&&d<min-.5)out.push({lv:'w',ids:[it.id],t:$h`${fmt(d)} cm entre ${nm} et le mur ${L(i)} : trop étroit pour passer (${min} cm). Colle-le au mur ou laisse ${min} cm.`})});
  items.forEach(o=>{if(o===it||o.id===it.id)return;const d=pdist(c,corners(o));if(d===0)out.push({lv:'e',ids:[it.id,o.id],t:$h`${nm} chevauche ${o.name}.`});else if(d>5&&d<min-.5)out.push({lv:'w',ids:[it.id,o.id],t:$h`Passage de ${fmt(d)} cm entre ${nm} et ${o.name} (${min} cm conseillés).`})});
  out.push(...openIssues(r,it,items,Z,Pl));
  return out}
function evaluate(r,items=r.items){const Z=zones(r),W=wallInfo(r),Pl=poly(r),seen=new Set(),out=[];
  items.forEach(it=>issuesFor(r,it,items,Z,W,Pl).forEach(x=>{if(x.ids.length>1){const k=[...x.ids].sort().join('|')+x.lv+(/ouverts en même temps|open at the same time/.test(x.t)?'o':'');if(seen.has(k))return;seen.add(k)}out.push(x)}));
  if(items.length){const blk=new Set(out.filter(x=>x.lv==='e'&&/empêche d'ouvrir|prevents opening/.test(x.t)).map(x=>x.ids[0]));out.push(...circulation(r,items).out.filter(x=>!(blk.has(x.ids[0])&&/ne mène devant|leads to the front/.test(x.t))))}return out}
function candidates(r,it,items){const W=wallInfo(r),Z=zones(r),Pl=poly(r),others=items.filter(o=>o.id!==it.id),res=[];
  W.forEach((w,wi)=>{if(w.len<20)return;const na=Math.atan2(w.ny,w.nx)*180/Math.PI;(it.ouv&&OUV[it.ouv]?[[+it.w,+it.d,na-90]]:[[+it.w,+it.d,na-90],[+it.d,+it.w,na]]).forEach(([along,deep,rot])=>{if(along>w.len)return;for(let t=along/2;t<=w.len-along/2+.1;t+=10){const x=Math.round(w.A[0]+w.ux*t+w.nx*(deep/2+1)),y=Math.round(w.A[1]+w.uy*t+w.ny*(deep/2+1)),rr=((Math.round(rot)%360)+360)%360,c={...it,x,y,rot:rr},is=issuesFor(r,c,[...others,c],Z,W,Pl),e=is.filter(i=>i.lv==='e').length,wn=is.length-e;res.push({x,y,rot:rr,e,wn,wi,score:e*100+wn*10+Math.abs(t-w.len/2)/w.len})}})});
  res.sort((a,b)=>a.score-b.score);const top=[];for(const c of res){if(top.some(o=>Math.hypot(o.x-c.x,o.y-c.y)<45&&o.rot===c.rot))continue;top.push(c);if(top.length>=8)break}return{all:res,top}}
let SG=null,showCirc=false;
function suggest(id){const r=room(),it=r.items.find(o=>o.id===id);if(!it)return;if(!SG||SG.id!==id){SG={id,list:candidates(r,it,r.items).top,i:0}}else SG.i=(SG.i+1)%SG.list.length;const c=SG.list[SG.i];if(!c)return toast($t('Aucun emplacement trouvé le long des murs.'));
  Object.assign(it,{x:c.x,y:c.y,rot:c.rot});save();drawPlan();renderItems();toast($h`Emplacement ${SG.i+1}/${SG.list.length}, contre le mur ${L(c.wi)} : ${c.e?$h`${c.e} blocage${c.e>1?'s':''}`:c.wn?$h`${c.wn} gêne${c.wn>1?'s':''}`:$t('aucun problème')}. Touche encore pour le suivant.`)}

/* ---------- Test d'un meuble avant achat ---------- */
function fitTest(r,spec){const it={id:'probe',name:spec.name||$t('Meuble'),w:+spec.w,d:+spec.d,h:+spec.h||0,x:0,y:0,rot:0},C=candidates(r,it,r.items.filter(o=>!o.test)),msgs=[];
  const okW=[...new Set(C.all.filter(c=>!c.e&&!c.wn).map(c=>L(c.wi)))],softW=[...new Set(C.all.filter(c=>!c.e).map(c=>L(c.wi)))];
  const doors=r.ops.filter(o=>o.type==='porte'||o.type==='porte-fenetre');
  if(doors.length){const D=doors.reduce((a,b)=>+b.width>+a.width?b:a),dims=[it.w,it.d,it.h].filter(v=>v>0).sort((a,b)=>a-b),cw=(+D.width||0)-6,ch=(+D.height||0)-2,pass=dims[0]<=cw&&(dims[1]||0)<=ch;
    msgs.push({ok:pass,t:pass?$h`Passe par la porte (${fmt(cw)} × ${fmt(ch)} cm de passage utile)${dims[0]>cw-5?$t(', mais c\'est juste'):''}.`:$h`Ne passe pas par la porte la plus large (${fmt(cw)} × ${fmt(ch)} cm utiles) sans être démonté.`})}
  if(it.h>+r.height)msgs.push({ok:false,t:$h`Plus haut que le plafond (${fmt(r.height)} cm).`});
  const verdict=okW.length?{c:'k',t:$t('Il rentre'),s:$h`Sans aucun problème contre le${okW.length>1?$t('s murs'):$t(' mur')} ${okW.join(', ')}.`}:softW.length?{c:'w',t:$t('Il rentre, avec des compromis'),s:$h`Possible contre le${softW.length>1?$t('s murs'):$t(' mur')} ${softW.join(', ')}, mais un passage devient étroit ou une fenêtre est masquée.`}:{c:'e',t:$t('Il ne rentre pas sans gêner'),s:$t('Chaque emplacement bloque une porte ou chevauche un autre meuble. Essaie de déplacer un meuble existant.')};
  return{verdict,msgs,best:C.top[0]}}
function placeTest(spec,shopId){const r=room();r.items=r.items.filter(o=>!(o.test&&(!shopId||o.shop===shopId)));const sc=r.scens.find(x=>x.id===r.scen);sc.items=r.items;
  const it={id:uid(),inv:null,test:true,shop:shopId||null,name:spec.name||$t('Meuble testé'),w:+spec.w,d:+spec.d,h:+spec.h||75,x:0,y:0,rot:0},c=candidates(r,it,r.items).top[0];if(c)Object.assign(it,{x:c.x,y:c.y,rot:c.rot});else{const p=poly(r);it.x=Math.round(p.reduce((s,q)=>s+q[0],0)/p.length);it.y=Math.round(p.reduce((s,q)=>s+q[1],0)/p.length)}
  r.items.push(it);S.sel=it.id;SG=null;save();go('piece');S.view==='3d'?show3D():drawPlan();renderItems();$('#sheet').scrollIntoView({behavior:'smooth',block:'center'});toast($h`${it.name} posé en test (pointillés bleus). « Suggérer une place » pour d'autres emplacements.`)}
function renderFit(){const r=room(),F=S.fit||(S.fit={name:'',w:'',d:'',h:''}),ok=+F.w>0&&+F.d>0,R=ok?fitTest(r,F):null;
  $('#fitCard').innerHTML=$h`<h3>Ce meuble va-t-il rentrer ?</h3><p class="lead">Avant d'acheter : saisis ses dimensions, l'app cherche une place le long des murs et vérifie la porte d'entrée.</p>
  <label class="f">Nom<input data-b="fit.name" value="${esc(F.name)}" placeholder="ex. armoire 2 portes"></label>
  <div class="row3"><label class="f">Largeur<input type="number" inputmode="decimal" data-b="fit.w" value="${esc(F.w)}"></label><label class="f">Profondeur<input type="number" inputmode="decimal" data-b="fit.d" value="${esc(F.d)}"></label><label class="f">Hauteur<input type="number" inputmode="decimal" data-b="fit.h" value="${esc(F.h)}"></label></div>
  <div class="bar" style="margin:0"><button class="pri" data-fit>Tester</button>${ok?$h`<button data-fitplace>Voir sur le plan</button><button data-fitshop>Ajouter aux courses</button><button data-arf="fit">Voir en RA</button>`:''}</div>
  ${R?$h`<div class="res"><div class="big" style="color:var(--${R.verdict.c==='k'?'ok':'warn'})">${R.verdict.t}</div><p style="margin:6px 0 0">${R.verdict.s}</p>${R.msgs.map(m=>$h`<div class="msg ${m.ok?'k':'w'}">${esc(m.t)}</div>`).join('')}</div>`:''}`}

/* ---------- Scénarios ---------- */
function renderScen(){const r=room(),sc=r.scens.find(x=>x.id===r.scen);
  $('#scenCard').innerHTML=$h`<div class="head" style="margin:0 0 8px"><h3 style="margin:0">Scénarios d'agencement</h3><button class="ghost" data-cmpscen${r.scens.length<2?' disabled':''}>Comparer côte à côte</button></div>
  <div class="chips">${r.scens.map(x=>$h`<button class="chip ${x.id===r.scen?'on':''}" data-scen="${esc(x.id)}">${esc(x.name)}</button>`).join('')}<button class="chip" data-dupscen>＋ Copier celui-ci</button></div>
  <div class="row" style="margin-top:10px;align-items:end"><label class="f" style="margin:0">Nom du scénario actif<input data-b="scen.name" value="${esc(sc.name)}"></label><button data-move${r.scens.length<2?' disabled':''}>Plan de déménagement</button><button class="danger" data-delscen${r.scens.length<2?' disabled':''}>Supprimer ce scénario</button></div>
  <p class="note">Chaque scénario garde sa propre disposition des meubles ; les murs et ouvertures sont communs. Le plan de déménagement donne l'ordre pour passer de l'un à l'autre.</p>`}
function scenStats(r,items){const iss=evaluate(r,items),fl=Math.abs(area(poly(r))),used=items.reduce((s,it)=>s+Math.abs(area(corners(it))),0);return{e:iss.filter(i=>i.lv==='e').length,w:iss.filter(i=>i.lv==='w').length,free:fl?Math.max(0,100-used/fl*100):0,n:items.length}}
/* Coût d'un scénario : meubles gardés = 0 €, achats au prix de la liste de courses (sinon du catalogue). */
function scenCost(r,items){const L=[];let t=0,b=0,miss=0,keep=0;
  items.filter(it=>!it.test).forEach(it=>{const v=it.inv?S.inv.find(x=>x.id===it.inv):null,sh=it.shop?(r.shop||[]).find(x=>x.id===it.shop):null;
    if(v&&(v.status||'garder')==='garder'){keep++;return}
    const p=+(sh&&sh.price)||+(v&&v.price)||0,bo=!!(sh&&sh.bought);
    if(!p){miss++;L.push({n:it.name||$t('Meuble'),p:null,why:v||sh?$t('prix à saisir'):$t('pas au catalogue')});return}
    t+=p;if(bo)b+=p;L.push({n:it.name||$t('Meuble'),p,bo})});
  return{t,b,miss,keep,L}}
let CMPSEL=[];
function cmpIds(r){const ok=CMPSEL.filter(id=>r.scens.some(x=>x.id===id));if(ok.length)return ok;const a=[r.scen,...r.scens.map(x=>x.id).filter(id=>id!==r.scen)].slice(0,3);return a}
function compareScen(){const r=room(),ids=cmpIds(r);CMPSEL=ids;const B=+S.profile.budget||0,sel=r.scens.filter(x=>ids.includes(x.id)),C=new Map(sel.map(x=>[x.id,scenCost(r,x.items)]));
  let sum='';if(sel.length>1){const o=[...sel].sort((a,b)=>C.get(a.id).t-C.get(b.id).t),lo=o[0],hi=o[o.length-1],d=C.get(hi.id).t-C.get(lo.id).t,inc=sel.some(x=>C.get(x.id).miss),fit=B?sel.filter(x=>C.get(x.id).t<=B):sel;
    sum=$h`<div class="msg ${inc?'w':'k'}" style="margin:0 0 12px">${d?$h`<strong>« ${esc(lo.name)} »</strong> est le moins cher : ${fmt(d)} € de moins que « ${esc(hi.name)} ».`:$t('Même coût pour les scénarios comparés.')}${B?` ${fit.length===sel.length?$t('Tous tiennent dans le budget.'):fit.length?$h`Dans le budget : ${fit.map(x=>$h`« ${esc(x.name)} »`).join(', ')}.`:$t('Aucun ne tient dans le budget.')}`:''}${inc?$t(' Attention, certains meubles n\'ont pas de prix : les totaux sont incomplets.'):''}</div>`}
  const pick=r.scens.length>2?$h`<p class="small" style="margin:0 0 4px">Scénarios à comparer (3 au maximum) :</p><div class="chips" style="margin-bottom:10px">${r.scens.map(x=>$h`<button class="chip ${ids.includes(x.id)?'on':''}" data-cmptog="${esc(x.id)}" aria-pressed="${ids.includes(x.id)}">${esc(x.name)}</button>`).join('')}</div>`:'';
  modal($h`<h3>Comparer les scénarios de « ${esc(r.name)} »</h3>${pick}${sum}<div class="cmp">${sel.map(x=>{const st=scenStats(r,x.items),c=C.get(x.id),over=B&&c.t>B,pb=B?Math.min(100,c.b/Math.max(B,c.t)*100):0,pt=B?Math.min(100,(c.t-c.b)/Math.max(B,c.t)*100):0;
    return $h`<div><div class="sheet">${planSVG(r,{items:x.items})}</div><h3 style="margin:8px 0 2px">${esc(x.name)}${x.id===r.scen?$h` <span class="small">(actif)</span>`:''}</h3><p class="small" style="margin:0 0 6px">${st.n} meubles · ${fmt(st.free)} % du sol libre · <span style="color:var(--${st.e?'warn':'ok'})">${st.e} blocage${st.e>1?'s':''}</span> · ${st.w} gêne${st.w>1?'s':''}</p>
    <div class="cost"><div class="small">Coût total${c.miss?$t(' (incomplet)'):''}</div><div class="big" style="color:var(--${over?'warn':'ink'})">${fmt(c.t)} €</div>
    ${B?$h`<div class="small" style="color:var(--${over?'warn':'ok'})">${over?$h`Dépasse le budget de ${fmt(c.t-B)} €`:$h`Reste ${fmt(B-c.t)} € sur ${fmt(B)} €`}</div><div class="meter" role="img" aria-label="Coût ${fmt(c.t)} €, budget ${fmt(B)} €" style="margin:6px 0"><i style="width:${pb}%;background:var(--ok)"></i><i style="width:${pt}%;background:var(--${over?'warn':'acc'})"></i></div>`:$h`<div class="small">Pas de budget renseigné (onglet Style).</div>`}
    <p class="small" style="margin:4px 0">${c.keep} meuble${c.keep>1?'s':''} gardé${c.keep>1?'s':''} (0 €)${c.b?$h` · dont ${fmt(c.b)} € déjà acheté`:''}${c.miss?$h` · <span style="color:var(--warn)">${c.miss} sans prix</span>`:''}</p>
    ${c.L.length?$h`<details><summary class="small">Détail des achats (${c.L.length})</summary><ul class="small" style="margin:4px 0 0;padding-left:18px">${c.L.map(l=>$h`<li>${esc(l.n)} : ${l.p==null?$h`<span style="color:var(--warn)">${l.why}</span>`:$h`${fmt(l.p)} €${l.bo?$t(' (acheté)'):''}`}</li>`).join('')}</ul></details>`:$h`<p class="small" style="margin:0">Aucun achat : uniquement des meubles gardés.</p>`}</div>
    ${x.id===r.scen?'':$h`<button data-scen="${esc(x.id)}" data-close>Activer</button>`}</div>`}).join('')}</div><p class="small">Prix pris dans la liste de courses, sinon dans le catalogue. Les meubles « à garder » comptent 0 €, ceux en test ne sont pas comptés.</p><div class="bar"><button data-close>Fermer</button></div>`,true)}

/* ---------- Liste de courses ---------- */
function shopTot(r){const t=(r.shop||[]).reduce((s,x)=>s+(+x.price||0)*(+x.qty||1),0),b=(r.shop||[]).filter(x=>x.bought).reduce((s,x)=>s+(+x.price||0)*(+x.qty||1),0);return{t,b}}
function renderShopTotals(){const r=room(),{t,b}=shopTot(r),B=+S.profile.budget||0,el=$('#shopTot');if(!el)return;const over=B&&t>B,pb=B?Math.min(100,b/Math.max(B,t)*100):0,pt=B?Math.min(100,(t-b)/Math.max(B,t)*100):0;
  el.innerHTML=$h`<div class="stat"><div><div class="small">Total prévu</div><div class="big" style="color:var(--${over?'warn':'ink'})">${fmt(t)} €</div></div><div><div class="small">Budget</div><div class="big">${fmt(B)} €</div></div><div><div class="small">${over?$t('Dépassement'):$t('Reste')}</div><div class="big" style="color:var(--${over?'warn':'ok'})">${fmt(Math.abs(B-t))} €</div></div></div>
  <div class="meter" role="img" aria-label="Déjà acheté ${fmt(b)} €, prévu ${fmt(t)} €, budget ${fmt(B)} €"><i style="width:${pb}%;background:var(--ok)"></i><i style="width:${pt}%;background:var(--${over?'warn':'acc'})"></i></div><p class="small" style="margin:6px 0 0">Vert : déjà acheté (${fmt(b)} €). ${over?$t('La barre pleine représente le total, au-delà du budget.'):$t('Bleu : reste à acheter. Gris : marge.')}</p>`}
function renderShop(){const r=room(),list=r.shop||[];
  $('#shopCard').innerHTML=$h`<h2>Liste de courses · ${esc(r.name)}</h2><p class="lead">Ce que tu envisages d'acheter, avec dimensions et prix. Chaque article peut être testé sur le plan.</p><div id="shopTot"></div>
  ${list.map(x=>{const placed=r.items.some(it=>it.shop===x.id),q=encodeURIComponent(`${x.name} ${+x.w?`${x.w}x${x.d} cm`:''}`.trim());return $h`<div class="item"><div class="top"><input type="checkbox" data-b="shop.${esc(x.id)}.bought" ${x.bought?'checked':''} aria-label="Acheté" style="width:24px;min-height:24px;flex:none"><input data-b="shop.${esc(x.id)}.name" value="${esc(x.name)}" aria-label="Article"><button class="ghost danger" data-delshop="${esc(x.id)}">Suppr.</button></div>
  <div class="row3"><label class="f">Largeur<input type="number" inputmode="decimal" data-b="shop.${esc(x.id)}.w" value="${esc(x.w)}"></label><label class="f">Profondeur<input type="number" inputmode="decimal" data-b="shop.${esc(x.id)}.d" value="${esc(x.d)}"></label><label class="f">Hauteur<input type="number" inputmode="decimal" data-b="shop.${esc(x.id)}.h" value="${esc(x.h)}"></label><label class="f">Prix cible (€)<input type="number" inputmode="decimal" data-b="shop.${esc(x.id)}.price" value="${esc(x.price)}"></label><label class="f">Quantité<input type="number" inputmode="numeric" data-b="shop.${esc(x.id)}.qty" value="${esc(x.qty)}"></label><label class="f">Lien<input type="url" data-b="shop.${esc(x.id)}.url" value="${esc(x.url)}" placeholder="https://"></label></div>
  <div class="bar" style="margin:0">${+x.w&&+x.d?$h`<button data-shoptest="${esc(x.id)}">${placed?$t('Replacer sur le plan'):$t('Tester sur le plan')}</button><button data-arf="shop:${esc(x.id)}">Voir en RA</button>`:''}${/^https:\/\//.test(x.url||'')?$h`<a class="btn" href="${esc(x.url)}" target="_blank" rel="noopener">Ouvrir le lien</a>`:''}<a class="btn ghost" href="https://www.google.com/search?tbm=shop&q=${q}" target="_blank" rel="noopener">Chercher le prix</a></div></div>`}).join('')||$h`<p class="small">Liste vide pour l'instant.</p>`}
  <div class="bar"><button class="pri" data-addshop>＋ Ajouter un article</button><button data-dossier>Dossier projet (PDF)</button></div>
  <label class="f" style="margin-top:14px">Coller la liste donnée par Gemini (une ligne par article, avec dimensions et prix)<textarea id="shopPaste" placeholder="- Tapis en laine 160 x 230 cm : 180 €&#10;- Lampe de chevet céramique : 45 €"></textarea></label><button data-shopparse>Ajouter ces articles</button>`;
  renderShopTotals();renderPeint();renderSol();renderChantier()}
function parseShop(t){return t.split(/\n+/).map(l=>l.trim()).filter(l=>/\d\s*€|€\s*\d|\d+\s*eur/i.test(l)).map(l=>{const pm=[...l.matchAll(/(\d[\d\s .]*(?:,\d+)?)\s*(?:€|eur)/gi)].pop(),price=pm?Math.round(parseFloat(pm[1].replace(/[\s .]/g,'').replace(',','.'))):'',dm=l.match(/(\d{2,3})\s*[x×]\s*(\d{2,3})(?:\s*[x×]\s*(\d{2,3}))?/);let name=l.replace(/^[\s\-*•\d.)]+/,'').split(/\s[:–—-]\s|:|\(|\d{2,3}\s*[x×]/)[0].replace(/\*\*/g,'').trim().slice(0,70);return{id:uid(),name:name||$t('Article'),w:dm?+dm[1]:'',d:dm?+dm[2]:'',h:dm&&dm[3]?+dm[3]:'',price,qty:1,url:'',bought:false}})}

/* Budget global par poste, liste de courses de toutes les pièces
   et meubles du commerce (cotes réelles, modifiables) à poser sur le plan.
   Les fonctions de rendu existantes (renderShop, renderInv, renderItems, cleanState) sont enrobées. */
(()=>{
const POSTES=[['meubles',$t('Meubles'),38],['rangement',$t('Rangement'),12],['sol',$t('Sol'),12],['peinture',$t('Peinture et murs'),8],['eclairage',$t('Éclairage'),8],['elec',$t('Électricité'),4],['deco',$t('Textiles et déco'),12],['outils',$t('Outillage et fournitures'),3],['divers',$t('Divers'),3]];
const PN=Object.fromEntries(POSTES.map(p=>[p[0],p[1]]));
ENUMS.poste=['',...POSTES.map(p=>p[0])];
BOOLK.add('auto');BOOLK.add('sync');IDK.add('ref');

/* ---------- Postes ---------- */
const norm=s=>String(s||'').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g,'');
const RULES=[
  ['sol',/parquet|stratifi|vinyle|carrel|plinthe|sous-couche \(rouleau|mortier|joint carrelage|moquette|lino\b|jonc de mer|revetement de sol/],
  ['peinture',/peinture|sous-couche|enduit|rouleau|pinceau|bache|ruban de masquage|papier peint|lessive|reboucheur|primaire|toile de verre/],
  ['elec',/prise|interrupteur|cable|gaine|electricien|domino|wago|multiprise|rallonge|disjoncteur/],
  ['eclairage',/lampe|luminaire|suspension|applique|plafonnier|ampoule|spot|lampadaire|bandeau|\bled\b|guirlande|eclairage/],
  ['deco',/tapis|rideau|voilage|coussin|plaid|cadre|tableau|miroir|plante|vase|linge|housse|parure|couette|oreiller|drap|affiche|poster|bougie|tringle|store|textile|deco/],
  ['rangement',/etagere|tablette|crochet|boite|panier|patere|equerre|kallax|billy|caisson|rangement|bibliotheque|armoire|penderie|dressing|commode|pax\b|brimnes|vestiaire/],
  ['outils',/perceuse|cheville|\bvis\b|visserie|scotch|colle|niveau a bulle|metre ruban|escabeau|outil|foret|mastic|silicone/],
  ['meubles',/\blit\b|canape|table|chaise|fauteuil|bureau|banc|meuble|matelas|sommier|tabouret|pouf|chevet|buffet|console|convertible/]];
function guessPoste(x){const v=x.inv&&S.inv.find(z=>z.id===x.inv),t=norm($fr(`${x.name} ${v?v.cat||'':''}`));
  for(const[k,re]of RULES)if(re.test(t))return k;return x.inv||(+x.w>0&&+x.d>0)?'meubles':'divers'}
const posteOf=x=>x.poste&&PN[x.poste]?x.poste:guessPoste(x);
const B=()=>{if(!obj(S.budg))S.budg={sync:true,postes:{}};if(!obj(S.budg.postes))S.budg.postes={};return S.budg};

/* ---------- Courses qui suivent le plan ----------
   Chaque meuble du catalogue « à acheter » posé dans le scénario actif d'une pièce a sa ligne
   de courses (quantité = nombre posé). La ligne reprend nom et cotes du catalogue, et disparaît
   quand le meuble quitte le plan, sauf si elle est cochée « acheté ». Les lignes saisies à la main
   ne sont jamais touchées. */
function syncRoom(r){if(B().sync===false||!r||!Array.isArray(r.items))return false;r.shop=r.shop||[];
  const cnt=new Map();r.items.forEach(it=>{if(!it.inv||it.test||it.prop)return;const v=S.inv.find(z=>z.id===it.inv);if(v&&v.status==='acheter')cnt.set(v.id,(cnt.get(v.id)||0)+1)});
  let ch=false;
  cnt.forEach((n,id)=>{const v=S.inv.find(z=>z.id===id),s=r.shop.find(x=>x.inv===id);
    if(!s){r.shop.push({id:uid(),inv:id,auto:true,name:v.name||$t('Meuble'),w:v.w,d:v.d,h:v.h,price:v.price||'',qty:n,url:v.url||'',bought:false});ch=true;return}
    if(!s.auto)return;
    const want={name:v.name||$t('Meuble'),w:v.w,d:v.d,h:v.h,qty:s.bought?Math.max(+s.qty||1,n):n};
    if((s.price===''||s.price==null)&&+v.price>0)want.price=v.price;if(!s.url&&v.url)want.url=v.url;
    for(const k in want)if(s[k]!==want[k]){s[k]=want[k];ch=true}});
  const keep=r.shop.filter(x=>!(x.auto&&!x.bought&&!cnt.has(x.inv)));if(keep.length!==r.shop.length){r.shop=keep;ch=true}
  return ch}
function syncAll(){if(!S)return false;let ch=false;S.rooms.forEach(r=>{if(syncRoom(r))ch=true});return ch}

/* ---------- Totaux ---------- */
function lines(){const L=[];S.rooms.forEach(r=>(r.shop||[]).forEach(x=>L.push({r,x,p:posteOf(x),q:Math.max(1,+x.qty||1),u:+x.price||0})));return L}
function totals(){const L=lines(),by={};POSTES.forEach(([k])=>by[k]={t:0,b:0,n:0,miss:0});const rooms=new Map();let t=0,b=0,miss=0;
  L.forEach(l=>{const s=l.u*l.q,o=by[l.p];o.t+=s;o.n++;if(l.x.bought){o.b+=s;b+=s}if(!l.u){o.miss++;miss++}t+=s;rooms.set(l.r,(rooms.get(l.r)||0)+s)});
  const P=B().postes,alloc=POSTES.reduce((a,[k])=>a+(+P[k]||0),0);return{L,by,t,b,miss,rooms,alloc,total:+S.profile.budget||0}}

const bar=(b,t,cap)=>{const m=Math.max(cap,t)||1,over=cap&&t>cap;return`<div class="meter" style="height:10px;margin:4px 0 0"><i style="width:${Math.min(100,b/m*100)}%;background:var(--ok)"></i><i style="width:${Math.min(100,(t-b)/m*100)}%;background:var(--${over?'warn':'acc'})"></i></div>`};
function renderBG(){const el=$('#bgCard');if(!el||!S)return;const T=totals(),P=B().postes,Bt=T.total||T.alloc,over=Bt&&T.t>Bt;
  const rows=POSTES.map(([k,n])=>{const o=T.by[k],cap=+P[k]||0,ov=cap&&o.t>cap;if(!o.n&&!cap)return'';
    return $h`<tr><td style="padding:6px 6px 6px 0"><strong>${n}</strong>${o.miss?$h`<div class="small">${o.miss} sans prix</div>`:''}${cap||o.t?bar(o.b,o.t,cap):''}</td>
    <td style="width:92px"><input type="number" inputmode="numeric" min="0" data-bgp="${k}" value="${esc(P[k]??'')}" aria-label="Budget ${esc(n)} (€)" placeholder="—" style="width:100%"></td>
    <td style="text-align:right;white-space:nowrap;padding-left:6px">${fmt(o.t)} €<div class="small" style="color:var(--${ov?'warn':'ok'})">${cap?ov?`+${fmt(o.t-cap)} €`:$h`reste ${fmt(cap-o.t)} €`:o.b?$h`${fmt(o.b)} € payés`:''}</div></td></tr>`}).join('');
  const empty=POSTES.filter(([k])=>!T.by[k].n&&!(+P[k]));
  el.innerHTML=$h`<h2>Budget global · toutes les pièces</h2><p class="lead">Le budget du projet réparti par poste, face aux courses de toutes les pièces (prix × quantité). Les postes se devinent d'après le nom de l'article ; tu peux les changer sur chaque ligne.</p>
  <div class="row" style="align-items:end"><label class="f">Budget total du projet (€)<input type="number" inputmode="numeric" data-b="profile.budget" data-bgtot value="${esc(S.profile.budget)}"></label><button data-bgsplit>Répartir par poste</button></div>
  <div class="stat"><div><div class="small">Prévu</div><div class="big" style="color:var(--${over?'warn':'ink'})">${fmt(T.t)} €</div></div><div><div class="small">Déjà payé</div><div class="big" style="color:var(--ok)">${fmt(T.b)} €</div></div><div><div class="small">${over?$t('Dépassement'):$t('Reste')}</div><div class="big" style="color:var(--${over?'warn':'ok'})">${fmt(Math.abs(Bt-T.t))} €</div></div></div>
  ${bar(T.b,T.t,Bt)}
  ${T.rooms.size>1||S.rooms.length>1?$h`<p class="small" style="margin:8px 0 0">Par pièce : ${S.rooms.map(r=>`${esc($t(r.name))} ${fmt(T.rooms.get(r)||0)} €`).join(' · ')}</p>`:''}
  <table style="margin-top:12px"><thead><tr><th style="text-align:left">Poste</th><th style="text-align:left">Budget</th><th style="text-align:right">Prévu</th></tr></thead><tbody>${rows||$h`<tr><td colspan="3" class="small">Aucun article pour l'instant.</td></tr>`}</tbody></table>
  ${empty.length?$h`<label class="f" style="margin-top:8px">Ajouter un budget pour<select data-bgadd><option value="">Choisir un poste…</option>${empty.map(([k,n])=>$h`<option value="${k}">${n}</option>`).join('')}</select></label>`:''}
  ${T.alloc&&T.total&&Math.abs(T.alloc-T.total)>=1?$h`<div class="msg w">Les postes totalisent ${fmt(T.alloc)} € pour un budget de ${fmt(T.total)} € (${T.alloc>T.total?$h`${fmt(T.alloc-T.total)} € de trop`:$h`${fmt(T.total-T.alloc)} € non répartis`}).</div>`:''}
  ${T.miss?$h`<div class="msg w">${T.miss} article${T.miss>1?'s':''} sans prix : le total est incomplet.</div>`:''}
  <label class="small" style="display:flex;gap:8px;align-items:center;margin-top:12px"><input type="checkbox" data-bgsync ${B().sync!==false?'checked':''} style="width:22px;min-height:22px">Ajouter tout seul aux courses les meubles « à acheter » posés sur les plans (et les retirer quand ils en sortent)</label>`;
  renderAll()}

/* ---------- Liste de courses complète ---------- */
let LEFT=false;
function renderAll(){const el=$('#allShopCard');if(!el||!S)return;const T=totals(),L=T.L.filter(l=>!LEFT||!l.x.bought),nb=T.L.filter(l=>l.x.bought).length;
  const grp=POSTES.map(([k,n])=>{const g=L.filter(l=>l.p===k);if(!g.length)return'';const s=g.reduce((a,l)=>a+l.u*l.q,0);
    return $h`<h3 style="margin:14px 0 6px">${n} <span class="small">· ${fmt(s)} €</span></h3>${g.map(l=>{const x=l.x,id=`${esc(l.r.id)}:${esc(x.id)}`;
      return $h`<div style="display:flex;gap:10px;align-items:flex-start;padding:6px 0;border-top:1px solid var(--line)"><input type="checkbox" data-bgbuy="${id}" ${x.bought?'checked':''} aria-label="Acheté : ${esc(x.name||$t('Article'))}" style="width:22px;min-height:22px;flex:none;margin-top:2px">
      <div style="flex:1;min-width:0"><div style="${x.bought?'text-decoration:line-through;opacity:.6':''}">${esc(x.name||$t('Article'))}${l.q>1?$h` × ${l.q}`:''}</div><div class="small">${esc(l.r.name)}${+x.w&&+x.d?$h` · ${fmt(+x.w)} × ${fmt(+x.d)}${+x.h?$h` × ${fmt(+x.h)}`:''} cm`:''}${x.store?$h` · ${esc(x.store)}`:''}${x.auto?$t(' · suit le plan'):''}${/^https:\/\//.test(x.url||'')?$h` · <a href="${esc(x.url)}" target="_blank" rel="noopener">lien</a>`:''}</div></div>
      <div style="text-align:right;white-space:nowrap">${l.u?`${fmt(l.u*l.q)} €`:$h`<span class="small" style="color:var(--warn)">prix ?</span>`}${l.q>1&&l.u?$h`<div class="small">${fmt(l.u)} € l'unité</div>`:''}</div></div>`}).join('')}`}).join('');
  el.innerHTML=$h`<h2>Liste de courses complète</h2><p class="lead">Tous les articles de toutes les pièces, rangés par poste. Coche ce qui est acheté ; les détails se modifient dans la liste de la pièce, plus bas.</p>
  <div class="chips"><button class="chip ${LEFT?'':'on'}" data-bgleft="0">Tout (${T.L.length})</button><button class="chip ${LEFT?'on':''}" data-bgleft="1">Reste à acheter (${T.L.length-nb})</button></div>
  ${grp||$h`<p class="small">${LEFT&&T.L.length?$t('Tout est acheté.'):$t('Liste vide pour l\'instant.')}</p>`}
  <div class="bar"><button data-bgcopy>Copier la liste</button><button data-bgcsv>Exporter (tableur)</button></div>`}
function listText(){const T=totals();return[$t('Liste de courses'),...POSTES.flatMap(([k,n])=>{const g=T.L.filter(l=>l.p===k&&!l.x.bought);return g.length?['',$t(n).toUpperCase(),...g.map(l=>$h`☐ ${l.x.name||$t('Article')}${l.q>1?$h` × ${l.q}`:''} (${l.r.name}${l.x.store?`, ${l.x.store}`:''})${+l.x.w&&+l.x.d?$h` ${fmt(+l.x.w)}×${fmt(+l.x.d)}${+l.x.h?`×${fmt(+l.x.h)}`:''} cm`:''}${l.u?$h` : ${fmt(l.u*l.q)} €`:''}${/^https:\/\//.test(l.x.url||'')?` ${l.x.url}`:''}`)]:[]}),'',$h`Reste à acheter : ${fmt(T.t-T.b)} € (prévu ${fmt(T.t)} €, budget ${fmt(T.total||T.alloc)} €)`].join('\n')}
// Un texte qui commence par = + - @ serait lu comme une formule par le tableur : une apostrophe le garde en texte.
function listCSV(){const q=v=>`"${(typeof v==='string'&&/^\s*[=+\-@]/.test(v)&&!Number.isFinite(+v.replace(',','.'))?"'"+v:String(v??'')).replace(/"/g,'""')}"`;return'﻿'+[[$t('Poste'),$t('Pièce'),$t('Article'),$t('Magasin'),$t('Largeur (cm)'),$t('Profondeur (cm)'),$t('Hauteur (cm)'),$t('Quantité'),$t('Prix unitaire (€)'),$t('Total (€)'),$t('Acheté'),$t('Lien')],
  ...totals().L.map(l=>[PN[l.p],l.r.name,l.x.name,l.x.store||'',l.x.w,l.x.d,l.x.h,l.q,l.u||'',l.u?l.u*l.q:'',l.x.bought?'oui':'non',l.x.url||''])].map(r=>r.map(q).join(';')).join('\r\n')}

/* Sélecteur de poste et repère « suit le plan » sur chaque ligne de la liste de la pièce. */
function decorateShop(){const r=room();$$('#shopCard .item').forEach(it=>{const cb=it.querySelector('[data-b$=".bought"]');if(!cb)return;const id=cb.dataset.b.split('.')[1],x=(r.shop||[]).find(s=>s.id===id),g=it.querySelector('.row3');if(!x||!g||g.querySelector('[data-bgposte]'))return;
  const lb=document.createElement('label');lb.className='f';lb.innerHTML=$h`Poste<select data-b="shop.${esc(id)}.poste" data-bgposte><option value="">Auto : ${esc(PN[guessPoste(x)])}</option>${POSTES.map(([k,n])=>$h`<option value="${k}"${x.poste===k?' selected':''}>${n}</option>`).join('')}</select>`;g.appendChild(lb);
  if(x.auto){const s=document.createElement('span');s.className='small';s.textContent=$t('suit le plan');s.title=$t('Ligne tenue à jour depuis le plan : nom et cotes viennent du catalogue');it.querySelector('.top').insertBefore(s,it.querySelector('.top .danger'))}})}

/* ---------- Meubles du commerce ----------
   Cotes hors tout des fiches produit (largeur × profondeur × hauteur, en cm ; pour un lit,
   largeur × longueur). Prix indicatifs. Tout est modifiable : la liste devient alors la tienne. */
const CATS={lit:$t('Lits'),canape:$t('Canapés et fauteuils'),rangement:$t('Rangement'),commode:$t('Commodes et chevets'),table:$t('Tables et bureaux'),assise:$t('Chaises'),basse:$t('Tables basses et meubles TV'),textile:$t('Matelas et tapis')};
const R=(id,brand,name,cat,w,d,h,price,ouv,note)=>({id,brand,name,cat,w,d,h,price,ouv:ouv||'',note:note||''});
const REF=[
  R('ikea-malm-140','IKEA',$t('MALM cadre de lit haut 140 × 200'),'lit',156,209,100,179,'',$t('Sommier à lattes et matelas en plus')),
  R('ikea-malm-160','IKEA',$t('MALM cadre de lit haut 160 × 200'),'lit',176,209,100,199,'',$t('Sommier à lattes et matelas en plus')),
  R('ikea-hemnes-jour','IKEA',$t('HEMNES lit de jour 3 tiroirs'),'lit',211,88,83,399,'tiroirs',$t('Se déplie en lit double : 168 cm de profondeur ouvert')),
  R('ikea-friheten','IKEA',$t('FRIHETEN canapé d\'angle convertible'),'canape',230,151,66,549,'',$t('Rangement sous l\'assise ; couchage 140 × 204')),
  R('ikea-klippan','IKEA',$t('KLIPPAN canapé 2 places'),'canape',180,88,66,249),
  R('ikea-kivik-3','IKEA',$t('KIVIK canapé 3 places'),'canape',228,95,83,599),
  R('ikea-ektorp-3','IKEA',$t('EKTORP canapé 3 places'),'canape',218,88,88,499),
  R('ikea-poang','IKEA',$t('POÄNG fauteuil'),'canape',68,82,100,99),
  R('ikea-strandmon','IKEA',$t('STRANDMON fauteuil à oreilles'),'canape',82,96,101,279),
  R('ikea-kallax-2x2','IKEA',$t('KALLAX étagère 2 × 2'),'rangement',77,39,77,49),
  R('ikea-kallax-1x4','IKEA',$t('KALLAX étagère 1 × 4'),'rangement',42,39,147,49),
  R('ikea-kallax-2x4','IKEA',$t('KALLAX étagère 2 × 4'),'rangement',77,39,147,79,'',$t('Peut aussi se poser à plat (147 × 39 × 77)')),
  R('ikea-kallax-4x4','IKEA',$t('KALLAX étagère 4 × 4'),'rangement',147,39,147,139),
  R('ikea-billy-80','IKEA',$t('BILLY bibliothèque 80 cm'),'rangement',80,28,202,69),
  R('ikea-billy-40','IKEA',$t('BILLY bibliothèque 40 cm'),'rangement',40,28,202,49),
  R('ikea-brimnes-armoire','IKEA',$t('BRIMNES armoire 2 portes'),'rangement',78,50,190,169,'battantes'),
  R('ikea-pax-100','IKEA',$t('PAX armoire 100 cm, portes battantes'),'rangement',100,58,201,299,'battantes',$t('Hauteur 236 cm aussi proposée')),
  R('ikea-pax-150-coul','IKEA',$t('PAX armoire 150 cm, portes coulissantes'),'rangement',150,66,236,599,'coulissantes',$t('Les portes coulissantes ajoutent de la profondeur')),
  R('ikea-malm-6','IKEA',$t('MALM commode 6 tiroirs'),'commode',160,48,78,249,'tiroirs',$t('À fixer au mur')),
  R('ikea-malm-3','IKEA',$t('MALM commode 3 tiroirs'),'commode',80,48,78,99,'tiroirs',$t('À fixer au mur')),
  R('ikea-malm-chevet','IKEA',$t('MALM chevet 2 tiroirs'),'commode',40,48,55,59,'tiroirs'),
  R('ikea-hemnes-8','IKEA',$t('HEMNES commode 8 tiroirs'),'commode',160,50,96,349,'tiroirs',$t('À fixer au mur')),
  R('ikea-hemnes-chevet','IKEA',$t('HEMNES table de chevet'),'commode',46,35,70,79,'tiroirs'),
  R('ikea-alex','IKEA',$t('ALEX caisson à tiroirs'),'commode',36,58,70,89,'tiroirs'),
  R('ikea-micke','IKEA',$t('MICKE bureau'),'table',105,50,75,79),
  R('ikea-melltorp','IKEA',$t('MELLTORP table'),'table',125,75,74,89),
  R('ikea-norden','IKEA',$t('NORDEN table à rabats'),'table',152,80,74,229,'',$t('Fermée : 26 cm ; un rabat : 89 cm')),
  R('ikea-adde','IKEA',$t('ADDE chaise'),'assise',39,47,77,15),
  R('ikea-lack-basse','IKEA',$t('LACK table basse'),'basse',90,55,45,29),
  R('ikea-lack-appoint','IKEA',$t('LACK table d\'appoint'),'basse',55,55,45,12),
  R('ikea-besta-tv','IKEA',$t('BESTÅ banc TV'),'basse',180,42,39,129),
  R('gen-matelas-140',$t('Standard'),$t('Matelas 140 × 200'),'textile',140,200,22,''),
  R('gen-matelas-160',$t('Standard'),$t('Matelas 160 × 200'),'textile',160,200,22,''),
  R('gen-tapis-160',$t('Standard'),$t('Tapis 160 × 230'),'textile',160,230,1,''),
  R('gen-tapis-200',$t('Standard'),$t('Tapis 200 × 290'),'textile',200,290,1,'')];
const refs=()=>Array.isArray(S.refs)?S.refs:REF;
const mine=()=>{if(!Array.isArray(S.refs))S.refs=REF.map(x=>({...x}));return S.refs};
let RQ='',RC='',REDIT=null;
function openRef(){RQ="";RC="";REDIT=null;modal($h`<h3>Meubles du commerce</h3><p class="small">Cotes hors tout (largeur × profondeur × hauteur, en cm ; pour un lit, largeur × longueur). Prix indicatifs : vérifie cotes et prix sur la fiche produit avant d'acheter, les gammes changent. Tout se modifie, et tu peux ajouter tes propres références.</p>
  <input id="refQ" type="search" placeholder="Rechercher (KALLAX, canapé, 160…)" value="${esc(RQ)}" style="width:100%;margin:6px 0 10px" aria-label="Rechercher un meuble">
  <div class="chips" id="refCats" style="margin-bottom:10px"></div><div id="refList"></div>
  <div class="bar"><button data-refadd>＋ Ajouter une référence</button>${Array.isArray(S.refs)?$h`<button class="ghost" data-refreset>Rétablir la liste d'origine</button>`:''}<button data-close>Fermer</button></div>`,true);
  renderRefList()}
function renderRefList(){const el=$('#refList');if(!el)return;const q=norm(RQ).split(/\s+/).filter(Boolean),r=room(),L=refs().filter(x=>{const t=norm(`${x.brand} ${x.name} ${$t(x.name)} ${CATS[x.cat]||''} ${x.note} ${$t(x.note)} ${x.w}x${x.d}`);return(!RC||x.cat===RC)&&q.every(w=>t.includes(w))});
  $('#refCats').innerHTML=[['',$t('Tout')],...Object.entries(CATS)].map(([k,t])=>$h`<button class="chip ${RC===k?'on':''}" data-refc="${k}">${t}</button>`).join('');
  el.innerHTML=L.map(x=>{const id=esc(x.id),inv=S.inv.find(v=>v.ref===x.id);
    if(REDIT===x.id)return $h`<div class="item"><div class="row"><label class="f">Nom<input data-refb="${id}.name" value="${esc(x.name)}"></label><label class="f">Marque<input data-refb="${id}.brand" value="${esc(x.brand)}"></label></div>
      <div class="row3"><label class="f">Largeur<input type="number" inputmode="decimal" data-refb="${id}.w" value="${esc(x.w)}"></label><label class="f">Profondeur<input type="number" inputmode="decimal" data-refb="${id}.d" value="${esc(x.d)}"></label><label class="f">Hauteur<input type="number" inputmode="decimal" data-refb="${id}.h" value="${esc(x.h)}"></label><label class="f">Prix (€)<input type="number" inputmode="decimal" data-refb="${id}.price" value="${esc(x.price)}"></label><label class="f">Catégorie<select data-refb="${id}.cat">${Object.entries(CATS).map(([k,t])=>$h`<option value="${k}"${x.cat===k?' selected':''}>${t}</option>`).join('')}</select></label><label class="f">Ouverture<select data-refb="${id}.ouv">${Object.entries(OUV).map(([k,t])=>$h`<option value="${k}"${x.ouv===k?' selected':''}>${t}</option>`).join('')}</select></label></div>
      <label class="f">Lien<input type="url" data-refb="${id}.url" value="${esc(x.url||'')}" placeholder="https://"></label><label class="f">Remarque<input data-refb="${id}.note" value="${esc(x.note||'')}"></label>
      <div class="bar" style="margin:0"><button class="pri" data-refedit="">Terminé</button><button class="ghost danger" data-refdel="${id}">Supprimer</button></div></div>`;
    const link=/^https:\/\//.test(x.url||'')?x.url:x.brand==='IKEA'?`https://www.ikea.com/fr/fr/search/?q=${encodeURIComponent(x.name.split(' ')[0])}`:`https://www.google.com/search?tbm=shop&q=${encodeURIComponent(`${x.name} ${x.w}x${x.d}`)}`;
    return $h`<div class="item"><div class="top"><strong style="flex:1">${esc(x.name)}</strong><span class="small">${esc(x.brand)}</span></div>
    <div class="small">${fmt(+x.w||0)} × ${fmt(+x.d||0)} × ${fmt(+x.h||0)} cm${+x.price?$h` · ≈ ${fmt(+x.price)} €`:''}${x.ouv?$h` · ${esc(OUV[x.ouv].toLowerCase())}`:''}${x.note?$h`<br>${esc(x.note)}`:''}${inv?$h`<br>Déjà dans ton catalogue`:''}</div>
    <div class="bar" style="margin:8px 0 0"><button class="pri" data-refplace="${id}">Placer dans « ${esc(r.name)} »</button><button data-refcat="${id}"${inv?' disabled':''}>${inv?$t('Au catalogue ✓'):$t('Au catalogue')}</button><button class="ghost" data-refedit="${id}">Modifier</button><a class="btn ghost" href="${esc(link)}" target="_blank" rel="noopener">Fiche / prix</a></div></div>`}).join('')||$h`<p class="small">Aucun meuble ne correspond.</p>`}
function refToInv(x){let v=S.inv.find(z=>z.ref===x.id);if(v)return v;
  v={id:uid(),ref:x.id,name:x.name,w:+x.w||'',d:+x.d||'',h:+x.h||'',finish:x.note||'',photo:null,status:'acheter',cat:CATS[x.cat]||'',price:+x.price||'',url:/^https:\/\//.test(x.url||'')?x.url:'',ouv:x.ouv||''};S.inv.push(v);return v}

/* ---------- Branchements sur l'app ---------- */
const _rs=renderShop;renderShop=function(){if(S&&syncAll())save();_rs.apply(this,arguments);decorateShop();renderBG();decorateProducts()};
const _ri=renderInv;renderInv=function(){_ri.apply(this,arguments);const c=$('#invCard');if(c&&!c.querySelector('[data-refopen]')){const b=document.createElement('button');b.dataset.refopen='';b.textContent=$t('Meubles du commerce (cotes réelles)');b.style.marginLeft='8px';c.appendChild(b)}};
const _rit=renderItems;renderItems=function(){_rit.apply(this,arguments);const bar=$('#itemCard [data-detopen]');if(bar&&!$('#itemCard [data-refopen]')){const b=document.createElement('button');b.dataset.refopen='';b.textContent=$t('Meubles du commerce');bar.parentNode.appendChild(b)}};
const _cs=cleanState;cleanState=function(raw){const o=_cs.apply(this,arguments);if(!o)return o;
  const b=obj(o.budg)?o.budg:{},P=obj(b.postes)?b.postes:{};o.budg={sync:b.sync!==false,postes:Object.fromEntries(POSTES.map(([k])=>{const n=+P[k];return[k,P[k]!==''&&P[k]!=null&&Number.isFinite(n)&&n>=0?n:'']}))};
  if(o.refs!=null){o.refs=Array.isArray(o.refs)?o.refs.filter(x=>obj(x)&&typeof x.id==='string'&&/^[\w-]{1,64}$/.test(x.id)).slice(0,500).map(x=>({id:x.id,brand:String(x.brand??'').slice(0,60),name:String(x.name??$t('Meuble')).slice(0,120),cat:CATS[x.cat]?x.cat:'rangement',w:+x.w||'',d:+x.d||'',h:+x.h||'',price:+x.price||'',ouv:ENUMS.ouv.includes(x.ouv)?x.ouv:'',note:String(x.note??'').slice(0,200),url:/^https:\/\//.test(x.url||'')?String(x.url).slice(0,500):''})):undefined;if(!o.refs)delete o.refs}
  return o};

let bgT=null;const later=()=>{clearTimeout(bgT);bgT=setTimeout(renderBG,120)};
document.addEventListener('input',e=>{const el=e.target;if(!S||!el.dataset)return;
  if(el.dataset.b&&/^(shop|inv)\./.test(el.dataset.b))later();
  if(el.id==='refQ'){RQ=el.value;renderRefList()}
  if(el.dataset.refb){const[id,k]=el.dataset.refb.split('.'),x=mine().find(z=>z.id===id);if(!x)return;x[k]=['w','d','h','price'].includes(k)?(el.value===''?'':+el.value):el.value;save()}});
document.addEventListener('change',e=>{const el=e.target;if(!S||!el.dataset)return;const d=el.dataset;
  if(d.bgp){const old=B().postes[d.bgp];B().postes[d.bgp]=el.value===''?'':Math.max(0,+el.value||0);save();if(old!==B().postes[d.bgp])renderBG();return}
  if('bgtot' in d){renderBG();renderShopTotals();return}
  if(d.bgadd){B().postes[d.bgadd]=0;save();renderBG();const i=$(`[data-bgp="${d.bgadd}"]`);if(i){i.value='';i.focus()}return}
  if('bgsync' in d){B().sync=el.checked;save();renderShop();toast(el.checked?$t('Les courses suivent maintenant les plans'):$t('Les courses ne suivent plus les plans'));return}
  if(d.bgbuy){const[rid,sid]=d.bgbuy.split(':'),r=S.rooms.find(x=>x.id===rid),x=r&&(r.shop||[]).find(s=>s.id===sid);if(x){x.bought=el.checked;save();renderShop()}return}
  if(d.refb&&el.tagName==='SELECT')renderRefList()});
document.addEventListener('click',async e=>{const b=e.target.closest&&e.target.closest('button');if(!b||!S)return;const d=b.dataset;
  if('refopen' in d){openRef();return}
  if(d.refc!=null){RC=d.refc;renderRefList();return}
  if(d.refedit!=null){if(d.refedit)mine();REDIT=d.refedit||null;renderRefList();return}
  if('refadd' in d){const x={id:'mien-'+uid(),brand:'',name:'Mon meuble',cat:RC||'rangement',w:80,d:40,h:75,price:'',ouv:'',note:'',url:''};mine().unshift(x);REDIT=x.id;RQ='';const q=$('#refQ');if(q)q.value='';save();renderRefList();return}
  if(d.refdel){const L=mine(),i=L.findIndex(z=>z.id===d.refdel);if(i<0)return;const [x]=L.splice(i,1);REDIT=null;save();renderRefList();toast($h`${x.name} retiré de la liste`,()=>{L.splice(i,0,x);save();renderRefList()});return}
  if('refreset' in d){const old=S.refs;delete S.refs;REDIT=null;save();$('#modal').style.display='none';openRef();toast($t('Liste d\'origine rétablie'),()=>{S.refs=old;save();$('#modal').style.display='none';openRef()});return}
  if(d.refcat){const x=refs().find(z=>z.id===d.refcat);if(!x)return;refToInv(x);save();renderInv();renderItems();renderRefList();toast($h`${x.name} ajouté au catalogue, à acheter`);return}
  if(d.refplace){const x=refs().find(z=>z.id===d.refplace);if(!x)return;const v=refToInv(x);$('#modal').style.display='none';renderInv();placeInv(v.id);return}
  if('bgsplit' in d){const tot=+S.profile.budget||0;if(!tot)return toast($t('Saisis d\'abord le budget total du projet.'));const old={...B().postes};let s=0;POSTES.forEach(([k,,pc],i)=>{const v=i===POSTES.length-1?tot-s:Math.round(tot*pc/100/10)*10;B().postes[k]=v;s+=v});save();renderBG();toast($t('Budget réparti par poste'),()=>{S.budg.postes=old;save();renderBG()});return}
  if(d.bgleft!=null){LEFT=d.bgleft==='1';renderAll();return}
  if('bgcopy' in d){toast(await copy(listText())?$t('Liste copiée'):$t('Copie impossible sur ce navigateur'));return}
  if('bgcsv' in d){const u=URL.createObjectURL(new Blob([listCSV()],{type:'text/csv;charset=utf-8'})),a=document.createElement('a');a.href=u;a.download='liste-de-courses.csv';document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(u),2000);return}});

/* ---------- Produits réels : magasin, vérification d'encombrement et impact sur le budget ----------
   Tout se calcule dans le téléphone. L'import d'un lien n'appelle aucun site : l'app lit l'adresse
   (magasin, nom, cotes parfois présentes dans l'adresse) et, si tu colles le texte ou le code de la
   fiche produit, y repère prix, cotes et marque. Rien n'est envoyé nulle part. */
const STORES={ikea:'IKEA','leroymerlin':$t('Leroy Merlin'),castorama:$t('Castorama'),conforama:$t('Conforama'),but:'BUT',maisonsdumonde:$t('Maisons du Monde'),alinea:$t('Alinéa'),fly:$t('Fly'),habitat:$t('Habitat'),darty:$t('Darty'),bricodepot:$t('Brico Dépôt'),'brico-depot':$t('Brico Dépôt'),manomano:$t('ManoMano'),amazon:$t('Amazon'),cdiscount:$t('Cdiscount'),lapeyre:$t('Lapeyre'),gifi:$t('Gifi'),action:$t('Action'),decathlon:$t('Decathlon'),laredoute:$t('La Redoute'),westwing:$t('Westwing'),leboncoin:$t('Leboncoin'),vinted:$t('Vinted'),ebay:'eBay',electrodepot:$t('Electro Dépôt'),boulanger:$t('Boulanger')};
function storeOf(url){try{const u=new URL(url);if(u.protocol!=='https:')return'';const p=u.hostname.replace(/^www\./,'').split('.'),dom=(p.length>2&&p.at(-2).length<=3?p.at(-3):p.at(-2))||'';return STORES[dom]||(dom?dom[0].toUpperCase()+dom.slice(1):'')}catch(e){return''}}
function nameFromUrl(url){try{const segs=new URL(url).pathname.split('/').map(s=>{try{return decodeURIComponent(s)}catch(e){return s}}).filter(s=>/[a-zA-Z]{3}/.test(s)&&!/^(fr|fr-fr|p|produit|produits|product|products|dp|catalogue|article|fiche)$/i.test(s));
  let s=(segs.sort((a,b)=>b.replace(/\d/g,'').length-a.replace(/\d/g,'').length)[0]||'').replace(/\.[a-z]{2,5}$/i,'').replace(/[-_+]+/g,' ').replace(/\s+(?:[a-z]{0,2})?\d{5,}.*$/i,'').replace(/\s+\d{6,}\b/g,'').trim();
  return s?s[0].toUpperCase()+s.slice(1):''}catch(e){return''}}
const toCm=(v,u)=>{v=parseFloat(String(v).replace(',','.'));if(!Number.isFinite(v))return'';u=(u||'cm').toLowerCase();const c=u==='mm'?v/10:u==='m'?v*100:v;return c>0&&c<1000?Math.round(c*10)/10:''};
function dimsFrom(t){const o={},tx=String(t||'').replace(/\s+/g,' '),G=(re)=>{const m=tx.match(re);return m?toCm(m[1],m[2]):''};
  const N='(\\d+(?:[.,]\\d+)?)',U='\\s*(mm|cm|m)?\\b';
  o.w=G(new RegExp(`largeur[^\\d]{0,24}${N}${U}`,'i'));o.d=G(new RegExp(`profondeur[^\\d]{0,24}${N}${U}`,'i'));o.h=G(new RegExp(`hauteur[^\\d]{0,24}${N}${U}`,'i'));
  const len=G(new RegExp(`longueur[^\\d]{0,24}${N}${U}`,'i'));if(!o.w&&len)o.w=len;else if(o.w&&!o.d&&len)o.d=len;
  if(!o.w||!o.d){const m=tx.match(/(\d+(?:[.,]\d+)?)\s*[x×]\s*(\d+(?:[.,]\d+)?)(?:\s*[x×]\s*(\d+(?:[.,]\d+)?))?\s*(mm|cm|m)\b/i);
    if(m){const a=[m[1],m[2],m[3]].filter(Boolean).map(v=>toCm(v,m[4]));if(!o.w)o.w=a[0];if(!o.d)o.d=a[1];if(!o.h&&a[2])o.h=a[2]}}
  return o}
function priceFrom(t){const tx=String(t||''),m=tx.match(/(\d[\d\s\u00a0.]{0,8}(?:[,.]\d{1,2})?)\s*(?:€|eur\b)/i)||tx.match(/€\s*(\d[\d\s\u00a0.]{0,8}(?:[,.]\d{1,2})?)/i);if(!m)return'';
  const n=parseFloat(m[1].replace(/[\s\u00a0]/g,'').replace(/\.(?=\d{3}\b)/g,'').replace(',','.'));return Number.isFinite(n)&&n>0&&n<1e6?Math.round(n*100)/100:''}
function ldProducts(t){const out=[],re=/<script[^>]*application\/ld\+json[^>]*>([\s\S]*?)<\/script>/gi;let m;
  const walk=v=>{if(Array.isArray(v))return v.forEach(walk);if(!v||typeof v!=='object')return;if(/product/i.test([].concat(v['@type']||'').join(' ')))out.push(v);if(v['@graph'])walk(v['@graph'])};
  while((m=re.exec(t||''))&&out.length<5){try{walk(JSON.parse(m[1]))}catch(e){}}return out}
function meta(t,k){const m=String(t||'').match(new RegExp($h`<meta[^>]+(?:property|name)=["']${k}["'][^>]*content=["']([^"']*)["']`,'i'))||String(t||'').match(new RegExp($h`<meta[^>]+content=["']([^"']*)["'][^>]*(?:property|name)=["']${k}["']`,'i'));return m?m[1].replace(/&amp;/g,'&').replace(/&quot;/g,'"').replace(/&#39;/g,"'"):''}
/* Lit une adresse et, facultativement, le texte ou le code collé de la fiche produit. */
function parseProduct(url,text){url=String(url||'').trim();const t=String(text||''),found=[],P={url:'',store:'',name:'',price:'',w:'',d:'',h:''};
  if(url){if(!/^https:\/\/[^\s]+$/i.test(url))return{err:$t('Le lien doit commencer par https://')};P.url=url.slice(0,500);P.store=storeOf(url);P.name=nameFromUrl(url);
    const du=dimsFrom(decodeURIComponent((()=>{try{return new URL(url).pathname.replace(/[-_]/g,' ')}catch(e){return''}})()).replace(/(\d)\s*x\s*(\d)/gi,'$1 x $2')+$t(' cm'));
    ['w','d','h'].forEach(k=>{if(du[k])P[k]=du[k]})}
  const ld=ldProducts(t)[0];
  if(ld){if(ld.name)P.name=String(ld.name).slice(0,120);const b=ld.brand&&(ld.brand.name||ld.brand);if(b&&typeof b==='string'&&!P.store)P.store=b.slice(0,60);
    const of=[].concat(ld.offers||[])[0]||{},pr=+(of.price??of.lowPrice);if(pr>0&&pr<1e6)P.price=Math.round(pr*100)/100;
    const q=k=>{const v=ld[k];if(v==null)return'';const x=typeof v==='object'?v.value:v,u=typeof v==='object'?(/mm|MMT/i.test(v.unitCode||v.unitText||'')?'mm':/\bm\b|MTR/i.test(v.unitCode||v.unitText||'')?'m':'cm'):'cm';return toCm(x,u)};
    const w=q('width'),d=q('depth'),h=q('height');if(w)P.w=w;if(d)P.d=d;if(h)P.h=h}
  if(t){const og=meta(t,'og:title');if(!ld&&og)P.name=og.slice(0,120);
    if(!P.price){const mp=meta(t,'product:price:amount')||meta(t,'og:price:amount');const n=parseFloat(String(mp).replace(',','.'));P.price=n>0?Math.round(n*100)/100:priceFrom(t.replace(/<[^>]+>/g,' '))}
    const plain=t.replace(/<script[\s\S]*?<\/script>/gi,' ').replace(/<style[\s\S]*?<\/style>/gi,' ').replace(/<[^>]+>/g,' ').replace(/&nbsp;/g,' ').replace(/&times;/g,'×'),dt=dimsFrom(plain);
    ['w','d','h'].forEach(k=>{if(!P[k]&&dt[k])P[k]=dt[k]});
    if(!P.name&&!/[<>{]/.test(t.trim().split('\n')[0]))P.name=t.trim().split('\n')[0].slice(0,120)}
  if(P.name)found.push('nom');if(P.store)found.push('magasin');if(P.price)found.push('prix');if(P.w&&P.d)found.push('cotes');
  if(!P.name&&!P.url&&!t.trim())return{err:$t('Colle un lien ou le texte de la fiche produit.')};
  return{p:P,found}}

/* ---------- Vérifications d'une ligne ---------- */
const eur=n=>`${fmt(Math.round(n*100)/100)} €`;
function roomFor(r,x){const own=o=>o.shop===x.id||(x.inv&&o.inv===x.inv);return{...r,items:r.items.filter(o=>!o.test&&!own(o))}}
/* Rentre-t-il seul ? Puis, article après article, avec tous les autres achats non cochés posés dans la pièce. */
function shopFits(r){const out=new Map(),list=(r.shop||[]).filter(x=>+x.w>0&&+x.d>0);
  const own=o=>list.some(x=>!x.bought&&(o.shop===x.id||(x.inv&&o.inv===x.inv)));
  let cur=r.items.filter(o=>!o.test&&!own(o));
  list.forEach(x=>{let alone;try{alone=fitTest(roomFor(r,x),x)}catch(e){alone=null}
    const res={alone,all:null};
    if(!x.bought){const rr={...r,items:cur};let ok=0,tight=0,fail=0;
      for(let k=0;k<Math.min(10,Math.max(1,+x.qty||1));k++){const pr={id:'fit-'+x.id+k,name:x.name||$t('Article'),w:+x.w,d:+x.d,h:+x.h||0,x:0,y:0,rot:0};let C;try{C=candidates(rr,pr,cur)}catch(e){C=null}
        const b=C&&C.all.slice().sort((a,c)=>a.score-c.score).find(c=>!c.e);
        if(!b){fail++;continue}b.wn?tight++:ok++;cur=[...cur,{...pr,x:b.x,y:b.y,rot:b.rot}]}
      res.all={ok,tight,fail,n:ok+tight+fail}}
    out.set(x.id,res)});
  return out}
function budgetImpact(r,x){const T=totals(),cost=(+x.price||0)*Math.max(1,+x.qty||1),Bt=T.total||T.alloc,po=posteOf(x),cap=+B().postes[po]||0,po_t=T.by[po].t;
  return{cost,T,Bt,po,cap,po_t,after:T.t,pct:Bt&&cost?Math.round(cost/Bt*100):0}}
function checkHTML(r,x,F){const rows=[];
  if(!(+x.w>0&&+x.d>0))rows.push($h`<div class="msg w">Dimensions manquantes : saisis largeur et profondeur pour vérifier qu'il rentre.</div>`);
  else if(F&&F.alone){const a=F.alone,v=a.verdict,cl=v.c==='k'?'k':v.c==='w'?'w':'e';
    rows.push($h`<div class="msg ${cl}"><strong>${v.c==='k'?$t('Rentre'):v.c==='w'?$t('Rentre, avec des compromis'):$t('Ne rentre pas sans gêner')}</strong> dans « ${esc(r.name)} » : ${esc(v.s)}</div>`);
    a.msgs.forEach(m=>rows.push($h`<div class="msg ${m.ok?'k':'e'}">${esc(m.t)}</div>`));
    const al=F.all;if(al&&al.n&&al.fail&&v.c!=='e')rows.push($h`<div class="msg e">Avec les autres achats de la liste posés dans la pièce, ${al.fail>1||al.n>1?$h`${al.fail} exemplaire${al.fail>1?'s':''} sur ${al.n} ne trouve${al.fail>1?'nt':''}`:$t('il ne trouve')} plus de place.</div>`);
    else if(al&&al.n&&al.tight&&v.c==='k')rows.push($h`<div class="msg w">Avec les autres achats de la liste, la place devient juste (passage étroit).</div>`)}
  const I=budgetImpact(r,x);
  if(!(+x.price>0))rows.push($h`<div class="msg w">Prix manquant : l'impact sur le budget n'est pas compté.</div>`);
  else{const left=I.Bt-I.after,over=I.Bt&&left<0,pover=I.cap&&I.po_t>I.cap;
    rows.push($h`<div class="msg ${over||pover?'e':'k'}"><strong>${eur(I.cost)}</strong>${+x.qty>1?$h` (${+x.qty} × ${eur(+x.price)})`:''}${I.pct?$h` : ${I.pct} % du budget`:''}.${I.Bt?$h` Total prévu ${eur(I.after)} sur ${eur(I.Bt)} : ${over?$h`dépasse de ${eur(-left)}`:$h`reste ${eur(left)}`}.`:$t(' Pas de budget total renseigné (onglet Style ou Projet).')}${I.cap?$h` Poste ${esc(PN[I.po])} : ${eur(I.po_t)} sur ${eur(I.cap)}${pover?$h` (dépasse de ${eur(I.po_t-I.cap)})`:''}.`:''}</div>`)}
  return rows.join('')}
function summaryHTML(r,fits){const L=(r.shop||[]).filter(x=>!x.bought);if(!L.length)return'';let ok=0,tight=0,no=0,nod=0,nop=0;
  L.forEach(x=>{if(!(+x.w>0&&+x.d>0)){nod++;return}const F=fits.get(x.id),c=F&&F.alone?F.alone.verdict.c:'k',al=F&&F.all;(c==='e'||(al&&al.fail))?no++:(c==='w'||(al&&al.tight))?tight++:ok++;});
  L.forEach(x=>{if(!(+x.price>0))nop++});
  const bad=no>0;return $h`<div class="msg ${bad?'e':tight||nod||nop?'w':'k'}" style="margin:10px 0 0"><strong>Vérification de la liste</strong> : ${ok} rentre${ok>1?'nt':''} sans souci${tight?$h`, ${tight} avec des compromis`:''}${no?$h`, ${no} ne rentre${no>1?'nt':''} pas`:''}${nod?$h`, ${nod} sans dimensions`:''}${nop?$h`, ${nop} sans prix`:''}.</div>`}

/* ---------- Affichage sur la liste de la pièce ---------- */
const LI={url:'',txt:'',msg:'',sc:0};
function decorateProducts(){const card=$('#shopCard');if(!card||!S)return;const r=room();let fits;try{fits=shopFits(r)}catch(e){fits=new Map()}
  $$('#shopCard .item').forEach(it=>{const cb=it.querySelector('[data-b$=".bought"]');if(!cb)return;const id=cb.dataset.b.split('.')[1],x=(r.shop||[]).find(s=>s.id===id),g=it.querySelector('.row3');if(!x||!g)return;
    if(!g.querySelector('[data-b$=".store"]')){const lb=document.createElement('label');lb.className='f';lb.innerHTML=$h`Magasin<input data-b="shop.${esc(id)}.store" value="${esc(x.store||'')}" placeholder="ex. IKEA" maxlength="60">`;g.appendChild(lb);
      const pl=[...g.querySelectorAll('label.f')].find(l=>/Prix cible|Target price/.test(l.textContent));if(pl)pl.firstChild.textContent=$t('Prix unitaire (€)')}
    let c=it.querySelector('.prodcheck');if(!c){c=document.createElement('div');c.className='prodcheck';c.dataset.pid=id;it.insertBefore(c,it.querySelector('.bar'))}
    c.innerHTML=checkHTML(r,x,fits.get(id))});
  const sum=card.querySelector('#shopSum')||(()=>{const d=document.createElement('div');d.id='shopSum';const t=card.querySelector('#shopTot');t&&t.after(d);return d})();sum.innerHTML=summaryHTML(r,fits);
  if(!card.querySelector('#linkImp')){const bar=card.querySelector('[data-addshop]');if(bar){const d=document.createElement('div');d.id='linkImp';d.className='item';
    d.innerHTML=$h`<h3 style="margin:0 0 4px">Ajouter un produit réel</h3><p class="small" style="margin:0 0 8px">Colle le lien de la fiche produit. L'app en tire le magasin et le nom, sans aller sur le site. Pour récupérer aussi prix et dimensions, colle en plus le texte de la fiche (copier-coller de la page) : tout est lu dans ton téléphone.</p>
    <label class="f">Lien du produit<input id="liUrl" type="url" inputmode="url" placeholder="https://www.ikea.com/fr/fr/p/…" value="${esc(LI.url)}"></label>
    <label class="f">Texte ou code de la fiche (facultatif)<textarea id="liTxt" placeholder="Colle ici le texte copié depuis la page produit : prix, largeur, profondeur, hauteur…">${esc(LI.txt)}</textarea></label>
    <div class="bar" style="margin:0"><button class="pri" data-liadd>Ajouter à la liste</button><button class="ghost" data-liclear>Vider</button></div><div id="liMsg" aria-live="polite">${LI.msg}</div>`;bar.parentNode.before(d)}}}
let ckT=null;const refreshChecks=()=>{clearTimeout(ckT);ckT=setTimeout(()=>{const card=$('#shopCard');if(!card||!S||document.activeElement&&document.activeElement.id==='liTxt')return;const r=room();let fits;try{fits=shopFits(r)}catch(e){fits=new Map()}
  $$('#shopCard .prodcheck').forEach(c=>{const x=(r.shop||[]).find(s=>s.id===c.dataset.pid);if(x)c.innerHTML=checkHTML(r,x,fits.get(x.id))});const s=$('#shopSum');if(s)s.innerHTML=summaryHTML(r,fits)},300)};
document.addEventListener('input',e=>{const el=e.target;if(!S||!el)return;
  if(el.id==='liUrl')LI.url=el.value;if(el.id==='liTxt')LI.txt=el.value;
  if(el.dataset&&el.dataset.b&&/^shop\./.test(el.dataset.b)&&/\.(w|d|h|price|qty)$/.test(el.dataset.b))refreshChecks()});
document.addEventListener('click',e=>{const b=e.target.closest&&e.target.closest('button');if(!b||!S)return;const d=b.dataset;
  if('liclear' in d){LI.url='';LI.txt='';LI.msg='';const u=$('#liUrl'),t=$('#liTxt'),m=$('#liMsg');if(u)u.value='';if(t)t.value='';if(m)m.innerHTML='';return}
  if('liadd' in d){const R=parseProduct($('#liUrl').value,$('#liTxt').value),m=$('#liMsg');
    if(R.err){LI.msg=$h`<div class="msg e">${esc(R.err)}</div>`;m.innerHTML=LI.msg;return}
    const r=room(),P=R.p,line={id:uid(),name:P.name||$t('Article'),w:P.w,d:P.d,h:P.h,price:P.price,qty:1,url:P.url,store:P.store,bought:false};r.shop=r.shop||[];r.shop.push(line);
    const miss=[!P.price&&$t('le prix'),!(P.w&&P.d)&&$t('les dimensions')].filter(Boolean);
    Object.assign(LI,{url:'',txt:'',msg:$h`<div class="msg ${miss.length?'w':'k'}">Ajouté : ${esc(line.name)}${P.store?$h` (${esc(P.store)})`:''}. ${miss.length?$h`À compléter sur la ligne : ${miss.join($t(' et '))}.`:$t('Prix et dimensions repérés : vérifie-les sur la fiche.')}</div>`});
    save();renderShop();const mm=$('#liMsg');if(mm)mm.innerHTML=LI.msg;LI.msg='';return}},true);

setTimeout(()=>Object.assign(window.__deco||(window.__deco={}),{budget:totals,syncShop:syncAll,guessPoste,refs,listText,listCSV,REF,parseProduct,shopFits,budgetImpact}));// après la création de __deco, plus bas
})();

/* ---------- Palette depuis une photo ---------- */
function blobImg(b){return new Promise((res,rej)=>{const u=URL.createObjectURL(b),i=new Image();i.onload=()=>{res(i);setTimeout(()=>URL.revokeObjectURL(u),1000)};i.onerror=rej;i.src=u})}
const hexRgb=h=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16)),cdist=(a,b)=>{const x=hexRgb(a),y=hexRgb(b);return x.reduce((s,v,i)=>s+(v-y[i])**2,0)};
async function extractPalette(blob,k=7){const img=await blobImg(blob),c=document.createElement('canvas');c.width=c.height=72;const x=c.getContext('2d');x.drawImage(img,0,0,72,72);const d=x.getImageData(0,0,72,72).data,px=[];for(let i=0;i<d.length;i+=4)px.push([d[i],d[i+1],d[i+2]]);
  let C=Array.from({length:k},(_,i)=>px[Math.floor((i+.5)*px.length/k)].slice());const as=new Int16Array(px.length);
  for(let n=0;n<10;n++){px.forEach((p,i)=>{let b=0,bd=1e9;C.forEach((q,j)=>{const dd=(p[0]-q[0])**2+(p[1]-q[1])**2+(p[2]-q[2])**2;if(dd<bd){bd=dd;b=j}});as[i]=b});C=C.map((q,j)=>{const s=[0,0,0];let m=0;px.forEach((p,i)=>{if(as[i]===j){s[0]+=p[0];s[1]+=p[1];s[2]+=p[2];m++}});return m?s.map(v=>v/m):q})}
  const out=C.map((q,j)=>({hex:'#'+q.map(v=>Math.round(v).toString(16).padStart(2,'0')).join(''),n:as.filter(a=>a===j).length})).filter(o=>o.n>0).sort((a,b)=>b.n-a.n),u=[];out.forEach(o=>{if(!u.some(v=>cdist(v,o.hex)<700))u.push(o.hex)});return u.slice(0,6)}
let PAL=[];
async function showPalette(blob){try{PAL=await extractPalette(blob)}catch(e){return toast($t('Impossible de lire les couleurs de cette image.'))}
  modal($h`<h3>Couleurs de l'inspiration</h3><p class="small">Touche une couleur pour l'ajouter à ta palette.</p><div class="chips">${PAL.map(h=>$h`<button class="sw" style="width:64px;height:64px;background:${h}" data-addpal="${h}" aria-label="Ajouter ${esc(cname(h))}"></button>`).join('')}</div><p class="small">${PAL.map(h=>esc(cname(h))).join(', ')}</p><div class="bar"><button class="pri" data-addallpal data-close>Tout ajouter</button><button data-replpal data-close>Remplacer ma palette</button><button data-close>Fermer</button></div>`)}
async function inspiPalette(f){const a=await addPhotos([f],room().id,null,'mood');if(a&&a[0])showPalette(a[0].blob)}

/* ---------- Moodboard ---------- */
function renderMood(){const r=room(),list=moods(r);
  $('#moodCard').innerHTML=$h`<h2>Moodboard · ${esc(r.name)}</h2><p class="lead">Tes images d'inspiration (captures Pinterest, magazines, boutiques). Coche celles à joindre au rendu Gemini.</p>
  <div class="bar" style="margin:0 0 12px"><label class="btn pri">Ajouter des inspirations<input type="file" accept="image/*" multiple data-addmood></label></div>
  <div class="masonry">${list.map(p=>$h`<div class="ph ${p.use?'sel':''}"><img src="${p.url}" alt="Inspiration">${p.use?$h`<span class="tag">Jointe au rendu</span>`:''}<div class="bar"><button data-usemood="${esc(p.id)}">${p.use?$t('Retirer'):$t('Joindre')}</button><button data-palmood="${esc(p.id)}">Couleurs</button><button class="danger" data-delphoto="${esc(p.id)}" aria-label="Supprimer">×</button></div></div>`).join('')||$h`<p class="small">Aucune inspiration pour cette pièce.</p>`}</div>`}

/* ---------- Rendus : galerie et avant / après ---------- */
let galFav=false;
function renderGal(){const r=room(),all=[...PH.values()].filter(p=>kind(p)==='render'&&p.room===r.id).sort((a,b)=>b.date-a.date),list=galFav?all.filter(p=>p.fav):all,nf=all.filter(p=>p.fav).length;
  $('#galCard').innerHTML=$h`<h2>Tes rendus et variantes</h2><p class="lead">Enregistre ici les images reçues de Gemini (appui long, « Enregistrer », puis importe-les), compare-les avec la photo d'avant et garde tes favorites.</p>
  <div class="bar" style="margin:0 0 12px"><label class="btn pri">Ajouter un rendu reçu<input type="file" accept="image/*" multiple data-addrender></label>${PH.get(r.photo)||all.length?$h`<button data-bacmp="">Comparer avant / après</button>`:''}<div class="chips"><button class="chip ${galFav?'':'on'}" data-galfav="0">Tous (${all.length})</button><button class="chip ${galFav?'on':''}" data-galfav="1">Favoris (${nf})</button></div></div>
  <div class="grid">${list.map(p=>{const sc=r.scens.find(x=>x.id===p.scen);return $h`<div class="ph"><img src="${p.url}" alt="Rendu" data-ba="${esc(p.id)}" style="cursor:zoom-in">${sc?$h`<span class="tag">${esc(sc.name)}</span>`:''}<div class="bar"><button data-fav="${esc(p.id)}" class="${p.fav?'fav':''}" aria-pressed="${p.fav}">${p.fav?$t('♥ Favori'):$t('♡ Favori')}</button><button data-ba="${esc(p.id)}">Avant / après</button><button data-phmore="${esc(p.id)}">Plus…</button>${p.txt?$h`<button data-gemtxt="${esc(p.id)}">Liste et prix</button>`:''}<button class="danger" data-delphoto="${esc(p.id)}" aria-label="Supprimer">×</button></div></div>`}).join('')||$h`<p class="small">${galFav?$t('Pas encore de favori.'):$t('Aucun rendu enregistré pour cette pièce.')}</p>`}</div>`}
/* Avant / après : curseur entre une photo « avant » et un rendu, un essai de peinture ou la vue 3D actuelle. */
let BA=null;
function baLists(r){const by=(a,b)=>b.date-a.date,mine=k=>[...PH.values()].filter(p=>kind(p)===k&&p.room===r.id).sort(by);return{bef:mine('room'),aft:mine('render')}}
const baDay=t=>new Date(t).toLocaleDateString(LOC,{day:'numeric',month:'short'});
function baName(p,r){const sc=r.scens.find(x=>x.id===p.scen);return $h`${p.ai?$t('Rendu IA'):$t('Rendu')} du ${baDay(p.date)}${sc?$h` · ${sc.name}`:''}`}
function setBA(v){v=Math.max(0,Math.min(100,Math.round(v)));if(BA)BA.v=v;const a=$('#baAfter'),h=$('#baH');if(a)a.style.clipPath=`inset(0 0 0 ${v}%)`;if(h)h.style.left=v+'%';const rg=$('#baR');if(rg){if(+rg.value!==v)rg.value=v;rg.setAttribute('aria-valuetext',$h`${v} % avant, ${100-v} % après`)}
  const lb=$('#baLB'),la=$('#baLA');if(lb)lb.style.opacity=v<14?0:1;if(la)la.style.opacity=v>86?0:1;$$('[data-bajump]').forEach(x=>x.classList.toggle('on',+x.dataset.bajump===v))}
function openBA(id){const r=room(),{bef,aft}=baLists(r),p=id&&id!=='3d'?PH.get(id):null;if(id&&id!=='3d'&&!p)return toast($t('Image introuvable.'));
  const pb=p&&PH.get(p.before),b=(pb&&kind(pb)==='room'?pb:null)||PH.get(r.photo)||bef[0];
  if(!b){if(p)return modal($h`<h3>Rendu</h3><img src="${p.url}" alt="Rendu"><div class="msg w">Ajoute une photo « avant » de la pièce dans l'onglet Style › Images pour comparer.</div><div class="bar"><button data-close>Fermer</button></div>`);
    return modal($h`<h3>Avant / après</h3><div class="msg w">Il faut d'abord une photo « avant » de la pièce : prends-la dans l'onglet Style › Images.</div><div class="bar"><button data-close>Fermer</button></div>`)}
  BA={b:b.id,a:p?p.id:id==='3d'||!aft.length?'3d':aft[0].id,v:BA&&BA.v!=null?BA.v:50,u3:BA&&BA.u3,k3:BA&&BA.k3};drawBA()}
function drawBA(){const r=room(),{bef,aft}=baLists(r),b=PH.get(BA.b),p=BA.a==='3d'?null:PH.get(BA.a),has3=!p&&BA.u3&&BA.k3===BA.b,full=$('#modalBody').classList.contains('bafs');
  const ob=bef.map(x=>$h`<option value="${esc(x.id)}"${x.id===BA.b?' selected':''}>Photo du ${baDay(x.date)}${x.id===r.photo?$t(' (choisie)'):''}</option>`).join(''),
    oa=aft.map(x=>$h`<option value="${esc(x.id)}"${x.id===BA.a?' selected':''}>${esc(baName(x,r))}${x.fav?' ♥':''}</option>`).join('')+$h`<option value="3d"${BA.a==='3d'?' selected':''}>Vue 3D actuelle</option>`;
  modal($h`<h3>Avant / après</h3><div class="row" style="margin:6px 0 2px"><label class="f">Avant<select id="baB">${ob}</select></label><label class="f">Après<select id="baA">${oa}</select></label></div>
  <div class="ba" id="baBox"><img src="${b.url}" alt="Avant : photo de ${esc(r.name)}" id="baBefore" draggable="false">${p?$h`<img src="${p.url}" alt="Après" id="baAfter" draggable="false">`:has3?$h`<img src="${BA.u3}" alt="Après : vue 3D" id="baAfter" draggable="false">`:$h`<div id="baAfter" class="ba3"><span>Calcul de la vue 3D…</span></div>`}<span class="hd" id="baH"><i aria-hidden="true">◀ ▶</i></span><span class="lab" id="baLB" style="left:8px">Avant</span><span class="lab" id="baLA" style="right:8px">${p?$t('Après'):$t('Vue 3D')}</span></div>
  <input type="range" id="baR" min="0" max="100" step="1" value="${BA.v}" aria-label="Curseur avant après : à gauche l'avant, à droite l'après">
  <div class="seg" role="group" aria-label="Positions rapides" style="display:flex"><button data-bajump="100" style="flex:1">Avant</button><button data-bajump="50" style="flex:1">Moitié</button><button data-bajump="0" style="flex:1">Après</button></div>
  <p class="note" id="baNote"></p>
  <div class="bar">${p?$h`<button data-fav="${esc(p.id)}" class="${p.fav?'fav':''}">${p.fav?$t('♥ Favori'):$t('♡ Mettre en favori')}</button>`:$h`<button data-close data-ba3dview>Régler le point de vue 3D</button>`}<button data-bafull>${full?$t('Quitter le plein écran'):$t('Plein écran')}</button><button data-close>Fermer</button></div>`);if(full){$('#modalBody').classList.add('bafs');$('#modal').classList.add('bafs')}
  setBA(BA.v);const box=$('#baBox'),ib=$('#baBefore'),n3=BA.a==='3d'?$t('La vue 3D reprend le point de vue réglé dans l\'onglet Plan : oriente-la comme ta photo pour bien comparer. '):'';$('#baNote').textContent=$t(n3);
  const fit=()=>{const a=$('#baAfter');if(!ib.naturalWidth)return;box.style.setProperty('--ar',ib.naturalWidth/ib.naturalHeight);
    if(a&&a.tagName==='IMG'&&a.naturalWidth){const d=Math.abs(Math.log((a.naturalWidth/a.naturalHeight)/(ib.naturalWidth/ib.naturalHeight)));$('#baNote').textContent=$t(n3+(d>.04?$t('Les deux images n\'ont pas le même cadrage : l\'après est recadré pour se superposer à la photo.'):''))}};
  ib.onload=fit;const ia=$('#baAfter');if(ia&&ia.tagName==='IMG')ia.onload=fit;if(ib.complete)fit();
  let on=false;const mv=e=>{if(!on)return;const rc=box.getBoundingClientRect();setBA((e.clientX-rc.left)/rc.width*100)};
  box.onpointerdown=e=>{on=true;try{box.setPointerCapture(e.pointerId)}catch(_){}mv(e)};box.onpointermove=mv;box.onpointerup=box.onpointercancel=()=>on=false;
  $('#baR').oninput=e=>setBA(+e.target.value);
  $('#baB').onchange=e=>{BA.b=e.target.value;drawBA()};$('#baA').onchange=e=>{BA.a=e.target.value;drawBA()};
  if(BA.a==='3d'&&!has3)ba3D()}
async function ba3D(){const want=BA.b,b=PH.get(want);let w=1280,h=960;try{const i=await blobImg(b.blob);if(i.naturalWidth){const k=1280/Math.max(i.naturalWidth,i.naturalHeight);w=Math.round(i.naturalWidth*k);h=Math.round(i.naturalHeight*k)}}catch(e){}
  let blob=null;try{blob=await snap3D(w,h)}catch(e){}
  if(!BA||BA.a!=='3d'||BA.b!==want||$('#modal').style.display==='none'||!$('#baBox'))return;
  if(!blob){const el=$('#baAfter');if(el)el.innerHTML=$h`<span>La 3D n'a pas pu se charger (pas de connexion ?).</span>`;return}
  if(BA.u3)URL.revokeObjectURL(BA.u3);BA.u3=URL.createObjectURL(blob);BA.k3=want;drawBA()}
function baClick(b,d){
  if(d.bacmp!=null){openBA(d.bacmp||null);return true}
  if(d.bajump!=null){setBA(+d.bajump);return true}
  if('bafull' in d){const on=$('#modalBody').classList.toggle('bafs');$('#modal').classList.toggle('bafs',on);b.textContent=$t(on?$t('Quitter le plein écran'):$t('Plein écran'));return true}
  if('ba3dview' in d){S.view='3d';$$('[data-view]').forEach(x=>x.classList.toggle('on',x.dataset.view==='3d'));go('piece');toast($t('Tourne la vue 3D comme sur ta photo, puis reviens comparer dans l\'onglet Rendus.'));return true}
  return false}
/* ---------- Clics des nouvelles fonctions ---------- */
function extraClick(b,d,r,P){
  if(d.sugg){suggest(d.sugg);return true}
  if(d.keep){const it=r.items.find(o=>o.id===d.keep);if(it){it.test=false;save();drawPlan();renderItems();toast($h`${it.name} gardé dans le scénario.`)}return true}
  if('fit' in d&&b.tagName==='BUTTON'&&!d.b){renderFit();return true}
  if('fitplace' in d){placeTest(S.fit);return true}
  if('fitshop' in d){const F=S.fit;r.shop.push({id:uid(),name:F.name||$t('Meuble'),w:F.w,d:F.d,h:F.h,price:'',qty:1,url:'',bought:false});save();renderShop();toast($t('Ajouté à la liste de courses'));return true}
  if(d.scen){r.scen=d.scen;migrateRoom(r);S.sel=null;SG=null;save();renderScen();renderItems();S.view==='3d'?show3D():drawPlan();return true}
  if('dupscen' in d){const n={id:uid(),name:$h`Scénario ${r.scens.length+1}`,items:JSON.parse(JSON.stringify(r.items.filter(i=>!i.test))).map(i=>({...i,key:i.key||i.id,id:uid()}))};r.scens.push(n);r.scen=n.id;migrateRoom(r);S.sel=null;save();renderScen();renderItems();drawPlan();toast($h`${n.name} créé : déplace les meubles librement.`);return true}
  if('delscen' in d){if(r.scens.length<2)return true;const i=r.scens.findIndex(x=>x.id===r.scen),x=r.scens.splice(i,1)[0];r.scen=r.scens[0].id;migrateRoom(r);save();renderScen();renderItems();drawPlan();toast($h`« ${x.name} » supprimé`,()=>{r.scens.splice(i,0,x);r.scen=x.id;migrateRoom(r);save();renderScen();renderItems();drawPlan()});return true}
  if('cmpscen' in d){compareScen();return true}
  if(d.cmptog){const id=d.cmptog,k=CMPSEL.indexOf(id);if(k>=0){if(CMPSEL.length>1)CMPSEL.splice(k,1);else toast($t('Garde au moins un scénario.'))}else if(CMPSEL.length>=3)toast($t('3 scénarios au maximum : retires-en un d\'abord.'));else CMPSEL.push(id);compareScen();return true}
  if('addshop' in d){r.shop.push({id:uid(),name:'',w:'',d:'',h:'',price:'',qty:1,url:'',bought:false});save();renderShop();return true}
  if(d.delshop){const i=r.shop.findIndex(x=>x.id===d.delshop),x=r.shop.splice(i,1)[0];save();renderShop();toast($h`${x.name||$t('Article')} retiré`,()=>{r.shop.splice(i,0,x);save();renderShop()});return true}
  if(d.shoptest){const x=r.shop.find(o=>o.id===d.shoptest);if(x){const R=fitTest(r,x);placeTest(x,x.id);setTimeout(()=>toast($h`${x.name} : ${R.verdict.t.toLowerCase()}.`),5200)}return true}
  if('shopparse' in d){const a=parseShop($('#shopPaste').value);if(!a.length){toast($t('Aucune ligne avec un prix en € trouvée.'));return true}r.shop.push(...a);save();renderShop();toast($h`${a.length} article${a.length>1?'s':''} ajouté${a.length>1?'s':''}`);return true}
  if(d.addpal){if(!P.palette.includes(d.addpal))P.palette.push(d.addpal);b.style.outline='3px solid var(--acc)';save();renderColors();return true}
  if('addallpal' in d){PAL.forEach(h=>{if(!P.palette.includes(h))P.palette.push(h)});save();renderColors();toast($t('Couleurs ajoutées à ta palette'));return true}
  if('replpal' in d){const old=[...P.palette];P.palette=[...PAL];save();renderColors();toast($t('Palette remplacée'),()=>{P.palette=old;save();renderColors()});return true}
  if(d.usemood){const p=PH.get(d.usemood);p.use=!p.use;phPut(p);renderMood();return true}
  if(d.palmood){const p=PH.get(d.palmood);if(p)showPalette(p.blob);return true}
  if(d.galfav!=null){galFav=d.galfav==='1';renderGal();return true}
  if(d.fav){const p=PH.get(d.fav);p.fav=!p.fav;phPut(p);renderGal();b.classList.toggle('fav',p.fav);b.textContent=$t(p.fav?$t('♥ Favori'):$t('♡ Mettre en favori'));return true}
  if(d.ba){openBA(d.ba);return true}
  return false}
document.addEventListener('click',e=>{const im=e.target.closest('img[data-ba]');if(im)openBA(im.dataset.ba)});

/* ---------- Mesure en réalité augmentée (WebXR / ARCore) ---------- */
async function arSupported(){try{return !!(navigator.xr&&await navigator.xr.isSessionSupported('immersive-ar'))}catch(e){return false}}
let AR=null;
async function startAR(){
  if(!await arSupported()){modal($h`<h3>Mesure en réalité augmentée</h3><p>La RA n'est pas disponible ici. Elle fonctionne dans Chrome sur Android (ARCore, ton S24 est compatible), en ouvrant l'app depuis son adresse <strong>https://rliu-labs.github.io/atelier-deco/</strong>, pas dans l'aperçu claude.ai.</p><p class="small">Sinon, mesure au mètre ruban et saisis la cote à la main : c'est la référence la plus fiable.</p><div class="bar"><button data-close>Fermer</button></div>`);return}
  try{await loadThree()}catch(e){return toast($t('Impossible de charger le moteur 3D (connexion ?).'))}
  const T=THREE,r=room(),ui=$('#arUI');
  $('#arTarget').innerHTML=r.walls.map((w,i)=>$h`<option value="w${i}">Mur ${L(i)}${w.label?' · '+esc(w.label):''} (${fmt(w.len)} cm)</option>`).join('')+$h`<option value="h">Hauteur sous plafond (${fmt(r.height)} cm)</option>${r.walls.length===4?$h`<option value="d">Diagonale coin 1 → 3</option>`:''}<option value="x">Juste mesurer</option>`;
  ui.hidden=false;
  const ren=new T.WebGLRenderer({alpha:true,antialias:true});ren.setPixelRatio(devicePixelRatio);ren.setSize(innerWidth,innerHeight);ren.xr.enabled=true;ren.domElement.style.cssText='position:fixed;inset:0;z-index:19';document.body.appendChild(ren.domElement);
  const sc=new T.Scene(),cam=new T.PerspectiveCamera();sc.add(new T.HemisphereLight(0xffffff,0x444444,1));
  const ret=new T.Mesh(new T.RingGeometry(.025,.035,32).rotateX(-Math.PI/2),new T.MeshBasicMaterial({color:0x2f5bea}));ret.matrixAutoUpdate=false;ret.visible=false;sc.add(ret);
  let session;try{session=await navigator.xr.requestSession('immersive-ar',{requiredFeatures:['hit-test'],optionalFeatures:['dom-overlay'],domOverlay:{root:ui}})}catch(e){ui.hidden=true;ren.domElement.remove();return toast($t('La réalité augmentée a été refusée ou a échoué.'))}
  ren.xr.setReferenceSpaceType('local');await ren.xr.setSession(session);
  const vs=await session.requestReferenceSpace('viewer'),hs=await session.requestHitTestSource({space:vs}),pts=[],marks=[],mat=new T.MeshBasicMaterial({color:0xff7a1a});let line=null;
  AR={session,dist:0,pts};
  const upd=()=>{$('#arTxt').textContent=$t(pts.length===0?$t('Bouge doucement le téléphone pour détecter le sol et les murs, vise le premier point (coin, bord) puis touche l\'écran.'):pts.length===1?$t('Vise le second point et touche l\'écran.'):`${fmt(AR.dist)} cm`);$('#arUse').hidden=pts.length<2};
  session.addEventListener('select',()=>{if(!ret.visible)return;const p=new T.Vector3().setFromMatrixPosition(ret.matrix);if(pts.length>=2){pts.length=0;marks.forEach(m=>sc.remove(m));marks.length=0;if(line){sc.remove(line);line=null}}
    pts.push(p);const m=new T.Mesh(new T.SphereGeometry(.01,16,16),mat);m.position.copy(p);sc.add(m);marks.push(m);
    if(pts.length===2){AR.dist=pts[0].distanceTo(pts[1])*100;line=new T.Line(new T.BufferGeometry().setFromPoints(pts),new T.LineBasicMaterial({color:0xff7a1a}));sc.add(line)}upd()});
  session.addEventListener('end',()=>{ren.setAnimationLoop(null);ren.domElement.remove();ui.hidden=true;AR=null;renderWalls();drawPlan()});
  ren.setAnimationLoop((t,frame)=>{if(frame){const hr=frame.getHitTestResults(hs);if(hr.length){const pose=hr[0].getPose(ren.xr.getReferenceSpace());ret.visible=true;ret.matrix.fromArray(pose.transform.matrix)}else ret.visible=false}ren.render(sc,cam)});
  upd()}
function arUse(){if(!AR||AR.pts.length<2)return;const v=Math.round(AR.dist),t=$('#arTarget').value,r=room();let lab='';
  if(t[0]==='w'){const i=+t.slice(1);r.walls[i].len=v;lab=$h`Mur ${L(i)}`}else if(t==='h'){r.height=v;lab=$t('Hauteur')}else if(t==='d'){r.diag=v;lab=$t('Diagonale')}else{$('#arTxt').textContent=`${fmt(v)} cm`;return}
  save();$('#arTxt').textContent=$h`${lab} = ${fmt(v)} cm enregistré. Mesure la cote suivante.`;const sel=$('#arTarget');if(sel.selectedIndex<sel.options.length-1)sel.selectedIndex++}
$('#arUI').querySelectorAll('.arTop,.arBot').forEach(el=>el.addEventListener('beforexrselect',e=>e.preventDefault()));
/* ---------- Scanner la pièce en RA, coin par coin (WebXR / ARCore) ----------
   On fait le tour de la pièce en touchant chaque coin au sol (au pied du mur), puis on repasse sur le
   premier coin : l'écart mesure la dérive de la RA et il est réparti sur tout le contour. Ensuite la
   hauteur (un point au sol, un au plafond) et, si on veut, la largeur de chaque porte. Le contour
   passe par l'aperçu « Scan importé » : on le vérifie, puis il remplace les murs ou crée une pièce.
   Tout est calculé dans le téléphone, aucune image n'est enregistrée ni envoyée. */
const ARS_TOL=20,ARS_SNAP=3.5;// cm : points confondus ; ° : écart toléré pour redresser un rectangle
function arScanPlan(P,o){o=o||{};let q=[];(P||[]).forEach(p=>{const c=[p[0]*100,p[1]*100];if(!q.length||Math.hypot(c[0]-q.at(-1)[0],c[1]-q.at(-1)[1])>=ARS_TOL)q.push(c)});
  if(q.length>1&&Math.hypot(q[0][0]-q.at(-1)[0],q[0][1]-q.at(-1)[1])<ARS_TOL)q.pop();
  if(q.length<3)throw new Error('murs');
  let drift=null;
  if(o.close){const e=[o.close[0]*100-q[0][0],o.close[1]*100-q[0][1]];drift=Math.hypot(e[0],e[1]);
    const cum=[0];for(let i=1;i<q.length;i++)cum.push(cum[i-1]+Math.hypot(q[i][0]-q[i-1][0],q[i][1]-q[i-1][1]));const tot=cum.at(-1)+Math.hypot(q[0][0]-q.at(-1)[0],q[0][1]-q.at(-1)[1])||1;
    q=q.map((p,i)=>[p[0]-e[0]*cum[i]/tot,p[1]-e[1]*cum[i]/tot])}
  const tn=turnsOf(q),info=[];let snapped=false;
  if(q.length===4&&tn.every(t=>Math.abs(Math.abs(t)-90)<=ARS_SNAP)){
    const l=q.map((p,i)=>Math.hypot(q[(i+1)%4][0]-p[0],q[(i+1)%4][1]-p[1]));
    if(Math.abs(l[0]-l[2])<=8&&Math.abs(l[1]-l[3])<=8){const a=(l[0]+l[2])/2,b=(l[1]+l[3])/2,d=[q[1][0]-q[0][0],q[1][1]-q[0][1]],n=Math.hypot(d[0],d[1])||1,u=[d[0]/n,d[1]/n],sg=area(q)>=0?1:-1,v=[-u[1]*sg,u[0]*sg];
      q=[q[0],[q[0][0]+u[0]*a,q[0][1]+u[1]*a],[q[0][0]+u[0]*a+v[0]*b,q[0][1]+u[1]*a+v[1]*b],[q[0][0]+v[0]*b,q[0][1]+v[1]*b]];snapped=true}}
  if(snapped)info.push($h`Angles à ${tn.map(t=>Math.round(Math.abs(t)*10)/10).join(', ')}° mesurés : redressés à 90° (pièce rectangulaire, côtés opposés moyennés).`);
  else info.push($h`Angles mesurés : ${tn.map(t=>Math.round(Math.abs(t))).join(', ')}°. Un angle qui n'est pas à 90° est gardé tel quel : vérifie-le avec une équerre si la pièce te semble droite.`);
  let H=250,ceil=false;if(o.floorY!=null&&o.ceilY!=null&&o.ceilY-o.floorY>1.5&&o.ceilY-o.floorY<6){H=Math.round((o.ceilY-o.floorY)*100);ceil=true}
  const ops=(o.doors||[]).filter(d=>d&&d.a&&d.b).map(d=>{const a=[d.a[0]*100,d.a[1]*100],b=[d.b[0]*100,d.b[1]*100];return{type:'porte',c:[(a[0]+b[0])/2,(a[1]+b[1])/2],w:Math.round(Math.hypot(a[0]-b[0],a[1]-b[1])),h:204,sill:0}}).filter(d=>d.w>=50&&d.w<=300);
  const grade=drift==null?'moyenne':drift>10?'faible':'bonne',u=Math.round((3+(drift==null?10:drift)/3)*10)/10;
  info.push(drift==null?$t('Contour non bouclé : repasse sur le coin 1 pour mesurer la dérive de la RA.'):$h`Boucle fermée à ${fmt1(drift)} cm près${drift>10?$t(' : c\'est beaucoup, refais un tour plus lentement ou mesure au ruban'):$t(' (dérive répartie sur le contour)')}.`);
  return{poly:q,H,ceil,ops,n:q.length,src:'RA',u,fall:false,grade,drift,info,snapped}}
function arScanFallback(){modal($h`<h3>Scanner la pièce</h3><p>La RA n'est pas disponible ici. Elle fonctionne dans <strong>Chrome sur Android</strong> (ARCore, ton S24 est compatible), en ouvrant l'app depuis <strong>https://rliu-labs.github.io/atelier-deco/</strong>, pas dans un aperçu ni dans un autre navigateur. Si Chrome le demande, installe ou mets à jour « Services Google Play pour la RA ».</p>
  <p><strong>Sans RA :</strong> prends une photo de la pièce avec un objet de taille connue sur le même mur (porte, feuille A4) : « Mesurer sur une photo » en tire les cotes à confirmer au ruban. Le plus fiable reste « Mesures fiables » au mètre laser.</p>
  <div class="bar"><button data-close data-pmopen>Mesurer sur une photo</button><button data-close data-mzopen>Mesures fiables</button><button data-close>Fermer</button></div>`)}
let ARS=null;
async function startARScan(){
  if(!await arSupported())return arScanFallback();
  try{await loadThree()}catch(e){return toast($t('Impossible de charger le moteur 3D (connexion ?).'))}
  const T=THREE,ui=$('#arsUI');ui.hidden=false;
  const ren=new T.WebGLRenderer({alpha:true,antialias:true});ren.setPixelRatio(devicePixelRatio);ren.setSize(innerWidth,innerHeight);ren.xr.enabled=true;ren.domElement.style.cssText='position:fixed;inset:0;z-index:19';document.body.appendChild(ren.domElement);
  const sc=new T.Scene(),cam=new T.PerspectiveCamera();sc.add(new T.HemisphereLight(0xffffff,0x444444,1));
  const ret=new T.Mesh(new T.RingGeometry(.025,.035,32).rotateX(-Math.PI/2),new T.MeshBasicMaterial({color:0x2f5bea}));ret.matrixAutoUpdate=false;ret.visible=false;sc.add(ret);
  let session;try{session=await navigator.xr.requestSession('immersive-ar',{requiredFeatures:['hit-test'],optionalFeatures:['dom-overlay'],domOverlay:{root:ui}})}catch(e){ui.hidden=true;ren.domElement.remove();return toast($t('La réalité augmentée a été refusée ou a échoué.'))}
  ren.xr.setReferenceSpaceType('local');await ren.xr.setSession(session);
  const vs=await session.requestReferenceSpace('viewer'),hs=await session.requestHitTestSource({space:vs});
  const st={session,step:'corners',pts:[],ys:[],close:null,fy:null,cy:null,doors:[],half:null,done:false,hint:''};ARS=st;
  const mk=(c,r)=>{const m=new T.Mesh(new T.SphereGeometry(r,16,16),new T.MeshBasicMaterial({color:c}));sc.add(m);return m},marks=[];let line=null;
  const lineMat=new T.LineBasicMaterial({color:0xff7a1a});
  const redraw=(live)=>{if(line){sc.remove(line);line.geometry.dispose();line=null}const v=[...st.pts.map((p,i)=>new T.Vector3(p[0],st.ys[i],p[1]))];if(live)v.push(live);if(st.close)v.push(v[0].clone());if(v.length>1){line=new T.Line(new T.BufferGeometry().setFromPoints(v),lineMat);sc.add(line)}};
  const txt=$('#arsTxt'),nx=$('#arsNext'),un=$('#arsUndo');
  const upd=(live)=>{const n=st.pts.length;let t='',b='';
    if(st.step==='corners'){const cur=live&&n?Math.hypot(live.x-st.pts[n-1][0],live.z-st.pts[n-1][1])*100:null;
      t=n===0?$t('1/3 · Les coins. Place-toi dans un coin, bouge doucement le téléphone pour détecter le sol, vise le sol au pied du mur, dans le coin 1, puis touche l\'écran.'):$h`1/3 · ${n} coin${n>1?'s':''} posé${n>1?'s':''}${cur!=null?$h` · mur ${L(n-1)} : ${fmt(Math.round(cur))} cm`:''}. Vise le coin ${n+1}${n>=3?$t(', ou repasse sur le coin 1 pour fermer et mesurer la dérive'):''}.`;
      if(st.close)t=$h`Contour fermé (${n} coins). Passe à la hauteur.`;b=n>=3?$t('Suite : hauteur'):'';}
    else if(st.step==='height'){t=st.fy==null?$t('2/3 · La hauteur. Vise le sol contre un mur et touche l\'écran.'):st.cy==null?$t('Vise maintenant le plafond, juste au-dessus, et touche l\'écran.'):$h`Hauteur sous plafond : ${fmt(Math.round((st.cy-st.fy)*100))} cm.`;b=st.cy==null?$t('Passer la hauteur'):$t('Suite : portes')}
    else{t=st.half?$t('3/3 · Portes. Vise l\'autre bord de la porte (au sol) et touche l\'écran.'):$h`3/3 · Portes${st.doors.length?$h` (${st.doors.length} mesurée${st.doors.length>1?'s':''})`:''}. Vise un bord de la porte, au sol, et touche l\'écran. Facultatif.`;b=$t('Terminer et voir le plan')}
    if(st.hint)t=st.hint+' '+t;txt.textContent=$t(t);nx.textContent=$t(b);nx.hidden=!b;un.hidden=!(st.pts.length||st.fy!=null||st.half||st.doors.length)};
  const hitPose=()=>{if(!ret.visible)return null;const e=ret.matrix.elements;return{p:new T.Vector3().setFromMatrixPosition(ret.matrix),up:e[5]}};
  session.addEventListener('select',()=>{const h=hitPose();st.hint='';if(!h){st.hint=$t('Rien de détecté : bouge doucement le téléphone.');return upd()}
    if(st.step==='corners'){if(st.close)return;if(h.up<.9){st.hint=$t('Vise le sol, au pied du mur.');return upd()}
      const n=st.pts.length;
      if(n>=3&&Math.hypot(h.p.x-st.pts[0][0],h.p.z-st.pts[0][1])*100<=ARS_TOL+30){st.close=[h.p.x,h.p.z];redraw();return upd()}
      st.pts.push([h.p.x,h.p.z]);st.ys.push(h.p.y);const m=mk(0xff7a1a,.012);m.position.copy(h.p);marks.push(m);redraw()}
    else if(st.step==='height'){if(st.fy==null){if(h.up<.9){st.hint=$t('Vise d\'abord le sol.');return upd()}st.fy=h.p.y}else if(st.cy==null){if(h.p.y-st.fy<1.5){st.hint=$t('Ce point est trop bas : vise le plafond.');return upd()}st.cy=h.p.y}}
    else{if(h.up<.9){st.hint=$t('Vise le sol, au bord de la porte.');return upd()}
      if(!st.half)st.half=[h.p.x,h.p.z];else{st.doors.push({a:st.half,b:[h.p.x,h.p.z]});st.half=null}}
    upd()});
  nx.addEventListener('click',()=>{if(st.step==='corners'&&st.pts.length>=3){st.step='height';st.hint='';redraw()}else if(st.step==='height'){st.step='doors';st.hint=''}else if(st.step==='doors'){st.done=true;session.end()}upd()});
  un.addEventListener('click',()=>{st.hint='';if(st.step==='corners'){if(st.close)st.close=null;else{st.pts.pop();st.ys.pop();const m=marks.pop();if(m)sc.remove(m)}redraw()}else if(st.step==='height'){if(st.cy!=null)st.cy=null;else st.fy=null}else{if(st.half)st.half=null;else st.doors.pop()}upd()});
  $('#arsEnd').addEventListener('click',()=>session.end());
  session.addEventListener('end',()=>{ren.setAnimationLoop(null);ren.domElement.remove();ui.hidden=true;ARS=null;
    if(!st.done)return;
    try{const R=arScanPlan(st.pts,{close:st.close,floorY:st.fy,ceilY:st.cy,doors:st.doors});R.name=$t('scan caméra (RA)');R.scale=1;SCAN=R;scanShow()}catch(e){toast($t('Il faut au moins 3 coins pour dessiner la pièce.'))}});
  let k=0;ren.setAnimationLoop((t,frame)=>{let live=null;if(frame){const hr=frame.getHitTestResults(hs);if(hr.length){const pose=hr[0].getPose(ren.xr.getReferenceSpace());ret.visible=true;ret.matrix.fromArray(pose.transform.matrix);live=new T.Vector3().setFromMatrixPosition(ret.matrix)}else ret.visible=false}
    if(++k%6===0&&st.step==='corners'&&!st.close){redraw(live&&st.pts.length?live:null);upd(live)}ren.render(sc,cam)});
  upd()}
{const u=$('#arsUI');if(u)u.querySelectorAll('.arTop,.arBot').forEach(el=>el.addEventListener('beforexrselect',e=>e.preventDefault()))}
/* ---------- Voir un meuble en réalité augmentée, à taille réelle (WebXR / ARCore) ---------- */
const ARF_COL=[['Bois clair','#c49a63'],['Bois foncé','#6b4a2f'],['Blanc','#efece4'],['Gris','#8d969b'],['Noir','#2b2b2b'],['Vert sauge','#a3b1a0'],['Bleu','#4f6d8f'],['Terracotta','#b8653f']];
function arfColIdx(t){t=$fr(t).toLowerCase();const k=[[/noyer|wengé|wenge|fonc|chêne fumé|acajou/,1],[/blanc|écru|ecru|crème|creme/,2],[/gris|béton|beton|anthracite/,3],[/noir/,4],[/vert|sauge/,5],[/bleu|marine/,6],[/terracotta|rouille|orange/,7]];for(const[re,i]of k)if(re.test(t))return i;return 0}
function arfList(){const r=room(),o=[],m=(key,grp,name,x)=>{const w=+x.w,d=+x.d,h=+x.h;if(w>0&&d>0)o.push({key,grp,name:name||$t('Meuble'),w,d,h:h>0?h:75,noH:!(h>0),col:arfColIdx(x.finish)})};
  S.inv.forEach(v=>m('inv:'+v.id,$t('Catalogue'),v.name,v));
  r.items.forEach(it=>{if(!it.inv&&!it.test)m('item:'+it.id,$h`Dans « ${r.name} »`,it.name,it)});
  (r.shop||[]).forEach(x=>m('shop:'+x.id,$t('Courses'),x.name,x));
  if(S.fit)m('fit',$t('Test avant achat'),S.fit.name||$t('Meuble testé'),S.fit);return o}
function arfSrc(key){const r=room();if(key&&key.startsWith('item:')){const it=r.items.find(o=>o.id===key.slice(5));if(it&&it.inv)key='inv:'+it.inv}return arfList().find(o=>o.key===key)||null}
const arfDims=s=>$h`${fmt(s.w)} × ${fmt(s.d)} × ${fmt(s.h)} cm`;
const arfFloor=m=>m[5]>.9;// axe Y de la pose de l'impact tourné vers le haut : c'est le sol (ou un plateau), pas un mur
const arfFace=(px,pz,cx,cz)=>Math.atan2(cx-px,cz-pz);// angle pour que la face avant (+Z) regarde le téléphone
function arfFallback(s){const back=s.key.startsWith('inv:')?$h`<button data-close data-place="${esc(s.key.slice(4))}">Le placer sur le plan</button>`:s.key.startsWith('shop:')?$h`<button data-close data-shoptest="${esc(s.key.slice(5))}">Le tester sur le plan</button>`:s.key==='fit'?$h`<button data-close data-fitplace>Le voir sur le plan</button>`:'';
  modal($h`<h3>${esc(s.name)} en réalité augmentée</h3><p>La RA n'est pas disponible ici. Elle fonctionne dans <strong>Chrome sur Android</strong> (ARCore, ton S24 est compatible), en ouvrant l'app depuis <strong>https://rliu-labs.github.io/atelier-deco/</strong>, pas dans un aperçu ni dans un autre navigateur. Si Chrome le demande, installe ou mets à jour « Services Google Play pour la RA ».</p>
  <p><strong>Repli simple, sans RA :</strong> trace l'empreinte au sol avec du ruban de masquage, <strong>${fmt(s.w)} cm</strong> de large sur <strong>${fmt(s.d)} cm</strong> de profondeur, puis ajoute devant la zone de passage (${fmt(+S.profile.passage||60)} cm). Pour la hauteur (${fmt(s.h)} cm${s.noH?$t(', à renseigner'):''}), un carton ou une marque au mur suffit.</p>
  <div class="bar">${back}<button data-close>Fermer</button></div>`)}
let ARF=null;
async function startARF(key){const s=arfSrc(key);if(!s)return toast($t('Renseigne au moins la largeur et la profondeur du meuble.'));
  if(!await arSupported())return arfFallback(s);
  try{await loadThree()}catch(e){return toast($t('Impossible de charger le moteur 3D.'))}
  const T=THREE,ui=$('#arfUI'),list=arfList();
  $('#arfSel').innerHTML=[...new Set(list.map(o=>o.grp))].map(g=>$h`<optgroup label="${esc(g)}">${list.filter(o=>o.grp===g).map(o=>$h`<option value="${esc(o.key)}">${esc(o.name)} · ${fmt(o.w)}×${fmt(o.d)}</option>`).join('')}</optgroup>`).join('');
  $('#arfSel').value=s.key;ui.hidden=false;
  const ren=new T.WebGLRenderer({alpha:true,antialias:true});ren.setPixelRatio(devicePixelRatio);ren.setSize(innerWidth,innerHeight);ren.xr.enabled=true;ren.domElement.style.cssText='position:fixed;inset:0;z-index:19';document.body.appendChild(ren.domElement);
  const sc=new T.Scene(),cam=new T.PerspectiveCamera();sc.add(new T.HemisphereLight(0xffffff,0x666655,1.1));const dl=new T.DirectionalLight(0xffffff,.7);dl.position.set(1,3,2);sc.add(dl);
  const ret=new T.Mesh(new T.RingGeometry(.06,.08,40).rotateX(-Math.PI/2),new T.MeshBasicMaterial({color:0x2f5bea}));ret.matrixAutoUpdate=false;ret.visible=false;sc.add(ret);
  let session;try{session=await navigator.xr.requestSession('immersive-ar',{requiredFeatures:['hit-test'],optionalFeatures:['dom-overlay'],domOverlay:{root:ui}})}catch(e){ui.hidden=true;ren.domElement.remove();return toast($t('La réalité augmentée a été refusée ou a échoué.'))}
  ren.xr.setReferenceSpaceType('local');await ren.xr.setSession(session);
  const vs=await session.requestReferenceSpace('viewer'),hs=await session.requestHitTestSource({space:vs});
  ARF={session,objs:[],act:null,pass:true,hit:false};
  const build=src=>{const g=new T.Group(),w=src.w/100,d=src.d/100,h=src.h/100,P=(+S.profile.passage||60)/100,col=ARF_COL[src.col][1];
    const box=new T.Mesh(new T.BoxGeometry(w,h,d),new T.MeshLambertMaterial({color:col,transparent:true,opacity:.62,depthWrite:false}));box.position.y=h/2;g.add(box);
    const ed=new T.LineSegments(new T.EdgesGeometry(box.geometry),new T.LineBasicMaterial({color:0xffffff}));ed.position.y=h/2;g.add(ed);
    const front=new T.Line(new T.BufferGeometry().setFromPoints([new T.Vector3(-w/2,.004,d/2),new T.Vector3(w/2,.004,d/2)]),new T.LineBasicMaterial({color:0xff7a1a}));g.add(front);
    const pass=new T.Mesh(new T.PlaneGeometry(w,P).rotateX(-Math.PI/2),new T.MeshBasicMaterial({color:0xff7a1a,transparent:true,opacity:.22,depthWrite:false}));pass.position.set(0,.003,d/2+P/2);pass.visible=ARF.pass;g.add(pass);
    g.visible=false;sc.add(g);return{src,g,box,pass,follow:true,yaw:null,userYaw:false}};
  const add=src=>{const o=build(src);ARF.objs.push(o);ARF.act=o;arfUpd()};
  ARF.build=build;ARF.add=add;ARF.sc=sc;
  add(s);
  session.addEventListener('select',()=>{const o=ARF&&ARF.act;if(!o||!o.follow||!o.g.visible)return;o.follow=false;ret.visible=false;arfUpd()});
  session.addEventListener('end',()=>{ren.setAnimationLoop(null);ren.dispose();ren.domElement.remove();ui.hidden=true;ARF=null});
  ren.setAnimationLoop((t,frame)=>{if(frame&&ARF){const rs=ren.xr.getReferenceSpace(),hr=frame.getHitTestResults(hs),vp=frame.getViewerPose(rs);let hit=null;
    for(const x of hr){const p=x.getPose(rs);if(p&&arfFloor(p.transform.matrix)){hit=p;break}}
    const o=ARF.act,fol=o&&o.follow;
    if(hit!==null!==ARF.hit){ARF.hit=hit!==null;arfUpd()}
    ret.visible=!!hit&&!fol;if(hit)ret.matrix.fromArray(hit.transform.matrix);
    if(fol&&hit){const q=hit.transform.position;o.g.position.set(q.x,q.y,q.z);o.g.visible=true;
      if(!o.userYaw&&vp){const c=vp.transform.position;o.yaw=arfFace(q.x,q.z,c.x,c.z)}o.g.rotation.y=o.yaw||0}}
    ren.render(sc,cam)});
}
function arfUpd(){if(!ARF)return;const o=ARF.act,n=ARF.objs.length;
  $('#arfName').textContent=$t(o?$h`${o.src.name} · ${arfDims(o.src)}`:$t('Aucun meuble'));
  $('#arfTxt').textContent=$t(!o?$t('Choisis un meuble puis « ＋ Ajouter ».'):o.follow?(ARF.hit?$t('Touche l\'écran pour poser le meuble ici. Le trait orange marque sa face avant.'):$t('Vise le sol et bouge doucement le téléphone pour le détecter.')):$h`Posé. Fais le tour pour juger l'encombrement${ARF.pass?$h` ; la zone orange montre ${fmt(+S.profile.passage||60)} cm de passage devant`:''}.${o.src.noH?$t(' Hauteur non renseignée : 75 cm par défaut.'):''}`);
  $('#arfMove').textContent=$t(o&&o.follow?$t('Poser'):$t('Déplacer'));$('#arfMove').disabled=!o;
  $('#arfCol').textContent=$t($t('Couleur : ')+(o?ARF_COL[o.src.col][0]:''));
  $('#arfPass').textContent=$t(ARF.pass?$t('Masquer le passage'):$t('Afficher le passage'));
  $('#arfDel').hidden=!o||n<2;$('#arfAdd').textContent=$t(n?$t('＋ Autre'):$t('＋ Placer'));if(o)$('#arfSel').value=o.src.key}
function arfClick(d){if(!ARF){if(d.arf!=null){startARF(d.arf);return true}return false}
  const o=ARF.act;
  if(d.arfrot!=null){if(o){o.userYaw=true;o.yaw=(o.yaw||0)+(+d.arfrot)*Math.PI/180;o.g.rotation.y=o.yaw}return true}
  if('arfmove' in d){if(o){o.follow=!o.follow;arfUpd()}return true}
  if('arfcol' in d){if(o){o.src.col=(o.src.col+1)%ARF_COL.length;o.box.material.color.set(ARF_COL[o.src.col][1]);arfUpd()}return true}
  if('arfpass' in d){ARF.pass=!ARF.pass;ARF.objs.forEach(x=>x.pass.visible=ARF.pass);arfUpd();return true}
  if('arfadd' in d){const s=arfSrc($('#arfSel').value);if(s){if(o&&o.follow){ARF.sc.remove(o.g);ARF.objs.splice(ARF.objs.indexOf(o),1)}ARF.add(s)}return true}
  if('arfdel' in d){if(o){ARF.sc.remove(o.g);ARF.objs.splice(ARF.objs.indexOf(o),1);ARF.act=ARF.objs[ARF.objs.length-1]||null;arfUpd()}return true}
  if('arfend' in d){ARF.session.end();return true}
  return d.arf!=null}
$('#arfSel').addEventListener('change',e=>{if(!ARF)return;const s=arfSrc(e.target.value),o=ARF.act;if(!s)return;
  if(o&&o.follow){const{yaw,userYaw}=o;ARF.sc.remove(o.g);ARF.objs.splice(ARF.objs.indexOf(o),1);ARF.add(s);Object.assign(ARF.act,{yaw,userYaw})}else ARF.add(s)});
$('#arfUI').querySelectorAll('.arTop,.arBot').forEach(el=>el.addEventListener('beforexrselect',e=>e.preventDefault()));


/* ---------- Export du plan : image et PDF à l'échelle ---------- */
function planBox(r,IT=r.items){const p=poly(r),xs=p.map(q=>q[0]),ys=p.map(q=>q[1]);IT.forEach(it=>corners(it).forEach(([x,y])=>{xs.push(x);ys.push(y)}));const m=80,x0=Math.min(...xs)-m,y0=Math.min(...ys)-m;return{x0,y0,vw:Math.max(...xs)-x0+m,vh:Math.max(...ys)-y0+m}}
function svgImg(svg){return new Promise((res,rej)=>{const i=new Image();i.onload=()=>res(i);i.onerror=rej;i.src='data:image/svg+xml;charset=utf-8,'+encodeURIComponent(svg)})}
function legend(r){const W=wallInfo(r),a=Math.abs(area(poly(r)))/1e4,sc=r.scens.find(x=>x.id===r.scen),B=bearings(r);
  return{title:r.name,sub:$h`${r.type} · ${a.toLocaleString(LOC,{maximumFractionDigits:1})} m² · plafond ${fmt(r.height)} cm${r.scens.length>1?$h` · ${sc.name}`:''}`,
   lines:[[$t('Murs'),W.map((w,i)=>$h`${L(i)} : ${fmt(w.len)} cm${r.walls[i].label?$h` (${r.walls[i].label})`:''}${B?$h`, donne ${dirArt(dirName(B[i]))}`:''}`)],[$t('Ouvertures et équipements'),r.ops.map(o=>$h`${OPS[o.type][0]} mur ${L(o.wall)} : à ${fmt(o.offset)} cm du coin ${o.wall+1}, ${fmt(o.width)} × ${fmt(o.height)} cm${+o.sill?$h`, à ${fmt(o.sill)} cm du sol`:''}`)],[$t('Meubles (L × P × H)'),r.items.filter(i=>!i.test).map(it=>$h`${it.name} : ${fmt(it.w)} × ${fmt(it.d)} × ${fmt(it.h)} cm`)]]}}
async function exportPNG(){const r=room(),IT=r.items.filter(i=>!i.test),G=legend(r),pl=await svgImg(planSVG(r,{px:1400,items:IT})),Wd=1600,pad=60,lh=36,ph=pl.height*1400/pl.width;let n=0;G.lines.forEach(([h,a])=>{if(a.length)n+=a.length+1.6});
  const c=document.createElement('canvas'),x=c.getContext('2d');c.width=Wd;c.height=Math.round(pad*2+120+ph+30+n*lh);x.fillStyle='#fbfaf6';x.fillRect(0,0,c.width,c.height);
  x.fillStyle='#1f2a2e';x.font='700 52px "Inter Tight", Arial, sans-serif';x.fillText($t(G.title),pad,pad+44);x.font='28px Inter, Arial, sans-serif';x.fillStyle='#5f6a6c';x.fillText($h`${G.sub} · ${new Date().toLocaleDateString(LOC)}`,pad,pad+92);
  x.drawImage(pl,(Wd-1400)/2,pad+120,1400,ph);let y=pad+120+ph+50;
  G.lines.forEach(([h,a])=>{if(!a.length)return;x.fillStyle='#1f2a2e';x.font='700 28px Inter, Arial, sans-serif';x.fillText($t(h),pad,y);y+=lh;x.font='26px Inter, Arial, sans-serif';a.forEach(t=>{x.fillText($t(t),pad+24,y);y+=lh});y+=lh*.6});
  return new Promise(res=>c.toBlob(res,'image/png'))}
function pdfStr(t){let o='';for(const ch of String($t(t))){const c=ch.codePointAt(0),b=c<128?c:c===8364?128:c===8217?146:c===8211?150:c===8212?151:c===8230?133:c===8594?62:c===8239||c===8201?32:(c>=160&&c<=255)?c:63,s=String.fromCharCode(b);o+=(s==='('||s===')'||s==='\\')?'\\'+s:s}return o}
function wrapTxt(t,w,sz){t=$t(t);const max=Math.max(10,Math.floor(w/(sz*.5))),out=[];let cur='';String(t).split(' ').forEach(wd=>{if((cur+' '+wd).trim().length>max){if(cur)out.push(cur);cur=wd}else cur=(cur+' '+wd).trim()});if(cur)out.push(cur);return out}
function buildPDF(W,H,content,jpg,iw,ih){const lat=s=>{const u=new Uint8Array(s.length);for(let i=0;i<s.length;i++)u[i]=s.charCodeAt(i)&255;return u};const parts=[],offs=[];let len=0;const add=u=>{parts.push(u);len+=u.length};
  add(lat('%PDF-1.4\n%âãÏÓ\n'));const obj=(n,body)=>{offs[n]=len;(Array.isArray(body)?body:[`${n} 0 obj\n${body}\nendobj\n`]).forEach(b=>add(typeof b==='string'?lat(b):b))};
  obj(1,'<< /Type /Catalog /Pages 2 0 R >>');obj(2,'<< /Type /Pages /Kids [3 0 R] /Count 1 >>');
  obj(3,`<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ${W} ${H}] /Resources << /Font << /F1 4 0 R /F2 5 0 R >> /XObject << /Im1 6 0 R >> >> /Contents 7 0 R >>`);
  obj(4,'<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica /Encoding /WinAnsiEncoding >>');obj(5,'<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Bold /Encoding /WinAnsiEncoding >>');
  obj(6,[`6 0 obj\n<< /Type /XObject /Subtype /Image /Width ${iw} /Height ${ih} /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length ${jpg.length} >>\nstream\n`,jpg,'\nendstream\nendobj\n']);
  const cb=lat(content);obj(7,[`7 0 obj\n<< /Length ${cb.length} >>\nstream\n`,cb,'\nendstream\nendobj\n']);
  const xr=len;let x='xref\n0 8\n0000000000 65535 f \n';for(let i=1;i<=7;i++)x+=String(offs[i]).padStart(10,'0')+' 00000 n \n';x+=`trailer\n<< /Size 8 /Root 1 0 R >>\nstartxref\n${xr}\n%%EOF\n`;add(lat(x));return new Blob(parts,{type:'application/pdf'})}
async function exportPDF(){const r=room(),IT=r.items.filter(i=>!i.test),G=legend(r),vb=planBox(r,IT),PW=842,PH=595,M=36,aW=520,aH=PH-2*M-50,mm=72/25.4;
  const s=[20,25,50,75,100,150,200,300].find(k=>vb.vw*10/k*mm<=aW&&vb.vh*10/k*mm<=aH)||300,iw=vb.vw*10/s*mm,ih=vb.vh*10/s*mm;
  const img=await svgImg(planSVG(r,{px:Math.round(iw/72*220),items:IT})),c=document.createElement('canvas');c.width=img.width;c.height=img.height;const cx=c.getContext('2d');cx.fillStyle='#fff';cx.fillRect(0,0,c.width,c.height);cx.drawImage(img,0,0);
  const jpg=new Uint8Array(await (await new Promise(res=>c.toBlob(res,'image/jpeg',.92))).arrayBuffer()),T=[],txt=(x,y,sz,t,b)=>T.push(`BT /${b?'F2':'F1'} ${sz} Tf ${x.toFixed(1)} ${y.toFixed(1)} Td (${pdfStr(t)}) Tj ET`);
  T.push('0.12 0.16 0.18 rg');txt(M,PH-M-8,18,G.title,1);txt(M,PH-M-24,9,$h`${G.sub} · échelle 1:${s} (imprimer à 100 %, sans ajustement)`);
  T.push(`q ${iw.toFixed(2)} 0 0 ${ih.toFixed(2)} ${M} ${(PH-M-40-ih).toFixed(2)} cm /Im1 Do Q`);
  const bar=100*10/s*mm;T.push(`0.12 0.16 0.18 RG 1.5 w ${M} ${M+4} m ${(M+bar).toFixed(2)} ${M+4} l S ${M} ${M} m ${M} ${M+8} l S ${(M+bar).toFixed(2)} ${M} m ${(M+bar).toFixed(2)} ${M+8} l S`);txt(M+bar+6,M+1,8,'1 m');
  let x=M+aW+24,y=PH-M-8;const cw=PW-M-x;G.lines.forEach(([h,a])=>{if(!a.length||y<M+20)return;txt(x,y,11,h,1);y-=14;a.forEach(t=>wrapTxt(t,cw-6,8.5).forEach(l=>{if(y<M+14)return;txt(x+6,y,8.5,l);y-=11}));y-=8});
  txt(x,M,7,$h`Mon intérieur · ${new Date().toLocaleDateString(LOC)}`);return buildPDF(PW,PH,T.join('\n'),jpg,c.width,c.height)}
let EXP=null;
async function offerExport(kind){toast($t('Préparation du fichier…'));let blob;try{blob=kind==='pdf'?await exportPDF():S.view==='apt'?await aptPNG():await exportPNG()}catch(e){return toast($t('L\'export a échoué.'))}
  const r=S.view==='apt'&&kind!=='pdf'?{name:'appartement'}:room(),name=$h`plan-${r.name.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g,'').replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'')||'piece'}.${kind==='pdf'?'pdf':'png'}`,url=URL.createObjectURL(blob);EXP={blob,name};
  modal($h`<h3>${kind==='pdf'?$t('PDF du plan coté'):S.view==='apt'?$t('Image du plan de l\'appartement'):$t('Image du plan coté')}</h3>${kind==='pdf'?$h`<p>A4 paysage, plan à l'échelle avec barre de 1 m pour vérifier l'impression, et la liste des cotes.</p>`:$h`<img src="${url}" alt="Plan coté exporté"><p class="small">Appui long sur l'image pour l'enregistrer.</p>`}
  <div class="bar">${canShareFiles()?$h`<button class="pri" data-expshare>Partager / enregistrer</button>`:''}<button data-expsave>Télécharger</button>${kind==='pdf'?$h`<a class="btn" href="${url}" target="_blank" rel="noopener">Ouvrir</a>`:''}<button data-close>Fermer</button></div><p class="note">Dans l'aperçu claude.ai, les téléchargements sont bloqués : utilise l'app installée depuis GitHub Pages.</p>`)}

/* ---------- Dossier projet en PDF : plan, rendus, goûts et palette, liste de courses ----------
   PDF multi-pages écrit dans le téléphone (polices standard du lecteur, images en JPEG) :
   aucun service extérieur, rien ne quitte l'appareil tant qu'on ne partage pas le fichier. */
const HWD={' ':278,',':278,'.':278,';':278,':':278,'-':333,'(':333,')':333,'/':278,"'":191,'’':222,'%':889,'€':556,'×':584,'·':278,'«':556,'»':556,'m':833,'w':722,'W':944,'M':833,'i':222,'l':222,'j':222,'f':278,'t':278,'r':333,'I':278,'J':500};
function tw(t,sz,b){let w=0;for(const ch of String(t))w+=HWD[ch]??(/[0-9]/.test(ch)?556:/[A-ZÀ-Ý]/.test(ch)?(b?722:667):(b?590:540));return w*sz/1000}
function wrapW(t,w,sz,b){const out=[];String(t).split('\n').forEach(par=>{let cur='';par.split(' ').forEach(wd=>{const nx=cur?cur+' '+wd:wd;if(cur&&tw(nx,sz,b)>w){out.push(cur);cur=wd}else cur=nx});out.push(cur)});return out}
const pdfRGB=h=>{const v=String(h||'#000').replace('#','');return[0,2,4].map(i=>(parseInt(v.slice(i,i+2),16)||0)/255).map(x=>x.toFixed(3)).join(' ')};
async function jpgOf(src,max){const img=src instanceof Blob?await blobImg(src):src,W0=img.naturalWidth||img.width,H0=img.naturalHeight||img.height,k=Math.min(1,max/Math.max(W0,H0)),c=document.createElement('canvas');c.width=Math.max(1,Math.round(W0*k));c.height=Math.max(1,Math.round(H0*k));const x=c.getContext('2d');x.fillStyle='#fff';x.fillRect(0,0,c.width,c.height);x.drawImage(img,0,0,c.width,c.height);
  const b=await new Promise(res=>c.toBlob(res,'image/jpeg',.85));return{jpg:new Uint8Array(await b.arrayBuffer()),w:c.width,h:c.height}}
function pdfDoc(W,H,pages,imgs){const lat=s=>{const u=new Uint8Array(s.length);for(let i=0;i<s.length;i++)u[i]=s.charCodeAt(i)&255;return u};const parts=[],offs=[];let len=0;const add=u=>{parts.push(u);len+=u.length};
  add(lat('%PDF-1.4\n%âãÏÓ\n'));const obj=(n,body)=>{offs[n]=len;(Array.isArray(body)?body:[`${n} 0 obj\n${body}\nendobj\n`]).forEach(b=>add(typeof b==='string'?lat(b):b))};
  const I0=5,P0=I0+imgs.length,N=P0+pages.length*2,xo=imgs.map((m,i)=>`/Im${i} ${I0+i} 0 R`).join(' ');
  obj(1,'<< /Type /Catalog /Pages 2 0 R >>');obj(2,`<< /Type /Pages /Kids [${pages.map((p,i)=>`${P0+i*2} 0 R`).join(' ')}] /Count ${pages.length} >>`);
  obj(3,'<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica /Encoding /WinAnsiEncoding >>');obj(4,'<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Bold /Encoding /WinAnsiEncoding >>');
  imgs.forEach((m,i)=>obj(I0+i,[`${I0+i} 0 obj\n<< /Type /XObject /Subtype /Image /Width ${m.w} /Height ${m.h} /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length ${m.jpg.length} >>\nstream\n`,m.jpg,'\nendstream\nendobj\n']));
  pages.forEach((p,i)=>{const n=P0+i*2,cb=lat(p);obj(n,`<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ${W} ${H}] /Resources << /Font << /F1 3 0 R /F2 4 0 R >>${xo?` /XObject << ${xo} >>`:''} >> /Contents ${n+1} 0 R >>`);obj(n+1,[`${n+1} 0 obj\n<< /Length ${cb.length} >>\nstream\n`,cb,'\nendstream\nendobj\n'])});
  const xr=len;let x=`xref\n0 ${N}\n0000000000 65535 f \n`;for(let i=1;i<N;i++)x+=String(offs[i]).padStart(10,'0')+' 00000 n \n';x+=`trailer\n<< /Size ${N} /Root 1 0 R >>\nstartxref\n${xr}\n%%EOF\n`;add(lat(x));return new Blob(parts,{type:'application/pdf'})}
async function exportDossier(){const r=room(),P=S.profile,IT=r.items.filter(i=>!i.test),G=legend(r),PW=595,PGH=842,M=40,CW=PW-2*M,mm=72/25.4,INK='0.122 0.165 0.180',MUT='0.373 0.416 0.424';
  const pages=[],imgs=[];let T=null,y=0;
  const np=()=>{T=[];pages.push(T);y=PGH-M};
  const txt=(x,yy,sz,t,b,col)=>T.push(`${col||INK} rg BT /${b?'F2':'F1'} ${sz} Tf ${x.toFixed(1)} ${yy.toFixed(1)} Td (${pdfStr(t)}) Tj ET`);
  const need=h=>{if(y-h<M+24)np()};
  const h1=t=>{need(60);txt(M,y-18,18,t,1);y-=28;T.push(`0.80 0.77 0.70 RG 0.8 w ${M} ${y.toFixed(1)} m ${PW-M} ${y.toFixed(1)} l S`);y-=16};
  const h2=t=>{need(34);txt(M,y-11,11.5,t,1);y-=19};
  const para=(t,sz=9.5,ind=0,col)=>wrapW(t,CW-ind,sz).forEach(l=>{need(sz+4);txt(M+ind,y-sz,sz,l,0,col);y-=sz+3.5});
  const img=(m,x,yTop,w,h)=>{imgs.push(m);T.push(`q ${w.toFixed(2)} 0 0 ${h.toFixed(2)} ${x.toFixed(2)} ${(yTop-h).toFixed(2)} cm /Im${imgs.length-1} Do Q`)};
  const rgt=(x,yy,sz,t,b,col)=>txt(x-tw(t,sz,b),yy,sz,t,b,col);
  const eur=n=>`${fmt(n)} €`,date=new Date().toLocaleDateString(LOC,{day:'numeric',month:'long',year:'numeric'});

  /* 1. Couverture et plan à l'échelle */
  np();txt(M,y-22,24,G.title,1);y-=40;txt(M,y,10,$h`${G.sub} · dossier du ${date}`,0,MUT);y-=26;
  const vb=planBox(r,IT),aH=380,s=[20,25,50,75,100,150,200,300].find(k=>vb.vw*10/k*mm<=CW&&vb.vh*10/k*mm<=aH)||300,iw=vb.vw*10/s*mm,ih=vb.vh*10/s*mm;
  h2($h`Plan coté · échelle 1:${s}`);
  const pl=await jpgOf(await svgImg(planSVG(r,{px:Math.round(iw/72*200),items:IT})),2400);img(pl,M+(CW-iw)/2,y,iw,ih);y-=ih+12;
  const bar=100*10/s*mm;T.push(`${INK} RG 1.2 w ${M} ${y} m ${(M+bar).toFixed(2)} ${y} l S ${M} ${y-4} m ${M} ${y+4} l S ${(M+bar).toFixed(2)} ${y-4} m ${(M+bar).toFixed(2)} ${y+4} l S`);txt(M+bar+6,y-3,8,$t('1 m (imprimer à 100 %, sans ajustement)'),0,MUT);y-=22;
  G.lines.forEach(([h,a])=>{if(!a.length)return;h2(h);a.forEach(t=>para(t,9,8))});

  /* 2. Rendus */
  const rend=[...PH.values()].filter(p=>kind(p)==='render'&&p.room===r.id).sort((a,b)=>(b.fav-a.fav)||(b.date-a.date)),cells=[];
  const ph=r.photo&&PH.get(r.photo);if(ph)cells.push({b:ph.blob,c:$t('Photo actuelle')});
  rend.slice(0,ph?5:6).forEach(p=>{const sc=r.scens.find(x=>x.id===p.scen);cells.push({b:p.blob,c:$h`${p.fav?$t('Favori · '):''}${p.ai?$t('Rendu IA'):$t('Essai')} du ${new Date(p.date).toLocaleDateString(LOC)}${sc&&r.scens.length>1?$h` · ${sc.name}`:''}`})});
  np();h1($t('Rendus'));
  if(!cells.length)para($t('Aucun rendu pour cette pièce pour l\'instant : ajoute une photo et des rendus dans l\'onglet Rendus.'),10,0,MUT);
  else{const gw=(CW-14)/2;let col=0,rowH=0;for(const c of cells){let m;try{m=await jpgOf(c.b,1400)}catch(e){continue}const w=gw,h=Math.min(gw*m.h/m.w,230);if(col===0)need(h+22);const fw=h*m.w/m.h,x=M+col*(gw+14)+(gw-fw)/2;img(m,x,y,fw,h);txt(M+col*(gw+14),y-h-11,8.5,c.c,0,MUT);rowH=Math.max(rowH,h+24);col++;if(col===2){col=0;y-=rowH;rowH=0}}if(col)y-=rowH}
  if(rend.length>cells.length-(ph?1:0))para($h`${rend.length-(cells.length-(ph?1:0))} autre(s) rendu(s) dans l'app, non repris ici (les favoris passent en premier).`,8.5,0,MUT);

  /* 3. Goûts et palette */
  np();h1($t('Goûts et palette'));
  const kv=(k,v)=>{if(!v)return;need(14);txt(M,y-9.5,9.5,k,1);const lines=wrapW(v,CW-130,9.5);lines.forEach((l,i)=>{if(i)need(13);txt(M+130,y-9.5,9.5,l);y-=13});y-=2};
  kv($t('Styles aimés'),P.liked.join(', '));kv($t('Styles à éviter'),P.disliked.join(', '));kv($t('Matières'),P.mats.join(', '));kv($t('Lumière'),P.light);kv($t('Ampleur'),LEVEL[+P.level]||'');kv($t('Couleurs à éviter'),P.avoid);kv($t('Envies et contraintes'),P.notes);kv($t('Consignes pièce'),r.extra);
  if(P.palette.length){y-=6;h2($t('Palette'));const n=P.palette.length,per=Math.min(6,n),sw=(CW-(per-1)*10)/per;P.palette.forEach((c,i)=>{const col=i%per;if(col===0){if(i)y-=82;need(80)}const x=M+col*(sw+10);T.push(`${pdfRGB(c)} rg 0.75 0.72 0.66 RG 0.6 w ${x.toFixed(1)} ${(y-50).toFixed(1)} ${sw.toFixed(1)} 50 re B`);txt(x,y-62,8.5,cname(c),1);txt(x,y-73,8,c.toUpperCase(),0,MUT)});y-=86}

  /* 4. Liste de courses et budget */
  np();h1($t('Liste de courses et budget'));const list=r.shop||[],{t,b}=shopTot(r),B=+P.budget||0;
  if(!list.length)para($t('Liste vide pour l\'instant (onglet Projet).'),10,0,MUT);
  else{const cx=[M,M+225,M+320,M+352,M+418,CW+M],hd=()=>{need(36);T.push(`0.94 0.92 0.88 rg ${M} ${(y-18).toFixed(1)} ${CW} 18 re f`);[[$t('Article'),0],[$t('Dimensions (cm)'),1]].forEach(([h,i])=>txt(cx[i]+4,y-12.5,8.5,h,1));rgt(cx[3]-4,y-12.5,8.5,$t('Qté'),1);rgt(cx[4]-4,y-12.5,8.5,$t('Prix'),1);rgt(cx[5]-46,y-12.5,8.5,$t('Total'),1);rgt(cx[5]-4,y-12.5,8.5,$t('Acheté'),1);y-=22};hd();
    list.forEach(x=>{const nm=wrapW(x.name||$t('Article'),cx[1]-cx[0]-8,9.5),dom0=/^https:\/\//.test(x.url||'')?(()=>{try{return new URL(x.url).hostname.replace(/^www\./,'')}catch(e){return''}})():'',dom=[x.store,dom0].filter(Boolean).join(' · '),rh=nm.length*12.5+(dom?10:0)+6;if(y-rh<M+24){np();hd()}
      nm.forEach((l,i)=>txt(cx[0]+4,y-10-i*12.5,9.5,l,0));if(dom)txt(cx[0]+4,y-10-nm.length*12.5+1,7.5,dom,0,MUT);
      const dims=+x.w&&+x.d?$h`${fmt(x.w)} × ${fmt(x.d)}${+x.h?$h` × ${fmt(x.h)}`:''}`:'–',q=+x.qty||1,p=+x.price||0;txt(cx[1]+4,y-10,9.5,dims);rgt(cx[3]-4,y-10,9.5,String(q));rgt(cx[4]-4,y-10,9.5,p?eur(p):'–');rgt(cx[5]-46,y-10,9.5,p?eur(p*q):'–',1);rgt(cx[5]-4,y-10,9.5,x.bought?'oui':'',0,'0.180 0.490 0.322');
      y-=rh;T.push(`0.88 0.86 0.81 RG 0.4 w ${M} ${y.toFixed(1)} m ${PW-M} ${y.toFixed(1)} l S`);y-=2});
    y-=14;need(120);const over=B&&t>B,row=(k,v,bo,col)=>{txt(M+250,y-10,10,k,bo,col);rgt(PW-M,y-10,10,v,bo,col);y-=16};
    row($t('Total prévu'),eur(t),1);row($t('Déjà acheté'),eur(b),0,'0.180 0.490 0.322');row($t('Reste à acheter'),eur(t-b));if(B){row($t('Budget de la pièce'),eur(B));row(over?$t('Dépassement'):$t('Marge restante'),eur(Math.abs(B-t)),1,over?'0.722 0.290 0.157':'0.180 0.490 0.322')}
    if(B){y-=8;const bw=CW-250,mx=Math.max(B,t),wb=bw*b/mx,wt=bw*(t-b)/mx,x0=M+250;T.push(`0.92 0.90 0.86 rg ${x0} ${(y-8).toFixed(1)} ${bw.toFixed(1)} 8 re f 0.180 0.490 0.322 rg ${x0} ${(y-8).toFixed(1)} ${wb.toFixed(1)} 8 re f ${over?'0.722 0.290 0.157':'0.247 0.416 0.565'} rg ${(x0+wb).toFixed(1)} ${(y-8).toFixed(1)} ${wt.toFixed(1)} 8 re f`);if(over){const xb=x0+bw*B/mx;T.push(`${INK} RG 1 w ${xb.toFixed(1)} ${(y-11).toFixed(1)} m ${xb.toFixed(1)} ${(y+3).toFixed(1)} l S`)}y-=16;para(over?$t('Vert : déjà acheté. Rouge : reste à acheter. Le trait marque le budget.'):$t('Vert : déjà acheté. Bleu : reste à acheter. Gris : marge.'),8,250,MUT)}}
  const sc=r.scens.find(x=>x.id===r.scen),C=sc&&scenCost(r,sc.items);
  if(C&&C.L.length){y-=10;h2($h`Coût de l'agencement${r.scens.length>1?$h` « ${sc.name} »`:''}`);C.L.forEach(l=>{need(13);txt(M+8,y-9.5,9.5,l.n);rgt(PW-M,y-9.5,9.5,l.p==null?l.why:eur(l.p),0,l.p==null?MUT:null);y-=13});if(C.keep)para($h`${C.keep} meuble(s) existant(s) gardé(s), sans coût.`,8.5,8,MUT)}

  pages.forEach((p,i)=>{T=p;txt(M,M-16,7.5,$h`Mon intérieur · ${G.title} · ${date}`,0,MUT);rgt(PW-M,M-16,7.5,`${i+1} / ${pages.length}`,0,MUT)});
  return pdfDoc(PW,PGH,pages.map(p=>p.join('\n')),imgs)}
async function offerDossier(){toast($t('Préparation du dossier PDF…'));let blob;try{blob=await exportDossier()}catch(e){console.error(e);return toast($t('Le dossier PDF n\'a pas pu être créé.'))}
  const r=room(),name=`dossier-${slug(r.name)}.pdf`,url=URL.createObjectURL(blob);EXP={blob,name};
  modal($h`<h3>Dossier du projet (PDF)</h3><p>A4, ${fmt(blob.size/1024)} Ko : plan coté à l'échelle, rendus (favoris en premier), goûts et palette, liste de courses avec le budget. Fait dans le téléphone, sans service extérieur.</p>
  <div class="bar">${canShareFiles()?$h`<button class="pri" data-expshare>Partager / enregistrer</button>`:''}<button data-expsave>Télécharger</button><a class="btn" href="${url}" target="_blank" rel="noopener">Ouvrir / imprimer</a><button data-close>Fermer</button></div><p class="note">Dans l'aperçu claude.ai, les téléchargements sont bloqués : utilise l'app installée depuis GitHub Pages.</p>`)}

/* ---------- Ensoleillement, prises, chauffage ---------- */
const DIRS=['nord','nord-est','est','sud-est','sud','sud-ouest','ouest','nord-ouest'];
const dirArt=d=>/^[eo]/.test(d)?$h`à l'${d}`:$h`au ${d}`,dirLe=d=>/^[eo]/.test(d)?$h`l'${d}`:$h`le ${d}`;
const dirName=b=>DIRS[Math.round((((b%360)+360)%360)/45)%8];
function bearings(r){if(r.north===''||r.north==null||!r.walls.length)return null;const W=wallInfo(r),f=w=>Math.atan2(-w.ny,-w.nx),a0=f(W[0]);return W.map(w=>(((+r.north+(f(w)-a0)*180/Math.PI)%360)+360)%360)}
const hh=h=>{let H=Math.floor(h),m=Math.round((h-H)*60);if(m===60){H++;m=0}return m?`${H} h ${String(m).padStart(2,'0')}`:`${H} h`};
const MASQ=/(?:masque la fenêtre du mur|covers the window on wall) ([A-Z])/;
function sunAdvice(r){const B=bearings(r),wins=r.ops.filter(o=>o.type==='fenetre'||o.type==='porte-fenetre');if(!B)return{rows:[],tips:wins.length?[$t('Indique vers où donne le mur A pour calculer l\'ensoleillement de chaque fenêtre.')]:[]};
  const rows=wins.map(o=>({o,b:B[o.wall],dir:dirName(B[o.wall]),hrs:sunHours(B[o.wall])})),ds=rows.map(x=>x.dir),tips=[],bed=/chambre/i.test(r.type);
  if(!wins.length)tips.push($t('Pas de fenêtre : mise sur un éclairage en trois points (plafonnier, lampe d\'appoint, lumière indirecte).'));
  if(ds.some(d=>/est/.test(d)&&!/ouest/.test(d)))tips.push(bed?$t('Soleil du matin : des rideaux occultants si tu veux dormir après le lever du jour, et le lit plutôt dos à la fenêtre ou de côté.'):$t('Soleil du matin : lumière idéale pour un coin petit-déjeuner ou un bureau.'));
  if(ds.some(d=>/sud|ouest/.test(d)))tips.push($t('Soleil fort l\'après-midi en été : voilage ou store, pas d\'écran face à la fenêtre ; les tissus et bois foncés y décolorent.'));
  if(wins.length&&ds.every(d=>d.startsWith('nord')))tips.push($t('Lumière douce et froide : blancs chauds, bois clair, un miroir face à la fenêtre pour renvoyer la lumière.'));
  return{rows,tips}}
const NEEDS=/lampe|chevet|bureau|t[ée]l[ée]|\btv\b|ordinateur|[ée]cran|enceinte|console|frigo|chargeur|liseuse|lit\b/i;
function powerCheck(r){const W=wallInfo(r),soc=r.ops.filter(o=>o.type==='prise').map(o=>{const w=W[o.wall];if(!w)return null;const t=(+o.offset||0)+(+o.width||0)/2;return{o,x:w.A[0]+w.ux*t+w.nx*5,y:w.A[1]+w.uy*t+w.ny*5}}).filter(Boolean),out=[];
  r.items.filter(it=>NEEDS.test($fr(it.name))).forEach(it=>{if(!soc.length){out.push({lv:'w',t:$h`${it.name} aura besoin d'électricité, mais aucune prise n'est saisie.`});return}const c=corners(it),d=Math.min(...soc.map(s=>Math.min(...c.map(([x,y])=>Math.hypot(x-s.x,y-s.y)))));out.push(d>150?{lv:'w',t:$h`${it.name} est à ${fmt(d)} cm de la prise la plus proche : prévois une rallonge ou rapproche-le.`}:{lv:'k',t:$h`${it.name} : prise à ${fmt(d)} cm.`})});
  soc.forEach(s=>{const hid=r.items.find(it=>inPoly(s.x,s.y,corners(it))&&+it.h>(+s.o.sill||30));if(hid)out.push({lv:'w',t:$h`La prise du mur ${L(s.o.wall)} (à ${fmt(s.o.offset)} cm du coin ${s.o.wall+1}) est cachée derrière ${hid.name} : vérifie qu'elle reste accessible.`})});return out}
function renderSun(){const r=room(),A=sunAdvice(r),pw=powerCheck(r),rad=r.ops.filter(o=>o.type==='radiateur'),has=r.north!==''&&r.north!=null;
  $('#sunCard').innerHTML=$h`<h3>Lumière, prises et chauffage</h3>
  <label class="f">Le mur A${r.walls[0]&&r.walls[0].label?$h` (${esc(r.walls[0].label)})`:''} donne vers<select data-b="room.north" data-n><option value="">je ne sais pas encore</option>${DIRS.map((d,i)=>$h`<option value="${i*45}"${has&&+r.north===i*45?' selected':''}>${dirLe(d)}</option>`).join('')}</select></label>
  <label class="f">Ville la plus proche (pour la hauteur du soleil)<select data-b="profile.city">${Object.entries(CITIES).map(([k,c])=>$h`<option value="${k}"${city()===c?' selected':''}>${esc(c[0])}</option>`).join('')}</select></label>
  <p class="note" style="margin-top:-4px">Ouvre l'app Boussole ou Google Maps en regardant par la fenêtre du mur A (direction vers l'extérieur).</p>
  ${A.rows.length?$h`<table class="stack" style="margin-top:8px"><thead><tr><th>Fenêtre</th><th>Exposition</th><th>Hiver</th><th>Mi-saison</th><th>Été</th></tr></thead><tbody>${A.rows.map(x=>$h`<tr><td>${OPS[x.o.type][0]} mur ${L(x.o.wall)}</td><td>${x.dir}</td>${x.hrs.map(h=>$h`<td>${h.first==null?$t('pas de soleil direct'):spanTxt(h)}</td>`).join('')}</tr>`).join('')}</tbody></table><p class="note">Heures de soleil direct (heure légale) calculées pour ${esc(city()[0])} le 21 décembre, le 22 septembre et le 21 juin, sans les immeubles ou arbres en face. Pour voir les taches de soleil, passe en vue 3D.</p>`:''}
  ${A.tips.map(t=>$h`<div class="msg" style="background:color-mix(in srgb,var(--oak) 35%,transparent)">${esc(t)}</div>`).join('')}
  <h3 style="margin-top:16px">Prises</h3>${pw.length?pw.map(x=>$h`<div class="msg ${x.lv}">${esc(x.t)}</div>`).join(''):$h`<p class="small">Saisis tes prises dans « Portes, fenêtres et équipements ». Les meubles nommés lampe, bureau, télé, chevet ou lit seront vérifiés.</p>`}
  <h3 style="margin-top:16px">Chauffage</h3><p class="small" style="margin:0">${rad.length?$h`${rad.length} radiateur${rad.length>1?'s':''} : ${rad.map(o=>$h`mur ${L(o.wall)}, ${fmt(o.width)} cm`).join(SEMI)}. Garde 15 cm devant (vérifié automatiquement) et évite les rideaux longs qui les couvrent.`:$t('Aucun radiateur saisi.')}</p>`}

/* ---------- Plan de déménagement ---------- */
function movePlan(r,F,T){const A=F.items.filter(i=>!i.test),B=T.items.filter(i=>!i.test),used=new Set(),pairs=[],key=i=>i.key||i.id;
  A.forEach(a=>{const b=B.find(x=>!used.has(x.id)&&key(x)===key(a))||B.find(x=>!used.has(x.id)&&a.inv&&x.inv===a.inv)||B.find(x=>!used.has(x.id)&&x.name===a.name&&+x.w===+a.w&&+x.d===+a.d);if(b)used.add(b.id);pairs.push({a,b:b||null})});
  const added=B.filter(x=>!used.has(x.id)),removed=pairs.filter(p=>!p.b).map(p=>p.a),moves=pairs.filter(p=>p.b&&(Math.hypot(p.a.x-p.b.x,p.a.y-p.b.y)>2||((((+p.b.rot||0)-(+p.a.rot||0))%360)+360)%360!==0)),stay=pairs.filter(p=>p.b&&!moves.includes(p));
  const cur=new Map(A.map(a=>[a.id,corners(a)]));removed.forEach(a=>cur.delete(a.id));const steps=removed.map(a=>({k:'out',t:$h`Sortir ${a.name} de la pièce (il n'est pas dans « ${T.name} »).`}));
  let todo=[...moves];for(let g=0;g<200&&todo.length;g++){const ready=todo.filter(m=>{const tg=corners(m.b);return![...cur.entries()].some(([id,c])=>id!==m.a.id&&overlap(tg,c))});
    if(ready.length){ready.sort((x,y)=>(+y.a.w*+y.a.d)-(+x.a.w*+x.a.d));const m=ready[0];cur.set(m.a.id,corners(m.b));steps.push({k:'move',m});todo=todo.filter(x=>x!==m);continue}
    const cand=todo.filter(m=>!m.parked).sort((x,y)=>(+x.a.w*+x.a.d)-(+y.a.w*+y.a.d))[0];
    if(!cand){todo.forEach(m=>steps.push({k:'conf',t:$h`${m.a.name} : sa place dans « ${T.name} » chevauche un meuble qui ne bouge pas. Corrige ce scénario.`}));break}
    cand.parked=true;cur.delete(cand.a.id);steps.push({k:'park',t:$h`Mettre ${cand.a.name} de côté (couloir ou milieu de la pièce) pour libérer la place.`})}
  added.forEach(b=>steps.push({k:'new',b}));return{steps,stay,moves,added,removed}}
let MV=null;
function openMove(){const r=room();if(!MV||MV.room!==r.id||!r.scens.some(s=>s.id===MV.from)||!r.scens.some(s=>s.id===MV.to))MV={room:r.id,from:r.scen,to:(r.scens.find(s=>s.id!==r.scen)||r.scens[0]).id};
  const F=r.scens.find(s=>s.id===MV.from),T=r.scens.find(s=>s.id===MV.to),opt=v=>r.scens.map(s=>$h`<option value="${esc(s.id)}"${s.id===v?' selected':''}>${esc(s.name)}</option>`).join('');let body='';
  if(F===T)body=$h`<p class="small">Choisis deux scénarios différents.</p>`;else{const P=movePlan(r,F,T),badges={},li=[];let n=0;
    const where=b=>{const nw=nearWall(r,b);return nw?(nw.d<=12?$h` contre le mur ${L(nw.i)}`:$h` à ${fmt(nw.d)} cm du mur ${L(nw.i)}`):''};
    if(P.moves.length)li.push($t('Vider les tiroirs et étagères des meubles à déplacer, dégager le sol, mettre des patins sous les pieds.'));
    P.steps.forEach(s=>{if(s.k==='move'){const a=s.m.a,b=s.m.b,rot=((((+b.rot||0)-(+a.rot||0))%360)+360)%360;n++;badges[b.id]=n;li.push($h`${n}. Déplacer ${a.name}${where(b)}${rot?$h`, tourné de ${rot}°`:''}${(+a.w*+a.d>=15000||+a.h>=150)?$t(' (à deux)'):''}.`)}else if(s.k==='new'){n++;badges[s.b.id]=n;li.push($h`${n}. Installer ${s.b.name} (nouveau)${where(s.b)}.`)}else li.push(s.t)});
    if(!li.length)li.push($t('Rien à déplacer : les deux scénarios sont identiques.'));
    body=$h`<div class="sheet">${planSVG(r,{items:T.items.filter(i=>!i.test),badges})}</div><p class="small">${P.moves.length} meuble${P.moves.length>1?'s':''} à déplacer, ${P.stay.length} restent en place${P.added.length?$h`, ${P.added.length} nouveau${P.added.length>1?'x':''}`:''}. Les numéros sur le plan suivent l'ordre.</p><ul class="mv">${li.map(t=>$h`<li><label><input type="checkbox"> ${esc(t)}</label></li>`).join('')}</ul>`}
  modal($h`<h3>Plan de déménagement</h3><div class="row"><label class="f">De<select id="mvFrom">${opt(MV.from)}</select></label><label class="f">Vers<select id="mvTo">${opt(MV.to)}</select></label></div>${body}<div class="bar"><button data-close>Fermer</button></div>`)}

/* ---------- Catalogue de meubles ---------- */
let CATF='all',CATQ='';const ST={garder:'À garder',acheter:'À acheter',idee:'Idée'};
const invStatus=id=>{const v=S.inv.find(x=>x.id===id);return v?(v.status||'garder'):null};
function usedIn(v){const o=[];S.rooms.forEach(r=>(r.scens||[{name:'',items:r.items}]).forEach(s=>{if(s.items.some(it=>it.inv===v.id&&!it.test))o.push(r.scens&&r.scens.length>1?$h`${r.name} (${s.name})`:r.name)}));return o}
function placeInv(id){const r=room(),v=S.inv.find(x=>x.id===id);if(!v)return;const p=poly(r),it={id:uid(),inv:v.id,name:v.name||$t('Meuble'),w:+v.w||80,d:+v.d||40,h:+v.h||75,x:0,y:0,rot:0,ouv:ENUMS.ouv.includes(v.ouv)?v.ouv:'',...(/angle|m[ée]ridienne/i.test($fr(v.name))&&+v.d>=120?{forme:'L',ld:Math.round(Math.min(95,v.d*.65)),lw:Math.round(Math.min(95,v.w*.42)),lc:'d'}:{})},c=candidates(r,it,r.items).top[0];
  if(c&&!c.e)Object.assign(it,{x:c.x,y:c.y,rot:c.rot});else{it.x=Math.round(p.reduce((s,q)=>s+q[0],0)/p.length);it.y=Math.round(p.reduce((s,q)=>s+q[1],0)/p.length)}
  r.items.push(it);S.sel=it.id;SG=null;save();renderItems();renderCatList();go('piece');S.view==='3d'?show3D():drawPlan();toast($h`${it.name} placé dans « ${r.name} ». Fais-le glisser ou « Suggérer une place ».`)}
function renderInv(){
  $('#invCard').innerHTML=$h`<h2>Catalogue de meubles</h2><p class="lead">Tes meubles à garder, à acheter et tes idées, réutilisables dans toutes les pièces et tous les scénarios. Leurs dimensions sont imposées dans les plans et les rendus.</p>
  <input id="catQ" type="search" placeholder="Rechercher (nom, matière, catégorie)" value="${esc(CATQ)}" style="width:100%;margin-bottom:10px" aria-label="Rechercher dans le catalogue">
  <div class="chips" style="margin-bottom:12px">${[['all',$t('Tous')],...Object.entries(ST)].map(([k,t])=>$h`<button class="chip ${CATF===k?'on':''}" data-catf="${k}">${t}</button>`).join('')}</div>
  <div id="catList"></div><button class="pri" data-addinv>＋ Ajouter un meuble au catalogue</button>`;renderCatList()}
function renderCatList(){const el=$('#catList');if(!el)return;const q=CATQ.trim().toLowerCase(),list=S.inv.filter(v=>(CATF==='all'||(v.status||'garder')===CATF)&&(!q||[v.name,v.finish||'',v.cat||''].map(t=>`${t} ${$t(t)}`).join(' ').toLowerCase().includes(q)));
  el.innerHTML=list.map(v=>{const ph=v.photo&&PH.get(v.photo),u=usedIn(v),id=esc(v.id);return $h`<div class="item"><div class="top">${ph?`<img class="thumb" src="${ph.url}" alt="">`:$h`<span class="thumb">photo</span>`}<input data-b="inv.${id}.name" value="${esc(v.name)}" placeholder="Nom" aria-label="Nom"><button class="ghost danger" data-delinv="${id}">Suppr.</button></div>
  <div class="row"><label class="f">Statut<select data-b="inv.${id}.status">${Object.entries(ST).map(([k,t])=>$h`<option value="${k}"${(v.status||'garder')===k?' selected':''}>${t}</option>`).join('')}</select></label><label class="f">Catégorie<input data-b="inv.${id}.cat" value="${esc(v.cat||'')}" placeholder="ex. rangement"></label></div>
  <div class="row3"><label class="f">Largeur<input type="number" inputmode="decimal" data-b="inv.${id}.w" value="${esc(v.w)}"></label><label class="f">Profondeur<input type="number" inputmode="decimal" data-b="inv.${id}.d" value="${esc(v.d)}"></label><label class="f">Hauteur<input type="number" inputmode="decimal" data-b="inv.${id}.h" value="${esc(v.h)}"></label></div>
  <label class="f">Couleur, matière<input data-b="inv.${id}.finish" value="${esc(v.finish||'')}"></label>
  ${(v.status||'garder')!=='garder'?$h`<div class="row"><label class="f">Prix (€)<input type="number" inputmode="decimal" data-b="inv.${id}.price" value="${esc(v.price||'')}"></label><label class="f">Lien<input type="url" data-b="inv.${id}.url" value="${esc(v.url||'')}" placeholder="https://"></label></div>`:''}
  <p class="small" style="margin:0 0 8px">${u.length?$h`Utilisé dans : ${esc(u.join(', '))}`:$t('Pas encore placé.')}</p>
  <div class="bar" style="margin:0"><label class="btn">${ph?$t('Changer la photo'):$t('Photo')}<input type="file" accept="image/*" data-invphoto="${id}"></label><button data-place="${id}">Placer dans « ${esc(room().name)} »</button>${+v.w>0&&+v.d>0?$h`<button data-arf="inv:${id}">Voir en RA</button>`:''}${(v.status||'garder')!=='garder'?$h`<button data-inv2shop="${id}">Aux courses</button>`:''}</div></div>`}).join('')||$h`<p class="small">Aucun meuble ne correspond.</p>`}

/* ---------- Historique des versions ---------- */
let HIST=[],lastAuto=0;
async function loadHist(){try{HIST=(await kvGet('hist'))||[]}catch(e){HIST=[]}lastAuto=(HIST.find(h=>h.auto)||{}).t||0}
async function pushHist(label,auto){HIST.unshift({id:uid(),t:Date.now(),label,auto:!!auto,data:JSON.stringify(S)});const au=HIST.filter(h=>h.auto);if(au.length>40){const drop=new Set(au.slice(40).map(h=>h.id));HIST=HIST.filter(h=>!drop.has(h.id))}HIST=HIST.slice(0,90);await kvSet('hist',HIST);renderHist()}
function autoHist(){if(Date.now()-lastAuto>5*60e3){lastAuto=Date.now();pushHist($t('Enregistrement automatique'),true)}}
function histSum(h){try{const o=JSON.parse(h.data),n=o.rooms.reduce((s,r)=>s+(r.items||[]).length,0);return $h`${o.rooms.length} pièce${o.rooms.length>1?'s':''}, ${n} meuble${n>1?'s':''} placés, ${o.inv.length} au catalogue`}catch(e){return''}}
function renderHist(){const el=$('#histList');if(!el)return;el.innerHTML=HIST.slice(0,30).map(h=>$h`<div class="item" style="display:flex;gap:10px;align-items:center;flex-wrap:wrap"><div style="flex:1;min-width:160px"><strong>${esc(h.label)}</strong><div class="small">${new Date(h.t).toLocaleString(LOC,{dateStyle:'medium',timeStyle:'short'})} · ${esc(histSum(h))}</div></div><button data-restore="${esc(h.id)}">Restaurer</button><button class="ghost danger" data-delhist="${esc(h.id)}" aria-label="Supprimer cette version">×</button></div>`).join('')||$h`<p class="small">Pas encore de version enregistrée.</p>`}
async function restoreHist(id){const h=HIST.find(x=>x.id===id);if(!h)return;await pushHist($t('Avant restauration'));const back=HIST[0];{let o=null;try{o=cleanState(JSON.parse(h.data))}catch(e){}if(!o)return toast($t('Cette version est illisible.'));S=o}S.rooms.forEach(migrateRoom);save();all();go('donnees');toast($h`Version du ${new Date(h.t).toLocaleString(LOC,{dateStyle:'short',timeStyle:'short'})} restaurée`,()=>{const o=cleanState(JSON.parse(back.data));if(!o)return;S=o;S.rooms.forEach(migrateRoom);save();all();go('donnees')})}

/* ---------- Clics et changements des fonctions avancées ---------- */
function extraClick2(b,d,r,P){
  if(arfClick(d))return true;
  if('ar' in d){startAR();return true}
  if('arscan' in d){startARScan();return true}
  if('aruse' in d){arUse();return true}
  if('arend' in d){if(AR)AR.session.end();return true}
  if('exppng' in d){offerExport('png');return true}
  if('exppdf' in d){offerExport('pdf');return true}
  if('dossier' in d){offerDossier();return true}
  if('expshare' in d&&EXP){navigator.share({files:[new File([EXP.blob],EXP.name,{type:EXP.blob.type})],title:EXP.name}).catch(()=>{});return true}
  if('expsave' in d&&EXP){try{const a=document.createElement('a');a.href=URL.createObjectURL(EXP.blob);a.download=EXP.name;document.body.appendChild(a);a.click();a.remove()}catch(e){}return true}
  if('move' in d&&b.tagName==='BUTTON'){openMove();return true}
  if(d.catf){CATF=d.catf;renderInv();return true}
  if(d.inv2shop){const v=S.inv.find(x=>x.id===d.inv2shop);if(v){r.shop.push({id:uid(),inv:v.id,name:v.name||$t('Meuble'),w:v.w,d:v.d,h:v.h,price:v.price||'',qty:1,url:v.url||'',bought:false});save();renderShop();toast($h`${v.name||$t('Meuble')} ajouté aux courses de « ${r.name} »`)}return true}
  if(d.tocat){const it=r.items.find(o=>o.id===d.tocat);if(it){const v={id:uid(),name:it.name,w:it.w,d:it.d,h:it.h,finish:'',photo:null,status:'acheter',cat:'',ouv:it.ouv||''};S.inv.push(v);it.inv=v.id;save();renderItems();renderInv();toast($h`${it.name} ajouté au catalogue (à acheter)`)}return true}
  if('snap' in d){const n=($('#histName')||{}).value||$t('Version manuelle');pushHist(n.trim()||$t('Version manuelle'));toast($t('Version enregistrée'));return true}
  if(d.restore){const h=HIST.find(x=>x.id===d.restore);if(h)modal($h`<h3>Restaurer cette version ?</h3><p>${esc(h.label)}, ${new Date(h.t).toLocaleString(LOC,{dateStyle:'full',timeStyle:'short'})}.</p><p class="small">${esc(histSum(h))}. L'état actuel est d'abord enregistré dans l'historique, et les photos ne changent pas.</p><div class="bar"><button class="pri" data-dorestore="${esc(h.id)}" data-close>Restaurer</button><button data-close>Annuler</button></div>`);return true}
  if(d.dorestore){restoreHist(d.dorestore);return true}
  if(d.delhist){const i=HIST.findIndex(x=>x.id===d.delhist),h=HIST.splice(i,1)[0];kvSet('hist',HIST);renderHist();toast($t('Version supprimée'),()=>{HIST.splice(i,0,h);kvSet('hist',HIST);renderHist()});return true}
  return false}

/* ---------- Rendus IA directs (API Gemini, clé de l'utilisateur gardée sur ce téléphone) ----------
   La clé est rangée à part (IndexedDB « gemkey »), jamais dans l'état S : elle ne part donc
   ni dans les sauvegardes, ni dans l'historique des versions, ni dans le dépôt. */
const GEM_API='https://generativelanguage.googleapis.com/v1beta/models/';
const TAR=globalThis.TARIFS_IA;// tarifs : tout est dans tarifs-ia.js
const GEM_MODELS=TAR.gemini.modeles.map(m=>({id:m.id,name:m.nom,p:m.p}));
const GEM_VAR=['Variante fidèle : reste au plus près de mes consignes et de ma palette.',
  'Variante plus audacieuse : ose davantage sur les couleurs et les matières, toujours dans ma palette et mon budget.',
  'Variante épurée : moins d\'objets, des surfaces dégagées, une ambiance très calme.',
  'Variante chaleureuse : davantage de textiles, de bois et de lumières d\'appoint.'];
/* Fournisseurs d'images : Gemini (par défaut) ou OpenAI. Chaque clé est rangée à part dans IndexedDB
   (« gemkey », « oaikey »), jamais dans l'état S, les sauvegardes, l'historique ni le dépôt. */
const OAI_API='https://api.openai.com/v1/';
const PROVIDERS={gemini:{name:'Google Gemini (Nano Banana)',keyUrl:'https://aistudio.google.com/apikey',ph:'AIza…',re:/^[A-Za-z0-9_\-]{20,80}$/,kv:'gemkey'},
  openai:{name:'OpenAI (gpt-image)',keyUrl:'https://platform.openai.com/api-keys',ph:'sk-…',re:/^[A-Za-z0-9_\-]{20,200}$/,kv:'oaikey',model:TAR.openai.image.modele}};
const oaiDead=m=>TAR.openai.image.arretes.includes(m);// modèle d'images arrêté par OpenAI
let GEM={key:'',okey:'',provider:'gemini',omodel:TAR.openai.image.modele,model:GEM_MODELS[0].id,n:3,size:'1K',furn:true,guide:true},GEMST={},GEMRUN=null,GEMAV=null;
const gemCurKey=()=>GEM.provider==='openai'?GEM.okey:GEM.key;
async function gemLoad(){try{GEM.key=(await kvGet('gemkey'))||'';GEM.okey=(await kvGet('oaikey'))||'';const c=await kvGet('gemcfg');if(c&&typeof c==='object'){if(c.provider in PROVIDERS)GEM.provider=c.provider;if(typeof c.omodel==='string'&&/^[A-Za-z0-9.\-_]{3,60}$/.test(c.omodel)&&!oaiDead(c.omodel))GEM.omodel=c.omodel;GEM.guide=c.guide!==false;if(typeof c.model==='string'&&/^[a-z0-9.\-]{3,60}$/.test(c.model))GEM.model=c.model;if([1,2,3,4].includes(c.n))GEM.n=c.n;if(['1K','2K'].includes(c.size))GEM.size=c.size;GEM.furn=c.furn!==false}const s=await kvGet('gemstats');if(s&&typeof s==='object')GEMST=s;BUD=budClean(await kvGet('gembudget'));AIP=await aiRead();LOG=logClean(await kvGet('gemlog'))}catch(e){}}
function gemCfgSave(){kvSet('gemcfg',{provider:GEM.provider,omodel:GEM.omodel,model:GEM.model,n:GEM.n,size:GEM.size,furn:GEM.furn,guide:GEM.guide})}
const gemPrice=(m,s)=>{if(GEM.provider!=='gemini')return null;const x=GEM_MODELS.find(q=>q.id===m);return x?x.p[s]||x.p['1K']:null};
const curModel=()=>GEM.provider==='openai'?GEM.omodel:GEM.model;
// Consignes de mesures ajoutées à chaque envoi : l'IA ne doit pas modifier la géométrie de la pièce.
const GEM_GEO='Contraintes de mesures, impératives : garde exactement la géométrie de la pièce. Ne déplace, n\'agrandis et ne supprime ni mur, ni porte, ni fenêtre, ni radiateur, ni prise. Garde le cadrage, la perspective et les proportions de l\'image 1. Les meubles ajoutés ou remplacés doivent tenir aux dimensions indiquées dans la demande, sans dépasser sur une porte ou une fenêtre, et garder un passage libre. En cas de doute, change la décoration (couleurs, matières, textiles, luminaires, objets) plutôt que la structure.';
const usd=(v,d=2)=>v.toLocaleString(LOC,{minimumFractionDigits:2,maximumFractionDigits:d})+' $';
const gemMonth=()=>new Date().toISOString().slice(0,7);
/* ---------- Plafond de dépense IA (garde-fou local, par mois) ----------
   Estime le coût de chaque appel payant (images Gemini / OpenAI, détection des meubles), le cumule sur cet appareil
   (IndexedDB « gembudget », jamais dans l'état S ni les sauvegardes) et bloque les appels une fois le plafond atteint.
   Ce n'est qu'une estimation faite par l'app : seul un plafond de budget chez le fournisseur protège vraiment.
   Les tarifs sont en dollars ; pour rester prudent, 1 $ est compté comme 1 € (un euro vaut en général un peu plus). */
const BUD_WARN=.8,BUD_MIN=.5,BUD_MAX=500,BUD_RATE=TAR.euroParDollar,BUD_OAI=TAR.openai.imageRepli,BUD_DET=TAR.detection.repli;// BUD_OAI : image « haute qualité » 1536×1024, repli si l'usage n'est pas renvoyé
let BUD={cap:5,on:true,months:{}},BUD_RES=0;
function budClean(o){const b={cap:5,on:true,months:{}};if(!o||typeof o!=='object')return b;const c=+o.cap;if(Number.isFinite(c)&&c>=BUD_MIN&&c<=BUD_MAX)b.cap=Math.round(c*100)/100;b.on=o.on!==false;
  if(o.months&&typeof o.months==='object')for(const k of Object.keys(o.months).slice(0,120)){const m=o.months[k],sp=m&&+m.spent,n=m&&+m.n;if(/^\d{4}-\d{2}$/.test(k)&&Number.isFinite(sp)&&sp>=0)b.months[k]={spent:Math.round(sp*1e4)/1e4,n:Number.isFinite(n)&&n>0?Math.floor(n):0}}
  return b}
const budSpent=()=>(BUD.months[gemMonth()]||{spent:0}).spent;
const eur=v=>v.toLocaleString(LOC,{minimumFractionDigits:2,maximumFractionDigits:2})+' €';
function budState(){if(!BUD.on)return'off';const s=budSpent();return s>=BUD.cap?'block':s>=BUD.cap*BUD_WARN?'warn':'ok'}
function budMsg(est){const s=budSpent();return s>=BUD.cap?$h`Plafond de dépense IA atteint : environ ${eur(s)} sur ${eur(BUD.cap)} ce mois-ci. Les appels payants sont bloqués. Pour continuer, relève le plafond ou remets le compteur à zéro dans la carte « Plafond de dépense IA ».`
  :$h`Cette demande (environ ${eur(est)}) dépasserait le plafond de dépense IA : il reste ${eur(Math.max(0,BUD.cap-s-BUD_RES))} sur ${eur(BUD.cap)} ce mois-ci. Réduis le nombre de variantes ou relève le plafond.`}
// Réserve le coût estimé avant l'appel (les variantes partent en parallèle) ; refuse si le plafond serait dépassé.
function budReserve(est){const e=est*BUD_RATE;if(BUD.on&&budSpent()+BUD_RES+e>BUD.cap+1e-9){const x=new Error(budMsg(e));x.budget=true;throw x}
  const tk={est:BUD.on?e:0};BUD_RES+=tk.est;return tk}
function budRelease(tk){BUD_RES=Math.max(0,BUD_RES-tk.est);tk.est=0}
function budSave(){kvSet('gembudget',BUD)}
// Enregistre le coût réel estimé d'un appel réussi (usd = coût en dollars) ; prévient en passant le seuil de 80 %.
function budCommit(tk,usd,meta){budRelease(tk);const v=Math.max(0,+usd||0)*BUD_RATE;if(meta)logAdd(meta,v);if(!(v>0)){if(meta)budRender();return}const m=gemMonth(),before=budState(),o=BUD.months[m]||(BUD.months[m]={spent:0,n:0});
  o.spent=Math.round((o.spent+v)*1e4)/1e4;o.n++;budSave();const after=budState();
  if(after==='block'&&before!=='block')toast($h`Plafond de dépense IA atteint (${eur(o.spent)} sur ${eur(BUD.cap)}) : les prochains appels sont bloqués.`);
  else if(after==='warn'&&before==='ok')toast($h`Attention : 80 % du plafond de dépense IA atteint (${eur(o.spent)} sur ${eur(BUD.cap)}).`);
  budRender()}
const gemImgUsd=(m,s)=>{const x=GEM_MODELS.find(q=>q.id===m);return x?x.p[s]||x.p['1K']:TAR.gemini.imageInconnue};// modèle inconnu : tarif le plus haut
const gemTokUsd=u=>u&&typeof u==='object'?((+u.promptTokenCount||0)*TAR.gemini.texte.entree+((+u.candidatesTokenCount||0)+(+u.thoughtsTokenCount||0))*TAR.gemini.texte.sortie)/1e6:0;// tarif texte prudent, par million de jetons
function oaiUsd(u){if(!u||typeof u!=='object')return BUD_OAI;const T=TAR.openai.jetons;const d=u.input_tokens_details||{},tx=+d.text_tokens,im=+d.image_tokens,inT=+u.input_tokens||0,out=+u.output_tokens||0;
  const inUsd=Number.isFinite(tx)&&Number.isFinite(im)&&tx+im>0?(tx*T.texteEntree+im*T.imageEntree)/1e6:inT*T.imageEntree/1e6;const v=inUsd+out*T.sortie/1e6;return v>0?v:BUD_OAI}
/* ---------- IA et confidentialité : accord, réglage, aperçu, contrôle à l'envoi ----------
   Aucune donnée ne part vers une IA sans trois choses : un accord donné pour ce service (éteint au départ), un aperçu
   validé de ce qui part, et un dernier contrôle juste avant l'envoi (aiGuard) qui relit le réglage enregistré.
   L'envoi se fait à partir du « ticket » créé par l'aperçu : ce qui n'a pas été montré ne peut pas partir.
   Réglage rangé à part (IndexedDB « iaprefs »), jamais dans l'état S ni les sauvegardes : importer une sauvegarde n'allume pas l'IA.
   Durées et conditions : relevées sur les pages officielles listées dans « src », à la date AI_CHECK.
   Si ce texte change sur le fond, augmenter AI_V : l'IA s'éteint et l'accord est redemandé. */
const AI_V=1,AI_CHECK='2026-12-25';
const AI_SVC={
  gemini:{name:'Google (API Gemini)',keep:'Jusqu\'à 55 jours, pour repérer les abus. Des employés autorisés de Google peuvent alors y accéder. Les journaux de ton compte AI Studio peuvent aussi garder les demandes, 55 jours au plus par défaut.',
    train:'Non avec une clé payante, ni en Europe, en Suisse ou au Royaume-Uni. Ailleurs, avec une clé gratuite, Google peut s\'en servir pour améliorer ses produits et des personnes peuvent les lire.',
    pay:'Oui : les demandes sont facturées par Google sur ta clé. Le plafond de dépense de l\'app limite le risque.',
    src:[['Conditions de l\'API Gemini','https://ai.google.dev/gemini-api/terms'],['Surveillance des abus','https://ai.google.dev/gemini-api/docs/usage-policies'],['Journaux','https://ai.google.dev/gemini-api/docs/logs-policy']]},
  openai:{name:'OpenAI (API)',keep:'Jusqu\'à 30 jours, pour repérer les abus, ou plus si la loi l\'exige. Une image signalée par leur filtre de protection des mineurs peut être gardée pour être examinée.',
    train:'Non par défaut, sauf si tu l\'as accepté dans ton compte OpenAI.',
    pay:'Oui : les demandes sont facturées par OpenAI sur ta clé. Le plafond de dépense de l\'app limite le risque.',
    src:[['Données envoyées à l\'API OpenAI','https://developers.openai.com/api/docs/guides/your-data']]},
  partage:{name:'Google (appli Gemini, par le menu de partage)',keep:'18 mois par défaut, durée à changer dans ton compte Google. Les échanges relus par des personnes sont gardés jusqu\'à 3 ans, même si tu effaces ton historique.',
    train:'Oui, sauf si tu coupes ce réglage dans l\'historique de Gemini. Des personnes peuvent relire une partie des échanges.',
    pay:'Selon ton compte Google. L\'app ne facture rien et ne voit pas ce coût. Si tu choisis une autre appli que Gemini, ce sont ses règles qui s\'appliquent.',
    src:[['Confidentialité de l\'appli Gemini','https://support.google.com/gemini/answer/13594961']]}};
const aiHas=(o,k)=>Object.prototype.hasOwnProperty.call(o,k);
function aiClean(o){const c={v:AI_V,ok:{},mode:'limite'};if(!o||typeof o!=='object'||o.v!==AI_V)return c;
  for(const k of Object.keys(AI_SVC))if(o.ok&&o.ok[k]===true)c.ok[k]=true;if(o.mode==='complet')c.mode='complet';return c}
let AIP=aiClean(null);
const aiOn=p=>AIP.ok[p]===true,aiAny=()=>Object.keys(AI_SVC).some(aiOn),aiFull=()=>AIP.mode==='complet';
// Copie immédiate dans localStorage le temps que l'écriture se termine : fermer l'app juste après « Éteindre » n'annule pas le choix.
const AI_WAIT='atelier-deco-ia';
async function aiRead(){let w=null;try{w=JSON.parse(localStorage.getItem(AI_WAIT))}catch(e){}return aiClean(w||await kvGet('iaprefs'))}
async function aiSave(){const j=JSON.stringify(AIP);try{localStorage.setItem(AI_WAIT,j)}catch(e){}renderIA();renderAI();
  if(await kvSet('iaprefs',JSON.parse(j)))try{if(localStorage.getItem(AI_WAIT)===j)localStorage.removeItem(AI_WAIT)}catch(e){}}
function aiStop(){if(GEMRUN)GEMRUN.abort();if(DET&&DET.busy)DET.busy.abort()}
const aiErr=t=>Object.assign(new Error(t),{ia:true});
// Règle ajoutée à chaque demande, quel que soit le réglage.
const AI_RULE='Règle de confidentialité, impérative : si une personne apparaît sur une image, ne l\'identifie pas, ne la décris pas et ne donne aucun avis sur son physique ni sur son âge. N\'ajoute aucune personne. Un rectangle noir uni cache un élément : n\'essaie pas de deviner ce qu\'il cache.';
/* Un JPEG refait par l'app ne contient que l'image. Tout bloc EXIF, XMP, IPTC ou commentaire (date, lieu, appareil) fait refuser l'envoi. */
function jpegPlain(u){if(u.length<4||u[0]!==0xFF||u[1]!==0xD8)return false;let i=2;
  while(i+3<u.length){if(u[i]!==0xFF)return false;const m=u[i+1];if(m===0xFF){i++;continue}if(m===0xDA)return true;if((m>=0xE0&&m<=0xEF&&m!==0xE0&&m!==0xE2&&m!==0xEE)||m===0xFE)return false;i+=2+(u[i+2]<<8|u[i+3])}
  return false}
const AI_TK=new WeakMap();// ticket validé dans l'aperçu -> nombre d'envois restants
/* Dernier contrôle, juste avant chaque envoi. L'accord et le réglage doivent être bons en mémoire ET dans le stockage
   (un autre onglet a pu éteindre l'IA). tk=null : simple vérification de clé, sans image ni texte. */
async function aiGuard(prov,tk){let plain=true;if(tk&&AI_TK.has(tk))for(const x of tk.imgs)if(!jpegPlain(new Uint8Array(await x.blob.arrayBuffer())))plain=false;
  const st=await aiRead();
  if(!aiOn(prov)||st.ok[prov]!==true)throw aiErr($t('L\'IA est éteinte pour ce service : rien n\'a été envoyé.'));
  if(tk===null)return;
  const left=tk&&AI_TK.get(tk);if(!left||tk.prov!==prov)throw aiErr($t('Envoi bloqué : cette demande n\'a pas été validée dans un aperçu.'));
  if(!(aiFull()&&st.mode==='complet')&&tk.imgs.some(x=>!x.app&&x.person!==false))throw aiErr($t('Envoi bloqué : le réglage « Données limitées » interdit une image où une personne peut être visible.'));
  if(!plain)throw aiErr($t('Envoi bloqué : une image contient encore des informations cachées (date, lieu).'));
  AI_TK.set(tk,left-1)}
const aiTxt=(tk,k=0)=>tk.suffix[k]?tk.text+'\n'+tk.suffix[k]:tk.text;
const aiDate=()=>new Date(AI_CHECK+'T12:00:00Z').toLocaleDateString(LOC,{day:'numeric',month:'long',year:'numeric',timeZone:'UTC'});
/* Information affichée à l'activation, relisible à tout moment dans Projet › Données. */
function aiInfo(p,why){if(!aiHas(AI_SVC,p))return;const V=AI_SVC[p],on=aiOn(p),part=p==='partage';
  modal($h`<h3>${on?$t('L\'IA et tes données'):$t('Activer l\'IA ?')}</h3>${why?$h`<div class="msg w" style="margin:0 0 10px">${esc(why)}</div>`:''}
  <dl class="aidl"><dt>Chez qui</dt><dd>${esc($t(V.name))}</dd>
  <dt>Ce qui part</dt><dd>${part?$t('Les images et le texte que tu valides dans l\'aperçu.'):$t('Les images et le texte que tu valides dans l\'aperçu, et ta clé.')} ${$t('Le texte contient tes cotes, tes meubles, tes goûts, ton budget, tes achats, tes notes et les noms de tes pièces.')}</dd>
  <dt>Ce qui ne part jamais</dt><dd>La date et le lieu enregistrés dans tes photos, tes autres photos et tes sauvegardes.</dd>
  <dt>Combien de temps c'est gardé</dt><dd>${esc($t(V.keep))}</dd>
  <dt>Entraîner ou améliorer des produits</dt><dd>${esc($t(V.train))}</dd>
  <dt>Payant</dt><dd>${esc($t(V.pay))}</dd></dl>
  <p><strong>Une donnée envoyée ne peut plus être reprise.</strong></p>
  <p class="small">Pour éteindre l'IA : Projet › Données › « IA et confidentialité ».</p>
  <p class="note">Vérifié le ${esc(aiDate())} : ${V.src.map(([t,u])=>`<a href="${u}" target="_blank" rel="noopener">${esc($t(t))}</a>`).join(', ')}. Ces règles peuvent changer. <a href="confidentialite.html" target="_blank" rel="noopener">Page de confidentialité</a></p>
  <div class="bar">${on?$h`<button data-close>Fermer</button><button class="danger" data-aioff="${p}" data-close>Éteindre l'IA</button>`:$h`<button class="pri" data-aiyes="${p}">Activer</button><button data-close>Pas maintenant</button>`}</div>`)}
// Vrai si le service est allumé ; sinon explique pourquoi la fonction est indisponible et propose l'information.
function aiNeed(p){if(aiOn(p))return true;aiInfo(p,$t('Cette fonction a besoin de l\'IA, qui est éteinte.'));return false}
const AI_FN=[['Rendu d\'image',()=>GEM.provider],['Retouche d\'une zone',()=>GEM.provider],['Pièce vidée',()=>GEM.provider],['Détection des meubles',()=>GEM.provider],['Partage vers l\'appli Gemini',()=>'partage']];
function aiFnWhy(p){if(!aiOn(p))return $h`indisponible : l'IA est éteinte pour ${$t(AI_SVC[p].name)}`;if(p==='partage')return'';
  if(!(p==='openai'?GEM.okey:GEM.key))return $t('indisponible : il manque ta clé (onglet Rendus)');if(budState()==='block')return $t('indisponible : le plafond de dépense est atteint');return''}
function renderAI(){const el=$('#aiCard');if(!el||!S)return;
  el.innerHTML=$h`<h2>IA et confidentialité</h2><p class="lead">${aiAny()?$t('L\'IA est allumée. Chaque envoi demande ton accord, après un aperçu.'):$t('L\'IA est éteinte. Aucune image ni aucun texte ne part vers une IA.')}</p>
  ${Object.entries(AI_SVC).map(([k,V])=>$h`<div class="item"><strong>${esc($t(V.name))}</strong> · ${aiOn(k)?$t('allumée'):$t('éteinte')}<div class="bar">${aiOn(k)?$h`<button data-aiinfo="${k}">Relire l'information</button><button class="danger" data-aioff="${k}">Éteindre</button>`:$h`<button data-aiinfo="${k}">Lire et activer</button>`}</div></div>`).join('')}
  ${aiAny()?$h`<div class="bar"><button class="danger" data-aioff="tout">Tout éteindre</button></div>`:''}
  <h3 style="margin-top:16px">Ce que l'IA peut recevoir</h3>
  <div role="radiogroup" aria-label="Ce que l'IA peut recevoir"><label class="aimode"><input type="radio" name="aimode" value="limite" ${aiFull()?'':'checked'}><span><b>Données limitées</b> (objets seuls, sans personnes)<small>Tu gagnes : aucune image ne part sans que tu confirmes que personne n'y est visible. Tu peux masquer une zone. Rien de plus ne part.</small></span></label>
  <label class="aimode"><input type="radio" name="aimode" value="complet" ${aiFull()?'checked':''}><span><b>Données complètes</b> (avec visage)<small>Tu gagnes : tu peux envoyer une photo où quelqu'un apparaît, sans la masquer. En plus, part : l'image de cette personne, visage compris.</small></span></label></div>
  <p class="note">L'app ne sait pas reconnaître une personne toute seule : c'est toi qui regardes chaque image dans l'aperçu. Dans les deux cas, la date et le lieu sont retirés, et l'IA reçoit la consigne de n'identifier personne et de ne juger ni le physique ni l'âge.</p>
  <h3 style="margin-top:16px">Fonctions</h3><ul class="small" style="margin:0;padding-left:18px">${AI_FN.map(([t,f])=>{const w=aiFnWhy(f());return $h`<li>${esc($t(t))} : ${w?esc(w):$t('disponible')}</li>`}).join('')}</ul>
  <p class="small"><a href="confidentialite.html" target="_blank" rel="noopener">Page de confidentialité</a></p>`}
/* ---------- Aperçu avant envoi ----------
   o : {prov, title, text, suffix (un par variante), imgs:[{blob,what,app,pair,enc}], n (envois permis), cost, note, run(ticket)}.
   app : image dessinée par l'app sans aucune photo dedans. pair : même cadrage que l'image n° pair, suit sa réponse et ses masques. */
let AP=null;
const apFree=()=>{if(AP)AP.imgs.forEach(x=>URL.revokeObjectURL(x.url))};
async function aiPreview(o){if(!aiNeed(o.prov))return;const imgs=[];
  for(const x of o.imgs){const blob=x.enc?x.blob:await shrink(x.blob,2048);imgs.push({what:x.what,app:x.app===true,pair:x.pair,orig:blob,blob,url:URL.createObjectURL(blob),rects:[],person:null})}
  apFree();AP={prov:o.prov,title:o.title,text:o.text.slice(0,28000)+'\n\n'+$t(AI_RULE),suffix:o.suffix||[],n:o.n||1,cost:o.cost||'',note:o.note||'',run:o.run,imgs,mask:-1,busy:false,txt:false};apDraw(true)}
const apAsk=x=>!x.app&&x.pair==null&&!aiFull();
function apWhy(){if(AP.busy)return $t('Masque en cours…');if(aiFull())return'';const q=AP.imgs.filter(apAsk);
  if(q.some(x=>x.person===true))return $t('« Données limitées » : une image où une personne est visible ne peut pas partir. Masque la personne, choisis une autre photo, ou change le réglage dans Projet › Données.');
  return q.some(x=>x.person===null)?$t('Pour chaque photo, dis si une personne est visible.'):''}
function apDraw(first){const w=$('#modal'),y=w.scrollTop,why=apWhy();
  modal($h`<h3>${esc(AP.title)}</h3><p>Ces données quittent ton téléphone et sont reçues par <strong>${esc($t(AI_SVC[AP.prov].name))}</strong>. Une fois envoyées, elles ne peuvent plus être reprises.</p>
  ${AP.imgs.map((x,i)=>$h`<div class="item"><div class="apim${AP.mask===i?' on':''}" data-apim="${i}"><img src="${x.url}" alt="Image envoyée ${i+1}" draggable="false"><i hidden></i></div><p class="small" style="margin:4px 0">Image ${i+1} : ${esc(x.what)}</p>
    ${x.app?$h`<p class="note">Dessinée par l'app, sans photo.</p>`:x.pair!=null?$h`<p class="note">Même image que la ${x.pair+1} : elle suit ta réponse et tes masques.</p>`:$h`${apAsk(x)?$h`<div class="chips" role="group" aria-label="Personne visible ?"><button class="chip ${x.person===false?'on':''}" aria-pressed="${x.person===false}" data-apwho="${i}:non">Personne n'est visible</button><button class="chip ${x.person===true?'on':''}" aria-pressed="${x.person===true}" data-apwho="${i}:oui">Quelqu'un est visible</button></div>`:''}<div class="bar"><button data-apmask="${i}">${AP.mask===i?$t('Trace un rectangle sur l\'image'):$t('Masquer une zone')}</button>${x.rects.length?$h`<button class="ghost" data-apunmask="${i}">Retirer les masques</button>`:''}</div>`}</div>`).join('')}
  <details id="apTxt"${AP.txt?' open':''}><summary>Texte envoyé (à lire : il peut contenir tes notes)</summary><pre class="aptxt">${esc(AP.text)}</pre>${AP.suffix.filter(Boolean).length?$h`<p class="small">Ajouté selon la variante :</p><pre class="aptxt">${esc(AP.suffix.join('\n'))}</pre>`:''}</details>
  ${AP.imgs.length?$h`<p class="small">Date et lieu retirés des images.</p>`:''}${AP.n>1&&AP.suffix.length?$h`<p class="small">Envoyé ${AP.n} fois, une par variante.</p>`:''}
  ${aiFull()&&AP.imgs.some(x=>!x.app)?$h`<div class="msg w">Réglage « Données complètes » : si une personne est visible, son image part aussi. Demande-lui son accord.</div>`:''}
  ${AP.note?$h`<div class="msg w">${esc(AP.note)}</div>`:''}${AP.cost?$h`<p class="small">Coût : ${AP.cost}</p>`:''}
  ${why?$h`<div class="msg w" id="apWhy">${esc(why)}</div>`:''}
  <div class="bar"><button class="pri" data-apgo ${why?'disabled':''}>Envoyer</button><button data-close>Annuler</button></div>`);w.scrollTop=first?0:y}
// Les masques sont peints dans l'image elle-même, à partir de l'originale : ce qui est dessous ne part pas.
async function apPaint(i){const all=AP.imgs.filter((x,k)=>k===i||x.pair===i),R=AP.imgs[i].rects,A=AP;A.busy=true;apDraw();
  try{for(const x of all){let b=x.orig;if(R.length){const im=await blobImg(x.orig),c=document.createElement('canvas');c.width=im.naturalWidth;c.height=im.naturalHeight;const g=c.getContext('2d');g.drawImage(im,0,0);g.fillStyle='#000';R.forEach(q=>g.fillRect(Math.floor(q[0]*c.width),Math.floor(q[1]*c.height),Math.ceil(q[2]*c.width)+1,Math.ceil(q[3]*c.height)+1));b=await cvBlob(c)}
    if(AP!==A)return;URL.revokeObjectURL(x.url);x.blob=b;x.url=URL.createObjectURL(b);x.person=null}A.busy=false}
  catch(e){if(AP===A){AP=null;$('#modal').style.display='none';toast($t('Une image n\'a pas pu être préparée.'))}return}
  if(AP===A&&$('#modal').style.display==='block')apDraw()}
{const mb=$('#modalBody');let D=null;const at=(e,b)=>[Math.max(0,Math.min(1,(e.clientX-b.left)/b.width)),Math.max(0,Math.min(1,(e.clientY-b.top)/b.height))];
 const box=(a,b)=>[Math.min(a[0],b[0]),Math.min(a[1],b[1]),Math.abs(a[0]-b[0]),Math.abs(a[1]-b[1])];
 mb.addEventListener('pointerdown',e=>{const f=e.target.closest('[data-apim]');if(!f||!AP||AP.busy||AP.mask!==+f.dataset.apim)return;e.preventDefault();const b=f.querySelector('img').getBoundingClientRect();D={f,id:e.pointerId,a:at(e,b)};try{f.setPointerCapture(e.pointerId)}catch(_){}});
 mb.addEventListener('pointermove',e=>{if(!D||e.pointerId!==D.id)return;const m=D.f.querySelector('i'),q=box(D.a,at(e,D.f.querySelector('img').getBoundingClientRect()));m.hidden=false;m.style.cssText=`left:${q[0]*100}%;top:${q[1]*100}%;width:${q[2]*100}%;height:${q[3]*100}%`});
 mb.addEventListener('pointerup',e=>{if(!D||e.pointerId!==D.id)return;const q=box(D.a,at(e,D.f.querySelector('img').getBoundingClientRect())),i=AP?AP.mask:-1;D=null;if(i<0)return;if(q[2]<.01||q[3]<.01)return apDraw();AP.imgs[i].rects.push(q);AP.mask=-1;apPaint(i)});
 mb.addEventListener('pointercancel',()=>{if(D){D=null;if(AP)apDraw()}});
 mb.addEventListener('toggle',e=>{if(AP&&e.target.id==='apTxt')AP.txt=e.target.open},true)}
function aiClick(b,d){
  if('aiinfo' in d){aiInfo(d.aiinfo);return true}
  if(d.aiyes){if(!aiHas(AI_SVC,d.aiyes))return true;AIP.ok[d.aiyes]=true;aiSave();$('#modal').style.display='none';toast($t('IA activée. Rien ne part sans ton accord.'));return true}
  if(d.aioff){if(d.aioff==='tout')AIP.ok={};else delete AIP.ok[d.aioff];aiStop();aiSave();$('#modal').style.display='none';toast($t('IA éteinte'));return true}
  if('aifull' in d){AIP.mode='complet';aiSave();$('#modal').style.display='none';toast($t('Données complètes activées'));return true}
  if(d.apwho&&AP){const[i,v]=d.apwho.split(':');if(AP.imgs[+i])AP.imgs[+i].person=v==='oui';apDraw();return true}
  if(d.apmask&&AP){AP.mask=AP.mask===+d.apmask?-1:+d.apmask;apDraw();return true}
  if(d.apunmask&&AP){AP.imgs[+d.apunmask].rects=[];apPaint(+d.apunmask);return true}
  if('apgo' in d){const A=AP;if(!A||apWhy())return true;
    const tk=Object.freeze({prov:A.prov,text:A.text,suffix:Object.freeze([...A.suffix]),imgs:Object.freeze(A.imgs.map(x=>Object.freeze({blob:x.blob,app:x.app,person:x.pair!=null?A.imgs[x.pair].person:x.person})))});
    AI_TK.set(tk,A.n);apFree();AP=null;$('#modal').style.display='none';A.run(tk);return true}
  return false}
document.addEventListener('change',e=>{const t=e.target;if(t.name!=='aimode')return;
  if(t.value!=='complet'){AIP.mode='limite';aiSave();toast($t('Données limitées activées'));return}
  renderAI();// reste sur « limitées » tant que ce n'est pas confirmé
  modal($h`<h3>Passer en données complètes ?</h3><p>Une photo où une personne est visible pourra partir sans masque, visage compris. Demande l'accord des personnes concernées.</p><p class="small">L'aperçu reste obligatoire avant chaque envoi. Tu peux revenir en arrière à tout moment, mais pas reprendre ce qui est déjà parti.</p><div class="bar"><button data-aifull>Activer les données complètes</button><button class="pri" data-close>Rester en données limitées</button></div>`)});
// La vue 3D ne contient aucune photo, sauf papier peint photographié ou modèle 3D importé.
const appOnly=r=>!(r.papier&&r.papier.walls&&r.papier.walls.length)&&!r.items.some(i=>i.glb);

function gemInputs(){const r=room(),out=[];let base=null;
  if(S.mode==='photo'){const ph=r.photo&&PH.get(r.photo);if(ph)base={blob:ph.blob,what:$t('la photo actuelle de ma pièce (à redécorer)')}}
  const mo=moods(r).filter(p=>p.use).slice(0,3).map(p=>({blob:p.blob,what:$t('une image d\'inspiration (ambiance, couleurs, matières seulement)')}));
  const fu=GEM.furn?r.items.filter(it=>!it.test&&it.inv&&invStatus(it.inv)==='garder').map(it=>{const v=S.inv.find(x=>x.id===it.inv),p=v&&v.photo&&PH.get(v.photo);return p?{blob:p.blob,what:$h`mon meuble à garder « ${it.name} » (${fmt(it.w)} × ${fmt(it.d)} cm), à reproduire tel quel`}:null}).filter(Boolean).slice(0,3):[];
  return{base,extra:[...fu,...mo]}}
const budUnit=()=>(GEM.provider==='openai'?BUD_OAI:gemImgUsd(GEM.model,GEM.size))*BUD_RATE;
// Avant une génération : refuse (avec un message clair) si les variantes demandées dépasseraient le plafond.
function budCheckGen(){if(!BUD.on)return true;const u=budUnit(),need=u*GEM.n,left=BUD.cap-budSpent()-BUD_RES;if(need<=left+1e-9)return true;
  const k=Math.floor((left+1e-9)/u),m=budSpent()>=BUD.cap?budMsg(u):k>0?$h`Cette demande (environ ${eur(need)}) dépasserait le plafond de dépense IA : il reste ${eur(Math.max(0,left))} ce mois-ci, soit au plus ${k} variante${k>1?'s':''}. Réduis le nombre de variantes ou relève le plafond.`:budMsg(u);
  gemStatus($h`<div class="msg w">${esc(m)}</div><div class="bar"><button class="pri" data-budraise>Relever le plafond</button></div>`);toast(m);return false}
/* ---------- Journal des appels IA et écran « Coût IA » ----------
   Un enregistrement par appel : date, fonction, modèle, jetons en entrée et en sortie, coût estimé. JAMAIS le texte
   des demandes ni des réponses, ni les images. Rangé à part sur l'appareil (IndexedDB « gemlog »), jamais dans l'état S,
   les sauvegardes ni le dépôt, et envoyé nulle part. Les tarifs viennent de tarifs-ia.js. Le plafond ci-dessus reste le seul garde-fou. */
const LOG_MAX=2000,LOG_FN={rendu:'Rendu d\'image',retouche:'Retouche d\'une zone',vider:'Pièce vidée',detection:'Détection des meubles'};
let LOG=[];
const tokN=v=>{const n=Math.floor(+v);return Number.isFinite(n)&&n>0?Math.min(n,1e9):0};
const gemTok=u=>u&&typeof u==='object'?{tin:tokN(u.promptTokenCount),tout:tokN((+u.candidatesTokenCount||0)+(+u.thoughtsTokenCount||0))}:{tin:0,tout:0};
const oaiTok=u=>u&&typeof u==='object'?{tin:tokN(u.input_tokens),tout:tokN(u.output_tokens)}:{tin:0,tout:0};
function logClean(a){if(!Array.isArray(a))return[];const out=[];
  for(const e of a.slice(-LOG_MAX)){if(!e||typeof e!=='object')continue;const c=+e.c;
    if(typeof e.t!=='string'||!/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}/.test(e.t)||!(e.fn in LOG_FN)||!Number.isFinite(c)||c<0)continue;
    out.push({t:e.t.slice(0,24),fn:e.fn,m:typeof e.m==='string'&&/^[A-Za-z0-9.\-_]{1,60}$/.test(e.m)?e.m:'?',i:tokN(e.i),o:tokN(e.o),c:Math.round(c*1e4)/1e4})}
  return out}
function logAdd(meta,cost){const fn=meta.fn in LOG_FN?meta.fn:'rendu';
  LOG.push({t:new Date().toISOString(),fn,m:/^[A-Za-z0-9.\-_]{1,60}$/.test(String(meta.model))?String(meta.model):'?',i:tokN(meta.tin),o:tokN(meta.tout),c:Math.round(cost*1e4)/1e4});
  if(LOG.length>LOG_MAX)LOG.splice(0,LOG.length-LOG_MAX);kvSet('gemlog',LOG)}
const prevMonth=ym=>{const[y,m]=ym.split('-').map(Number);return m===1?`${y-1}-12`:`${y}-${String(m-1).padStart(2,'0')}`};
function logStats(ym){const r={cost:0,n:0,tin:0,tout:0,by:{}};
  for(const e of LOG)if(e.t.slice(0,7)===ym){r.cost+=e.c;r.n++;r.tin+=e.i;r.tout+=e.o;const f=r.by[e.fn]||(r.by[e.fn]={cost:0,n:0,tin:0,tout:0});f.cost+=e.c;f.n++;f.tin+=e.i;f.tout+=e.o}
  return r}
const nbf=v=>v.toLocaleString(LOC);
const ymLabel=ym=>{const[y,m]=ym.split('-').map(Number);return new Date(Date.UTC(y,m-1,15)).toLocaleDateString(LOC,{month:'long',year:'numeric',timeZone:'UTC'})};
function costHTML(){const ym=gemMonth(),pm=prevMonth(ym),cur=logStats(ym),prev=logStats(pm),s=budSpent(),st=budState(),pct=Math.min(100,Math.round(s/BUD.cap*100));
  const fns=Object.entries(cur.by).sort((a,b)=>b[1].cost-a[1].cost),last=LOG.slice(-8).reverse();
  const cmp=prev.n===0?$t('Pas d\'appel enregistré le mois précédent.'):cur.cost===prev.cost?$t('Autant que le mois précédent.'):(()=>{const d=cur.cost-prev.cost,p=Math.round(d/Math.max(prev.cost,1e-9)*100);return $h`${d>0?'+':'−'}${eur(Math.abs(d))} par rapport au mois précédent (${prev.cost>0?`${d>0?'+':'−'}${Math.abs(p)} %`:'—'}).`})();
  return $h`<h3 style="margin-top:0">Coût IA</h3>
  <p class="small" style="margin:0">${esc(ymLabel(ym))}</p>
  <p style="font-size:28px;font-weight:700;margin:2px 0">${eur(cur.cost)}</p>
  <p class="small" style="margin:0 0 8px">${cur.n} appel${cur.n>1?'s':''} · ${nbf(cur.tin)} jetons en entrée · ${nbf(cur.tout)} jetons en sortie</p>
  <p class="small" style="margin:0 0 10px">${esc(cmp)} Le mois précédent : ${eur(prev.cost)} (${prev.n} appel${prev.n>1?'s':''}).</p>
  ${BUD.on?$h`<p class="small" style="margin:6px 0 2px">Plafond du mois : ${eur(s)} sur ${eur(BUD.cap)}</p><progress max="${BUD.cap}" value="${Math.min(s,BUD.cap)}" aria-label="Part du plafond de dépense IA utilisée : ${pct} %" style="width:100%"></progress>`:$h`<p class="small" style="margin:6px 0">Plafond désactivé : les appels ne sont pas bloqués.</p>`}
  ${st==='block'?$h`<div class="msg w">Plafond atteint : les appels IA payants sont bloqués. Relève le plafond pour continuer.</div>`:st==='warn'?$h`<div class="msg w">Attention : plus de 80 % du plafond est utilisé.</div>`:''}
  ${Math.abs(s-cur.cost)>.005?$h`<p class="note">Le compteur du plafond (${eur(s)}) peut différer du journal : il a pu être remis à zéro, ou compter des appels faits avant l'arrivée du journal.</p>`:''}
  <h4 style="margin:14px 0 4px">Par fonction</h4>
  ${fns.length?$h`<table class="small" style="width:100%;border-collapse:collapse"><tr><th style="text-align:left">Fonction</th><th style="text-align:right">Appels</th><th style="text-align:right">Coût estimé</th></tr>${fns.map(([k,v])=>$h`<tr><td>${esc($t(LOG_FN[k]))}</td><td style="text-align:right">${v.n}</td><td style="text-align:right">${eur(v.cost)}</td></tr>`).join('')}</table>`:$h`<p class="small">Aucun appel enregistré ce mois-ci.</p>`}
  ${last.length?$h`<h4 style="margin:14px 0 4px">Derniers appels</h4><ul class="small" style="margin:0;padding-left:18px">${last.map(e=>$h`<li>${esc(new Date(e.t).toLocaleString(LOC,{day:'numeric',month:'short',hour:'2-digit',minute:'2-digit'}))} · ${esc($t(LOG_FN[e.fn]))} · ${esc(e.m)} · ${nbf(e.i)} → ${nbf(e.o)} jetons · ${eur(e.c)}</li>`).join('')}</ul>`:''}
  <p class="note">Ces montants sont des <strong>estimations</strong> faites par l'app à partir des tarifs de ${esc(new Date(TAR.verifie+'T12:00:00Z').toLocaleDateString(LOC,{day:'numeric',month:'long',year:'numeric',timeZone:'UTC'}))} (dernière vérification, fichier tarifs-ia.js) et de l'usage renvoyé par le fournisseur ; 1 $ est compté pour 1 €. Seule la facture du fournisseur fait foi. Le journal ne garde ni les textes envoyés, ni les réponses, ni les images : seulement la date, la fonction, le modèle, les jetons et le coût. Il reste sur ce téléphone.</p>
  <div class="bar">${BUD.on&&st!=='ok'?$h`<button class="pri" data-budraise="cout">Relever le plafond</button>`:''}<button class="ghost" data-logclear>Effacer le journal</button><button data-close>Fermer</button></div>`}
function costOpen(){modal(costHTML(),true)}
function budRaiseOpen(from){const sug=Math.min(BUD_MAX,Math.ceil(BUD.cap+Math.max(5,BUD.cap*.5)));
  modal($h`<h3>Relever le plafond</h3><p class="small">Plafond actuel : ${eur(BUD.cap)} par mois. Ce mois-ci : environ ${eur(budSpent())}. Relever le plafond autorise de nouveaux appels payants, facturés par ton fournisseur.</p><label class="f">Nouveau plafond par mois (€)<input id="budNew" type="number" inputmode="decimal" min="${BUD_MIN}" max="${BUD_MAX}" step="0.5" value="${sug}"></label><div class="bar"><button class="pri" data-budraiseok="${esc(from||'')}">Enregistrer</button><button data-close>Annuler</button></div>`)}
function budCardHTML(){const s=budSpent(),st=budState(),pct=Math.min(100,Math.round(s/BUD.cap*100)),n=(BUD.months[gemMonth()]||{n:0}).n;
  return $h`<h3 style="margin-top:0">Plafond de dépense IA</h3>
  <label style="display:flex;align-items:center;gap:8px;font-size:14px"><input type="checkbox" id="budOn" ${BUD.on?'checked':''}> Bloquer les appels IA payants une fois le plafond atteint</label>
  <div class="row" style="align-items:end;margin-top:8px"><label class="f" style="margin:0;flex:1">Plafond par mois (€)<input id="budCap" type="number" inputmode="decimal" min="${BUD_MIN}" max="${BUD_MAX}" step="0.5" value="${BUD.cap}"></label></div>
  <p class="small" style="margin:10px 0 4px">Ce mois-ci : environ <strong>${eur(s)}</strong> sur ${eur(BUD.cap)} (${n} appel${n>1?'s':''} compté${n>1?'s':''}).</p>
  <progress max="${BUD.cap}" value="${Math.min(s,BUD.cap)}" aria-label="Part du plafond de dépense IA utilisée : ${pct} %" style="width:100%"></progress>
  ${st==='block'?$h`<div class="msg w">Plafond atteint : les appels IA payants sont bloqués jusqu'au mois prochain, à moins de relever le plafond ou de remettre le compteur à zéro.</div><div class="bar"><button class="pri" data-budraise>Relever le plafond</button></div>`:st==='warn'?$h`<div class="msg w">Attention : plus de 80 % du plafond est utilisé.</div>`:''}
  <p class="note">Ce plafond est une estimation faite par l'app sur ce téléphone, à partir des tarifs connus et de l'usage renvoyé par le fournisseur (1 $ compté pour 1 €, par prudence). Il ne voit ni les appels faits depuis un autre appareil ou navigateur, et le compteur repart de zéro si les données du navigateur sont effacées. La vraie protection reste un plafond de budget chez le fournisseur (Google Cloud, OpenAI).</p>
  <div class="bar"><button data-logshow>Voir le coût IA</button><button class="ghost" data-budreset>Remettre le compteur du mois à zéro</button></div>`}
function budRender(){const el=$('#budCard');if(el)el.innerHTML=budCardHTML();const g=$('[data-gemgo]');if(g&&budState()==='block')g.disabled=true}
function renderIA(){const el=$('#iaCard');if(!el)return;const r=room(),m=curModel(),pr=gemPrice(m,GEM.size),st=GEMST[gemMonth()]||{n:0,usd:0};
  const PV=PROVIDERS[GEM.provider],provSel=$h`<label class="f">Fournisseur d'images<select id="gemProv">${Object.entries(PROVIDERS).map(([k,v])=>$h`<option value="${k}" ${k===GEM.provider?'selected':''}>${esc(v.name)}</option>`).join('')}</select></label>`;
  if(!aiOn(GEM.provider)){el.innerHTML=$h`<h2>Rendus IA dans l'app</h2><p class="lead">L'IA est éteinte pour ${esc($t(AI_SVC[GEM.provider].name))} : la génération d'images est indisponible et rien ne part.</p>${provSel}<div class="bar"><button class="pri" data-aiinfo="${GEM.provider}">Activer l'IA…</button>${gemCurKey()?$h`<button class="ghost" data-gemforget>Oublier la clé</button>`:''}</div><div id="gemOut" aria-live="polite"></div>`;return}
  if(!gemCurKey()){el.innerHTML=$h`<h2>Rendus IA dans l'app</h2><p class="lead">Avec ta propre clé, l'app envoie la photo, le plan coté et tes goûts au fournisseur choisi et range les variantes dans ta galerie.</p>${provSel}
    <ol class="steps small"><li>Ouvre <a href="${PV.keyUrl}" target="_blank" rel="noopener">la page des clés de ${GEM.provider==='openai'?$t('OpenAI'):$t('Google AI Studio')}</a> et crée une clé. La génération d'images est payante : active la facturation et fixe une alerte de budget (ex. 5 $ par mois).</li>${GEM.provider==='gemini'?$h`<li>Conseillé : dans Google Cloud, limite la clé à « Generative Language API » et au site de l'app (ex. <code>https://rliu-labs.github.io/*</code>).</li>`:$h`<li>Conseillé : crée une clé avec des droits restreints et une limite de dépense mensuelle.</li>`}<li>Colle-la ci-dessous. Elle est gardée dans ce téléphone, ni dans le dépôt, ni dans les sauvegardes, et n'est envoyée qu'à ce fournisseur : dès l'enregistrement pour la vérifier, puis à chaque demande.</li></ol>
    <div class="row" style="align-items:end"><label class="f" style="margin:0;flex:1">Clé API<input id="gemKey" type="password" autocomplete="off" spellcheck="false" placeholder="${PV.ph}"></label><button class="pri" data-gemsave>Enregistrer la clé</button></div>`;return}
  const {base,extra}=gemInputs(),noBase=S.mode==='photo'&&!base,agc=S.mode==='agencement',busy=!!GEMRUN;
  el.innerHTML=$h`<h2>Rendus IA dans l'app</h2><p class="lead">Envoie la demande ci-dessus à ${GEM.provider==='openai'?$t('OpenAI'):$t('Gemini')} et reçois ${GEM.n>1?$h`${GEM.n} variantes`:$t('une image')} directement dans ta galerie.</p>${provSel}
  <div class="row">${GEM.provider==='openai'?$h`<label class="f">Modèle (identifiant)<input id="oaiModel" value="${esc(GEM.omodel)}" maxlength="60" autocomplete="off" spellcheck="false"></label>`:$h`<label class="f">Modèle<select id="gemModel">${GEM_MODELS.map(x=>$h`<option value="${x.id}" ${x.id===m?'selected':''}>${esc(x.name)}${GEMAV&&!GEMAV.includes(x.id)?$t(' (indisponible avec ta clé)'):''}</option>`).join('')}${GEM_MODELS.some(x=>x.id===m)?'':$h`<option value="${esc(m)}" selected>${esc(m)}</option>`}</select></label>`}
  <label class="f">Définition<select id="gemSize"><option value="1K" ${GEM.size==='1K'?'selected':''}>1K (téléphone)</option><option value="2K" ${GEM.size==='2K'?'selected':''}>2K (impression)</option></select></label></div>
  <div class="chips" role="group" aria-label="Nombre de variantes">${[1,2,3,4].map(k=>$h`<button class="chip ${GEM.n===k?'on':''}" data-gemn="${k}">${k} variante${k>1?'s':''}</button>`).join('')}</div>
  <label style="display:flex;align-items:center;gap:8px;margin-top:10px;font-size:14px"><input type="checkbox" id="gemFurn" ${GEM.furn?'checked':''}> Joindre les photos de mes meubles à garder</label>
  <label style="display:flex;align-items:center;gap:8px;margin-top:8px;font-size:14px"><input type="checkbox" id="gemGuide" ${GEM.guide?'checked':''}> Joindre la vue 3D cotée comme guide des mesures (photo)</label>
  <p class="small">Envoi : ${S.mode==='plan3d'?$t('la vue 3D de la pièce'):base?$t('la photo choisie'):$t('aucune photo')}${extra.length?$h` + ${extra.length} image${extra.length>1?'s':''} (meubles, inspirations)`:''}. Coût estimé : <strong>${pr!=null?`${usd(pr*GEM.n)}`:$t('inconnu pour ce modèle (voir la grille tarifaire du fournisseur)')}</strong>${pr!=null?$h` (${usd(pr,3)} par image)`:''}. Ce mois-ci : ${st.n} image${st.n>1?'s':''}, environ ${usd(st.usd||0)}.</p>
  ${agc?$h`<div class="msg w">Le mode « Idées d'agencement » donne du texte : choisis « Redécorer ma photo » ou « Depuis la vue 3D » pour générer des images.</div>`:''}
  ${noBase?$h`<div class="msg w">Choisis d'abord une photo de la pièce dans l'onglet Style › Images.</div>`:''}
  <div class="bar">${busy?$h`<button class="danger" data-gemstop>Arrêter</button>`:$h`<button class="pri" data-gemgo ${agc||noBase||budState()==='block'?'disabled':''}>Générer ${GEM.n>1?$h`${GEM.n} variantes`:$t('le rendu')}</button>`}<button data-gemtest>Vérifier la clé</button><button class="ghost" data-gemforget>Oublier la clé</button></div>
  <div id="gemOut" aria-live="polite"></div>
  <div id="budCard" style="margin-top:16px;padding-top:12px;border-top:1px solid rgba(128,128,128,.3)">${budCardHTML()}</div>`}
{const _ri=renderIA;renderIA=function(){_ri();renderAI()}}
function gemStatus(h){const o=$('#gemOut');if(o)o.innerHTML=h}
function b64(blob){return new Promise((res,rej)=>{const f=new FileReader();f.onload=()=>res(String(f.result).split(',')[1]);f.onerror=rej;f.readAsDataURL(blob)})}
function unb64(s,type){const bin=atob(s),u=new Uint8Array(bin.length);for(let i=0;i<bin.length;i++)u[i]=bin.charCodeAt(i);return new Blob([u],{type:type||'image/png'})}
// Seul point de sortie vers une IA. Le service, donc la clé jointe, se déduit de l'adresse : une clé ne part jamais chez l'autre fournisseur.
async function gemFetch(url,opt,tk=null){const prov=url.startsWith(OAI_API)?'openai':url.startsWith(GEM_API.replace(/\/$/,''))?'gemini':'';if(!prov||(opt&&opt.method&&!tk))throw aiErr($t('Envoi bloqué : cette demande n\'a pas été validée dans un aperçu.'));
  await aiGuard(prov,tk);if(opt&&opt.signal&&opt.signal.aborted)throw new DOMException('','AbortError');
  const h={...(opt&&opt.headers||{})};if(prov==='openai')h.Authorization='Bearer '+GEM.okey;else h['x-goog-api-key']=GEM.key;return fetch(url,{...opt,referrerPolicy:'origin',headers:h})}
const gemParts=async(tk,k)=>[{text:aiTxt(tk,k)},...await Promise.all(tk.imgs.map(async x=>({inline_data:{mime_type:'image/jpeg',data:await b64(x.blob)}})))];
function gemErr(status,j,prov=GEM.provider){const m=(j&&j.error&&j.error.message)||'';
  if(prov==='openai'){if(status===401)return $t('Clé refusée par OpenAI : vérifie-la ou crée-en une nouvelle.');if(status===403)return $t('Accès refusé : l\'organisation doit peut-être être vérifiée pour ce modèle d\'images.');if(status===404)return $t('Ce modèle n\'existe pas avec ta clé : vérifie son identifiant.');if(status===429)return $t('Quota atteint ou crédit épuisé. Vérifie la facturation puis réessaie.');if(status>=500)return $t('OpenAI est momentanément indisponible, réessaie dans un instant.');return $h`Erreur ${status}${m?$h` : ${m.slice(0,200)}`:''}`}
  if(status===400&&/API key/i.test(m))return $t('Clé refusée par Google : vérifie-la ou crée-en une nouvelle.');
  if(status===403)return $t('Accès refusé : la clé est peut-être limitée à un autre site ou à une autre API.');
  if(status===404)return $t('Ce modèle n\'est pas disponible avec ta clé : appuie sur « Vérifier la clé » puis choisis-en un autre.');
  if(status===429)return $t('Quota atteint ou facturation non activée (la génération d\'images n\'est pas gratuite). Réessaie dans une minute ou vérifie la facturation dans AI Studio.');
  if(status>=500)return $t('Google est momentanément indisponible, réessaie dans un instant.');
  return $h`Erreur ${status}${m?$h` : ${m.slice(0,200)}`:''}`}
async function oaiOne(tk0,k,signal,size='1536x1024',fn='rendu'){const fd=new FormData();fd.append('model',GEM.omodel);fd.append('prompt',aiTxt(tk0,k));fd.append('n','1');fd.append('size',size);fd.append('quality',TAR.openai.image.qualite);// qualité fixée : « auto » pourrait en choisir une plus chère
 
  tk0.imgs.slice(0,16).forEach((x,i)=>fd.append('image[]',x.blob,`image${i+1}.jpg`));
  const tk=budReserve(BUD_OAI);let res,j=null;
  try{res=await gemFetch(OAI_API+'images/edits',{method:'POST',signal,body:fd},tk0);try{j=await res.json()}catch(e){}}catch(e){budRelease(tk);throw e}
  if(!res.ok){budRelease(tk);throw new Error(gemErr(res.status,j))}const d=j&&j.data&&j.data[0];
  if(!d||!d.b64_json){budCommit(tk,j&&j.usage?oaiUsd(j.usage):0,{fn,model:GEM.omodel,...oaiTok(j&&j.usage)});throw new Error($t('OpenAI n\'a pas renvoyé d\'image cette fois.'))}
  budCommit(tk,oaiUsd(j.usage),{fn,model:GEM.omodel,...oaiTok(j.usage)});return{img:unb64(d.b64_json,'image/png'),txt:''}}
async function gemOne(tk0,k,signal,ratio,fn='rendu'){const body={contents:[{role:'user',parts:await gemParts(tk0,k)}],generationConfig:{responseModalities:['TEXT','IMAGE'],...(ratio?{imageConfig:{aspectRatio:ratio}}:{})}};
  const tk=budReserve(gemImgUsd(GEM.model,GEM.size));let res,j=null;
  try{res=await gemFetch(GEM_API+encodeURIComponent(GEM.model)+':generateContent',{method:'POST',signal,headers:{'Content-Type':'application/json'},body:JSON.stringify(body)},tk0);try{j=await res.json()}catch(e){}}catch(e){budRelease(tk);throw e}
  if(!res.ok){budRelease(tk);throw new Error(gemErr(res.status,j))}
  if(j&&j.promptFeedback&&j.promptFeedback.blockReason){budCommit(tk,gemTokUsd(j.usageMetadata),{fn,model:GEM.model,...gemTok(j.usageMetadata)});throw new Error($t('Demande refusée par le filtre de Google : reformule les consignes.'))}
  const c=(j&&j.candidates&&j.candidates[0])||{},ps=(c.content&&c.content.parts)||[];let img=null,txt='';
  for(const p of ps){const d=p.inlineData||p.inline_data;if(d&&d.data&&!img&&!p.thought)img=unb64(d.data,d.mimeType||d.mime_type);else if(typeof p.text==='string'&&!p.thought)txt+=p.text}
  if(!img){budCommit(tk,gemTokUsd(j&&j.usageMetadata),{fn,model:GEM.model,...gemTok(j&&j.usageMetadata)});throw new Error(c.finishReason&&/SAFETY|PROHIBITED|BLOCK/.test(c.finishReason)?$t('Image bloquée par le filtre de Google : reformule les consignes.'):$t('Gemini n\'a pas renvoyé d\'image cette fois.'))}
  budCommit(tk,gemImgUsd(GEM.model,GEM.size)+(+(j&&j.usageMetadata&&j.usageMetadata.promptTokenCount)||0)*TAR.gemini.texte.entree/1e6,{fn,model:GEM.model,...gemTok(j&&j.usageMetadata)});// prix par image + jetons d'entrée
  return{img,txt:txt.trim().slice(0,4000)}}
let GEMPREP=false;
async function gemAsk(){if(GEMRUN||GEMPREP||!aiNeed(GEM.provider)||!budCheckGen())return;const r=room(),{base,extra}=gemInputs();let main=base;GEMPREP=true;gemStatus($h`<p class="small">Préparation des images…</p>`);
  try{try{if(S.mode==='plan3d')main={blob:await snap3D(),what:mock3D(),app:appOnly(r)}}catch(e){return toast($t('La vue 3D n\'a pas pu être capturée.'))}
    if(!main)return toast($t('Choisis d\'abord une photo de la pièce.'));
    let guide=null;if(GEM.guide&&S.mode==='photo'){try{guide={blob:await snap3D(),app:appOnly(r),what:$t('le plan 3D coté de la pièce, uniquement pour respecter les dimensions et l\'emplacement des murs, portes, fenêtres et meubles (ne recopie pas son style graphique)')}}catch(e){}}
    const imgs=[main,...(guide?[guide]:[]),...extra],n=GEM.n,pr=gemPrice(curModel(),GEM.size),mode=S.mode;
    const intro=$h`Images jointes, dans l'ordre : ${imgs.map((x,i)=>$h`image ${i+1} = ${x.what}`).join(SEMI)}.`,size=$h`Format : même cadrage et même proportion que l'image 1, définition ${GEM.size}.`;
    const text=[($('#prompt')?$('#prompt').value:buildPrompt()).slice(0,24000),'',GEM_GEO,'',intro,size].join('\n');
    await aiPreview({prov:GEM.provider,title:$t('Vérifie avant d\'envoyer'),text,suffix:n>1?Array.from({length:n},(_,k)=>GEM_VAR[k%GEM_VAR.length]):[],imgs,n,cost:pr!=null?usd(pr*n):$t('selon la grille du fournisseur'),run:tk=>gemGenerate(tk,r,n,mode)})}
  catch(e){toast($t('Une image n\'a pas pu être préparée.'))}
  finally{GEMPREP=false;gemStatus('')}}
async function gemGenerate(tk,r,n,mode){if(GEMRUN)return;const ctl=new AbortController();GEMRUN=ctl;renderIA();
  let done=0;const tick=()=>gemStatus($h`<p class="small">Génération en cours : ${done} / ${n} reçue${done>1?'s':''}. Compte 10 à 40 secondes par image.</p>`);tick();
  const jobs=Array.from({length:n},(_,k)=>GEM.provider==='openai'?oaiOne(tk,k,ctl.signal):gemOne(tk,k,ctl.signal)).map((pr,k)=>pr.then(async o=>{done++;tick();
    const blob=await shrink(o.img,2048).catch(()=>o.img),p={id:uid(),room:r.id,inv:null,blob,date:Date.now()+k,kind:'render',before:r.photo,scen:r.scen,mode,fav:false,ai:curModel(),txt:o.txt};
    await phPut(p);addPhotoMem(p);renderGal();return p}));
  const res=await Promise.allSettled(jobs);GEMRUN=null;
  const ok=res.filter(x=>x.status==='fulfilled').map(x=>x.value),ko=res.filter(x=>x.status==='rejected').map(x=>x.reason);
  if(ok.length){const mth=gemMonth(),st=GEMST[mth]||{n:0,usd:0};st.n+=ok.length;st.usd=Math.round(((st.usd||0)+(gemPrice(curModel(),GEM.size)||0)*ok.length)*1000)/1000;GEMST[mth]=st;kvSet('gemstats',GEMST)}
  renderIA();
  const aborted=ctl.signal.aborted,err=[...new Set(ko.map(e=>e&&e.name==='AbortError'?$t('Génération arrêtée.'):(e&&e.message)||$t('Erreur inconnue.')))];
  gemStatus(`${ok.length?$h`<div class="msg k">${ok.length} variante${ok.length>1?'s':''} ajoutée${ok.length>1?'s':''} à ta galerie ci-dessous.</div>`:''}${err.length?$h`<div class="msg w">${err.map(esc).join('<br>')}</div>`:''}
    ${ok.length?$h`<div class="grid" style="margin-top:10px">${ok.map(p=>$h`<div class="ph"><img src="${p.url}" alt="Variante générée" data-ba="${esc(p.id)}" style="cursor:zoom-in"><div class="bar"><button data-ba="${esc(p.id)}">Avant / après</button>${p.txt?$h`<button data-gemtxt="${esc(p.id)}">Liste et prix</button>`:''}</div></div>`).join('')}</div>`:''}`);
  if(ok.length)toast($h`${ok.length} rendu${ok.length>1?'s':''} reçu${ok.length>1?'s':''}`);else if(!aborted&&err.length)toast(err[0])}
async function gemTest(){gemStatus($h`<p class="small">Vérification de la clé…</p>`);if(GEM.provider==='openai'){try{const res=await gemFetch(OAI_API+'models',{});let j=null;try{j=await res.json()}catch(e){}if(!res.ok)return gemStatus($h`<div class="msg w">${esc(gemErr(res.status,j))}</div>`);return gemStatus($h`<div class="msg k">Clé valide.</div><p class="note">La vérification est gratuite ; seule la génération d'images est facturée.</p>`)}catch(e){return gemStatus(e&&e.ia?$h`<div class="msg w">${esc(e.message)}</div>`:$h`<div class="msg w">Pas de réponse d'OpenAI : vérifie la connexion.</div>`)}}try{const res=await gemFetch(GEM_API.replace(/\/$/,'')+'?pageSize=1000',{});let j=null;try{j=await res.json()}catch(e){}
  if(!res.ok)return gemStatus($h`<div class="msg w">${esc(gemErr(res.status,j))}</div>`);
  const ids=((j&&j.models)||[]).map(x=>String(x.name||'').replace(/^models\//,'')).filter(x=>/image|banana/.test(x)&&!/imagen/.test(x));GEMAV=ids;renderIA();
  gemStatus($h`<div class="msg k">Clé valide. Modèles d'images disponibles : ${ids.length?ids.map(esc).join(', '):$t('aucun listé')}.</div>${ids.length&&!ids.includes(GEM.model)?$h`<div class="msg w">Le modèle choisi (${esc(GEM.model)}) n'apparaît pas dans la liste : choisis-en un autre.</div>`:''}<p class="note">La vérification est gratuite ; seule la génération d'images est facturée.</p>`)}catch(e){gemStatus(e&&e.ia?$h`<div class="msg w">${esc(e.message)}</div>`:$h`<div class="msg w">Pas de réponse de Google : vérifie la connexion.</div>`)}}
function gemClick(b,d){if(aiClick(b,d))return true;
  if('gemsave' in d){const v=($('#gemKey').value||'').trim(),PV=PROVIDERS[GEM.provider];if(!PV.re.test(v))return toast($h`Cette clé ne ressemble pas à une clé ${GEM.provider==='openai'?$t('OpenAI'):$t('Gemini')} (« ${PV.ph} »).`),true;if(GEM.provider==='openai')GEM.okey=v;else GEM.key=v;kvSet(PV.kv,v);renderIA();toast($t('Clé enregistrée sur ce téléphone'));gemTest();return true}
  if('gemforget' in d){modal($h`<h3>Oublier la clé ${GEM.provider==='openai'?$t('OpenAI'):$t('Gemini')} ?</h3><p>Elle sera effacée de ce téléphone. Les rendus déjà reçus restent dans ta galerie.</p><div class="bar"><button class="danger" data-gemforgetok data-close>Oublier la clé</button><button data-close>Annuler</button></div>`);return true}
  if('gemforgetok' in d){if(GEM.provider==='openai'){GEM.okey='';kvSet('oaikey','')}else{GEM.key='';kvSet('gemkey','')}GEMAV=null;renderIA();toast($t('Clé effacée'));return true}
  if(d.gemn){GEM.n=+d.gemn;gemCfgSave();renderIA();return true}
  if('gemgo' in d){gemAsk();return true}
  if('budreset' in d){modal($h`<h3>Remettre le compteur à zéro ?</h3><p>Le montant estimé de ce mois-ci (${eur(budSpent())}) repart de 0 sur ce téléphone. Cela ne change rien chez le fournisseur : ta facturation réelle reste celle qu'il indique.</p><div class="bar"><button class="danger" data-budresetok data-close>Remettre à zéro</button><button data-close>Annuler</button></div>`);return true}
  if('logshow' in d){costOpen();return true}
  if('budraise' in d){budRaiseOpen(d.budraise);return true}
  if('budraiseok' in d){const v=+String(($('#budNew')||{}).value).replace(',','.');if(!Number.isFinite(v)||v<BUD_MIN||v>BUD_MAX){toast($h`Plafond invalide : entre ${BUD_MIN} et ${BUD_MAX} €.`);return true}
    BUD.cap=Math.round(v*100)/100;budSave();$('#modal').style.display='none';renderIA();toast($h`Plafond relevé à ${eur(BUD.cap)}`);if(d.budraiseok==='cout')costOpen();return true}
  if('logclear' in d){modal($h`<h3>Effacer le journal ?</h3><p>Le détail des appels (dates, fonctions, modèles, jetons, coûts) est effacé de ce téléphone. Le compteur du plafond et la facture réelle ne changent pas.</p><div class="bar"><button class="danger" data-logclearok>Effacer</button><button data-close>Annuler</button></div>`);return true}
  if('logclearok' in d){LOG=[];kvSet('gemlog',LOG);$('#modal').style.display='none';toast($t('Journal effacé'));return true}
  if('budresetok' in d){delete BUD.months[gemMonth()];budSave();renderIA();toast($t('Compteur du mois remis à zéro'));return true}
  if('gemstop' in d){if(GEMRUN)GEMRUN.abort();return true}
  if('gemtest' in d){gemTest();return true}
  if(d.gemtxt){const p=PH.get(d.gemtxt);if(p)modal($h`<h3>Ce que Gemini a ajouté</h3><p style="white-space:pre-wrap">${esc(p.txt)}</p><p class="note">Prix estimés par l'IA, à vérifier en magasin.</p><div class="bar"><button data-close>Fermer</button></div>`);return true}
  return false}
document.addEventListener('change',e=>{const el=e.target;if(el.id==='budOn'){BUD.on=el.checked;budSave();renderIA()}else if(el.id==='budCap'){const v=+String(el.value).replace(',','.');if(Number.isFinite(v)&&v>=BUD_MIN&&v<=BUD_MAX){BUD.cap=Math.round(v*100)/100;budSave();renderIA();toast($t('Plafond enregistré'))}else{el.value=BUD.cap;toast($h`Plafond invalide : entre ${BUD_MIN} et ${BUD_MAX} €.`)}}else if(el.id==='gemModel'){GEM.model=el.value;gemCfgSave();renderIA()}else if(el.id==='gemProv'&&el.value in PROVIDERS){GEM.provider=el.value;GEMAV=null;gemCfgSave();renderIA()}else if(el.id==='oaiModel'){const v=el.value.trim();if(oaiDead(v)){el.value=GEM.omodel;toast($t('OpenAI a arrêté ce modèle : choisis-en un plus récent.'))}else if(/^[A-Za-z0-9.\-_]{3,60}$/.test(v)){GEM.omodel=v;gemCfgSave()}else toast($t('Identifiant de modèle invalide.'))}else if(el.id==='gemGuide'){GEM.guide=el.checked;gemCfgSave();renderIA()}else if(el.id==='gemSize'){GEM.size=el.value;gemCfgSave();renderIA()}else if(el.id==='gemFurn'){GEM.furn=el.checked;gemCfgSave();renderIA()}});

/* ---------- Détection des meubles existants sur une photo (fournisseur et clé de l'onglet Rendus) ----------
   La photo de la pièce part à un modèle texte du fournisseur choisi, avec le plan coté pour l'échelle.
   Chaque fournisseur a sa clé et son accord : ni la photo ni une clé ne passent par l'autre.
   Il renvoie chaque meuble vu : nom, dimensions estimées, cadre sur la photo, mur contre lequel il est.
   Ces meubles arrivent sur le plan en « propositions » (pointillés orangés) : on les glisse à la bonne
   place, on corrige les cotes, puis on confirme ou on rejette. Rien n'est placé sans passer par là. */
const DET_MODELS=['gemini-3-flash-preview','gemini-2.5-flash'];
let DET=null;
const detNorm=s=>String(s||'').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g,'').replace(/[^a-z0-9 ]/g,' ').split(/\s+/).filter(w=>w.length>2&&!['avec','pour','les','des','une','sur'].includes(w));
function detSame(a,b){const A=detNorm(a),B=new Set(detNorm(b));return A.some(w=>B.has(w)||[...B].some(x=>x.length>3&&w.length>3&&(x.startsWith(w)||w.startsWith(x))))}
const detClose=(a,b)=>+a>0&&+b>0&&Math.abs(a-b)/Math.max(a,b)<=.2;
function detMatch(r,m){// meuble du catalogue qui ressemble (nom ou dimensions), pas encore posé dans la pièce
  const placed=new Set(r.items.filter(it=>!it.prop&&it.inv).map(it=>it.inv));let best=null;
  S.inv.forEach(v=>{if(placed.has(v.id))return;const nm=detSame(m.nom,v.name),dim=(detClose(m.largeur,v.w)&&detClose(m.profondeur,v.d))||(detClose(m.largeur,v.d)&&detClose(m.profondeur,v.w));
    const sc=(nm?2:0)+(dim?1:0)+((v.status||'garder')==='garder'?.5:0);if((nm||dim)&&(!best||sc>best.sc))best={id:v.id,sc}});return best?best.id:''}
function detDup(r,m){const it=r.items.find(o=>!o.prop&&!o.test&&detSame(m.nom,o.name));return it?it.name:''}
function detPrompt(r,facing){const W=wallInfo(r);
  const ops=r.ops.filter(o=>o.type!=='prise').map(o=>$h`${OPS[o.type][0].toLowerCase()} sur le mur ${L(o.wall)}, à ${fmt(o.offset)} cm du coin ${o.wall+1}, ${fmt(o.width)} × ${fmt(o.height)} cm${+o.sill?$h`, à ${fmt(o.sill)} cm du sol`:''}`);
  return[$h`Tu es un métreur d'intérieur. Repère sur la photo jointe chaque MEUBLE présent dans la pièce (lit, armoire, commode, table de nuit, bureau, chaise, fauteuil, canapé, table, étagère, meuble TV, coiffeuse, banc, pouf…).`,
    $h`Ignore les murs, portes, fenêtres, radiateurs, prises, luminaires, rideaux, tapis, coussins, plantes et petits objets.`,
    '',$h`PLAN DE LA PIÈCE (mesures réelles, à utiliser comme échelle) : ${r.type.toLowerCase()}, hauteur sous plafond ${fmt(r.height)} cm.`,
    $h`Murs dans l'ordre, chacun part du coin du même numéro : ${W.map((w,i)=>$h`mur ${L(i)} ${fmt(w.len)} cm (du coin ${i+1} au coin ${(i+1)%W.length+1})${r.walls[i].label?$h` « ${r.walls[i].label} »`:''}`).join(', ')}.`,
    ops.length?$h`Ouvertures : ${ops.join(SEMI)}. Sers-toi de leurs dimensions connues pour estimer la taille des meubles.`:'',
    facing!==''&&W[+facing]?$h`La photo est prise face au mur ${L(+facing)}.`:$h`Déduis quel mur est en face de l'objectif grâce aux ouvertures visibles.`,
    '',$h`Pour chaque meuble, donne :`,
    $h`- nom : nom court en français, avec un détail distinctif si utile (« Commode blanche 3 tiroirs ») ;`,
    $h`- largeur, profondeur, hauteur : dimensions réelles estimées en cm (largeur = côté le plus long vu de face, profondeur = de l'avant à l'arrière ; pour un lit, largeur = largeur du couchage + cadre, profondeur = longueur du lit) ;`,
    $h`- box_2d : cadre du meuble sur la photo, [ymin, xmin, ymax, xmax] normalisés de 0 à 1000 ;`,
    $h`- mur : lettre du mur contre lequel (ou le plus près duquel) le meuble est posé, ou "" si tu ne sais pas ;`,
    $h`- position_le_long : distance en cm, le long de ce mur, depuis le coin de départ du mur jusqu'au milieu du meuble ;`,
    $h`- ecart_mur : distance en cm entre le dos (ou le côté) du meuble et ce mur, 0 s'il est collé ;`,
    $h`- orientation : "dos" si le dos du meuble (tête de lit, arrière de la commode) est contre ce mur, "cote" si c'est son côté ;`,
    $h`- finition : couleur et matière visibles, en quelques mots ;`,
    $h`- confiance : de 0 à 1, ta confiance dans les dimensions.`,
    $h`Un meuble à moitié hors cadre compte quand même : estime sa taille entière. Ne compte pas deux fois le même meuble.`].filter(x=>x!=='').join('\n')}
const DET_SCHEMA={type:'OBJECT',properties:{meubles:{type:'ARRAY',items:{type:'OBJECT',properties:{nom:{type:'STRING'},largeur:{type:'NUMBER'},profondeur:{type:'NUMBER'},hauteur:{type:'NUMBER'},box_2d:{type:'ARRAY',items:{type:'INTEGER'}},mur:{type:'STRING'},position_le_long:{type:'NUMBER'},ecart_mur:{type:'NUMBER'},orientation:{type:'STRING',enum:['dos','cote']},finition:{type:'STRING'},confiance:{type:'NUMBER'}},required:['nom','largeur','profondeur','hauteur','box_2d','mur','confiance']}}},required:['meubles']};
const DET_WHO=/^(?:personne|homme|femme|enfant|bebe|visage|fille|garcon|person|man|woman|child|baby|face|girl|boy)s?\b/;// une personne n'est jamais un meuble
function detParse(txt,r){let j=null;const t=String(txt||'').replace(/^\s*```(?:json)?/i,'').replace(/```\s*$/,'');try{j=JSON.parse(t)}catch(e){const m=t.match(/\{[\s\S]*\}/);if(m)try{j=JSON.parse(m[0])}catch(e2){}}
  const list=Array.isArray(j)?j:j&&Array.isArray(j.meubles)?j.meubles:null;if(!list)return null;
  const num=(v,a,b,dflt)=>{const n=+v;return Number.isFinite(n)?Math.min(b,Math.max(a,Math.round(n))):dflt},nW=r.walls.length;
  return list.slice(0,25).filter(m=>m&&typeof m==='object'&&!DET_WHO.test(detNorm(m.nom).join(' '))).map(m=>{const bx=Array.isArray(m.box_2d)&&m.box_2d.length===4?m.box_2d.map(v=>num(v,0,1000,0)):null,wl=String(m.mur||'').trim().toUpperCase().replace(/^MUR\s*/,''),wi=wl.length===1?wl.charCodeAt(0)-65:-1;
    const o={nom:String(m.nom||$t('Meuble')).slice(0,60).trim()||$t('Meuble'),largeur:num(m.largeur,5,600,80),profondeur:num(m.profondeur,5,600,45),hauteur:num(m.hauteur,1,350,75),box:bx&&bx[2]>bx[0]&&bx[3]>bx[1]?bx:null,
      wall:wi>=0&&wi<nW?wi:-1,along:Number.isFinite(+m.position_le_long)&&m.position_le_long!==null&&m.position_le_long!==''?Math.max(0,Math.round(+m.position_le_long)):null,gap:num(m.ecart_mur,0,400,0),side:m.orientation==='cote',finish:String(m.finition||'').slice(0,80),conf:Math.min(1,Math.max(0,+m.confiance||0))};
    o.inv=detMatch(r,o);o.dup=detDup(r,o);o.on=!o.dup;return o})}
// Même format de réponse pour OpenAI (mode strict) : tout champ est obligatoire, ceux qui étaient facultatifs peuvent être vides (null).
function oaiSchema(s,opt){const t=s.type.toLowerCase();if(t==='object')return{type:t,properties:Object.fromEntries(Object.entries(s.properties).map(([k,v])=>[k,oaiSchema(v,!s.required.includes(k))])),required:Object.keys(s.properties),additionalProperties:false};
  if(t==='array')return{type:t,items:oaiSchema(s.items)};return{type:opt?[t,'null']:t,...(s.enum?{enum:opt?[...s.enum,null]:s.enum}:{})}}
async function detOai(tk0,signal){const D=TAR.openai.detection,tk=budReserve(D.repli),url=await b64(tk0.imgs[0].blob);let res,j=null;
  try{res=await gemFetch(OAI_API+'chat/completions',{method:'POST',signal,headers:{'Content-Type':'application/json'},body:JSON.stringify({model:D.modele,store:false,reasoning_effort:'low',
    messages:[{role:'user',content:[{type:'text',text:aiTxt(tk0)},{type:'image_url',image_url:{url:'data:image/jpeg;base64,'+url,detail:'high'}}]}],
    response_format:{type:'json_schema',json_schema:{name:'meubles',strict:true,schema:oaiSchema(DET_SCHEMA)}}})},tk0);try{j=await res.json()}catch(e){}}catch(e){budRelease(tk);throw e}
  if(!res.ok){budRelease(tk);throw new Error(res.status===404?$t('Le modèle de détection n\'est pas disponible avec ta clé OpenAI.'):gemErr(res.status,j,'openai'))}
  const u=j&&j.usage,tin=tokN(u&&u.prompt_tokens),tout=tokN(u&&u.completion_tokens);budCommit(tk,(tin*D.entree+tout*D.sortie)/1e6||D.repli,{fn:'detection',model:D.modele,tin,tout});
  const c=(j&&j.choices&&j.choices[0])||{},m=c.message||{};if(m.refusal||c.finish_reason==='content_filter')throw new Error($t('Photo refusée par le filtre d\'OpenAI.'));
  return{txt:typeof m.content==='string'?m.content:'',model:D.modele}}
const detName=p=>(p||GEM.provider)==='openai'?'OpenAI':'Gemini';
async function detCall(tk0,signal){if(tk0.prov==='openai')return detOai(tk0,signal);const parts=await gemParts(tk0,0);let models=[...DET_MODELS];try{const k=await kvGet('detmodel');if(typeof k==='string'&&models.includes(k))models=[k,...models.filter(x=>x!==k)]}catch(e){}
  let last=null;for(const m of models){const tk=budReserve(BUD_DET);let res,j=null;
    try{res=await gemFetch(GEM_API+encodeURIComponent(m)+':generateContent',{method:'POST',signal,headers:{'Content-Type':'application/json'},
      body:JSON.stringify({contents:[{role:'user',parts}],generationConfig:{responseMimeType:'application/json',responseSchema:DET_SCHEMA}})},tk0);try{j=await res.json()}catch(e){}}catch(e){budRelease(tk);throw e}
    if(res.status===404){budRelease(tk);last=gemErr(404,j,'gemini');continue}// modèle retiré ou pas encore ouvert à cette clé : on essaie le suivant
    if(!res.ok){budRelease(tk);throw new Error(gemErr(res.status,j,'gemini'))}
    budCommit(tk,Math.max(gemTokUsd(j&&j.usageMetadata),TAR.detection.minimum),{fn:'detection',model:m,...gemTok(j&&j.usageMetadata)});
    if(j&&j.promptFeedback&&j.promptFeedback.blockReason)throw new Error($t('Photo refusée par le filtre de Google.'));
    const ps=(j&&j.candidates&&j.candidates[0]&&j.candidates[0].content&&j.candidates[0].content.parts)||[];kvSet('detmodel',m);
    return{txt:ps.filter(p=>typeof p.text==='string'&&!p.thought).map(p=>p.text).join(''),model:m}}
  throw new Error(last||$t('Aucun modèle de détection disponible avec ta clé.'))}
function detOpen(id){const p=PH.get(id);if(!p)return toast($t('Photo introuvable.'));const r=S.rooms.find(x=>x.id===p.room)||room();
  if(r.id!==S.cur){S.cur=r.id;S.sel=null;all()}
  if(!aiNeed(GEM.provider))return;if(!gemCurKey()){go('rendu');return toast($h`Ajoute d'abord ta clé ${detName()} dans l'onglet Rendus (carte « Rendus IA dans l'app »).`)}
  DET={photo:id,room:r.id,facing:DET&&DET.room===r.id?DET.facing:'',res:null,busy:null,err:''};detRender()}
function detChoose(){const r=room(),list=[...PH.values()].filter(p=>kind(p)==='room'&&p.room===r.id).sort((a,b)=>b.date-a.date);
  if(!list.length){go('photos');return toast($t('Ajoute d\'abord une photo de la pièce.'))}
  if(list.length===1||(r.photo&&PH.has(r.photo)&&list.length<2))return detOpen(list[0].id);
  modal($h`<h3>Détecter les meubles</h3><p class="small">Choisis la photo où l'on voit le mieux les meubles (prise de loin, depuis un angle de la pièce).</p><div class="grid">${list.map(p=>$h`<div class="ph"><img src="${p.url}" alt="Photo de ${esc(r.name)}">${r.photo===p.id?$h`<span class="tag">Pour le rendu</span>`:p.gen?$h`<span class="tag">Vidée par l'IA</span>`:''}<div class="bar"><button data-detphoto="${esc(p.id)}">Choisir</button></div></div>`).join('')}</div><div class="bar"><button data-close>Fermer</button></div>`)}
function detBoxes(){if(!DET.res)return'';return DET.res.map((m,i)=>{if(!m.box)return'';const[y0,x0,y1,x1]=m.box,c=m.on?'#c98a12':'#8a8a8a';
  return $h`<rect x="${x0}" y="${y0}" width="${x1-x0}" height="${y1-y0}" fill="${c}" fill-opacity="${m.on?.12:.04}" stroke="${c}" stroke-width="5" vector-effect="non-scaling-stroke" style="stroke-width:2.5px"${m.on?'':' stroke-dasharray="6 5"'}/><rect x="${x0}" y="${y0}" width="46" height="46" fill="${c}"/><text x="${x0+23}" y="${y0+34}" font-size="34" font-weight="700" fill="#fff" text-anchor="middle">${i+1}</text>`}).join('')}
function detRender(){if(!DET)return;const r=S.rooms.find(x=>x.id===DET.room)||room(),p=PH.get(DET.photo);if(!p)return;const W=wallInfo(r),old=r.items.filter(it=>it.prop).length;
  const head=$h`<h3>Détecter les meubles sur la photo</h3><div style="position:relative;margin:8px 0"><img src="${p.url}" alt="Photo de ${esc(r.name)}" style="display:block;margin:0;width:100%"><svg viewBox="0 0 1000 1000" preserveAspectRatio="none" style="position:absolute;inset:0;width:100%;height:100%;pointer-events:none" font-family="Inter,Arial,sans-serif" id="detSvg">${detBoxes()}</svg></div>`;
  let body='';
  if(!DET.res){body=$h`<p class="small">${detName()} repère les meubles visibles et estime leurs dimensions à partir des cotes de ton plan (portes, fenêtres, longueurs de murs). Ils arrivent sur le plan en <strong>propositions</strong> : tu les glisses à la bonne place, tu corriges les cotes, puis tu confirmes.</p>
    <label class="f">Mur en face de l'objectif (aide l'IA à se repérer)<select id="detFacing"><option value="">Je ne sais pas</option>${W.map((w,i)=>$h`<option value="${i}"${String(DET.facing)===String(i)?' selected':''}>Mur ${L(i)} · ${fmt(w.len)} cm${r.walls[i].label?$h` · ${esc(r.walls[i].label)}`:''}</option>`).join('')}</select></label>
    <p class="small">Envoi : cette photo et le plan coté, à un modèle texte de ${detName()}, après un aperçu. Coût : ${detCost()} par détection, avec ta clé.</p>
    ${old?$h`<div class="msg w">Les ${old} proposition${old>1?'s':''} encore non confirmée${old>1?'s':''} sur le plan ser${old>1?'ont':'a'} remplacée${old>1?'s':''}.</div>`:''}
    ${DET.err?$h`<div class="msg w">${esc(DET.err)}</div>${DET.bud?$h`<div class="bar"><button class="pri" data-budraise>Relever le plafond</button></div>`:''}`:''}
    <div class="bar">${DET.busy?$h`<button class="danger" data-detstop>Arrêter</button><span class="small" style="align-self:center" aria-live="polite">Analyse de la photo… (10 à 30 secondes)</span>`:$h`<button class="pri" data-detgo>Détecter les meubles</button>`}<button data-close data-detclose>Fermer</button></div>`}
  else if(!DET.res.length){body=$h`<div class="msg w">L'IA n'a repéré aucun meuble sur cette photo. Essaie une photo prise de plus loin, depuis un angle de la pièce.</div><div class="bar"><button data-detagain>Recommencer</button><button data-close data-detclose>Fermer</button></div>`}
  else{const inv=S.inv,n=DET.res.filter(m=>m.on).length;
    body=$h`<p class="small">${DET.res.length} meuble${DET.res.length>1?'s':''} repéré${DET.res.length>1?'s':''}. Les cotes sont des estimations : corrige-les si tu les connais (mètre ruban), décoche ce qui est déjà sur le plan ou mal reconnu.</p>
    ${DET.res.map((m,i)=>$h`<div class="item" style="${m.on?'':'opacity:.6'}"><div class="top"><label style="display:flex;align-items:center;gap:8px;flex:1"><input type="checkbox" data-detf="${i}.on" ${m.on?'checked':''} style="width:22px;height:22px;min-height:0;flex:none;margin:0" aria-label="Garder la proposition ${i+1}"><strong style="min-width:1.4em">${i+1}</strong><input data-detf="${i}.nom" value="${esc(m.nom)}" aria-label="Nom du meuble ${i+1}" style="flex:1"></label></div>
      <div class="row3"><label class="f">Largeur<input type="number" inputmode="decimal" data-detf="${i}.largeur" value="${m.largeur}"></label><label class="f">Profondeur<input type="number" inputmode="decimal" data-detf="${i}.profondeur" value="${m.profondeur}"></label><label class="f">Hauteur<input type="number" inputmode="decimal" data-detf="${i}.hauteur" value="${m.hauteur}"></label></div>
      <div class="row"><label class="f">Contre le mur<select data-detf="${i}.wall"><option value="-1">Place libre</option>${W.map((w,k)=>$h`<option value="${k}"${m.wall===k?' selected':''}>Mur ${L(k)}</option>`).join('')}</select></label><label class="f">C'est mon meuble…<select data-detf="${i}.inv"><option value="">Nouveau (pas au catalogue)</option>${inv.map(v=>$h`<option value="${esc(v.id)}"${m.inv===v.id?' selected':''}>${esc(v.name||$t('Meuble'))} · ${fmt(+v.w||0)}×${fmt(+v.d||0)}</option>`).join('')}</select></label></div>
      <p class="note">${m.finish?esc(m.finish)+' · ':''}confiance ${m.conf>=.7?'bonne':m.conf>=.4?'moyenne':'faible'}${m.dup?$h` · <strong>déjà sur le plan : ${esc(m.dup)}</strong>`:''}${m.inv?$t(' · les cotes du catalogue seront utilisées'):''}</p></div>`).join('')}
    <div class="bar"><button class="pri" data-detplace ${n?'':'disabled'}>Placer ${n} proposition${n>1?'s':''} sur le plan</button><button data-detagain>Recommencer</button><button data-close data-detclose>Annuler</button></div>`}
  modal(head+body,true)}
const detCost=()=>GEM.provider==='openai'?$t('un à deux centimes (estimation)'):$t('moins d\'un centime');
async function detAsk(){if(!DET||DET.busy)return;const D=DET,r=S.rooms.find(x=>x.id===D.room)||room(),p=PH.get(D.photo);if(!p)return;
  try{await aiPreview({prov:GEM.provider,title:$t('Vérifie avant d\'envoyer'),text:detPrompt(r,D.facing),imgs:[{blob:p.blob,what:$t('la photo de la pièce')}],n:GEM.provider==='openai'?1:DET_MODELS.length,cost:detCost(),run:tk=>{DET=D;detRun(tk)}})}catch(e){toast($t('Une image n\'a pas pu être préparée.'))}}
async function detRun(tk){if(!DET||DET.busy)return;const r=S.rooms.find(x=>x.id===DET.room)||room(),p=PH.get(DET.photo);if(!p)return;const ctl=new AbortController();DET.busy=ctl;DET.err='';detRender();
  try{const o=await detCall(tk,ctl.signal);
    if(!DET||DET.busy!==ctl)return;const res=detParse(o.txt,r);if(!res)throw new Error($h`Réponse de ${detName(tk.prov)} illisible, réessaie.`);DET.res=res;DET.model=o.model}
  catch(e){if(!DET||DET.busy!==ctl)return;DET.bud=!!(e&&e.budget);DET.err=e&&e.name==='AbortError'?$t('Détection arrêtée.'):(e&&e.message)||$t('Pas de réponse : vérifie la connexion.')}
  DET.busy=null;if($('#modal').style.display==='block')detRender()}
function detItem(r,m){const v=m.inv&&S.inv.find(x=>x.id===m.inv),w=v&&+v.w>0?+v.w:m.largeur,d=v&&+v.d>0?+v.d:m.profondeur,h=v&&+v.h>0?+v.h:m.hauteur;
  const it={id:uid(),inv:v?v.id:null,name:m.nom,w,d,h,x:0,y:0,rot:0,ouv:v&&ENUMS.ouv.includes(v.ouv)?v.ouv:'',prop:true,det:DET.photo},Wl=wallInfo(r),Pl=poly(r),sn=x=>Math.round(x/5)*5;
  const wl=Wl[m.wall];let ok=false;
  if(wl&&wl.len>=20){const along=m.side?d:w,deep=m.side?w:d,na=Math.atan2(wl.ny,wl.nx)*180/Math.PI,rot=m.side?na:na-90,t=along>=wl.len?wl.len/2:Math.min(wl.len-along/2,Math.max(along/2,m.along==null?wl.len/2:m.along)),g=Math.min(m.gap||0,Math.max(0,wl.len));
    const x=wl.A[0]+wl.ux*t+wl.nx*(deep/2+g+1),y=wl.A[1]+wl.uy*t+wl.ny*(deep/2+g+1);if(inPoly(x,y,Pl)){Object.assign(it,{x:sn(x),y:sn(y),rot:((Math.round(rot)%360)+360)%360});ok=true}}
  if(!ok){const c=candidates(r,it,r.items).top[0];if(c&&!c.e)Object.assign(it,{x:c.x,y:c.y,rot:c.rot});else{it.x=sn(Pl.reduce((s,q)=>s+q[0],0)/Pl.length);it.y=sn(Pl.reduce((s,q)=>s+q[1],0)/Pl.length)}}
  return it}
function detPlace(){if(!DET||!DET.res)return;const r=S.rooms.find(x=>x.id===DET.room)||room(),sel=DET.res.filter(m=>m.on);if(!sel.length)return;
  const before=r.items.slice(),oldSel=S.sel;for(let i=r.items.length-1;i>=0;i--)if(r.items[i].prop)r.items.splice(i,1);
  sel.forEach(m=>r.items.push(detItem(r,m)));S.sel=null;$('#modal').style.display='none';DET=null;save();
  if(S.tab!=='piece')go('piece');if(S.view!=='2d'){S.view='2d';$$('[data-view]').forEach(x=>x.classList.toggle('on',x.dataset.view==='2d'));show2D()}else drawPlan();renderItems();
  toast($h`${sel.length} proposition${sel.length>1?'s':''} sur le plan : ajuste-les puis confirme`,()=>{r.items.splice(0,r.items.length,...before);S.sel=oldSel;save();drawPlan();renderItems()});
  setTimeout(()=>{const c=$('#itemCard');if(c&&c.scrollIntoView)$('#planBox').scrollIntoView({behavior:'smooth',block:'start'})},50)}
function detConfirm(ids){const r=room(),its=r.items.filter(it=>it.prop&&ids.includes(it.id));its.forEach(it=>{delete it.prop;delete it.det});if(!its.length)return;save();drawPlan();renderItems();
  toast(its.length>1?$h`${its.length} meubles confirmés`:$h`${its[0].name} confirmé`,()=>{its.forEach(it=>it.prop=true);save();drawPlan();renderItems()})}
function detReject(ids){const r=room(),before=r.items.slice(),n=r.items.filter(it=>it.prop&&ids.includes(it.id)).length;if(!n)return;for(let i=r.items.length-1;i>=0;i--)if(r.items[i].prop&&ids.includes(r.items[i].id))r.items.splice(i,1);if(ids.includes(S.sel))S.sel=null;save();drawPlan();renderItems();
  toast(n>1?$h`${n} propositions rejetées`:$t('Proposition rejetée'),()=>{r.items.splice(0,r.items.length,...before);save();drawPlan();renderItems()})}
function detBanner(r){const P=r.items.filter(it=>it.prop);if(!P.length)return'';
  return $h`<div class="msg w" style="margin:0 0 10px"><strong>${P.length} meuble${P.length>1?'s':''} détecté${P.length>1?'s':''} sur la photo, à confirmer.</strong> Glisse chacun à sa vraie place sur le plan, corrige ses cotes ci-dessous, puis confirme.</div><div class="bar" style="margin:0 0 10px"><button class="pri" data-detall>Tout confirmer</button><button class="danger" data-detnone>Tout rejeter</button></div>`}
document.addEventListener('click',e=>{const b=e.target.closest('[data-detphoto],[data-detopen],[data-detgo],[data-detstop],[data-detagain],[data-detplace],[data-detok],[data-detno],[data-detall],[data-detnone],[data-detclose]');if(!b)return;const d=b.dataset;
  if(d.detphoto)return detOpen(d.detphoto);
  if('detopen' in d)return detChoose();
  if('detgo' in d)return detAsk();
  if('detstop' in d){if(DET&&DET.busy)DET.busy.abort();return}
  if('detagain' in d){if(DET){DET.res=null;DET.err='';detRender()}return}
  if('detplace' in d)return detPlace();
  if('detclose' in d){if(DET&&DET.busy)DET.busy.abort();DET=null;return}
  if(d.detok)return detConfirm([d.detok]);
  if(d.detno)return detReject([d.detno]);
  if('detall' in d)return detConfirm(room().items.filter(it=>it.prop).map(it=>it.id));
  if('detnone' in d)return detReject(room().items.filter(it=>it.prop).map(it=>it.id))});
document.addEventListener('change',e=>{const el=e.target;if(!DET)return;if(el.id==='detFacing'){DET.facing=el.value;return}
  if(!el.dataset||!el.dataset.detf||!DET.res)return;const[i,k]=el.dataset.detf.split('.'),m=DET.res[+i];if(!m)return;
  if(k==='on'){m.on=el.checked;detRender()}else if(k==='nom')m.nom=el.value.slice(0,60);else if(k==='wall')m.wall=+el.value;else if(k==='inv'){m.inv=el.value;detRender()}else{const n=Math.round(+el.value);if(n>0)m[k]=Math.min(600,n)}});

/* ---------- Mesurer sur une photo : calibration par un objet de taille connue ----------
   Un rectangle connu (porte, feuille A4…) dont on touche les 4 coins donne la transformation
   photo → plan réel (homographie). Toute cote prise dans ce même plan (le mur de la porte,
   le sol où est posée la feuille) en découle ; l'incertitude est estimée en simulant de
   petites erreurs de pointage. Les cotes proposées sont ensuite à confirmer au mètre ruban. */
const PMREF=[['porte83','Porte standard : vantail 83 × 204 cm',83,204,'mur'],['porte73','Porte étroite : vantail 73 × 204 cm',73,204,'mur'],['porte93','Porte large : vantail 93 × 204 cm',93,204,'mur'],['a4','Feuille A4 : 21 × 29,7 cm (cotes courtes)',21,29.7,'sol'],['a3','Feuille A3 : 29,7 × 42 cm',29.7,42,'sol'],['dalle','Tapis, carreau ou dalle au sol (côtés à saisir)',160,230,'sol'],['libre','Autre rectangle connu (à saisir)',100,100,'mur']];
const PMCOL=['#ff7a1a','#12a150','#e0337a','#8a4be0','#0f9bb5','#c98a12','#d23c3c'];
let PM=null;
function pmSolve(A,b){const n=b.length,M=A.map((r,i)=>[...r,b[i]]);for(let c=0;c<n;c++){let p=c;for(let r=c+1;r<n;r++)if(Math.abs(M[r][c])>Math.abs(M[p][c]))p=r;if(Math.abs(M[p][c])<1e-12)return null;[M[c],M[p]]=[M[p],M[c]];for(let r=0;r<n;r++)if(r!==c){const f=M[r][c]/M[c][c];for(let k=c;k<=n;k++)M[r][k]-=f*M[c][k]}}return M.map((r,i)=>r[n]/r[i])}
// Homographie src → dst (4 couples), coordonnées photo normalisées pour la stabilité numérique.
function pmHomog(src,dst){const cx=src.reduce((s,p)=>s+p[0],0)/4,cy=src.reduce((s,p)=>s+p[1],0)/4,k=Math.SQRT2/(src.reduce((s,p)=>s+Math.hypot(p[0]-cx,p[1]-cy),0)/4||1),A=[],b=[];
  src.forEach(([X,Y],i)=>{const x=(X-cx)*k,y=(Y-cy)*k,[u,v]=dst[i];A.push([x,y,1,0,0,0,-u*x,-u*y]);b.push(u);A.push([0,0,0,x,y,1,-v*x,-v*y]);b.push(v)});
  const h=pmSolve(A,b);if(!h)return null;
  // Au centre de la référence le dénominateur vaut 1 : un point où il devient négatif est au-delà de l'horizon du plan.
  return([X,Y])=>{const x=(X-cx)*k,y=(Y-cy)*k,w=h[6]*x+h[7]*y+1;return w<=1e-6?null:[(h[0]*x+h[1]*y+h[2])/w,(h[3]*x+h[4]*y+h[5])/w]}}
// Remet les 4 coins dans l'ordre haut-gauche, haut-droit, bas-droit, bas-gauche ; null si le quadrilatère n'est pas convexe.
function pmOrder(pts){if(pts.length!==4)return null;const cx=pts.reduce((s,p)=>s+p[0],0)/4,cy=pts.reduce((s,p)=>s+p[1],0)/4,o=[...pts].sort((a,b)=>Math.atan2(a[1]-cy,a[0]-cx)-Math.atan2(b[1]-cy,b[0]-cx));
  let i0=0;o.forEach((p,i)=>{if(p[0]+p[1]<o[i0][0]+o[i0][1])i0=i});const q=[0,1,2,3].map(i=>o[(i0+i)%4]);
  let sg=0;for(let i=0;i<4;i++){const a=q[i],b=q[(i+1)%4],c=q[(i+2)%4],z=(b[0]-a[0])*(c[1]-b[1])-(b[1]-a[1])*(c[0]-b[0]);if(Math.abs(z)<1e-6)return null;if(!sg)sg=Math.sign(z);else if(Math.sign(z)!==sg)return null}return q}
function pmDims(){const R=PM.ref,w=+R.w,h=+R.h;return R.swap?[h,w]:[w,h]}
function pmMapFor(pts){const q=pmOrder(pts),[w,h]=pmDims();if(!q||!(w>0&&h>0))return null;return pmHomog(q,[[0,0],[w,0],[w,h],[0,h]])}
function pmRand(seed){let a=seed>>>0;return()=>{a=a+0x6D2B79F5>>>0;let t=a;t=Math.imul(t^t>>>15,t|1);t^=t+Math.imul(t^t>>>7,t|61);return((t^t>>>14)>>>0)/4294967296}}
function pmDist(f,a,b){const A=f(a),B=f(b);return A&&B?Math.hypot(A[0]-B[0],A[1]-B[1]):NaN}
// Mesure d'un segment : valeur, incertitude (≈ 95 %, simulation d'erreurs de pointage) et alertes.
function pmMeasure(l){const f=pmMapFor(PM.pts);if(!f||!l.b)return null;const v=pmDist(f,l.a,l.b);if(!Number.isFinite(v))return{bad:true};
  const im=PM.img,sig=Math.max(1,.0008*Math.max(im.naturalWidth,im.naturalHeight)),rnd=pmRand(7),g=()=>{const u=rnd()||1e-9,w=rnd();return Math.sqrt(-2*Math.log(u))*Math.cos(2*Math.PI*w)*sig},J=p=>[p[0]+g(),p[1]+g()],vals=[];
  for(let k=0;k<160;k++){const fk=pmMapFor(PM.pts.map(J));if(!fk)continue;const x=pmDist(fk,J(l.a),J(l.b));if(Number.isFinite(x))vals.push(x)}
  vals.sort((x,y)=>x-y);const q=f=>vals[Math.min(vals.length-1,Math.floor(f*vals.length))]??v,e=Math.max(1,Math.ceil((q(.975)-q(.025))/2)),[w,h]=pmDims();// intervalle à 95 %
  return{v,e,far:v>6*Math.max(w,h),rel:e/v}}
function pmTargets(r){const W=r.walls.map((w,i)=>({k:'w'+i,t:$h`Mur ${L(i)}${w.label?' · '+w.label:''}`,cur:+w.len||0,pl:'tous'}));
  const O=[];r.ops.forEach(o=>{const n=$h`${OPS[o.type][0]} (mur ${L(o.wall)})`;O.push({k:`o:${o.id}|width`,t:$h`${n} : largeur`,cur:+o.width||0,pl:'mur'},{k:`o:${o.id}|height`,t:$h`${n} : hauteur`,cur:+o.height||0,pl:'mur'},{k:`o:${o.id}|offset`,t:$h`${n} : distance au coin ${o.wall+1}`,cur:+o.offset||0,pl:'mur'},{k:`o:${o.id}|sill`,t:$h`${n} : hauteur depuis le sol`,cur:+o.sill||0,pl:'mur'})});
  return[...W,{k:'h',t:$t('Hauteur sous plafond'),cur:+r.height||0,pl:'mur'},...(r.walls.length===4?[{k:'d',t:$t('Diagonale coin 1 → 3'),cur:+r.diag||0,pl:'sol'}]:[]),...O]}
const pmRoom=()=>S.rooms.find(x=>x.id===PM.p.room)||room();
function pmSet(r,t,v){if(t[0]==='w'){const w=r.walls[+t.slice(1)];if(w)w.len=v}else if(t==='h')r.height=v;else if(t==='d')r.diag=v;else if(t.startsWith('o:')){const[id,f]=t.slice(2).split('|'),o=r.ops.find(x=>x.id===id);if(o&&['width','height','offset','sill'].includes(f))o[f]=v}}
let pmSaveT=null;function pmPersist(){clearTimeout(pmSaveT);pmSaveT=setTimeout(()=>{if(!PM)return;PM.p.pm={ref:PM.ref,pts:PM.pts,lines:PM.lines};phPut(PM.p)},300)}

async function pmOpen(id){const p=PH.get(id);if(!p)return toast($t('Photo introuvable.'));let img;try{img=await blobImg(p.blob)}catch(e){return toast($t('Impossible d\'ouvrir cette photo.'))}
  const sv=p.pm||{},ref=sv.ref&&PMREF.some(x=>x[0]===sv.ref.k)?sv.ref:{k:'porte83',w:83,h:204,swap:false,pl:'mur'};
  PM={p,img,step:sv.lines&&sv.lines.length&&sv.pts&&sv.pts.length===4?'mes':'ref',ref,pts:sv.pts||[],lines:(sv.lines||[]).map(l=>({...l})),sel:null,view:null,ptr:new Map(),act:null};
  const el=$('#pm');el.hidden=false;document.body.style.overflow='hidden';$('#modal').style.display='none';pmPanel();pmResize();el.querySelector('[data-pmclose]').focus()}
function pmClose(){if(!PM)return;pmPersist();$('#pm').hidden=true;document.body.style.overflow='';PM=null}
function pmResize(){if(!PM)return;const wr=$('#pmWrap'),cv=$('#pmCv'),dpr=devicePixelRatio||1,W=wr.clientWidth,H=wr.clientHeight;cv.width=Math.round(W*dpr);cv.height=Math.round(H*dpr);
  const im=PM.img,s=Math.min(W/im.naturalWidth,H/im.naturalHeight);const V=PM.view;if(!V||Math.abs(V.s-V.s0)<1e-9)PM.view={s,ox:(W-im.naturalWidth*s)/2,oy:(H-im.naturalHeight*s)/2,W,H,s0:s};// photo entière : on recadre
  else{V.ox+=(W-V.W)/2;V.oy+=(H-V.H)/2;V.W=W;V.H=H;V.s0=s}pmDraw()}
const pmTo=([x,y])=>[PM.view.ox+x*PM.view.s,PM.view.oy+y*PM.view.s],pmFrom=(X,Y)=>[(X-PM.view.ox)/PM.view.s,(Y-PM.view.oy)/PM.view.s];
function pmDot(c,[X,Y],col,sel){c.beginPath();c.arc(X,Y,sel?9:7,0,7);c.fillStyle=col;c.fill();c.lineWidth=2.5;c.strokeStyle='#fff';c.stroke();c.beginPath();c.arc(X,Y,1.5,0,7);c.fillStyle='#fff';c.fill()}
function pmLabel(c,X,Y,t,col){c.font='600 14px Inter,system-ui,sans-serif';const w=c.measureText($t(t)).width+14;c.fillStyle='rgba(20,26,28,.85)';c.beginPath();c.roundRect(X-w/2,Y-13,w,26,7);c.fill();c.fillStyle=col;c.fillRect(X-w/2,Y-13,4,26);c.fillStyle='#fff';c.textAlign='center';c.textBaseline='middle';c.fillText($t(t),X+2,Y+1)}
function pmDraw(){if(!PM)return;const cv=$('#pmCv'),c=cv.getContext('2d'),dpr=devicePixelRatio||1,V=PM.view,im=PM.img;c.setTransform(dpr,0,0,dpr,0,0);c.fillStyle='#111';c.fillRect(0,0,V.W,V.H);
  c.drawImage(im,V.ox,V.oy,im.naturalWidth*V.s,im.naturalHeight*V.s);
  const q=pmOrder(PM.pts),P=(q||PM.pts).map(pmTo),acc='#2f5bea';
  if(P.length>1){c.beginPath();P.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));if(q)c.closePath();c.fillStyle='rgba(47,91,234,.18)';if(q)c.fill();c.lineWidth=2.5;c.strokeStyle=acc;c.stroke()}
  if(q){const[w,h]=pmDims(),m=(a,b)=>[(a[0]+b[0])/2,(a[1]+b[1])/2],a=m(P[0],P[1]),b=m(P[1],P[2]);pmLabel(c,a[0],a[1]-16,`${String(w).replace('.',DEC)} cm`,acc);pmLabel(c,b[0]+(b[0]>V.W-60?-40:40),b[1],`${String(h).replace('.',DEC)} cm`,acc)}
  PM.pts.forEach((p,i)=>pmDot(c,pmTo(p),acc,PM.step==='ref'&&PM.act&&PM.act.pt&&PM.act.pt.ref===i));
  if(PM.step!=='ref')PM.lines.forEach((l,i)=>{const col=PMCOL[i%PMCOL.length],A=pmTo(l.a);if(l.b){const B=pmTo(l.b);c.beginPath();c.moveTo(...A);c.lineTo(...B);c.lineWidth=3;c.strokeStyle='#fff';c.stroke();c.lineWidth=2;c.strokeStyle=col;c.stroke();pmDot(c,B,col);const M=pmMeasure(l);pmLabel(c,(A[0]+B[0])/2,(A[1]+B[1])/2-18,M&&!M.bad?`${fmt(M.v)} cm`:$t('hors du plan'),col)}pmDot(c,A,col)});
  const L0=$('#pmLoupe'),a=PM.act;if(a&&a.pt&&a.moved){const p=a.pt.get(),lz=L0,z=4,R=65,lc=lz.getContext('2d');lz.width=lz.height=Math.round(2*R*dpr);lz.style.width=lz.style.height=2*R+'px';lz.style.left=(a.x<V.W/2?V.W-2*R-14:14)+'px';lz.hidden=false;
    lc.setTransform(dpr,0,0,dpr,0,0);lc.fillStyle='#111';lc.fillRect(0,0,2*R,2*R);const k=z*V.s;    lc.drawImage(im,p[0]-R/k,p[1]-R/k,2*R/k,2*R/k,0,0,2*R,2*R);lc.strokeStyle='#ff2d55';lc.lineWidth=1.5;lc.beginPath();lc.moveTo(R,R-16);lc.lineTo(R,R-4);lc.moveTo(R,R+4);lc.lineTo(R,R+16);lc.moveTo(R-16,R);lc.lineTo(R-4,R);lc.moveTo(R+4,R);lc.lineTo(R+16,R);lc.stroke()}else L0.hidden=true}
function pmHit(X,Y){const near=(p)=>{const[x,y]=pmTo(p);return Math.hypot(x-X,y-Y)<24};
  if(PM.step==='ref'){for(let i=PM.pts.length-1;i>=0;i--)if(near(PM.pts[i]))return{ref:i,get:()=>PM.pts[i],set:v=>{PM.pts[i]=v}}}
  if(PM.step==='mes')for(let i=PM.lines.length-1;i>=0;i--){const l=PM.lines[i];for(const e of['b','a'])if(l[e]&&near(l[e]))return{line:i,get:()=>l[e],set:v=>{l[e]=v}}}return null}
// Cote proposée par défaut : un trait vertical sur un mur = hauteur sous plafond, sinon le premier mur pas encore mesuré.
function pmGuess(l){const r=pmRoom(),used=new Set(PM.lines.filter(x=>x!==l).map(x=>x.t)),walls=r.walls.map((w,i)=>'w'+i),vert=Math.abs(l.b[1]-l.a[1])>1.5*Math.abs(l.b[0]-l.a[0]);
  const pref=PM.ref.pl==='mur'?(vert?['h']:walls):[...walls,...(r.walls.length===4?['d']:[])];return pref.find(k=>!used.has(k))||'x'}
function pmTap(X,Y,snap){const im=PM.img,p=snap?[...snap]:pmFrom(X,Y);if(p[0]<0||p[1]<0||p[0]>im.naturalWidth||p[1]>im.naturalHeight)return;
  if(PM.step==='ref'){if(PM.pts.length>=4)return toast($t('Les 4 coins sont posés : fais-les glisser pour les ajuster, ou « Recommencer ».'));PM.pts.push(p)}
  else if(PM.step==='mes'){const o=PM.lines.find(l=>!l.b);if(o){o.b=p;o.t=pmGuess(o)}else PM.lines.push({id:uid(),a:p,b:null,t:'x',ok:false,v:''})}
  else return;pmPersist();pmDraw();pmPanel()}
function pmPtrDown(e){if(!PM)return;const wr=$('#pmWrap'),bx=wr.getBoundingClientRect(),X=e.clientX-bx.left,Y=e.clientY-bx.top;wr.setPointerCapture(e.pointerId);PM.ptr.set(e.pointerId,[X,Y]);
  if(PM.ptr.size===2){const[[x1,y1],[x2,y2]]=[...PM.ptr.values()];PM.act={pinch:true,d0:Math.hypot(x2-x1,y2-y1)||1,m:pmFrom((x1+x2)/2,(y1+y2)/2),s0:PM.view.s};$('#pmLoupe').hidden=true;return}
  const h=pmHit(X,Y);PM.act={pt:h,x0:X,y0:Y,x:X,y:Y,t0:Date.now(),moved:false,start:h?[...h.get()]:null,ox:PM.view.ox,oy:PM.view.oy};e.preventDefault()}
function pmPtrMove(e){if(!PM||!PM.ptr.has(e.pointerId))return;const bx=$('#pmWrap').getBoundingClientRect(),X=e.clientX-bx.left,Y=e.clientY-bx.top;PM.ptr.set(e.pointerId,[X,Y]);const a=PM.act,V=PM.view;if(!a)return;
  if(a.pinch){if(PM.ptr.size<2)return;const[[x1,y1],[x2,y2]]=[...PM.ptr.values()];V.s=Math.min(V.s0*12,Math.max(V.s0*.8,a.s0*Math.hypot(x2-x1,y2-y1)/a.d0));V.ox=(x1+x2)/2-a.m[0]*V.s;V.oy=(y1+y2)/2-a.m[1]*V.s;pmDraw();return}
  a.x=X;a.y=Y;if(!a.moved&&Math.hypot(X-a.x0,Y-a.y0)>6)a.moved=true;if(!a.moved)return;
  if(a.pt){const f=.5/V.s;a.pt.set([a.start[0]+(X-a.x0)*f,a.start[1]+(Y-a.y0)*f])}// le point suit le doigt à mi-vitesse : plus de précision
  else{V.ox=a.ox+X-a.x0;V.oy=a.oy+Y-a.y0}pmDraw()}
function pmPtrUp(e){if(!PM)return;PM.ptr.delete(e.pointerId);const a=PM.act;if(a&&a.pinch){if(PM.ptr.size===0)PM.act=null;return}PM.act=null;$('#pmLoupe').hidden=true;
  if(!a)return;if(!a.moved&&Date.now()-a.t0<600){if(a.pt&&a.pt.line!=null){const[X,Y]=pmTo(a.pt.get());pmTap(X,Y,a.pt.get())}else if(!a.pt)pmTap(a.x0,a.y0);return}if(a.pt){pmPersist();pmPanel()}pmDraw()}
function pmWheel(e){if(!PM)return;e.preventDefault();const bx=$('#pmWrap').getBoundingClientRect(),X=e.clientX-bx.left,Y=e.clientY-bx.top,V=PM.view,m=pmFrom(X,Y);V.s=Math.min(V.s0*12,Math.max(V.s0*.8,V.s*Math.exp(-e.deltaY*.0015)));V.ox=X-m[0]*V.s;V.oy=Y-m[1]*V.s;pmDraw()}
function pmZoom(f){const V=PM.view,m=pmFrom(V.W/2,V.H/2);V.s=Math.min(V.s0*12,Math.max(V.s0*.8,V.s*f));if(f===0){V.s=V.s0}V.ox=V.W/2-m[0]*V.s;V.oy=V.H/2-m[1]*V.s;if(f===0){const im=PM.img;V.ox=(V.W-im.naturalWidth*V.s)/2;V.oy=(V.H-im.naturalHeight*V.s)/2}pmDraw()}
const cm=v=>`${fmt(v)} cm`;
function pmPanel(){if(!PM)return;const st=PM.step,R=PM.ref,r=pmRoom(),T=pmTargets(r),q=pmOrder(PM.pts),tl=$('#pmTitle'),tx=$('#pmTxt'),el=$('#pmPanel');
  if(st==='ref'){const n=PM.pts.length,door=R.k.startsWith('porte');tl.textContent=$t('1. La référence');
    tx.textContent=$t(n<4?$h`Touche les 4 coins ${door?$t('de la porte (le vantail, pas l\'encadrement)'):$t('de l\'objet de référence')} : ${n} / 4.`:q?$t('Ajuste les coins en les faisant glisser (une loupe apparaît), puis valide.'):$t('Les 4 coins se croisent : déplace-les pour former un rectangle vu en perspective.'));
    el.innerHTML=$h`<label class="f">Objet de taille connue sur la photo<select id="pmRef">${PMREF.map(([k,t])=>$h`<option value="${k}"${k===R.k?' selected':''}>${esc(t)}</option>`).join('')}</select></label>
    <div class="row3" style="align-items:end"><label class="f" style="margin:0">Côté haut (cm)<input type="number" inputmode="decimal" id="pmW" value="${esc(pmDims()[0])}"></label><label class="f" style="margin:0">Côté droit (cm)<input type="number" inputmode="decimal" id="pmH" value="${esc(pmDims()[1])}"></label><button data-pmswap${q?'':' disabled'}>Inverser</button></div>
    <label class="f" style="margin-top:10px">La référence est<select id="pmPl"><option value="mur"${R.pl==='mur'?' selected':''}>contre un mur (on mesurera ce mur)</option><option value="sol"${R.pl==='sol'?' selected':''}>posée à plat au sol (on mesurera le sol)</option></select></label>
    <p class="note">${R.pl==='sol'?$t('Feuille bien à plat, à peu près au milieu de la zone à mesurer. Plus la référence est grande, plus la mesure est juste.'):$t('Une porte de la pièce est la meilleure référence : elle est grande et sur le mur à mesurer. Si tu connais ses vraies dimensions, saisis-les ci-dessus.')} Seules les cotes situées dans le même plan que la référence seront justes.</p>
    ${q&&Math.max(...q.map((p,i)=>Math.hypot(p[0]-q[(i+1)%4][0],p[1]-q[(i+1)%4][1])))<.12*Math.max(PM.img.naturalWidth,PM.img.naturalHeight)?$h`<div class="msg w">La référence est petite sur la photo : les longues cotes seront très imprécises (regarde le ± à l'étape suivante). Rapproche-toi, ou prends une référence plus grande, une porte par exemple.</div>`:''}
    <div class="bar"><button data-pmreset${n?'':' disabled'}>Recommencer</button><button class="pri" data-pmgo="mes"${q?'':' disabled'}>Valider la référence</button></div>`}
  else if(st==='mes'){tl.textContent=$t('2. Les mesures');const open=PM.lines.find(l=>!l.b);
    tx.textContent=$t(open?$t('Touche le second point.'):R.pl==='sol'?$t('Touche deux points au ras du sol : par exemple les deux coins d\'un mur, là où il touche le sol.'):$t('Touche deux points sur le mur de la référence : les deux coins du mur, ou le sol et le plafond pour la hauteur.'));
    el.innerHTML=$h`${PM.lines.map((l,i)=>{const M=pmMeasure(l),tg=T.find(t=>t.k===l.t),bad=tg&&tg.pl!=='tous'&&tg.pl!==R.pl;return $h`<div class="item" style="${PM.sel===l.id?'border-color:var(--acc)':''}"><div class="top"><span style="width:14px;height:14px;border-radius:50%;background:${PMCOL[i%PMCOL.length]};flex:none"></span><strong style="flex:1;font-variant-numeric:tabular-nums">${!l.b?$t('Touche le second point…'):M&&!M.bad?$h`≈ ${cm(M.v)} <span class="small">(± ${fmt(M.e)} cm)</span>`:$t('Point hors du plan de référence')}</strong><button class="ghost danger" data-pmdel="${esc(l.id)}" aria-label="Supprimer cette mesure">Suppr.</button></div>
      <label class="f" style="margin:0">Cette cote, c'est<select data-pmt="${esc(l.id)}"><option value="x">Juste mesurer</option>${T.map(t=>$h`<option value="${esc(t.k)}"${t.k===l.t?' selected':''}>${esc(t.t)}${t.cur?$h` (actuel ${cm(t.cur)})`:''}</option>`).join('')}</select></label>
      ${M&&M.far?$h`<div class="msg w">Loin de la référence : précision faible, vérifie au mètre ruban.</div>`:''}${bad?$h`<div class="msg w">Cette cote n'est pas dans le plan de la référence (${R.pl==='sol'?$t('posée au sol'):$t('contre un mur')}) : le résultat sera faux.</div>`:''}</div>`}).join('')||$h`<p class="small">Aucune mesure pour l'instant.</p>`}
    <div class="bar"><button data-pmgo="ref">← Référence</button><button class="pri" data-pmgo="ok"${PM.lines.some(l=>l.b&&l.t!=='x')?'':' disabled'}>Confirmer au mètre ruban →</button></div>`}
  else{tl.textContent=$t('3. Confirmer au mètre ruban');tx.textContent=$t('La photo donne une estimation. Contrôle chaque cote au mètre ruban, corrige le chiffre si besoin, coche, puis applique.');
    const L2=PM.lines.filter(l=>l.b&&l.t!=='x');
    el.innerHTML=$h`${L2.map(l=>{const M=pmMeasure(l),tg=T.find(t=>t.k===l.t);if(!tg)return'';const est=M&&!M.bad?Math.round(M.v):'';if(l.v===''||l.v==null)l.v=est;return $h`<div class="item"><strong>${esc(tg.t)}</strong><div class="small">Photo : ${est!==''?$h`≈ ${cm(est)} (± ${fmt(M.e)})`:'illisible'}${tg.cur?$h` · plan actuel : ${cm(tg.cur)}`:''}</div>
      <div class="row" style="align-items:center;margin-top:6px"><label class="f" style="margin:0">Cote retenue (cm)<input type="number" inputmode="decimal" data-pmv="${esc(l.id)}" value="${esc(l.v)}"></label><label class="small" style="display:flex;gap:8px;align-items:center;min-height:44px"><input type="checkbox" data-pmok="${esc(l.id)}"${l.ok?' checked':''} style="width:22px;height:22px;min-height:0;accent-color:var(--acc)">Vérifiée au mètre ruban</label></div></div>`}).join('')}
    <p class="note">Une cote non cochée est appliquée quand même, mais reste à vérifier : la photo peut se tromper de quelques centimètres, plus si la référence est petite ou loin.</p>
    <div class="bar"><button data-pmgo="mes">← Mesures</button><button class="pri" data-pmapply>Appliquer au plan</button></div>`}}
function pmApply(){const r=pmRoom(),old=JSON.stringify({w:r.walls,h:r.height,d:r.diag,o:r.ops}),L2=PM.lines.filter(l=>l.b&&l.t!=='x'&&+l.v>0);if(!L2.length)return toast($t('Aucune cote à appliquer.'));
  L2.forEach(l=>pmSet(r,l.t,Math.round(+l.v)));const nv=L2.filter(l=>!l.ok).length;pmPersist();pmClose();save();renderRoom();renderWalls();renderOps();S.view==='3d'&&S.tab==='piece'?show3D():drawPlan();
  toast($h`${L2.length} cote${L2.length>1?'s':''} appliquée${L2.length>1?'s':''}${nv?$h` · ${nv} encore à vérifier au mètre`:''}`,()=>{const o=JSON.parse(old);r.walls=o.w;r.height=o.h;r.diag=o.d;r.ops=o.o;save();renderRoom();renderWalls();renderOps();drawPlan()})}
function pmChoose(){const r=room(),list=[...PH.values()].filter(p=>kind(p)==='room'&&p.room===r.id).sort((a,b)=>b.date-a.date);
  modal($h`<h3>Mesurer sur une photo</h3><p class="small">Il faut sur la photo un objet de taille connue : une porte de la pièce (pour mesurer son mur et la hauteur sous plafond) ou un tapis de dimensions connues posé au sol (pour la longueur des murs). Une feuille A4 ne suffit que pour des cotes courtes. Photo prise avec l'objectif ×1, sans zoom.</p>
  ${list.length?$h`<div class="grid">${list.map(p=>$h`<div class="ph"><img src="${p.url}" alt="Photo de ${esc(r.name)}">${p.pm&&p.pm.lines&&p.pm.lines.length?$h`<span class="tag">Déjà mesurée</span>`:''}<div class="bar"><button data-pmphoto="${esc(p.id)}">Mesurer</button></div></div>`).join('')}</div>`:''}
  <div class="bar"><label class="btn pri">Prendre une photo<input type="file" accept="image/*" capture="environment" data-pmnew></label><label class="btn">Depuis la galerie<input type="file" accept="image/*" data-pmnew></label><button data-close>Fermer</button></div>`)}
$('#pmWrap').addEventListener('pointerdown',pmPtrDown);$('#pmWrap').addEventListener('pointermove',pmPtrMove);['pointerup','pointercancel'].forEach(t=>$('#pmWrap').addEventListener(t,pmPtrUp));$('#pmWrap').addEventListener('wheel',pmWheel,{passive:false});
new ResizeObserver(()=>{if(PM)pmResize()}).observe($('#pmWrap'));// le panneau du bas change de hauteur selon l'étape
addEventListener('keydown',e=>{if(PM&&e.key==='Escape')pmClose()});
$('#pm').addEventListener('click',e=>{const b=e.target.closest('button');if(!b||!PM)return;e.stopPropagation();const d=b.dataset;
  if('pmclose' in d)return pmClose();
  if(d.pmzoom)return pmZoom(+d.pmzoom);
  if(d.pmgo){PM.step=d.pmgo;pmPersist();pmDraw();pmPanel();return}
  if('pmswap' in d){PM.ref.swap=!PM.ref.swap;pmPersist();pmDraw();pmPanel();return}
  if('pmreset' in d){const old=PM.pts;PM.pts=[];pmPersist();pmDraw();pmPanel();toast($t('Coins effacés'),()=>{if(PM){PM.pts=old;pmPersist();pmDraw();pmPanel()}});return}
  if(d.pmdel){const i=PM.lines.findIndex(l=>l.id===d.pmdel);if(i>=0)PM.lines.splice(i,1);pmPersist();pmDraw();pmPanel();return}
  if('pmapply' in d)return pmApply()});
$('#pm').addEventListener('change',e=>{if(!PM)return;const el=e.target;
  if(el.id==='pmRef'){const x=PMREF.find(z=>z[0]===el.value);PM.ref={k:x[0],w:x[2],h:x[3],swap:false,pl:x[4]};pmPersist();pmDraw();pmPanel();return}
  if(el.id==='pmW'||el.id==='pmH'){pmPanel();return}
  if(el.id==='pmPl'){PM.ref.pl=el.value;pmPersist();pmPanel();return}
  if(el.dataset.pmt){const l=PM.lines.find(x=>x.id===el.dataset.pmt);if(l){l.t=el.value;l.v='';if(l.t!=='x')PM.lines.forEach(x=>{if(x!==l&&x.t===l.t){x.t='x';x.v=''}})}pmPersist();pmPanel();return}
  if(el.dataset.pmok){const l=PM.lines.find(x=>x.id===el.dataset.pmok);if(l)l.ok=el.checked;pmPersist();return}});
$('#pm').addEventListener('input',e=>{if(!PM)return;const el=e.target;
  if(el.id==='pmW'||el.id==='pmH'){const v=+el.value;if(!(v>0))return;const i=(el.id==='pmW')!==!!PM.ref.swap?'w':'h';PM.ref[i]=v;pmPersist();pmDraw();return}
  if(el.dataset.pmv){const l=PM.lines.find(x=>x.id===el.dataset.pmv);if(l)l.v=el.value===''?'':+el.value;pmPersist()}});
document.addEventListener('click',e=>{const b=e.target.closest('[data-pmphoto],[data-pmopen]');if(!b)return;if(b.dataset.pmphoto)pmOpen(b.dataset.pmphoto);else pmChoose()});
document.addEventListener('change',async e=>{const el=e.target;if(!el.matches||!el.matches('[data-pmnew]'))return;const f=el.files[0];el.value='';if(!f)return;const a=await addPhotos([f],room().id,null);if(a&&a[0])pmOpen(a[0].id)});

/* ---------- Plan de l'appartement : pièces reliées par leurs portes communes ----------
   Données : S.apt = {wall, pos:{idPièce:{x,y,rot}}, links:[{id,a,oa,b,ob}]}
   - pos : position de chaque pièce dans le plan d'ensemble (cm, rotation en degrés).
   - links : une porte (ou porte-fenêtre) de la pièce a reliée à une porte de la pièce b.
   - wall : épaisseur des cloisons entre deux pièces (cm).
   Les pièces reliées sont recalées automatiquement : la porte b se place face à la porte a,
   de l'autre côté de la cloison. */
const PASS=new Set(['porte','porte-fenetre']);
const APT_TH=10;

/* Validation stricte (import, restauration, chargement) : on reconstruit l'objet à partir
   de valeurs vérifiées, en ne gardant que des pièces et des portes qui existent. */
function cleanApt(raw,rooms){
  const isObj=v=>v&&typeof v==='object'&&!Array.isArray(v);
  const a=isObj(raw)?raw:{},out={wall:APT_TH,pos:{},links:[]};
  const th=a.wall;if(typeof th==='number'&&Number.isFinite(th)&&th>=0&&th<=60)out.wall=Math.round(th*10)/10;
  const byId=new Map(rooms.map(r=>[r.id,r]));
  const lim=v=>typeof v==='number'&&Number.isFinite(v)&&Math.abs(v)<=1e5;
  if(isObj(a.pos))for(const[id,p]of Object.entries(a.pos)){if(!byId.has(id)||!isObj(p))continue;const x=p.x,y=p.y,rot=p.rot;
    if(lim(x)&&lim(y))out.pos[id]={x,y,rot:lim(rot)?((rot%360)+360)%360:0}}
  const used=new Set(),seen=new Set();
  const door=(rid,oid)=>{const r=byId.get(rid);return r&&Array.isArray(r.ops)?r.ops.find(o=>o&&o.id===oid&&PASS.has(o.type)):null};
  for(const l of Array.isArray(a.links)?a.links.slice(0,500):[]){
    if(!isObj(l))continue;const id=typeof l.id==='string'&&/^[\w-]{1,64}$/.test(l.id)?l.id:null;
    const ra=String(l.a??''),oa=String(l.oa??''),rb=String(l.b??''),ob=String(l.ob??'');
    if(!id||seen.has(id)||ra===rb||!door(ra,oa)||!door(rb,ob))continue;
    const ka=ra+'/'+oa,kb=rb+'/'+ob;if(used.has(ka)||used.has(kb))continue;// une porte ne mène qu'à une seule autre
    used.add(ka);used.add(kb);seen.add(id);out.links.push({id,a:ra,oa,b:rb,ob});
  }
  return out;
}
const apt=()=>S.apt||(S.apt=cleanApt(null,S.rooms));
/* Retire les liens devenus invalides (pièce ou porte supprimée, type changé). */
function aptPrune(){S.apt=cleanApt(S.apt,S.rooms)}

/* ---------- Géométrie ---------- */
const rad=d=>d*Math.PI/180;
function rv(rot,[x,y]){const c=Math.cos(rad(rot)),s=Math.sin(rad(rot));return[c*x-s*y,s*x+c*y]}
function toW(P,q){const[x,y]=rv(P.rot,q);return[P.x+x,P.y+y]}
function doorGeo(r,o){const w=wallInfo(r)[o.wall];if(!w)return null;const t=(+o.offset||0)+(+o.width||0)/2;
  return{c:[w.A[0]+w.ux*t,w.A[1]+w.uy*t],n:[w.nx,w.ny],u:[w.ux,w.uy],w:+o.width||0}}
function doorW(r,o){const P=apt().pos[r.id],g=doorGeo(r,o);if(!P||!g)return null;return{c:toW(P,g.c),n:rv(P.rot,g.n),u:rv(P.rot,g.u),w:g.w}}
/* Position de la pièce b pour que sa porte ob soit face à la porte oa de la pièce a. */
function solve(Pa,ra,oa,rb,ob,th){const A=doorGeo(ra,oa),B=doorGeo(rb,ob);if(!A||!B)return null;
  const cA=toW(Pa,A.c),nA=rv(Pa.rot,A.n);// nA : vers l'intérieur de a ; b est de l'autre côté
  let rot=(Math.atan2(-nA[1],-nA[0])-Math.atan2(B.n[1],B.n[0]))*180/Math.PI;rot=Math.round(((rot%360)+360)%360*1000)/1000%360;
  const cB=rv(rot,B.c);return{x:cA[0]-nA[0]*th-cB[0],y:cA[1]-nA[1]*th-cB[1],rot}}
const roomById=id=>S.rooms.find(r=>r.id===id);
const opById=(r,id)=>r&&r.ops.find(o=>o.id===id);
function centroid(pts){let A=0,x=0,y=0;for(let i=0;i<pts.length;i++){const[a,b]=pts[i],[c,d]=pts[(i+1)%pts.length],k=a*d-c*b;A+=k;x+=(a+c)*k;y+=(b+d)*k}
  if(Math.abs(A)<1e-6){return[pts.reduce((s,q)=>s+q[0],0)/pts.length,pts.reduce((s,q)=>s+q[1],0)/pts.length]}return[x/(3*A),y/(3*A)]}
function wpoly(r){const P=apt().pos[r.id];return P?poly(r).map(q=>toW(P,q)):[]}
/* Groupes de pièces reliées entre elles. */
function components(){const A=apt(),adj=new Map(S.rooms.map(r=>[r.id,[]]));A.links.forEach(l=>{adj.get(l.a)?.push([l.b,l]);adj.get(l.b)?.push([l.a,l])});
  const comp=new Map(),groups=[];S.rooms.forEach(r=>{if(comp.has(r.id))return;const g=[r.id];comp.set(r.id,g);for(let i=0;i<g.length;i++)for(const[n]of adj.get(g[i])||[])if(!comp.has(n)){comp.set(n,g);g.push(n)}groups.push(g)});
  return{comp,groups,adj}}
/* Recalage : dans chaque groupe, la première pièce garde sa place et les autres se calent
   porte contre porte. Appelé à chaque affichage, il suit les cotes modifiées dans les pièces. */
function relayout(){aptPrune();const A=apt(),{groups,adj}=components();
  // pièces encore jamais posées : à droite de ce qui existe déjà
  const unplaced=groups.filter(g=>!A.pos[g[0]]);
  if(unplaced.length){let xr=0,yt=0,any=false;S.rooms.forEach(r=>{if(!A.pos[r.id])return;const p=wpoly(r);if(!p.length)return;any=true;xr=Math.max(xr,...p.map(q=>q[0]));yt=Math.min(yt,...p.map(q=>q[1]))});
    let x=any?xr+120:0;unplaced.forEach(g=>{const r=roomById(g[0]),p=poly(r),mx=Math.min(...p.map(q=>q[0])),Mx=Math.max(...p.map(q=>q[0])),my=Math.min(...p.map(q=>q[1]));A.pos[r.id]={x:Math.round(x-mx),y:Math.round((any?yt:0)-my),rot:0};x+=Mx-mx+120})}
  groups.forEach(g=>{const done=new Set([g[0]]),q=[g[0]];while(q.length){const id=q.shift(),ra=roomById(id);for(const[nid,l]of adj.get(id)||[]){if(done.has(nid))continue;const rb=roomById(nid),mine=l.a===id;
      const P=solve(A.pos[id],ra,opById(ra,mine?l.oa:l.ob),rb,opById(rb,mine?l.ob:l.oa),+A.wall||0);if(P)A.pos[nid]=P;done.add(nid);q.push(nid)}}})}

/* ---------- Contrôles ---------- */
function segX(p1,p2,p3,p4){const d=(a,b,c)=>(b[0]-a[0])*(c[1]-a[1])-(b[1]-a[1])*(c[0]-a[0]);const d1=d(p3,p4,p1),d2=d(p3,p4,p2),d3=d(p1,p2,p3),d4=d(p1,p2,p4);return((d1>1e-6&&d2<-1e-6)||(d1<-1e-6&&d2>1e-6))&&((d3>1e-6&&d4<-1e-6)||(d3<-1e-6&&d4>1e-6))}
function polysOverlap(a,b){if(!a.length||!b.length)return false;const shrink=(P)=>{const c=centroid(P);return P.map(([x,y])=>{const dx=c[0]-x,dy=c[1]-y,l=Math.hypot(dx,dy)||1,k=Math.min(3,l/2);return[x+dx/l*k,y+dy/l*k]})};const A=shrink(a),B=shrink(b);
  if(A.some(([x,y])=>inPoly(x,y,B))||B.some(([x,y])=>inPoly(x,y,A)))return true;
  for(let i=0;i<A.length;i++)for(let j=0;j<B.length;j++)if(segX(A[i],A[(i+1)%A.length],B[j],B[(j+1)%B.length]))return true;return false}
function aptIssues(){const A=apt(),out=[],th=+A.wall||0;
  A.links.forEach(l=>{const ra=roomById(l.a),rb=roomById(l.b),oa=opById(ra,l.oa),ob=opById(rb,l.ob),da=doorW(ra,oa),db=doorW(rb,ob);if(!da||!db)return;
    const gx=da.c[0]-da.n[0]*th-db.c[0],gy=da.c[1]-da.n[1]*th-db.c[1],off=Math.hypot(gx,gy),par=da.n[0]*db.n[0]+da.n[1]*db.n[1];
    const nm=`${ra.name} ↔ ${rb.name}`;
    if(off>3||par>-0.999)out.push({lv:'e',t:$h`${nm} : les deux portes ne tombent pas l'une en face de l'autre (écart de ${fmt(off)} cm). Les pièces forment une boucle dont les cotes ne concordent pas : reprends une mesure, ou retire ce lien.`});
    else if(Math.abs(da.w-db.w)>5)out.push({lv:'w',t:$h`${nm} : la porte mesure ${fmt(da.w)} cm d'un côté et ${fmt(db.w)} cm de l'autre. C'est la même porte : vérifie l'une des deux largeurs.`});
    const wa=wallInfo(ra)[oa.wall],wb=wallInfo(rb)[ob.wall];
    if(wa&&(+oa.offset)+(+oa.width)>wa.len+0.5||wb&&(+ob.offset)+(+ob.width)>wb.len+0.5)out.push({lv:'w',t:$h`${nm} : une des portes dépasse la longueur de son mur, le recalage peut être faux.`})});
  const P=S.rooms.map(r=>[r,wpoly(r)]);for(let i=0;i<P.length;i++)for(let j=i+1;j<P.length;j++)if(polysOverlap(P[i][1],P[j][1]))out.push({lv:'w',t:$h`« ${P[i][0].name} » et « ${P[j][0].name} » se chevauchent sur le plan. Fais glisser l'une des deux, ou vérifie les cotes et les portes reliées.`});
  return out}

/* ---------- Dessin ---------- */
function aptBounds(){let xs=[],ys=[];S.rooms.forEach(r=>wpoly(r).forEach(([x,y])=>{xs.push(x);ys.push(y)}));if(!xs.length){xs=[0,100];ys=[0,100]}
  const m=90,x0=Math.min(...xs)-m,y0=Math.min(...ys)-m;return{x0,y0,vw:Math.max(...xs)-x0+m,vh:Math.max(...ys)-y0+m,W:Math.max(...xs)-Math.min(...xs),H:Math.max(...ys)-Math.min(...ys)}}
function aptSVG(opt={}){const A=apt(),B=opt.box||aptBounds(),{x0,y0,vw,vh}=B,fs=Math.max(11,Math.max(vw,vh)/42),th=+A.wall||0;
  const linked=new Set(A.links.flatMap(l=>[l.a+'/'+l.oa,l.b+'/'+l.ob]));
  const size=opt.px?$h` width="${opt.px}" height="${Math.round(opt.px*vh/vw)}"`:$h` style="aspect-ratio:${vw}/${vh}"`;
  let s=`<svg xmlns="http://www.w3.org/2000/svg" viewBox="${x0} ${y0} ${vw} ${vh}"${size} font-family="Inter,Arial,sans-serif"><defs><pattern id="ga" width="50" height="50" patternUnits="userSpaceOnUse"><path d="M50 0H0V50" fill="none" stroke="#e6e1d6" stroke-width="1"/></pattern></defs><rect x="${x0}" y="${y0}" width="${vw}" height="${vh}" fill="#fbfaf6"/><rect x="${x0}" y="${y0}" width="${vw}" height="${vh}" fill="url(#ga)"/>`;
  // seuils des portes communes, sous les pièces
  A.links.forEach(l=>{const ra=roomById(l.a),rb=roomById(l.b),da=doorW(ra,opById(ra,l.oa)),db=doorW(rb,opById(rb,l.ob));if(!da||!db)return;const w=Math.min(da.w,db.w);
    s+=`<line x1="${da.c[0]}" y1="${da.c[1]}" x2="${db.c[0]}" y2="${db.c[1]}" stroke="#2d7a4f" stroke-opacity=".35" stroke-width="${w}"/>`});
  S.rooms.forEach(r=>{const P=A.pos[r.id];if(!P)return;const p=poly(r),W=wallInfo(r),cur=r.id===S.cur&&!opt.px;
    s+=`<g data-room="${esc(r.id)}" transform="translate(${P.x} ${P.y}) rotate(${P.rot})" style="cursor:grab"><polygon points="${p.map(q=>q.join(',')).join(' ')}" fill="${cur?'#dfe7ff':'#f1e7d6'}" stroke="#1f2a2e" stroke-width="8" stroke-linejoin="miter"/>`;
    r.items.filter(i=>!i.test).forEach(it=>{s+=`<rect transform="translate(${+it.x||0} ${+it.y||0}) rotate(${+it.rot||0})" x="${-(+it.w||0)/2}" y="${-(+it.d||0)/2}" width="${+it.w||0}" height="${+it.d||0}" rx="3" fill="${it.inv&&invStatus(it.inv)==='garder'?'#d9c3a0':'#c9d3dc'}" fill-opacity=".75" stroke="#1f2a2e" stroke-width="1.2"/>`});
    r.ops.forEach(o=>{const w=W[o.wall];if(!w||o.type==='prise'||o.type==='radiateur')return;const a=+o.offset||0,b=a+(+o.width||0),ax=w.A[0]+w.ux*a,ay=w.A[1]+w.uy*a,bx=w.A[0]+w.ux*b,by=w.A[1]+w.uy*b;
      const lk=linked.has(r.id+'/'+o.id);s+=`<line x1="${ax}" y1="${ay}" x2="${bx}" y2="${by}" stroke="${lk?'#2d7a4f':'#fbfaf6'}" stroke-width="10"/>`;
      if(o.type==='fenetre')s+=`<line x1="${ax}" y1="${ay}" x2="${bx}" y2="${by}" stroke="#2f5bea" stroke-width="3"/>`;
      else if(!lk)s+=`<line x1="${ax}" y1="${ay}" x2="${bx}" y2="${by}" stroke="#b4441f" stroke-width="2.5" stroke-dasharray="6 5"/>`});
    s+='</g>'});
  // étiquettes droites, quelle que soit la rotation de la pièce
  S.rooms.forEach(r=>{const p=wpoly(r);if(!p.length)return;const[cx,cy]=centroid(p),a=Math.abs(area(poly(r)))/1e4;
    s+=$h`<text x="${cx}" y="${cy-fs*.3}" font-size="${fs}" font-weight="700" text-anchor="middle" fill="#1f2a2e" paint-order="stroke" stroke="#fbfaf6" stroke-width="${fs*.25}" pointer-events="none">${esc(r.name)}</text><text x="${cx}" y="${cy+fs*.9}" font-size="${fs*.75}" text-anchor="middle" fill="#1f2a2e" paint-order="stroke" stroke="#fbfaf6" stroke-width="${fs*.2}" pointer-events="none">${a.toLocaleString(LOC,{maximumFractionDigits:1})} m²</text>`});
  if(!opt.box){const{W:bw,H:bh}=B;s+=$h`<text x="${x0+fs*.6}" y="${y0+vh-fs*.6}" font-size="${fs*.7}" fill="#5f6a6c">Emprise ${(bw/100).toLocaleString(LOC,{maximumFractionDigits:2})} × ${(bh/100).toLocaleString(LOC,{maximumFractionDigits:2})} m · cloisons ${fmt(th)} cm</text>`;
    const bar=100,bx=x0+vw-fs*.6-bar,by=y0+vh-fs*.9;s+=`<line x1="${bx}" y1="${by}" x2="${bx+bar}" y2="${by}" stroke="#1f2a2e" stroke-width="3"/><text x="${bx+bar/2}" y="${by-fs*.35}" font-size="${fs*.6}" text-anchor="middle" fill="#1f2a2e">1 m</text>`}
  return s+'</svg>'}
function aptSummary(){const A=apt(),a=S.rooms.reduce((s,r)=>s+Math.abs(area(poly(r))),0)/1e4,n=S.rooms.length,l=A.links.length;
  return $h`${n} pièce${n>1?'s':''} · ${a.toLocaleString(LOC,{maximumFractionDigits:1})} m² habitables · ${l} porte${l>1?'s':''} commune${l>1?'s':''}`}
function doorLabel(r,o){const w=r.walls[o.wall];return $h`${OPS[o.type][0]} du mur ${L(o.wall)}${w&&w.label?$h` (${w.label})`:''}, ${fmt(+o.width||0)} cm`}
function freeDoors(){const A=apt(),used=new Set(A.links.flatMap(l=>[l.a+'/'+l.oa,l.b+'/'+l.ob]));return S.rooms.map(r=>({r,ds:r.ops.filter(o=>PASS.has(o.type)&&!used.has(r.id+'/'+o.id))}))}
function renderAptCard(){const A=apt(),fd=freeDoors(),opts=sel=>$h`<option value="">Choisir une porte…</option>`+fd.filter(g=>g.ds.length).map(g=>$h`<optgroup label="${esc(g.r.name)}">${g.ds.map(o=>$h`<option value="${esc(g.r.id)}/${esc(o.id)}"${sel===g.r.id+'/'+o.id?' selected':''}>${esc(g.r.name)} · ${esc(doorLabel(g.r,o))}</option>`).join('')}</optgroup>`).join('');
  const nb=fd.reduce((s,g)=>s+g.ds.length,0),noDoor=S.rooms.filter(r=>!r.ops.some(o=>PASS.has(o.type)));
  $('#aptCard').innerHTML=$h`<h3>Portes communes</h3><p class="lead">Relie la porte d'une pièce à la même porte vue depuis la pièce voisine : la pièce voisine se cale toute seule de l'autre côté de la cloison. Les cotes restent celles mesurées dans chaque pièce.</p>
  ${A.links.map(l=>{const ra=roomById(l.a),rb=roomById(l.b);return $h`<div class="item" style="display:flex;gap:10px;align-items:center"><div style="flex:1"><strong>${esc(ra.name)} ↔ ${esc(rb.name)}</strong><div class="small">${esc(doorLabel(ra,opById(ra,l.oa)))} ↔ ${esc(doorLabel(rb,opById(rb,l.ob)))}</div></div><button class="ghost danger" data-aptunlink="${esc(l.id)}">Délier</button></div>`}).join('')||$h`<p class="small">Aucune porte commune pour l'instant.</p>`}
  ${S.rooms.length<2?$h`<p class="msg w">Il faut au moins deux pièces : crée la suivante avec « ＋ Nouvelle pièce » en haut de l'écran.</p>`:nb<2?$h`<p class="msg w">Il faut une porte libre dans chacune des deux pièces à relier. Ajoute-la dans « 2. Portes, fenêtres et équipements » de la pièce${noDoor.length?$h` (sans porte pour l'instant : ${noDoor.map(r=>'« '+esc(r.name)+' »').join(', ')})`:''}.</p>`:
  $h`<div class="row" style="align-items:end"><label class="f" style="margin:0">Porte de la première pièce<select id="aptA">${opts(AL.a)}</select></label><label class="f" style="margin:0">Même porte, côté pièce voisine<select id="aptB">${opts(AL.b)}</select></label><button class="pri" data-aptlink>Relier</button></div>`}
  <label class="f" style="margin-top:14px">Épaisseur des cloisons entre pièces (cm)<input type="number" inputmode="decimal" id="aptTh" value="${esc(A.wall)}" min="0" max="60"></label>
  <p class="note">Fais glisser une pièce pour la déplacer avec ses voisines ; touche-la pour la choisir. Les tirets rouges sont des portes pas encore reliées (vers le palier, ou une pièce à saisir).</p>`}
const AL={a:'',b:''};

let AD=null;// glisser une pièce (et son groupe)
function drawApt(){$('#paintCard').hidden=true;if(!AD)relayout();
  sunStop();$('#sunBar').hidden=true;$('#lampCard').hidden=true;$('#planBox').hidden=true;$('#three').hidden=true;$('#aptBox').hidden=false;$('#aptCard').hidden=false;$$('[data-exppdf]').forEach(b=>b.hidden=true);
  $('#aptBox').innerHTML=aptSVG(AD?{box:AD.box}:{});if(AD)return;
  $('#roomTitle').textContent=$t('Appartement');$('#roomSum').textContent=$t(aptSummary());
  const r=room();$('#selBar').innerHTML=$h`<span class="small" style="align-self:center">« ${esc(r.name)} » choisie</span><button data-aptrot>Tourner 90°</button><button data-aptopen>Ouvrir son plan</button>`;
  const iss=aptIssues();$('#checks').innerHTML=(iss.length?iss.map(i=>$h`<div class="iss ${i.lv}"><b><span>${i.lv==='e'?$t('Erreur'):$t('À vérifier')}</span></b><span>${esc(i.t)}</span></div>`).join(''):(apt().links.length?$h`<div class="msg k">Les portes reliées sont bien face à face et aucune pièce n'en chevauche une autre.</div>`:''));
  renderAptCard()}
function leaveApt(){$('#aptBox').hidden=true;$('#aptCard').hidden=true;$$('[data-exppdf]').forEach(b=>b.hidden=false);$('#roomTitle').textContent=$t(room().name)}

/* Rotation d'un groupe de pièces autour du centre de la pièce choisie. */
function rotateGroup(id,deg){const A=apt(),{comp}=components(),g=comp.get(id),r=roomById(id),[cx,cy]=centroid(wpoly(r));
  g.forEach(k=>{const P=A.pos[k];const[x,y]=rv(deg,[P.x-cx,P.y-cy]);P.x=Math.round((cx+x)*10)/10;P.y=Math.round((cy+y)*10)/10;P.rot=(((P.rot+deg)%360)+360)%360})}

function aptClick(b,d){
  if('aptlink' in d){const a=$('#aptA').value,c=$('#aptB').value;if(!a||!c){toast($t('Choisis une porte de chaque côté.'));return true}
    const[ra,oa]=a.split('/'),[rb,ob]=c.split('/');if(ra===rb){toast($t('Les deux portes doivent être dans deux pièces différentes.'));return true}
    const old=JSON.parse(JSON.stringify(apt())),A=apt(),{comp}=components(),same=comp.get(ra)===comp.get(rb);
    // la pièce choisie en premier garde sa place : le groupe de la seconde vient se caler contre elle
    if(!same){const gb=comp.get(rb),Ra=roomById(ra),Rb=roomById(rb),P=solve(A.pos[ra],Ra,opById(Ra,oa),Rb,opById(Rb,ob),+A.wall||0),Q=A.pos[rb];
      if(P&&Q){const dr=P.rot-Q.rot,[qx,qy]=rv(dr,[Q.x,Q.y]),dx=P.x-qx,dy=P.y-qy;gb.forEach(k=>{const p=A.pos[k],[x,y]=rv(dr,[p.x,p.y]);A.pos[k]={x:x+dx,y:y+dy,rot:(((p.rot+dr)%360)+360)%360}})}
    }
    A.links.push({id:uid(),a:ra,oa,b:rb,ob});AL.a=AL.b='';save();drawApt();
    toast(same?$t('Portes reliées : vérifie le contrôle sous le plan.'):$h`« ${roomById(rb).name} » calée contre « ${roomById(ra).name} »`,()=>{S.apt=old;save();drawApt()});return true}
  if(d.aptunlink){const old=JSON.parse(JSON.stringify(apt()));S.apt.links=S.apt.links.filter(l=>l.id!==d.aptunlink);save();drawApt();toast($t('Portes déliées (les pièces restent en place)'),()=>{S.apt=old;save();drawApt()});return true}
  if('aptrot' in d){rotateGroup(S.cur,90);save();drawApt();return true}
  if('aptopen' in d){S.view='2d';$$('[data-view]').forEach(x=>x.classList.toggle('on',x.dataset.view==='2d'));leaveApt();show2D();save();$('#sheet').scrollIntoView({behavior:'smooth',block:'start'});return true}
  return false}
document.addEventListener('change',e=>{const el=e.target;
  if(el.id==='aptA'||el.id==='aptB'){AL[el.id==='aptA'?'a':'b']=el.value;return}
  if(el.id==='aptTh'){const v=+el.value;if(!(Number.isFinite(v)&&v>=0&&v<=60)){toast($t('Épaisseur entre 0 et 60 cm.'));el.value=apt().wall;return}apt().wall=v;save();drawApt()}});
document.addEventListener('pointerdown',e=>{if(S==null||S.view!=='apt')return;const g=e.target.closest&&e.target.closest('#aptBox [data-room]');if(!g)return;
  const box=$('#aptBox'),svg=box.querySelector('svg'),id=g.dataset.room,{comp}=components(),grp=comp.get(id)||[id],pt=svgPt(svg,e);
  AD={id,grp,start:pt,orig:grp.map(k=>({k,...apt().pos[k]})),box:aptBounds(),moved:false};box.setPointerCapture(e.pointerId);e.preventDefault()});
document.addEventListener('pointermove',e=>{if(!AD)return;const svg=$('#aptBox svg');if(!svg)return;const pt=svgPt(svg,e),sn=v=>Math.round(v/5)*5,dx=sn(pt.x-AD.start.x),dy=sn(pt.y-AD.start.y);
  if(!AD.moved&&Math.hypot(dx,dy)<5)return;AD.moved=true;AD.orig.forEach(o=>{apt().pos[o.k]={x:o.x+dx,y:o.y+dy,rot:o.rot}});$('#aptBox').innerHTML=aptSVG({box:AD.box})});
const aptEnd=()=>{if(!AD)return;const{id,moved}=AD;AD=null;if(moved){save();drawApt();return}if(id!==S.cur){S.cur=id;S.sel=null;save();all()}};
document.addEventListener('pointerup',aptEnd);document.addEventListener('pointercancel',aptEnd);

/* Image du plan d'ensemble, avec la liste des pièces. */
async function aptPNG(){relayout();const pl=await svgImg(aptSVG({px:1400})),Wd=1600,pad=60,lh=36,ph=pl.height*1400/pl.width,A=apt();
  const lines=S.rooms.map(r=>$h`${r.name} : ${(Math.abs(area(poly(r)))/1e4).toLocaleString(LOC,{maximumFractionDigits:1})} m², plafond ${fmt(r.height)} cm`);
  const links=A.links.map(l=>{const ra=roomById(l.a),rb=roomById(l.b);return $h`${ra.name} ↔ ${rb.name} (${fmt(+opById(ra,l.oa).width||0)} cm)`});
  const c=document.createElement('canvas'),x=c.getContext('2d');c.width=Wd;c.height=Math.round(pad*2+120+ph+50+(lines.length+links.length+3.2)*lh);x.fillStyle='#fbfaf6';x.fillRect(0,0,c.width,c.height);
  x.fillStyle='#1f2a2e';x.font='700 52px "Inter Tight", Arial, sans-serif';x.fillText($t('Plan de l\'appartement'),pad,pad+44);x.font='28px Inter, Arial, sans-serif';x.fillStyle='#5f6a6c';x.fillText($h`${aptSummary()} · ${new Date().toLocaleDateString(LOC)}`,pad,pad+92);
  x.drawImage(pl,(Wd-1400)/2,pad+120,1400,ph);let y=pad+120+ph+50;
  [[$t('Pièces'),lines],[$t('Portes communes'),links]].forEach(([h,a])=>{if(!a.length)return;x.fillStyle='#1f2a2e';x.font='700 28px Inter, Arial, sans-serif';x.fillText($t(h),pad,y);y+=lh;x.font='26px Inter, Arial, sans-serif';a.forEach(t=>{x.fillText($t(t),pad+24,y);y+=lh});y+=lh*.6});
  return new Promise(res=>c.toBlob(res,'image/png'))}

/* Pour le prompt : avec quelles pièces celle-ci communique. */
function aptNeighbours(r){const A=S.apt;if(!A)return[];return A.links.filter(l=>l.a===r.id||l.b===r.id).map(l=>{const mine=l.a===r.id,o=opById(r,mine?l.oa:l.ob),n=roomById(mine?l.b:l.a);return o&&n?$h`${n.name.toLowerCase()} par la ${OPS[o.type][0].toLowerCase()} du mur ${L(o.wall)}`:null}).filter(Boolean)}

/* ---------- Sauvegarde complète hors du téléphone ----------
   Un seul fichier avec le profil, les pièces, les meubles ET les photos (en base64).
   Il part par le menu de partage d'Android (Google Drive, Proton Drive, e-mail…) ou se télécharge :
   l'app ne parle à aucun serveur, la règle de sécurité (CSP) reste inchangée. */
const BK_FMT='atelier-deco-sauvegarde',PH_KINDS=['room','inv','mood','render','plan','paper','glb'],PH_TYPES=['image/jpeg','image/png','image/webp'];
const PH_MAX=2000,PH_BYTES=15e6;
let BK={last:0,every:7,snooze:0,sig:'',first:0},BKF=null;
async function loadBK(){try{const o=await kvGet('backup');if(obj(o))BK={...BK,
  last:Number.isFinite(o.last)?o.last:0,every:[0,3,7,14,30].includes(o.every)?o.every:7,snooze:Number.isFinite(o.snooze)?o.snooze:0,
  sig:typeof o.sig==='string'?o.sig:'',first:Number.isFinite(o.first)?o.first:0}}catch(e){}
  if(!BK.first){BK.first=Date.now();BK.sig=dataSig();kvSet('backup',BK)}}
function dataSig(){const{tab,view,sel,cur,...o}=S;let s=JSON.stringify(o)+'|'+[...PH.values()].map(p=>p.id+(p.fav?1:0)+(p.use?1:0)).sort().join(),h=2166136261;
  for(let i=0;i<s.length;i++){h^=s.charCodeAt(i);h=Math.imul(h,16777619)}return(h>>>0).toString(36)+'.'+s.length}
const bkDays=t=>Math.floor((Date.now()-t)/864e5);
function bkAgo(){if(!BK.last)return $t('Jamais sauvegardé hors du téléphone.');const n=bkDays(BK.last);return $h`Dernière sauvegarde complète : ${n<1?'aujourd\'hui':n===1?'hier':$h`il y a ${n} jours`} (${new Date(BK.last).toLocaleDateString(LOC,{dateStyle:'medium'})}).`}
function bkDue(){if(!S||!BK.every)return false;const now=Date.now();if(now<BK.snooze)return false;if(dataSig()===BK.sig)return false;return now-(BK.last||BK.first)>BK.every*864e5}
function renderBKBanner(){const el=$('#bkBanner');if(!el)return;const due=bkDue();el.hidden=!due;if(!due)return;
  el.innerHTML=$h`<div class="msg w" style="margin:0"><strong>Pense à sauvegarder.</strong> ${esc(bkAgo())} Si Chrome est effacé ou le téléphone perdu, tes pièces et tes photos le seraient aussi.</div><div class="bar" style="margin-top:10px"><button class="pri" data-bkfull>Sauvegarder maintenant</button><button class="ghost" data-bksnooze>Plus tard</button></div>`}
const blob64=b=>new Promise((res,rej)=>{const f=new FileReader();f.onload=()=>res(String(f.result).split(',')[1]||'');f.onerror=()=>rej(f.error);f.readAsDataURL(b)});
async function buildBackup(){const photos=[];for(const p of PH.values()){try{photos.push({id:p.id,kind:kind(p),room:['plan','paper','glb'].includes(p.kind)&&!S.rooms.some(r=>r.id===p.room)?S.rooms[0].id:p.room||null,inv:p.inv||null,date:p.date||0,
  before:p.before||null,scen:p.scen||null,mode:p.mode||null,fav:!!p.fav,use:!!p.use,gen:p.gen===true,ai:p.ai||null,txt:p.txt||null,type:p.blob.type||'image/jpeg',data:await blob64(p.blob)})}catch(e){}}
  const o={format:BK_FMT,v:2,date:new Date().toISOString(),state:S,photos};return{text:JSON.stringify(o),n:photos.length}}
async function offerBackup(){toast($t('Préparation de la sauvegarde…'));let B;try{B=await buildBackup()}catch(e){return toast($t('La sauvegarde n\'a pas pu être préparée.'))}
  const day=new Date().toLocaleDateString('fr-CA'),mb=(B.text.length/1e6).toLocaleString(LOC,{maximumFractionDigits:1});
  // Chrome Android ne partage pas les .json : le fichier partagé est en .txt (même contenu, réimportable tel quel).
  BKF={text:B.text,json:`atelier-deco-sauvegarde-${day}.json`,txt:`atelier-deco-sauvegarde-${day}.txt`,sig:dataSig()};
  const shareOK=(()=>{try{return !!(navigator.canShare&&navigator.canShare({files:[new File(['x'],'x.txt',{type:'text/plain'})]}))}catch(e){return false}})();
  modal($h`<h3>Sauvegarde prête</h3><p class="small">${S.rooms.length} pièce${S.rooms.length>1?'s':''}, ${S.inv.length} meuble${S.inv.length>1?'s':''} au catalogue, ${B.n} photo${B.n>1?'s':''} · ${mb} Mo.</p>
  <div class="bar">${shareOK?$h`<button class="pri" data-bkshare>Envoyer vers Drive, e-mail…</button>`:''}<button${shareOK?'':' class="pri"'} data-bksave>Télécharger</button><button data-close>Fermer</button></div>
  <p class="note">${shareOK?$t('Dans le menu de partage, choisis « Drive » (ou ton cloud) pour la mettre à l\'abri hors du téléphone. '):''}Pour restaurer : onglet Projet › Données, « Importer un fichier ».</p>`)}
function bkDone(){BK.last=Date.now();BK.sig=BKF?BKF.sig:dataSig();BK.snooze=0;kvSet('backup',BK);renderBKBanner();if(grp(S.tab)==='projet')renderData()}
function cleanPhoto(p,ids){if(!obj(p))return null;const id=typeof p.id==='string'&&/^[\w-]{1,64}$/.test(p.id)?p.id:null;if(!id||!PH_KINDS.includes(p.kind))return null;
  const ref=v=>typeof v==='string'&&/^[\w-]{1,64}$/.test(v)?v:null;
  if(!PH_TYPES.includes(p.type)||typeof p.data!=='string'||p.data.length>PH_BYTES*4/3+4||!/^[A-Za-z0-9+/]+={0,2}$/.test(p.data))return null;
  let bin;try{bin=atob(p.data)}catch(e){return null}
  const u=new Uint8Array(bin.length);for(let i=0;i<bin.length;i++)u[i]=bin.charCodeAt(i);
  const magic={'image/jpeg':u[0]===0xFF&&u[1]===0xD8&&u[2]===0xFF,'image/png':u[0]===0x89&&u[1]===0x50&&u[2]===0x4E&&u[3]===0x47,'image/webp':bin.slice(0,4)==='RIFF'&&bin.slice(8,12)==='WEBP'}[p.type];
  if(!magic)return null;// le contenu doit vraiment être une image du type annoncé
  const o={id,kind:p.kind,room:ref(p.room),inv:ref(p.inv),date:Number.isFinite(p.date)?p.date:Date.now(),blob:new Blob([u],{type:p.type})};
  if(o.kind==='inv'?!ids.inv.has(o.inv):!ids.room.has(o.room))return null;// photo rattachée à rien : ignorée
  if(o.kind==='render'){o.before=ref(p.before);o.scen=ref(p.scen);o.mode=ENUMS.mode.includes(p.mode)?p.mode:null;o.fav=p.fav===true;if(typeof p.ai==='string'&&/^[a-z0-9.\-]{3,60}$/.test(p.ai))o.ai=p.ai;if(typeof p.txt==='string')o.txt=p.txt.slice(0,4000)}
  if(o.kind==='mood')o.use=p.use===true;if(o.kind==='room'&&p.gen===true)o.gen=true;
  return o}
let BKIN=null;
function readBackup(t){let raw;try{raw=JSON.parse(t)}catch(e){return null}
  if(!obj(raw)||raw.format!==BK_FMT)return{old:true,state:cleanState(raw)};// ancienne sauvegarde (sans photos)
  const st=cleanState(raw.state);if(!st)return null;
  const ids={room:new Set(st.rooms.map(r=>r.id)),inv:new Set(st.inv.map(v=>v.id))};
  const photos=arr(raw.photos).slice(0,PH_MAX).map(p=>cleanPhoto(p,ids)).filter(Boolean);
  return{state:st,photos,skipped:arr(raw.photos).length-photos.length,date:typeof raw.date==='string'?raw.date:''}}
function importText(t){const B=readBackup(t);if(!B||!B.state)return toast($t('Ce fichier n\'est pas une sauvegarde valide.'));
  if(B.old)return importJSON(t);
  BKIN=B;const d=Date.parse(B.date),n=B.photos.length;
  modal($h`<h3>Restaurer cette sauvegarde ?</h3><p>${d?$h`Sauvegarde du ${esc(new Date(d).toLocaleString(LOC,{dateStyle:'full',timeStyle:'short'}))}`:$t('Sauvegarde')} : ${B.state.rooms.length} pièce${B.state.rooms.length>1?'s':''}, ${B.state.inv.length} meuble${B.state.inv.length>1?'s':''} au catalogue, ${n} photo${n>1?'s':''}.</p>
  <p class="small">Les pièces et le profil actuels sont remplacés, mais d'abord enregistrés dans l'historique des versions. Les photos de la sauvegarde s'ajoutent à celles du téléphone.${B.skipped?$h` ${B.skipped} élément${B.skipped>1?'s':''} illisible${B.skipped>1?'s':''} ignoré${B.skipped>1?'s':''}.`:''}</p>
  <div class="bar"><button class="pri" data-bkrestore data-close>Restaurer</button><button data-close>Annuler</button></div>`)}
async function restoreBackup(){const B=BKIN;BKIN=null;if(!B)return;await pushHist($t('Avant import d\'une sauvegarde'));const old=S;
  for(const p of B.photos){const o=PH.get(p.id);if(o&&o.url)URL.revokeObjectURL(o.url);await phPut(p);addPhotoMem(p)}
  S=B.state;S.rooms.forEach(migrateRoom);S.cur=S.rooms.some(r=>r.id===S.cur)?S.cur:S.rooms[0].id;save();all();go('donnees');
  BK.sig=dataSig();kvSet('backup',BK);renderBKBanner();
  toast($h`Sauvegarde restaurée (${B.photos.length} photo${B.photos.length>1?'s':''})`,()=>{S=old;save();all()})}
function extraClick3(b,d){
  if('bkfull' in d){offerBackup();return true}
  if('bkshare' in d&&BKF){const f=new File([BKF.text],BKF.txt,{type:'text/plain'});navigator.share({files:[f],title:$t('Sauvegarde Mon intérieur')}).then(()=>{bkDone();$('#modal').style.display='none';toast($t('Sauvegarde envoyée'))}).catch(e=>{if(e&&e.name!=='AbortError')toast($t('Partage impossible : utilise « Télécharger ».'))});return true}
  if('bksave' in d&&BKF){try{const a=document.createElement('a'),u=URL.createObjectURL(new Blob([BKF.text],{type:'application/json'}));a.href=u;a.download=BKF.json;document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(u),6e4);bkDone();toast($t('Téléchargement lancé : pense à copier le fichier sur Drive ou un ordinateur.'))}catch(e){toast($t('Téléchargement impossible ici.'))}return true}
  if('bksnooze' in d){BK.snooze=Date.now()+2*864e5;kvSet('backup',BK);renderBKBanner();toast($t('Rappel dans 2 jours'));return true}
  if('bkrestore' in d){restoreBackup();return true}
  return false}
addEventListener('visibilitychange',()=>{if(document.visibilityState==='visible')renderBKBanner()});

/* ---------- Couleurs : conversions (sRGB, CIELAB, LRV) ---------- */
const s2l=c=>{c/=255;return c<=.04045?c/12.92:((c+.055)/1.055)**2.4};
const l2s=v=>{v=v<=.0031308?12.92*v:1.055*Math.max(0,v)**(1/2.4)-.055;return Math.max(0,Math.min(255,Math.round(v*255)))};
function rgbLab(r,g,b){const R=s2l(r),G=s2l(g),B=s2l(b),f=t=>t>.008856?Math.cbrt(t):7.787*t+16/116;
  const fx=f((R*.4124+G*.3576+B*.1805)/.95047),fy=f(R*.2126+G*.7152+B*.0722),fz=f((R*.0193+G*.1192+B*.9505)/1.08883);return[116*fy-16,500*(fx-fy),200*(fy-fz)]}
function labRgb(L,a,b){const fy=(L+16)/116,fx=fy+a/500,fz=fy-b/200,g=t=>t**3>.008856?t**3:(t-16/116)/7.787,X=g(fx)*.95047,Y=g(fy),Z=g(fz)*1.08883;
  return[l2s(X*3.2406-Y*1.5372-Z*.4986),l2s(-X*.9689+Y*1.8758+Z*.0415),l2s(X*.0557-Y*.204+Z*1.057)]}
const rgbHex=a=>'#'+a.map(v=>v.toString(16).padStart(2,'0')).join('');
const LABC=new Map();function hexLab(h){let v=LABC.get(h);if(!v){v=rgbLab(...hexRgb(h));LABC.set(h,v)}return v}
const dE=(a,b)=>{const x=hexLab(a),y=hexLab(b);return Math.hypot(x[0]-y[0],x[1]-y[1],x[2]-y[2])};
const lrv=h=>{const[r,g,b]=hexRgb(h).map(s2l);return Math.round((r*.2126+g*.7152+b*.0722)*100)};// valeur de réflexion lumineuse, comme sur les nuanciers
const chroma=h=>{const[,a,b]=hexLab(h);return Math.hypot(a,b)};
const mixHex=(a,b,t)=>{const x=hexRgb(a),y=hexRgb(b);return rgbHex(x.map((v,i)=>Math.round(v+(y[i]-v)*t)))};
const inkOn=h=>hexLab(h)[0]>62?'#1f2a2e':'#fbfaf6';
const isHex=h=>typeof h==='string'&&/^#[0-9a-f]{6}$/i.test(h);
const nrm=t=>String(t||'').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g,'');

/* ---------- Planches d'ambiance : référentiel par style ----------
   Pour chaque style : teintes de murs, de grandes surfaces, d'accent et de détails, matières typiques, trois mots. */
const KIT={
 'Scandinave':{w:['#f4f2ee','#ecebe6','#e9e4da'],b:['#d9d4cc','#c8c2b6','#b9bfc1'],a:['#a3b1a6','#7f93a6','#d6b48a','#e3c2bc'],d:['#2f3437','#1f1f1f','#c9a978'],m:['Bois clair','Laine / bouclette','Lin','Céramique','Coton'],k:'lumineux · simple · douillet'},
 'Japandi':{w:['#efe8dc','#e8e1d3','#e4ddd0'],b:['#c9b79c','#b5a48a','#d8cdbb'],a:['#7d8471','#a3b1a0','#8a6f55'],d:['#3e3a35','#2b2824','#5a4636'],m:['Bois clair','Lin','Céramique','Rotin / cannage','Bois foncé'],k:'calme · épuré · artisanal'},
 'Minimaliste':{w:['#f5f5f2','#efefec','#f1eee8'],b:['#d6d6d4','#e3ded5','#c9c6c0'],a:['#9a9a98','#b8a68a','#7f93a6'],d:['#151515','#3a3d40'],m:['Verre','Céramique','Bois clair','Coton','Métal noir'],k:'net · aéré · essentiel'},
 'Contemporain chaleureux':{w:['#efe3d3','#e9ddcc','#eae2d6'],b:['#c9b28a','#b9a48c','#d8c8ac'],a:['#c4673f','#9c4a26','#6b7041','#c89b3c'],d:['#3e2a20','#2e2622'],m:['Bois foncé','Velours','Laine / bouclette','Travertin','Laiton'],k:'enveloppant · doux · actuel'},
 'Industriel':{w:['#d6d6d4','#c9c6c0','#e6e3de'],b:['#8b7d6b','#6b4a35','#9a9a98'],a:['#9c4a26','#2f4a36','#c89b3c'],d:['#151515','#3a3d40'],m:['Métal noir','Béton ciré','Bois foncé','Cuir','Verre'],k:'brut · graphique · atelier'},
 'Bohème':{w:['#f2e6d6','#efe1cc','#ece3d2'],b:['#d8b48a','#c9a27a','#d8c8ac'],a:['#c4673f','#d1a32a','#1f5f66','#6b2430'],d:['#3e2a20','#6b4a35'],m:['Rotin / cannage','Jute','Coton','Terre cuite','Velours'],k:'libre · chaleureux · voyageur'},
 'Mid-century':{w:['#f1ebe0','#e9e2d4','#efe8dc'],b:['#b07a4f','#8a5a3a','#c9b28a'],a:['#d1a32a','#1f5f66','#c4673f','#6b7041'],d:['#2b2824','#b08d57'],m:['Bois foncé','Velours','Laiton','Cuir','Verre'],k:'rétro · graphique · joyeux'},
 'Méditerranéen':{w:['#f6f1e7','#f3ece0','#efe6d6'],b:['#d8c8ac','#c9b28a','#e3d6bf'],a:['#1f5f66','#2c4a6b','#c4673f','#6b7041'],d:['#9c4a26','#3e2a20'],m:['Terre cuite','Lin','Rotin / cannage','Céramique','Bois clair'],k:'solaire · minéral · vacances'},
 'Wabi-sabi':{w:['#e6ddd0','#ddd3c4','#d9cfbf'],b:['#b9a68e','#a89880','#c9bba6'],a:['#7a6a55','#6b7041','#9b8b76'],d:['#3e3a35','#4a3f35'],m:['Béton ciré','Lin','Céramique','Bois foncé','Travertin'],k:'imparfait · mat · apaisant'},
 'Classique chic':{w:['#f3efe6','#ece6da','#efebe3'],b:['#d6d0c4','#c9c3b7','#b9b2a6'],a:['#22324f','#6b2430','#7f93a6'],d:['#b08d57','#151515'],m:['Marbre','Velours','Laiton','Bois foncé','Lin'],k:'élégant · symétrique · intemporel'},
 'Art déco':{w:['#ece4d6','#e4dccb','#efe8dc'],b:['#2f4a36','#22324f','#1f5f66'],a:['#b08d57','#c89b3c','#6b2430'],d:['#151515','#3e2a20'],m:['Velours','Laiton','Marbre','Verre','Bois foncé'],k:'graphique · précieux · théâtral'},
 'Campagne moderne':{w:['#f3efe6','#ece7dc','#efe9de'],b:['#d8c8ac','#c9c3b7','#b9a48c'],a:['#a3b1a0','#7f93a6','#6b7041'],d:['#3a3d40','#6b4a35'],m:['Bois clair','Lin','Céramique','Jute','Métal noir'],k:'authentique · simple · chaleureux'},
 'Éclectique':{w:['#efe3c8','#e9e4da','#f0e9dc'],b:['#a3b1a0','#c9b28a','#7f93a6'],a:['#c4673f','#1f5f66','#d1a32a','#6b2430'],d:['#151515','#b08d57'],m:['Velours','Rotin / cannage','Laiton','Céramique','Bois foncé'],k:'audacieux · personnel · collectionneur'},
 'Haussmannien':{w:['#f5f3ee','#efece5','#f1ede4'],b:['#d6d0c4','#b9a48c','#c9c3b7'],a:['#22324f','#2f4a36','#b08d57'],d:['#151515','#8b7d6b'],m:['Marbre','Bois foncé','Laiton','Velours','Lin'],k:'moulures · lumière · parquet'}};
const ROLES=[['w','Murs',60],['c','Plafond et boiseries',0],['b','Grandes surfaces',30],['a','Accent',7],['d','Détails',3]];
const ROLEHINT={w:'60 % : les murs',c:'portes, plinthes',b:'30 % : textiles, tapis',a:'10 % : coussins, objets',d:'poignées, cadres'};
// Couleurs à éviter : on lit le texte libre (« rose vif, gris froid ») et on écarte les teintes proches.
const AVOIDREF=[['rose vif',['#e0457b','#d6336c']],['rouge',[],fam(10,45,30)],['orange',[],fam(45,75,30)],['violet',[],fam(290,345,12)],['mauve',['#b39bc8']],['jaune',[],fam(75,105,25)],['turquoise',['#30b5b0']],['vert pomme',['#8cc63f']],['vert',[],fam(105,200,7)],['bleu',[],fam(200,295,7)],['rose',[],h=>hexLab(h)[0]>50&&fam(345,385,12)(h)],['gris',[],h=>chroma(h)<6&&hexLab(h)[0]>25&&hexLab(h)[0]<88],['marron',['#6b4a35','#5a3d2b']],['gris froid',[],h=>{const[L,a,b]=hexLab(h);return b<-1.5&&Math.hypot(a,b)<14&&L>30&&L<93}],['blanc froid',[],h=>{const[L,,b]=hexLab(h);return b<-1&&L>=90}],['fluo',['#c6ff00','#ff3fa4']],['dore',['#c9a227']],['kaki',['#6b6b3a']],['pastel',['#f4c2c2','#c2d4f4','#c8ecd4']],...CNAMES.map(([n,h])=>[n,[h]])];
// Famille de teintes : angle de teinte CIELAB (degrés) et saturation minimale.
function fam(h0,h1,cmin){return h=>{const[,a,b]=hexLab(h);if(Math.hypot(a,b)<cmin)return false;let d=Math.atan2(b,a)*180/Math.PI;if(d<0)d+=360;return(d>=h0&&d<h1)||(d+360>=h0&&d+360<h1)}}
function avoidHexes(t){let s=' '+nrm(t)+' ';const out=[];AVOIDREF.slice().sort((a,b)=>b[0].length-a[0].length).forEach(([n,hs,f])=>{const k=nrm(n);if(new RegExp(`(^|[^a-z])${k}([^a-z]|$)`).test(s)){out.push(...hs);if(f)out.push(f);s=s.split(k).join(' ')}});return out}
const avoided=(h,A)=>A.some(x=>typeof x==='function'?x(h):dE(x,h)<12);
function hashStr(t){let h=2166136261;for(const c of String(t)){h^=c.charCodeAt(0);h=Math.imul(h,16777619)}return h>>>0}
function rng(seed){let a=seed>>>0;return()=>{a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}

/* Exposition de la pièce : vrai si les fenêtres donnent surtout au nord (lumière froide). */
function northish(r){const B=bearings(r);if(!B)return false;const w=r.ops.filter(o=>o.type==='fenetre'||o.type==='porte-fenetre');if(!w.length)return false;return w.every(o=>{const b=B[o.wall];return b>=290||b<=70})}
function roomArea(r){const a=Math.abs(area(poly(r)))/1e4;return a}

function boardCtx(r){const P=S.profile,A=avoidHexes(P.avoid);
  return{P,A,north:northish(r),light:nrm(P.light),small:roomArea(r)<11,
    dislikedMats:new Set(P.disliked.flatMap(s=>KIT[s]?KIT[s].m.slice(0,2):[]).filter(m=>!P.mats.includes(m)))}}
function scoreRole(h,role,C){const[L,,b]=hexLab(h);let s=0;const pal=C.P.palette;
  if(pal.length)s+=Math.max(0,25-Math.min(...pal.map(p=>dE(p,h))))*.12;// proche de ta palette
  if(role==='w'){if(C.north)s+=b*.25;if(C.light.includes('chaleureuse'))s+=b*.15;if(C.light.includes('lumineuse'))s+=L*.08;if(C.light.includes('tamisee'))s-=L*.04;if(C.small)s+=L*.05}
  return s}
// Prend la teinte du rôle : la mieux notée pour la variante 0, puis on tourne avec « Autres propositions ».
function pickRole(list,role,C,turn){const ok=list.filter(h=>!avoided(h,C.A)),src=ok.length?ok:list.map(h=>mixHex(h,'#f3efe6',.5)).filter(h=>!avoided(h,C.A));
  const sorted=(src.length?src:['#ece8e0']).map(h=>[h,scoreRole(h,role,C)]).sort((x,y)=>y[1]-x[1]).map(x=>x[0]);return sorted[turn%sorted.length]}
// Remplace la teinte du kit par une couleur de ta palette quand elles sont proches (dans le même rôle).
function personal(h,role,C,used){const L=hexLab(h)[0];let best=null;
  C.P.palette.forEach(p=>{if(used.has(p)||avoided(p,C.A))return;const Lp=hexLab(p)[0],okBand=role==='w'?Lp>=72:role==='d'?Lp<45:role==='a'?chroma(p)>10&&Lp<85:Math.abs(Lp-L)<22,d=dE(p,h);
    if(okBand&&d<({w:10,b:12,a:20,d:12}[role])&&(!best||d<best[1]))best=[p,d]});
  return best?best[0]:null}
function matsFor(kit,C){const P=C.P,out=[];const add=m=>{if(m&&!out.includes(m)&&!C.dislikedMats.has(m))out.push(m)};
  kit.m.filter(m=>P.mats.includes(m)).forEach(add);let extra=0;P.mats.forEach(m=>{if(extra<2&&!out.includes(m)&&!C.dislikedMats.has(m)){add(m);extra++}});kit.m.forEach(add);return out.slice(0,5)}
function makeBoard(style,C,turn){const kit=KIT[style],used=new Set(),col={},mine={};
  ['w','b','a','d'].forEach(k=>{let h=pickRole(kit[k],k,C,turn+(k==='a'?Math.floor(turn/2):0));const p=personal(h,k,C,used);if(p){h=p;mine[k]=true;used.add(p)}col[k]=h});
  col.c=mixHex(col.w,'#fbfaf6',.6);
  return{key:style,name:style,words:kit.k,col,mine,mats:matsFor(kit,C)}}
function myBoard(C){const pal=C.P.palette.filter(h=>!avoided(h,C.A));if(pal.length<3)return null;
  const byL=[...pal].sort((x,y)=>hexLab(y)[0]-hexLab(x)[0]),w=byL[0],d=byL[byL.length-1],rest=byL.slice(1,-1),
    a=rest.length?[...rest].sort((x,y)=>chroma(y)-chroma(x))[0]:mixHex(w,d,.5),others=rest.filter(h=>h!==a),
    b=others.length?others.sort((x,y)=>Math.abs(hexLab(x)[0]-65)-Math.abs(hexLab(y)[0]-65))[0]:mixHex(w,d,.3);
  const st=C.P.liked.find(s=>KIT[s])||$t('Contemporain chaleureux'),kit=KIT[st];
  return{key:'__mine',name:'Ta palette',words:$t('tes couleurs, mises en proportions'),col:{w,c:mixHex(w,'#fbfaf6',.6),b,a,d},mine:{},mats:matsFor(kit,C)}}
function boardTips(B,r,C){const t=[],w=B.col.w,Lw=lrv(w),L=hexLab(w),P=C.P;
  if(Lw>=70)t.push($h`Murs : réflexion lumineuse (LRV) ${Lw} %, la pièce reste claire.`);
  else if(Lw>=50)t.push($h`Murs : LRV ${Lw} %, teinte moyenne ; garde le plafond plus clair pour ne pas tasser la pièce.`);
  else t.push($h`Murs : LRV ${Lw} %, teinte soutenue ; idéale sur un seul mur ou dans une pièce bien exposée.`);
  if(C.north)t.push(L[2]>=4?$t('Fenêtres au nord : ce blanc chaud compense la lumière froide.'):$t('Fenêtres au nord : cette teinte froide risque de paraître grise, essaie-la d\'abord sur un grand échantillon.'));
  if(C.small&&Lw<60)t.push($h`Pièce de ${roomArea(r).toLocaleString(LOC,{maximumFractionDigits:1})} m² : une teinte aussi soutenue partout réduit la sensation d'espace.`);
  const cA=dE(B.col.a,w);if(cA<18)t.push($t('Accent très proche des murs : effet ton sur ton, à relever avec les matières.'));
  if(+P.level===0)t.push($t('Changement léger : peins un seul mur en accent et joue sur les textiles.'));
  const pa=paintArea(r);if(pa>0)t.push($h`Pour « ${r.name} » : environ ${fmtM2(pa)} de murs, soit ${litres(pa)} pour deux couches.`);
  return t}
let BOARDS=[],boardT=null;
function buildBoards(){const r=room(),C=boardCtx(r),P=S.profile,seed=+P.boardSeed||0;let styles=P.liked.filter(s=>KIT[s]);
  if(!styles.length)styles=[$t('Contemporain chaleureux'),$t('Scandinave'),$t('Japandi')].filter(s=>!P.disliked.includes(s));
  const out=[];const mb=myBoard(C);if(mb)out.push(mb);styles.slice(0,3).forEach((s,i)=>out.push(makeBoard(s,C,seed+i)));
  out.forEach(B=>B.tips=boardTips(B,r,C));return out}

/* ---------- Échantillons de matières, dessinés sur place (aucune image téléchargée) ---------- */
const MATC=new Map();
const TEXTILE={'Lin':'b','Coton':'c','Laine / bouclette':'b','Velours':'a'};
function matSwatch(name,B,px=120){const tk=TEXTILE[name],tint=tk?B.col[tk]:'',key=`${name}|${tint}|${px}`;if(MATC.has(key))return MATC.get(key);
  const c=document.createElement('canvas');c.width=c.height=px;drawMat(c.getContext('2d'),name,tint,px);const u=c.toDataURL('image/png');MATC.set(key,u);return u}
function drawMat(x,name,tint,n){const R=rng(hashStr(name+tint)),fill=(c)=>{x.fillStyle=c;x.fillRect(0,0,n,n)},
  noise=(a,cs=2)=>{for(let i=0;i<n*n/(cs*cs)*.6;i++){x.fillStyle=R()<.5?`rgba(0,0,0,${a*R()})`:`rgba(255,255,255,${a*R()})`;x.fillRect(R()*n,R()*n,cs,cs)}},
  lines=(col,cnt,amp,alpha,vert=true)=>{for(let i=0;i<cnt;i++){const o=R()*n,ph=R()*6,f=2+R()*3;x.strokeStyle=col;x.globalAlpha=alpha*(.4+R()*.6);x.lineWidth=.6+R()*1.6;x.beginPath();for(let t=0;t<=n;t+=4){const d=Math.sin(t/n*f+ph)*amp;vert?(t?x.lineTo(o+d,t):x.moveTo(o+d,t)):(t?x.lineTo(t,o+d):x.moveTo(t,o+d))}x.stroke()}x.globalAlpha=1},
  grad=(a,b,ang=0)=>{const g=x.createLinearGradient(0,0,n*Math.cos(ang)+n*.2,n*Math.sin(ang)+n);g.addColorStop(0,a);g.addColorStop(1,b);x.fillStyle=g;x.fillRect(0,0,n,n)};
  switch(name){
    case'Bois clair':fill('#d9b98c');lines('#b08a5a',26,6,.5);lines('#f0d8b0',10,5,.35);break;
    case'Bois foncé':fill('#6b4630');lines('#3e2618',26,6,.55);lines('#8a5d40',10,5,.4);break;
    case'Lin':{fill(mixHex(tint||'#d8cdbb','#ffffff',.1));for(let i=0;i<n;i+=2){x.fillStyle=`rgba(0,0,0,${.03+R()*.07})`;x.fillRect(0,i,n,1);x.fillStyle=`rgba(255,255,255,${.04+R()*.08})`;x.fillRect(i,0,1,n)}lines('rgba(0,0,0,.25)',8,1,.3,false);break}
    case'Coton':fill(tint||'#efe8dc');noise(.06,1);break;
    case'Velours':{const g=x.createRadialGradient(n*.3,n*.25,n*.05,n*.5,n*.5,n*.8);g.addColorStop(0,mixHex(tint||'#6b7041','#ffffff',.28));g.addColorStop(.6,tint||'#6b7041');g.addColorStop(1,mixHex(tint||'#6b7041','#000000',.35));x.fillStyle=g;x.fillRect(0,0,n,n);noise(.04,1);break}
    case'Laine / bouclette':{fill(mixHex(tint||'#ece6da','#ffffff',.35));for(let i=0;i<n*n/30;i++){x.strokeStyle=`rgba(${R()<.5?'0,0,0':'255,255,255'},${.12+R()*.2})`;x.lineWidth=1.2;x.beginPath();x.arc(R()*n,R()*n,1.5+R()*2.5,0,Math.PI*2);x.stroke()}break}
    case'Rotin / cannage':{fill('#d4b483');x.strokeStyle='#a07a45';x.lineWidth=3;for(let i=-n;i<2*n;i+=14){x.beginPath();x.moveTo(i,0);x.lineTo(i+n,n);x.stroke();x.beginPath();x.moveTo(i+n,0);x.lineTo(i,n);x.stroke()}x.fillStyle='#3e2a1a';for(let i=7;i<n;i+=14)for(let j=0;j<n;j+=14){x.beginPath();x.arc(i,j,3.6,0,Math.PI*2);x.fill()}break}
    case'Métal noir':grad('#3a3d40','#141516',.3);lines('rgba(255,255,255,.35)',40,0,.25,false);break;
    case'Laiton':grad('#e3c77a','#9a7429',.5);lines('rgba(255,255,255,.6)',40,0,.25,false);lines('rgba(80,50,0,.6)',20,0,.2,false);break;
    case'Marbre':{fill('#f1efea');noise(.05,3);for(let i=0;i<6;i++){x.strokeStyle=`rgba(90,90,95,${.25+R()*.35})`;x.lineWidth=.6+R()*1.8;x.beginPath();let px0=R()*n,py0=0;x.moveTo(px0,py0);for(let k=0;k<6;k++){const nx=px0+(R()-.5)*n*.6,ny=py0+n/5;x.quadraticCurveTo(px0+(R()-.5)*n*.5,py0+n/10,nx,ny);px0=nx;py0=ny}x.stroke()}break}
    case'Travertin':{fill('#dccbad');noise(.06,3);x.fillStyle='rgba(120,90,50,.35)';for(let i=0;i<70;i++)x.fillRect(R()*n,R()*n,3+R()*10,1+R()*1.5);lines('rgba(150,120,80,.5)',6,1,.4,false);break}
    case'Béton ciré':{fill('#a9a6a0');for(let i=0;i<40;i++){x.fillStyle=`rgba(${R()<.5?'60,60,60':'230,230,225'},${.05+R()*.08})`;x.beginPath();x.arc(R()*n,R()*n,6+R()*24,0,Math.PI*2);x.fill()}noise(.05,1);break}
    case'Céramique':{const base=tint||'#d8e0dc',cols=['#e9e4d8','#d6cfbf','#c9d3cf','#e3d9c6'];const s=n/3;for(let i=0;i<3;i++)for(let j=0;j<3;j++){x.fillStyle=cols[Math.floor(R()*cols.length)];x.fillRect(i*s,j*s,s,s);const g=x.createLinearGradient(i*s,j*s,i*s+s,j*s+s);g.addColorStop(0,'rgba(255,255,255,.35)');g.addColorStop(1,'rgba(0,0,0,.08)');x.fillStyle=g;x.fillRect(i*s,j*s,s,s)}x.strokeStyle='#f7f5f0';x.lineWidth=2.5;for(let i=0;i<=3;i++){x.beginPath();x.moveTo(i*s,0);x.lineTo(i*s,n);x.stroke();x.beginPath();x.moveTo(0,i*s);x.lineTo(n,i*s);x.stroke()}void base;break}
    case'Verre':{grad('#dfe9ec','#a9c0c6',.8);x.fillStyle='rgba(255,255,255,.45)';x.beginPath();x.moveTo(n*.15,0);x.lineTo(n*.35,0);x.lineTo(n*.05,n);x.lineTo(-n*.15,n);x.fill();x.fillStyle='rgba(255,255,255,.25)';x.beginPath();x.moveTo(n*.5,0);x.lineTo(n*.58,0);x.lineTo(n*.28,n);x.lineTo(n*.2,n);x.fill();break}
    case'Cuir':{fill('#8a4f2a');noise(.08,1);const g=x.createRadialGradient(n*.35,n*.3,4,n*.5,n*.5,n*.8);g.addColorStop(0,'rgba(255,220,180,.25)');g.addColorStop(1,'rgba(0,0,0,.25)');x.fillStyle=g;x.fillRect(0,0,n,n);x.setLineDash([5,4]);x.strokeStyle='rgba(240,220,190,.7)';x.lineWidth=1.5;x.strokeRect(8,8,n-16,n-16);x.setLineDash([]);break}
    case'Jute':{fill('#b89565');for(let i=0;i<n;i+=6){x.fillStyle=`rgba(80,55,25,${.2+R()*.2})`;x.fillRect(0,i,n,2);x.fillStyle=`rgba(240,210,160,${.15+R()*.2})`;x.fillRect(i,0,2,n)}noise(.06,2);break}
    case'Terre cuite':{const s=n/2;for(let i=0;i<2;i++)for(let j=0;j<2;j++){x.fillStyle=['#b85c38','#c4673f','#a9522f','#c97a52'][Math.floor(R()*4)];x.fillRect(i*s,j*s,s,s)}noise(.07,2);x.strokeStyle='#e3d6c3';x.lineWidth=3;x.strokeRect(0,0,n,n);x.beginPath();x.moveTo(s,0);x.lineTo(s,n);x.moveTo(0,s);x.lineTo(n,s);x.stroke();break}
    default:fill(tint||'#d8d4cc');noise(.05,2)}}

/* ---------- Rendu de la carte « Planches d'ambiance » ---------- */
function boardHTML(B,i){const sw=(k,cls='')=>{const h=B.col[k],role=ROLES.find(x=>x[0]===k);return $h`<div class="${cls}${B.mine[k]?$t(' mine'):''}" style="background:${h};color:${inkOn(h)}"><b>${esc(role[1])}</b>${esc(cname(h))}<br>${h.toUpperCase()}${k==='w'?$h` · LRV ${lrv(h)} %`:''}<span style="opacity:.75">${esc(ROLEHINT[k])}</span></div>`};
  return $h`<article class="board" aria-label="Planche ${esc(B.name)}"><div class="bh"><h3>${esc(B.name)}</h3><span class="small">${esc(B.words)}</span></div>
  <div class="bgrid">${sw('w','bw')}${sw('b')}${sw('a')}${sw('c')}${sw('d')}</div>
  <div class="ratio" aria-hidden="true">${ROLES.filter(x=>x[2]).map(([k,,p])=>`<i style="width:${p}%;background:${B.col[k]}"></i>`).join('')}</div>
  <p class="note" style="margin:0">Règle 60 / 30 / 10 : murs, grandes surfaces, accent.</p>
  <div class="bmats">${B.mats.map(m=>$h`<figure><img src="${matSwatch(m,B)}" alt="">${esc(m)}</figure>`).join('')}</div>
  <ul class="btips">${B.tips.map(t=>$h`<li>${esc(t)}</li>`).join('')}</ul>
  <div class="bar"><button class="pri" data-btry="${i}">Essayer sur les murs</button><button data-badopt="${i}">Adopter cette palette</button><button data-bimg="${i}">Image</button><button data-bmood="${i}">Joindre au rendu</button></div></article>`}
function renderBoards(){const el=$('#boardCard');if(!el||!S)return;BOARDS=buildBoards();const P=S.profile;
  el.innerHTML=$h`<h2>Planches d'ambiance</h2><p class="lead">Générées depuis ta fiche : styles aimés, palette, matières, lumière, couleurs à éviter${northish(room())?$t(' et exposition nord de la pièce'):''}. Tout est calculé sur le téléphone.</p>
  ${P.liked.length?'':$h`<div class="msg w" style="margin:0 0 12px">Aucun style coché : voici trois propositions de départ. Coche tes styles plus haut pour des planches à ton goût.</div>`}
  ${BOARDS.map(boardHTML).join('')}
  <div class="bar"><button data-bmore>Autres propositions</button>${+P.boardSeed?$h`<button class="ghost" data-bfirst>Revenir aux premières</button>`:''}</div>
  <p class="note">Les teintes affichées sur un écran varient : avant d'acheter, compare au nuancier en magasin ou peins un échantillon A4 sur le mur et regarde-le le matin et le soir.</p>`}

/* ---------- Image de la planche (PNG) ---------- */
function imgFrom(u){return new Promise((res,rej)=>{const i=new Image();i.onload=()=>res(i);i.onerror=rej;i.src=u})}
async function boardPNG(B){const Wd=1200,pad=56,c=document.createElement('canvas'),x=c.getContext('2d');c.width=Wd;c.height=1500;
  x.fillStyle='#fbfaf6';x.fillRect(0,0,Wd,c.height);x.fillStyle='#1f2a2e';x.font='700 52px "Inter Tight", Arial, sans-serif';x.fillText($t(B.name),pad,pad+46);
  x.font='26px Inter, Arial, sans-serif';x.fillStyle='#5f6a6c';x.fillText($h`${B.words} · ${room().name} · ${new Date().toLocaleDateString(LOC)}`,pad,pad+92);
  const top=pad+130,gw=Wd-2*pad,colW=[gw*.44,gw*.28,gw*.28],H=520,gap=10;
  const cell=(k,X,Y,w,h)=>{const col=B.col[k],role=ROLES.find(r=>r[0]===k);x.fillStyle=col;x.beginPath();x.roundRect?x.roundRect(X,Y,w,h,14):x.rect(X,Y,w,h);x.fill();x.fillStyle=inkOn(col);x.font='600 26px Inter, Arial, sans-serif';x.fillText($t(role[1]),X+18,Y+h-62);x.font='22px Inter, Arial, sans-serif';x.fillText($h`${cname(col)} · ${col.toUpperCase()}${k==='w'?$h` · LRV ${lrv(col)} %`:''}`,X+18,Y+h-30)};
  cell('w',pad,top,colW[0]-gap,H);cell('b',pad+colW[0],top,colW[1]-gap,H/2-gap/2);cell('a',pad+colW[0]+colW[1],top,colW[2],H/2-gap/2);cell('c',pad+colW[0],top+H/2+gap/2,colW[1]-gap,H/2-gap/2);cell('d',pad+colW[0]+colW[1],top+H/2+gap/2,colW[2],H/2-gap/2);
  let y=top+H+30,xx=pad;ROLES.filter(r=>r[2]).forEach(([k,,p])=>{x.fillStyle=B.col[k];x.fillRect(xx,y,gw*p/100,26);xx+=gw*p/100});x.strokeStyle='#d9d4c8';x.strokeRect(pad,y,gw,26);
  y+=64;x.fillStyle='#1f2a2e';x.font='700 30px Inter, Arial, sans-serif';x.fillText($t('Matières'),pad,y);y+=22;const mw=(gw-4*20)/5;
  for(let i=0;i<B.mats.length;i++){const im=await imgFrom(matSwatch(B.mats[i],B,240)),X=pad+i*(mw+20);x.drawImage(im,X,y,mw,mw);x.fillStyle='#1f2a2e';x.font='22px Inter, Arial, sans-serif';x.fillText($t(B.mats[i]),X,y+mw+32)}
  y+=mw+80;x.font='22px Inter, Arial, sans-serif';x.fillStyle='#3a4548';B.tips.forEach(t=>{wrapTxt(t,gw-30,22).forEach((l,j)=>{x.fillText($t((j?'   ':'•  ')+l),pad,y);y+=32});y+=6});
  const out=document.createElement('canvas');out.width=Wd;out.height=Math.min(c.height,Math.round(y+pad));out.getContext('2d').drawImage(c,0,0);
  return new Promise(res=>out.toBlob(res,'image/png'))}
const slug=t=>nrm(t).replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'')||'planche';

/* ---------- Essai de couleurs de murs (3D) ---------- */
function cleanPaint(p,n){const o={all:'',walls:[]};if(!obj(p))return o;if(isHex(p.all))o.all=p.all.toLowerCase();o.walls=arr(p.walls).slice(0,n).map(h=>isHex(h)?h.toLowerCase():'');return o}
function wallColor(r,i){const p=r.paint||{};return(p.walls&&p.walls[i])||p.all||S.profile.palette[0]||'#f3efe6'}
const painted=r=>!!(r.paint&&(r.paint.all||(r.paint.walls||[]).some(Boolean)));
function wallNet(r,i){let a=wallGross(r,i);r.ops.filter(o=>o.wall===i&&['porte','fenetre','porte-fenetre'].includes(o.type)).forEach(o=>{a-=(+o.width||0)*(+o.height||0)/1e4});return Math.max(0,a)}
const paintArea=r=>r.walls.reduce((s,_,i)=>s+wallNet(r,i),0);
const fmtM2=a=>`${a.toLocaleString(LOC,{maximumFractionDigits:1})} m²`;
const litres=a=>{const l=a*2/10;return $h`≈ ${l.toLocaleString(LOC,{maximumFractionDigits:1})} L (prévoir ${(Math.ceil(l*2)/2).toLocaleString(LOC)} L)`};// 10 m²/L par couche, deux couches
function paintGroups(r){const g=new Map();r.walls.forEach((_,i)=>{const h=wallColor(r,i);if(!g.has(h))g.set(h,{h,walls:[],a:0});const x=g.get(h);x.walls.push(i);x.a+=wallNet(r,i)});return[...g.values()]}
function paintLine(r){if(!painted(r))return'';return $h`Couleurs des murs à appliquer : ${paintGroups(r).map(x=>$h`${x.walls.length===r.walls.length?$t('tous les murs'):$h`mur${x.walls.length>1?'s':''} ${x.walls.map(L).join(', ')}`} en ${cname(x.h)} (${x.h})`).join(SEMI)}.`}
let BRUSH=null;
function brushList(){const s=[],add=h=>{if(isHex(h)&&!s.includes(h.toLowerCase()))s.push(h.toLowerCase())};S.profile.palette.forEach(add);(BOARDS.length?BOARDS:buildBoards()).forEach(B=>{add(B.col.w);add(B.col.a);add(B.col.b)});return s.slice(0,16)}
function renderPaint(){const el=$('#paintCard');if(!el)return;const show=S.view==='3d'&&S.tab==='piece';el.hidden=!show;if(!show)return;const r=room(),L0=brushList();if(!BRUSH)BRUSH=L0[0]||'#a3b1a0';
  el.innerHTML=$h`<h3 style="margin:14px 0 4px">Essai de couleurs de murs</h3><p class="small" style="margin:0 0 8px">Choisis une teinte, puis touche un mur dans la 3D ou sa lettre ci-dessous.</p>
  <div class="chips" style="align-items:center">${L0.map(h=>$h`<button class="sw${h===BRUSH?' on':''}" style="background:${h}" data-brush="${h}" aria-label="Pinceau ${esc(cname(h))}" aria-pressed="${h===BRUSH}"></button>`).join('')}<input type="color" id="brushCol" value="${BRUSH}" aria-label="Autre teinte"></div>
  <p class="small" style="margin:6px 0">Pinceau : <strong>${esc(cname(BRUSH))}</strong> ${BRUSH.toUpperCase()} · LRV ${lrv(BRUSH)} %</p>
  <div class="chips">${r.walls.map((w,i)=>$h`<button class="chip wchip" data-paintw="${i}" aria-label="Peindre le mur ${L(i)}"><i style="background:${wallColor(r,i)}"></i>${L(i)}</button>`).join('')}<button class="chip" data-paintall>Tous les murs</button>${painted(r)?$h`<button class="chip" data-paintreset>Effacer l'essai</button>`:''}</div>
  <div class="small" style="margin-top:8px">${paintGroups(r).map(x=>$h`<div class="wchip" style="margin:2px 0"><i style="background:${x.h}"></i>${esc(cname(x.h))} · mur${x.walls.length>1?'s':''} ${x.walls.map(L).join(', ')} · ${fmtM2(x.a)} · ${litres(x.a)}</div>`).join('')}</div>
  <p class="note">Surfaces nettes, portes et fenêtres déduites ; rendement compté à 10 m²/L par couche, vérifie celui indiqué sur le pot.</p>
  <div class="bar"><button data-ptroom>Essayer sur ma photo</button></div>`}
function setWallPaint(r,i,h){r.paint=cleanPaint(r.paint,r.walls.length);while(r.paint.walls.length<r.walls.length)r.paint.walls.push('');if(i==null){r.paint.all=h;r.paint.walls=r.paint.walls.map(()=>'')}else r.paint.walls[i]=h;applyPaint(r)}
function applyPaint(r){r.paint=cleanPaint(r.paint,r.walls.length);if(V&&V.B&&V.B.wallMats)V.B.wallMats.forEach((m,k)=>m.color.set(paperOn(r,k)?'#ffffff':wallColor(r,k)));if(V)V.draw();save();renderPaint()}
function paintTap(e,c,cam,B){if(!BRUSH||!B.wallMats)return;const T=THREE,rc=c.getBoundingClientRect(),v=new T.Vector2((e.clientX-rc.left)/rc.width*2-1,-(e.clientY-rc.top)/rc.height*2+1),ray=new T.Raycaster();ray.setFromCamera(v,cam);
  const meshes=[];B.walls.forEach(w=>{w.grp.children.forEach(m=>{if(m.isMesh&&m.userData.wall!=null&&m.material!==w.ghost)meshes.push(m)})});const hit=ray.intersectObjects(meshes,false)[0];if(!hit)return;
  const r=room(),i=hit.object.userData.wall,old=JSON.parse(JSON.stringify(r.paint||{}));setWallPaint(r,i,BRUSH);toast($h`Mur ${L(i)} en ${cname(BRUSH)}`,()=>{r.paint=old;applyPaint(r)})}

/* ---------- Essai de peinture sur une photo ----------
   On touche le mur : l'app sélectionne la zone de même couleur (en suivant les ombres), puis la repeint
   en gardant la lumière d'origine (luminance relative), pour un rendu crédible. Tout reste dans le navigateur. */
let PT=null;
async function ptOpen(id){const p=PH.get(id);if(!p)return;let img;try{img=await blobImg(p.blob)}catch(e){return toast($t('Photo illisible.'))}
  const k=Math.min(1,1280/Math.max(img.naturalWidth,img.naturalHeight)),W=Math.round(img.naturalWidth*k),H=Math.round(img.naturalHeight*k),cv=$('#ptCv');cv.width=W;cv.height=H;
  const x=cv.getContext('2d',{willReadFrequently:true});x.drawImage(img,0,0,W,H);const src=x.getImageData(0,0,W,H),n=W*H,lab=new Float32Array(n*3);
  for(let i=0,j=0;i<src.data.length;i+=4,j+=3){const v=rgbLab(src.data[i],src.data[i+1],src.data[i+2]);lab[j]=v[0];lab[j+1]=v[1];lab[j+2]=v[2]}
  PT={id,W,H,src,lab,grad:ptGrad(lab,W,H),zone:new Uint16Array(n),zones:[],tol:12,mix:100,sel:0,orig:false,cmp:null,hist:[],fut:[],out:null};if(!BRUSH)BRUSH=brushList()[0]||'#a3b1a0';$('#pt').hidden=false;document.body.style.overflow='hidden';ptPanel();ptRender()}
function ptClose(){$('#pt').hidden=true;document.body.style.overflow='';PT=null}
/* Contours de la photo (Sobel sur la luminosité lissée) : la sélection s'arrête aux arêtes nettes (mur / plafond, angle, plinthe)
   même quand les deux surfaces ont presque la même couleur. */
function ptGrad(lab,W,H){const n=W*H,b=new Float32Array(n),g=new Float32Array(n);
  for(let y=0;y<H;y++)for(let x=0;x<W;x++){let s=0,m=0;for(let dy=-1;dy<=1;dy++){const Y=y+dy;if(Y<0||Y>=H)continue;for(let dx=-1;dx<=1;dx++){const X=x+dx;if(X<0||X>=W)continue;s+=lab[(Y*W+X)*3];m++}}b[y*W+x]=s/m}
  for(let y=1;y<H-1;y++)for(let x=1;x<W-1;x++){const p=y*W+x,a=b[p-W-1],c=b[p-W+1],d=b[p+W-1],f=b[p+W+1],gx=c+2*b[p+1]+f-a-2*b[p-1]-d,gy=d+2*b[p+W]+f-a-2*b[p-W]-c;g[p]=Math.hypot(gx,gy)}return g}
function ptFill(z){const{W,H,lab,grad,zone}=PT,n=W*H;for(let i=0;i<n;i++)if(zone[i]===z.id)zone[i]=0;z.n=0;
  const[sx,sy]=z.seed;let sL=0,sa=0,sb=0,m=0;for(let dy=-2;dy<=2;dy++)for(let dx=-2;dx<=2;dx++){const X=Math.min(W-1,Math.max(0,sx+dx)),Y=Math.min(H-1,Math.max(0,sy+dy)),j=(Y*W+X)*3;sL+=lab[j];sa+=lab[j+1];sb+=lab[j+2];m++}sL/=m;sa/=m;sb/=m;z.mL=sL;
  const tol=z.tol,tS=tol*1.1,tN=tol*.4,tE=tol,st=new Int32Array(n),seen=new Uint8Array(n);let sp=0;const s0=sy*W+sx;if(zone[s0])return;st[sp++]=s0;seen[s0]=1;
  const dS=j=>Math.hypot((lab[j]-sL)*.35,lab[j+1]-sa,lab[j+2]-sb),dN=(j,k)=>Math.hypot(lab[j]-lab[k],lab[j+1]-lab[k+1],lab[j+2]-lab[k+2]);
  while(sp){const p=st[--sp];zone[p]=z.id;const X=p%W,Y=(p-X)/W,j=p*3;for(const q of[X>0?p-1:-1,X<W-1?p+1:-1,Y>0?p-W:-1,Y<H-1?p+W:-1]){if(q<0||seen[q]||zone[q])continue;const k=q*3;if(dS(k)<=tS&&dN(j,k)<=tN&&grad[q]<=tE){seen[q]=1;st[sp++]=q}}}
  // bouche les petits trous (grain, reflets) puis lisse le bord
  for(let it=0;it<3;it++){const add=[];for(let p=W;p<n-W;p++){if(zone[p])continue;const X=p%W;if(!X||X===W-1)continue;let c=0;if(zone[p-1]===z.id)c++;if(zone[p+1]===z.id)c++;if(zone[p-W]===z.id)c++;if(zone[p+W]===z.id)c++;if(c>=3)add.push(p)}add.forEach(p=>zone[p]=z.id)}
  // déborde d'un ou deux pixels sur le fondu de l'arête (pixels mi-mur mi-meuble), sinon un liseré clair reste autour des meubles
  for(let it=0;it<2;it++){const add=[];for(let p=W;p<n-W;p++){if(zone[p])continue;const X=p%W;if(!X||X===W-1)continue;if((zone[p-1]===z.id||zone[p+1]===z.id||zone[p-W]===z.id||zone[p+W]===z.id)&&dS(p*3)<=tS*2.2)add.push(p)}add.forEach(p=>zone[p]=z.id)}
  let cnt=0,ml=0;for(let i=0;i<n;i++)if(zone[i]===z.id){cnt++;ml+=lab[i*3]}z.n=cnt;z.mL=cnt?ml/cnt:sL}
// Remplit les zones dans l'ordre à partir de la i-ème : la carte des zones ne dépend que de la liste (annuler / rétablir fiables).
function ptRefill(i=0){const{zone}=PT,ids=new Set(PT.zones.slice(i).map(z=>z.id));for(let p=0;p<zone.length;p++)if(ids.has(zone[p])||(zone[p]&&!PT.zones.some(z=>z.id===zone[p])))zone[p]=0;PT.zones.slice(i).forEach(ptFill)}
/* Annuler / rétablir : on garde la liste des zones (graine, tolérance, teinte, intensité), pas les pixels. */
const ptSnap=()=>({zones:PT.zones.map(z=>({id:z.id,seed:z.seed,tol:z.tol,col:z.col,mix:z.mix})),sel:PT.sel});
const ptGeo=zs=>zs.map(z=>`${z.id}:${z.seed}:${z.tol}`).join('|');
function ptPush(){PT.hist.push(ptSnap());if(PT.hist.length>60)PT.hist.shift();PT.fut=[]}
function ptRestore(s){const geo=ptGeo(PT.zones)!==ptGeo(s.zones),old=new Map(PT.zones.map(z=>[z.id,z]));PT.zones=s.zones.map(z=>({...z,n:(old.get(z.id)||{}).n,mL:(old.get(z.id)||{}).mL}));PT.sel=s.sel;if(geo)ptRefill(0);PT.orig=false}
function ptUndo(back){const A=back?PT.hist:PT.fut,B=back?PT.fut:PT.hist;if(!A.length)return;B.push(ptSnap());ptRestore(A.pop());ptRender();ptPanel()}
const ptCur=()=>PT.zones.find(z=>z.id===PT.sel)||null;
/* Peinture : la teinte choisie remplace la couleur, la luminosité d'origine (ombres, reflets, texture) est reportée
   autour de la clarté de la teinte ; l'intensité mélange avec la photo (100 % = couvrant, plus bas = glacis). */
function ptRender(){const{W,H,src,lab,zone,zones}=PT,out=new ImageData(new Uint8ClampedArray(src.data),W,H),d=out.data,Z=new Map(zones.map(z=>[z.id,{z,t:hexLab(z.col),m:(z.mix??100)/100}]));
  if(zones.length)for(let p=0;p<W*H;p++){const id=zone[p];if(!id)continue;const e=Z.get(id);if(!e||!e.m)continue;const j=p*3,i=p*4,L=Math.max(0,Math.min(100,e.t[0]+(lab[j]-e.z.mL)*.9)),c=labRgb(L,e.t[1],e.t[2]);
    const X=p%W,edge=(X>0&&zone[p-1]!==id)||(X<W-1&&zone[p+1]!==id)||(p>=W&&zone[p-W]!==id)||(p<W*(H-1)&&zone[p+W]!==id),k=(edge?.55:1)*e.m;
    d[i]=d[i]*(1-k)+c[0]*k;d[i+1]=d[i+1]*(1-k)+c[1]*k;d[i+2]=d[i+2]*(1-k)+c[2]*k}
  PT.out=out;ptDraw()}
function ptDraw(){const{W,H,src,out}=PT,x=$('#ptCv').getContext('2d');if(PT.orig||!out){x.putImageData(src,0,0);return}x.putImageData(out,0,0);
  if(PT.cmp==null)return;const sx=Math.round(PT.cmp*W),s=Math.max(2,W/300);x.putImageData(src,0,0,0,0,sx,H);
  x.save();x.fillStyle='#fff';x.fillRect(sx-s/2,0,s,H);x.beginPath();x.arc(sx,H/2,s*9,0,7);x.fill();x.fillStyle='#1f2a2e';x.font=`600 ${Math.round(s*7)}px Inter,sans-serif`;x.textAlign='center';x.textBaseline='middle';x.fillText('‹ ›',sx,H/2);
  x.font=`600 ${Math.round(s*8)}px Inter,sans-serif`;x.textBaseline='top';x.lineWidth=s*2;x.strokeStyle='rgba(0,0,0,.6)';x.fillStyle='#fff';[[$t('Avant'),sx/2],[$t('Après'),(sx+W)/2]].forEach(([t,X])=>{if(X>s*20&&X<W-s*20){x.strokeText(t,X,s*6);x.fillText($t(t),X,s*6)}});x.restore()}
let ptRaf=0;const ptLater=fn=>{cancelAnimationFrame(ptRaf);ptRaf=requestAnimationFrame(fn)};
function ptPanel(){const L0=brushList(),z=ptCur(),N=PT.zones.length;$('#ptTxt').textContent=$t(PT.cmp!=null?$t('Fais glisser la ligne pour comparer avant et après.'):N?$h`${N} zone${N>1?'s':''} peinte${N>1?'s':''}. Touche une zone peinte pour la sélectionner, puis choisis sa nouvelle teinte.`:$t('Touche un mur sur la photo : la zone de même couleur est repeinte, ombres et texture gardées.'));
  $('#ptPanel').innerHTML=$h`<div class="chips" style="align-items:center">${L0.map(h=>$h`<button class="sw${h===BRUSH?' on':''}" style="background:${h}" data-ptbrush="${h}" aria-label="Teinte ${esc(cname(h))}" aria-pressed="${h===BRUSH}"></button>`).join('')}<input type="color" id="ptCol" value="${BRUSH}" aria-label="Autre teinte"></div>
  <p class="small" style="margin:6px 0">Teinte : <strong>${esc(cname(BRUSH))}</strong> ${BRUSH.toUpperCase()} · LRV ${lrv(BRUSH)} %${z?$h` · zone sélectionnée : <span class="wchip"><i style="background:${z.col}"></i>${esc(cname(z.col))}</span>`:''}</p>
  <label class="f">Intensité${z?$t(' (zone sélectionnée)'):''} : <span id="ptMixV">${z?z.mix:PT.mix} %</span><input type="range" id="ptMix" min="10" max="100" step="5" value="${z?z.mix:PT.mix}"></label>
  <label class="f">Tolérance${z?$t(' (zone sélectionnée)'):''}<input type="range" id="ptTol" min="4" max="30" step="1" value="${z?z.tol:PT.tol}"></label>
  <div class="bar" style="margin-top:0"><button data-ptundo ${PT.hist.length?'':'disabled'} aria-label="Annuler">↶ Annuler</button><button data-ptredo ${PT.fut.length?'':'disabled'} aria-label="Rétablir">↷ Rétablir</button>${z?$h`<button data-ptdel>Effacer la zone</button>`:''}<button data-ptcmp aria-pressed="${PT.cmp!=null}" ${N?'':'disabled'}>${PT.cmp!=null?$t('Fin de la comparaison'):$t('Avant / après')}</button><button data-ptorig aria-pressed="${PT.orig}" ${N?'':'disabled'}>${PT.orig?$t('Voir l\'essai'):$t('Voir l\'original')}</button></div>
  <div class="bar" style="margin-top:0"><button class="pri" data-ptsave ${N?'':'disabled'}>Enregistrer dans mes rendus</button></div>
  <p class="note">Peinture qui déborde sur le plafond ou un meuble : baisse la tolérance. Taches restées : monte-la ou touche-les. Intensité basse : effet glacis, la couleur d'origine transparaît.</p>`}
function ptPoint(e){const cv=$('#ptCv'),rc=cv.getBoundingClientRect(),k=Math.min(rc.width/PT.W,rc.height/PT.H),ox=(rc.width-PT.W*k)/2,oy=(rc.height-PT.H*k)/2,X=Math.floor((e.clientX-rc.left-ox)/k),Y=Math.floor((e.clientY-rc.top-oy)/k);return{X,Y,in:X>=0&&Y>=0&&X<PT.W&&Y<PT.H}}
function ptTap(X,Y){PT.orig=false;const id=PT.zone[Y*PT.W+X];
  if(id){const z=PT.zones.find(q=>q.id===id);if(!z)return;if(PT.sel===id&&z.col!==BRUSH){ptPush();z.col=BRUSH}else if(PT.sel!==id){ptPush();PT.sel=id;BRUSH=z.col}}
  else{const z={id:(PT.zones.reduce((m,q)=>Math.max(m,q.id),0)+1),seed:[X,Y],tol:PT.tol,col:BRUSH,mix:PT.mix};ptFill(z);
    if(z.n<30){toast($t('Zone trop petite : monte la tolérance ou touche une surface plus unie.'));PT.zone.forEach((v,i)=>{if(v===z.id)PT.zone[i]=0})}else{ptPush();PT.zones.push(z);PT.sel=z.id}}
  ptRender();ptPanel()}
let ptDrag=null;
$('#ptWrap').addEventListener('pointerdown',e=>{if(!PT)return;const P=ptPoint(e);ptDrag={x:e.clientX,y:e.clientY,cmp:PT.cmp!=null};if(PT.cmp!=null){PT.cmp=Math.max(0,Math.min(1,P.X/PT.W));ptDraw();$('#ptWrap').setPointerCapture(e.pointerId)}e.preventDefault()});
$('#ptWrap').addEventListener('pointermove',e=>{if(!PT||!ptDrag||!ptDrag.cmp)return;const P=ptPoint(e);PT.cmp=Math.max(0,Math.min(1,P.X/PT.W));ptLater(ptDraw)});
$('#ptWrap').addEventListener('pointerup',e=>{const d=ptDrag;ptDrag=null;if(!PT||!d||d.cmp)return;if(Math.hypot(e.clientX-d.x,e.clientY-d.y)>12)return;const P=ptPoint(e);if(P.in)ptTap(P.X,P.Y)});
$('#ptWrap').addEventListener('pointercancel',()=>{ptDrag=null});
// Curseurs : une seule étape d'annulation par geste, rendu limité à une image par trame.
document.addEventListener('input',e=>{if(!PT)return;const t=e.target.id;if(t!=='ptTol'&&t!=='ptMix')return;const z=ptCur();if(z&&!PT.slid){ptPush();PT.slid=true}
  if(t==='ptMix'){const v=+e.target.value;$('#ptMixV').textContent=$t(v+' %');if(z){z.mix=v;ptLater(ptRender)}else PT.mix=v}
  else{const v=+e.target.value;if(z){z.tol=v;clearTimeout(PT.tt);PT.tt=setTimeout(()=>{if(!PT)return;ptRefill(PT.zones.indexOf(z));ptRender()},120)}else PT.tol=v}});
document.addEventListener('change',e=>{if(PT&&(e.target.id==='ptTol'||e.target.id==='ptMix')){PT.slid=false;ptPanel()}if(e.target.id==='ptCol'&&PT){BRUSH=e.target.value.toLowerCase();const z=ptCur();if(z&&z.col!==BRUSH){ptPush();z.col=BRUSH;ptRender()}ptPanel()}if(e.target.id==='brushCol'){BRUSH=e.target.value.toLowerCase();renderPaint()}});
$('#pt').addEventListener('click',async e=>{const b=e.target.closest('button');if(!b||!PT)return;e.stopPropagation();const d=b.dataset;
  if('ptclose' in d)return ptClose();
  if(d.ptbrush){BRUSH=d.ptbrush;const z=ptCur();if(z&&z.col!==BRUSH){ptPush();z.col=BRUSH;PT.orig=false;ptRender()}ptPanel();return}
  if('ptundo' in d||'ptredo' in d){ptUndo('ptundo' in d);return}
  if('ptdel' in d){const i=PT.zones.findIndex(z=>z.id===PT.sel);if(i<0)return;ptPush();PT.zones.splice(i,1);PT.sel=0;ptRefill(i);ptRender();ptPanel();return}
  if('ptcmp' in d){PT.cmp=PT.cmp==null?.5:null;PT.orig=false;ptDraw();ptPanel();return}
  if('ptorig' in d){PT.orig=!PT.orig;ptDraw();ptPanel();return}
  if('ptsave' in d){PT.orig=false;PT.cmp=null;ptDraw();const blob=await new Promise(res=>$('#ptCv').toBlob(res,'image/jpeg',.9)),src=PH.get(PT.id),r=S.rooms.find(x=>x.id===(src&&src.room))||room();if(!blob)return toast($t('Enregistrement impossible.'));
    const p={id:uid(),room:r.id,inv:null,blob,date:Date.now(),kind:'render',before:PT.id,scen:r.scen,mode:'photo',fav:false};await phPut(p);addPhotoMem(p);renderGal();ptClose();toast($t('Essai enregistré dans l\'onglet Rendus : compare-le en avant / après.'));return}});
addEventListener('keydown',e=>{if(!PT)return;if(e.key==='Escape'){ptClose();return}const t=e.target;if(!(e.ctrlKey||e.metaKey)||e.altKey||(t&&/^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName)&&t.type!=='range'))return;const k=e.key.toLowerCase();
  if(k==='z'||k==='y'){e.preventDefault();e.stopImmediatePropagation();ptUndo(k==='z'&&!e.shiftKey)}},true);

/* ---------- Clics : planches et peinture ---------- */
function boardClick(b,d,r,P){
  if('bmore' in d){P.boardSeed=(+P.boardSeed||0)+1;save();renderBoards();return true}
  if('bfirst' in d){P.boardSeed=0;save();renderBoards();return true}
  const B=BOARDS[+(d.btry??d.badopt??d.bimg??d.bmood)];
  if(d.btry!=null&&B){const old=JSON.parse(JSON.stringify(r.paint||{}));r.paint={all:B.col.w,walls:[]};BRUSH=B.col.a;save();S.view='3d';$$('[data-view]').forEach(x=>x.classList.toggle('on',x.dataset.view==='3d'));go('piece');
    toast($h`Murs en ${cname(B.col.w)}. Touche un mur pour l'accent ${cname(B.col.a)}.`,()=>{r.paint=old;applyPaint(r)});return true}
  if(d.badopt!=null&&B){const old=[...P.palette];P.palette=['w','b','a','d','c'].map(k=>B.col[k]).filter((h,i,a)=>a.indexOf(h)===i);save();renderColors();toast($h`Palette « ${B.name} » adoptée : elle part dans le prompt Gemini.`,()=>{P.palette=old;save();renderColors()});return true}
  if(d.bimg!=null&&B){toast($t('Préparation de l\'image…'));boardPNG(B).then(blob=>{EXP={blob,name:`planche-${slug(B.name)}.png`};const u=URL.createObjectURL(blob);modal($h`<h3>Planche « ${esc(B.name)} »</h3><img src="${u}" alt="Planche d'ambiance ${esc(B.name)}"><p class="small">Appui long sur l'image pour l'enregistrer.</p><div class="bar">${canShareFiles()?$h`<button class="pri" data-expshare>Partager / enregistrer</button>`:''}<button data-expsave>Télécharger</button><button data-close>Fermer</button></div>`)}).catch(()=>toast($t('L\'image n\'a pas pu être créée.')));return true}
  if(d.bmood!=null&&B){boardPNG(B).then(async blob=>{const a=await addPhotos([new File([blob],`planche-${slug(B.name)}.png`,{type:'image/png'})],r.id,null,'mood');if(a&&a[0]){a[0].use=true;phPut(a[0]);renderMood();toast($h`Planche « ${B.name} » jointe au rendu Gemini (onglet Style › Images, moodboard).`)}});return true}
  if(d.brush){BRUSH=d.brush;renderPaint();return true}
  if(d.paintw!=null){if(!BRUSH)return true;setWallPaint(r,+d.paintw,BRUSH);return true}
  if('paintall' in d){if(!BRUSH)return true;const old=JSON.parse(JSON.stringify(r.paint||{}));setWallPaint(r,null,BRUSH);toast($h`Tous les murs en ${cname(BRUSH)}`,()=>{r.paint=old;applyPaint(r)});return true}
  if('paintreset' in d){const old=JSON.parse(JSON.stringify(r.paint||{}));r.paint={all:'',walls:[]};applyPaint(r);toast($t('Essai effacé : murs à la première couleur de ta palette'),()=>{r.paint=old;applyPaint(r)});return true}
  if('ptroom' in d){const id=r.photo&&PH.has(r.photo)?r.photo:([...PH.values()].find(p=>kind(p)==='room'&&p.room===r.id)||{}).id;if(id)ptOpen(id);else{toast($t('Ajoute d\'abord une photo de la pièce (onglet Style › Images).'));go('photos')}return true}
  if(d.ptphoto){ptOpen(d.ptphoto);return true}
  return false}

/* ---------- Rangement et espace : coins perdus et solutions qui rentrent ----------
   Coin perdu = sol libre (ni meuble, ni débattement de porte, ni devant fenêtre / radiateur)
   que personne ne balaie en marchant depuis la porte avec le « passage minimum ». */
let showLost=false,SPM={k:'',v:null};
const SPW=[30,40,45,50,60,70,80,90,100,120,140,160,180,200,240];
const spSnap=v=>SPW.filter(x=>x<=v).pop()||0,f5=v=>Math.floor(v/5)*5;
const isBed=it=>/(^|[^a-zà-ÿ])lits?([^a-zà-ÿ]|$)/i.test($fr(it.name))&&!/coffre|mezzanine|superpos|canap/i.test($fr(it.name));
function spPlace(w,u,deep,along,dep){const na=Math.atan2(w.ny,w.nx)*180/Math.PI;return{x:Math.round(w.A[0]+w.ux*u+w.nx*(dep/2+1)),y:Math.round(w.A[1]+w.uy*u+w.ny*(dep/2+1)),rot:((Math.round(na-90)%360)+360)%360}}
function spBusy(r,wi,m){/* intervalles [a,b] du mur wi occupés par portes / fenêtres / porte-fenêtres (marge m) */return r.ops.filter(o=>o.wall===wi&&o.type!=='prise'&&o.type!=='radiateur').map(o=>[(+o.offset||0)-m,(+o.offset||0)+(+o.width||0)+m,o])}
function spFree(len,busy,min){let segs=[[0,len]];busy.forEach(([a,b])=>{segs=segs.flatMap(([s,e])=>b<=s||a>=e?[[s,e]]:[[s,a],[b,e]].filter(([x,y])=>y-x>0))});return segs.filter(([s,e])=>e-s>=min)}
function spaceAnalysis(r){const items=r.items.filter(o=>!o.test),key=JSON.stringify([r.walls,r.ops,r.height,r.pentes,items.map(i=>[i.id,i.name,i.x,i.y,i.w,i.d,i.h,i.rot,i.ouv,i.clr,i.forme,i.lw,i.ld,i.lc]),S.profile.passage]);if(SPM.k===key)return SPM.v;
  const Pl=poly(r),W=wallInfo(r),Z=zones(r),ar=Math.abs(area(Pl)),H=+r.height||250,res={sols:[],lost:0,cells:[],st:5,ar};SPM={k:key,v:res};
  if(!Pl.length||ar<1e4||gap(r)>5){res.err=$t('Termine d\'abord le contour de la pièce (il doit se refermer).');return res}
  const C=circRun(r,items);if(!C||!C.src){res.err=$t('Ajoute la porte de la pièce (carte Ouvertures) : les coins perdus se calculent depuis l\'entrée.');return res}
  const G=C.G,st=5,xs=Pl.map(q=>q[0]),ys=Pl.map(q=>q[1]),x0=Math.min(...xs)+st/2,y0=Math.min(...ys)+st/2,nx=Math.ceil((Math.max(...xs)-x0)/st)+1,ny=Math.ceil((Math.max(...ys)-y0)/st)+1;
  const IC=items.map(o=>corners(o)),rad=Math.ceil((G.R+G.st/2)/G.st),dead=new Uint8Array(nx*ny);
  const walked=(x,y)=>{const ci=Math.round((x-G.x0)/G.st),cj=Math.round((y-G.y0)/G.st),R2=(G.R+G.st*.75)**2;for(let j=Math.max(0,cj-rad);j<=Math.min(G.ny-1,cj+rad);j++)for(let i=Math.max(0,ci-rad);i<=Math.min(G.nx-1,ci+rad);i++){if(!C.reach[j*G.nx+i])continue;const dx=G.x0+i*G.st-x,dy=G.y0+j*G.st-y;if(dx*dx+dy*dy<=R2)return true}return false};
  for(let j=0;j<ny;j++)for(let i=0;i<nx;i++){const x=x0+i*st,y=y0+j*st;if(!inPoly(x,y,Pl)||IC.some(c=>inPoly(x,y,c))||Z.some(z=>inPoly(x,y,z.poly)))continue;if(!walked(x,y))dead[j*nx+i]=1}
  /* zones connexes */
  const comp=new Int32Array(nx*ny).fill(-1),comps=[];
  for(let k=0;k<dead.length;k++){if(!dead[k]||comp[k]>=0)continue;const id=comps.length,q=[k],cells=[];comp[k]=id;while(q.length){const c=q.pop(),i=c%nx,j=(c-i)/nx;cells.push(c);[[1,0],[-1,0],[0,1],[0,-1]].forEach(([a,b])=>{const ii=i+a,jj=j+b;if(ii<0||jj<0||ii>=nx||jj>=ny)return;const n=jj*nx+ii;if(dead[n]&&comp[n]<0){comp[n]=id;q.push(n)}})}comps.push(cells)}
  const at=(x,y)=>{const i=Math.round((x-x0)/st),j=Math.round((y-y0)/st);return i<0||j<0||i>=nx||j>=ny?-1:comp[j*nx+i]};
  comps.forEach((cells,id)=>{const a=cells.length*st*st;if(a<600)return;res.lost+=a;res.cells.push(...cells)});
  res.grid={x0,y0,nx,st};
  /* rangements au sol dans chaque coin perdu le long d'un mur */
  const used=[],floor=[];
  comps.forEach((cells,id)=>{if(cells.length*st*st<900)return;let best=null;
    W.forEach((w,wi)=>{if(w.len<30)return;const n=Math.floor(w.len/st),dep=[];const rads=r.ops.filter(o=>o.wall===wi&&o.type==='radiateur');
      for(let b=0;b<n;b++){const u=(b+.5)*st;if(rads.some(o=>u>(+o.offset||0)-10&&u<(+o.offset||0)+(+o.width||0)+10)){dep.push(0);continue}let k=0;while(k<24){const v=(k+.5)*st;if(at(w.A[0]+w.ux*u+w.nx*v,w.A[1]+w.uy*u+w.ny*v)!==id)break;k++}dep.push(k*st)}
      for(let i=0;i<n;i++){let m=1e9;for(let j=i;j<n;j++){m=Math.min(m,dep[j]);if(m<20)break;const Lg=(j-i+1)*st;if(Lg<30)continue;const sc=Lg*Math.min(m,60);if(!best||sc>best.sc)best={sc,wi,w,u0:i*st,u1:(j+1)*st,D:m}}}});
    if(best)floor.push(best)});
  floor.sort((a,b)=>b.sc-a.sc).slice(0,5).forEach(f=>{const{w,wi,u0,u1}=f,Lg=u1-u0;let d=Math.min(60,Math.floor(f.D-2)),wd=spSnap(Lg-2);if(d<20||wd<30)return;
    const win=r.ops.filter(o=>o.wall===wi&&o.type==='fenetre').find(o=>(+o.offset||0)-5<u1&&(+o.offset||0)+(+o.width||0)+5>u0),maxH=Math.min(win?(+win.sill||0)-3:H-10,220);if(maxH<40)return;
    const corner0=u0<=st,corner1=u1>=w.len-st,u=corner0&&!corner1?u0+1+wd/2:corner1&&!corner0?u1-1-wd/2:(u0+u1)/2;
    const tall=maxH>=150;let h=tall?Math.min(f5(maxH),d>=50&&wd>=80?200:d<30?200:180):f5(maxH);
    let kind=!tall?(d>=35?$t('Banc coffre / meuble bas'):$t('Étagère basse')):wd<=50?$t('Colonne de rangement'):d>=50&&wd>=80?$t('Armoire / penderie'):d<30?$t('Bibliothèque étroite'):$t('Meuble de rangement fermé');
    let p=spPlace(w,u,0,wd,d),probe={id:'sp-probe',name:kind,w:wd,d,h,...p},iss=issuesFor(r,probe,[...items,probe],Z,W,Pl);if(iss.some(i=>i.lv==='e'))return;
    /* un rangement qu'on ne peut pas atteindre ne sert à rien : sinon, rangement bas qu'on atteint depuis le lit voisin */
    const reach=circRun(r,[...items,probe]),okR=reach&&reach.tgt.find(t=>t.o.id==='sp-probe')?.ok;
    if(!okR){const bed=items.filter(isBed).find(o=>pdist(corners(o),corners(probe))<10);if(!bed)return;h=Math.min(h,Math.max(40,f5((+bed.h||45)+20)));kind=$h`Étagère basse le long de « ${bed.name} »`;probe.h=h}
    const cnr=corner0||corner1?$h`, dans le coin ${corner0?wi+1:(wi+1)%W.length+1}`:'',why=win?$h`sous la fenêtre (allège à ${fmt(+win.sill)} cm)`:!okR?$h`bande de ${fmt(f.D)} cm où l'on ne passe pas, à portée de main depuis le lit`:f.D<(+S.profile.passage||60)?$h`bande de ${fmt(f.D)} cm où l'on ne passe pas`:$h`coin où personne ne marche`;
    used.push({t:'sol',kind,w:wd,d,h,...p,wi,txt:$h`Contre le mur ${L(wi)}${cnr} : ${why}. Place disponible ${fmt(Lg)} × ${fmt(f.D)} cm.`,vol:Math.round(wd*d*h*.8/1000)})});
  /* lit coffre */
  items.filter(isBed).forEach(b=>{const vol=Math.round(Math.max(0,b.w-10)*Math.max(0,b.d-10)*28/1000),a=(b.rot||0)*Math.PI/180,c=Math.cos(a),s=Math.sin(a),side=k=>{const u0=k*(b.w/2+1),u1=k*(b.w/2+55),P=[[u0,-b.d/2+10],[u1,-b.d/2+10],[u1,b.d/2-10],[u0,b.d/2-10]].map(([u,v])=>[b.x+u*c-v*s,b.y+u*s+v*c]);return P.every(([x,y])=>inPoly(x,y,Pl))&&!items.some(o=>o!==b&&overlap(P,corners(o)))},sides=[1,-1].filter(side).length;
    used.push({t:'lit',kind:$h`Lit coffre ${fmt(b.w)} × ${fmt(b.d)}`,w:b.w,d:b.d,h:Math.max(30,+b.h||45),bed:b.id,txt:$h`Remplace le sommier de « ${b.name} » : même taille, donc rien ne bouge sur le plan. Coffre à relevage : rien à dégager autour.${sides?$h` Ou des tiroirs : ${sides===2?$t('les deux côtés ont'):$t('un côté a')} les 55 cm libres pour les ouvrir.`:$t(' Pas de tiroirs : aucun côté n\'a les 55 cm libres pour les ouvrir.')}`,vol})});
  /* étagères murales en hauteur, au-dessus des meubles bas */
  const shelves=[];W.forEach((w,wi)=>{if(w.len<60)return;const busy=spBusy(r,wi,10);items.forEach(o=>{if((+o.h||0)<=130)return;const cs=corners(o);if(Math.min(...cs.map(([x,y])=>dSeg(x,y,w.A[0],w.A[1],w.B[0],w.B[1])))>20)return;const us=cs.map(([x,y])=>(x-w.A[0])*w.ux+(y-w.A[1])*w.uy);busy.push([Math.min(...us)-5,Math.max(...us)+5])});
    spFree(w.len,busy,70).forEach(([a,b])=>shelves.push({wi,w,a,b}))});
  shelves.sort((x,y)=>(y.b-y.a)-(x.b-x.a)).slice(0,2).forEach(({wi,w,a,b})=>{const Ln=Math.min(160,spSnap(b-a-10)),lv=[];for(let z=140;z<=H-30&&lv.length<3;z+=35)lv.push(z);if(!lv.length||Ln<60)return;const low=items.filter(o=>{const cs=corners(o);return Math.min(...cs.map(([x,y])=>dSeg(x,y,w.A[0],w.A[1],w.B[0],w.B[1])))<20&&(+o.h||0)<=130}).map(o=>o.name);
    used.push({t:'mur',kind:$h`Étagères murales ${lv.length} × ${fmt(Ln)} cm`,w:Ln,d:25,h:lv.length*35,wi,txt:$h`Mur ${L(wi)}, ${fmt(b-a)} cm sans porte ni fenêtre${low.length?$h` au-dessus de ${low.join(', ')}`:''}. Tablettes de 25 cm de profondeur à ${lv.map(fmt).join(', ')} cm du sol : on passe dessous sans se cogner.`,vol:Math.round(Ln*25*30*lv.length/1000)})});
  const door=r.ops.find(o=>o.type==='porte'&&H-(+o.height||204)>=35);if(door){const Ln=spSnap((+door.width||83)+30);used.push({t:'mur',kind:$h`Étagère au-dessus de la porte ${fmt(Ln)} cm`,w:Ln,d:25,h:H-(+door.height||204)-10,wi:door.wall,txt:$h`${fmt(H-(+door.height||204))} cm libres entre le haut de la porte du mur ${L(door.wall)} et le plafond : une tablette de ${fmt(Ln)} × 25 cm à ${fmt((+door.height||204)+10)} cm pour les boîtes peu utilisées.`,vol:Math.round(Ln*25*Math.min(30,H-(+door.height||204)-15)/1000)})}
  /* bureau escamotable : panneau mural de 18 cm, 50 cm de plateau + 60 cm pour la chaise une fois ouvert */
  if(!items.some(o=>/bureau|desk|secr[ée]taire/i.test($fr(o.name)))){let best=null;W.forEach((w,wi)=>{spFree(w.len,spBusy(r,wi,5).concat(r.ops.filter(o=>o.wall===wi&&o.type==='radiateur').map(o=>[(+o.offset||0)-10,(+o.offset||0)+(+o.width||0)+10])),90).forEach(([a,b])=>{const wd=b-a>=110?100:80;for(let u=a+wd/2+1;u<=b-wd/2-1;u+=10){const p=spPlace(w,u,0,wd,18),box={id:'sp-box',w:wd,d:110,x:Math.round(w.A[0]+w.ux*u+w.nx*56),y:Math.round(w.A[1]+w.uy*u+w.ny*56),rot:p.rot},bc=corners(box);
      if(!bc.every(([x,y])=>inPoly(x,y,Pl))||items.some(o=>overlap(bc,corners(o)))||Z.some(z=>overlap(bc,z.poly)))continue;
      const wn=r.ops.filter(o=>o.type==='fenetre'&&W[o.wall]).map(o=>{const ww=W[o.wall],m=(+o.offset||0)+(+o.width||0)/2;return Math.hypot(ww.A[0]+ww.ux*m-box.x,ww.A[1]+ww.uy*m-box.y)}),sc=wn.length?Math.min(...wn):Math.abs(u-w.len/2);if(!best||sc<best.sc)best={sc,wi,wd,...p,u}}})});
    if(best)used.push({t:'bureau',kind:$h`Bureau escamotable ${best.wd} × 50 cm`,w:best.wd,d:18,h:130,x:best.x,y:best.y,rot:best.rot,wi:best.wi,txt:$h`Contre le mur ${L(best.wi)}${r.ops.some(o=>o.type==='fenetre')?$t(', au plus près de la lumière'):''}. Fermé, il ne prend que 18 cm ; ouvert, plateau de ${best.wd} × 50 cm à 75 cm du sol, et ${fmt(110)} cm libres devant pour la chaise.`,vol:0})}
  res.sols=used;return res}
function spaceSVG(r){const A=spaceAnalysis(r);if(!A.grid)return'';const{x0,y0,nx,st}=A.grid,set=new Set(A.cells);let s='';
  A.cells.sort((a,b)=>a-b).forEach(k=>{const i=k%nx,j=(k-i)/nx;if(set.has(k-1)&&(k-1)%nx===i-1)return;let e=i;while(set.has(j*nx+e+1)&&e+1<nx)e++;s+=`<rect x="${x0+(i-.5)*st}" y="${y0+(j-.5)*st}" width="${(e-i+1)*st}" height="${st}"/>`});
  let m='';A.sols.forEach((x,n)=>{if(x.x==null)return;const fs=Math.max(9,Math.sqrt(A.ar)/18);
    m+=$h`<polygon points="${corners(x).map(q=>q.join(',')).join(' ')}" fill="none" stroke="#c98a12" stroke-width="3" stroke-dasharray="8 5"/><circle cx="${x.x}" cy="${x.y}" r="${fs*.8}" fill="#c98a12" stroke="#fff" stroke-width="2"/><text x="${x.x}" y="${x.y}" font-size="${fs*.9}" font-weight="700" fill="#fff" text-anchor="middle" dominant-baseline="central">${n+1}</text>`});
  return $h`<g pointer-events="none" data-lost><g fill="#c98a12" fill-opacity=".3">${s}</g>${m}</g>`}
function renderSpace(){const el=$('#spaceCard');if(!el)return;const r=room(),A=spaceAnalysis(r),fl=A.ar/1e4,lost=A.lost/1e4,tot=A.sols.reduce((s,x)=>s+(x.vol||0),0);
  el.innerHTML=$h`<h3>Rangement et espace</h3><p class="lead">L'app repère le sol où personne ne passe (coins perdus, bandes trop étroites) et propose des rangements aux dimensions qui rentrent, vérifiés comme un vrai meuble.</p>
  ${A.err?$h`<div class="msg w">${esc(A.err)}</div>`:$h`<div class="res"><div class="big">${lost.toLocaleString(LOC,{maximumFractionDigits:1})} m² perdus</div><p style="margin:6px 0 0">${fl?Math.round(A.lost/A.ar*100):0} % du sol${A.sols.length?$h` · ${A.sols.length} solution${A.sols.length>1?'s':''} · ≈ ${fmt(tot)} L de rangement en plus`:''}</p></div>
  <div class="bar" style="margin:10px 0 0"><button class="ghost" data-lost>${showLost?$t('Masquer'):$t('Voir')} les coins perdus sur le plan</button></div>
  ${A.sols.map((x,n)=>$h`<div class="res" data-spsol="${n}"><b>${n+1}. ${esc(x.kind)}</b><div class="small" style="margin:2px 0 6px">${x.t==='mur'?$h`${fmt(x.w)} cm de long × 25 cm de profondeur`:x.t==='bureau'?$h`${fmt(x.w)} × 18 cm fermé, ${fmt(x.w)} × 50 cm ouvert`:$h`L ${fmt(x.w)} × P ${fmt(x.d)} × H ${fmt(x.h)} cm`}${x.vol?$h` · ≈ ${fmt(x.vol)} L`:''}</div><p style="margin:0">${esc(x.txt)}</p>
  <div class="bar" style="margin:8px 0 0">${x.x!=null?$h`<button data-spplace="${n}">Voir sur le plan</button>`:''}<button data-spshop="${n}">Ajouter aux courses</button></div></div>`).join('')}
  ${!A.sols.length?$h`<div class="msg k">Aucun coin perdu assez grand pour un rangement : la pièce est bien utilisée.</div>`:''}`}`}
function spaceOverlay(){const svg=$('#planBox svg');if(!svg)return;svg.querySelector('[data-lost]')?.remove();if(!showLost||S.view!=='2d')return;const g=document.createElementNS('http://www.w3.org/2000/svg','g');g.innerHTML=spaceSVG(room());const n=g.firstElementChild;if(!n)return;const first=svg.querySelector('[data-item]');first?svg.insertBefore(n,first):svg.appendChild(n)}
{const dp=drawPlan,al=all;drawPlan=function(){dp();if(S.view!=='apt'){spaceOverlay();renderSpace()}};all=function(){al();renderSpace()}}
document.addEventListener('click',e=>{const b=e.target.closest('[data-lost],[data-spplace],[data-spshop]');if(!b||b.tagName!=='BUTTON')return;const d=b.dataset,r=room(),A=spaceAnalysis(r);
  if('lost' in d){showLost=!showLost;if(showLost&&S.view!=='2d'){S.view='2d';$$('[data-view]').forEach(x=>x.classList.toggle('on',x.dataset.view==='2d'));show2D()}else drawPlan();if(showLost)$('#sheet').scrollIntoView({behavior:'smooth',block:'center'});return}
  const x=A.sols[+(d.spplace??d.spshop)];if(!x)return;
  if(d.spplace!=null){const old=JSON.parse(JSON.stringify(r.items));r.items=r.items.filter(o=>!o.test);const sc=r.scens.find(s=>s.id===r.scen);if(sc)sc.items=r.items;
    const it={id:uid(),inv:null,test:true,shop:null,name:x.kind.replace(/ \d.*$/,''),w:x.w,d:x.d,h:x.h,x:x.x,y:x.y,rot:x.rot};if(x.t==='bureau')Object.assign(it,{ouv:'abattant',clr:110});
    r.items.push(it);S.sel=it.id;SG=null;save();if(S.view!=='2d'){S.view='2d';$$('[data-view]').forEach(v=>v.classList.toggle('on',v.dataset.view==='2d'));show2D()}else drawPlan();renderItems();$('#sheet').scrollIntoView({behavior:'smooth',block:'center'});
    toast($h`${it.name} posé en test (pointillés bleus). « Garder » pour l'adopter.`,()=>{r.items=old;if(sc)sc.items=r.items;S.sel=null;save();drawPlan();renderItems()});return}
  if(d.spshop!=null){r.shop=r.shop||[];const s={id:uid(),name:x.kind,w:x.w,d:x.d,h:x.h,price:'',qty:1,url:'',bought:false};r.shop.push(s);save();renderShop();toast($h`${x.kind} ajouté aux courses`,()=>{r.shop=r.shop.filter(o=>o.id!==s.id);save();renderShop()})}});
window.__deco={v3d:()=>V,aptPNG,relayout,aptIssues,doorW,importJSON,exportPDF,exportPNG,room,save,drawPlan,buildPrompt,hist:()=>HIST,state:()=>S,pmOpen,pm:()=>PM,pmTo,pmMeasure,buildBoards,boardPNG,ptOpen,pt:()=>PT,dE,lrv,avoidHexes};// accès console pour le débogage
/* ---------- Check-list de chantier ----------
   Étapes dans l'ordre d'un chantier (achats, vider, protéger, réparer, poncer, sous-couche,
   peinture, sol, plinthes, luminaires, meubles, déco), tirées des choix de la pièce : murs
   peints en 3D, travaux cochés ici (plafond, sol, plinthes…), lampes de la vue 3D, liste de
   courses, meubles du scénario et plan de déménagement. Durées estimées pour un bricoleur
   amateur. Tout est gardé par pièce dans r.chantier : cases cochées (done), travaux (works),
   étapes retirées (hide), étapes ajoutées à la main (custom), disposition de départ (from). */
const CH_DAY=9;// amplitude d'une journée de chantier, pauses et séchages courts compris (h)
const CH_PH=['Achats','Préparation','Peinture','Sol','Finitions','Meubles','Déco'];
// Sols : [nom, h de pose par m², chute à prévoir, acclimatation ou séchage (h)]
const CH_SOL={stratifie:['Parquet flottant ou stratifié',.35,.1,48],vinyle:['Vinyle ou lino clipsable',.3,.07,24],moquette:['Moquette',.25,.1,24],
  carrelage:['Carrelage',.8,.1,24],peinture:['Peinture de sol',.1,0,12],renov:['Rénover le parquet (ponçage, vitrification)',.3,0,12]};
const CH_PL={'':'Rien à faire',peindre:'Les repeindre',poser:'En poser des neuves'};
const CH_WIRED=new Set(['plafonnier','suspension','applique']);
let CH_OPEN=null;// volet « Travaux prévus » ouvert ou fermé par l'utilisateur (garde l'état entre deux affichages)
function chState(r){if(!obj(r.chantier))r.chantier={};const c=r.chantier;if(!obj(c.done))c.done={};if(typeof c.start!=='string'||!/^\d{4}-\d{2}-\d{2}$/.test(c.start))c.start='';c.we=c.we===true;
  if(!obj(c.hide))c.hide={};if(!obj(c.works))c.works={};const w=c.works;
  if(!Object.prototype.hasOwnProperty.call(CH_SOL,w.sol))w.sol='';if(!Object.prototype.hasOwnProperty.call(CH_PL,w.pl))w.pl='';
  ['ceil','repair','primer','lum'].forEach(k=>{if(typeof w[k]!=='boolean')w[k]=null});
  c.custom=arr(c.custom).filter(x=>obj(x)&&x.id&&typeof x.t==='string'&&x.t.trim()).slice(0,80).map(x=>({id:x.id,t:x.t.slice(0,200),ph:CH_PH.includes(x.ph)?x.ph:$t('Déco'),dur:Number.isFinite(+x.dur)&&+x.dur>0?Math.min(40,+x.dur):1}));
  if(typeof c.from!=='string')c.from='';return c}
function fmtH(h){const m=Math.max(15,Math.round(h*4)*15);return m<60?`${m} min`:`${Math.floor(m/60)} h${m%60?` ${String(m%60).padStart(2,'0')}`:''}`}
const fmtL=l=>(Math.ceil(l*2)/2).toLocaleString(LOC);
const fmtM=m=>(Math.ceil(m*2)/2).toLocaleString(LOC);
function chPaint(r){const p=r.paint||{},g=new Map();r.walls.forEach((_,i)=>{const h=(p.walls&&p.walls[i])||p.all;if(!isHex(h))return;if(!g.has(h))g.set(h,{h,walls:[],a:0});const x=g.get(h);x.walls.push(i);x.a+=wallNet(r,i)});return[...g.values()].filter(x=>x.a>0)}
// Longueur de plinthes : périmètre moins les portes et portes-fenêtres (m)
function chSkirt(r){return Math.max(0,(r.walls.reduce((s,w)=>s+(+w.len||0),0)-r.ops.filter(o=>o.type==='porte'||o.type==='porte-fenetre').reduce((s,o)=>s+(+o.width||0),0))/100)}
function mountH(w,d,h){const big=Math.max(w,d);return h>=150?2.5:(big>=140||h>=90)?1.5:big>=60?1:.5}
// Travaux effectivement prévus : valeur choisie, sinon déduite de la pièce
function chWorks(r){const c=chState(r),w=c.works,G=chPaint(r),ceil=w.ceil===true,paint=G.length>0||ceil,L0=lampsOf(r).filter(l=>CH_WIRED.has(l.type));
  return{G,ceil,paint,repair:w.repair??paint,primer:w.primer===true,sol:w.sol,pl:w.pl,lum:w.lum??L0.length>0,wired:L0,lamps:lampsOf(r)}}
// Plan de déménagement de la disposition de départ vers le scénario actif (null s'il n'y en a pas)
function chMove(r){const c=chState(r),sc=r.scens||[];if(sc.length<2)return null;const F=sc.find(s=>s.id===c.from&&s.id!==r.scen);const T=sc.find(s=>s.id===r.scen);if(!F||!T)return null;return{F,T,P:movePlan(r,F,T)}}
function chSteps(r,all){const steps=[],add=(ph,s)=>steps.push({ph,wait:0,next:false,...s}),c=chState(r),W=chWorks(r);
  const shop=(r.shop||[]).filter(x=>obj(x)),items=r.items.filter(i=>!i.test),G=W.G,pa=G.reduce((s,x)=>s+x.a,0),A=roomM2(r),sk=chSkirt(r),SO=CH_SOL[W.sol];
  const ca=W.ceil?A:0,pt=pa+ca,rough=W.paint||!!SO||!!W.pl,laid=['stratifie','vinyle','carrelage'].includes(W.sol);
  const furn=shop.filter(x=>+x.w>0&&+x.d>0),deco=shop.filter(x=>!(+x.w>0&&+x.d>0));
  const fromCat=items.filter(it=>it.inv&&invStatus(it.inv)==='acheter'&&!shop.some(x=>x.inv===it.inv));
  // 1. Achats
  if(shop.length||fromCat.length){const left=shop.filter(x=>!x.bought).length;
    add('Achats',{k:'buy',t:$t('Commander les meubles et articles'),h:.5,auto:shop.length&&!left,
      d:$h`${left?$h`${left} article${left>1?'s':''} sur ${shop.length} encore à acheter. `:shop.length?$t('Tout est acheté. '):''}Commande d'abord les meubles : 1 à 3 semaines de livraison sont courantes, le chantier peut avancer pendant ce temps.${fromCat.length?$h` Aussi sur le plan mais pas dans la liste : ${fromCat.map(i=>esc(i.name)).join(', ')} (bouton « Aux courses » dans le catalogue).`:''}`,shop})}
  if(W.paint)add('Achats',{k:'buy-paint',t:$t('Acheter la peinture et le matériel'),h:1,
    d:$h`${G.map(x=>$h`<span class="wchip"><i style="background:${x.h}"></i>${esc(cname(x.h))} : ${fmtL(x.a*2/10)} L pour ${fmtM2(x.a)} (mur${x.walls.length>1?'s':''} ${x.walls.map(L).join(', ')})</span>`).join('<br>')}${G.length?'<br>':''}${W.ceil?$h`Plafond : ${fmtL(ca*2/10)} L de peinture blanche mate spéciale plafond pour ${fmtM2(ca)}.<br>`:''}${W.primer?$h`Sous-couche : ${fmtL(pt/10)} L.<br>`:''}Deux couches à 10 m²/L ; vérifie le rendement sur le pot. Matériel : rouleau et bac${W.ceil?$t(', perche télescopique'):''}, pinceau à rechampir, ruban de masquage, bâche${W.repair?$t(', enduit de rebouchage, couteau'):''}, papier abrasif fin, lessive pour murs, éponge.`});
  if(SO||W.pl==='poser'){const q=[];if(SO&&W.sol!=='peinture'&&W.sol!=='renov')q.push($h`${esc(SO[0])} : ${fmtM(A*(1+SO[2]))} m² (${fmtM2(A)} + ${Math.round(SO[2]*100)} % de chute)${W.sol==='stratifie'?$t(', plus la même surface de sous-couche acoustique'):W.sol==='carrelage'?$t(', colle et joints'):''}`);
    if(W.sol==='peinture')q.push($h`Peinture de sol : ${fmtL(A*2/8)} L pour ${fmtM2(A)} en deux couches`);
    if(W.sol==='renov')q.push($h`Location d'une ponceuse à parquet et d'une bordureuse (1 jour), abrasifs gros, moyen et fin, vitrificateur : ${fmtL(A*3/10)} L pour trois couches`);
    if(W.pl==='poser')q.push($h`Plinthes : ${fmtM(sk*1.1)} m (${fmtM(sk)} m de murs sans les portes + 10 %), colle ou pointes, mastic acrylique`);
    add('Achats',{k:'buy-sol',t:$t('Acheter le sol et les plinthes'),h:1,d:`${q.join('<br>')}${laid?$h`<br>Fais livrer les paquets ${SO[3]} h avant la pose, posés à plat dans la pièce pour qu'ils s'y acclimatent.`:''}`})}
  // 2. Préparation : vider, protéger, réparer, poncer
  if(rough){add('Préparation',{k:'prep-room',t:$t('Vider la pièce'),h:Math.min(2,.25+.12*items.length),
      d:$h`${SO?$t('Sors tous les meubles de la pièce pour le sol'):$h`Regroupe les meubles au centre${items.length?$h` (${items.length} sur le plan)`:''}`}, décroche cadres et rideaux${W.paint?$t(', dévisse les caches des prises et interrupteurs (courant coupé)'):''}. Vide d'abord tiroirs et étagères.`});
    add('Préparation',{k:'prep-tape',t:$t('Protéger'),h:.25+pt*.02,d:$h`${W.paint?$h`Ruban de masquage sur ${W.sol||W.pl==='poser'?'':$t('plinthes, ')}encadrements, prises${W.ceil?'':$t(' et plafond')}. `:''}${SO?$t('Le sol va être refait : une bâche suffit, inutile de tout scotcher.'):$t('Bâche ou carton au sol, scotché au bord.')} Meubles restants sous une bâche.`})}
  if(W.paint&&W.repair)add('Préparation',{k:'prep-repair',t:$t('Réparer les murs'),h:.3+pt*.04,wait:0,next:true,
    d:$h`Rebouche trous de chevilles et fissures à l'enduit (fissure : ouvre-la au couteau, bande calicot si elle revient). Laisse sécher, souvent une nuit.${G.length?$h` Murs concernés : ${[...new Set(G.flatMap(x=>x.walls))].sort((a,b)=>a-b).map(L).join(', ')}.`:''}`});
  if(W.paint){const rad=r.ops.some(o=>o.type==='radiateur'&&G.some(x=>x.walls.includes(o.wall)));
    add('Préparation',{k:'prep-walls',t:$t('Poncer et lessiver'),h:.3+pt*.04,
      d:$h`${fmtM2(pt)} à préparer${W.ceil?$t(' (plafond compris)'):''}. Ponce les reprises d'enduit au papier fin, dépoussière, lessive puis rince. Laisse sécher avant de peindre.${rad?$t(' Un radiateur est sur un mur à peindre : coupe-le la veille et prévois un rouleau spécial radiateur pour derrière.'):''}`})}
  // 3. Peinture : plafond, sous-couche, murs
  if(W.paint){if(W.primer)add('Peinture',{k:'prep-primer',t:$t('Passer la sous-couche'),h:.3+pt/12,wait:4,d:$h`${fmtM2(pt)}. Indispensable sur plâtre neuf, enduit frais, taches ou pour passer d'une couleur foncée à une claire. Séchage : voir le pot, souvent 4 à 6 h.`});
    if(W.ceil)add('Peinture',{k:'paint-ceil',t:$t('Peindre le plafond'),h:.5+ca/4,wait:0,d:$h`${fmtM2(ca)}, deux couches. Toujours avant les murs : les coulures tombent sur des murs pas encore finis. Rouleau sur perche, passes parallèles à la fenêtre.`});
    if(G.length){const c2=pa/10+.4*G.length,col=G.length>1?$h`${G.length} couleurs, commence par la plus claire. `:'';
      add('Peinture',{k:'paint-1',t:$t('Peindre les murs : 1re couche'),h:c2,wait:5,d:$h`${col}Rechampis au pinceau (angles, bords du ruban) puis roule en bandes croisées. Séchage avant recouvrement : 4 à 6 h en général, voir le pot.`});
      add('Peinture',{k:'paint-2',t:$t('Peindre les murs : 2e couche'),h:c2,d:$t('Même méthode, en finissant chaque mur d\'un seul tenant pour éviter les reprises.')})}
    add('Peinture',{k:'paint-end',t:$t('Retirer le ruban et nettoyer les outils'),h:.5,next:true,d:$t('Retire le ruban tant que la peinture est encore fraîche, en tirant à 45°. Attends 24 h avant de plaquer un meuble contre un mur peint.')})}
  // 4. Sol
  if(SO){const n=SO[0].toLowerCase();
    if(laid||W.sol==='moquette')add('Sol',{k:'sol-prep',t:$t('Préparer le support'),h:.5+A*.06,d:$h`${laid?$t('Dépose les plinthes. '):''}Retire l'ancien revêtement si besoin, vérifie la planéité (3 mm maximum sous une règle de 2 m, ragréage sinon), aspire soigneusement.`});
    if(W.sol==='stratifie'||W.sol==='vinyle')add('Sol',{k:'sol-pose',t:$h`Poser le sol : ${n}`,h:A*SO[1],next:true,d:$h`${fmtM2(A)}. Commence le long du mur le plus droit, dans le sens de la lumière de la fenêtre, joint de dilatation de 8 à 10 mm tout autour (cales), décale les joints d'au moins 30 cm d'une rangée à l'autre. Recoupe le bas des huisseries plutôt que de découper les lames autour.`});
    if(W.sol==='moquette')add('Sol',{k:'sol-pose',t:$t('Poser la moquette'),h:A*SO[1],d:$h`${fmtM2(A)}. Déroule-la la veille dans la pièce, coupe avec 5 cm de marge, puis arase au ras des murs. Adhésif double face ou colle selon la notice.`});
    if(W.sol==='carrelage'){add('Sol',{k:'sol-pose',t:$t('Poser le carrelage'),h:A*SO[1],wait:SO[3],next:true,d:$h`${fmtM2(A)}. Calepine à sec avant de coller (coupes égales des deux côtés), double encollage pour les grands carreaux, croisillons. Ne marche pas dessus avant 24 h.`});
      add('Sol',{k:'sol-joints',t:$t('Faire les joints'),h:.5+A*.12,next:true,d:$t('Joint au platoir caoutchouc en diagonale, nettoie l\'excédent à l\'éponge humide après 15 à 20 min, voile de ciment au chiffon sec le lendemain.')})}
    if(W.sol==='peinture'){add('Sol',{k:'sol-prep',t:$t('Dégraisser et poncer le sol'),h:.5+A*.05,d:$t('Lessive, rince, laisse sécher. Égrène au papier abrasif pour l\'accroche et aspire la poussière.')});
      add('Sol',{k:'sol-pose',t:$t('Peindre le sol : 1re couche'),h:.3+A*SO[1],wait:SO[3],next:true,d:$h`${fmtM2(A)}. Commence par le coin opposé à la porte pour ne pas te bloquer.`});
      add('Sol',{k:'sol-2',t:$t('Peindre le sol : 2e couche'),h:.3+A*SO[1],next:true,d:$t('Attends au moins 24 h avant de marcher en chaussettes, plusieurs jours avant de reposer les meubles (voir le pot).')})}
    if(W.sol==='renov'){add('Sol',{k:'sol-prep',t:$t('Poncer le parquet'),h:1+A*SO[1],next:true,d:$h`${fmtM2(A)}. Trois passes (gros, moyen, fin) dans le sens des lames, bordures à la bordureuse. Masque anti-poussière ; protège au ruban le bas des murs peints. Aspire deux fois.`});
      add('Sol',{k:'sol-pose',t:$t('Vitrifier le parquet (3 couches)'),h:.5+A*.15,wait:SO[3],next:true,d:$t('Une couche par demi-journée, égrenage léger entre la 1re et la 2e. Pas de meubles avant 48 h, pas de tapis avant une semaine.')})}}
  // 5. Finitions : plinthes, luminaires
  if(W.pl==='poser')add('Finitions',{k:'plinthes',t:$t('Poser les plinthes neuves'),h:.5+sk*.2,d:$h`${fmtM(sk)} m. Coupes d'angle à 45° (boîte à onglets), collées ou clouées au mur${laid?$t(' et jamais au sol, pour laisser le joint de dilatation libre'):''}. Mastic acrylique en haut, puis peinture si elles sont brutes.`});
  else if(W.pl==='peindre')add('Finitions',{k:'plinthes',t:$t('Repeindre les plinthes'),h:.3+sk*.08,d:$h`${fmtM(sk)} m. Égrène, dépoussière, ruban sur le mur et le sol, peinture satinée ou laque (plus résistante aux coups de balai).`});
  else if(laid)add('Finitions',{k:'plinthes',t:$t('Reposer les plinthes'),h:.3+sk*.1,d:$h`${fmtM(sk)} m. Elles cachent le joint de dilatation du sol : fixe-les au mur, pas au sol.`});
  if(W.lum){const wd=W.wired,oth=W.lamps.filter(l=>!CH_WIRED.has(l.type)),nm=l=>$h`${LAMPS[l.type][0].toLowerCase()} (${fmt(l.lm)} lm, ${l.k} K)`;
    add('Finitions',{k:'lum',t:$t('Installer les luminaires'),h:wd.length?.25+.75*wd.length:1,
      d:$h`${wd.length?$h`À raccorder : ${wd.map(nm).join(', ')}. `:''}${oth.length?$h`À poser et brancher plus tard : ${oth.map(nm).join(', ')}. `:''}${!W.lamps.length?$t('Ajoute tes lampes dans la vue 3D (éclairage du soir) pour avoir la liste ici. '):''}Coupe le disjoncteur du circuit, vérifie l'absence de tension au testeur, bornes automatiques ; une suspension lourde se fixe au plafond, pas au seul domino.`})}
  // 6. Meubles : montage, puis placement (plan de déménagement)
  const mt=[...furn.map(x=>({k:`mount-${x.id}`,n:x.name||$t('Meuble'),w:+x.w,d:+x.d,h:+x.h||0,q:Math.max(1,Math.round(+x.qty||1))})),
    ...fromCat.map(i=>({k:`mount-i${i.inv}`,n:i.name||$t('Meuble'),w:+i.w,d:+i.d,h:+i.h||0,q:1}))];
  mt.forEach(m=>{const u=mountH(m.w,m.d,m.h),two=m.h>=150||Math.max(m.w,m.d)>=180;
    add('Meubles',{k:m.k,t:$h`Monter : ${esc(m.n)}${m.q>1?$h` ×${m.q}`:''}`,h:u*m.q,
      d:$h`${fmt(m.w)} × ${fmt(m.d)}${m.h?$h` × ${fmt(m.h)}`:''} cm.${two?$t(' À faire à deux.'):''} Monte-le près de son emplacement, sans le bloquer dans la porte.${m.h>=100?$t(' Fixe-le au mur avec l\'équerre anti-basculement fournie.'):''}`})});
  const sc=(r.scens||[]).find(x=>x.id===r.scen),MVd=chMove(r);
  if(items.length){let mv=null,dt='';
    if(MVd){const{P,F,T}=MVd;mv=[];P.steps.forEach(s=>{if(s.k==='move')mv.push({k:`mv-${s.m.b.id}`,t:$h`Déplacer ${s.m.a.name}${(+s.m.a.w*+s.m.a.d>=15000||+s.m.a.h>=150)?$t(' (à deux)'):''}`});else if(s.k==='new')mv.push({k:`mv-${s.b.id}`,t:$h`Installer ${s.b.name} (nouveau)`});else if(s.k==='park')mv.push({k:`mvp-${mv.length}`,t:s.t.replace(/\.$/,'')});else if(s.k==='out')mv.push({k:`mvo-${mv.length}`,t:s.t.replace(/\.$/,'')});else mv.push({k:`mvc-${mv.length}`,t:s.t,warn:true})});
      dt=$h`De « ${esc(F.name)} » à « ${esc(T.name)} » : ${P.moves.length} meuble${P.moves.length>1?'s':''} à déplacer, ${P.stay.length} en place${P.added.length?$h`, ${P.added.length} nouveau${P.added.length>1?'x':''}`:''}, dans l'ordre du plan de déménagement. `}
    add('Meubles',{k:'place',t:rough&&!MVd?$t('Remettre les meubles selon le plan'):$t('Placer les meubles selon le plan'),h:.25+.2*(MVd?Math.max(1,MVd.P.moves.length+MVd.P.added.length):items.length),mv,move:!!MVd,
      d:$h`${dt}${items.length} meuble${items.length>1?'s':''}${sc&&r.scens.length>1?$h`, scénario « ${esc(sc.name)} »`:''}. Garde le PDF à l'échelle sous la main et marque les emplacements au ruban avant de déplacer les plus lourds. Passage prévu : ${fmt(+S.profile.passage||60)} cm.`})}
  // 7. Déco
  add('Déco',{k:'deco',t:$t('Habiller la pièce'),h:deco.length?Math.min(2.5,.5+.25*deco.length):.75,
    d:deco.length?$h`À installer : ${deco.map(x=>esc(x.name||$t('Article'))).join(', ')}. ${W.lum?'':$t('Luminaires d\'abord, puis ')}rideaux, tapis, cadres et plantes.`:$h`${W.lum?$t('Rideaux'):$t('Luminaires, rideaux')}, tapis, cadres et plantes, selon tes planches d'ambiance.`});
  add('Déco',{k:'end',t:$t('Aérer, faire le ménage, photo « après »'),h:.5,
    d:$h`${W.paint||W.sol==='peinture'||W.sol==='renov'?$h`Aère bien 48 h après la peinture${/chambre/i.test(r.type||'')?$t(', et évite d\'y dormir la première nuit'):''}. `:''}Prends la photo « après » du même coin que la photo « avant », dans l'onglet Style › Images.`});
  // Étapes ajoutées à la main : à la fin de leur phase
  c.custom.forEach(x=>add(x.ph,{k:`c-${x.id}`,t:esc(x.t),h:x.dur,d:'',own:x.id}));
  const out=CH_PH.flatMap(p=>steps.filter(s=>s.ph===p));
  return all?out:out.filter(s=>!c.hide[s.k])}
function chSchedule(steps){let day=0,t=0;steps.forEach(s=>{if(s.ph==='Achats'){s.day=-1;return}if(t>0&&t+s.h>CH_DAY){day++;t=0}s.day=day;t+=s.h+s.wait;if(s.next||t>=CH_DAY){day++;t=0}});return steps.reduce((m,s)=>Math.max(m,s.day),-1)+1}
function chDate(c,i){if(!c.start)return'';const d=new Date(c.start+'T12:00:00');if(c.we){while(d.getDay()!==6&&d.getDay()!==0)d.setDate(d.getDate()+1);for(let k=0;k<i;k++){do d.setDate(d.getDate()+1);while(d.getDay()!==6&&d.getDay()!==0)}}else d.setDate(d.getDate()+i);return d.toLocaleDateString(LOC,{weekday:'long',day:'numeric',month:'long'})}
const chDone=(r,c,s)=>s.shop?(s.auto||!!c.done[s.k]):!!c.done[s.k];
function chProgress(r){const c=chState(r),s=chSteps(r),d=s.filter(x=>chDone(r,c,x)).length;return{n:s.length,d,pc:s.length?Math.round(d/s.length*100):0}}
function renderChantier(){const el=$('#chantierCard');if(!el||!S)return;const r=room(),c=chState(r),W=chWorks(r),steps=chSteps(r),nd=chSchedule(steps),hid=chSteps(r,true).filter(s=>c.hide[s.k]);
  const done=steps.filter(s=>chDone(r,c,s)),left=steps.filter(s=>!chDone(r,c,s)).reduce((a,s)=>a+s.h,0),tot=steps.reduce((a,s)=>a+s.h,0),pc=steps.length?done.length/steps.length*100:0;
  const nxt=steps.find(s=>!chDone(r,c,s));
  let ph='',dy=null,h='';
  steps.forEach(s=>{if(s.ph!==ph){ph=s.ph;const P=steps.filter(x=>x.ph===ph),pd=P.filter(x=>chDone(r,c,x)).length;h+=$h`<h3 style="margin:16px 0 8px;display:flex;gap:8px;align-items:baseline">${esc(ph)}<span class="small" style="font-weight:500">${pd===P.length?$t('✓ fait'):`${pd}/${P.length}`}</span></h3>`;dy=null}
    if(s.day>=0&&s.day!==dy){dy=s.day;const dt=chDate(c,s.day);h+=$h`<div class="small" style="margin:0 0 6px;font-weight:600">Jour ${s.day+1}${dt?$h` · ${esc(dt)}`:''}</div>`}
    const ok=chDone(r,c,s);
    h+=$h`<div class="item" style="${ok?'opacity:.6':''}${s===nxt?';border-color:var(--acc)':''}"><div class="top" style="align-items:flex-start;gap:10px;margin:0"><label style="display:flex;gap:10px;flex:1;cursor:pointer;align-items:flex-start"><input type="checkbox" data-chk="${esc(s.k)}" ${ok?'checked':''}${s.auto?' disabled':''} style="width:24px;min-height:24px;flex:none;margin-top:2px"><span style="flex:1"><strong style="${ok?'text-decoration:line-through':''}">${s.t}</strong><span class="small" style="white-space:nowrap"> · ${fmtH(s.h)}${s.wait?$h` + ${s.wait} h de séchage`:''}</span>${s===nxt?$h` <span class="small" style="color:var(--acc);font-weight:600">· à faire ensuite</span>`:''}${s.own?$h` <span class="small">· ajoutée</span>`:''}</span></label>${s.own?$h`<button class="ghost" data-chdel="${esc(s.own)}" aria-label="Supprimer l'étape ${esc(s.t)}" style="min-height:36px;padding:4px 8px">Supprimer</button>`:$h`<button class="ghost" data-chhide="${esc(s.k)}" aria-label="Retirer l'étape ${s.t.replace(/"/g,'&quot;')}" title="Retirer cette étape de la liste" style="min-height:36px;padding:4px 8px">Retirer</button>`}</div>
    ${s.d?$h`<p class="small" style="margin:6px 0 0 34px">${s.d}</p>`:''}${s.shop&&s.shop.length?$h`<div style="margin:6px 0 0 34px">${s.shop.map(x=>$h`<label class="small" style="display:flex;gap:8px;align-items:center;min-height:36px"><input type="checkbox" data-b="shop.${esc(x.id)}.bought" ${x.bought?'checked':''} style="width:20px;min-height:20px;flex:none">${esc(x.name||$t('Article'))}${+x.price?$h` · ${fmt(+x.price*(+x.qty||1))} €`:''}</label>`).join('')}</div>`:''}${s.mv&&s.mv.length?$h`<ol style="margin:6px 0 0 34px;padding-left:18px">${s.mv.map(m=>$h`<li class="small" style="min-height:36px">${m.warn?$h`<span style="color:var(--warn)">${esc(m.t)}</span>`:$h`<label style="display:inline-flex;gap:8px;align-items:center;min-height:36px"><input type="checkbox" data-chk="${esc(m.k)}" ${c.done[m.k]?'checked':''} style="width:20px;min-height:20px;flex:none"><span style="${c.done[m.k]?'text-decoration:line-through':''}">${esc(m.t)}</span></label>`}</li>`).join('')}</ol>`:''}${s.move?$h`<div class="bar" style="margin:6px 0 0 34px"><button data-chmove>Voir le plan de déménagement</button></div>`:''}</div>`});
  const sc=r.scens||[],others=sc.filter(s=>s.id!==r.scen);
  const roomsP=S.rooms.length>1?$h`<div class="chips" style="margin:10px 0 0">${S.rooms.map(x=>{const p=chProgress(x);return $h`<button class="chip${x.id===r.id?' on':''}" data-chroom="${esc(x.id)}">${esc(x.name)} · ${p.pc} %</button>`}).join('')}</div>`:'';
  const ck=(k,v,t)=>$h`<label class="small" style="display:flex;gap:8px;align-items:center;min-height:40px"><input type="checkbox" data-chw="${k}" ${v?'checked':''} style="width:22px;min-height:22px;flex:none">${t}</label>`;
  el.innerHTML=$h`<h2>Check-list de chantier · ${esc(r.name)}</h2><p class="lead">Les étapes dans le bon ordre : vider, protéger, réparer, poncer, sous-couche, peinture, sol, plinthes, luminaires, meubles, déco. Elles viennent de tes choix (murs peints en 3D, lampes, courses, meubles du plan) et des travaux cochés ci-dessous. Durées estimées pour une personne, hors livraisons.</p>
  ${roomsP}
  <div class="stat"><div><div class="small">Travail estimé</div><div class="big">${fmtH(tot)}</div></div><div><div class="small">Jours de chantier</div><div class="big">${nd}</div></div><div><div class="small">Reste à faire</div><div class="big">${left?fmtH(left):'fini'}</div></div></div>
  <div class="meter" role="img" aria-label="${done.length} étapes faites sur ${steps.length}"><i style="width:${pc}%;background:var(--ok)"></i></div><p class="small" style="margin:6px 0 0">${done.length} étape${done.length>1?'s':''} faite${done.length>1?'s':''} sur ${steps.length} (${Math.round(pc)} %).${nxt?$h` Ensuite : ${nxt.t}.`:steps.length?$t(' Chantier terminé !'):''}</p>
  <details data-chworks style="margin-top:12px"${(CH_OPEN??!(W.paint||W.sol||W.pl||c.works.lum!=null))?' open':''}><summary style="cursor:pointer;font-weight:600;min-height:40px;display:flex;align-items:center">Travaux prévus dans la pièce</summary>
    <p class="small" style="margin:4px 0 6px">Murs : ${chPaint(r).length?$h`${chPaint(r).length} couleur${chPaint(r).length>1?'s':''} sur ${fmtM2(chPaint(r).reduce((s,x)=>s+x.a,0))}, choisies dans la vue 3D.`:$t('aucun mur peint pour l\'instant : essaie des couleurs dans la vue 3D de la pièce pour ajouter la peinture.')}</p>
    ${ck('ceil',W.ceil,$t('Peindre le plafond'))}${ck('repair',W.repair,$t('Réparer : trous, fissures (enduit)'))}${ck('primer',W.primer,$t('Sous-couche (plâtre neuf, enduit frais, couleur foncée à couvrir)'))}${ck('lum',W.lum,$h`Installer des luminaires${W.lamps.length?$h` (${W.lamps.length} lampe${W.lamps.length>1?'s':''} dans la vue 3D)`:''}`)}
    <div class="row" style="margin-top:6px"><label class="f" style="margin:0">Sol (${fmtM2(roomM2(r))})<select data-chsol><option value="">Rien à faire</option>${Object.entries(CH_SOL).map(([k,v])=>$h`<option value="${k}"${W.sol===k?' selected':''}>${esc(v[0])}</option>`).join('')}</select></label>
    <label class="f" style="margin:0">Plinthes (${fmtM(chSkirt(r))} m)<select data-chpl>${Object.entries(CH_PL).map(([k,v])=>$h`<option value="${k}"${W.pl===k?' selected':''}>${esc(v)}</option>`).join('')}</select></label></div>
    ${others.length?$h`<label class="f" style="margin:8px 0 0">Disposition actuelle des meubles (avant travaux)<select data-chfrom><option value="">Celle du scénario actif « ${esc((sc.find(s=>s.id===r.scen)||{}).name||'')} »</option>${others.map(s=>$h`<option value="${esc(s.id)}"${c.from===s.id?' selected':''}>${esc(s.name)}</option>`).join('')}</select></label><p class="note">Choisis le scénario qui décrit la pièce aujourd'hui : l'étape « Placer les meubles » reprend alors le plan de déménagement vers le scénario actif.</p>`:''}
  </details>
  <div class="row" style="align-items:end;margin-top:10px"><label class="f" style="margin:0">Début du chantier<input type="date" data-chstart value="${esc(c.start)}"></label><label class="f" style="margin:0">Rythme<select data-chwe><option value="0"${c.we?'':' selected'}>Jours qui se suivent</option><option value="1"${c.we?' selected':''}>Week-ends seulement</option></select></label></div>
  ${h}
  <div class="item" style="margin-top:14px"><strong>Ajouter une étape</strong><div class="row" style="margin-top:8px;align-items:end"><label class="f" style="margin:0;grid-column:1/-1">Étape<input data-chnew maxlength="200" placeholder="ex. Changer les prises, poser une tringle"></label><label class="f" style="margin:0">Phase<select data-chnewph>${CH_PH.map(p=>$h`<option value="${p}"${p==='Finitions'?' selected':''}>${p}</option>`).join('')}</select></label><label class="f" style="margin:0">Durée (h)<input type="number" inputmode="decimal" min="0.25" step="0.25" value="1" data-chnewh></label><button class="pri" data-chadd>Ajouter</button></div></div>
  ${hid.length?$h`<p class="small" style="margin:10px 0 0">${hid.length} étape${hid.length>1?'s':''} retirée${hid.length>1?'s':''} : ${hid.map(s=>$h`<button class="ghost" data-chshow="${esc(s.k)}" style="min-height:36px;padding:4px 8px">Rétablir « ${s.t} »</button>`).join(' ')}</p>`:''}
  <div class="bar"><button data-chcopy>Copier la check-list</button>${Object.keys(c.done).length?$h`<button class="ghost" data-chreset>Tout décocher</button>`:''}</div>`}
function chText(r){const c=chState(r),steps=chSteps(r);chSchedule(steps);let ph='',dy=null;const p=chProgress(r),out=[$h`Check-list de chantier · ${r.name} (${p.d}/${p.n} étapes faites)`];
  const tx=d=>d.replace(/<br>/g,' ; ').replace(/<[^>]+>/g,'').replace(/&amp;/g,'&').replace(/&lt;/g,'<').replace(/&gt;/g,'>').replace(/&quot;/g,'"').replace(/&#39;/g,"'");
  steps.forEach(s=>{if(s.ph!==ph){ph=s.ph;out.push('',$t(ph).toUpperCase());dy=null}if(s.day>=0&&s.day!==dy){dy=s.day;const dt=chDate(c,s.day);out.push($h`Jour ${s.day+1}${dt?$h` (${dt})`:''}`)}
    out.push($h`${chDone(r,c,s)?'☑':'☐'} ${tx(s.t)} (${fmtH(s.h)}${s.wait?$h` + ${s.wait} h de séchage`:''})`);if(s.shop)s.shop.forEach(x=>out.push($h`   ${x.bought?'☑':'☐'} ${x.name||$t('Article')}`));if(s.mv)s.mv.forEach(m=>out.push($h`   ${c.done[m.k]?'☑':'☐'} ${m.t}`))});
  return out.join('\n')}
document.addEventListener('change',e=>{const el=e.target;if(!el.matches||!S||!el.closest('#chantierCard'))return;const r=room(),c=chState(r);
  if(el.matches('[data-chk]')){if(el.checked)c.done[el.dataset.chk]=true;else delete c.done[el.dataset.chk];save();renderChantier();return}
  if(el.matches('[data-chstart]')){c.start=/^\d{4}-\d{2}-\d{2}$/.test(el.value)?el.value:'';save();renderChantier();return}
  if(el.matches('[data-chwe]')){c.we=el.value==='1';save();renderChantier();return}
  if(el.matches('[data-chw]')){c.works[el.dataset.chw]=el.checked;save();renderChantier();return}
  if(el.matches('[data-chsol]')){c.works.sol=Object.prototype.hasOwnProperty.call(CH_SOL,el.value)?el.value:'';save();renderChantier();return}
  if(el.matches('[data-chpl]')){c.works.pl=Object.prototype.hasOwnProperty.call(CH_PL,el.value)?el.value:'';save();renderChantier();return}
  if(el.matches('[data-chfrom]')){c.from=(r.scens||[]).some(s=>s.id===el.value)?el.value:'';save();renderChantier()}});
document.addEventListener('toggle',e=>{if(e.target.matches&&e.target.matches('[data-chworks]'))CH_OPEN=e.target.open},true);
document.addEventListener('keydown',e=>{if(e.key==='Enter'&&e.target.matches&&e.target.matches('[data-chnew]')){e.preventDefault();const b=$('[data-chadd]');if(b)b.click()}});
document.addEventListener('click',async e=>{const b=e.target.closest&&e.target.closest('#chantierCard [data-chcopy],#chantierCard [data-chreset],#chantierCard [data-chhide],#chantierCard [data-chshow],#chantierCard [data-chdel],#chantierCard [data-chadd],#chantierCard [data-chroom],#chantierCard [data-chmove]');if(!b||!S)return;const r=room(),c=chState(r),d=b.dataset;
  if('chcopy' in d){toast(await copy(chText(r))?$t('Check-list copiée : colle-la dans tes notes.'):$t('Copie impossible sur ce navigateur.'));return}
  if('chroom' in d){if(S.rooms.some(x=>x.id===d.chroom)&&d.chroom!==S.cur){S.cur=d.chroom;S.sel=null;save();all()}return}
  if('chmove' in d){const m=chMove(r);if(m)MV={room:r.id,from:m.F.id,to:m.T.id};openMove();return}
  if('chhide' in d){const k=d.chhide;c.hide[k]=true;save();renderChantier();toast($t('Étape retirée'),()=>{delete c.hide[k];save();renderChantier()});return}
  if('chshow' in d){delete c.hide[d.chshow];save();renderChantier();return}
  if('chdel' in d){const i=c.custom.findIndex(x=>x.id===d.chdel);if(i<0)return;const[x]=c.custom.splice(i,1),was=!!c.done[`c-${x.id}`];delete c.done[`c-${x.id}`];save();renderChantier();toast($t('Étape supprimée'),()=>{c.custom.splice(i,0,x);if(was)c.done[`c-${x.id}`]=true;save();renderChantier()});return}
  if('chadd' in d){const t=($('[data-chnew]').value||'').trim();if(!t){toast($t('Écris d\'abord l\'étape à ajouter.'));$('[data-chnew]').focus();return}
    const ph=$('[data-chnewph]').value,h=+$('[data-chnewh]').value;c.custom.push({id:uid(),t:t.slice(0,200),ph:CH_PH.includes(ph)?ph:$t('Finitions'),dur:Number.isFinite(h)&&h>0?Math.min(40,h):1});save();renderChantier();toast($h`Étape ajoutée dans « ${ph} »`);return}
  const old=c.done;c.done={};save();renderChantier();toast($t('Étapes décochées'),()=>{c.done=old;save();renderChantier()})});
window.__deco.chantier=()=>{const r=room(),s=chSteps(r);chSchedule(s);return s};window.__deco.chText=()=>chText(room());window.__deco.chProgress=chProgress;
/* ---------- Estimation de peinture ----------
   Par pièce : surfaces nettes des murs (cotes du plan, portes, fenêtres et porte-fenêtres déduites),
   plafond en option, nombre de couches, marge de perte. La peinture (rendement, pots, prix) est
   commune à toutes les pièces dans S.profile.peinture ; ce qu'on peint est gardé par pièce dans r.peinture.
   Pots : combinaison grand / petit pot la moins chère qui couvre le besoin. Calcul local, aucun appel IA. */
const PE_DEF={rend:10,perte:10,gL:10,gP:79,pL:2.5,pP:29,plafRend:10,plafP:0};
const peNum=(v,d,lo,hi)=>{const n=+v;return Number.isFinite(n)&&v!==''&&v!=null?Math.min(hi,Math.max(lo,n)):d};
function peProd(){const P=S.profile;if(!obj(P.peinture))P.peinture={};const q=P.peinture;
  q.rend=peNum(q.rend,PE_DEF.rend,1,30);q.perte=peNum(q.perte,PE_DEF.perte,0,50);q.gL=peNum(q.gL,PE_DEF.gL,.25,30);q.gP=peNum(q.gP,PE_DEF.gP,0,9999);
  q.pL=peNum(q.pL,PE_DEF.pL,0,30);q.pP=peNum(q.pP,PE_DEF.pP,0,9999);q.plafRend=peNum(q.plafRend,PE_DEF.plafRend,1,30);q.plafP=peNum(q.plafP,PE_DEF.plafP,0,9999);return q}
function peRoom(r){if(!obj(r.peinture))r.peinture={};const p=r.peinture;p.couches=Math.round(peNum(p.couches,2,1,4));p.plafond=p.plafond===true;p.plafC=Math.round(peNum(p.plafC,2,1,4));
  p.off=arr(p.off).filter(i=>Number.isInteger(i)&&i>=0&&i<r.walls.length);p.parCouleur=p.parCouleur!==false;return p}
const fmt1=n=>n.toLocaleString(LOC,{maximumFractionDigits:1});
const fmtE=n=>`${n.toLocaleString(LOC,{maximumFractionDigits:n<100&&n%1?2:0,minimumFractionDigits:n<100&&n%1?2:0})} €`;
const wallGross=(r,i)=>slopesOf(r).length?slopeWallM2(r,i):(+r.walls[i].len||0)*(+r.height||250)/1e4;
// Combinaison de pots la moins chère (à prix égal : le moins de litres en trop) qui couvre `need` litres.
function pePots(need,gL,gP,pL,pP){if(need<=0)return{nb:0,ns:0,L:0,cost:0};const small=pL>0&&pL<gL;let best=null;
  for(let nb=0;nb<=Math.ceil(need/gL);nb++){const rest=need-nb*gL,ns=rest>1e-9?(small?Math.ceil(rest/pL-1e-9):null):0;if(ns===null)continue;
    const c={nb,ns,L:nb*gL+ns*pL,cost:nb*gP+ns*pP};if(!best||c.cost<best.cost-1e-9||(Math.abs(c.cost-best.cost)<1e-9&&c.L<best.L))best=c}
  return best}
function peCalc(r){const q=peProd(),p=peRoom(r),k=1+q.perte/100,groups=new Map();let ded=0;
  r.walls.forEach((_,i)=>{if(p.off.includes(i)||paperOn(r,i))return;const a=wallNet(r,i);ded+=wallGross(r,i)-a;const key=p.parCouleur&&painted(r)?wallColor(r,i):'';
    if(!groups.has(key))groups.set(key,{h:key,walls:[],a:0,c:p.couches,rend:q.rend,price:[q.gL,q.gP,q.pL,q.pP]});const g=groups.get(key);g.walls.push(i);g.a+=a});
  const out=[...groups.values()].filter(g=>g.a>0).map(g=>({...g,nom:g.h?$h`Murs ${cname(g.h)}`:$t('Murs')}));
  if(p.plafond){const a=ceilM2(r);if(a>0)out.push({h:'',nom:$t('Plafond'),plaf:true,walls:[],a,c:p.plafC,rend:q.plafRend,price:[q.gL,q.plafP||q.gP,q.pL,q.plafP?q.plafP*q.pL/q.gL:q.pP]})}
  out.forEach(g=>{g.Lnet=g.a*g.c/g.rend;g.need=g.Lnet*k;g.pots=pePots(g.need,...g.price)});
  const tot={a:out.reduce((s,g)=>s+g.a,0),need:out.reduce((s,g)=>s+g.need,0),L:out.reduce((s,g)=>s+g.pots.L,0),cost:out.reduce((s,g)=>s+g.pots.cost,0)};
  return{q,p,g:out,ded,tot}}
const pePotTxt=(x,q)=>[x.nb?$h`${x.nb} × ${fmt1(q.gL)} L`:'',x.ns?$h`${x.ns} × ${fmt1(q.pL)} L`:''].filter(Boolean).join(' + ')||'rien';
function renderPeint(){const el=$('#peintCard');if(!el||!S)return;const r=room(),R=peCalc(r),{q,p}=R;
  const num=(k,lab,v,step,suf,src='p')=>$h`<label class="f" style="margin:0">${lab}<input type="number" inputmode="decimal" step="${step}" min="0" data-pe="${src}.${k}" value="${esc(v)}"${suf?$h` aria-label="${esc(lab+' '+suf)}"`:''}></label>`;
  const rows=R.g.map(g=>$h`<div class="item"><div class="top" style="margin:0 0 4px"><strong style="flex:1">${g.h?$h`<span class="wchip"><i style="background:${g.h}"></i>${esc(g.nom)}</span>`:esc(g.nom)}</strong><strong>${fmtE(g.pots.cost)}</strong></div>
    <p class="small" style="margin:0">${g.plaf?$t('Plafond'):$h`Mur${g.walls.length>1?'s':''} ${g.walls.map(L).join(', ')}`} · ${fmtM2(g.a)} · ${g.c} couche${g.c>1?'s':''} à ${fmt1(g.rend)} m²/L · ${fmt1(g.Lnet)} L + ${fmt1(q.perte)} % de perte = <strong>${fmt1(g.need)} L</strong></p>
    <p class="small" style="margin:4px 0 0">À acheter : <strong>${pePotTxt(g.pots,q)}</strong> (${fmt1(g.pots.L)} L)</p></div>`).join('');
  const others=S.rooms.length>1?S.rooms.map(x=>({x,c:peCalc(x)})):[];
  el.innerHTML=$h`<h2>Peinture · ${esc(r.name)}</h2><p class="lead">Litres et budget tirés des cotes de la pièce : surfaces des murs moins les portes et fenêtres, couches, rendement et prix de ta peinture.</p>
  <div class="stat"><div><div class="small">Surface à peindre</div><div class="big">${fmtM2(R.tot.a)}</div></div><div><div class="small">Peinture nécessaire</div><div class="big">${fmt1(R.tot.need)} L</div></div><div><div class="small">Coût estimé</div><div class="big">${fmtE(R.tot.cost)}</div></div></div>
  <h3 style="margin:12px 0 6px">Ce que tu peins</h3>
  <div class="chips">${r.walls.map((w,i)=>{const on=!p.off.includes(i);return $h`<button class="chip${on?' on':''}" data-pewall="${i}" aria-pressed="${on}" title="${fmtM2(wallNet(r,i))} nets">${L(i)} · ${fmt1(wallNet(r,i))} m²</button>`}).join('')}<button class="chip${p.plafond?' on':''}" data-peplaf aria-pressed="${p.plafond}">Plafond · ${fmt1(roomM2(r))} m²</button></div>
  <p class="small" style="margin:6px 0 0">${R.ded>0?$h`Portes, fenêtres et porte-fenêtres déduites : ${fmtM2(R.ded)}. `:''}Hauteur sous plafond : ${fmt(+r.height||250)} cm.${painted(r)?$h` <label style="display:inline-flex;gap:6px;align-items:center"><input type="checkbox" data-pe="p.parCouleur"${p.parCouleur?' checked':''} style="width:18px;min-height:18px"> séparer par couleur essayée en 3D</label>`:''}</p>
  <div class="row" style="margin-top:10px">${num('couches',$t('Couches (murs)'),p.couches,1)}${p.plafond?num('plafC',$t('Couches (plafond)'),p.plafC,1):''}${num('perte',$t('Marge de perte (%)'),q.perte,1,'','q')}</div>
  <h3 style="margin:14px 0 6px">Ta peinture</h3>
  <div class="row">${num('rend',$t('Rendement (m²/L par couche)'),q.rend,.5,'','q')}${num('gL',$t('Grand pot (L)'),q.gL,.5,'','q')}${num('gP',$t('Prix grand pot (€)'),q.gP,1,'','q')}${num('pL',$t('Petit pot (L, 0 = aucun)'),q.pL,.5,'','q')}${num('pP',$t('Prix petit pot (€)'),q.pP,1,'','q')}</div>
  ${p.plafond?$h`<div class="row" style="margin-top:8px">${num('plafRend',$t('Rendement peinture plafond (m²/L)'),q.plafRend,.5,'','q')}${num('plafP',$t('Prix grand pot plafond (€, 0 = même prix)'),q.plafP,1,'','q')}</div>`:''}
  <p class="note">Le rendement est écrit sur le pot (souvent 8 à 12 m²/L pour un mat acrylique). Compte plutôt 3 couches pour passer du foncé au clair ou couvrir un rouge, et une sous-couche sur plâtre neuf. Les réglages de la peinture valent pour toutes les pièces.</p>
  <div style="margin-top:12px">${rows||$h`<div class="msg w">Rien à peindre : sélectionne au moins un mur ou le plafond.</div>`}</div>
  ${others.length?$h`<h3 style="margin:14px 0 6px">Toutes les pièces</h3><div class="scroll"><table><thead><tr><th>Pièce</th><th>Surface</th><th>Litres</th><th>Coût</th></tr></thead><tbody>${others.map(({x,c})=>$h`<tr${x.id===r.id?' style="font-weight:600"':''}><td>${esc(x.name)}</td><td>${fmtM2(c.tot.a)}</td><td>${fmt1(c.tot.need)} L</td><td>${fmtE(c.tot.cost)}</td></tr>`).join('')}<tr style="font-weight:600"><td>Total</td><td>${fmtM2(others.reduce((s,o)=>s+o.c.tot.a,0))}</td><td>${fmt1(others.reduce((s,o)=>s+o.c.tot.need,0))} L</td><td>${fmtE(others.reduce((s,o)=>s+o.c.tot.cost,0))}</td></tr></tbody></table></div><p class="note">Pots comptés pièce par pièce : si la même peinture sert à plusieurs pièces, un pot entamé peut finir la suivante.</p>`:''}
  <div class="bar"><button data-peshop${R.g.length?'':' disabled'}>Ajouter aux courses</button><button class="ghost" data-pecopy${R.g.length?'':' disabled'}>Copier l'estimation</button></div>`}
function peText(r){const R=peCalc(r),{q}=R;return[$h`Peinture · ${r.name}`,...R.g.map(g=>$h`${g.nom}${g.plaf?'':$h` (mur${g.walls.length>1?'s':''} ${g.walls.map(L).join(', ')})`} : ${fmtM2(g.a)}, ${g.c} couche${g.c>1?'s':''}, ${fmt1(g.need)} L avec ${fmt1(q.perte)} % de perte → ${pePotTxt(g.pots,q)}, ${fmtE(g.pots.cost)}`),
  $h`Total : ${fmtM2(R.tot.a)}, ${fmt1(R.tot.need)} L, ${fmtE(R.tot.cost)}`,$h`Rendement ${fmt1(q.rend)} m²/L par couche${R.ded>0?$h` ; portes et fenêtres déduites (${fmtM2(R.ded)})`:''}.`].join('\n')}
document.addEventListener('change',e=>{const el=e.target;if(!el.matches||!el.matches('[data-pe]')||!S)return;const r=room(),[src,k]=el.dataset.pe.split('.'),o=src==='q'?peProd():peRoom(r);
  o[k]=el.type==='checkbox'?el.checked:el.value===''?'':+el.value;src==='q'?peProd():peRoom(r);save();renderPeint()});
document.addEventListener('click',async e=>{const b=e.target.closest&&e.target.closest('[data-pewall],[data-peplaf],[data-peshop],[data-pecopy]');if(!b||!S)return;const r=room(),p=peRoom(r);
  if(b.dataset.pewall!=null){const i=+b.dataset.pewall;p.off=p.off.includes(i)?p.off.filter(x=>x!==i):[...p.off,i];save();renderPeint();return}
  if('peplaf' in b.dataset){p.plafond=!p.plafond;save();renderPeint();return}
  if('pecopy' in b.dataset){toast(await copy(peText(r))?$t('Estimation copiée.'):$t('Copie impossible sur ce navigateur.'));return}
  const R=peCalc(r),q=R.q,add=[];r.shop=r.shop||[];
  R.g.forEach(g=>{const[gL,gP,pL,pP]=g.price;[[g.pots.nb,gL,gP],[g.pots.ns,pL,pP]].forEach(([n,l,pr])=>{if(n>0)add.push({id:uid(),name:$h`Peinture ${g.plaf?'plafond':g.h?$h`murs ${cname(g.h)} (${g.h})`:'murs'} · pot ${fmt1(l)} L`,w:'',d:'',h:'',price:Math.round(pr*100)/100,qty:n,url:'',bought:false})})});
  if(!add.length)return;r.shop.push(...add);save();renderShop();toast($h`${add.length} ligne${add.length>1?'s':''} de peinture ajoutée${add.length>1?'s':''} aux courses`,()=>{r.shop=r.shop.filter(x=>!add.includes(x));save();renderShop()})});
window.__deco.peinture=()=>peCalc(room());window.__deco.pePots=pePots;
/* ---------- Revêtement de sol ----------
   Calcul local, sans IA : surface du plan (contour des murs), moins les meubles fixes cochés
   (cuisine, placard intégré, baignoire), plus une marge de chute selon la pose, arrondie au paquet entier.
   Réglages gardés par pièce dans r.sol. Sens de pose conseillé : dans la lumière de la plus grande fenêtre. */
const SOL_MAT={
  parquet:{n:'Parquet contrecollé',pack:1.8,price:40,m:{droite:8,diagonale:15,chevrons:18},u:'paquet',sub:'sous',w:14},
  stratifie:{n:'Stratifié',pack:2.2,price:15,m:{droite:7,diagonale:12,chevrons:15},u:'paquet',sub:'sous',w:19},
  vinyle:{n:'Vinyle clipsable (LVT)',pack:2.2,price:28,m:{droite:7,diagonale:12,chevrons:15},u:'paquet',sub:'',w:18},
  carrelage:{n:'Carrelage',pack:1.44,price:30,m:{droite:10,diagonale:15,chevrons:18},u:'carton',sub:'colle',w:60}};
const SOL_POSE={droite:'Droite (à l\'anglaise)',diagonale:'Diagonale (45°)',chevrons:'Chevrons / bâtons rompus'};
const solN=(v,d)=>{const n=+v;return v!==''&&v!=null&&Number.isFinite(n)&&n>=0?n:d};
function solState(r){if(!obj(r.sol))r.sol={};const s=r.sol;
  if(!Object.prototype.hasOwnProperty.call(SOL_MAT,s.mat))s.mat='parquet';if(!Object.prototype.hasOwnProperty.call(SOL_POSE,s.pose))s.pose='droite';
  ['pack','price','marge','plPrice','subPrice'].forEach(k=>{if(s[k]!==''&&!(Number.isFinite(+s[k])&&+s[k]>=0))s[k]=''});
  s.fixed=arr(s.fixed).filter(id=>typeof id==='string'&&r.items.some(it=>it.id===id));s.pl=s.pl!==false;return s}
function solCalc(r){const s=solState(r),M=SOL_MAT[s.mat],p=poly(r);
  const room=Math.abs(area(p))/1e4,fixedIt=r.items.filter(it=>s.fixed.includes(it.id)),fixed=fixedIt.reduce((a,it)=>a+Math.abs(area(corners(it)))/1e4,0);
  const net=Math.max(0,room-fixed),walls=r.walls.length;
  // marge de base selon matériau et pose ; petites pièces et murs en plus = plus de coupes
  const base=M.m[s.pose],small=net>0&&net<8?3:0,cplx=walls>4?2:0,auto=base+small+cplx,marge=s.marge===''?auto:+s.marge;
  const pack=solN(s.pack,M.pack)||M.pack,price=solN(s.price,M.price),need=net*(1+marge/100),packs=net?Math.ceil(need/pack-1e-9):0,bought=packs*pack;
  const mainCost=bought*price;
  // plinthes : périmètre moins les portes, barres de 2,40 m, 10 % de coupes
  const per=r.walls.reduce((a,w)=>a+(+w.len||0),0)/100,doors=r.ops.filter(o=>o.type==='porte'||o.type==='porte-fenetre').reduce((a,o)=>a+(+o.width||0),0)/100;
  const plLen=Math.max(0,per-doors),plBars=s.pl&&plLen?Math.ceil(plLen*1.1/2.4):0,plPrice=solN(s.plPrice,8),plCost=plBars*plPrice;
  // sous-couche (pose flottante) en rouleaux de 15 m², ou colle + joint pour le carrelage
  let sub=null;
  if(M.sub==='sous'&&net){const m2=net*1.05,rolls=Math.ceil(m2/15),pr=solN(s.subPrice,45);sub={name:'Sous-couche (rouleau de 15 m²)',qty:rolls,unit:pr,cost:rolls*pr,txt:$h`${rolls} rouleau${rolls>1?'x':''} de 15 m² (${m2.toFixed(1).replace('.',DEC)} m² avec les recouvrements)`}}
  if(M.sub==='colle'&&net){const kg=net*5,bags=Math.ceil(kg/25),pr=solN(s.subPrice,18),jb=Math.ceil(net*0.5/5);sub={name:'Mortier-colle (sac de 25 kg)',qty:bags,unit:pr,cost:bags*pr+jb*12,txt:$h`${bags} sac${bags>1?'s':''} de mortier-colle 25 kg (5 kg/m²) + ${jb} sac${jb>1?'s':''} de joint 5 kg (12 € l'un)`,joint:jb}}
  // sens de pose : perpendiculaire au mur de la plus grande fenêtre, sinon le long du mur le plus long
  const W=wallInfo(r),win=r.ops.filter(o=>(o.type==='fenetre'||o.type==='porte-fenetre')&&W[o.wall]).sort((a,b)=>(+b.width||0)-(+a.width||0))[0];
  let dirWall,dirAng,dirTxt;
  if(win){dirWall=win.wall;const w=W[dirWall];dirAng=Math.atan2(w.uy,w.ux)*180/Math.PI+90;dirTxt=$h`Lames dans le sens de la lumière : perpendiculaires au mur ${L(dirWall)} (${OPS[win.type][0].toLowerCase()} de ${fmt(+win.width||0)} cm), les joints se voient moins.`}
  else if(W.length){dirWall=W.reduce((b,w,i)=>w.len>W[b].len?i:b,0);const w=W[dirWall];dirAng=Math.atan2(w.uy,w.ux)*180/Math.PI;dirTxt=$h`Aucune fenêtre sur le plan : lames parallèles au mur le plus long (${L(dirWall)}, ${fmt(w.len)} cm), la pièce paraît plus grande.`}
  else{dirAng=0;dirTxt=''}
  const total=mainCost+plCost+(sub?sub.cost:0);
  return{s,M,room,fixed,fixedIt,net,base,small,cplx,auto,marge,pack,price,need,packs,bought,mainCost,per,doors,plLen,plBars,plPrice,plCost,sub,total,dirAng,dirTxt,open:gap(r)>1?gap(r):0}}
const sol2=n=>n.toLocaleString(LOC,{minimumFractionDigits:2,maximumFractionDigits:2}),solE=n=>n.toLocaleString(LOC,{maximumFractionDigits:0})+' €';
function solSVG(r,c){const p=poly(r);if(p.length<3)return'';const xs=p.map(q=>q[0]),ys=p.map(q=>q[1]),x0=Math.min(...xs)-20,y0=Math.min(...ys)-20,vw=Math.max(...xs)-x0+20,vh=Math.max(...ys)-y0+20;
  const tile=c.s.mat==='carrelage',pose=c.s.pose;let pat,rot=c.dirAng,pw,ph;
  if(pose==='chevrons'){pw=84;ph=14;rot=c.dirAng-90;let d='';for(let k=-4;k<=4;k++)d+=`M0 ${k*14}L42 ${k*14+42}L84 ${k*14}`;pat=`<path d="${d}M0 0V14M42 0V14M84 0V14" fill="none" stroke="#8a6a45" stroke-width="1.6"/>`}
  else if(tile){pw=ph=60;pat=`<path d="M0 0H60M0 0V60" stroke="#9a8f80" stroke-width="2" fill="none"/>`;rot=c.dirAng-90+(pose==='diagonale'?45:0)}
  else{const lw=c.M.w;pw=240;ph=lw*2;pat=`<path d="M0 0H240M0 ${lw}H240M0 0V${lw}M120 0V${lw}M60 ${lw}V${2*lw}M180 ${lw}V${2*lw}" stroke="#8a6a45" stroke-width="1.6" fill="none"/>`;rot=c.dirAng+(pose==='diagonale'?45:0)}
  const fill=tile?'#ece6dc':'#e3cba4',id='solPat';
  const fx=c.fixedIt.map(it=>`<polygon points="${corners(it).map(q=>q.join(',')).join(' ')}" fill="#fbfaf6" stroke="#9c4a26" stroke-width="2" stroke-dasharray="6 4"/>`).join('');
  return $h`<svg xmlns="http://www.w3.org/2000/svg" viewBox="${x0} ${y0} ${vw} ${vh}" style="width:100%;max-height:260px;aspect-ratio:${vw}/${vh}" role="img" aria-label="Aperçu de la pose ${esc(SOL_POSE[pose].toLowerCase())}"><defs><pattern id="${id}" width="${pw}" height="${ph}" patternUnits="userSpaceOnUse" patternTransform="rotate(${rot.toFixed(1)})"><rect width="${pw}" height="${ph}" fill="${fill}"/>${pat}</pattern></defs><polygon points="${p.map(q=>q.join(',')).join(' ')}" fill="url(#${id})" stroke="#1f2a2e" stroke-width="10" stroke-linejoin="miter"/>${fx}</svg>`}
function solResHTML(r){const c=solCalc(r),u=c.M.u,B=+S.profile.budget||0;
  if(!c.net)return $h`<div class="msg w">Saisis les murs de la pièce pour calculer la surface.</div>`;
  return $h`<div class="stat"><div><div class="small">Surface à couvrir</div><div class="big">${sol2(c.net)} m²</div></div><div><div class="small">${u==='carton'?$t('Cartons'):$t('Paquets')} à acheter</div><div class="big">${c.packs}</div></div><div><div class="small">Coût estimé</div><div class="big">${solE(c.total)}</div></div></div>
  <p class="small" style="margin:0 0 6px">Pièce ${sol2(c.room)} m²${c.fixed?$h` − meubles fixes ${sol2(c.fixed)} m²`:''} = <strong>${sol2(c.net)} m²</strong>. Marge de chute ${String(c.marge).replace('.',DEC)} %${c.s.marge===''?$h` (pose ${esc(SOL_POSE[c.s.pose].toLowerCase())} ${c.base} %${c.small?$h`, petite pièce +${c.small}`:''}${c.cplx?$h`, pièce à ${r.walls.length} murs +${c.cplx}`:''})`:$t(' (saisie)')} → ${sol2(c.need)} m², soit ${c.packs} ${u}${c.packs>1?'s':''} de ${sol2(c.pack)} m² = <strong>${sol2(c.bought)} m² achetés</strong>.</p>
  <div class="item" style="margin:8px 0"><div class="small"><strong>${esc(c.M.n)}</strong> : ${sol2(c.bought)} m² × ${sol2(c.price)} €/m² = <strong>${solE(c.mainCost)}</strong> (${solE(c.pack*c.price)} le ${u})</div>
  ${c.plBars?$h`<div class="small" style="margin-top:4px">Plinthes : ${sol2(c.plLen)} m (périmètre ${sol2(c.per)} m${c.doors?$h` − portes ${sol2(c.doors)} m`:''}) → ${c.plBars} barres de 2,40 m × ${solE(c.plPrice)} = <strong>${solE(c.plCost)}</strong></div>`:''}
  ${c.sub?$h`<div class="small" style="margin-top:4px">${esc(c.sub.txt)} = <strong>${solE(c.sub.cost)}</strong></div>`:''}</div>
  ${B?$h`<p class="small" style="margin:0">Soit ${Math.round(c.total/B*100)} % de ton budget de ${solE(B)}.</p>`:''}
  ${c.open?$h`<div class="msg w">Le contour des murs ne se ferme pas (écart de ${fmt(c.open)} cm) : la surface est approchée. Corrige les cotes dans « Pièce ».</div>`:''}
  ${c.s.pose!=='droite'&&c.s.mat==='stratifie'?$h`<div class="msg w">Le stratifié en chevrons demande des lames spéciales (gauches et droites) : vérifie la référence.</div>`:''}
  <p class="small" style="margin:8px 0 0">Garde 1 ${u} de plus pour les réparations si la référence risque de disparaître. Achète tout dans le même lot (même numéro de bain pour le carrelage).</p>`}
function renderSol(){const el=$('#solCard');if(!el||!S)return;const r=room(),c=solCalc(r),s=c.s,M=c.M;
  const fixedList=r.items.map(it=>$h`<label class="small" style="display:flex;gap:8px;align-items:center;min-height:36px"><input type="checkbox" data-solfix="${esc(it.id)}" ${s.fixed.includes(it.id)?'checked':''} style="width:20px;min-height:20px;flex:none">${esc(it.name||$t('Meuble'))} · ${fmt(+it.w||0)} × ${fmt(+it.d||0)} cm</label>`).join('');
  el.innerHTML=$h`<h2>Revêtement de sol · ${esc(r.name)}</h2><p class="lead">Surface prise sur le plan, marge de chute selon la pose, nombre de paquets entiers et coût. Les prix sont des valeurs moyennes : mets ceux de ton magasin.</p>
  <div class="row"><label class="f">Revêtement<select data-sol="mat">${Object.entries(SOL_MAT).map(([k,v])=>$h`<option value="${k}"${s.mat===k?' selected':''}>${esc(v.n)}</option>`).join('')}</select></label>
  <label class="f">Pose<select data-sol="pose">${Object.entries(SOL_POSE).map(([k,v])=>$h`<option value="${k}"${s.pose===k?' selected':''}>${esc(v)}</option>`).join('')}</select></label></div>
  <div class="row3"><label class="f">m² par ${M.u}<input type="number" inputmode="decimal" step="any" min="0" data-sol="pack" value="${esc(s.pack)}" placeholder="${String(M.pack).replace('.',DEC)}"></label>
  <label class="f">Prix (€/m²)<input type="number" inputmode="decimal" step="any" min="0" data-sol="price" value="${esc(s.price)}" placeholder="${M.price}"></label>
  <label class="f">Marge de chute (%)<input type="number" inputmode="decimal" step="any" min="0" max="50" data-sol="marge" value="${esc(s.marge)}" placeholder="${c.auto} (auto)"></label></div>
  <div class="row"><label class="small" style="display:flex;gap:8px;align-items:center;min-height:40px"><input type="checkbox" data-solpl ${s.pl?'checked':''} style="width:20px;min-height:20px;flex:none">Plinthes</label>
  ${s.pl?$h`<label class="f">Prix d'une barre de 2,40 m (€)<input type="number" inputmode="decimal" step="any" min="0" data-sol="plPrice" value="${esc(s.plPrice)}" placeholder="8"></label>`:''}
  ${M.sub?$h`<label class="f">${M.sub==='sous'?$t('Prix d\'un rouleau de sous-couche 15 m² (€)'):$t('Prix d\'un sac de colle 25 kg (€)')}<input type="number" inputmode="decimal" step="any" min="0" data-sol="subPrice" value="${esc(s.subPrice)}" placeholder="${M.sub==='sous'?45:18}"></label>`:''}</div>
  <div class="sheet" style="margin:6px 0 4px">${solSVG(r,c)}</div>${c.dirTxt?$h`<p class="small" style="margin:0 0 10px">${esc(c.dirTxt)}</p>`:''}
  <div id="solRes">${solResHTML(r)}</div>
  ${r.items.length?$h`<details style="margin-top:10px"><summary class="small" style="cursor:pointer;min-height:36px">Meubles fixes à déduire (${s.fixed.length}) : cuisine, placard intégré, baignoire…</summary><p class="small" style="margin:6px 0">On ne pose pas sous un meuble fixé au mur ou au sol ; les meubles posés (lit, commode) restent dans la surface.</p>${fixedList}</details>`:''}
  <div class="bar"><button class="pri" data-solshop>Ajouter aux courses</button><button data-solcopy>Copier le calcul</button></div>`}
function solText(r){const c=solCalc(r),u=c.M.u;return[$h`Revêtement de sol · ${r.name}`,$h`${c.M.n}, pose ${SOL_POSE[c.s.pose].toLowerCase()}`,$h`Surface : ${sol2(c.room)} m²${c.fixed?$h` − ${sol2(c.fixed)} m² de meubles fixes`:''} = ${sol2(c.net)} m²`,$h`Marge de chute : ${c.marge} % → ${sol2(c.need)} m²`,$h`${c.packs} ${u}${c.packs>1?'s':''} de ${sol2(c.pack)} m² (${sol2(c.bought)} m²) × ${sol2(c.price)} €/m² = ${solE(c.mainCost)}`,c.plBars?$h`Plinthes : ${c.plBars} barres de 2,40 m (${sol2(c.plLen)} m) = ${solE(c.plCost)}`:'',c.sub?$h`${c.sub.txt} = ${solE(c.sub.cost)}`:'',$h`Total estimé : ${solE(c.total)}`,c.dirTxt].filter(Boolean).join('\n')}
document.addEventListener('input',e=>{const el=e.target;if(!el.matches||!S||!el.matches('#solCard input[data-sol]'))return;const r=room(),s=solState(r),v=el.value;s[el.dataset.sol]=v===''?'':(Number.isFinite(+v)&&+v>=0?+v:'');save();const o=$('#solRes');if(o)o.innerHTML=solResHTML(r)});
document.addEventListener('change',e=>{const el=e.target;if(!el.matches||!S||!el.closest('#solCard'))return;const r=room(),s=solState(r);
  if(el.matches('select[data-sol]')){s[el.dataset.sol]=el.value;if(el.dataset.sol==='mat'){s.pack='';s.price='';s.subPrice=''}save();renderSol();return}
  if(el.matches('[data-solfix]')){const id=el.dataset.solfix;s.fixed=s.fixed.filter(x=>x!==id);if(el.checked)s.fixed.push(id);save();renderSol();return}
  if(el.matches('[data-solpl]')){s.pl=el.checked;save();renderSol()}});
document.addEventListener('click',async e=>{const b=e.target.closest&&e.target.closest('[data-solshop],[data-solcopy]');if(!b||!S)return;const r=room(),c=solCalc(r);
  if('solcopy' in b.dataset){toast(await copy(solText(r))?$t('Calcul copié.'):$t('Copie impossible sur ce navigateur.'));return}
  if(!c.packs){toast($t('Saisis d\'abord les murs de la pièce.'));return}
  r.shop=r.shop||[];const add=[{name:$h`${c.M.n} · ${c.packs} ${c.M.u}s de ${sol2(c.pack)} m² (pose ${SOL_POSE[c.s.pose].toLowerCase()})`,price:Math.round(c.pack*c.price*100)/100,qty:c.packs}];
  if(c.plBars)add.push({name:'Plinthes 2,40 m',price:c.plPrice,qty:c.plBars});
  if(c.sub){add.push({name:c.sub.name,price:c.sub.unit,qty:c.sub.qty});if(c.sub.joint)add.push({name:'Joint carrelage (sac de 5 kg)',price:12,qty:c.sub.joint})}
  const ids=add.map(x=>{const o={id:uid(),name:x.name,w:'',d:'',h:'',price:x.price,qty:x.qty,url:'',bought:false};r.shop.push(o);return o.id});
  save();renderShop();toast($h`${add.length} article${add.length>1?'s':''} ajouté${add.length>1?'s':''} aux courses`,()=>{r.shop=r.shop.filter(o=>!ids.includes(o.id));save();renderShop()})});
window.__deco.sol=()=>solCalc(room());window.__deco.solText=()=>solText(room());
/* ---------- Tableaux et étagères ----------
   Composition de cadres et d'étagères sur un mur, vue de face depuis l'intérieur de la pièce :
   hauteur du centre (145 cm par défaut), alignement sur un meuble, espacements, grille, et cotes
   à reporter au mur (depuis les coins et le sol) avec les points de perçage. Calcul local, sans IA.
   Gardé par pièce dans r.art ; x se compte depuis le coin de gauche quand on regarde le mur. */
const ART_PRE=[['cadre',21,30,'Cadre A4'],['cadre',30,40],['cadre',40,50],['cadre',50,70],['cadre',61,91,'Affiche'],['cadre',70,100],['etagere',60,3,'',20],['etagere',80,3,'',20],['etagere',120,3,'',25]];
const ART_TPL={
  trio:['Trio en ligne',{cols:0,al:'centre',gx:8,gy:8,els:[[40,50],[40,50],[40,50]]}],
  duo:['Duo vertical',{cols:1,al:'centre',gx:6,gy:6,els:[[50,40],[50,40]]}],
  g22:['Grille 2 × 2',{cols:2,al:'centre',gx:6,gy:6,els:Array(4).fill([40,50])}],
  g33:['Grille 3 × 3',{cols:3,al:'centre',gx:5,gy:5,els:Array(9).fill([30,40])}],
  mix:['Grand au centre',{cols:0,al:'centre',gx:8,gy:8,els:[[30,40],[50,70],[30,40]]}],
  bas:['Ligne alignée en bas',{cols:0,al:'bas',gx:8,gy:8,els:[[30,40],[40,50],[21,30],[40,50]]}],
  etag:['3 étagères',{cols:1,al:'centre',gx:6,gy:35,els:Array(3).fill(['etagere',80,3,20])}]};
const ART_MUR={inconnu:['Je ne sais pas','Tape le mur du poing : un son creux veut dire placo ou brique creuse, un son plein et dur veut dire béton ou pierre. Dans le doute, perce d\'abord un petit trou de 4 mm : poussière blanche = placo, rouge = brique, grise et dure = béton.'],
  placo:['Placo (BA13)','Placo : chevilles métalliques à expansion (type Molly) de 8 mm pour les cadres de plus de 2 kg, un crochet X à clou fin suffit en dessous. Pour une étagère chargée, vise les montants métalliques (souvent tous les 60 cm) ou prends des chevilles à bascule, et respecte la charge indiquée sur l\'emballage.'],
  beton:['Béton ou pierre','Béton : perceuse à percussion et foret béton. Cheville nylon de 6 mm et vis de 4 mm pour un cadre, 8 mm et vis de 5 mm pour une étagère.'],
  brique:['Brique creuse','Brique creuse : perce sans percussion pour ne pas casser les alvéoles. Chevilles longues à expansion pour les cadres ; pour une étagère chargée, scellement chimique avec tamis.'],
  bois:['Bois ou lambris','Bois : vis à bois directement, avant-trou de 2 à 3 mm pour ne pas fendre. Sur un lambris fin, cherche les tasseaux derrière.']};
const ART_SHOW={xEl:null};
function artEl(x){const k=x[0]==='etagere'?'etagere':'cadre',o=typeof x[0]==='number'?{k:'cadre',w:x[0],h:x[1]}:{k,w:x[1],h:x[2],...(k==='etagere'?{d:x[3]||x[4]||20}:{})};return{id:uid(),n:'',...o}}
function artNum(v,d,lo,hi){const n=+v;return Number.isFinite(n)&&v!==''&&v!=null?Math.max(lo,Math.min(hi,n)):d}
/* meubles contre un mur, vus de face : bords gauche et droit et hauteur */
function artFurn(r,wi){const W=wallInfo(r),w=W[wi];if(!w||!w.len)return[];
  return r.items.filter(it=>!it.prop&&+it.w>0&&+it.d>0).map(it=>{const c=corners(it),s=c.map(([x,y])=>(x-w.A[0])*w.ux+(y-w.A[1])*w.uy),nn=c.map(([x,y])=>(x-w.A[0])*w.nx+(y-w.A[1])*w.ny);
    const a=Math.max(0,Math.min(...s)),b=Math.min(w.len,Math.max(...s)),dist=Math.min(...nn);if(dist>25||b-a<5)return null;
    return{it,x0:w.sg>0?a:w.len-b,x1:w.sg>0?b:w.len-a,top:+it.h||0,dist}}).filter(Boolean).sort((p,q)=>p.x0-q.x0)}
function artOps(r,wi){const W=wallInfo(r),w=W[wi];if(!w)return[];return r.ops.filter(o=>o.wall===wi).map(o=>{const t=OPS[o.type],a=+o.offset||0,b=a+(+o.width||t[1]),sl=o.sill===''||o.sill==null?t[3]:+o.sill||0;
  return{o,t:o.type,name:t[0],x0:w.sg>0?a:w.len-b,x1:w.sg>0?b:w.len-a,y0:sl,y1:sl+(+o.height||t[2])}})}
function artDefault(r){const W=wallInfo(r);let wi=-1,fid='';
  const big=r.items.filter(it=>!it.test&&!it.prop&&/lit\b|canap|sofa|commode|buffet|console|bureau|enfilade|banc/i.test($fr(it.name))).sort((a,b)=>(+b.w||0)-(+a.w||0));
  for(const it of big){const nw=nearWall(r,it);if(nw&&nw.d<=25){wi=nw.i;fid=it.id;break}}
  if(wi<0){let best=-1;W.forEach((w,i)=>{const free=w.len-r.ops.filter(o=>o.wall===i&&o.type!=='prise').reduce((s,o)=>s+(+o.width||0),0);if(free>best){best=free;wi=i}})}
  return{wall:Math.max(0,wi),ax:fid?'meuble':'centre',fid,off:30,vr:'centre',eye:145,above:20,floor:100,cols:0,al:'centre',gx:8,gy:8,hook:3,mur:'inconnu',els:ART_TPL.trio[1].els.map(artEl)}}
function artOf(r){if(!obj(r.art))r.art=artDefault(r);const a=r.art,n=r.walls.length;
  a.wall=Number.isInteger(a.wall)&&a.wall>=0&&a.wall<n?a.wall:0;
  if(!['centre','meuble','coin'].includes(a.ax))a.ax='centre';if(!['centre','meuble','sol'].includes(a.vr))a.vr='centre';if(!['centre','haut','bas'].includes(a.al))a.al='centre';if(!ART_MUR[a.mur])a.mur='inconnu';
  a.fid=typeof a.fid==='string'?a.fid:'';a.off=artNum(a.off,30,-500,5000);a.eye=artNum(a.eye,145,20,400);a.above=artNum(a.above,20,0,200);a.floor=artNum(a.floor,100,0,400);
  a.cols=Math.round(artNum(a.cols,0,0,12));a.gx=artNum(a.gx,8,0,200);a.gy=artNum(a.gy,8,0,200);a.hook=artNum(a.hook,3,0,30);
  a.els=arr(a.els).filter(obj).slice(0,40).map(e=>({id:typeof e.id==='string'&&e.id?e.id:uid(),k:e.k==='etagere'?'etagere':'cadre',n:typeof e.n==='string'?e.n.slice(0,60):'',
    w:artNum(e.w,40,1,600),h:artNum(e.h,e.k==='etagere'?3:50,.5,400),...(e.k==='etagere'?{d:artNum(e.d,20,5,80)}:{})}));
  return a}
const artName=(e,i)=>e.n||(e.k==='etagere'?$h`Étagère ${fmt(e.w)} cm`:$h`Cadre ${fmt(e.w)} × ${fmt(e.h)}`);
function artCorners(r,wi){const n=r.walls.length,W=wallInfo(r),w=W[wi],A=wi+1,B=(wi+1)%n+1;return w&&w.sg<0?[B,A]:[A,B]}
/* calcul de la composition : position de chaque élément, points de perçage, alertes */
function artLayout(r){const a=artOf(r),W=wallInfo(r),w=W[a.wall],len=w?w.len:0,H=+r.height||250,E=a.els,n=E.length,c=a.cols?Math.min(a.cols,Math.max(1,n)):Math.max(1,n),rows=Math.ceil(n/c)||0;
  const colW=Array(c).fill(0),rowH=Array(rows).fill(0);E.forEach((e,i)=>{colW[i%c]=Math.max(colW[i%c],e.w);rowH[Math.floor(i/c)]=Math.max(rowH[Math.floor(i/c)],e.h)});
  const TW=n?colW.reduce((s,v)=>s+v,0)+a.gx*(c-1):0,TH=n?rowH.reduce((s,v)=>s+v,0)+a.gy*(rows-1):0;
  const F=artFurn(r,a.wall),f=F.find(x=>x.it.id===a.fid)||null,iss=[];
  let cx=len/2;if(a.ax==='meuble'){if(f)cx=(f.x0+f.x1)/2;else iss.push({l:'w',t:$t('Le meuble choisi n\'est plus contre ce mur : composition centrée sur le mur.')})}else if(a.ax==='coin')cx=a.off+TW/2;
  cx=Math.round(cx*2)/2;const fv=f||F.filter(x=>cx-TW/2<x.x1&&cx+TW/2>x.x0).sort((p,q)=>q.top-p.top)[0];
  let y0=a.eye-TH/2;if(a.vr==='sol')y0=a.floor;else if(a.vr==='meuble'){if(fv)y0=fv.top+a.above;else iss.push({l:'w',t:$t('Aucun meuble sous la composition : centre placé à hauteur des yeux.')})}
  y0=Math.round(y0*2)/2;const x0=cx-TW/2,y1=y0+TH;
  const L0=E.map((e,i)=>{const j=i%c,k=Math.floor(i/c),cl=x0+colW.slice(0,j).reduce((s,v)=>s+v,0)+a.gx*j,ct=y1-rowH.slice(0,k).reduce((s,v)=>s+v,0)-a.gy*k,
    ex=cl+(colW[j]-e.w)/2,top=a.al==='haut'?ct:a.al==='bas'?ct-rowH[k]+e.h:ct-(rowH[k]-e.h)/2,p={e,i,x0:ex,x1:ex+e.w,y0:top-e.h,y1:top,pts:[]};
    if(e.k==='cadre'){const hy=top-Math.min(a.hook,e.h/2);if(e.w>=60)p.pts.push({x:ex+e.w/4,y:hy},{x:ex+e.w*3/4,y:hy});else p.pts.push({x:ex+e.w/2,y:hy})}
    else{const ins=Math.min(15,Math.round(e.w*.12)),m=Math.max(2,Math.ceil((e.w-2*ins)/70)+1);for(let q=0;q<m;q++)p.pts.push({x:ex+ins+(e.w-2*ins)*q/(m-1),y:top-e.h,sup:true})}
    p.pts.forEach(q=>{q.x=Math.round(q.x*2)/2;q.y=Math.round(q.y*2)/2});return p});
  const O=artOps(r,a.wall),nm=p=>`${p.i+1}${p.e.n?$h` (${p.e.n})`:''}`,ov=(p,q)=>p.x0<q.x1-.5&&p.x1>q.x0+.5&&p.y0<q.y1-.5&&p.y1>q.y0+.5;
  if(n){if(x0<-.5||x0+TW>len+.5)iss.push({l:'e',t:$h`La composition dépasse du mur de ${fmt(Math.max(-x0,x0+TW-len))} cm : réduis les espacements, change de disposition ou décale-la.`});
    if(y1>H+.5)iss.push({l:'e',t:$h`Le haut de la composition passe au-dessus du plafond (${fmt(y1)} cm pour ${fmt(H)} cm sous plafond).`});else if(y1>H-15)iss.push({l:'w',t:$h`Seulement ${fmt(H-y1)} cm sous le plafond : la composition paraît écrasée, laisse au moins 15 à 20 cm.`});
    if(y0<-.5)iss.push({l:'e',t:$t('Le bas de la composition passe sous le sol : remonte-la.')})}
  L0.forEach(p=>{O.forEach(o=>{if(o.t==='prise'){p.pts.forEach((q,qi)=>{const mx=(o.x0+o.x1)/2;if(Math.abs(q.x-mx)<10&&q.y>o.y0)iss.push({l:'w',t:$h`Perçage ${artPtNo(L0,p,qi)} à la verticale de la prise (${fmt(Math.abs(q.x-mx))} cm de côté) : un câble y monte souvent. Décale de 10 cm ou passe un détecteur de câbles.`})});return}
      if(o.t==='radiateur'){if(p.x0<o.x1&&p.x1>o.x0&&p.y0<o.y1+30)iss.push({l:'w',t:$h`${p.e.k==='etagere'?$t('Étagère'):$t('Cadre')} ${nm(p)} juste au-dessus du radiateur : ${p.e.k==='etagere'?$t('la chaleur fait travailler le bois et abîme ce qui est posé dessus'):$t('la chaleur fait gondoler papier et toiles')}. Garde 30 cm au-dessus ou choisis un autre emplacement.`});return}
      if(ov(p,o))iss.push({l:'e',t:$h`${p.e.k==='etagere'?$t('Étagère'):$t('Cadre')} ${nm(p)} empiète sur ${o.t==='porte'?$t('la porte'):o.t==='fenetre'?$t('la fenêtre'):$t('la porte-fenêtre')}.`})});
    F.forEach(x=>{if(p.x0<x.x1-.5&&p.x1>x.x0+.5&&p.y0<x.top-.5)iss.push({l:x.top>=150?'e':'w',t:$h`${p.e.k==='etagere'?$t('Étagère'):$t('Cadre')} ${nm(p)} descend derrière ${x.it.name||$t('un meuble')} (haut du meuble à ${fmt(x.top)} cm) : remonte la composition ou vérifie la hauteur du meuble.`})});
    if(p.x0<-.5||p.x1>len+.5||p.y1>H+.5||p.y0<-.5)return;
    if(p.e.k==='etagere'&&F.some(x=>/lit\b/i.test($fr(x.it.name))&&p.x0<x.x1&&p.x1>x.x0))iss.push({l:'i',t:$h`Étagère ${p.i+1} au-dessus du lit : vis dans le dur ou dans un montant, et rien de lourd ni de cassant dessus.`});
    p.pts.forEach((q,qi)=>{if(q.y>H-20)iss.push({l:'w',t:$h`Perçage ${artPtNo(L0,p,qi)} à moins de 20 cm du plafond, une zone où passent souvent des câbles : vérifie au détecteur.`});else if(q.x<15||q.x>len-15)iss.push({l:'i',t:$h`Perçage ${artPtNo(L0,p,qi)} à moins de 15 cm d'un angle : des câbles longent souvent les angles, vérifie au détecteur.`})})});
  /* proportions et hauteur au-dessus du meuble */
  const under=F.filter(x=>x0<x.x1&&x0+TW>x.x0&&x.top<y0+.5);let gapUnder=null,ref=f;
  if(under.length){const t=Math.max(...under.map(x=>x.top));gapUnder=y0-t;if(!ref)ref=under.find(x=>x.top===t)}
  if(n&&ref&&(a.ax==='meuble'||under.includes(ref))){const fw=ref.x1-ref.x0,k=TW/fw,id=Math.round(fw*2/3);
    if(k>1.02)iss.push({l:'w',t:$h`Composition plus large que « ${ref.it.name||$t('Meuble')} » (${fmt(TW)} cm pour ${fmt(fw)} cm) : vise environ ${fmt(id)} cm, les deux tiers du meuble.`});
    else if(k<.5)iss.push({l:'i',t:$h`Composition étroite par rapport à « ${ref.it.name||$t('Meuble')} » (${Math.round(k*100)} % de sa largeur) : vise environ ${fmt(id)} cm, ajoute un cadre ou espace-les davantage.`});
    else if(k>.8)iss.push({l:'i',t:$h`Composition presque aussi large que « ${ref.it.name||$t('Meuble')} » (${Math.round(k*100)} %) : ça marche, mais les deux tiers (environ ${fmt(id)} cm) laissent respirer l'ensemble.`});
    else iss.push({l:'k',t:$h`Bonne proportion : ${Math.round(k*100)} % de la largeur de « ${ref.it.name||$t('Meuble')} » (idéal entre 50 et 80 %).`})}
  if(n&&gapUnder!=null&&E.some(e=>e.k==='cadre')){if(gapUnder<15&&gapUnder>=0)iss.push({l:'w',t:$h`Seulement ${fmt(gapUnder)} cm entre le meuble et le bas des cadres : laisse 15 à 25 cm pour poser une lampe ou un objet.`});
    else if(gapUnder>40)iss.push({l:'i',t:$h`${fmt(gapUnder)} cm entre le meuble et le bas des cadres : la composition « flotte ». Pour la lier au meuble, choisis « Au-dessus du meuble » avec 20 cm.`})}
  if(n&&a.vr==='centre'&&(a.eye<135||a.eye>160)&&!under.length)iss.push({l:'i',t:$h`Centre à ${fmt(a.eye)} cm : on accroche en général entre 140 et 155 cm du sol, le niveau des yeux debout.`});
  return{a,w,len,H,E:L0,x0,y0,TW,TH,cx,F,O,f,iss,corners:artCorners(r,a.wall)}}
function artPtNo(L0,p,qi){let k=0;for(const x of L0){if(x===p)return k+qi+1;k+=x.pts.length}return qi+1}
/* vue de face du mur, à l'échelle, en cm */
function artSVG(r,X,opt={}){const{len,H,a}=X,fs=Math.max(len,H)/34,pad=fs*4.4,lw=Math.max(len,H)/500,Y=v=>H-v,col=wallColor(r,a.wall);
  const tx=(x,y,t,o={})=>$h`<text x="${x}" y="${y}" font-size="${fs}" font-family="Inter,system-ui,sans-serif" fill="${o.f||'#3a3d40'}" text-anchor="${o.a||'middle'}"${o.b?' font-weight="600"':''}>${esc(t)}</text>`;
  const hc=(xa,xb,y,t,up)=>xb-xa<.5?'':$h`<g stroke="#2f5bea" stroke-width="${lw}"><line x1="${xa}" y1="${y}" x2="${xb}" y2="${y}"/><line x1="${xa}" y1="${y-fs*.4}" x2="${xa}" y2="${y+fs*.4}"/><line x1="${xb}" y1="${y-fs*.4}" x2="${xb}" y2="${y+fs*.4}"/></g>${tx((xa+xb)/2,up?y-fs*.35:y+fs*1.05,t,{f:'#2f5bea',b:1})}`;
  const vc=(x,ya,yb,t)=>yb-ya<.5?'':$h`<g stroke="#2f5bea" stroke-width="${lw}"><line x1="${x}" y1="${Y(ya)}" x2="${x}" y2="${Y(yb)}"/><line x1="${x-fs*.4}" y1="${Y(ya)}" x2="${x+fs*.4}" y2="${Y(ya)}"/><line x1="${x-fs*.4}" y1="${Y(yb)}" x2="${x+fs*.4}" y2="${Y(yb)}"/></g><text x="${x-fs*.35}" y="${Y((ya+yb)/2)}" font-size="${fs}" font-family="Inter,system-ui,sans-serif" fill="#2f5bea" font-weight="600" text-anchor="middle" transform="rotate(-90 ${x-fs*.35} ${Y((ya+yb)/2)})">${esc(t)}</text>`;
  let s=`<rect x="0" y="0" width="${len}" height="${H}" fill="${col}" stroke="#1f2a2e" stroke-width="${lw*2}"/>`;
  X.O.forEach(o=>{const c=o.t==='porte'?'#d9c3a0':o.t==='radiateur'?'#ffffff':o.t==='prise'?'#ffffff':'#bcd6ee';s+=`<rect x="${o.x0}" y="${Y(o.y1)}" width="${o.x1-o.x0}" height="${o.y1-o.y0}" fill="${c}" stroke="#5f6a6c" stroke-width="${lw}"${o.t==='radiateur'?$h` stroke-dasharray="${lw*4} ${lw*3}"`:''}/>`;if(o.t!=='prise'&&o.x1-o.x0>fs*3)s+=tx((o.x0+o.x1)/2,Y((o.y0+o.y1)/2)+fs*.35,o.name,{f:'#5f6a6c'})});
  X.F.forEach(x=>{s+=`<rect x="${x.x0}" y="${Y(x.top)}" width="${x.x1-x.x0}" height="${x.top}" fill="#c49a63" fill-opacity=".55" stroke="#7d6748" stroke-width="${lw}"/>`;if(x.x1-x.x0>fs*3&&x.top>fs*1.4)s+=tx((x.x0+x.x1)/2,Y(x.top/2)+fs*.35,x.it.name||$t('Meuble'),{f:'#4a3a26'})});
  s+=`<line x1="${-pad*.2}" y1="${H}" x2="${len+pad*.2}" y2="${H}" stroke="#1f2a2e" stroke-width="${lw*3}"/>`;
  let g='',no=0;const pal=(S.profile.palette||[]).filter(isHex),pc=i=>pal.length?pal[(i+1)%pal.length]:'#d8c8ac';
  X.E.forEach(p=>{const e=p.e,w=e.w,h=e.h;if(e.k==='etagere')g+=`<rect x="${p.x0}" y="${Y(p.y1)}" width="${w}" height="${Math.max(h,lw*3)}" fill="#a07a4f" stroke="#4a3a26" stroke-width="${lw}"/>`;
    else{const m=Math.min(w,h)*.12;g+=`<rect x="${p.x0}" y="${Y(p.y1)}" width="${w}" height="${h}" fill="#2b2b2b"/><rect x="${p.x0+m*.35}" y="${Y(p.y1)+m*.35}" width="${w-m*.7}" height="${h-m*.7}" fill="#fbfaf7"/><rect x="${p.x0+m}" y="${Y(p.y1)+m}" width="${Math.max(0,w-2*m)}" height="${Math.max(0,h-2*m)}" fill="${pc(p.i)}" fill-opacity=".85"/>`}
    const big=Math.min(fs*1.1,Math.max(w,h*3)/3);g+=$h`<circle cx="${(p.x0+p.x1)/2}" cy="${e.k==='etagere'?Y(p.y1)-big*1.1:Y((p.y0+p.y1)/2)}" r="${big*.75}" fill="#1f2a2e"/><text x="${(p.x0+p.x1)/2}" y="${e.k==='etagere'?Y(p.y1)-big*1.1:Y((p.y0+p.y1)/2)}" font-size="${big}" font-family="Inter,system-ui,sans-serif" font-weight="700" fill="#fff" text-anchor="middle" dominant-baseline="central">${p.i+1}</text>`;
    p.pts.forEach(q=>{no++;const k=fs*.45;g+=`<g stroke="#c0392b" stroke-width="${lw*2.2}"><line x1="${q.x-k}" y1="${Y(q.y)-k}" x2="${q.x+k}" y2="${Y(q.y)+k}"/><line x1="${q.x-k}" y1="${Y(q.y)+k}" x2="${q.x+k}" y2="${Y(q.y)-k}"/></g>`})});
  if(X.E.length){const xa=X.x0,xb=X.x0+X.TW,yt=X.y0+X.TH,ym=X.y0+X.TH/2,cy=-pad*.45;
    g+=`<rect x="${xa}" y="${Y(yt)}" width="${X.TW}" height="${X.TH}" fill="transparent" stroke="#2f5bea" stroke-width="${lw}" stroke-dasharray="${lw*5} ${lw*4}"/>`;
    s+=hc(0,Math.max(0,xa),cy,`${fmt(xa)}`,true)+hc(xa,xb,cy,`${fmt(X.TW)}`,true)+hc(Math.min(len,xb),len,cy,`${fmt(len-xb)}`,true);
    const vx=Math.min(len+pad*.55,Math.max(xb+fs*1.8,0));s+=`<line x1="${xb}" y1="${Y(ym)}" x2="${vx}" y2="${Y(ym)}" stroke="#2f5bea" stroke-width="${lw}" stroke-dasharray="${lw*3} ${lw*3}"/>`+vc(vx,0,ym,$h`centre ${fmt(ym)}`);
    const vx2=Math.max(-pad*.55,Math.min(xa-fs*1.8,len));s+=vc(vx2,0,X.y0,$h`bas ${fmt(X.y0)}`)+`<line x1="${vx2}" y1="${Y(X.y0)}" x2="${xa}" y2="${Y(X.y0)}" stroke="#2f5bea" stroke-width="${lw}" stroke-dasharray="${lw*3} ${lw*3}"/>`}
  const[cl,cr]=X.corners;s+=tx(0,H+fs*1.6,$h`coin ${cl}`,{a:'start'})+tx(len,H+fs*1.6,$h`coin ${cr}`,{a:'end'})+tx(len/2,H+fs*1.6,$h`Mur ${L(a.wall)} · ${fmt(len)} × ${fmt(H)} cm`,{b:1});
  const vb=[-pad,-pad,len+2*pad,H+pad*1.6+fs*.6];
  return $h`<svg xmlns="http://www.w3.org/2000/svg" viewBox="${vb.join(' ')}"${opt.px?$h` width="${opt.px}" height="${Math.round(opt.px*vb[3]/vb[2])}"`:''} style="display:block;width:100%;height:auto;touch-action:none;background:#fff;border-radius:10px" role="img" aria-label="Mur ${L(a.wall)} vu de face avec la composition">${opt.px?`<rect x="${vb[0]}" y="${vb[1]}" width="${vb[2]}" height="${vb[3]}" fill="#fff"/>`:''}${s}<g data-artg="1" style="cursor:grab">${g}</g></svg>`}
/* cotes à reporter, en texte */
function artCotes(X){const[cl,cr]=X.corners,{len}=X;let no=0;return X.E.map(p=>{const e=p.e,lines=[$h`${p.i+1}. ${artName(e,p.i)}${e.k==='etagere'?$h` (profondeur ${fmt(e.d||20)} cm)`:''}`,
  $h`   Bord gauche à ${fmt(p.x0)} cm du coin ${cl}, bord droit à ${fmt(len-p.x1)} cm du coin ${cr}.`,$h`   ${e.k==='etagere'?$t('Dessus'):$t('Haut')} à ${fmt(p.y1)} cm du sol, ${e.k==='etagere'?'dessous':'bas'} à ${fmt(p.y0)} cm.`];
  p.pts.forEach(q=>{no++;lines.push($h`   Perçage ${no}${q.sup?$t(' (haut de l\'équerre)'):$t(' (crochet)')} : à ${fmt(q.x)} cm du coin ${cl}, à ${fmt(q.y)} cm du sol.`)});return lines.join('\n')}).join('\n')}
function artText(r){const X=artLayout(r),a=X.a;return $h`Composition murale · ${r.name} · mur ${L(a.wall)}${r.walls[a.wall].label?$h` (${r.walls[a.wall].label})`:''}
Mesures prises face au mur, depuis l'intérieur de la pièce : coin ${X.corners[0]} à gauche, coin ${X.corners[1]} à droite.
Ensemble : ${fmt(X.TW)} × ${fmt(X.TH)} cm, centre à ${fmt(X.y0+X.TH/2)} cm du sol, bord gauche à ${fmt(X.x0)} cm du coin ${X.corners[0]}.

${artCotes(X)}

Mesure toujours depuis le sol fini (sans plinthe ni tapis) et trace au crayon avec un niveau. ${a.hook?$h`Crochets : ${fmt(a.hook)} cm sous le haut des cadres (ficelle tendue).`:''}
${ART_MUR[a.mur][1]}`}
function artWallOpts(r,a){return r.walls.map((w,i)=>$h`<option value="${i}"${a.wall===i?' selected':''}>Mur ${L(i)}${w.label?' · '+esc(w.label):''} · ${fmt(+w.len||0)} cm</option>`).join('')}
function renderArt(){const el=$('#artCard');if(!el||!S)return;const r=room();if(!r.walls[0])return;const X=artLayout(r),a=X.a,inp=(k,v,lab,ph='')=>$h`<label class="f" style="margin:0">${lab}<input type="number" inputmode="decimal" data-art="${k}" value="${esc(v)}"${ph?$h` placeholder="${ph}"`:''}></label>`;
  const furnOpts=X.F.map(x=>$h`<option value="m:${esc(x.it.id)}"${a.ax==='meuble'&&a.fid===x.it.id?' selected':''}>Centré sur ${esc(x.it.name||$t('Meuble'))} (${fmt(x.x1-x.x0)} cm)</option>`).join('');
  const nPts=X.E.reduce((s,p)=>s+p.pts.length,0),ic={e:'w',w:'w',k:'k'};
  el.innerHTML=$h`<h3>Tableaux et étagères</h3><p class="lead">Compose un mur de cadres ou d'étagères : l'app calcule la hauteur, les espacements et les cotes à reporter au mètre ruban, depuis les coins et le sol, avec chaque point de perçage.</p>
  <label class="f">Mur<select data-art="wall">${artWallOpts(r,a)}</select></label>
  <p class="small" style="margin:8px 0 4px">Modèles de composition :</p><div class="chips">${Object.entries(ART_TPL).map(([k,v])=>$h`<button class="chip" data-arttpl="${k}">${v[0]}</button>`).join('')}</div>
  <div style="margin-top:10px">${X.E.map(p=>{const e=p.e,id=esc(e.id);return $h`<div class="item"><div class="top"><strong style="min-width:22px">${p.i+1}.</strong><input data-arte="${id}.n" value="${esc(e.n)}" placeholder="${esc(artName(e))}" aria-label="Nom de l'élément ${p.i+1}" style="flex:1;min-width:0"><button class="ghost" data-artdup="${id}" aria-label="Dupliquer l'élément ${p.i+1}">Dupliquer</button><button class="ghost danger" data-artdel="${id}" aria-label="Retirer l'élément ${p.i+1}">Suppr.</button></div>
    <div class="row3"><label class="f" style="margin:0">Type<select data-arte="${id}.k"><option value="cadre"${e.k==='cadre'?' selected':''}>Cadre</option><option value="etagere"${e.k==='etagere'?' selected':''}>Étagère</option></select></label><label class="f" style="margin:0">${e.k==='etagere'?$t('Longueur'):$t('Largeur')} (cm)<input type="number" inputmode="decimal" data-arte="${id}.w" value="${esc(e.w)}"></label><label class="f" style="margin:0">${e.k==='etagere'?$t('Épaisseur'):$t('Hauteur')} (cm)<input type="number" inputmode="decimal" data-arte="${id}.h" value="${esc(e.h)}"></label>${e.k==='etagere'?$h`<label class="f" style="margin:0">Profondeur (cm)<input type="number" inputmode="decimal" data-arte="${id}.d" value="${esc(e.d)}"></label>`:''}</div></div>`}).join('')||$h`<p class="small">Aucun élément : choisis un modèle ou ajoute un cadre.</p>`}</div>
  <div class="chips" style="margin-top:8px">${ART_PRE.map((p,i)=>$h`<button class="chip" data-artadd="${i}">＋ ${p[0]==='etagere'?$h`Étagère ${p[1]} cm`:p[3]?`${$t(p[3])} ${p[1]}×${p[2]}`:`${p[1]}×${p[2]}`}</button>`).join('')}</div>
  <h3 style="margin:16px 0 6px">Disposition</h3>
  <div class="row" style="grid-template-columns:repeat(2,minmax(0,1fr))"><label class="f" style="margin:0">Colonnes<select data-art="cols"><option value="0"${!a.cols?' selected':''}>Tout sur une ligne</option>${[1,2,3,4,5,6].map(v=>$h`<option value="${v}"${a.cols===v?' selected':''}>${v===1?$t('1 (en colonne)'):v}</option>`).join('')}</select></label>
  <label class="f" style="margin:0">Alignement dans la rangée<select data-art="al"><option value="centre"${a.al==='centre'?' selected':''}>Centres alignés</option><option value="haut"${a.al==='haut'?' selected':''}>Hauts alignés</option><option value="bas"${a.al==='bas'?' selected':''}>Bas alignés</option></select></label>
  ${inp('gx',a.gx,$t('Espace entre colonnes (cm)'))}${inp('gy',a.gy,$t('Espace entre rangées (cm)'))}</div>
  <p class="note">Entre cadres, 5 à 10 cm donnent un ensemble lié. Entre étagères, compte la hauteur des objets plus 5 cm (30 à 40 cm pour des livres).</p>
  <h3 style="margin:16px 0 6px">Position sur le mur</h3>
  <div class="row" style="grid-template-columns:repeat(2,minmax(0,1fr))"><label class="f" style="margin:0">En largeur<select data-art="axsel"><option value="centre"${a.ax==='centre'?' selected':''}>Centré sur le mur</option>${furnOpts}<option value="coin"${a.ax==='coin'?' selected':''}>Depuis le coin ${X.corners[0]} (gauche)</option></select></label>
  ${a.ax==='coin'?inp('off',a.off,$h`Bord gauche à … du coin ${X.corners[0]} (cm)`):''}
  <label class="f" style="margin:0">En hauteur<select data-art="vr"><option value="centre"${a.vr==='centre'?' selected':''}>Centre à hauteur des yeux</option><option value="meuble"${a.vr==='meuble'?' selected':''}${X.F.length?'':' disabled'}>Au-dessus du meuble</option><option value="sol"${a.vr==='sol'?' selected':''}>Bas à … du sol</option></select></label>
  ${a.vr==='centre'?inp('eye',a.eye,$t('Centre à … du sol (cm)'),'145'):a.vr==='meuble'?inp('above',a.above,$t('Écart au-dessus du meuble (cm)'),'20'):inp('floor',a.floor,$t('Bas à … du sol (cm)'))}</div>
  ${a.vr==='meuble'&&a.ax!=='meuble'?$h`<p class="note">Le meuble de référence est celui choisi « En largeur », sinon le plus haut sous la composition.</p>`:''}
  <div class="sheet" style="margin-top:12px" id="artBox">${artSVG(r,X)}</div>
  <p class="note">Vue de face depuis la pièce, à l'échelle. Glisse la composition au doigt pour la déplacer ; les croix rouges sont les points de perçage.</p>
  ${X.iss.map(x=>$h`<div class="msg ${ic[x.l]||''}"${x.l==='i'?' style="background:color-mix(in srgb,var(--acc) 10%,transparent)"':''}>${x.l==='e'?'⛔ ':x.l==='w'?'⚠️ ':x.l==='k'?'✓ ':'💡 '}${esc(x.t)}</div>`).join('')}
  ${X.E.length?$h`<div class="res"><div class="big">${fmt(X.TW)} × ${fmt(X.TH)} cm</div><p style="margin:6px 0 0">Centre à ${fmt(X.y0+X.TH/2)} cm du sol · ${X.E.length} élément${X.E.length>1?'s':''} · ${nPts} perçage${nPts>1?'s':''}</p></div>
  <h3 style="margin:16px 0 6px">Cotes à reporter au mur</h3><p class="small" style="margin:0 0 6px">Face au mur : coin ${X.corners[0]} à gauche, coin ${X.corners[1]} à droite. Mesure depuis le sol fini, sans plinthe.</p>
  <pre class="small" style="white-space:pre-wrap;margin:0;font:inherit;font-size:14px;line-height:1.5">${esc(artCotes(X))}</pre>`:''}
  <div class="row" style="margin-top:12px;grid-template-columns:repeat(2,minmax(0,1fr))">${inp('hook',a.hook,$t('Crochet : cm sous le haut du cadre'))}<label class="f" style="margin:0">Type de mur<select data-art="mur">${Object.entries(ART_MUR).map(([k,v])=>$h`<option value="${k}"${a.mur===k?' selected':''}>${v[0]}</option>`).join('')}</select></label></div>
  <p class="note">Crochet : tends la ficelle ou l'attache vers le haut et mesure jusqu'au haut du cadre. ${esc(ART_MUR[a.mur][1])}</p>
  <div class="bar"><button class="pri" data-artcopy${X.E.length?'':' disabled'}>Copier les cotes</button><button data-art3d>Voir en 3D</button><button data-artpng${X.E.length?'':' disabled'}>Exporter en image</button><button data-artshop${X.E.length?'':' disabled'}>Ajouter aux courses</button></div>`}
function artSave(r,re=true){save();if(re)renderArt();if(V&&S.view==='3d'&&S.tab==='piece')show3D()}
document.addEventListener('change',e=>{const el=e.target;if(!S||!el.closest||!el.closest('#artCard'))return;const r=room(),a=artOf(r),d=el.dataset;
  if(d.art){const k=d.art,v=el.value;if(k==='axsel'){if(v.startsWith('m:')){a.ax='meuble';a.fid=v.slice(2)}else{if(v==='coin'&&a.ax!=='coin'){const X=artLayout(r);a.off=Math.round(X.x0)}a.ax=v}}
    else if(k==='wall'){a.wall=+v;const F=artFurn(r,a.wall);if(a.ax==='meuble'&&!F.some(x=>x.it.id===a.fid)){const b=F.slice().sort((p,q)=>(q.x1-q.x0)-(p.x1-p.x0))[0];if(b)a.fid=b.it.id;else a.ax='centre'}if(a.vr==='meuble'&&!F.length)a.vr='centre'}
    else if(['al','mur','vr'].includes(k))a[k]=v;else{if(v==='')return;a[k]=+v}
    artOf(r);artSave(r);return}
  if(d.arte){const[id,k]=d.arte.split('.'),x=a.els.find(o=>o.id===id);if(!x)return;if(k==='k'){x.k=el.value;if(x.k==='etagere'){x.h=3;x.d=20;if(x.w<40)x.w=60}else{delete x.d;if(x.h<10)x.h=Math.round(x.w*1.25)}}else if(k==='n')x.n=el.value;else{if(el.value===''||!(+el.value>0))return renderArt();x[k]=+el.value}artOf(r);artSave(r)}});
document.addEventListener('click',async e=>{const b=e.target.closest&&e.target.closest('#artCard button');if(!b||!S)return;const d=b.dataset,r=room(),a=artOf(r),old=JSON.stringify(a);
  const undo=()=>{r.art=JSON.parse(old);artSave(r)};
  if(d.arttpl){const t=ART_TPL[d.arttpl];if(!t)return;const{els,...o}=t[1];Object.assign(a,o,{els:els.map(artEl)});artSave(r);toast($h`Modèle « ${t[0]} » appliqué`,undo);return}
  if(d.artadd!=null){const p=ART_PRE[+d.artadd];if(!p)return;const x=artEl(p);if(p[0]!=='etagere'&&p[3]&&p[3]!=='Cadre A4')x.n=p[3];a.els.push(x);artSave(r);return}
  if(d.artdup){const i=a.els.findIndex(o=>o.id===d.artdup);if(i<0)return;a.els.splice(i+1,0,{...a.els[i],id:uid()});artSave(r);return}
  if(d.artdel){a.els=a.els.filter(o=>o.id!==d.artdel);artSave(r);toast($t('Élément retiré'),undo);return}
  if('artcopy' in d){toast(await copy(artText(r))?$t('Cotes copiées : colle-les dans tes notes.'):$t('Copie impossible sur ce navigateur.'));return}
  if('art3d' in d){const w=wallInfo(r)[a.wall];if(!w)return;cam3.yaw=Math.atan2(w.nx,w.ny);cam3.pitch=.3;cam3.dist=0;S.view='3d';$$('[data-view]').forEach(x=>x.classList.toggle('on',x.dataset.view==='3d'));go('piece');show3D();save();$('#sheet').scrollIntoView({behavior:'smooth',block:'center'});return}
  if('artpng' in d){try{const X=artLayout(r),img=await svgImg(artSVG(r,X,{px:1800})),c=document.createElement('canvas');c.width=img.width;c.height=img.height;c.getContext('2d').drawImage(img,0,0);
      const blob=await new Promise(res=>c.toBlob(res,'image/png')),u=URL.createObjectURL(blob),l=document.createElement('a');l.href=u;l.download=`mur-${L(a.wall)}-${(r.name||'piece').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'')}.png`;document.body.appendChild(l);l.click();l.remove();setTimeout(()=>URL.revokeObjectURL(u),6e4);toast($t('Image du mur téléchargée.'))}catch(err){toast($t('Export impossible sur ce navigateur.'))}return}
  if('artshop' in d){r.shop=r.shop||[];const g=new Map();a.els.forEach(x=>{const k=`${x.k}|${x.w}|${x.h}|${x.d||''}`;g.set(k,{x,q:(g.get(k)?.q||0)+1})});const add=[...g.values()].map(({x,q})=>({id:uid(),name:x.k==='etagere'?$h`Étagère murale ${fmt(x.w)} × ${fmt(x.d||20)} cm`:$h`Cadre ${fmt(x.w)} × ${fmt(x.h)} cm${x.n?$h` (${x.n})`:''}`,w:x.w,d:x.k==='etagere'?(x.d||20):'',h:x.k==='etagere'?x.h:'',price:'',qty:q,url:'',bought:false}));
    r.shop.push(...add);save();renderShop();toast($h`${add.length} article${add.length>1?'s':''} ajouté${add.length>1?'s':''} aux courses`,()=>{const ids=new Set(add.map(x=>x.id));r.shop=r.shop.filter(x=>!ids.has(x.id));save();renderShop()});return}});
/* glisser la composition au doigt sur la vue de face */
let ARTD=null;
document.addEventListener('pointerdown',e=>{const g=e.target.closest&&e.target.closest('#artBox [data-artg]');if(!g||!S)return;const svg=g.ownerSVGElement;e.preventDefault();
  ARTD={pid:e.pointerId,svg,g,p0:svgPt(svg,e),dx:0,dy:0};try{svg.setPointerCapture(e.pointerId)}catch(_){}g.style.cursor='grabbing'});
document.addEventListener('pointermove',e=>{if(!ARTD||e.pointerId!==ARTD.pid)return;const p=svgPt(ARTD.svg,e);ARTD.dx=Math.round(p.x-ARTD.p0.x);ARTD.dy=Math.round(p.y-ARTD.p0.y);ARTD.g.setAttribute('transform',`translate(${ARTD.dx} ${ARTD.dy})`)});
const artUp=e=>{if(!ARTD||e.pointerId!==ARTD.pid)return;const{dx,dy}=ARTD;ARTD=null;if(Math.abs(dx)<1&&Math.abs(dy)<1)return renderArt();const r=room(),a=artOf(r),old=JSON.stringify(a),X=artLayout(r);
  if(Math.abs(dx)>=1){a.ax='coin';a.off=Math.round(X.x0+dx)}if(Math.abs(dy)>=1){if(a.vr==='centre')a.eye=Math.round(a.eye-dy);else if(a.vr==='meuble')a.above=Math.max(0,Math.round(a.above-dy));else a.floor=Math.max(0,Math.round(a.floor-dy))}
  artOf(r);artSave(r);toast($t('Composition déplacée'),()=>{r.art=JSON.parse(old);artSave(r)})};
document.addEventListener('pointerup',artUp);document.addEventListener('pointercancel',artUp);
/* cadres et étagères dans la vue 3D, sur le mur choisi */
function artTo3D(B,r){if(!obj(r.art)||!B.walls)return;const X=artLayout(r),a=X.a,w=X.w,grp=B.walls[a.wall]&&B.walls[a.wall].grp;if(!w||!grp||!X.E.length)return;const T=THREE,edge=new T.LineBasicMaterial({color:'#1f2a2e'}),pal=(S.profile.palette||[]).filter(isHex);
  const add=(X0,X1,y0,y1,dep,off,color)=>{const s0=w.sg>0?X0:w.len-X1,s1=w.sg>0?X1:w.len-X0,mid=(s0+s1)/200,ge=new T.BoxGeometry((s1-s0)/100,(y1-y0)/100,dep/100),me=new T.Mesh(ge,new T.MeshLambertMaterial({color}));
    me.position.set(w.A[0]/100+w.ux*mid+w.nx*(off+dep/2)/100,(y0+y1)/200,w.A[1]/100+w.uy*mid+w.ny*(off+dep/2)/100);me.rotation.y=-Math.atan2(w.uy,w.ux);me.receiveShadow=true;grp.add(me);
    const ed=new T.LineSegments(new T.EdgesGeometry(ge),edge);ed.position.copy(me.position);ed.rotation.copy(me.rotation);grp.add(ed)};
  X.E.forEach(p=>{const e=p.e;if(p.x0<0||p.x1>X.len||p.y1>X.H||p.y0<0)return;if(e.k==='etagere'){add(p.x0,p.x1,p.y0,p.y1,e.d||20,0,'#a07a4f');return}
    const m=Math.min(e.w,e.h)*.1;add(p.x0,p.x1,p.y0,p.y1,2.5,0,'#2b2b2b');add(p.x0+m,p.x1-m,p.y0+m,p.y1-m,.4,2.5,pal.length?pal[(p.i+1)%pal.length]:'#d8c8ac')})}
{const bs=buildScene;buildScene=function(r){const B=bs(r);try{artTo3D(B,r)}catch(e){}return B}}
{const dp=drawPlan,al=all;drawPlan=function(){dp();if(S.view!=='apt')renderArt()};all=function(){al();renderArt()}}
window.__deco.art=()=>artLayout(room());window.__deco.artSVG=px=>artSVG(room(),artLayout(room()),{px});window.__deco.artText=()=>artText(room());
/* ---------- Plan d'éclairage ----------
   Lumens conseillés selon le type de pièce et la surface (même méthode des lumens que
   l'éclairage du soir en 3D : lux = lm × 0,36 / m²), emplacements proposés sur le plan
   (éclairage principal, lampes d'appoint, bandeaux LED) à partir des meubles, des fenêtres
   et des portes, puis prises à prévoir quand aucune prise existante n'est à portée de cordon.
   Calcul local, sans IA. Les réglages de la pièce sont gardés dans r.eclair. */
let showLP=false,LPM={k:'',v:null};
const LP_LVL={doux:['Doux',.8],standard:['Standard',1],fort:['Lumineux',1.4]};// multiplie le bas de la fourchette de lux conseillée
const LP_MAIN={auto:'Automatique',plafonnier:'Plafonnier',suspension:'Suspension',spots:'Spots encastrés'};
const LP_CORD=150;// longueur de cordon courante d'une lampe (cm)
const LP_SHARE={Chambre:.5,'Chambre d\'enfant':.55,Salon:.45,'Séjour':.45,'Salle à manger':.5,Cuisine:.6,Bureau:.55,'Salle de bain':.65,'Entrée':.85,Autre:.55};
const LP_KIND={plafonnier:['Plafonnier','main'],suspension:['Suspension','main'],spots:['Spots encastrés','main'],applique:['Applique','tache'],chevet:['Lampe de chevet','tache'],bureau:['Lampe de bureau','tache'],lampadaire:['Lampadaire','ambiance'],poser:['Lampe à poser','ambiance'],bandeau:['Bandeau LED','ambiance']};
const LP_RX={nuit:/chevet|table de nuit/i,sofa:/canap|sofa|fauteuil|m[ée]ridienne|banquette/i,desk:/bureau|desk|secr[ée]taire/i,tv:/t[ée]l[ée]|\btv\b|meuble tv/i,work:/plan de travail|meubles? bas|[ée]vier|cuisini[eè]re|\bcuisine\b/i,vasque:/miroir|vasque|lavabo|meuble (de )?salle de bain/i,table:/table/i,notTable:/chevet|nuit|basse|bureau|appoint|console|d'appoint|t[ée]l[ée]/i};
function lpOpts(r){if(!obj(r.eclair))r.eclair={};const o=r.eclair,lt=String(S.profile.light||'');if(!LP_LVL[o.lvl])o.lvl=/tamis/i.test(lt)?'doux':/lumineuse/i.test(lt)?'fort':'standard';if(!LP_MAIN[o.main])o.main='auto';return o}
const lpAt=(it,u,v)=>{const a=(+it.rot||0)*Math.PI/180,c=Math.cos(a),s=Math.sin(a);return[(+it.x||0)+u*c-v*s,(+it.y||0)+u*s+v*c]};
function lpWins(r,W){return r.ops.filter(o=>(o.type==='fenetre'||o.type==='porte-fenetre')&&W[o.wall]).map(o=>{const w=W[o.wall],a=+o.offset||0,b=a+(+o.width||0);return{o,A:[w.A[0]+w.ux*a,w.A[1]+w.uy*a],B:[w.A[0]+w.ux*b,w.A[1]+w.uy*b],n:[w.nx,w.ny]}})}
const lpWinD=(x,y,wins)=>wins.length?Math.min(...wins.map(q=>dSeg(x,y,q.A[0],q.A[1],q.B[0],q.B[1]))):1e4;
// Point du mur le plus proche, décalé hors des portes (pour une prise ou une sortie de câble).
function lpWall(r,W,x,y){let best=null;W.forEach((w,wi)=>{const t=Math.max(0,Math.min(w.len,(x-w.A[0])*w.ux+(y-w.A[1])*w.uy)),d=Math.hypot(w.A[0]+w.ux*t-x,w.A[1]+w.uy*t-y);if(!best||d<best.d)best={wi,w,t,d}});if(!best)return null;
  let{t}=best;const w=best.w;r.ops.filter(o=>o.wall===best.wi&&(o.type==='porte'||o.type==='porte-fenetre')).forEach(o=>{const a=(+o.offset||0)-10,b=(+o.offset||0)+(+o.width||0)+10;if(t>a&&t<b)t=(t-a<b-t&&a>10)||b>w.len-10?a:b});
  t=Math.round(Math.max(10,Math.min(w.len-10,t)));return{wi:best.wi,t,x:w.A[0]+w.ux*t+w.nx*5,y:w.A[1]+w.uy*t+w.ny*5,w}}
function lpPlan(r){const o=lpOpts(r),items=r.items.filter(i=>!i.test&&!i.prop),key=JSON.stringify([r.walls,r.ops,r.height,r.pentes,r.type,items.map(i=>[i.id,i.name,i.x,i.y,i.w,i.d,i.h,i.rot]),o.lvl,o.main,S.profile.light]);if(LPM.k===key)return LPM.v;
  const res={L:[],soc:[],fil:[],tips:[],warn:[]};LPM={k:key,v:res};
  const Pl=poly(r),W=wallInfo(r),A=roomM2(r);if(!Pl.length||A<1||gap(r)>5){res.err=$t('Termine d\'abord le contour de la pièce (il doit se refermer).');return res}
  const ty=LUX[r.type]?r.type:'Autre',rec=LUX[ty],wins=lpWins(r,W),Z=zones(r),H=+r.height||250,lt=String(S.profile.light||''),bed=/chambre/i.test(ty),kitchen=ty==='Cuisine',bath=ty==='Salle de bain',living=/salon|séjour/i.test(ty),dining=ty==='Salle à manger',office=ty==='Bureau';
  const noWin=!wins.length,north=typeof northish==='function'&&northish(r),k0=/neutre/i.test(lt)?(bed?3000:4000):(kitchen||bath||office)?3000:2700,kT=office||kitchen?Math.max(k0,3000):k0;
  let lux=Math.min(rec[1],rec[0]*LP_LVL[o.lvl][1]);if(noWin||north)lux=Math.min(rec[1],lux*1.15);
  const lo=Math.round(rec[0]*.8*A/.36/50)*50,hi=Math.round(rec[1]*A/.36/50)*50,target=Math.round(lux*A/.36/50)*50;Object.assign(res,{A,lo,hi,target,lux:Math.round(lux),rec,k0});
  const r50=v=>Math.max(50,Math.round(v/50)*50),LS=res.L,add=x=>{LS.push({k:k0,...x});return x};
  // point libre au sol pour une lampe : dans la pièce, hors meubles, hors débattement des portes, pas collé à une fenêtre (rideaux)
  const free=(x,y,skip)=>inPoly(x,y,Pl)&&W.every(w=>dSeg(x,y,w.A[0],w.A[1],w.B[0],w.B[1])>=8)&&items.every(i=>i===skip||ptPolyDist(x,y,corners(i))>=4)&&Z.every(z=>z.o.type==='radiateur'||!inPoly(x,y,z.poly))&&lpWinD(x,y,wins)>=35;
  const near=(x,y,rx,skip)=>items.find(i=>i!==skip&&rx.test($fr(i.name))&&ptPolyDist(x,y,corners(i))<25);
  /* éclairage de tâche et d'ambiance, à partir des meubles */
  items.filter(isBed).forEach(b=>{const ends=[1,-1].map(s=>{const[x,y]=lpAt(b,0,s*b.d/2);return{s,d:Math.min(...W.map(w=>dSeg(x,y,w.A[0],w.A[1],w.B[0],w.B[1])))}}).sort((p,q)=>p.d-q.d),hs=ends[0].s;
    [-1,1].forEach(sd=>{const ns=near(...lpAt(b,sd*(b.w/2+25),hs*(b.d/2-25)),LP_RX.nuit,b);
      if(ns)return add({t:'chevet',x:Math.round(ns.x),y:Math.round(ns.y),z:(+ns.h||50)+30,lm:300,sock:1,why:$h`Sur « ${ns.name} », pour lire sans éclairer toute la pièce.`});
      const[x,y]=lpAt(b,sd*(b.w/2+25),hs*(b.d/2-22));if(free(x,y,b))return add({t:'chevet',x:Math.round(x),y:Math.round(y),lm:300,sock:1,why:$h`À côté de la tête de « ${b.name} », sur une table de chevet (pas encore sur le plan).`});
      if(b.w<120&&sd===1&&LS.some(l=>l.bed===b.id))return;
      const q=lpWall(r,W,...lpAt(b,sd*(b.w/2-25),hs*(b.d/2-10)));if(q)add({t:'applique',x:Math.round(q.w.A[0]+q.w.ux*q.t+q.w.nx*10),y:Math.round(q.w.A[1]+q.w.uy*q.t+q.w.ny*10),z:Math.min(H-20,(+b.h||45)+70),lm:300,fil:1,bed:b.id,why:$h`Pas de place pour une table de chevet de ce côté de « ${b.name} » : applique liseuse au mur, orientable.`})});
    if(bed&&ends[0].d<30){const[a1,a2]=[lpAt(b,-b.w/2+5,hs*(b.d/2+3)),lpAt(b,b.w/2-5,hs*(b.d/2+3))];add({t:'bandeau',x:Math.round((a1[0]+a2[0])/2),y:Math.round((a1[1]+a2[1])/2),seg:[a1,a2],len:Math.round(b.w),lm:r50(b.w*2),k:Math.min(k0,2700),sock:1,why:$h`Derrière la tête de « ${b.name} », caché en haut de la tête de lit : lumière indirecte douce pour le soir (≈ 200 lm/m, avec variateur).`})}});
  items.filter(i=>LP_RX.sofa.test($fr(i.name))).slice(0,2).forEach(s=>{const c=[-1,1].map(sd=>{const[x,y]=lpAt(s,sd*(s.w/2+25),-s.d/2+22);return{x,y,ok:free(x,y,s),wd:lpWinD(x,y,wins)}}).filter(p=>p.ok).sort((p,q)=>q.wd-p.wd)[0];
    if(c)add({t:'lampadaire',x:Math.round(c.x),y:Math.round(c.y),lm:1000,sock:1,why:$h`Au bout de « ${s.name} », côté le plus loin des fenêtres : lumière de lecture par-dessus l'épaule, et ce coin reste éclairé le soir.`})});
  items.filter(i=>LP_RX.desk.test($fr(i.name))&&!isBed(i)).slice(0,2).forEach(d=>{const c=[-1,1].map(sd=>{const[x,y]=lpAt(d,sd*(d.w/2-18),-d.d/2+15);return{x,y,wd:lpWinD(x,y,wins)}}).sort((p,q)=>q.wd-p.wd)[0];
    add({t:'bureau',x:Math.round(c.x),y:Math.round(c.y),z:(+d.h||75)+38,lm:500,k:kT,sock:1,why:$h`Sur « ${d.name} », du côté opposé à la fenêtre pour compléter la lumière du jour. Idéalement du côté opposé à ta main d'écriture (à gauche si tu es droitier) pour éviter l'ombre de la main.`});
    if(wins.length){const a=(+d.rot||0)*Math.PI/180,fx=Math.sin(a),fy=-Math.cos(a),wn=wins.map(q=>({q,dd:Math.hypot((q.A[0]+q.B[0])/2-d.x,(q.A[1]+q.B[1])/2-d.y)})).sort((p,q)=>p.dd-q.dd)[0].q,dot=fx*wn.n[0]+fy*wn.n[1];
      if(dot<-.7)res.warn.push($h`« ${d.name} » fait face à la fenêtre : éblouissement le jour et reflets la nuit. Un voilage, ou tourne-le d'un quart de tour pour avoir la fenêtre sur le côté.`);
      else if(dot>.7)res.warn.push($h`« ${d.name} » tourne le dos à la fenêtre : ton ombre tombera sur le plan de travail et l'écran aura des reflets. L'idéal : la fenêtre sur le côté.`)}});
  const tables=items.filter(i=>LP_RX.table.test($fr(i.name))&&!LP_RX.notTable.test($fr(i.name)));
  items.filter(i=>LP_RX.tv.test($fr(i.name))).slice(0,1).forEach(t=>{const[a1,a2]=[lpAt(t,-t.w/2+5,-t.d/2-2),lpAt(t,t.w/2-5,-t.d/2-2)];add({t:'bandeau',x:Math.round(t.x),y:Math.round(t.y),seg:[a1,a2],len:Math.round(t.w),lm:r50(t.w*2),sock:1,why:$h`Derrière « ${t.name} » : un fond lumineux discret repose les yeux devant l'écran le soir.`})});
  items.filter(i=>LP_RX.work.test($fr(i.name))).slice(0,3).forEach(t=>{const[a1,a2]=[lpAt(t,-t.w/2+5,-t.d/2+8),lpAt(t,t.w/2-5,-t.d/2+8)];add({t:'bandeau',x:Math.round(t.x),y:Math.round(t.y),seg:[a1,a2],len:Math.round(t.w),lm:r50(t.w*4),k:kT,sock:1,hs:200,why:$h`Sous les meubles hauts au-dessus de « ${t.name} » : on ne travaille plus dans sa propre ombre (≈ 400 lm/m).`})});
  items.filter(i=>LP_RX.vasque.test($fr(i.name))).slice(0,2).forEach(v=>{const[x,y]=lpAt(v,0,-v.d/2),p=lpWall(r,W,x,y);if(!p)return;add({t:'applique',x:Math.round(p.w.A[0]+p.w.ux*p.t+p.w.nx*10),y:Math.round(p.w.A[1]+p.w.uy*p.t+p.w.ny*10),z:190,lm:600,k:Math.max(k0,3000),fil:1,why:$h`Au-dessus du miroir de « ${v.name} », pour un visage éclairé de face sans ombre. En salle de bain : modèle IP44 au moins.`})});
  /* éclairage principal */
  const xs=Pl.map(q=>q[0]),ys=Pl.map(q=>q[1]),bx0=Math.min(...xs),bx1=Math.max(...xs),by0=Math.min(...ys),by1=Math.max(...ys),bw=bx1-bx0,bh=by1-by0,[cx,cy]=centroid(Pl);
  const share=LP_SHARE[ty]||.55,others=LS.reduce((s,l)=>s+l.lm,0);let mainLm=Math.max(target*share,target-others);
  let mode=o.main;if(mode==='auto')mode=kitchen||bath?'spots':'plafonnier';
  const dinT=tables.find(t=>inPoly(t.x,t.y,Pl));
  if(dinT&&(dining||living||kitchen)){const sl=r50(Math.max(600,Math.min(1500,dining?mainLm*.6:800)));add({t:'suspension',x:Math.round(dinT.x),y:Math.round(dinT.y),z:Math.min(H-20,(+dinT.h||75)+70),lm:sl,main:dining,why:$h`Au-dessus de « ${dinT.name} », à 65-75 cm du plateau : la lumière reste sur la table sans éblouir les convives.`});if(dining)mainLm=Math.max(0,mainLm-sl)}
  if(mainLm>=200){let pts;
    if(mode==='spots'){const n=Math.max(2,Math.min(12,Math.ceil(mainLm/450))),cols=Math.max(1,Math.round(Math.sqrt(n*bw/Math.max(1,bh)))),rows=Math.ceil(n/cols);pts=[];for(let j=0;j<rows;j++)for(let i=0;i<cols;i++){const x=bx0+60+(bw-120)*(cols>1?i/(cols-1):.5),y=by0+60+(bh-120)*(rows>1?j/(rows-1):.5);if(inPoly(x,y,Pl))pts.push([x,y])}if(!pts.length)pts=[[cx,cy]]}
    else{const two=A>20||Math.max(bw,bh)>520;pts=two?(bw>=bh?[[bx0+bw/4,cy],[bx1-bw/4,cy]]:[[cx,by0+bh/4],[cx,by1-bh/4]]).filter(([x,y])=>inPoly(x,y,Pl)):[];if(pts.length<2)pts=[[cx,cy]];if(!inPoly(cx,cy,Pl)&&pts.length===1)pts=[[(bx0+bx1)/2,(by0+by1)/2]]}
    const susp=LS.find(l=>l.t==='suspension');if(susp&&pts.length>1){const kept=pts.filter(([x,y])=>Math.hypot(x-susp.x,y-susp.y)>=130);if(kept.length<pts.length){susp.main=1;susp.why+=$t(' Elle sert aussi d\'éclairage général pour cette partie de la pièce.')}if(kept.length)pts=kept}
    const each=r50(Math.min(mode==='spots'?800:3000,Math.max(mode==='spots'?250:400,mainLm/pts.length)));
    pts.forEach(([x,y],i)=>add({t:mode,x:Math.round(x),y:Math.round(y),z:mode==='suspension'?H-70:null,lm:each,main:1,why:mode==='spots'?(i?'':$h`${pts.length} spots répartis au plafond (${fmt(each)} lm chacun) : lumière uniforme, sans zone d'ombre au plan de travail.`):pts.length>1?$h`Éclairage général, ${i?$t('deuxième'):'premier'} point au plafond : la pièce est longue, deux points évitent un bout sombre.`:$t('Éclairage général au centre du plafond, pour le ménage, les rangements et les entrées dans la pièce.')}))}
  /* coins sombres loin des lampes et des fenêtres (ambiance du soir) */
  if((bed||living||office||dining)&&A>9){const nC=living&&A>25?2:1;for(let n=0;n<nC;n++){let best=null;Pl.forEach((q,i)=>{const a=W[i],b=W[(i-1+W.length)%W.length],x=q[0]+(a.nx+b.nx)*32,y=q[1]+(a.ny+b.ny)*32;if(!free(x,y))return;
      const dl=Math.min(1e4,...LS.filter(l=>!l.main||l.t!=='spots').map(l=>Math.hypot(l.x-x,l.y-y))),sc=dl+.4*Math.min(400,lpWinD(x,y,wins));if(dl>170&&(!best||sc>best.sc))best={x,y,sc,i}});
    if(best)add({t:living?'lampadaire':'poser',x:Math.round(best.x),y:Math.round(best.y),lm:living?800:400,sock:1,why:$h`Coin ${best.i+1}, le plus loin des fenêtres et des autres lampes : sans elle, ce coin reste sombre le soir. ${living?$t('Lampadaire à lumière vers le plafond'):$t('Petite lampe à poser ou lampadaire bas')}, idéal en éclairage d'ambiance.`})}}
  /* équilibrage du flux */
  let tot=LS.reduce((s,l)=>s+l.lm,0);const M=LS.filter(l=>l.main),cap=l=>l.t==='spots'?800:l.t==='suspension'?2000:3000;if(tot<target*.9&&M.length){const add2=(target-tot)/M.length;M.forEach(l=>l.lm=r50(Math.min(cap(l),Math.max(l.lm,l.lm+add2))));tot=LS.reduce((s,l)=>s+l.lm,0)}
  else if(tot>target*1.05&&M.length){const fl=target*share/M.length,cut=(tot-target)/M.length;M.forEach(l=>l.lm=r50(Math.max(fl,l.lm-cut)));tot=LS.reduce((s,l)=>s+l.lm,0)}
  res.tot=tot;if(tot<target*.85)res.warn.push($h`Même avec ces luminaires, il manque environ ${fmt(target-tot)} lm : ajoute un point lumineux ou choisis des ampoules plus puissantes.`);
  if(tot>hi*1.3)res.tips.push($t('Le total dépasse le conseillé : normal, toutes les lampes ne sont pas allumées en même temps. Mets un variateur sur l\'éclairage principal.'));
  LS.forEach((l,i)=>l.n=i+1);
  /* prises : existante à portée de cordon, sinon nouvelle prise sur le mur le plus proche */
  const ex=r.ops.filter(o=>o.type==='prise'&&W[o.wall]).map(o=>{const w=W[o.wall],t=(+o.offset||0)+(+o.width||0)/2,x=w.A[0]+w.ux*t+w.nx*5,y=w.A[1]+w.uy*t+w.ny*5,hid=items.find(it=>inPoly(x,y,corners(it))&&+it.h>(+o.sill||30));return{o,x,y,wi:o.wall,t:Math.round(t),hid,ex:1,use:[]}}),soc=res.soc;
  LS.filter(l=>l.sock).forEach(l=>{const pts=l.seg||[[l.x,l.y]],dist=s=>Math.min(...pts.map(([x,y])=>Math.hypot(s.x-x,s.y-y)));const cand=[...ex.filter(s=>!s.hid),...soc.filter(s=>!s.ex)].map(s=>({s,d:dist(s)})).sort((a,b)=>a.d-b.d)[0];
    if(cand&&cand.d<=LP_CORD&&!(l.hs&&cand.s.ex)){cand.s.use.push(l.n);l.plug=cand.s;l.cord=Math.round(cand.d);return}
    const[px,py]=pts.reduce((a,p)=>dist({x:p[0],y:p[1]})<dist({x:a[0],y:a[1]})?p:a,pts[0]),p=lpWall(r,W,l.x,l.y);if(!p)return;
    const hh=l.hs||(l.t==='chevet'?70:30),mate=soc.find(s=>!s.ex&&s.wi===p.wi&&Math.abs(s.t-p.t)<60&&s.h===hh);if(mate){mate.use.push(l.n);mate.n++;l.plug=mate;l.cord=Math.round(Math.hypot(mate.x-l.x,mate.y-l.y));return}
    const s={x:p.x,y:p.y,wi:p.wi,t:p.t,h:hh,n:1,use:[l.n],ex:0};soc.push(s);l.plug=s;l.cord=Math.round(Math.hypot(s.x-l.x,s.y-l.y))});
  ex.filter(s=>s.use.length).forEach(s=>soc.push(s));
  LS.filter(l=>l.fil).forEach(l=>{const p=lpWall(r,W,l.x,l.y);if(p)res.fil.push({wi:p.wi,t:p.t,h:l.z,x:p.x,y:p.y,n:l.n})});
  /* repères NF C 15-100 (logement neuf ou rénovation lourde) */
  const nEx=r.ops.filter(o=>o.type==='prise').length,nNew=soc.filter(s=>!s.ex).reduce((s,x)=>s+x.n,0),need=bed||office?3:living||dining?Math.min(7,Math.max(5,Math.ceil(A/4))):kitchen?6:ty==='Entrée'||bath?1:0;res.norm={need,nEx,nNew};
  const door=r.ops.find(x=>x.type==='porte')||r.ops.find(x=>x.type==='porte-fenetre');
  if(door)res.tips.push($h`Interrupteur de l'éclairage principal à côté de la porte du mur ${L(door.wall)}, côté poignée, entre 0,90 et 1,30 m du sol.${bed?$t(' Dans une chambre, un va-et-vient près du lit évite de se relever pour éteindre.'):''}`);
  if(noWin)res.tips.push($t('Pas de fenêtre saisie : l\'objectif est relevé de 15 % et l\'éclairage artificiel sert aussi le jour.'));else if(north)res.tips.push($t('Fenêtres au nord : objectif relevé de 15 %, lumière du jour douce mais faible.'));
  if(LS.filter(l=>l.main).length&&LS.some(l=>!l.main))res.tips.push($t('Trois niveaux : le général pour voir clair, les lampes de tâche pour lire ou travailler, l\'ambiance (lampes basses, bandeaux) pour le soir. Le soir, éteins le plafonnier et garde les lampes basses.'));
  return res}
const lpLm=l=>$h`${fmt(l.lm)} lm ≈ ${fmt(l.lm/100)} W LED`;
const lpWhere=s=>$h`mur ${L(s.wi)}, à ${fmt(s.t)} cm du coin ${s.wi+1}`;
function lpSVG(r){const P=lpPlan(r);if(P.err||!P.L.length)return'';const A=Math.max(1,P.A),fs=Math.max(9,Math.sqrt(A*1e4)/20);let s='';
  P.L.forEach(l=>{if(l.plug)s+=`<line x1="${l.x}" y1="${l.y}" x2="${l.plug.x}" y2="${l.plug.y}" stroke="#c98a12" stroke-width="2" stroke-dasharray="4 4"/>`});
  P.L.filter(l=>l.seg).forEach(l=>s+=`<line x1="${l.seg[0][0]}" y1="${l.seg[0][1]}" x2="${l.seg[1][0]}" y2="${l.seg[1][1]}" stroke="#f2b705" stroke-width="7" stroke-linecap="round" opacity=".9"/>`);
  P.soc.forEach(x=>{const z=fs*.55;s+=x.ex?`<circle cx="${x.x}" cy="${x.y}" r="${z*1.1}" fill="none" stroke="#2f7d4f" stroke-width="3"/>`:`<rect x="${x.x-z}" y="${x.y-z}" width="${z*2}" height="${z*2}" rx="2" fill="#b4441f" stroke="#fff" stroke-width="1.5"/><text x="${x.x}" y="${x.y}" font-size="${z*1.5}" font-weight="700" fill="#fff" text-anchor="middle" dominant-baseline="central">+</text>`});
  P.fil.forEach(x=>{const z=fs*.45;s+=`<rect x="${x.x-z}" y="${x.y-z}" width="${z*2}" height="${z*2}" fill="#fff" stroke="#b4441f" stroke-width="2"/>`});
  P.L.forEach(l=>{const main=l.t==='plafonnier'||l.t==='suspension'||l.t==='spots',rr=fs*(l.t==='spots'?.6:main?.95:.8);
    s+=main?`<circle cx="${l.x}" cy="${l.y}" r="${rr}" fill="#fff6cf" stroke="#8a6a00" stroke-width="2.5"/><path d="M${l.x-rr*.7} ${l.y-rr*.7}L${l.x+rr*.7} ${l.y+rr*.7}M${l.x+rr*.7} ${l.y-rr*.7}L${l.x-rr*.7} ${l.y+rr*.7}" stroke="#8a6a00" stroke-width="2"/>`:`<circle cx="${l.x}" cy="${l.y}" r="${rr}" fill="#f2b705" stroke="#fff" stroke-width="2"/>`;
    s+=$h`<text x="${l.x+(main?rr*1.05:0)}" y="${l.y-(main?rr*1.05:0)}" font-size="${fs*.8}" font-weight="700" fill="${main?'#5c4700':'#1f2a2e'}" text-anchor="middle" dominant-baseline="central"${main?' stroke="#fff" stroke-width="3" paint-order="stroke"':''}>${l.n}</text>`});
  return $h`<g pointer-events="none" data-lp>${s}</g>`}
function lpOverlay(){const svg=$('#planBox svg');if(!svg)return;svg.querySelector('[data-lp]')?.remove();if(!showLP||S.view!=='2d')return;const g=document.createElementNS('http://www.w3.org/2000/svg','g');g.innerHTML=lpSVG(room());const n=g.firstElementChild;if(n)svg.appendChild(n)}
function renderLP(){const el=$('#lightCard');if(!el)return;const r=room(),o=lpOpts(r),P=lpPlan(r),lamps=lampsOf(r);
  const head=$h`<h3>Plan d'éclairage</h3><p class="lead">Lumens conseillés pour cette pièce, emplacements des luminaires sur le plan et prises à prévoir, d'après les meubles, les fenêtres et les prises saisies.</p>
  <div class="row"><label class="f">Ambiance<select data-lplvl>${Object.entries(LP_LVL).map(([k,v])=>$h`<option value="${k}"${o.lvl===k?' selected':''}>${v[0]}</option>`).join('')}</select></label><label class="f">Éclairage principal<select data-lpmain>${Object.entries(LP_MAIN).map(([k,v])=>$h`<option value="${k}"${o.main===k?' selected':''}>${v}</option>`).join('')}</select></label></div>`;
  if(P.err){el.innerHTML=head+$h`<div class="msg w">${esc(P.err)}</div>`;return}
  const grp={main:$t('Éclairage général'),tache:$t('Lampes de tâche'),ambiance:$t('Ambiance')},nNew=P.norm.nNew,N=P.norm;
  el.innerHTML=head+$h`<div class="res"><div class="big">${fmt(P.target)} lm conseillés</div><p style="margin:6px 0 0">${esc(r.type)} de ${fmtM2(P.A)} : ${P.rec[0]} à ${P.rec[1]} lux conseillés au sol, soit ${fmt(P.lo)} lm au minimum et jusqu'à ${fmt(P.hi)} lm, toutes lampes allumées. Objectif « ${LP_LVL[o.lvl][0].toLowerCase()} » : ≈ ${fmt(P.lux)} lux. Proposition : ${fmt(P.tot)} lm, ampoules ${P.k0} K (${esc(kName(P.k0).toLowerCase())}).</p></div>
  <div class="bar" style="margin:10px 0 0"><button class="ghost" data-lpshow>${showLP?$t('Masquer'):$t('Voir')} sur le plan</button><button data-lp3d>Placer ces lampes dans la 3D</button><button data-lpshop>Ajouter aux courses</button></div>
  <p class="note">Sur le plan : ⊗ point au plafond, ● lampe, trait jaune bandeau LED, carré rouge « + » prise à créer, cercle vert prise existante utilisée, carré blanc sortie de câble ; pointillés : cordon jusqu'à la prise.</p>
  ${Object.entries(grp).map(([g,t])=>{const ls=P.L.filter(l=>(l.main?'main':LP_KIND[l.t][1]==='main'?'tache':LP_KIND[l.t][1])===g);if(!ls.length)return'';return $h`<h4 style="margin:14px 0 4px">${t} · ${fmt(ls.reduce((s,l)=>s+l.lm,0))} lm</h4>${ls.map(l=>$h`<div class="res" style="margin-top:8px"><b>${l.n}. ${esc(LP_KIND[l.t][0])}${l.len?$h` ${fmt(l.len)} cm`:''}</b><div class="small" style="margin:2px 0 6px">${lpLm(l)} · ${l.k} K${l.z?$h` · à ${fmt(l.z)} cm du sol`:''}</div>${l.why?$h`<p style="margin:0">${esc(l.why)}</p>`:''}${l.plug?$h`<p class="small" style="margin:6px 0 0">${l.plug.ex?$h`Prise existante ${lpWhere(l.plug)}${l.cord>100?$h` (cordon ≈ ${fmt(l.cord)} cm)`:''}`:$h`Nouvelle prise ${lpWhere(l.plug)}`}.</p>`:l.fil?$h`<p class="small" style="margin:6px 0 0">Raccordée à une sortie de câble au mur (ou modèle à fil et prise).</p>`:''}</div>`).join('')}`}).join('')}
  <h4 style="margin:16px 0 4px">Prises et points électriques à prévoir</h4>
  ${P.soc.filter(s=>!s.ex).map(s=>$h`<div class="msg w">${s.n>1?$t('Prise double'):$t('Prise')} ${lpWhere(s)}, à ${fmt(s.h)} cm du sol, pour ${s.use.map(n=>$h`n° ${n}`).join($t(' et '))}${s.h===70?$t(' (hauteur de chevet : pratique aussi pour un chargeur)'):s.h===200?$t(' (au-dessus des meubles hauts, cachée)'):''}.</div>`).join('')}
  ${P.fil.map(f=>$h`<div class="msg w">Sortie de câble ${lpWhere(f)}, à ${fmt(f.h)} cm du sol, pour l'applique n° ${f.n}.</div>`).join('')}
  ${P.soc.filter(s=>s.ex).map(s=>$h`<div class="msg k">Prise existante ${lpWhere(s)} : sert à ${s.use.map(n=>$h`n° ${n}`).join($t(' et '))}${s.use.length>2?$t(' : prends un bloc multiprise plat'):''}.</div>`).join('')}
  ${r.ops.filter(o=>o.type==='prise').length?'':$h`<p class="small">Aucune prise saisie : ajoute tes prises dans « Portes, fenêtres et équipements » pour que l'app réutilise celles qui existent.</p>`}
  ${N.need?$h`<div class="msg ${N.nEx+nNew>=N.need?'k':'w'}">Repère NF C 15-100 (logement neuf ou rénové) pour ${esc(r.type.toLowerCase())} : au moins ${N.need} prise${N.need>1?'s':''}${r.type==='Cuisine'?$t(' dont 4 au-dessus du plan de travail'):''}, et un point d'éclairage au plafond. Tu en as ${N.nEx}${nNew?$h`, ${nNew} de plus avec ce plan`:''}.</div>`:''}
  ${P.warn.map(t=>$h`<div class="msg w">${esc(t)}</div>`).join('')}
  ${P.tips.map(t=>$h`<div class="msg" style="background:color-mix(in srgb,var(--oak) 35%,transparent)">${esc(t)}</div>`).join('')}
  ${lamps.length?$h`<p class="small" style="margin-top:10px">La 3D contient déjà ${lamps.length} lampe${lamps.length>1?'s':''} (${fmt(lamps.reduce((s,l)=>s+l.lm,0))} lm). « Placer ces lampes dans la 3D » les remplace (annulable).</p>`:''}
  <p class="note">Méthode des lumens (murs clairs, facteur 0,36) : un ordre de grandeur pour choisir les ampoules, pas une étude d'éclairagiste. Tout ce qui touche au tableau électrique ou aux nouvelles prises est à confier à un électricien.</p>`}
// Luminaires proposés → lampes de la vue 3D (les bandeaux LED n'y sont pas dessinés).
function lpTo3D(r){const P=lpPlan(r),map={plafonnier:'plafonnier',spots:'plafonnier',suspension:'suspension',applique:'applique',chevet:'chevet',bureau:'poser',lampadaire:'lampadaire',poser:'poser'};
  return P.L.filter(l=>map[l.t]).map(l=>({id:uid(),type:map[l.t],x:l.x,y:l.y,z:l.z??null,lm:l.lm,k:l.k,on:true})).slice(0,24)}
function lpShop(r){const P=lpPlan(r),g=new Map();P.L.forEach(l=>{const nm=l.t==='bandeau'?$h`Ruban LED ${(Math.ceil(l.len/50)/2).toLocaleString(LOC)} m, ${l.k} K, avec variateur`:$h`${LP_KIND[l.t][0]}${l.t==='spots'?$t(' (spot)'):''} · ampoule ${fmt(l.lm)} lm ${l.k} K`;const x=g.get(nm)||{name:nm,qty:0};x.qty++;g.set(nm,x)});
  const nNew=P.soc.filter(s=>!s.ex).length;if(nNew)g.set('soc',{name:$h`Prises à créer (électricien) : ${nNew}`,qty:1});return[...g.values()]}
{const dp=drawPlan,al=all;drawPlan=function(){dp();if(S.view!=='apt'){lpOverlay();renderLP()}};all=function(){al();renderLP()}}
document.addEventListener('change',e=>{const t=e.target;if(!t.matches||!t.matches('[data-lplvl],[data-lpmain]'))return;const r=room(),o=lpOpts(r);if(t.matches('[data-lplvl]')&&LP_LVL[t.value])o.lvl=t.value;if(t.matches('[data-lpmain]')&&LP_MAIN[t.value])o.main=t.value;save();renderLP();lpOverlay()});
document.addEventListener('click',e=>{const b=e.target.closest&&e.target.closest('[data-lpshow],[data-lp3d],[data-lpshop]');if(!b||!S)return;const d=b.dataset,r=room();
  if('lpshow' in d){showLP=!showLP;if(showLP&&S.view!=='2d'){S.view='2d';$$('[data-view]').forEach(x=>x.classList.toggle('on',x.dataset.view==='2d'));show2D()}else{lpOverlay();renderLP()}if(showLP)$('#sheet').scrollIntoView({behavior:'smooth',block:'center'});return}
  if('lp3d' in d){const nl=lpTo3D(r);if(!nl.length)return toast($t('Aucun luminaire à placer.'));const old=lampsOf(r).slice();r.lamps=nl;EVE.sel=null;EVE.placing=false;save();renderLP();
    toast($h`${nl.length} lampe${nl.length>1?'s':''} placée${nl.length>1?'s':''} dans la 3D (bandeaux LED non dessinés). Passe en 3D puis « Soirée » pour voir l'ambiance.`,()=>{r.lamps=old;save();renderLP();if(V&&V.B&&S.view==='3d')lampsRefresh()});return}
  if('lpshop' in d){r.shop=r.shop||[];const add=lpShop(r).map(x=>({id:uid(),name:x.name,w:'',d:'',h:'',price:'',qty:x.qty,url:'',bought:false})),fresh=add.filter(x=>!r.shop.some(s=>s.name===x.name));if(!fresh.length)return toast($t('Déjà dans les courses.'));r.shop.push(...fresh);save();renderShop();
    toast($h`${fresh.length} article${fresh.length>1?'s':''} d'éclairage ajouté${fresh.length>1?'s':''} aux courses`,()=>{r.shop=r.shop.filter(o=>!fresh.includes(o));save();renderShop()})}});
window.__deco.lpPlan=()=>lpPlan(room());
/* ---------- Plan technique : électricité et plomberie ----------
   Calque du plan 2D : prises, interrupteurs, points lumineux, prises réseau et TV, arrivées d'eau,
   évacuations, chute et bouches VMC. Un point est posé sur un mur (distance depuis le coin de départ
   du mur, hauteur de l'axe depuis le sol fini) ou, au plafond et pour une évacuation au sol, par ses
   coordonnées sur le plan. « Proposer un plan » part des meubles, des portes et du plan d'éclairage ;
   les contrôles reprennent des repères courants de la NF C 15-100 et de la plomberie, à titre indicatif
   (ils ne remplacent pas un électricien, un plombier ni le Consuel). Calcul local, sans IA.
   Les points de la pièce sont gardés dans r.tech.pts. */
const TK={// libellé, groupe (e : électricité, p : plomberie et ventilation), code sur le plan, hauteur par défaut (cm), au plafond
  prise:['Prise 16 A','e','P',30],prise2:['Prise double 16 A','e','PD',30],spe:['Circuit spécialisé','e','S',30],
  inter:['Interrupteur','e','I',110],vv:['Va-et-vient','e','VV',110],dcl:['Point lumineux au plafond (DCL)','e','L',null,1],
  applique:['Applique murale (DCL)','e','A',190],rj45:['Prise réseau RJ45','e','R',30],tv:['Prise TV','e','TV',30],
  ef:['Arrivée d\'eau froide','p','EF',55],ec:['Arrivée d\'eau chaude','p','EC',55],evac:['Évacuation','p','EV',45],
  chute:['Chute (colonne d\'évacuation)','p','CH',0],vmc:['Bouche VMC','p','V',null,1]};
const TAPP={// appareil : libellé, eau froide, eau chaude, Ø d'évacuation (mm), circuit spécialisé (A), motif du nom de meuble
  evier:['Évier',1,1,40,0,/[ée]vier|kitchenette|bloc cuisine/i],lavabo:['Lavabo / vasque',1,1,32,0,/lavabo|vasque|meuble (de )?salle de bain/i],
  douche:['Douche',1,1,40,0,/douche/i],baignoire:['Baignoire',1,1,40,0,/baignoire/i],wc:['WC',1,0,100,0,/\bwc\b|toilettes?\b/i],
  ll:['Lave-linge',1,0,40,20,/lave[- ]linge|machine à laver|lavante/i],lv:['Lave-vaisselle',1,0,40,20,/lave[- ]vaisselle/i],
  sl:['Sèche-linge',0,0,0,20,/s[èe]che[- ]linge/i],four:['Four',0,0,0,20,/\bfour\b/i],
  plaque:['Plaque de cuisson',0,0,0,32,/plaques? de cuisson|plaque induction|\bplaques?\b(?! de pl[âa]tre)|cuisini[eè]re|induction|vitroc[ée]ram|kitchenette|bloc cuisine/i],
  ce:['Chauffe-eau',1,1,32,20,/chauffe[- ]eau|ballon d'eau|cumulus/i],frigo:['Réfrigérateur / congélateur',0,0,0,0,/frigo|r[ée]frig[ée]rateur|cong[ée]lateur/i],
  hotte:['Hotte',0,0,0,0,/\bhotte\b/i]};
const TK_PLUMB={evier:[55,45],lavabo:[55,50],douche:[105,0],baignoire:[65,0],wc:[15,0],ll:[90,70],lv:[45,45],ce:[150,120]};// hauteurs courantes : arrivées, évacuation (0 = au sol)
const TK_SLOPE=2;// pente d'évacuation retenue (cm/m), dans la fourchette courante de 1 à 3 cm/m
let TECH={show:false,place:'',app:''};
const hasK=(o,k)=>Object.prototype.hasOwnProperty.call(o,k);
const tkFree=p=>!!TK[p.t][4]||!!p.sol;
function cleanTech(raw,n){const o={pts:[]};if(!obj(raw))return o;const num=(v,lo,hi,d)=>{const x=+v;return v!==''&&v!=null&&Number.isFinite(x)?Math.max(lo,Math.min(hi,x)):d};
  o.pts=arr(raw.pts).filter(p=>obj(p)&&p.id&&hasK(TK,p.t)).slice(0,400).map(p=>{const sol=p.sol===true&&!TK[p.t][4],q={id:String(p.id).replace(/[^\w-]/g,'').slice(0,64)||uid(),t:p.t,h:num(p.h,0,500,TK[p.t][3]??0),app:hasK(TAPP,p.app)?p.app:'',ex:p.ex===true,sol,note:typeof p.note==='string'?p.note.slice(0,160):''};if(p.t==='dcl'&&+p.n>1)q.n=Math.min(30,Math.round(+p.n));
    if(TK[p.t][4]||sol){q.x=Math.round(num(p.x,-5000,5000,0));q.y=Math.round(num(p.y,-5000,5000,0))}else{const wv=Math.round(+p.wall);q.wall=Number.isFinite(wv)&&wv>=0&&wv<n?wv:-1;q.offset=Math.round(num(p.offset,0,5000,0))}return q})
    .filter(q=>q.x!=null||(q.wall>=0&&q.wall<n));return o}
function techOf(r){if(!obj(r.tech)||!Array.isArray(r.tech.pts))r.tech={pts:[]};return r.tech}
const techPts=r=>techOf(r).pts.filter(p=>hasK(TK,p.t)&&(tkFree(p)||r.walls[p.wall]));
// position sur le plan (k : décalage vers l'intérieur de la pièce, en cm)
function techXY(W,p,k=0){if(tkFree(p))return[+p.x||0,+p.y||0];const w=W[p.wall];if(!w)return[0,0];const t=Math.max(0,Math.min(w.len,+p.offset||0));return[w.A[0]+w.ux*t+w.nx*k,w.A[1]+w.uy*t+w.ny*k]}
function tkSnap(W,x,y){let b=null;W.forEach((w,wi)=>{if(!w.len)return;const t=Math.max(0,Math.min(w.len,(x-w.A[0])*w.ux+(y-w.A[1])*w.uy)),d=Math.hypot(w.A[0]+w.ux*t-x,w.A[1]+w.uy*t-y);if(!b||d<b.d)b={wall:wi,offset:Math.round(t),d}});return b}
function tkApps(r){const out=[];r.items.filter(i=>!i.test&&!i.prop).forEach(it=>Object.entries(TAPP).forEach(([k,a])=>{if(a[5].test($fr(it.name)))out.push({k,it})}));return out}
const tkKitchen=(r,A)=>r.type==='Cuisine'||A.some(a=>a.k==='evier'||a.k==='plaque');
const tkBath=(r,A)=>/bain|salle d'eau|douche/i.test($fr(`${r.type} ${r.name}`))||A.some(a=>a.k==='douche'||a.k==='baignoire');
const tkWC=r=>/\bwc\b|toilette/i.test($fr(r.name));
const tkMain=r=>/chambre|salon|séjour|salle à manger|bureau/i.test(r.type||'')||(r.type==='Autre'&&roomM2(r)>=12);
function tkNeed(r,A){const a=roomM2(r),ty=r.type||'';
  if(tkBath(r,A)&&!/chambre|salon|séjour/i.test(ty))return{n:1,why:$t('salle d\'eau : au moins 1 prise hors volumes')};
  if(/chambre/i.test(ty)||ty==='Bureau')return{n:3,why:$h`${ty.toLowerCase()} : au moins 3 prises`};
  if(/salon|séjour|salle à manger/i.test(ty)||(ty==='Autre'&&a>=12))return{n:a<28?5:7,why:$h`${ty==='Autre'?$t('pièce principale (comptée comme un séjour)'):ty.toLowerCase()} de ${fmtM2(a)} : au moins ${a<28?5:7} prises`};
  if(ty==='Cuisine')return{n:a<4?3:6,why:a<4?$t('cuisine de moins de 4 m² : au moins 3 prises'):$t('cuisine : au moins 6 prises, dont 4 au-dessus du plan de travail')};
  if(tkWC(r))return{n:0,why:''};return a>4?{n:1,why:$t('pièce de plus de 4 m² : au moins 1 prise')}:{n:0,why:''}}
// distance horizontale d'un point aux volumes d'une douche ou d'une baignoire (0 : au-dessus du receveur)
function tkVol(r,A,x,y){let v=0;A.filter(a=>a.k==='douche'||a.k==='baignoire').forEach(({it})=>{const d=ptPolyDist(x,y,corners(it)),z=d<1?1:d<60?2:0;if(z&&(!v||z<v))v=z});return v}
// partie du mur occupée par un meuble posé dos au mur
function tkSpan(r,W,it){const q=lpWall(r,W,...lpAt(it,0,-(+it.d||0)/2));return q?{wi:q.wi,t:q.t,a:q.t-(+it.w||0)/2,b:q.t+(+it.w||0)/2,h:+it.h||85}:null}

/* ---------- Proposition automatique ---------- */
function techAuto(r){const W=wallInfo(r),Pl=poly(r),items=r.items.filter(i=>!i.test&&!i.prop),out=[],A=tkApps(r),kit=tkKitchen(r,A),bath=tkBath(r,A);
  if(!Pl.length||roomM2(r)<.5||gap(r)>5)return null;
  const hotS=A.filter(a=>a.k==='evier'||a.k==='plaque').map(a=>tkSpan(r,W,a.it)).filter(Boolean),TOP=new Set(['prise','prise2','inter','vv','rj45','tv']);
  // jamais au-dessus de l'évier ni des plaques : la prise est décalée sur le côté le plus proche
  const unHot=(t,wall,o,h,app)=>{if(!TOP.has(t)||app==='hotte')return o;const z=hotS.find(z=>z.wi===wall&&o>z.a-10&&o<z.b+10&&h>=z.h-5);if(!z)return o;const L0=z.a-15,R0=z.b+15;return(o-L0<R0-o&&L0>=10)||R0>W[wall].len-10?Math.max(10,L0):R0};
  const P=(t,wall,offset,h,more)=>{const q={id:uid(),t,wall,offset:0,h,app:'',ex:false,sol:false,note:'',...more};q.offset=Math.round(Math.max(0,Math.min(W[wall].len,q.ex?offset:unHot(t,wall,offset,h,q.app))));out.push(q);return q};
  const F=(t,x,y,more)=>{const q={id:uid(),t,x:Math.round(x),y:Math.round(y),h:TK[t][3]??0,app:'',ex:false,sol:false,note:'',...more};out.push(q);return q};
  const atW=(x,y)=>lpWall(r,W,x,y),isSoc=p=>p.t==='prise'||p.t==='prise2';
  const near=(wi,t,d,f=isSoc)=>out.some(p=>f(p)&&!tkFree(p)&&p.wall===wi&&Math.abs(p.offset-t)<d);
  const want=(it,t,u,v,h,note)=>{const q=atW(...lpAt(it,u,v));if(!q||near(q.wi,q.t,60)||(bath&&tkVol(r,A,q.x,q.y)))return null;return P(t,q.wi,q.t,h,{note})};
  /* 1. prises déjà en place */
  r.ops.filter(o=>o.type==='prise'&&W[o.wall]).forEach(o=>P('prise',o.wall,(+o.offset||0)+(+o.width||0)/2,+o.sill||30,{ex:true,note:'existante'}));
  /* 2. éclairage : points du plan d'éclairage (général et appliques), sinon un point au centre */
  const LPp=lpPlan(r);let nL=0;
  if(!LPp.err){const sp=LPp.L.filter(l=>l.t==='spots');if(sp.length){F('dcl',sp.reduce((a,l)=>a+l.x,0)/sp.length,sp.reduce((a,l)=>a+l.y,0)/sp.length,{n:sp.length,note:$h`alimentation des ${sp.length} spots encastrés (n° ${sp.map(l=>l.n).join(', ')} du plan d'éclairage)`});nL++}
    LPp.L.filter(l=>(l.main||l.t==='suspension')&&l.t!=='spots').forEach(l=>{F('dcl',l.x,l.y,{note:$h`${LP_KIND[l.t][0].toLowerCase()} n° ${l.n} du plan d'éclairage`});nL++});LPp.fil.forEach(f=>P('applique',f.wi,f.t,Math.round(f.h||190),{note:$h`applique n° ${f.n} du plan d'éclairage`}))}
  if(!nL){const[cx,cy]=centroid(Pl);F('dcl',inPoly(cx,cy,Pl)?cx:Pl[0][0]+40,inPoly(cx,cy,Pl)?cy:Pl[0][1]+40,{note:$t('éclairage général')})}
  /* 3. commandes : à chaque porte, côté poignée (à l'opposé des gonds), va-et-vient avec la tête de lit */
  const doors=r.ops.filter(o=>o.type==='porte'&&W[o.wall]),bed=items.find(isBed);
  doors.forEach(o=>{const w=W[o.wall],a=+o.offset||0,b=a+(+o.width||0),t=b+15<=w.len-5?b+15:Math.max(5,a-15);P(bed&&doors.length===1?'vv':'inter',o.wall,t,110,{note:$t('à l\'entrée, côté poignée')})});
  if(!doors.length){const o=r.ops.find(x=>x.type==='porte-fenetre'&&W[x.wall]);if(o){const w=W[o.wall],b=(+o.offset||0)+(+o.width||0);P('inter',o.wall,Math.min(w.len-5,b+15),110,{note:$t('près de la porte-fenêtre (aucune porte saisie)')})}}
  /* 4. prises des lampes proposées par le plan d'éclairage */
  if(!LPp.err)LPp.soc.filter(s=>!s.ex).forEach(s=>{if(!near(s.wi,s.t,30))P(s.n>1?'prise2':'prise',s.wi,s.t,s.h,{note:$h`lampe${s.use.length>1?'s':''} n° ${s.use.join(', ')} du plan d'éclairage`})});
  /* 5. prises près des meubles */
  if(bed){const hs=[1,-1].map(s=>{const[x,y]=lpAt(bed,0,s*bed.d/2);return{s,d:Math.min(...W.map(w=>dSeg(x,y,w.A[0],w.A[1],w.B[0],w.B[1])))}}).sort((p,q)=>p.d-q.d)[0].s;
    [-1,1].forEach(sd=>want(bed,'prise2',sd*(bed.w/2+20),hs*(bed.d/2-10),30,$t('chevet (lampe, chargeur)')));
    if(doors.length===1){const q=atW(...lpAt(bed,bed.w/2+20,hs*(bed.d/2-10)));if(q)P('vv',q.wi,q.t,90,{note:$t('tête de lit : éteindre sans se relever')})}}
  items.filter(i=>LP_RX.desk.test($fr(i.name))&&!isBed(i)).slice(0,2).forEach(d=>{want(d,'prise2',0,-d.d/2,30,$h`bureau « ${d.name} »`)});
  items.filter(i=>LP_RX.tv.test($fr(i.name))).slice(0,1).forEach(t=>{const p=want(t,'prise2',-20,-t.d/2,30,$t('télé et box'));const q=atW(...lpAt(t,20,-t.d/2));if(q){P('tv',q.wi,q.t,30,{note:$h`derrière « ${t.name} »`});P('rj45',q.wi,q.t+15,30,{note:$t('box ou télé')})}else if(p)P('rj45',p.wall,p.offset+20,30,{note:$t('box ou télé')})});
  items.filter(i=>LP_RX.sofa.test($fr(i.name))).slice(0,1).forEach(s=>want(s,'prise',s.w/2+20,-s.d/2+10,30,$h`bout de « ${s.name} »`));
  /* 6. cuisine : prises au-dessus du plan de travail (jamais au-dessus de l'évier ni des plaques), circuits spécialisés, hotte */
  const combo=new Set(A.filter(a=>a.k==='evier').map(a=>a.it).filter(it=>A.some(b=>b.k==='plaque'&&b.it===it)));
  if(kit){const work=items.filter(i=>LP_RX.work.test($fr(i.name))||A.some(a=>a.it===i&&(a.k==='evier'||a.k==='plaque'))),hot=hotS;
    const cand=[];work.map(i=>tkSpan(r,W,i)).filter(Boolean).forEach(s=>{for(let t=Math.max(15,s.a+10);t<=Math.min(W[s.wi].len-15,s.b-10);t+=10)if(!hot.some(z=>z.wi===s.wi&&t>z.a-10&&t<z.b+10))cand.push({wi:s.wi,t})});
    const nW=r.type==='Cuisine'&&roomM2(r)>=4?4:2,pick=[];
    for(let k=0;k<nW&&cand.length;k++){let best=null;cand.forEach(c=>{const d=Math.min(1e4,...pick.map(p=>p.wi===c.wi?Math.abs(p.t-c.t):300));if(!best||d>best.d)best={...c,d}});if(best.d<40)break;pick.push(best)}
    pick.forEach(c=>P('prise',c.wi,c.t,110,{note:$t('au-dessus du plan de travail')}))}
  A.forEach(({k,it})=>{const a=TAPP[k],s=tkSpan(r,W,it);if(!s)return;const sh=combo.has(it)?(k==='plaque'?-(+it.w||0)/4:k==='evier'?(+it.w||0)/4:0):0,t=s.t+sh;
    if(a[4])P('spe',s.wi,t+(k==='ll'||k==='lv'?25:0),k==='plaque'||k==='four'?15:k==='ce'?150:30,{app:k,note:`${a[4]} A`});
    if(k==='frigo')P('prise',s.wi,t,30,{app:k,note:$t('réfrigérateur')});
    if(k==='plaque')P('prise',s.wi,t,190,{app:'hotte',note:$t('hotte (1,80 m au moins)')});
    const hp=TK_PLUMB[k];if(!hp)return;
    if(a[1])P('ef',s.wi,t+10,hp[0],{app:k});if(a[2])P('ec',s.wi,t-10,hp[0],{app:k});
    if(a[3]){if(!hp[1]){const[x,y]=k==='wc'?lpAt(it,0,-(+it.d||0)/2+20):[+it.x||0,+it.y||0];F('evac',x,y,{sol:true,h:0,app:k,note:k==='wc'?$t('sortie au sol (ou horizontale à ≈ 18 cm)'):$t('siphon au sol')})}else P('evac',s.wi,t,hp[1],{app:k})}});
  /* 7. ventilation : bouche d'extraction en cuisine (ou au coin cuisine), en salle d'eau et aux WC */
  if(kit||bath||tkWC(r)){const src=A.find(a=>a.k==='plaque')||A.find(a=>a.k==='douche'||a.k==='baignoire')||A.find(a=>a.k==='wc');let[x,y]=src?lpAt(src.it,0,-(+src.it.d||0)/2+25):centroid(Pl);if(!inPoly(x,y,Pl))[x,y]=centroid(Pl);F('vmc',x,y,{note:kit?$t('extraction cuisine'):$t('extraction pièce humide')})}
  /* 8. réseau : une prise RJ45 par pièce principale, avec une prise de courant à côté */
  if(tkMain(r)&&!out.some(p=>p.t==='rj45')){const d=items.find(i=>LP_RX.desk.test($fr(i.name))&&!isBed(i));let q=d&&atW(...lpAt(d,25,-d.d/2));if(!q){const wi=W.map((w,i)=>[w.len,i]).sort((a,b)=>b[0]-a[0])[0][1];q=atW(W[wi].A[0]+W[wi].ux*W[wi].len/2,W[wi].A[1]+W[wi].uy*W[wi].len/2)}
    if(q){P('rj45',q.wi,q.t,30,{note:$t('réseau (box, ordinateur)')});if(!near(q.wi,q.t,50))P('prise',q.wi,q.t+15,30,{note:$t('à côté de la prise RJ45')})}}
  /* 9. compléter jusqu'au nombre de prises de référence, en les répartissant le long des murs */
  const N=tkNeed(r,A).n,cnt=()=>out.filter(isSoc).filter(p=>p.app!=='hotte'&&p.h<=130).length;
  const pos=out.filter(isSoc).map(p=>techXY(W,p));
  for(let guard=0;cnt()<N&&guard<12;guard++){let best=null;W.forEach((w,wi)=>{for(let t=20;t<=w.len-20;t+=10){
      if(r.ops.some(o=>o.wall===wi&&(o.type==='porte'||o.type==='porte-fenetre')&&t>(+o.offset||0)-15&&t<(+o.offset||0)+(+o.width||0)+15))continue;
      if(hotS.some(z=>z.wi===wi&&t>z.a-10&&t<z.b+10))continue;
      const x=w.A[0]+w.ux*t,y=w.A[1]+w.uy*t;if(bath&&tkVol(r,A,x,y))continue;
      const hid=items.some(it=>(+it.h||0)>100&&ptPolyDist(x+w.nx*10,y+w.ny*10,corners(it))<1),d=Math.min(600,...pos.map(([a,b])=>Math.hypot(a-x,b-y)))-(hid?400:0);
      if(!best||d>best.d)best={wi,t,d,x,y}}});
    if(!best)break;P('prise',best.wi,best.t,bath?110:30,{note:bath?$t('hors volumes (miroir, sèche-cheveux)'):$t('répartie sur les murs')});pos.push([best.x,best.y])}
  return out}

/* ---------- Contrôles indicatifs ---------- */
function techChecks(r){const W=wallInfo(r),pts=techPts(r),A=tkApps(r),out=[],bad=new Set(),H=+r.height||250,kit=tkKitchen(r,A),bath=tkBath(r,A),ty=r.type||'';
  const add=(lv,t,ids=[])=>{out.push({lv,t});if(lv!=='k')ids.forEach(i=>bad.add(i))};
  if(!pts.length)return{out,bad,empty:true};
  const C=techCodes(r),nm=p=>C.get(p.id),of=(...t)=>pts.filter(p=>t.includes(p.t)),xy=p=>techXY(W,p),wallPt=p=>!tkFree(p);
  const soc=of('prise','prise2').filter(p=>p.app!=='hotte'),N=tkNeed(r,A);
  /* nombre de prises (une prise double comptée pour une, par prudence) */
  if(N.n)add(soc.length>=N.n?'k':'w',$h`Prises : ${soc.length} pour ${N.n} attendues (${N.why}).`);
  if(kit){const work=r.items.filter(i=>!i.test&&!i.prop&&(LP_RX.work.test($fr(i.name))||A.some(a=>a.it===i&&(a.k==='evier'||a.k==='plaque')))),top=soc.filter(p=>wallPt(p)&&p.h>=90&&p.h<=130);
    if(ty==='Cuisine'&&roomM2(r)>=4)add(top.length>=4?'k':'w',$h`Plan de travail : ${top.length} prise${top.length>1?'s':''} entre 90 et 130 cm, 4 attendues au-dessus du plan de travail.`);
    else if(ty!=='Cuisine'){const z=soc.filter(p=>{const[x,y]=xy(p);return work.some(i=>ptPolyDist(x,y,corners(i))<120)});add(z.length>=3?'k':'w',$h`Coin cuisine : ${z.length} prise${z.length>1?'s':''} à moins de 1,20 m des meubles de cuisine ; l'app retient le repère d'une cuisine de moins de 4 m² (3 prises).`)}}
  /* éclairage et commandes */
  const lum=of('dcl','applique');if(!lum.length)add('w','Aucun point d\'éclairage : la norme demande au moins un point lumineux commandé (DCL) au plafond ou en applique dans chaque pièce.');
  const cmd=of('inter','vv');if(lum.length&&!cmd.length)add('w','Aucun interrupteur saisi pour commander l\'éclairage.');
  r.ops.filter(o=>o.type==='porte'&&W[o.wall]).forEach(o=>{const w=W[o.wall],a=+o.offset||0,b=a+(+o.width||0),E=[a,b].map(t=>[w.A[0]+w.ux*t,w.A[1]+w.uy*t]);
    if(!cmd.some(p=>{const[x,y]=xy(p);return E.some(([u,v])=>Math.hypot(u-x,v-y)<=60)}))add('w',$h`Porte du mur ${L(o.wall)} : aucun interrupteur à moins de 60 cm de l'ouverture. On le place à l'entrée, côté poignée.`)});
  /* hauteurs */
  of('prise','prise2','spe','rj45','tv').filter(wallPt).forEach(p=>{if(p.h<5)add('e',$h`${nm(p)} : axe à ${fmt(p.h)} cm, trop bas (5 cm au moins au-dessus du sol fini).`,[p.id]);
    else if(p.h>130&&p.h<180&&p.app!=='hotte'&&p.t!=='spe')add('w',$h`${nm(p)} : axe à ${fmt(p.h)} cm, au-dessus du repère de 1,30 m (accepté à 1,80 m et plus pour une hotte ou une prise cachée au-dessus des meubles hauts).`,[p.id]);
    if(p.app==='hotte'&&p.h<180)add('w',$h`${nm(p)} (hotte) : à placer à 1,80 m au moins.`,[p.id])});
  cmd.filter(wallPt).forEach(p=>{if(p.h<90||p.h>130)add('w',$h`${nm(p)} : commande à ${fmt(p.h)} cm ; repère courant entre 90 et 130 cm (accessibilité).`,[p.id])});
  /* rien au-dessus de l'évier ni des plaques */
  A.filter(a=>a.k==='evier'||a.k==='plaque').forEach(({k,it})=>{const s=tkSpan(r,W,it);if(!s)return;
    of('prise','prise2','inter','vv','rj45','tv').filter(p=>wallPt(p)&&p.wall===s.wi&&p.offset>s.a&&p.offset<s.b&&p.h>=s.h-5&&p.app!=='hotte').forEach(p=>add('e',$h`${nm(p)} est au-dessus ${k==='evier'?$t('de l\'évier'):$t('des plaques')} « ${it.name} » : interdit, décale-la${p.t==='inter'||p.t==='vv'?'':$t(' hors de leur aplomb')}.`,[p.id]))});
  /* circuits spécialisés */
  A.filter(a=>TAPP[a.k][4]).forEach(({k,it})=>{if(!of('spe').some(p=>p.app===k))add('w',$h`« ${it.name} » : prévois un circuit spécialisé ${TAPP[k][4]} A${k==='plaque'?$t(' (câble 6 mm², sortie de câble ou prise 32 A)'):''} pour ${TAPP[k][0].toLowerCase()}.`)});
  of('spe').filter(p=>!p.app).forEach(p=>add('w',$h`${nm(p)} : précise l'appareil (lave-linge, four, plaque…) pour connaître le calibre du circuit.`,[p.id]));
  /* salle d'eau : volumes autour de la douche ou de la baignoire */
  if(A.some(a=>a.k==='douche'||a.k==='baignoire')){
    pts.filter(p=>TK[p.t][1]==='e'&&wallPt(p)&&p.h<225).forEach(p=>{const[x,y]=xy(p),v=tkVol(r,A,x,y);if(!v)return;
      if(p.t==='prise'||p.t==='prise2'||p.t==='spe'||p.t==='rj45'||p.t==='tv')add('e',$h`${nm(p)} est dans le volume ${v} de la douche ou de la baignoire : prise interdite (en volume 2, seule une prise rasoir à transformateur de séparation est admise).`,[p.id]);
      else if(p.t==='inter'||p.t==='vv')add(v===1?'e':'w',v===1?$h`${nm(p)} est dans le volume 1 : interrupteur interdit.`:$h`${nm(p)} est dans le volume 2 : seulement en classe II, protégé par un différentiel 30 mA et hors de portée depuis la douche.`,[p.id]);
      else if(p.t==='applique')add(v===1?'e':'w',v===1?$h`${nm(p)} est dans le volume 1 : seulement un luminaire très basse tension (12 V), transformateur hors volumes.`:$h`${nm(p)} est dans le volume 2 : luminaire classe II, protégé par un différentiel 30 mA.`,[p.id])});
    A.filter(a=>a.k==='ll'||a.k==='sl').forEach(({it})=>{const c=corners(it);if(A.some(b=>(b.k==='douche'||b.k==='baignoire')&&pdist(c,corners(b.it))<60))add('e',$h`« ${it.name} » est à moins de 60 cm de la douche ou de la baignoire : interdit dans les volumes 0, 1 et 2.`)});
    add('k','Volumes de sécurité dessinés sur le plan (volume 2 : 60 cm autour du receveur, jusqu\'à 2,25 m). Sans receveur (douche à l\'italienne), le volume 1 s\'étend à 1,20 m autour de la pomme de douche.')}
  if(bath&&!A.some(a=>a.k==='douche'||a.k==='baignoire'))add('w','Salle d\'eau sans douche ni baignoire sur le plan : ajoute-la comme meuble pour que l\'app vérifie les volumes.');
  /* réseau */
  if(tkMain(r)&&!of('rj45').length)add('w','Pièce principale sans prise RJ45 : la norme en demande au moins une, avec une prise de courant à côté.');
  of('rj45').forEach(p=>{const[x,y]=xy(p);if(!soc.some(q=>{const[u,v]=xy(q);return Math.hypot(u-x,v-y)<=60}))add('w',$h`${nm(p)} : ajoute une prise de courant à côté (box, ordinateur).`,[p.id])});
  /* eau et évacuations */
  A.filter(a=>TK_PLUMB[a.k]).forEach(({k,it})=>{const a=TAPP[k],c=corners(it),close=(t)=>of(t).filter(p=>(!p.app||p.app===k)&&ptPolyDist(...xy(p),c)<=150);const miss=[];
    if(a[1]&&!close('ef').length)miss.push($t('eau froide'));if(a[2]&&!close('ec').length)miss.push($t('eau chaude'));if(a[3]&&!close('evac').length)miss.push($h`évacuation Ø ${a[3]}`);
    if(miss.length)add('w',$h`« ${it.name} » : il manque ${miss.join(', ')} à moins de 1,50 m.`)});
  of('evac').forEach(p=>{if(p.app&&TAPP[p.app][3]===0)add('w',$h`${nm(p)} : ${TAPP[p.app][0].toLowerCase()} sans évacuation, vérifie l'appareil choisi.`,[p.id])});
  const ch=of('chute');
  if(of('evac').length&&!ch.length)add('w','Place la chute (colonne d\'évacuation de l\'immeuble) sur le plan : l\'app calcule alors la pente de chaque évacuation.');
  if(ch.length)of('evac').forEach(p=>{const[x,y]=xy(p),c=ch.map(q=>({q,d:Math.hypot(xy(q)[0]-x,xy(q)[1]-y)})).sort((a,b)=>a.d-b.d)[0],drop=c.d/100*TK_SLOPE,dia=p.app?TAPP[p.app][3]:40,top=p.app==='wc'&&p.sol?18:p.sol?0:p.h,room=top-(+c.q.h||0);
    const t=$h`${nm(p)}${p.app?$h` (${TAPP[p.app][0].toLowerCase()}, Ø ${dia})`:''} : ${fmt1(c.d/100)} m jusqu'à la chute ${nm(c.q)}, soit ≈ ${fmt(Math.ceil(drop))} cm de pente à ${TK_SLOPE} cm/m (fourchette 1 à 3 cm/m)`;
    if(drop<=room)add('k',$h`${t} : ça passe (${fmt(room)} cm disponibles).`);else add('w',$h`${t}, mais seulement ${fmt(Math.max(0,room))} cm disponibles : ${p.sol?$t('receveur surélevé, sol décaissé ou relevage (pompe)'):$t('remonte la sortie, rapproche l\'appareil de la chute ou prévois une pompe de relevage')}.`,[p.id]);
    if(p.app==='wc'&&c.d>300)add('w',$h`${nm(p)} : WC à plus de 3 m de la chute, une longueur que les plombiers évitent en Ø 100 ; envisage de rapprocher le WC ou un broyeur.`,[p.id])});
  /* ventilation */
  if((kit||bath||tkWC(r))&&!of('vmc').length)add('w',$h`Pas de bouche d'extraction VMC : on en attend une en cuisine${kit&&ty!=='Cuisine'?$t(' (ici le coin cuisine)'):''}, en salle d'eau et aux WC.`);
  /* chambres : révision 2024 */
  if(/chambre/i.test(ty))add('k','Révision 2024 de la norme : un dispositif de protection contre les défauts d\'arc est recommandé en tête du circuit des prises des chambres (à voir avec l\'électricien).');
  return{out,bad}}
function techCodes(r){const n={},m=new Map();techPts(r).forEach(p=>{const c=TK[p.t][2];n[c]=(n[c]||0)+1;m.set(p.id,c+n[c])});return m}

/* ---------- Tableau électrique : estimation pour tout le logement ---------- */
function techBoard(){let lum=0,soc=0,kso=0,rooms=0,vmc=0;const spe=[];
  S.rooms.forEach(r=>{const pts=techPts(r);if(!pts.length)return;rooms++;const A=tkApps(r),W=wallInfo(r),work=r.items.filter(i=>!i.test&&!i.prop&&(LP_RX.work.test($fr(i.name))||A.some(a=>a.it===i&&(a.k==='evier'||a.k==='plaque'))));
    pts.forEach(p=>{if(p.t==='dcl'||p.t==='applique')lum+=+p.n>1?+p.n:1;else if(p.t==='prise'||p.t==='prise2'){const k=p.t==='prise2'?2:1,inK=r.type==='Cuisine'||(tkKitchen(r,A)&&work.some(i=>ptPolyDist(...techXY(W,p),corners(i))<120));if(inK)kso+=k;else soc+=k}else if(p.t==='spe')spe.push({app:p.app,room:r.name});else if(p.t==='vmc')vmc++})});
  if(!rooms)return null;
  const cL=Math.ceil(lum/8),cP=Math.ceil(soc/12),cK=kso?Math.max(1,Math.ceil(kso/12)):0,cS=spe.length,cV=vmc?1:0,n=cL+cP+cK+cS+cV,typeA=spe.filter(s=>s.app==='plaque'||s.app==='ll').length;
  return{rooms,lum,soc,kso,spe,vmc,cL,cP,cK,cS,cV,n,dd:Math.max(2,Math.ceil(n/8)),typeA}}
function boardHTML2(B){if(!B)return'';const sp=B.spe.map(s=>$h`${s.app?TAPP[s.app][0].toLowerCase():$t('appareil à préciser')} (${s.app?TAPP[s.app][4]:20} A)`);
  return $h`<h4 style="margin:16px 0 4px">Tableau électrique : estimation pour tout le logement</h4><div class="res" style="margin-top:6px"><p style="margin:0">${B.rooms} pièce${B.rooms>1?'s':''} avec un plan technique · <b>${B.n} circuits</b> environ :</p><ul style="margin:6px 0 0;padding-left:18px">
  <li>Éclairage : ${B.cL} circuit${B.cL>1?'s':''} pour ${B.lum} point${B.lum>1?'s':''} lumineux (8 au plus par circuit, 1,5 mm², 16 A).</li>
  <li>Prises : ${B.cP} circuit${B.cP>1?'s':''} pour ${B.soc} socle${B.soc>1?'s':''} (12 au plus par circuit en 2,5 mm² / 20 A ; 8 au plus en 1,5 mm² / 16 A).</li>
  ${B.cK?$h`<li>Prises de la cuisine : ${B.cK} circuit${B.cK>1?'s':''} dédié${B.cK>1?'s':''} pour ${B.kso} socle${B.kso>1?'s':''}.</li>`:''}
  ${B.cS?$h`<li>Circuits spécialisés : ${B.cS} (${esc(sp.join(', '))}).</li>`:''}
  ${B.cV?$h`<li>VMC : 1 circuit.</li>`:''}
  <li>Interrupteurs différentiels 30 mA : ${B.dd} au moins (un pour 8 circuits environ)${B.typeA?$t(', dont un de type A pour la plaque et le lave-linge'):''}.</li></ul>
  <p class="note">Ici une prise double compte pour 2 socles dans les circuits et pour 1 seule dans le nombre minimal de prises d'une pièce : c'est le choix prudent. Ordre de grandeur pour préparer le devis ; l'électricien fixe le schéma réel.</p></div>`}

/* ---------- Texte pour l'électricien et le plombier ---------- */
function tkWhere(r,W,p){if(!tkFree(p)){const w=r.walls[p.wall];return $h`mur ${L(p.wall)}${w&&w.label?$h` (${w.label})`:''}, à ${fmt(p.offset)} cm du coin ${p.wall+1}, ${TK[p.t][4]?'':p.h===0?$t('au ras du sol'):$h`axe à ${fmt(p.h)} cm du sol`}`.replace(/, $/,'')}
  const[x,y]=techXY(W,p),d=W.map((w,i)=>({i,d:dSeg(x,y,w.A[0],w.A[1],w.B[0],w.B[1])})).sort((a,b)=>a.d-b.d).slice(0,2);return $h`${TK[p.t][4]?$t('au plafond'):$t('au sol')}, à ${d.map(q=>$h`${fmt(q.d)} cm du mur ${L(q.i)}`).join($t(' et '))}`}
function tkLine(r,W,C,p){const a=p.app?TAPP[p.app]:null;return $h`${C.get(p.id)} · ${TK[p.t][0]}${p.n>1?$h` (${p.n} spots)`:''}${a?$h` · ${a[0]}${p.t==='spe'?$h` (${a[4]} A)`:p.t==='evac'&&a[3]?$h` (Ø ${a[3]})`:''}`:''}${p.ex?$t(' · existante'):''} · ${tkWhere(r,W,p)}${p.note&&!p.ex?$h` · ${p.note}`:''}`}
function techText(r){const W=wallInfo(r),C=techCodes(r),pts=techPts(r),K=techChecks(r),g=k=>pts.filter(p=>TK[p.t][1]===k);
  return[$h`Plan technique · ${r.name} (${r.type}, ${fmtM2(roomM2(r))}, hauteur ${fmt(+r.height||250)} cm)`,$t('Repères : distances depuis le coin de départ de chaque mur (numéros des coins sur le plan), hauteurs depuis le sol fini, à l\'axe.'),'',
    $t('ÉLECTRICITÉ'),...g('e').map(p=>'- '+tkLine(r,W,C,p)),'',$t('PLOMBERIE ET VENTILATION'),...g('p').map(p=>'- '+tkLine(r,W,C,p)),'',
    $t('CONTRÔLES INDICATIFS'),...K.out.map(c=>$h`${c.lv==='e'?$t('[À CORRIGER]'):c.lv==='w'?$t('[À VÉRIFIER]'):'[OK]'} ${c.t}`),'',
    $t('Repères indicatifs inspirés de la NF C 15-100 et des règles courantes de plomberie. Ce document ne remplace pas l\'étude et le contrôle d\'un électricien ou d\'un plombier.')].join('\n')}
function techAllText(){const rs=S.rooms.filter(r=>techPts(r).length),B=techBoard();if(!rs.length)return'';
  const bt=B?[$t('TABLEAU ÉLECTRIQUE (estimation, tout le logement)'),$h`- Éclairage : ${B.cL} circuit(s) pour ${B.lum} point(s)`,$h`- Prises : ${B.cP} circuit(s) pour ${B.soc} socle(s)`,B.cK?$h`- Prises cuisine : ${B.cK} circuit(s) dédié(s) pour ${B.kso} socle(s)`:'',B.cS?$h`- Circuits spécialisés : ${B.spe.map(s=>s.app?$h`${TAPP[s.app][0]} ${TAPP[s.app][4]} A`:$t('à préciser')).join(', ')}`:'',B.cV?$t('- VMC : 1 circuit'):'',$h`- Interrupteurs différentiels 30 mA : ${B.dd} au moins${B.typeA?$t(' (dont un type A pour plaque et lave-linge)'):''}`,$h`- Total : environ ${B.n} circuits`].filter(Boolean).join('\n'):'';
  return[...rs.map(techText),bt].filter(Boolean).join('\n\n────────\n\n')}

/* ---------- Dessin sur le plan ---------- */
const TK_COL={prise:'#c98a12',prise2:'#c98a12',spe:'#b4441f',inter:'#6a4bb7',vv:'#6a4bb7',dcl:'#8a6a00',applique:'#8a6a00',rj45:'#0f7f8c',tv:'#0f7f8c',ef:'#2f5bea',ec:'#d23c3c',evac:'#5c6b73',chute:'#1f2a2e',vmc:'#12a150'};
function techSVG(r){const pts=techPts(r),A=tkApps(r),W=wallInfo(r);if(!pts.length&&!A.some(a=>a.k==='douche'||a.k==='baignoire'))return'';const C=techCodes(r),K=techChecks(r),p0=poly(r),xs=p0.map(q=>q[0]),ys=p0.map(q=>q[1]),fs=Math.max(9,Math.max(Math.max(...xs)-Math.min(...xs),Math.max(...ys)-Math.min(...ys))/30);let s='';
  A.filter(a=>a.k==='douche'||a.k==='baignoire').forEach(({it})=>{const c=corners({...it,w:(+it.w||0)+120,d:(+it.d||0)+120});s+=$h`<clipPath id="tkclip-${esc(it.id)}"><polygon points="${p0.map(q=>q.join(',')).join(' ')}"/></clipPath><polygon clip-path="url(#tkclip-${esc(it.id)})" points="${c.map(q=>q.join(',')).join(' ')}" fill="#2f5bea" fill-opacity=".07" stroke="#2f5bea" stroke-width="1.5" stroke-dasharray="6 5"/><text x="${c[0][0]}" y="${c[0][1]}" font-size="${fs*.55}" fill="#2f5bea" dx="4" dy="${fs*.7}" clip-path="url(#tkclip-${esc(it.id)})">volume 2</text>`});
  const ch=pts.filter(p=>p.t==='chute');pts.filter(p=>p.t==='evac'&&ch.length).forEach(p=>{const[x,y]=techXY(W,p,10),c=ch.map(q=>techXY(W,q,10)).sort((a,b)=>Math.hypot(a[0]-x,a[1]-y)-Math.hypot(b[0]-x,b[1]-y))[0];s+=`<line x1="${x}" y1="${y}" x2="${c[0]}" y2="${c[1]}" stroke="#5c6b73" stroke-width="3" stroke-dasharray="8 5" opacity=".7"/>`});
  pts.forEach(p=>{const[x,y]=techXY(W,p,tkFree(p)?0:12),col=TK_COL[p.t],rr=fs*.62,code=C.get(p.id),er=K.bad.has(p.id),st=er?'#b4441f':'#fff',sw=er?4:1.5;
    if(p.t==='dcl')s+=`<circle cx="${x}" cy="${y}" r="${rr}" fill="#fff6cf" stroke="${er?'#b4441f':col}" stroke-width="${er?4:2.5}"/><path d="M${x-rr*.7} ${y-rr*.7}L${x+rr*.7} ${y+rr*.7}M${x+rr*.7} ${y-rr*.7}L${x-rr*.7} ${y+rr*.7}" stroke="${col}" stroke-width="2"/>`;
    else if(p.t==='chute')s+=`<rect x="${x-rr}" y="${y-rr}" width="${rr*2}" height="${rr*2}" fill="${col}" stroke="${st}" stroke-width="${sw}"/><circle cx="${x}" cy="${y}" r="${rr*.55}" fill="#fff"/>`;
    else if(p.t==='inter'||p.t==='vv')s+=`<rect x="${x-rr*.8}" y="${y-rr*.8}" width="${rr*1.6}" height="${rr*1.6}" rx="2" fill="${col}" stroke="${st}" stroke-width="${sw}"/>`;
    else s+=`<circle cx="${x}" cy="${y}" r="${p.t==='prise2'?rr*1.05:rr*.85}" fill="${col}" stroke="${st}" stroke-width="${sw}"${p.ex?' stroke-dasharray="3 2"':''}/>`;
    s+=$h`<text x="${x}" y="${y-rr*1.45}" font-size="${fs*.58}" font-weight="700" fill="${col}" text-anchor="middle" dominant-baseline="central" stroke="#fff" stroke-width="3" paint-order="stroke">${esc(code)}</text>`});
  return $h`<g pointer-events="none" data-tk>${s}</g>`}
function tkOverlay(){const svg=$('#planBox svg');if(!svg)return;svg.querySelector('[data-tk]')?.remove();if(!TECH.show||S.view!=='2d')return;const g=document.createElementNS('http://www.w3.org/2000/svg','g');g.innerHTML=techSVG(room());const n=g.firstElementChild;if(n)svg.appendChild(n)}

/* ---------- Carte de l'onglet Plan ---------- */
const tkOpt=(o,v,f=x=>x[0])=>Object.entries(o).map(([k,x])=>$h`<option value="${k}"${k===v?' selected':''}>${esc(f(x))}</option>`).join('');
const tkAppOpts=v=>$h`<option value="">Appareil : aucun</option>${tkOpt(TAPP,v)}`;
function techRow(r,p,C){const free=tkFree(p),n=r.walls.length,num=(f,v,lab,u='cm')=>$h`<label class="f">${lab}<input type="number" inputmode="numeric" step="1" data-tkf="${f}" value="${esc(v)}"></label>`;
  return $h`<div class="res" style="margin-top:8px;padding:10px 12px" data-tkrow="${esc(p.id)}"><div style="display:flex;justify-content:space-between;gap:8px;align-items:center"><b><span style="color:${TK_COL[p.t]}">${esc(C.get(p.id))}</span> · ${esc(TK[p.t][0])}${p.n>1?$h` × ${p.n} spots`:''}${p.ex?$h` <span class="small">(existante)</span>`:''}</b><button class="ghost" data-tkdel style="min-height:34px;padding:4px 10px" aria-label="Supprimer ${esc(C.get(p.id))}">✕</button></div>
  ${p.note&&!p.ex?$h`<div class="small" style="margin:2px 0 6px">${esc(p.note)}</div>`:''}
  <div class="row" style="margin-top:6px">${free?num('x',p.x,$t('x sur le plan'))+num('y',p.y,$t('y sur le plan')):$h`<label class="f">Mur<select data-tkf="wall">${Array.from({length:n},(_,i)=>$h`<option value="${i}"${i===p.wall?' selected':''}>Mur ${L(i)} (coin ${i+1})</option>`).join('')}</select></label>${num('offset',p.offset,$t('Depuis le coin (cm)'))}${TK[p.t][4]?'':num('h',p.h,$t('Hauteur (cm)'))}`}
  ${['spe','ef','ec','evac','prise','prise2'].includes(p.t)?$h`<label class="f">Pour<select data-tkf="app">${tkAppOpts(p.app)}</select></label>`:''}</div></div>`}
function renderTech(){const el=$('#techCard');if(!el||!S)return;const r=room(),pts=techPts(r),C=techCodes(r),K=techChecks(r),B=techBoard(),g=k=>pts.filter(p=>TK[p.t][1]===k);
  const nE=K.out.filter(c=>c.lv==='e').length,nW=K.out.filter(c=>c.lv==='w').length;
  el.innerHTML=$h`<h3>Plan technique : électricité et plomberie</h3><p class="lead">Prises, interrupteurs, points lumineux, réseau, arrivées d'eau, évacuations et VMC, cotés sur les murs, avec des contrôles de base. Pour préparer le devis et en parler avec l'électricien et le plombier.</p>
  <div class="msg w">Repères indicatifs inspirés de la NF C 15-100 et des règles courantes de plomberie. Ils ne remplacent ni l'étude ni le contrôle d'un électricien ou d'un plombier, ni l'attestation Consuel en rénovation complète.</div>
  <div class="bar"><button data-tkauto>${pts.length?$t('Refaire la proposition'):$t('Proposer un plan')} pour cette pièce</button><button class="ghost" data-tkall>Proposer pour toutes les pièces sans plan</button><button class="ghost" data-tkshow>${TECH.show?$t('Masquer'):$t('Voir')} sur le plan</button></div>
  <div class="row" style="margin-top:10px"><label class="f">Point à ajouter<select data-tktype>${['e','p'].map(gp=>$h`<optgroup label="${gp==='e'?$t('Électricité'):$t('Plomberie et ventilation')}">${Object.entries(TK).filter(([,x])=>x[1]===gp).map(([k,x])=>$h`<option value="${k}"${TECH.type===k?' selected':''}>${esc(x[0])}</option>`).join('')}</optgroup>`).join('')}</select></label><label class="f">Pour<select data-tkappnew>${tkAppOpts(TECH.app)}</select></label></div>
  <div class="bar" style="margin-top:0"><button data-tkplace>${TECH.place?$t('Touche le plan… (annuler)'):$t('Placer en touchant le plan')}</button>${pts.length?$h`<button class="ghost" data-tkcopy>Copier pour l'artisan</button><button class="ghost" data-tkclear>Tout effacer</button>`:''}</div>
  ${TECH.place?$h`<p class="small">Touche le plan près d'un mur pour poser « ${esc(TK[TECH.place][0])} »${TK[TECH.place][4]?$t(' (point au plafond : touche l\'endroit voulu)'):TECH.place==='evac'||TECH.place==='chute'?$t(' ; loin des murs, il est posé au sol'):''}.</p>`:''}
  ${K.empty?$h`<p class="small" style="margin-top:10px">Aucun point pour l'instant : « Proposer un plan » part des meubles (lit, bureau, télé, évier, plaques, douche, WC, lave-linge…), des portes et du plan d'éclairage. Tout se corrige ensuite.</p>`:$h`
  <h4 style="margin:14px 0 4px">Contrôles · ${nE?$h`${nE} à corriger`:$t('rien d\'interdit repéré')}${nW?$h`, ${nW} à vérifier`:''}</h4>
  ${K.out.map(c=>$h`<div class="msg ${c.lv}">${esc(c.t)}</div>`).join('')}
  <details style="margin-top:12px"${g('e').length<=12?' open':''}><summary><b>Électricité · ${g('e').length} point${g('e').length>1?'s':''}</b></summary>${g('e').map(p=>techRow(r,p,C)).join('')}</details>
  <details style="margin-top:8px"${g('p').length<=12?' open':''}><summary><b>Plomberie et ventilation · ${g('p').length} point${g('p').length>1?'s':''}</b></summary>${g('p').map(p=>techRow(r,p,C)).join('')||$h`<p class="small">Aucun point d'eau dans cette pièce.</p>`}</details>
  <p class="note">Sur le plan : rond orange prise (plus gros : double), rond rouge circuit spécialisé, carré violet interrupteur, ⊗ point lumineux, rond bleu canard RJ45 / TV, EF bleu, EC rouge, EV gris (pointillés jusqu'à la chute), carré noir chute, rond vert VMC. Contour rouge : point à corriger. Distances depuis le coin de départ de chaque mur, hauteurs à l'axe depuis le sol fini.</p>`}
  ${boardHTML2(B)}`}
function techSave(){save();renderTech();tkOverlay()}
function techSetAuto(rs){const old=rs.map(r=>({r,t:JSON.parse(JSON.stringify(techOf(r)))}));let n=0;rs.forEach(r=>{const a=techAuto(r);if(a){r.tech={pts:a};n++}});techSave();return{n,undo:()=>{old.forEach(({r,t})=>r.tech=t);techSave()}}}
{const dp=drawPlan,al=all;drawPlan=function(){dp();if(S.view!=='apt'){tkOverlay();renderTech()}};all=function(){al();renderTech()}}
document.addEventListener('change',e=>{const t=e.target;if(!t.matches||!S)return;
  if(t.matches('[data-tktype]')){TECH.type=t.value;if(TECH.place)TECH.place=t.value;renderTech();return}
  if(t.matches('[data-tkappnew]')){TECH.app=hasK(TAPP,t.value)?t.value:'';return}
  if(!t.matches('[data-tkf]'))return;const row=t.closest('[data-tkrow]'),r=room(),p=row&&techOf(r).pts.find(x=>x.id===row.dataset.tkrow);if(!p)return;const f=t.dataset.tkf;
  if(f==='app')p.app=hasK(TAPP,t.value)?t.value:'';else if(f==='wall'){const v=Math.round(+t.value);if(v>=0&&v<r.walls.length){p.wall=v;p.offset=Math.min(+p.offset||0,+r.walls[v].len||0)}}
  else{const v=+t.value;if(t.value===''||!Number.isFinite(v))return renderTech();p[f]=Math.round(f==='h'?Math.max(0,Math.min(500,v)):f==='offset'?Math.max(0,Math.min(+r.walls[p.wall].len||0,v)):Math.max(-5000,Math.min(5000,v)))}
  techSave()});
document.addEventListener('click',e=>{const b=e.target.closest&&e.target.closest('[data-tkauto],[data-tkall],[data-tkshow],[data-tkplace],[data-tkcopy],[data-tkclear],[data-tkdel]');if(!b||!S)return;const d=b.dataset,r=room();
  const show2d=()=>{TECH.show=true;if(S.view!=='2d'){S.view='2d';$$('[data-view]').forEach(x=>x.classList.toggle('on',x.dataset.view==='2d'));show2D()}};
  if('tkauto' in d){const R=techSetAuto([r]);if(!R.n)return toast($t('Termine d\'abord le contour de la pièce (il doit se refermer).'));show2d();techSave();toast($h`Plan technique proposé : ${techPts(r).length} points`,R.undo);return}
  if('tkall' in d){const rs=S.rooms.filter(x=>!techPts(x).length);if(!rs.length)return toast($t('Toutes les pièces ont déjà un plan technique.'));const R=techSetAuto(rs);toast(R.n?$h`Plan technique proposé pour ${R.n} pièce${R.n>1?'s':''}`:$t('Aucune pièce au contour fermé.'),R.n?R.undo:null);return}
  if('tkshow' in d){if(TECH.show){TECH.show=false;tkOverlay();renderTech();return}show2d();tkOverlay();renderTech();$('#sheet').scrollIntoView({behavior:'smooth',block:'center'});return}
  if('tkplace' in d){if(TECH.place){TECH.place='';renderTech();return}TECH.place=TECH.type&&hasK(TK,TECH.type)?TECH.type:'prise';show2d();tkOverlay();renderTech();$('#sheet').scrollIntoView({behavior:'smooth',block:'center'});return}
  if('tkcopy' in d){copy(techText(r)+(techBoard()?'\n\n'+techAllText().split('\n\n────────\n\n').pop():'')).then(ok=>toast(ok?$t('Plan technique copié : colle-le dans un message ou une note.'):$t('Copie impossible sur ce navigateur.')));return}
  if('tkclear' in d){const old=techOf(r).pts.slice();r.tech={pts:[]};techSave();toast($t('Plan technique effacé'),()=>{r.tech={pts:old};techSave()});return}
  if('tkdel' in d){const row=b.closest('[data-tkrow]'),T=techOf(r),i=T.pts.findIndex(x=>x.id===row.dataset.tkrow);if(i<0)return;const[p]=T.pts.splice(i,1);techSave();toast($t('Point supprimé'),()=>{T.pts.splice(i,0,p);techSave()})}});
// poser un point en touchant le plan (avant le glisser des meubles)
$('#planBox').addEventListener('pointerdown',e=>{if(!TECH.place||S.view!=='2d'||!S)return;const svg=$('#planBox svg');if(!svg)return;e.stopImmediatePropagation();e.preventDefault();
  const r=room(),W=wallInfo(r),Pl=poly(r),pt=svgPt(svg,e),t=TECH.place,q=tkSnap(W,pt.x,pt.y),app=TECH.app;if(!q)return;
  let p;if(TK[t][4]||((t==='evac'||t==='chute')&&q.d>30)){if(!inPoly(pt.x,pt.y,Pl))return toast($t('Touche l\'intérieur de la pièce.'));p={id:uid(),t,x:Math.round(pt.x),y:Math.round(pt.y),h:TK[t][4]?(TK[t][3]??0):0,sol:!TK[t][4],app,ex:false,note:''}}
  else{if(q.d>80)return toast($t('Touche plus près d\'un mur.'));p={id:uid(),t,wall:q.wall,offset:q.offset,h:TK[t][3]??0,app,ex:false,sol:false,note:''}}
  const T=techOf(r);T.pts.push(p);TECH.place='';TECH.show=true;techSave();toast($h`${TK[t][0]} posé${/^(Prise|Applique|Arrivée|Évacuation|Chute|Bouche)/.test(TK[t][0])?'e':''} : ajuste sa cote dans la liste`,()=>{T.pts=T.pts.filter(x=>x!==p);techSave()})},true);
Object.assign(window.__deco,{drawPlan:()=>drawPlan(),techAuto:()=>techAuto(room()),techChecks:()=>techChecks(room()),techBoard,techText:()=>techText(room()),techAllText,techCodes:()=>techCodes(room())});
/* ---------- Planning de travaux (tout le logement) ----------
   Pour chaque pièce, les lots de travaux (dépose, plomberie, électricité, plaques, carrelage,
   peinture, sol, cuisine, finitions, meubles), avec leur corps de métier, une durée tirée des
   cotes du plan, le séchage à respecter et les dépendances (on ne referme pas un mur avant
   l'électricien, on ne pose pas le parquet avant la dernière couche de peinture…).
   Ordonnancement : chaque corps de métier est une équipe qui ne fait qu'une chose à la fois,
   l'utilisateur aussi (« moi ») ; les artisans travaillent du lundi au vendredi, l'utilisateur selon le
   rythme choisi ; le séchage court en jours calendaires. Durées en demi-journées.
   Tout est gardé dans S.trav : début, rythme, délais de livraison, lots choisis par pièce,
   durées et intervenants modifiés, étapes faites, étapes ajoutées à la main. */
const TV_TR={demol:['Démolition, dépose','#8d6e63'],plomb:['Plombier','#1e88e5'],elec:['Électricien','#e0a100'],plaq:['Plaquiste','#78909c'],carre:['Carreleur','#00897b'],
  menu:['Menuisier','#a1887f'],peint:['Peintre','#7e57c2'],sol:['Poseur de sol','#6d4c41'],cuis:['Cuisiniste','#ef6c00'],nett:['Nettoyage','#607d8b'],meub:['Meubles et déco','#43a047'],autre:['Autre','#9e9e9e']};
const TV_MOI=1.8;// un bricoleur met environ 1,8 fois le temps d'un artisan
const TV_SOLN={stratifie:'parquet flottant',vinyle:'vinyle clipsable',moquette:'moquette',renov:'rénovation du parquet',peinture:'peinture de sol'};
// Lots dans l'ordre d'un chantier. dep : lots qui doivent être finis avant (si absents de la pièce, on remonte à leurs propres prérequis).
const TV_LOTS=[
  {k:'depose',t:'Dépose et démolition',tr:'demol',dep:[],dur:c=>.5+c.A*.06,d:'Anciens revêtements, sanitaires, cloisons à abattre. Prévois l\'évacuation des gravats (sacs, benne ou déchetterie).'},
  {k:'plomb1',t:'Plomberie : réseaux encastrés (1er passage)',tr:'plomb',dep:['depose'],dur:c=>c.wet?1.5:1,def:c=>false,d:'Arrivées d\'eau et évacuations posées avant de refermer murs et sol.'},
  {k:'elec1',t:'Électricité : saignées, gaines, boîtiers (1er passage)',tr:'elec',dep:['depose'],dur:c=>.5+c.A*.06,d:'Gaines et boîtes encastrées avant les plaques et l\'enduit. Nombre de prises et circuits selon la NF C 15-100.'},
  {k:'cloison',t:'Cloisons et doublages',tr:'plaq',dep:['plomb1','elec1'],dur:c=>1+c.P*.08,d:'Rails, montants, isolant, plaques de plâtre (hydrofuges en pièce d\'eau).'},
  {k:'bandes',t:'Bandes et enduits des plaques',tr:'plaq',dep:['cloison'],dur:c=>.5+c.P*.04,lag:1,d:'Bandes, deux passes d\'enduit, ponçage. Séchage d\'une passe à l\'autre.'},
  {k:'ragreage',t:'Ragréage du sol',tr:'carre',dep:['bandes','plomb1','elec1','depose'],dur:c=>.5,lag:2,d:'Sol remis de niveau (3 mm maximum sous la règle de 2 m). Ne pas marcher dessus 24 h, attendre 48 h avant de poser.'},
  {k:'spec',t:'Étanchéité sous carrelage (SPEC)',tr:'carre',dep:['ragreage','bandes','plomb1'],dur:()=>.5,lag:1,d:'Système de protection à l\'eau sous carrelage autour de la douche ou de la baignoire.'},
  {k:'faience',t:'Faïence murale',tr:'carre',dep:['spec','bandes','plomb1'],dur:c=>c.wet?2:1,d:'Crédence de cuisine ou murs de la salle d\'eau, joints compris.'},
  {k:'carrsol',t:'Carrelage au sol',tr:'carre',dep:['faience','ragreage','spec'],dur:c=>.5+c.A/8,lag:1,d:'Calepinage, double encollage, joints le lendemain. Pas de passage pendant 24 h.'},
  {k:'menuis',t:'Menuiseries intérieures (portes, placards)',tr:'menu',dep:['bandes'],dur:()=>1,d:'Blocs-portes, façades de placard, avant la peinture.'},
  {k:'peintprep',t:'Peinture : préparation et impression',tr:'peint',dep:['bandes','menuis','faience','carrsol','elec1'],dur:c=>.5+c.Pt/40,lag:1,d:'Rebouchage, ponçage, lessivage, sous-couche d\'impression.'},
  {k:'peintfin',t:'Peinture : deux couches de finition',tr:'peint',dep:['peintprep'],dur:c=>.5+c.Pt/30,lag:1,d:'Plafond d\'abord, puis murs. Attendre 24 h avant de plaquer un meuble contre un mur.'},
  {k:'sol',t:c=>$h`Sol : ${TV_SOLN[c.works.sol]||$t('parquet flottant ou vinyle')}`,tr:'sol',dep:['peintfin','ragreage'],dur:c=>.5+c.A/(c.works.sol==='renov'?12:20),lag:c=>c.works.sol==='renov'?2:c.works.sol==='peinture'?1:0,d:'Lames livrées 48 h avant dans la pièce pour s\'acclimater. Après la peinture pour ne pas la tacher.'},
  {k:'cuisine',t:'Pose de la cuisine',tr:'cuis',dep:['sol','carrsol','faience','peintfin','plomb1','elec1'],dur:()=>2,lead:'cuis',d:'Meubles, plan de travail, électroménager. Raccordements faits ensuite par le plombier et l\'électricien.'},
  {k:'plomb2',t:'Plomberie : appareils (WC, lavabo, douche, robinets)',tr:'plomb',dep:['faience','carrsol','cuisine','peintfin','sol'],dur:c=>c.wet?1:.5,d:'Pose et raccordement des appareils, joints silicone, essais d\'étanchéité.'},
  {k:'elec2',t:'Électricité : prises, interrupteurs, luminaires',tr:'elec',dep:['peintfin','cuisine','faience','sol'],dur:c=>.5+c.wired*.15,d:'Appareillage posé sur les murs peints, essais, luminaires raccordés.'},
  {k:'plinthes',t:'Plinthes et joints de finition',tr:'menu',dep:['sol','peintfin','carrsol'],dur:c=>.25+c.Pm/30,d:'Plinthes fixées au mur (jamais au sol flottant), mastic acrylique, retouches.'},
  {k:'nett',t:'Nettoyage de fin de chantier',tr:'nett',dep:['*'],dur:c=>.25+c.A*.02,d:'Aspirateur de chantier, lessivage des sols, vitres. Aérer 48 h après la peinture.'},
  {k:'meubles',t:'Livraison, montage et placement des meubles',tr:'meub',dep:['nett'],dur:c=>c.mount,lead:'meub',d:'Montage près de leur place, puis placement selon le plan (PDF à l\'échelle).'},
  {k:'deco',t:'Déco : rideaux, tapis, cadres, plantes',tr:'meub',dep:['meubles','nett'],dur:()=>.5,d:''}];
const TV_LOT=Object.fromEntries(TV_LOTS.map((l,i)=>[l.k,{...l,i}]));
const TV_SELF=new Set(['peint','sol','nett','meub']);// par défaut faits par l'utilisateur ; le reste par un artisan
const TV_CAL={ouvres:'Jours ouvrés (lun. à ven.)',we:'Week-ends seulement',tous:'Tous les jours (congés)'};
const isoDay=d=>`${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`;
const fmtJ=j=>$h`${(Math.round(j*2)/2).toLocaleString(LOC)} j`;
function tvState(){if(!obj(S.trav))S.trav={};const t=S.trav;
  if(typeof t.start!=='string'||!/^\d{4}-\d{2}-\d{2}$/.test(t.start))t.start='';
  if(!Object.prototype.hasOwnProperty.call(TV_CAL,t.cal))t.cal='we';
  if(!obj(t.lead))t.lead={};['cuis','meub'].forEach((k,i)=>{const v=+t.lead[k];t.lead[k]=Number.isFinite(v)&&v>=0?Math.min(26,v):[5,3][i]});
  if(!obj(t.rooms))t.rooms={};if(!obj(t.ov))t.ov={};if(!obj(t.done))t.done={};
  t.custom=arr(t.custom).filter(x=>obj(x)&&x.id&&typeof x.t==='string'&&x.t.trim()).slice(0,60).map(x=>({id:x.id,t:x.t.slice(0,160),tr:Object.prototype.hasOwnProperty.call(TV_TR,x.tr)?x.tr:'autre',room:typeof x.room==='string'?x.room:'',j:Number.isFinite(+x.j)&&+x.j>0?Math.min(60,+x.j):1,who:x.who==='moi'?'moi':'pro',after:typeof x.after==='string'?x.after:''}));
  return t}
const tvWet=r=>/bain|eau|wc|toilette|douche/i.test($fr(`${r.type} ${r.name}`)),tvKit=r=>/cuisine|kitchenette/i.test($fr(`${r.type} ${r.name}`));
// Quantités d'une pièce utilisées par les durées
function tvCtx(r){const W=chWorks(r),A=roomM2(r),P=r.walls.reduce((s,w)=>s+(+w.len||0),0)/100,walls=paintArea(r),ceil=W.ceil?A:0;
  const furn=(r.shop||[]).filter(x=>obj(x)&&+x.w>0&&+x.d>0),mh=furn.reduce((s,x)=>s+mountH(+x.w,+x.d,+x.h||0)*Math.max(1,Math.round(+x.qty||1)),0),items=r.items.filter(i=>!i.test).length;
  return{r,A,P,Pm:chSkirt(r),Pt:(W.paint?walls:0)+ceil||walls,works:W,wet:tvWet(r),kit:tvKit(r),wired:W.wired.length,items,mount:Math.max(.5,Math.round((.25+mh/6+items*.05)*2)/2)}}
// Lots proposés par défaut, d'après la check-list de chantier de la pièce
function tvDefault(k,c){const W=c.works;switch(k){
  case'peintprep':case'peintfin':return W.paint;case'sol':return['stratifie','vinyle','moquette','renov','peinture'].includes(W.sol);
  case'carrsol':return W.sol==='carrelage';case'ragreage':return W.sol==='carrelage';case'plinthes':return!!W.pl;case'elec2':return W.wired.length>0;
  case'meubles':return c.items>0||(c.r.shop||[]).some(x=>+x.w>0&&+x.d>0);default:return false}}
// Rénovation complète : tous les lots utiles selon le type de pièce
function tvFull(k,c){const wet=c.wet,kit=c.kit;switch(k){
  case'depose':case'elec1':case'elec2':case'peintprep':case'peintfin':case'nett':case'deco':return true;
  case'plomb1':case'plomb2':case'faience':return wet||kit;case'spec':return wet;case'ragreage':return true;
  case'carrsol':return wet;case'sol':return!wet;case'cuisine':return kit;case'plinthes':return!wet;case'meubles':return c.items>0;default:return false}}
function tvLots(r,c){const t=tvState(),R=obj(t.rooms[r.id])?t.rooms[r.id]:{},on=new Set();
  TV_LOTS.forEach(l=>{if(l.k==='nett'||l.k==='deco')return;const v=obj(R.lots)?R.lots[l.k]:undefined;if(v===true||(v!==false&&tvDefault(l.k,c)))on.add(l.k)});
  ['nett','deco'].forEach(k=>{const v=obj(R.lots)?R.lots[k]:undefined;if(v===true||(v!==false&&on.size>0&&!(k==='nett'&&on.size===1&&on.has('meubles'))))on.add(k)});
  return on}
function tvPreds(k,on,seen=new Set()){const out=new Set(),l=TV_LOT[k];if(!l)return out;
  const deps=l.dep.includes('*')?TV_LOTS.filter(x=>x.i<l.i&&!['meubles','deco'].includes(x.k)).map(x=>x.k):l.dep;
  deps.forEach(d=>{if(seen.has(d))return;seen.add(d);if(on.has(d))out.add(d);else tvPreds(d,on,seen).forEach(x=>out.add(x))});return out}
// Liste des tâches de tout le logement
function tvTasks(){const t=tvState(),out=[];
  S.rooms.forEach((r,ri)=>{const c=tvCtx(r),on=tvLots(r,c);
    TV_LOTS.forEach(l=>{if(!on.has(l.k))return;const key=`${r.id}:${l.k}`,ov=obj(t.ov[key])?t.ov[key]:{},base=Math.max(.5,Math.round(l.dur(c)*2)/2),who=ov.who==='moi'||ov.who==='pro'?ov.who:TV_SELF.has(l.tr)?'moi':'pro';
      const j=Number.isFinite(+ov.j)&&+ov.j>0?Math.min(60,+ov.j):who==='moi'?Math.max(.5,Math.ceil(base*TV_MOI*2)/2):base;
      out.push({key,r,ri,lot:l.k,li:l.i,t:typeof l.t==='function'?l.t(c):l.t,tr:l.tr,who,j,base,custom:false,lag:typeof l.lag==='function'?l.lag(c):(l.lag||0),lead:l.lead||'',d:l.d,
        deps:[...tvPreds(l.k,on)].map(d=>`${r.id}:${d}`)})})});
  t.custom.forEach(x=>{const r=S.rooms.find(q=>q.id===x.room)||null,af=out.find(o=>o.key===x.after);
    out.push({key:`c:${x.id}`,id:x.id,r,ri:r?S.rooms.indexOf(r):S.rooms.length,lot:'',li:af?af.li+.5:TV_LOTS.length,t:x.t,tr:x.tr,who:x.who,j:x.j,base:x.j,custom:true,lag:0,lead:'',d:'',deps:af?[af.key]:[]})});
  return out}
// Calendrier : demi-journées depuis le début du chantier
function tvBase(){const t=tvState(),d=t.start?new Date(t.start+'T00:00:00'):new Date();d.setHours(0,0,0,0);return d}
function tvDate(base,day){const d=new Date(base);d.setDate(d.getDate()+day);return d}
function tvWorks(who,dow){const t=tvState();if(who!=='moi')return dow>=1&&dow<=5;return t.cal==='tous'?true:t.cal==='ouvres'?dow>=1&&dow<=5:dow===0||dow===6}
function tvSchedule(tasks){const t=tvState(),base=tvBase(),dow0=base.getDay(),wk=(who,s)=>tvWorks(who,(dow0+Math.floor(s/2))%7);
  const free={},byKey=new Map(tasks.map(x=>[x.key,x])),left=new Set(tasks.map(x=>x.key));
  tasks.forEach(x=>{x.deps=x.deps.filter(d=>byKey.has(d))});
  let guard=0;while(left.size&&guard++<5000){
    const ready=tasks.filter(x=>left.has(x.key)&&x.deps.every(d=>!left.has(d)));
    if(!ready.length){tasks.filter(x=>left.has(x.key)).forEach(x=>{x.deps=[];});continue}
    ready.sort((a,b)=>a.li-b.li||a.ri-b.ri);const x=ready[0];left.delete(x.key);
    const res=x.who==='moi'?'moi':x.tr;let e=0;x.why=null;
    x.deps.forEach(d=>{const p=byKey.get(d),v=p.end+p.lag*2;if(v>e){e=v;x.why=p}});
    if(x.lead){const v=(t.lead[x.lead]||0)*14;if(v>e){e=v;x.why={lead:x.lead}}}
    if((free[res]?.end||0)>e){e=free[res].end;x.why=free[res]}
    let s=e,n=Math.max(1,Math.round(x.j*2)),lim=0;while(!wk(x.who,s)&&lim++<60)s++;x.start=s;
    while(n>0&&lim++<4000){if(wk(x.who,s))n--;s++}x.end=s;free[res]=x}
  // Chemin critique : on remonte depuis la tâche qui finit le plus tard, par la contrainte qui a fixé chaque début
  const last=tasks.reduce((m,x)=>!m||x.end>m.end?x:m,null);tasks.forEach(x=>x.crit=false);
  for(let x=last,g=0;x&&x.key&&g<500;x=x.why,g++)x.crit=true;
  return{base,days:last?Math.ceil(last.end/2):0}}
function tvTrades(tasks,base){const m=new Map();tasks.filter(x=>x.who==='pro').forEach(x=>{if(!m.has(x.tr))m.set(x.tr,{tr:x.tr,s:x.start,e:x.end,j:0,rooms:new Set(),n:0});const g=m.get(x.tr);g.s=Math.min(g.s,x.start);g.e=Math.max(g.e,x.end);g.j+=x.j;g.n++;if(x.r)g.rooms.add(x.r.name)});
  return[...m.values()].sort((a,b)=>a.s-b.s)}
const tvDay=(base,s)=>tvDate(base,Math.floor(s/2)).toLocaleDateString(LOC,{weekday:'short',day:'numeric',month:'short'});
const tvEndDay=(base,e)=>tvDay(base,Math.max(0,e-1));
function tvGantt(tasks,base,days){if(!tasks.length)return'';const dw=days>70?9:days>35?13:18,LW=190,RH=24,top=34,W=LW+days*dw+12,H=top+tasks.length*RH+8,today=Math.floor((Date.now()-base)/864e5);
  let g='';for(let d=0;d<days;d++){const dt=tvDate(base,d),dw0=dt.getDay();if(dw0===0||dw0===6)g+=`<rect x="${LW+d*dw}" y="${top-4}" width="${dw}" height="${H-top}" fill="currentColor" opacity=".07"/>`;
    if(dw0===1||d===0)g+=$h`<line x1="${LW+d*dw}" y1="${top-8}" x2="${LW+d*dw}" y2="${H}" stroke="currentColor" opacity=".18"/><text x="${LW+d*dw+2}" y="${top-14}" font-size="10" fill="currentColor" opacity=".75">${esc(dt.toLocaleDateString(LOC,{day:'numeric',month:'short'}))}</text>`}
  if(today>=0&&today<days)g+=$h`<line x1="${LW+(today+.5)*dw}" y1="${top-8}" x2="${LW+(today+.5)*dw}" y2="${H}" stroke="#d32f2f" stroke-width="1.5"/><text x="${LW+(today+.5)*dw+3}" y="${top-2}" font-size="9" fill="#d32f2f">aujourd'hui</text>`;
  const T=tvState();
  tasks.forEach((x,i)=>{const y=top+i*RH,col=TV_TR[x.tr][1],done=!!T.done[x.key],x0=LW+x.start/2*dw,w=Math.max(3,(x.end-x.start)/2*dw),lab=`${x.r?$t(x.r.name)+' · ':''}${$t(x.t)}`;
    g+=$h`<text x="4" y="${y+15}" font-size="11" fill="currentColor"${done?' opacity=".5"':''}>${esc(lab.length>30?lab.slice(0,29)+'…':lab)}<title>${esc(lab)}</title></text>`;
    g+=$h`<rect x="${x0}" y="${y+4}" width="${w}" height="${RH-9}" rx="3" fill="${col}" fill-opacity="${done?.3:x.who==='moi'?.55:.9}"${x.crit?' stroke="#d32f2f" stroke-width="2"':''}${x.who==='moi'?' stroke-dasharray="4 2"':''}><title>${esc(lab)} · ${esc(TV_TR[x.tr][0])}${x.who==='moi'?$t(' (moi)'):''} · ${fmtJ(x.j)} · ${esc(tvDay(base,x.start))} → ${esc(tvEndDay(base,x.end))}</title></rect>`;
    if(x.lag)g+=$h`<rect x="${LW+x.end/2*dw}" y="${y+RH/2-1}" width="${x.lag*dw}" height="2" fill="${col}" opacity=".6"><title>Séchage : ${x.lag} j</title></rect>`;
    if(done)g+=`<text x="${x0+3}" y="${y+15}" font-size="11" fill="currentColor">✓</text>`});
  return $h`<div class="scroll" style="overflow-x:auto;border:1px solid var(--line);border-radius:10px;margin-top:10px"><svg id="tvGantt" xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" style="display:block;color:var(--ink);font-family:Inter,sans-serif" role="img" aria-label="Diagramme de Gantt du chantier">${g}</svg></div>`}
let TV_OPEN=null;
function renderTravaux(){const el=$('#travauxCard');if(!el||!S)return;
  {const o=el.querySelector('details[data-tvroom][open]');if(o)TV_OPEN=o.dataset.tvroom}// l'événement « toggle » arrive après coup : on relit la pièce ouverte avant de redessiner
  const t=tvState(),tasks=tvTasks(),{base,days}=tvSchedule(tasks),tr=tvTrades(tasks,base);
  const end=days?tvDate(base,days-1):null,done=tasks.filter(x=>t.done[x.key]).length,moi=tasks.filter(x=>x.who==='moi').reduce((s,x)=>s+x.j,0),pro=tasks.filter(x=>x.who==='pro').reduce((s,x)=>s+x.j,0);
  const nxt=[...tasks].sort((a,b)=>a.start-b.start).find(x=>!t.done[x.key]),crit=tasks.filter(x=>x.crit).sort((a,b)=>a.start-b.start);
  const lotRows=S.rooms.map(r=>{const c=tvCtx(r),on=tvLots(r,c),mine=tasks.filter(x=>x.r===r).sort((a,b)=>a.start-b.start);
    return $h`<details data-tvroom="${esc(r.id)}"${TV_OPEN===r.id?' open':''} style="border:1px solid var(--line);border-radius:12px;padding:8px 12px;margin:0 0 8px"><summary style="cursor:pointer;font-weight:600;min-height:40px;display:flex;align-items:center;gap:8px">${esc(r.name)}<span class="small" style="font-weight:500">${fmtM2(c.A)} · ${mine.length} étape${mine.length>1?'s':''}${mine.length?$h` · ${fmtJ(mine.reduce((s,x)=>s+x.j,0))}`:''}</span></summary>
      <p class="small" style="margin:4px 0 6px">Lots de travaux dans cette pièce${c.wet?$t(' (pièce d\'eau)'):c.kit?$t(' (cuisine)'):''} :</p><div class="chips">${TV_LOTS.map(l=>$h`<button class="chip${on.has(l.k)?' on':''}" data-tvlot="${esc(r.id)}:${l.k}" aria-pressed="${on.has(l.k)}" style="min-height:36px;padding:6px 10px;font-size:13px">${esc(typeof l.t==='function'?l.t(c):l.t)}</button>`).join('')}</div>
      ${mine.length?$h`<div class="scroll" style="margin-top:10px"><table><thead><tr><th>Étape</th><th style="width:84px">Durée (j)</th><th style="width:110px">Qui</th><th style="width:44px">Fait</th></tr></thead><tbody>${mine.map(x=>$h`<tr${x.crit?' style="box-shadow:inset 3px 0 0 #d32f2f"':''}><td><span class="small" style="display:inline-block;width:10px;height:10px;border-radius:3px;background:${TV_TR[x.tr][1]};margin-right:6px"></span>${esc(x.t)}<div class="small">${esc(TV_TR[x.tr][0])} · ${esc(tvDay(base,x.start))} → ${esc(tvEndDay(base,x.end))}${x.lag?$h` · séchage ${x.lag} j`:''}${x.custom?$t(' · ajoutée'):''}</div></td>
        <td><input type="number" inputmode="decimal" min="0.5" step="0.5" value="${x.j}" data-tvj="${esc(x.key)}" aria-label="Durée en jours : ${esc(x.t)}"></td>
        <td><select data-tvwho="${esc(x.key)}" aria-label="Qui fait : ${esc(x.t)}"><option value="pro"${x.who==='pro'?' selected':''}>Artisan</option><option value="moi"${x.who==='moi'?' selected':''}>Moi</option></select></td>
        <td><input type="checkbox" data-tvdone="${esc(x.key)}" ${t.done[x.key]?'checked':''} style="width:24px;min-height:24px" aria-label="Fait : ${esc(x.t)}">${x.custom?$h`<button class="ghost" data-tvdel="${esc(x.id)}" aria-label="Supprimer ${esc(x.t)}" style="min-height:30px;padding:2px 4px">✕</button>`:''}</td></tr>`).join('')}</tbody></table></div>`:$h`<p class="small">Aucun travail prévu ici : touche les lots ci-dessus.</p>`}</details>`}).join('');
  el.innerHTML=$h`<h2>Planning de travaux · tout le logement</h2><p class="lead">L'ordre des étapes, le corps de métier, la durée et le séchage de chaque lot, pièce par pièce. Un artisan ne fait qu'une chose à la fois (et toi aussi) : l'app enchaîne les pièces et te dit quand réserver chaque artisan. Durées tirées des cotes du plan : ordres de grandeur à remplacer par ceux des devis.</p>
  <div class="bar" style="margin:0 0 10px"><button data-tvpreset="check">Reprendre les check-lists</button><button data-tvpreset="full">Rénovation complète</button><button class="ghost" data-tvpreset="none">Tout vider</button></div>
  <div class="row" style="align-items:end"><label class="f" style="margin:0">Début des travaux<input type="date" data-tvstart value="${esc(t.start)}"></label><label class="f" style="margin:0">Quand tu travailles<select data-tvcal>${Object.entries(TV_CAL).map(([k,v])=>$h`<option value="${k}"${t.cal===k?' selected':''}>${esc(v)}</option>`).join('')}</select></label>
  <label class="f" style="margin:0">Délai cuisine (sem.)<input type="number" inputmode="numeric" min="0" max="26" value="${t.lead.cuis}" data-tvlead="cuis"></label><label class="f" style="margin:0">Délai meubles (sem.)<input type="number" inputmode="numeric" min="0" max="26" value="${t.lead.meub}" data-tvlead="meub"></label></div>
  ${tasks.length?$h`<div class="stat"><div><div class="small">Durée totale</div><div class="big">${days} jour${days>1?'s':''}</div></div><div><div class="small">Fin prévue</div><div class="big" style="font-size:18px">${esc(end.toLocaleDateString(LOC,{day:'numeric',month:'long'}))}</div></div><div><div class="small">Toi / artisans</div><div class="big" style="font-size:18px">${fmtJ(moi)} / ${fmtJ(pro)}</div></div></div>
  <div class="meter" role="img" aria-label="${done} étapes faites sur ${tasks.length}"><i style="width:${tasks.length?done/tasks.length*100:0}%;background:var(--ok)"></i></div><p class="small" style="margin:6px 0 0">${done}/${tasks.length} étapes faites.${nxt?$h` Prochaine : <strong>${esc(nxt.r?nxt.r.name+' · ':'')}${esc(nxt.t)}</strong> (${esc(TV_TR[nxt.tr][0])}${nxt.who==='moi'?$t(', toi'):''}), ${esc(tvDay(base,nxt.start).replace(/\.$/,''))}.`:$t(' Chantier terminé !')}</p>
  ${tvGantt([...tasks].sort((a,b)=>a.start-b.start||a.li-b.li),base,Math.max(days,7))}
  <p class="note">Barres pleines : artisan ; en pointillés : toi ; bordure rouge : chemin critique (les étapes qui fixent la date de fin) ; trait fin après une barre : séchage. Colonnes grisées : week-ends.</p>
  ${crit.length?$h`<p class="small" style="margin:8px 0 0"><strong>Chemin critique</strong> : ${crit.length} étape${crit.length>1?'s':''} (bordure rouge, liseré rouge dans les tableaux)${crit.length>6?$h`, de « ${esc(crit[0].t)} » à « ${esc(crit.at(-1).t)} »`:$h` : ${crit.map(x=>esc($t(x.t))).join(' → ')}`}. Raccourcir l'une d'elles, ou la confier à un artisan, avance la fin ; les autres ont de la marge.</p>`:''}
  ${tr.length?$h`<h3 style="margin:16px 0 6px">Artisans à réserver</h3><div class="scroll"><table><thead><tr><th>Corps de métier</th><th>Intervention</th><th>Jours</th></tr></thead><tbody>${tr.map(g=>$h`<tr><td><span style="display:inline-block;width:10px;height:10px;border-radius:3px;background:${TV_TR[g.tr][1]};margin-right:6px"></span>${esc(TV_TR[g.tr][0])}<div class="small">${esc([...g.rooms].join(', '))}</div></td><td class="small">${esc(tvDay(base,g.s))} → ${esc(tvEndDay(base,g.e))}${g.e-g.s>Math.ceil(g.j*2)+1?$h`<br>en plusieurs passages`:''}</td><td>${fmtJ(g.j)}</td></tr>`).join('')}</tbody></table></div><p class="note">Demande les devis tôt : beaucoup d'artisans sont réservés 4 à 8 semaines à l'avance. Envoie-leur le PDF à l'échelle de chaque pièce et ces dates.</p>`:''}`:$h`<p class="small" style="margin:10px 0">Aucun lot de travaux pour l'instant. Choisis « Rénovation complète », reprends tes check-lists de chantier, ou ouvre une pièce ci-dessous pour cocher ses lots.</p>`}
  <h3 style="margin:16px 0 8px">Pièces et lots</h3>${lotRows}
  <div class="item" style="margin-top:10px"><strong>Ajouter une étape</strong><div class="row" style="margin-top:8px;align-items:end"><label class="f" style="margin:0;grid-column:1/-1">Étape<input data-tvnew maxlength="160" placeholder="ex. Changer le tableau électrique, poser une VMC"></label>
    <label class="f" style="margin:0">Corps de métier<select data-tvnewtr>${Object.entries(TV_TR).map(([k,v])=>$h`<option value="${k}"${k==='autre'?' selected':''}>${esc(v[0])}</option>`).join('')}</select></label>
    <label class="f" style="margin:0">Pièce<select data-tvnewroom><option value="">Tout le logement</option>${S.rooms.map(r=>$h`<option value="${esc(r.id)}"${r.id===S.cur?' selected':''}>${esc(r.name)}</option>`).join('')}</select></label>
    <label class="f" style="margin:0">Après<select data-tvnewafter><option value="">Dès le début</option>${[...tasks].filter(x=>!x.custom).sort((a,b)=>a.start-b.start).map(x=>$h`<option value="${esc(x.key)}">${esc(`${x.r?$t(x.r.name)+' · ':''}${$t(x.t)}`)}</option>`).join('')}</select></label>
    <label class="f" style="margin:0">Durée (j)<input type="number" inputmode="decimal" min="0.5" step="0.5" value="1" data-tvnewj></label><label class="f" style="margin:0">Qui<select data-tvnewwho><option value="pro">Artisan</option><option value="moi">Moi</option></select></label><button class="pri" data-tvadd>Ajouter</button></div></div>
  <div class="bar"><button data-tvcopy${tasks.length?'':' disabled'}>Copier le planning</button><button data-tvics${tasks.length?'':' disabled'}>Agenda (.ics)</button>${Object.keys(t.ov).length?$h`<button class="ghost" data-tvreset>Durées par défaut</button>`:''}</div>`}
function tvText(){const t=tvState(),tasks=tvTasks(),{base,days}=tvSchedule(tasks),out=[$h`Planning de travaux (${days} jours, du ${tvDay(base,0)} au ${days?tvEndDay(base,days*2):''})`,''];
  [...tasks].sort((a,b)=>a.start-b.start||a.li-b.li).forEach(x=>out.push($h`${t.done[x.key]?'☑':'☐'} ${tvDay(base,x.start)} → ${tvEndDay(base,x.end)} · ${x.r?x.r.name+' · ':''}${x.t} · ${TV_TR[x.tr][0]}${x.who==='moi'?$t(' (moi)'):''} · ${fmtJ(x.j)}${x.lag?$h` + séchage ${x.lag} j`:''}${x.crit?$t(' · critique'):''}`));
  const tr=tvTrades(tasks,base);if(tr.length){out.push('',$t('Artisans :'));tr.forEach(g=>out.push($h`- ${TV_TR[g.tr][0]} : ${tvDay(base,g.s)} → ${tvEndDay(base,g.e)}, ${fmtJ(g.j)} (${[...g.rooms].join(', ')})`))}
  return out.join('\n')}
function tvICS(){const tasks=tvTasks(),{base}=tvSchedule(tasks),d8=d=>isoDay(d).replace(/-/g,''),e=s=>String(s).replace(/[\\;,]/g,m=>'\\'+m).replace(/\n/g,'\\n'),now=new Date().toISOString().replace(/[-:]/g,'').replace(/\.\d+/,'');
  const ev=tasks.map(x=>['BEGIN:VEVENT',`UID:${x.key.replace(/[^\w:-]/g,'')}@atelier-deco`,`DTSTAMP:${now}`,`DTSTART;VALUE=DATE:${d8(tvDate(base,Math.floor(x.start/2)))}`,`DTEND;VALUE=DATE:${d8(tvDate(base,Math.floor((x.end-1)/2)+1))}`,
    $h`SUMMARY:${e($h`${x.r?x.r.name+' · ':''}${x.t} (${TV_TR[x.tr][0]}${x.who==='moi'?$t(', moi'):''})`)}`,$h`DESCRIPTION:${e($h`${fmtJ(x.j)}${x.lag?$h`, puis séchage ${x.lag} j`:''}. ${x.d||''}`)}`,'END:VEVENT'].join('\r\n'));
  return['BEGIN:VCALENDAR','VERSION:2.0','PRODID:-//Mon interieur//Planning de travaux//FR','CALSCALE:GREGORIAN',...ev,'END:VCALENDAR'].join('\r\n')}
function tvSetLot(rid,k,v){const t=tvState();if(!obj(t.rooms[rid]))t.rooms[rid]={};if(!obj(t.rooms[rid].lots))t.rooms[rid].lots={};t.rooms[rid].lots[k]=v}
document.addEventListener('change',e=>{const el=e.target;if(!el.matches||!S||!el.closest('#travauxCard'))return;const t=tvState(),ov=k=>obj(t.ov[k])?t.ov[k]:(t.ov[k]={});
  if(el.matches('[data-tvstart]')){t.start=/^\d{4}-\d{2}-\d{2}$/.test(el.value)?el.value:''}
  else if(el.matches('[data-tvcal]')){t.cal=Object.prototype.hasOwnProperty.call(TV_CAL,el.value)?el.value:'we'}
  else if(el.matches('[data-tvlead]')){const v=+el.value;t.lead[el.dataset.tvlead]=Number.isFinite(v)&&v>=0?Math.min(26,v):0}
  else if(el.matches('[data-tvj]')){const k=el.dataset.tvj,v=+String(el.value).replace(',','.');if(k.startsWith('c:')){const x=t.custom.find(c=>`c:${c.id}`===k);if(x&&v>0)x.j=Math.min(60,v)}else if(v>0)ov(k).j=Math.min(60,Math.round(v*2)/2);else delete ov(k).j}
  else if(el.matches('[data-tvwho]')){const k=el.dataset.tvwho,w=el.value==='moi'?'moi':'pro';if(k.startsWith('c:')){const x=t.custom.find(c=>`c:${c.id}`===k);if(x)x.who=w}else{const o=ov(k);o.who=w;delete o.j}}
  else if(el.matches('[data-tvdone]')){if(el.checked)t.done[el.dataset.tvdone]=true;else delete t.done[el.dataset.tvdone]}
  else return;save();renderTravaux()});
document.addEventListener('toggle',e=>{if(e.target.matches&&e.target.matches('[data-tvroom]')){if(e.target.open)TV_OPEN=e.target.dataset.tvroom;else if(TV_OPEN===e.target.dataset.tvroom)TV_OPEN=null}},true);
document.addEventListener('click',async e=>{const b=e.target.closest&&e.target.closest('#travauxCard [data-tvlot],#travauxCard [data-tvpreset],#travauxCard [data-tvadd],#travauxCard [data-tvdel],#travauxCard [data-tvcopy],#travauxCard [data-tvics],#travauxCard [data-tvreset]');if(!b||!S)return;
  const t=tvState(),d=b.dataset,old=JSON.stringify(t),undo=()=>{S.trav=JSON.parse(old);save();renderTravaux()};
  if(d.tvlot){const i=d.tvlot.lastIndexOf(':'),rid=d.tvlot.slice(0,i),k=d.tvlot.slice(i+1),r=S.rooms.find(x=>x.id===rid);if(!r||!TV_LOT[k])return;TV_OPEN=rid;tvSetLot(rid,k,!tvLots(r,tvCtx(r)).has(k));save();renderTravaux();return}
  if(d.tvpreset){S.rooms.forEach(r=>{const c=tvCtx(r);t.rooms[r.id]={lots:Object.fromEntries(TV_LOTS.map(l=>[l.k,d.tvpreset==='full'?tvFull(l.k,c):d.tvpreset==='none'?false:undefined]).filter(x=>x[1]!==undefined))}});
    save();renderTravaux();toast(d.tvpreset==='full'?$t('Rénovation complète : tous les lots utiles cochés'):d.tvpreset==='none'?$t('Planning vidé'):$t('Lots repris des check-lists de chantier'),undo);return}
  if('tvadd' in d){const x=$('[data-tvnew]'),txt=(x.value||'').trim();if(!txt){toast($t('Écris d\'abord l\'étape à ajouter.'));x.focus();return}const j=+String($('[data-tvnewj]').value).replace(',','.');
    t.custom.push({id:uid(),t:txt.slice(0,160),tr:$('[data-tvnewtr]').value,room:$('[data-tvnewroom]').value,j:j>0?Math.min(60,j):1,who:$('[data-tvnewwho]').value==='moi'?'moi':'pro',after:$('[data-tvnewafter]').value});save();renderTravaux();toast($t('Étape ajoutée au planning'),undo);return}
  if(d.tvdel){t.custom=t.custom.filter(x=>x.id!==d.tvdel);delete t.done[`c:${d.tvdel}`];save();renderTravaux();toast($t('Étape supprimée'),undo);return}
  if('tvcopy' in d){toast(await copy(tvText())?$t('Planning copié : colle-le dans tes notes ou un message aux artisans.'):$t('Copie impossible sur ce navigateur.'));return}
  if('tvics' in d){try{const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([tvICS()],{type:'text/calendar'}));a.download='planning-travaux.ics';document.body.appendChild(a);a.click();a.remove();toast($t('Fichier agenda prêt : ouvre-le pour ajouter les étapes à ton agenda.'))}catch(er){toast($t('Export impossible sur ce navigateur.'))}return}
  if('tvreset' in d){t.ov={};save();renderTravaux();toast($t('Durées et intervenants par défaut'),undo)}});
{const rc=renderChantier;renderChantier=function(){rc();renderTravaux()}}
window.__deco.travaux=()=>{const s=tvTasks(),o=tvSchedule(s);return{tasks:s.map(x=>({key:x.key,lot:x.lot,room:x.r&&x.r.name,tr:x.tr,who:x.who,j:x.j,start:x.start,end:x.end,lag:x.lag,crit:x.crit,deps:x.deps})),days:o.days}};window.__deco.tvText=tvText;window.__deco.tvICS=tvICS;
/* ---------- Mesures fiables : assistant guidé, tolérance, mètre laser Bluetooth, import de scan 3D ----------
   L'assistant fait mesurer chaque mur deux fois (au ras du sol et à hauteur d'épaule), la hauteur sous
   plafond à deux endroits et, pour une pièce à 4 murs, les deux diagonales. Les mesures sont
   compensées par moindres carrés : avec 4 côtés et 2 diagonales, la pièce est surdéterminée, donc
   l'app calcule les vrais angles, repère la mesure qui ne colle pas et donne une marge d'erreur
   (± par mur, ± sur la surface) à partir de la précision de l'outil.
   Import de scan : RoomPlan (JSON d'Apple), OBJ et PLY (maillage ou nuage de points LiDAR ou
   photogrammétrie). Tout est calculé dans le téléphone, rien n'est envoyé. */
const MZ_TOOLS={laser:['Mètre laser',.2,'± 2 mm par mesure'],ruban:['Mètre ruban',.5,'± 5 mm (lecture, ruban pas tendu)'],ar:['Réalité augmentée',3,'± 3 cm']};
let MZ=null,MZBT=null,SCAN=null;
function mzKeys(n){const k=[];for(let i=0;i<n;i++)k.push(`w${i}a`,`w${i}b`);k.push('h0','h1');if(n===4)k.push('d13','d24');return k}
function mzLabel(k,n){if(k[0]==='w'){const i=+k.slice(1,-1),s=k.at(-1);return $h`Mur ${L(i)} (coin ${i+1} → ${(i+1)%n+1}) · ${s==='a'?$t('au ras du sol'):s==='b'?$t('à hauteur d\'épaule'):$t('3e mesure')}`}
  if(k==='h0')return $t('Hauteur sous plafond · près de la fenêtre');if(k==='h1')return $t('Hauteur sous plafond · côté opposé');if(k==='h2')return $t('Hauteur sous plafond · 3e mesure');
  return k==='d13'?$t('Diagonale coin 1 → coin 3'):$t('Diagonale coin 2 → coin 4')}
function mzTip(k,n,tool){const las=tool==='laser';if(k[0]==='w'){const i=+k.slice(1,-1),s=k.at(-1);
    return las?$h`Pose le dos du laser contre le mur, dans le coin ${i+1}${s==='a'?$t(', à 5-10 cm du sol (au-dessus de la plinthe)'):$t(', à environ 1,50 m')}, et vise l'angle opposé (coin ${(i+1)%n+1}) bien perpendiculairement. Garde le réglage « depuis l'arrière de l'appareil ».`
      :$h`Ruban tendu de coin à coin${s==='a'?$t(' au ras du sol, au-dessus de la plinthe'):$t(' à hauteur d\'épaule')}, sans qu'il ne fasse ventre.`}
  if(k[0]==='h')return las?$t('Pose le laser au sol, à plat, et vise le plafond à la verticale.'):$t('Du sol au plafond, ruban bien vertical (en s\'aidant d\'un mur).');
  return las?$h`Pose le laser au sol dans le coin ${k==='d13'?1:2}, vise le coin ${k==='d13'?3:4} au ras du sol. Si un meuble gêne, mesure au-dessus à la même hauteur partout.`:$h`Du coin ${k==='d13'?1:2} au coin ${k==='d13'?3:4}, ruban tendu au ras du sol.`}
// Lecture d'une valeur saisie : « 3,805 » (m) ou « 380,5 » (cm) ou « 3805 mm »
const mzTxt=cm=>String(Math.round(cm*10)/10).replace('.',DEC);
function mzParse(v){if(v==null)return null;let s=String(v).trim().toLowerCase().replace(',','.');if(!s)return null;const mm=/mm/.test(s),m=/\bm\b|m$/.test(s.replace(/mm|cm/g,''));const n=parseFloat(s.replace(/[^\d.\-]/g,''));if(!Number.isFinite(n)||n<=0)return null;
  if(mm)return n/10;if(/cm/.test(s))return n;if(m||n<20)return n*100;return n}
const med=a=>{const s=[...a].sort((x,y)=>x-y),m=s.length>>1;return s.length%2?s[m]:(s[m-1]+s[m])/2};
const f1=n=>(Math.round(n*10)/10).toLocaleString(LOC),fmm=cm=>cm<1?`${Math.max(1,Math.round(cm*10))} mm`:`${f1(cm)} cm`;
// Résolution 5×5 (élimination de Gauss)
function solveN(A,b){const n=b.length,M=A.map((r,i)=>[...r,b[i]]);for(let c=0;c<n;c++){let p=c;for(let r=c+1;r<n;r++)if(Math.abs(M[r][c])>Math.abs(M[p][c]))p=r;[M[c],M[p]]=[M[p],M[c]];if(Math.abs(M[c][c])<1e-12)return null;for(let r=0;r<n;r++){if(r===c)continue;const f=M[r][c]/M[c][c];for(let k=c;k<=n;k++)M[r][k]-=f*M[c][k]}}return M.map((r,i)=>r[n]/r[i])}
function invN(A){const n=A.length;return Array.from({length:n},(_,j)=>solveN(A,Array.from({length:n},(_,i)=>i===j?1:0))).reduce((acc,col,j)=>{if(!col||!acc)return null;col.forEach((v,i)=>acc[i][j]=v);return acc},Array.from({length:n},()=>Array(n).fill(0)))}
// Quadrilatère : A=(0,0), B=(p0,0), C=(p1,p2), D=(p3,p4). Mesures : côtés AB, BC, CD, DA et diagonales AC, BD.
const QPTS=p=>[[0,0],[p[0],0],[p[1],p[2]],[p[3],p[4]]];
const QPAIRS=[[0,1],[1,2],[2,3],[3,0],[0,2],[1,3]];
function quadFit(m,u,sgn){// m : 6 mesures (null si absente), u : leurs incertitudes (cm)
  const idx=m.map((v,i)=>v!=null?i:-1).filter(i=>i>=0);if(idx.length<5||!idx.includes(0)||!idx.includes(1)||!idx.includes(2)||!idx.includes(3))return null;
  const dist=(P,[i,j])=>Math.hypot(P[i][0]-P[j][0],P[i][1]-P[j][1]);
  let p=[m[0],m[0],sgn*m[1],0,sgn*m[3]];
  const res=p=>{const P=QPTS(p);return idx.map(i=>(dist(P,QPAIRS[i])-m[i])/u[i])};
  for(let it=0;it<40;it++){const r0=res(p),J=r0.map(()=>Array(5).fill(0));for(let k=0;k<5;k++){const q=[...p];q[k]+=1e-4;const r1=res(q);r1.forEach((v,i)=>J[i][k]=(v-r0[i])/1e-4)}
    const N=Array.from({length:5},(_,a)=>Array.from({length:5},(_,b)=>J.reduce((s,row)=>s+row[a]*row[b],0)+(a===b?1e-9:0))),g=Array.from({length:5},(_,a)=>-J.reduce((s,row,i)=>s+row[a]*r0[i],0));
    const dp=solveN(N,g);if(!dp)break;p=p.map((v,k)=>v+dp[k]);if(Math.hypot(...dp)<1e-6)break}
  const P=QPTS(p),r=res(p);
  // Covariance des paramètres, puis incertitude de chaque côté et de la surface
  const J=r.map(()=>Array(5).fill(0)),r0=res(p);for(let k=0;k<5;k++){const q=[...p];q[k]+=1e-4;res(q).forEach((v,i)=>J[i][k]=(v-r0[i])/1e-4)}
  const N=Array.from({length:5},(_,a)=>Array.from({length:5},(_,b)=>J.reduce((s,row)=>s+row[a]*row[b],0))),C=invN(N);
  const sd=f=>{if(!C)return null;const f0=f(p),gr=p.map((_,k)=>{const q=[...p];q[k]+=1e-4;return(f(q)-f0)/1e-4});let v=0;for(let a=0;a<5;a++)for(let b=0;b<5;b++)v+=gr[a]*C[a][b]*gr[b];return Math.sqrt(Math.max(0,v))};
  const side=i=>q=>dist(QPTS(q),QPAIRS[i]),ar=q=>Math.abs(area(QPTS(q)));
  return{P,len:[0,1,2,3].map(i=>dist(P,QPAIRS[i])),ul:[0,1,2,3].map(i=>sd(side(i))),area:ar(p),ua:sd(ar),res:idx.map((i,n)=>({i,z:r[n],d:r[n]*u[i]})),redund:idx.length>5}}
function turnsOf(P){const n=P.length,h=i=>{const a=P[i],b=P[(i+1)%n];return Math.atan2(b[1]-a[1],b[0]-a[0])};return P.map((_,i)=>{let d=(h((i+1)%n)-h(i))*180/Math.PI;while(d>180)d-=360;while(d<=-180)d+=360;return Math.round(d*10)/10})}
function mzAnalyse(){const r=room(),n=r.walls.length,tol=MZ_TOOLS[MZ.tool][1],V=MZ.vals,g=k=>mzParse(V[k]),out={walls:[],warn:[],ok:[]};
  for(let i=0;i<n;i++){const rd=['a','b','c'].map(s=>g(`w${i}${s}`)).filter(x=>x!=null);if(!rd.length){out.walls.push(null);continue}
    const sp=rd.length>1?Math.max(...rd)-Math.min(...rd):0,v=rd.length>2?med(rd):rd.reduce((s,x)=>s+x,0)/rd.length,u=Math.sqrt(tol*tol/rd.length+(sp/2)**2);
    out.walls.push({v,u,sp,n:rd.length});
    if(rd.length>1&&sp>Math.max(2*tol,1))out.warn.push($h`Mur ${L(i)} : ${fmm(sp)} d'écart entre ${rd.length>2?$t('tes mesures'):$t('le bas et le haut')}${rd.length<3?$t('. Mur pas droit, plinthe ou visée en biais : refais une 3e mesure (l\'app prendra la médiane).'):'.'}`)}
  const hs=['h0','h1','h2'].map(g).filter(x=>x!=null);if(hs.length){const sp=Math.max(...hs)-Math.min(...hs);out.h={v:hs.reduce((s,x)=>s+x,0)/hs.length,u:Math.sqrt(tol*tol/hs.length+(sp/2)**2),sp};if(sp>Math.max(2*tol,1))out.warn.push($h`Hauteur sous plafond : ${fmm(sp)} d'écart d'un point à l'autre (sol ou plafond pas de niveau). L'app garde la moyenne ; pour un meuble haut, mesure à son emplacement.`)}
  const all=out.walls.every(Boolean);
  if(n===4&&all){const m=[...out.walls.map(w=>w.v),g('d13'),g('d24')],u=[...out.walls.map(w=>Math.max(w.u,.05)),tol,tol];
    const sgn=(+r.walls[0].turn||90)>=0?1:-1,F=m[4]!=null||m[5]!=null?quadFit(m,u,sgn):null;
    if(F){out.fit=F;out.turns=turnsOf(F.P);out.len=F.len;out.ul=F.ul;
      const ang=out.turns.map(t=>180-Math.abs(t)),dev=ang.map(a=>Math.abs(a-90)),worst=dev.indexOf(Math.max(...dev));
      if(Math.max(...dev)<.3)out.ok.push($t('La pièce est d\'équerre (angles à 90° à 0,3° près).'));else out.ok.push($h`Angles réels : ${ang.map((a,i)=>$h`coin ${(i+1)%4+1} ${f1(a)}°`).join(', ')}. Le plus ouvert : coin ${(worst+1)%4+1}, soit ${fmm(Math.abs(Math.sin((ang[worst]-90)*Math.PI/180))*out.len[(worst+1)%4])} de faux-équerre au bout du mur ${L((worst+1)%4)}.`);
      if(F.redund){const bad=F.res.reduce((a,b)=>Math.abs(b.z)>Math.abs(a.z)?b:a);const nm=[$t('le mur A'),$t('le mur B'),$t('le mur C'),$t('le mur D'),$t('la diagonale 1 → 3'),$t('la diagonale 2 → 4')][bad.i];
        if(Math.abs(bad.z)>3)out.warn.push($h`Les 6 mesures ne collent pas entre elles : ${nm} semble décalé${bad.i>3?'e':''} d'environ ${fmm(Math.abs(bad.d))}. Refais-la avant d'appliquer.`);else out.ok.push($t('Contrôle croisé : les deux diagonales confirment les 4 murs.'))}
      else out.ok.push($t('Une seule diagonale : les angles sont calculés, mais rien ne permet de repérer une mesure fausse. Mesure aussi l\'autre diagonale pour un contrôle croisé.'));
      out.area=F.area/1e4;out.ua=F.ua!=null?F.ua/1e4:null}
    else out.warn.push($t('Mesure au moins une diagonale : sans elle, l\'app suppose des angles droits sans pouvoir le vérifier.'))}
  if(all&&!out.fit){out.len=out.walls.map(w=>w.v);out.ul=out.walls.map(w=>w.u);out.turns=r.walls.map(w=>+w.turn||0);
    const R={walls:r.walls.map((w,i)=>({len:out.len[i],turn:out.turns[i]}))},a0=Math.abs(area(poly(R)));out.area=a0/1e4;
    out.ua=Math.sqrt(out.len.reduce((s,_,i)=>{const R2={walls:R.walls.map((w,j)=>({...w,len:j===i?w.len+out.ul[i]:w.len}))};return s+(Math.abs(area(poly(R2)))-a0)**2},0))/1e4;
    const g0=gap(R);if(g0>2)out.warn.push($h`Avec ces longueurs et les angles actuels, le contour ne se referme pas (${fmt(g0)} cm). Vérifie les angles dans le tableau des murs.`)}
  if(out.ul){const mx=Math.max(...out.ul);out.grade=mx<=.5?[$t('très bonne'),'k']:mx<=1.5?['bonne','k']:mx<=4?['moyenne','w']:['faible','w']}
  return out}
function mzOutHTML(){const A=mzAnalyse(),r=room();let h='';
  if(A.len)h+=$h`<div class="msg ${A.grade[1]}">Fiabilité ${A.grade[0]} : murs ${A.len.map((v,i)=>$h`${L(i)} ${f1(v)} ± ${fmm(A.ul[i]||0)}`).join(', ')}${A.h?$h` · hauteur ${f1(A.h.v)} ± ${fmm(A.h.u)}`:''}. Surface ${fmt1(A.area)} m²${A.ua!=null?$h` ± ${A.ua<.01?$t('moins de 0,01'):(Math.round(A.ua*100)/100).toLocaleString(LOC)} m²`:''}.</div>`;
  else h+=$h`<p class="small" style="margin:8px 0 0">Remplis au moins une mesure par mur pour voir le résultat et sa marge d'erreur.</p>`;
  A.ok.forEach(t=>h+=$h`<div class="msg k">${esc(t)}</div>`);A.warn.forEach(t=>h+=$h`<div class="msg w">${esc(t)}</div>`);
  if(A.len){const cur=r.walls.map(w=>+w.len||0),diff=A.len.map((v,i)=>v-cur[i]).filter(d=>Math.abs(d)>=.5).length;h+=$h`<div class="bar"><button class="pri" data-mzapply>Appliquer au plan${diff?$h` (${diff} mur${diff>1?'s':''} modifié${diff>1?'s':''})`:''}</button></div>`}
  return h}
function mzRender(){const r=room(),n=r.walls.length,K=mzKeys(n),V=MZ.vals;
  for(let i=0;i<n;i++){const a=mzParse(V[`w${i}a`]),b=mzParse(V[`w${i}b`]);if(a!=null&&b!=null&&Math.abs(a-b)>Math.max(2*MZ_TOOLS[MZ.tool][1],1)&&!K.includes(`w${i}c`))K.splice(K.indexOf(`w${i}b`)+1,0,`w${i}c`)}
  Object.keys(V).filter(k=>/^w\d+c$/.test(k)&&V[k]!==''&&!K.includes(k)).forEach(k=>{const i=+k.slice(1,-1);if(i<n)K.splice(K.indexOf(`w${i}b`)+1,0,k)});
  const h0=mzParse(V.h0),h1=mzParse(V.h1);if((V.h2??'')!==''||h0!=null&&h1!=null&&Math.abs(h0-h1)>Math.max(2*MZ_TOOLS[MZ.tool][1],1))K.splice(K.indexOf('h1')+1,0,'h2');
  MZ.keys=K;const nx=K.find(k=>mzParse(V[k])==null);
  const bt='bluetooth' in navigator;
  modal($h`<h3>Mesures fiables · ${esc(r.name)}</h3><p class="lead">Chaque mur deux fois, la hauteur à deux endroits${n===4?$t(', les deux diagonales'):''} : l'app croise les mesures, calcule les vrais angles et la marge d'erreur, puis met à jour le plan. Tape en cm (380,5) ou en m (3,805).</p>
  <div class="row" style="align-items:end"><label class="f" style="margin:0">Outil<select data-mztool>${Object.entries(MZ_TOOLS).map(([k,v])=>$h`<option value="${k}"${MZ.tool===k?' selected':''}>${esc(v[0])} (${esc(v[2])})</option>`).join('')}</select></label>
  ${bt?$h`<button data-mzbt${MZBT?' class="pri"':''}>${MZBT?$h`Laser connecté : ${esc(MZBT.name)}`:$t('Connecter un laser Bluetooth')}</button>`:''}</div>
  ${bt?$h`<p class="note">${MZBT?$t('Appuie sur le bouton de mesure du laser : la valeur remplit la case en surbrillance puis passe à la suivante.'):$t('Leica DISTO (série D et X) et Bosch GLM « C » : la mesure arrive toute seule dans la bonne case. Fonction expérimentale (Chrome Android, adresse https) ; sinon tape les valeurs.')}</p>`:''}
  ${nx?$h`<div class="msg k" style="margin-top:10px"><strong>À mesurer maintenant : ${esc(mzLabel(nx,n))}</strong><br>${esc(mzTip(nx,n,MZ.tool))}</div>`:''}
  <div class="scroll" style="margin-top:10px"><table><tbody>${K.map(k=>$h`<tr><td class="small" style="width:60%">${esc(mzLabel(k,n))}</td><td><input type="text" inputmode="decimal" autocomplete="off" data-mzv="${k}" value="${esc(V[k]??'')}" placeholder="${k[0]==='w'?f1(+r.walls[+k.slice(1,-1)].len||0):k[0]==='h'?f1(+r.height||250):''}" style="${k===nx?'border-color:var(--acc);border-width:2px':''}" aria-label="${esc(mzLabel(k,n))} en cm"></td></tr>`).join('')}</tbody></table></div>
  <div id="mzOut">${mzOutHTML()}</div>
  <details style="margin-top:12px"><summary style="cursor:pointer;font-weight:600;min-height:40px;display:flex;align-items:center">Coller les mesures de l'app du laser</summary><p class="small">Une valeur par ligne (ou séparées par des espaces), dans l'ordre du tableau. Les cases vides sont remplies d'abord.</p><textarea data-mzpaste placeholder="3,805&#10;3,807&#10;3,201…"></textarea><div class="bar"><button data-mzfill>Répartir dans le tableau</button></div></details>
  <div class="bar"><button data-mzscan>Importer un scan 3D (LiDAR)</button>${Object.values(V).some(v=>v!=='')?$h`<button class="ghost" data-mzclear>Effacer les mesures</button>`:''}<button data-close>Fermer</button></div>`);
  const f=nx&&document.querySelector(`[data-mzv="${nx}"]`);if(f&&!MZ.noFocus)setTimeout(()=>f.focus({preventScroll:true}),30);MZ.noFocus=false}
function mzOpen(){const r=room();if(!MZ||MZ.rid!==r.id)MZ={rid:r.id,tool:(r.mes&&MZ_TOOLS[r.mes.tool])?r.mes.tool:'laser',vals:{}};MZ.noFocus=true;mzRender()}
function mzPut(cm){if(!MZ)return;const k=(document.activeElement&&document.activeElement.dataset&&document.activeElement.dataset.mzv)||MZ.keys.find(x=>mzParse(MZ.vals[x])==null);if(!k)return toast($t('Toutes les cases sont remplies.'));MZ.vals[k]=mzTxt(cm);mzRender();if(navigator.vibrate)navigator.vibrate(30)}
async function mzBluetooth(){if(MZBT){try{MZBT.dev.gatt.disconnect()}catch(e){}MZBT=null;mzRender();return}
  const LEI='3ab10100-f831-4395-b29d-570977d5bf94',BOS='02a6c0d0-0451-4000-b000-fb3210111989';
  try{const dev=await navigator.bluetooth.requestDevice({filters:[{namePrefix:'DISTO'},{namePrefix:'GLM'},{services:[LEI]},{services:[BOS]}],optionalServices:[LEI,BOS]});
    const srv=await dev.gatt.connect();let ok=false;
    try{const s=await srv.getPrimaryService(LEI);for(const c of await s.getCharacteristics()){if(!c.properties.notify&&!c.properties.indicate)continue;if(!/3ab10101/i.test(c.uuid))continue;await c.startNotifications();c.addEventListener('characteristicvaluechanged',e=>{const v=e.target.value;if(v.byteLength>=4){const m=v.getFloat32(0,true);if(m>.05&&m<300)mzPut(m*100)}});ok=true}}catch(e){}
    if(!ok)try{const s=await srv.getPrimaryService(BOS),c=await s.getCharacteristic('02a6c0d1-0451-4000-b000-fb3210111989');await c.startNotifications();
      c.addEventListener('characteristicvaluechanged',e=>{const v=e.target.value;if(v.byteLength>=11&&v.getUint8(0)===0xC0&&v.getUint8(1)===0x55){const m=v.getFloat32(7,true);if(m>.05&&m<300)mzPut(m*100)}});
      await c.writeValue(new Uint8Array([0xC0,0x55,0x02,0x01,0x00,0x1A]));ok=true}catch(e){}
    if(!ok){dev.gatt.disconnect();return toast($t('Ce laser ne transmet pas ses mesures d\'une façon connue de l\'app. Tape les valeurs ou colle-les depuis son app.'))}
    MZBT={dev,name:dev.name||'laser'};dev.addEventListener('gattserverdisconnected',()=>{MZBT=null;toast($t('Laser déconnecté.'))});mzRender();toast($t('Laser connecté : mesure, la valeur s\'inscrit toute seule.'))}
  catch(e){if(e&&e.name!=='NotFoundError')toast($t('Connexion Bluetooth impossible : vérifie que le laser est allumé et en mode Bluetooth.'))}}
function mzApply(){const A=mzAnalyse(),r=room();if(!A.len)return;const old=JSON.stringify({walls:r.walls,height:r.height,diag:r.diag,mes:r.mes});
  r.walls=r.walls.map((w,i)=>({...w,len:Math.round(A.len[i]*10)/10,turn:A.turns?A.turns[i]:w.turn}));if(A.h)r.height=Math.round(A.h.v*10)/10;const d13=mzParse(MZ.vals.d13);if(d13&&r.walls.length===4)r.diag=Math.round(d13*10)/10;
  r.mes={tool:MZ.tool,t:Date.now(),uw:A.ul.map(x=>Math.round((x||0)*100)/100),uh:A.h?Math.round(A.h.u*100)/100:null,ua:A.ua!=null?Math.round(A.ua*1000)/1000:null,src:'assistant',grade:A.grade[0]};
  save();$('#modal').style.display='none';all();toast($h`Plan mis à jour : fiabilité ${A.grade[0]}`,()=>{Object.assign(r,JSON.parse(old));if(r.mes===undefined)delete r.mes;save();all()})}
/* ----- Import d'un scan 3D ----- */
function plyPts(buf){const u8=new Uint8Array(buf),lim=Math.min(u8.length,65536);let hEnd=-1;const head=new TextDecoder('latin1').decode(u8.subarray(0,lim));const m=head.indexOf('end_header');if(m<0)throw new Error('ply');hEnd=head.indexOf('\n',m)+1;
  const lines=head.slice(0,hEnd).split(/\r?\n/),fmt0=(lines.find(l=>l.startsWith('format'))||'').split(/\s+/)[1];const els=[];let cur=null;
  lines.forEach(l=>{const p=l.trim().split(/\s+/);if(p[0]==='element'){cur={name:p[1],n:+p[2],props:[]};els.push(cur)}else if(p[0]==='property'&&cur)cur.props.push(p[1]==='list'?{list:true,ct:p[2],t:p[3],name:p[4]}:{t:p[1],name:p[2]})});
  const V=els[0];if(!V||V.name!=='vertex')throw new Error('ply');const SZ={char:1,int8:1,uchar:1,uint8:1,short:2,int16:2,ushort:2,uint16:2,int:4,int32:4,uint:4,uint32:4,float:4,float32:4,double:8,float64:8};
  const ix=['x','y','z'].map(k=>V.props.findIndex(p=>p.name===k));if(ix.some(i=>i<0))throw new Error('ply');const out=new Float32Array(V.n*3);
  if(fmt0==='ascii'){const txt=new TextDecoder().decode(u8.subarray(hEnd)).split('\n');for(let i=0;i<V.n&&i<txt.length;i++){const p=txt[i].trim().split(/\s+/);out[i*3]=+p[ix[0]];out[i*3+1]=+p[ix[1]];out[i*3+2]=+p[ix[2]]}return out}
  if(V.props.some(p=>p.list))throw new Error('ply');const le=fmt0!=='binary_big_endian',dv=new DataView(buf,hEnd),off=[];let st=0;V.props.forEach(p=>{off.push(st);st+=SZ[p.t]||4});
  const rd=(o,t)=>t==='double'||t==='float64'?dv.getFloat64(o,le):t==='float'||t==='float32'?dv.getFloat32(o,le):t.includes('int')&&!t.startsWith('u')?(SZ[t]===2?dv.getInt16(o,le):dv.getInt32(o,le)):dv.getUint32(o,le);
  const n=Math.min(V.n,Math.floor(dv.byteLength/st));for(let i=0;i<n;i++)for(let a=0;a<3;a++)out[i*3+a]=rd(i*st+off[ix[a]],V.props[ix[a]].t);return out.subarray(0,n*3)}
function objPts(txt){const out=[];const re=/^v\s+(\S+)\s+(\S+)\s+(\S+)/gm;let m;while((m=re.exec(txt)))out.push(+m[1],+m[2],+m[3]);return new Float32Array(out)}
const pct=(a,q)=>{const s=Float32Array.from(a).sort();return s[Math.min(s.length-1,Math.max(0,Math.floor(q*(s.length-1))))]};
// Nuage de points → plan : axe vertical, hauteur, orientation des murs, contour de la pièce, cotes affinées sur les murs
function meshPlan(P0,forceUp){let n=P0.length/3;if(n<500)throw new Error('peu');const step=Math.max(1,Math.floor(n/400000)),P=[];for(let i=0;i<n;i+=step)if(Number.isFinite(P0[i*3]+P0[i*3+1]+P0[i*3+2]))P.push(P0[i*3],P0[i*3+1],P0[i*3+2]);n=P.length/3;
  const ax=a=>{const v=new Float32Array(n);for(let i=0;i<n;i++)v[i]=P[i*3+a];return v},X=[ax(0),ax(1),ax(2)],ext=X.map(v=>pct(v,.995)-pct(v,.005)),mx=Math.max(...ext),k=mx>3000?.1:mx>30?1:100;// vers cm
  const e=ext.map(x=>x*k),inR=a=>e[a]>=150&&e[a]<=450,up=forceUp===1||forceUp===2?forceUp:forceUp===0?0:inR(1)&&inR(2)?(e[2]<e[1]?2:1):inR(1)?1:inR(2)?2:e.indexOf(Math.min(...e)),hz=[0,1,2].filter(a=>a!==up),flip=up===2?-1:1;
  const U=X[up],floor=pct(U,.01)*k,ceil=pct(U,.995)*k,H=ceil-floor;let nc=0;for(let i=0;i<n;i++)if(U[i]*k>ceil-6)nc++;
  const pts=[];for(let i=0;i<n;i++){const h=U[i]*k-floor;if(h>60&&h<Math.min(200,H-25))pts.push(X[hz[0]][i]*k,flip*X[hz[1]][i]*k)}const m=pts.length/2;if(m<200)throw new Error('murs');
  const score=th=>{const c=Math.cos(th),s=Math.sin(th),hx=new Map(),hy=new Map(),st=Math.max(1,Math.floor(m/40000));for(let i=0;i<m;i+=st){const x=pts[i*2]*c+pts[i*2+1]*s,y=-pts[i*2]*s+pts[i*2+1]*c,bx=Math.round(x/2),by=Math.round(y/2);hx.set(bx,(hx.get(bx)||0)+1);hy.set(by,(hy.get(by)||0)+1)}let q=0;hx.forEach(v=>q+=v*v);hy.forEach(v=>q+=v*v);return q};
  let best=0,bs=-1;for(let d=0;d<90;d++){const q=score(d*Math.PI/180);if(q>bs){bs=q;best=d}}for(let d=best-1;d<=best+1;d+=.1){const q=score(d*Math.PI/180);if(q>bs){bs=q;best=d}}
  const th=best*Math.PI/180,c=Math.cos(th),s=Math.sin(th),R=new Float32Array(m*2);for(let i=0;i<m;i++){R[i*2]=pts[i*2]*c+pts[i*2+1]*s;R[i*2+1]=-pts[i*2]*s+pts[i*2+1]*c}
  const rx=R.filter((_,i)=>i%2===0),ry=R.filter((_,i)=>i%2===1),x0=pct(rx,.002)-30,x1=pct(rx,.998)+30,y0=pct(ry,.002)-30,y1=pct(ry,.998)+30,cs=5,nx=Math.ceil((x1-x0)/cs)+1,ny=Math.ceil((y1-y0)/cs)+1;
  let poly0=null;
  if(nx*ny<4e6){const cnt=new Uint16Array(nx*ny);for(let i=0;i<m;i++){const gx=Math.floor((R[i*2]-x0)/cs),gy=Math.floor((R[i*2+1]-y0)/cs);if(gx>=0&&gy>=0&&gx<nx&&gy<ny&&cnt[gy*nx+gx]<65535)cnt[gy*nx+gx]++}
    const dil=D=>{const w=new Uint8Array(nx*ny);for(let y=0;y<ny;y++)for(let x=0;x<nx;x++)if(cnt[y*nx+x]>=2)for(let dy=-D;dy<=D;dy++)for(let dx=-D;dx<=D;dx++){const X2=x+dx,Y2=y+dy;if(X2>=0&&Y2>=0&&X2<nx&&Y2<ny)w[Y2*nx+X2]=1}return w};
    const wall1=dil(1);let M=null,ext=null;
    // On referme les trous des murs (porte ouverte, vitre) avec un rayon croissant, jusqu'à obtenir une pièce fermée
    for(const D of[2,5,9,14]){const wall=dil(D),ex=new Uint8Array(nx*ny),q=[];for(let x=0;x<nx;x++){q.push(x,(ny-1)*nx+x)}for(let y=0;y<ny;y++){q.push(y*nx,y*nx+nx-1)}q.forEach(i=>{if(!wall[i])ex[i]=1});
      for(let h=0;h<q.length;h++){const i=q[h];if(!ex[i])continue;const x=i%nx,y=(i-x)/nx;[[1,0],[-1,0],[0,1],[0,-1]].forEach(([dx,dy])=>{const X2=x+dx,Y2=y+dy;if(X2<0||Y2<0||X2>=nx||Y2>=ny)return;const j=Y2*nx+X2;if(!ex[j]&&!wall[j]){ex[j]=1;q.push(j)}})}
      const lab=new Int32Array(nx*ny).fill(-1);let bestL=-1,bestN=0;for(let i=0;i<nx*ny;i++){if(ex[i]||wall[i]||lab[i]>=0)continue;const st=[i];lab[i]=i;let c2=0;while(st.length){const j=st.pop();c2++;const x=j%nx,y=(j-x)/nx;[[1,0],[-1,0],[0,1],[0,-1]].forEach(([dx,dy])=>{const X2=x+dx,Y2=y+dy;if(X2<0||Y2<0||X2>=nx||Y2>=ny)return;const k2=Y2*nx+X2;if(lab[k2]<0&&!ex[k2]&&!wall[k2]){lab[k2]=i;st.push(k2)}})}if(c2>bestN){bestN=c2;bestL=i}}
      if(bestN*cs*cs<4000)continue;let G=new Uint8Array(nx*ny);for(let i=0;i<nx*ny;i++)if(lab[i]===bestL)G[i]=1;
      // on regagne le rayon de fermeture jusqu'à la surface des murs (voisinage carré, comme la fermeture)
      for(let it=0;it<D+1;it++){const G2=G.slice();for(let y=1;y<ny-1;y++)for(let x=1;x<nx-1;x++){const i=y*nx+x;if(G[i]||wall1[i])continue;for(let dy=-1;dy<=1&&!G2[i];dy++)for(let dx=-1;dx<=1;dx++)if(G[i+dy*nx+dx]){G2[i]=1;break}}G=G2}
      let filled=0;for(let i=0;i<nx*ny;i++)if(!ex[i])filled++;
      M=G;ext=ex;if(bestN>.25*filled)break}
    if(M){
      // contour : arêtes de cellules orientées, chaînées en boucle
      const E=new Map(),add=(a,b)=>{const k1=`${a[0]},${a[1]}`;if(!E.has(k1))E.set(k1,[]);E.get(k1).push(b)},I=(x,y)=>x>=0&&y>=0&&x<nx&&y<ny&&M[y*nx+x];
      for(let y=0;y<ny;y++)for(let x=0;x<nx;x++){if(!M[y*nx+x])continue;if(!I(x,y-1))add([x,y],[x+1,y]);if(!I(x+1,y))add([x+1,y],[x+1,y+1]);if(!I(x,y+1))add([x+1,y+1],[x,y+1]);if(!I(x-1,y))add([x,y+1],[x,y])}
      let loop=[];const used=new Set();for(const[k0]of E){if(used.has(k0))continue;const L0=[];let kk=k0,g=0;while(g++<1e6){const lst=E.get(kk);if(!lst||!lst.length)break;const nb=lst.pop();if(!lst.length)used.add(kk);L0.push(kk.split(',').map(Number));kk=`${nb[0]},${nb[1]}`;if(kk===k0)break}if(L0.length>loop.length)loop=L0}
      // arêtes axiales, suppression des petits décrochements (< 15 cm), affinage sur les points du mur
      let V=loop.filter((p,i)=>{const a=loop[(i-1+loop.length)%loop.length],b=loop[(i+1)%loop.length];return!((a[0]===p[0]&&p[0]===b[0])||(a[1]===p[1]&&p[1]===b[1]))});
      let Ed=V.map((p,i)=>{const q2=V[(i+1)%V.length];return p[1]===q2[1]?{o:'H',c:p[1]*cs+y0}:{o:'V',c:p[0]*cs+x0}});
      const vtx=Ed=>Ed.map((e2,i)=>{const f=Ed[(i+1)%Ed.length];return e2.o==='H'?[f.c,e2.c]:[e2.c,f.c]});
      for(let g=0;g<200&&Ed.length>4;g++){const Vx=vtx(Ed),len=i=>{const a=Vx[(i-1+Ed.length)%Ed.length],b=Vx[i];return Math.hypot(b[0]-a[0],b[1]-a[1])};let si=-1,sl=15;Ed.forEach((_,i)=>{const l=len(i);if(l<sl){sl=l;si=i}});if(si<0)break;
        const a=(si-1+Ed.length)%Ed.length,b=(si+1)%Ed.length,la=len(a)||1,lb=len(b)||1;Ed[a]={o:Ed[a].o,c:(Ed[a].c*la+Ed[b].c*lb)/(la+lb)};Ed=Ed.filter((_,i)=>i!==si&&i!==b)}
      const Vx=vtx(Ed);Ed.forEach((e2,i)=>{const A2=Vx[(i-1+Ed.length)%Ed.length],B2=Vx[i],ax2=e2.o==='H'?0:1,lo=Math.min(A2[ax2],B2[ax2])+15,hi=Math.max(A2[ax2],B2[ax2])-15,v=[];if(hi<=lo)return;
        for(let j=0;j<m;j++){const p=R[j*2+ax2],o=R[j*2+1-ax2];if(p>lo&&p<hi&&Math.abs(o-e2.c)<12)v.push(o)}if(v.length>=30)e2.c=med(v)});
      poly0=vtx(Ed)}}
  let fall=false;if(!poly0||poly0.length<4){fall=true;const a=pct(rx,.01),b=pct(rx,.99),cc=pct(ry,.01),d=pct(ry,.99);poly0=[[a,cc],[b,cc],[b,d],[a,d]]}
  return{poly:poly0,H:Math.round(H),ceil:nc/n>.01,fall,unit:k===1?'cm':k===100?'m':'mm',n,up}}
// JSON RoomPlan (CapturedRoom encodé) : murs, portes, fenêtres
function roomPlanPlan(o){const T=t=>{const f=Array.isArray(t)?t.flat(2).map(Number):[];return f.length>=16?f:null};
  const W=arr(o.walls).map(w=>{const t=T(w.transform),dm=arr(w.dimensions).map(Number);if(!t||!(dm[0]>0))return null;const c=[t[12],t[14]],dx=[t[0],t[2]],l=Math.hypot(...dx)||1,u=[dx[0]/l,dx[1]/l],h=dm[0]/2;return{a:[c[0]-u[0]*h,c[1]-u[1]*h],b:[c[0]+u[0]*h,c[1]+u[1]*h],y:t[13],H:dm[1]}}).filter(Boolean);
  if(W.length<3)throw new Error('murs');const ord=[W.shift()];while(W.length){const e=ord.at(-1).b;let bi=0,bd=1e9,fl=false;W.forEach((w,i)=>{const da=Math.hypot(w.a[0]-e[0],w.a[1]-e[1]),db=Math.hypot(w.b[0]-e[0],w.b[1]-e[1]);if(da<bd){bd=da;bi=i;fl=false}if(db<bd){bd=db;bi=i;fl=true}});const w=W.splice(bi,1)[0];if(fl)[w.a,w.b]=[w.b,w.a];if(bd>.6)break;ord.push(w)}
  const X=(p,q)=>{const d1=[p.b[0]-p.a[0],p.b[1]-p.a[1]],d2=[q.b[0]-q.a[0],q.b[1]-q.a[1]],den=d1[0]*d2[1]-d1[1]*d2[0];if(Math.abs(den)<1e-6)return[(p.b[0]+q.a[0])/2,(p.b[1]+q.a[1])/2];const t=((q.a[0]-p.a[0])*d2[1]-(q.a[1]-p.a[1])*d2[0])/den;return[p.a[0]+d1[0]*t,p.a[1]+d1[1]*t]};
  const poly0=ord.map((w,i)=>X(ord[(i-1+ord.length)%ord.length],w)).map(p=>[p[0]*100,p[1]*100]),floorY=Math.min(...ord.map(w=>w.y-w.H/2)),H=Math.max(...ord.map(w=>w.H))*100;
  const ops=[];[['doors','porte'],['windows','fenetre'],['openings','']].forEach(([key,type])=>arr(o[key]).forEach(d=>{const t=T(d.transform),dm=arr(d.dimensions).map(Number);if(!t||!type||!(dm[0]>0))return;ops.push({type,c:[t[12]*100,t[14]*100],w:dm[0]*100,h:dm[1]*100,sill:Math.max(0,(t[13]-dm[1]/2-floorY)*100)})}));
  return{poly:poly0,H:Math.round(H),ceil:true,ops,n:ord.length}}
function scanWalls(S0){let P=S0.poly.map(p=>[...p]);if(area(P)<0)P.reverse();let li=0,lm=0;P.forEach((p,i)=>{const q=P[(i+1)%P.length],l=Math.hypot(q[0]-p[0],q[1]-p[1]);if(l>lm){lm=l;li=i}});P=[...P.slice(li),...P.slice(0,li)];
  const sc=S0.scale||1;P=P.map(p=>[p[0]*sc,p[1]*sc]);const tn=turnsOf(P),walls=P.map((p,i)=>{const q=P[(i+1)%P.length];return{len:Math.round(Math.hypot(q[0]-p[0],q[1]-p[1])*10)/10,turn:tn[i],label:''}});
  const ops=(S0.ops||[]).map(o=>{let bi=0,bd=1e9,bt=0;const c=[o.c[0]*sc,o.c[1]*sc];P.forEach((p,i)=>{const q=P[(i+1)%P.length],dx=q[0]-p[0],dy=q[1]-p[1],l2=dx*dx+dy*dy||1,t=Math.max(0,Math.min(1,((c[0]-p[0])*dx+(c[1]-p[1])*dy)/l2)),d=Math.hypot(p[0]+t*dx-c[0],p[1]+t*dy-c[1]);if(d<bd){bd=d;bi=i;bt=t*Math.sqrt(l2)}});
    const D=OPS[o.type];return{id:uid(),type:o.type,wall:bi,offset:Math.max(0,Math.round(bt-o.w*sc/2)),width:Math.round(o.w*sc),height:Math.round(o.h*sc),sill:o.type==='fenetre'?Math.round(o.sill*sc):0}});
  return{P,walls,ops,height:Math.round(S0.H*sc)}}
async function scanFile(f){if(!f)return;if(f.size>250e6)return toast($t('Fichier trop lourd (250 Mo maximum) : exporte le scan en qualité réduite.'));toast($t('Lecture du scan…'));
  try{const nm=f.name.toLowerCase();let R;if(nm.endsWith('.json')){R=roomPlanPlan(JSON.parse(await f.text()));R.src=$t('RoomPlan');R.u=3}
    else if(nm.endsWith('.ply')||nm.endsWith('.obj')){const pts=nm.endsWith('.ply')?plyPts(await f.arrayBuffer()):objPts(await f.text());R=meshPlan(pts);R.pts=pts;R.src=nm.endsWith('.ply')?'PLY':'OBJ';R.u=R.fall?8:3}
    else return toast($t('Format non reconnu : RoomPlan (.json), .obj ou .ply.'));
    R.name=f.name;R.scale=1;SCAN=R;scanShow()}catch(e){console.warn(e);toast(e&&e.message==='murs'?$t('Pas assez de murs dans ce scan : scanne la pièce entière, murs compris.'):$t('Impossible de lire ce scan. Exporte-le en OBJ, PLY ou RoomPlan JSON.'))}}
function scanShow(){const R=SCAN,W=scanWalls(R),P=W.P,xs=P.map(p=>p[0]),ys=P.map(p=>p[1]),x0=Math.min(...xs),y0=Math.min(...ys),w=Math.max(...xs)-x0,h=Math.max(...ys)-y0,pad=Math.max(w,h)*.12,r=room(),a=Math.abs(area(P))/1e4;
  modal($h`<h3>Scan importé · ${esc(R.name)}</h3><svg viewBox="${x0-pad} ${y0-pad} ${w+2*pad} ${h+2*pad}" style="width:100%;max-height:44vh;background:#fbfaf6;border-radius:10px;border:1px solid var(--line)" role="img" aria-label="Contour de la pièce scannée"><polygon points="${P.map(p=>p.join(',')).join(' ')}" fill="#d9c3a0" fill-opacity=".35" stroke="#1f2a2e" stroke-width="${Math.max(w,h)/150}"/>${P.map((p,i)=>{const q=P[(i+1)%P.length];return $h`<text x="${(p[0]+q[0])/2}" y="${(p[1]+q[1])/2}" font-size="${Math.max(w,h)/22}" text-anchor="middle" fill="#2f5bea" font-family="Inter Tight,sans-serif" font-weight="700">${L(i)}</text>`}).join('')}${W.ops.map(o=>{const p=P[o.wall],q=P[(o.wall+1)%P.length],l=Math.hypot(q[0]-p[0],q[1]-p[1])||1,u=[(q[0]-p[0])/l,(q[1]-p[1])/l],A=[p[0]+u[0]*o.offset,p[1]+u[1]*o.offset],B=[A[0]+u[0]*o.width,A[1]+u[1]*o.width];return`<line x1="${A[0]}" y1="${A[1]}" x2="${B[0]}" y2="${B[1]}" stroke="${o.type==='porte'?'#b4441f':'#2f5bea'}" stroke-width="${Math.max(w,h)/60}"/>`}).join('')}</svg>
  <p class="small">${W.walls.length} murs : ${W.walls.map((x,i)=>$h`${L(i)} ${f1(x.len)}`).join(', ')} cm · hauteur ${fmt(W.height)} cm${R.ceil?'':$t(' (plafond peu visible dans le scan : vérifie-la)')} · ${fmt1(a)} m²${W.ops.length?$h` · ${W.ops.filter(o=>o.type==='porte').length} porte(s), ${W.ops.filter(o=>o.type==='fenetre').length} fenêtre(s)`:''}.</p>
  <div class="msg ${R.fall||R.grade==='faible'?'w':'k'}">${R.src==='RA'?$h`Relevé à la caméra : précision attendue ± ${R.u} cm par mur (RA du téléphone, sans LiDAR). ${esc(R.info.join(' '))} Confirme les cotes au mètre ruban ou laser avant d'acheter ou de commander.`:R.fall?$t('Contour mal fermé (porte ouverte, vitre, zone non scannée) : l\'app a pris le rectangle qui englobe les murs. Marge d\'environ ± 8 cm : reprends les cotes au laser.'):$h`Précision attendue : ± ${R.u} cm environ (LiDAR). Les cotes sont recalées sur la surface des murs.`}${R.src!=='RoomPlan'&&R.src!=='RA'?$t(' Portes et fenêtres ne sont pas lues dans un maillage : ajoute-les ensuite.'):''}</div>
  ${R.pts?$h`<label class="f" style="margin-top:10px">Axe vertical du scan (si le plan paraît couché)<select data-scanup><option value="1"${R.up===1?' selected':''}>Y vers le haut</option><option value="2"${R.up===2?' selected':''}>Z vers le haut</option><option value="0"${R.up===0?' selected':''}>X vers le haut</option></select></label>`:''}
  <label class="f" style="margin-top:10px">Recaler l'échelle (scan photo sans LiDAR) : longueur réelle du mur A mesurée au laser, en cm<input type="text" inputmode="decimal" data-scanref placeholder="${f1(W.walls[0].len)}"></label>
  <div class="bar"><button class="pri" data-scanapply="cur">Remplacer les murs de « ${esc(r.name)} »</button><button data-scanapply="new">Créer une nouvelle pièce</button><button data-close>Annuler</button></div>
  <p class="note">Le S24 Ultra n'a pas de capteur LiDAR : le scan se fait sur un iPhone ou iPad Pro (apps de scan qui exportent en OBJ, PLY ou RoomPlan JSON), ou en photogrammétrie sur Android (moins précis : recale alors l'échelle avec une cote mesurée).</p>`)}
function scanApply(where){const W=scanWalls(SCAN),now={tool:'scan',t:Date.now(),uw:W.walls.map(()=>SCAN.u),uh:SCAN.ceil?SCAN.u:null,ua:null,src:SCAN.src,grade:SCAN.grade||(SCAN.fall?'faible':'bonne')};
  if(where==='new'){const r={id:uid(),name:$h`Pièce ${S.rooms.length+1} (scan)`,type:'Chambre',height:W.height,diag:'',walls:W.walls,ops:W.ops,items:[],photo:null,extra:'',mes:now};S.rooms.push(r);S.cur=r.id;S.sel=null;save();$('#modal').style.display='none';all();go('piece');toast($t('Nouvelle pièce créée depuis le scan : donne-lui un nom et son type.'));return}
  const r=room(),old=JSON.stringify({walls:r.walls,ops:r.ops,height:r.height,diag:r.diag,mes:r.mes});r.walls=W.walls;r.height=W.height;r.diag='';r.mes=now;
  if(W.ops.length)r.ops=[...W.ops,...r.ops.filter(o=>!['porte','fenetre','porte-fenetre'].includes(o.type)&&o.wall<W.walls.length)];else r.ops=r.ops.filter(o=>o.wall<W.walls.length);
  save();$('#modal').style.display='none';all();toast($t('Murs remplacés par le scan'),()=>{Object.assign(r,JSON.parse(old));save();all()})}
document.addEventListener('input',e=>{const el=e.target;if(!el.matches)return;
  if(el.matches('[data-mzv]')&&MZ){MZ.vals[el.dataset.mzv]=el.value;const o=$('#mzOut');if(o)o.innerHTML=mzOutHTML();return}
  if(el.matches('[data-scanref]')&&SCAN){const v=mzParse(el.value),W0=SCAN.scale;SCAN.scale=1;const l0=scanWalls(SCAN).walls[0].len;SCAN.scale=v&&l0?v/l0:1;if(Math.abs(SCAN.scale-W0)>1e-6){const val=el.value;scanShow();const f=$('[data-scanref]');if(f){f.value=val;f.focus()}}}});
document.addEventListener('change',e=>{const el=e.target;if(!el.matches)return;
  if(el.matches('[data-mzv]')&&MZ){MZ.vals[el.dataset.mzv]=el.value;MZ.noFocus=false;const k=el.dataset.mzv,before=MZ.keys.join();const keep=document.activeElement;mzRender();if(MZ.keys.join()===before&&keep&&keep.dataset&&keep.dataset.mzv&&keep.dataset.mzv!==k){const f=$(`[data-mzv="${keep.dataset.mzv}"]`);if(f)f.focus()}return}
  if(el.matches('[data-mztool]')&&MZ){MZ.tool=MZ_TOOLS[el.value]?el.value:'laser';MZ.noFocus=true;mzRender();return}
  if(el.matches('[data-scanup]')&&SCAN&&SCAN.pts){try{const R=meshPlan(SCAN.pts,+el.value);SCAN={...SCAN,...R,u:R.fall?8:3};scanShow()}catch(er){toast($t('Pas de murs lisibles avec cet axe.'))}return}
  if(el.matches('[data-scanfile]')){const f=el.files[0];el.value='';scanFile(f)}});
document.addEventListener('click',e=>{const b=e.target.closest&&e.target.closest('[data-mzopen],[data-mzbt],[data-mzapply],[data-mzfill],[data-mzclear],[data-mzscan],[data-scanapply]');if(!b||!S)return;const d=b.dataset;
  if('mzopen' in d){mzOpen();return}
  if('mzbt' in d){mzBluetooth();return}
  if('mzapply' in d){mzApply();return}
  if('mzclear' in d){MZ.vals={};MZ.noFocus=true;mzRender();return}
  if('mzfill' in d){const t=($('[data-mzpaste]')||{}).value||'',v=(t.match(/\d+(?:[.,]\d+)?\s*(?:mm|cm|m)?/gi)||[]).map(mzParse).filter(x=>x!=null);if(!v.length)return toast($t('Aucune valeur trouvée.'));let n=0;MZ.keys.forEach(k=>{if(mzParse(MZ.vals[k])==null&&v.length){MZ.vals[k]=mzTxt(v.shift());n++}});MZ.noFocus=true;mzRender();toast($h`${n} mesure${n>1?'s':''} réparties${v.length?$h`, ${v.length} en trop ignorée${v.length>1?'s':''}`:''}.`);return}
  if('mzscan' in d){const i=document.createElement('input');i.type='file';i.accept='.obj,.ply,.json,application/json';i.dataset.scanfile='';i.hidden=true;document.body.appendChild(i);i.addEventListener('change',()=>setTimeout(()=>i.remove(),0),{once:true});i.click();return}
  if(d.scanapply&&SCAN){scanApply(d.scanapply)}});
// Carte des murs : bouton de l'assistant, angles non standard, rappel de la fiabilité des cotes
{const rw=renderWalls;renderWalls=function(){rw();const r=room(),c=$('#wallCard');if(!c)return;
  c.querySelectorAll('select[data-b$=".turn"]').forEach(s=>{const i=+s.dataset.b.split('.')[2],v=+r.walls[i].turn;if(![...s.options].some(o=>+o.value===v)){const o=new Option($h`${v>=0?'droite':'gauche'} ${f1(Math.abs(v))}° (mesuré)`,String(v),true,true);s.add(o,0)}});
  const bar=c.querySelector('[data-ar]');if(bar)bar.parentElement.insertAdjacentHTML('afterbegin',$h`<button class="pri" data-mzopen>Mesures fiables (laser, scan)</button>`),bar.classList.remove('pri');
  const m=r.mes;if(obj(m)&&Array.isArray(m.uw)){const t=m.tool==='scan'?$h`scan ${m.src||'3D'}`:(MZ_TOOLS[m.tool]||['mesure'])[0].toLowerCase();c.querySelector('h3').insertAdjacentHTML('afterend',$h`<div class="msg ${m.grade==='faible'||m.grade==='moyenne'?'w':'k'}" style="margin:0 0 10px">Cotes prises au ${esc(t)} le ${new Date(+m.t||Date.now()).toLocaleDateString(LOC,{day:'numeric',month:'long'})} : ± ${fmm(Math.max(...m.uw.map(Number).filter(Number.isFinite),0))} par mur${m.ua?$h`, surface ± ${m.ua<.01?$t('moins de 0,01'):(Math.round(m.ua*100)/100).toLocaleString(LOC)} m²`:''}. Une cote modifiée à la main n'a plus cette garantie.</div>`)}}}
window.__deco.ars={plan:arScanPlan,show:R=>{R.name=R.name||'scan';R.scale=1;SCAN=R;scanShow()}};window.__deco.mz={open:mzOpen,state:()=>MZ,analyse:()=>mzAnalyse(),parse:mzParse,quadFit,meshPlan,roomPlanPlan,scanWalls,plyPts,objPts,put:mzPut,scan:()=>SCAN,scanFile};
/* ---------- Réagencer l'existant ----------
   Pour une pièce déjà meublée : la disposition actuelle devient « Avant » et une copie « Après »
   sert aux essais. Inventaire de l'existant (garder, déplacer, vendre, remplacer), contraintes
   fixes (portes, fenêtres, radiateurs, prises, meubles fixes, zones à dégager saisies), mode petit
   budget qui propose d'abord des agencements sans achat, plan de déplacement des meubles lourds
   étape par étape (poids estimé, préparation, chemin vérifié sur le plan) et essai avant / après.
   Calcul local, sans IA. Réglages de la pièce gardés dans r.reag. */
const RG_DEC={garder:'Garder en place',deplacer:'Déplacer',vendre:'Vendre ou donner',remplacer:'Remplacer'};
const RG_SHORT={garder:'à garder',deplacer:'à déplacer',vendre:'à vendre',remplacer:'à remplacer'};
const RG_K=it=>it.key||it.id;
const RG_ID=/^[\w-]{1,64}$/;
const RG_ZP=['Devant le placard','Accès à la fenêtre','Côté du lit','Passage vers la porte','Devant le radiateur'];
function cleanReag(v,r){const o=obj(v)?v:{},ids=new Set(arr(r.scens).map(s=>s.id)),sid=x=>typeof x==='string'&&ids.has(x)?x:'',nWall=Math.max(1,arr(r.walls).length);
  const dec={};if(obj(o.dec))Object.entries(o.dec).slice(0,500).forEach(([k,x])=>{if(!obj(x)||!RG_ID.test(k))return;dec[k]={st:RG_DEC[x.st]?x.st:'',price:Number.isFinite(+x.price)&&+x.price>0?Math.round(+x.price):''}});
  const zones=arr(o.zones).filter(z=>obj(z)&&z.id).slice(0,30).map(z=>({id:String(z.id).replace(/[^\w-]/g,'').slice(0,64)||uid(),name:typeof z.name==='string'?z.name.slice(0,80):$t('Zone à dégager'),wall:Math.max(0,Math.min(nWall-1,Math.round(+z.wall||0))),offset:Math.max(0,Math.round(+z.offset||0)),width:Math.max(10,Math.min(2000,Math.round(+z.width||80))),depth:Math.max(10,Math.min(1000,Math.round(+z.depth||60)))}));
  const keys=x=>arr(x).filter(k=>typeof k==='string'&&k.length<=140&&/^[\w>-]+$/.test(k)).slice(0,300);
  return{base:sid(o.base),after:sid(o.after),dec,fix:keys(o.fix),done:keys(o.done),zones,petit:o.petit===true,cap:Number.isFinite(+o.cap)&&+o.cap>0?Math.round(+o.cap):100}}
{const cs=cleanState;cleanState=function(raw){const o=cs(raw);if(o)o.rooms.forEach(r=>{if(r.reag!=null)r.reag=cleanReag(r.reag,r)});return o}}
function rgO(r){if(!obj(r.reag)||!obj(r.reag.dec)||!Array.isArray(r.reag.zones))r.reag=cleanReag(r.reag,r);return r.reag}
const rgScen=(r,id)=>id&&r.scens.find(s=>s.id===id)||null;
const rgIt=sc=>sc?sc.items.filter(i=>!i.test&&!i.prop):[];
function rgBase(r){return rgScen(r,rgO(r).base)}
function rgAfter(r){const o=rgO(r),b=rgBase(r);if(!b)return null;const a=rgScen(r,o.after);if(a&&a!==b)return a;const c=rgScen(r,r.scen);return c&&c!==b?c:(r.scens.find(s=>s!==b)||null)}
function rgFind(a,B){return B.find(x=>RG_K(x)===RG_K(a))||B.find(x=>a.inv&&x.inv===a.inv)||B.find(x=>x.name===a.name&&+x.w===+a.w&&+x.d===+a.d)||null}
const rgRot=(a,b)=>((((+b.rot||0)-(+a.rot||0))%360)+360)%360;
const rgMoved=(a,b)=>Math.hypot((+a.x||0)-(+b.x||0),(+a.y||0)-(+b.y||0))>2||rgRot(a,b)!==0;
const rgFixed=(r,it)=>it.forme==='esc'||rgO(r).fix.includes(RG_K(it));
/* Décision pour un meuble de « Avant » : choisie par l'utilisateur, sinon déduite de « Après ». */
function rgDec(r,a,T){const d=rgO(r).dec[RG_K(a)],b=T?rgFind(a,rgIt(T)):null,auto=!T?'garder':!b?'vendre':rgMoved(a,b)?'deplacer':'garder';
  return{st:d&&d.st?d.st:auto,man:!!(d&&d.st),auto,price:d&&+d.price>0?+d.price:0,b}}

/* Poids et préparation selon le type de meuble (ordre de grandeur, densité sur le volume L × P × H). */
const RG_TY=[[/armoire|penderie|dressing/i,45,'Vider entièrement, retirer étagères, tringle et portes (portées à part).'],
  [/biblioth|[ée]tag[eè]re|vaisselier|buffet|vitrine/i,70,'Vider les étagères et dévisser la fixation anti-basculement au mur.'],
  [/commode|chiffonnier|semainier/i,90,'Retirer les tiroirs et les porter à part.'],
  [/canap|sofa|banquette|m[ée]ridienne/i,55,'Retirer les coussins.'],
  [/bureau|secr[ée]taire/i,60,'Débrancher, enlever l\'écran et les objets du plateau.'],
  [/chevet|table de nuit/i,70,'Vider le tiroir et enlever la lampe.'],
  [/t[ée]l[ée]|\btv\b/i,70,'Débrancher et descendre la télé avant de bouger le meuble.'],
  [/piano/i,350,'Un piano se déplace à trois avec des sangles, ou par un professionnel.'],
  [/fauteuil|chaise|pouf/i,40,''],[/table/i,50,'Dégager le plateau.']];
function rgType(it){const n=$fr(it.name);if(isBed(it))return{dens:70,prep:$t('Retirer la literie, le matelas puis le sommier ; déplacer le cadre seul (le démonter si le passage est trop étroit).')};const t=RG_TY.find(x=>x[0].test(n));return t?{dens:t[1],prep:t[2]}:{dens:60,prep:$t('Vider ce qu\'il contient.')}}
function rgKg(it){const v=(+it.w||0)*(+it.d||0)*(+it.h||50)/1e6;return Math.max(3,Math.min(400,Math.round(v*rgType(it).dens/5)*5))}
function rgWho(kg){return kg>=120?$t('à trois, ou démonté'):kg>=60?$t('à deux, vidé'):kg>=20?$t('à deux'):'seul'}
const rgHeavy=it=>rgKg(it)>=30||(+it.w)*(+it.d)>=15000||+it.h>=150;

/* Zones à dégager saisies : bande contre un mur, depuis un coin, sur une profondeur. */
function rgZones(r){if(!obj(r.reag)||!Array.isArray(r.reag.zones)||!r.reag.zones.length)return[];const W=wallInfo(r);
  return r.reag.zones.map(z=>{const w=W[z.wall];if(!w)return null;const a=+z.offset||0,b=a+(+z.width||0),P=(u,k)=>[w.A[0]+w.ux*u+w.nx*k,w.A[1]+w.uy*u+w.ny*k];return{z,poly:[P(a,1),P(b,1),P(b,+z.depth||0),P(a,+z.depth||0)]}}).filter(Boolean)}
{const f=issuesFor;issuesFor=function(r,it,items,Z,W,Pl){const out=f(r,it,items,Z,W,Pl),zs=rgZones(r);if(zs.length){const c=corners(it);zs.forEach(({z,poly})=>{if(overlap(c,poly))out.push({lv:'e',ids:[it.id],t:$h`${it.name||$t('Meuble')} empiète sur la zone à dégager « ${z.name||$t('Zone')} » (mur ${L(z.wall)}).`})})}return out}}
{const ps=planSVG;planSVG=function(r,opt={}){const s=ps(r,opt),zs=rgZones(r);if(!s||!zs.length)return s;const IT=opt.items||r.items,b=opt.box||planBox(r,IT),fs=Math.max(9,Math.max(b.vw,b.vh)/30);
  let g='<defs><pattern id="rgh" width="14" height="14" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><rect width="14" height="14" fill="#b4441f" fill-opacity=".07"/><line x1="0" y1="0" x2="0" y2="14" stroke="#b4441f" stroke-opacity=".35" stroke-width="3"/></pattern></defs><g pointer-events="none" data-rgzone>';
  zs.forEach(({z,poly})=>{const cx=poly.reduce((t,q)=>t+q[0],0)/4,cy=poly.reduce((t,q)=>t+q[1],0)/4;g+=$h`<polygon points="${poly.map(q=>q.join(',')).join(' ')}" fill="url(#rgh)" stroke="#b4441f" stroke-width="2" stroke-dasharray="8 5"/><text x="${cx}" y="${cy}" font-size="${fs*.6}" fill="#9c3a1a" text-anchor="middle" dominant-baseline="central" stroke="#fbfaf6" stroke-width="3" paint-order="stroke">${esc(z.name||$t('Zone'))}</text>`});g+='</g>';
  const i=s.indexOf('<g data-item');return i>0?s.slice(0,i)+g+s.slice(i):s.replace('</svg>',g+'</svg>')}}

/* ---------- Contraintes fixes : état avec les meubles du scénario actif ---------- */
function rgConstraints(r,items=r.items.filter(i=>!i.test)){const W=wallInfo(r),Z=zones(r),out=[],cs=items.map(it=>({it,c:corners(it)})),hit=P=>cs.filter(x=>overlap(x.c,P)).map(x=>x.it);
  r.ops.forEach(o=>{if(!W[o.wall])return;const z=Z.find(q=>q.o===o),lab=$h`${OPS[o.type][0]} du mur ${L(o.wall)}`;
    if(o.type==='porte'||o.type==='porte-fenetre'){const h=z?hit(z.poly):[];out.push({ok:!h.length,t:$h`${lab} (${fmt(o.width)} cm) : ${h.length?$h`débattement gêné par ${h.map(i=>i.name).join(', ')}`:$h`débattement de ${fmt(o.type==='porte'?o.width:Math.min(o.width,90))} cm libre`}.`})}
    else if(o.type==='fenetre'){const h=z?hit(z.poly).filter(i=>+i.h>(+o.sill||0)-2):[];out.push({ok:!h.length,t:$h`${lab} : allège à ${fmt(o.sill)} cm, ${h.length?$h`${h.map(i=>$h`${i.name} (${fmt(i.h)} cm)`).join(', ')} la masque`:$t('rien de plus haut devant')}.`})}
    else if(o.type==='radiateur'){const h=z?hit(z.poly):[];out.push({ok:!h.length,t:$h`${lab} : ${h.length?$h`${h.map(i=>i.name).join(', ')} à moins de 15 cm, la chaleur circule mal`:$t('15 cm libres devant')}.`})}
    else if(o.type==='prise'){const w=W[o.wall],t=(+o.offset||0)+(+o.width||0)/2,x=w.A[0]+w.ux*t+w.nx*5,y=w.A[1]+w.uy*t+w.ny*5,hid=items.find(it=>inPoly(x,y,corners(it))&&+it.h>(+o.sill||30));out.push({ok:!hid,info:1,t:$h`Prise du mur ${L(o.wall)} à ${fmt(t)} cm du coin ${o.wall+1} : ${hid?$h`cachée derrière ${hid.name}, accessible seulement en le décalant`:'accessible'}.`})}});
  rgZones(r).forEach(({z,poly})=>{const h=hit(poly);out.push({ok:!h.length,zone:z.id,t:$h`Zone « ${z.name||$t('Zone')} » (mur ${L(z.wall)}, ${fmt(z.width)} × ${fmt(z.depth)} cm) : ${h.length?$h`occupée par ${h.map(i=>i.name).join(', ')}`:'libre'}.`})});
  const B=rgBase(r);if(B){rgIt(B).filter(a=>rgFixed(r,a)).forEach(a=>{const b=rgFind(a,items);out.push({ok:!b||!rgMoved(a,b),t:$h`${a.name} est fixe : ${!b?$t('absent de ce scénario'):rgMoved(a,b)?$t('il a bougé dans ce scénario, remets-le à sa place'):$t('il reste en place')}.`})})}
  return out}

/* ---------- Chemin pour porter un meuble (grille de 5 cm) ----------
   Largeur à prévoir = plus petite dimension au sol du meuble (on le porte dans le sens étroit). */
function rgRoute(r,state,mover,from,to){const Pl=poly(r),W=wallInfo(r),st=5,R=Math.max(15,Math.min(+mover.w||0,+mover.d||0)/2+2);if(!Pl.length)return null;
  const xs=Pl.map(q=>q[0]),ys=Pl.map(q=>q[1]),x0=Math.min(...xs),y0=Math.min(...ys),nx=Math.ceil((Math.max(...xs)-x0)/st)+1,ny=Math.ceil((Math.max(...ys)-y0)/st)+1,N=nx*ny;
  const inside=new Uint8Array(N),obs=state.filter(o=>o.id!==mover.id).map(o=>({o,c:corners(o),bad:new Uint8Array(N)}));
  for(let k=0;k<N;k++){const i=k%nx,j=(k-i)/nx,x=x0+i*st,y=y0+j*st;if(!inPoly(x,y,Pl))continue;if(W.some(w=>dSeg(x,y,w.A[0],w.A[1],w.B[0],w.B[1])<R-1))continue;inside[k]=1;obs.forEach(b=>{if(ptPolyDist(x,y,b.c)<R-1)b.bad[k]=1})}
  const cell=(x,y)=>{const i=Math.round((x-x0)/st),j=Math.round((y-y0)/st);return i>=0&&j>=0&&i<nx&&j<ny?j*nx+i:-1};
  const seed=(x,y,free)=>{const k0=cell(x,y);if(k0>=0&&free(k0))return k0;let best=-1,bd=1e9;for(let k=0;k<N;k++){if(!free(k))continue;const i=k%nx,j=(k-i)/nx,d=Math.hypot(x0+i*st-x,y0+j*st-y);if(d<bd&&d<=70){bd=d;best=k}}return best};
  const run=skip=>{const free=k=>inside[k]&&obs.every(b=>b===skip||!b.bad[k]),s=seed(from[0],from[1],free),t=seed(to[0],to[1],free);if(s<0||t<0)return{ok:false,end:s<0?'from':'to'};
    const prev=new Int32Array(N).fill(-1);prev[s]=s;const q=[s];for(let h=0;h<q.length;h++){const k=q[h];if(k===t)break;const i=k%nx;for(const[di,dj]of[[1,0],[-1,0],[0,1],[0,-1],[1,1],[1,-1],[-1,1],[-1,-1]]){const ii=i+di,kk=k+dj*nx+di;if(ii<0||ii>=nx||kk<0||kk>=N||prev[kk]>=0||!free(kk))continue;if(di&&dj&&(!free(k+di)||!free(k+dj*nx)))continue;prev[kk]=k;q.push(kk)}}
    if(prev[t]<0)return{ok:false};const path=[];for(let k=t,g=0;g<N;g++){const i=k%nx,j=(k-i)/nx;path.push([x0+i*st,y0+j*st]);if(k===s)break;k=prev[k]}path.reverse();return{ok:true,path}};
  const res=run(null);res.width=Math.round(R*2);if(!res.ok){res.block=obs.filter(b=>run(b).ok).map(b=>b.o)}return res}
function rgDoor(r){const d=r.ops.filter(o=>o.type==='porte'||o.type==='porte-fenetre').sort((a,b)=>(+b.width||0)-(+a.width||0))[0];if(!d)return null;const W=wallInfo(r),w=W[d.wall];if(!w)return null;const t=(+d.offset||0)+(+d.width||0)/2;return{o:d,x:w.A[0]+w.ux*t+w.nx*40,y:w.A[1]+w.uy*t+w.ny*40}}
function rgThrough(r,it){const d=rgDoor(r);if(!d)return null;const s=[+it.w||0,+it.d||0,+it.h||0].sort((a,b)=>a-b),dw=(+d.o.width||83)-6,dh=(+d.o.height||204)-4;return{ok:s[0]<=dw&&s[1]<=dh,dw:Math.round(dw)}}

/* ---------- Ordre des déplacements, meuble par meuble ---------- */
function rgPlan(r,F,T){const A=rgIt(F),B=rgIt(T),used=new Set(),pairs=[];
  A.forEach(a=>{const b=B.filter(x=>!used.has(x.id)).find(x=>RG_K(x)===RG_K(a))||B.filter(x=>!used.has(x.id)).find(x=>a.inv&&x.inv===a.inv)||B.filter(x=>!used.has(x.id)).find(x=>x.name===a.name&&+x.w===+a.w&&+x.d===+a.d);if(b)used.add(b.id);pairs.push({a,b:b||null})});
  const added=B.filter(x=>!used.has(x.id)),removed=pairs.filter(p=>!p.b).map(p=>p.a),moves=pairs.filter(p=>p.b&&rgMoved(p.a,p.b)),stay=pairs.filter(p=>p.b&&!rgMoved(p.a,p.b));
  const state=new Map(A.map(a=>[a.id,{...a}])),steps=[],door=rgDoor(r),snap=()=>[...state.values()].map(x=>({...x})),parked=new Set();
  const step=(k,a,b,extra)=>{const st=snap(),from=parked.has(a.id)&&door?[door.x,door.y]:[+a.x||0,+a.y||0],to=b?[+b.x||0,+b.y||0]:door?[door.x,door.y]:null,rt=to?rgRoute(r,st,a,from,to):null;steps.push({k,a,b,st,rt,kg:rgKg(a),from,...extra})};
  removed.forEach(a=>{step('out',a,null,{door:rgThrough(r,a)});state.delete(a.id)});
  let todo=[...moves];for(let g=0;g<200&&todo.length;g++){const ready=todo.filter(m=>{const tg=corners(m.b);return![...state.values()].some(o=>o.id!==m.a.id&&overlap(tg,corners(o)))});
    if(ready.length){ready.sort((x,y)=>rgKg(y.a)-rgKg(x.a));const m=ready[0];step('move',m.a,m.b,{rot:rgRot(m.a,m.b)});parked.delete(m.a.id);state.set(m.a.id,{...m.a,x:m.b.x,y:m.b.y,rot:m.b.rot});todo=todo.filter(x=>x!==m);continue}
    const c=todo.filter(m=>!parked.has(m.a.id)).sort((x,y)=>rgKg(x.a)-rgKg(y.a))[0];if(!c){todo.forEach(m=>steps.push({k:'conf',a:m.a}));break}
    step('park',c.a,null,{});parked.add(c.a.id);state.delete(c.a.id)}
  added.forEach(b=>{steps.push({k:'new',a:b,b,st:snap(),kg:rgKg(b),door:rgThrough(r,b),rt:door?rgRoute(r,snap(),b,[door.x,door.y],[+b.x||0,+b.y||0]):null});state.set(b.id,{...b})});
  return{steps,moves,stay,added,removed,heavy:steps.filter(s=>(s.k==='move'||s.k==='new'||s.k==='out')&&rgHeavy(s.a)).length}}
function rgStepSVG(r,s,box){const it=s.a,ghost=s.b?{...it,x:s.b.x,y:s.b.y,rot:s.b.rot}:null,fs=Math.max(9,Math.max(box.vw,box.vh)/30);let g='<g pointer-events="none">';
  if(s.rt&&s.rt.path&&s.rt.path.length>1)g+=`<polyline points="${s.rt.path.filter((p,i,a)=>i%3===0||i===a.length-1).map(p=>p.join(',')).join(' ')}" fill="none" stroke="#2f7d4f" stroke-width="${Math.max(4,fs*.35)}" stroke-linecap="round" stroke-linejoin="round" stroke-dasharray="2 ${fs*.6}" opacity=".9"/>`;
  if(ghost)g+=`<polygon points="${corners(ghost).map(q=>q.join(',')).join(' ')}" fill="#f2b705" fill-opacity=".35" stroke="#c98a12" stroke-width="4" stroke-dasharray="10 6"/>`;
  if(s.k!=='new')g+=`<polygon points="${corners(it).map(q=>q.join(',')).join(' ')}" fill="none" stroke="#2f5bea" stroke-width="5"/>`;
  g+='</g>';return planSVG(r,{items:s.st,box}).replace('</svg>',g+'</svg>')}
let RGM=null;
function rgMoveOpen(){const r=room(),o=rgO(r),B=rgBase(r),Af=rgAfter(r);if(!RGM||RGM.room!==r.id||!rgScen(r,RGM.from)||!rgScen(r,RGM.to))RGM={room:r.id,from:(B||rgScen(r,r.scen)).id,to:(Af||r.scens.find(s=>s.id!==(B||{}).id)||r.scens[0]).id};
  const F=rgScen(r,RGM.from),T=rgScen(r,RGM.to),opt=v=>r.scens.map(s=>$h`<option value="${esc(s.id)}"${s.id===v?' selected':''}>${esc(s.name)}</option>`).join('');let body='';
  if(F===T)body=$h`<p class="small">Choisis deux scénarios différents.</p>`;else{const P=rgPlan(r,F,T),box=planBox(r,[...rgIt(F),...rgIt(T)]),done=new Set(o.done),where=b=>{const nw=nearWall(r,b);return nw?(nw.d<=12?$h` contre le mur ${L(nw.i)}`:$h` à ${fmt(nw.d)} cm du mur ${L(nw.i)}`):''};
    const act=P.steps.filter(s=>s.k!=='conf'),maxKg=Math.max(0,...act.map(s=>s.kg||0)),mins=act.reduce((t,s)=>t+(s.k==='park'?5:rgHeavy(s.a)?20:8)+(s.kg>=60?15:0),0);let n=0;
    const prep=[...new Set(act.filter(s=>s.k!=='park').map(s=>rgType(s.a).prep).filter(Boolean))];
    const cards=P.steps.map(s=>{if(s.k==='conf')return $h`<div class="msg w">${esc(s.a.name)} : sa place dans « ${esc(T.name)} » chevauche un meuble qui ne bouge pas. Corrige ce scénario.</div>`;
      n++;const key=`${s.k}>${RG_K(s.a)}>${T.id}`.replace(/[^\w>-]/g,'').slice(0,140),heavy=rgHeavy(s.a),kgT=`≈ ${fmt(s.kg)} kg, ${rgWho(s.kg)}`;
      const title=s.k==='move'?$h`Déplacer ${s.a.name}${where(s.b)}${s.rot?$h`, tourné de ${s.rot}°`:''}`:s.k==='park'?$h`Mettre ${s.a.name} de côté (couloir ou autre pièce) pour libérer sa future place`:s.k==='out'?$h`Sortir ${s.a.name} de la pièce (il n'est pas dans « ${T.name} »)`:$h`Installer ${s.a.name} (nouveau)${where(s.b)}`;
      const rt=s.rt,route=!rt?'':rt.ok?$h`<div class="msg k">Chemin libre : il faut ${fmt(rt.width)} cm de large en le portant dans le sens étroit${s.k==='park'||s.k==='out'?$t(' jusqu\'à la porte'):''}.</div>`:rt.block&&rt.block.length?$h`<div class="msg w">Passage trop étroit (${fmt(rt.width)} cm nécessaires) : déplace d'abord ${rt.block.map(b=>esc(b.name)).join($t(' ou '))}, ou bascule le meuble sur le chant.</div>`:$h`<div class="msg w">Pas de chemin de ${fmt(rt.width)} cm : ${s.kg>=30?$t('démonte-le ou '):''}bascule-le sur le chant, ou dégage d'abord le milieu de la pièce.</div>`;
      const door=s.door?$h`<div class="msg ${s.door.ok?'k':'w'}">Porte : ${s.door.ok?$h`passe par la porte (${fmt(s.door.dw)} cm utiles), de chant si besoin.`:$h`trop grand pour la porte (${fmt(s.door.dw)} cm utiles) : à démonter.`}</div>`:'';
      const pr=s.k==='park'?'':rgType(s.a).prep;
      return $h`<div class="res rgstep${done.has(key)?' done':''}"><label class="rgchk"><input type="checkbox" data-rgdone="${esc(key)}"${done.has(key)?' checked':''}> <b>${n}. ${esc(title)}</b></label><div class="small" style="margin:2px 0 6px">${kgT}${heavy?$t(' · meuble lourd'):''}</div>
        <div class="rgmini">${rgStepSVG(r,s,box)}</div>${pr?$h`<p class="small" style="margin:6px 0 0">Avant : ${esc(pr)}</p>`:''}${route}${door}</div>`}).join('');
    body=$h`<div class="res"><div class="big">${act.length} étape${act.length>1?'s':''} · ≈ ${fmt(Math.max(10,Math.round(mins/5)*5))} min</div><p style="margin:6px 0 0">${P.moves.length} meuble${P.moves.length>1?'s':''} à déplacer, ${P.stay.length} en place${P.removed.length?$h`, ${P.removed.length} à sortir`:''}${P.added.length?$h`, ${P.added.length} nouveau${P.added.length>1?'x':''}`:''} · ${P.heavy} lourd${P.heavy>1?'s':''} · le plus lourd ≈ ${fmt(maxKg)} kg : ${maxKg>=20?$t('prévois quelqu\'un pour t\'aider'):$t('faisable seul')}.</p></div>
    <h4 style="margin:14px 0 4px">Préparation</h4><ul class="mv">${[$t('Dégager le sol et le chemin jusqu\'à la porte (tapis roulés, objets au sol).'),$t('Patins feutre ou glisse-meubles sous les pieds, vieille couverture pour les meubles sans pieds, cartons sous les angles sur parquet.'),$t('Gants et chaussures fermées ; on soulève jambes pliées, dos droit, jamais en tirant par le haut d\'un meuble haut.'),...prep].map(t=>$h`<li>${esc(t)}</li>`).join('')}</ul>
    <h4 style="margin:14px 0 4px">Étapes</h4><p class="note" style="margin-top:0">Sur chaque plan : contour bleu = position de départ, orange en pointillés = arrivée, pointillés verts = chemin pour le porter.</p>${cards||$h`<p class="small">Rien à déplacer : les deux scénarios sont identiques.</p>`}`}
  modal($h`<h3>Déplacer les meubles pas à pas</h3><div class="row"><label class="f">De<select id="rgFrom">${opt(RGM.from)}</select></label><label class="f">Vers<select id="rgTo">${opt(RGM.to)}</select></label></div>${body}<p class="note">Poids estimés d'après le volume et le type de meuble : un ordre de grandeur pour savoir s'il faut être deux.</p><div class="bar"><button data-close>Fermer</button></div>`,true)}

/* ---------- Mode petit budget : agencements sans achat ---------- */
function rgBedPen(r,items){if(!/chambre/i.test(r.type))return{p:0,t:[]};const W=wallInfo(r),t=[];let p=0;
  items.filter(isBed).forEach(b=>{const ends=[1,-1].map(sg=>{const a=(+b.rot||0)*Math.PI/180,u=0,v=sg*b.d/2,x=b.x+u*Math.cos(a)-v*Math.sin(a),y=b.y+u*Math.sin(a)+v*Math.cos(a);let best=null;W.forEach((w,i)=>{const d=dSeg(x,y,w.A[0],w.A[1],w.B[0],w.B[1]);if(!best||d<best.d)best={d,i,x,y}});return best}).sort((p,q)=>p.d-q.d),h=ends[0];
    if(h.d>30){p+=40;t.push($h`${b.name} : tête sans appui contre un mur`)}
    else if(r.ops.some(o=>o.type==='fenetre'&&o.wall===h.i&&(()=>{const w=W[o.wall],tt=(h.x-w.A[0])*w.ux+(h.y-w.A[1])*w.uy;return tt>(+o.offset||0)-b.w/2&&tt<(+o.offset||0)+(+o.width||0)+b.w/2})())){p+=30;t.push($h`${b.name} : tête sous la fenêtre (courants d'air)`)}
    if(+b.w>=140){const a=(+b.rot||0)*Math.PI/180,side=[1,-1].map(sg=>{const x=b.x+sg*b.w/2*Math.cos(a),y=b.y+sg*b.w/2*Math.sin(a);return Math.min(...W.map(w=>dSeg(x,y,w.A[0],w.A[1],w.B[0],w.B[1])))});if(Math.min(...side)<20){p+=30;t.push($h`${b.name} : accessible d'un seul côté`)}}});return{p,t}}
function rgScore(r,items,orig){const iss=evaluate(r,items),e=iss.filter(i=>i.lv==='e').length,w=iss.length-e,C=circulation(r,items).C;let m2=0;if(C&&C.reach){let n=0;for(let k=0;k<C.reach.length;k++)n+=C.reach[k];m2=n*C.G.st*C.G.st/1e4}
  const bp=rgBedPen(r,items);let moves=0,dist=0;items.forEach(it=>{const o=orig.find(x=>x.id===it.id);if(o&&rgMoved(o,it)){moves++;dist+=Math.hypot(o.x-it.x,o.y-it.y)}});
  return{s:e*1000+w*60+bp.p-m2*25+moves*6+dist/60,e,w,m2,moves,dist,bed:bp.t}}
function rgPropose(r){const cur=r.items.filter(i=>!i.test&&!i.prop),o=rgO(r),B=rgBase(r),drop=new Set(B?rgIt(B).filter(a=>{const d=o.dec[RG_K(a)];return d&&d.st==='vendre'}).map(RG_K):[]);
  const keep=cur.filter(i=>!drop.has(RG_K(i))),fixed=keep.filter(i=>rgFixed(r,i)),mov=keep.filter(i=>!rgFixed(r,i)).sort((a,b)=>(+b.w*+b.d)-(+a.w*+a.d));
  const base0=rgScore(r,keep,cur),res=[];if(!mov.length)return{cur:base0,list:[],drop:drop.size};
  const first=mov[0],seeds=[{x:first.x,y:first.y,rot:first.rot}],cf=candidates(r,first,[...fixed,first]).top;cf.forEach(c=>{if(seeds.length<6&&!seeds.some(s=>Math.hypot(s.x-c.x,s.y-c.y)<60&&s.rot===c.rot))seeds.push(c)});
  const Z=zones(r),W=wallInfo(r),Pl=poly(r);
  seeds.forEach(sd=>{const placed=[...fixed.map(i=>({...i})),{...first,x:sd.x,y:sd.y,rot:sd.rot}];
    mov.slice(1).forEach(it=>{const here={...it},is=issuesFor(r,here,[...placed,here],Z,W,Pl);if(!is.length){placed.push(here);return}
      const c=candidates(r,it,[...placed,it]).all.map(c=>({c,v:c.score+Math.hypot(c.x-it.x,c.y-it.y)/100*3})).sort((a,b)=>a.v-b.v)[0],eh=is.filter(i=>i.lv==='e').length;
      if(c&&(c.c.e<eh||(c.c.e===eh&&c.c.wn<is.length-eh)))placed.push({...it,x:c.c.x,y:c.c.y,rot:c.c.rot});else placed.push(here)});
    const items=keep.map(i=>placed.find(p=>p.id===i.id)||i),sc=rgScore(r,items,cur);if(!res.some(x=>x.items.every((p,k)=>!rgMoved(p,items[k]))))res.push({items,sc})});
  const list=res.filter(x=>x.sc.moves>0&&(x.sc.s<base0.s-5||x.sc.e<base0.e)).sort((a,b)=>a.sc.s-b.sc.s).slice(0,3);
  list.forEach(p=>{p.diff=p.items.map(it=>{const o=cur.find(x=>x.id===it.id);if(!o||!rgMoved(o,it))return null;const nw=nearWall(r,it),rot=rgRot(o,it);return $h`${it.name} ${nw&&nw.d<=12?$h`contre le mur ${L(nw.i)}`:$t('au milieu')}${rot?$h`, tourné de ${rot}°`:''}${rgHeavy(it)?$t(' (lourd)'):''}`}).filter(Boolean)});
  return{cur:base0,list,drop:drop.size}}
let RGP=null;
const RG_CHEAP=[['Désencombrer les surfaces (chevets, commode, sol)',0],['Retirer ou tourner le tapis pour suivre le lit',0],['Remonter les rideaux au ras du plafond, plus larges que la fenêtre',0],['Housse de couette et coussins dans ta palette',45],['Lampe d\'appoint 2700 K dans le coin le plus sombre',25],['Repeindre un seul mur (≈ 1 pot)',40],['Plantes faciles (pothos, sansevieria)',20]];

/* ---------- Avant / après ---------- */
function rgStats(r,items){const st=scenStats(r,items),C=circulation(r,items).C;let m2=0;if(C&&C.reach){let n=0;for(let k=0;k<C.reach.length;k++)n+=C.reach[k];m2=n*C.G.st*C.G.st/1e4}return{...st,m2,cost:scenCost(r,items).t}}
function rgMoney(r){const B=rgBase(r),T=rgAfter(r);let sell=0,repl=0,nS=0,nR=0;rgIt(B).forEach(a=>{const d=rgDec(r,a,T);if(d.st==='vendre'){nS++;sell+=d.price}if(d.st==='remplacer'){nR++;repl+=d.price}});return{sell,repl,nS,nR}}
function rgBA(){const r=room(),A=rgBase(r),Bs=rgAfter(r);if(!A||!Bs)return toast($t('Commence le réagencement pour avoir un « Avant » et un « Après ».'));
  const IA=rgIt(A),IB=rgIt(Bs),box=planBox(r,[...IA,...IB]),sa=rgStats(r,IA),sb=rgStats(r,IB),P=rgPlan(r,A,Bs),M=rgMoney(r),dist=P.moves.reduce((t,m)=>t+Math.hypot(m.a.x-m.b.x,m.a.y-m.b.y),0);
  const row=(t,a,b,better,u='')=>{const d=b-a,c=!d?'':(better==='up'?d>0:d<0)?'ok':'warn';return $h`<tr><td>${t}</td><td>${fmt(a)}${u}</td><td>${fmt(b)}${u}</td><td style="color:var(--${c||'mut'})">${d?`${d>0?'+':''}${fmt(d)}${u}`:'='}</td></tr>`};
  const m2f=v=>v.toLocaleString(LOC,{maximumFractionDigits:1});
  modal($h`<h3>Essai avant / après</h3><p class="small" style="margin:0 0 8px">« ${esc(A.name)} » à gauche, « ${esc(Bs.name)} » à droite : fais glisser le curseur.</p>
  <div class="rgba" id="rgBa"><div>${planSVG(r,{items:IA,box})}</div><div class="rgtop" style="clip-path:inset(0 0 0 50%)">${planSVG(r,{items:IB,box})}</div><i class="rgline" style="left:50%"></i><span class="rgtag" style="left:6px">Avant</span><span class="rgtag" style="right:6px">Après</span></div>
  <input type="range" id="rgBaR" min="0" max="100" value="50" aria-label="Curseur avant / après" style="width:100%;margin:8px 0">
  <table class="rgtab"><thead><tr><th></th><th>Avant</th><th>Après</th><th>Écart</th></tr></thead><tbody>
  ${row($t('Blocages'),sa.e,sb.e,'down')}${row($t('Gênes'),sa.w,sb.w,'down')}<tr><td>Sol praticable depuis la porte</td><td>${m2f(sa.m2)} m²</td><td>${m2f(sb.m2)} m²</td><td style="color:var(--${sb.m2>sa.m2+.05?'ok':sb.m2<sa.m2-.05?'warn':'mut'})">${Math.abs(sb.m2-sa.m2)<.05?'=':$h`${sb.m2>sa.m2?'+':''}${m2f(sb.m2-sa.m2)} m²`}</td></tr>${row($t('Sol libre'),sa.free,sb.free,'up',' %')}${row($t('Meubles'),sa.n,sb.n,'')}
  </tbody></table>
  <div class="res"><p style="margin:0">${P.moves.length} meuble${P.moves.length>1?'s':''} à déplacer (${(dist/100).toLocaleString(LOC,{maximumFractionDigits:1})} m au total), dont ${P.heavy} lourd${P.heavy>1?'s':''}${P.added.length?$h` · ${P.added.length} nouveau${P.added.length>1?'x':''}`:''}${P.removed.length?$h` · ${P.removed.length} retiré${P.removed.length>1?'s':''}`:''}.</p>
  <p style="margin:6px 0 0">Achats du scénario : ${fmt(sb.cost)} €${M.nR?$h` · remplacements prévus : ${fmt(M.repl)} €`:''}${M.nS?$h` · ventes : −${fmt(M.sell)} €`:''} → <b>${fmt(sb.cost+M.repl-M.sell)} € net</b>${+S.profile.budget?$h` sur ${fmt(S.profile.budget)} € de budget`:''}.</p></div>
  <div class="bar"><button data-rg="show" data-id="${esc(A.id)}" data-close>Voir « Avant » sur le plan</button><button data-rg="show" data-id="${esc(Bs.id)}" data-close>Voir « Après » sur le plan</button><button data-rg="move">Déplacer pas à pas</button><button data-close>Fermer</button></div>`,true)}

/* ---------- Carte « Réagencer l'existant » ---------- */
function rgInvHTML(r,B,T){const its=rgIt(B);if(!its.length)return $h`<p class="small">Aucun meuble dans « Avant ». Ajoute tes meubles actuels au plan (liste des meubles ou « Détecter les meubles sur la photo »).</p>`;
  const cnt={garder:0,deplacer:0,vendre:0,remplacer:0},M=rgMoney(r);
  const rows=its.map(a=>{const d=rgDec(r,a,T),k=esc(RG_K(a)),fx=rgFixed(r,a),kg=rgKg(a);cnt[d.st]++;
    let warn='';if(T){if(d.man&&d.st==='vendre'&&d.b)warn=$h`Encore présent dans « ${T.name} » : « Appliquer » le retire.`;else if(d.man&&d.st==='garder'&&d.b&&rgMoved(a,d.b))warn=$h`A bougé dans « ${T.name} » : « Appliquer » le remet à sa place.`;else if(d.man&&d.st==='deplacer'&&d.b&&!rgMoved(a,d.b))warn=$h`Pas encore déplacé dans « ${T.name} » : fais-le glisser ou essaie « Proposer des agencements ».`;else if(fx&&d.b&&rgMoved(a,d.b))warn=$h`Meuble fixe mais déplacé dans « ${T.name} ».`}
    return $h`<div class="item rgrow"><div class="top"><b style="flex:1">${esc(a.name)}</b><span class="small">${fmt(a.w)}×${fmt(a.d)}${+a.h?`×${fmt(a.h)}`:''} cm · ≈ ${fmt(kg)} kg</span></div>
    <div class="row"><label class="f">Décision<select data-rgdec="${k}"><option value=""${d.man?'':' selected'}>Auto : ${esc(RG_DEC[d.auto].toLowerCase())}</option>${Object.entries(RG_DEC).map(([v,t])=>$h`<option value="${v}"${d.man&&d.st===v?' selected':''}>${t}</option>`).join('')}</select></label>
    ${d.st==='vendre'||d.st==='remplacer'?$h`<label class="f">${d.st==='vendre'?$t('Prix de revente'):$t('Budget remplacement')} (€)<input type="number" inputmode="decimal" min="0" data-rgprice="${k}" value="${d.price||''}"></label>`:$h`<label class="f rgfix"><span>Fixe (encastré, ne bouge pas)</span><input type="checkbox" data-rgfix="${k}"${fx?' checked':''}></label>`}</div>
    ${warn?$h`<div class="msg w" style="margin:0 0 4px">${esc(warn)}</div>`:''}</div>`}).join('');
  return $h`<p class="small" style="margin:0 0 6px">${Object.entries(cnt).filter(([,n])=>n).map(([k,n])=>$h`${n} ${RG_SHORT[k]}`).join(' · ')}${M.nS?$h` · ventes ≈ ${fmt(M.sell)} €`:''}${M.nR?$h` · remplacements ≈ ${fmt(M.repl)} €`:''}</p>${rows}
  <div class="bar">${T?$h`<button data-rg="apply">Appliquer à « ${esc(T.name)} »</button>`:''}${cnt.remplacer?$h`<button data-rg="replshop">Remplacements → courses</button>`:''}${cnt.vendre?$h`<button data-rg="ads">Copier les annonces de vente</button>`:''}</div>
  <p class="note">« Auto » suit le scénario « ${esc(T?T.name:$t('Après'))} » : absent = à vendre, bougé = à déplacer. Les meubles à vendre sont retirés des propositions sans achat et décrits comme « à ne pas représenter » dans le prompt Gemini.</p>`}
function rgConsHTML(r){const C=rgConstraints(r),o=rgO(r),W=wallInfo(r),nOk=C.filter(c=>c.ok).length;
  const zs=o.zones.map(z=>$h`<div class="item"><div class="top"><input data-rgz="${esc(z.id)}" data-k="name" value="${esc(z.name)}" aria-label="Nom de la zone" style="flex:1"><button class="ghost danger" data-rg="zdel" data-id="${esc(z.id)}">Suppr.</button></div>
    <div class="row"><label class="f">Mur<select data-rgz="${esc(z.id)}" data-k="wall">${W.map((w,i)=>$h`<option value="${i}"${z.wall===i?' selected':''}>${L(i)} (${fmt(w.len)} cm)</option>`).join('')}</select></label><label class="f">Depuis le coin ${z.wall+1} (cm)<input type="number" inputmode="decimal" data-rgz="${esc(z.id)}" data-k="offset" value="${z.offset}"></label></div>
    <div class="row"><label class="f">Largeur (cm)<input type="number" inputmode="decimal" data-rgz="${esc(z.id)}" data-k="width" value="${z.width}"></label><label class="f">Profondeur (cm)<input type="number" inputmode="decimal" data-rgz="${esc(z.id)}" data-k="depth" value="${z.depth}"></label></div></div>`).join('');
  return $h`<p class="small" style="margin:0 0 6px">${nOk}/${C.length} respectées avec « ${esc((rgScen(r,r.scen)||{}).name||'')} ».</p>${C.map(c=>$h`<div class="msg ${c.ok?'k':'w'}">${c.ok?'✓':'!'} ${esc(c.t)}</div>`).join('')||$h`<p class="small">Saisis portes, fenêtres, radiateurs et prises dans « Portes, fenêtres et équipements ».</p>`}
  <h4 style="margin:14px 0 4px">Zones à dégager</h4><p class="small" style="margin:0 0 6px">Une zone où aucun meuble ne doit aller (accès au placard, à la fenêtre, côté du lit…). Hachurée en rouge sur le plan, signalée comme blocage et évitée par « Suggérer une place ».</p>${zs}
  <div class="bar"><select data-rgzp aria-label="Modèle de zone">${RG_ZP.map(t=>$h`<option value="${esc(t)}">${esc(t)}</option>`).join('')}</select><button data-rg="zadd">＋ Ajouter une zone</button></div>
  <p class="note">Pour rendre un meuble fixe (placard encastré, lit mezzanine), coche « Fixe » dans l'inventaire : il ne bouge plus dans les propositions et les plans de déplacement.</p>`}
function rgBudgetHTML(r){const o=rgO(r),B=+S.profile.budget||0,cap=o.cap||100;
  if(!o.petit)return $h`<label class="f rgfix"><span>Mode petit budget</span><input type="checkbox" data-rgpetit></label><p class="small" style="margin:0">Propose d'abord des agencements avec tes meubles actuels (0 €), puis ce que tu as déjà, les ventes, et seulement ensuite les petits achats.</p>`;
  const used=new Set();S.rooms.forEach(x=>(x.scens||[]).forEach(s=>s.items.forEach(i=>{if(i.inv)used.add(i.inv)})));const spare=S.inv.filter(v=>(v.status||'garder')==='garder'&&!used.has(v.id)),M=rgMoney(r),shop=(r.shop||[]).filter(x=>!x.bought&&+x.price>0&&+x.price<=cap).sort((a,b)=>+a.price-+b.price);
  let props='';if(RGP&&RGP.room===r.id&&RGP.key===rgKey(r)){const R=RGP.res;props=R.list.length?R.list.map((p,i)=>$h`<div class="res"><b>${i+1}. Sans achat · ${p.sc.moves} meuble${p.sc.moves>1?'s':''} à bouger</b><div class="small" style="margin:2px 0 6px">${p.sc.e} blocage${p.sc.e>1?'s':''} (avant ${R.cur.e}) · ${p.sc.w} gêne${p.sc.w>1?'s':''} (avant ${R.cur.w}) · ${p.sc.m2.toLocaleString(LOC,{maximumFractionDigits:1})} m² praticables (avant ${R.cur.m2.toLocaleString(LOC,{maximumFractionDigits:1})})</div>
      <div class="rgmini">${planSVG(r,{items:p.items})}</div><ul class="small" style="margin:6px 0;padding-left:18px">${p.diff.map(t=>$h`<li>${esc(t)}</li>`).join('')}</ul>${p.sc.bed.length?$h`<p class="small" style="margin:0 0 6px;color:var(--warn)">${esc(p.sc.bed.join(SEMI))}</p>`:''}<button data-rg="useprop" data-i="${i}">Essayer ce scénario</button></div>`).join(''):$h`<div class="msg k">L'agencement actuel est déjà le meilleur trouvé avec tes meubles${R.cur.e?$h`, mais il reste ${R.cur.e} blocage${R.cur.e>1?'s':''} : pense à vendre ou remplacer le meuble en cause`:''}.</div>`;
    if(R.drop)props+=$h`<p class="small">${R.drop} meuble${R.drop>1?'s':''} « à vendre » laissé${R.drop>1?'s':''} de côté dans ces propositions.</p>`}
  let tot=0;const cheap=shop.map(x=>{tot+=(+x.price)*(+x.qty||1);return $h`<li>${esc(x.name)} : ${fmt(x.price)} €${+x.qty>1?$h` × ${x.qty}`:''} <span class="small">(cumul ${fmt(tot)} €)</span></li>`}).join('');
  return $h`<label class="f rgfix"><span>Mode petit budget</span><input type="checkbox" data-rgpetit checked></label><label class="f">Plafond d'un petit achat (€)<input type="number" inputmode="decimal" data-rgcap value="${cap}"></label>
  <h4 style="margin:12px 0 4px">1. Réagencer, 0 €</h4><button class="pri" data-rg="propose">Proposer des agencements sans achat</button><div id="rgProps">${props}</div>
  <h4 style="margin:14px 0 4px">2. Ce que tu as déjà, 0 €</h4>${spare.length?spare.map(v=>$h`<div class="msg k">${esc(v.name)} (${fmt(v.w)}×${fmt(v.d)} cm) est au catalogue et placé nulle part. <button class="ghost" data-place="${esc(v.id)}">Placer ici</button></div>`).join(''):$h`<p class="small">Aucun meuble « à garder » inutilisé dans le catalogue.</p>`}
  <h4 style="margin:14px 0 4px">3. Vendre pour financer</h4><p class="small" style="margin:0">${M.nS?$h`${M.nS} meuble${M.nS>1?'s':''} à vendre : ≈ ${fmt(M.sell)} € récupérés${M.sell?'':$t(' (saisis les prix de revente dans l\'inventaire)')}.`:$t('Aucun meuble marqué « Vendre ou donner » dans l\'inventaire.')}</p>
  <h4 style="margin:14px 0 4px">4. Petits gestes et petits achats (≤ ${fmt(cap)} €)</h4><ul class="small" style="margin:0;padding-left:18px">${RG_CHEAP.filter(x=>x[1]<=cap).map(([t,p])=>$h`<li>${esc(t)} : ${p?`≈ ${p} €`:'gratuit'}</li>`).join('')}</ul>${cheap?$h`<p class="small" style="margin:8px 0 2px">Dans tes courses, du moins cher au plus cher :</p><ul style="margin:0;padding-left:18px">${cheap}</ul>`:''}
  ${B?$h`<p class="small" style="margin:8px 0 0">Budget : ${fmt(B)} €${M.nR?$h` − ${fmt(M.repl)} € de remplacements`:''}${M.sell?$h` + ${fmt(M.sell)} € de ventes`:''} → ${fmt(B-M.repl+M.sell)} € disponibles.</p>`:''}
  <p class="note">Les propositions gardent les meubles fixes, évitent les zones à dégager et préfèrent bouger peu de meubles. Prix indicatifs.</p>`}
const rgKey=r=>JSON.stringify([r.walls,r.ops,r.pentes,r.height,r.scen,r.items.map(i=>[i.id,i.x,i.y,i.rot,i.w,i.d,i.h,i.forme,i.lw,i.ld,i.lc]),rgO(r).zones,rgO(r).fix,rgO(r).dec,r.type,S.profile.passage]);
let RGOPEN={inv:true,cons:false,bud:false};
function renderReag(){const el=$('#reagCard');if(!el||!S)return;const r=room(),o=rgO(r),B=rgBase(r),T=rgAfter(r);
  const head=$h`<h3>Réagencer l'existant</h3><p class="lead">Pour une pièce déjà meublée : ce que tu gardes, déplaces, vends ou remplaces, les contraintes à respecter, des idées sans achat, l'ordre pour déplacer les gros meubles et l'essai avant / après.</p>`;
  const top=B?$h`<div class="chips" role="group" aria-label="Scénario affiché">${[B,T].filter(Boolean).map((s,i)=>$h`<button class="chip ${s.id===r.scen?'on':''}" data-rg="show" data-id="${esc(s.id)}">${i?$t('Après'):$t('Avant')} : ${esc(s.name)}</button>`).join('')}</div>
    <div class="bar"><button data-rg="ba"${T?'':' disabled'}>Essai avant / après</button><button data-rg="move"${T?'':' disabled'}>Déplacer pas à pas</button>${T?'':$h`<button data-rg="newafter">Créer « Après »</button>`}</div>`
    :$h`<div class="msg" style="background:color-mix(in srgb,var(--oak) 35%,transparent)">Commence par figer la disposition actuelle : elle devient « Avant », et une copie « Après » est créée pour tes essais.</div><div class="bar"><button class="pri" data-rg="start">Commencer le réagencement</button></div>`;
  const sec=(k,t,h)=>$h`<details data-rgsec="${k}"${RGOPEN[k]?' open':''}><summary><b>${t}</b></summary>${h}</details>`;
  el.innerHTML=head+top+(B?sec('inv',$h`Inventaire de l'existant (${rgIt(B).length})`,rgInvHTML(r,B,T)):'')+sec('cons',$t('Contraintes fixes'),rgConsHTML(r))+sec('bud',$h`Mode petit budget${o.petit?$t(' · activé'):''}`,rgBudgetHTML(r))}
let rgT=0;const rgSoon=()=>{clearTimeout(rgT);rgT=setTimeout(renderReag,150)};
{const dp=drawPlan,al=all;drawPlan=function(){dp();if(S.view!=='apt')rgSoon()};all=function(){al();renderReag()}}
{const rs=renderScen;renderScen=function(){rs();rgSoon()}}
{const bp=buildPrompt;buildPrompt=function(){const t=bp(),r=room();if(!obj(r.reag))return t;const o=rgO(r),B=rgBase(r),T=rgAfter(r),Ls=[];
  if(B){const g={garder:[],deplacer:[],vendre:[],remplacer:[]},cur=r.items.filter(i=>!i.test);rgIt(B).forEach(a=>{const d=rgDec(r,a,T);g[d.st].push($h`${a.name} (${fmt(a.w)} × ${fmt(a.d)} cm${rgFixed(r,a)?$t(', fixe'):''})`)});
    Ls.push($t('RÉAGENCEMENT D\'UNE PIÈCE DÉJÀ MEUBLÉE :'));if(g.garder.length||g.deplacer.length)Ls.push($h`Meubles existants à conserver tels quels (même modèle, mêmes dimensions) : ${[...g.garder,...g.deplacer].join(SEMI)}.`);
    if(g.vendre.length)Ls.push($h`Meubles qui partent, ne pas les représenter : ${g.vendre.join(SEMI)}.`);if(g.remplacer.length)Ls.push($h`Meubles à remplacer par un modèle neuf au même encombrement maximum : ${g.remplacer.join(SEMI)}.`);
    if(!cur.length)Ls.pop()}
  if(o.zones.length)Ls.push($h`Zones à laisser libres, aucun meuble dedans : ${o.zones.map(z=>$h`${z.name} (mur ${L(z.wall)}, ${fmt(z.width)} × ${fmt(z.depth)} cm)`).join(SEMI)}.`);
  if(o.petit)Ls.push($h`PETIT BUDGET : privilégie le réagencement et la déco des meubles existants ; n'ajoute que de petits achats de ${fmt(o.cap||100)} € maximum chacun.`);
  return Ls.length?t+'\n\n'+Ls.join('\n'):t}}
window.__deco.buildPrompt=buildPrompt;window.__deco.bud={log:()=>LOG,logAdd,logClean,logStats,costHTML,tar:()=>TAR,get:()=>BUD,clean:budClean,reserve:budReserve,release:budRelease,commit:budCommit,oaiUsd,gemTokUsd,state:budState,spent:budSpent};
function rgNewAfter(r,src,name,items){const o=rgO(r),n={id:uid(),name,items:JSON.parse(JSON.stringify(items||src.items.filter(i=>!i.test))).map(i=>({...i,key:RG_K(i),id:uid()}))};r.scens.push(n);o.after=n.id;r.scen=n.id;migrateRoom(r);S.sel=null;SG=null;return n}
function rgRefresh(){save();renderScen();renderItems();S.view==='3d'?show3D():drawPlan();renderReag()}
document.addEventListener('toggle',e=>{const t=e.target;if(t&&t.matches&&t.matches('[data-rgsec]'))RGOPEN[t.dataset.rgsec]=t.open},true);
document.addEventListener('input',e=>{const t=e.target;if(t&&t.id==='rgBaR'){const v=+t.value,b=$('#rgBa');if(!b)return;b.querySelector('.rgtop').style.clipPath=`inset(0 0 0 ${v}%)`;b.querySelector('.rgline').style.left=v+'%'}});
document.addEventListener('change',e=>{const t=e.target;if(!t||!t.matches||!S)return;const r=room(),o=rgO(r);
  if(t.matches('#rgFrom,#rgTo')){if(RGM)RGM[t.id==='rgFrom'?'from':'to']=t.value;rgMoveOpen();return}
  if(t.matches('[data-rgdone]')){const k=t.dataset.rgdone;o.done=o.done.filter(x=>x!==k);if(t.checked)o.done.push(k);t.closest('.rgstep')?.classList.toggle('done',t.checked);save();return}
  if(t.matches('[data-rgdec]')){const k=t.dataset.rgdec,d=o.dec[k]||(o.dec[k]={st:'',price:''});d.st=RG_DEC[t.value]?t.value:'';save();renderReag();return}
  if(t.matches('[data-rgprice]')){const k=t.dataset.rgprice,d=o.dec[k]||(o.dec[k]={st:'',price:''});d.price=+t.value>0?Math.round(+t.value):'';save();renderReag();return}
  if(t.matches('[data-rgfix]')){const k=t.dataset.rgfix;o.fix=o.fix.filter(x=>x!==k);if(t.checked)o.fix.push(k);save();renderReag();return}
  if(t.matches('[data-rgpetit]')){o.petit=t.checked;RGOPEN.bud=true;save();renderReag();return}
  if(t.matches('[data-rgcap]')){o.cap=+t.value>0?Math.round(+t.value):100;save();renderReag();return}
  if(t.matches('[data-rgz]')){const z=o.zones.find(x=>x.id===t.dataset.rgz),k=t.dataset.k;if(!z)return;if(k==='name')z.name=t.value.slice(0,80);else{const v=Math.round(+t.value||0);z[k]=k==='wall'?Math.max(0,Math.min(r.walls.length-1,v)):k==='offset'?Math.max(0,v):Math.max(10,v)}save();drawPlan();renderReag()}});
document.addEventListener('click',e=>{const b=e.target.closest&&e.target.closest('[data-rg]');if(!b||!S)return;const r=room(),o=rgO(r),a=b.dataset.rg,B=rgBase(r),T=rgAfter(r);
  if(a==='start'){const cur=rgScen(r,r.scen)||r.scens[0];o.base=cur.id;if(/^Sc[ée]nario \d+$/.test(cur.name))cur.name=$t('Avant (actuel)');const n=rgNewAfter(r,cur,$t('Après'));RGOPEN.inv=true;rgRefresh();toast($h`« ${cur.name} » est figé. Tu travailles maintenant sur « ${n.name} ».`);return}
  if(a==='newafter'&&B){const n=rgNewAfter(r,B,$t('Après'));rgRefresh();toast($h`« ${n.name} » créé depuis « ${B.name} ».`);return}
  if(a==='show'){const s=rgScen(r,b.dataset.id);if(!s)return;if(B&&s!==B)o.after=s.id;r.scen=s.id;migrateRoom(r);S.sel=null;SG=null;rgRefresh();$('#sheet')?.scrollIntoView({behavior:'smooth',block:'center'});return}
  if(a==='ba')return rgBA();
  if(a==='move'){RGM=null;return rgMoveOpen()}
  if(a==='apply'&&B&&T){const old=JSON.stringify(T.items);let rm=0,back=0;rgIt(B).forEach(x=>{const d=rgDec(r,x,T),y=d.b;if(!y)return;if(d.man&&d.st==='vendre'){T.items.splice(T.items.indexOf(y),1);rm++}else if((d.man&&d.st==='garder'||rgFixed(r,x))&&rgMoved(x,y)){Object.assign(y,{x:x.x,y:x.y,rot:x.rot});back++}});
    if(!rm&&!back)return toast($h`« ${T.name} » suit déjà tes décisions.`);if(r.scen===T.id)r.items=T.items;rgRefresh();toast($h`${rm?$h`${rm} meuble${rm>1?'s':''} retiré${rm>1?'s':''}`:''}${rm&&back?', ':''}${back?$h`${back} remis à sa place`:''} dans « ${T.name} ».`,()=>{T.items.splice(0,T.items.length,...JSON.parse(old));if(r.scen===T.id)r.items=T.items;rgRefresh()});return}
  if(a==='replshop'&&B){r.shop=r.shop||[];const add=rgIt(B).filter(x=>rgDec(r,x,T).st==='remplacer').map(x=>({id:uid(),name:$h`Remplacer ${x.name} (${fmt(x.w)} × ${fmt(x.d)} cm max)`,w:x.w,d:x.d,h:x.h,price:rgDec(r,x,T).price||'',qty:1,url:'',bought:false})).filter(x=>!r.shop.some(s=>s.name===x.name));if(!add.length)return toast($t('Déjà dans les courses.'));r.shop.push(...add);save();renderShop();toast($h`${add.length} remplacement${add.length>1?'s':''} ajouté${add.length>1?'s':''} aux courses`,()=>{r.shop=r.shop.filter(s=>!add.includes(s));save();renderShop()});return}
  if(a==='ads'&&B){const txt=rgIt(B).filter(x=>rgDec(r,x,T).st==='vendre').map(x=>{const d=rgDec(r,x,T),v=x.inv&&S.inv.find(y=>y.id===x.inv);return $h`À vendre : ${x.name}${v&&v.finish?`, ${v.finish}`:''}. Dimensions : ${fmt(x.w)} × ${fmt(x.d)}${+x.h?$h` × ${fmt(x.h)}`:''} cm (L × P × H).${d.price?$h` Prix : ${fmt(d.price)} €.`:''} À venir chercher, ≈ ${fmt(rgKg(x))} kg (${rgWho(rgKg(x))} pour le porter).`}).join('\n\n');copy(txt).then(ok=>toast(ok?$t('Annonces copiées : colle-les sur ton site de petites annonces.'):$t('Copie impossible sur ce navigateur.')));return}
  if(a==='zadd'){const W=wallInfo(r),sel=$('[data-rgzp]'),nm=sel?sel.value:$t('Zone à dégager'),w0=W[0]?W[0].len:200,z={id:uid(),name:nm,wall:0,offset:Math.max(0,Math.round(w0/2-50)),width:100,depth:/fen[eê]tre/i.test(nm)?60:/radiateur/i.test(nm)?30:70};
    const op=/fen[eê]tre/i.test(nm)?r.ops.find(x=>x.type==='fenetre'):/radiateur/i.test(nm)?r.ops.find(x=>x.type==='radiateur'):null;if(op)Object.assign(z,{wall:op.wall,offset:Math.max(0,Math.round(+op.offset||0)),width:Math.round(+op.width||100)});
    o.zones.push(z);RGOPEN.cons=true;save();drawPlan();renderReag();toast($h`Zone « ${nm} » ajoutée sur le mur ${L(z.wall)} : ajuste sa position.`,()=>{o.zones=o.zones.filter(x=>x!==z);save();drawPlan();renderReag()});return}
  if(a==='zdel'){const z=o.zones.find(x=>x.id===b.dataset.id);if(!z)return;o.zones=o.zones.filter(x=>x!==z);save();drawPlan();renderReag();toast($t('Zone supprimée.'),()=>{o.zones.push(z);save();drawPlan();renderReag()});return}
  if(a==='propose'){const box=$('#rgProps');if(box)box.innerHTML=$h`<p class="small">Calcul des agencements…</p>`;setTimeout(()=>{RGP={room:r.id,key:rgKey(r),res:rgPropose(r)};renderReag()},30);return}
  if(a==='useprop'&&RGP&&RGP.room===r.id){const p=RGP.res.list[+b.dataset.i];if(!p)return;const src=rgScen(r,r.scen),n=rgNewAfter(r,src,$h`Sans achat ${r.scens.filter(s=>/^(Sans achat|No purchases)/.test(s.name)).length+1}`,p.items);if(!B)o.base=src.id;RGP=null;rgRefresh();toast($h`« ${n.name} » créé et affiché : compare-le avec « Essai avant / après ».`);return}});
window.__deco.rg={plan:(f,t)=>{const r=room();return rgPlan(r,rgScen(r,f),rgScen(r,t))},propose:()=>rgPropose(room()),cons:()=>rgConstraints(room()),stats:()=>{const r=room();return{base:rgBase(r)?.id,after:rgAfter(r)?.id}},route:rgRoute,kg:rgKg};
/* ---------- Démarrage ---------- */
/* ---------- Studio : cloisons modifiables, sens d'ouverture, zones jour / nuit, meubles 2 en 1 ----------
   Chargé après app.js. Les fonctions d'app.js (contrôle d'agencement, circulation, 3D, prompt…) sont enrichies
   par enveloppement, comme les autres modules : rien n'est calculé ailleurs que sur le téléphone. */

/* ===== Données ===== */
// Types de séparation. ep : épaisseur (cm), ht : hauteur (0 = toute hauteur), see : cache la vue, walk : on ne passe pas au travers, mob : s'ouvre / se replie.
const PG={
  cloison:{n:'Cloison pleine',a:'la cloison',ep:7,ht:0,see:1,walk:1,d:'plaque de plâtre sur ossature, 7 cm (72/48), toute hauteur'},
  verriere:{n:'Verrière atelier',a:'la verrière',ep:6,ht:0,see:0,walk:1,d:'allège pleine de 100 cm puis vitrage à petits carreaux, cadre noir'},
  demi:{n:'Demi-cloison',a:'la demi-cloison',ep:10,ht:110,see:1,walk:1,d:'muret de 110 cm, sert aussi de tête de lit ou de dos de canapé'},
  claustra:{n:'Claustra ajouré',a:'le claustra',ep:4,ht:0,see:1,walk:1,d:'lames de bois verticales, laisse passer la lumière'},
  mobile:{n:'Panneaux coulissants',a:'les panneaux coulissants',ep:4,ht:0,see:1,walk:1,mob:1,d:'panneaux sur rail au plafond, ouverts le jour, fermés la nuit'},
  rideau:{n:'Rideau séparateur',a:'le rideau',ep:3,ht:0,see:1,walk:0,mob:1,d:'rail au plafond, se tire la nuit'}};
const PDOOR={battante:'Porte battante',coulissante:'Porte coulissante en applique',galandage:'Porte à galandage (dans la cloison)',libre:'Passage sans porte'};
// Sens d'ouverture des portes et fenêtres du contour.
const OPM={porte:{battante:'Battante (1 vantail)',double:'Double (2 vantaux)',coulissante:'Coulissante en applique',galandage:'À galandage'},
  fenetre:{double:'2 vantaux à la française',battante:'1 vantail à la française',oscillo:'Oscillo-battante',coulissante:'Coulissante',fixe:'Fixe'},
  'porte-fenetre':{double:'2 vantaux à la française',battante:'1 vantail',coulissante:'Coulissante (baie)'}};
// Zones de vie.
const ZK={nuit:['Nuit','#4f63b8'],jour:['Jour (séjour)','#d99a2b'],cuisine:['Cuisine / repas','#3a9a5b'],travail:['Travail','#8a5bb5'],entree:['Entrée','#7d858c']};
// Meubles 2 en 1 : [nom, fermé [l,p,h], ouvert [l,p,h], libellé fermé, libellé ouvert, ouvert le jour, ouvert la nuit, couchage, rendu 3D, litres de rangement par m² au sol]
const MULTI={
  'lit-escamotable':['Lit escamotable 140',[156,45,210],[156,215,210],'replié (armoire)','déplié (lit)',false,true,true,'wall',0],
  'lit-escamotable-canape':['Lit escamotable avec canapé',[156,100,210],[156,220,210],'canapé','lit déplié',false,true,true,'wallsofa',0],
  'canape-lit':['Canapé convertible',[200,95,85],[200,215,45],'canapé','lit ouvert',false,true,true,'sofa',0],
  'lit-gigogne':['Banquette lit gigogne',[200,95,75],[200,190,45],'banquette','2 couchages',false,true,true,'daybed',0],
  'lit-coffre':['Lit coffre à relevage',[160,200,40],[160,200,140],'fermé','sommier relevé',false,false,true,'coffre',170],
  'banquette-coffre':['Banquette coffre',[120,45,45],[120,45,95],'fermée','abattant relevé',false,false,false,'bench',250],
  'bureau-escamotable':['Bureau escamotable mural',[100,20,110],[100,60,110],'replié','bureau ouvert',true,false,false,'desk',0],
  'table-murale':['Table murale rabattable',[80,10,75],[80,65,75],'rabattue','table ouverte',true,false,false,'table',0],
  'table-extensible':['Console extensible',[90,45,76],[90,180,76],'console','table pour 6',false,false,false,'table',0]};
Object.assign(ENUMS,{ouvre:['','battante','double','coulissante','galandage','oscillo','fixe','libre'],gond:['a','b'],sens:['int','ext'],cote:['g','d'],genre:Object.keys(PG),zk:Object.keys(ZK),multi:['',...Object.keys(MULTI)]});
['x1','y1','x2','y2','ep','ht','pw','po','w2','d2','h2'].forEach(k=>NUMK.add(k));['lw','ld','nm','hb','dep'].forEach(k=>NUMK.add(k));IDK.add('glb');Object.assign(ENUMS,{forme:['','ovale','L','esc'],lc:['d','g']});BOOLK.add('ouvert');
if(!RTYPES.includes('Studio'))RTYPES.splice(RTYPES.indexOf('Autre'),0,'Studio');
if(!LUX.Studio)LUX.Studio=[150,300];

const SM={mode:'meubles',psel:null,zsel:null};// mode d'édition du plan (non enregistré)
let PART_OV=null;// cloisons d'une variante calculée (mode jour / nuit)
const num=(v,d=0)=>Number.isFinite(+v)&&v!==''&&v!=null?+v:d;
function partsOf(r,items){if(PART_OV&&PART_OV.items===items)return PART_OV.parts;const sc=items&&r.scens&&r.scens.find(x=>x.items===items);return(sc?sc.parts:r.parts)||[]}
function zonesOf(r){return Array.isArray(r.zones)?r.zones:[]}

/* ===== Nettoyage et scénarios : cloisons et zones appartiennent au scénario, comme les meubles ===== */
function cleanPart(p){if(!obj(p)||!p.id)return null;['x1','y1','x2','y2'].forEach(k=>p[k]=Math.round(num(p[k])));if(!PG[p.genre])p.genre='cloison';
  p.ep=Math.max(1,Math.min(40,num(p.ep,PG[p.genre].ep)));p.ht=Math.max(0,Math.min(400,num(p.ht,PG[p.genre].ht)));p.pw=Math.max(0,num(p.pw));p.po=Math.max(0,num(p.po));
  if(!PDOOR[p.ouvre])p.ouvre='battante';if(p.gond!=='b')p.gond='a';if(p.cote!=='d')p.cote='g';p.ouvert=p.ouvert===true;return p}
function cleanZone(z){if(!obj(z)||!z.id)return null;if(!ZK[z.zk])z.zk='jour';['x','y'].forEach(k=>z[k]=Math.round(num(z[k])));['w','d'].forEach(k=>z[k]=Math.max(20,Math.round(num(z[k],100))));return z}
function cleanMulti(it){if(!it.multi)return;if(!MULTI[it.multi]){delete it.multi;return}['w2','d2','h2'].forEach(k=>{if(!(num(it[k])>0))it[k]=k==='w2'?+it.w:k==='d2'?+it.d:+it.h});it.ouvert=it.ouvert===true}
{const _mig=migrateRoom;migrateRoom=function(r){const prevP=r.parts,prevZ=r.zones;_mig(r);const sc=r.scens.find(x=>x.id===r.scen);
  if(!Array.isArray(sc.parts))sc.parts=JSON.parse(JSON.stringify(Array.isArray(prevP)?prevP:[]));
  if(!Array.isArray(sc.zones))sc.zones=JSON.parse(JSON.stringify(Array.isArray(prevZ)?prevZ:[]));
  for(const[k,f]of[['parts',cleanPart],['zones',cleanZone]]){const a=sc[k];for(let i=a.length-1;i>=0;i--){if(!f(a[i]))a.splice(i,1)}}
  r.parts=sc.parts;r.zones=sc.zones;r.items.forEach(cleanMulti)}}

/* ===== Géométrie ===== */
function partGeo(p){const dx=p.x2-p.x1,dy=p.y2-p.y1,len=Math.hypot(dx,dy)||1,ux=dx/len,uy=dy/len;return{len:Math.hypot(dx,dy),ux,uy,nx:-uy,ny:ux}}
const partAt=(p,g,u,k=0)=>[p.x1+g.ux*u+g.nx*k,p.y1+g.uy*u+g.ny*k];
// Morceaux pleins le long de la cloison (u en cm depuis le départ) et passage éventuel.
function partSpans(p){const g=partGeo(p),L0=g.len,pg=PG[p.genre];
  if(pg.mob&&p.ouvert){const st=Math.min(L0,Math.max(20,L0*(p.genre==='rideau'?.15:.3)));return p.gond==='b'?[[L0-st,L0]]:[[0,st]]}
  if(!pg.mob&&p.pw>0){const a=Math.max(0,Math.min(L0,p.po)),b=Math.max(0,Math.min(L0,p.po+p.pw));return[[0,a],[b,L0]].filter(([u,v])=>v-u>.5)}
  return[[0,L0]]}
function partGap(p){const g=partGeo(p),sp=partSpans(p);if(sp.length===1&&sp[0][1]-sp[0][0]>=g.len-.5)return null;if(sp.length===2)return[sp[0][1],sp[1][0]];return sp[0][0]<=.5?[sp[0][1],g.len]:[0,sp[0][0]]}
function partRects(p){const g=partGeo(p),h=(+p.ep||7)/2;return partSpans(p).map(([u0,u1])=>[partAt(p,g,u0,-h),partAt(p,g,u1,-h),partAt(p,g,u1,h),partAt(p,g,u0,h)])}
function partDoorZone(p){if(PG[p.genre].mob||!(p.pw>0))return null;const g=partGeo(p),s=p.cote==='d'?-1:1,h=(+p.ep||7)/2,a=p.po,b=p.po+p.pw,Rq=(u0,u1,k0,k1)=>[partAt(p,g,u0,s*k0),partAt(p,g,u1,s*k0),partAt(p,g,u1,s*k1),partAt(p,g,u0,s*k1)];
  if(p.ouvre==='battante')return Rq(a,b,h+1,h+p.pw);if(p.ouvre==='coulissante')return p.gond==='b'?Rq(b,b+p.pw,h+1,h+6):Rq(a-p.pw,a,h+1,h+6);return null}
function partName(p,parts){const same=parts.filter(q=>q.genre===p.genre);return PG[p.genre].a+(same.length>1?' '+(same.indexOf(p)+1):'')}
const cap=s=>s.charAt(0).toUpperCase()+s.slice(1);
// Meuble 2 en 1 dans son autre état (même dos, contre le mur : seul l'avant avance ou recule).
function altItem(it){if(!MULTI[it.multi])return it;const a=(+it.rot||0)*Math.PI/180,dd=((+it.d2||+it.d)-(+it.d))/2;return{...it,w:+it.w2||+it.w,d:+it.d2||+it.d,h:+it.h2||+it.h,w2:it.w,d2:it.d,h2:it.h,ouvert:!it.ouvert,x:Math.round((+it.x)-Math.sin(a)*dd),y:Math.round((+it.y)+Math.cos(a)*dd)}}
function setOpen(it,open){if(!MULTI[it.multi]||!!it.ouvert===!!open)return false;Object.assign(it,altItem(it));return true}
const stIsBed=it=>MULTI[it.multi]?MULTI[it.multi][7]:/\blit\b/i.test($fr(it.name))&&!/canap|banquette/i.test($fr(it.name));
const bedPoly=it=>corners(MULTI[it.multi]&&!it.ouvert?altItem(it):it);
const zPoly=z=>[[z.x,z.y],[z.x+z.w,z.y],[z.x+z.w,z.y+z.d],[z.x,z.y+z.d]];
function stSegX(a,b,c,d){const o=(p,q,r)=>Math.sign((q[0]-p[0])*(r[1]-p[1])-(q[1]-p[1])*(r[0]-p[0]));return o(a,b,c)*o(a,b,d)<0&&o(c,d,a)*o(c,d,b)<0}
function segHitsPoly(a,b,P){if(inPoly(a[0],a[1],P)||inPoly(b[0],b[1],P))return true;for(let i=0;i<P.length;i++)if(stSegX(a,b,P[i],P[(i+1)%P.length]))return true;return false}
function bbox(r){const p=poly(r),xs=p.map(q=>q[0]),ys=p.map(q=>q[1]);return{X0:Math.min(...xs),Y0:Math.min(...ys),X1:Math.max(...xs),Y1:Math.max(...ys)}}
function entrance(r){const W=wallInfo(r),o=r.ops.find(o=>o.type==='porte'&&W[o.wall])||r.ops.find(o=>o.type==='porte-fenetre'&&W[o.wall]);if(!o)return null;const w=W[o.wall],m=(+o.offset||0)+(+o.width||0)/2;return{o,x:w.A[0]+w.ux*m,y:w.A[1]+w.uy*m,ix:w.A[0]+w.ux*m+w.nx*50,iy:w.A[1]+w.uy*m+w.ny*50}}

/* ===== Portes et fenêtres : sens d'ouverture ===== */
function opMode(o){const M=OPM[o.type];if(!M)return'';if(M[o.ouvre])return o.ouvre;return o.type==='porte'?'battante':o.type==='fenetre'?((+o.width||0)>=90?'double':'battante'):((+o.width||0)>=100?'double':'battante')}
function leafSVG(H,C,dir,len,col='#1f2a2e'){const E=[H[0]+dir[0]*len,H[1]+dir[1]*len],a0=Math.atan2(C[1]-H[1],C[0]-H[0]),a1=Math.atan2(E[1]-H[1],E[0]-H[0]);let da=a1-a0;while(da>Math.PI)da-=2*Math.PI;while(da<-Math.PI)da+=2*Math.PI;
  return`<line x1="${H[0]}" y1="${H[1]}" x2="${E[0]}" y2="${E[1]}" stroke="${col}" stroke-width="2"/><path d="M${C[0]} ${C[1]}A${len} ${len} 0 0 ${da>0?1:0} ${E[0]} ${E[1]}" fill="none" stroke="${col}" stroke-width="1.2" stroke-dasharray="6 5"/>`}
function arrowSVG(P,Q,col){const dx=Q[0]-P[0],dy=Q[1]-P[1],l=Math.hypot(dx,dy)||1,ux=dx/l,uy=dy/l,k=Math.min(10,l/3);return`<path d="M${P[0]} ${P[1]}L${Q[0]} ${Q[1]}M${Q[0]-ux*k-uy*k*.6} ${Q[1]-uy*k+ux*k*.6}L${Q[0]} ${Q[1]}L${Q[0]-ux*k+uy*k*.6} ${Q[1]-uy*k-ux*k*.6}" fill="none" stroke="${col}" stroke-width="1.6"/>`}
// Ouvertures dessinées sur le plan, selon leur sens (remplace le dessin d'origine : porte battante côté coin de départ, vers l'intérieur).
function opsSVG(r,W){let s='';r.ops.forEach(o=>{const w=W[o.wall];if(!w)return;const a=+o.offset||0,wd=+o.width||0,b=a+wd,P=t=>[w.A[0]+w.ux*t,w.A[1]+w.uy*t],[ax,ay]=P(a),[bx,by]=P(b),n=[w.nx,w.ny];
    if(o.type==='radiateur'){const q=[[ax+n[0]*4,ay+n[1]*4],[bx+n[0]*4,by+n[1]*4],[bx+n[0]*14,by+n[1]*14],[ax+n[0]*14,ay+n[1]*14]];s+=`<polygon points="${q.map(z=>z.join(',')).join(' ')}" fill="#e9a27a" stroke="#9c4a26" stroke-width="1.5"/>`;return}
    if(o.type==='prise'){s+=`<circle cx="${(ax+bx)/2+n[0]*12}" cy="${(ay+by)/2+n[1]*12}" r="6" fill="#fff" stroke="#9c4a26" stroke-width="2"/>`;return}
    s+=`<line x1="${ax}" y1="${ay}" x2="${bx}" y2="${by}" stroke="#fbfaf6" stroke-width="14"/>`;
    if(o.type!=='porte'){[-4,4].forEach(k=>s+=`<line x1="${ax+n[0]*k}" y1="${ay+n[1]*k}" x2="${bx+n[0]*k}" y2="${by+n[1]*k}" stroke="#2f5bea" stroke-width="2.5"/>`)}
    const m=opMode(o),sg=o.sens==='ext'?-1:1,d=[n[0]*sg,n[1]*sg],A=[ax,ay],B=[bx,by],col=o.type==='fenetre'?'#2f5bea':'#1f2a2e',hb=o.gond==='b';
    if(m==='battante'||m==='oscillo')s+=hb?leafSVG(B,A,d,wd,col):leafSVG(A,B,d,wd,col);
    else if(m==='double'){const M=P(a+wd/2);s+=leafSVG(A,M,d,wd/2,col)+leafSVG(B,M,d,wd/2,col)}
    else if(m==='coulissante'){if(o.type==='porte'){const u0=hb?b:a-wd,u1=hb?b+wd:a,k=8*sg,p0=P(u0),p1=P(u1);s+=`<line x1="${p0[0]+n[0]*k}" y1="${p0[1]+n[1]*k}" x2="${p1[0]+n[0]*k}" y2="${p1[1]+n[1]*k}" stroke="#1f2a2e" stroke-width="4"/>`+arrowSVG([(ax+bx)/2+n[0]*k*2,(ay+by)/2+n[1]*k*2],hb?[bx+n[0]*k*2,by+n[1]*k*2]:[ax+n[0]*k*2,ay+n[1]*k*2],'#1f2a2e')}
      else{const p0=P(a+wd*.5),p1=P(a+wd*.55);s+=`<line x1="${ax}" y1="${ay}" x2="${p1[0]}" y2="${p1[1]}" stroke="#1f2a2e" stroke-width="2.5"/><line x1="${p0[0]}" y1="${p0[1]}" x2="${bx}" y2="${by}" stroke="#1f2a2e" stroke-width="2.5" transform="translate(${n[0]*3} ${n[1]*3})"/>`+arrowSVG([(ax+bx)/2+n[0]*12,(ay+by)/2+n[1]*12],[(hb?bx:ax)*.5+(ax+bx)/4+n[0]*12,(hb?by:ay)*.5+(ay+by)/4+n[1]*12],'#1f2a2e')}}
    else if(m==='galandage'){const p0=P(hb?b:a-wd),p1=P(hb?b+wd:a);s+=`<line x1="${p0[0]}" y1="${p0[1]}" x2="${p1[0]}" y2="${p1[1]}" stroke="#fbfaf6" stroke-width="3" stroke-dasharray="8 5"/>`}
  });return s}
// Dégagements : les portes ouvertes vers l'extérieur ou à galandage ne prennent plus de place dans la pièce ; une porte coulissante en applique a besoin du mur à côté.
zones=function(r){const W=wallInfo(r),z=[];r.ops.forEach(o=>{const w=W[o.wall];if(!w)return;const a=+o.offset||0,wd=+o.width||0,b=a+wd,t=o.type,Pt=(u,k)=>[w.A[0]+w.ux*u+w.nx*k,w.A[1]+w.uy*u+w.ny*k],R=(u0,u1,k0,k1)=>[Pt(u0,k0),Pt(u1,k0),Pt(u1,k1),Pt(u0,k1)];
  if(t==='radiateur'){z.push({o,poly:R(a,b,1,15)});return}if(t==='prise')return;
  const m=opMode(o),inn=o.sens!=='ext';
  if(t==='fenetre'){const leaf=inn&&(m==='battante'||m==='oscillo')?wd:inn&&m==='double'?wd/2:0;z.push({o,poly:R(a,b,1,Math.max(40,leaf))});return}
  if(m==='galandage'||!inn&&m!=='coulissante')return;
  if(m==='coulissante'){if(t==='porte')z.push({o,poly:o.gond==='b'?R(b,b+wd,1,8):R(a-wd,a,1,8)});return}
  // battant : quart de cercle balayé depuis les gonds (convexe, pour le test de chevauchement)
  const sector=(h,toward,rad)=>{const H=Pt(h,1),dir=toward>h?1:-1,pts=[H];for(let k=0;k<=6;k++){const th=k/6*Math.PI/2,u=Math.cos(th)*rad*dir,v=Math.sin(th)*rad;pts.push([H[0]+w.ux*u+w.nx*v,H[1]+w.uy*u+w.ny*v])}return pts};
  if(m==='double'){z.push({o,poly:sector(a,b,wd/2)},{o,poly:sector(b,a,wd/2)});return}
  z.push({o,poly:o.gond==='b'?sector(b,a,wd):sector(a,b,wd)})});return z};
function opDirTxt(o,r){const m=opMode(o);if(!m)return'';const n=r.walls.length,c1=o.wall+1,c2=(o.wall+1)%n+1,hc=o.gond==='b'?c2:c1;
  return`${OPM[o.type][m].toLowerCase()}${m==='battante'||m==='oscillo'?$h`, gonds côté coin ${hc}`:m==='coulissante'&&o.type==='porte'||m==='galandage'?$h`, s'efface côté coin ${hc}`:''}${m!=='fixe'&&m!=='galandage'&&!(m==='coulissante'&&o.type!=='porte')?`, ${o.sens==='ext'?$t("s'ouvre vers l'extérieur"):$t("s'ouvre vers l'intérieur")}`:''}`}
function opDirUI(o,r){const M=OPM[o.type];if(!M)return'';const m=opMode(o),n=r.walls.length,c1=(o.wall||0)+1,c2=((o.wall||0)+1)%n+1,id=esc(o.id),sel=(k,v,lab)=>$h`<option value="${v}"${k===v?' selected':''}>${lab}</option>`;
  return $h`<div class="row3"><label class="f">Ouverture<select data-b="op.${id}.ouvre">${Object.entries(M).map(([k,t])=>sel(m,k,t)).join('')}</select></label>${m!=='double'&&m!=='fixe'&&!(m==='coulissante'&&o.type!=='porte')?$h`<label class="f">${m==='battante'||m==='oscillo'?$t('Gonds (charnières)'):$t("S'efface vers")}<select data-b="op.${id}.gond">${sel(o.gond||'a','a',$h`côté coin ${c1}`)}${sel(o.gond||'a','b',$h`côté coin ${c2}`)}</select></label>`:''}${m!=='fixe'&&m!=='galandage'&&!(m==='coulissante'&&o.type!=='porte')?$h`<label class="f">Sens<select data-b="op.${id}.sens">${sel(o.sens||'int','int',$t('vers l\'intérieur'))}${sel(o.sens||'int','ext',$t('vers l\'extérieur'))}</select></label>`:''}</div>`}
{const _ro=renderOps;renderOps=function(){_ro();const r=room();r.ops.forEach(o=>{const b=document.querySelector(`#openCard [data-delop="${CSS.escape(o.id)}"]`),box=b&&b.closest('.item');if(box&&OPM[o.type])box.insertAdjacentHTML('beforeend',opDirUI(o,r))})}}

/* ===== Plan 2D : zones, cloisons, état des meubles 2 en 1 ===== */
function partSVG(p,parts,opt,fs,live){const g=partGeo(p),pg=PG[p.genre],ep=+p.ep||7,sel=!opt.px&&SM.mode==='cloisons'&&SM.psel===p.id,pe=!opt.px&&SM.mode==='cloisons'?'':' pointer-events="none"';let s=`<g data-part="${esc(p.id)}"${pe} style="cursor:${pe?'default':'grab'}">`;
  const seg=(u0,u1,k=0)=>{const A=partAt(p,g,u0,k),B=partAt(p,g,u1,k);return`x1="${A[0]}" y1="${A[1]}" x2="${B[0]}" y2="${B[1]}"`};
  // zone de prise en main, plus large que le trait
  if(!opt.px)s+=`<line ${seg(0,g.len)} stroke="#000" stroke-opacity="0" stroke-width="${Math.max(30,ep+20)}"/>`;
  partSpans(p).forEach(([u0,u1])=>{const L0=seg(u0,u1);
    if(p.genre==='cloison')s+=`<line ${L0} stroke="#1f2a2e" stroke-width="${ep}"/>`;
    else if(p.genre==='verriere')s+=`<line ${L0} stroke="#1f2a2e" stroke-width="${ep}"/><line ${L0} stroke="#cfe6f7" stroke-width="${Math.max(1,ep-3)}"/>`;
    else if(p.genre==='demi')s+=`<line ${L0} stroke="#5b6670" stroke-width="${ep}"/><line ${L0} stroke="#fbfaf6" stroke-width="1.5" stroke-dasharray="4 4"/>`;
    else if(p.genre==='claustra')s+=`<line ${L0} stroke="#8a6a45" stroke-width="${ep+2}" stroke-dasharray="4 4"/>`;
    else if(p.genre==='mobile')s+=`<line ${L0} stroke="#1f2a2e" stroke-width="${ep}"/><line ${L0} stroke="#cfe6f7" stroke-width="${Math.max(1,ep-2)}" stroke-dasharray="${p.ouvert?'3 2':'40 3'}"/>`;
    else s+=`<path d="M${partAt(p,g,u0)[0]} ${partAt(p,g,u0)[1]}${Array.from({length:Math.max(1,Math.round((u1-u0)/12))},(_,i,a)=>{const u=u0+(u1-u0)*(i+1)/a.length,M=partAt(p,g,u-(u1-u0)/a.length/2,ep*1.4),E=partAt(p,g,u);return`Q${M[0]} ${M[1]} ${E[0]} ${E[1]}`}).join('')}" fill="none" stroke="#a0577a" stroke-width="2"/>`});
  if(pg.mob){const sp=partSpans(p)[0];if(p.ouvert)s+=`<line ${seg(sp[0]===0?sp[1]:0,sp[0]===0?g.len:sp[0])} stroke="#1f2a2e" stroke-width="1" stroke-dasharray="3 6"/>`}
  else if(p.pw>0){const a=p.po,b=p.po+p.pw,sg=p.cote==='d'?-1:1,dir=[g.nx*sg,g.ny*sg],A=partAt(p,g,a),B=partAt(p,g,b),hb=p.gond==='b';
    if(p.ouvre==='battante')s+=hb?leafSVG(B,A,dir,p.pw):leafSVG(A,B,dir,p.pw);
    else if(p.ouvre==='coulissante'){const k=(ep/2+3)*sg,u0=hb?b:a-p.pw,u1=hb?b+p.pw:a;s+=`<line ${seg(u0,u1,k)} stroke="#1f2a2e" stroke-width="3"/>`+arrowSVG(partAt(p,g,(a+b)/2,k*2.5),partAt(p,g,hb?b:a,k*2.5),'#1f2a2e')}
    else if(p.ouvre==='galandage')s+=`<line ${seg(hb?b:a-p.pw,hb?b+p.pw:a)} stroke="#fbfaf6" stroke-width="2" stroke-dasharray="6 4"/>`}
  if(!opt.px||opt.labels!==false){const m=partAt(p,g,g.len/2,(ep/2+fs*.75)*(p.cote==='d'?1:-1));let ang=Math.atan2(g.uy,g.ux)*180/Math.PI;if(ang>90)ang-=180;if(ang<-90)ang+=180;
    s+=$h`<text x="${m[0]}" y="${m[1]}" font-size="${fs*.62}" text-anchor="middle" dominant-baseline="middle" fill="${sel?'#2f5bea':'#1f2a2e'}" transform="rotate(${ang} ${m[0]} ${m[1]})" pointer-events="none">${esc(cap(partName(p,parts)))} · ${fmt(g.len)} cm${p.pw>0&&!pg.mob?$h` · passage ${fmt(p.pw)}`:''}${pg.mob?$h` · ${p.ouvert?'ouverts':$t('fermés')}`:''}</text>`}
  if(sel)s+=`<line ${seg(0,g.len)} stroke="#2f5bea" stroke-width="2" stroke-dasharray="6 4" pointer-events="none"/>`+[1,2].map(k=>`<circle data-ph="${esc(p.id)}:${k}" cx="${k===1?p.x1:p.x2}" cy="${k===1?p.y1:p.y2}" r="${fs*.7}" fill="#fff" stroke="#2f5bea" stroke-width="3" style="cursor:move"/>`).join('');
  return s+'</g>'}
function zoneSVG(z,opt,fs,k=0){const[nm,col]=ZK[z.zk],sel=!opt.px&&SM.mode==='zones'&&SM.zsel===z.id,live=!opt.px&&SM.mode==='zones',m2=z.w*z.d/1e4;
  let s=`<g data-zone="${esc(z.id)}"${live?' style="cursor:grab"':' pointer-events="none"'}><rect x="${z.x}" y="${z.y}" width="${z.w}" height="${z.d}" fill="${col}" fill-opacity="${live?.16:.1}" stroke="${col}" stroke-width="${sel?4:2}" stroke-dasharray="${sel?'':'10 6'}"/>`;
  s+=$h`<text x="${z.x+8}" y="${z.y+fs*(1.5+.9*k)}" font-size="${fs*.72}" font-weight="700" fill="${col}" pointer-events="none">${esc(nm)} · ${m2.toLocaleString(LOC,{maximumFractionDigits:1})} m²</text>`;
  if(sel)s+=[['tl',z.x,z.y],['br',z.x+z.w,z.y+z.d]].map(([k,x,y])=>`<rect data-zh="${esc(z.id)}:${k}" x="${x-fs*.6}" y="${y-fs*.6}" width="${fs*1.2}" height="${fs*1.2}" fill="#fff" stroke="${col}" stroke-width="3" style="cursor:nwse-resize"/>`).join('');
  return s+'</g>'}
// Étiquettes décalées quand deux zones commencent au même endroit.
function zonesSVG(Z,opt,fs){const used=[];return Z.map(z=>{let k=0;while(used.some(u=>Math.abs(u[0]-z.x)<fs*8&&Math.abs(u[1]-(z.y+fs*.9*k))<fs*.8))k++;used.push([z.x,z.y+fs*.9*k]);return zoneSVG(z,opt,fs,k)}).join('')}
// Appelé par planSVG sous les meubles : zones puis cloisons.
function studioUnder(r,IT,fs,opt){const parts=partsOf(r,IT),Z=opt.items&&opt.items!==r.items?[]:zonesOf(r);return $h`<g id="stZones">${zonesSVG(Z,opt,fs)}</g><g id="stParts">${parts.map(p=>partSVG(p,parts,opt,fs)).join('')}</g>`}
// Au-dessus des meubles : contour de l'autre état des meubles 2 en 1.
function studioOver(r,IT,fs,opt){let s='';IT.forEach(it=>{const M=MULTI[it.multi];if(!M)return;const al=altItem(it),c=corners(al),hit=S.sel===it.id&&!opt.px;
  s+=`<polygon points="${c.map(q=>q.join(',')).join(' ')}" fill="${it.ouvert?'none':'#2f5bea'}" fill-opacity=".05" stroke="#2f5bea" stroke-width="${hit?2.5:1.5}" stroke-dasharray="3 5" pointer-events="none"/>`;
  if(!opt.px||!it.ouvert){const a=(+it.rot||0)*Math.PI/180,k=(it.ouvert?-1:1)*((+it.d)/2+fs*.55),tx=+it.x-Math.sin(a)*k,ty=+it.y+Math.cos(a)*k;
    if(!it.ouvert)s+=$h`<text x="${(c[0][0]+c[2][0])/2}" y="${(c[0][1]+c[2][1])/2+((+al.d)>(+it.d)?0:fs)}" font-size="${fs*.55}" text-anchor="middle" fill="#2f5bea" pointer-events="none">${esc(M[4])} : ${fmt(al.w)}×${fmt(al.d)}</text>`;
    else if(!opt.px)s+=$h`<text x="${tx}" y="${ty}" font-size="${fs*.5}" text-anchor="middle" fill="#2f5bea" pointer-events="none" dominant-baseline="middle">${esc(M[3])}</text>`}});return s}

/* ===== Contrôles : cloisons, fenêtres qui s'ouvrent, circulation au travers des passages ===== */
{const _cg=circGrid;circGrid=function(r,items,skip){const G=_cg(r,items,skip);if(!G)return G;const parts=partsOf(r,items).filter(p=>PG[p.genre].walk);if(!parts.length)return G;
  const{x0,y0,nx,ny,st,R,free}=G,tol=st/2+.01,segs=[];
  parts.forEach(p=>{const g=partGeo(p),gap=partGap(p);partSpans(p).forEach(([u0,u1])=>segs.push({A:partAt(p,g,u0),B:partAt(p,g,u1),h:(+p.ep||7)/2,g,p,gap}))});
  for(let j=0;j<ny;j++)for(let i=0;i<nx;i++){const k=j*nx+i;if(!free[k])continue;const x=x0+i*st,y=y0+j*st;
    for(const s of segs){let thr=R-tol;if(s.gap){const u=(x-s.p.x1)*s.g.ux+(y-s.p.y1)*s.g.uy;if(u>s.gap[0]-1&&u<s.gap[1]+1)thr=Math.min(thr,(s.gap[1]-s.gap[0])/2-2)}
      if(dSeg(x,y,s.A[0],s.A[1],s.B[0],s.B[1])-s.h<thr){free[k]=0;break}}}
  return G}}
{const _ci=circulation;let pk='';circulation=function(r,items=r.items){const k=JSON.stringify(partsOf(r,items));if(k!==pk){pk=k;circMemo={k:'',v:null}}return _ci(r,items)}}
function partIssues(r,items){const out=[],parts=partsOf(r,items),Pl=poly(r),W=wallInfo(r),min=+S.profile.passage||60,Z=zones(r);
  parts.forEach(p=>{const pg=PG[p.genre],nm=partName(p,parts),R0=partRects(p),g=partGeo(p);
    if(g.len<10)return;
    if([[p.x1,p.y1],[p.x2,p.y2]].some(([x,y])=>!inPoly(x,y,Pl)&&ptPolyDist(x,y,Pl)>3))out.push({lv:'w',ids:[],t:$h`${cap(nm)} dépasse des murs de la pièce : vérifie ses cotes.`});
    items.forEach(it=>{const c=corners(it);if(R0.some(q=>overlap(c,q))){out.push({lv:pg.walk?'e':'w',ids:[it.id],t:$h`${nmOf(it.name)} traverse ${nm}.`});return}
      if(!pg.walk)return;const d=Math.min(...R0.map(q=>pdist(c,q)));if(d>5&&d<min-.5)out.push({lv:'w',ids:[it.id],t:$h`Passage de ${fmt(d)} cm entre ${nmOf(it.name)} et ${nm} (${min} cm conseillés).`})});
    const dz=partDoorZone(p);if(dz)items.forEach(it=>{if(overlap(corners(it),dz))out.push({lv:'e',ids:[it.id],t:$h`${nmOf(it.name)} empêche d'ouvrir la porte de ${nm}${p.ouvre==='coulissante'?$t(' (le panneau coulisse le long de la cloison)'):''}.`})});
    // extrémité qui arrive au milieu d'une fenêtre ou d'une porte du contour
    [[p.x1,p.y1],[p.x2,p.y2]].forEach(([x,y])=>r.ops.forEach(o=>{if(o.type==='radiateur'||o.type==='prise')return;const w=W[o.wall];if(!w)return;const a=+o.offset||0,b=a+(+o.width||0),A=[w.A[0]+w.ux*a,w.A[1]+w.uy*a],B=[w.A[0]+w.ux*b,w.A[1]+w.uy*b];
      if(dSeg(x,y,A[0],A[1],B[0],B[1])<(+p.ep||7)/2+4){const u=(x-w.A[0])*w.ux+(y-w.A[1])*w.uy;out.push({lv:o.type==='fenetre'?'w':'e',ids:[],t:$h`${cap(nm)} arrive ${o.type==='fenetre'?$t('au milieu de la fenêtre'):$h`dans la ${OPS[o.type][0].toLowerCase()}`} du mur ${L(o.wall)} (à ${fmt(u-a)} cm de son bord) : décale-la jusqu'au trumeau, à ${fmt(a)} cm ou ${fmt(b)} cm du coin ${o.wall+1}.`})}}));
    if(pg.walk)Z.forEach(z=>{const t=z.o.type;if((t==='porte'||t==='porte-fenetre')&&R0.some(q=>overlap(q,z.poly)))out.push({lv:'e',ids:[],t:$h`${cap(nm)} empêche d'ouvrir la ${OPS[t][0].toLowerCase()} du mur ${L(z.o.wall)}.`})});
    if(p.pw>0&&!pg.mob&&p.pw<63)out.push({lv:'w',ids:[],t:$h`Le passage de ${nm} ne fait que ${fmt(p.pw)} cm : une porte de 73 cm minimum (83 cm pour un fauteuil roulant) est plus confortable.`})});
  // le passage des cloisons est-il atteignable depuis l'entrée ?
  const C=items.length||parts.length?circulation(r,items).C:null;
  if(C&&C.src)parts.forEach(p=>{const gp=partGap(p);if(!gp||!PG[p.genre].walk)return;const g=partGeo(p),m=(gp[0]+gp[1])/2,k=(+p.ep||7)/2+C.G.R,sq=(P0)=>[[P0[0]-5,P0[1]-5],[P0[0]+5,P0[1]-5],[P0[0]+5,P0[1]+5],[P0[0]-5,P0[1]+5]],lim=C.G.R+C.G.st*1.5,a=circNear(C.G,C.reach,sq(partAt(p,g,m,k)),lim),b=circNear(C.G,C.reach,sq(partAt(p,g,m,-k)),lim);
    if(!a&&!b)out.push({lv:'e',ids:[],t:$h`On n'atteint pas le passage de ${partName(p,parts)} depuis l'entrée avec ${min} cm de large.`});
    else if((!a||!b)&&inPoly(...partAt(p,g,m,a?-k:k),Pl))out.push({lv:'e',ids:[],t:$h`Le passage de ${partName(p,parts)} fait moins de ${min} cm utiles, ou un meuble le bouche de l'autre côté.`})});
  // fenêtres : un meuble plus haut que l'allège devant les vantaux empêche de les ouvrir
  const drop=new Set();Z.forEach(z=>{const o=z.o;if(o.type!=='fenetre')return;const m=opMode(o),wd=+o.width||0,leaf=o.sens!=='ext'&&(m==='battante'||m==='oscillo')?wd:o.sens!=='ext'&&m==='double'?wd/2:0;if(!leaf)return;
    const w=W[o.wall],a=+o.offset||0,Pt=(u,k)=>[w.A[0]+w.ux*u+w.nx*k,w.A[1]+w.uy*u+w.ny*k],lp=[Pt(a,1),Pt(a+wd,1),Pt(a+wd,leaf),Pt(a,leaf)];
    items.forEach(it=>{if(+it.h>(+o.sill||0)-2&&overlap(corners(it),lp)){out.push({lv:'e',ids:[it.id],t:$h`${nmOf(it.name)} (${fmt(it.h)} cm de haut) empêche d'ouvrir la fenêtre du mur ${L(o.wall)} : ses vantaux de ${fmt(leaf)} cm passent au-dessus de l'allège (${fmt(o.sill)} cm).`});drop.add(`${it.id}|${o.wall}`)}})});
  return{out,drop}}
{const _ev=evaluate;evaluate=function(r,items=r.items){const base=_ev(r,items),{out,drop}=partIssues(r,items);
  const kept=drop.size?base.filter(x=>!(x.lv==='w'&&x.ids.length===1&&MASQ.test(x.t)&&drop.has(`${x.ids[0]}|${x.t.match(MASQ)[1].charCodeAt(0)-65}`))):base;
  // pas de « passage trop étroit » entre deux meubles séparés par une cloison
  const walls=partsOf(r,items).filter(p=>PG[p.genre].walk).flatMap(partRects),byId=id=>items.find(o=>o.id===id),sep=x=>{if(!walls.length||x.lv!=='w'||x.ids.length!==2||!/^(Passage de|Gap of) /.test(x.t))return false;const a=byId(x.ids[0]),b=byId(x.ids[1]);if(!a||!b)return false;const ca=corners(a),cb=corners(b),d=pdist(ca,cb);return walls.some(q=>pdist(ca,q)+pdist(cb,q)<=d+1)};
  const kept2=kept.filter(x=>!sep(x)),seen=new Set(kept2.map(x=>x.t));return kept2.concat(out.filter(x=>!seen.has(x.t)&&seen.add(x.t)))}}

/* ===== Mode jour / nuit : états des meubles 2 en 1 et des séparations mobiles ===== */
function moment(r,items=r.items,parts=r.parts||[]){const st=[];items.forEach(it=>{const M=MULTI[it.multi];if(M&&M[5]!==M[6])st.push(!!it.ouvert===M[6]?'nuit':'jour')});parts.forEach(p=>{if(PG[p.genre].mob)st.push(p.ouvert?'jour':'nuit')});
  if(!st.length)return'';return st.every(x=>x==='nuit')?'nuit':st.every(x=>x==='jour')?'jour':'mixte'}
function applyMoment(items,parts,m){let n=0;items.forEach(it=>{const M=MULTI[it.multi];if(M&&setOpen(it,m==='nuit'?M[6]:M[5]))n++});parts.forEach(p=>{if(PG[p.genre].mob&&p.ouvert!==(m==='jour')){p.ouvert=m==='jour';n++}});return n}
function momentVariant(r,m){const items=JSON.parse(JSON.stringify(r.items.filter(i=>!i.test))),parts=JSON.parse(JSON.stringify(r.parts||[]));applyMoment(items,parts,m);return{items,parts}}
function twoStateIssues(r){const cur=new Set(evaluate(r).map(x=>x.t)),res=[];if(!moment(r))return res;
  ['jour','nuit'].forEach(m=>{const v=momentVariant(r,m);if(JSON.stringify(v.items)===JSON.stringify(r.items.filter(i=>!i.test))&&JSON.stringify(v.parts)===JSON.stringify(r.parts||[]))return;
    PART_OV=v;let iss;try{iss=evaluate(r,v.items)}finally{PART_OV=null}res.push({m,iss:iss.filter(x=>!cur.has(x.t))})});return res}
{const _rc=renderChecks;renderChecks=function(){_rc();const r=room(),el=$('#checks');if(!el||!moment(r))return;const T=twoStateIssues(r),M={jour:$t('En mode jour (meubles repliés, séparations ouvertes)'),nuit:$t('En mode nuit (lits dépliés, séparations fermées)')};
  el.insertAdjacentHTML('beforeend',$h`<h3 style="margin:16px 0 4px">Meubles 2 en 1 : les deux états</h3>`+(T.length?T.map(x=>x.iss.length?$h`<p class="small" style="margin:6px 0 2px"><b>${M[x.m]}</b> : ${x.iss.length} problème${x.iss.length>1?'s':''} en plus.</p>`+x.iss.map(i=>$h`<button class="iss ${i.lv}" ${i.ids.length?`data-selitem="${esc(i.ids[0])}"`:''}><b><span>${i.lv==='e'?$t('Bloque'):$t('Gêne')}</span></b><span>${esc(i.t)}</span></button>`).join(''):$h`<div class="msg k">${M[x.m]} : rien de plus ne bloque, tout s'ouvre et on circule.</div>`).join(''):$h`<div class="msg k">Les meubles sont déjà dans les deux états vérifiés.</div>`))}}

/* ===== Zones jour / nuit : proposition et analyse ===== */
function zoneAuto(r){const B=bbox(r),items=r.items.filter(i=>!i.test),horiz=B.X1-B.X0>=B.Y1-B.Y0,lo=horiz?B.X0:B.Y0,hi=horiz?B.X1:B.Y1,ax=horiz?0:1,E=entrance(r),out=[];
  const beds=items.filter(stIsBed),bp=beds.length?beds.map(bedPoly).flat():null;let split,nightHi;
  const cut=(r.parts||[]).filter(p=>PG[p.genre].walk||PG[p.genre].mob).map(p=>{const g=partGeo(p);return{p,perp:Math.abs(horiz?g.ux:g.uy)<.25,c:horiz?(p.x1+p.x2)/2:(p.y1+p.y2)/2,len:g.len}}).filter(x=>x.perp&&x.len>(horiz?B.Y1-B.Y0:B.X1-B.X0)*.4);
  if(bp){const bc=bp.reduce((s,q)=>s+q[ax],0)/bp.length;nightHi=bc>(lo+hi)/2;const cands=cut.filter(x=>nightHi?x.c<bc:x.c>bc).sort((a,b)=>Math.abs(a.c-bc)-Math.abs(b.c-bc));
    split=cands.length?cands[0].c:nightHi?Math.min(...bp.map(q=>q[ax]))-60:Math.max(...bp.map(q=>q[ax]))+60}
  else{const ec=E?(horiz?E.x:E.y):lo;nightHi=ec<(lo+hi)/2;split=cut.length?cut[0].c:nightHi?hi-(hi-lo)*.4:lo+(hi-lo)*.4}
  split=Math.round(Math.max(lo+60,Math.min(hi-60,split))/5)*5;
  const mk=(zk,a,b)=>horiz?{id:uid(),zk,x:Math.round(a),y:Math.round(B.Y0),w:Math.round(b-a),d:Math.round(B.Y1-B.Y0)}:{id:uid(),zk,x:Math.round(B.X0),y:Math.round(a),w:Math.round(B.X1-B.X0),d:Math.round(b-a)};
  out.push(nightHi?mk('jour',lo,split):mk('jour',split,hi),nightHi?mk('nuit',split,hi):mk('nuit',lo,split));
  const grp=(re,zk,m)=>{const L0=items.filter(it=>re.test($fr(it.name))&&!stIsBed(it));if(!L0.length)return;const c=L0.flatMap(it=>corners(it)),xs=c.map(q=>q[0]),ys=c.map(q=>q[1]);
    const x0=Math.max(B.X0,Math.min(...xs)-m),y0=Math.max(B.Y0,Math.min(...ys)-m),x1=Math.min(B.X1,Math.max(...xs)+m),y1=Math.min(B.Y1,Math.max(...ys)+m);out.push({id:uid(),zk,x:Math.round(x0),y:Math.round(y0),w:Math.round(x1-x0),d:Math.round(y1-y0)})};
  grp(/cuisine|kitchenette|plaque|évier|evier|frigo|réfrig|plan de travail|\bfour\b|\btable\b/i,'cuisine',70);grp(/bureau/i,'travail',60);
  return out}
function zoneReport(r){const Z=zonesOf(r),items=r.items.filter(i=>!i.test),ar=Math.abs(area(poly(r))),msgs=[],W=wallInfo(r),E=entrance(r),parts=r.parts||[];if(!Z.length)return{rows:[],msgs};
  const rows=Z.map(z=>({z,m2:z.w*z.d/1e4,pct:Math.round(z.w*z.d/ar*100)}));const N=Z.filter(z=>z.zk==='nuit'),J=Z.filter(z=>z.zk!=='nuit'),beds=items.filter(stIsBed);
  const inZ=(x,y,L0)=>L0.some(z=>x>=z.x-1&&x<=z.x+z.w+1&&y>=z.y-1&&y<=z.y+z.d+1);
  beds.forEach(b=>{const c=bedPoly(b),cx=c.reduce((s,q)=>s+q[0],0)/4,cy=c.reduce((s,q)=>s+q[1],0)/4;if(N.length&&!inZ(cx,cy,N))msgs.push({lv:'w',ids:[b.id],t:$h`${nmOf(b.name)} n'est pas dans la zone nuit.`})});
  if(!N.length&&beds.length)msgs.push({lv:'w',ids:[],t:$t('Aucune zone nuit : touche « Proposer les zones » ou ajoute-la à la main.')});
  if(E&&N.length){const near=N.some(z=>ptPolyDist(E.x,E.y,zPoly(z))<70);if(near)msgs.push({lv:'w',ids:[],t:$h`La porte d'entrée (mur ${L(E.o.wall)}) donne directement sur la zone nuit : place le coin nuit au fond, loin de l'entrée.`});
    beds.forEach(b=>{const c=bedPoly(b),bc=[c.reduce((s,q)=>s+q[0],0)/4,c.reduce((s,q)=>s+q[1],0)/4],eye=[E.ix,E.iy];
      const wall=parts.some(p=>PG[p.genre].see&&partRects(p).some(q=>segHitsPoly(eye,bc,q))),furn=items.some(o=>o.id!==b.id&&+o.h>=120&&segHitsPoly(eye,bc,corners(o)));
      if(!wall&&!furn)msgs.push({lv:'w',ids:[b.id],t:$h`On voit ${nmOf(b.name).toLowerCase()} depuis la porte d'entrée : un claustra, une bibliothèque ouverte (120 cm et plus) ou un rideau ferait écran sans couper la lumière.`})})}
  // faut-il traverser la zone nuit pour rejoindre le séjour ou la cuisine ?
  if(N.length&&J.length&&E){const v=circulation(r,r.items),C=v&&v.C;if(C&&C.src){const G=C.G,free=G.free.slice(),{x0,y0,nx,ny,st}=G;
    for(let j=0;j<ny;j++)for(let i=0;i<nx;i++){const x=x0+i*st,y=y0+j*st;if(inZ(x,y,N)&&Math.hypot(x-E.x,y-E.y)>90)free[j*nx+i]=0}
    const reach2=free[C.src.seed]?circFlood({...G,free},C.src.seed):null,lim=G.R+G.st*1.5;
    J.forEach(z=>{if(N.some(n=>overlap(zPoly(n),zPoly(z))&&z.w*z.d<=n.w*n.d))return;const P=zPoly(z);if(circNear(G,C.reach,P,lim)&&reach2&&!circNear(G,reach2,P,lim))msgs.push({lv:'w',ids:[],t:$h`Pour aller de l'entrée à la zone ${ZK[z.zk][0].toLowerCase()}, on traverse la zone nuit : inverse les deux zones ou crée un couloir le long d'un mur.`})})}}
  // lumière du jour
  const winNear=z=>r.ops.some(o=>{if(o.type!=='fenetre'&&o.type!=='porte-fenetre')return false;const w=W[o.wall];if(!w)return false;const a=+o.offset||0,b=a+(+o.width||0);return pdist(zPoly(z),[[w.A[0]+w.ux*a,w.A[1]+w.uy*a],[w.A[0]+w.ux*b,w.A[1]+w.uy*b],[w.A[0]+w.ux*b+w.nx*.5,w.A[1]+w.uy*b+w.ny*.5]])<30});
  const glass=z=>parts.some(p=>(p.genre==='verriere'||p.genre==='mobile'&&p.ouvert||!PG[p.genre].walk||p.genre==='claustra')&&partRects(p).some(q=>pdist(zPoly(z),q)<20));
  const closed=z=>parts.some(p=>p.genre==='cloison'||p.genre==='mobile'&&!p.ouvert);
  Z.forEach(z=>{if(winNear(z))return;if(z.zk==='nuit')msgs.push({lv:'w',ids:[],t:$h`La zone nuit n'a pas de fenêtre${glass(z)?$t(', mais une verrière ou un claustra lui prend du jour'):''}. ${closed(z)&&!glass(z)?$t('Fermée par une cloison pleine, elle resterait sombre et mal aérée : une pièce où l\'on dort doit en principe avoir un ouvrant sur l\'extérieur. Préfère une verrière ou un claustra.'):$t('Garde au moins une séparation vitrée ou ajourée.')}`});
    else if(z.zk==='jour')msgs.push({lv:'w',ids:[],t:$t('La zone jour n\'a pas de fenêtre : c\'est là qu\'on passe la journée, donne-lui le côté fenêtre.')})});
  // superpositions et proximité cuisine / lit
  N.forEach(n=>Z.filter(z=>z.zk==='jour').forEach(j=>{const ox=Math.max(0,Math.min(n.x+n.w,j.x+j.w)-Math.max(n.x,j.x)),oy=Math.max(0,Math.min(n.y+n.d,j.y+j.d)-Math.max(n.y,j.y));if(ox*oy>5000)msgs.push({lv:'w',ids:[],t:$h`Les zones nuit et jour se chevauchent sur ${(ox*oy/1e4).toLocaleString(LOC,{maximumFractionDigits:1})} m².`})}));
  const K=Z.filter(z=>z.zk==='cuisine');beds.forEach(b=>K.forEach(k=>{const d=pdist(bedPoly(b),zPoly(k));if(d<120)msgs.push({lv:'w',ids:[b.id],t:$h`${nmOf(b.name)} est à ${fmt(d)} cm de la cuisine : odeurs et bruit la nuit. Éloigne-le ou sépare par une verrière.`})}));
  return{rows,msgs}}

/* ===== 3D : séparations et meubles 2 en 1 ===== */
{const _bs=buildScene;buildScene=function(r){const B=_bs(r);try{parts3D(B,r)}catch(e){console.warn(e)}return B}}
function parts3D(B,r){const T=THREE,H=(+r.height||250)/100,real=B.real,M=c=>real?new T.MeshStandardMaterial({color:c,roughness:.9}):new T.MeshLambertMaterial({color:c}),wallM=M(wallColor(r,0)),black=M('#2b2a28'),wood=real?new T.MeshStandardMaterial({map:woodTex('clair'),roughness:.62}):M('#c49a63'),fab=real?new T.MeshStandardMaterial({color:S.profile.palette[1]||'#d8c8ac',map:fabricTex(),roughness:1,transparent:true,opacity:.92}):M(S.profile.palette[1]||'#d8c8ac');
  (r.parts||[]).forEach(p=>{const g=partGeo(p),ep=(+p.ep||7)/100,rot=-Math.atan2(g.uy,g.ux),ht=p.ht>0?Math.min(H,p.ht/100):H;
    const box=(u0,u1,z0,z1,d,m,k=0)=>{if(u1-u0<=.001||z1-z0<=.001)return;const c=partAt(p,g,(u0+u1)*50,k*100),me=new T.Mesh(new T.BoxGeometry(u1-u0,z1-z0,d),m);me.position.set(c[0]/100,(z0+z1)/2,c[1]/100);me.rotation.y=rot;me.castShadow=m!==B.glass;me.receiveShadow=true;B.sc.add(me)};
    const spans=partSpans(p).map(([a,b])=>[a/100,b/100]),gp=partGap(p);
    spans.forEach(([u0,u1])=>{const L0=u1-u0;
      if(p.genre==='cloison'||p.genre==='demi')box(u0,u1,0,ht,ep,wallM);
      else if(p.genre==='verriere'){box(u0,u1,0,Math.min(1,ht),ep,wallM);box(u0,u1,1,ht,.012,B.glass);const n=Math.max(1,Math.round(L0/.6));for(let i=0;i<=n;i++){const u=u0+L0*i/n;box(u-.02,u+.02,1,ht,.045,black)}box(u0,u1,1,1.04,.05,black);box(u0,u1,ht-.04,ht,.05,black);box(u0,u1,(1+ht)/2-.015,(1+ht)/2+.015,.04,black)}
      else if(p.genre==='claustra'){const n=Math.min(200,Math.floor(L0/.1));for(let i=0;i<=n;i++){const u=u0+Math.min(L0,i*.1);box(u-.02,u+.02,0,ht,ep,wood)}}
      else if(p.genre==='mobile'){const top=Math.min(ht,2.3);box(u0,u1,.02,top,.012,B.glass);const n=Math.max(1,Math.round(L0/(p.ouvert?.25:.8)));for(let i=0;i<=n;i++){const u=u0+L0*i/n;box(u-.02,u+.02,.02,top,.04,black)}box(u0,u1,top-.03,top,.04,black);box(u0,u1,0,.03,.04,black)}
      else box(u0,u1,0,Math.min(ht,H-.03),p.ouvert?.12:.025,fab)});
    // linteau au-dessus d'un passage de cloison toute hauteur
    if(gp&&!PG[p.genre].mob&&(p.genre==='cloison'||p.genre==='claustra'||p.genre==='verriere')&&ht>2.1)box(gp[0]/100,gp[1]/100,2.04,ht,p.genre==='verriere'?.05:ep,p.genre==='verriere'?black:p.genre==='claustra'?wood:wallM);
    if(gp&&!PG[p.genre].mob&&p.pw>0&&p.ouvre!=='libre'&&p.ouvre!=='galandage'){const s=p.cote==='d'?-1:1,lw=gp[1]/100-gp[0]/100,leaf=real?new T.MeshStandardMaterial({color:'#f6f4ef',roughness:.5}):M('#f6f4ef');
      if(p.ouvre==='coulissante'){const u0=p.gond==='b'?gp[1]/100:gp[0]/100-lw;box(u0,u0+lw,0,2.04,.04,leaf,s*(ep/2+.03))}
      else{const h0=p.gond==='b'?gp[1]:gp[0],c=partAt(p,g,h0),ang=rot+(p.gond==='b'?Math.PI:0)+s*(p.gond==='b'?-1:1)*Math.PI*.35,me=new T.Mesh(new T.BoxGeometry(lw,2.04,.04),leaf);me.geometry.translate(lw/2,1.02,0);me.position.set(c[0]/100,0,c[1]/100);me.rotation.y=ang;me.castShadow=true;B.sc.add(me)}}})}
{const _ri=realItem;realItem=function(it,i){const M=MULTI[it.multi];if(!M)return _ri(it,i);const k=M[8];
  if(k==='sofa')return _ri({...it,name:it.ouvert?$t('Lit'):$t('Canapé')},i);
  if(k==='daybed')return _ri({...it,name:it.ouvert?$t('Lit'):$t('Banquette')},i);
  if(k==='coffre'&&!it.ouvert)return _ri({...it,name:'Lit'},i);
  return multi3D(it,i)}}
function multi3D(it,i){const T=THREE,g0=new T.Group(),g=new T.Group(),w=it.w/100,d=it.d/100,h=(+it.h||50)/100,lk=itemLook(it,i),m=lookMat(lk),P=S.profile.palette,k=MULTI[it.multi][8],cd=(it.ouvert?+it.d2:+it.d)/100;
  const fab=c=>new T.MeshStandardMaterial({color:c,map:fabricTex(),roughness:1}),add=(bw,bh,bd,x,y,z,mat)=>{if(bw<=0||bh<=0||bd<=0)return null;const me=new T.Mesh(boxUV(new T.BoxGeometry(bw,bh,bd),x+i*1.7,y),mat);me.position.set(x,y,z);me.castShadow=me.receiveShadow=true;g.add(me);return me};
  const bed=(z0,z1,y)=>{const L0=z1-z0;add(w-.08,.18,L0,0,y-.09,(z0+z1)/2,m);add(w-.12,.18,L0-.04,0,y+.09,(z0+z1)/2,fab('#f2efe8'));add(w-.08,.05,L0*.62,0,y+.2,z1-L0*.31,fab(P[2]||P[1]||'#c9b79c'));const n=w<1.2?1:2,pw=Math.min(.62,(w-.2)/n-.04);for(let q=0;q<n;q++)add(pw,.1,.34,(q-(n-1)/2)*(pw+.05),y+.23,z0+.25,fab('#f7f4ee'))};
  const back=-d/2;
  if(k==='wall'||k==='wallsofa'){const cab=.45;add(w,h,.04,0,h/2,back+.02,m);add(.04,h,cab,-w/2+.02,h/2,back+cab/2,m);add(.04,h,cab,w/2-.02,h/2,back+cab/2,m);add(w,.04,cab,0,h-.02,back+cab/2,m);
    if(!it.ouvert){add(w-.08,h-.08,.03,0,h/2,back+cab-.015,new T.MeshStandardMaterial({color:'#efece6',roughness:.6}));if(k==='wallsofa'){const sm=fab(P[1]||'#a3b1a0');add(w-.1,.42,d-cab,0,.21,back+cab+(d-cab)/2,sm);add(w-.1,.4,.18,0,.62,back+cab+.09,sm)}}
    else bed(back+cab*.3,d/2,.45)}
  else if(k==='coffre'){add(w,.32,d,0,.16,0,m);const mt=new T.Group(),mm=new T.Mesh(new T.BoxGeometry(w-.06,.2,d-.1),fab('#f2efe8'));mm.position.set(0,.1,(d-.1)/2);mt.add(mm);mt.position.set(0,.34,back+.05);mt.rotation.x=-.6;g.add(mt);add(w-.12,.02,d-.14,0,.05,0,new T.MeshStandardMaterial({color:'#3a3632',roughness:1}));add(w+.04,.85,.06,0,.425,back+.03,m)}
  else if(k==='bench'){add(w,.4,d,0,.2,0,m);if(!it.ouvert)add(w-.04,.07,d-.04,0,.435,0,fab(P[1]||'#d8c8ac'));else{const lid=add(w,d-.02,.03,0,.4+(d-.02)/2,back+.015,m);add(w-.06,.02,d-.06,0,.1,0,new T.MeshStandardMaterial({color:'#3a3632',roughness:1}))}}
  else if(k==='desk'||k==='table'){const cab=Math.min(cd,k==='desk'?.22:.1);if(k==='desk')add(w,h,cab,0,h/2+.2,back+cab/2,m);
    if(it.ouvert||k==='table'&&cd>=.3){const top=.75,dd=d-(k==='desk'?cab:0);add(w,.03,dd,0,top,d/2-dd/2,m);if(dd>.25)[[-1],[1]].forEach(([s])=>add(.04,top,.04,s*(w/2-.05),top/2,d/2-.05,m))}
    else if(k==='table'){add(w,.03,cd,0,.75,back+cd/2,m)}}
  else add(w,h,d,0,h/2,0,m);
  const sh=new T.Mesh(new T.PlaneGeometry(w*1.45+.12,d*1.45+.12),new T.MeshBasicMaterial({color:0,map:blobTex(),transparent:true,opacity:.5,depthWrite:false}));sh.rotation.x=-Math.PI/2;sh.position.y=.003;sh.renderOrder=1;g.add(sh);
  g0.add(g);g0.position.set(it.x/100,0,it.y/100);g0.rotation.y=-(it.rot||0)*Math.PI/180;return g0}

/* ===== Prompt Gemini ===== */
{const _bp=buildPrompt;buildPrompt=function(){let t=_bp();const r=room(),L1=[],parts=r.parts||[],Z=zonesOf(r);
  const od=r.ops.filter(o=>OPM[o.type]).map(o=>$h`${OPS[o.type][0].toLowerCase()} du mur ${L(o.wall)} : ${opDirTxt(o,r)}`);if(od.length)L1.push($h`Sens d'ouverture : ${od.join(SEMI)}.`);
  if(parts.length)L1.push($h`Séparations intérieures (à respecter, positions en cm depuis le coin 1) : ${parts.map(p=>{const g=partGeo(p);return $h`${PG[p.genre].n.toLowerCase()} de ${fmt(g.len)} cm${p.ht>0&&p.ht<(+r.height||250)?$h` × ${fmt(p.ht)} cm de haut`:''} du point (${fmt(p.x1)} ; ${fmt(p.y1)}) au point (${fmt(p.x2)} ; ${fmt(p.y2)}), ${PG[p.genre].d}${PG[p.genre].mob?$h`, représentés ${p.ouvert?'ouverts':$t('fermés')}`:p.pw>0?$h`, avec ${PDOOR[p.ouvre].toLowerCase()} de ${fmt(p.pw)} cm à ${fmt(p.po)} cm du départ`:''}`}).join(SEMI)}.`);
  if(Z.length)L1.push($h`Zones de vie du studio : ${Z.map(z=>$h`${ZK[z.zk][0].toLowerCase()} ${(z.w*z.d/1e4).toLocaleString(LOC,{maximumFractionDigits:1})} m² (de x ${fmt(z.x)} à ${fmt(z.x+z.w)}, y ${fmt(z.y)} à ${fmt(z.y+z.d)})`).join(SEMI)}. Garde un coin nuit à l'abri des regards depuis l'entrée et un séjour lumineux.`);
  const mu=r.items.filter(it=>MULTI[it.multi]&&!it.test);if(mu.length)L1.push($h`Meubles 2 en 1 : ${mu.map(it=>{const M=MULTI[it.multi],a=altItem(it),c=it.ouvert?a:it,o=it.ouvert?it:a;return $h`${it.name} (${M[3]} ${fmt(c.w)} × ${fmt(c.d)} cm, ${M[4]} ${fmt(o.w)} × ${fmt(o.d)} cm), représenté ${it.ouvert?M[4]:M[3]}`}).join(SEMI)}. Dessine-les dans cet état.`);
  if(!L1.length)return t;const i=t.search(/\n\n(MES GOÛTS|MY TASTE)/);return i<0?t+'\n'+L1.join('\n'):t.slice(0,i)+'\n'+L1.join('\n')+t.slice(i)}}

/* ===== Interface : barre du plan, carte Studio, meubles 2 en 1 dans la liste ===== */
function studioBar(){const el=$('#studioBar');if(!el)return;const show=S.tab==='piece'&&S.view==='2d';el.hidden=!show;$('#planBox').classList.toggle('stEdit',show&&SM.mode!=='meubles');if(!show)return;const r=room(),mo=moment(r),parts=r.parts||[],p=parts.find(x=>x.id===SM.psel),z=zonesOf(r).find(x=>x.id===SM.zsel);
  let h=$h`<div class="seg" role="group" aria-label="Ce que l'on déplace sur le plan">${[['meubles',$t('Meubles')],['cloisons',$t('Cloisons')],['zones',$t('Zones')]].map(([k,t])=>$h`<button data-stmode="${k}"${SM.mode===k?' class="on"':''}>${t}</button>`).join('')}</div>`;
  if(mo)h+=$h`<div class="seg" role="group" aria-label="Jour ou nuit"><button data-stmom="jour"${mo==='jour'?' class="on"':''}>☀ Jour</button><button data-stmom="nuit"${mo==='nuit'?' class="on"':''}>☾ Nuit</button></div>`;
  if(SM.mode==='cloisons')h+=$h`<select data-staddpart aria-label="Ajouter une séparation" style="min-height:40px;max-width:190px"><option value="">＋ Ajouter…</option>${Object.entries(PG).map(([k,v])=>$h`<option value="${k}">${v.n}</option>`).join('')}</select>`+(p?$h`<button data-stprot>Pivoter 90°</button>${PG[p.genre].mob?$h`<button data-stptog>${p.ouvert?$t('Fermer'):$t('Ouvrir')}</button>`:$h`<button data-stpdoor>${p.pw>0?$t('Sans passage'):$t('＋ Passage / porte')}</button>`}<button class="danger" data-stpdel>Supprimer</button>`:$h`<span class="small" style="align-self:center">Touche une séparation pour la sélectionner, glisse-la ou tire ses extrémités (calage 5 cm, accroche aux murs).</span>`);
  if(SM.mode==='zones')h+=$h`<button data-stzauto>Proposer les zones</button><select data-staddzone aria-label="Ajouter une zone" style="min-height:40px"><option value="">＋ Zone…</option>${Object.entries(ZK).map(([k,v])=>$h`<option value="${k}">${v[0]}</option>`).join('')}</select>`+(z?$h`<button class="danger" data-stzdel>Supprimer ${esc(ZK[z.zk][0].toLowerCase())}</button>`:'');
  el.innerHTML=h}
function studioCard(){const el=$('#studioCard');if(!el)return;const r=room(),parts=r.parts||[],Z=zonesOf(r),mu=r.items.filter(it=>MULTI[it.multi]&&!it.test),R=zoneReport(r),mo=moment(r),nb=r.walls.length;
  const nf=(f,v,lab,ph='')=>$h`<label class="f">${lab}<input type="number" inputmode="decimal" data-${f} value="${esc(v)}"${ph?$h` placeholder="${ph}"`:''}></label>`;
  const partRow=(p,i)=>{const g=partGeo(p),id=esc(p.id),pg=PG[p.genre],ang=((Math.round(Math.atan2(g.uy,g.ux)*180/Math.PI)%360)+360)%360;
    return $h`<div class="item"><div class="top"><select data-pt="${id}.genre" aria-label="Type">${Object.entries(PG).map(([k,v])=>$h`<option value="${k}"${k===p.genre?' selected':''}>${v.n}</option>`).join('')}</select><button class="ghost" data-stpsel="${id}">Sur le plan</button><button class="ghost danger" data-stpdel="${id}">Suppr.</button></div>
    <p class="small" style="margin:4px 0">${esc(pg.d)}.</p>
    <div class="row3">${nf(`pt="${id}.x1"`,p.x1,$t('Départ x (cm)'))}${nf(`pt="${id}.y1"`,p.y1,$t('Départ y (cm)'))}${nf(`pt="${id}.len"`,Math.round(g.len),$t('Longueur (cm)'))}<label class="f">Direction<select data-pt="${id}.ang">${[[0,$t('→ le long du mur A')],[90,$t('↓ vers le mur opposé')],[180,'←'],[270,'↑']].map(([v,t])=>$h`<option value="${v}"${ang===v?' selected':''}>${t}</option>`).join('')}${[0,90,180,270].includes(ang)?'':$h`<option value="${ang}" selected>${ang}° (en biais)</option>`}</select></label>${nf(`pt="${id}.ep"`,p.ep,$t('Épaisseur (cm)'))}${nf(`pt="${id}.ht"`,p.ht||'',$t('Hauteur (cm)'),$t('toute hauteur'))}</div>
    ${pg.mob?$h`<div class="row3"><label class="f">Se replie côté<select data-pt="${id}.gond"><option value="a"${p.gond!=='b'?' selected':''}>départ</option><option value="b"${p.gond==='b'?' selected':''}>arrivée</option></select></label><label class="f">État<select data-pt="${id}.ouvert"><option value="0"${!p.ouvert?' selected':''}>fermés (nuit)</option><option value="1"${p.ouvert?' selected':''}>ouverts (jour)</option></select></label></div>`:
    $h`<div class="row3"><label class="f">Passage<select data-pt="${id}.ouvre">${p.pw>0?'':$h`<option value="" selected>aucun</option>`}${Object.entries(PDOOR).map(([k,v])=>$h`<option value="${k}"${p.pw>0&&k===p.ouvre?' selected':''}>${v}</option>`).join('')}</select></label>${p.pw>0?`${nf(`pt="${id}.pw"`,p.pw,$t('Largeur (cm)'))}${nf(`pt="${id}.po"`,p.po,$t('Depuis le départ (cm)'))}${p.ouvre!=='libre'?$h`<label class="f">${p.ouvre==='battante'?$t('Gonds'):$t("S'efface vers")}<select data-pt="${id}.gond"><option value="a"${p.gond!=='b'?' selected':''}>côté départ</option><option value="b"${p.gond==='b'?' selected':''}>côté arrivée</option></select></label>`:''}${p.ouvre==='battante'||p.ouvre==='coulissante'?$h`<label class="f">${p.ouvre==='battante'?"S'ouvre":$t('Panneau')}<select data-pt="${id}.cote"><option value="g"${p.cote!=='d'?' selected':''}>à gauche en partant</option><option value="d"${p.cote==='d'?' selected':''}>à droite en partant</option></select></label>`:''}`:''}</div>`}</div>`};
  const ar=Math.abs(area(poly(r)))/1e4;
  el.innerHTML=$h`<h3>Studio : cloisons, zones jour / nuit et meubles 2 en 1</h3><p class="lead">Sépare l'espace sans le refermer, vérifie que chaque meuble s'ouvre dans ses deux états et que le coin nuit reste au calme. Les positions se comptent en cm depuis le coin 1 (x le long du mur A, y le long du mur ${L(nb-1)}). Tout se déplace aussi au doigt sur le plan (boutons Cloisons / Zones).</p>
  <h3 style="margin-top:14px">Cloisons et séparations</h3>${parts.map(partRow).join('')||$h`<p class="small">Aucune séparation : un studio reste plus lumineux avec une verrière, un claustra ou des panneaux coulissants qu'avec une cloison pleine.</p>`}
  <div class="chips">${Object.entries(PG).map(([k,v])=>$h`<button class="chip" data-staddpart="${k}">＋ ${v.n}</button>`).join('')}</div>
  <h3 style="margin-top:14px">Zones jour / nuit</h3>${R.rows.length?$h`<div class="scroll"><table><thead><tr><th>Zone</th><th>Surface</th><th>Part</th><th></th></tr></thead><tbody>${R.rows.map(({z,m2,pct})=>$h`<tr><td><span style="display:inline-block;width:10px;height:10px;border-radius:3px;background:${ZK[z.zk][1]};margin-right:6px"></span>${esc(ZK[z.zk][0])}</td><td>${m2.toLocaleString(LOC,{maximumFractionDigits:1})} m²</td><td>${pct} %</td><td><button class="ghost" data-stzsel="${esc(z.id)}">Sur le plan</button><button class="ghost danger" data-stzdel="${esc(z.id)}">Suppr.</button></td></tr>`).join('')}</tbody></table></div>
    <p class="small">Pièce : ${ar.toLocaleString(LOC,{maximumFractionDigits:1})} m². Les zones peuvent se recouvrir (ex. cuisine dans le séjour).</p>${R.msgs.length?R.msgs.map(i=>$h`<button class="iss ${i.lv}" ${i.ids.length?`data-selitem="${esc(i.ids[0])}"`:''}><b><span>${i.lv==='e'?$t('Bloque'):$t('Conseil')}</span></b><span>${esc(i.t)}</span></button>`).join(''):$h`<div class="msg k">Coin nuit au calme et à l'abri des regards, séjour au jour, on circule sans traverser la zone nuit.</div>`}`:$h`<p class="small">Aucune zone. L'app peut les proposer d'après le lit, les séparations et la porte d'entrée.</p>`}
  <div class="bar"><button data-stzauto>Proposer les zones</button>${Object.entries(ZK).map(([k,v])=>$h`<button class="chip" data-staddzone="${k}">＋ ${v[0]}</button>`).join('')}</div>
  <h3 style="margin-top:14px">Meubles 2 en 1</h3>${mo?$h`<div class="bar"><span class="small" style="align-self:center">État affiché : <b>${mo==='jour'?'jour':mo==='nuit'?'nuit':$t('mélangé')}</b></span><button data-stmom="jour">☀ Tout en mode jour</button><button data-stmom="nuit">☾ Tout en mode nuit</button></div>`:''}
  ${mu.map(it=>{const M=MULTI[it.multi],a=altItem(it),c=it.ouvert?a:it,o=it.ouvert?it:a,vol=M[9]?Math.round(M[9]*c.w*c.d/1e4):0;return $h`<div class="msg">${esc(it.name)} · ${esc(M[3])} ${fmt(c.w)} × ${fmt(c.d)} cm, ${esc(M[4])} ${fmt(o.w)} × ${fmt(o.d)} cm${vol?$h` · ${fmt(vol)} L de rangement`:''} · <b>${it.ouvert?esc(M[4]):esc(M[3])}</b> <button class="ghost" data-mtog="${esc(it.id)}">${it.ouvert?$t('Replier'):$t('Déplier')}</button></div>`}).join('')}
  ${mu.length?$h`<p class="small">Sur le plan, le contour bleu en pointillés montre l'autre état. Le contrôle d'agencement vérifie les deux (portes, passages, fenêtres). ${(()=>{const v=mu.reduce((s,it)=>{const M=MULTI[it.multi],c=it.ouvert?altItem(it):it;return s+(M[9]?M[9]*c.w*c.d/1e4:0)},0),bedM2=mu.filter(it=>MULTI[it.multi][7]&&MULTI[it.multi][5]!==MULTI[it.multi][6]).reduce((s,it)=>{const o=it.ouvert?it:altItem(it),c=it.ouvert?altItem(it):it;return s+(o.w*o.d-c.w*c.d)/1e4},0);return`${bedM2>0?$h`Le jour, les lits repliés libèrent ${bedM2.toLocaleString(LOC,{maximumFractionDigits:1})} m² au sol.`:''}${v?$h` Rangement intégré : ${fmt(v)} L.`:''}`})()}</p>`:''}
  <p class="small" style="margin:8px 0 4px">Ajouter (placé dos au mur, à un endroit où il se déplie) :</p><div class="chips">${Object.entries(MULTI).map(([k,M])=>$h`<button class="chip" data-maddm="${k}">＋ ${esc(M[0])}</button>`).join('')}</div>
  <div class="bar" style="margin-top:12px"><button data-stdemo>Créer un studio d'exemple (25 m²)</button></div>`}
{const _dp=drawPlan;drawPlan=function(){_dp();studioBar()};const _al=all;all=function(){_al();studioCard();studioBar()};
 const _s2=show2D;show2D=function(){_s2();studioBar()};const _s3=show3D;show3D=async function(){const b=$('#studioBar');if(b)b.hidden=true;return _s3.apply(this,arguments)}}
{const _ri=renderItems;renderItems=function(){_ri();const r=room();r.items.forEach(it=>{const b=document.querySelector(`#itemCard [data-delitem="${CSS.escape(it.id)}"]`),box=b&&b.closest('.item');if(!box)return;const M=MULTI[it.multi],id=esc(it.id);
  box.insertAdjacentHTML('beforeend',$h`<div class="row3"><label class="f">Meuble 2 en 1<select data-mt="${id}.multi"><option value="">Non</option>${Object.entries(MULTI).map(([k,v])=>$h`<option value="${k}"${it.multi===k?' selected':''}>${esc(v[0])}</option>`).join('')}</select></label>${M?$h`<label class="f">${esc(it.ouvert?M[3]:M[4])} : largeur<input type="number" inputmode="decimal" data-mt="${id}.w2" value="${esc(it.w2)}"></label><label class="f">profondeur<input type="number" inputmode="decimal" data-mt="${id}.d2" value="${esc(it.d2)}"></label><label class="f">hauteur<input type="number" inputmode="decimal" data-mt="${id}.h2" value="${esc(it.h2)}"></label><button data-mtog="${id}" style="align-self:end">${it.ouvert?$t('Replier'):$t('Déplier')}</button>`:''}</div>${M?$h`<p class="small" style="margin:0">Ci-dessus : dimensions ${esc(it.ouvert?M[4]:M[3])} (état affiché).</p>`:''}`)})}}
{const _sb=renderSelBar;renderSelBar=function(){if(SM.mode!=='meubles'){$('#selBar').innerHTML='';return}_sb();const it=room().items.find(i=>i.id===S.sel);if(it&&MULTI[it.multi]){const b=$('#selBar [data-unsel]');if(b)b.insertAdjacentHTML('beforebegin',$h`<button class="pri" data-mtog="${esc(it.id)}">${it.ouvert?$t('Replier'):$t('Déplier')}</button>`)}}}
function refreshAll(){save();drawPlan();renderItems();studioCard();if(S.view==='3d'&&S.tab==='piece')show3D()}
// Place un meuble 2 en 1 dos au mur : parmi les emplacements proposés, celui qui pose le moins de problèmes dans ses deux états (circulation comprise).
function placeMulti(r,key){const M=MULTI[key],B=bbox(r);const it={id:uid(),inv:null,name:M[0],w:M[2][0],d:M[2][1],h:M[2][2],w2:M[1][0],d2:M[1][1],h2:M[1][2],multi:key,ouvert:true,x:Math.round((B.X0+B.X1)/2),y:Math.round((B.Y0+B.Y1)/2),rot:0};
  const C=candidates(r,{...it,ouv:'abattant',clr:1},r.items).top,V=['jour','nuit'].map(m=>({m,...momentVariant(r,m)}));let best=null;
  const score=(v,extra)=>{const items=extra?[...v.items,extra]:v.items;PART_OV={items,parts:v.parts};try{const L0=evaluate(r,items);return L0.filter(x=>x.lv==='e').length*100+L0.length}finally{PART_OV=null}};
  const b0=V.reduce((s,v)=>s+score(v),0);
  C.forEach(c=>{const o={...it,x:c.x,y:c.y,rot:c.rot},sc=V.reduce((s,v)=>{const want=v.m==='nuit'?M[6]:M[5],x=!!o.ouvert===!!want?o:altItem(o);return s+score(v,x)},0)-b0;if(!best||sc<best.sc)best={sc,c}});
  if(best)Object.assign(it,{x:best.c.x,y:best.c.y,rot:best.c.rot});setOpen(it,M[5]);return it}
function demoStudio(){const id=uid(),door=uid(),r={id,name:'Studio (exemple)',type:'Studio',height:250,diag:'',walls:rect(600,420).map((w,i)=>({...w,label:['mur fenêtres','','mur entrée',''][i]})),
  ops:[{id:uid(),type:'porte-fenetre',wall:0,offset:60,width:140,height:215,sill:0,ouvre:'double'},{id:uid(),type:'fenetre',wall:0,offset:420,width:100,height:135,sill:90,ouvre:'double'},{id:uid(),type:'radiateur',wall:0,offset:320,width:80,height:60,sill:15},{id:door,type:'porte',wall:2,offset:360,width:83,height:204,sill:0,ouvre:'battante',gond:'a',sens:'int'},{id:uid(),type:'prise',wall:1,offset:200,width:8,height:8,sill:30}],
  items:[],photo:null,extra:''};
  r.items.push({id:uid(),name:'Kitchenette',w:200,d:62,h:90,x:32,y:319,rot:270},{id:uid(),name:'Table',w:70,d:70,h:75,x:110,y:125,rot:0});
  r.scens=[{id:uid(),name:'Scénario 1',items:r.items,parts:[{id:uid(),genre:'verriere',x1:300,y1:0,x2:300,y2:320,ep:6,ht:0,pw:0,po:0,ouvre:'battante',gond:'a',cote:'g',ouvert:false}],zones:[]}];r.scen=r.scens[0].id;
  S.rooms.push(r);S.cur=id;S.sel=null;migrateRoom(r);
  const bed={id:uid(),inv:null,name:'Lit escamotable 140',w:156,d:215,h:210,w2:156,d2:45,h2:210,multi:'lit-escamotable',ouvert:true,x:492,y:210,rot:90};r.items.push(bed);
  const sofa={id:uid(),inv:null,name:'Canapé',w:200,d:90,h:80,x:252,y:101,rot:90};r.items.push(sofa);
  r.items.push({id:uid(),inv:null,name:'Bureau escamotable mural',w:100,d:60,h:110,w2:100,d2:20,h2:110,multi:'bureau-escamotable',ouvert:true,x:545,y:389,rot:180});setOpen(bed,false);
  r.zones.push(...zoneAuto(r));return r}
const STK=['stmode','stmom','staddpart','stprot','stptog','stpdoor','stpdel','stpsel','stzauto','staddzone','stzdel','stzsel','stdemo','mtog','maddm'];
document.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;const d=b.dataset;if(!STK.some(k=>k in d))return;
  const r=room(),parts=r.parts,Z=r.zones;
  if(d.stmode){SM.mode=d.stmode;if(SM.mode!=='meubles')S.sel=null;if(S.view!=='2d'){S.view='2d';$$('[data-view]').forEach(x=>x.classList.toggle('on',x.dataset.view==='2d'));show2D()}drawPlan();return}
  if(d.stmom){const n=applyMoment(r.items,parts,d.stmom);if(!n)return toast($h`Déjà en mode ${d.stmom}.`);refreshAll();toast(d.stmom==='nuit'?$t('Mode nuit : lits dépliés, séparations fermées. Le contrôle vérifie cet état.'):$t('Mode jour : meubles repliés, séparations ouvertes.'));return}
  if(d.staddpart){addPart(r,d.staddpart);return}
  if(d.stpsel){SM.mode='cloisons';SM.psel=d.stpsel;drawPlan();$('#sheet').scrollIntoView({behavior:'smooth',block:'center'});return}
  if(d.stzsel){SM.mode='zones';SM.zsel=d.stzsel;drawPlan();$('#sheet').scrollIntoView({behavior:'smooth',block:'center'});return}
  const p=parts.find(x=>x.id===(d.stpdel||SM.psel));
  if('stpdel' in d&&p){const i=parts.indexOf(p);parts.splice(i,1);SM.psel=null;refreshAll();toast($t('Séparation supprimée'),()=>{parts.splice(i,0,p);refreshAll()});return}
  if('stprot' in d&&p){const cx=(p.x1+p.x2)/2,cy=(p.y1+p.y2)/2,rx=(x,y)=>[Math.round(cx-(y-cy)),Math.round(cy+(x-cx))];[p.x1,p.y1]=rx(p.x1,p.y1);[p.x2,p.y2]=rx(p.x2,p.y2);refreshAll();return}
  if('stptog' in d&&p){p.ouvert=!p.ouvert;refreshAll();return}
  if('stpdoor' in d&&p){if(p.pw>0)p.pw=0;else{const g=partGeo(p);p.pw=Math.min(83,Math.max(40,Math.round(g.len-20)));p.po=Math.max(0,Math.round((g.len-p.pw)/2/5)*5);p.ouvre=p.ouvre||'battante'}refreshAll();return}
  if('stzauto' in d){const old=Z.splice(0,Z.length,...zoneAuto(r));SM.zsel=null;refreshAll();toast($t('Zones proposées d\'après le lit, les séparations et l\'entrée. Ajuste-les au doigt (bouton Zones).'),()=>{Z.splice(0,Z.length,...old);refreshAll()});return}
  if(d.staddzone){addZone(r,d.staddzone);return}
  if('stzdel' in d){const id=d.stzdel||SM.zsel,i=Z.findIndex(z=>z.id===id);if(i<0)return;const z=Z.splice(i,1)[0];SM.zsel=null;refreshAll();toast($t('Zone supprimée'),()=>{Z.splice(i,0,z);refreshAll()});return}
  if(d.mtog){const it=r.items.find(x=>x.id===d.mtog);if(it&&setOpen(it,!it.ouvert)){refreshAll();renderSelBar()}return}
  if(d.maddm){const it=placeMulti(r,d.maddm);r.items.push(it);S.sel=it.id;SM.mode='meubles';refreshAll();toast($h`${it.name} placé dos au mur, ${it.ouvert?MULTI[it.multi][4]:MULTI[it.multi][3]}. Le contrôle vérifie aussi l'autre état.`);return}
  if('stdemo' in d){const old=S.cur;const r2=demoStudio();save();all();go('piece');toast($t('Studio d\'exemple créé : verrière, lit escamotable, bureau mural et zones.'),()=>{S.rooms=S.rooms.filter(x=>x!==r2);S.cur=old;save();all()});return}},true);
document.addEventListener('change',e=>{const t=e.target;if(!t.matches)return;
  if(t.matches('select[data-staddpart],select[data-staddzone]')){const v=t.value;t.value='';if(!v)return;if(t.matches('[data-staddpart]'))addPart(room(),v);else addZone(room(),v);return}
  if(t.matches('[data-pt]')){const[id,f]=t.dataset.pt.split('.'),r=room(),p=(r.parts||[]).find(x=>x.id===id);if(!p)return;setPart(p,f,t.value);refreshAll();return}
  if(t.matches('[data-mt]')){const[id,f]=t.dataset.mt.split('.'),r=room(),it=r.items.find(x=>x.id===id);if(!it)return;
    if(f==='multi'){if(!t.value){if(it.ouvert)setOpen(it,false);['multi','w2','d2','h2','ouvert'].forEach(k=>delete it[k])}else{const M=MULTI[t.value];if(it.ouvert)setOpen(it,false);it.multi=t.value;it.ouvert=false;it.w2=+it.w;it.d2=Math.max(+it.d,Math.round(+it.d-M[1][1]+M[2][1]));it.h2=M[2][2]===M[1][2]?+it.h:M[2][2]}}
    else{const v=+t.value;if(v>0)it[f]=v}refreshAll();return}},true);
document.addEventListener('input',e=>{const t=e.target;if(t.matches&&t.matches('input[data-pt]')){const[id,f]=t.dataset.pt.split('.'),p=(room().parts||[]).find(x=>x.id===id);if(p&&t.value!==''){setPart(p,f,t.value);save();drawPlan()}}});
function setPart(p,f,v){const g=partGeo(p);
  if(f==='genre'&&PG[v]){const was=p.genre;p.genre=v;if((+p.ep||0)===PG[was].ep)p.ep=PG[v].ep;if((+p.ht||0)===PG[was].ht)p.ht=PG[v].ht;if(PG[v].mob)p.pw=0;return}
  if(f==='len'||f==='ang'){const len=f==='len'?Math.max(10,+v||0):g.len,a=f==='ang'?(+v||0)*Math.PI/180:Math.atan2(g.uy,g.ux);p.x2=Math.round(p.x1+Math.cos(a)*len);p.y2=Math.round(p.y1+Math.sin(a)*len);return}
  if(f==='x1'||f==='y1'){const nv=Math.round(+v||0),dx=f==='x1'?nv-p.x1:0,dy=f==='y1'?nv-p.y1:0;p.x1+=dx;p.y1+=dy;p.x2+=dx;p.y2+=dy;return}
  if(f==='ouvre'){if(!v){p.pw=0;return}p.ouvre=v;if(!(p.pw>0)){p.pw=Math.min(83,Math.max(40,Math.round(g.len-20)));p.po=Math.max(0,Math.round((g.len-p.pw)/2/5)*5)}return}
  if(f==='ouvert'){p.ouvert=v==='1';return}
  if(f==='gond'||f==='cote'){p[f]=v;return}
  if(['ep','ht','pw','po'].includes(f))p[f]=Math.max(0,+v||0)}
function addZone(r,zk){const B=bbox(r),z={id:uid(),zk,x:Math.round(B.X0+20),y:Math.round(B.Y0+20),w:Math.round(Math.min(200,(B.X1-B.X0)/2)),d:Math.round(Math.min(200,(B.Y1-B.Y0)/2))};r.zones.push(z);SM.mode='zones';SM.zsel=z.id;refreshAll()}
function addPart(r,genre){const B=bbox(r),W=B.X1-B.X0,H=B.Y1-B.Y0,x=Math.round((B.X0+W*.6)/5)*5,p=cleanPart({id:uid(),genre,x1:x,y1:Math.round(B.Y0),x2:x,y2:Math.round(B.Y0+H*(genre==='demi'?.45:.7)),pw:0,po:0});r.parts.push(p);SM.mode='cloisons';SM.psel=p.id;refreshAll();if(S.view!=='2d'){S.view='2d';$$('[data-view]').forEach(b=>b.classList.toggle('on',b.dataset.view==='2d'));show2D()}
  toast($h`${PG[genre].n} ajoutée depuis le mur A : glisse-la ou tire ses extrémités, ou saisis ses cotes dans la carte Studio.`)}

/* ===== Glisser au doigt : cloisons (corps et extrémités) et zones (corps et coins) ===== */
let SD=null;
function snapEnd(r,x,y,ox,oy){x=Math.round(x/5)*5;y=Math.round(y/5)*5;if(Math.abs(x-ox)<10)x=ox;if(Math.abs(y-oy)<10)y=oy;
  let best=null;wallInfo(r).forEach(w=>{const t=Math.max(0,Math.min(w.len,(x-w.A[0])*w.ux+(y-w.A[1])*w.uy)),px=w.A[0]+w.ux*t,py=w.A[1]+w.uy*t,d=Math.hypot(x-px,y-py);if(d<15&&(!best||d<best.d))best={d,px,py}});
  if(best){x=Math.round(best.px);y=Math.round(best.py)}const B=bbox(r);return[Math.max(B.X0,Math.min(B.X1,x)),Math.max(B.Y0,Math.min(B.Y1,y))]}
function redrawStudioLayer(){const r=room(),svg=$('#planBox svg');if(!svg)return;const vb=svg.viewBox.baseVal,fs=Math.max(9,Math.max(vb.width,vb.height)/30),a=svg.querySelector('#stZones'),b=svg.querySelector('#stParts'),parts=r.parts||[];
  if(a)a.innerHTML=zonesSVG(zonesOf(r),{},fs);if(b)b.innerHTML=parts.map(p=>partSVG(p,parts,{},fs)).join('')}
$('#planBox').addEventListener('pointerdown',e=>{if(SM.mode==='meubles'||SD||(e.pointerType==='mouse'&&e.button!==0))return;const svg=$('#planBox svg');if(!svg)return;const r=room(),t=e.target.closest('[data-ph],[data-part],[data-zh],[data-zone]'),pt=svgPt(svg,e);
  if(!t){if(SM.psel||SM.zsel){SM.psel=null;SM.zsel=null;redrawStudioLayer();studioBar()}return}
  if(t.dataset.ph||t.dataset.part){const[id,k]=(t.dataset.ph||t.dataset.part).split(':'),p=r.parts.find(x=>x.id===id);if(!p)return;SM.psel=id;SD={kind:k?'end':'part',k,p,o:{...p},pt,pid:e.pointerId,cx:e.clientX,cy:e.clientY,moved:false}}
  else{const[id,k]=(t.dataset.zh||t.dataset.zone).split(':'),z=r.zones.find(x=>x.id===id);if(!z)return;SM.zsel=id;SD={kind:k?'zc':'zone',k,z,o:{...z},pt,pid:e.pointerId,cx:e.clientX,cy:e.clientY,moved:false}}
  try{svg.setPointerCapture(e.pointerId)}catch(_){}redrawStudioLayer();studioBar();e.preventDefault()},true);
$('#planBox').addEventListener('pointermove',e=>{if(!SD||e.pointerId!==SD.pid)return;if(!SD.moved){if(Math.hypot(e.clientX-SD.cx,e.clientY-SD.cy)<6)return;SD.moved=true}
  const r=room(),pt=svgPt($('#planBox svg'),e),dx=Math.round((pt.x-SD.pt.x)/5)*5,dy=Math.round((pt.y-SD.pt.y)/5)*5,o=SD.o,B=bbox(r);
  if(SD.kind==='end'){const p=SD.p,[x,y]=SD.k==='1'?snapEnd(r,o.x1+dx,o.y1+dy,o.x2,o.y2):snapEnd(r,o.x2+dx,o.y2+dy,o.x1,o.y1);if(SD.k==='1'){p.x1=x;p.y1=y}else{p.x2=x;p.y2=y}}
  else if(SD.kind==='part'){const p=SD.p,cl=(v,lo,hi)=>Math.max(lo,Math.min(hi,v)),ddx=cl(dx,B.X0-Math.min(o.x1,o.x2),B.X1-Math.max(o.x1,o.x2)),ddy=cl(dy,B.Y0-Math.min(o.y1,o.y2),B.Y1-Math.max(o.y1,o.y2));Object.assign(p,{x1:o.x1+ddx,y1:o.y1+ddy,x2:o.x2+ddx,y2:o.y2+ddy})}
  else if(SD.kind==='zone'){const z=SD.z;z.x=Math.max(B.X0,Math.min(B.X1-z.w,o.x+dx));z.y=Math.max(B.Y0,Math.min(B.Y1-z.d,o.y+dy))}
  else{const z=SD.z;if(SD.k==='br'){z.w=Math.max(40,Math.min(B.X1-o.x,o.w+dx));z.d=Math.max(40,Math.min(B.Y1-o.y,o.d+dy))}else{const nx=Math.max(B.X0,Math.min(o.x+o.w-40,o.x+dx)),ny=Math.max(B.Y0,Math.min(o.y+o.d-40,o.y+dy));z.w=o.x+o.w-nx;z.d=o.y+o.d-ny;z.x=nx;z.y=ny}}
  redrawStudioLayer();e.preventDefault()},true);
const stEnd=e=>{if(!SD||(e&&e.pointerId!==SD.pid))return;const{moved,kind,p,z,o}=SD;SD=null;if(e&&e.type==='pointercancel'&&moved)Object.assign(kind==='end'||kind==='part'?p:z,o);if(moved){save();studioCard()}drawPlan()};
$('#planBox').addEventListener('pointerup',stEnd,true);$('#planBox').addEventListener('pointercancel',stEnd,true);

window.__deco.evalTxt=()=>evaluate(room()).map(x=>x.t);window.__deco.evalAll=()=>evaluate(room());window.__deco.buildPrompt=()=>buildPrompt();window.__deco.drawPlan=()=>drawPlan();
window.__deco.studio={partsOf,partSpans,partRects,partIssues,zoneAuto,zoneReport,altItem,setOpen,applyMoment,moment,twoStateIssues,opMode,zones:r=>zones(r),demoStudio,SM};
/* ---------- Ambiances : variantes de décoration d'une pièce, comparées avec leur coût ----------
   Une ambiance = couleurs des murs, finition, sol, disposition des meubles (un scénario) et luminaires.
   Le coût s'appuie sur les calculs existants : peinture (peCalc), sol (solCalc), meubles du scénario (scenCost).
   Tout est gardé sur l'appareil, dans la pièce (r.ambs). */
const AMB_MAX=6,AMB_CMP=3;
const AMB_LAMP_PRICE={plafonnier:40,suspension:70,lampadaire:60,poser:30,chevet:25,applique:35};
const AMB_FLOORCOL={chene:'#d9bd8f',noyer:'#6e4a30',carrelage:'#e6e2da',ciment:'#bdb3a3',beton:'#a9a9a6',moquette:'#cdbfa6'};
const ambsOf=r=>(r.ambs=Array.isArray(r.ambs)?r.ambs:[]);
const ambNum=(v,min,max)=>{const n=+v;return Number.isFinite(n)?Math.max(min,Math.min(max,n)):0};
function cleanAmb(a,nWalls){if(!obj(a)||!a.id)return null;
  return{id:String(a.id),name:typeof a.name==='string'&&a.name.trim()?a.name.slice(0,60):$t('Ambiance'),paint:cleanPaint(a.paint,nWalls),
    floor:Object.prototype.hasOwnProperty.call(FLOORS,a.floor)?a.floor:'',wallFin:Object.prototype.hasOwnProperty.call(WALLF,a.wallFin)?a.wallFin:'peinture',
    newFloor:a.newFloor===true,solMat:Object.prototype.hasOwnProperty.call(SOL_MAT,a.solMat)?a.solMat:'parquet',
    lamps:cleanLamps(a.lamps),buyLamps:a.buyLamps!==false,scen:typeof a.scen==='string'?a.scen:'',extra:ambNum(a.extra,0,100000),
    colors:arr(a.colors).filter(isHex).slice(0,6)}}
const ambSnap=(r,name)=>({id:uid(),name,paint:cleanPaint(JSON.parse(JSON.stringify(r.paint||{})),r.walls.length),floor:floorOf(r),wallFin:wallFinOf(r),
  newFloor:false,solMat:solState(r).mat,lamps:cleanLamps(JSON.parse(JSON.stringify(lampsOf(r)))),buyLamps:true,scen:r.scen||'',extra:0,colors:[]});
// Pièce « virtuelle » avec les réglages d'une ambiance : sert à réutiliser les calculs existants sans toucher à la vraie pièce.
function ambRoom(r,a){peRoom(r);const s=solState(r);
  return{...r,paint:a.paint,floor:a.floor||floorOf(r),wallFin:a.wallFin,lamps:a.lamps,sol:{...s,mat:a.solMat},peinture:r.peinture}}
function ambCost(r,a){const rc=ambRoom(r,a),sc=r.scens.find(x=>x.id===a.scen)||r.scens.find(x=>x.id===r.scen)||r.scens[0];
  const furn=scenCost(r,sc.items),paint=painted(rc)?peCalc(rc):null,sol=a.newFloor?solCalc(rc):null,
    lamps=a.buyLamps?a.lamps.map(l=>({t:l.type,p:AMB_LAMP_PRICE[l.type]||0})):[];
  const cP=paint?paint.tot.cost:0,cS=sol?sol.total:0,cL=lamps.reduce((s,l)=>s+l.p,0),cF=furn.t,cX=+a.extra||0;
  return{paint,sol,furn,sc,lamps,cP,cS,cL,cF,cX,t:cP+cS+cL+cF+cX,miss:furn.miss}}
const ambCols=(r,a)=>{const rc=ambRoom(r,a),n=r.walls.length;return[0,1,2].map(i=>wallColor(rc,Math.min(i,n-1)))}
function ambMini(r,a){const [c0,c1,c2]=ambCols(r,a),f=AMB_FLOORCOL[a.floor||floorOf(r)]||'#d9bd8f',lamp=a.lamps.some(l=>l.on);
  return $h`<svg viewBox="0 0 200 124" style="width:100%;display:block;border-radius:8px" role="img" aria-label="Aperçu des couleurs : murs ${esc(cname(c0))}, sol ${esc(FLOORS[a.floor||floorOf(r)])}">
  <rect width="200" height="124" fill="#e9e5dc"/><polygon points="30,14 170,14 170,84 30,84" fill="${c0}"/><polygon points="6,2 30,14 30,84 6,108" fill="${c1}"/><polygon points="194,2 170,14 170,84 194,108" fill="${c2}"/>
  <polygon points="6,108 30,84 170,84 194,108 194,124 6,124" fill="${f}"/><polygon points="6,2 30,14 170,14 194,2" fill="#f7f4ee"/>
  ${lamp?$t('<circle cx="100" cy="14" r="5" fill="#ffd98a"/><line x1="100" y1="14" x2="100" y2="2" stroke="#8a8372" stroke-width="1"/>'):''}
  <polygon points="6,108 30,84 170,84 194,108" fill="none" stroke="rgba(0,0,0,.18)" stroke-width="1"/></svg>`}
function ambLampTxt(a){const m={};a.lamps.forEach(l=>{m[l.type]=(m[l.type]||0)+1});const s=Object.entries(m).map(([k,n])=>$h`${n} ${LAMPS[k][0].toLowerCase()}${n>1&&!/s$/.test(LAMPS[k][0])?'s':''}`).join(', ');return s?$h`${s} (${fmt(a.lamps.filter(l=>l.on).reduce((x,l)=>x+l.lm,0))} lm)`:$t('Aucun luminaire')}
let AMBSEL='',AMBCMP=[];
function renderAmb(){const el=$('#ambCard');if(!el||!S)return;const r=room(),A=ambsOf(r);if(!A.some(x=>x.id===AMBSEL))AMBSEL=A[0]?A[0].id:'';
  const a=A.find(x=>x.id===AMBSEL),B=+S.profile.budget||0;
  let ed='';
  if(a){const c=ambCost(r,a),cols=ambCols(r,a),n=r.walls.length,accWall=(a.paint.walls||[]).findIndex(h=>h),acc=accWall>=0?a.paint.walls[accWall]:'#a3b1a0';
    ed=$h`<div class="item" style="margin-top:12px"><div class="row" style="align-items:end"><label class="f" style="margin:0">Nom<input data-ambf="name" value="${esc(a.name)}" maxlength="60"></label><label class="f" style="margin:0">Autres dépenses (€)<input type="number" inputmode="numeric" min="0" data-ambf="extra" value="${a.extra||''}" placeholder="rideaux, textiles, déco…"></label></div>
    <div class="row" style="margin-top:8px;align-items:end"><label class="f" style="margin:0">Couleur des murs<input type="color" data-ambf="wall" value="${esc(a.paint.all||cols[0])}" style="min-height:44px"></label>
    <label class="f" style="margin:0">Mur d'accent<select data-ambf="accwall"><option value="">Aucun</option>${r.walls.map((_,i)=>$h`<option value="${i}"${i===accWall?' selected':''}>Mur ${L(i)}</option>`).join('')}</select></label>${accWall>=0?$h`<label class="f" style="margin:0">Couleur d'accent<input type="color" data-ambf="acc" value="${esc(acc)}" style="min-height:44px"></label>`:''}</div>
    ${S.profile.palette.length?$h`<div class="chips" style="margin-top:6px" aria-label="Couleurs de ta palette">${S.profile.palette.map(h=>$h`<button class="chip" data-ambpal="${esc(h)}" title="Murs en ${esc(cname(h))}"><i style="display:inline-block;width:14px;height:14px;border-radius:50%;background:${esc(h)};border:1px solid #0003;vertical-align:-2px"></i> ${esc(cname(h))}</button>`).join('')}</div>`:''}
    <div class="row" style="margin-top:8px"><label class="f" style="margin:0">Finition des murs<select data-ambf="wallFin">${Object.entries(WALLF).map(([k,v])=>$h`<option value="${k}"${k===a.wallFin?' selected':''}>${esc(v)}</option>`).join('')}</select></label>
    <label class="f" style="margin:0">Sol (rendu 3D)<select data-ambf="floor">${Object.entries(FLOORS).map(([k,v])=>$h`<option value="${k}"${k===(a.floor||floorOf(r))?' selected':''}>${esc(v)}</option>`).join('')}</select></label></div>
    <label style="display:flex;gap:8px;align-items:center;margin-top:8px"><input type="checkbox" data-ambf="newFloor"${a.newFloor?' checked':''} style="width:20px;min-height:20px"> Poser un nouveau revêtement de sol (compté dans le coût)</label>
    ${a.newFloor?$h`<label class="f" style="margin-top:6px">Revêtement<select data-ambf="solMat">${Object.entries(SOL_MAT).map(([k,v])=>$h`<option value="${k}"${k===a.solMat?' selected':''}>${esc(v.n)}</option>`).join('')}</select></label>`:''}
    <label class="f" style="margin-top:8px">Disposition des meubles<select data-ambf="scen">${r.scens.map(x=>$h`<option value="${esc(x.id)}"${x.id===(a.scen||r.scen)?' selected':''}>${esc(x.name)}</option>`).join('')}</select></label>
    <p class="small" style="margin:6px 0 0">Luminaires : ${esc(ambLampTxt(a))}. <label style="display:inline-flex;gap:6px;align-items:center"><input type="checkbox" data-ambf="buyLamps"${a.buyLamps?' checked':''} style="width:18px;min-height:18px"> à acheter</label></p>
    <div class="bar" style="margin-top:10px"><button class="pri" data-amb="apply">Voir dans la pièce</button><button data-amb="refresh">Reprendre l'état de la pièce</button><button data-amb="dup"${A.length>=AMB_MAX?' disabled':''}>Dupliquer</button><button class="danger" data-amb="del">Supprimer</button></div>
    <p class="note">« Voir dans la pièce » applique cette ambiance (murs, sol 3D, luminaires, disposition) et se défait d'un appui. « Reprendre l'état de la pièce » enregistre ce que tu as réglé dans les onglets Pièce et 3D.</p></div>`}
  el.innerHTML=$h`<div class="head" style="margin:0 0 8px"><h3 style="margin:0">Ambiances de ${esc(r.name)}</h3><button class="ghost" data-amb="cmp"${A.length<2?' disabled':''}>Comparer côte à côte</button></div>
  <p class="lead">Garde plusieurs variantes (couleurs, sol, meubles, éclairage) et compare leur coût total${B?$h` face à ton budget de ${fmt(B)} €`:''}.</p>
  <div class="chips">${A.map(x=>{const t=ambCost(r,x).t;return $h`<button class="chip ${x.id===AMBSEL?'on':''}" data-ambsel="${esc(x.id)}" aria-pressed="${x.id===AMBSEL}">${esc(x.name)} · ${fmt(t)} €</button>`}).join('')}<button class="chip" data-amb="new"${A.length>=AMB_MAX?' disabled':''}>＋ Nouvelle depuis la pièce</button></div>
  ${a?$h`<div style="max-width:260px;margin-top:10px">${ambMini(r,a)}</div>`:$h`<p class="small" style="margin-top:10px">Aucune ambiance pour l'instant : règle la pièce (couleurs, sol, lampes) puis enregistre-la, change ce que tu veux, et enregistre une deuxième ambiance.</p>`}${ed}`}
function ambCompare(){const r=room(),A=ambsOf(r),B=+S.profile.budget||0;AMBCMP=AMBCMP.filter(id=>A.some(x=>x.id===id));
  if(!AMBCMP.length)AMBCMP=[AMBSEL,...A.map(x=>x.id).filter(id=>id!==AMBSEL)].slice(0,AMB_CMP);
  const sel=A.filter(x=>AMBCMP.includes(x.id)),C=new Map(sel.map(x=>[x.id,ambCost(r,x)]));
  let sum='';if(sel.length>1){const o=[...sel].sort((p,q)=>C.get(p.id).t-C.get(q.id).t),lo=o[0],hi=o[o.length-1],d=C.get(hi.id).t-C.get(lo.id).t,inc=sel.some(x=>C.get(x.id).miss),fit=B?sel.filter(x=>C.get(x.id).t<=B):sel;
    sum=$h`<div class="msg ${inc?'w':'k'}" style="margin:0 0 12px">${d?$h`<strong>« ${esc(lo.name)} »</strong> est la moins chère : ${fmt(d)} € de moins que « ${esc(hi.name)} ».`:$t('Même coût pour les ambiances comparées.')}${B?` ${fit.length===sel.length?$t('Toutes tiennent dans le budget.'):fit.length?$h`Dans le budget : ${fit.map(x=>$h`« ${esc(x.name)} »`).join(', ')}.`:$t('Aucune ne tient dans le budget.')}`:''}${inc?$t(' Attention, certains meubles n\'ont pas de prix : les totaux sont incomplets.'):''}</div>`}
  const pick=A.length>AMB_CMP?$h`<p class="small" style="margin:0 0 4px">Ambiances à comparer (${AMB_CMP} au maximum) :</p><div class="chips" style="margin-bottom:10px">${A.map(x=>$h`<button class="chip ${AMBCMP.includes(x.id)?'on':''}" data-ambcmptog="${esc(x.id)}" aria-pressed="${AMBCMP.includes(x.id)}">${esc(x.name)}</button>`).join('')}</div>`:'';
  const min=Math.min(...sel.map(x=>C.get(x.id).t));
  const line=(n,v,d)=>v?$h`<tr><td>${n}${d?$h`<div class="small">${d}</div>`:''}</td><td style="text-align:right;white-space:nowrap">${fmt(v)} €</td></tr>`:'';
  modal($h`<h3>Comparer les ambiances de « ${esc(r.name)} »</h3>${pick}${sum}<div class="cmp">${sel.map(x=>{const c=C.get(x.id),over=B&&c.t>B,pb=B?Math.min(100,c.t/Math.max(B,c.t)*100):0,cols=[...new Set(ambCols(r,x))];
    return $h`<div>${ambMini(r,x)}<h3 style="margin:8px 0 2px">${esc(x.name)}</h3>
    <p class="small" style="margin:0 0 6px">${cols.map(h=>$h`<span class="wchip"><i style="background:${esc(h)}"></i>${esc(cname(h))}</span>`).join(' ')}<br>${esc(FLOORS[x.floor||floorOf(r)])} · murs ${esc(WALLF[x.wallFin].toLowerCase())}<br>Meubles : ${esc(c.sc.name)} (${c.furn.keep} gardé${c.furn.keep>1?'s':''})<br>${esc(ambLampTxt(x))}</p>
    <div class="cost"><div class="small">Coût total${c.miss?$t(' (incomplet)'):''}</div><div class="big" style="color:var(--${over?'warn':'ink'})">${fmt(c.t)} €</div>
    ${sel.length>1?$h`<div class="small">${c.t===min?$t('Le moins cher'):$h`+ ${fmt(c.t-min)} € face à la moins chère`}</div>`:''}
    ${B?$h`<div class="small" style="color:var(--${over?'warn':'ok'})">${over?$h`Dépasse le budget de ${fmt(c.t-B)} €`:$h`Reste ${fmt(B-c.t)} € sur ${fmt(B)} €`}</div><div class="meter" role="img" aria-label="Coût ${fmt(c.t)} €, budget ${fmt(B)} €" style="margin:6px 0"><i style="width:${pb}%;background:var(--${over?'warn':'acc'})"></i></div>`:$h`<div class="small">Pas de budget renseigné (onglet Style).</div>`}</div>
    <table class="small" style="width:100%;margin:6px 0"><tbody>${line($t('Peinture'),c.cP,c.paint?$h`${fmt1(c.paint.tot.need)} L, ${fmtM2(c.paint.tot.a)}`:'')}${line($t('Sol'),c.cS,c.sol?esc(c.sol.M.n):'')}${line($t('Meubles'),c.cF,c.furn.miss?$h`${c.furn.miss} sans prix`:'')}${line($t('Luminaires'),c.cL,c.lamps.length?$h`${c.lamps.length} à acheter`:'')}${line($t('Autres'),c.cX,'')}${c.t?'':$h`<tr><td class="small">Rien à acheter : pièce inchangée.</td><td></td></tr>`}</tbody></table>
    <button data-ambapply="${esc(x.id)}" data-close>Voir dans la pièce</button></div>`}).join('')}</div><p class="small">Peinture et sol calculés avec tes réglages (onglets Peinture et Revêtement de sol), meubles d'après la liste de courses ou le catalogue, luminaires à un prix indicatif. À vérifier en magasin.</p><div class="bar"><button data-close>Fermer</button></div>`,true)}
function ambApply(r,a){const old=JSON.parse(JSON.stringify({paint:r.paint,floor:r.floor,wallFin:r.wallFin,lamps:r.lamps,scen:r.scen,solMat:solState(r).mat}));
  r.paint=cleanPaint(JSON.parse(JSON.stringify(a.paint)),r.walls.length);r.floor=a.floor||floorOf(r);r.wallFin=a.wallFin;r.lamps=cleanLamps(JSON.parse(JSON.stringify(a.lamps)));
  if(r.scens.some(x=>x.id===a.scen))r.scen=a.scen;if(a.newFloor)solState(r).mat=a.solMat;migrateRoom(r);S.sel=null;save();all();
  toast($h`Ambiance « ${a.name} » affichée`,()=>{Object.assign(r,{paint:cleanPaint(old.paint,r.walls.length),floor:old.floor,wallFin:old.wallFin,lamps:cleanLamps(old.lamps),scen:old.scen});solState(r).mat=old.solMat;migrateRoom(r);save();all()})}
document.addEventListener('click',e=>{const b=e.target.closest&&e.target.closest('[data-amb],[data-ambsel],[data-ambpal],[data-ambapply],[data-ambcmptog]');if(!b||!S)return;
  const r=room(),A=ambsOf(r),a=A.find(x=>x.id===AMBSEL),d=b.dataset;
  if(d.ambsel){AMBSEL=d.ambsel;renderAmb();return}
  if(d.ambpal&&a){a.paint={all:d.ambpal,walls:a.paint.walls.map(h=>h)};save();renderAmb();return}
  if(d.ambcmptog){const k=AMBCMP.indexOf(d.ambcmptog);if(k>=0){if(AMBCMP.length>1)AMBCMP.splice(k,1);else toast($t('Garde au moins une ambiance.'))}else if(AMBCMP.length>=AMB_CMP)toast($h`${AMB_CMP} ambiances au maximum : retires-en une d'abord.`);else AMBCMP.push(d.ambcmptog);ambCompare();return}
  if(d.ambapply){const x=A.find(o=>o.id===d.ambapply);if(x){AMBSEL=x.id;ambApply(r,x)}return}
  switch(d.amb){
    case'new':{if(A.length>=AMB_MAX)return;const x=ambSnap(r,$h`Ambiance ${A.length+1}`);A.push(x);AMBSEL=x.id;save();renderAmb();toast($h`« ${x.name} » enregistrée depuis la pièce : modifie-la ci-dessous.`,()=>{A.splice(A.indexOf(x),1);save();renderAmb()});return}
    case'dup':{if(!a||A.length>=AMB_MAX)return;const x={...JSON.parse(JSON.stringify(a)),id:uid(),name:$h`${a.name} (copie)`.slice(0,60)};A.push(x);AMBSEL=x.id;save();renderAmb();return}
    case'del':{if(!a)return;const i=A.indexOf(a);A.splice(i,1);AMBSEL='';save();renderAmb();toast($h`« ${a.name} » supprimée`,()=>{A.splice(i,0,a);AMBSEL=a.id;save();renderAmb()});return}
    case'refresh':{if(!a)return;const s=ambSnap(r,a.name),old={...a};Object.assign(a,{paint:s.paint,floor:s.floor,wallFin:s.wallFin,lamps:s.lamps});save();renderAmb();toast($t('Ambiance mise à jour d\'après la pièce'),()=>{Object.assign(a,old);save();renderAmb()});return}
    case'apply':{if(a)ambApply(r,a);return}
    case'cmp':{AMBCMP=[];ambCompare();return}}});
document.addEventListener('change',e=>{const t=e.target;if(!t.matches||!t.matches('[data-ambf]')||!S)return;const r=room(),a=ambsOf(r).find(x=>x.id===AMBSEL);if(!a)return;const k=t.dataset.ambf,n=r.walls.length;
  if(k==='name')a.name=t.value.trim().slice(0,60)||$t('Ambiance');
  else if(k==='extra')a.extra=ambNum(t.value,0,100000);
  else if(k==='wall'){a.paint={all:t.value.toLowerCase(),walls:a.paint.walls.map(h=>h)}}
  else if(k==='accwall'){const w=a.paint.walls.slice();while(w.length<n)w.push('');for(let i=0;i<w.length;i++)w[i]='';if(t.value!==''){w[+t.value]=(a.paint.walls.find(h=>h)||'#a3b1a0')}a.paint={all:a.paint.all,walls:w}}
  else if(k==='acc'){const w=a.paint.walls.map(h=>h?t.value.toLowerCase():'');a.paint={all:a.paint.all,walls:w}}
  else if(k==='newFloor'||k==='buyLamps')a[k]=t.checked;
  else if(k==='scen'||k==='solMat'||k==='floor'||k==='wallFin')a[k]=t.value;
  a.paint=cleanPaint(a.paint,n);save();renderAmb()});
Object.assign(window.__deco||(window.__deco={}),{amb:{cost:ambCost,apply:ambApply,snap:ambSnap,list:()=>ambsOf(room()),clean:cleanAmb}});
/* ---------- Onglet Plan : cinq entrées et recherche d'outil ----------
   Le plan reste en haut ; les cartes d'outils sont rangées par entrée (attribut data-ps dans index.html) et une seule
   entrée s'affiche à la fois. La recherche mène à n'importe quel outil de l'app, quel que soit son onglet. */
const PSEC={mesurer:'Mesurer',meubler:'Meubler',verifier:'Vérifier',eclairer:'Éclairer',travaux:'Travaux'};
const psec=()=>PSEC[S.psec]?S.psec:'mesurer';
// [nom, mots-clés, onglet, carte]
const TOOLS=[
  ['Dimensions de la pièce','longueur largeur hauteur plafond type nom','piece','roomCard'],
  ['Murs','mètre ruban scanner caméra angle équerre diagonale photo mesurer','piece','wallCard'],
  ['Sous-pentes et escalier','comble mansarde pente rampant marche hauteur','piece','penteCard'],
  ['Portes, fenêtres et prises','prise porte fenêtre radiateur ouverture allège','piece','openCard'],
  ['Meubles de la pièce','lit canapé armoire table ajouter placer détecter','piece','itemCard'],
  ['Scénarios d\'aménagement','variante comparer copie','piece','scenCard'],
  ['Ce meuble va-t-il rentrer ?','tester achat dimensions passe porte','piece','fitCard'],
  ['Réagencer l\'existant','déplacer déménager petit budget avant après','piece','reagCard'],
  ['Studio, cloisons et zones','cloison verrière rideau jour nuit convertible 2 en 1','piece','studioCard'],
  ['Plan existant en fond','importer image calquer tracer notaire agence architecte','piece','fondCard'],
  ['Papier peint','rouleau lé raccord motif mur','piece','paperCard'],
  ['Tableaux et étagères','cadre accrocher mur galerie','piece','artCard'],
  ['Contrôles du plan','passage circulation blocage gêne vérifier','piece','checkCard'],
  ['Analyse de l\'espace','rangement place perdue optimiser','piece','spaceCard'],
  ['Plan d\'éclairage','lampe lumière spot suspension lux ampoule','piece','lightCard'],
  ['Orientation et soleil','nord exposition ensoleillement','piece','sunCard'],
  ['Plan technique','électricité prise interrupteur plomberie eau tableau','piece','techCard'],
  ['Peinture','litres pots murs plafond couleur','courses','peintCard'],
  ['Revêtement de sol','parquet carrelage moquette plinthe','courses','solCard'],
  ['Chantier et planning','calendrier artisan étapes check-list travaux','courses','chantierCard'],
  ['Liste de courses','achat produit lien magasin prix','courses','shopCard'],
  ['Budget','dépense enveloppe total','courses','bgCard'],
  ['Goûts et style','quiz scandinave japandi matières','gouts','styleCard'],
  ['Palette de couleurs','teinte nuancier','gouts','colorCard'],
  ['Catalogue de meubles','inventaire garder vendre','gouts','invCard'],
  ['Photos de la pièce','image appareil vider retoucher','photos','photoGrid'],
  ['Images par l\'IA','rendu gemini openai clé générer','rendu','iaCard'],
  ['Galerie de rendus','favori avant après retoucher zone fidélité contours vrais meubles','rendu','galCard'],
  ['IA et confidentialité','réglage données vie privée visage activer éteindre accord','donnees','aiCard'],
  ['Sauvegarde','exporter importer restaurer données','donnees','dataCard']];
const plainTxt=s=>String(s).normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase();
let TOOLQ='';
function findTools(q){const w=plainTxt(q).split(/[^a-z0-9]+/).filter(x=>x.length>1);if(!w.length)return[];
  return TOOLS.map((t,i)=>{const n=plainTxt($t(t[0])+' '+t[0]),k=plainTxt(t[1]+' '+$t(t[1]));let s=0;
    for(const x of w){const inN=n.split(/[^a-z0-9]+/).some(y=>y.startsWith(x)),inK=k.split(/[^a-z0-9]+/).some(y=>y.startsWith(x));if(!inN&&!inK)return null;s+=inN?3:1}return{i,s}}).filter(Boolean).sort((a,b)=>b.s-a.s||a.i-b.i).slice(0,6).map(x=>x.i)}
function toolWhere(t){const el=document.getElementById(t[3]),k=el&&el.dataset.ps;return k?$h`Plan · ${$t(PSEC[k])}`:$t({piece:'Plan',gouts:'Style',photos:'Style',rendu:'Rendus',courses:'Projet',donnees:'Projet'}[t[2]])}
function toolResults(){const el=$('#toolRes');if(!el)return;const L0=findTools(TOOLQ);el.innerHTML=L0.map(i=>$h`<button data-tool="${i}"><span>${$t(TOOLS[i][0])}</span><small>${toolWhere(TOOLS[i])}</small></button>`).join('')||(TOOLQ.trim().length>1?$h`<p class="small">Aucun outil ne correspond.</p>`:'')}
function showPsec(){const k=psec();$$('#planNav [data-psec]').forEach(b=>{const on=b.dataset.psec===k;b.classList.toggle('on',on);b.setAttribute('aria-pressed',on)});$$('.card[data-ps]').forEach(c=>c.classList.toggle('psoff',c.dataset.ps!==k))}
function setPsec(k){if(!PSEC[k])return;S.psec=k;showPsec();save()}
function renderPlanNav(){const el=$('#planNav');if(!el)return;
  el.innerHTML=$h`<div class="seg" role="group" aria-label="Outils du plan">${Object.entries(PSEC).map(([k,t])=>$h`<button data-psec="${k}">${$t(t)}</button>`).join('')}</div>
  <input type="search" id="toolQ" value="${esc(TOOLQ)}" placeholder="Chercher un outil : prise, peinture…" aria-label="Chercher un outil" autocomplete="off"><div class="toolres" id="toolRes" aria-live="polite"></div>`;
  $('#workCard').innerHTML=$h`<h3>Quantités et chantier</h3><p class="lead">Ces outils partent des cotes du plan et se trouvent dans l'onglet Projet.</p><div class="bar">${['peintCard','solCard','chantierCard'].map(c=>{const i=TOOLS.findIndex(t=>t[3]===c);return $h`<button data-tool="${i}">${$t(TOOLS[i][0])}</button>`}).join('')}</div>`;
  toolResults();showPsec()}
function openCard(tab,id){const el=document.getElementById(id);if(!el)return;if(S.tab!==tab)go(tab);if(el.dataset.ps)setPsec(el.dataset.ps);requestAnimationFrame(()=>el.scrollIntoView({behavior:'smooth',block:'start'}))}
function renderCheckSum(){const el=$('#checkSum');if(!el||S.view==='apt')return;const r=room(),iss=evaluate(r),ne=iss.filter(i=>i.lv==='e').length,nw=iss.length-ne,g=gap(r)>2;
  el.innerHTML=$h`<button class="iss ${ne||g?'e':nw?'w':'k'}" data-psec="verifier" data-pscroll><span>${g?$t('Le contour ne se referme pas. '):''}${iss.length?$h`${ne} blocage${ne>1?'s':''}, ${nw} gêne${nw>1?'s':''} : voir les contrôles`:$t('Aucun problème d\'agencement repéré.')}</span></button>`}
{const _dp=drawPlan;drawPlan=function(){_dp.apply(this,arguments);renderCheckSum()};const _al=all;all=function(){_al.apply(this,arguments);renderPlanNav()}}
document.addEventListener('input',e=>{if(e.target.id==='toolQ'){TOOLQ=e.target.value;toolResults()}});
document.addEventListener('click',e=>{const b=e.target.closest&&e.target.closest('[data-psec],[data-tool]');if(!b||!S)return;
  if(b.dataset.psec){setPsec(b.dataset.psec);if('pscroll' in b.dataset)$('#checkCard').scrollIntoView({behavior:'smooth',block:'start'});return}
  const t=TOOLS[+b.dataset.tool];if(!t)return;TOOLQ='';const q=$('#toolQ');if(q)q.value='';toolResults();openCard(t[2],t[3])});

/* ---------- Démarrage guidé ----------
   Quatre étapes au premier lancement : mesurer, placer trois meubles, choisir un style, voir une première image.
   On peut le passer, puis le relancer depuis Projet › Données. L'image par l'IA reste facultative et garde sa confirmation. */
const GFURN={Chambre:[['Lit',140,200,45],['Armoire',120,60,200],['Commode',100,45,80],['Table de chevet',45,40,50],['Bureau',120,60,75],['Fauteuil',75,80,85]],
  Salon:[['Canapé',200,90,85],['Table basse',100,60,40],['Meuble TV',140,40,50],['Bibliothèque',80,30,200],['Fauteuil',75,80,85],['Buffet',160,45,80]],
  'Salle à manger':[['Table à manger',160,90,75],['Buffet',160,45,80],['Bibliothèque',80,30,200],['Fauteuil',75,80,85]],
  Bureau:[['Bureau',140,70,75],['Bibliothèque',80,30,200],['Caisson à tiroirs',42,58,55],['Fauteuil',75,80,85]],
  Entrée:[['Meuble à chaussures',80,25,100],['Console',100,35,80],['Banc',100,35,45]]};
GFURN['Chambre d\'enfant']=GFURN.Chambre;GFURN['Séjour']=GFURN.Salon;
const gFurn=t=>GFURN[t]||[...GFURN.Chambre.slice(0,3),...GFURN.Salon.slice(0,3)];
let GD=null;
async function guideLoad(first){let v=null;try{v=await kvGet('guide')}catch(e){}if(first&&v!=='ok'){v='todo';kvSet('guide',v)}if(v==='todo')GD=guideNew()}
const guideNew=()=>({step:0,type:'Chambre',l:380,w:320,h:250,door:'',furn:[],room:null,ids:[]});
function guideEnd(){GD=null;kvSet('guide','ok');renderGuide()}
function renderGuide(){const el=$('#guideCard');if(!el)return;el.hidden=!GD;if(!GD){el.innerHTML='';return}const G=GD,P=S.profile,n=G.step;
  const head=n?$h`<div class="gsteps" role="img" aria-label="Étape ${n} sur 4">${[1,2,3,4].map(k=>`<i class="${k<=n?'on':''}"></i>`).join('')}</div>`:'';
  const nav=(next)=>$h`<div class="bar">${n>1?$h`<button data-gd="back">Retour</button>`:''}${next}<button class="ghost" data-gd="skip">Passer</button></div>`;
  const body=[()=>$h`<h2>Bienvenue</h2><p class="lead">Quatre étapes, environ deux minutes : mesurer ta pièce, placer trois meubles, choisir un style, voir une première image. Tout reste sur ce téléphone.</p>${nav($h`<button class="pri" data-gd="next">Commencer</button>`)}`,
    ()=>$h`<h2>1. Mesure ta pièce</h2><p class="lead">De mur à mur, en centimètres. Si elle n'est pas rectangulaire, donne ses plus grandes cotes : tu ajusteras les murs ensuite.</p>
      <label class="f">Type de pièce<select data-gdf="type">${RTYPES.map(t=>$h`<option value="${esc(t)}"${t===G.type?' selected':''}>${esc(t)}</option>`).join('')}</select></label>
      <div class="row3">${[['l',$t('Longueur')],['w',$t('Largeur')],['h',$t('Hauteur')]].map(([k,t])=>$h`<label class="f">${t}<input type="number" inputmode="decimal" min="50" max="2000" data-gdf="${k}" value="${esc(G[k])}"></label>`).join('')}</div>
      <label class="f">La porte est sur<select data-gdf="door"><option value="">je l'ajouterai plus tard</option>${[[0,$t('une longueur')],[1,$t('une largeur')]].map(([k,t])=>$h`<option value="${k}"${String(k)===G.door?' selected':''}>${t}</option>`).join('')}</select></label>${nav($h`<button class="pri" data-gd="next">Créer la pièce</button>`)}`,
    ()=>$h`<h2>2. Place trois meubles</h2><p class="lead">Choisis-en jusqu'à trois : l'app leur trouve une place le long des murs. Tailles courantes, à corriger ensuite.</p><div class="chips">${gFurn(G.type).map((f,i)=>$h`<button class="chip${G.furn.includes(i)?' on':''}" data-gdfurn="${i}" aria-pressed="${G.furn.includes(i)}">${esc($t(f[0]))} · ${f[1]} × ${f[2]}</button>`).join('')}</div>${nav($h`<button class="pri" data-gd="next">Placer</button>`)}`,
    ()=>$h`<h2>3. Choisis un style</h2><p class="lead">Un ou plusieurs. Il servira pour les couleurs et les images.</p><div class="chips">${STYLES.map(s=>$h`<button class="chip${P.liked.includes(s)?' on':''}" data-gdstyle="${esc(s)}" aria-pressed="${P.liked.includes(s)}">${esc(s)}</button>`).join('')}</div>
      <h3 style="margin-top:14px">Couleurs</h3><div class="chips">${PRESETS.map((p,i)=>$h`<button class="chip wchip${JSON.stringify(p[1])===JSON.stringify(P.palette)?' on':''}" data-gdpal="${i}">${p[1].map(c=>`<i style="background:${c}"></i>`).join('')} ${esc(p[0])}</button>`).join('')}</div>${nav($h`<button class="pri" data-gd="next">Suivant</button>`)}`,
    ()=>$h`<h2>4. Ta première image</h2><p class="lead">La vue 3D est calculée sur ce téléphone, gratuitement. L'image par l'IA est facultative : il faut une clé, elle est payante, et rien ne part sans ta confirmation.</p><div class="bar"><button class="pri" data-gd="3d">Voir ma pièce en 3D</button><button data-gd="ia">Préparer une image par l'IA</button></div><div class="bar"><button data-gd="back">Retour</button><button class="ghost" data-gd="end">Terminer</button></div>`][n];
  el.innerHTML=head+body()}
function guideRoom(){const G=GD,ok=v=>+v>=50&&+v<=2000;if(!ok(G.l)||!ok(G.w)||!(+G.h>=150&&+G.h<=1000)){toast($t('Vérifie les cotes : murs de 50 à 2000 cm, hauteur de 150 à 1000 cm.'));return false}
  let r=S.rooms.find(x=>x.id===G.room);const door=G.door===''?[]:[{id:uid(),type:'porte',wall:+G.door===0?2:1,offset:20,width:83,height:204,sill:0}];
  if(!r){r={id:uid(),name:G.type,type:G.type,height:+G.h,diag:'',walls:rect(+G.l,+G.w),ops:door,items:[],photo:null,extra:''};
    if(S.demo){pushHist($t('Avant le démarrage guidé'));S={...S,demo:false,cur:r.id,sel:null,inv:[],rooms:[r],apt:{wall:10,pos:{},links:[]},profile:{...S.profile,liked:[],disliked:[],palette:[],mats:[],avoid:'',notes:''}}}
    else{S.rooms.push(r);S.cur=r.id;S.sel=null}
    G.room=r.id;migrateRoom(r)}
  else{r.type=G.type;r.height=+G.h;r.walls=rect(+G.l,+G.w);r.ops=[...r.ops.filter(o=>o.id!==G.op),...door]}
  G.op=door[0]&&door[0].id;S.view='2d';$$('[data-view]').forEach(x=>x.classList.toggle('on',x.dataset.view==='2d'));show2D();save();all();return true}
function guidePlace(){const G=GD,r=room();r.items.splice(0,r.items.length,...r.items.filter(i=>!G.ids.includes(i.id)));G.ids=[];let miss=0;
  [...G.furn].map(i=>gFurn(G.type)[i]).sort((a,b)=>b[1]*b[2]-a[1]*a[2]).forEach(([name,w,d,h])=>{const it={id:uid(),inv:null,name,w,d,h,x:0,y:0,rot:0},c=candidates(r,it,r.items).top[0];
    if(c&&!c.e)Object.assign(it,{x:c.x,y:c.y,rot:c.rot});else{const b=bbox(r);it.x=Math.round((b.X0+b.X1)/2);it.y=Math.round((b.Y0+b.Y1)/2);miss++}r.items.push(it);G.ids.push(it.id)});
  save();all();if(miss)toast($h`${miss} meuble${miss>1?'s':''} sans place libre : posé${miss>1?'s':''} au centre, à déplacer.`)}
{const _al=all;all=function(){_al.apply(this,arguments);renderGuide()};
 const _rd=renderData;renderData=function(){_rd.apply(this,arguments);const c=$('#dataCard');if(c)c.insertAdjacentHTML('beforeend',$h`<h3 style="margin-top:16px">Prise en main</h3><div class="bar"><button data-gd="start">Relancer le démarrage guidé</button></div><p class="note">Il crée une nouvelle pièce : tes pièces actuelles ne changent pas.</p>`)}}
document.addEventListener('change',e=>{const t=e.target;if(GD&&t.dataset&&t.dataset.gdf){GD[t.dataset.gdf]=t.value;if(t.dataset.gdf==='type')GD.furn=[]}});
document.addEventListener('click',e=>{const b=e.target.closest&&e.target.closest('[data-gd],[data-gdfurn],[data-gdstyle],[data-gdpal]');if(!b||!S)return;const d=b.dataset,P=S.profile;
  if(d.gd==='start'){GD={...guideNew(),step:1};go('piece');renderGuide();return}if(!GD)return;
  if(d.gdfurn!=null){const i=+d.gdfurn;if(GD.furn.includes(i))GD.furn=GD.furn.filter(x=>x!==i);else if(GD.furn.length>=3)return toast($t('Trois meubles suffisent pour commencer : retires-en un d\'abord.'));else GD.furn.push(i);renderGuide();return}
  if(d.gdstyle){P.disliked=P.disliked.filter(x=>x!==d.gdstyle);P.liked=P.liked.includes(d.gdstyle)?P.liked.filter(x=>x!==d.gdstyle):[...P.liked,d.gdstyle];save();renderStyles();renderGuide();return}
  if(d.gdpal!=null){P.palette=[...PRESETS[+d.gdpal][1]];save();renderColors();renderGuide();return}
  if(d.gd==='skip'){const s=GD.step;guideEnd();toast(s?$t('Démarrage guidé arrêté : relance-le depuis Projet › Données.'):$t('Tu peux le relancer depuis Projet › Données.'));return}
  if(d.gd==='back'){GD.step--;renderGuide();return}
  if(d.gd==='end'){guideEnd();return}
  if(d.gd==='3d'){guideEnd();S.view='3d';$$('[data-view]').forEach(x=>x.classList.toggle('on',x.dataset.view==='3d'));show3D();save();$('#sheet').scrollIntoView({behavior:'smooth',block:'center'});return}
  if(d.gd==='ia'){guideEnd();S.mode='plan3d';save();go('rendu');$('#iaCard').scrollIntoView({block:'start'});return}
  if(d.gd==='next'){if(GD.step===1&&!guideRoom())return;if(GD.step===2)guidePlace();GD.step++;renderGuide();$('#guideCard').scrollIntoView({block:'start'})}});

/* ---------- Images IA ciblées : retoucher une zone, vider la pièce ----------
   Une seule image par envoi, comptée dans le plafond de dépense, et toujours après une confirmation qui dit ce qui part.
   L'image est présentée au fournisseur dans un cadre de proportions connues, pour pouvoir recaler sa réponse au pixel près. */
const FRAMES={'3:2':[3/2,'1536x1024'],'1:1':[1,'1024x1024'],'2:3':[2/3,'1024x1536']};
// Plus petit cadre contenant la zone [x0,y0,x1,y1] ; il ne déborde de l'image que si aucune proportion n'y tient.
function frameFor(box,W,H){let best=null;const[x0,y0,x1,y1]=box,bw=x1-x0,bh=y1-y0;
  for(const[k,[ar]]of Object.entries(FRAMES)){const w=Math.max(bw,bh*ar),h=w/ar,over=Math.max(0,w-W)*h+Math.max(0,h-H)*w,cost=over*10+w*h;
    const pos=(c,s,M)=>s>=M?(M-s)/2:Math.max(0,Math.min(M-s,c-s/2));if(!best||cost<best.cost-1)best={k,cost,x:pos((x0+x1)/2,w,W),y:pos((y0+y1)/2,h,H),w,h}}
  return best}
function frameCanvas(img,f,side=1536){const k=Math.min(1,side/Math.max(f.w,f.h)),c=document.createElement('canvas');c.width=Math.round(f.w*k);c.height=Math.round(f.h*k);const x=c.getContext('2d');x.fillStyle='#808080';x.fillRect(0,0,c.width,c.height);x.imageSmoothingQuality='high';x.drawImage(img,-f.x*k,-f.y*k,img.naturalWidth*k,img.naturalHeight*k);return{c,k}}
const cvBlob=(c,t='image/jpeg',q=.92)=>new Promise((res,rej)=>c.toBlob(b=>b?res(b):rej(new Error('canvas')),t,q));
function aiCan(){if(!aiOn(GEM.provider))return $t('L\'IA est éteinte : active-la dans Projet › Données, carte « IA et confidentialité ».');if(!gemCurKey()){return $t('Il faut d\'abord enregistrer une clé dans l\'onglet Rendus, carte « Rendus IA dans l\'app ».')}if(GEMRUN)return $t('Une génération est déjà en cours.');
  if(BUD.on){const u=budUnit();if(u>BUD.cap-budSpent()-BUD_RES+1e-9)return budMsg(u)}return''}
const aiCost=()=>GEM.provider==='openai'?$h`jusqu'à ${usd(BUD_OAI)}`:$h`environ ${usd(gemImgUsd(GEM.model,GEM.size),3)}`;
async function aiOne(tk,frame,fn){const ctl=new AbortController();GEMRUN=ctl;renderIA();
  try{const o=GEM.provider==='openai'?await oaiOne(tk,0,ctl.signal,FRAMES[frame][1],fn):await gemOne(tk,0,ctl.signal,frame,fn);
    const m=gemMonth(),st=GEMST[m]||{n:0,usd:0};st.n++;st.usd=Math.round(((st.usd||0)+(gemPrice(curModel(),GEM.size)||0))*1000)/1000;GEMST[m]=st;kvSet('gemstats',GEMST);return await blobImg(o.img)}
  catch(e){throw e&&e.name==='AbortError'?new Error($t('Génération arrêtée.')):e}
  finally{GEMRUN=null;renderIA()}}
async function putImage(blob,o){const p={id:uid(),inv:null,blob,date:Date.now(),...o};await phPut(p);addPhotoMem(p);refreshImgs();return p}

/* Masque adouci : la zone entourée, un peu élargie, avec un bord fondu. Valeurs 0 à 1 sur une grille réduite. */
function softMask(strokes,W,H){const k=Math.min(1,640/Math.max(W,H)),w=Math.max(1,Math.round(W*k)),h=Math.max(1,Math.round(H*k)),g=Math.max(2,Math.round(Math.max(w,h)*.012)),c=document.createElement('canvas');c.width=w;c.height=h;
  const x=c.getContext('2d',{willReadFrequently:true});x.fillStyle=x.strokeStyle='#fff';x.lineJoin='round';x.lineWidth=4*g;strokes.forEach(s=>{x.beginPath();s.forEach(([a,b],i)=>i?x.lineTo(a*k,b*k):x.moveTo(a*k,b*k));x.closePath();x.fill();x.stroke()});
  const im=x.getImageData(0,0,w,h);let a=new Float32Array(w*h);for(let i=0;i<a.length;i++)a[i]=im.data[i*4+3]/255;
  const blur=(s,n,m,st,sm)=>{const o=new Float32Array(s.length);for(let j=0;j<m;j++){let sum=0;const at=i=>s[j*sm+Math.max(0,Math.min(n-1,i))*st];for(let i=-g;i<=g;i++)sum+=at(i);for(let i=0;i<n;i++){o[j*sm+i*st]=sum/(2*g+1);sum+=at(i+g+1)-at(i-g)}}return o};
  a=blur(blur(a,w,h,1,w),h,w,w,1);for(let i=0;i<a.length;i++){im.data[i*4]=im.data[i*4+1]=im.data[i*4+2]=255;im.data[i*4+3]=Math.round(a[i]*255)}x.putImageData(im,0,0);return{c,a,w,h,k}}
/* Recolle la réponse : hors de la zone, ce sont les pixels de l'image de départ. L'écart moyen de teinte mesuré autour de la zone est corrigé. */
function mergeZone(img,out,f,M){const W=img.naturalWidth,H=img.naturalHeight,cv=()=>{const c=document.createElement('canvas');c.width=W;c.height=H;return c},t=cv(),x=t.getContext('2d',{willReadFrequently:true});x.imageSmoothingQuality='high';x.drawImage(out,f.x,f.y,f.w,f.h);
  const s=document.createElement('canvas');s.width=M.w;s.height=M.h;const y=s.getContext('2d',{willReadFrequently:true});y.drawImage(img,0,0,M.w,M.h);const A=y.getImageData(0,0,M.w,M.h).data;y.clearRect(0,0,M.w,M.h);y.drawImage(t,0,0,M.w,M.h);const B=y.getImageData(0,0,M.w,M.h).data,D=[[],[],[]];
  for(let i=0;i<M.a.length;i++)if(M.a[i]===0&&B[i*4+3]===255)for(let q=0;q<3;q++)D[q].push(A[i*4+q]-B[i*4+q]);
  const off=D.map(d=>{if(d.length<50)return 0;d.sort((a,b)=>a-b);const m=d[d.length>>1];return Math.abs(m)>30?0:m});// écart trop grand : la réponse a changé tout le décor, on ne corrige pas
  if(off.some(Boolean)){const X=Math.max(0,Math.floor(f.x)),Y=Math.max(0,Math.floor(f.y)),im=x.getImageData(X,Y,Math.min(W-X,Math.ceil(f.w)),Math.min(H-Y,Math.ceil(f.h)));for(let i=0;i<im.data.length;i+=4)for(let q=0;q<3;q++)im.data[i+q]+=off[q];x.putImageData(im,X,Y)}
  x.globalCompositeOperation='destination-in';x.drawImage(M.c,0,0,W,H);const o=cv(),z=o.getContext('2d');z.drawImage(img,0,0);z.drawImage(t,0,0);return o}

/* Écran plein cadre : une image, des tracés ou des points, un panneau en bas. ZN.kind choisit l'outil. */
let ZN=null;const ZNK={};
async function znOpen(id,kindK,extra){const p=PH.get(id);if(!p)return toast($t('Image introuvable.'));let img;try{img=await blobImg(p.blob)}catch(e){return toast($t('Photo illisible.'))}
  ZN={id,p,img,kind:kindK,strokes:[],pts:[],cur:null,busy:false,z:{s:1,x:0,y:0},ptr:new Map(),pin:null,...extra};$('#modal').style.display='none';$('#zn').hidden=false;document.body.style.overflow='hidden';znPanel();znDraw()}
function znClose(){if(!ZN)return;if(ZN.busy&&GEMRUN)GEMRUN.abort();ZN=null;$('#zn').hidden=true;document.body.style.overflow=''}
function znView(){const w=$('#znWrap'),W=w.clientWidth,H=w.clientHeight,im=ZN.img,z=ZN.z,s=Math.min(W/im.naturalWidth,H/im.naturalHeight)*z.s;return{W,H,s,ox:(W-im.naturalWidth*s)/2+z.x,oy:(H-im.naturalHeight*s)/2+z.y}}
function znDraw(){if(!ZN)return;const V0=znView(),c=$('#znCv'),dpr=devicePixelRatio||1;c.width=Math.round(V0.W*dpr);c.height=Math.round(V0.H*dpr);const x=c.getContext('2d');x.setTransform(dpr,0,0,dpr,0,0);x.drawImage(ZN.img,V0.ox,V0.oy,ZN.img.naturalWidth*V0.s,ZN.img.naturalHeight*V0.s);ZNK[ZN.kind].draw(x,([a,b])=>[V0.ox+a*V0.s,V0.oy+b*V0.s],V0)}
function znPanel(){if(!ZN)return;const K=ZNK[ZN.kind];$('#znTitle').textContent=K.title();$('#znTxt').textContent=K.text();$('#znPanel').innerHTML=K.panel()}
const znPt=e=>{const V0=znView(),b=$('#znWrap').getBoundingClientRect(),im=ZN.img;return[Math.max(0,Math.min(im.naturalWidth,(e.clientX-b.left-V0.ox)/V0.s)),Math.max(0,Math.min(im.naturalHeight,(e.clientY-b.top-V0.oy)/V0.s))]};
// Un doigt : l'outil. Deux doigts : zoom et déplacement (le geste en cours de l'outil est abandonné).
$('#znWrap').addEventListener('pointerdown',e=>{if(!ZN||ZN.busy)return;const b=$('#znWrap').getBoundingClientRect(),q=[e.clientX-b.left,e.clientY-b.top];ZN.ptr.set(e.pointerId,q);try{$('#znWrap').setPointerCapture(e.pointerId)}catch(_){}const K=ZNK[ZN.kind];
  if(ZN.ptr.size===2){if(ZN.pid!=null){ZN.pid=null;if(K.up)K.up(false)}const[a,c]=[...ZN.ptr.values()],V0=znView(),m=[(a[0]+c[0])/2,(a[1]+c[1])/2];ZN.pin={d:Math.hypot(a[0]-c[0],a[1]-c[1])||1,s:ZN.z.s,p:[(m[0]-V0.ox)/V0.s,(m[1]-V0.oy)/V0.s]};znDraw();return}
  if(ZN.ptr.size>2||ZN.pin)return;ZN.pid=e.pointerId;K.down(znPt(e),e);znDraw()});
$('#znWrap').addEventListener('pointermove',e=>{if(!ZN||!ZN.ptr.has(e.pointerId))return;const b=$('#znWrap').getBoundingClientRect();ZN.ptr.set(e.pointerId,[e.clientX-b.left,e.clientY-b.top]);
  if(ZN.pin&&ZN.ptr.size>=2){const[a,c]=[...ZN.ptr.values()],z=ZN.z;z.s=Math.max(1,Math.min(10,ZN.pin.s*Math.hypot(a[0]-c[0],a[1]-c[1])/ZN.pin.d));znPin([(a[0]+c[0])/2,(a[1]+c[1])/2],ZN.pin.p);znDraw();return}
  if(e.pointerId!==ZN.pid)return;const K=ZNK[ZN.kind];if(K.move){K.move(znPt(e),e);znDraw()}});
['pointerup','pointercancel'].forEach(t=>$('#znWrap').addEventListener(t,e=>{if(!ZN)return;ZN.ptr.delete(e.pointerId);if(ZN.pin){if(!ZN.ptr.size)ZN.pin=null;return}if(e.pointerId!==ZN.pid)return;ZN.pid=null;const K=ZNK[ZN.kind];if(K.up)K.up(t==='pointerup');znPanel();znDraw()}));
// Place le point p de l'image sous le point m de l'écran, sans laisser l'image sortir du cadre.
function znPin(m,p){const z=ZN.z;z.x=z.y=0;const V0=znView(),iw=ZN.img.naturalWidth*V0.s,ih=ZN.img.naturalHeight*V0.s,lim=(v,a)=>Math.max(-a,Math.min(a,v));z.x=lim(m[0]-p[0]*V0.s-V0.ox,Math.max(0,(iw-V0.W)/2)+40);z.y=lim(m[1]-p[1]*V0.s-V0.oy,Math.max(0,(ih-V0.H)/2)+40);if(z.s===1)z.x=z.y=0}
$('#znWrap').addEventListener('wheel',e=>{if(!ZN||ZN.busy)return;e.preventDefault();const b=$('#znWrap').getBoundingClientRect(),m=[e.clientX-b.left,e.clientY-b.top],V0=znView(),p=[(m[0]-V0.ox)/V0.s,(m[1]-V0.oy)/V0.s];ZN.z.s=Math.max(1,Math.min(10,ZN.z.s*Math.exp(-e.deltaY*.0015)));znPin(m,p);znDraw()},{passive:false});
new ResizeObserver(()=>{if(ZN)znDraw()}).observe($('#znWrap'));
addEventListener('keydown',e=>{if(ZN&&e.key==='Escape')znClose()});
$('#zn').addEventListener('click',e=>{const b=e.target.closest('button');if(!b||!ZN)return;if('znclose' in b.dataset)return znClose();const K=ZNK[ZN.kind];if(K.click)K.click(b.dataset,b)});
$('#zn').addEventListener('input',e=>{if(ZN&&ZNK[ZN.kind].input)ZNK[ZN.kind].input(e.target)});
$('#zn').addEventListener('change',e=>{if(ZN&&ZNK[ZN.kind].change)ZNK[ZN.kind].change(e.target)});
const znFrame=()=>{const im=ZN.img,W=im.naturalWidth,H=im.naturalHeight,P=ZN.strokes.flat(),xs=P.map(p=>p[0]),ys=P.map(p=>p[1]);let x0=Math.min(...xs),x1=Math.max(...xs),y0=Math.min(...ys),y1=Math.max(...ys);const m=Math.max(.35*Math.max(x1-x0,y1-y0),.08*Math.min(W,H)),mn=.4*Math.min(W,H)/2,cx=(x0+x1)/2,cy=(y0+y1)/2;
  x0=Math.max(0,Math.min(x0-m,cx-mn));y0=Math.max(0,Math.min(y0-m,cy-mn));x1=Math.min(W,Math.max(x1+m,cx+mn));y1=Math.min(H,Math.max(y1+m,cy+mn));return frameFor([x0,y0,x1,y1],W,H)};
const ZNQ=['Retirer cet objet et reconstituer ce qu\'il y a derrière','Remplacer par un modèle en bois clair','Changer la couleur en vert sauge','Ajouter une plante'];
ZNK.zone={title:()=>$t('Retoucher une zone'),text:()=>$t(ZN.busy?'Retouche en cours : compte 10 à 40 secondes.':ZN.strokes.length?'Décris la retouche. Tu peux entourer une autre partie, elle s\'ajoute.':'Entoure du doigt l\'objet à changer.'),
  draw(x,to){[...ZN.strokes,...(ZN.cur?[ZN.cur]:[])].forEach(s=>{x.beginPath();s.forEach((p,i)=>{const[a,b]=to(p);i?x.lineTo(a,b):x.moveTo(a,b)});if(s!==ZN.cur)x.closePath();x.fillStyle='rgba(224,51,122,.28)';if(s!==ZN.cur)x.fill();x.lineWidth=5;x.strokeStyle='#fff';x.stroke();x.lineWidth=3;x.strokeStyle='#e0337a';x.stroke()});},
  down(p){ZN.cur=[p]},move(p){const c=ZN.cur;if(c){const q=c[c.length-1];if(Math.hypot(p[0]-q[0],p[1]-q[1])*znView().s>3)c.push(p)}},
  up(ok){const c=ZN.cur;ZN.cur=null;if(ok&&c&&c.length>5&&Math.abs(area(c))*znView().s**2>250)ZN.strokes.push(c);else if(ok)toast($t('Entoure l\'objet d\'un trait qui en fait le tour.'))},
  panel(){const why=aiCan();if(ZN.busy)return $h`<progress style="width:100%"></progress><div class="bar"><button class="danger" data-znstop>Arrêter</button></div>`;
    return $h`${why?$h`<div class="msg w" style="margin:0 0 10px">${esc(why)}</div>`:''}<label class="f">Ta demande<textarea id="znReq" maxlength="600" style="min-height:64px" placeholder="ex. remplacer la lampe par une suspension en rotin">${esc(ZN.req||'')}</textarea></label>
    <div class="chips">${ZNQ.map((q,i)=>$h`<button class="chip" data-znq="${i}">${esc($t(q))}</button>`).join('')}</div>
    <div class="bar"><button class="pri" data-znask${why||!ZN.strokes.length?' disabled':''}>Continuer</button><button data-znundo${ZN.strokes.length?'':' disabled'}>Effacer le dernier tracé</button></div>`},
  input(t){if(t.id==='znReq')ZN.req=t.value},
  click(d){if(d.znq!=null){ZN.req=$t(ZNQ[+d.znq]);znPanel()}
    else if('znundo' in d){ZN.strokes.pop();znPanel();znDraw()}
    else if('znask' in d){if(!(ZN.req||'').trim())return toast($t('Écris d\'abord ce que tu veux changer.'));zoneAsk()}
    else if('znstop' in d){if(GEMRUN)GEMRUN.abort()}}};
async function zoneAsk(){const Z=ZN,why=aiCan();if(why)return toast(why);const f=znFrame(),M=softMask(Z.strokes,Z.img.naturalWidth,Z.img.naturalHeight);
  try{const{c,k}=frameCanvas(Z.img,f),plain=await cvBlob(c),x=c.getContext('2d');x.fillStyle='rgba(255,0,200,.45)';x.strokeStyle='#ff00c8';x.lineWidth=4;Z.strokes.forEach(s=>{x.beginPath();s.forEach(([a,b],i)=>i?x.lineTo((a-f.x)*k,(b-f.y)*k):x.moveTo((a-f.x)*k,(b-f.y)*k));x.closePath();x.fill();x.stroke()});const mark=await cvBlob(c);
    await aiPreview({prov:GEM.provider,title:$t('Vérifie avant d\'envoyer'),text:$h`Image 1 : une photo d'intérieur. Image 2 : la même, où la zone à modifier est recouverte de rose vif. Modifie uniquement cette zone de l'image 1 : ${Z.req.trim()}. Rends l'image 1 entière, au même cadrage et aux mêmes proportions, sans le rose. Hors de la zone, ne change rien : mêmes objets, mêmes couleurs, même lumière, même perspective. Des bandes grises unies éventuelles ne font pas partie de la photo : laisse-les.`,cost:aiCost(),
      imgs:[{blob:plain,enc:true,what:$t('la partie de l\'image autour de la zone, telle quelle')},{blob:mark,enc:true,pair:0,what:$t('la même, avec la zone marquée en rose')}],run:tk=>zoneSend(tk,Z,f,M)})}
  catch(e){toast($t('Une image n\'a pas pu être préparée.'))}}
async function zoneSend(tk,Z,f,M){const why=aiCan();if(why)return toast(why);Z.busy=true;if(ZN===Z){znPanel();znDraw()}
  try{const out=await aiOne(tk,f.k,'retouche');
    const blob=await cvBlob(mergeZone(Z.img,out,f,M),'image/jpeg',.95),src=Z.p,p=await putImage(blob,{room:src.room||room().id,kind:'render',before:kind(src)==='room'?src.id:src.before||null,scen:src.scen||room().scen,mode:'photo',fav:false,ai:curModel(),txt:''});
    if(ZN===Z){Z.busy=false;znClose();openBA(p.id)}toast($t('Retouche ajoutée à ta galerie.'))}
  catch(e){if(ZN===Z){Z.busy=false;znPanel();znDraw()}toast((e&&e.message)||$t('Erreur inconnue.'))}}

/* Vider la pièce : l'image entière part, le résultat est rangé avec les photos de la pièce et marqué comme fabriqué. */
async function emptyAsk(id){const p=PH.get(id),why=aiCan();if(!p)return toast($t('Image introuvable.'));
  if(why)return modal($h`<h3>Vider la pièce</h3><div class="msg w">${esc(why)}</div><div class="bar"><button data-close>Fermer</button></div>`);
  try{const img=await blobImg(p.blob),W=img.naturalWidth,H=img.naturalHeight,f=frameFor([0,0,W,H],W,H),{c}=frameCanvas(img,f);
    await aiPreview({prov:GEM.provider,title:$t('Vider la pièce ?'),cost:aiCost(),note:$t('L\'IA invente ce que les meubles cachaient (bas de mur, sol, prise). Ne prends aucune mesure sur l\'image obtenue.'),imgs:[{blob:await cvBlob(c),enc:true,what:$t('cette image entière')}],run:tk=>emptySend(tk,p,W,H,f),
      text:$h`Retire de cette photo tous les meubles, tapis, rideaux, luminaires posés, cadres et objets. Garde exactement les murs, le plafond, le sol, les portes, les fenêtres, les radiateurs, les prises, la lumière, le cadrage et la perspective. Complète ce qui était caché en prolongeant les matières visibles, sans ajouter ni ouverture ni objet. Des bandes grises unies éventuelles ne font pas partie de la photo : laisse-les.`})}
  catch(e){toast($t('Une image n\'a pas pu être préparée.'))}}
async function emptySend(tk,src,W,H,f){const why=aiCan();if(why)return toast(why);modal($h`<h3>La pièce se vide…</h3><p class="small">Compte 10 à 40 secondes.</p><progress style="width:100%"></progress><div class="bar"><button class="danger" data-gemstop>Arrêter</button></div>`);
  try{const out=await aiOne(tk,f.k,'vider');
    const o=document.createElement('canvas');o.width=W;o.height=H;const x=o.getContext('2d');x.imageSmoothingQuality='high';x.drawImage(out,f.x,f.y,f.w,f.h);
    const p=await putImage(await cvBlob(o),{room:src.room||room().id,kind:'room',gen:true});
    modal($h`<h3>Pièce vidée</h3><img src="${p.url}" alt="Pièce vidée par l'IA"><p class="small">Rangée avec les photos de la pièce, marquée « Vidée par l'IA ». Ce qui était caché est inventé.</p><div class="bar"><button class="pri" data-pick="${esc(p.id)}" data-close>Utiliser pour mes rendus</button><button data-close>Fermer</button></div>`)}
  catch(e){modal($h`<h3>Vider la pièce</h3><div class="msg w">${esc((e&&e.message)||$t('Erreur inconnue.'))}</div><div class="bar"><button data-close>Fermer</button></div>`)}}

/* ---------- Contrôle de fidélité ----------
   Relève les lignes droites nettes de la photo (angles, portes, fenêtres, mais aussi grands meubles) et cherche si elles
   existent au même endroit dans le rendu. Calcul local et gratuit. C'est une aide : elle ne prouve pas qu'un rendu est juste. */
function fidEdges(img,w,h){const c=document.createElement('canvas');c.width=w;c.height=h;const x=c.getContext('2d',{willReadFrequently:true});x.imageSmoothingQuality='high';x.drawImage(img,0,0,w,h);const d=x.getImageData(0,0,w,h).data,n=w*h,l=new Float32Array(n),b=new Float32Array(n),g=new Float32Array(n),o=new Float32Array(n);
  for(let i=0;i<n;i++)l[i]=.3*d[i*4]+.59*d[i*4+1]+.11*d[i*4+2];for(let y=1;y<h-1;y++)for(let q=1;q<w-1;q++){const i=y*w+q;b[i]=(4*l[i]+2*(l[i-1]+l[i+1]+l[i-w]+l[i+w])+l[i-w-1]+l[i-w+1]+l[i+w-1]+l[i+w+1])/16}
  for(let y=2;y<h-2;y++)for(let q=2;q<w-2;q++){const i=y*w+q,gx=b[i-w+1]+2*b[i+1]+b[i+w+1]-b[i-w-1]-2*b[i-1]-b[i+w-1],gy=b[i+w-1]+2*b[i+w]+b[i+w+1]-b[i-w-1]-2*b[i-w]-b[i-w+1];g[i]=Math.hypot(gx,gy);o[i]=(Math.atan2(gy,gx)+Math.PI)%Math.PI}
  const s=Float32Array.from(g).sort(),th=Math.max(24,s[Math.floor(n*.86)]),e=new Uint8Array(n);// arêtes amincies : maximum dans le sens du dégradé
  for(let y=2;y<h-2;y++)for(let q=2;q<w-2;q++){const i=y*w+q;if(g[i]<th)continue;const dx=Math.round(Math.cos(o[i])),dy=Math.round(Math.sin(o[i]));if(g[i]>=g[i+dx+dy*w]&&g[i]>=g[i-dx-dy*w])e[i]=1}return{w,h,e,o}}
const angD=(a,b)=>{const d=Math.abs(a-b)%Math.PI;return Math.min(d,Math.PI-d)};
function fidLines(E){const{w,h,e,o}=E,R=Math.ceil(Math.hypot(w,h)),T=180,acc=new Int32Array(T*(2*R+1)),pts=[];for(let i=0;i<e.length;i++)if(e[i])pts.push(i);
  const cs=Array.from({length:T},(_,t)=>[Math.cos(t*Math.PI/T),Math.sin(t*Math.PI/T)]),vote=(i,v)=>{const x=i%w,y=(i-x)/w,t0=Math.round(o[i]*T/Math.PI);for(let k=-3;k<=3;k++){const t=(t0+k+T)%T;acc[t*(2*R+1)+Math.round(x*cs[t][0]+y*cs[t][1])+R]+=v}};
  pts.forEach(i=>vote(i,1));const alive=Uint8Array.from(e),out=[],min=.17*Math.min(w,h);
  for(let n=0;n<90&&out.length<36;n++){let b=0,bi=-1;for(let i=0;i<acc.length;i++)if(acc[i]>b){b=acc[i];bi=i}if(b<min*.6)break;const t=Math.floor(bi/(2*R+1)),rho=bi%(2*R+1)-R,[c,s]=cs[t],on=[];
    for(const i of pts){if(!alive[i])continue;const x=i%w,y=(i-x)/w;if(Math.abs(x*c+y*s-rho)<=1.6&&angD(o[i],t*Math.PI/T)<.16)on.push([-x*s+y*c,i])}
    if(!on.length){acc[bi]=0;continue}on.sort((a,b)=>a[0]-b[0]);let a=0,best=[0,0];for(let k=1;k<=on.length;k++)if(k===on.length||on[k][0]-on[k-1][0]>5){if(on[k-1][0]-on[a][0]>on[best[1]][0]-on[best[0]][0])best=[a,k-1];a=k}
    const u0=on[best[0]][0],u1=on[best[1]][0],P=u=>[rho*c-u*s,rho*s+u*c];if(u1-u0>=min)out.push({a:P(u0),b:P(u1),len:u1-u0,t:t*Math.PI/T});
    for(let k=best[0];k<=best[1];k++){alive[on[k][1]]=0;vote(on[k][1],-1)}if(u1-u0<min)acc[bi]=0}
  return out}
function fidMatch(L0,E,dx=0,dy=0,k=1){const{w,h,e,o}=E;return L0.map(l=>{const n=Math.max(8,Math.round(l.len/3));let hit=0;for(let i=0;i<=n;i++){const x=((l.a[0]+(l.b[0]-l.a[0])*i/n)-w/2)*k+w/2+dx,y=((l.a[1]+(l.b[1]-l.a[1])*i/n)-h/2)*k+h/2+dy;let f=false;
    for(let q=-3;q<=3&&!f;q++){const X=Math.round(x+Math.cos(l.t)*q),Y=Math.round(y+Math.sin(l.t)*q);if(X>=0&&Y>=0&&X<w&&Y<h&&e[Y*w+X]&&angD(o[Y*w+X],l.t)<.3)f=true}if(f)hit++}return hit/(n+1)})}
const fidScore=(L0,m,skip)=>{let s=0,t=0;L0.forEach((l,i)=>{if(skip&&skip.has(i))return;s+=l.len*m[i];t+=l.len});return t?s/t:0};
function fidRun(a,b){const k=360/Math.max(a.naturalWidth,a.naturalHeight),w=Math.round(a.naturalWidth*k),h=Math.round(a.naturalHeight*k),L0=fidLines(fidEdges(a,w,h)),E=fidEdges(b,w,h),m=fidMatch(L0,E),s0=fidScore(L0,m);let sh={s:s0,dx:0,dy:0,k:1};
  for(const z of[.94,.97,1,1.03,1.06])for(let dx=-15;dx<=15;dx+=3)for(let dy=-15;dy<=15;dy+=3){const s=fidScore(L0,fidMatch(L0,E,dx,dy,z));if(s>sh.s+1e-6)sh={s,dx,dy,k:z}}
  return{w,h,lines:L0,m,s0,shift:sh.s-s0>.15?sh:null}}
let FID=null;
async function fidOpen(id){const p=PH.get(id),src=p&&(PH.get(p.before)||PH.get(room().photo));if(!p)return;if(!src||src===p||p.mode==='plan3d')return modal($h`<h3>Contrôle de fidélité</h3><div class="msg w">Ce contrôle compare un rendu à la photo dont il est parti. Il ne s'applique pas à un rendu fait depuis la vue 3D ou sans photo de départ.</div><div class="bar"><button data-close>Fermer</button></div>`);
  modal($h`<h3>Contrôle de fidélité</h3><p class="small">Calcul sur le téléphone…</p>`);await new Promise(r=>setTimeout(r,30));
  try{const[a,b]=await Promise.all([blobImg(src.blob),blobImg(p.blob)]);FID={a,b,bg:'b',skip:new Set(),far:Math.abs(Math.log((a.naturalWidth/a.naturalHeight)/(b.naturalWidth/b.naturalHeight)))>.04,...fidRun(a,b)};fidDraw()}
  catch(e){modal($h`<h3>Contrôle de fidélité</h3><div class="msg w">Une des deux images n'a pas pu être lue.</div><div class="bar"><button data-close>Fermer</button></div>`)}}
const fidCol=(i)=>FID.skip.has(i)?'#9aa3a8':FID.m[i]>=.6?'#1fa35a':FID.m[i]>=.35?'#e09a1a':'#e23b2e';
function fidDraw(){const F=FID,sc=Math.round(fidScore(F.lines,F.m,F.skip)*100),bad=F.lines.filter((l,i)=>!F.skip.has(i)&&F.m[i]<.35).length,few=F.lines.length<4;
  modal($h`<h3>Contrôle de fidélité</h3><canvas id="fidCv" style="width:100%;border-radius:10px;display:block" role="img" aria-label="Lignes de la photo posées sur le rendu"></canvas>
  <div class="seg" role="group" aria-label="Image de fond" style="display:flex;margin-top:8px"><button data-fidbg="b" style="flex:1"${F.bg==='b'?' class="on"':''}>Rendu</button><button data-fidbg="a" style="flex:1"${F.bg==='a'?' class="on"':''}>Photo</button></div>
  ${few?$h`<div class="msg w">La photo a trop peu de lignes nettes pour conclure.</div>`:$h`<div class="msg ${sc>=75?'k':'w'}">${sc} % des lignes nettes de la photo se retrouvent au même endroit dans le rendu${bad?$h`, ${bad} ${bad>1?$t('ont disparu ou bougé'):$t('a disparu ou bougé')}`:''}.</div>`}
  ${F.far?$h`<div class="msg w">Les deux images n'ont pas les mêmes proportions : le rendu a été étiré pour comparer.</div>`:''}
  ${F.shift?$h`<div class="msg w">Le rendu semble recadré : ses lignes collent mieux en le décalant de ${Math.round(Math.hypot(F.shift.dx,F.shift.dy)/F.w*100)} %${F.shift.k!==1?$h` et en changeant l'échelle de ${Math.round(Math.abs(F.shift.k-1)*100)} %`:''}.</div>`:''}
  <p class="small"><span style="color:#1fa35a">■</span> Vert : ligne retrouvée. <span style="color:#e09a1a">■</span> Orange : en partie. <span style="color:#e23b2e">■</span> Rouge : disparue ou déplacée. Regarde surtout les fenêtres, les portes et les angles.</p>
  <p class="note">L'app ne sait pas si une ligne est un mur ou un meuble : touche une ligne rouge qui vient d'un meuble remplacé pour l'ignorer. Ce contrôle aide à repérer un écart, il ne garantit pas que le rendu est juste.</p><div class="bar"><button data-close>Fermer</button></div>`);
  const c=$('#fidCv'),im=F[F.bg],W=Math.min(1200,F.a.naturalWidth),H=Math.round(W*F.a.naturalHeight/F.a.naturalWidth);c.width=W;c.height=H;const x=c.getContext('2d'),k=W/F.w;x.drawImage(im,0,0,W,H);x.lineCap='round';
  F.lines.forEach((l,i)=>{[['#fff',7],[fidCol(i),4]].forEach(([col,lw])=>{x.beginPath();x.moveTo(l.a[0]*k,l.a[1]*k);x.lineTo(l.b[0]*k,l.b[1]*k);x.strokeStyle=col;x.lineWidth=lw*W/900;x.globalAlpha=F.skip.has(i)?.5:1;x.stroke()})});
  c.onclick=e=>{const r=c.getBoundingClientRect(),X=(e.clientX-r.left)/r.width*F.w,Y=(e.clientY-r.top)/r.height*F.h;let b=-1,bd=.05*F.w;F.lines.forEach((l,i)=>{const d=dSeg(X,Y,...l.a,...l.b);if(d<bd){bd=d;b=i}});if(b>=0){F.skip.has(b)?F.skip.delete(b):F.skip.add(b);fidDraw()}}}

/* Menu « Plus… » d'une photo ou d'un rendu */
const PHMORE=[['zone','Retoucher une zone','Entoure un objet, décris le changement. Payant, avec confirmation.',()=>true],['empty','Vider la pièce','L\'IA retire meubles et objets. Payant, avec confirmation.',()=>true],
  ['meuble','Trouver le vrai meuble','Touche un meuble : taille maximale à cet endroit et recherche en magasin.',p=>kind(p)==='render'],
  ['fid','Contrôler la fidélité','Compare les lignes du rendu à celles de la photo. Gratuit, sur le téléphone.',p=>kind(p)==='render']];
function phMore(id){const p=PH.get(id);if(!p)return;modal($h`<h3>Outils pour cette image</h3><img src="${p.url}" alt="" style="max-height:200px;object-fit:contain"><div class="qzopts">${PHMORE.filter(m=>m[3](p)).map(m=>$h`<button class="qzo" data-pht="${m[0]}" data-id="${esc(id)}"><span><b>${$t(m[1])}</b><small>${$t(m[2])}${['zone','empty'].includes(m[0])&&aiFnWhy(GEM.provider)?$h` <b>${esc(aiFnWhy(GEM.provider))}</b>`:''}</small></span></button>`).join('')}</div><div class="bar"><button data-close>Fermer</button></div>`)}
const PHTOOL={zone:id=>{if(aiNeed(GEM.provider))znOpen(id,'zone')},empty:id=>{if(aiNeed(GEM.provider))emptyAsk(id)},fid:fidOpen,meuble:id=>znOpen(id,'meuble')};
document.addEventListener('click',e=>{const b=e.target.closest&&e.target.closest('[data-phmore],[data-pht],[data-fidbg]');if(!b||!S)return;const d=b.dataset;
  if(d.phmore)phMore(d.phmore);else if(d.pht)PHTOOL[d.pht](d.id);else if(d.fidbg&&FID){FID.bg=d.fidbg;fidDraw()}});
Object.assign(window.__deco,{psec:setPsec,findTools:q=>findTools(q).map(i=>TOOLS[i][3]),znOpen,zn:()=>ZN,frameFor,softMask,fidRun,fidOpen,fid:()=>FID,putImage,openCard,ia:{prefs:()=>JSON.parse(JSON.stringify(AIP)),clean:aiClean,guard:aiGuard,fetch:gemFetch,preview:aiPreview,plain:jpegPlain,parse:detParse}});
/* ---------- Du rendu aux vrais meubles ----------
   On touche un meuble sur un rendu, on dit ce que c'est et où il irait sur le plan. L'app calcule la plus grande taille qui
   passe à cet endroit, puis ouvre la recherche d'un magasin. Seuls des mots-clés et une largeur partent, dans l'adresse ouverte. */
// [nom, mots cherchés, profondeur courante, profondeur maximale, largeur minimale, largeur maximale, hauteur courante]
const RM_TY={canape:['Canapé','canapé',90,110,120,320,85],lit:['Lit','lit',200,220,90,200,45],armoire:['Armoire','armoire',60,65,60,300,200],commode:['Commode','commode',45,55,60,200,80],chevet:['Table de chevet','table de chevet',40,50,25,70,50],biblio:['Bibliothèque','bibliothèque',30,40,40,300,200],
  buffet:['Buffet','buffet',45,50,80,260,80],tv:['Meuble TV','meuble tv',40,50,80,260,50],bureau:['Bureau','bureau',60,80,80,200,75],table:['Table à manger','table à manger',90,110,80,260,75],basse:['Table basse','table basse',60,90,50,150,40],fauteuil:['Fauteuil','fauteuil',80,95,60,110,85]};
const RM_GUESS=n=>{n=$fr(n);return/canap|sofa/i.test(n)?'canape':/chevet/i.test(n)?'chevet':/\blit\b/i.test(n)?'lit':/armoire|penderie/i.test(n)?'armoire':/commode/i.test(n)?'commode':/biblio|[ée]tag/i.test(n)?'biblio':/buffet/i.test(n)?'buffet':/t[ée]l[ée]|\btv\b/i.test(n)?'tv':/bureau/i.test(n)?'bureau':/basse/i.test(n)?'basse':/table/i.test(n)?'table':/fauteuil/i.test(n)?'fauteuil':''};
const SHOPS={ikea:['IKEA',q=>`https://www.ikea.com/fr/fr/search/?q=${q}`],google:['Google Shopping',q=>`https://www.google.com/search?tbm=shop&q=${q}`],amazon:['Amazon',q=>`https://www.amazon.fr/s?k=${q}`],leboncoin:['Leboncoin (occasion)',q=>`https://www.leboncoin.fr/recherche?text=${q}`]};
/* Plus grande largeur, puis plus grande profondeur, sans blocage ni gêne nouvelle. where : « w2 » (mur C) ou « i:identifiant » (à la place d'un meuble). */
function maxFit(r,where,ty){const T=RM_TY[ty],own=where.startsWith('i:')?r.items.find(i=>i.id===where.slice(2)):null,items=r.items.filter(i=>!i.test&&i!==own),W=wallInfo(r),Z=zones(r),Pl=poly(r),h=T[6];
  const nw=own?nearWall(r,own):{i:+where.slice(1),d:0},wall=nw&&nw.d<=15?W[nw.i]:null;if(!own&&!wall)return null;
  const base=evaluate(r,items),n0={e:base.filter(x=>x.lv==='e').length,w:base.filter(x=>x.lv==='w').length};
  const mk=(w,d,x,y,rot)=>({id:'probe',name:$t(T[0]),w,d,h,x:Math.round(x),y:Math.round(y),rot});
  const spots=(w,d)=>{if(!wall)return[mk(w,d,own.x,own.y,own.rot)];const rot=((Math.round(Math.atan2(wall.ny,wall.nx)*180/Math.PI-90)%360)+360)%360,out=[],at=t=>mk(w,d,wall.A[0]+wall.ux*t+wall.nx*(d/2+1),wall.A[1]+wall.uy*t+wall.ny*(d/2+1),rot);let lo=w/2+.5,hi=wall.len-w/2-.5,mid=wall.len/2;if(hi<lo)return[];
    if(own){mid=(own.x-wall.A[0])*wall.ux+(own.y-wall.A[1])*wall.uy;lo=Math.max(lo,mid-w/2);hi=Math.min(hi,mid+w/2);if(hi<lo)return[]}
    for(let t=lo;t<hi;t+=5)out.push(at(t));out.push(at(hi));return out.sort((a,b)=>Math.hypot(a.x-wall.A[0]-wall.ux*mid,a.y-wall.A[1]-wall.uy*mid)-Math.hypot(b.x-wall.A[0]-wall.ux*mid,b.y-wall.A[1]-wall.uy*mid))};
  // Libre d'abord ; la circulation, plus longue à calculer, n'est vérifiée que sur les places déjà libres.
  const ok=(w,d)=>{let tries=0;for(const p of spots(w,d)){if(issuesFor(r,p,[...items,p],Z,W,Pl).length)continue;if(++tries>4)return null;const ev=evaluate(r,[...items,p]);if(ev.filter(x=>x.lv==='e').length<=n0.e&&ev.filter(x=>x.lv==='w').length<=n0.w)return p}return null};
  let best=null;for(let w=T[5];w>=T[4]&&!best;w-=10)best=ok(w,T[2]);if(!best)for(let d=T[2]-10;d>=T[2]*.6&&!best;d-=10)for(let w=T[5];w>=T[4]&&!best;w-=20)best=ok(w,d);if(!best)return null;
  const w5=ok(best.w+5,best.d);if(w5&&best.w<T[5])best=w5;for(let d=best.d+5;d<=T[3];d+=5){const p=ok(best.w,d);if(!p)break;best=p}
  const c=corners(best);let hm=Math.floor(Math.min(...c.map(q=>heightAt(r,...q)))),win=null;Z.forEach(z=>{if(z.o.type==='fenetre'&&overlap(c,z.poly)&&(+z.o.sill||0)<hm){hm=+z.o.sill||0;win=z.o}});
  return{p:best,w:best.w,d:best.d,h:hm,win,wall:wall?nw.i:null}}
ZNK.meuble={title:()=>$t('Trouver le vrai meuble'),text:()=>$t(ZN.pts.length?'Dis ce que c\'est et où il irait sur ton plan.':'Touche le meuble qui te plaît sur l\'image.'),
  draw(x,to){if(!ZN.pts.length)return;const[a,b]=to(ZN.pts[0]);[['#fff',7],['#3f6b57',4]].forEach(([c,w])=>{x.beginPath();x.arc(a,b,20,0,7);x.lineWidth=w;x.strokeStyle=c;x.stroke()})},
  down(p){ZN.pts=[p]},
  panel(){if(!ZN.pts.length)return'';const r=room(),Z=ZN,its=r.items.filter(i=>!i.test);
    if(!Z.ty){Z.ty='canape'}if(!Z.at){const m=its.find(i=>RM_GUESS(i.name)===Z.ty);Z.at=m?'i:'+m.id:'w0'}
    const key=JSON.stringify([Z.ty,Z.at,r.id]);if(Z.key!==key){Z.key=key;Z.fit=maxFit(r,Z.at,Z.ty);Z.w=Z.fit?Z.fit.w:''}const F=Z.fit;
    return $h`<div class="row"><label class="f">C'est<select data-rm="ty">${Object.entries(RM_TY).map(([k,t])=>$h`<option value="${k}"${k===Z.ty?' selected':''}>${$t(t[0])}</option>`).join('')}</select></label><label class="f">Il irait<select data-rm="at">${its.map(i=>$h`<option value="i:${esc(i.id)}"${Z.at==='i:'+i.id?' selected':''}>à la place de : ${esc(i.name)}</option>`).join('')}${r.walls.map((w,i)=>$h`<option value="w${i}"${Z.at==='w'+i?' selected':''}>contre le mur ${L(i)}</option>`).join('')}</select></label></div>
    ${F?$h`<div class="msg k">Au plus ${fmt(F.w)} cm de large et ${fmt(F.d)} cm de profondeur${F.win?$h`, et ${fmt(F.h)} cm de haut pour rester sous la fenêtre`:''}, sans bloquer de porte ni de passage.</div>
    <div class="row" style="align-items:end;margin-top:10px"><label class="f" style="margin:0">Largeur cherchée (cm)<input type="number" inputmode="decimal" data-rm="w" value="${esc(Z.w)}"></label><label class="f" style="margin:0">Magasin<select data-rm="shop">${Object.entries(SHOPS).map(([k,v])=>$h`<option value="${k}"${k===(Z.shop||'ikea')?' selected':''}>${esc(v[0])}</option>`).join('')}</select></label></div>
    <div class="bar"><button class="pri" data-rmgo>Chercher</button><button data-rmtest>Tester sur le plan</button></div>`:$h`<div class="msg w">Ce type de meuble ne passe pas à cet endroit sans bloquer une porte, un passage ou un autre meuble. Essaie un autre mur.</div>`}
    <p class="note">L'app ne reconnaît pas le modèle de l'image : une IA l'a inventé. Elle cherche un meuble réel du même type, à la bonne taille.</p>`},
  change(t){const k=t.dataset&&t.dataset.rm;if(!k)return;ZN[k]=t.value;if(k==='ty'){ZN.at=''}if(k!=='w'&&k!=='shop')znPanel()},input(t){if(t.dataset&&t.dataset.rm==='w')ZN.w=t.value},
  click(d){const Z=ZN,F=Z.fit;if(!F)return;if('rmgo' in d){const w=Math.round(+Z.w)||F.w,q=`${RM_TY[Z.ty][1]} ${w} cm`,sh=SHOPS[Z.shop]||SHOPS.ikea,over=w>F.w;RMQ={url:sh[1](encodeURIComponent(q)),ty:Z.ty,F};znClose();
      modal($h`<h3>Ouvrir ${esc(sh[0])} ?</h3><p>Ce site s'ouvre dans un nouvel onglet et reçoit cette recherche :</p><p><b>${esc(q)}</b></p>${over?$h`<div class="msg w">Plus large que la place disponible (${fmt(F.w)} cm).</div>`:''}<p class="small">Ni photo, ni plan, ni nom ne sont transmis. Le site voit ta visite, comme pour toute page ouverte dans le navigateur.</p><div class="bar"><button class="pri" data-rmopen data-close>Ouvrir le site</button><button data-close>Annuler</button></div><p class="note">Ensuite, reviens ici : Projet, « Ajouter un produit réel ». L'app vérifiera que le meuble trouvé passe bien.</p>`)}
    else if('rmtest' in d){const F0=Z.fit,n=$t(RM_TY[Z.ty][0]),at=Z.at;znClose();placeTest({name:n,w:Math.min(+Z.w||F0.w,F0.w),d:F0.d,h:RM_TY[Z.ty][6]});const it=room().items.find(i=>i.id===S.sel);if(it){Object.assign(it,{x:F0.p.x,y:F0.p.y,rot:F0.p.rot});if(at.startsWith('i:'))toast($t('Posé en test par-dessus l\'ancien meuble : retire l\'ancien pour juger la place.'));save();drawPlan();renderItems()}}}};
let RMQ=null;
document.addEventListener('click',e=>{const b=e.target.closest&&e.target.closest('[data-rmopen]');if(!b||!RMQ)return;window.open(RMQ.url,'_blank','noopener,noreferrer');openCard('courses','shopCard')});

/* ---------- Visite à hauteur d'yeux ----------
   La caméra entre dans la pièce, à 160 cm du sol (110 cm depuis le lit). Glisser tourne la tête, toucher le sol fait avancer. */
const VIS={on:false,room:null,x:0,z:0,yaw:0,pitch:0,h:1.6,raf:0};
const visOn=()=>VIS.on&&VIS.room===S.cur;
// Un point au sol est accessible s'il est dans la pièce, à 25 cm des murs et hors des meubles (un tapis ne gêne pas).
function visFree(r,x,y){return inPoly(x,y,poly(r))&&wallInfo(r).every(w=>dSeg(x,y,...w.A,...w.B)>=25)&&r.items.every(i=>+i.h<=15||ptPolyDist(x,y,corners(i))>=8)}
function visPath(r,a,b){const walls=wallInfo(r).map(w=>[w.A,w.B]),parts=partsOf(r,r.items).flatMap(partRects);return!walls.some(([p,q])=>stSegX(a,b,p,q))&&!parts.some(P=>segHitsPoly(a,b,P))}
function visStart(from){const r=room(),bed=r.items.find(stIsBed),b=bbox(r),c=[(b.X0+b.X1)/2,(b.Y0+b.Y1)/2];let p=c,dir=[0,1],h=1.6,ok=true;
  if(from==='bed'&&bed){const a=(+bed.rot||0)*Math.PI/180,s=backFlip(bed)?-1:1;dir=[-Math.sin(a)*s,Math.cos(a)*s];p=[bed.x-dir[0]*bed.d*.25,bed.y-dir[1]*bed.d*.25];h=1.1}
  else{const E=entrance(r);if(E){const n=Math.hypot(E.ix-E.x,E.iy-E.y)||1;dir=[(E.ix-E.x)/n,(E.iy-E.y)/n];p=[E.x+dir[0]*40,E.y+dir[1]*40]}else{ok=visFree(r,...c);for(let k=30;!ok&&k<400;k+=30)for(let a=0;a<8&&!ok;a++){const q=[c[0]+k*Math.cos(a*Math.PI/4),c[1]+k*Math.sin(a*Math.PI/4)];if(visFree(r,...q)){p=q;ok=true}}dir=[c[0]-p[0],c[1]-p[1]];if(!dir[0]&&!dir[1])dir=[0,-1]}
    if(from!=='bed'&&entrance(r)){const v=[c[0]-p[0],c[1]-p[1]],l=Math.hypot(...v)||1;dir=[dir[0]+v[0]/l,dir[1]+v[1]/l]}}
  cancelAnimationFrame(VIS.raf);Object.assign(VIS,{on:true,room:r.id,x:p[0]/100,z:p[1]/100,yaw:Math.atan2(dir[0],dir[1]),pitch:-.08,h:Math.min(h,Math.max(.8,(+r.height||250)/100-.2))});if(V)V.draw();renderR3D()}
function visEnd(){cancelAnimationFrame(VIS.raf);VIS.on=false;if(V)V.draw();renderR3D()}
function visLook(dx,dy,h){const k=1.2/Math.max(200,h);VIS.yaw+=dx*k;VIS.pitch=Math.max(-1.2,Math.min(1.2,VIS.pitch+dy*k))}
function visGo(x,y){const r=room(),a=[VIS.x*100,VIS.z*100],b=[x,y];if(!visFree(r,x,y)||!visPath(r,a,b)){// on avance jusqu'au dernier point libre
    const n=Math.ceil(Math.hypot(b[0]-a[0],b[1]-a[1])/5);let last=null;for(let i=1;i<=n;i++){const q=[a[0]+(b[0]-a[0])*i/n,a[1]+(b[1]-a[1])*i/n];if(!visPath(r,a,q))break;if(visFree(r,...q))last=q;else if(last)break}
    if(!last)return toast($t('On ne peut pas avancer par là : un mur ou un meuble gêne.')),false;[x,y]=last}
  const s=[VIS.x,VIS.z,VIS.h],t=[x/100,y/100,Math.min(1.6,(+r.height||250)/100-.2)],t0=performance.now(),D=matchMedia('(prefers-reduced-motion:reduce)').matches?1:450;cancelAnimationFrame(VIS.raf);
  const f=now=>{if(!VIS.on)return;const k=Math.min(1,Math.max(0,(now-t0)/D)),e=k*k*(3-2*k);VIS.x=s[0]+(t[0]-s[0])*e;VIS.z=s[1]+(t[1]-s[1])*e;VIS.h=s[2]+(t[2]-s[2])*e;if(V)V.draw();if(k<1)VIS.raf=requestAnimationFrame(f)};VIS.raf=requestAnimationFrame(f);return true}
function visTap(e,c,cam){if(!visOn())return false;const rc=c.getBoundingClientRect(),v=new THREE.Vector3((e.clientX-rc.left)/rc.width*2-1,-(e.clientY-rc.top)/rc.height*2+1,.5).unproject(cam).sub(cam.position);if(v.y<-.02){const k=-cam.position.y/v.y;visGo((cam.position.x+v.x*k)*100,(cam.position.z+v.z*k)*100)}return true}
{const _pl=place;place=function(cam,B,walls){const on=visOn(),fov=on?72:55;if(cam.fov!==fov){cam.fov=fov;cam.updateProjectionMatrix()}
  if(on&&!B.ceil){const T=THREE,sh=new T.Shape(poly(room()).map(([x,y])=>new T.Vector2(x/100,-y/100)));B.ceil=new T.Mesh(new T.ShapeGeometry(sh),new T.MeshBasicMaterial({color:'#efece6',side:T.DoubleSide}));B.ceil.rotation.x=-Math.PI/2;B.ceil.position.y=B.H-.002;B.sc.add(B.ceil)}
  if(B.ceil)B.ceil.visible=on;if(!on)return _pl(cam,B,walls);
  cam.position.set(VIS.x,VIS.h,VIS.z);cam.lookAt(VIS.x+Math.sin(VIS.yaw)*Math.cos(VIS.pitch),VIS.h+Math.sin(VIS.pitch),VIS.z+Math.cos(VIS.yaw)*Math.cos(VIS.pitch));
  walls.forEach(w=>w.grp.children.forEach(o=>{if(o.isMesh){if(o.userData.m)o.material=o.userData.m}else o.visible=true}))}}
{const _rr=renderR3D;renderR3D=function(){_rr.apply(this,arguments);const el=$('#r3dBar');if(!el||el.hidden)return;const bed=room().items.some(stIsBed);
  el.insertAdjacentHTML('afterbegin',visOn()?$h`<h3 style="margin:0 0 6px">Visite à hauteur d'yeux</h3><p class="small" style="margin:0 0 8px">Glisse pour tourner la tête, touche le sol pour avancer.</p><div class="chips" style="margin-bottom:12px"><button class="chip" data-vis="left" aria-label="Tourner à gauche">↶</button><button class="chip" data-vis="fwd">Avancer</button><button class="chip" data-vis="right" aria-label="Tourner à droite">↷</button><button class="chip" data-vis="door">Depuis la porte</button>${bed?$h`<button class="chip" data-vis="bed">Depuis le lit</button>`:''}<button class="chip" data-vis="end">Sortir</button></div>`:$h`<div class="bar" style="margin:0 0 12px"><button class="pri" data-vis="door">Entrer dans la pièce</button></div>`)}}
$('#r3dBar').addEventListener('click',e=>{const b=e.target.closest('[data-vis]');if(!b)return;e.stopPropagation();const k=b.dataset.vis;if(k==='end')return visEnd();if(k==='door'||k==='bed')return visStart(k);if(k==='fwd'){visGo((VIS.x+Math.sin(VIS.yaw)*.6)*100,(VIS.z+Math.cos(VIS.yaw)*.6)*100);return}VIS.yaw+=(k==='left'?1:-1)*Math.PI/8;if(V)V.draw()});

/* ---------- Plan existant en fond ----------
   Une image de plan (notaire, agence, croquis) est mise à l'échelle avec une longueur connue, puis on touche les coins de la
   pièce pour en tirer les murs. L'image reste sur le téléphone ; elle est comprise dans la sauvegarde complète. */
const plans=()=>[...PH.values()].filter(p=>kind(p)==='plan').sort((a,b)=>b.date-a.date);
const PHID=/^[\w-]{1,64}$/;
function cleanFond(f){if(!obj(f)||typeof f.ph!=='string'||!PHID.test(f.ph))return null;const n=(v,d,lo,hi)=>{v=+v;return Number.isFinite(v)?Math.max(lo,Math.min(hi,v)):d};
  return{ph:f.ph,x:n(f.x,0,-1e5,1e5),y:n(f.y,0,-1e5,1e5),rot:n(f.rot,0,-360,360),k:n(f.k,1,1e-4,1e3),iw:n(f.iw,1,1,2e4),ih:n(f.ih,1,1,2e4),op:n(f.op,.6,.1,1),show:f.show!==false}}
/* Contour touché (en px) → murs. Les angles proches de 90° sont redressés, les coins arrondis au cm. */
function traceWalls(px,k,square=true){let P=px.map(([x,y])=>[x*k,y*k]);if(area(P)<0)P=[P[0],...P.slice(1).reverse()];const n=P.length,o=P[0],phi=Math.atan2(P[1][1]-o[1],P[1][0]-o[0]),c=Math.cos(-phi),s=Math.sin(-phi);
  let Q=P.map(([x,y])=>[(x-o[0])*c-(y-o[1])*s,(x-o[0])*s+(y-o[1])*c]);
  if(square){const dir=Q.map((q,i)=>{const b=Q[(i+1)%n],a=Math.atan2(b[1]-q[1],b[0]-q[0])*180/Math.PI,m=Math.round(a/90)*90;return Math.abs(a-m)<=7?((m%180)+180)%180:null});
    for(let t=0;t<60;t++)dir.forEach((d,i)=>{if(d==null)return;const a=Q[i],b=Q[(i+1)%n],ax=d===0?1:0,m=(a[ax]+b[ax])/2;a[ax]=b[ax]=m});const z=[...Q[0]];Q=Q.map(q=>[q[0]-z[0],q[1]-z[1]])}
  Q=Q.map(q=>q.map(Math.round));const ang=Q.map((q,i)=>{const b=Q[(i+1)%n];return Math.atan2(b[1]-q[1],b[0]-q[0])*180/Math.PI}),nm=a=>((a+540)%360)-180;
  return{walls:Q.map((q,i)=>({len:Math.round(Math.hypot(Q[(i+1)%n][0]-q[0],Q[(i+1)%n][1]-q[1])*10)/10,turn:Math.round(nm(ang[(i+1)%n]-ang[i])*100)/100,label:''})),rot:-phi*180/Math.PI,o:px[0],k}}
const segPx=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1]);
ZNK.fond={title:()=>$t(ZN.step==='cal'?'1. Mettre le plan à l\'échelle':'2. Tracer la pièce'),
  text:()=>$t(ZN.step==='cal'?(ZN.pts.length<2?'Touche les deux bouts d\'une longueur que tu connais, la plus grande possible. Deux doigts pour zoomer.':'Glisse un point pour l\'ajuster, puis donne la longueur réelle.'):'Touche les coins intérieurs de la pièce, dans l\'ordre. Glisse un point pour l\'ajuster.'),
  draw(x,to){const P=ZN.pts.map(to),tr=ZN.step==='trace';if(P.length>1){x.beginPath();P.forEach(([a,b],i)=>i?x.lineTo(a,b):x.moveTo(a,b));if(tr&&P.length>2){x.closePath();x.fillStyle='rgba(47,91,234,.16)';x.fill()}x.lineWidth=3;x.strokeStyle='#2f5bea';x.stroke()}
    P.forEach((p,i)=>pmDot(x,p,i===0&&tr?'#e0337a':'#2f5bea',ZN.hit===i));if(tr&&ZN.k)ZN.pts.forEach((p,i)=>{const j=(i+1)%P.length;if(P.length<2||(j===0&&P.length<3))return;pmLabel(x,(P[i][0]+P[j][0])/2,(P[i][1]+P[j][1])/2,cm(segPx(p,ZN.pts[j])*ZN.k),'#2f5bea')})},
  down(p,e){const s=znView().s;let b=-1,bd=26/s;ZN.pts.forEach((q,i)=>{const d=segPx(p,q);if(d<bd){bd=d;b=i}});ZN.hit=b;ZN.mv=false;ZN.st=p;ZN.p0=b>=0?[...ZN.pts[b]]:null;if(b<0&&(ZN.step==='trace'?ZN.pts.length<40:ZN.pts.length<2)){ZN.pts.push(p);ZN.hit=ZN.pts.length-1;ZN.p0=[...p];ZN.add=true}else ZN.add=false},
  move(p){if(ZN.hit<0)return;const d=[p[0]-ZN.st[0],p[1]-ZN.st[1]];if(!ZN.mv&&Math.hypot(...d)*znView().s<6)return;ZN.mv=true;ZN.pts[ZN.hit]=[ZN.p0[0]+d[0]*.6,ZN.p0[1]+d[1]*.6]},
  up(ok){if(!ok&&ZN.add)ZN.pts.pop();ZN.hit=-1},
  panel(){const n=ZN.pts.length;if(ZN.step==='cal')return $h`<label class="f">Longueur réelle entre les deux points (cm)<input type="number" inputmode="decimal" id="fondCm" value="${esc(ZN.cm||'')}" placeholder="ex. 420"></label><div class="bar"><button class="pri" data-fd="cal"${n===2?'':' disabled'}>Continuer</button><button data-fd="undo"${n?'':' disabled'}>Effacer</button></div><p class="note">Une cote imprimée sur le plan convient. Une photo prise de biais fausse les mesures : pose le téléphone bien à plat au-dessus.</p>`;
    return $h`<label class="small" style="display:flex;gap:8px;align-items:center;min-height:44px"><input type="checkbox" id="fondSq"${ZN.sq!==false?' checked':''} style="width:22px;height:22px;min-height:0;accent-color:var(--acc)">Redresser les angles proches de 90°</label><div class="bar"><button class="pri" data-fd="ok"${n>2?'':' disabled'}>Créer les murs (${n} coins)</button><button data-fd="undo"${n?'':' disabled'}>Effacer le dernier point</button><button data-fd="recal">Refaire l'échelle</button></div>`},
  input(t){if(t.id==='fondCm')ZN.cm=t.value},change(t){if(t.id==='fondSq')ZN.sq=t.checked},
  click(d){const Z=ZN,k=d.fd;if(!k)return;if(k==='undo'){Z.pts.pop();znPanel();znDraw()}
    else if(k==='recal'){Z.step='cal';Z.pts=Z.p.cal?[Z.p.cal.a,Z.p.cal.b].map(q=>[...q]):[];znPanel();znDraw()}
    else if(k==='cal'){const v=+Z.cm,l=segPx(...Z.pts);if(!(v>=10&&v<=10000)||l<5)return toast($t('Donne une longueur entre 10 et 10 000 cm, et écarte bien les deux points.'));Z.k=v/l;Z.p.cal={a:Z.pts[0],b:Z.pts[1],cm:v};phPut(Z.p);Z.step='trace';Z.pts=[];Z.z={s:1,x:0,y:0};znPanel();znDraw()}
    else if(k==='ok')fondApply()}};
function fondApply(){const Z=ZN,r=room(),R=traceWalls(Z.pts,Z.k,Z.sq!==false),a=Math.abs(area(poly({walls:R.walls})))/1e4;if(a<.5||a>1000||R.walls.some(w=>w.len<5))return toast($t('Ce contour ne ressemble pas à une pièce : vérifie les points et l\'échelle.'));
  const old=JSON.stringify({w:r.walls,o:r.ops,f:r.fond||null,p:r.paint,d:r.diag}),t=R.rot*Math.PI/180,X=R.o[0]*R.k,Y=R.o[1]*R.k;r.walls=R.walls;r.diag='';r.ops.forEach(o=>{if(o.wall>=r.walls.length)o.wall=r.walls.length-1});r.paint=cleanPaint(r.paint,r.walls.length);
  r.fond=cleanFond({ph:Z.id,k:R.k,rot:R.rot,x:-(X*Math.cos(t)-Y*Math.sin(t)),y:-(X*Math.sin(t)+Y*Math.cos(t)),iw:Z.img.naturalWidth,ih:Z.img.naturalHeight,op:.6});
  znClose();S.view='2d';$$('[data-view]').forEach(x=>x.classList.toggle('on',x.dataset.view==='2d'));show2D();save();all();$('#sheet').scrollIntoView({behavior:'smooth',block:'center'});
  toast($h`${r.walls.length} murs créés, ${a.toLocaleString(LOC,{maximumFractionDigits:1})} m². Vérifie une ou deux cotes au mètre ruban.`,()=>{const o=JSON.parse(old);r.walls=o.w;r.ops=o.o;r.fond=o.f;r.paint=o.p;r.diag=o.d;save();all()})}
function fondOpen(id){const p=PH.get(id);if(!p)return;const c=p.cal;znOpen(id,'fond',c?{step:'trace',k:c.cm/segPx(c.a,c.b),cm:c.cm}:{step:'cal'})}
{const _ps=planSVG;planSVG=function(r,opt={}){const s=_ps(r,opt),f=r.fond,p=f&&f.show&&PH.get(f.ph);if(!s||!p||opt.px||opt.items)return s;const i=s.indexOf('<polygon');if(i<0)return s;
  return s.slice(0,i)+`<image data-fond href="${p.url}" width="${f.iw}" height="${f.ih}" opacity="${f.op}" transform="translate(${f.x} ${f.y}) rotate(${f.rot}) scale(${f.k})" pointer-events="none"/>`+s.slice(i).replace('fill="#f1e7d6"',`fill="#f1e7d6" fill-opacity=".3"`)}}
function renderFond(){const el=$('#fondCard');if(!el)return;const r=room(),f=r.fond,p=f&&PH.get(f.ph),others=plans().filter(x=>!p||x.id!==p.id);
  el.innerHTML=$h`<h3>Plan existant en fond</h3><p class="lead">Tu as un plan de notaire, d'agence ou un croquis ? Importe son image, donne une longueur connue, puis touche les coins de la pièce : les murs se créent dessus.</p>
  ${p?$h`<div class="row" style="align-items:center"><label class="small" style="display:flex;gap:8px;align-items:center;min-height:44px"><input type="checkbox" id="fondShow"${f.show?' checked':''} style="width:22px;height:22px;min-height:0;accent-color:var(--acc)">Afficher sous le plan 2D</label><label class="f" style="margin:0">Opacité<input type="range" id="fondOp" min="10" max="100" step="5" value="${Math.round(f.op*100)}"></label></div><div class="bar"><button data-fondopen="${esc(p.id)}">Retracer la pièce</button><button class="danger" data-fonddel="${esc(p.id)}">Supprimer l'image</button></div>`:''}
  ${others.length?$h`<p class="small" style="margin:10px 0 6px">Plans déjà importés, utilisables pour une autre pièce :</p><div class="grid">${others.slice(0,6).map(x=>$h`<div class="ph"><img src="${x.url}" alt="Plan importé"><div class="bar"><button data-fondopen="${esc(x.id)}">Tracer ici</button><button class="danger" data-fonddel="${esc(x.id)}" aria-label="Supprimer">×</button></div></div>`).join('')}</div>`:''}
  <div class="bar"><label class="btn${p?'':` pri`}">Importer une image de plan<input type="file" accept="image/*" data-fondnew></label></div>
  <p class="note">Pour un PDF, fais une capture d'écran de la page. Un plan porte souvent un nom ou une adresse : recadre l'image avant de l'importer. Elle reste sur ce téléphone, mais elle est incluse si tu partages la sauvegarde complète.</p>`}

/* ---------- Papier peint ----------
   Un échantillon photographié est répété à l'échelle réelle sur les murs choisis dans la 3D, et l'app compte les rouleaux.
   Rangé dans r.papier : {ph, walls:[…], vw largeur réelle de la photo, lw largeur du rouleau, rl longueur, rap raccord, saut, prix}. */
function cleanPapier(p,n){if(!obj(p)||typeof p.ph!=='string'||!PHID.test(p.ph))return null;const q=(v,d,lo,hi)=>{const x=+v;return Number.isFinite(x)&&v!==''&&v!=null?Math.max(lo,Math.min(hi,x)):d};
  return{ph:p.ph,walls:[...new Set(arr(p.walls).map(Number).filter(i=>Number.isInteger(i)&&i>=0&&i<n))],vw:q(p.vw,53,2,1000),lw:q(p.lw,53,10,400),rl:q(p.rl,1005,100,10000),rap:q(p.rap,0,0,400),saut:p.saut===true,prix:q(p.prix,'',0,9999)}}
const paperOn=(r,i)=>!!(r&&r.papier&&PH.has(r.papier.ph)&&r.papier.walls.includes(i));
const wallTop=(r,i)=>slopesOf(r).length?Math.max(...slopeProfile(r,i)):+r.height||250;
function paperCalc(r){const p=r.papier;if(!p)return null;const by=p.walls.filter(i=>r.walls[i]).map(i=>{const H=wallTop(r,i),h=H+10;let cut=p.rap>0?Math.ceil(h/p.rap-1e-9)*p.rap:h;if(p.rap>0&&p.saut)cut+=p.rap/2;return{i,H,cut,n:Math.ceil((+r.walls[i].len||0)/p.lw-1e-9)}});
  const strips=by.reduce((s,x)=>s+x.n,0),cut=Math.max(0,...by.map(x=>x.cut)),per=cut?Math.floor(p.rl/cut+1e-9):0,rolls=per?Math.ceil(strips/per):0;return{by,strips,cut,per,rolls,cost:rolls*(+p.prix||0)}}
const PAPIMG=new Map();// photo → image décodée (ou promesse en cours)
function paperImg(id){const e=PAPIMG.get(id);if(e)return e;const p=PH.get(id);if(!p)return null;const o={img:null,p:null};o.p=blobImg(p.blob).then(i=>{o.img=i}).catch(()=>{});PAPIMG.set(id,o);return o}
async function paperReady(r){if(r.papier&&r.papier.walls.length){const o=paperImg(r.papier.ph);if(o)await o.p}}
function paperTex(p){const o=paperImg(p.ph);if(!o||!o.img)return null;if(o.t&&o.vw===p.vw)return o.t;const im=o.img,k=Math.min(1,1024/Math.max(im.naturalWidth,im.naturalHeight)),c=document.createElement('canvas');c.width=Math.max(1,Math.round(im.naturalWidth*k));c.height=Math.max(1,Math.round(im.naturalHeight*k));c.getContext('2d').drawImage(im,0,0,c.width,c.height);
  const t=new THREE.CanvasTexture(c),w=p.vw/100;t.wrapS=t.wrapT=THREE.RepeatWrapping;t.repeat.set(1/w,1/(w*im.naturalHeight/im.naturalWidth));t.anisotropy=8;o.t=t;o.vw=p.vw;return t}
{const _bs=buildScene;buildScene=function(r){const B=_bs(r),p=r.papier;if(p&&p.walls.length&&PH.has(p.ph)){const t=paperTex(p);if(t)p.walls.forEach(i=>{const m=B.wallMats[i];if(m){m.map=t;m.color.set('#ffffff');m.needsUpdate=true}});else{const o=paperImg(p.ph);if(o)o.p.then(()=>{if(o.img&&S.view==='3d'&&S.tab==='piece'&&room()===r)show3D()})}}return B}}
{const _bp=buildPrompt;buildPrompt=function(){const t=_bp(),r=room(),w=r.papier?r.papier.walls.filter(i=>paperOn(r,i)):[];return w.length?t+'\n'+$h`Papier peint à motif prévu sur : ${w.map(i=>$h`mur ${L(i)}`).join(', ')}.`:t}}
function renderPapier(){const el=$('#paperCard');if(!el)return;const r=room(),p=r.papier,ph=p&&PH.get(p.ph),C=ph?paperCalc(r):null;
  const f=(k,l,v)=>$h`<label class="f">${l}<input type="number" inputmode="decimal" data-pp="${k}" value="${esc(v)}"></label>`;
  el.innerHTML=$h`<h3>Papier peint</h3><p class="lead">Photographie un échantillon bien à plat : le motif se répète à sa vraie taille sur tes murs en 3D, et l'app compte les rouleaux.</p>
  ${ph?$h`<div class="item"><div class="top"><img class="thumb" src="${ph.url}" alt="Échantillon de papier peint"><span style="flex:1" class="small">Échantillon</span><button class="ghost danger" data-ppdel>Retirer</button></div>
    <p class="small" style="margin:0 0 6px">Murs à tapisser</p><div class="chips">${r.walls.map((w,i)=>$h`<button class="chip${p.walls.includes(i)?' on':''}" data-ppwall="${i}" aria-pressed="${p.walls.includes(i)}" aria-label="Papier peint sur le mur ${L(i)}">${L(i)} · ${cm(+w.len||0)}</button>`).join('')}</div>
    <div class="row3" style="margin-top:10px">${f('vw',$t('Largeur réelle de la photo (cm)'),p.vw)}${f('lw',$t('Largeur du rouleau (cm)'),p.lw)}${f('rl',$t('Longueur du rouleau (cm)'),p.rl)}${f('rap',$t('Raccord du motif (cm)'),p.rap)}${f('prix',$t('Prix du rouleau (€)'),p.prix)}</div>
    <label class="small" style="display:flex;gap:8px;align-items:center;min-height:44px"><input type="checkbox" data-pp="saut"${p.saut?' checked':''} style="width:22px;height:22px;min-height:0;accent-color:var(--acc)">Raccord sauté (motif décalé d'un lé à l'autre)</label></div>
    ${!p.walls.length?$h`<p class="small">Choisis au moins un mur.</p>`:!C.per?$h`<div class="msg w">Un lé de ${cm(C.cut)} est plus long que le rouleau : vérifie la longueur et le raccord.</div>`:$h`<div class="res" style="margin-top:0"><div class="big">${C.rolls} rouleau${C.rolls>1?'x':''}</div><p class="small" style="margin:6px 0 0">${C.strips} lés de ${cm(C.cut)}, ${C.per} par rouleau${C.cost?$h` · ${fmtE(C.cost)}`:''}.</p></div>
    <div class="bar"><button data-pp3d>Voir en 3D</button><button data-ppshop>Ajouter aux courses</button></div><p class="note">10 cm de marge par lé. Portes et fenêtres ne sont pas déduites : elles couvrent les chutes. Prends des rouleaux du même numéro de bain, et un de plus si le motif est grand. Ces murs ne comptent plus dans la peinture.</p>`}`:''}
  <div class="bar"><label class="btn${ph?'':` pri`}">${ph?$t('Changer l\'échantillon'):$t('Photo de l\'échantillon')}<input type="file" accept="image/*" data-ppnew></label></div>`}
const papRefresh=()=>{save();renderPapier();renderPeint();if(S.view==='3d'&&S.tab==='piece')show3D()};
async function dropPhoto(id){const p=PH.get(id);if(!p)return;PH.delete(id);PAPIMG.delete(id);await phDel(id);if(p.url)URL.revokeObjectURL(p.url)}
{const cs=cleanState;cleanState=function(raw){const o=cs(raw);if(o)o.rooms.forEach(r=>{r.fond=cleanFond(r.fond);r.papier=cleanPapier(r.papier,r.walls.length)});return o};
 const _al=all;all=function(){_al.apply(this,arguments);renderFond();renderPapier()};const _rw=renderWalls;renderWalls=function(){_rw.apply(this,arguments);const p=room().papier;if(p)p.walls=p.walls.filter(i=>i<room().walls.length);renderPapier()}}
document.addEventListener('change',async e=>{const t=e.target;if(!t.dataset||!S)return;const r=room();
  if('fondnew' in t.dataset||'ppnew' in t.dataset){const f=t.files[0],fond='fondnew' in t.dataset;t.value='';if(!f)return;let blob;try{blob=await shrink(f,fond?3000:1600)}catch(x){return toast($t('Une image n\'a pas pu être lue.'))}
    const p=await putImage(blob,{room:r.id,kind:fond?'plan':'paper'});if(fond){renderFond();fondOpen(p.id)}else{const old=r.papier;if(old&&!S.rooms.some(x=>x!==r&&x.papier&&x.papier.ph===old.ph))dropPhoto(old.ph);r.papier=cleanPapier({...(old||{walls:[0]}),ph:p.id},r.walls.length);papRefresh()}return}
  if(t.id==='fondShow'&&r.fond){r.fond.show=t.checked;save();drawPlan();return}
  if(t.dataset.pp&&r.papier){r.papier=cleanPapier({...r.papier,[t.dataset.pp]:t.type==='checkbox'?t.checked:t.value},r.walls.length);papRefresh()}});
document.addEventListener('input',e=>{if(e.target.id==='fondOp'&&S&&room().fond){room().fond.op=+e.target.value/100;const im=$('#planBox [data-fond]');if(im)im.setAttribute('opacity',room().fond.op);save()}});
document.addEventListener('click',e=>{const b=e.target.closest&&e.target.closest('[data-fondopen],[data-fonddel],[data-ppwall],[data-ppdel],[data-pp3d],[data-ppshop]');if(!b||!S)return;const d=b.dataset,r=room(),p=r.papier;
  if(d.fondopen)return fondOpen(d.fondopen);
  if(d.fonddel){const id=d.fonddel,used=S.rooms.filter(x=>x.fond&&x.fond.ph===id);const ph=PH.get(id),olds=used.map(x=>[x,x.fond]);PH.delete(id);used.forEach(x=>x.fond=null);save();renderFond();drawPlan();let back=false;toast($t('Plan supprimé, les murs restent.'),()=>{back=true;PH.set(id,ph);olds.forEach(([x,f])=>x.fond=f);save();renderFond();drawPlan()});setTimeout(()=>{if(!back)phDel(id)},5200);return}
  if(!p)return;if(d.ppwall!=null){const i=+d.ppwall;p.walls=p.walls.includes(i)?p.walls.filter(x=>x!==i):[...p.walls,i].sort((a,c)=>a-c);papRefresh()}
  else if('ppdel' in d){r.papier=null;papRefresh();toast($t('Papier peint retiré'),()=>{r.papier=p;papRefresh()})}
  else if('pp3d' in d){S.view='3d';$$('[data-view]').forEach(x=>x.classList.toggle('on',x.dataset.view==='3d'));show3D();save();$('#sheet').scrollIntoView({behavior:'smooth',block:'center'})}
  else{const C=paperCalc(r),x={id:uid(),name:$h`Papier peint · rouleau ${fmt(p.lw)} × ${fmt(p.rl)} cm`,w:'',d:'',h:'',price:p.prix,qty:C.rolls,url:'',bought:false};r.shop.push(x);save();renderShop();toast($h`${C.rolls} rouleau${C.rolls>1?'x':''} ajouté${C.rolls>1?'s':''} aux courses`,()=>{r.shop=r.shop.filter(y=>y!==x);save();renderShop()})}});
Object.assign(window.__deco,{maxFit,vis:VIS,visStart,visEnd,visGo,visFree,traceWalls,fondOpen,paperCalc,renderPapier,snap3D,show3D,plans,cleanState:x=>cleanState(x)});
/* ---------- Formes de meubles ----------
   it.forme : '' (rectangle), 'ovale' (rond si largeur = profondeur), 'L' (angle) ou 'esc' (escalier). Les contrôles, le plan et
   la 3D suivent la vraie forme. Pour un L, le dos est le grand côté : ld est la profondeur de l'assise, lw la largeur du retour,
   lc le côté du retour vu depuis l'avant du meuble (d ou g sur le plan, dos en haut). */
const FORMES={'':'Rectangle',ovale:'Rond ou ovale',L:'En L (angle)'};
function shapeOf(it){return MULTI[it.multi]?'':it.forme==='ovale'||it.forme==='L'||it.forme==='esc'?it.forme:''}
const inR=(v,lo,hi,d)=>{v=+v;return Math.max(lo,Math.min(hi,v>0?v:d))};
const shapeLd=it=>inR(it.ld,5,+it.d||5,it.d*.6),shapeLw=it=>inR(it.lw,5,+it.w||5,it.w*.4);
function shapeL(it){const a=it.w/2,b=it.d/2,m=shapeLd(it)-b,k=shapeLw(it);return it.lc==='g'?[[-a,-b],[a,-b],[a,m],[k-a,m],[k-a,b],[-a,b]]:[[-a,-b],[a,-b],[a,b],[a-k,b],[a-k,m],[-a,m]]}
function shapeLParts(it){const a=it.w/2,b=it.d/2,m=shapeLd(it)-b,k=shapeLw(it),u=it.lc==='g'?[-a,k-a]:[a-k,a];return[[[-a,-b],[a,-b],[a,m],[-a,m]],[[u[0],-b],[u[1],-b],[u[1],b],[u[0],b]]]}
function shapePath(it){const a=(+it.w||0)/2,b=(+it.d||0)/2,F=shapeOf(it);if(F==='ovale')return`M${-a} 0A${a} ${b} 0 1 1 ${a} 0A${a} ${b} 0 1 1 ${-a} 0Z`;if(F==='L')return'M'+shapeL(it).map(p=>p.join(' ')).join('L')+'Z';
  const k=Math.min(3,a,b);return`M${k-a} ${-b}H${a-k}Q${a} ${-b} ${a} ${k-b}V${b-k}Q${a} ${b} ${a-k} ${b}H${k-a}Q${-a} ${b} ${-a} ${b-k}V${k-b}Q${-a} ${-b} ${k-a} ${-b}Z`}
const stairN=it=>Math.max(2,Math.min(40,Math.round(+it.nm||(+it.h||250)/18)));
// Les marches montent de l'avant du meuble (bas du dessin) vers l'arrière ; la flèche donne le sens de montée.
function stairSVG(it){const n=stairN(it),a=it.w/2,b=it.d/2;let s='';for(let i=1;i<n;i++){const y=b-it.d*i/n;s+=`M${-a} ${y}H${a}`}return`<path d="${s}" stroke="#1f2a2e" stroke-width="1" fill="none"/><path d="M0 ${b-6}V${12-b}M-8 ${22-b}L0 ${12-b}L8 ${22-b}" stroke="#2f5bea" stroke-width="2.5" fill="none"/>`}
function shapeGeo(it){const T=THREE,w=it.w/100,d=it.d/100,h=(+it.h||50)/100,F=shapeOf(it);if(F==='ovale'){const g=new T.CylinderGeometry(.5,.5,h,40);g.scale(w,1,d);return g}
  if(F==='L'){const g=new T.ExtrudeGeometry(new T.Shape(shapeL(it).map(([u,v])=>new T.Vector2(u/100,-v/100))),{depth:h,bevelEnabled:false});g.rotateX(-Math.PI/2);g.translate(0,-h/2,0);return g}
  if(F==='esc'){const n=stairN(it),P=[[-d/2,0]];/* profil vu de côté : x = de l'avant vers l'arrière, y = hauteur */for(let i=0;i<n;i++)P.push([-d/2+d*i/n,h*(i+1)/n],[-d/2+d*(i+1)/n,h*(i+1)/n]);P.push([d/2,0]);const g=new T.ExtrudeGeometry(new T.Shape(P.map(p=>new T.Vector2(...p))),{depth:w,bevelEnabled:false});g.translate(0,-h/2,-w/2);g.rotateY(Math.PI/2);return g}
  return new T.BoxGeometry(w,h,d)}
function shapeUV(g){const p=g.attributes.position,n=g.attributes.normal,u=new Float32Array(p.count*2);for(let i=0;i<p.count;i++){const ax=Math.abs(n.getX(i)),ay=Math.abs(n.getY(i));u[2*i]=ay>.5?p.getX(i):ax>.7?p.getZ(i):p.getX(i);u[2*i+1]=ay>.5?p.getZ(i):p.getY(i)}g.setAttribute('uv',new THREE.BufferAttribute(u,2));return g}
/* Meubles à la vraie forme dans la 3D réaliste ; un modèle importé (GLB) passe avant tout. */
{const _ri=realItem;realItem=function(it,i){const F=shapeOf(it),G=it.glb&&glbGet(it.glb);if(!F&&!(G&&G.obj))return _ri(it,i);
  const T=THREE,w=it.w/100,d=it.d/100,h=(+it.h||50)/100,g0=new T.Group(),nm=$fr(it.name),lk=itemLook(it,i),P=S.profile.palette,put=(ge,mat,x=0,y=0,z=0)=>{const m=new T.Mesh(shapeUV(ge),mat);m.position.set(x,y,z);m.castShadow=m.receiveShadow=true;g0.add(m);return m};
  if(G&&G.obj){const o=G.obj.clone();o.scale.set(w/G.size[0],h/G.size[1],d/G.size[2]);g0.add(o)}
  else if(F==='esc')put(shapeGeo(it),lookMat(lk.wood?lk:{wood:'clair'}),0,h/2);
  else if(F==='ovale'){const table=/table|gu[ée]ridon|bureau/i.test(nm)&&h>.25,m=lookMat(lk);if(table){put(shapeGeo({...it,h:4}),m,0,h-.02);const r=Math.max(.03,Math.min(w,d)*.06);put(new T.CylinderGeometry(r,r,h-.06,20),m,0,(h-.06)/2);put(new T.CylinderGeometry(Math.min(w,d)*.24,Math.min(w,d)*.28,.03,28),m,0,.015)}else put(shapeGeo(it),m,0,h/2)}
  else if(/canap|sofa|banquette|m[ée]ridienne/i.test(nm)){const m=new T.MeshStandardMaterial({color:lk.col||P[1]||'#a3b1a0',map:fabricTex(),roughness:1}),sh=Math.min(.44,h*.6),bt=.2,ld=shapeLd(it)/100,lw=shapeLw(it)/100,sg=it.lc==='g'?-1:1;
    put(shapeGeo({...it,h:sh*100}),m,0,sh/2);put(new T.BoxGeometry(w,h-.02,bt),m,0,h/2,-d/2+bt/2);put(new T.BoxGeometry(.14,h*.75,ld),m,-sg*(w/2-.07),h*.375,-d/2+ld/2);put(new T.BoxGeometry(.14,h*.75,d*.8),m,sg*(w/2-.07),h*.375,-d/2+d*.4);
    const cu=m.clone();cu.color.offsetHSL(0,0,.03);put(new T.BoxGeometry(w-lw-.18,.1,ld-bt-.04),cu,-sg*(lw/2-.02),sh+.05,-d/2+bt+(ld-bt)/2);put(new T.BoxGeometry(lw-.18,.1,d-bt-.06),cu,sg*(w/2-lw/2-.05),sh+.05,-d/2+bt+(d-bt)/2)}
  else put(shapeGeo(it),lookMat(lk),0,h/2);
  if(!F||F==='ovale'){const s=new T.Mesh(new T.PlaneGeometry(w*1.45+.12,d*1.45+.12),new T.MeshBasicMaterial({color:0,map:blobTex(),transparent:true,opacity:.45,depthWrite:false}));s.rotation.x=-Math.PI/2;s.position.y=.003;s.renderOrder=1;g0.add(s)}
  g0.position.set(it.x/100,0,it.y/100);g0.rotation.y=-(it.rot||0)*Math.PI/180;return g0}}
{const _ri=renderItems;renderItems=function(){_ri.apply(this,arguments);room().items.forEach(it=>{const b=document.querySelector(`#itemCard [data-delitem="${CSS.escape(it.id)}"]`),box=b&&b.closest('.item');if(!box)return;const id=esc(it.id),F=shapeOf(it),n=(k,l,v)=>$h`<label class="f">${l}<input type="number" inputmode="decimal" data-fo="${id}.${k}" value="${esc(v)}"></label>`,G=it.glb&&PH.get(it.glb);
  box.insertAdjacentHTML('beforeend',F==='esc'?$h`<div class="row3">${n('nm',$t('Marches'),stairN(it))}</div><p class="small" style="margin:0">Le côté libre, à l'avant, est le bas de l'escalier. Tourne-le avec « Rotation ».</p>`:
   $h`<div class="row3">${MULTI[it.multi]?'':$h`<label class="f">Forme<select data-fo="${id}.forme">${Object.entries(FORMES).map(([k,t])=>$h`<option value="${k}"${F===k?' selected':''}>${$t(t)}</option>`).join('')}</select></label>`}${F==='L'?n('ld',$t('Profondeur de l\'assise'),Math.round(shapeLd(it)))+n('lw',$t('Largeur du retour'),Math.round(shapeLw(it)))+$h`<label class="f">Retour, dos en haut<select data-fo="${id}.lc"><option value="d"${it.lc!=='g'?' selected':''}>à droite</option><option value="g"${it.lc==='g'?' selected':''}>à gauche</option></select></label>`:''}</div>
   <div class="bar" style="margin:0">${G?$h`<span class="small" style="align-self:center">Modèle 3D importé</span><button class="ghost danger" data-glbdel="${id}">Retirer le modèle</button>`:$h`<label class="btn">Modèle 3D (.glb)<input type="file" accept=".glb,model/gltf-binary" data-glbnew="${id}"></label>`}</div>`)})}}
document.addEventListener('change',e=>{const t=e.target;if(!t.dataset||!t.dataset.fo||!S)return;const[id,k]=t.dataset.fo.split('.'),it=room().items.find(i=>i.id===id);if(!it)return;
  if(k==='forme'){it.forme=ENUMS.forme.includes(t.value)?t.value:'';if(it.forme==='L'&&!(+it.ld>0)){it.ld=Math.round(it.d*.6);it.lw=Math.round(it.w*.4);it.lc='d'}}else if(k==='lc')it.lc=t.value==='g'?'g':'d';else if(['ld','lw','nm'].includes(k))it[k]=t.value===''?'':Math.max(1,+t.value||1);refreshAll()});

/* ---------- Modèles 3D importés (GLB) ----------
   Lecteur volontairement limité : tout doit être dans le fichier. Une adresse (uri), une extension obligatoire inconnue, un index
   hors limites ou un fichier trop lourd font refuser l'import. Rien n'est téléchargé. Le modèle est ajusté aux cotes du meuble. */
const GLB_MAX=15e6,GLB_TRI=300000;
class GlbError extends Error{}
function parseGLB(buf){const no=m=>{throw new GlbError(m)},V0=new DataView(buf);if(buf.byteLength>GLB_MAX)no($t('Fichier trop lourd : 15 Mo au plus.'));
  if(buf.byteLength<20||V0.getUint32(0,true)!==0x46546C67||V0.getUint32(4,true)!==2)no($t('Ce fichier n\'est pas un modèle GLB (glTF 2.0).'));
  let o=12,J=null,bin=null;while(o+8<=buf.byteLength){const n=V0.getUint32(o,true),t=V0.getUint32(o+4,true);o+=8;if(o+n>buf.byteLength)no($t('Fichier GLB incomplet.'));if(t===0x4E4F534A&&!J){try{J=JSON.parse(new TextDecoder().decode(new Uint8Array(buf,o,n)))}catch(e){no($t('Fichier GLB illisible.'))}}else if(t===0x004E4942&&!bin)bin=new Uint8Array(buf,o,n);o+=n}
  if(!obj(J)||!bin)no($t('Fichier GLB illisible.'));
  if([...arr(J.buffers),...arr(J.images)].some(x=>obj(x)&&x.uri!=null))no($t('Ce modèle renvoie à des fichiers extérieurs : réexporte-le en un seul fichier .glb.'));
  const ext=arr(J.extensionsRequired).filter(x=>!/^KHR_materials_/.test(x));if(ext.length)no(ext.some(x=>/draco|meshopt/i.test(x))?$t('Modèle compressé (Draco ou Meshopt) : réexporte-le sans compression.'):$t('Ce modèle utilise une option que l\'app ne sait pas lire.'));
  const view=i=>{const v=arr(J.bufferViews)[i];if(!obj(v)||(v.buffer||0)!==0)no($t('Fichier GLB illisible.'));const a=v.byteOffset||0,n=v.byteLength;if(!(Number.isInteger(a)&&Number.isInteger(n)&&a>=0&&n>=0&&a+n<=bin.length))no($t('Fichier GLB illisible.'));return{a,n,st:v.byteStride||0}};
  const CT={5120:[1,'getInt8',127],5121:[1,'getUint8',255],5122:[2,'getInt16',32767],5123:[2,'getUint16',65535],5125:[4,'getUint32',1],5126:[4,'getFloat32',1]},NC={SCALAR:1,VEC2:2,VEC3:3,VEC4:4},dv=new DataView(bin.buffer,bin.byteOffset,bin.length);
  const acc=(i,nc)=>{const A=arr(J.accessors)[i];if(!obj(A)||A.sparse||A.bufferView==null||!CT[A.componentType]||NC[A.type]!==nc)no($t('Ce modèle utilise une option que l\'app ne sait pas lire.'));const[sz,fn,mx]=CT[A.componentType],v=view(A.bufferView),n=A.count,st=v.st||sz*nc,off=A.byteOffset||0;
    if(!(Number.isInteger(n)&&n>0&&n<=GLB_TRI*3&&Number.isInteger(off)&&off>=0&&st>=sz*nc&&off+st*(n-1)+sz*nc<=v.n))no($t('Fichier GLB illisible.'));const out=nc===1?new Uint32Array(n):new Float32Array(n*nc);
    for(let k=0;k<n;k++)for(let c=0;c<nc;c++){let x=dv[fn](v.a+off+k*st+c*sz,true);if(A.normalized&&A.componentType!==5126)x=Math.max(-1,x/mx);if(!Number.isFinite(x))no($t('Fichier GLB illisible.'));out[k*nc+c]=x}return out};
  const prims=[];let tri=0,nodes=0;const T=THREE,lo=[1e9,1e9,1e9],hi=[-1e9,-1e9,-1e9],num3=(v,d)=>Array.isArray(v)&&v.length===d.length&&v.every(Number.isFinite)?v:d;
  const walk=(i,M,depth)=>{const N=arr(J.nodes)[i];if(!obj(N)||depth>32||++nodes>3000)no($t('Fichier GLB illisible.'));const m=new T.Matrix4();if(Array.isArray(N.matrix)&&N.matrix.length===16&&N.matrix.every(Number.isFinite))m.fromArray(N.matrix);else m.compose(new T.Vector3(...num3(N.translation,[0,0,0])),new T.Quaternion(...num3(N.rotation,[0,0,0,1])),new T.Vector3(...num3(N.scale,[1,1,1])));m.premultiply(M);
    if(N.mesh!=null)arr((arr(J.meshes)[N.mesh]||{}).primitives).forEach(p=>{if(!obj(p)||(p.mode??4)!==4||!obj(p.attributes)||p.attributes.POSITION==null)return;const pos=acc(p.attributes.POSITION,3),n=pos.length/3,idx=p.indices!=null?acc(p.indices,1):null;tri+=(idx?idx.length:n)/3;if(tri>GLB_TRI)no($t('Modèle trop détaillé : 300 000 triangles au plus.'));if(idx&&idx.some(x=>x>=n))no($t('Fichier GLB illisible.'));
      const get=(k,c)=>{if(p.attributes[k]==null)return null;const a=acc(p.attributes[k],c);return a.length/c===n?a:null},v=new T.Vector3();for(let k=0;k<n;k++){v.fromArray(pos,k*3).applyMatrix4(m).toArray(pos,k*3);for(let c=0;c<3;c++){lo[c]=Math.min(lo[c],pos[k*3+c]);hi[c]=Math.max(hi[c],pos[k*3+c])}}
      const nor=get('NORMAL',3);if(nor){const q=new T.Matrix3().getNormalMatrix(m);for(let k=0;k<n;k++)v.fromArray(nor,k*3).applyMatrix3(q).normalize().toArray(nor,k*3)}prims.push({pos,nor,uv:get('TEXCOORD_0',2),idx,mat:p.material,flip:m.determinant()<0})});
    arr(N.children).forEach(c=>walk(c,m,depth+1))};
  const sc=arr(J.scenes)[J.scene||0],roots=obj(sc)?arr(sc.nodes):arr(J.nodes).map((_,i)=>i).filter(i=>!arr(J.nodes).some(n=>arr(n&&n.children).includes(i)));roots.forEach(i=>walk(i,new T.Matrix4(),0));
  if(!prims.length)no($t('Aucune forme lisible dans ce modèle.'));const size=hi.map((v,c)=>v-lo[c]);if(size.some(v=>!(v>1e-6)))no($t('Aucune forme lisible dans ce modèle.'));
  const mats=arr(J.materials).slice(0,200).map(m=>{const p=obj(m)&&obj(m.pbrMetallicRoughness)?m.pbrMetallicRoughness:{},tx=p.baseColorTexture&&arr(J.textures)[p.baseColorTexture.index],im=tx&&arr(J.images)[tx.source];let img=null;if(im&&im.bufferView!=null&&PH_TYPES.includes(im.mimeType)){const v=view(im.bufferView);img=new Blob([bin.slice(v.a,v.a+v.n)],{type:im.mimeType})}
    return{col:num3(p.baseColorFactor,[1,1,1,1]),metal:Number.isFinite(p.metallicFactor)?p.metallicFactor:1,rough:Number.isFinite(p.roughnessFactor)?p.roughnessFactor:1,img,blend:!!m&&m.alphaMode==='BLEND',mask:!!m&&m.alphaMode==='MASK',two:!!m&&m.doubleSided===true}});
  return{prims,mats,size,lo,tri:Math.round(tri)}}
async function buildGLB(D){const T=THREE,g=new T.Group(),srgb=v=>Math.pow(Math.max(0,Math.min(1,v)),1/2.2),def=new T.MeshStandardMaterial({color:'#c9c4ba',roughness:.8,side:T.DoubleSide});
  const mats=await Promise.all(D.mats.map(async m=>{const o={color:new T.Color(...m.col.slice(0,3).map(srgb)),roughness:Math.max(0,Math.min(1,m.rough)),metalness:Math.min(.4,Math.max(0,m.metal)),side:m.two?T.DoubleSide:T.FrontSide};if(m.blend&&m.col[3]<1||m.blend&&m.img){o.transparent=true;o.opacity=Math.max(.05,Math.min(1,m.col[3]))}if(m.mask)o.alphaTest=.5;
    if(m.img){try{const im=await blobImg(m.img),k=Math.min(1,1024/Math.max(im.naturalWidth,im.naturalHeight)),c=document.createElement('canvas');c.width=Math.max(1,Math.round(im.naturalWidth*k));c.height=Math.max(1,Math.round(im.naturalHeight*k));c.getContext('2d').drawImage(im,0,0,c.width,c.height);const t=new T.CanvasTexture(c);t.flipY=false;t.wrapS=t.wrapT=T.RepeatWrapping;t.anisotropy=4;o.map=t}catch(e){}}return new T.MeshStandardMaterial(o)}));
  D.prims.forEach(p=>{const ge=new T.BufferGeometry();ge.setAttribute('position',new T.BufferAttribute(p.pos,3));if(p.uv)ge.setAttribute('uv',new T.BufferAttribute(p.uv,2));if(p.idx)ge.setIndex(new T.BufferAttribute(p.idx,1));if(p.flip&&p.idx)for(let i=0;i<p.idx.length;i+=3){const a=p.idx[i];p.idx[i]=p.idx[i+1];p.idx[i+1]=a}
    if(p.nor)ge.setAttribute('normal',new T.BufferAttribute(p.nor,3));else ge.computeVertexNormals();ge.translate(-(D.lo[0]+D.size[0]/2),-D.lo[1],-(D.lo[2]+D.size[2]/2));const m=new T.Mesh(ge,mats[p.mat]||def);m.castShadow=m.receiveShadow=true;g.add(m)});return g}
const GLBC=new Map();// modèle → {obj,size} une fois prêt, {bad} s'il est illisible
function glbGet(id){let e=GLBC.get(id);if(e)return e;const p=PH.get(id);if(!p)return null;e={obj:null,size:null};e.p=(async()=>{await loadThree();const D=parseGLB(await p.blob.arrayBuffer());e.obj=await buildGLB(D);e.size=D.size})().catch(x=>{e.bad=true;console.warn(x&&x.message)});GLBC.set(id,e);return e}
async function glbReady(r){await Promise.all(r.items.filter(i=>i.glb).map(i=>glbGet(i.glb)).filter(Boolean).map(e=>e.p))}
{const _bs=buildScene;buildScene=function(r){const wait=r.items.filter(i=>i.glb).map(i=>glbGet(i.glb)).filter(e=>e&&!e.obj&&!e.bad);if(wait.length)Promise.all(wait.map(e=>e.p)).then(()=>{if(wait.some(e=>e.obj)&&S.view==='3d'&&S.tab==='piece'&&room()===r)show3D()});return _bs(r)}}
{const _cp=cleanPhoto;cleanPhoto=function(p,ids){if(!obj(p)||p.kind!=='glb')return _cp(p,ids);if(typeof p.id!=='string'||!PHID.test(p.id)||typeof p.room!=='string'||!ids.room.has(p.room)||typeof p.data!=='string'||p.data.length>GLB_MAX*4/3+4||!/^Z2xURg[A-Za-z0-9+/]*={0,2}$/.test(p.data))return null;// « glTF » en tête ; le contenu est revérifié à l'affichage
  try{return{id:p.id,kind:'glb',room:p.room,inv:null,date:Number.isFinite(p.date)?p.date:Date.now(),blob:unb64(p.data,'model/gltf-binary')}}catch(e){return null}}}
async function glbImport(id,f){const r=room(),it=r.items.find(i=>i.id===id);if(!it||!f)return;if(f.size>GLB_MAX)return toast($t('Fichier trop lourd : 15 Mo au plus.'));let D;const buf=await f.arrayBuffer();
  try{await loadThree();D=parseGLB(buf)}catch(e){return modal($h`<h3>Modèle refusé</h3><div class="msg w">${esc(e instanceof GlbError?e.message:$t('Fichier GLB illisible.'))}</div><p class="small">L'app n'accepte que des modèles complets, sans lien extérieur. Beaucoup de logiciels savent exporter en « .glb ».</p><div class="bar"><button data-close>Fermer</button></div>`)}
  const p=await putImage(new Blob([buf],{type:'model/gltf-binary'}),{room:r.id,kind:'glb'}),old={glb:it.glb||null,w:it.w,d:it.d,h:it.h,forme:it.forme||''},c=D.size.map(v=>Math.round(v*100)),real=[c[0],c[2],c[1]].every(v=>v>=5&&v<=600);it.glb=p.id;it.forme='';if(real)Object.assign(it,{w:c[0],d:c[2],h:c[1]});refreshAll();
  toast(real?$h`Modèle ajouté, avec ses dimensions : ${c[0]} × ${c[2]} × ${c[1]} cm.`:$t('Modèle ajouté, ajusté aux dimensions du meuble : vérifie-les.'),()=>{Object.assign(it,old);refreshAll();glbSweep()})}
// Supprime les modèles que plus aucun meuble n'utilise, dans aucune pièce ni aucun scénario.
function glbSweep(){const used=new Set(S.rooms.flatMap(r=>[...r.items,...arr(r.scens).flatMap(s=>s.items)]).map(i=>i.glb).filter(Boolean));[...PH.values()].filter(p=>p.kind==='glb'&&!used.has(p.id)).forEach(p=>{GLBC.delete(p.id);dropPhoto(p.id)})}
document.addEventListener('change',e=>{const t=e.target;if(t.dataset&&t.dataset.glbnew){const f=t.files[0];t.value='';glbImport(t.dataset.glbnew,f)}});
document.addEventListener('click',e=>{const b=e.target.closest&&e.target.closest('[data-glbdel]');if(!b||!S)return;const it=room().items.find(i=>i.id===b.dataset.glbdel);if(!it)return;const g=it.glb;it.glb=null;refreshAll();let back=false;toast($t('Modèle 3D retiré'),()=>{back=true;it.glb=g;refreshAll()});setTimeout(()=>{if(!back)glbSweep()},5200)});

/* ---------- Sous-pentes et escalier ----------
   r.pentes : [{id, wall, hb hauteur au pied du mur, dep distance au mur où l'on retrouve la hauteur normale}]. La hauteur en un
   point est la plus basse de toutes les pentes ; elle sert à la 3D, aux surfaces à peindre, aux passages et aux meubles. */
const HEAD=150;// sous cette hauteur on ne compte plus un passage ; 180 cm sert à la surface habitable
function cleanPentes(a,n){return arr(a).filter(p=>obj(p)&&p.id&&Number.isInteger(+p.wall)&&+p.wall>=0&&+p.wall<n).slice(0,8).map(p=>({id:String(p.id).replace(/[^\w-]/g,'').slice(0,64)||uid(),wall:+p.wall,hb:Math.max(0,Math.min(990,+p.hb||0)),dep:Math.max(10,Math.min(2000,+p.dep||150))}))}
const slopesOf=r=>Array.isArray(r.pentes)?r.pentes.filter(p=>r.walls[p.wall]&&+p.hb<(+r.height||250)):[];
function heightAt(r,x,y,sl=slopesOf(r),W=wallInfo(r)){let h=+r.height||250;const H=h;for(const p of sl){const w=W[p.wall],t=(x-w.A[0])*w.nx+(y-w.A[1])*w.ny;h=Math.min(h,Math.max(0,p.hb+(H-p.hb)*t/p.dep))}return h}
function slopeProfile(r,i,n=200){const W=wallInfo(r),w=W[i],sl=slopesOf(r);return Array.from({length:n+1},(_,k)=>heightAt(r,w.A[0]+(w.B[0]-w.A[0])*k/n,w.A[1]+(w.B[1]-w.A[1])*k/n,sl,W))}
function slopeWallM2(r,i){const p=slopeProfile(r,i);let s=0;for(let k=1;k<p.length;k++)s+=(p[k]+p[k-1])/2;return s/(p.length-1)*(+r.walls[i].len||0)/1e4}
// Échantillonnage de la pièce : part de la surface au-dessus de 180 cm et allongement du plafond dû aux pentes.
function slopeStats(r){const P=poly(r),b=bbox(r),sl=slopesOf(r),W=wallInfo(r),H=+r.height||250,st=Math.max(2,Math.sqrt((b.X1-b.X0)*(b.Y1-b.Y0)/20000));let n=0,hi=0,f=0;
  for(let y=b.Y0+st/2;y<b.Y1;y+=st)for(let x=b.X0+st/2;x<b.X1;x+=st){if(!inPoly(x,y,P))continue;n++;let h=H,k=1;for(const p of sl){const w=W[p.wall],g=(H-p.hb)/p.dep,v=p.hb+g*((x-w.A[0])*w.nx+(y-w.A[1])*w.ny);if(v<h){h=v;k=Math.sqrt(1+g*g)}}if(h>=180)hi++;f+=k}return n?{hi:hi/n,ceil:f/n}:{hi:1,ceil:1}}
const ceilM2=r=>roomM2(r)*(slopesOf(r).length?slopeStats(r).ceil:1);
// Partie d'un contour du côté où f ≥ 0 (f affine).
function halfClip(P,f){const o=[];P.forEach((a,i)=>{const b=P[(i+1)%P.length],u=f(a),v=f(b);if(u>=0)o.push(a);if((u>=0)!==(v>=0)){const t=u/(u-v);o.push([a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t])}});return o}
{const _cg=circGrid;circGrid=function(r,items,skip){const G=_cg(r,items,skip),sl=slopesOf(r);if(!G||!sl.length)return G;const W=wallInfo(r);for(let j=0;j<G.ny;j++)for(let i=0;i<G.nx;i++){const k=j*G.nx+i;if(G.free[k]&&heightAt(r,G.x0+i*G.st,G.y0+j*G.st,sl,W)<HEAD)G.free[k]=0}return G};
 const _if=issuesFor;issuesFor=function(r,it,items,Z,W,Pl){const out=_if(r,it,items,Z,W,Pl),sl=slopesOf(r);if(!sl.length)return out;const h=Math.min(...corners(it).map(q=>heightAt(r,q[0],q[1],sl,W)));
   if(it.forme!=='esc'&&+it.h>h+.5)out.push({lv:'e',ids:[it.id],t:$h`${it.name||$t('Meuble')} touche la sous-pente : ${fmt(h)} cm de haut à cet endroit, il en fait ${fmt(it.h)}.`});return out};
 // Sous une pente basse, on atteint un meuble en se penchant : on ne signale que ceux qu'aucun passage n'approche à moins de 1 m.
 const _cr=circRun;circRun=function(r,items,skip){const C=_cr(r,items,skip),sl=slopesOf(r);if(!C||!sl.length)return C;const W=C.G.W;C.tgt.forEach(t=>{if(t.ok||!C.src)return;const c=corners(t.o);if(c.some(q=>heightAt(r,q[0],q[1],sl,W)<HEAD+40))t.ok=circNear(C.G,C.reach,c,100)});C.win.forEach(w=>{if(!w.ok&&C.src&&sl.some(p=>p.wall===w.o.wall))w.ok=true});return C};
 const _bs=buildScene;buildScene=function(r){const B=_bs(r),sl=slopesOf(r);if(!sl.length)return B;const T=THREE,W=wallInfo(r),H=(+r.height||250)/100,P=poly(r);B.clip=[];
   sl.forEach(p=>{const w=W[p.wall],g=(H*100-p.hb)/p.dep,A=w.A,dist=q=>(q[0]-A[0])*w.nx+(q[1]-A[1])*w.ny,n=new T.Vector3(g*w.nx,-1,g*w.ny),pl=new T.Plane(n,p.hb/100-g*(A[0]*w.nx+A[1]*w.ny)/100).normalize();B.clip.push(pl);
     const Q=halfClip(halfClip(P,q=>dist(q)+.01),q=>p.dep-dist(q));if(Q.length<3)return;const V2=Q.map(q=>new T.Vector2(q[0],q[1])),F=T.ShapeUtils.triangulateShape(V2,[]),ge=new T.BufferGeometry(),pos=[],uv=[];Q.forEach(q=>{const d=dist(q);pos.push(q[0]/100,(p.hb+g*d)/100-.004,q[1]/100);uv.push(((q[0]-A[0])*w.ux+(q[1]-A[1])*w.uy)/100,d/100)});
     ge.setAttribute('position',new T.Float32BufferAttribute(pos,3));ge.setAttribute('uv',new T.Float32BufferAttribute(uv,2));const ix=F.flat();ge.setIndex(ix);ge.computeVertexNormals();if(ge.attributes.normal.getY(0)>0){for(let i=0;i<ix.length;i+=3)[ix[i],ix[i+1]]=[ix[i+1],ix[i]];ge.setIndex(ix);ge.computeVertexNormals()}
     const me=new T.Mesh(ge,B.real?new T.MeshStandardMaterial({color:'#f3f0ea',emissive:'#d8d2c6',emissiveIntensity:.62,map:wallTex('peinture'),roughness:.95}):new T.MeshLambertMaterial({color:'#f3f0ea'}));me.userData.slope=true;B.sc.add(me);
     const ln=new T.LineLoop(new T.BufferGeometry().setAttribute('position',new T.Float32BufferAttribute(pos.map((v,i)=>i%3===1?v-.004:v),3)),new T.LineBasicMaterial({color:'#8d8778'}));B.sc.add(ln)});return B};
 const _ps=planSVG;planSVG=function(r,opt={}){const s=_ps(r,opt),sl=slopesOf(r);if(!s||!sl.length)return s;const W=wallInfo(r),P=poly(r),b=opt.box||planBox(r,opt.items||r.items),fs=Math.max(9,Math.max(b.vw,b.vh)/30),H=+r.height||250;let g='<g pointer-events="none" data-pente>';
   sl.forEach(p=>{const w=W[p.wall],D=q=>(q[0]-w.A[0])*w.nx+(q[1]-w.A[1])*w.ny,at=k=>halfClip(halfClip(P,q=>D(q)+.01),q=>k-D(q)),poly2=(Q,a)=>Q.length>2?`<polygon points="${Q.map(q=>q.map(v=>Math.round(v*10)/10).join(',')).join(' ')}" ${a}/>`:'',d18=Math.min(p.dep,(180-p.hb)/(H-p.hb)*p.dep);
     g+=poly2(at(p.dep),`fill="#6d5fa8" fill-opacity=".10" stroke="#6d5fa8" stroke-width="1.5" stroke-dasharray="9 5"`);if(d18>0)g+=poly2(at(d18),`fill="#6d5fa8" fill-opacity=".14"`);const m=w.len/2,k=Math.min(p.dep*.5,fs*1.6);
     g+=$h`<text x="${w.A[0]+w.ux*m+w.nx*k}" y="${w.A[1]+w.uy*m+w.ny*k}" font-size="${fs*.62}" fill="#4b3f82" text-anchor="middle" dominant-baseline="middle" stroke="#fbfaf6" stroke-width="3" paint-order="stroke">pente ${fmt(p.hb)} → ${fmt(H)} cm</text>`});
   g+='</g>';const i=s.indexOf('<g data-item');return i>0?s.slice(0,i)+g+s.slice(i):s.replace('</svg>',g+'</svg>')};
 const _bp=buildPrompt;buildPrompt=function(){const t=_bp(),r=room(),o=[],st=r.items.filter(i=>i.forme==='esc');slopesOf(r).forEach(p=>o.push($h`Plafond en pente au-dessus du mur ${L(p.wall)} : ${fmt(p.hb)} cm de haut contre le mur, hauteur normale à ${fmt(p.dep)} cm du mur.`));st.forEach(i=>o.push($h`Escalier existant de ${fmt(i.w)} × ${fmt(i.d)} cm, à garder à sa place.`));return o.length?t+'\n'+o.join('\n'):t};
 const cs=cleanState;cleanState=function(raw){const o=cs(raw);if(o)o.rooms.forEach(r=>{r.pentes=cleanPentes(r.pentes,r.walls.length)});return o};
 const _al=all;all=function(){_al.apply(this,arguments);renderPentes()};const _rw=renderWalls;renderWalls=function(){_rw.apply(this,arguments);const r=room();if(r.pentes)r.pentes=cleanPentes(r.pentes,r.walls.length);renderPentes()}}
function renderPentes(){const el=$('#penteCard');if(!el)return;const r=room(),L0=arr(r.pentes),H=+r.height||250,X=slopesOf(r).length?slopeStats(r):null,st=r.items.filter(i=>i.forme==='esc').length;
  el.innerHTML=$h`<h3>Sous-pentes et escalier</h3><p class="lead">Pièce sous les toits ? Indique la hauteur au pied du mur, et à quelle distance du mur tu retrouves le plafond normal (${fmt(H)} cm).</p>
  ${L0.map(p=>$h`<div class="item"><div class="row3"><label class="f">Mur<select data-pte="${esc(p.id)}.wall">${r.walls.map((w,i)=>$h`<option value="${i}"${p.wall===i?' selected':''}>Mur ${L(i)}</option>`).join('')}</select></label><label class="f">Hauteur au mur (cm)<input type="number" inputmode="decimal" data-pte="${esc(p.id)}.hb" value="${esc(p.hb)}"></label><label class="f">Distance (cm)<input type="number" inputmode="decimal" data-pte="${esc(p.id)}.dep" value="${esc(p.dep)}"></label></div>${p.hb>=H?$h`<div class="msg w">Hauteur supérieure ou égale au plafond : pente ignorée.</div>`:''}<button class="ghost danger" data-ptedel="${esc(p.id)}">Retirer la pente</button></div>`).join('')}
  ${X?$h`<div class="msg k" style="margin:0 0 10px">Sol : ${fmtM2(roomM2(r))}, dont ${fmtM2(roomM2(r)*X.hi)} à plus de 1,80 m de haut. Plafond et pentes : ${fmtM2(ceilM2(r))}.</div>`:''}
  <div class="bar"><button data-pteadd${L0.length>=8?' disabled':''}>＋ Sous-pente</button><button data-escadd>＋ Escalier</button></div>
  <p class="note">La pente suit tout l'alignement du mur. L'app en tient compte pour la 3D, la peinture, les passages (1,50 m de haut au moins) et la hauteur des meubles. L'escalier se déplace et se tourne comme un meuble${st?$t(' ; ses marches se règlent dans Meubler'):''}. La surface à plus de 1,80 m est une estimation, pas un mesurage légal.</p>`}
document.addEventListener('change',e=>{const t=e.target;if(!t.dataset||!t.dataset.pte||!S)return;const r=room(),[id,k]=t.dataset.pte.split('.'),p=arr(r.pentes).find(x=>x.id===id);if(!p||!['wall','hb','dep'].includes(k))return;p[k]=+t.value;r.pentes=cleanPentes(r.pentes,r.walls.length);penteRefresh()});
function penteRefresh(){refreshAll();renderPentes();renderPeint();renderPapier()}
document.addEventListener('change',e=>{if(e.target.dataset&&e.target.dataset.b==='room.height'&&S)renderPentes()});
document.addEventListener('click',e=>{const b=e.target.closest&&e.target.closest('[data-pteadd],[data-ptedel],[data-escadd]');if(!b||!S)return;const r=room(),d=b.dataset;
  if('pteadd' in d){const used=arr(r.pentes).map(p=>p.wall),w=r.walls.findIndex((_,i)=>!used.includes(i));r.pentes=[...arr(r.pentes),{id:uid(),wall:Math.max(0,w),hb:120,dep:150}];penteRefresh();return}
  if(d.ptedel){const old=r.pentes;r.pentes=old.filter(p=>p.id!==d.ptedel);penteRefresh();toast($t('Pente retirée'),()=>{r.pentes=old;penteRefresh()});return}
  // Un escalier fait partie de la pièce : il est ajouté à tous les scénarios, et déduit du revêtement de sol.
  const H=+r.height||250,it={id:uid(),inv:null,name:$t('Escalier'),w:80,d:260,h:H,x:0,y:0,rot:0,forme:'esc',nm:Math.round(H/18)},c=candidates(r,it,r.items).top[0],bb=bbox(r);if(c)Object.assign(it,{x:c.x,y:c.y,rot:c.rot});else Object.assign(it,{x:Math.round((bb.X0+bb.X1)/2),y:Math.round((bb.Y0+bb.Y1)/2)});
  it.key=it.id;r.scens.forEach(s=>s.items.push(s.items===r.items?it:{...it,id:uid()}));solState(r).fixed.push(it.id);S.sel=it.id;refreshAll();renderPentes();$('#sheet').scrollIntoView({behavior:'smooth',block:'center'});toast($t('Escalier ajouté : fais-le glisser à sa place.'))});
Object.assign(window.__deco,{corners,overlap,pdist,evaluate,parseGLB,glbGet,glbImport,heightAt,slopeStats,wallNet,ceilM2,cleanPentes,peCalc,solCalc,readBackup,buildBackup,refreshAll});
(async()=>{db=await openDB();await gemLoad();let st=null;try{st=await kvGet('state')}catch(e){}S=(st&&cleanState(st))||demo();await guideLoad(!st);
  try{(await phAll()).forEach(addPhotoMem)}catch(e){}
  await loadHist();if(!HIST.length)pushHist($t('Première version'));await loadBK();
  all();go(S.tab||'piece');undoTrack();renderUndo();$$('[data-view]').forEach(x=>x.classList.toggle('on',x.dataset.view===S.view));
  renderBKBanner();
  if(navigator.storage&&navigator.storage.persist)navigator.storage.persist().catch(()=>{});
  if('serviceWorker'in navigator&&location.protocol==='https:')navigator.serviceWorker.register('sw.js').catch(()=>{});
})();
}
