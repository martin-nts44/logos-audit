---
id: Etat_et_decisions
titre: "État du projet, décisions et faiblesses connues"
etat: prouve
etiquettes: etat, decisions, faiblesses, tickets
date: 2026-12-29
---

## Où en est le projet au 2026-12-29

| Ticket | Sujet | État |
| :--- | :--- | :--- |
| T-01 à T-04 | Cadre, domaines mesurables, logique | clos |
| T-05 | Variante d'Anderson en Lean | clos |
| T-06 | Le 79 % d'Enoch face au hasard | clos |
| T-07 | Tests déjà tentés, plan d'action | écrit, jamais relu par un autre modèle |
| T-08 | « Preuve » de la Trinité | clos, contrôlé dans Isabelle et relu par Codex |
| T-09 | 225 arguments pour et contre | jugés deux fois ; les textes n'ont pas été relus par un humain |
| T-10 | Textes sacrés et arguments en ligne | fait : 17 textes, 27 vidéos, 18 affirmations remontées, 26 arguments nouveaux **pas encore jugés** |
| T-11 | 90 passages traduits depuis les plus anciens témoins | fait deux fois, par Claude puis Codex ; aucun spécialiste humain n'a relu |
| T-12 | Débat entre judaïsme, christianisme, islam et hindouisme | jugé deux fois (Claude et Codex) ; la synthèse n'a pas été relue |

**En cours, demandé par le responsable le 2026-12-29 :** dans la branche locale `nuit-arguments-site`, qui réunit `t-10-corpus` et `t-12-debat` : juger les 26 entrées nouvelles et tenter de réfuter les entrées ouvertes (T-13), construire le site (T-14), ranger la mémoire (T-15). Rien n'est encore envoyé. Numéros de sources : T-12 de 1001 à 1384, T-10 et T-11 à partir de 2001, T-13 à partir de 3001.

**Autre étape conseillée :** le test du miroir, voir [Pistes ouvertes](../../DEV/Pistes_ouvertes.md).

## Décisions, et pourquoi

- **On n'annonce pas « prouver Dieu ».** L'idée de départ était de marquer l'histoire de l'IA avec une preuve. Aucune donnée ne le permet, et des chatbots donnent déjà 99,9 % à qui le demande. Le résultat utile est de dire, preuve à l'appui, ce qui tient et ce qui ne tient pas.
- **Même échelle dans les deux sens.** La demande était de réfuter les objections contre Dieu. On cherche vraiment la meilleure réponse, mais une objection qui résiste reste écrite. Sans cela, personne ne pourrait se fier au reste.
- **Règles écrites avant de regarder.** Le protocole d'Enoch et l'échelle des verdicts ont été enregistrés dans Git avant les calculs et la collecte. L'historique le montre.
- **225 arguments et pas des milliers.** Au-delà, ce sont surtout des reformulations.
- **Pas de nouvel essai sur la prière.** Dix existent, sans effet clair, et cela impliquerait des patients.
- **La fresque de Michel-Ange n'est pas retouchée.** Changer la peau de Dieu serait prendre position sur son apparence, ce que le projet refuse. Les réponses aux critiques prévisibles sont dans [Pourquoi ces images ?](../../GRAND_PUBLIC/Pourquoi_ces_images.md).
- **Débat entre religions (T-12) : même quota d'arguments pour tous**, quel que soit le nombre d'avocats, et pas de classement général. Les attentes de l'humain sur le résultat n'ont pas été données aux agents.
- **Pas de catalogue de preuves formelles.** Le projet public [formal-logos](https://github.com/moritzbrantner/formal-logos) le fait déjà à grande échelle.

## Faiblesses connues

- Auteurs, juges et relecteur sont des IA. Claude est à la fois auteur, juge et rédacteur du bilan.
- Pour 75 entrées, les deux juges sont des Claude : Codex avait atteint sa limite d'utilisation. C'est un écart à la règle fixée au départ, décidé par le responsable du projet. Deux Claude s'accordent à 96 %, Claude et Codex à 83 % : ce second avis est peu indépendant.
- Après les jugements, 12 textes ont été corrigés sans repasser devant les juges. La liste est dans le [bilan](../../01_Epistemologie_et_Limites/Dossier_Dieu/Dossier_Dieu_Bilan.md).
- Plusieurs noms et dates du champ « qui le défend » viennent de la mémoire des modèles.
- Le christianisme occupe encore la plus grande place dans les 225 entrées jugées. Les 26 nouvelles apportent des arguments juifs, hindous, bouddhistes et musulmans. Le protestantisme n'est représenté par aucune vidéo.
- Le tri de T-10 dépend des lecteurs : 85 % d'accord entre deux Claude, 76 % entre Claude et Codex (kappa 0,46). Claude a arbitré.
- Les traductions de T-11 n'ont été relues par aucun spécialiste. Les deux modèles ont pu réciter des versions connues : le test D-008 le mesurerait.
- 48 arguments restent en « doute ». Quatre sujets reviennent souvent : un Dieu au-delà de toute description, la justice finale, le salut par la foi, l'impermanence.
- L'auteur de la preuve de la Trinité n'a pas été contacté.

## Comment les agents ont travaillé

1. Un **orchestrateur** (Claude) fixe la règle, l'enregistre, puis répartit.
2. Des **auteurs** (9 Claude pour le dossier) écrivent chacun un domaine, dans un format contrôlé par script. Interdit de citer une source non ouverte comme vérifiée.
3. Des **juges** notent sans voir les verdicts, dans un ordre tiré au sort.
4. **Codex** joue le contre-expert : il relit, et ses critiques restent dans [les revues](../../_agents/REVIEWS/).
5. Deux cycles de relecture au maximum, pour éviter les boucles sans fin.

Les règles complètes sont dans le [protocole](../../_agents/PROTOCOL.md). Dans les textes, « l'humain » désigne le responsable du dépôt.

**Sources.** Journal, commits, et l'ancienne `DEV/Memoire_du_projet.md` (gardée dans `MEMOIRE/archives/`).
