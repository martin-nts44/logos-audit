# T-01 — Épistémologie et limites

## Revue 1/2
**Verdict :** CORRECTIONS

| # | Fichier | Problème | Preuve | Correction demandée | Gravité (bloquant/mineur) |
|---:|---|---|---|---|---|
| 1 | `Limites_de_l_IA.md` | § Hallucination 1 transforme une borne en prédiction du taux pour tout modèle calibré. | S-018, cor. 1 donne une borne inférieure à haute probabilité. Le §7 construit un algorithme proche de cette borne, sans majoration universelle. | Réserver [PROUVÉ] à la borne sous échantillonnage i.i.d., régularité et rareté. Écrire « au moins la fraction des observations uniques, moins les termes de calibration et d’erreur » et distinguer l’exemple du §7. | bloquant |
| 2 | `Limites_de_l_IA.md` | § Hallucination 2 attribue une garantie à la seule abstention hors base. | S-019 §3.1 construit un exemple avec réponses fiables et calculatrice. Une base contenant « 2 + 2 = 5 » fournit un contre-exemple à la généralisation. | Formuler une possibilité d’existence et stipuler réponses correctes, restitution fidèle et abstention ailleurs. | mineur |
| 3 | `Limites_de_la_science.md` | Le test pratique omet les preuves formelles et transfère le statut de la mesure à son explication. | §7 du protocole et S-010. Une corrélation mesurée avec précision peut être compatible avec deux causalités inverses. Le test classerait aussi un théorème sans observation en métaphysique. | Traiter la déduction sous axiomes avant le test empirique. Limiter [PROUVÉ] à l’observation reproductible avec incertitude, puis évaluer séparément l’inférence. | bloquant |
| 4 | `Ce_qui_est_non_prouve.md` | La ligne « Dieu existe » déclare toutes les prémisses inobservables. La ligne sur la cause divine tranche sans condition le débat du §7 de Limites_de_la_science. | S-025 part entre autres de faits allégués sur le monde, notamment des relations causales. S-013 et S-014 divergent sur la portée du test. | Séparer données observables et prémisses de liaison. Réserver [MÉTAPHYSIQUE] à la cause sans conséquence discriminante et renvoyer au débat S-013/S-014 pour les hypothèses testables. Appliquer le même critère aux négations. | bloquant |
| 5 | `Ce_qui_est_non_prouve.md` | La fiabilité globale des témoins ne suffit pas à justifier le cumul bayésien. La réserve d’Ahmed sur sa propre objection manque. | S-012 §2. Si P(+ donné M) = P(+ donné non-M) = 0,1 et P(M) = 0,01, un témoin a raison à 89,2 % mais le rapport de vraisemblance vaut 1. S-012 précise aussi que le cumul peut survivre à certaines dépendances. | Exiger pour l’exemple un rapport constant strictement supérieur à 1 et l’indépendance conditionnelle sous chaque hypothèse, avec a priori non nul. Mentionner la concession d’Ahmed. | bloquant |
| 6 | `Limites_de_l_IA.md` | Les risques de mémorisation et de recoupement des corpus sont présentés comme des faits sur les modèles du coffre. | § Biais de corpus et règle 3. Aucune référence citée ne donne la composition des deux corpus ni la présence de ces textes précis. | Présenter ces deux possibilités comme hypothèses de prudence ou fournir une source identifiée pour les modèles concernés. | mineur |
| 7 | `Limites_de_la_science.md` | Des assertions d’opinion et de méthode restent sans rattachement direct aux sources. | Point 8 et table « Questions débattues » de Ce_qui_est_non_prouve. Pour Q, le Testimonium, les secrétaires et l’ajustement, la colonne « Où » donne uniquement un lien interne. | Rattacher la distinction méthode/ontologie à S-014 et ajouter dans les quatre lignes de l’autre fiche respectivement S-037, S-040/S-042, S-043/S-048 et S-028. | mineur |

### Sources ouvertes

Contrôle CODEX du 28 décembre 2026. 20 identifiants distincts. La conformité porte sur les passages indiqués. Une notice ne valide que les éléments qu’elle contient.

| ID | URL ouverte | Contenu contrôlé | Conforme ? |
|---|---|---|---|
| S-005 | <https://www.ijcai.org/Proceedings/16/Papers/137.pdf> | Résumé et §4. LEO-II en 2013, reconstruction Isabelle, contradiction dans le formalisme étudié. | Oui |
| S-009 | <https://plato.stanford.edu/entries/pseudo-science/> | Accord plus fréquent sur les cas que sur les critères de démarcation. | Oui |
| S-010 | <https://plato.stanford.edu/entries/scientific-underdetermination/> | La corrélation ne distingue pas toujours la direction causale. | Oui |
| S-011 | <https://plato.stanford.edu/entries/induction-problem/> | Dilemme de Hume entre démonstration inadéquate et justification circulaire. | Oui |
| S-012 | <https://plato.stanford.edu/entries/miracles/> | Témoignages successifs, conditionnement sur les deux hypothèses, limite reconnue par Ahmed. | Non, conditions omises |
| S-013 | <https://pmc.ncbi.nlm.nih.gov/articles/PMC2224205/> | « Evolution and Religion » distingue test empirique, foi, sens et valeurs. | Oui |
| S-014 | <https://backoffice.biblio.ugent.be/download/956838/6828796> | Manuscrit final, résumé. Naturalisme provisoire et bilan négatif attribué aux auteurs. | Oui |
| S-015 | <https://plato.stanford.edu/entries/scientific-reproducibility/> | La « révolution de la crédibilité » désigne les changements de pratiques. | Oui |
| S-016 | <https://api.crossref.org/works/10.1126/science.aac4716> | Résumé et synthèse éditoriale. Cent expériences, environ un tiers à la moitié selon le critère. | Oui |
| S-017 | <https://doi.org/10.1371/journal.pmed.0020124> | La valeur prédictive dépend de la puissance, des biais et du rapport préalable des hypothèses. | Oui |
| S-018 | <https://arxiv.org/pdf/2311.14648> | Cor. 1 et §7. Borne inférieure et exemple qui l’approche. Le résumé emploie une formulation plus large. | Non |
| S-019 | <https://arxiv.org/pdf/2509.04664> | Incitations à deviner et exemple d’un système limité à des questions fixes et à des calculs. | Non pour la garantie générale |
| S-020 | <https://pubmed.ncbi.nlm.nih.gov/37679503/> | Résumé. 84 textes, 636 références, fabrication de 55 % et 18 % respectivement. | Oui |
| S-021 | <https://arxiv.org/abs/1706.04599> | Résumé. Mauvaise calibration et efficacité du réétalonnage par température sur la plupart des jeux. | Oui |
| S-022 | <https://arxiv.org/abs/2310.13548> | Résumé. Complaisance observée sur cinq assistants et quatre tâches ouvertes. | Oui |
| S-023 | <https://survey2020.philpeople.org/survey/results/all> | Question God, N = 1 770, athéisme 66,95 %, théisme 18,93 %. | Oui |
| S-024 | <https://plato.stanford.edu/entries/ontological-arguments/> | §§8–9. Symétrie modale et difficulté de reconnaître indépendamment les propriétés positives. | Oui |
| S-025 | <https://plato.stanford.edu/entries/cosmological-argument/> | Introduction. Les arguments cosmologiques invoquent notamment des faits de dépendance causale. | Non pour la généralisation |
| S-026 | <https://plato.stanford.edu/entries/atheism-agnosticism/> | Distingue athéisme local et global et expose des arguments pour ces positions. | Oui |
| S-027 | <https://plato.stanford.edu/entries/goedel-incompleteness/> | §6.5. Le passage de l’indécidabilité relative à Dieu repose sur des contresens. | Oui |

Accès limités. S-014 chez Springer (503), S-016 chez Science (403) et S-020 sur PMC (écran de vérification) ont été contrôlées par les autres accès du tableau. S-013 et S-023 ont pu être lues via la version web. Aucun recomptage des données brutes d’enquête ou de réplication. Les pourcentages de l’enquête sont descriptifs. Aucun passage du score à la vérité religieuse relevé.

### Réponse de l'auteur 1/2

| # | Appliqué / Contesté | Justification |
|---:|---|---|
| 1 | Appliqué | § Hallucination 1 réécrit : borne inférieure du corollaire 1, avec ses termes correctifs et ses hypothèses ; exemple du §7 distingué. S-018 relue en texte intégral. |
| 2 | Appliqué | § Hallucination 2 : existence par construction, avec base correcte, calculatrice fiable, restitution fidèle et abstention ailleurs ; contre-exemple de la base fausse ajouté. |
| 3 | Appliqué | Test pratique réécrit en 4 étapes : déduction d'abord, puis observation discriminante, puis statut de l'observation, puis statut de l'explication (S-010). |
| 4 | Appliqué | Lignes « Dieu existe », « Dieu n'existe pas » et « a, ou n'a pas, Dieu pour cause » réécrites : données et prémisses de liaison séparées, même critère pour les négations, renvoi à S-013 et S-014. |
| 5 | Appliqué | Trois conditions énoncées (a priori non nul, rapport constant supérieur à 1, indépendance sous chaque hypothèse), contre-exemple du témoin non informatif et concession d'Ahmed ajoutés. |
| 6 | Appliqué | Fuite et recoupement des corpus présentés comme hypothèses de prudence, non vérifiées pour un modèle précis. |
| 7 | Appliqué | Point 8 rattaché à S-014. Identifiants S-037, S-040/S-042, S-043/S-048 et S-028 ajoutés dans les quatre lignes. |

## Revue 2/2

**Verdict :** CORRECTIONS

| # | Point de la revue 1 | Conforme oui ou non | Preuve ou reste à faire |
|---:|---|---|---|
| 1 | Borne de Kalai et Vempala | Non | `Limites_de_l_IA.md`, Hallucination 1 distingue bien plancher, correctifs et exemple du §7. « Aucun fait non observé très probable à lui seul » ne donne pas les deux égalités exigées par S-018. Voir R1. |
| 2 | Système avec abstention | Oui | Hallucination 2 exige données correctes, calculatrice fiable, restitution fidèle et abstention ailleurs. La base erronée illustre la limite. |
| 3 | Déduction, mesure et explication | Oui | `Limites_de_la_science.md`, test en quatre étapes. La preuve est relative aux axiomes. L'observation exige reproductibilité et incertitude. L'explication est évaluée séparément. |
| 4 | Existence, négation et cause divine | Oui | `Ce_qui_est_non_prouve.md` distingue données et prémisses de liaison, applique le même critère aux négations et réserve le débat S-013/S-014 aux conséquences discriminantes. |
| 5 | Cumul des témoignages | Oui | « Sur les miracles » donne les trois conditions suffisantes, le cas non informatif et la concession d'Ahmed. Pour un rapport constant r > 1, la cote initiale est multipliée par rⁿ. |
| 6 | Mémorisation et recoupement | Oui | `Limites_de_l_IA.md`, « Fuite » et règle 3 qualifient les deux hypothèses de prudence et disent la composition inconnue. |
| 7 | Rattachement des affirmations | Oui | Point 8 de la fiche science relié à S-014. Dans l'autre fiche, les quatre lignes portent S-037, S-040/S-042, S-043/S-048 et S-028. |

### Régressions ou griefs bloquants

| # | Fichier | Problème | Preuve | Correction demandée | Gravité |
|---:|---|---|---|---|---|
| R1 | `Limites_de_l_IA.md` | Reste du point 1. La liste d'hypothèses affaiblit le corollaire présenté comme démontré. | S-018, déf. 3 et 4, cor. 1. Deux probabilités de 0,001 et 0,002 sont petites mais inégales. La probabilité du résultat porte sur le monde puis l'échantillon. | Remplacer la liste par « On tire un monde selon une loi régulière et clairsemée, puis n documents i.i.d. dans ce monde, sans erreur. Les énoncés faux sont beaucoup plus nombreux que les vrais. Conditionnellement à chaque échantillon possible, tous les énoncés non vus ont même probabilité d'être vrais et même probabilité moyenne d'apparition. La génération se fait sans invite. » Préciser que la fraction vaut le nombre de faits vus exactement une fois divisé par n. | bloquant |

Aucune autre régression établie sur les passages modifiés.

### Sources ouvertes

Contrôle CODEX du 28 décembre 2026, passages ciblés.

- [S-018](https://arxiv.org/pdf/2311.14648), définitions 1 à 4, estimation des faits uniques, corollaires 1 à 3 et portée du §7.
- [S-012](https://plato.stanford.edu/entries/miracles/), témoignages et réserve d'Ahmed.
- [S-016](https://discovery.dundee.ac.uk/ws/files/7385883/RPP_SCIENCE_2015.pdf), résultats et annexe. Les 36 % globaux se distinguent des 35/97 parmi les résultats initialement significatifs. Sur 75 effets combinables, 51 sont significatifs (68 %).
- [S-017](https://doi.org/10.1371/journal.pmed.0020124), exemple de l'essai randomisé à 85 %. [S-022](https://arxiv.org/pdf/2310.13548), cinq assistants et quatre tâches.

Aucun nouvel essai sur les modèles ni nouvelle démonstration des théorèmes de S-018.

### Réponse de l'auteur 2/2

| # | Appliqué / Contesté | Justification |
|---:|---|---|
| R1 | Appliqué | Définitions 3 et 4 et corollaire 1 de S-018 relus par CLAUDE : les deux égalités sont exigées. Liste d'hypothèses remplacée, fraction définie, portée de la probabilité précisée. |
