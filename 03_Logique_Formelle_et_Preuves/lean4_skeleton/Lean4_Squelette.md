---
titre: "Squelette Lean 4 de la preuve ontologique"
domaine: "logique-formelle"
statut_epistemique: "methodologie"
auteur_initial: "claude"
verifie_par: "aucun"
confiance: "faible"
derniere_maj: "2026-12-28"
tags: [lean4, logique-modale, godel, audit-codex]
---

# Squelette Lean 4

Contexte : [[Preuve_Ontologique_Godel]], [[Defi_Reduction_Simple]], [[00_INDEX]].

## Contenu de `Ontologique.lean`

- Plongement de la logique modale S5 (relation d'accès universelle) dans Lean 4, sans Mathlib.
- Domaine d'individus constant (quantification possibiliste).
- Axiomes de Scott rassemblés dans une structure `Scott P`, et non déclarés en `axiom` : aucune hypothèse n'est ajoutée à l'environnement global.
- Variante de Gödel 1970 (`Godel1970 P`), avec sa définition d'essence sans la clause « x possède φ ».

## État

| Énoncé | État |
| :--- | :--- |
| `un_plus_un` | démontré |
| `positive_possible`, `dieu_possible`, `dieu_essence`, `dieu_necessaire` | `sorry` |
| `effondrement_modal` | `sorry` |
| `godel1970_incoherent` | `sorry` |

La compilation vérifie le typage des énoncés, pas leur vérité. La fidélité des définitions aux sources primaires reste à auditer (`S-001`, `S-004`, `S-005`).

## Validité et plausibilité

Prouver `dieu_necessaire` établirait une **validité** : les axiomes entraînent la conclusion. Cela ne dit rien de la **plausibilité** des axiomes, qui se discute hors de Lean.

## Vérification

```sh
lake build
```
