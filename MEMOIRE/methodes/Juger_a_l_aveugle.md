---
id: Juger_a_l_aveugle
titre: "Juger à l'aveugle avec deux fournisseurs"
etat: prouve
etiquettes: jugement, juges, codex, claude, aveugle
date: 2026-12-29
---

1. Règles, échelle et graine du tirage écrites et commitées.
2. Feuille à part : seulement le texte, dans un ordre tiré au sort, avec des codes à la place des numéros (`revisions.mjs attente` ou `a_juger R-NN`). Pas de verdict d'auteur, pas de sources, pas d'avis ancien.
3. Un Claude neuf et Codex (`delegate_task`, gpt-6.3-astra, effort high), lancés ensemble. La demande dit quels fichiers ne pas ouvrir.
4. Pour comparer deux versions, mêler dix témoins déjà jugés : ils mesurent la constance des juges.
5. Contrôler la forme par script, vérifier que tous les motifs sont différents, puis chaque « alerte » à la source.
6. Garder la feuille, les codes et les deux avis. Publier l'accord et le kappa.

Durée constatée : 51 entrées en 3 minutes pour Codex, 26 en 3 minutes pour Claude.

**Preuve.** `data/revisions/J-01_*`, commits abf0a9c et 237b81a.
