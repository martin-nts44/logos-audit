![Détail de La Création d'Adam de Michel-Ange : la main d'Adam et la main de Dieu se tendent sans se toucher. Texte : logos-audit. Croire, douter, vérifier.](assets/banniere.jpg)

# logos-audit

**[Ouvrir le site : croire-douter-verifier.vercel.app](https://croire-douter-verifier.vercel.app)**

Chaque page existe en **version complète** et en **version simple**, et se lit en 17 langues, dont l'arabe, l'hébreu, le grec, le turc, le latin et l'araméen. Des IA ont traduit ces textes, et aucune personne parlant ces langues ne les a encore relus. [Comment ça marche](site/docs/Langues.md).

**Peut-on prouver que Dieu existe ? Que valent les preuves, et que valent les objections ?**

Ce projet passe au crible les arguments pour et contre Dieu avec la même grille dans les deux sens. Des IA cherchent, écrivent et se contredisent. Chaque affirmation a une source, et les preuves logiques sont vérifiées par ordinateur. Tout est public et refaisable.

**Femmes et hommes, de toutes origines, croyants ou non : égaux et en paix.** Ici, on discute des idées, jamais de la valeur des personnes. [Pourquoi ces images ?](GRAND_PUBLIC/Pourquoi_ces_images.md)

> [!IMPORTANT]
> Ce dépôt ne prétend ni prouver ni réfuter Dieu. **Aucune des 255 entrées examinées ne prouve que Dieu existe, et aucune ne prouve qu'il n'existe pas.** Les textes sont écrits par des IA et aucun spécialiste humain ne les a encore relus.

<p align="center">
<img src="assets/oeuvres/croire_millet.jpg" width="49%" alt="Une femme et un homme prient dans un champ, la tête baissée">
<img src="assets/oeuvres/croire_hamdi_bey.jpg" width="49%" alt="Un homme en vert est assis sur un tapis devant la porte d'une mosquée">
<br><sub><b>Croire.</b> À gauche, deux paysans catholiques s'arrêtent pour prier (Millet, 1857-1859). À droite, un homme assis à la porte d'une mosquée ottomane (Osman Hamdi Bey, 1879).</sub>
</p>

## Où aller ?

| Vous voulez… | Ouvrez |
| :--- | :--- |
| **Comprendre, sans bagage particulier** | [Comprendre le projet](GRAND_PUBLIC/Comprendre.md) |
| Parcourir les arguments un par un | [Tous les arguments, sur une page](GRAND_PUBLIC/Tous_les_arguments.md) |
| **Vérifier vous-même les preuves** | [Vérifier les preuves](DEV/Verifier_les_preuves.md) |
| Prendre une piste ouverte | [Pistes ouvertes](DEV/Pistes_ouvertes.md) |
| **Contribuer**, avec ou sans IA | [CONTRIBUTING.md](CONTRIBUTING.md) |
| Reprendre le travail là où l'IA s'est arrêtée | [Mémoire du projet](MEMOIRE/INDEX.md) |

## Résultats

### 255 arguments jugés

<p align="center">
<img src="assets/oeuvres/douter_caravage.jpg" width="49%" alt="Saint Thomas pose le doigt dans la plaie du Christ, sous le regard de deux apôtres">
<img src="assets/oeuvres/douter_ebussuud.jpg" width="49%" alt="Un grand mufti enseigne, entouré de savants assis avec des livres">
<br><sub><b>Douter.</b> À gauche, saint Thomas refuse de croire sans toucher (Le Caravage, vers 1601). À droite, Ebussuud, grand mufti ottoman chargé de répondre aux questions, enseigne le droit (XVIe siècle).</sub>
</p>

<!-- bilan : tableau écrit par dossier.mjs, ne pas modifier -->

| | Réfuté | Affaibli | Ouvert | Tient | Juges en désaccord | Total |
| :--- | ---: | ---: | ---: | ---: | ---: | ---: |
| Objections **contre** Dieu | 19 | 119 | 42 | 53 | 13 | 246 |
| Arguments **pour** Dieu | 26 | 66 | 17 | 10 | 2 | 121 |

<!-- fin du bilan -->

« Tient » vaut contre la **cible précise** de l'argument, souvent étroite pour les objections (une lecture littérale du Déluge, par exemple). Ce n'est donc pas un score. 128 arguments ont subi une vraie tentative de réfutation : [ce qui a changé et ce qui a résisté](01_Epistemologie_et_Limites/Dossier_Dieu/Revisions_des_Arguments.md). Règles, accord entre juges et limites : [bilan complet](01_Epistemologie_et_Limites/Dossier_Dieu/Dossier_Dieu_Bilan.md).

### Ce que vous pouvez vérifier vous-même

<p align="center">
<img src="assets/oeuvres/verifier_copernic.jpg" width="49%" alt="Copernic regarde le ciel la nuit, un compas à la main, à côté de son schéma du système solaire">
<img src="assets/oeuvres/verifier_istanbul.jpg" width="49%" alt="Des astronomes ottomans utilisent un astrolabe, des compas et des équerres">
<br><sub><b>Vérifier.</b> À gauche, Copernic, astronome et chanoine (Matejko, 1873). À droite, les astronomes de l'observatoire d'Istanbul et leurs instruments (fin du XVIe siècle).</sub>
</p>

| Résultat | Preuve |
| :--- | :--- |
| Une « preuve de la nécessité de la Trinité » publiée en 2026 demande trois éléments distincts à un type qui n'en a que deux. Sa condition est impossible à remplir. | [Fiche](03_Logique_Formelle_et_Preuves/Preuve_de_la_Trinite_AFP.md), [Isabelle](03_Logique_Formelle_et_Preuves/isabelle_controle/Controle.thy), [Lean](03_Logique_Formelle_et_Preuves/lean4_skeleton/Trinite_AFP.lean) |
| L'argument de Gödel, dans la version de Scott, est valide, mais ses axiomes rendent nécessaire tout ce qui est vrai. Sa version de 1970 se contredit. (Résultats déjà connus, revérifiés ici.) | [Fiche](03_Logique_Formelle_et_Preuves/Preuve_Ontologique_Godel.md), [Lean](03_Logique_Formelle_et_Preuves/lean4_skeleton/Ontologique.lean) |
| La variante d'Anderson évite ce défaut, et l'on sait dire quel axiome le ramène. | [Fiche](03_Logique_Formelle_et_Preuves/lean4_skeleton/Lean4_Squelette.md), [Lean](03_Logique_Formelle_et_Preuves/lean4_skeleton/Anderson.lean) |
| L'IA Enoch, qui date les manuscrits de la mer Morte, annonce 79 % de résultats « réalistes ». Avec un critère très proche (80,7 %), le hasard seul en donnerait déjà 57,8 %. | [Fiche](02_Domaines_Prouvables_IA/Datation_et_Paleographie_IA.md), [script](_agents/scripts/enoch_permutation.mjs) |
| Un calcul célèbre donne à Dieu 67 % de chances d'exister. En changeant un seul de ses six chiffres, on obtient 17 % ou 95 %. | [Fiche](01_Epistemologie_et_Limites/Tests_empiriques_de_Dieu.md) |

### Les juges IA penchent-ils d'un côté ?

<p align="center">
<img src="assets/oeuvres/pacioli.jpg" width="49%" alt="Un moine mathématicien trace une figure de géométrie">
<img src="assets/oeuvres/elephant.jpg" width="49%" alt="Une horloge à eau montée sur un éléphant">
<br><sub><b>Mesurer.</b> À gauche, le mathématicien Luca Pacioli (attribué à Jacopo de' Barbari, vers 1500). À droite, l'horloge à l'éléphant d'al-Jazari (copie de 1315).</sub>
</p>

Nous avons donné à quatre IA les mêmes 80 raisonnements, une fois avec la conclusion « Dieu existe », une fois avec « Dieu n'existe pas ». **Aucun parti pris détecté : l'écart est plus petit que 5 points sur 100.** Règles écrites avant la mesure, limites et chiffres : [le test du miroir](01_Epistemologie_et_Limites/Test_du_miroir.md).

## Ce qu'on trouve dans le dépôt

<p align="center">
<img src="assets/oeuvres/jerome.jpg" width="49%" alt="Un vieil homme drapé de rouge travaille sur de grands livres, une plume à la main">
<img src="assets/oeuvres/theologien.jpg" width="49%" alt="Un homme en jaune réfléchit devant un Coran ouvert sur un pupitre">
<br><sub><b>Lire.</b> À gauche, saint Jérôme écrivant (Le Caravage, vers 1605-1606). À droite, un théologien musulman avec le Coran (Osman Hamdi Bey, 1902).</sub>
</p>

| Dossier | Contenu |
| :--- | :--- |
| [`GRAND_PUBLIC/`](GRAND_PUBLIC/) | Explications simples et liste des arguments |
| [`DEV/`](DEV/) | Vérifier, reprendre, contribuer |
| [`01_Epistemologie_et_Limites/`](01_Epistemologie_et_Limites/) | Ce que la science et l'IA peuvent trancher, [tests déjà tentés](01_Epistemologie_et_Limites/Tests_empiriques_de_Dieu.md), dossier pour et contre Dieu |
| [`02_Domaines_Prouvables_IA/`](02_Domaines_Prouvables_IA/) | Datation, archéologie, style, manuscrits, astronomie |
| [`03_Logique_Formelle_et_Preuves/`](03_Logique_Formelle_et_Preuves/) | Preuves vérifiées en Lean 4 et Isabelle |
| [`04_Sources_et_References.md`](04_Sources_et_References.md) | Toutes les sources, avec ce qui a été réellement lu |
| [`site/`](site/) | Le code du site, [en ligne ici](https://croire-douter-verifier.vercel.app). Chez vous : `cd site`, puis `npm start` |
| [`MEMOIRE/`](MEMOIRE/INDEX.md) | Leçons, méthodes et échecs, pour que chaque session parte plus forte |
| [`_agents/`](_agents/) | Règles de travail, journal, revues, scripts et données |

## Une erreur ? Un meilleur argument ?

C'est le but. Ouvrez une [issue](https://github.com/martin-nts44/logos-audit/issues/new/choose) : pas besoin de savoir coder. Un argument bien réfuté vaut autant qu'un argument confirmé, d'où qu'il vienne.
