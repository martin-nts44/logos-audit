---
titre: "Défi de la réduction simple"
domaine: "logique-formelle"
statut_epistemique: "debattu"
auteur_initial: "claude"
verifie_par: "aucun"
confiance: "elevee"
derniere_maj: "2026-12-28"
tags: [recherche, logique-formelle, lean4, existence, axiomes]
---

# Défi de la réduction simple

**Question directrice :** Quelle différence entre une vérité relative à des axiomes (1 + 1 = 2) et une affirmation d'existence réelle ?

**Réponse courte :** `1 + 1 = 2` se démontre dès qu'on a fixé une structure. « Un être de telle sorte existe » ne se démontre que si l'existence est déjà contenue dans les hypothèses. Ramener la seconde affirmation à la première demande de prouver ces hypothèses, et c'est là que tout le désaccord se trouve.

## Vérité dans un système : exemple vérifiable en Lean

`[PROUVÉ]` Tous les énoncés ci-dessous sont acceptés par Lean 4.37.1. Le premier figure aussi dans le projet du coffre, voir [[Lean4_Squelette]].

```lean
-- 1. Vrai dans les naturels, par calcul.
theorem un_plus_un : (1 : Nat) + 1 = 2 := rfl

-- 2. Mêmes symboles, autre structure : arithmétique modulo 2.
theorem un_plus_un_mod_2 : (1 : Fin 2) + 1 = 0 := rfl
```

Le second exemple ne contredit pas le premier. Il montre que `1 + 1 = 2` est vrai *des entiers naturels*, tels que définis, et non d'un symbole « 1 » pris hors contexte. *Principia Mathematica* (Whitehead et Russell) a de même établi `1 + 1 = 2` à l'intérieur d'un système explicite, après de longs préliminaires (S-036).

`#print axioms` indique ce qu'une preuve suppose. `un_plus_un` ne dépend d'aucun axiome. La documentation de Lean avertit qu'une preuve appuyée sur un axiome ne vaut que si cet axiome est vrai et cohérent avec les autres, et que Lean ne peut pas contrôler cette cohérence (S-035).

`[DÉBATTU]` Savoir si les nombres « existent » indépendamment de nous est une question ouverte en philosophie des mathématiques (platonisme, structuralisme, nominalisme, S-044). Elle n'a pas besoin d'être tranchée pour que `1 + 1 = 2` soit démontré.

## Existence réelle : ce qu'il faudrait en plus

```lean
-- 3. Une conclusion d'existence, si on la met dans les hypothèses.
theorem dragon {E : Type} (Dragon : E → Prop) (h : ∃ x, Dragon x) :
    ∃ x, Dragon x := h

-- 4. La logique seule ne décide pas : un modèle avec, un modèle sans.
theorem modele_avec : ∃ (E : Type) (D : E → Prop), ∃ x, D x :=
  ⟨Unit, fun _ => True, (), trivial⟩
theorem modele_sans : ∃ (E : Type) (D : E → Prop), ¬ ∃ x, D x :=
  ⟨Unit, fun _ => False, fun ⟨_, h⟩ => h⟩
```

`[PROUVÉ]` Le théorème `dragon` est valide et n'apprend rien sur les dragons. Les deux derniers montrent que, pour un prédicat quelconque, l'existence n'est ni un théorème de logique ni une contradiction.

Pour passer à une existence réelle, il faut donc un apport extérieur :

| Type d'existence | Ce qui la justifie |
| :--- | :--- |
| Dans une structure mathématique | Construction ou démonstration depuis les axiomes |
| D'un objet empirique | Observation, mesure, trace, avec une marge d'erreur |
| D'un être nécessaire et non observable | Un argument dont les prémisses doivent être défendues. Aucune mesure ne les établit : `[MÉTAPHYSIQUE]` |

`[DÉBATTU]` S'y ajoute une question préalable : l'existence est-elle une propriété des individus ? Hume, Kant, Frege et Russell l'ont contesté ; d'autres philosophes l'admettent (S-029). Un argument qui traite l'existence nécessaire comme une propriété prend position dans ce débat.

## Le même test appliqué à un argument modal

L'argument modal courant a deux prémisses : (i) il est possible que Dieu existe ; (ii) nécessairement, s'il existe, il existe nécessairement. En logique S5, la conclusion suit (S-024).

```lean
-- 5. Accès universel (S5) : « possiblement nécessaire » entraîne « vrai »...
theorem possible_necessaire {W : Type} (p : W → Prop)
    (h : ∃ _ : W, ∀ v, p v) : ∀ w, p w := h.elim fun _ hv => hv
-- 6. ... et « possiblement non nécessaire » entraîne « non nécessaire ».
theorem possible_non_necessaire {W : Type} (p : W → Prop)
    (h : ∃ _ : W, ¬ ∀ v, p v) : ¬ ∀ v, p v := h.elim fun _ hv => hv
```

`[PROUVÉ]` Les deux déductions sont valides, sans axiome. La seconde sert à l'argument inverse : « il est possible que Dieu n'existe pas », joint à (ii), donne « nécessairement, Dieu n'existe pas ».

`[DÉBATTU]` C'est le **problème de symétrie**. L'encyclopédie de Stanford le présente comme peut-être l'objection la plus importante à cet argument (S-024). La logique ne départage pas les deux prémisses de possibilité : il faut une raison extérieure d'en préférer une. Des défenseurs de l'argument proposent de telles raisons, et leur succès est discuté.

L'argument de Gödel cherche à éviter ce point en *démontrant* la possibilité à partir d'axiomes sur les propriétés positives. Le désaccord se déplace alors vers ces axiomes. Voir [[Preuve_Ontologique_Godel]].

## Verdict du défi

| Critère | `1 + 1 = 2` | Conclusion de l'argument ontologique |
| :--- | :--- | :--- |
| Déduction vérifiable par machine | oui | oui, pour certaines variantes (S-005) |
| Hypothèses acceptées par toutes les parties | oui, une fois les entiers définis | non |
| Énoncé inverse démontrable par une voie symétrique | non | oui, pour l'argument modal simple |
| Porte sur le réel hors du système | non, pas à lui seul | c'est la question posée |

La réduction échoue : les deux énoncés partagent la *forme* d'un théorème, pas la source de leur justification.

## Ce qui ne peut pas être conclu

- Que Dieu n'existe pas. L'échec d'une réduction ne réfute pas la conclusion.
- Que l'argument ontologique soit dépourvu d'intérêt. Il précise ce que ses défenseurs doivent admettre.
- Que toute croyance doive être démontrable comme un énoncé d'arithmétique. Presque aucune affirmation empirique ne l'est.

## Sources

S-005, S-024, S-029, S-035, S-036, S-044 : voir [[04_Sources_et_References]].

## Liens du coffre
- [[00_INDEX]]
- [[Preuve_Ontologique_Godel]]
- [[Lean4_Squelette]]
- [[Ce_qui_est_non_prouve]]
- [[04_Sources_et_References]]
