---
name: tenter-de-refuter
description: Tenter sérieusement de réfuter un lot d'arguments du dossier logos-audit, avec attaquant, défenseur, vérificateur et juges séparés. À utiliser pour les entrées ouvertes, en désaccord ou qui tiennent.
---

# Tenter de réfuter

La recette complète et ses pièges : `MEMOIRE/methodes/Tenter_de_refuter.md`. En bref, avec `R="node _agents/scripts/revisions.mjs"` :

1. `$R file` donne l'ordre ; prendre 10 à 12 entrées non tentées. `$R dossier R-NN O-001 P-002 …`
2. Deux agents qui ne se voient pas : `consigne_attaque.md` vers `_tmp/lots/R-NN_attaque.json`, `consigne_defense.md` vers `_tmp/lots/R-NN_defense.json`.
3. `$R faits R-NN`, puis un vérificateur : `consigne_controle.md` vers `_tmp/lots/R-NN_controles.json`.
4. Écrire `_tmp/lots/R-NN_choix.json` (forme décrite dans `revisions.mjs`, fonction `assembler`), en corrigeant ce que le contrôle a nuancé. `$R assembler R-NN <choix>`, puis `$R verifier R-NN`.
5. Skill `juger-a-l-aveugle`. Puis `$R bilan` et `node _agents/scripts/dossier.mjs fiches`.

« Réfuté » exige une erreur démontrable et l'accord des deux juges. Une tentative ratée est un résultat : la garder.
