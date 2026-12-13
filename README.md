# Atelier déco (MVP semaine 1)

Web app installable (PWA) pour décorer et réagencer ta maison, 100 % gratuite, pensée pour le Galaxy S24 Ultra.

## Ce qu'elle fait
- **Pièce** : saisie guidée des murs au mètre ruban (rectangle en un geste ou mur par mur avec angles), contrôle de fermeture du contour et contrôle d'équerre par la diagonale, portes / fenêtres / porte-fenêtres / radiateurs / prises cotés depuis un coin, plan 2D coté avec meubles déplaçables au doigt, vue 3D (three.js) orientable.
- **Plan de l'appartement** (vue « Appartement ») : les pièces sont reliées par leurs portes communes ; la pièce voisine se cale toute seule de l'autre côté de la cloison (épaisseur réglable), le plan suit les cotes modifiées, on fait glisser ou tourner un groupe de pièces, contrôle des portes qui ne tombent pas face à face et des pièces qui se chevauchent, export en image avec la liste des pièces. Le prompt Gemini indique avec quelles pièces la pièce communique.
- **Goûts** : styles aimés / à éviter, matières, palette (avec noms de couleurs), budget, lumière, ampleur du changement, envies libres, inventaire des meubles à garder (dimensions + photo).
- **Photos** : prise de vue ou import, compression à 2048 px, stockage dans le téléphone, choix de la photo de référence.
- **Rendu** : prompt Gemini construit depuis le plan coté et la fiche de goûts, en 3 modes (redécorer la photo, rendu depuis la vue 3D, idées d'agencement cotées). Copie + partage Android vers l'app Gemini avec l'image.
- **Vérificateur d'agencement** : signale un meuble qui bloque une porte, masque une fenêtre, colle un radiateur, chevauche un autre meuble ou laisse un passage trop étroit (60 à 90 cm, réglable) ; bouton « Suggérer une place » qui propose des emplacements le long des murs.
- **Circulation** : depuis la porte, l'app cherche un chemin assez large (passage minimum réglé) jusqu'aux autres portes, à chaque meuble et près des fenêtres, et nomme le meuble à déplacer quand un chemin est coupé. Chaque meuble peut avoir une ouverture à l'avant (tiroirs, portes battantes, coulissantes, abattant) avec un dégagement automatique ou saisi : alerte si un mur ou un meuble empêche de l'ouvrir, si elle croise le débattement d'une porte ou l'ouverture d'un autre meuble. Bouton « Voir la circulation » pour afficher la zone praticable en vert.
- **Rangement et espace** : l'app repère le sol où personne ne passe depuis la porte (coins perdus, bandes trop étroites le long d'un lit, dessous de fenêtre), l'affiche en orange sur le plan et propose des solutions aux dimensions qui rentrent, vérifiées par le contrôle d'agencement : meuble ou colonne de rangement, banc coffre sous la fenêtre, étagère basse accessible depuis le lit, lit coffre (relevage ou tiroirs selon la place sur les côtés), étagères murales au-dessus des meubles bas, tablette au-dessus de la porte, bureau escamotable (18 cm fermé, 110 cm libres devant ouvert). Litres de rangement gagnés, pose en test sur le plan et ajout aux courses.
- **Test avant achat** : dimensions d'un meuble → verdict (rentre / compromis / ne rentre pas), murs possibles, passage par la porte, pose en test sur le plan.
- **Scénarios** : plusieurs dispositions par pièce, 2 ou 3 comparées côte à côte (blocages, gênes, % de sol libre) avec le **coût total** de chacune face au budget : meubles gardés à 0 €, achats au prix de la liste de courses ou du catalogue, déjà acheté, meubles sans prix signalés, scénario le moins cher mis en avant.
- **Courses** : articles avec dimensions, prix cible, quantité, lien, coché « acheté », total face au budget ; collage direct de la liste donnée par Gemini ; test de chaque article sur le plan.
- **Estimation de peinture** (onglet Courses) : par pièce, surface nette de chaque mur tirée des cotes (portes, fenêtres et porte-fenêtres déduites), murs à cocher, plafond en option avec sa propre peinture, nombre de couches, rendement (m²/L), marge de perte, grand et petit pot avec leur prix : l'app choisit la combinaison de pots la moins chère, sépare par couleur si des teintes ont été essayées en 3D, résume toutes les pièces et ajoute les pots aux courses. Calcul local, sans IA.
- **Moodboard** par pièce, images jointes au partage Gemini ; **palette extraite** d'une photo d'inspiration.
- **Planches d'ambiance** (onglet Goûts) : générées sur le téléphone depuis la fiche de goûts (styles aimés et rejetés, palette, matières, lumière, couleurs à éviter en texte libre, exposition de la pièce). Une planche « Ta palette » plus une par style aimé : murs, plafond et boiseries, grandes surfaces, accent, détails (règle 60 / 30 / 10), LRV des murs, échantillons de matières dessinés dans l'app, conseils (pièce au nord, petite surface, quantité de peinture). Boutons : essayer sur les murs, adopter la palette, image PNG, joindre au rendu Gemini, autres propositions.
- **Essai de couleurs de murs** : en vue 3D, on choisit une teinte puis on touche un mur (ou sa lettre) ; surfaces nettes et litres de peinture par teinte (2 couches, 10 m²/L), couleurs reprises dans le prompt Gemini et la vue 3D jointe. **Sur une photo** : bouton « Peindre », on touche le mur, l'app sélectionne la zone et la repeint en gardant les ombres ; tolérance réglable, enregistrement dans les rendus pour l'avant / après.
- **Rendus IA dans l'app** (optionnel, avec ta clé Gemini) : la photo choisie (ou la vue 3D), le prompt coté, les photos des meubles à garder et les inspirations partent directement à l'API Gemini ; 1 à 4 variantes (fidèle, audacieuse, épurée, chaleureuse) arrivent dans la galerie avec la liste d'achats et les prix estimés. Modèle au choix (Nano Banana 2.1 recommandé, environ 0,034 $ l'image en 1K), coût estimé avant l'envoi et cumul du mois.
- **Rendus** : galerie des images reçues de Gemini, favoris, comparaison avant / après au curseur.
- **Mesure en réalité augmentée** (WebXR / ARCore, Chrome Android, depuis l'adresse GitHub Pages) : deux points visés, la cote remplit le mur, la hauteur ou la diagonale ; repli sur la saisie manuelle si la RA est indisponible.
- **Voir un meuble en réalité augmentée, à taille réelle** (WebXR / ARCore, Chrome Android, depuis l'adresse GitHub Pages) : bouton « Voir en RA » dans le catalogue, sur les meubles de la pièce, dans les courses et dans le test avant achat. Le meuble apparaît en volume semi-transparent (L × P × H) sur le sol visé, face au téléphone ; on touche l'écran pour le poser, puis on le tourne (15° / 90°), le déplace, change sa couleur, affiche la zone de passage devant (réglage « Passage minimum ») et on peut en poser plusieurs. Les impacts sur les murs sont ignorés pour ne poser que sur le sol. Sans RA : repli avec l'empreinte à tracer au ruban de masquage et lien vers le plan.
- **Détecter les meubles sur une photo** (avec ta clé Gemini, moins d'un centime) : bouton « Meubles » sur une photo ou « Détecter les meubles sur la photo » dans la liste des meubles. Gemini repère chaque meuble, estime ses dimensions à partir des cotes du plan et dit contre quel mur il est ; tu corriges, décoches les doublons (signalés), relies au catalogue, puis ils arrivent sur le plan en propositions orangées en pointillés, à glisser à la bonne place et à confirmer ou rejeter (un par un ou tous).
- **Mesurer sur une photo** (gratuit, sans clé API, rien ne sort du téléphone) : on touche les 4 coins d'un objet de taille connue (porte 83 × 204, tapis, feuille A4…), l'app en déduit la perspective et propose les cotes prises dans le même plan (longueur du mur de la porte, hauteur sous plafond, ouvertures) avec leur marge d'erreur. Loupe pour placer les points, zoom à deux doigts. Les cotes sont ensuite à confirmer au mètre ruban avant d'être appliquées au plan (annulable).
- **Export du plan** : image PNG avec légende, ou PDF A4 paysage à l'échelle (1:20 à 1:300, barre de 1 m pour contrôler l'impression).
- **Plan de déménagement** : ordre des déplacements pour passer d'un scénario à un autre, meubles à mettre de côté, « à deux » pour les gros meubles, numéros sur le plan.
- **Lumière, prises, chauffage** : orientation des murs, ville la plus proche, heures de soleil direct par fenêtre (hiver, mi-saison, été, calculées par la position réelle du soleil), conseils, distance des meubles électriques aux prises, prises cachées.
- **Lumière du jour en 3D** : dans la vue 3D, curseurs jour et heure (heure légale, été / hiver gérés), raccourcis Hiver / Printemps / Été / Automne / Aujourd'hui et « Faire défiler la journée ». Le soleil entre par les fenêtres selon leur orientation : taches de soleil au sol et sur les meubles, ombres, couleur chaude du soir, nuit. L'app indique lever, coucher, hauteur du soleil et par quelle fenêtre il entre. La vue 3D envoyée à Gemini garde cet éclairage et le prompt le décrit. Calcul local, sans connexion ; ciel dégagé, sans les immeubles ou arbres en face.
- **Éclairage du soir en 3D** : sous la vue 3D, on ajoute plafonnier, suspension, lampadaire, lampe à poser, lampe de chevet ou applique, puis on touche le sol (ou le mur pour une applique) pour la placer ; une lampe de chevet touchée sur un meuble se pose dessus. Ampoule de 2 200 K (bougie) à 6 500 K (froide), puissance en lumens avec l'équivalent en watts, hauteur réglable, allumer / éteindre. Le mode « Soirée : lampes seules » coupe la lumière du jour pour voir l'ambiance réelle (halos, ombres des deux lampes les plus fortes). L'app estime les lux moyens au sol face aux valeurs conseillées pour le type de pièce, signale les températures mélangées et la lumière froide dans une chambre ; les lampes sont décrites dans le prompt Gemini.
- **Catalogue de meubles** partagé entre pièces et scénarios (à garder, à acheter, idées), recherche et filtres.
- **Annuler / rétablir** : boutons ↶ ↷ à côté des vues (et Ctrl+Z / Ctrl+Y au clavier) pour revenir sur les dernières modifications (60 étapes, pendant la session) : déplacement d'un meuble, cote, goûts, courses… L'app rouvre la pièce concernée.
- **Glisser-déposer au doigt** : un appui court sélectionne le meuble sans le décaler ; il ne bouge qu'après un vrai glissement, reste sous le doigt, se cale par pas de 5 cm et s'arrête contre les murs. Petite vibration au début du glisser.
- **Historique des versions** : enregistrement automatique toutes les 5 minutes et versions nommées, restauration réversible.
- **Données** : tout reste dans le navigateur (IndexedDB), installation sur l'écran d'accueil, fonctionnement hors ligne.
- **Sauvegarde hors du téléphone** : un fichier complet (profil, pièces, meubles **et photos**) envoyé par le menu de partage Android vers Google Drive, un autre cloud ou un e-mail, ou téléchargé. Rappel réglable (3 jours à 1 mois, ou jamais) qui n'apparaît que s'il y a eu des changements. À l'import, chaque photo est vérifiée (type, taille, signature d'image réelle) et l'état actuel part d'abord dans l'historique. Aucun serveur, aucune connexion Google dans l'app : la CSP est inchangée.

## Fichiers
`index.html` (page et styles), `app.js` (toute la logique), `manifest.webmanifest`, `sw.js` (cache hors ligne), `icon.svg`, `icon-192.png`, `icon-512.png`, et `vendor/` (three.js et polices Inter / Archivo copiés localement : l'app ne charge rien depuis un autre site).

## Tests
`node tests/annuler-glisser.mjs` (Playwright + Chromium) : écran de 412 px en mode tactile, glisser au doigt, appui court, butée contre le mur, annuler / rétablir, clavier, conservation après rechargement.

`node tests/peinture.mjs` : surfaces nettes, litres, combinaison de pots, plafond, couleurs, ajout aux courses, conservation après rechargement.

## Sécurité
- Règle de sécurité du navigateur (CSP) : seuls les scripts, polices et images du site lui-même sont autorisés.
- Seule exception au « rien ne sort » : quand tu génères un rendu IA, l'app contacte `generativelanguage.googleapis.com` (seul site ajouté à la CSP). La clé API est saisie par toi, stockée dans le navigateur du téléphone, à part : elle n'est ni dans le dépôt, ni dans les sauvegardes, ni dans l'historique. Limite-la dans Google Cloud à « Generative Language API » et au site de l'app, et fixe une alerte de budget.
- Les sauvegardes importées et les versions restaurées sont validées (nombres, couleurs, types d'ouvertures) avant d'être utilisées.

## La mettre en ligne gratuitement (pour l'installer comme une vraie app)
L'installation et le hors-ligne exigent une adresse https à toi. Deux options gratuites :

**Option A, GitHub Pages (dépôt public)**
1. Crée un dépôt **public** `atelier-deco` sur GitHub (Pages est gratuit seulement pour les dépôts publics sur un compte gratuit ; tes données, elles, restent dans ton téléphone, jamais dans le dépôt).
2. Mets tous les fichiers et le dossier `vendor/` à la racine.
3. Settings → Pages → Source : « Deploy from a branch », branche `main`, dossier `/ (root)`.
4. Ouvre `https://<ton-login>.github.io/atelier-deco/` dans Chrome sur le S24, menu ⋮ → « Ajouter à l'écran d'accueil » (ou bouton « Installer » dans l'onglet Données).

**Option B, Netlify Drop (dépôt privé possible, sans Git)**
Va sur app.netlify.com/drop, glisse le dossier, tu obtiens une adresse https gratuite.

## Tester en local
`python3 -m http.server 8000` dans ce dossier, puis http://localhost:8000.

## Licence
Propriétaire, tous droits réservés : voir [LICENSE](LICENSE). Les composants tiers gardent leur licence : voir [THIRD-PARTY-NOTICES.md](THIRD-PARTY-NOTICES.md).
