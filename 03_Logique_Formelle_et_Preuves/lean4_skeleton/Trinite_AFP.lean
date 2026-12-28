/-!
# La condition « N3 » de l'entrée AFP `Axiom_Free_Ontological_Trinity` (S-149)

Transcription des définitions du fichier Isabelle, version du 2026-10-26.
`U`, `Entails` et `Arg` y sont des constantes quelconques. Les candidats `a b c` y sont de type
`bool`, qui en Isabelle/HOL est le type des propositions classiques : on le rend par `Prop`.
La transcription est faite à la main ; elle ne remplace pas un contrôle dans Isabelle.
-/

namespace TriniteAFP

variable {U : Type} (Entails : U → U → Prop) (Arg : Prop → U)
def SuppU (p : U) (e : U) : Prop := Entails e p
def LeU (p q : U) : Prop := ∀ e, SuppU Entails p e → SuppU Entails q e
def Supports (e : U) (p : Prop) : Prop := Entails e (Arg p)

def TriSupportJoint (a b c : Prop) : Prop :=
  LeU Entails (Arg (b ∧ c)) (Arg a) ∧ LeU Entails (Arg (c ∧ a)) (Arg b) ∧
  LeU Entails (Arg (a ∧ b)) (Arg c) ∧
  ¬ LeU Entails (Arg a) (Arg b) ∧ ¬ LeU Entails (Arg b) (Arg a) ∧
  ¬ LeU Entails (Arg b) (Arg c) ∧ ¬ LeU Entails (Arg c) (Arg b) ∧
  ¬ LeU Entails (Arg c) (Arg a) ∧ ¬ LeU Entails (Arg a) (Arg c)

theorem trinite_impossible (a b c : Prop) : ¬ TriSupportJoint Entails Arg a b c := by
  rintro ⟨_, _, _, hab, _, hbc, _, _, hac⟩
  have key : ∀ x y : Prop, (x ↔ y) → LeU Entails (Arg x) (Arg y) := by
    intro x y h; rw [propext h]; exact fun _ he => he
  rcases Classical.em a with ha | ha <;> rcases Classical.em b with hb | hb <;>
    rcases Classical.em c with hc | hc <;>
  first
    | exact hab (key a b (iff_of_true ha hb))
    | exact hab (key a b (iff_of_false ha hb))
    | exact hbc (key b c (iff_of_true hb hc))
    | exact hbc (key b c (iff_of_false hb hc))
    | exact hac (key a c (iff_of_true ha hc))
    | exact hac (key a c (iff_of_false ha hc))

/-- N3 est faux quel que soit H_opt. -/
theorem N3_faux (H_opt : Prop → Prop) :
    ¬ ∃ a b c, H_opt a ∧ H_opt b ∧ H_opt c ∧ TriSupportJoint Entails Arg a b c :=
  fun ⟨a, b, c, _, _, _, h⟩ => trinite_impossible Entails Arg a b c h

/-- TriuneGod_e0 ne demande pas que a, b, c soient distincts : un seul témoin suffit. -/
theorem triune_un_seul (H_opt : Prop → Prop) (e0 : U) :
    (∃ a b c, H_opt a ∧ H_opt b ∧ H_opt c ∧
      (Supports Entails Arg e0 b ∧ Supports Entails Arg e0 c → Supports Entails Arg e0 a) ∧
      (Supports Entails Arg e0 c ∧ Supports Entails Arg e0 a → Supports Entails Arg e0 b) ∧
      (Supports Entails Arg e0 a ∧ Supports Entails Arg e0 b → Supports Entails Arg e0 c))
    ↔ ∃ x, H_opt x :=
  ⟨fun ⟨a, _, _, h, _⟩ => ⟨a, h⟩, fun ⟨x, h⟩ => ⟨x, x, x, h, h, h, And.left, And.left, And.left⟩⟩
end TriniteAFP

#print axioms TriniteAFP.N3_faux
#print axioms TriniteAFP.triune_un_seul
