---
titre: "Datation et paléographie assistées par IA"
domaine: "datation"
statut_epistemique: "debattu"
auteur_initial: "claude"
verifie_par: "codex"
confiance: "moyenne"
derniere_maj: "2026-12-28"
tags: [recherche, datation, paleographie, radiocarbone, qumran]
---

# Datation et paléographie assistées par IA

**Question directrice :** Avec quelle précision date-t-on un manuscrit en combinant paléographie, apprentissage et radiocarbone ?

**Réponse courte :** à quelques décennies près dans les meilleurs cas, et souvent à un siècle près. Le radiocarbone date le support, pas l'écriture. La paléographie date un style, par comparaison. Un modèle entraîné sur l'un ou l'autre hérite de leurs erreurs. Aucune des méthodes examinées ici ne donne l'année d'un manuscrit non daté, ni ne dit si son texte est vrai.

## Méthode

Trois mesures différentes, à ne pas confondre :

| Méthode | Ce qui est mesuré | Ce qu'on en déduit |
| :--- | :--- | :--- |
| Radiocarbone (C14) | Le carbone 14 restant dans le support | Quand l'animal ou la plante est mort |
| Paléographie | La ressemblance avec des écritures déjà datées | Une période de style |
| Apprentissage | Des formes d'encre converties en nombres | Une date prédite, relative aux exemples d'entraînement |

1. `[PROUVÉ]` Pour un parchemin, l'événement daté par le C14 est la mort de l'animal (S-051). L'écriture est donc en principe postérieure, d'une durée que le C14 ne donne pas.
2. `[PROUVÉ]` Un âge C14 brut n'est pas une date. Il faut le convertir avec une courbe de calibration, révisée quand de nouvelles données arrivent ; la version internationale de 2020 est IntCal20 (S-052).
3. `[PROUVÉ]` Pour la période des manuscrits de la mer Morte, la calibration donne souvent deux plages possibles, car la courbe n'est pas monotone (S-050).
4. `[PROBABILISTE]` La paléographie compare un manuscrit non daté à des écritures datées. Il n'existe pas de méthode unifiée admise par tous les experts (S-053).

## Ce que l'IA mesure réellement

### Erreur des experts et d'un réseau, sur des dates connues

5. `[PROBABILISTE]` Test rare et utile : des papyrus grecs hellénistiques dont l'année est écrite dans le texte. Cinq experts ont daté 54 images de lignes, tirées de 18 images. Leur erreur absolue moyenne va de **41 à 228 ans** selon l'expert. Une réponse laissée vide reçoit l'erreur maximale, ce qui alourdit le score (20 vides pour un expert). Sans les vides, l'erreur va encore de 41 à 175 ans (S-053).
6. `[PROBABILISTE]` Sur ce corpus, le réseau de neurones se trompe d'environ **55 ans** en moyenne. Avec une tolérance de 55 ans de part et d'autre, il classe bien près de 60 % des cas (S-053). Ce score porte sur 806 lignes, celui des experts sur 54. Comparer 41 et 55 ans reste donc descriptif : aucune supériorité n'a été testée à données égales.
7. `[PROBABILISTE]` L'accord entre ces experts est très faible (kappa de Fleiss : 0,03). Le réseau transféré sans réentraînement à l'autre corpus de papyrus, d'une autre époque, échoue complètement (S-053). Un bon score ne vaut que pour la population testée.

### Les scribes du grand rouleau d'Isaïe (2021)

8. `[PROBABILISTE]` L'étude mesure une rupture de forme entre les deux moitiés du rouleau, vers les colonnes 27 à 29 (S-007). Elle ne date rien : elle compare des mains.
9. `[DÉBATTU]` Les auteurs concluent à deux scribes. Ils admettent ne pas pouvoir exclure tout à fait un changement d'instrument, la fatigue ou une blessure, et signalent que la plupart des spécialistes supposaient un seul copiste (S-007). Le mémoire de B. H. Parker, fondé sur les pratiques de copie, défend un scribe principal unique travaillant en deux étapes (S-058). La rupture est mesurée ; sa cause est interprétée.

### Enoch : C14 et style d'écriture à Qumrân (2025)

10. `[PROBABILISTE]` Le modèle est entraîné sur **24 manuscrits** datés au C14. Son écart moyen est de **27,9 à 30,7 ans** (S-050). C'est l'écart avec les dates C14, elles-mêmes incertaines, et non avec une date d'écriture connue.
11. `[PROBABILISTE]` Les plages C14 qui servent d'étalon ont en moyenne 135 ans de large, pics mineurs compris. Le modèle a ensuite été appliqué à 135 manuscrits, évalués après coup par les auteurs ; 42 prédictions (31 %) couvrent plus de 110 ans (S-050, annexe S7). L'article les dit « non datés », mais au moins sept d'entre eux recoupent les données d'entraînement datées au C14 : 4Q27, 4Q161, 4Q267, 4Q375, 11Q5 et 5-6Hev1b (annexe S9), ainsi que 4Q319, même manuscrit que 4Q259 (annexe S7). Ce ne sont donc pas 135 manuscrits inconnus du modèle.
12. `[DÉBATTU]` Selon les auteurs, beaucoup de rouleaux seraient plus anciens qu'on ne le pensait. Sur 26 échantillons, 9 ont une plage C14 sans recouvrement avec les estimations paléographiques antérieures, toujours dans le sens plus ancien (S-050, annexe S4).

### Le 79 % face au hasard

Question : quelle part de prédictions « réalistes » obtiendrait-on en redistribuant au hasard les plages d'Enoch entre les 135 manuscrits ? Protocole fixé avant le calcul ([[TASK_QUEUE]], T-06), données de S-050 (annexe S7), script `_agents/scripts/enoch_permutation.mjs`, 10 000 tirages.

- `[PROUVÉ]` Le verdict des experts coïncide avec une règle simple : les deux plages se touchent, ou non. Elle redonne leurs 131 verdicts tranchés, sans écart. Sur les 4 cas où ils se sont abstenus, comptés « non réalistes » dans le 79 %, elle dit oui pour 4Q379 et 4Q398, non pour 4Q73 et 4Q522. D'où 109 sur 135 (80,7 %) au lieu de 107 (79 %).

| Mesure | Observé | Hasard | Écart (points) |
| :--- | ---: | ---: | ---: |
| **Recouvrement même minime (mesure principale)** | 80,7 % | 57,8 % | 22,9 |
| Même règle, 93 plages prédites de 110 ans au plus | 75,3 % | 48,1 % | 27,2 |
| Centre de la prédiction dans la plage des experts | 36,3 % | 23,8 % | 12,5 |
| Intersection / union des plages, en moyenne | 24,5 % | 17,9 % | 6,6 |
| Recouvrement, hasard limité à deux groupes (ancien, récent) | 80,7 % | 73,2 % | 7,5 |

- `[PROBABILISTE]` Lecture fixée d'avance, sur la mesure principale : le lien entre prédictions et paléographie dépasse le hasard (p = 0,0001, minimum possible avec 10 000 tirages ; aucun tirage au-dessus de 71,1 %) et le 79 % porte une information nette (20 points ou plus). L'écart couvre 54,3 % du chemin entre le hasard et 100 % d'accord. Deux retraits séparés, prévus d'avance, changent peu l'écart : sans les 4 abstentions, 22,9 points ; sans les cinq cotes C14 connues au moment du protocole, 22,6 points. La revue a relevé deux recoupements de plus (5-6Hev1b et 4Q319). Calcul ajouté après coup, sans les sept : 22,3 points. Des essais d'entraînement complémentaires utilisaient aussi 1QIsaa, 1QpHab, 1QS et 11Q19 (annexe S9) ; leur emploi dans les prédictions finales n'est pas vérifié. Sans eux non plus : 20,9 points.
- `[PROBABILISTE]` Le critère reste indulgent : le hasard seul donne déjà 57,8 %. Une même plage de 90 ans donnée à tous (100 à 10 av. J.-C.) obtient aussi 109 sur 135 ; elle est choisie après coup, donc avantagée. Test exploratoire : à l'intérieur des groupes ancien et récent, l'écart tombe à 7,5 points (p = 0,0008) : une grande part du signal consiste à séparer ces deux groupes.
- `[PROUVÉ]` L'article publie un test binomial, p = 4,44 × 10⁻¹² (S-050). Cette valeur se retrouve avec un taux de hasard de 50 % (test bilatéral), et non avec les 20 cases de 25 ans qu'il évoque. Ce n'est pas le hasard mesuré ici.
- **Limites.** Ce test ne dit rien de l'exactitude des dates. Les paléographes sont coauteurs et connaissaient les prédictions ; ils disent aussi avoir tenu compte des résultats C14 (S-050, annexe S7). L'accord peut refléter en partie cette dépendance.
- **Écarts dans la source.** Le tableau des largeurs (S10) diffère du tableau S11 pour au moins 6 manuscrits, et la largeur moyenne publiée, 98,76 ans, ne se retrouve ni dans l'un ni dans l'autre (98,07 et 98,55). Sans effet sur les 107, 42 et 68 publiés, qui se retrouvent.

## Marge d'erreur et biais

- **Circularité.** `[PROUVÉ]` Les auteurs d'Enoch ont évité d'entraîner le modèle sur des dates paléographiques, ce qui est un vrai progrès. Mais, quand le C14 laissait deux plages, la paléographie a servi à choisir (S-050).
- **Exemple parlant, 4Q114 (Daniel 8-11).** `[PROBABILISTE]` Le C14 donne deux plages : 355-285 av. J.-C. (49,5 %) et 230-160 av. J.-C. (45,9 %). La plus ancienne, légèrement plus probable, a été écartée par comparaison d'écritures (S-050, annexes S2 et S4). La plage « acceptée » 230-160 n'est donc pas un résultat C14 pur.
- **Validation indulgente.** `[PROUVÉ]` Le chiffre de 79 % de prédictions « réalistes » vient de deux paléographes coauteurs de l'article. Un recouvrement même minime avec leur propre estimation suffisait (S-050, annexe S7). Ce n'est pas un taux d'exactitude.
- **Test peu indépendant.** `[PROUVÉ]` Les 13 images de test viennent des mêmes manuscrits que les 62 images d'entraînement ; 4Q27, par exemple, figure des deux côtés. Les auteurs ajoutent un test qui retire un point à la fois (S-050). Il mesure la réponse à des images inédites, pas à des manuscrits inédits : d'autres images du même manuscrit peuvent rester dans l'entraînement. Une prépublication de 2026 relève ce défaut. Sur un autre corpus hébreu et une autre tâche, la justesse passe de 97 % à 54 % des pages quand les manuscrits testés sont inconnus du modèle ; Enoch n'a pas été mesuré ainsi (S-118).
- **Contamination.** `[PROBABILISTE]` De l'huile de ricin, appliquée dans les années 1950 pour mieux lire les rouleaux, peut rajeunir la date C14. L'étude de 2025 ajoute un nettoyage chimique spécifique (S-050).
- **Critiques publiées.** `[DÉBATTU]` C. Rollston juge les dates de 4Q114 « beaucoup trop hautes », car Daniel 7-12 évoque la profanation du Temple en 167 av. J.-C. Y. Adler répond qu'un désaccord avec la chronologie admise ne suffit pas à réfuter l'étude (S-057). Deux précisions : 230-160 est la plage C14, pas la prédiction d'Enoch, et elle contient les années 167 à 160. Je n'ai pas trouvé de réfutation du modèle Enoch évaluée par les pairs. Dans une revue savante, I. Finkelstein juge toutefois que le C14 de Qumrân ne resserre que modestement les dates : il est difficile d'y établir un ordre chronologique relatif assez sûr pour contraindre un modèle bayésien, et un parchemin a pu être stocké des décennies avant l'écriture. Il défend par ailleurs des textes bibliques tardifs (S-117).
- **Désaccord entre méthodes.** `[DÉBATTU]` Pour le rouleau d'En-Gedi, le C14 indique le IIIe ou IVe siècle ; la paléographie a proposé le Ier ou IIe (S-059). Voir [[Restauration_et_Lecture_Fragments]].

### Le cas du papyrus P52

13. `[PROUVÉ]` La date courante, « vers 125 », repose uniquement sur l'écriture (S-054).
14. `[DÉBATTU]` Pour B. Nongbri, la paléographie ne permet pas une telle précision et la fourchette possible s'étend jusqu'au IIIe siècle (S-054). P. Orsini et W. Clarysse concluent qu'aucun papyrus du Nouveau Testament n'est du Ier siècle et que très peu datent du IIe : P52, P90 et P104, probablement tous dans sa seconde moitié. Leur tableau donne 125-175 pour P52 (S-056, d'après deux comptes rendus qui citent l'article).
15. `[DÉBATTU]` L'erreur est possible dans les deux sens. « P52 prouve que Jean est écrit avant 125 » dépasse la donnée, et c'est l'usage que Nongbri critique (S-055). « P52 est du IIIe siècle » la dépasse aussi : une fourchette élargie n'est pas une date tardive démontrée, et Nongbri le dit lui-même (S-055).

## Ce que le résultat ne prouve pas

- L'ancienneté d'un manuscrit ne prouve pas la véracité de son contenu ([[PROTOCOL]] §7). Elle donne au mieux une date limite avant laquelle le texte existait.
- La date d'une copie n'est pas celle de la composition. Dire que 4Q114 date « du temps de l'auteur présumé » dépend aussi d'une datation littéraire de Daniel, qui n'est pas une mesure.
- Un modèle d'accord avec les experts qui l'ont étalonné ou évalué ne les confirme pas de façon indépendante.
- Une erreur moyenne de 30 ans n'est pas une garantie pour un manuscrit donné : c'est une moyenne sur un petit groupe.
- Deux mains différentes ne disent rien, seules, sur l'unité d'auteur du livre d'Isaïe. Voir [[Stylometrie_et_Paternite]].

## Sources

S-007, S-050, S-051, S-052, S-053, S-054, S-055, S-056, S-057, S-058, S-059, S-117, S-118 : voir [[04_Sources_et_References]].
Texte intégral non accessible : S-054, S-055, S-056 (résumés, plus citations par l'auteur ou des comptes rendus). S-058 et S-117 lues en partie. S-053 et S-118 sont des prépublications.

## Liens du coffre
- [[00_INDEX]]
- [[Limites_de_l_IA]]
- [[Restauration_et_Lecture_Fragments]]
- [[Archeologie_et_Chronologie]]
- [[Transmission_et_Critique_Textuelle]]
- [[04_Sources_et_References]]
