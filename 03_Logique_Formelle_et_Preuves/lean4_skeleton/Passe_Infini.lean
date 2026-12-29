/-
  Passé infini et passage des parties au tout (T-13, étape A4).

  Ce fichier vérifie deux pas de logique, et rien d'autre. Il ne dit pas si le passé
  a eu un commencement, ni si l'univers a une cause.

  1. P-052 : « un passé sans commencement obligerait à traverser une distance infinie ».
  2. P-008, P-010 (proposition R-42) : « chaque partie est contingente, donc le tout l'est ».
-/

namespace PasseInfini

/-- Une histoire faite de pas : chaque instant a un instant d'avant et un instant d'après.
    `Int` en est l'exemple : 0 est le présent, les nombres négatifs sont le passé. -/
def sansCommencement : Prop := ∀ n : Int, ∃ m : Int, m < n

/-- Tout instant passé est à un nombre fini de pas du présent. -/
def distancesFinies : Prop := ∀ n : Int, n ≤ 0 → ∃ k : Nat, n + k = 0

/-- Un passé sans commencement existe comme modèle. -/
theorem sans_commencement : sansCommencement := fun n => ⟨n - 1, by omega⟩

/-- Dans ce même modèle, aucune distance à parcourir n'est infinie. -/
theorem distances_finies : distancesFinies := fun n h => ⟨n.natAbs, by omega⟩

/-- Les deux vont donc ensemble : de « pas de commencement » on ne peut pas déduire
    « il existe un instant passé infiniment loin ». C'est le pas que P-052 demande. -/
theorem le_pas_ne_suit_pas :
    sansCommencement ∧ ¬ ∃ n : Int, n ≤ 0 ∧ ∀ k : Nat, n + k ≠ 0 := by
  refine ⟨sans_commencement, ?_⟩
  rintro ⟨n, h, loin⟩
  obtain ⟨k, hk⟩ := distances_finies n h
  exact loin k hk

/-- Le compte à rebours sans début : à l'instant `n ≤ 0`, on dit le nombre `-n`.
    Chaque nombre entier est dit une fois, à un instant précis, et le compte finit en 0. -/
theorem compte_a_rebours : ∀ m : Nat, ∃ n : Int, n ≤ 0 ∧ -n = m ∧ ∀ n' : Int, -n' = m → n' = n :=
  fun m => ⟨-(m : Int), by omega, by omega, fun _ _ => by omega⟩

/-- L'énigme « pourquoi finir aujourd'hui et pas hier ? » reste entière : le compte décalé d'un
    jour est tout aussi cohérent. La logique ne choisit pas entre les deux. -/
theorem compte_decale (d : Int) : ∀ m : Nat, ∃ n : Int, n ≤ d ∧ d - n = m :=
  fun m => ⟨d - m, by omega, by omega⟩

/-- Ce qui rendrait l'argument valide : ajouter que toute histoire faite pas à pas a un premier pas.
    Un premier instant contredit alors aussitôt l'absence de commencement. -/
theorem valide_si_premier_pas (premier : ∃ d : Int, ∀ n : Int, d ≤ n) : ¬ sansCommencement := by
  intro h
  obtain ⟨d, hd⟩ := premier
  obtain ⟨m, hm⟩ := h d
  have := hd m
  omega

/-- Et depuis un départ `d`, seul un nombre fini de pas a été fait : c'est vrai, mais cela
    suppose le départ. -/
theorem depuis_un_depart (d : Int) (h : d ≤ 0) : ∃ k : Nat, d + k = 0 := distances_finies d h

end PasseInfini

namespace PartiesEtTout

/-- Deux mondes possibles, deux choses. -/
inductive Monde | m₁ | m₂
inductive Chose | a | b
open Monde Chose

/-- `a` n'existe que dans le premier monde, `b` que dans le second. -/
def existe : Chose → Monde → Prop
  | a, m₁ => True
  | b, m₂ => True
  | _, _ => False

/-- Chaque chose pourrait ne pas exister. -/
theorem chaque_chose_contingente : ∀ x : Chose, ∃ m : Monde, ¬ existe x m
  | a => ⟨m₂, fun h => h⟩
  | b => ⟨m₁, fun h => h⟩

/-- Et pourtant, dans chaque monde, il existe quelque chose. -/
theorem toujours_quelque_chose : ∀ m : Monde, ∃ x : Chose, existe x m
  | m₁ => ⟨a, trivial⟩
  | m₂ => ⟨b, trivial⟩

/-- « Chaque chose est contingente » n'entraîne donc pas « il aurait pu ne rien y avoir ». -/
theorem pas_de_passage :
    ¬ ∀ (M C : Type) (ex : C → M → Prop), (∀ x, ∃ m, ¬ ex x m) → ∃ m, ∀ x, ¬ ex x m := by
  intro h
  obtain ⟨m, hm⟩ := h Monde Chose existe chaque_chose_contingente
  obtain ⟨x, hx⟩ := toujours_quelque_chose m
  exact hm x hx

/-- Même idée sans mondes : chaque nombre a un nombre plus grand, aucun ne les dépasse tous. -/
theorem autre_exemple :
    (∀ n : Nat, ∃ k : Nat, n < k) ∧ ¬ ∃ k : Nat, ∀ n : Nat, n < k :=
  ⟨fun n => ⟨n + 1, by omega⟩, fun ⟨k, h⟩ => absurd (h k) (by omega)⟩

/-- Le passage n'est pas toujours faux. Il est valide si les absences se cumulent : quand un seul
    monde suffit à écarter deux choses, il suffit à écarter n'importe quelle liste finie. -/
theorem passage_si_absences_se_cumulent {M C : Type} (ex : C → M → Prop) (depart : M)
    (chaque : ∀ x, ∃ m, ¬ ex x m)
    (cumul : ∀ m₁ m₂, ∃ m, ∀ x, (¬ ex x m₁ ∨ ¬ ex x m₂) → ¬ ex x m) :
    ∀ l : List C, ∃ m, ∀ x, x ∈ l → ¬ ex x m := by
  intro l
  induction l with
  | nil => exact ⟨depart, fun x h => by cases h⟩
  | cons c l ih =>
    obtain ⟨m₁, h₁⟩ := chaque c
    obtain ⟨m₂, h₂⟩ := ih
    obtain ⟨m, hm⟩ := cumul m₁ m₂
    refine ⟨m, fun x hx => hm x ?_⟩
    cases hx with
    | head => exact Or.inl h₁
    | tail _ h => exact Or.inr (h₂ x h)

end PartiesEtTout

#print axioms PasseInfini.le_pas_ne_suit_pas
#print axioms PasseInfini.compte_a_rebours
#print axioms PasseInfini.valide_si_premier_pas
#print axioms PartiesEtTout.pas_de_passage
#print axioms PartiesEtTout.passage_si_absences_se_cumulent
