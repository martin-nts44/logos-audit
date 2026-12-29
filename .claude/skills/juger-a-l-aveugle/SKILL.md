---
name: juger-a-l-aveugle
description: Faire juger des arguments du dossier logos-audit à l'aveugle par Claude et par Codex. À utiliser quand des entrées attendent un verdict, ou quand une version 2 doit être rejugée.
---

# Juger à l'aveugle

1. Les règles et l'échelle sont dans `01_Epistemologie_et_Limites/Dossier_Dieu/Revisions_des_Arguments.md` et `data/revisions/consigne_jugement.md`. Ne pas les changer après avoir vu un verdict.
2. Faire la feuille : entrées jamais jugées, `node _agents/scripts/revisions.mjs nouvelles J-NN` ; versions 2, `node _agents/scripts/revisions.mjs a_juger R-NN` (ajoute dix témoins). Commiter avant de juger.
3. Lancer ensemble deux agents neufs, un Claude et Codex (`delegate_task`, `gpt-6.3-astra`, `reasoningEffort: high`). La demande nomme la feuille, le fichier de sortie (`…_claude.json`, `…_codex.json`) et interdit d'ouvrir le reste du dépôt. Deux ou trois feuilles par agent.
4. Contrôler : `node _agents/scripts/revisions.mjs juge <feuille> <avis>` doit afficher `OK`. Vérifier chaque alerte à la source.
5. Ranger : `integrer_nouvelles J-NN` pour les entrées nouvelles ; rien à faire pour les versions 2. Puis `node _agents/scripts/dossier.mjs fiches`.
6. Si Codex est indisponible, attendre. Jamais un second Claude à sa place.
