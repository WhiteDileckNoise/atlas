# Architecture d’Atlas

Atlas est une application statique, sans dépendance d’exécution ni compilation. `index.html` définit les commandes et les panneaux ; `style.css` le rendu ; `app.js` gère les données, le dessin, les interactions et l’export.

## Document et sauvegarde

Le JSON de version 1 contient `title`, `background`, `backgroundImage`, `nodes` (cartes), `zones` (cadres), `edges` (connexions), `styles` (relations) et `frameStyles` (styles d’élément). Les liens entre cartes et styles utilisent des identifiants. Les images locales sont encodées dans le document ; les URL externes restent des URL.

`migrate` complète les champs des éditions précédentes ; `validate` vérifie les valeurs, les références et l’unicité des identifiants. Le document courant est sous la clé `atlas-cartographie-v1` de `localStorage`. Les couleurs récentes utilisent une autre clé. L’historique d’annulation est en mémoire ; la position et le zoom de la vue ne sont pas dans l’export JSON.

## Interface et rendu

- `renderBoard` affiche cartes et zones en HTML et dessine les lignes en SVG.
- `renderPanel` construit l’inspecteur gauche et la légende droite. Un style de relation est indépendant d’un style d’élément.
- Les gestes du plan utilisent les coordonnées converties par `point` ; `transform` applique le déplacement et le zoom de la vue.
- L’ouverture de fichiers passe par les sélecteurs ou le glisser-déposer ; `download` produit le JSON. Les vidéos YouTube compatibles se chargent dans un lecteur ouvert à la demande.

La vue 3D est expérimentale et son bouton est masqué dans l’interface distribuée. Ne pas la présenter comme une fonction disponible. Dans la vue 2D actuelle, le filtre de visibilité agit sur les connexions, pas sur les cartes.
