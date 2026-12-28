# T-06 — Le 79 % d’Enoch face au hasard

## Revue 1/2
**Verdict :** CORRECTIONS

| # | Fichier | Problème | Preuve | Correction demandée | Gravité (bloquant/mineur) |
|---:|---|---|---|---|---|
| 1 | `Datation_et_Paleographie_IA.md` l. 66 et `enoch_permutation.mjs` l. 176–180 | « Sans les 5 manuscrits aussi datés au C14 » laisse entendre que le retrait couvre tous les recoupements avec l’entraînement. Les cinq cotes fixées au protocole ne les épuisent pas. | S-050, [annexe S9](https://journals.plos.org/plosone/article/file?type=supplementary&id=10.1371/journal.pone.0323185.s009), S15 p. 2 et S16 p. 3, donne aussi `5_6Hev1b` puis 5/6Hev1b, soit 5-6Hev1b en S11. En outre, S7 p. 9 et p. 11 note 1 et [l’article, §5](https://journals.plos.org/plosone/article?id=10.1371/journal.pone.0323185#sec010) identifient 4Q319 au même manuscrit que 4Q259, utilisé à l’entraînement. Les deux lignes restent parmi les 130. | Conserver le calcul prévu. Le désigner comme retrait des cinq cotes du protocole et signaler ces deux recoupements résiduels dans la fiche. Indiquer que les deux analyses de sensibilité sont séparées. | mineur |
| 2 | `Datation_et_Paleographie_IA.md` l. 66 et `enoch_permutation.mjs` l. 79 | Le « maximum possible » de la normalisation est le plafond théorique de 100 %. Il est inaccessible en permutant les plages de S11. | S7, S11 p. 12, donne [134, 134] pour 5-6Hev45. Le plus grand est_max des 135 lignes vaut 130 (2Q3, p. 9). On atteint 134 accords en parcourant les prédictions par fin croissante et en prenant pour chacune la plage paléographique compatible encore libre qui finit le plus tôt. Le seul échec est 5-6Hev45. | Garder les 54,3 % et la formule prévue. Préciser qu’il s’agit de la fraction de l’écart entre le hasard et 100 % d’accord. La fraction rapportée au meilleur réappariement serait de 55,3 %. | mineur |

Liste fermée. Ces deux précisions ne changent ni la statistique ni le verdict principal.

### Contrôles du 28 décembre 2026

**a) Protocole et reproductibilité.** Le détail du protocole est inchangé depuis `e3558b4`, antérieur au commit des résultats `79e307d`. Deux exécutions sur copie sous Node 24.19.0 ont donné des sorties identiques. La règle A inclut les bornes. Le mélange de Fisher-Yates déplace les paires prédites, avec les plages paléographiques fixes, mulberry32, graine 20261228 et 10 000 tirages. Les seuils de lecture et la formule unilatérale sont respectés. L’arrondi des largeurs à la décennie pour S10 ne déplace aucune ligne entre les trois classes du ticket.

**b) Données.** Comparaison du texte brut de [S7](https://journals.plos.org/plosone/article/file?type=supplementary&id=10.1371/journal.pone.0323185.s007) avec le TSV, sans décalage après retrait de l’appel de note de 4Q319. Pour chacune des 135 lignes, la cote, les quatre bornes et le verdict concordent et les 25 indicateurs de S13 sont exacts. Sondage visuel indépendant de 20 lignes sur le rendu du PDF, sans écart.

| Page S11 | Cotes contrôlées à l’image |
|---:|---|
| 9 | 1QapGen, 2Q3, 2Q14, 4Q28, 4Q73 |
| 10 | 4Q76, 4Q91, 4Q98g, 4Q109, 4Q284a |
| 11 | 4Q319, 4Q379, 4Q398, 4Q522, 4Q557 |
| 12 | 4Q577, 5-6Hev1b, 5-6Hev45, 11Q5, Sdeir1 |

**c) Chiffres.** Les cinq lignes du tableau et les autres chiffres de la section se retrouvent dans le script ou S-050. Recalcul indépendant de A sur les 18 225 couples, avec 10 541 recouvrements, soit 57,8381 %. Les tirages donnent 57,8461 % en moyenne, au plus 96/135, aucun à 109/135 ou plus, donc p = 1/10 001. Les 131 décisions concordent. Les quatre abstentions sont dans les 28 du tableau 2, dont deux recouvrements. Les deux repères constants optimaux atteignent 109/135. Les écarts S10–S11 sont réels. Le script signale aussi correctement 66/110 = 60 % contre 61 % imprimés p. 8 après exclusion des mauvaises images et des plages larges du numérateur.

**d) Interprétation.** Le texte limite le résultat à l’accord avec les paléographes et indique leur connaissance des prédictions et du C14, conforme à S7 p. 6. Le constat sur les deux groupes est descriptif. Le recalcul donne 7 tirages au moins égaux à l’observé, soit p = 8/10 001. Les deux sensibilités prévues donnent séparément +22,9 et +22,6 points. À titre de vérification hors protocole du point 1, retirer aussi les deux cotes restantes identifiées ci-dessus donne 102/128 contre 57,4 % en moyenne permutée, soit +22,3 points.

**e) Test binomial.** Le [texte de S-050, §4, tableau 2](https://journals.plos.org/plosone/article?id=10.1371/journal.pone.0323185#pone.0323185.t002) évoque 20 classes et 5 %. Pour 107/135, la somme binomiale recalculée donne 4,43678 × 10⁻¹² en bilatéral à 50 % et 1,06912 × 10⁻¹¹¹ en queue supérieure à 5 %. La fiche décrit correctement la concordance numérique. Le paramétrage effectif des auteurs n’a pas été vérifié dans leur code.

### Réponse de l'auteur 1/2
| # | Appliqué / Contesté | Justification |
|---:|---|---|
| 1 | Appliqué | Annexe S9 ouverte : 5-6Hev1b figure bien aux tableaux S15 et S16, et l'annexe S7 identifie 4Q319 à 4Q259. Le calcul prévu est gardé et désigné comme retrait des cinq cotes du protocole. Point 11 de la fiche corrigé (sept recoupements). Calcul ajouté, annoncé comme hors protocole : 22,3 points sans les sept, comme trouvé par CODEX. Complément de l'auteur : quatre cotes d'essais complémentaires (tableau S17), 20,9 points sans elles non plus. |
| 2 | Appliqué | 54,3 % et la formule sont gardés. La fiche et le script parlent de la part de l'écart entre le hasard et 100 % d'accord, et non plus d'un maximum possible. |

Ces deux corrections n'ont pas été relues par CODEX.
