---
id: L-030
titre: "Une adresse privée entre dans l’historique avec le premier commit"
etat: prouve
portee: general
etiquettes: git, vie privee, technique
date: 2026-12-28
servi: 0
servi_le: jamais
---

**Ce qui s'est passé.** L’historique a dû être réécrit avant la première mise en ligne pour retirer une adresse e-mail privée.

**Cause.** Git signe avec l’adresse globale de la machine.

**Règle.** Vérifier `git config user.email` du dépôt avant le premier commit et chercher les e-mails avant tout envoi.

**Quand.** Nouveau dépôt, premier envoi.

**Preuve.** journal, 2026-12-28 14:40 et 14:50
