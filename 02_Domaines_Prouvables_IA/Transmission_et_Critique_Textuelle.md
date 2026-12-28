---
titre: "Transmission et critique textuelle"
domaine: "critique-textuelle"
statut_epistemique: "debattu"
auteur_initial: "claude"
verifie_par: "aucun"
confiance: "moyenne"
derniere_maj: "2026-12-28"
tags: [recherche, critique-textuelle, stemmatologie, cbgm]
---

# Transmission et critique textuelle

**Question directrice :** Que reconstruisent la stemmatologie et les méthodes phylogénétiques, et avec quelles limites (contamination) ?

**Réponse courte :** elles reconstruisent des hypothèses de parenté entre états de texte, pas l'histoire réelle de chaque copie. Sur des traditions artificielles dont la vraie généalogie est connue, les meilleures méthodes retrouvent une bonne partie de la structure, jamais toute. Pour le Nouveau Testament, le but atteignable est un « texte initial » hypothétique, distinct du texte sorti des mains de l'auteur. Ni « des milliers de manuscrits » ni « des centaines de milliers de variantes » ne suffit à conclure.

## Méthode

1. `[PROUVÉ]` (description de méthode) **Fautes communes.** Les innovations partagées par plusieurs copies servent à les regrouper en un arbre, le *stemma codicum* (S-089). Les leçons partagées indiquent une parenté, mais pas où se trouve la racine : orienter l'arbre demande un jugement sur ce qui est faute (S-082).
2. `[PROUVÉ]` (description de méthode) **Phylogénie.** Parcimonie, *neighbor joining* (regroupement progressif des copies proches), inférence bayésienne ou compression traitent les copies comme des espèces. On les teste sur des textes recopiés à la main par des volontaires, selon une généalogie connue des seuls organisateurs (S-080, S-081).
3. `[PROUVÉ]` (description de méthode) **CBGM** (méthode généalogique fondée sur la cohérence, G. Mink, Münster). Elle compare des états de texte, pas des manuscrits. L'éditeur décide, à chaque lieu variant, quelle leçon dérive de laquelle ; l'outil agrège ces décisions et montre si elles sont cohérentes. Son auteur précise qu'elle ne crée pas de stemma automatiquement et « ne prend aucune décision textuelle » (S-083).

## Ce que l'IA mesure réellement

**Scores sur traditions artificielles** (défi d'Helsinki, 2007-2008, S-080). Le score compte les triplets de copies dont l'ordre des distances est juste. 100 % signifie un stemma exact ; une réponse au hasard donne environ 50 % (S-081).

| Méthode | Heinrichi (finnois) | Parzival (anglais) | Notre besoin (français) |
| :--- | :--- | :--- | :--- |
| Compression (RHM06) | 76,0 % | 79,9 % | 76,9 % |
| Parcimonie (PAUP) | 74,4 % | 77,8 % | 74,5 % |
| *Neighbor joining* (PAUP) | 64,4 % | 81,5 % | 76,2 % |
| CompLearn | 52,7 % | 81,5 % | 70,6 % |

4. `[PROBABILISTE]` Heinrichi est le jeu principal du défi : 67 copies, dont 30 cachées, des lacunes et de la contamination. Le meilleur score du tableau y est de 76 % (S-080, S-081). Mais les lignes RHM06 et PAUP sont des points de comparaison ajoutés par les organisateurs, hors concours ; le vainqueur du défi y obtient 64,4 % (S-080). Le classement des méthodes change d'un jeu à l'autre.
5. `[PROBABILISTE]` Sur la seule tradition réelle du défi (Légende de saint Henri, 52 versions), aucune des solutions proposées par les concurrents n'a été jugée « plausible et utile » par l'expert (S-080).
6. `[PROBABILISTE]` Une prépublication de 2026 reprend Heinrichi avec un autre barème. L'optimisation exacte obtient 79,1 à 82,3 %, la parcimonie 81,7 %, le *neighbor joining* 67,9 % (S-082). Ces chiffres ne se comparent pas à ceux du tableau.
7. `[PROBABILISTE]` La même étude relit quatorze éditions des *Monumenta Germaniae Historica*. L'apparat des éditeurs appuie leur division principale dans quatre cas, la contredit dans quatre et ne tranche pas dans six (S-082). Le bas des arbres est souvent solide, le sommet souvent fragile. Or c'est le sommet qui sert à choisir le texte.
8. `[PROBABILISTE]` Des modèles de langage proposent parfois de bons arbres, mais justifient mal leurs choix : sur 306 preuves citées par huit modèles, 63 % étaient vraies pour tous les témoins nommés (S-082). Voir [[Limites_de_l_IA]].

**Nombre de variantes du Nouveau Testament**

9. `[PROBABILISTE]` P. Gurry estime à environ un demi-million les différences non orthographiques entre manuscrits grecs. C'est une extrapolation à partir de trois collations complètes (Jean 18, Philémon, Jude) et de passages tests, soit environ 3 % du texte (S-086).
10. `[PROBABILISTE]` En Jean 18 (environ 800 mots), il compte plus de 3 000 variantes dans 1 659 manuscrits, soit une variante distincte pour environ 430 mots copiés (environ 150 pour Philémon et Jude). Dans un entretien, il précise que l'édition NA28 n'en retient que 154 et l'UBS4 que 10 (S-086).

Remarque de lecture : ce rapport de 1 pour 430 n'est pas un taux d'erreur par copiste. Une même variante répétée dans cent manuscrits n'y compte qu'une fois.

## Marge d'erreur et biais

11. `[PROBABILISTE]` **Contamination.** Beaucoup de copies mêlent plusieurs modèles. Mink parle d'un « haut degré de contamination » pour le Nouveau Testament et juge impossible d'en reconstruire le déroulement historique en détail (S-083). La plupart des méthodes évaluées ici rendent pourtant un arbre, forme qui ne peut pas représenter un mélange.
12. `[PROBABILISTE]` **Lacunes.** Des copies incomplètes peuvent être rapprochées à tort parce qu'elles manquent aux mêmes endroits. Sur Heinrichi, corriger ce défaut fait passer CompLearn de 53 à 61 % (S-081).
13. `[DÉBATTU]` **Arbres à deux branches.** Bédier soupçonnait les éditeurs de fabriquer des stemmas bifides. Une simulation attribue au seul hasard des copies et des pertes 60 à 65 % de racines bifides (S-089). Mais 90 des 94 sommets explicites de deux séries d'éditions le sont, plus que ce modèle ne prédit ; trois éditeurs en ont dessiné 70 à eux seuls (S-082).
14. `[DÉBATTU]` **Critique de la CBGM.** S. Carlson la teste sur un scénario fictif inspiré de 1 Jean 1,7. Il conclut que le critère d'« ancêtre potentiel » défavorise certains témoins, dont le Sinaiticus et l'Alexandrinus, et demande d'utiliser avec prudence le texte des Épîtres catholiques (S-084).
15. `[DÉBATTU]` **Défense de la CBGM.** La thèse d'A. Edmondson la compare à la phylogénétique sur l'évangile de Jean. Les deux approches trouvent des groupes de manuscrits semblables, donc utilisables avec une bonne interprétation. Cela ne valide pas le texte initial, que la phylogénie ne peut pas produire. L'auteur juge la mesure de départ non objective et signale une boucle qui peut renforcer artificiellement certains liens (S-087). Cette thèse, antérieure à Carlson, ne lui répond pas. G. Mink, inventeur de la méthode, a répondu à Carlson sur le blog de l'institut (S-120) ; cette réponse n'a pas pu être ouverte (accès refusé) et n'est donc pas résumée ici.

**Non validé :** les trois traditions artificielles du tableau comptent 37, 16 et 13 copies données aux méthodes (S-080). C'est sans commune mesure avec les plus de 1 600 manuscrits de Jean 18 (S-086). Dans les sources consultées, aucune évaluation de la CBGM sur une tradition artificielle à généalogie connue n'a été trouvée. Son taux d'erreur est donc inconnu de l'auteur de cette fiche.

## Ce que le résultat ne prouve pas

16. `[PROUVÉ]` (définition) Mink définit le texte initial comme « un texte hypothétique, reconstruit, tel qu'il a vraisemblablement existé, selon l'hypothèse, avant le début de sa copie ». Il le distingue du texte de l'auteur et de l'archétype des manuscrits conservés (S-085).
17. `[DÉBATTU]` L'écart entre texte initial et texte de l'auteur. Pour Mink, l'hypothèse de travail la plus simple est qu'il n'y en a pas. Wachtel et Holmes acceptent ce point de départ, mais refusent d'en faire une conclusion : on ne sait pas exactement ce qui est arrivé au texte pendant la première phase de transmission (S-085).

**Les deux arguments courants, examinés à égalité** `[DÉBATTU]` (les cases sans source sont des appréciations de l'auteur de la fiche)

| | « Des milliers de manuscrits, donc texte sûr » | « Des centaines de milliers de variantes, donc texte perdu » |
| :--- | :--- | :--- |
| Ce qui est juste | Beaucoup de témoins permettent de repérer et d'écarter la plupart des fautes isolées. | Les variantes sont réelles et nombreuses : plus de 3 000 en Jean 18 pour environ 800 mots (S-086). |
| Ce qui manque | Des copies apparentées ne sont pas des témoins indépendants. Leur nombre ne dit rien de la période antérieure à l'archétype (S-085). | Le total augmente avec le nombre de copies étudiées. La plupart des variantes sont sans effet sur le sens ou des fautes faciles à reconnaître (S-086). |
| Ce qui reste ouvert | Quelques passages débattus touchent un point de doctrine ou de pratique, par exemple Luc 23,34 ou 1 Corinthiens 14,34-35 (S-086). | Une incertitude locale ne rend pas incertain l'ensemble du texte. |

- Un texte bien transmis n'est pas pour autant un texte véridique. Un texte mal transmis n'est pas pour autant un texte faux. La critique textuelle établit des mots, pas des faits.
- `[MÉTAPHYSIQUE]` L'inspiration d'un texte n'est ni confirmée ni réfutée par un stemma. Voir [[Ce_qui_est_non_prouve]].

## Sources

S-080 à S-087, S-089, S-120 (`a_verifier`) : voir [[04_Sources_et_References]]. S-084 a été contrôlée sur son résumé seulement. S-086 est lue en version d'auteur, complétée par un entretien. S-087 est lue dans ses conclusions et plusieurs chapitres. S-082 et S-089 sont des prépublications. S-085 a été lu dans son introduction. L'article de Roos et Heikkilä (2009) n'a pas été ouvert : les scores viennent du site des organisateurs.

## Liens du coffre
- [[00_INDEX]]
- [[Reseaux_Citations_Patristiques]]
- [[Detection_Interpolations_Locales]]
- [[Datation_et_Paleographie_IA]]
- [[Limites_de_l_IA]]
- [[04_Sources_et_References]]
