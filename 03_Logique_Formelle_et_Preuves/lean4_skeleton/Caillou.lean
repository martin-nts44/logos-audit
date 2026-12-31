import Ontologique
import Anderson

/-!
En français simple. Les preuves ontologiques de Gödel (corrigée par Scott) et d'Anderson partent de règles
sur les propriétés « positives » et concluent qu'un être « divin » existe nécessairement.

Ce qui est prouvé ici : prenez n'importe quel objet, par exemple un caillou. On peut appeler « positives » des
propriétés de telle façon que TOUTES les règles soient respectées, et que l'être « divin » de la preuve soit ce caillou,
et lui seul. Pour Anderson, cela marche avec autant de mondes possibles que l'on veut.

Ce qui n'est PAS prouvé : que Dieu n'existe pas, ni que la preuve soit mal construite. Elle est valide. Le résultat
dit seulement que ses règles ne disent pas ce qu'est une perfection : la bonté, le savoir ou la puissance
doivent être ajoutés de l'extérieur. Un défenseur peut les ajouter ; il doit alors les défendre.
-/

namespace LogosAudit

/-- Positivité « du caillou », un seul monde : est positif ce que possède l'objet `c`. -/
def PositifUn {E : Type} (c : E) : Positivite Unit E := fun φ _ => φ c ()

/-- Les cinq règles de Gödel et Scott sont respectées, quel que soit l'objet choisi. -/
theorem caillou_scott {E : Type} (c : E) : Scott (PositifUn c) where
  a1 := fun _ _ => Iff.rfl
  a2 := fun _ _ _ h imp => imp () c h
  a3 := fun _ _ h => h
  a4 := fun _ _ h _ => h
  a5 := fun _ _ ess _ => ⟨c, ess.1⟩

/-- Dans ce modèle, l'être « divin » est exactement l'objet choisi. -/
theorem caillou_scott_divin {E : Type} (c x : E) (w : Unit) : Dieu (PositifUn c) x w ↔ x = c := by
  constructor
  · exact fun h => h (fun y _ => y = c) rfl
  · rintro rfl φ h
    exact h

/-- Positivité « du caillou », autant de mondes que l'on veut : est positif ce que `c` possède dans chaque monde. -/
def PositifTous {W E : Type} (c : E) : Positivite W E := fun φ _ => ∀ v, φ c v

/-- Les règles d'Anderson sont respectées, quel que soit l'objet et quel que soit le nombre de mondes. -/
theorem caillou_anderson {W E : Type} (c : E) : Anderson (PositifTous (W := W) c) := by
  constructor
  · exact fun _ w h1 h2 => h1 w (h2 w)
  · exact fun _ _ _ h imp v => imp v c (h v)
  · exact fun _ _ _ => Iff.rfl
  · exact fun _ _ h _ => h
  · intro _ v φ ess u
    exact ⟨c, (ess φ).mpr (fun _ _ h => h) u⟩

/-- Là encore, l'être « divin » est l'objet choisi, et lui seul. -/
theorem caillou_anderson_divin {W E : Type} (c x : E) (w : W) : DieuStar (PositifTous c) x w ↔ x = c := by
  constructor
  · exact fun h => (h (fun y _ => y = c)).mpr (fun _ => rfl) w
  · rintro rfl φ
    exact Iff.rfl

/-- Pas d'effondrement dans la version d'Anderson : un fait peut rester contingent à côté du caillou « divin ». -/
theorem caillou_sans_effondrement :
    ∃ (P : Positivite Bool Bool) (p : Bool → Prop), Anderson P ∧ p true ∧ ¬ p false :=
  ⟨PositifTous true, fun v => v = true, caillou_anderson true, rfl, fun h => Bool.noConfusion h⟩

#print axioms caillou_scott
#print axioms caillou_scott_divin
#print axioms caillou_anderson
#print axioms caillou_anderson_divin
#print axioms caillou_sans_effondrement

end LogosAudit
