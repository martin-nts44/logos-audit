---
id: L-047
titre: "Une erreur de traduction trouvée une fois se cherche dans toutes les langues"
etat: prouve
portee: projet
etiquettes: traduction, langues, relecture, mesure
date: 2027-01-01
servi: 0
servi_le: jamais
---

**Ce qui s'est passé.** En relisant le latin, un agent a vu que « sans doute » était devenu « certainement ». Une recherche par script a trouvé la même erreur dans 29 champs de quatre langues déjà en ligne. Même chose pour « 603 550 », affiché « 550 603 » en arabe, en ourdou et en hébreu. Et sur 24 fiches lues par trois relecteurs, chacun ne voyait qu'environ la moitié des erreurs de sens, ou moins.

**Cause.** Les traducteurs partent du même texte simple : un mot piégé trompe plusieurs langues à la fois. Un relecteur ne lit que sa langue.

**Règle.** Quand une erreur revient, la chercher par script dans toutes les langues, puis en faire un test si elle se reconnaît à un mot. Avant une grande relecture, donner les mêmes 24 fiches à deux relecteurs : ce qu'ils voient en commun dit combien il en reste.

**Quand.** Toute relecture de traductions.

**Preuve.** `site/docs/Langues.md`, partie « Relecture complète de cinq langues » ; deux tests dans `site/tests/unitaires/b3-langues.test.mjs`.
