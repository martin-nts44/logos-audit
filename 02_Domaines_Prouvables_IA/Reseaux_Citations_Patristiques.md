---
titre: "Réseaux de citations patristiques"
domaine: "patristique"
statut_epistemique: "debattu"
auteur_initial: "claude"
verifie_par: "aucun"
confiance: "moyenne"
derniere_maj: "2026-12-28"
tags: [recherche, patristique, citations, biais-de-survie]
---

# Réseaux de citations patristiques

**Question directrice :** Que révèlent les graphes de citations sur la circulation des textes, et quels biais de survie les faussent ?

**Réponse courte :** ils montrent quels passages bibliques sont repris, par qui et à quelle fréquence, dans les œuvres qui nous restent. Ils ne montrent pas toute la circulation réelle : beaucoup d'œuvres ont disparu et les allusions échappent souvent aux outils. Un lien dans le graphe est une ressemblance à expliquer, pas une dépendance démontrée. L'idée qu'on pourrait réécrire tout le Nouveau Testament à partir des Pères repose sur une anecdote sans preuve, que les notes conservées de son auteur supposé n'appuient pas.

## Méthode

1. `[PROUVÉ]` (description de base) **Index humains.** *Biblia Patristica* est un index imprimé, publié par une équipe de Strasbourg. BiblIndex, porté par l'Institut des Sources Chrétiennes, le reprend. Une première version en ligne a ouvert en décembre 2008 avec 400 000 références bibliques. Le corpus couvrait alors surtout les quatre premiers siècles (S-090).
2. `[PROUVÉ]` (description de méthode) **Détection automatique.** Deux familles d'outils existent. Les uns, comme Passim, alignent des suites de mots identiques. Les autres comparent le sens des phrases avec un modèle de langue (S-091).
3. **Graphe.** Les nœuds sont des auteurs, des œuvres ou des versets. Les arêtes sont des reprises, datées et classées par type. C'est la qualité des arêtes qui décide de celle du graphe.

**Trois relations à ne pas confondre**

| Relation | Indice | Piège |
| :--- | :--- | :--- |
| Citation | Mots communs, parfois une formule d'introduction | Elle a pu être modifiée dans la copie des œuvres du Père (S-085) |
| Allusion | Image, motif, un mot rare | Seuil largement affaire de jugement |
| Dépendance commune | Deux auteurs partagent une formule | Elle peut venir d'une tradition, d'une exégèse antérieure ou d'une source perdue |

4. `[DÉBATTU]` La frontière entre citation et allusion n'a pas de critère robuste. Une formule peut venir de la Bible, d'une exégèse antérieure ou d'une tradition déjà figée, et la rareté des sources des premiers temps empêche souvent de trancher (S-092).

## Ce que l'IA mesure réellement

**Détection des reprises bibliques** : Augustin, *De Trinitate*, 4 410 phrases, dont 1 189 contiennent une reprise vérifiée par des experts (S-091).

| Outil | Précision | Rappel | F1 |
| :--- | :--- | :--- | :--- |
| Passim, réglages par défaut | 0,99 | 0,06 | 0,11 |
| Passim, réglages optimisés | 0,50 | 0,44 | 0,47 |
| Meilleur modèle de sens (LaBerta-TSDAE) | non donnée | non donné | 0,73 au mieux |

5. `[PROBABILISTE]` L'outil littéral ne se trompe presque jamais, mais manque 94 % des phrases concernées avec ses réglages par défaut (S-091).
6. `[PROBABILISTE]` Le 0,73 est un maximum : le seuil a été choisi sur les réponses du test elles-mêmes. En usage réel, il faut s'attendre à moins (S-091).
7. `[PROBABILISTE]` Trouver le bon verset est une autre tâche, mesurée seulement sur les 1 189 phrases dont on sait déjà qu'elles contiennent une reprise. Un autre modèle (CSE-trin) y place au moins un verset de référence dans ses dix premières propositions pour 75 % de ces phrases ; LaBerta-TSDAE, le meilleur en détection, n'atteint que 60 % (S-091).
8. `[PROBABILISTE]` En grec, la preuve est mince : une seule œuvre d'Athanase, 393 phrases, dont 106 avec une reprise. Sur ces 106 phrases, un verset de référence est dans les dix premiers dans 58 % des cas (S-091).
9. `[PROBABILISTE]` Sur Clément d'Alexandrie, indexer les variantes anciennes de la Septante fait passer ce rappel à dix d'environ 0,4 à près de 0,7. Mais 18 des 78 requêtes (23 %) restent sans résultat positif. Le test est limité au Pentateuque (S-092).

**Et les graphes ?** Les auteurs de ce dernier outil précisent qu'il « identifie des connexions possibles » et ne reconstruit pas encore le réseau qui leur donne sens (S-092). Dans les sources consultées, aucun graphe de citations patristiques n'est publié avec un taux d'erreur mesuré sur ses liens.

## Marge d'erreur et biais

### Biais de survie

10. `[PROBABILISTE]` **Ordre de grandeur chrétien.** R. Kraft a annoté une liste d'œuvres chrétiennes anciennes perdues. Pour sa section du IIe siècle, il compte environ 80 % d'œuvres perdues, c'est-à-dire sans manuscrit ni fragment conservé en dehors de citations (S-094). La liste ne se veut pas exhaustive. Elle ignore par construction les œuvres que personne n'a mentionnées.
11. `[PROBABILISTE]` **Modèle des « espèces non vues ».** Kestemont et ses coauteurs traitent chaque œuvre comme une espèce et chaque manuscrit comme une observation. Sur la fiction chevaleresque et héroïque médiévale en six langues, ils estiment que 68,3 % des œuvres survivent (intervalle : 63,2 à 73,5 %), mais 9,0 % seulement des documents (7,5 à 10,7 %) (S-088).
12. `[PROBABILISTE]` Le taux varie beaucoup selon la langue : 38,6 % des œuvres en anglais, 81,0 % en irlandais (S-088).

**Limites de ce modèle**

- `[PROBABILISTE]` L'estimateur donne, *sous les hypothèses du modèle*, l'estimation d'un minimum de pertes, donc d'un maximum de survie. Ce n'est pas une borne certaine. Les auteurs écrivent que davantage de textes ont pu disparaître, mais parlent aussi de « borne supérieure de la perte », formule qui contredit cette lecture (S-088).
- `[PROBABILISTE]` Il traite comme équivalents des manuscrits d'époques très différentes. Un modèle qui simule copies et destructions dans le temps trouve, pour le corpus français, 40 à 50 % d'œuvres survivantes et environ 1 % de manuscrits, contre 53,5 % et 5,4 %. Appliqué à ces données simulées, l'estimateur surévaluait la survie d'un facteur 2 (S-089, prépublication).
- **Transposition non validée.** Ces chiffres concernent des romans médiévaux en langue vernaculaire. Les œuvres des Pères ont pu être conservées selon d'autres critères (usage, autorité, orthodoxie). Aucune source consultée n'applique ce modèle à la littérature patristique. Il ne faut donc pas écrire « 68 % des Pères ont survécu ».

### Autres biais

13. `[PROBABILISTE]` **Bruit de transcription.** Avec des erreurs de lecture automatique simulées, CSE-trin ne place plus un verset de référence dans les dix premiers que pour 29 % des phrases avec reprise, au lieu de 75 % (S-091).
14. `[PROBABILISTE]` **Référence imparfaite.** Un outil peut être compté en erreur alors qu'il propose un parallèle pertinent que l'index humain n'avait pas retenu (S-092). La précision mesurée est donc relative à cet index.
15. **Effet de volume** (conséquence logique, non chiffrée ici). Un auteur dont beaucoup d'œuvres survivent paraît central. Il faut comparer des fréquences, pas des totaux.

## Ce que le résultat ne prouve pas

**« On pourrait reconstituer tout le Nouveau Testament, sauf onze versets, à partir des Pères. »**

16. `[PROBABILISTE]` L'origine est une anecdote de troisième main sur David Dalrymple (Lord Hailes, mort en 1792). Une étude de ses carnets, conservés à la National Library of Scotland, y relève 4 336 versets sans citation sur 7 956, soit environ 54 %, en retenant la meilleure collation pour chaque livre (S-093).
17. `[PROBABILISTE]` Ce chiffre a ses propres limites. L'étude est publiée par un site d'apologétique musulmane, donc partie prenante. Les carnets sont inachevés, les critères de Dalrymple inconnus et ses éditions antérieures à 1792. Les collations étudiées contredisent la reconstitution alléguée et la laissent sans preuve. Elles ne disent pas ce que Dalrymple a pu trouver ou affirmer ailleurs, ni ce que les Pères citent réellement (S-093). A. Blaski, chez un éditeur évangélique, juge aussi l'argument infondé ; il reprend ce chiffre sans refaire le comptage (S-119).
18. (argument) Même une couverture complète ne suffirait pas. Pour reconnaître une citation et la mettre à sa place, on s'appuie sur un Nouveau Testament déjà connu. Sans lui, il manquerait l'ordre des passages et souvent le moyen de choisir entre deux formes du même verset.

**À égalité, deux conclusions trop rapides**

- *Apologétique :* « les Pères citent le texte, donc le texte est authentique ». Une citation montre qu'un passage circulait sous une certaine forme avant une certaine date. Elle ne montre ni qui l'a écrit, ni qu'il dit vrai.
- *Sceptique :* « tel Père ne cite pas ce livre, donc le livre n'existait pas ou n'était pas reconnu ». Le silence ne compte que si l'auteur avait une raison de citer ce livre et si ses œuvres sont assez conservées pour qu'on s'attende à le voir. L'exagération des onze versets n'annule pas non plus la valeur réelle des citations comme témoins du texte.

Un réseau dense ne prouve pas non plus une influence directe : une source commune perdue produit les mêmes liens (voir point 4).

## Sources

S-085, S-088 à S-094, S-119 : voir [[04_Sources_et_References]]. S-089 et S-091 sont des prépublications. S-092 est le texte d'une conférence invitée. De S-085, seuls l'introduction et un passage d'E. J. Epp ont été lus. S-090 est la présentation du projet par son financeur : l'accès au site de BiblIndex a été refusé, et le nombre actuel de références n'a pas été contrôlé.

## Liens du coffre
- [[00_INDEX]]
- [[Transmission_et_Critique_Textuelle]]
- [[Datation_et_Paleographie_IA]]
- [[Limites_de_l_IA]]
- [[Ce_qui_est_non_prouve]]
- [[04_Sources_et_References]]
