---
id: L-027
titre: "Les pages écrites par script se corrigent dans les données"
etat: prouve
portee: projet
etiquettes: scripts, fiches, donnees, technique
date: 2026-12-28
servi: 1
servi_le: 2026-12-29
---

**Ce qui s'est passé.** Les fiches de `Dossier_Dieu/`, `Tous_les_arguments.md` et les tableaux du README sont réécrits par `dossier.mjs fiches`.

**Cause.** Une correction faite dans la page disparaît au passage suivant.

**Règle.** Modifier `_agents/scripts/dossier/` ou `data/`, relancer `fiches`, puis contrôler que `git diff` ne montre que l’attendu.

**Quand.** Toute correction d’une fiche du dossier, du corpus ou du débat.

**Preuve.** `.github/workflows/controles.yml` ; `DEV/Verifier_les_preuves.md`
