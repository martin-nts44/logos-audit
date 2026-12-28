---
titre: "Restauration et lecture de fragments"
domaine: "restauration"
statut_epistemique: "probabiliste"
auteur_initial: "claude"
verifie_par: "codex"
confiance: "moyenne"
derniere_maj: "2026-12-28"
tags: [recherche, restauration, tomographie, palimpseste, herculanum]
---

# Restauration et lecture de fragments

**Question directrice :** Comment lit-on des supports brûlés ou des palimpsestes, et comment distinguer lecture et reconstruction ?

**Réponse courte :** une lecture part d'un signal physique, l'encre détectée aux rayons X ou à la lumière. Une reconstruction propose ce qui manque, d'après d'autres textes. La première se contrôle en retournant à l'objet. La seconde reste une hypothèse, même quand elle est très plausible. Les meilleurs modèles de restitution se trompent encore souvent, surtout quand la longueur de la lacune est inconnue.

## Méthode

| | Lecture | Reconstruction |
| :--- | :--- | :--- |
| Point de départ | Encre ou relief mesuré | Contexte et textes parallèles |
| Outil | Tomographie, imagerie multispectrale, détection d'encre | Philologue, réseau de neurones (Ithaca, Aeneas) |
| Contrôle | Nouveau scan, autre méthode, autre lecteur | Découverte d'un autre exemplaire |
| Marque dans l'édition | Lettre simple, ou pointée si incertaine | Crochets droits [ ] |
| Erreur typique | Mauvaise couche, tache prise pour de l'encre | Texte plausible mais faux |

La convention des lettres pointées et des crochets est celle qu'appliquent les éditeurs du rouleau PHerc. 1667 (S-061).

Trois familles de techniques de lecture :

1. **Dépliage virtuel.** On scanne l'objet fermé aux rayons X, on repère chaque couche, puis on l'aplatit par calcul (S-059).
2. **Détection d'encre par apprentissage.** Nécessaire quand l'encre au carbone se distingue mal du papyrus carbonisé (S-060).
3. **Imagerie multispectrale.** On photographie une page grattée et réécrite sous plusieurs longueurs d'onde, pour faire ressortir l'écriture effacée (exemples dans S-064).

## Ce que l'IA mesure réellement

### En-Gedi (2016) : lire sans ouvrir

1. `[PROUVÉ]` Un rouleau brûlé et impossible à ouvrir a livré deux colonnes du Lévitique. L'encre y est plus dense que le support aux rayons X (S-059). `[PROBABILISTE]` Les auteurs en déduisent qu'elle contient un métal, sans analyse chimique directe. Le cas est plus favorable que celui d'Herculanum.
2. `[PROUVÉ]` La même édition distingue lecture et reconstruction : sur **35 lignes**, 18 sont conservées et 17 reconstituées (S-059). Dire que « 35 lignes ont été lues » serait faux.

### Herculanum (2023 à 2026) : détecter l'encre

3. `[PROBABILISTE]` Sur quatre fragments ouverts, où l'encre réelle est connue, un modèle de référence obtient une précision de **0,58** et un rappel de **0,41** par pixel (S-060). Beaucoup de pixels sont donc faux ou manqués. Une lettre s'étend sur de nombreux pixels et peut rester lisible : ce n'est pas un taux d'erreur par lettre.
4. `[PROBABILISTE]` Le grand prix 2023 du Vesuvius Challenge a récompensé la lecture de passages du rouleau PHerc. Paris. 4 : 15 colonnes et plus de 2 000 caractères, environ 5 % du rouleau. Le critère était de quatre passages de 140 caractères, lisibles à 85 % au moins (S-008).
5. `[PROBABILISTE]` En 2026, un nouveau scan plus fin montre l'encre directement dans le volume. Elle coïncide avec la lecture de 2023 (S-061). C'est le contrôle le plus solide de cette série, car il repose sur de meilleures données.
6. `[PROBABILISTE]` En juin 2026, l'équipe annonce la première lecture complète d'un rouleau, PHerc. 1667 (S-061). « Complète » a un sens étroit : il s'agit de la partie basse de 22 colonnes, dans le noyau restant d'un rouleau abîmé. Sur environ 860 cm² de surface conservée, 33 cm² portent des traces indéchiffrables. Les auteurs parlent de transcription préliminaire.
7. `[PROBABILISTE]` Des titres ont aussi été lus : Philodème, *Sur les vices*, et Philodème, *Sur les dieux*, livre 8. Pour ce dernier, les contours produits par le modèle sont approximatifs (S-061).

### Palimpsestes

8. `[PROBABILISTE]` L'imagerie peut corriger une édition ancienne. Pour le palimpseste syriaque du Sinaï, des images multispectrales ont permis une lecture plus sûre, qui s'écarte à plusieurs endroits de l'édition de A. S. Lewis (S-064).
9. `[PROBABILISTE]` La limite est physique. Dans le fragment des évangiles en vieux syriaque Vat. iber. 4, les signes diacritiques ne sont pas toujours visibles sur les images UV. Leur absence sur l'image ne prouve pas leur absence sur la page (S-064).

### Restitution de lacunes

10. `[PROBABILISTE]` **Ithaca** (2022, inscriptions grecques) : sur un jeu de 7 811 inscriptions, il obtient **61,8 %** d'exactitude au premier choix et 26,3 % d'erreur par caractère. Deux évaluateurs humains, sur un sous-ensemble seulement, atteignent 25,3 % sans l'outil et 71,7 % avec lui (S-062). Tous ces scores sont des moyennes à poids égaux des dix scores par longueur de lacune, pas des proportions brutes de cas. Les taux humains et celui du modèle ne portent pas sur le même échantillon.
11. `[PROBABILISTE]` Condition à ne pas oublier : on a masqué de 1 à 10 caractères dans du texte **intact** (S-062). Une vraie lacune peut être plus longue, et ses bords abîmés.
12. `[PROBABILISTE]` **Aeneas** (2025, inscriptions latines) : jusqu'à 20 caractères, l'erreur est de 40,5 % si la longueur est donnée, et de **66,1 %** si elle est inconnue (S-063, tableau 2). Le texte de l'article parle d'une hausse de « 15 % seulement », ce qui ne correspond pas à l'écart du tableau.
13. `[PROBABILISTE]` Avec 23 épigraphistes et 60 inscriptions, l'erreur sur des lacunes de 1 à 10 caractères, de longueur connue, passe de 39,0 % (humains seuls) à 21,4 % (humains aidés). Le modèle seul est à 23,1 % (S-063).

## Marge d'erreur et biais

- **Hallucination de lettres.** `[PROBABILISTE]` Le risque est réduit à Herculanum : les modèles voient de très petites zones et ne sont pas entraînés sur des lettres ou des mots (S-008, S-061). Il n'est pas nul : une partie des étiquettes d'entraînement vient des prédictions du modèle lui-même (S-061).
- **Contrôle humain.** `[PROUVÉ]` En 2023, les papyrologues ont examiné des soumissions anonymisées, et l'équipe technique a reproduit les codes (S-008). En 2026, neuf papyrologues ont transcrit et recoupé PHerc. 1667 (S-061). Ces équipes appartiennent au projet ou travaillent avec lui. Une relecture extérieure reste souhaitable ; les données sont publiques.
- **Chiffre manquant.** `[PROUVÉ]` La colonne tenue à l'écart de l'entraînement n'a pas d'étiquettes de référence ; elle n'est jugée que visuellement (S-061). Je n'ai pas trouvé, dans S-061, de taux d'erreur par lettre pour PHerc. 1667.
- **Erreur de couche.** `[PROBABILISTE]` Dans les zones comprimées, le tracé peut sauter d'une couche à l'autre et rompre le texte (S-061).
- **Circularité.** `[PROUVÉ]` Ithaca et Aeneas sont entraînés sur des éditions qui contiennent déjà des restitutions savantes. Les auteurs d'Aeneas reconnaissent un risque de biais de confirmation (S-062, S-063).
- **Prime au banal.** `[PROBABILISTE]` Déduction de l'auteur, sans source ni test : un modèle qui propose la suite la plus probable favorise la formule attendue. Il est donc mal placé pour restituer une variante rare, celle qui intéresse souvent le critique textuel.

## Ce que le résultat ne prouve pas

- Une lacune comblée par un modèle n'est pas un témoin du texte. Elle ne peut ni appuyer ni réfuter une variante, une doctrine ou une interpolation.
- Un texte lu n'est pas un texte vrai. L'imagerie établit ce qui est écrit, pas ce qui s'est passé.
- Les deux colonnes d'En-Gedi ont le même texte consonantique que la Bible hébraïque médiévale (S-059). Cela montre une copie stable pour ce passage et cette lignée. Cela ne prouve ni une transmission parfaite de toute la Bible, ni l'origine du texte.
- À l'inverse, une lecture assistée par IA n'est pas suspecte par principe : celle de 2023 a été retrouvée sur de meilleures données (S-061).
- Des titres de Philodème identifiés à Herculanum ne disent rien du contenu des rouleaux encore fermés.

**Règle pour ce coffre :** citer séparément les lettres lues, les lettres incertaines et les lettres restituées. Une citation sans crochets d'un texte restitué est une erreur.

## Sources

S-008, S-059, S-060, S-061, S-062, S-063, S-064 : voir [[04_Sources_et_References]].
S-061 est une prépublication (version 2, novembre 2026). S-008 est la page des organisateurs du concours, donc une source intéressée.

## Liens du coffre
- [[00_INDEX]]
- [[Limites_de_l_IA]]
- [[Datation_et_Paleographie_IA]]
- [[Transmission_et_Critique_Textuelle]]
- [[Detection_Interpolations_Locales]]
- [[04_Sources_et_References]]
