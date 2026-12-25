/* Tarifs des appels IA : le SEUL fichier à modifier quand un fournisseur change ses prix.
   Les montants sont en dollars (1 $ est compté pour 1 € par l'app, par prudence : voir « euroParDollar »).
   Ce sont des ESTIMATIONS : la facture réelle est celle du fournisseur (Google Cloud, OpenAI).
   Aucune clé ni aucun secret ici : ce fichier est public. */
globalThis.TARIFS_IA={
  verifie:'2026-12-24',// date de dernière vérification des tarifs ci-dessous (AAAA-MM-JJ)
  sources:{gemini:'https://ai.google.dev/gemini-api/docs/pricing',openai:'https://developers.openai.com/api/docs/pricing'},
  euroParDollar:1,// 1 $ compté pour 1 € ; un euro vaut en général un peu plus, donc l'estimation reste prudente
  gemini:{
    // prix par image générée, en $ (définitions 1K et 2K)
    modeles:[
      {id:'gemini-nano-banana-2.1',nom:'Nano Banana 2.1 · recommandé',p:{'1K':.034,'2K':.05}},
      {id:'gemini-nano-banana-3',nom:'Nano Banana 3 · le plus récent',p:{'1K':.034,'2K':.051}},
      {id:'gemini-3.1-flash-image',nom:'Nano Banana 2 (3.1 Flash Image)',p:{'1K':.067,'2K':.101}},
      {id:'gemini-3-pro-image',nom:'Nano Banana Pro · le plus fidèle',p:{'1K':.134,'2K':.134}}],
    imageInconnue:.134,// modèle absent de la liste : tarif le plus haut, par prudence
    texte:{entree:.5,sortie:3}// $ par million de jetons (texte, détection des meubles, jetons d'entrée des images)
  },
  openai:{
    // Modèle d'images par défaut et tarifs, vérifiés le 2026-12-25 : developers.openai.com/api/docs/models/gpt-image-2.6-sunburst et /pricing.
    // Modèles arrêtés par OpenAI (developers.openai.com/api/docs/deprecations) : un réglage enregistré avec l'un d'eux passe au modèle par défaut.
    image:{modele:'gpt-image-2.6-sunburst',qualite:'high',arretes:['gpt-image-1','gpt-image-1-mini','gpt-image-1.5','gpt-image-1.5-2025-12-16','chatgpt-image-latest']},
    imageRepli:.25,// $ réservés par image avant l'appel, et comptés si l'usage n'est pas renvoyé : ordre de grandeur, OpenAI facture aux jetons
    jetons:{texteEntree:5,imageEntree:8,sortie:30},// $ par million de jetons
    // détection des meubles : modèle texte lisant une image, $ par million de jetons (vérifié le 2026-12-25 sur developers.openai.com/api/docs/pricing)
    detection:{modele:'gpt-6.1-terra',entree:1,sortie:5,repli:.03}// repli : montant réservé avant l'appel, et compté si l'usage n'est pas renvoyé
  },
  detection:{repli:.02,minimum:.001}// détection des meubles par Gemini : réservation avant l'appel, coût minimal compté
};
