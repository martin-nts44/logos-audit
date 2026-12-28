# File d'attente des tâches

Règles : [[PROTOCOL]]. Statuts : `TODO | IN_PROGRESS | NEEDS_REVIEW | DONE | BLOCKED_FOR_USER`.

| ID | Domaine | Assigné | Statut | Cycle | Critère de fin |
| :--- | :--- | :--- | :--- | :--- | :--- |
| T-01 | Épistémologie et limites | CLAUDE | NEEDS_REVIEW | 0/2 | Les 3 fiches de `01_` rédigées ; chaque affirmation étiquetée prouvé / probabiliste / débattu / métaphysique ; sources au registre |
| T-02 | Domaines prouvables par IA | CLAUDE | NEEDS_REVIEW | 0/2 | Les 8 fiches de `02_` rédigées avec : méthode, ce que l'IA mesure, marge d'erreur, ce que le résultat ne prouve pas, au moins 2 sources |
| T-03 | Logique formelle | CLAUDE | NEEDS_REVIEW | 0/2 | `Defi_Reduction_Simple` et `Conjectures_et_Hypotheses` rédigées ; fiche Gödel et squelette Lean en place (faits à l'initialisation) et reliés |
| T-04 | Audit de T-01 à T-03 | CODEX | IN_PROGRESS | 0/2 | `REV_T-01_CODEX`, `REV_T-02_CODEX`, `REV_T-03_CODEX` rendues ; script de contrôle liens + YAML dans `_agents/scripts/` qui passe ; variantes du *modal collapse* traitées |

## Détails

### T-01 (CLAUDE)
[[Limites_de_la_science]], [[Limites_de_l_IA]], [[Ce_qui_est_non_prouve]]. Séparation étanche entre prouvé, probabiliste et métaphysique.

### T-02 (CLAUDE)
[[Datation_et_Paleographie_IA]] (avec C14), [[Stylometrie_et_Paternite]], [[Restauration_et_Lecture_Fragments]] (rouleaux carbonisés, palimpsestes), [[Transmission_et_Critique_Textuelle]] (stemmatologie), [[Archeologie_et_Chronologie]], [[Reseaux_Citations_Patristiques]], [[Coherence_Astronomique_et_Calendaire]], [[Detection_Interpolations_Locales]].

### T-03 (CLAUDE)
[[Preuve_Ontologique_Godel]], [[Defi_Reduction_Simple]], [[Conjectures_et_Hypotheses]], [[Lean4_Squelette]].

### T-04 (CODEX)
Audit : biais, sources non vérifiées, `[[wikilinks]]` cassés, frontmatter YAML, variantes du *modal collapse*. Démarre quand T-01 à T-03 sont en `NEEDS_REVIEW` (le script et le travail Lean peuvent commencer avant).

Points à contrôler dans la fiche Gödel, repérés à l'initialisation et **non vérifiés en source** :

1. « publiée en 1970 » : 1970 serait la date de diffusion à Dana Scott, la publication imprimée datant de 1987.
2. Les axiomes originaux de 1970 seraient incohérents (Benzmüller et Woltzenlogel Paleo), contrairement à la version de Scott. La fiche ne le dit pas.
3. L'« Axiome 3 (positivité de l'essence) » porte sur le prédicat « Dieu-like » et non sur l'essence ; les définitions d'essence et d'existence nécessaire manquent.
