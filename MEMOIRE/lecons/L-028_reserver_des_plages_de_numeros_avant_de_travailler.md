---
id: L-028
titre: "Réserver des plages de numéros avant de travailler en parallèle"
etat: prouve
portee: general
etiquettes: git, equipe, numeros, fusion
date: 2026-12-29
servi: 2
servi_le: 2026-12-31
---

**Ce qui s'est passé.** T-10 et T-12 avançaient en même temps. Les sources de T-12 vont de 1001 à 1384, celles de T-10 et T-11 commencent à 2001 : la fusion n’a eu aucun doublon.

**Cause.** Deux agents qui prennent « le numéro suivant » prennent le même.

**Règle.** Donner à chaque branche une plage de numéros, écrite dans le journal, avant de commencer.

**Quand.** Sources, arguments, tickets, à plusieurs.

**Preuve.** commits 9aa2fa7 et f70bff3 ; journal 2026-12-28 21:10
