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

## Variante d'Anderson (`Anderson.lean`)

Ticket T-05. Sources : S-003 (texte et annexe), S-030 (fig. 1, 3 et 5), S-033 (note 20). Le fichier importe `Ontologique.lean`, qui n'est pas modifié. `lakefile.toml` construit les deux par défaut.

Dans cette section, (1a) est P(¬φ) → ¬P(φ) et (1b) est ¬P(φ) → P(¬φ). L'astérisque marque les définitions d'Anderson : `x` est Dieu\* si ses propriétés nécessaires sont exactement les positives ; φ est une essence\* de `x` si elle entraîne exactement les propriétés nécessaires de `x`.

### Résultats

[PROUVÉ] Tous ces énoncés sont démontrés par Lean 4.37.1. La colonne de droite donne les champs employés par la preuve, lemmes compris. Elle ne dit pas qu'ils sont tous indispensables.

| Énoncé | Contenu | Hypothèses utilisées |
| :--- | :--- | :--- |
| `dieu_star_essence` | Être Dieu\* est une essence\* de tout être Dieu\* | Anderson `a2`, `a3`, `a4` |
| `dieu_star_necessaire` | □∃x G\*(x), domaine constant | Anderson, les cinq champs |
| `dieu_star_unique` | Au plus un être Dieu\* par monde | aucune, la définition 1\* suffit |
| `dieu_star_necessaire_var` | Dans chaque monde, un être Dieu\* existe dans ce monde | `AndersonVar`, les cinq champs |
| `anderson_sans_effondrement` | Deux mondes, un individu : les axiomes tiennent, un `p` vrai n'est pas nécessaire | aucune, modèle explicite |
| `modele_anderson` | Le modèle de S-003 : mêmes conclusions, domaine variable | aucune, modèle explicite |
| `anderson_1b_effondrement` | Anderson plus (1b) : p → □p | Anderson, les cinq champs, et (1b) |
| `anderson_var_1b_effondrement` | Même résultat, domaine variable | `AndersonVar`, les cinq champs, et (1b) |
| `sans_1b_monde_unique` | Scott sans (1b) : il y a au plus un monde | `ScottSans1b` `a1a`, `a2`, `a5` |
| `sans_1b_dieu_necessaire` | Scott sans (1b) : □∃x G(x) | `ScottSans1b` `a1a`, `a2`, `a3`, `a5` |
| `sans_1b_effondrement` | Scott sans (1b) : p → □p | `ScottSans1b` `a1a`, `a2`, `a5` |
| `sans_1b_strictement_plus_faible` | Un modèle de Scott sans (1b) où (1b) est faux et où G n'est pas une essence | aucune, modèle explicite |
| `mixte_sans_1b_dieu_necessaire` | Même théorème, quantificateurs mixtes d'Anderson (note 14), témoin existant | `ScottMixteSans1b` `a1a`, `a2`, `a3`, `a5` |
| `mixte_sans_1b_effondrement` | Même effondrement, quantificateurs mixtes | `ScottMixteSans1b` `a1a`, `a2`, `a5` |
| `kb_sans_1b_dieu_necessaire` | Même théorème, figure 3 de S-030 privée de A1b | `ScottKBSans1b` `sym`, `a1a`, `a2`, `a3`, `a5` |
| `kb_sans_1b_effondrement` | Même effondrement, même cadre | `ScottKBSans1b` `sym`, `a1a`, `a2`, `a5` |
| `kb_sans_1b_satisfiable` | Ces hypothèses ont un modèle où (1b) est faux | aucune, modèle explicite |
| `isolantes_suffisent` | Un domaine `D` qui contient les propriétés isolantes n'admet qu'un monde, sans (1b) | `ScottRSans1b` et la condition sur `D` |
| `restreint_1b_dieu_necessaire` | Propriétés limitées à un domaine `D`, avec (1b) : □∃x G(x) | `ScottRSans1b` et (1b) sur `D` |
| `restreint_sans_1b_contre_modele` | Il existe un `D` où, sans (1b), le théorème et l'effondrement sont faux | aucune, modèle explicite |
| `comprehension_complete` | Ce `D` contient toute propriété définissable dans le langage `Formule` | paramètres pris dans `D` |

### Retirer seulement (1b) à la version de Scott

**Dans ce plongement, le théorème et l'effondrement subsistent tous les deux.** [PROUVÉ] L'attente inverse était fausse ici.

- **Raison.** NE est positive, donc possédée par un `x` dans un monde `u`. La propriété « être `x` et être dans `u` » est une essence de `x` en `u`. Elle doit être instanciée dans tout monde. Il n'y a donc qu'un monde. Le possible, le vrai et le nécessaire y coïncident.
- **Ce que l'on perd.** Le théorème 2 de Scott (G est une essence) devient faux dans certains modèles. La preuve habituelle est bloquée, pas la conclusion.
- **De quoi cela dépend.** Il suffit que le domaine de propriétés contienne celles qui isolent un couple (individu, monde) (`isolantes_suffisent`). C'est le cas s'il contient toutes les fonctions `E → W → Prop`. L'accès universel n'est pas indispensable : la symétrie suffit (`kb_sans_1b_effondrement`).

**Avec un domaine de propriétés restreint, les deux peuvent tomber.** [PROUVÉ] Dans `restreint_sans_1b_contre_modele`, les mondes sont les suites de booléens. Le domaine réunit les propriétés qui ne regardent qu'un nombre fini de termes. Aucune n'isole un monde, donc aucun individu n'a d'essence, et NE est vraie partout sans rien imposer. Les axiomes de Scott sans (1b) tiennent, mais G n'est pas instanciée dans tous les mondes. Si l'on garde (1b), le théorème revient, pour tout domaine contenant G et NE et clos par négation.

`comprehension_complete` montre que ce domaine n'est pas arbitraire : il est clos par définition de propriétés, avec des paramètres du domaine. C'est la condition de Henkin, pour un langage avec □, les quantificateurs sur individus et propriétés, et le prédicat de positivité. Ce langage ne quantifie pas sur les ensembles de propriétés. Le modèle n'a qu'un individu.

Conséquence : l'effet de (1b) dépend de la sémantique du second ordre. Avec toutes les propriétés, (1b) n'est pas nécessaire au théorème de Scott. Avec un domaine de Henkin, son retrait peut faire perdre à la fois le théorème et l'effondrement.

### Confrontation avec les sources

- **S-003, note 9 : confirmée.** Anderson annonce que (1b), ajoutée à ses définitions, rend l'effondrement. C'est `anderson_1b_effondrement`.
- **S-003, p. 296-297 : pas de contradiction.** Anderson dit que son changement bloque le corollaire 2. Il ne dit pas que retirer (1b) suffit. Sa sémantique (note 14) admet toutes les fonctions des mondes vers les ensembles d'individus. L'argument de la propriété isolante s'y applique : avec les définitions de Scott, abandonner (1b) seul n'y évite pas l'effondrement (`mixte_sans_1b_effondrement`).
- **S-030, §5 : contredite sur un point.** Les auteurs écrivent que, sans A1b, l'existence nécessaire ne suivrait plus, et que les outils d'Isabelle/HOL peuvent le confirmer (« not shown here »). Avec les définitions des figures 1 et 3 et la logique KB, `kb_sans_1b_dieu_necessaire` démontre le contraire. Le fichier de leur test n'est pas montré : on ignore ce qu'ils ont testé. La preuve n'a pas été rejouée dans Isabelle. Les hypothèses employées ont un modèle (`kb_sans_1b_satisfiable`) : le résultat ne tient pas à une contradiction cachée. Leurs résultats sur la variante d'Anderson (fig. 5) ne sont pas en cause. La raison qu'ils donnent aux autres modifications (« therefore ») l'est, dans ce cadre.
- **S-030, fig. 5 : concordante.** Leur contre-modèle à l'effondrement a deux mondes et un individu, comme `anderson_sans_effondrement`.

### Le modèle d'Anderson, tel qu'écrit

[PROUVÉ] Il se vérifie sans correction. Deux mondes ; `a` existe dans les deux, `b` dans un seul ; le défaut Δ est « être `b` », dans les deux mondes ; φ est positive si sa négation entraîne Δ.

- Les propriétés positives sont celles que `a` possède dans les deux mondes (`positif_defaut_iff`).
- G\* et NE\* reviennent toutes deux à « être `a` » (`dieu_star_defaut_iff`, `existence_star_defaut_iff`). `b` n'a donc pas l'existence nécessaire\*.
- « Il existe au moins deux choses » est vrai dans le premier monde et faux dans le second.
- La clause ajoutée en annexe (φ n'entraîne pas Δ) ne change pas les propriétés positives (`positif_annexe_iff`), comme l'annonce la note 15.

### Écarts avec les sources

| Point | S-003 | S-030, fig. 5 | `Anderson.lean` |
| :--- | :--- | :--- | :--- |
| Témoin dans NE\* et dans la conclusion | actualiste (note 14) | actualiste | possibiliste dans `Anderson`, actualiste dans `AndersonVar` |
| Entraînement (axiome 2, essence\*) | possibiliste | actualiste | possibiliste |
| Axiome 3\* | P(G\*) | P(G\*), posé sous le nom T2 | P(G\*) |
| Accès | S5 | KB, puis S5 | universel |
| Propriétés | toutes les fonctions (note 14) | toutes les fonctions | toutes les fonctions, sauf section 7 du fichier |

- La version entièrement actualiste de la figure 5 n'est pas reprise pour la variante d'Anderson. Seule la figure 3 sans A1b l'est (`ScottKBSans1b`).
- Pour Anderson, l'accès universel tient lieu de S5. Le cas KB n'est pas démontré ici.
- (1b) est écrite ¬P(φ) → P(¬φ), comme chez Scott. Anderson écrit ¬P(¬φ) → P(φ). Les deux formes se déduisent l'une de l'autre en remplaçant φ par ¬φ, en logique classique.

### Ce que les modèles montrent, et ne montrent pas

- Ils montrent que les axiomes d'Anderson sont cohérents et qu'ils n'entraînent pas p → □p.
- Ils ne montrent pas que ces axiomes sont vrais. Dans le modèle, « positif » veut dire « possédé par `a` dans tous les mondes ». C'est un choix technique, sans contenu théologique.
- `dieu_star_necessaire` établit la **validité** d'une déduction. Ce n'est pas une preuve d'existence. [MÉTAPHYSIQUE] La vérité des axiomes reste hors de portée de Lean.
- Non démontré : le sort de la variante d'Anderson elle-même quand le domaine de propriétés est restreint.

### Sortie de `#print axioms`

Dans `lean4_skeleton`, `lake build` termine avec le code 0, sans avertissement. Sortie de `lake env lean Anderson.lean`, copiée telle quelle :

```text
'LogosAudit.instance_possible' depends on axioms: [propext, Classical.choice, Quot.sound]
'LogosAudit.dieu_star_essence' does not depend on any axioms
'LogosAudit.dieu_star_necessaire' depends on axioms: [propext, Classical.choice, Quot.sound]
'LogosAudit.dieu_star_unique' does not depend on any axioms
'LogosAudit.AndersonVar.constant' does not depend on any axioms
'LogosAudit.dieu_star_necessaire_var' depends on axioms: [propext, Classical.choice, Quot.sound]
'LogosAudit.anderson_sans_effondrement' does not depend on any axioms
'LogosAudit.positif_defaut_iff' depends on axioms: [propext, Classical.choice, Quot.sound]
'LogosAudit.positif_annexe_iff' depends on axioms: [propext, Classical.choice, Quot.sound]
'LogosAudit.dieu_star_defaut_iff' depends on axioms: [propext, Classical.choice, Quot.sound]
'LogosAudit.existence_star_defaut_iff' does not depend on any axioms
'LogosAudit.modele_anderson' depends on axioms: [propext, Classical.choice, Quot.sound]
'LogosAudit.propriete_positive_1b' depends on axioms: [propext, Classical.choice, Quot.sound]
'LogosAudit.anderson_1b_effondrement' depends on axioms: [propext, Classical.choice, Quot.sound]
'LogosAudit.anderson_var_1b_effondrement' depends on axioms: [propext, Classical.choice, Quot.sound]
'LogosAudit.Scott.sans_1b' does not depend on any axioms
'LogosAudit.essence_isolante' does not depend on any axioms
'LogosAudit.sans_1b_monde_unique' depends on axioms: [propext, Classical.choice, Quot.sound]
'LogosAudit.sans_1b_dieu_necessaire' depends on axioms: [propext, Classical.choice, Quot.sound]
'LogosAudit.sans_1b_effondrement' depends on axioms: [propext, Classical.choice, Quot.sound]
'LogosAudit.sans_1b_strictement_plus_faible' does not depend on any axioms
'LogosAudit.mixte_sans_1b_monde_unique' depends on axioms: [propext, Classical.choice, Quot.sound]
'LogosAudit.mixte_sans_1b_dieu_necessaire' depends on axioms: [propext, Classical.choice, Quot.sound]
'LogosAudit.mixte_sans_1b_effondrement' depends on axioms: [propext, Classical.choice, Quot.sound]
'LogosAudit.kb_dieu_positive' does not depend on any axioms
'LogosAudit.kb_instance_possible' depends on axioms: [propext, Classical.choice, Quot.sound]
'LogosAudit.kb_sans_1b_acces_trivial' depends on axioms: [propext, Classical.choice, Quot.sound]
'LogosAudit.kb_sans_1b_dieu_necessaire' depends on axioms: [propext, Classical.choice, Quot.sound]
'LogosAudit.kb_sans_1b_effondrement' depends on axioms: [propext, Classical.choice, Quot.sound]
'LogosAudit.kb_sans_1b_satisfiable' does not depend on any axioms
'LogosAudit.restreint_1b_dieu_necessaire' depends on axioms: [propext, Classical.choice, Quot.sound]
'LogosAudit.isolantes_suffisent' depends on axioms: [propext, Classical.choice, Quot.sound]
'LogosAudit.repere_fini' depends on axioms: [propext]
'LogosAudit.fini_sans_essence' depends on axioms: [propext]
'LogosAudit.dieu_repere' depends on axioms: [propext, Quot.sound]
'LogosAudit.restreint_sans_1b_contre_modele' depends on axioms: [propext, Quot.sound]
'LogosAudit.inverser_deux_fois' depends on axioms: [propext, Quot.sound]
'LogosAudit.transporter_fini' depends on axioms: [propext]
'LogosAudit.sens_transporter' depends on axioms: [propext, Quot.sound]
'LogosAudit.fini_comprehension' depends on axioms: [propext, Quot.sound]
'LogosAudit.sens_local' depends on axioms: [propext, Quot.sound]
'LogosAudit.borne_commune' does not depend on any axioms
'LogosAudit.comprehension_complete' depends on axioms: [propext, Quot.sound]
```

Aucune ligne ne contient `sorryAx`. Les trois axiomes cités sont ceux de la logique classique de Lean. Le modèle `anderson_sans_effondrement` n'en utilise aucun.
## Passé infini, et des parties au tout (`Passe_Infini.lean`)

Écrit le 2026-12-29 pour T-13, quand un verdict dépendait d'un pas de logique. Aucun `axiom`, `sorry` ni `native_decide`. Pas encore relu par CODEX.

| Théorème | Ce qu'il montre | Ce qu'il ne montre pas |
| :--- | :--- | :--- |
| `le_pas_ne_suit_pas` | `[PROUVÉ]` Un passé sans commencement où **chaque** instant est à un nombre fini de pas du présent est un modèle cohérent. « Pas de commencement » n'entraîne pas « une distance infinie à traverser » (P-052) | Que le passé réel est infini |
| `compte_a_rebours`, `compte_decale` | `[PROUVÉ]` Un compte à rebours sans début peut dire chaque nombre et finir en 0. Le même compte décalé d'un jour est aussi cohérent | Pourquoi il finirait aujourd'hui : la logique laisse l'énigme entière |
| `valide_si_premier_pas` | `[PROUVÉ]` Avec la prémisse « toute suite de pas a un premier pas », un passé sans commencement est impossible | Que cette prémisse est vraie : c'est ce qu'il fallait établir |
| `pas_de_passage` | `[PROUVÉ]` « Chaque chose aurait pu ne pas exister » n'entraîne pas « il aurait pu ne rien y avoir » (P-008, P-010) | Que l'univers est nécessaire |
| `passage_si_absences_se_cumulent` | `[PROUVÉ]` Le passage devient valide, pour toute liste finie de choses, si deux absences possibles sont possibles ensemble | Que cette condition est remplie dans le monde réel |

`[MÉTAPHYSIQUE]` Ces résultats disent quelles prémisses il manque. Ils ne tranchent ni le commencement du monde, ni sa cause.


## Le caillou « divin » (`Caillou.lean`)

Écrit le 2026-12-31 pour T-19, parce que le verdict de P-003 dépendait de ce pas. Aucun `axiom`, `sorry` ni `native_decide` ; `#print axioms` ne cite aucun axiome, pas même ceux de la logique classique. Pas encore relu par CODEX.

| Théorème | Ce qu'il montre | Ce qu'il ne montre pas |
| :--- | :--- | :--- |
| `caillou_scott`, `caillou_scott_divin` | `[PROUVÉ]` Quel que soit l'objet choisi, on peut appeler « positives » des propriétés de façon que les cinq règles de Gödel et Scott soient respectées, et que l'être « divin » soit cet objet, et lui seul | Que la preuve de Gödel est fausse : elle est valide |
| `caillou_anderson`, `caillou_anderson_divin` | `[PROUVÉ]` Même résultat pour les règles d'Anderson, avec autant de mondes possibles que l'on veut | Que personne ne peut ajouter une règle qui fixe le sens de « positif » |
| `caillou_sans_effondrement` | `[PROUVÉ]` Dans ce modèle d'Anderson, un fait peut rester contingent | Qu'un tel monde est le nôtre |

`[MÉTAPHYSIQUE]` Ces règles ne disent donc pas ce qu'est une perfection. La bonté, le savoir et la puissance doivent être ajoutés, puis défendus.

## Un seul monde de mal inutile (`Mal_Possible.lean`)

Écrit le 2026-12-31 pour T-19, pour l'argument de Guleserian (O-215). Aucun `axiom`, `sorry` ni `native_decide` ; `#print axioms` ne cite aucun axiome. Pas encore relu par CODEX.

| Théorème | Ce qu'il montre | Ce qu'il ne montre pas |
| :--- | :--- | :--- |
| `mal_possible_exclut_dieu` | `[PROUVÉ]` Si un Dieu nécessaire et parfait ne laisse exister aucun mal inutile, un seul monde possible avec ce mal suffit pour que ce Dieu n'existe nulle part | Qu'un tel monde est vraiment possible |
| `dieu_possible_exclut_mal` | `[PROUVÉ]` Le même raisonnement se retourne : un seul monde avec ce Dieu suffit pour que ce mal soit impossible partout | Que ce Dieu est vraiment possible |
| `pas_les_deux`, `chacune_seule_est_coherente` | `[PROUVÉ]` Les deux possibilités s'excluent, et chacune, prise seule, est cohérente | Laquelle choisir : la logique ne tranche pas |
| `sans_necessite_rien_ne_suit` | `[PROUVÉ]` Si Dieu n'est pas nécessaire, l'argument ne conclut rien | |

`[MÉTAPHYSIQUE]` « Je peux le concevoir, donc c'est possible » ne peut pas servir pour les deux camps à la fois (O-215, P-002).

## Une explication seulement possible (`Explication_Possible.lean`)

Écrit le 2026-12-31 pour T-19, pour l'argument de Gale et Pruss (P-088). Aucun `axiom`, `sorry` ni `native_decide`. Seul `faible_entraine_fort` utilise la logique classique de Lean. Pas encore relu par CODEX.

| Théorème | Ce qu'il montre | Ce qu'il ne montre pas |
| :--- | :--- | :--- |
| `un_fait_brut_suffit` | `[PROUVÉ]` Si expliquer deux faits ensemble, c'est expliquer chacun, un seul fait sans explication contredit « pour chaque fait, une explication est possible » | Qu'il existe un tel fait |
| `faible_entraine_fort`, `fort_entraine_faible` | `[PROUVÉ]` Le principe « modeste » et le principe fort « tout fait a une explication » disent la même chose | Lequel accepter : le résultat se lit dans les deux sens |
| `deux_modeles` | `[PROUVÉ]` L'hypothèse sur l'explication est compatible avec le principe comme avec son contraire | |
