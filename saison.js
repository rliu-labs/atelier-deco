// Logo saisonnier : change l'icône d'onglet / d'écran d'accueil (apple-touch) selon la date.
// Tout est local, aucune requête externe. Pour forcer un thème en test : ?saison=noel ou ?saison=halloween
(function(){
  // Variantes disponibles dans icons-saison/ : noel-1-plan-enneige, noel-2-bonnet, halloween-1-citrouille, halloween-2-fantome
  var THEMES={noel:'noel-1-plan-enneige',halloween:'halloween-1-citrouille'};
  function saison(d){
    var m=d.getMonth()+1,j=d.getDate();
    if(m===12||(m===1&&j<=1))return'noel';          // 1er déc. → 1er janv.
    if((m===10&&j>=15)||(m===11&&j<=2))return'halloween'; // 15 oct. → 2 nov.
    return null;
  }
  var forced=(location.search.match(/[?&]saison=(noel|halloween)\b/)||[])[1];
  var s=forced||saison(new Date());
  if(!s)return;
  var base='icons-saison/'+THEMES[s];
  var icon=document.querySelector('link[rel="icon"]'),apple=document.querySelector('link[rel="apple-touch-icon"]');
  if(icon)icon.href=base+'.svg';
  if(apple)apple.href=base+'-192.png';
})();
