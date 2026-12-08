# Le Livre Rouge de la Terre du Milieu

Encyclopédie illustrée de l'œuvre de J.R.R. Tolkien, en français : personnages, lieux, histoire, films et encyclopédie.
Chaque personnage a un portrait, chaque lieu un paysage peint, et les scènes des films se retrouvent en tapant une réplique.

## Lancer le site

Le site est construit avec [Astro](https://astro.build) : chaque page est générée en HTML statique au moment de la construction.

```bash
npm install
npm run dev      # développement : http://localhost:4321
npm run build    # construction : le site final est dans dist/
npm run preview  # aperçu du site construit
```

Le dossier `dist/` se déploie tel quel sur n'importe quel hébergement statique (GitHub Pages, Netlify, Vercel…).
L'hébergeur doit lancer `npm run build` et publier `dist/`.

## Organisation

| Adresse | Contenu |
| --- | --- |
| `/` | Accueil : les quatre portes, les visages, le voyage de l'Anneau, le cinéma, les âges |
| `/personnages/` et `/personnages/<nom>/` | Galerie filtrable, puis une fiche par personnage : portrait, liens, lieux, scènes, « Autres regards » |
| `/lieux/` et `/lieux/<lieu>/` | Le voyage de l'Anneau en 11 étapes, puis une page par lieu : récit, événements, personnages, scènes |
| `/histoire/` et `/histoire/lignees/` | Chronologie âge par âge et arbres généalogiques |
| `/films/` | Recherche de répliques (un mot, la scène apparaît), toutes les scènes, les films |
| `/encyclopedie/…` | Dieux, peuples (à l'échelle), objets, langues (lexique), grandes scènes, Tolkien, quiz |
| `/credits/` | Origine de chaque image |

Une recherche globale (bouton « Rechercher », ⌘K ou `/`) couvre personnages, lieux, scènes, dieux, objets, mots et événements.

## Le code

- `src/data/` : toutes les données (personnages, portraits, relations, films, lieux, histoire, lignées…), à compléter en suivant les commentaires de chaque fichier.
- `src/lib/site.js` : relie les données entre elles (un personnage connaît ses lieux, ses scènes, ses liens).
- `src/pages/` : une page Astro par adresse ; `src/components/` : cartes et en-têtes réutilisés.
- `src/styles/global.css` : le système de design (couleurs, typographie, cartes, en-tête, animations).
- `src/scripts/app.js` : le seul JavaScript commun (en-tête, menu mobile, recherche, lecteur vidéo, apparitions au défilement).

Choix techniques :

- HTML statique, et du JavaScript seulement pour ce qui est interactif.
- Images en WebP à deux tailles (`srcset`), chargées à la demande.
- Transitions de page natives : le portrait d'une carte s'agrandit en fiche.
- Polices locales.

## Images

- **Portraits peints, paysages et objets** : peints par IA (Figma AI) pour ce site, d'après les descriptions des livres, dans un style commun.
- **Illustrations libres** : œuvres d'artistes sous licence libre (Wikimedia Commons), créditées sur chaque fiche et sur `/credits/`.
- **Films** : vignettes et extraits officiels publiés sur YouTube par les studios, lus avec le lecteur YouTube sans cookies.

Projet de fan, non commercial. Œuvres de J.R.R. Tolkien © The Tolkien Estate ; films © New Line Cinema / Warner Bros., Amazon MGM Studios.
