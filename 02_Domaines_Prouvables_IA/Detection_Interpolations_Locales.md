---
titre: "Détection d'interpolations locales"
domaine: "critique-textuelle"
statut_epistemique: "debattu"
auteur_initial: "claude"
verifie_par: "codex"
confiance: "moyenne"
derniere_maj: "2026-12-28"
tags: [recherche, critique-textuelle, interpolation, stylometrie, taux-de-base, testimonium]
---

# Détection d'interpolations locales

**Question directrice :** Peut-on détecter statistiquement un passage ajouté, et avec quel taux de faux positifs sur des cas connus ?

**Réponse courte :** en partie, quand les blocs sont longs et les auteurs bien distincts. Pour un ajout de quelques lignes dans un texte antique, nous n'avons trouvé aucune méthode validée, ni aucun taux de faux positifs relu par des pairs. Un dépôt récent mesure des taux d'erreur sur 89 mots, mais seulement pour distinguer Josèphe d'Eusèbe (S-116). Les ajouts solidement établis dans le Nouveau Testament l'ont été surtout grâce aux manuscrits. Un signal de style isolé désigne un passage à examiner, pas un faux.

## Méthode

- **Interne : fenêtre glissante** (*rolling stylometry*, détection intrinsèque de plagiat). On découpe le texte en tranches qui se chevauchent et on cherche celles qui s'écartent du reste. `[PROUVÉ]` (description) À la campagne PAN 2011, les tranches allaient de 200 à 1 000 mots (S-074).
- **Interne : changement de style.** On demande si l'auteur change entre deux paragraphes voisins (S-075).
- **Interne : retrait du passage.** On enlève le passage suspect et on regarde si le reste devient plus homogène, par comparaison avec des passages retirés au hasard (S-073).
- **Externe : témoins manuscrits** qui omettent le passage, le déplacent ou le marquent d'un signe.
- **Externe : citations anciennes** qui l'ignorent ou le connaissent. Voir [[Reseaux_Citations_Patristiques]].

Pour multiplier les rapports de vraisemblance des deux signaux, il suffit qu'ils soient indépendants si le passage est ajouté, et indépendants aussi s'il est authentique. Sinon, il faut évaluer le second signal en sachant le premier, sous chaque hypothèse. L'indépendance n'est pas acquise ici. On teste souvent le style d'un passage parce que les manuscrits l'ont déjà rendu suspect.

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

- `[PROUVÉ]` (ce que dit la note) Ces absences et ces déplacements sont rapportés par les notes de la NET Bible (S-078). Nous n'avons collationné ni les manuscrits ni une édition critique.
- `[PROBABILISTE]` La conclusion « ajout postérieur » reste une inférence. Elle est très forte pour le comma. Elle est largement admise pour les deux autres, avec une minorité opposée (Lunn pour Marc, Robinson pour Jean, cités en S-078).
- `[PROBABILISTE]` La note juge aussi le style non marcien et non johannique, mais elle donne le dernier mot aux témoins externes pour Jean (S-078). C'est un jugement de philologue, sans taux d'erreur.
- Ces cas peuvent servir à tester un détecteur. Réserve : ils sont célèbres, et un modèle de langage a probablement lu les commentaires. Voir [[Limites_de_l_IA]].

### Cas débattu : 1 Corinthiens 14.34-35

- `[PROBABILISTE]` Selon la NET Bible, aucun manuscrit connu n'omet ces versets, et des témoins « occidentaux » (D, F, G) les placent après le verset 40 (S-078).
- `[DÉBATTU]` Payne y voit un ajout : ce déplacement et un signe marginal du Vaticanus l'indiqueraient (S-079). Fellows et Krans répondent que ce signe est une simple marque de paragraphe (S-079). Fellows ne se prononce pas ici sur l'origine des versets : il conteste le signe, pas l'hypothèse d'un ajout.
- `[DÉBATTU]` Les notes de la NET Bible défendent l'authenticité et supposent, « par conjecture », une addition marginale de Paul lui-même (S-078).
- `[PROBABILISTE]` Un test par retrait ne soutient pas l'interpolation (S-073). Sa portée est faible : il retire ensemble 11.2-16 et 14.34-35, compte un seul trait (les exhortations) et n'utilise que 10 retraits au hasard.
- `[PROUVÉ]` (comptage) Les deux versets font 36 mots dans l'édition SBLGNT (S-066). C'est bien moins que la plus petite fenêtre de PAN 2011.

### Testimonium Flavianum

- Le passage compte 90 mots selon Schmidt (S-041, comptage non refait ici), moins qu'une unité du test grec ci-dessus.
- `[DÉBATTU]` Schmidt compare la fréquence des mots du passage à celle de Josèphe et la trouve normale (S-041). Dans le chapitre lu, il ne donne pas de taux d'erreur et n'applique pas ce calcul à un autre auteur. S. Mason, pourtant favorable, rappelle que la stylométrie demande en général un échantillon plus long (S-114).
- `[PROBABILISTE]` Un test déposé par A. Adair, sans relecture par les pairs constatée, sépare Josèphe d'Eusèbe avec 97 % de sensibilité et 97 % de spécificité sur des passages réservés. Il fait pencher le passage vers Eusèbe avec des groupes de lettres (1 063 contre 1). Le résultat dépend des traits choisis : une variante fondée sur les mots, à 61 mots, penche vers Josèphe (13 contre 1). Et un tel score « n'est pas propre à Eusèbe » (S-116). C'est un cas typique d'ensemble fermé à deux candidats.
- `[DÉBATTU]` Hansen, en réponse à Bermejo-Rubio, juge que l'essentiel du vocabulaire ne serait pas problématique pour un scribe chrétien (S-042). Une ressemblance avec Luc 24 est aussi relevée (S-045).
- Une retouche de quelques mots dans une notice authentique est le cas le plus difficile : le reste du passage masque l'écart. Origène fournit un argument externe (S-046). Voir [[Conjectures_et_Hypotheses]].

## Marge d'erreur et biais

### Le problème du taux de base

Si les interpolations sont rares parmi les passages examinés, ce qui est ici une hypothèse et non une mesure, un détecteur imparfait peut produire surtout de fausses alertes. Tout dépend de son taux de faux positifs.

**Illustration (chiffres inventés pour l'exemple, non mesurés).** Un corpus de 100 passages contient 2 ajouts. Le détecteur trouve 80 % des ajouts et se trompe sur 5 % des passages authentiques.
- Vraies alertes : 2 × 0,80 = 1,6. Fausses alertes : 98 × 0,05 = 4,9. Probabilité qu'un passage signalé soit un ajout : 1,6 / (1,6 + 4,9) ≈ **25 %**.
- Si un indice manuscrit indépendant portait au départ cette probabilité à 50 %, le même signal donnerait 0,80 / (0,80 + 0,05) ≈ **94 %**. Ce calcul suppose que les taux de 80 % et de 5 % restent les mêmes sur les passages ainsi présélectionnés.
- Avec ces deux taux, les fausses alertes ne sont majoritaires que si moins de 5,9 % des passages sont des ajouts.

Le même score vaut donc peu seul, et beaucoup s'il confirme un indice externe. Le résultat dépend du taux de base, que personne ne connaît pour les lettres de Paul ou pour Josèphe.

### Autres biais

- **Choix du passage et tests multiples.** On teste les passages déjà suspects pour leur contenu : le test n'est pas aveugle. Essayer beaucoup de traits et de fenêtres finit aussi par produire un écart par hasard.
- **Citations et formules.** `[DÉBATTU]` Le test par retrait est compatible avec un ajout pour 2 Corinthiens 6.14-7.1, mais ses auteurs notent que les citations bibliques du passage pourraient l'expliquer (S-073).

## Ce que le résultat ne prouve pas

- « Signalé » ne veut pas dire « ajouté » : il faut le taux de faux positifs et le taux de base.
- « Non signalé » ne veut pas dire « authentique » : sur 36 ou 90 mots, ou face à un bon imitateur, le détecteur peut être aveugle.
- « Présent dans tous les manuscrits » n'exclut pas un ajout antérieur à nos copies. Mais cette hypothèse exige un argument propre, sinon elle devient irréfutable.
- Un ajout n'est pas forcément une fraude (une note marginale peut entrer dans le texte), ni forcément faux dans son contenu.

**Ce qui n'est pas validé :** à notre connaissance, aucun détecteur n'a été évalué en aveugle sur les ajouts établis du Nouveau Testament, avec un taux de faux positifs publié. Le test S-116 porte sur Josèphe et n'a été ni relancé ni relu ici. Notre recherche n'était pas exhaustive.

## Sources

S-041, S-042, S-045, S-046, S-066, S-073 à S-079, S-114, S-116 : voir [[04_Sources_et_References]]. S-042 n'est contrôlée que sur son résumé, ainsi que la réponse de Krans (S-079) ; celle de Fellows a été lue en entier. S-078 est une note de traduction qui prend parti, pas une édition critique.

## Liens du coffre
- [[00_INDEX]]
- [[Stylometrie_et_Paternite]]
- [[Transmission_et_Critique_Textuelle]]
- [[Reseaux_Citations_Patristiques]]
- [[Conjectures_et_Hypotheses]]
- [[Limites_de_l_IA]]
- [[04_Sources_et_References]]
