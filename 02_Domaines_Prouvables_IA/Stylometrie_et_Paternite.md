---
titre: "Stylométrie et paternité"
domaine: "stylometrie"
statut_epistemique: "debattu"
auteur_initial: "claude"
verifie_par: "codex"
confiance: "moyenne"
derniere_maj: "2026-12-28"
tags: [recherche, stylometrie, paternite, paul, delta, pan]
---

# Stylométrie et paternité

**Question directrice :** Que permet la stylométrie sur des textes courts, anciens et transmis par copie ?

**Réponse courte :** elle mesure des ressemblances d'usage de la langue. Elle départage bien deux auteurs connus, avec beaucoup de textes sûrs du même genre. Elle devient fragile quand le texte est court, quand le vrai auteur peut manquer à la liste des candidats, ou quand aucun texte de référence n'est assuré de façon indépendante. Les lettres de Paul cumulent ces difficultés, et les études y donnent des résultats opposés.

## Méthode

- **Mots fréquents.** `[PROBABILISTE]` Les mots outils (articles, prépositions, conjonctions) ont un taux assez stable ; les mots porteurs de sens suivent le sujet traité (S-006).
- **Delta de Burrows.** On compare les fréquences des mots les plus courants, puis on attribue le texte à l'auteur le plus proche. C'est la méthode classique testée par Eder (S-065).
- **Vérification d'auteur.** On ne demande plus « lequel ? » mais « ces deux textes ont-ils le même auteur ? ». Le système rend un score entre 0 et 1, et peut s'abstenir (S-067).
- **Ensemble fermé ou ouvert, deux sens à ne pas confondre.** *Pour une attribution parmi des candidats*, « fermé » suppose que le vrai auteur est dans la liste ; un classifieur sans option de rejet désigne alors quelqu'un, même à tort. « Ouvert » admet qu'il en soit absent, cas habituel d'une lettre antique anonyme. *Dans la campagne PAN 2021*, « ouvert » veut dire que les auteurs et les univers de fiction des paires de test n'ont pas été vus à l'entraînement (S-067).

## Ce que l'IA mesure réellement

Un score mesure une proximité de style **relative** aux textes choisis pour la comparaison.

### Cas de référence : les Federalist Papers

- `[PROBABILISTE]` Mosteller et Wallace attribuent à Madison, plutôt qu'à Hamilton, les 12 essais disputés (S-006).
- `[PROUVÉ]` (description) Les conditions étaient très favorables : deux candidats seulement, même genre, même époque, environ 94 000 mots sûrs de Hamilton et 114 000 de Madison (S-006).
- `[PROBABILISTE]` Dans l'une de leurs études, les essais d'auteur connu réservés au contrôle sont séparés sans chevauchement. Les auteurs précisent que cela n'exclut pas des erreurs futures (S-006).
- `[PROBABILISTE]` Même là, l'essai n° 55 reste faible : 80 contre 1 pour Madison dans l'étude principale, léger avantage à Hamilton dans l'étude secondaire (S-006).
- `[PROBABILISTE]` Les auteurs avertissent que leurs cotes ne se prennent pas au pied de la lettre : une révision lourde par l'autre auteur ou une erreur de calcul sort du modèle (S-006).

### Les campagnes PAN

- `[PROBABILISTE]` PAN 2021, ensemble ouvert (au sens de PAN) : le meilleur système atteint une aire sous la courbe (AUC) de 0,987 et un score c@1 de 0,950 sur 19 999 paires (S-067). Le c@1 est une exactitude qui tient compte des abstentions. L'ensemble ouvert ne s'est pas révélé plus difficile que le fermé, pour ce type de textes et avec cet entraînement massif.
- `[PROUVÉ]` (description) Population : *fanfiction* en anglais, avec jusqu'à 276 000 paires d'entraînement (S-067).
- `[DÉBATTU]` Les organisateurs se demandent si la tâche n'était pas « trop facile » et ne garantissent pas le transfert à d'autres langues ou genres (S-067). **Rien ici ne valide ces systèmes pour le grec antique.**

### Les lettres attribuées à Paul

| Étude | Méthode | Résultat | Sens |
| :--- | :--- | :--- | :--- |
| Kenny 1986, cité par Mealand (S-071) | 99 traits de langue, dont 95 analysés (d'après van Nes, S-069) | « Aucune raison de rejeter » l'hypothèse de 12 lettres (toutes sauf Tite) d'un seul auteur « exceptionnellement polyvalent » | Compatible avec l'unité |
| Van Nes 2017 (S-069) | Régression linéaire sur 5 particularités | Une seule diffère significativement dans 1 et 2 Timothée ; Éphésiens a aussi peu d'ellipses. L'auteur précise que cette méthode ne peut pas départager des auteurs | Contre l'argument linguistique d'inauthenticité |
| Savoy 2019 (S-068) | Delta, distance de Labbé, imposteurs | Romains, Galates, 1-2 Corinthiens ensemble ; Colossiens-Éphésiens et les Pastorales à part, d'auteurs qui semblent ne pas être Paul | Plutôt contre l'unité des 13 lettres ; l'auteur ne confirme aucune des hypothèses à 4, 7 ou 10 lettres |
| Rosa 2025 (S-070) | Regroupement automatique, avec 6 lettres de l'empereur Julien | Julien (IVe siècle) tombe dans le même groupe que presque toutes les lettres de Paul | Contre la méthode |

- `[DÉBATTU]` Ces études ne convergent pas. Selon Rosa, les travaux de la fin du XXe siècle retenaient de 4 à 12 lettres authentiques (S-070).
- « Aucune raison de rejeter » n'est pas « prouvé » : Mealand souligne que Kenny n'affirme pas que l'unité est probable (S-071).
- `[PROBABILISTE]` L'essai de Rosa a aussi ses limites : la séparation des groupes est faible, et quand on ne garde que Paul et Julien, un seul groupe sur 11 mélange les deux (S-070).
- `[PROBABILISTE]` Savoy signale lui-même un lien entre 2 Corinthiens et 1 Thessaloniciens qui empêche une lecture simple (S-068).

## Marge d'erreur et biais

### Longueur

- `[PROBABILISTE]` Eder, sur des corpus d'auteurs connus : sous 5 000 mots, l'attribution des romans anglais est médiocre ; sous 3 000, « désastreuse ». Pour la prose latine, environ 2 500 mots suffisent ; pour la prose grecque ancienne (72 textes, 8 auteurs), « juste un peu plus ». Pour la poésie grecque, latine et anglaise, environ 3 000 suffisent en général, avec des erreurs importantes occasionnelles. Ces seuils valent pour des mots tirés au hasard dans l'œuvre ; avec des passages continus, les résultats sont toujours moins bons (S-065).
- `[PROBABILISTE]` En 2017, il abaisse le seuil à moins de 2 000 mots pour de nombreux textes. Mais quelques romans ne sont **jamais** bien attribués, quelle que soit la longueur, et rien ne le signale d'avance pour un texte anonyme (S-065).
- `[PROUVÉ]` (comptage) Dans l'édition SBLGNT, seules Romains (7 055 mots) et 1 Corinthiens (6 812) dépassent 5 000 mots. Huit lettres sur treize sont sous 2 000, dont Tite (659) et Philémon (334) (S-066).

Eder a testé le grec ancien, mais en prose non romanesque et en poésie épique, pas sur des lettres du Ier siècle. Ces seuils invitent à la prudence, ils ne fixent pas de limite exacte pour le grec du Nouveau Testament.

### Ce qui fait varier le style sans changer d'auteur

- **Genre.** `[PROBABILISTE]` Chez Rosa, les évangiles et les Actes forment un groupe, et la plupart des lettres un autre, quel que soit l'auteur : le genre y pèse plus que l'auteur (S-070).
- **Sujet.** `[PROBABILISTE]` Mosteller et Wallace y voient un risque majeur ; même les pronoms et les auxiliaires leur paraissent dangereux (S-006).
- **Âge, émotion, oralité.** `[DÉBATTU]` Van Nes les juge capables d'expliquer la variation entre lettres de Paul (S-069). Ce sont des explications possibles, pas des effets mesurés chez Paul.
- **Secrétaire.** `[PROBABILISTE]` Un cas mesuré existe, en latin du XIIe siècle. Deux textes attribués à Hildegarde de Bingen, produits sous le secrétariat de Guibert de Gembloux, sont rapprochés de Guibert et non d'elle (S-072). Un secrétaire **pourrait** donc dominer le signal, mais les auteurs n'excluent pas que Guibert ait lui-même composé ces deux textes. À l'inverse, les lettres de Hildegarde qu'il a révisées ne se rapprochent pas de lui (S-072). Rien de cela ne montre ce qui s'est passé pour Paul ; le rôle de Tertius reste discuté (S-043, S-048).
- **Édition et copie.** `[PROUVÉ]` (fait matériel) Les scribes de Hildegarde corrigeaient ses mots grammaticaux, ceux-là mêmes que la méthode compte ; le constat porte sur une page d'un manuscrit de travail (S-072). Dans le n° 58 du *Federalist*, un seul *upon* supprimé par une édition déplace le logarithme des cotes de 2,8 (S-006).

### Pas de référence indépendante

- `[DÉBATTU]` Rosa objecte qu'aucune lettre n'est garantie paulinienne par un témoin indépendant : il n'y a donc pas d'étalon (S-070).
- Le choix des lettres « sûres » conditionne le résultat. Van Nes suppose par exemple authentiques toutes les lettres non disputées (S-069). L'objection vaut autant contre les conclusions favorables que contre les défavorables.

## Ce que le résultat ne prouve pas

- **Un score n'identifie pas un auteur.** Il dit « plus proche de A que de B, avec ces textes et ces traits ».
- Un écart de style ne prouve pas un faux : genre, sujet, secrétaire ou copie peuvent l'expliquer.
- Une absence d'écart ne prouve pas l'authenticité : un texte court donne peu de signal, et un disciple peut imiter.
- L'hypothèse du secrétaire ne doit pas servir à sauver toute attribution. Elle doit prédire quels traits changent. Voir [[Conjectures_et_Hypotheses]].
- La paternité d'une lettre ne dit rien de la vérité de son contenu.

**Ce qui n'est pas validé :** nous n'avons trouvé aucun taux d'erreur mesuré sur des lettres grecques du Ier siècle, d'auteurs connus et de longueur comparable. Notre recherche n'était pas exhaustive.

## Sources

S-006, S-043, S-048, S-065 à S-072 : voir [[04_Sources_et_References]]. S-043 n'est contrôlée que sur le résumé, S-071 sur l'extrait de l'éditeur et sur van Nes. S-065 et S-068 ont été lues en version d'auteur ; S-069 (thèse de 2017) et S-072 (article), pour les passages cités. Pour S-006, l'article de 1963 a été lu, pas le livre de 1964.

## Liens du coffre
- [[00_INDEX]]
- [[Detection_Interpolations_Locales]]
- [[Conjectures_et_Hypotheses]]
- [[Limites_de_l_IA]]
- [[04_Sources_et_References]]
