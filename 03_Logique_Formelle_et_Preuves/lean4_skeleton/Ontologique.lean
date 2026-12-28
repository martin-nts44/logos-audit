/-!
Argument ontologique en logique modale S5 d'ordre supérieur.
Les résultats portent sur les définitions ci-dessous, sans postulat global.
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

/-- Partie constructive commune aux deux structures. On ne prend que
    le sens direct de a1 et l'instance de a2 pour φ et sa négation. -/
private theorem non_impossible (φ : Propriete W E) (w : W)
    (excl : P (Non φ) w → ¬ P φ w)
    (clos : P φ w → (∀ v x, φ x v → Non φ x v) → P (Non φ) w)
    (pos : P φ w) : ¬ ¬ ∃ v x, φ x v := by
  intro vide
  exact excl (clos pos (fun v x hx _ => vide ⟨v, x, hx⟩)) pos

/-- T1 : une propriété positive est possiblement instanciée. -/
theorem positive_possible (h : Scott P) (φ : Propriete W E) :
    Valide (fun w => P φ w → Dia (fun v => ∃ x, φ x v) w) := by
  intro w pos
  exact Classical.byContradiction
    (non_impossible φ w (h.a1 φ w).mp (h.a2 φ (Non φ) w) pos)

theorem dieu_possible (h : Scott P) :
    Valide (Dia (fun v => ∃ x, Dieu P x v)) := by
  intro w
  exact positive_possible h (Dieu P) w (h.a3 w)

/-- T2 : être Dieu-like est une essence de tout être Dieu-like. -/
theorem dieu_essence (h : Scott P) (x : E) :
    Valide (fun w => Dieu P x w → Essence (Dieu P) x w) := by
  intro w gx
  refine ⟨gx, ?_⟩
  intro ψ hx v y gy
  have pos : P ψ w := Classical.byContradiction fun hneg =>
    gx (Non ψ) ((h.a1 ψ w).mpr hneg) hx
  exact gy ψ (h.a4 ψ w pos v)

/-- T3 : nécessairement, il existe un être Dieu-like. -/
theorem dieu_necessaire (h : Scott P) :
    Valide (Box (fun v => ∃ x, Dieu P x v)) := by
  intro w v
  obtain ⟨u, x, gx⟩ := dieu_possible h w
  have ne := gx ExistenceNecessaire (h.a5 u)
  exact ne (Dieu P) (dieu_essence h x u gx) v

/-- Effondrement modal (Sobel) : tout ce qui est vrai est nécessaire. -/
theorem effondrement_modal (h : Scott P) (p : W → Prop) :
    Valide (fun w => p w → Box p w) := by
  intro w hw v
  obtain ⟨u, x, ne⟩ := positive_possible h ExistenceNecessaire w (h.a5 w)
  -- Toutes les propriétés sont admises, même celle qui isole le couple (x,u).
  let singleton : Propriete W E := fun y t => y = x ∧ t = u
  have ess : Essence singleton x u := by
    refine ⟨⟨rfl, rfl⟩, ?_⟩
    intro ψ hx t y hy
    obtain ⟨rfl, rfl⟩ := hy
    exact hx
  have unique : ∀ t, t = u := by
    intro t
    obtain ⟨_, _, eq⟩ := ne singleton ess t
    exact eq
  exact (unique w).trans (unique v).symm ▸ hw

/-- Incohérence annoncée de la version 1970, s'il existe au moins un monde. -/
theorem godel1970_incoherent [Nonempty W] (h : Godel1970 P) : False := by
  obtain ⟨w⟩ := ‹Nonempty W›
  let φ : Propriete W E := ExistenceNecessaire1970
  apply non_impossible φ w (h.a1 φ w).mp (h.a2 φ (Non φ) w) (h.a5 w)
  rintro ⟨v, x, ne⟩
  -- Sans la clause de possession, la propriété vide est une essence.
  have vide : Essence1970 (fun _ _ => False) x v :=
    fun _ _ _ _ absurde => False.elim absurde
  obtain ⟨_, absurde⟩ := ne _ vide v
  exact absurde

/-- Modèle non vide de Scott. La positivité est l'évaluation au seul couple. -/
theorem scott_satisfiable : ∃ Q : Positivite Unit Unit, Scott Q := by
  refine ⟨fun φ _ => φ () (), ?_⟩
  constructor
  · exact fun _ _ => Iff.rfl
  · exact fun _ _ _ hx imp => imp () () hx
  · exact fun _ _ hx => hx
  · exact fun _ _ hx _ => hx
  · intro _ _ ess v
    cases v
    exact ⟨(), ess.1⟩

#print axioms un_plus_un
#print axioms non_impossible
#print axioms positive_possible
#print axioms dieu_possible
#print axioms dieu_essence
#print axioms dieu_necessaire
#print axioms effondrement_modal
#print axioms godel1970_incoherent
#print axioms scott_satisfiable

end LogosAudit
