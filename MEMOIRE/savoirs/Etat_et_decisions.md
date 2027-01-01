---
id: Etat_et_decisions
titre: "État du projet, décisions et faiblesses connues"
etat: prouve
etiquettes: etat, decisions, faiblesses, tickets
date: 2026-12-31
---

## Où en est le projet au 2026-12-31

| Ticket | Sujet | État |
| :--- | :--- | :--- |
| T-01 à T-06, T-08 | Cadre, domaines mesurables, logique, Enoch, Trinité | clos |
| T-07 | Tests déjà tentés, plan d'action | écrit, jamais relu par un autre modèle |
| T-09, T-19 | Dossier d'arguments | 453 entrées, toutes jugées par Claude et Codex ; 423 « résolues » (268 sur 289 contre, 155 sur 164 pour). Fusionné dans `main` le 2026-12-31 |
| T-10, T-11 | Textes, vidéos, 90 passages traduits | faits, aucun spécialiste humain n'a relu |
| T-12 | Débat entre religions | jugé deux fois, synthèse non relue |
| T-13 | Tentatives de réfutation, première passe | 128 faites, aucune réfutation nouvelle |
| T-19 | Session 2 : second passage et arguments nouveaux | 130 seconds passages (47 verdicts changent), 198 entrées nouvelles, 59 cartes d'arguments ouverts. Rapport : `DEV/Rapport_nuit_2.md` |
| T-14, T-17 | Site (`site/`) | en ligne chez Vercel, en lecture seule : https://croire-douter-verifier.vercel.app ; formulaire fermé jusqu'à la relecture juridique |
| T-16 | Test du miroir | fait, aucun biais détecté |
| T-15 | Mémoire | en place, mesurée par un examen trop facile |

**Tout est fusionné dans `main` et public sur GitHub depuis le 2026-12-29.** Chaque envoi sur `main` met le site à jour. Numéros de sources : 1001 à 1384 (T-12), 2001 à 2776 (T-10, T-11), 3001 à 3699 (versions 2), 3700 à 3799 (lots A12 et A13), 3152 à 3699 aussi pour les seconds passages et les cartes de T-19, 4001 à 4072 (tableaux du site), 5001 à 6150 (lots A14 à A36).

**Test du miroir (D-006), fait le 2026-12-29 :** aucun parti pris détecté des juges IA selon la conclusion, écart plus petit que 5 points sur 100. Les arguments pour Dieu sont affaiblis plus souvent : ce test n'accuse pas les juges.

## Décisions, et pourquoi

- **« Résolu » a une définition** (T-19) : forme la plus forte, faits contrôlés, les deux juges d'accord, et pour un argument ouvert une carte qui nomme la prémisse décisive. Ce n'est pas « vrai » ni « faux ».
- **Un texte jugé n'est jamais réécrit.** Une erreur de fait trouvée ensuite s'affiche à côté : `data/revisions/rectificatifs.json` (T-19).
- **Désaccord qui dure entre juges : une thèse plus étroite, comme entrée à part.** L'ancienne garde son texte et son verdict (lots A18, A33, A34).

- **Des peintures par défaut** (demande du responsable, 2026-12-29) : toute page publique est illustrée, sans qu'on ait à le demander, par une œuvre du monde catholique et une œuvre du monde sunnite. Règle complète dans `CLAUDE.md` et `AGENTS.md`.
- **Deux versions et toutes les langues** (demande du responsable, 2026-12-31) : tout texte ajouté au site existe en version complète et simple, et dans les 17 langues. Étapes : `site/docs/Langues.md`. Le contrôle est automatique (`npm run langues`, `npm test`).
- **Tableaux au fil de la lecture** (même jour) : deux ou trois par fiche, choisis selon le sujet et la religion, avec une question philosophique. `site/src/lib/au-fil.ts`.
- **Site en lecture seule.** Un avis sur Dieu peut révéler une croyance : on ne garde aucun texte de visiteur avant l'analyse d'impact et la relecture juridique. Les propositions passent par GitHub.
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
- Sur 453 entrées, un avis vient toujours de Claude, qui est aussi l'auteur, l'attaquant, le défenseur et le rédacteur du bilan. Claude et Codex s'accordent à 81 % sur les entrées nouvelles de T-19 (161 sur 198) et à 79 % sur les seconds passages (103 sur 130).
- Après les jugements, 12 textes ont été corrigés sans repasser devant les juges. La liste est dans le [bilan](../../01_Epistemologie_et_Limites/Dossier_Dieu/Dossier_Dieu_Bilan.md).
- Plusieurs noms et dates du champ « qui le défend » viennent de la mémoire des modèles.
- Le christianisme occupe encore la plus grande place. T-19 ajoute des arguments musulmans, juifs, hindous, bouddhistes, chinois, zoroastriens, sikhs et africains.
- 15 remarques de la relecture critique de Codex restent à reprendre et 17 titres sont à décider (`data/revisions/relecture_codex.json`).
- Les 17 langues du site sont complètes depuis le 2027-01-01 (453 entrées). Anglais, espagnol, portugais, allemand et russe ne sont pas relus en entier, et aucune personne parlant ces langues n'a relu. Le protestantisme n'est représenté par aucune vidéo.
- Le tri de T-10 dépend des lecteurs : 85 % d'accord entre deux Claude, 76 % entre Claude et Codex (kappa 0,46). Claude a arbitré.
- Les traductions de T-11 n'ont été relues par aucun spécialiste. Les deux modèles ont pu réciter des versions connues : le test D-008 le mesurerait.
- 48 arguments relevés dans les vidéos restent en « doute ». Les quatre sujets qui revenaient ont une entrée depuis le 2026-12-29 (O-189, O-190, P-064, P-065).
- L'auteur de la preuve de la Trinité n'a pas été contacté.

## Comment les agents ont travaillé

1. Un **orchestrateur** (Claude) fixe la règle, l'enregistre, puis répartit.
2. Des **auteurs** (9 Claude pour le dossier) écrivent chacun un domaine, dans un format contrôlé par script. Interdit de citer une source non ouverte comme vérifiée.
3. Des **juges** notent sans voir les verdicts, dans un ordre tiré au sort.
4. **Codex** joue le contre-expert : il relit, et ses critiques restent dans [les revues](../../_agents/REVIEWS/).
5. Deux cycles de relecture au maximum, pour éviter les boucles sans fin.

Les règles complètes sont dans le [protocole](../../_agents/PROTOCOL.md). Dans les textes, « l'humain » désigne le responsable du dépôt.

**Sources.** Journal, commits, et l'ancienne `DEV/Memoire_du_projet.md` (gardée dans `MEMOIRE/archives/`).
