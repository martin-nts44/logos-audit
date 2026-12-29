---
id: L-009
titre: "Une preuve formelle peut être vraie et vide"
etat: prouve
portee: general
etiquettes: lean, isabelle, logique, preuve formelle
date: 2026-12-28
servi: 0
servi_le: jamais
---

**Ce qui s'est passé.** La « preuve de la Trinité » demandait trois valeurs distinctes à un type qui n’en a que deux. Le logiciel l’acceptait.

**Cause.** « Si A alors B » est toujours vrai quand A est impossible.

**Règle.** Avant d’admirer un théorème, chercher un exemple qui remplit ses hypothèses, avec les mêmes types.

**Quand.** Isabelle, Lean, tout argument en « si… alors ».

**Preuve.** `Preuve_de_la_Trinite_AFP.md` ; `Trinite_AFP.lean` ; `REV_T-08_CODEX.md`
