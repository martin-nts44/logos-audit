---
id: Fichiers_et_commandes
titre: "Fichiers, commandes et détails techniques"
etat: prouve
etiquettes: technique, scripts, commandes, corpus, fichiers
date: 2026-12-29
---

## Détails techniques utiles

- **Débat (T-12).** `data/debat/` contient tout ; `debat.mjs verifier` contrôle, `debat.mjs fiches` réécrit les pages. `lire.mjs <adresse> [motif]` ouvre une page, un PDF ou une API en texte brut. Ne pas réécrire `a_juger_*.json` : c'est ce que les juges ont lu.
- **Corpus (T-10).** `data/raw/` (340 Mo) n'est pas dans Git. Pour le refaire : `node _agents/scripts/corpus/bible.mjs telecharger`, puis `coran_qumran.mjs`, `anciens.mjs`, `inde.mjs`, et `sous_titres.mjs` pour les vidéos (il faut `uv`, qui lance l'outil libre yt-dlp). `corpus.mjs empreintes` dit si un fichier a changé, `corpus.mjs verifier` contrôle les fiches, `corpus.mjs fiches` réécrit les pages.
- `data/videos/` garde l'avis du premier lecteur, `data/tri.json` l'avis du second, la décision et le regroupement des doublons. C'est `tri.json` qui fait foi.
- `data/traductions/` contient la traduction A avec l'analyse de chaque mot, `data/traductions_controle.json` la traduction B et la comparaison, `data/affirmations/` les 18 chaînes de sources, `data/propositions.json` les corrections **non appliquées**.
- `dossier.mjs fiches` ajoute aux entrées des lignes « Entendu dans », « Textes traduits » et « Affirmations remontées ». Elles viennent de `data/` : le texte jugé ne change pas.
- **Session 2 (T-19).** `revisions.mjs` : `file2` (ce qui reste à reprendre), `resolus` (compte par camp), `cartes <fichier>` (arguments ouverts), et les seconds passages à partir de R-12, avec un champ `neuf` obligatoire. `integrer_lot.mjs <lot> <controles>` applique les corrections du vérificateur et ajoute le lot. Consignes : `data/revisions/consigne_*.md`.
- Firecrawl et Composio sont facturés : non utilisés, à la demande du responsable.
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

**Sources.** Scripts de `_agents/scripts/`, ancienne `DEV/Memoire_du_projet.md`.
