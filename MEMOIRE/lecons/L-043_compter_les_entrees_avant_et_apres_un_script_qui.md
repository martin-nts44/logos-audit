---
id: L-043
titre: "Compter les entrées avant et après un script qui ajoute"
etat: prouve
portee: projet
etiquettes: script, donnees, ajout, commit
date: 2026-12-31
servi: 0
servi_le: jamais
---

**Ce qui s'est passé.** À 4h40, huit arguments devaient rejoindre cinq lots existants. `dossier.mjs ajouter` remplaçait tout le lot par le fichier donné : 42 arguments déjà jugés ont disparu du fichier de travail, et un commit est parti ainsi. Le compte affiché (411 au lieu de 453) l'a montré. Tout a été repris dans Git une minute après.

**Cause.** Le script avait été écrit pour des lots neufs, jamais complétés. La commande finissait par `| tail`, qui cache l'échec du script suivant, et le commit a été enchaîné.

**Règle.** Après tout ajout, comparer le nombre d'entrées à celui attendu (ancien nombre plus les nouvelles) avant de commiter. Ne pas enchaîner un commit derrière une commande dont `tail` cache l'erreur.

**Quand.** Un script écrit dans un fichier qui contient déjà un travail validé.

**Preuve.** Commits `c2fcb51` et le suivant ; garde ajoutée dans `ajouter()` de `_agents/scripts/dossier.mjs`.
