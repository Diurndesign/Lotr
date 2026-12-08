# Le Livre Rouge de la Terre du Milieu

Encyclopédie illustrée et animée de l'œuvre de J.R.R. Tolkien, en français.
Un théâtre d'ombres à explorer (le monde en coupe, la création, les dieux, les peuples, les objets),
une galerie de personnages illustrés et une bibliothèque (chronologie, lignées, langues, scènes, Tolkien, quiz).

## Lancer le site

Aucune dépendance, aucune compilation. Servez le dossier (les modules ES exigent un serveur, pas `file://`) :

```bash
python3 -m http.server 8000
# puis http://localhost:8000
```

Le site se déploie tel quel sur n'importe quel hébergement statique (GitHub Pages, Netlify, Vercel…).

## Choix techniques

Le site est écrit dans les langages natifs du navigateur, sans framework ni bibliothèque :
c'est ce qui donne le moins de code à télécharger et le plus de fluidité.

- **HTML sémantique** : sections, `<dialog>` natif pour les fiches, navigation au clavier, lien d'évitement.
- **CSS moderne** : toutes les animations passent par `transform` et `opacity` (calculées par le GPU),
  `@font-face` locales, `color-mix`, `backdrop-filter`, `clip-path`.
- **JavaScript en modules ES** (`import` / `export`) chargés en différé, un module par vue.
- **View Transitions API** : rideau de théâtre entre les chapitres (orienté selon le sens de navigation),
  cartes qui glissent à leur place quand on filtre la galerie, portrait qui s'agrandit en fiche.
- **IntersectionObserver** : apparitions au défilement, compteurs, braises suspendues hors écran.
- **Canvas 2D** pour les braises du héros, un seul `requestAnimationFrame`, arrêté quand l'onglet est caché.
- **Images WebP** en deux tailles (400 et 800 px) avec `srcset`, `loading="lazy"` et `decoding="async"`.
- **Accessibilité** : `prefers-reduced-motion` coupe les animations, focus visible, rôles ARIA sur la recherche.
- **Référencement** : description, Open Graph, données structurées JSON-LD, manifeste, favicon SVG.

## Arborescence

```
index.html              Structure des chapitres + silhouettes partagées (<symbol>)
site.webmanifest        Manifeste d'application
css/theatre.css         Théâtre d'ombres : palette, écrans, animations des décors
css/site.css            Couche site : polices, en-tête, accueil, galerie, fiche, transitions
fonts/                  IM Fell English, Source Serif 4, Cinzel (woff2, SIL Open Font License)
img/portraits/          Portraits WebP (400 et 800 px)
js/app.js               Démarrage, navigation, recherche globale (/ ou Ctrl+K)
js/core.js              Outils communs, routeur (#vue ou #vue/argument), index de recherche
js/ui.js                Portrait d'un personnage (illustration ou silhouette de repli)
js/fx.js                Effets : apparitions, cartes 3D, lanterne, braises, parallaxe, en-tête
js/data/                Le contenu, un fichier par thème
  portraits.js          Portraits : fichier, auteur, licence, source, cadrage
  personnages.js        Fiches personnages (PP) et peuples (PPK)
  relations.js          Liens entre personnages (RELS)
  histoire.js           Âges et événements (EV)
  stations.js           Lieux du théâtre du monde (ST) et voyage de l'Anneau (ROUTE)
  lieux.js              Lieux de la bibliothèque (PL)
  peuples.js            Bestiaire (PE) et peuples à l'échelle (LINE)
  dieux.js              Valar et Maiar (GODS)
  objets.js             Objets (OB) et vitrine animée (OBJ)
  langues.js            Lexique (LX) et langues (LG)
  scenes.js             Grandes scènes résumées (SC)
  tolkien.js            Vie, anecdotes, bibliographie (LIFE, AN, BIB)
  lignees.js            Arbres généalogiques (TR)
  quiz.js               Questions (QZ)
js/vues/                Une vue par chapitre
  accueil.js            Héros animé, chiffres clés, chapitres, défilé de portraits
  personnages.js        Galerie filtrable et fiche (#personnages/gandalf)
  monde.js              Le monde en coupe : dessin, caméra, zoom, voyage
  creation.js           Les sept actes de la création
  emblemes.js           Emblèmes animés des dieux et des objets
  dieux.js              Vues « Les dieux » et « Les objets »
  peuples.js            Peuples à l'échelle et toile des liens
  bibliotheque.js       Chronologie, lignées, langues, scènes, Tolkien, quiz
  credits.js            Crédits des portraits
```

## Agrandir le site

- **Un personnage** : une ligne dans `js/data/personnages.js`, ses liens dans `js/data/relations.js` (noms identiques).
- **Un portrait** : une image sous licence libre (Wikimedia Commons), convertie en `img/portraits/<slug>-400.webp`
  et `-800.webp`, puis une entrée dans `js/data/portraits.js` avec l'auteur, la licence et la page d'origine.
  Sans portrait, le personnage garde la silhouette de son peuple.
- **Un lieu du monde** : une entrée dans `js/data/stations.js`, puis son dessin dans `drawWorld()` de `js/vues/monde.js`.
- **Un dieu ou un objet** : une ligne dans `js/data/dieux.js` ou `OBJ` de `js/data/objets.js`, et un emblème de même clé dans `js/vues/emblemes.js`.
- **Une silhouette** : un `<symbol>` dans `index.html`, réutilisable avec `<use href="#id">`.
- **Un chapitre** : une `<section class="view" data-v="nom">` dans `index.html`, un lien `data-nav` dans la navigation,
  le nom dans `VIEWS` (`js/core.js`), un module dans `js/vues/` importé par `js/app.js`.

## Droits

- **Portraits** : œuvres d'illustrateurs publiées sur Wikimedia Commons sous licence Creative Commons ou dans le domaine public.
  Chaque portrait est crédité dans sa fiche et dans le chapitre « Crédits » (auteur, licence, lien vers l'original).
  Les licences CC BY-SA imposent de créditer l'auteur et de partager les modifications sous la même licence.
- **Silhouettes, décors animés et textes** : originaux. Les dialogues sont résumés, jamais cités : l'œuvre de Tolkien est protégée.
- **Polices** : SIL Open Font License.
- Site non officiel, sans lien avec le Tolkien Estate, HarperCollins ou Middle-earth Enterprises.

Sources de vérification : Tolkien Gateway, The Encyclopedia of Arda, Tolkiendil, Ardalambion, concordance Ledoux-Lauzon de JRRVF.
