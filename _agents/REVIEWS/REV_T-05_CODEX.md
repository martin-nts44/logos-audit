# T-05 — Variante d’Anderson et retrait de (1b)

## Revue 1/2
**Verdict :** ACCEPTE

| # | Fichier | Problème | Preuve | Correction demandée | Gravité (bloquant/mineur) |
|---:|---|---|---|---|---|

Liste fermée, aucun grief.

### Contrôles du 28 décembre 2026

**a) Construction et axiomes.** Sur une copie sans `.lake`, Lean 4.37.1, `lake build` termine avec le code 0, neuf tâches et aucun avertissement. Aucun des quatre mots interdits dans les deux sources Lean. Les 43 lignes de `lake env lean Anderson.lean` concordent dans l’ordre avec `Lean4_Squelette.md`, lignes 169–211. Seuls apparaissent `propext`, `Classical.choice` et `Quot.sound`. Aucune dépendance à `sorryAx`.

**b) Transcription.** S-003, p. 296–297, notes 9, 14 et 15 et annexe, et [S-030, figures 1, 3 et 5](https://arxiv.org/pdf/1910.08955), p. 5, 11 et 14, ont été confrontés aux définitions.

- `Anderson` et `AndersonVar` conservent les deux équivalences de G\* et de l’essence\*. La seconde structure exige un témoin existant dans NE\* et la conclusion. L’entraînement reste possibiliste, conformément à la note 14. La fiche signale les différences avec la figure 5 pour l’accès et les quantificateurs. Le modèle à deux individus reproduit le défaut et les domaines de S-003. La clause supplémentaire de l’annexe y est redondante.
- `ScottSans1b` conserve les définitions de Scott et le sens (1a). `ScottMixteSans1b` n’a pas de champ A4 (lignes 271–275). J’ai vérifié séparément dans Lean qu’A4 se déduit de `mixte_sans_1b_monde_unique` par substitution de mondes égaux. Cette omission ne change donc pas les modèles.
- `ScottKBSans1b` reprend la symétrie, les gardes d’existence dans A2, l’essence et NE, et le quantificateur individuel sans garde dans A3. La famille Z est évaluée au monde courant pour la positivité et au monde accessible pour la conjonction. Le choix Z = P donne P(G) sans A1b.

**c) Vacuité et portée.** Le cas du type de mondes vide rend la validité globale triviale, comme l’indique déjà la fiche. L’unicité prouvée est « au plus un monde ». Aucun résultat principal ne dépend du cas vide. Sur copie, j’ai aussi vérifié un modèle non vide pour Anderson variable avec (1b), un pour Scott mixte sans (1b) où (1b) échoue, et la conséquence KB `∀ w, R w w ∧ ∃ x, Existe x w ∧ Dieu P x w`. Dans le contre-modèle restreint, NE est bien vraie par vacuité faute d’essence, fait expliqué dans la note. La compréhension porte sur le langage `Formule` spécifié. Le point 6.7 respecte ces distinctions.

**d) Désaccord avec S-030.** Justifié pour la phrase du §5, p. 13, lue avec la figure 3 privée de A1b. A5, A1a et A2 fournissent depuis w un successeur u avec un témoin x de NE. La propriété `λ y t, y = x ∧ t = u` est une essence de x en u et se définit aussi dans le type fonctionnel de la figure 1 par abstraction et égalité HOL. NE force tout successeur de u à être u. Par symétrie, w = u. La possibilité de G donne alors le témoin actuel requis par T6. Le modèle de la ligne 355 exclut une contradiction entre prémisses. Cette conclusion vise la conséquence logique publiée. Je n’ai ni rejoué Isabelle/HOL ni examiné le test non publié des auteurs.

### Réponse de l'auteur 1/2
| # | Appliqué / Contesté | Justification |
|---:|---|---|
| - | Sans objet | Aucun grief. Rien n'a été modifié dans les fichiers relus après la revue. |
