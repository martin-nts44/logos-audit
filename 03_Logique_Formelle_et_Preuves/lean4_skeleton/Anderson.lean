import Ontologique

/-!
Variante d'Anderson (S-003, S-030) et rôle de l'axiome (1b).
Même plongement que `Ontologique.lean` : accès universel (S5), propriétés
prises parmi toutes les fonctions `E → W → Prop`, sauf mention contraire.
-/

namespace LogosAudit

variable {W E : Type} {P : Positivite W E}

/-! ## 1. Définitions et axiomes d'Anderson -/

/-- Définition 1* : les propriétés nécessaires de `x` sont exactement les positives. -/
def DieuStar (P : Positivite W E) : Propriete W E :=
  fun x w => ∀ φ : Propriete W E, Box (φ x) w ↔ P φ w

/-- Définition 2* : `φ` entraîne exactement les propriétés nécessaires de `x`. -/
def EssenceStar (φ : Propriete W E) (x : E) (w : W) : Prop :=
  ∀ ψ : Propriete W E, Box (ψ x) w ↔ ∀ v y, φ y v → ψ y v

/-- Définition 3*, domaine constant : le témoin est un individu possible. -/
def ExistenceStar : Propriete W E :=
  fun x w => ∀ φ : Propriete W E, EssenceStar φ x w → ∀ v, ∃ y, φ y v

/-- Axiomes 1*, 2, 3*, 4 et 5*, domaine constant. -/
structure Anderson (P : Positivite W E) : Prop where
  a1a : ∀ φ, Valide (fun w => P (Non φ) w → ¬ P φ w)
  a2 : ∀ φ ψ, Valide (fun w => P φ w → (∀ v x, φ x v → ψ x v) → P ψ w)
  a3 : Valide (P (DieuStar P))
  a4 : ∀ φ, Valide (fun w => P φ w → Box (P φ) w)
  a5 : Valide (P ExistenceStar)

/-! ## 2. Existence nécessaire et unicité, domaine constant -/

/-- Une propriété positive est instanciée dans un monde. Le sens (1a) suffit. -/
theorem instance_possible (a1a : ∀ φ, Valide (fun w => P (Non φ) w → ¬ P φ w))
    (a2 : ∀ φ ψ, Valide (fun w => P φ w → (∀ v x, φ x v → ψ x v) → P ψ w))
    {φ : Propriete W E} {w : W} (pos : P φ w) : ∃ v x, φ x v :=
  Classical.byContradiction fun vide =>
    a1a φ w (a2 φ (Non φ) w pos fun v x hx _ => vide ⟨v, x, hx⟩) pos

/-- Théorème 2* : être Dieu* est une essence* de tout être Dieu*. -/
theorem dieu_star_essence (h : Anderson P) (x : E) :
    Valide (fun w => DieuStar P x w → EssenceStar (DieuStar P) x w) := by
  intro w gx ψ
  constructor
  · intro nec v y gy
    exact (gy ψ).mpr (h.a4 ψ w ((gx ψ).mp nec) v) v
  · intro entraine
    exact (gx ψ).mpr (h.a2 _ ψ w (h.a3 w) entraine)

/-- Nécessairement, il existe un être Dieu* (domaine constant). -/
theorem dieu_star_necessaire (h : Anderson P) :
    Valide (Box (fun v => ∃ x, DieuStar P x v)) := by
  intro w v
  obtain ⟨u, x, gx⟩ := instance_possible h.a1a h.a2 (h.a3 w)
  exact (gx ExistenceStar).mpr (h.a5 u) u _ (dieu_star_essence h x u gx) v

/-- Au plus un être Dieu* par monde. La définition 1* suffit, sans axiome. -/
theorem dieu_star_unique {x y : E} {w : W}
    (gx : DieuStar P x w) (gy : DieuStar P y w) : x = y :=
  (gy (fun z _ => x = z)).mpr ((gx (fun z _ => x = z)).mp fun _ => rfl) w

/-! ## 3. Domaine variable : quantificateurs mixtes d'Anderson (note 14) -/

/-- Définition 3*, note 14 : le témoin doit exister dans le monde considéré. -/
def ExistenceStarVar (Existe : E → W → Prop) : Propriete W E :=
  fun x w => ∀ φ : Propriete W E, EssenceStar φ x w → ∀ v, ∃ y, Existe y v ∧ φ y v

/-- Axiomes d'Anderson. Seul 5* change ; les autres restent possibilistes. -/
structure AndersonVar (Existe : E → W → Prop) (P : Positivite W E) : Prop where
  a1a : ∀ φ, Valide (fun w => P (Non φ) w → ¬ P φ w)
  a2 : ∀ φ ψ, Valide (fun w => P φ w → (∀ v x, φ x v → ψ x v) → P ψ w)
  a3 : Valide (P (DieuStar P))
  a4 : ∀ φ, Valide (fun w => P φ w → Box (P φ) w)
  a5 : Valide (P (ExistenceStarVar Existe))

variable {Existe : E → W → Prop}

/-- La version à domaine variable entraîne la version à domaine constant. -/
theorem AndersonVar.constant (h : AndersonVar Existe P) : Anderson P where
  a1a := h.a1a
  a2 := h.a2
  a3 := h.a3
  a4 := h.a4
  a5 := fun w => h.a2 _ _ w (h.a5 w) fun _ _ ne φ ess t =>
    let ⟨y, _, hy⟩ := ne φ ess t
    ⟨y, hy⟩

/-- Dans chaque monde, un être Dieu* existe dans ce monde. -/
theorem dieu_star_necessaire_var (h : AndersonVar Existe P) :
    Valide (Box (fun v => ∃ x, Existe x v ∧ DieuStar P x v)) := by
  intro w v
  obtain ⟨u, x, gx⟩ := instance_possible h.a1a h.a2 (h.a3 w)
  exact (gx (ExistenceStarVar Existe)).mpr (h.a5 u) u _
    (dieu_star_essence h.constant x u gx) v

/-! ## 4. Modèles à deux mondes -/

inductive Monde | un | deux
inductive Individu | a | b

/-- Domaine constant, un seul individu : les axiomes tiennent, `p` est contingent. -/
theorem anderson_sans_effondrement :
    ∃ (Q : Positivite Monde Unit) (p : Monde → Prop),
      Anderson Q ∧ p .un ∧ ¬ Box p .un := by
  refine ⟨fun φ _ => ∀ v, φ () v, fun v => v = .un, ?_, rfl, fun nec => nomatch nec .deux⟩
  constructor
  · exact fun _ _ non oui => non .un (oui .un)
  · exact fun _ _ _ pos imp v => imp v () (pos v)
  · exact fun _ _ _ => Iff.rfl
  · exact fun _ _ pos _ => pos
  · intro _ v φ ess t
    exact ⟨(), (ess φ).mpr (fun _ _ hy => hy) t⟩

/-- Le modèle d'Anderson : `a` existe partout, `b` seulement dans le monde un. -/
def ExisteA : Individu → Monde → Prop
  | .a, _ => True
  | .b, v => v = .un

/-- Le défaut Δ : être `b`, dans les deux mondes. -/
def Defaut : Propriete Monde Individu := fun x _ => x = .b

/-- Positivité par le défaut (p. 297) : la négation de `φ` entraîne Δ. -/
def PositifDefaut : Positivite Monde Individu :=
  fun φ _ => ∀ v x, Non φ x v → Defaut x v

theorem positif_defaut_iff (φ : Propriete Monde Individu) (w : Monde) :
    PositifDefaut φ w ↔ ∀ v, φ .a v := by
  constructor
  · exact fun pos v => Classical.byContradiction fun non => nomatch pos v .a non
  · intro ha v x non
    cases x with
    | a => exact absurd (ha v) non
    | b => rfl

/-- Avec la clause ajoutée en annexe (φ n'entraîne pas Δ), rien ne change. -/
theorem positif_annexe_iff (φ : Propriete Monde Individu) (w : Monde) :
    (PositifDefaut φ w ∧ ¬ ∀ v x, φ x v → Defaut x v) ↔ PositifDefaut φ w :=
  ⟨And.left, fun pos => ⟨pos, fun imp =>
    nomatch imp .un .a ((positif_defaut_iff φ w).mp pos .un)⟩⟩

/-- Être Dieu* revient ici à être `a`. -/
theorem dieu_star_defaut_iff (x : Individu) (w : Monde) :
    DieuStar PositifDefaut x w ↔ x = .a := by
  constructor
  · exact fun gx => (gx (fun z _ => z = .a)).mpr ((positif_defaut_iff _ w).mpr fun _ => rfl) w
  · rintro rfl φ
    exact (positif_defaut_iff φ w).symm

/-- L'existence nécessaire* (témoin existant) revient aussi à être `a`. -/
theorem existence_star_defaut_iff (x : Individu) (w : Monde) :
    ExistenceStarVar ExisteA x w ↔ x = .a := by
  constructor
  · intro ne
    -- « Être x » est une essence* de x ; elle doit être réalisée dans le monde deux.
    obtain ⟨y, hy, rfl⟩ := ne (fun z _ => z = x)
      (fun ψ => ⟨fun nec v _ e => e ▸ nec v, fun imp v => imp v x rfl⟩) .deux
    cases y with
    | a => rfl
    | b => exact nomatch hy
  · rintro rfl φ ess v
    exact ⟨.a, trivial, (ess φ).mpr (fun _ _ hy => hy) v⟩

/-- Le modèle d'Anderson vérifie les axiomes. « Il existe au moins deux choses »
    est vrai dans le monde un et non nécessaire. -/
theorem modele_anderson :
    AndersonVar ExisteA PositifDefaut ∧
    ∃ p : Monde → Prop, (p = fun v => ∃ x y, x ≠ y ∧ ExisteA x v ∧ ExisteA y v) ∧
      p .un ∧ ¬ Box p .un := by
  refine ⟨?_, _, rfl, ⟨.a, .b, nofun, trivial, rfl⟩, ?_⟩
  · constructor
    · intro φ w non oui
      exact (positif_defaut_iff _ w).mp non .un ((positif_defaut_iff _ w).mp oui .un)
    · exact fun _ _ _ pos imp v x non => pos v x fun hx => non (imp v x hx)
    · exact fun w => (positif_defaut_iff _ w).mpr fun v => (dieu_star_defaut_iff _ v).mpr rfl
    · exact fun _ _ pos _ => pos
    · exact fun w => (positif_defaut_iff _ w).mpr fun v =>
        (existence_star_defaut_iff _ v).mpr rfl
  · intro nec
    obtain ⟨x, y, diff, hx, hy⟩ := nec .deux
    cases x <;> cases y
    · exact diff rfl
    · exact nomatch hy
    · exact nomatch hx
    · exact diff rfl

/-! ## 5. Anderson plus (1b) : l'effondrement revient (note 9) -/

/-- L'axiome (1b) : si `φ` n'est pas positive, sa négation l'est. -/
def Axiome1b (P : Positivite W E) : Prop :=
  ∀ φ, Valide (fun w => ¬ P φ w → P (Non φ) w)

/-- Corrélat du lemme : avec (1b), toute propriété d'un être Dieu* est positive. -/
theorem propriete_positive_1b (h1b : Axiome1b P) {x : E} {w : W}
    (gx : DieuStar P x w) (ψ : Propriete W E) (hx : ψ x w) : P ψ w :=
  Classical.byContradiction fun non => (gx (Non ψ)).mpr (h1b ψ w non) w hx

theorem anderson_1b_effondrement (h : Anderson P) (h1b : Axiome1b P) (p : W → Prop) :
    Valide (fun w => p w → Box p w) := by
  intro w hw
  obtain ⟨x, gx⟩ := dieu_star_necessaire h w w
  exact (gx (fun _ => p)).mpr (propriete_positive_1b h1b gx _ hw)

theorem anderson_var_1b_effondrement (h : AndersonVar Existe P) (h1b : Axiome1b P)
    (p : W → Prop) : Valide (fun w => p w → Box p w) :=
  anderson_1b_effondrement h.constant h1b p

/-! ## 6. Scott sans (1b), définitions de Scott gardées -/

/-- Les axiomes de Scott, où a1 est réduit au sens (1a). -/
structure ScottSans1b (P : Positivite W E) : Prop where
  a1a : ∀ φ, Valide (fun w => P (Non φ) w → ¬ P φ w)
  a2 : ∀ φ ψ, Valide (fun w => P φ w → (∀ v x, φ x v → ψ x v) → P ψ w)
  a3 : Valide (P (Dieu P))
  a4 : ∀ φ, Valide (fun w => P φ w → Box (P φ) w)
  a5 : Valide (P ExistenceNecessaire)

theorem Scott.sans_1b (h : Scott P) : ScottSans1b P where
  a1a := fun φ w => (h.a1 φ w).mp
  a2 := h.a2
  a3 := h.a3
  a4 := h.a4
  a5 := h.a5

/-- « Être x dans le monde u » est une essence de x en u. -/
theorem essence_isolante (x : E) (u : W) : Essence (fun y t => y = x ∧ t = u) x u :=
  ⟨⟨rfl, rfl⟩, fun _ hx _ _ ⟨ey, et⟩ => ey ▸ et ▸ hx⟩

/-- Il y a au plus un monde. La propriété qui isole un couple suffit. -/
theorem sans_1b_monde_unique (h : ScottSans1b P) (v w : W) : v = w := by
  obtain ⟨u, x, ne⟩ := instance_possible h.a1a h.a2 (h.a5 w)
  have unique : ∀ t, t = u := fun t => let ⟨_, _, e⟩ := ne _ (essence_isolante x u) t; e
  exact (unique v).trans (unique w).symm

/-- Sans (1b), le théorème de Scott subsiste dans ce plongement. -/
theorem sans_1b_dieu_necessaire (h : ScottSans1b P) :
    Valide (Box (fun v => ∃ x, Dieu P x v)) := by
  intro w v
  obtain ⟨u, x, gx⟩ := instance_possible h.a1a h.a2 (h.a3 w)
  exact ⟨x, sans_1b_monde_unique h u v ▸ gx⟩

/-- Sans (1b), l'effondrement modal subsiste aussi. -/
theorem sans_1b_effondrement (h : ScottSans1b P) (p : W → Prop) :
    Valide (fun w => p w → Box p w) :=
  fun w hw v => sans_1b_monde_unique h w v ▸ hw

/-- (1b) est bien perdu : un modèle des autres axiomes le viole, et le
    théorème 2 de Scott (être Dieu-like est une essence) y est faux. -/
theorem sans_1b_strictement_plus_faible :
    ∃ Q : Positivite Unit Bool, ScottSans1b Q ∧ ¬ Axiome1b Q ∧
      ¬ ∀ x, Valide (fun w => Dieu Q x w → Essence (Dieu Q) x w) := by
  have dieu : ∀ x w, Dieu (fun (φ : Propriete Unit Bool) _ => ∀ y, φ y ()) x w :=
    fun x _ _ pos => pos x
  refine ⟨fun φ _ => ∀ y, φ y (), ?_, ?_, ?_⟩
  · constructor
    · exact fun _ _ non oui => non true (oui true)
    · exact fun _ _ _ pos imp y => imp () y (pos y)
    · exact fun _ y => dieu y ()
    · exact fun _ _ pos _ => pos
    · exact fun _ y φ ess _ => ⟨y, ess.1⟩
  · intro h1b
    exact h1b (fun y _ => y = true) () (fun tous => nomatch tous false) true rfl
  · intro t2
    exact nomatch (t2 true () (dieu true ())).2 (fun y _ => y = true) rfl () false (dieu _ _)

/-- Mélange d'Anderson (note 14) avec les définitions de Scott, sans (1b) :
    seul le témoin de l'existence nécessaire doit exister dans le monde considéré. -/
structure ScottMixteSans1b (Existe : E → W → Prop) (P : Positivite W E) : Prop where
  a1a : ∀ φ, Valide (fun w => P (Non φ) w → ¬ P φ w)
  a2 : ∀ φ ψ, Valide (fun w => P φ w → (∀ v x, φ x v → ψ x v) → P ψ w)
  a3 : Valide (P (Dieu P))
  a5 : Valide (P (fun x w => ∀ φ, Essence φ x w → ∀ v, ∃ y, Existe y v ∧ φ y v))

theorem mixte_sans_1b_monde_unique (h : ScottMixteSans1b Existe P) (v w : W) : v = w := by
  obtain ⟨u, x, ne⟩ := instance_possible h.a1a h.a2 (h.a5 w)
  have unique : ∀ t, t = u := fun t => let ⟨_, _, _, e⟩ := ne _ (essence_isolante x u) t; e
  exact (unique v).trans (unique w).symm

theorem mixte_sans_1b_dieu_necessaire (h : ScottMixteSans1b Existe P) :
    Valide (Box (fun v => ∃ x, Existe x v ∧ Dieu P x v)) := by
  intro w v
  obtain ⟨u, x, gx⟩ := instance_possible h.a1a h.a2 (h.a3 w)
  obtain rfl := mixte_sans_1b_monde_unique h u v
  obtain ⟨y, ey, e, _⟩ := gx _ (h.a5 u) _ (essence_isolante x u) u
  exact ⟨x, e ▸ ey, gx⟩

theorem mixte_sans_1b_effondrement (h : ScottMixteSans1b Existe P) (p : W → Prop) :
    Valide (fun w => p w → Box p w) :=
  fun w hw v => mixte_sans_1b_monde_unique h w v ▸ hw

/-! ### Même question dans le cadre de S-030 : accès symétrique (KB),
    quantificateurs actualistes, figure 3 privée de A1b -/

section CadreS030

variable (R : W → W → Prop) (Existe : E → W → Prop)

/-- `φ` entraîne `ψ` pour les existants de tous les mondes accessibles depuis `w`. -/
def EntraineKB (φ ψ : Propriete W E) (w : W) : Prop :=
  ∀ v, R w v → ∀ x, Existe x v → φ x v → ψ x v

def EssenceKB (φ : Propriete W E) (x : E) (w : W) : Prop :=
  φ x w ∧ ∀ ψ : Propriete W E, ψ x w → EntraineKB R Existe φ ψ w

def ExistenceKB : Propriete W E :=
  fun x w => ∀ φ, EssenceKB R Existe φ x w → ∀ v, R w v → ∃ y, Existe y v ∧ φ y v

/-- Figure 3 sans A1b. `a3` dit que toute conjonction de propriétés positives
    est positive ; `Z` désigne la famille des propriétés réunies. -/
structure ScottKBSans1b (P : Positivite W E) : Prop where
  sym : ∀ w v, R w v → R v w
  a1a : ∀ φ, Valide (fun w => P (Non φ) w → ¬ P φ w)
  a2 : ∀ φ ψ, Valide (fun w => P φ w → EntraineKB R Existe φ ψ w → P ψ w)
  a3 : ∀ (Z : Positivite W E) (φ : Propriete W E), Valide (fun w =>
    (∀ ψ, Z ψ w → P ψ w) → (∀ v, R w v → ∀ x, φ x v ↔ ∀ ψ, Z ψ v → ψ x v) → P φ w)
  a4 : ∀ φ, Valide (fun w => P φ w → ∀ v, R w v → P φ v)
  a5 : Valide (P (ExistenceKB R Existe))

variable {R Existe}

theorem kb_dieu_positive (h : ScottKBSans1b R Existe P) : Valide (P (Dieu P)) :=
  fun w => h.a3 P (Dieu P) w (fun _ pos => pos) fun _ _ _ => Iff.rfl

theorem kb_instance_possible (h : ScottKBSans1b R Existe P) {φ : Propriete W E} {w : W}
    (pos : P φ w) : ∃ v, R w v ∧ ∃ x, Existe x v ∧ φ x v :=
  Classical.byContradiction fun vide =>
    h.a1a φ w (h.a2 φ (Non φ) w pos fun v r x ex hx _ => vide ⟨v, r, x, ex, hx⟩) pos

/-- Un monde n'accède qu'à lui-même. -/
theorem kb_sans_1b_acces_trivial (h : ScottKBSans1b R Existe P) {w v : W}
    (r : R w v) : v = w := by
  obtain ⟨u, wu, x, _, ne⟩ := kb_instance_possible h (h.a5 w)
  have ess : EssenceKB R Existe (fun y t => y = x ∧ t = u) x u :=
    ⟨⟨rfl, rfl⟩, fun _ hx _ _ _ _ ⟨ey, et⟩ => ey ▸ et ▸ hx⟩
  have unique : ∀ t, R u t → t = u := fun t ut => let ⟨_, _, _, e⟩ := ne _ ess t ut; e
  obtain rfl := unique w (h.sym w u wu)
  exact unique v r

theorem kb_sans_1b_dieu_necessaire (h : ScottKBSans1b R Existe P) :
    ∀ w v, R w v → ∃ x, Existe x v ∧ Dieu P x v := by
  intro w v r
  obtain ⟨u, wu, x, ex, gx⟩ := kb_instance_possible h (kb_dieu_positive h w)
  obtain rfl := kb_sans_1b_acces_trivial h r
  obtain rfl := kb_sans_1b_acces_trivial h wu
  exact ⟨x, ex, gx⟩

theorem kb_sans_1b_effondrement (h : ScottKBSans1b R Existe P) (p : W → Prop) :
    ∀ w, p w → ∀ v, R w v → p v :=
  fun _ hw _ r => kb_sans_1b_acces_trivial h r ▸ hw

/-- Ces hypothèses ne sont pas contradictoires : un modèle où (1b) est faux. -/
theorem kb_sans_1b_satisfiable : ∃ Q : Positivite Unit Bool,
    ScottKBSans1b (fun _ _ => True) (fun _ _ => True) Q ∧ ¬ Axiome1b Q := by
  refine ⟨fun φ _ => ∀ y, φ y (), ?_, fun h1b =>
    h1b (fun y _ => y = true) () (fun tous => nomatch tous false) true rfl⟩
  constructor
  · exact fun _ _ r => r
  · exact fun _ _ non oui => non true (oui true)
  · exact fun _ _ _ pos imp y => imp () trivial y trivial (pos y)
  · exact fun _ _ _ pos eq y => (eq () trivial y).mpr fun ψ z => pos ψ z y
  · exact fun _ _ pos _ _ => pos
  · exact fun _ y _ ess _ _ => ⟨y, trivial, ess.1⟩

end CadreS030

/-! ## 7. Scott sans (1b), domaine de propriétés restreint -/

section Restreint

/-- Domaine de propriétés : celles que parcourent les quantificateurs. -/
abbrev Domaine (W E : Type) := Propriete W E → Prop

def DieuR (D : Domaine W E) (P : Positivite W E) : Propriete W E :=
  fun x w => ∀ φ, D φ → P φ w → φ x w

def EssenceR (D : Domaine W E) (φ : Propriete W E) (x : E) (w : W) : Prop :=
  φ x w ∧ ∀ ψ, D ψ → ψ x w → ∀ v y, φ y v → ψ y v

def ExistenceR (D : Domaine W E) : Propriete W E :=
  fun x w => ∀ φ, D φ → EssenceR D φ x w → ∀ v, ∃ y, φ y v

/-- Axiomes de Scott sans (1b), quantifiés sur `D`. Le domaine contient les
    propriétés définies par la théorie et il est clos par négation. -/
structure ScottRSans1b (D : Domaine W E) (P : Positivite W E) : Prop where
  dieu : D (DieuR D P)
  existence : D (ExistenceR D)
  non : ∀ φ, D φ → D (Non φ)
  a1a : ∀ φ, D φ → Valide (fun w => P (Non φ) w → ¬ P φ w)
  a2 : ∀ φ ψ, D φ → D ψ → Valide (fun w => P φ w → (∀ v x, φ x v → ψ x v) → P ψ w)
  a3 : Valide (P (DieuR D P))
  a4 : ∀ φ, D φ → Valide (fun w => P φ w → Box (P φ) w)
  a5 : Valide (P (ExistenceR D))

variable {D : Domaine W E}

/-- Avec (1b) sur `D`, le théorème de Scott vaut pour tout domaine de ce type. -/
theorem restreint_1b_dieu_necessaire (h : ScottRSans1b D P)
    (h1b : ∀ φ, D φ → Valide (fun w => ¬ P φ w → P (Non φ) w)) :
    Valide (Box (fun v => ∃ x, DieuR D P x v)) := by
  intro w v
  obtain ⟨u, x, gx⟩ : ∃ u x, DieuR D P x u := Classical.byContradiction fun vide =>
    h.a1a _ h.dieu w (h.a2 _ _ h.dieu (h.non _ h.dieu) w (h.a3 w)
      fun v x hx _ => vide ⟨v, x, hx⟩) (h.a3 w)
  refine gx _ h.existence (h.a5 u) _ h.dieu ⟨gx, fun ψ dψ hx t y gy => ?_⟩ v
  have pos : P ψ u := Classical.byContradiction fun non =>
    gx _ (h.non ψ dψ) (h1b ψ dψ u non) hx
  exact gy ψ dψ (h.a4 ψ dψ u pos t)

/-- Il suffit que `D` contienne les propriétés qui isolent un couple :
    il y a alors au plus un monde, même sans (1b). -/
theorem isolantes_suffisent (h : ScottRSans1b D P)
    (iso : ∀ (x : E) (u : W), D (fun y t => y = x ∧ t = u)) (v w : W) : v = w := by
  obtain ⟨u, x, ne⟩ : ∃ u x, ExistenceR D x u := Classical.byContradiction fun vide =>
    h.a1a _ h.existence w (h.a2 _ _ h.existence (h.non _ h.existence) w (h.a5 w)
      fun v x hx _ => vide ⟨v, x, hx⟩) (h.a5 w)
  have unique : ∀ t, t = u := fun t =>
    let ⟨_, _, e⟩ := ne _ (iso x u) ⟨⟨rfl, rfl⟩, fun _ _ hx _ _ ⟨a, b⟩ => a ▸ b ▸ hx⟩ t; e
  exact (unique v).trans (unique w).symm

/-- Mondes : suites de booléens. `φ` ne regarde que les `N` premiers termes.
    Le domaine `Fini` réunit ces propriétés ; aucune n'isole un monde. -/
def DependDe (N : Nat) (φ : Propriete (Nat → Bool) Unit) : Prop :=
  ∀ x f g, (∀ n, n < N → f n = g n) → (φ x f ↔ φ x g)

def Fini : Domaine (Nat → Bool) Unit := fun φ => ∃ N, DependDe N φ

/-- Propriété repère : le premier terme de la suite est vrai. -/
def Repere : Propriete (Nat → Bool) Unit := fun _ f => f 0 = true

/-- Positive : entraînée par la propriété repère. -/
def PositifRepere : Positivite (Nat → Bool) Unit := fun φ _ => ∀ f x, Repere x f → φ x f

theorem repere_fini : Fini Repere :=
  ⟨1, fun _ f g e => by simp only [Repere, e 0 Nat.one_pos]⟩

/-- Dans ce domaine, aucune propriété n'est l'essence d'un individu. -/
theorem fini_sans_essence (φ : Propriete (Nat → Bool) Unit) (dφ : Fini φ)
    (x : Unit) (f : Nat → Bool) : ¬ EssenceR Fini φ x f := by
  rintro ⟨hx, entraine⟩
  obtain ⟨N, dep⟩ := dφ
  -- `g` diffère de `f` au seul rang N, que `φ` ne regarde pas.
  let g : Nat → Bool := fun n => if n = N then !f N else f n
  have hg : φ x g := (dep x f g fun n hn => by simp [g, Nat.ne_of_lt hn]).mp hx
  have egal : g N = f N := entraine (fun _ t => t N = f N)
    ⟨N + 1, fun _ s t e => by simp only [e N (Nat.lt_succ_self N)]⟩ rfl g x hg
  simp [g] at egal

theorem dieu_repere : DieuR Fini PositifRepere = Repere := by
  funext x f
  exact propext ⟨fun gx => gx Repere repere_fini fun _ _ h => h, fun h _ _ pos => pos f x h⟩

/-- Contre-modèle : `Fini` est clos par négation, conjonction et nécessité ;
    les axiomes de Scott sans (1b) y tiennent ; le théorème et l'effondrement
    y sont faux, ce dernier pour une proposition exprimable dans le domaine. -/
theorem restreint_sans_1b_contre_modele :
    ScottRSans1b Fini PositifRepere ∧
    (∀ φ ψ, Fini φ → Fini ψ → Fini (fun x w => φ x w ∧ ψ x w)) ∧
    (∀ φ : Propriete (Nat → Bool) Unit, Fini (fun x w => Box (φ x) w)) ∧
    ¬ Valide (Box (fun v => ∃ x, DieuR Fini PositifRepere x v)) ∧
    ∃ p : (Nat → Bool) → Prop, Fini (fun _ => p) ∧ ¬ Valide (fun w => p w → Box p w) := by
  have ne : ∀ x f, ExistenceR Fini x f := fun x f φ dφ ess =>
    (fini_sans_essence φ dφ x f ess).elim
  refine ⟨?_, ?_, fun _ => ⟨0, fun _ _ _ _ => Iff.rfl⟩, ?_,
    fun f => f 0 = true, repere_fini, ?_⟩
  · constructor
    · exact dieu_repere ▸ repere_fini
    · exact ⟨0, fun x f g _ => ⟨fun _ => ne x g, fun _ => ne x f⟩⟩
    · exact fun _ ⟨N, dep⟩ => ⟨N, fun x f g e => not_congr (dep x f g e)⟩
    · exact fun _ _ _ non oui => non (fun _ => true) () rfl (oui (fun _ => true) () rfl)
    · exact fun _ _ _ _ _ pos imp f x h => imp f x (pos f x h)
    · exact fun _ => dieu_repere ▸ fun _ _ h => h
    · exact fun _ _ _ pos _ => pos
    · exact fun _ f x _ => ne x f
  · rintro φ ψ ⟨N, dφ⟩ ⟨M, dψ⟩
    exact ⟨N + M, fun x f g e => and_congr
      (dφ x f g fun n hn => e n (Nat.lt_of_lt_of_le hn (Nat.le_add_right N M)))
      (dψ x f g fun n hn => e n (Nat.lt_of_lt_of_le hn (Nat.le_add_left M N)))⟩
  · intro nec
    obtain ⟨x, gx⟩ := nec (fun _ => true) (fun _ => false)
    rw [dieu_repere] at gx
    exact nomatch gx
  · exact fun eff => nomatch eff (fun _ => true) rfl (fun _ => false)

/-! Clôture par définissabilité (compréhension). Le modèle n'a qu'un individu :
    une seule variable individuelle suffit et l'identité y est triviale. -/

/-- Formules modales avec quantification sur les propriétés du domaine et
    prédicat de positivité. Les variables de propriété sont des rangs.
    Pas de quantification sur les ensembles de propriétés. -/
inductive Formule
  | possede (n : Nat)
  | non (A : Formule)
  | et (A B : Formule)
  | nec (A : Formule)
  | toutIndividu (A : Formule)
  | toutePropriete (A : Formule)
  | positive (A : Formule)

/-- Ajoute une propriété au rang 0 de l'environnement. -/
def ajouter (φ : Propriete W E) (ρ : Nat → Propriete W E) : Nat → Propriete W E
  | 0 => φ
  | n + 1 => ρ n

def Formule.sens :
    Formule → (Nat → Propriete (Nat → Bool) Unit) → Propriete (Nat → Bool) Unit
  | .possede n, ρ => ρ n
  | .non A, ρ => Non (A.sens ρ)
  | .et A B, ρ => fun x w => A.sens ρ x w ∧ B.sens ρ x w
  | .nec A, ρ => fun x w => Box (A.sens ρ x) w
  | .toutIndividu A, ρ => fun _ w => ∀ y, A.sens ρ y w
  | .toutePropriete A, ρ => fun x w => ∀ φ, Fini φ → A.sens (ajouter φ ρ) x w
  | .positive A, ρ => fun _ w => PositifRepere (A.sens ρ) w

/-- Symétrie du modèle : inverser les termes de rang `n` où `c n` est vrai. -/
def inverser (c f : Nat → Bool) : Nat → Bool := fun n => c n ^^ f n

def transporter (c : Nat → Bool) (φ : Propriete (Nat → Bool) Unit) :
    Propriete (Nat → Bool) Unit := fun x f => φ x (inverser c f)

theorem inverser_deux_fois (c f : Nat → Bool) : inverser c (inverser c f) = f := by
  funext n
  simp [inverser]

theorem transporter_fini {c : Nat → Bool} {φ : Propriete (Nat → Bool) Unit} :
    Fini φ → Fini (transporter c φ) := fun ⟨N, dep⟩ =>
  ⟨N, fun x f g e => dep x _ _ fun n hn => by simp only [inverser, e n hn]⟩

/-- Une symétrie qui préserve le repère préserve le sens de toute formule. -/
theorem sens_transporter {c : Nat → Bool} (hc : c 0 = false) (A : Formule) :
    ∀ ρ x f, A.sens (fun n => transporter c (ρ n)) x f ↔ A.sens ρ x (inverser c f) := by
  have surj : ∀ {q : (Nat → Bool) → Prop}, (∀ f, q (inverser c f)) → ∀ f, q f :=
    fun h f => inverser_deux_fois c f ▸ h (inverser c f)
  induction A with
  | possede n => exact fun _ _ _ => Iff.rfl
  | non A ih => exact fun ρ x f => not_congr (ih ρ x f)
  | et A B iha ihb => exact fun ρ x f => and_congr (iha ρ x f) (ihb ρ x f)
  | nec A ih =>
    exact fun ρ x _ => ⟨fun h => surj fun v => (ih ρ x v).mp (h v),
      fun h v => (ih ρ x v).mpr (h _)⟩
  | toutIndividu A ih => exact fun ρ _ f => forall_congr' fun y => ih ρ y f
  | toutePropriete A ih =>
    intro ρ x f
    have env : ∀ φ, (fun n => transporter c (ajouter φ ρ n)) =
        ajouter (transporter c φ) fun n => transporter c (ρ n) := by
      intro φ
      funext n
      cases n <;> rfl
    have retour : ∀ φ, transporter c (transporter c φ) = φ := by
      intro φ
      funext y g
      simp only [transporter, inverser_deux_fois]
    constructor
    · exact fun h φ dφ => (ih _ x f).mp (env φ ▸ h _ (transporter_fini dφ))
    · intro h φ dφ
      have := (ih _ x f).mpr (h _ (transporter_fini (c := c) dφ))
      rwa [env, retour] at this
  | positive A ih =>
    have repere : ∀ x f, Repere x (inverser c f) ↔ Repere x f := by
      simp [Repere, inverser, hc]
    exact fun ρ _ _ => ⟨fun h => surj fun v x r => (ih ρ x v).mp (h v x ((repere x v).mp r)),
      fun h v x r => (ih ρ x v).mpr (h _ x ((repere x v).mpr r))⟩

/-- Cas où tous les paramètres ne regardent que les `N` premiers termes. -/
theorem fini_comprehension (A : Formule) (ρ : Nat → Propriete (Nat → Bool) Unit)
    (hρ : ∃ N, ∀ n, DependDe N (ρ n)) : Fini (A.sens ρ) := by
  obtain ⟨N, dep⟩ := hρ
  refine ⟨N + 1, fun x f g e => ?_⟩
  let c : Nat → Bool := fun n => f n ^^ g n
  have hc : ∀ n, n < N + 1 → c n = false := fun n hn => by simp [c, e n hn]
  have fixe : (fun n => transporter c (ρ n)) = ρ := by
    funext n y h
    exact propext (dep n y _ _ fun m hm => by simp [inverser, hc m (Nat.lt_succ_of_lt hm)])
  have image : inverser c f = g := by
    funext n
    cases hf : f n <;> cases hg : g n <;> simp [inverser, c, hf, hg]
  have sym := sens_transporter (hc 0 (Nat.succ_pos N)) A ρ x f
  rwa [fixe, image] at sym

/-- Au-delà de cette borne, les rangs de l'environnement ne servent pas. -/
def Formule.borne : Formule → Nat
  | .possede n => n + 1
  | .non A => A.borne
  | .et A B => A.borne + B.borne
  | .nec A => A.borne
  | .toutIndividu A => A.borne
  | .toutePropriete A => A.borne
  | .positive A => A.borne

theorem sens_local (A : Formule) : ∀ ρ ρ', (∀ n, n < A.borne → ρ n = ρ' n) → A.sens ρ = A.sens ρ' := by
  induction A with
  | possede n => exact fun _ _ h => h n (Nat.lt_succ_self n)
  | non A ih => intro ρ ρ' h; simp only [Formule.sens]; rw [ih ρ ρ' h]
  | et A B a b =>
    intro ρ ρ' h; simp only [Formule.sens]
    rw [a ρ ρ' fun n hn => h n (Nat.lt_of_lt_of_le hn (Nat.le_add_right _ _)),
        b ρ ρ' fun n hn => h n (Nat.lt_of_lt_of_le hn (Nat.le_add_left _ _))]
  | nec A ih => intro ρ ρ' h; simp only [Formule.sens]; rw [ih ρ ρ' h]
  | toutIndividu A ih => intro ρ ρ' h; simp only [Formule.sens]; rw [ih ρ ρ' h]
  | positive A ih => intro ρ ρ' h; simp only [Formule.sens]; rw [ih ρ ρ' h]
  | toutePropriete A ih =>
    intro ρ ρ' h
    have : ∀ φ, A.sens (ajouter φ ρ) = A.sens (ajouter φ ρ') := fun φ => ih _ _ fun n hn => by
      cases n with
      | zero => rfl
      | succ n => exact h n (Nat.lt_of_succ_lt hn)
    simp only [Formule.sens, this]

theorem borne_commune (ρ : Nat → Propriete (Nat → Bool) Unit) (h : ∀ n, Fini (ρ n)) :
    ∀ k, ∃ N, ∀ n, n < k → DependDe N (ρ n)
  | 0 => ⟨0, fun _ hn => absurd hn (Nat.not_lt_zero _)⟩
  | k + 1 => by
    obtain ⟨N, hN⟩ := borne_commune ρ h k
    obtain ⟨M, hM⟩ := h k
    refine ⟨N + M, fun n hn x f g e => ?_⟩
    rcases Nat.lt_succ_iff_lt_or_eq.mp hn with l | rfl
    · exact hN n l x f g fun m hm => e m (Nat.lt_of_lt_of_le hm (Nat.le_add_right _ _))
    · exact hM x f g fun m hm => e m (Nat.lt_of_lt_of_le hm (Nat.le_add_left _ _))

/-- Compréhension : une formule à paramètres quelconques du domaine définit une
    propriété du domaine. -/
theorem comprehension_complete (A : Formule) (ρ : Nat → Propriete (Nat → Bool) Unit)
    (h : ∀ n, Fini (ρ n)) : Fini (A.sens ρ) := by
  obtain ⟨N, hN⟩ := borne_commune ρ h A.borne
  rw [sens_local A ρ (fun n => if n < A.borne then ρ n else fun _ _ => True) fun n hn => by simp [hn]]
  refine fini_comprehension A _ ⟨N, fun n => ?_⟩
  by_cases hn : n < A.borne
  · simpa [hn] using hN n hn
  · simp only [hn, ite_false]; exact fun _ _ _ _ => Iff.rfl
end Restreint

#print axioms instance_possible
#print axioms dieu_star_essence
#print axioms dieu_star_necessaire
#print axioms dieu_star_unique
#print axioms AndersonVar.constant
#print axioms dieu_star_necessaire_var
#print axioms anderson_sans_effondrement
#print axioms positif_defaut_iff
#print axioms positif_annexe_iff
#print axioms dieu_star_defaut_iff
#print axioms existence_star_defaut_iff
#print axioms modele_anderson
#print axioms propriete_positive_1b
#print axioms anderson_1b_effondrement
#print axioms anderson_var_1b_effondrement
#print axioms Scott.sans_1b
#print axioms essence_isolante
#print axioms sans_1b_monde_unique
#print axioms sans_1b_dieu_necessaire
#print axioms sans_1b_effondrement
#print axioms sans_1b_strictement_plus_faible
#print axioms mixte_sans_1b_monde_unique
#print axioms mixte_sans_1b_dieu_necessaire
#print axioms mixte_sans_1b_effondrement
#print axioms kb_dieu_positive
#print axioms kb_instance_possible
#print axioms kb_sans_1b_acces_trivial
#print axioms kb_sans_1b_dieu_necessaire
#print axioms kb_sans_1b_effondrement
#print axioms kb_sans_1b_satisfiable
#print axioms restreint_1b_dieu_necessaire
#print axioms isolantes_suffisent
#print axioms repere_fini
#print axioms fini_sans_essence
#print axioms dieu_repere
#print axioms restreint_sans_1b_contre_modele
#print axioms inverser_deux_fois
#print axioms transporter_fini
#print axioms sens_transporter
#print axioms fini_comprehension
#print axioms sens_local
#print axioms borne_commune
#print axioms comprehension_complete

end LogosAudit
