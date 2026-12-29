---
id: Chiffres_du_dossier
titre: "Verdicts, juges et accord : où lire les chiffres"
etat: prouve
etiquettes: jugement, chiffres, bilan
date: 2026-12-29
---

Ne jamais recopier un total de mémoire : `node _agents/scripts/dossier.mjs bilan` le calcule, `revisions.mjs bilan` donne les versions 2 et la stabilité des juges.

- « Verdict de la version 1 » et « verdict en vigueur » sont deux choses. Le second est celui de la dernière version jugée par Claude **et** Codex.
- Un cran d'écart entre juges : on garde le verdict le plus favorable à l'argument attaqué. Plus d'un cran : désaccord affiché. « Réfuté » demande donc les deux juges.
- Claude et Codex s'accordent dans 84 % des cas environ sur le dossier, 72 % sur le débat entre religions. Un verdict isolé est fragile.

**Sources.** `Dossier_Dieu_Bilan.md` ; `Debat_Religions_Bilan.md` ; `_agents/scripts/dossier.mjs`.
