---
titre: "Détection d'interpolations locales"
domaine: "critique-textuelle"
statut_epistemique: "debattu"
auteur_initial: "claude"
verifie_par: "aucun"
confiance: "moyenne"
derniere_maj: "2026-12-28"
tags: [recherche, critique-textuelle, interpolation, stylometrie, taux-de-base, testimonium]
---

# Détection d'interpolations locales

**Question directrice :** Peut-on détecter statistiquement un passage ajouté, et avec quel taux de faux positifs sur des cas connus ?

**Réponse courte :** en partie, quand les blocs sont longs et les auteurs bien distincts. Pour un ajout de quelques lignes dans un texte antique, nous n'avons trouvé aucune méthode validée, ni aucun taux de faux positifs mesuré. Les ajouts solidement établis dans le Nouveau Testament l'ont été surtout grâce aux manuscrits. Un signal de style isolé désigne un passage à examiner, pas un faux.

## Méthode

- **Interne : fenêtre glissante** (*rolling stylometry*, détection intrinsèque de plagiat). On découpe le texte en tranches qui se chevauchent et on cherche celles qui s'écartent du reste. `[PROUVÉ]` (description) À la campagne PAN 2011, les tranches allaient de 200 à 1 000 mots (S-074).
- **Interne : changement de style.** On demande si l'auteur change entre deux paragraphes voisins (S-075).
- **Interne : retrait du passage.** On enlève le passage suspect et on regarde si le reste devient plus homogène, par comparaison avec des passages retirés au hasard (S-073).
- **Externe : témoins manuscrits** qui omettent le passage, le déplacent ou le marquent d'un signe.
- **Externe : citations anciennes** qui l'ignorent ou le connaissent. Voir [[Reseaux_Citations_Patristiques]].

Les deux familles sont en principe indépendantes. C'est leur accord qui a du poids.

## Ce que l'IA mesure réellement

Elle mesure une **rupture locale** de style. Un changement d'auteur en produit parfois une ; un changement de sujet, de genre ou de source aussi.

### Performances sur des cas connus (`[PROBABILISTE]`, chaque chiffre vaut pour sa population)

| Test | Population | Résultat |
| :--- | :--- | :--- |
| Plagiat intrinsèque, PAN 2011 (S-074) | Passages insérés artificiellement dans des documents | Meilleur système : précision 0,31, rappel 0,34 |
| Changement de style, PAN 2024 (S-075) | Paragraphes de Reddit en anglais, 6 000 documents par niveau | F1 de 0,863 au mieux quand les sujets sont proches, contre 0,495 au hasard |
| Deux livres bibliques mêlés (S-076) | Jérémie et Ézéchiel en hébreu, blocs alternés allant jusqu'à 100 versets | 2 178 versets classés sur 2 637, dont 14 à tort ; 459 non classés |
| Prose grecque, unités d'environ 100 mots (S-077) | 7 auteurs, 1 283 unités de test | Exactitude 89 % ; 94 % pour Platon, 46 % pour Eschine |

- `[PROBABILISTE]` À PAN 2011, environ deux tiers de ce que signalait le meilleur système l'était à tort. Les organisateurs jugent même ce score flatteur, car les passages insérés venaient de textes sans rapport de sujet (S-074).
- `[PROBABILISTE]` Le succès sur Jérémie et Ézéchiel montre que la séparation est possible (S-076). Mais il s'agit de deux auteurs à parts comparables et de longs blocs, pas de deux versets glissés dans une lettre.
- `[PROBABILISTE]` Le modèle grec (mémoire de licence) se trompe sur environ 6 % des passages de Platon lui-même. Son ensemble est fermé, et les unités de test viennent des mêmes œuvres que l'entraînement, ce qui avantage le modèle (S-077).
- `[DÉBATTU]` Appliqué à la *Lettre VII*, il signale deux sections comme peu platoniciennes. Il signale aussi l'oraison funèbre du *Ménexène*, là où le texte passe du dialogue au discours (S-077). Le signal peut donc venir du genre.

### Cas d'étalonnage du Nouveau Testament

| Passage | Signal externe (S-078) |
| :--- | :--- |
| Finale longue de Marc (16.9-20) | Absente du Sinaïticus et du Vaticanus ; plusieurs manuscrits notent en marge que des copies plus anciennes ne l'ont pas ; il existe d'autres finales concurrentes |
| Femme adultère (Jean 7.53-8.11) | Absente de P66, P75, Sinaïticus, Vaticanus ; placée à cinq autres endroits au moins selon les témoins |
| Comma johannique (1 Jean 5.7-8) | Seulement dix manuscrits grecs tardifs, dont une partie en marge ; aucun témoin grec sûr dans le texte avant le XIVe siècle |

- `[PROUVÉ]` (fait matériel) Ces absences et ces déplacements s'observent dans les témoins, sans statistique (S-078).
- `[PROBABILISTE]` La conclusion « ajout postérieur » reste une inférence. Elle est très forte pour le comma. Elle est largement admise pour les deux autres, avec une minorité opposée (Lunn pour Marc, Robinson pour Jean, cités en S-078).
- `[PROBABILISTE]` La note juge aussi le style non marcien et non johannique, mais elle donne le dernier mot aux témoins externes pour Jean (S-078). C'est un jugement de philologue, sans taux d'erreur.
- Ces cas peuvent servir à tester un détecteur. Réserve : ils sont célèbres, et un modèle de langage a probablement lu les commentaires. Voir [[Limites_de_l_IA]].

### Cas débattu : 1 Corinthiens 14.34-35

- `[PROUVÉ]` (fait matériel) Aucun manuscrit connu n'omet ces versets. Des témoins « occidentaux » (D, F, G) les placent après le verset 40 (S-078).
- `[DÉBATTU]` Payne y voit un ajout : ce déplacement et un signe marginal du Vaticanus l'indiqueraient (S-079). Fellows et Krans répondent que ce signe est une simple marque de paragraphe (S-079).
- `[DÉBATTU]` Les notes de la NET Bible défendent l'authenticité et supposent, « par conjecture », une addition marginale de Paul lui-même (S-078).
- `[PROBABILISTE]` Un test par retrait ne soutient pas l'interpolation (S-073). Sa portée est faible : il retire ensemble 11.2-16 et 14.34-35, compte un seul trait (les exhortations) et n'utilise que 10 retraits au hasard.
- `[PROUVÉ]` (comptage) Les deux versets font 36 mots dans l'édition SBLGNT (S-066). C'est bien moins que la plus petite fenêtre de PAN 2011.

### Testimonium Flavianum

- `[PROUVÉ]` (comptage) Le passage compte environ 90 mots (S-040), moins qu'une unité du test grec ci-dessus.
- `[DÉBATTU]` La stylométrie y est invoquée en faveur de l'authenticité (S-041). En sens inverse, Hansen juge que l'essentiel du vocabulaire ne serait pas problématique pour un scribe chrétien (S-042). Une ressemblance avec Luc 24 est aussi relevée (S-045).
- Une retouche de quelques mots dans une notice authentique est le cas le plus difficile : le reste du passage masque l'écart. Origène fournit un argument externe (S-046). Voir [[Conjectures_et_Hypotheses]].

## Marge d'erreur et biais

### Le problème du taux de base

Les interpolations sont rares par rapport au nombre de passages examinés. Même un bon détecteur produit alors surtout de fausses alertes.

**Illustration (chiffres inventés pour l'exemple, non mesurés).** Un corpus de 100 passages contient 2 ajouts. Le détecteur trouve 80 % des ajouts et se trompe sur 5 % des passages authentiques.
- Vraies alertes : 2 × 0,80 = 1,6. Fausses alertes : 98 × 0,05 = 4,9. Probabilité qu'un passage signalé soit un ajout : 1,6 / (1,6 + 4,9) ≈ **25 %**.
- Si un indice manuscrit indépendant portait au départ cette probabilité à 50 %, le même signal donnerait 0,80 / (0,80 + 0,05) ≈ **94 %**.

Le même score vaut donc peu seul, et beaucoup s'il confirme un indice externe. Le résultat dépend du taux de base, que personne ne connaît pour les lettres de Paul ou pour Josèphe.

### Autres biais

- **Choix du passage et tests multiples.** On teste les passages déjà suspects pour leur contenu : le test n'est pas aveugle. Essayer beaucoup de traits et de fenêtres finit aussi par produire un écart par hasard.
- **Citations et formules.** `[DÉBATTU]` Le test par retrait est compatible avec un ajout pour 2 Corinthiens 6.14-7.1, mais ses auteurs notent que les citations bibliques du passage pourraient l'expliquer (S-073).

## Ce que le résultat ne prouve pas

- « Signalé » ne veut pas dire « ajouté » : il faut le taux de faux positifs et le taux de base.
- « Non signalé » ne veut pas dire « authentique » : sur 36 ou 90 mots, ou face à un bon imitateur, le détecteur peut être aveugle.
- « Présent dans tous les manuscrits » n'exclut pas un ajout antérieur à nos copies. Mais cette hypothèse exige un argument propre, sinon elle devient irréfutable.
- Un ajout n'est pas forcément une fraude (une note marginale peut entrer dans le texte), ni forcément faux dans son contenu.

**Ce qui n'est pas validé :** à notre connaissance, aucun détecteur n'a été évalué en aveugle sur les ajouts établis du Nouveau Testament, avec un taux de faux positifs publié. Notre recherche n'était pas exhaustive.

## Sources

S-040 à S-042, S-045, S-046, S-066, S-073 à S-079 : voir [[04_Sources_et_References]]. S-041 et S-042 ne sont contrôlées que sur leur résumé, ainsi que les réponses de Fellows et de Krans (S-079). S-078 est une note de traduction qui prend parti, pas une édition critique.

## Liens du coffre
- [[00_INDEX]]
- [[Stylometrie_et_Paternite]]
- [[Transmission_et_Critique_Textuelle]]
- [[Reseaux_Citations_Patristiques]]
- [[Conjectures_et_Hypotheses]]
- [[Limites_de_l_IA]]
- [[04_Sources_et_References]]
