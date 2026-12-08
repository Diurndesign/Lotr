# Le Livre Rouge de la Terre du Milieu

Encyclopédie interactive de l'œuvre de J.R.R. Tolkien, en français, jouée en théâtre d'ombres animé.
Site statique : HTML, CSS et JavaScript, sans dépendance ni étape de compilation.

## Lancer le site

Ouvrez `index.html` dans un navigateur, ou servez le dossier :

```bash
python3 -m http.server 8000
# puis http://localhost:8000
```

## Arborescence

```
index.html              Structure des chapitres + silhouettes partagées (<symbol>)
css/theatre.css         Palette, mise en page, toutes les animations
js/core.js              Outils communs : $, esc, routeur (show, goto), index de recherche
js/app.js               Démarrage, recherche globale, transitions entre chapitres
js/data/                Le contenu, un fichier par thème
  histoire.js           Âges et événements (EV)
  personnages.js        Fiches personnages (PP) et peuples (PPK)
  relations.js          Liens entre personnages pour la toile « Qui est qui » (RELS)
  stations.js           Lieux du théâtre du monde (ST) et voyage de l'Anneau (ROUTE)
  lieux.js              Lieux de la bibliothèque (PL)
  peuples.js            Bestiaire (PE) et peuples à l'échelle (LINE)
  dieux.js              Valar et Maiar (GODS)
  objets.js             Objets (OB) et vitrine animée (OBJ)
  langues.js            Lexique (LX) et langues (LG)
  scenes.js             Grandes scènes résumées (SC)
  tolkien.js            Vie, anecdotes, bibliographie (LIFE, AN, BIB)
  lignees.js            Arbres généalogiques en texte indenté (TR)
  quiz.js               Questions (QZ)
js/vues/                Une vue par chapitre
  monde.js              Le monde en coupe : dessin, caméra, zoom, voyage
  creation.js           Les sept actes de la création
  emblemes.js           Emblèmes animés des dieux et des objets (EMB)
  dieux.js              Vues « Les dieux » et « Les objets »
  peuples.js            Peuples à l'échelle et toile des liens
  bibliotheque.js       Chronologie, lignées, langues, scènes, Tolkien, quiz
```

## Agrandir le site

- **Un personnage** : ajoutez une ligne dans `js/data/personnages.js`, puis ses liens dans `js/data/relations.js` (noms identiques).
- **Un lieu du monde** : ajoutez une entrée dans `js/data/stations.js` (cadre de zoom `b`, étiquette `l`), puis dessinez-le dans `drawWorld()` de `js/vues/monde.js`. Le monde mesure 3600 × 1400 unités, sol à y=1000 ; dessous, c'est la coupe souterraine.
- **Un dieu ou un objet** : une ligne dans `js/data/dieux.js` ou `OBJ` de `js/data/objets.js`, et un emblème de même clé dans `js/vues/emblemes.js` (boîte 120 × 120).
- **Une silhouette** : un `<symbol>` dans `index.html`, réutilisable partout avec `<use href="#id">`.
- **Un acte de la création** : une entrée dans `ACTS` et un dessin dans `ACT_SVG` (`js/vues/creation.js`).
- **Un nouveau chapitre** : une `<section class="view" data-v="nom">` dans `index.html`, un lien dans la navigation, le nom dans `VIEWS` (`js/core.js`) et un fichier dans `js/vues/`.

Les animations sont des classes CSS réutilisables (`pulse`, `tw`, `rise`, `walk`, `drift`, `beacon`, `leaf`, `flow`…) définies dans `css/theatre.css`. Elles sont coupées automatiquement pour qui a demandé moins d'animations dans son système.

## Droits

Les silhouettes sont des dessins originaux ; les personnages nommés sont représentés par la silhouette de leur peuple et non par un portrait. Les dialogues sont résumés, jamais cités : l'œuvre de Tolkien est toujours protégée.

Sources de vérification : Tolkien Gateway, The Encyclopedia of Arda, Tolkiendil, Ardalambion, concordance Ledoux-Lauzon de JRRVF.
