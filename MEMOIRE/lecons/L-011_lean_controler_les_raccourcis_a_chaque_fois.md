---
id: L-011
titre: "Lean : contrôler les raccourcis à chaque fois"
etat: prouve
portee: projet
etiquettes: lean, controle, preuve formelle
date: 2026-12-28
servi: 0
servi_le: jamais
---

**Ce qui s'est passé.** Un fichier peut compiler avec `sorry` ou un `axiom` ajouté.

**Cause.** La compilation seule ne suffit pas.

**Règle.** Interdire `sorry`, `axiom`, `native_decide`, `unsafe`, puis lire la sortie de `#print axioms` pour chaque théorème annoncé.

**Quand.** Tout fichier `.lean` ajouté ou modifié.

**Preuve.** `TASK_QUEUE.md`, T-05 ; contrôle dans `.github/workflows/controles.yml`
