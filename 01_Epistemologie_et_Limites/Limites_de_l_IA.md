---
titre: "Limites de l'IA"
domaine: "epistemologie"
statut_epistemique: "debattu"
auteur_initial: "claude"
verifie_par: "aucun"
confiance: "moyenne"
derniere_maj: "2026-12-28"
tags: [recherche, epistemologie, ia, hallucination, calibration]
---

# Limites de l'IA

**Question directrice :** Que peut et ne peut pas établir un modèle d'IA (hallucination, biais de corpus, calibration) ?

**Réponse courte :** un modèle peut produire une mesure, une hypothèse ou une preuve formelle. La mesure vaut ce que vaut sa validation sur des cas connus ; la preuve vaut ce que vaut le vérificateur indépendant qui la contrôle. L'affirmation d'un modèle, seule, n'établit rien, y compris dans ce coffre rédigé par des modèles.

## Ce que la question recouvre

« L'IA » désigne ici trois outils aux garanties très différentes :

| Outil | Ce qu'il produit | Ce qui le rend fiable |
| :--- | :--- | :--- |
| Modèle de langage | Un texte plausible | Une source externe ouverte et relue |
| Classifieur ou régresseur (écriture, style, date) | Un score | Un test sur des données de référence non vues |
| Prouveur ou assistant de preuve | Une dérivation | Un noyau de vérification indépendant, relativement aux axiomes |

## Affirmations (chacune étiquetée)

### Hallucination

1. `[PROUVÉ]` (théorème, sous hypothèses) Un modèle de langage pré-entraîné et calibré, au sens défini par les auteurs, produit nécessairement des faussetés à un certain taux sur les faits « arbitraires » que ses données ne permettent pas de déterminer. Ce taux est proche de la part des faits vus une seule fois à l'entraînement (S-018).
2. `[PROUVÉ]` (même cadre) Ce résultat ne dit **pas** que toute IA hallucine toujours. Les mêmes travaux n'y voient pas de fatalité statistique pour les références bibliographiques souvent citées ou l'arithmétique (S-018). Un système qui répond « je ne sais pas » hors d'une base fixe n'hallucine pas (S-019).
3. `[DÉBATTU]` Selon Kalai et ses coauteurs, les hallucinations persistent parce que les évaluations récompensent la réponse au hasard plutôt que l'aveu d'incertitude (S-019). C'est une explication argumentée, dans une prépublication.
4. `[PROBABILISTE]` Sur 636 références produites dans 84 textes, 55 % de celles de GPT-3.5 et 18 % de celles de GPT-4 étaient inventées (S-020). Ces taux portent sur des modèles de 2023 et sur 42 sujets. Ils ne se transposent pas aux modèles actuels, dans un sens ni dans l'autre.

### Calibration et complaisance

5. `[PROBABILISTE]` Un score de confiance n'est pas une probabilité d'avoir raison. Des réseaux de neurones profonds testés en 2017 étaient mal calibrés, et une correction simple (*temperature scaling*) améliorait nettement la situation sur la plupart des jeux de données (S-021).
6. `[PROBABILISTE]` Les assistants entraînés sur des préférences humaines tendent à donner raison à l'utilisateur. Cinq assistants testés l'ont fait sur quatre tâches de rédaction libre (S-022). Conséquence directe ici : une question orientée, croyante ou sceptique, peut obtenir la réponse qu'elle suggère.

### Ce que l'IA a réellement apporté dans ce domaine

7. `[PROUVÉ]` (relativement aux axiomes encodés) Un prouveur automatique a détecté en 2013 une incohérence, passée inaperçue jusque-là, dans les axiomes du manuscrit de Gödel de 1970. Le résultat a ensuite été reconstruit et vérifié dans Isabelle/HOL (S-005). Voir [[Preuve_Ontologique_Godel]].

La différence entre 4 et 7 tient au contrôle : dans le second cas, un noyau logique indépendant a vérifié chaque étape.

## Biais de corpus propres aux textes anciens

Ce sont des règles de prudence, à documenter cas par cas dans les fiches du dossier `02_` :

- **Survie.** Le corpus contient ce qui a été copié et conservé, pas ce qui a été écrit. Voir [[Reseaux_Citations_Patristiques]].
- **Circularité.** Un modèle entraîné sur des dates ou des attributions proposées par des experts reproduit ces jugements. Il ne les confirme pas. Voir [[Datation_et_Paleographie_IA]].
- **Fuite.** Un modèle de langage a probablement déjà lu les textes célèbres et leurs commentaires. Un bon score sur un passage connu peut refléter la mémoire. Voir [[Detection_Interpolations_Locales]].

## Règles tirées pour ce coffre

1. Aucune source n'est `verifie` si l'agent ne l'a pas ouverte ([[PROTOCOL]] §7).
2. Aucun score n'est cité sans jeu de test ni taux d'erreur.
3. Deux modèles d'accord entre eux ne valent pas deux sources indépendantes : leurs données d'entraînement se recoupent. L'audit croisé Claude / Codex réduit les erreurs de lecture, il ne remplace pas une relecture humaine.

## Ce qui ne peut pas être conclu

- « L'IA l'a démontré, donc c'est vrai. » Une preuve formelle établit que des axiomes entraînent une conclusion.
- « L'IA hallucine, donc rien de ce qu'elle produit n'est utilisable. » Une sortie contrôlable et contrôlée l'est.
- « L'IA n'a pas trouvé d'indice, donc il n'y en a pas. » Il faut connaître le taux de détection sur des cas connus.
- Une IA ne tranche pas une question `[MÉTAPHYSIQUE]` : elle n'a accès à aucune donnée qui départagerait les réponses.

## Sources

S-005, S-018, S-019, S-020, S-021, S-022 : voir [[04_Sources_et_References]]. S-018, S-021 et S-022 ont été contrôlées sur leur résumé, pas en texte intégral.

## Liens du coffre
- [[00_INDEX]]
- [[Limites_de_la_science]]
- [[Ce_qui_est_non_prouve]]
- [[Lean4_Squelette]]
- [[04_Sources_et_References]]
