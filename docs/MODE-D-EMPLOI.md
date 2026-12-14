# Mode d’emploi d’Atlas

Ouvre `index.html` dans le navigateur. Le plan est au centre, **Sélection** à gauche et **Légende** à droite. Le champ en haut donne son nom à la carte et sert à nommer son export JSON.

## 1. La barre d’outils

| Icône et bouton | Action → résultat |
| --- | --- |
| ![](icones/carte.svg) **Carte** | Ouvrir les réglages du fond ou démarrer une carte vide. |
| ![](icones/selection.svg) **Sélection** | Cliquer sur un élément pour le régler, le glisser pour le déplacer, ou tracer une sélection multiple depuis une zone vide. |
| ![](icones/main.svg) **Main** | Faire glisser le plan sans déplacer ses éléments. |
| ![](icones/texte.svg) **Texte** | Cliquer sur le plan pour créer une carte de texte, puis saisir son libellé à gauche. |
| ![](icones/article.svg) **Article** | Placer une carte, renseigner son libellé et son adresse. **Lire l’article** ouvre le lien. |
| ![](icones/video.svg) **Vidéo** | Placer une carte, puis renseigner l’adresse vidéo. **Ouvrir la vidéo** donne accès au lien ; pour YouTube, **Lire sur la carte** ouvre un lecteur intégré, si le navigateur le permet. |
| ![](icones/image.svg) **Image** | Sélectionner une ou plusieurs images locales. Tu peux aussi les glisser sur le plan pour les placer à l’endroit du dépôt. |
| ![](icones/relier.svg) **Relier** | Cliquer sur la carte de départ, puis sur celle d’arrivée. La ligne suit les cartes quand tu les déplaces. |
| ![](icones/zone.svg) **Zone** | Cliquer-glisser sur le plan pour tracer un cadre. Le cadre sert de fond : il ne déplace pas les cartes qu’il entoure. |

**+ / −** règlent le zoom. **Tout voir** recadre les éléments. Sur le plan, la molette déplace la vue, et `Ctrl` ou `⌘` + molette zoome autour du pointeur.

### Le menu Carte

| Commande | Action → résultat |
| --- | --- |
| **Couleur de fond** / palette | Modifier la couleur du plan ; cliquer sur une pastille réutilise une couleur récente. |
| **Choisir une image de fond** | Ajouter une image derrière les éléments. Elle est enregistrée dans le JSON. |
| **Retirer l’image** | Revenir au fond de couleur sans supprimer d’élément. |
| **Nouvelle carte vide** | Remplacer la composition en cours après confirmation. Exporte d’abord la carte actuelle si tu veux la garder. |

## 2. Sélection : régler ce qui est sur le plan

Clique sur une carte, le fond d’un cadre ou une ligne. Pour retrouver une carte sans la viser sur le plan, utilise **Élément à modifier**. Pour redimensionner une carte ou un cadre, utilise la poignée située en bas à droite.

| Sélection | Réglages |
| --- | --- |
| **Carte de texte, image, article ou vidéo** | **Libellé** : texte de la carte. **Couleur et taille du texte**, **Justification**, **Gras**, **Italique**, **Souligné** : mise en forme du libellé. **Couleur** : accent de la carte. **Lien externe / Adresse article / Adresse vidéo** : destination du lien. |
| **Image** | En plus des réglages de la carte, **Légende** ajoute un texte sous l’image et **Afficher la légende** permet de le masquer sans l’effacer. |
| **Cadre** | Régler son **Libellé**, sa **Couleur**, son **Épaisseur du trait**, sa **Forme** (rectangle ou ellipse), son **Contour** (continu, tirets, points) et l’**Opacité du fond**. |
| **Connexion** | Modifier l’**Annotation** le long de la ligne ou changer son **Style dans la légende**. |
| **Plusieurs cartes** | Avec **Sélection**, partir d’une zone vide et glisser pour les entourer. Glisser ensuite une carte sélectionnée pour déplacer l’ensemble. Appliquer un style commun et, si la sélection ne contient que des cartes de texte, modifier leur typographie ensemble. |

**Supprimer** retire la sélection de la carte, pas les images d’origine de ton ordinateur. Supprimer une carte retire également ses connexions.

## 3. Légende : donner du sens aux relations

### Connexions

1. Clique sur **+ Style de relation**.
2. Dans les réglages sous la légende, donne un nom au style (par exemple « Source directe »), puis choisis **Couleur**, **Épaisseur du trait**, **Trait** (continu, tirets, points), **Tracé** (courbe ou droit) et **Flèche**.
3. Clique sur le nom d’un style dans la légende pour l’éditer et l’activer pour les prochaines connexions. Pour changer le style d’une ligne existante, sélectionne la ligne et utilise **Style dans la légende**.
4. Décoche une relation dans la légende pour masquer toutes les lignes de ce style sans les effacer. Si tu supprimes un style, ses lignes sont rattachées à un style restant.

### Éléments

- **+ Style d’élément** crée un style partagé ; **Créer un style depuis cet élément** prend un élément existant comme point de départ.
- Pour appliquer un style à une carte, sélectionne-la et clique sur le nom du style à droite, ou choisis-le dans **Style dans la légende**. Pour éditer ce style, utilise **Modifier le style partagé**.
- Les réglages du style agissent sur les cartes qui l’utilisent : fond, forme et contour. **Sans style** dissocie la carte sélectionnée ou désactive le style pour les prochaines cartes.
- Une **Zone** tracée sur le plan est un cadre de fond ; elle ne constitue pas un groupe de cartes. La case de visibilité des styles d’éléments n’est pas un filtre pour masquer les cartes dans l’affichage 2D actuel.

## 4. Sauvegarder, partager et reprendre

| Commande | Action → résultat |
| --- | --- |
| **Exporter JSON** | Télécharger une sauvegarde avec les éléments, connexions, styles, fond et images importées. |
| **Ouvrir JSON** | Reprendre une carte Atlas, y compris [l’exemple fictif](../examples/atlas-exemple.json). L’import remplace le brouillon ouvert. |
| **Brouillon enregistré** | Atlas a réussi à écrire dans le stockage local du navigateur. Cela ne remplace pas le fichier JSON, surtout avec de grosses images ou des réglages de stockage restrictifs. |

Pour partager une carte éditable, envoie son JSON et indique au destinataire d’ouvrir Atlas puis **Ouvrir JSON**. Les images intégrées voyagent avec le fichier ; les sites et les vidéos ne sont pas copiés.

## 5. Raccourcis

| Raccourci | Résultat |
| --- | --- |
| `⌘ / Ctrl + S` | Télécharger le JSON de la carte. |
| `⌘ / Ctrl + C` puis `⌘ / Ctrl + V` | Copier et coller la sélection dans Atlas, avec un décalage. Les connexions entre deux cartes copiées sont reproduites. Hors d’Atlas, ce presse-papiers de cartes n’est pas partagé. |
| `⌘ / Ctrl + Z` | Annuler une modification. |
| `⌘ / Ctrl + Maj + Z` ou `Ctrl + Y` | Rétablir une modification. |
| `Suppr` ou `Retour arrière` | Retirer la sélection hors d’un champ d’édition. |
| `Échap` | Revenir à l’outil Sélection et désélectionner. |
