/-!
En français simple. Richard Gale et Alexander Pruss (1999) partent d'un principe qui semble modeste :
« pour chaque fait, une explication est possible ». Graham Oppy (2000) répond qu'il n'est pas modeste du tout.

Ce qui est prouvé ici : si expliquer deux faits ensemble, c'est expliquer chacun d'eux, alors ce principe
« modeste » entraîne le principe fort « tout fait a une explication » (`faible_entraine_fort`). Admettre un seul
fait sans explication, c'est donc refuser le principe faible (`un_fait_brut_suffit`).

Ce qui n'est PAS prouvé : que l'un des deux principes est vrai, ou faux. Le résultat se lit dans les deux sens :
qui accepte le faible doit accepter le fort ; qui admet des faits bruts doit refuser les deux.
-/

namespace LogosAudit.ExplicationPossible

variable {W : Type}

/-- `E p w` : dans le monde `w`, le fait `p` a une explication. Expliquer « p et q », c'est expliquer p. -/
structure Explication (E : (W → Prop) → W → Prop) : Prop where
  partie : ∀ (p q : W → Prop) (w : W), E (fun v => p v ∧ q v) w → E p w

/-- Principe faible : si `p` est vrai, il y a un monde possible où `p` est vrai et expliqué. -/
def Faible (E : (W → Prop) → W → Prop) : Prop := ∀ p w, p w → ∃ v, p v ∧ E p v

/-- Principe fort : tout fait est expliqué là où il est vrai. -/
def Fort (E : (W → Prop) → W → Prop) : Prop := ∀ p w, p w → E p w

/-- Oppy : aucun fait brut n'est compatible avec le principe faible. -/
theorem un_fait_brut_suffit {E : (W → Prop) → W → Prop} (h : Explication E) (f : Faible E)
    (p : W → Prop) (w : W) (vrai : p w) (brut : ¬ E p w) : False := by
  obtain ⟨v, ⟨_, sans⟩, avec⟩ := f (fun u => p u ∧ ¬ E p u) w ⟨vrai, brut⟩
  exact sans (h.partie p (fun u => ¬ E p u) v avec)

/-- Le principe « modeste » entraîne donc le principe fort. -/
theorem faible_entraine_fort {E : (W → Prop) → W → Prop} (h : Explication E) (f : Faible E) : Fort E :=
  fun p w vrai => Classical.byContradiction (un_fait_brut_suffit h f p w vrai)

/-- Dans l'autre sens, c'est immédiat : les deux principes disent la même chose. -/
theorem fort_entraine_faible {E : (W → Prop) → W → Prop} (f : Fort E) : Faible E :=
  fun p w vrai => ⟨w, vrai, f p w vrai⟩

/-- Les hypothèses ne sont pas contradictoires : un modèle où tout est expliqué, un autre où rien ne l'est. -/
theorem deux_modeles :
    (∃ E : (Unit → Prop) → Unit → Prop, Explication E ∧ Faible E) ∧
    (∃ E : (Unit → Prop) → Unit → Prop, Explication E ∧ ¬ Faible E) :=
  ⟨⟨fun _ _ => True, ⟨fun _ _ _ _ => trivial⟩, fun _ w vrai => ⟨w, vrai, trivial⟩⟩,
   ⟨fun _ _ => False, ⟨fun _ _ _ h => h⟩, fun f => let ⟨_, _, h⟩ := f (fun _ => True) () trivial; h⟩⟩

#print axioms un_fait_brut_suffit
#print axioms faible_entraine_fort
#print axioms fort_entraine_faible
#print axioms deux_modeles

end LogosAudit.ExplicationPossible
