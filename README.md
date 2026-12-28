![Détail de La Création d'Adam de Michel-Ange : la main d'Adam et la main de Dieu se tendent sans se toucher. Texte : logos-audit, peut-on prouver que Dieu existe ?](assets/banniere.jpg)

# logos-audit

**Que valent les preuves de l'existence de Dieu, et que valent les objections ?**

Ce projet passe au crible les arguments pour et contre Dieu avec la même grille dans les deux sens. Des IA cherchent, écrivent et se contredisent. Chaque affirmation a une source, et les preuves logiques sont vérifiées par ordinateur. Tout est public et refaisable.

**Femmes et hommes, de toutes origines, croyants ou non : égaux et en paix.** Ici, on discute des idées, jamais de la valeur des personnes. [Pourquoi cette image ?](GRAND_PUBLIC/Pourquoi_cette_image.md)

> [!IMPORTANT]
> Ce dépôt ne prétend ni prouver ni réfuter Dieu. **Aucune des 225 entrées examinées ne prouve que Dieu existe, et aucune ne prouve qu'il n'existe pas.** Les textes sont écrits par des IA et aucun spécialiste humain ne les a encore relus.

## Où aller ?

| Vous voulez… | Ouvrez |
| :--- | :--- |
| **Comprendre, sans bagage particulier** | [Comprendre le projet](GRAND_PUBLIC/Comprendre.md) |
| Parcourir les arguments un par un | [Tous les arguments, sur une page](GRAND_PUBLIC/Tous_les_arguments.md) |
| **Vérifier vous-même les preuves** | [Vérifier les preuves](DEV/Verifier_les_preuves.md) |
| Prendre une piste ouverte | [Pistes ouvertes](DEV/Pistes_ouvertes.md) |
| **Contribuer**, avec ou sans IA | [CONTRIBUTING.md](CONTRIBUTING.md) |
| Reprendre le travail là où l'IA s'est arrêtée | [Mémoire du projet](DEV/Memoire_du_projet.md) |

## Résultats

### 225 arguments jugés

<!-- bilan : tableau écrit par dossier.mjs, ne pas modifier -->

| | Réfuté | Affaibli | Ouvert | Tient | Juges en désaccord | Total |
| :--- | ---: | ---: | ---: | ---: | ---: | ---: |
| Objections **contre** Dieu | 10 | 66 | 47 | 47 | 5 | 175 |
| Arguments **pour** Dieu | 10 | 24 | 16 | 0 | 0 | 50 |

<!-- fin du bilan -->

« Tient » vaut contre la **cible précise** de l'argument, souvent étroite pour les objections (une lecture littérale du Déluge, par exemple). Ce n'est donc pas un score. Règles, accord entre juges et limites : [bilan complet](01_Epistemologie_et_Limites/Dossier_Dieu/Dossier_Dieu_Bilan.md).

### Ce que vous pouvez vérifier vous-même

| Résultat | Preuve |
| :--- | :--- |
| Une « preuve de la nécessité de la Trinité » publiée en 2026 demande trois éléments distincts à un type qui n'en a que deux. Sa condition est impossible à remplir. | [Fiche](03_Logique_Formelle_et_Preuves/Preuve_de_la_Trinite_AFP.md), [Isabelle](03_Logique_Formelle_et_Preuves/isabelle_controle/Controle.thy), [Lean](03_Logique_Formelle_et_Preuves/lean4_skeleton/Trinite_AFP.lean) |
| L'argument de Gödel, dans la version de Scott, est valide, mais ses axiomes rendent nécessaire tout ce qui est vrai. Sa version de 1970 se contredit. (Résultats déjà connus, revérifiés ici.) | [Fiche](03_Logique_Formelle_et_Preuves/Preuve_Ontologique_Godel.md), [Lean](03_Logique_Formelle_et_Preuves/lean4_skeleton/Ontologique.lean) |
| La variante d'Anderson évite ce défaut, et l'on sait dire quel axiome le ramène. | [Fiche](03_Logique_Formelle_et_Preuves/lean4_skeleton/Lean4_Squelette.md), [Lean](03_Logique_Formelle_et_Preuves/lean4_skeleton/Anderson.lean) |
| L'IA Enoch, qui date les manuscrits de la mer Morte, annonce 79 % de résultats « réalistes ». Avec un critère très proche (80,7 %), le hasard seul en donnerait déjà 57,8 %. | [Fiche](02_Domaines_Prouvables_IA/Datation_et_Paleographie_IA.md), [script](_agents/scripts/enoch_permutation.mjs) |
| Un calcul célèbre donne à Dieu 67 % de chances d'exister. En changeant un seul de ses six chiffres, on obtient 17 % ou 95 %. | [Fiche](01_Epistemologie_et_Limites/Tests_empiriques_de_Dieu.md) |

## Ce qu'on trouve dans le dépôt

| Dossier | Contenu |
| :--- | :--- |
| [`GRAND_PUBLIC/`](GRAND_PUBLIC/) | Explications simples et liste des arguments |
| [`DEV/`](DEV/) | Vérifier, reprendre, contribuer |
| [`01_Epistemologie_et_Limites/`](01_Epistemologie_et_Limites/) | Ce que la science et l'IA peuvent trancher, [tests déjà tentés](01_Epistemologie_et_Limites/Tests_empiriques_de_Dieu.md), dossier pour et contre Dieu |
| [`02_Domaines_Prouvables_IA/`](02_Domaines_Prouvables_IA/) | Datation, archéologie, style, manuscrits, astronomie |
| [`03_Logique_Formelle_et_Preuves/`](03_Logique_Formelle_et_Preuves/) | Preuves vérifiées en Lean 4 et Isabelle |
| [`04_Sources_et_References.md`](04_Sources_et_References.md) | Toutes les sources, avec ce qui a été réellement lu |
| [`_agents/`](_agents/) | Règles de travail, journal, revues, scripts et données |

## Une erreur ? Un meilleur argument ?

C'est le but. Ouvrez une [issue](https://github.com/martin-nts44/logos-audit/issues/new/choose) : pas besoin de savoir coder. Un argument bien réfuté vaut autant qu'un argument confirmé, d'où qu'il vienne.
