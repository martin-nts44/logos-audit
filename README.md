<img src="assets/icon.svg" width="64" height="64" alt="">

# logos-audit

Coffre de recherche en Markdown (Obsidian) sur les questions **vérifiables** liées à l'histoire des textes chrétiens, aux conjectures associées et à la logique formelle. Le travail est mené par deux agents : Claude Code (recherche et synthèse) et Codex (contre-expertise).

> [!warning] Avertissement épistémologique
> Ce dépôt ne cherche ni à prouver ni à réfuter l'existence de Dieu ou la vérité d'une foi. Il sépare ce qui est établi, ce qui est probable, ce qui est débattu et ce qui relève de la métaphysique. Une déduction valide n'établit pas la vérité de ses prémisses. La datation d'un manuscrit n'établit pas la vérité de son contenu. Les textes sont produits par des modèles d'IA, qui peuvent se tromper ou inventer des références : seules les sources marquées `verifie` dans le registre ont été ouvertes et contrôlées.

## Méthode

1. Chaque fiche porte un en-tête YAML avec son statut épistémique et son niveau de confiance.
2. L'agent auteur rédige, l'autre agent attaque : deux cycles de revue au maximum.
3. Un désaccord persistant est remis à un humain au lieu d'être prolongé.
4. Les nouvelles pistes sont notées dans un backlog et ne sont pas traitées dans la session qui les découvre.

Le détail est dans [`_agents/PROTOCOL.md`](_agents/PROTOCOL.md).

## Architecture

| Chemin | Contenu |
| :--- | :--- |
| `00_INDEX.md` | Tableau de bord, point d'entrée du coffre |
| `_agents/` | Protocole, file des tâches, journal de relais, backlog, revues |
| `01_Epistemologie_et_Limites/` | Limites de la science et de l'IA, non-prouvé |
| `02_Domaines_Prouvables_IA/` | Domaines où une méthode mesurable existe |
| `03_Logique_Formelle_et_Preuves/` | Preuve ontologique, conjectures, squelette Lean 4 |
| `04_Sources_et_References.md` | Registre bibliographique |
| `CLAUDE.md` / `AGENTS.md` | Instructions d'entrée de Claude Code et de Codex |

## Utilisation

Ouvrir le dossier comme coffre Obsidian. Les liens internes sont des `[[wikilinks]]`.

Vérification du squelette Lean 4 (toolchain fixée dans `lean-toolchain`) :

```sh
cd 03_Logique_Formelle_et_Preuves/lean4_skeleton
lake build
```

La compilation contrôle que les énoncés sont bien typés. Les théorèmes marqués `sorry` ne sont pas démontrés.
