/-!
Squelette de l'argument ontologique en logique modale S5 d'ordre supérieur.
Les théorèmes en `sorry` ne sont PAS démontrés.
-/

namespace LogosAudit

/-- Base du « défi de réduction simple » : vrai par définition des naturels. -/
theorem un_plus_un : (1 : Nat) + 1 = 2 := rfl

variable {W E : Type}

/-- Nécessité : vrai dans tous les mondes (accès universel, S5). -/
def Box (p : W → Prop) : W → Prop := fun _ => ∀ v, p v

/-- Possibilité : vrai dans au moins un monde. -/
def Dia (p : W → Prop) : W → Prop := fun _ => ∃ v, p v

/-- Validité : vrai dans chaque monde. -/
def Valide (p : W → Prop) : Prop := ∀ w, p w

/-- Propriété d'individus, dépendante du monde. -/
abbrev Propriete (W E : Type) := E → W → Prop

def Non (φ : Propriete W E) : Propriete W E := fun x w => ¬ φ x w

/-- `P φ w` : la propriété `φ` est « positive » dans le monde `w`. -/
abbrev Positivite (W E : Type) := Propriete W E → W → Prop

/-- Dieu-like : possède toutes les propriétés positives. -/
def Dieu (P : Positivite W E) : Propriete W E :=
  fun x w => ∀ φ : Propriete W E, P φ w → φ x w

/-- Essence selon Scott : `x` possède `φ`, et `φ` entraîne toutes ses propriétés. -/
def Essence (φ : Propriete W E) (x : E) (w : W) : Prop :=
  φ x w ∧ ∀ ψ : Propriete W E, ψ x w → ∀ v y, φ y v → ψ y v

/-- Essence selon Gödel 1970 : sans la clause `φ x w`. -/
def Essence1970 (φ : Propriete W E) (x : E) (w : W) : Prop :=
  ∀ ψ : Propriete W E, ψ x w → ∀ v y, φ y v → ψ y v

/-- Existence nécessaire : toute essence de `x` est nécessairement instanciée. -/
def ExistenceNecessaire : Propriete W E :=
  fun x w => ∀ φ : Propriete W E, Essence φ x w → ∀ v, ∃ y, φ y v

def ExistenceNecessaire1970 : Propriete W E :=
  fun x w => ∀ φ : Propriete W E, Essence1970 φ x w → ∀ v, ∃ y, φ y v

/-- Axiomes dans la version de Scott. -/
structure Scott (P : Positivite W E) : Prop where
  a1 : ∀ φ, Valide (fun w => P (Non φ) w ↔ ¬ P φ w)
  a2 : ∀ φ ψ, Valide (fun w => P φ w → (∀ v x, φ x v → ψ x v) → P ψ w)
  a3 : Valide (P (Dieu P))
  a4 : ∀ φ, Valide (fun w => P φ w → Box (P φ) w)
  a5 : Valide (P ExistenceNecessaire)

/-- Axiomes avec la définition d'essence de Gödel 1970. -/
structure Godel1970 (P : Positivite W E) : Prop where
  a1 : ∀ φ, Valide (fun w => P (Non φ) w ↔ ¬ P φ w)
  a2 : ∀ φ ψ, Valide (fun w => P φ w → (∀ v x, φ x v → ψ x v) → P ψ w)
  a3 : Valide (P (Dieu P))
  a4 : ∀ φ, Valide (fun w => P φ w → Box (P φ) w)
  a5 : Valide (P ExistenceNecessaire1970)

variable {P : Positivite W E}

/-- T1 : une propriété positive est possiblement instanciée. -/
theorem positive_possible (h : Scott P) (φ : Propriete W E) :
    Valide (fun w => P φ w → Dia (fun v => ∃ x, φ x v) w) := by
  sorry

theorem dieu_possible (h : Scott P) :
    Valide (Dia (fun v => ∃ x, Dieu P x v)) := by
  sorry

/-- T2 : être Dieu-like est une essence de tout être Dieu-like. -/
theorem dieu_essence (h : Scott P) (x : E) :
    Valide (fun w => Dieu P x w → Essence (Dieu P) x w) := by
  sorry

/-- T3 : nécessairement, il existe un être Dieu-like. -/
theorem dieu_necessaire (h : Scott P) :
    Valide (Box (fun v => ∃ x, Dieu P x v)) := by
  sorry

/-- Effondrement modal (Sobel) : tout ce qui est vrai est nécessaire. -/
theorem effondrement_modal (h : Scott P) (p : W → Prop) :
    Valide (fun w => p w → Box p w) := by
  sorry

/-- Incohérence annoncée de la version 1970, s'il existe au moins un monde. -/
theorem godel1970_incoherent [Nonempty W] (h : Godel1970 P) : False := by
  sorry

end LogosAudit
