---
id: L-035
titre: "Une liste personnelle ne doit pas passer dans une adresse"
etat: prouve
portee: general
etiquettes: site, vie privee, securite, adresse
date: 2026-12-29
servi: 0
servi_le: jamais
---

**Ce qui s'est passé.** La page des favoris demandait au serveur `/favoris?ids=O-001,P-008`. Une adresse s’écrit dans les journaux d’un hébergeur, à côté de l’adresse IP : la liste pouvait révéler une croyance.

**Cause.** Le rendu par le serveur était le plus simple à écrire, et « rien n’est gardé » semblait suffire.

**Règle.** Tout ce qui peut révéler une opinion reste dans le navigateur, ou après un `#`, qui n’est jamais envoyé. Demander la même page que tout le monde et trier sur place.

**Quand.** Favoris, recherches enregistrées, historiques, listes partagées.

**Preuve.** `site/src/scripts/favoris-page.ts`, commit 70f347a ; test « favoris » de `site/tests/e2e/pages.spec.ts`
