# Design du site

Une page. L'idée, les jetons, les règles. Écrit par l'agent B2 le 2026-12-29.

## L'idée : l'écart

Sur la fresque de Michel-Ange, les deux doigts ne se touchent pas. Tout le site part de là.

- **Les verdicts sont un trait.** Tient : le trait est entier. Ouvert : il est interrompu, comme les doigts. Affaibli : il s'effrite. Réfuté : il est cassé, les deux moitiés sont décalées. Désaccord : deux traits qui ne disent pas la même chose. Le mot est toujours écrit à côté.
- **Le séparateur `.ecart`** : deux traits qui s'avancent et s'arrêtent avant de se toucher.
- **L'accueil s'ouvre sur la fresque.** Le titre est posé sur l'enduit nu, au-dessus des deux mains. Rien n'est retouché : deux cadrages, un couché pour l'ordinateur, un debout pour le téléphone (`public/fresque-*`).
- **Les œuvres vont par deux** : une du monde catholique, une du monde sunnite, même taille. Sur l'accueil, le verbe se tient dans l'espace entre elles.
- **Le diptyque** (`Diptyque.astro`) ouvre chaque grande page : le texte à gauche, deux peintures à droite, la seconde plus basse, comme les deux mains. Les œuvres entières sont dans la galerie, `/images`.
- **Les pages de détail** ont leurs titres dans la marge, comme les manchettes d'une édition savante.

Lecture du projet : un ouvrage de référence pour tout le monde, au téléphone d'abord. Calme, dense juste ce qu'il faut, presque sans mouvement.

## Les jetons (`src/styles/jetons.css`)

| Rôle | Clair | Sombre | D'où ça vient |
| :--- | :--- | :--- | :--- |
| Fond | `#f6f5f4` | `#0e182b` | enduit de la fresque (`#b7b3ac`) éclairci ; bleu du logo assombri |
| Texte | `#151d2e` | `#ebe8e3` | encre bleue |
| Lien, action | `#16305c` | `#c3d4f4`, bouton `#e0ac3f` | bleu et or mesurés dans `icon.svg` |
| Marque | `#e0ac3f` | `#e0ac3f` | jamais pour du texte sur fond clair (contraste trop faible) |
| Alerte | `#8a2f35` | `#f1b4b0` | manteau de la fresque ; seulement pour les erreurs de formulaire |

Le jour, on agit en bleu ; la nuit, en or. Échelle des verdicts dans les graphiques : un seul bleu, du plus clair (réfuté) au plus foncé (tient), inversé en sombre, or pour le désaccord. Contrôlée par script : luminosité régulière, 3:1 au moins sur le fond.

**Lettres.** EB Garamond pour lire et pour les titres. Ysabeau Office pour l'interface : une linéale dessinée sur les proportions du Garamond. Hébreu, devanagari, copte, guèze, brahmi : famille Noto. Arabe : Amiri. Tout est servi par le site, et une écriture ne se charge que si la page en a besoin.

**Mesures.** Texte de lecture à 20 px, 41 rem de large au plus. Espaces de `--e1` (4 px) à `--e9` (112 px). Un seul arrondi : 3 px. Tout est en `rem`, donc tout suit la taille choisie (100, 119 ou 137 %).

## Les règles

1. **Égalité.** Mêmes place, taille et couleurs pour chaque camp et chaque religion. Ordre fixe : « contre » puis « pour », et l'alphabet pour les religions. Jamais rouge contre vert.
2. **Rien par la couleur seule.** Un mot, une forme ou un nombre dit la même chose.
3. **Pas de carte pour faire joli.** On groupe avec l'espace et un trait. Un fond gris veut dire : texte ancien, action à faire, ou limite à lire.
4. **Des peintures par défaut** (demande du responsable, 2026-12-29). Une nouvelle grande page reçoit sa paire dans `src/lib/oeuvres.ts`. Domaine public, jamais d'IA, jamais de retouche : on cadre et on réduit avec `scripts/oeuvres.mjs`. **Au fil d'une fiche** (demande du 2026-12-31), deux ou trois tableaux entiers, entre les rubriques, choisis dans `src/lib/au-fil.ts` selon le sujet puis la religion, avec une question sous chacun. Ils montent doucement au défilement, sauf si la personne a demandé moins de mouvement. Les copies `.webp` sont des réductions, sans autre changement.
5. **Deux versions et toutes les langues** (demande du 2026-12-31). Voir [Langues.md](Langues.md). Une ligne au plus par idée, en français simple. Textes dans `src/lib/textes/fr.pages.ts`. La fonction `typo()` pose les espaces insécables et les apostrophes.
6. **Un texte ancien garde sa langue et son sens.** `langueDe()` et `morceaux()` (`src/components/outils.ts`) posent `lang` et `dir`, même au milieu d'une phrase française. Les lettres restituées restent entre crochets, en plus clair.
7. **Tout marche sans JavaScript.** La recherche demande la même page au serveur et remplace la liste : une seule règle de tri, une adresse qui se partage. `.si-js` et `.sans-js` montrent ce qui convient.
8. **Mouvement court et utile.** 160 ms, opacité et déplacement seulement : ouverture d'un panneau, d'un détail, changement de page. Les traits de l'accueil s'avancent au défilement. Tout est coupé avec `prefers-reduced-motion`.
9. **La taille du texte compte dans la mise en page.** L'en-tête utilise une container query : quand le texte grandit, le menu se replie. Une media query ne verrait pas ce réglage.
10. **Politique de sécurité.** Aucun `style=""`, aucun script en ligne. Une barre de graphique est un `<rect>` SVG, pas une largeur CSS.

## Ce qui a été contrôlé

axe (WCAG 2.2 AA) sur 27 pages, en clair à 390 px et en sombre à 1440 px : aucun défaut, avec un témoin qui prouve que l'outil voit les erreurs. Pas de défilement horizontal à 320 px, même en « Très grande ». Langue et sens de lecture de chaque mot hébreu, arabe ou grec : 159 pages. Clavier : lien d'évitement, focus visible, Échap ferme les panneaux. **Pas encore fait :** un essai avec un vrai lecteur d'écran et avec de vraies personnes.
