# Mémoire du projet

Ce fichier est la mémoire de travail de l'IA qui a mené le projet (Claude Opus 5.6), écrite pour qu'une autre personne, ou une autre IA, puisse reprendre sans tout redécouvrir. Le journal détaillé, étape par étape, est dans [HANDOFF_LOG](../_agents/HANDOFF_LOG.md).

**Vous travaillez avec une IA ?** Ouvrez-la à la racine du dépôt. `CLAUDE.md` (Claude Code) et `AGENTS.md` (Codex et la plupart des autres) lui disent quoi lire, dont ce fichier. Première demande conseillée : « Lis la mémoire du projet et dis-moi quelles pistes sont ouvertes. »

**Mise à jour :** à la fin d'un travail, corrigez ce qui n'est plus vrai et ajoutez seulement ce qu'on ne peut pas deviner en lisant le dépôt.

## Où en est le projet au 2026-12-28

| Ticket | Sujet | État |
| :--- | :--- | :--- |
| T-01 à T-04 | Cadre, domaines mesurables, logique | clos |
| T-05 | Variante d'Anderson en Lean | clos |
| T-06 | Le 79 % d'Enoch face au hasard | clos |
| T-07 | Tests déjà tentés, plan d'action | écrit, jamais relu par un autre modèle |
| T-08 | « Preuve » de la Trinité | clos, contrôlé dans Isabelle et relu par Codex |
| T-09 | 225 arguments pour et contre | jugés deux fois ; les textes n'ont pas été relus par un humain |

**Prochaine étape conseillée :** le test du miroir, voir [Pistes ouvertes](Pistes_ouvertes.md).

## Décisions, et pourquoi

- **On n'annonce pas « prouver Dieu ».** L'idée de départ était de marquer l'histoire de l'IA avec une preuve. Aucune donnée ne le permet, et des chatbots donnent déjà 99,9 % à qui le demande. Le résultat utile est de dire, preuve à l'appui, ce qui tient et ce qui ne tient pas.
- **Même échelle dans les deux sens.** La demande était de réfuter les objections contre Dieu. On cherche vraiment la meilleure réponse, mais une objection qui résiste reste écrite. Sans cela, personne ne pourrait se fier au reste.
- **Règles écrites avant de regarder.** Le protocole d'Enoch et l'échelle des verdicts ont été enregistrés dans Git avant les calculs et la collecte. L'historique le montre.
- **225 arguments et pas des milliers.** Au-delà, ce sont surtout des reformulations.
- **Pas de nouvel essai sur la prière.** Dix existent, sans effet clair, et cela impliquerait des patients.
- **La fresque de Michel-Ange n'est pas retouchée.** Changer la peau de Dieu serait prendre position sur son apparence, ce que le projet refuse. Les réponses aux critiques prévisibles sont dans [Pourquoi cette image ?](../GRAND_PUBLIC/Pourquoi_cette_image.md).
- **Pas de catalogue de preuves formelles.** Le projet public [formal-logos](https://github.com/moritzbrantner/formal-logos) le fait déjà à grande échelle.

## Pièges rencontrés

- **Le résumé d'un moteur de recherche n'est pas une source.** L'un d'eux donnait 70 guérisons reconnues à Lourdes ; la page ouverte en annonçait 72. Toujours ouvrir.
- **« Vérifié » ne veut pas dire « lu en entier ».** La dernière colonne du registre dit ce qui a été lu. Beaucoup d'articles ne l'ont été qu'en résumé.
- **Une preuve formelle peut être vraie et vide.** « Si A alors B » est toujours vrai quand A est impossible. Avant d'admirer un théorème, chercher un exemple qui remplit ses hypothèses, avec les mêmes types. C'est ainsi que le défaut de la Trinité a été trouvé : le `bool` d'Isabelle n'a que deux valeurs.
- **Multiplier des probabilités suppose qu'elles sont indépendantes.** Presque tous les calculs spectaculaires sur Dieu l'oublient.
- **La cible décide du verdict.** Une objection contre une lecture littérale « tient » facilement. Toujours lire la ligne « Vise ».
- **Les juges trouvent des erreurs de fait que les auteurs ont manquées.** Leur demander un champ « alerte » a permis de corriger une dizaine d'entrées. Vérifier chaque alerte : l'une d'elles, sur les âges de la Genèse, a demandé de refaire le calcul.
- **Ne jamais réécrire `aveugle.json`.** C'est le texte que les juges ont vraiment lu.

## Faiblesses connues

- Auteurs, juges et relecteur sont des IA. Claude est à la fois auteur, juge et rédacteur du bilan.
- Pour 75 entrées, les deux juges sont des Claude : Codex avait atteint sa limite d'utilisation. C'est un écart à la règle fixée au départ, décidé par le responsable du projet. Deux Claude s'accordent à 96 %, Claude et Codex à 83 % : ce second avis est peu indépendant.
- Après les jugements, 12 textes ont été corrigés sans repasser devant les juges. La liste est dans le [bilan](../01_Epistemologie_et_Limites/Dossier_Dieu/Dossier_Dieu_Bilan.md).
- Plusieurs noms et dates du champ « qui le défend » viennent de la mémoire des modèles.
- Le christianisme occupe presque toute la place. L'islam n'apparaît que par un exemple, les autres religions presque pas.
- L'auteur de la preuve de la Trinité n'a pas été contacté.

## Comment les agents ont travaillé

1. Un **orchestrateur** (Claude) fixe la règle, l'enregistre, puis répartit.
2. Des **auteurs** (9 Claude pour le dossier) écrivent chacun un domaine, dans un format contrôlé par script. Interdit de citer une source non ouverte comme vérifiée.
3. Des **juges** notent sans voir les verdicts, dans un ordre tiré au sort.
4. **Codex** joue le contre-expert : il relit, et ses critiques restent dans [les revues](../_agents/REVIEWS/).
5. Deux cycles de relecture au maximum, pour éviter les boucles sans fin.

Les règles complètes sont dans le [protocole](../_agents/PROTOCOL.md). Dans les textes, « l'humain » désigne le responsable du dépôt.

## Détails techniques utiles

- Le dépôt est un coffre [Obsidian](https://obsidian.md). Les liens `[[Nom]]` y sont cliquables, pas sur GitHub ; les pages de `GRAND_PUBLIC/` et `DEV/` utilisent des liens ordinaires.
- Les fiches de `Dossier_Dieu/`, la page des arguments et les tableaux de résultats sont **écrits par script**. Modifier les données, pas les pages.
- Deux relectures anciennes citent des numéros de commit d'avant la publication. L'historique a été réécrit une fois, avant la première mise en ligne, pour retirer une adresse e-mail privée. Correspondance :

| Ancien numéro | Numéro publié |
| :--- | :--- |
| `32f490b` | `796cf30` |
| `e6191de` | `20e5d5b` |
| `64a602e` | `c08d5eb` |
| `e3558b4` | `3dc1b79` |
| `79e307d` | `a5f5fe5` |
