# Le Livre Rouge de la Terre du Milieu

Encyclopédie illustrée et animée de l'œuvre de J.R.R. Tolkien, en français.
Un théâtre d'ombres à explorer (le monde en coupe, la création, les dieux, les peuples, les objets),
une galerie de personnages illustrés, les films (tapez une réplique, l'extrait apparaît) et une bibliothèque
(chronologie, lignées, langues, scènes, Tolkien, quiz).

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
- **Navigation morphing** : sur ordinateur, l'en-tête se resserre en barre flottante au défilement, une pastille
  « liquide » glisse d'un onglet à l'autre (chaque bord a sa propre vitesse) et « Bibliothèque » se déploie depuis
  son bouton (`clip-path`). Sur mobile, une île en haut de l'écran affiche le chapitre en cours, se réduit quand on
  descend et se transforme en menu complet. Ressort physique en CSS (`linear()`), le JS ne fait que mesurer.
- **Cinéma** : 46 scènes et 8 bandes-annonces officielles (YouTube, chaînes des ayants droit), reliées aux personnages,
  aux lieux de la carte et aux dates du récit. Recherche de répliques, lecteur avec frise de la saga, bannière de scène
  en tête de chapitre, carton de titre entre deux chapitres, et « mots-scènes » : un mot repéré dans un texte
  (Balrog, Edoras…) ou un mot que l'on surligne ouvre un aperçu de l'extrait.
- **IntersectionObserver** : apparitions au défilement, compteurs, braises suspendues hors écran.
- **Canvas 2D** pour les braises du héros, un seul `requestAnimationFrame`, arrêté quand l'onglet est caché.
- **Légèreté** : chaque chapitre n'est construit qu'à sa première ouverture (les autres pendant les temps morts du navigateur),
  les images d'une vue cachée ne se chargent pas, aucun `backdrop-filter` coûteux, et sur mobile ou petite machine
  (mode `lite`) les décors s'immobilisent, la parallaxe s'arrête et les braises se font rares.
- **Images WebP** en deux tailles (400 et 800 px) avec `srcset`, `loading="lazy"` et `decoding="async"`.
- **Accessibilité** : `prefers-reduced-motion` coupe les animations, focus visible, rôles ARIA sur la recherche.
- **Référencement** : description, Open Graph, données structurées JSON-LD, manifeste, favicon SVG.

## Arborescence

```
index.html              Structure des chapitres + symboles partagés (<symbol>)
site.webmanifest        Manifeste d'application
css/theatre.css         Théâtre d'ombres : palette, écrans, animations des décors
css/site.css            Couche site : polices, navigation morphing, accueil, galerie, fiche, transitions
css/cine.css            Cinéma : vue « Les films », lecteur, aperçus, bannières, carton de titre, anneau
fonts/                  IM Fell English, Source Serif 4, Cinzel (woff2, SIL Open Font License)
img/portraits/          Portraits WebP (400 et 800 px) : illustrations libres et portraits peints par IA
js/app.js               Démarrage, navigation, recherche globale (/ ou Ctrl+K)
js/core.js              Outils communs, routeur (#vue ou #vue/argument), index de recherche
js/ui.js                Portrait d'un personnage (illustration, image de film ou portrait peint)
js/fx.js                Effets : apparitions, cartes 3D, lanterne, braises, parallaxe
js/nav.js               Navigation morphing (pastille, panneau Bibliothèque, île mobile)
js/data/                Le contenu, un fichier par thème
  portraits.js          Portraits : fichier, auteur, licence, source, cadrage
  films.js              Films (FILMS) et scènes (SCN) : vidéo YouTube, lieu, date, personnages, réplique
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
  films.js              Films, répliques, lecteur, mots-scènes, bannières, carton de titre
  credits.js            Crédits des portraits
```

## Agrandir le site

- **Un personnage** : une ligne dans `js/data/personnages.js`, ses liens dans `js/data/relations.js` (noms identiques).
- **Un portrait** : une image sous licence libre (Wikimedia Commons), convertie en `img/portraits/<slug>-400.webp`
  et `-800.webp`, puis une entrée dans `js/data/portraits.js` avec l'auteur, la licence et la page d'origine.
  À défaut : une image d'un extrait officiel (`FILMP`, vignette YouTube) ou un portrait peint (`ai:1`).
  Sans aucune image, une médaille à ses initiales s'affiche.
- **Un lieu du monde** : une entrée dans `js/data/stations.js`, puis son dessin dans `drawWorld()` de `js/vues/monde.js`.
- **Une scène de film** : une entrée dans `SCN` de `js/data/films.js`. Ne prenez que des vidéos publiées par
  les ayants droit et dont l'intégration est autorisée (l'adresse `https://www.youtube.com/oembed?url=…` répond 200).
- **Un dieu ou un objet** : une ligne dans `js/data/dieux.js` ou `OBJ` de `js/data/objets.js`, et un emblème de même clé dans `js/vues/emblemes.js`.
- **Un chapitre** : une `<section class="view" data-v="nom">` dans `index.html`, un lien `data-nav` dans la navigation,
  le nom dans `VIEWS` (`js/core.js`), un module dans `js/vues/` importé par `js/app.js`.

## Droits

- **Portraits** : œuvres d'illustrateurs publiées sur Wikimedia Commons sous licence Creative Commons ou dans le domaine public.
  Chaque portrait est crédité dans sa fiche et dans le chapitre « Crédits » (auteur, licence, lien vers l'original).
  Les licences CC BY-SA imposent de créditer l'auteur et de partager les modifications sous la même licence.
- **Portraits peints par IA** : pour les personnages qu'aucune illustration libre ni aucun film ne montre, portraits originaux
  générés avec Figma AI pour ce site, signalés comme tels dans la fiche et les crédits.
- **Images des films** : vignettes des extraits officiels publiés sur YouTube, affichées depuis YouTube et liées à l'extrait.
- **Décors animés et textes** : originaux. Les dialogues du livre sont résumés, jamais recopiés : l'œuvre de Tolkien est protégée.
- **Films** : rien n'est hébergé ici. Les extraits et bandes-annonces sont ceux que Warner Bros., New Line Cinema et
  Prime Video publient sur YouTube, lus dans le lecteur YouTube sans cookies ; les répliques sont de courtes citations.
- **Polices** : SIL Open Font License.
- Site non officiel, sans lien avec le Tolkien Estate, HarperCollins, Middle-earth Enterprises, Warner Bros., New Line Cinema ou Amazon.

Sources de vérification : Tolkien Gateway, The Encyclopedia of Arda, Tolkiendil, Ardalambion, concordance Ledoux-Lauzon de JRRVF.
