/-!
En français simple. L'argument de Guleserian (1983) dit : si un seul monde possible est rempli d'un mal inutile
qu'aucun être parfait ne laisserait exister, alors un Dieu à la fois nécessaire et parfait n'existe pas du tout.

Ce qui est prouvé ici :
1. le raisonnement est valide (`mal_possible_exclut_dieu`) ;
2. il se retourne exactement : si ce Dieu existe dans un seul monde, ce mal n'est possible nulle part
   (`dieu_possible_exclut_mal`) ;
3. les deux prémisses « Dieu est possible » et « ce mal est possible » ne peuvent pas être vraies ensemble, et
   chacune, prise seule, est cohérente (`chacune_seule_est_coherente`).

Ce qui n'est PAS prouvé : laquelle des deux est vraie. La logique dit seulement qu'il faut choisir.
« Je peux le concevoir » ne suffit donc pas pour les deux à la fois.
-/

namespace LogosAudit.MalPossible

variable {W : Type}

/-- Dieu, s'il existe quelque part, existe partout (être nécessaire, logique S5). -/
def Necessaire (Dieu : W → Prop) : Prop := (∃ w, Dieu w) → ∀ w, Dieu w

/-- Un être parfait ne laisse exister aucun mal inutile dans un monde où il existe. -/
def Parfait (Dieu Mal : W → Prop) : Prop := ∀ w, Dieu w → ¬ Mal w

/-- Un seul monde possible avec ce mal suffit : ce Dieu n'existe dans aucun monde. -/
theorem mal_possible_exclut_dieu {Dieu Mal : W → Prop} (n : Necessaire Dieu) (p : Parfait Dieu Mal)
    (mal : ∃ w, Mal w) : ∀ w, ¬ Dieu w := by
  obtain ⟨v, hv⟩ := mal
  exact fun w hw => p v (n ⟨w, hw⟩ v) hv

/-- Le même raisonnement, lu dans l'autre sens : un seul monde avec ce Dieu suffit pour que ce mal soit impossible. -/
theorem dieu_possible_exclut_mal {Dieu Mal : W → Prop} (n : Necessaire Dieu) (p : Parfait Dieu Mal)
    (dieu : ∃ w, Dieu w) : ∀ w, ¬ Mal w :=
  fun w hw => p w (n dieu w) hw

/-- Les deux possibilités ne peuvent pas être vraies ensemble. -/
theorem pas_les_deux {Dieu Mal : W → Prop} (n : Necessaire Dieu) (p : Parfait Dieu Mal) :
    ¬ ((∃ w, Dieu w) ∧ ∃ w, Mal w) :=
  fun ⟨d, _, hm⟩ => dieu_possible_exclut_mal n p d _ hm

/-- Chacune, seule, est cohérente avec les définitions : la logique ne choisit pas. -/
theorem chacune_seule_est_coherente :
    (∃ Dieu Mal : Unit → Prop, Necessaire Dieu ∧ Parfait Dieu Mal ∧ ∃ w, Dieu w) ∧
    (∃ Dieu Mal : Unit → Prop, Necessaire Dieu ∧ Parfait Dieu Mal ∧ ∃ w, Mal w) :=
  ⟨⟨fun _ => True, fun _ => False, fun _ _ => trivial, fun _ _ h => h, (), trivial⟩,
   ⟨fun _ => False, fun _ => True, fun ⟨_, h⟩ => h.elim, fun _ h => h.elim, (), trivial⟩⟩

/-- Sans la nécessité, rien ne suit : un Dieu parfait mais non nécessaire coexiste avec un autre monde mauvais. -/
theorem sans_necessite_rien_ne_suit :
    ∃ Dieu Mal : Bool → Prop, Parfait Dieu Mal ∧ (∃ w, Dieu w) ∧ ∃ w, Mal w :=
  ⟨fun w => w = true, fun w => w = false, fun _ h h' => Bool.noConfusion (h.symm.trans h'), ⟨true, rfl⟩, ⟨false, rfl⟩⟩

#print axioms mal_possible_exclut_dieu
#print axioms dieu_possible_exclut_mal
#print axioms pas_les_deux
#print axioms chacune_seule_est_coherente
#print axioms sans_necessite_rien_ne_suit

end LogosAudit.MalPossible
