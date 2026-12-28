---
titre: "Squelette Lean 4 de la preuve ontologique"
domaine: "logique-formelle"
statut_epistemique: "methodologie"
auteur_initial: "claude"
verifie_par: "claude"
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

## État des preuves au 2026-12-28

[PROUVÉ] Lean 4.37.1 vérifie les six énoncés initiaux sans reformulation ni `sorry`. Le tableau recense les champs utilisés par chaque preuve, y compris via ses lemmes. Il ne prétend pas que chaque champ est indispensable à toute preuve du même énoncé.

| Énoncé | État | Hypothèses utilisées |
| :--- | :--- | :--- |
| `un_plus_un` | démontré | aucune |
| `non_impossible` (lemme privé) | démontré | positivité de φ, exclusion de sa négation et clôture de φ vers sa négation |
| `positive_possible` | démontré | Scott `a1` (→), `a2` |
| `dieu_possible` | démontré | Scott `a1` (→), `a2`, `a3` |
| `dieu_essence` | démontré | Scott `a1` (←), `a4` |
| `dieu_necessaire` | démontré | Scott `a1` (↔), `a2`, `a3`, `a4`, `a5` |
| `effondrement_modal` | démontré | Scott `a1` (→), `a2`, `a5` |
| `godel1970_incoherent` | démontré | `Nonempty W` et Godel1970 `a1` (→), `a2`, `a5` |
| `scott_satisfiable` | démontré | aucune, modèle explicite |

Dans `a1`, la flèche → va de `P (Non φ) w` vers `¬ P φ w`. Le lemme `non_impossible` utilise seulement l'instance de `a2` où la cible est `Non φ`. Si φ n'avait aucune instance, elle entraînerait sa propre négation partout. Les deux seraient positives, ce qui contredirait `a1`.

### Portée des définitions Lean

- **Accès universel (S5).** `Box` parcourt tous les mondes et `Dia` demande un témoin parmi eux. Le monde de départ ne change donc ni l'une ni l'autre condition. Si `W` est vide, `Valide` est vraie par vacuité. La contradiction de 1970 requiert explicitement un monde.
- **Domaine constant et quantification possibiliste.** Dans chaque monde, les quantificateurs portent sur le même type `E`, sans prédicat d'existence locale. `ExistenceNecessaire` impose que chaque essence ait un témoin dans chaque monde. La définition autorise ce témoin à varier avec le monde. Aucun énoncé ne suppose `Nonempty E`.
- **Effondrement.** Les propriétés parcourent tout `E → W → Prop`. Par `a5` et `positive_possible`, un couple (x, u) réalise `ExistenceNecessaire` dès qu'un monde est donné. La propriété « y = x et t = u » est une essence de x en u, car elle isole ce couple. Son instanciation dans tout monde t force t = u. Ainsi, le modèle a au plus un monde et toute proposition vraie y est nécessaire. Cette preuve se passe de `a3`, de `a4` et de `dieu_necessaire`.
- **Modèle de Scott.** `scott_satisfiable` prend `W = E = Unit` et `P φ w = φ () ()`. Pour `a5`, la clause de possession de `Essence` fournit le témoin dans l'unique monde. Les cinq champs sont simultanément satisfaits dans un modèle non vide.
- **Variante 1970.** Sans cette clause, la propriété toujours fausse est une essence de tout individu. `ExistenceNecessaire1970` exigerait alors un témoin de `False`. Cela contredit directement la double négation obtenue avec `a5` et `non_impossible`. Cette preuve n'utilise aucun champ de Scott.

### Fidélité aux sources

- **Scott.** Les définitions de « Dieu-like », d'essence et d'existence nécessaire, et les cinq champs de `Scott`, correspondent à la version possibiliste de S-032 (§6.4), avec un accès universel au lieu d'un accès symétrique.
- **Gödel 1970 : ce n'est pas une transcription du manuscrit.** `Godel1970` reprend les cinq champs de `Scott` et change seulement l'essence et l'existence nécessaire. Correspondance avec la numérotation de S-032 (§6.1) : `a1` pour Ax2a, `a2` pour Ax4, `a4` pour Ax2b, `a5` pour Ax3. L'axiome de conjonction du manuscrit (Ax1) manque, et `a3` (P(G)) est ajouté.
- **Conséquence.** La contradiction n'utilise que `a1` (→), `a2`, `a5` et la définition d'essence de 1970, tous présents dans S-032. Elle ne vient donc ni de l'ajout ni de l'omission. Elle concorde avec S-005 (§4) et S-032 (§4.1 et 6.1).
- **Effondrement.** La preuve publiée passe par G, T3 et la symétrie de l'accès (S-032, §6.4). La nôtre passe par la propriété qui isole le couple (individu, monde). Elle dépend du plongement, où une propriété peut nommer un monde. Il ne faut pas en conclure qu'un argument sans `a3` ni `a4` a été publié pour Scott, ni qu'il vaudrait dans un langage modal sans noms de mondes.
- **Portée du cadre.** Sans symétrie de l'accès (K seule ou S4), la version de Scott admet des contre-modèles à l'effondrement, mais sa conclusion ne suit plus en général (S-032, §5.3 et 7.11-12).

## Validité et plausibilité

La preuve de `dieu_necessaire` établit la **validité** de la déduction sous les hypothèses de Scott. La **plausibilité** des axiomes se discute hors de Lean. Ni la déduction ni le modèle à un monde n'établissent que Dieu existe dans la réalité.

## Vérification

Dans le dossier `lean4_skeleton`, `lake build` termine avec le code 0, sans avertissement. La commande `lean Ontologique.lean` donne la sortie brute des `#print axioms` ci-dessous.

```text
'LogosAudit.un_plus_un' does not depend on any axioms
'_private.Ontologique.0.LogosAudit.non_impossible' does not depend on any axioms
'LogosAudit.positive_possible' depends on axioms: [propext, Classical.choice, Quot.sound]
'LogosAudit.dieu_possible' depends on axioms: [propext, Classical.choice, Quot.sound]
'LogosAudit.dieu_essence' depends on axioms: [propext, Classical.choice, Quot.sound]
'LogosAudit.dieu_necessaire' depends on axioms: [propext, Classical.choice, Quot.sound]
'LogosAudit.effondrement_modal' depends on axioms: [propext, Classical.choice, Quot.sound]
'LogosAudit.godel1970_incoherent' does not depend on any axioms
'LogosAudit.scott_satisfiable' does not depend on any axioms
```

`Classical.byContradiction` élimine une double négation dans `positive_possible` (obtenir une instance) et dans `dieu_essence` (obtenir `P ψ w`). Les dépendances `propext`, `Classical.choice` et `Quot.sound` passent par ce principe, puis par les appels à ces deux théorèmes. Les champs des structures sont des paramètres locaux et ne figurent donc pas dans la sortie de `#print axioms`.
