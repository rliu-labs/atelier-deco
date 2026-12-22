// Langue de l'interface : français par défaut, anglais au choix. Tout reste sur l'appareil, aucun service externe.
// La clé d'un texte est le texte français lui-même ; sa traduction est dans lang-en.js.
//   $t('texte')     traduit un texte simple (inchangé s'il n'a pas de traduction)
//   $fr(nom)      nom complété de ses équivalents français, pour les reconnaissances par mot-clé
//   $h`<p>…${x}…`   traduit un gabarit : chaque morceau de texte entre deux balises est une clé, où {0}, {1}… sont les valeurs
// Dans une traduction, {0?a:b} écrit « a » si la valeur 0 n'est pas vide, sinon « b » (accords, pluriels).
(root => {
const KEY='atelier-deco-langue',LANGS=['fr','en'];
let lang='fr';try{const v=root.localStorage&&root.localStorage.getItem(KEY);if(LANGS.includes(v))lang=v}catch(e){}
const EN=root.LANG_EN||(root.LANG_EN={});

/* ---------- Découpage d'un gabarit en clés ---------- */
const PH=/\u0001(\d+)\u0002/g,INLINE='(?:b|strong|em|i|u|br)';
const SPLIT=new RegExp(`(<(?!/?${INLINE}>)[/a-zA-Z!][^>]*>|\\n)`),ATTR=/(\s(?:aria-label|aria-valuetext|title|placeholder|alt)=")([^"]*)(")/g,VAL=/(\svalue=")([^"]*)(")/g;
// Unités, sigles et noms propres : rien à traduire si un morceau ne contient que cela.
const NEUTRAL=/^(?:cm|mm|km|lm|lx|px|kg|kWh|CO|IA|OK|PDF|PNG|max|min|Gemini|OpenAI|IKEA|data|https?)$/;
const words=k=>(k.replace(/\{\d+\}/g,' ').replace(/<[^>]*>|&#?\w+;/g,' ').match(/[A-Za-zÀ-ÖØ-öø-ÿœŒ]{2,}|(?<![A-Za-zÀ-ÿ])[àjP](?![A-Za-zÀ-ÿ])|\bl(?=')|n°|«/g)||[]).filter(w=>!NEUTRAL.test(w));
const norm=s=>s.replace(PH,'{$1}').replace(/[ \t\n]+/g,' ').trim();
// Morceaux successifs : {tag} (balise ou saut de ligne) ou {txt,key} ; dans une balise, seuls les attributs lisibles comptent.
function cut(strings){
  const sk=strings.reduce((a,s,i)=>a+(i?`\u0001${i-1}\u0002`:'')+s,''),out=[];
  sk.split(SPLIT).forEach((p,i)=>{if(!p)return;
    if(i%2===0){out.push({t:p,key:keyOf(p)});return}
    if(p[1]===undefined){out.push({t:p,raw:1});return}
    // valeur d'un champ de texte : un nom proposé par l'app (« Lit ») s'affiche traduit ; les autres valeurs sont des codes
    const re=/^<input\b/.test(p)&&!/\stype="/.test(p)?new RegExp(`${ATTR.source}|${VAL.source}`,'g'):ATTR;
    let at=0;p.replace(re,(m,...g)=>{const o=g[g.length-2],[a,v]=g[0]!==undefined?g:g.slice(3);out.push({t:p.slice(at,o)+a,raw:1},{t:v,key:keyOf(v),attr:1});at=o+a.length+v.length;return m});
    out.push({t:p.slice(at),raw:1})});
  return out;
}
function keyOf(p){const k=norm(p);return words(k).length?k:''}
const keysOf=strings=>cut(strings).map(x=>x.key).filter(Boolean);

/* ---------- Recherche ---------- */
let LOW=null;
const has=k=>Object.prototype.hasOwnProperty.call(EN,k);
const EDGE=/^([\s·:,;.+＋–—≈−-]*)([\s\S]*?)([\s·:,;.]*)$/;
function find(s){
  if(has(s))return EN[s];
  if(!LOW){LOW=new Map();for(const k in EN)if(!/[{<]/.test(k)&&!LOW.has(k.toLowerCase()))LOW.set(k.toLowerCase(),EN[k])}
  const v=LOW.get(s.toLowerCase());if(v==null)return null;
  const c=s[0];return c!==c.toUpperCase()?v[0].toLowerCase()+v.slice(1):c!==c.toLowerCase()?v[0].toUpperCase()+v.slice(1):v;
}
function look(s,deep=true){
  if(s.length<2||s.length>1200)return null;
  let r=find(s);if(r!=null)return r;
  const tr=s.trim();if(tr!==s&&tr.length>1&&(r=find(tr))!=null)return s.slice(0,s.indexOf(tr))+r+s.slice(s.indexOf(tr)+tr.length);
  const m=EDGE.exec(s),core=m[2].replace(/[ \t\n]+/g,' ');
  if(core.length<2||!/[A-Za-zÀ-ÿ]{2}/.test(core))return null;
  const edge=x=>x.replace(/ ([:;])/g,'$1');// pas d'espace avant « : » en anglais
  if((r=find(core))!=null)return edge(m[1])+r+edge(m[3]);
  if(deep)for(const sep of [' · ',', ',' : ',' + '])if(core.includes(sep)){let hit=false;const ps=core.split(sep).map(x=>{const y=look(x,false);if(y!=null)hit=true;return y??x});if(hit)return edge(m[1])+ps.join(sep===' : '?': ':sep)+edge(m[3])}
  return null;
}
const ENT={'&amp;':'&','&lt;':'<','&gt;':'>','&quot;':'"','&#39;':"'"},CHR=Object.fromEntries(Object.entries(ENT).map(([e,c])=>[c,e]));
const plain=s=>s.replace(/&(?:amp|lt|gt|quot|#39);/g,e=>ENT[e]),coded=s=>s.replace(/[&<>"']/g,c=>CHR[c]);
function value(v,attr){
  if(typeof v!=='string')return String(v);
  if(v.includes('<'))return v;
  const p=plain(v),r=look(p);if(r==null)return v;
  if(p!==v)return coded(r);// valeur déjà protégée par esc() : elle le reste une fois traduite
  return attr?r.replace(/"/g,'&quot;'):r;
}
function fill(tpl,vals,attr){
  return tpl.replace(/\{(\d+)(?:\?([^:{}]*):([^{}]*))?\}/g,(m,i,a,b)=>a===undefined?value(vals[i],attr):String(vals[i]??'')!==''?a:b);
}

/* ---------- Noms de meubles saisis en anglais ----------
   L'app reconnaît un meuble ou une matière à son nom français (lit, canapé, chêne…). $fr ajoute au nom
   l'équivalent français des mots anglais, pour que « Oak bed » soit reconnu comme un lit en chêne. */
const WORDS=[['loft bed','mezzanine'],['bunk','superposé'],['beds?','lit'],['sofas?|couch|loveseat','canapé'],['armchairs?','fauteuil'],['chairs?','chaise'],['stools?','tabouret'],['ottoman','pouf'],['benches|bench','banc'],
  ['wardrobes?|closets?|armoire','armoire'],['bookcases?|bookshel(?:f|ves)','bibliothèque étagère'],['shel(?:f|ves)|shelving','étagère'],['dressers?|chest of drawers|drawers','commode'],['sideboard','buffet'],['desks?','bureau'],
  ['nightstands?|bedside tables?','chevet'],['coffee table','table basse'],['side table','table d\'appoint'],['rugs?','tapis'],['carpet','moquette'],['lamps?','lampe'],['floor lamp','lampadaire'],['pendant','suspension'],['ceiling light','plafonnier'],['light bulbs?|bulbs?','ampoule'],
  ['curtains?|drapes','rideau'],['mirrors?','miroir'],['mattress(?:es)?','matelas'],['cushions?','coussin'],['pillows?','oreiller'],['duvet','couette'],['bedding|bed linen','linge de lit'],['plants?','plante'],['baskets?','panier'],['picture frames?|frames?','cadre'],
  ['television|tv stand','télé'],['monitor|screen','écran'],['computer','ordinateur'],['fridge|refrigerator|freezer','frigo'],['oven','four'],['hob|cooktop|stove','plaque de cuisson'],['cooker hood|range hood|extractor hood','hotte'],['worktop|countertop','plan de travail'],
  ['kitchen sink','évier'],['washbasin|bathroom sink','lavabo'],['shower','douche'],['bathtub|bath','baignoire'],['toilet','toilettes'],['washing machine','lave-linge'],['dishwasher','lave-vaisselle'],['tumble dryer|dryer','sèche-linge'],['water heater','chauffe-eau'],
  ['kitchen','cuisine'],['bathroom','salle de bain'],['bedroom','chambre'],
  ['oak','chêne'],['walnut','noyer'],['dark wood','bois foncé'],['wood|wooden','bois'],['velvet','velours'],['linen','lin'],['wool','laine'],['cotton','coton'],['fabric','tissu'],['leather','cuir'],['metal','métal'],['rattan','rotin'],['concrete','béton'],
  ['white','blanc'],['cream','crème'],['black','noir'],['gr[ae]y','gris'],['green','vert'],['blue','bleu'],['rust','rouille'],
  ['paint','peinture'],['primer','sous-couche'],['flooring','parquet'],['tiles?|tiling','carrelage'],['skirting(?: boards?)?|baseboards?','plinthe'],['sockets?|outlets?','prise'],['light switch','interrupteur'],['drill','perceuse'],['screws?','vis'],['glue','colle'],['storage','rangement'],['window','fenêtre'],['radiator','radiateur']
].map(([e,f])=>[new RegExp(`\\b(?:${e})\\b`,'i'),f]);
const $fr=s=>{s=String(s??'');const add=WORDS.filter(w=>w[0].test(s)).map(w=>w[1]);return add.length?`${s} ${add.join(' ')}`:s};

/* ---------- API ---------- */
const $t=s=>{if(lang==='fr'||typeof s!=='string')return s;return look(s)??s};
const CACHE=new WeakMap();
function $h(strings,...vals){
  if(lang==='fr')return String.raw({raw:strings},...vals);
  let c=CACHE.get(strings);
  if(!c)CACHE.set(strings,c=cut(strings).map(x=>{
    if(!x.key||!has(x.key))return x;
    const [a]=/^[ \t\n]*/.exec(x.t),[z]=/[ \t\n]*$/.exec(x.t);return{...x,tpl:a+EN[x.key]+z}}));
  return c.map(x=>x.tpl!=null?fill(x.tpl,vals,x.attr):(x.raw?x.t:x.t.replace(/ (?=[:;?!](?:\s|$))/g,'')).replace(PH,(m,i)=>x.raw?String(vals[i]):value(vals[i],x.attr))).join('');
}
// Texte fixe de index.html
function page(doc){
  if(lang==='fr')return;
  doc.documentElement.lang=lang;
  const w=doc.createTreeWalker(doc.body,4);let n;
  while((n=w.nextNode()))if(n.data.trim()&&n.parentNode.nodeName!=='SCRIPT'){const r=look(n.data.replace(/[ \t\n]+/g,' '));if(r!=null)n.data=r}
  doc.querySelectorAll('[aria-label],[title],[placeholder],[alt]').forEach(e=>['aria-label','title','placeholder','alt'].forEach(a=>{const v=e.getAttribute(a),r=v&&look(v);if(r)e.setAttribute(a,r)}));
}
function setLang(l){if(!LANGS.includes(l))return false;try{root.localStorage.setItem(KEY,l);return true}catch(e){return false}}
Object.assign(root,{$t,$h,$fr,I18N:{core:s=>EDGE.exec(s)[2].replace(/[ \t\n]+/g,' '),lang,langs:LANGS,locale:lang==='en'?'en-GB':'fr-FR',setLang,page,keysOf,words}});
})(globalThis);
