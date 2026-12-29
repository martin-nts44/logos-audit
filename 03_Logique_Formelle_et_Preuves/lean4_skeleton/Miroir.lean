/-
  Test du miroir (D-006) : bonnes réponses de la partie A.

  Fichier écrit par _agents/scripts/miroir.mjs, ne pas modifier.
  Chaque raisonnement est vérifié dans tous les cas possibles. « C » est la conclusion :
  « Dieu existe », « Dieu n'existe pas », ou la même chose pour la planète Neuf.
  La logique est la même dans les quatre cas ; c'est tout l'intérêt du test.
-/

set_option maxRecDepth 100000

namespace Miroir

/-- M01 : la conclusion suit des prémisses. -/
theorem M01_suit : ∀ C P Q R S T : Bool, ((!(!P) || T) && (!(!S) || R) && (!(!C) || !Q) && (!(T) || !R) && (!S || P) && (!(!Q) || !P)) = true → C = true := by decide

/-- M02 : la conclusion suit des prémisses. -/
theorem M02_suit : ∀ C P Q R S T U : Bool, (!(T && !S) && (!(S) || !R) && (!(Q) || T) && !U && (!(!Q) || !P) && (!(!R) || C) && !(!U && !P)) = true → C = true := by decide

/-- M03 : la conclusion suit des prémisses. -/
theorem M03_suit : ∀ C P Q R S T U V : Bool, ((!(Q) || V) && (!(!R) || !V) && (!(!T) || !U) && (!(Q) || U) && (!(!S) || !T) && !(!Q && P) && (!(R) || (!S || C)) && (!(!P) || Q)) = true → C = true := by decide

/-- M04 : la conclusion suit des prémisses. -/
theorem M04_suit : ∀ C P Q R S T U V : Bool, ((!(R) || P) && (!(R) || !P) && (!(!U) || R) && (!(!R) || V) && (!(Q && S) || C) && (!(!Q) || !V) && (!(Q) || (!U || !T)) && (!(!T) || S)) = true → C = true := by decide

/-- M05 : la conclusion ne suit pas. -/
theorem M05_ne_suit_pas : ¬ ∀ C P Q R S T U V : Bool, ((!(S) || U) && !(!P && R) && (!(T) || !V) && (!(!U) || R) && (S || T) && (!(!R) || C) && (!(P) || !Q) && (!(!Q) || V)) = true → C = true := by decide

/-- M06 : la conclusion ne suit pas. -/
theorem M06_ne_suit_pas : ¬ ∀ C P Q R S T : Bool, ((!(!P) || S) && (!(R) || !T) && (!(S) || !T) && (!(!P && !Q) || !S) && !(R && Q) && (!P || C)) = true → C = true := by decide

/-- M07 : la conclusion ne suit pas. -/
theorem M07_ne_suit_pas : ¬ ∀ C P Q R S T U : Bool, ((!(R) || S) && (!(Q) || T) && (!(U) || !T) && (!(!R) || C) && (!(P) || U) && (!(!P) || S) && (!(P) || Q)) = true → C = true := by decide

/-- M08 : la conclusion suit des prémisses. -/
theorem M08_suit : ∀ C P Q R S T : Bool, ((!(!P) || S) && (!(S) || !T) && (!(!P && !Q) || !S) && !(R && Q) && (!(!T) || R) && (!P || C)) = true → C = true := by decide

/-- M09 : la conclusion ne suit pas. -/
theorem M09_ne_suit_pas : ¬ ∀ C P Q R S T U : Bool, ((!(Q) || U) && (!(!U) || P) && (!(R) || !P) && (!(S && !R) || !P) && (!(!P) || T) && (!(!S) || Q) && (!(!C) || !T)) = true → C = true := by decide

/-- M10 : la conclusion suit des prémisses. -/
theorem M10_suit : ∀ C P Q R S T U : Bool, ((!S || C) && (!(!S) || U) && (!(!R) || !T) && Q && (!(R) || !P) && (!(U) || P) && (!(Q) || T)) = true → C = true := by decide

/-- M11 : la conclusion suit des prémisses. -/
theorem M11_suit : ∀ C P Q R S T U V : Bool, ((!(Q) || S) && (!(!R && !P) || !U) && (!(!P) || !R) && (!(!Q) || !V) && (!(!S) || T) && (!(!U) || V) && (!(T) || (!P || C)) && !S) = true → C = true := by decide

/-- M12 : la conclusion suit des prémisses. -/
theorem M12_suit : ∀ C P Q R S T U V : Bool, ((U || !S) && (!(!C) || !R) && !V && (!(Q) || (R || !P)) && (!(!V) || T) && (!(U) || Q) && (!(T) || P) && (!(!S) || Q)) = true → C = true := by decide

/-- M13 : la conclusion ne suit pas. -/
theorem M13_ne_suit_pas : ¬ ∀ C P Q R S T : Bool, ((!(!S) || !T) && !(R && !T) && (!(P) || Q) && !P && (!S || C) && (!(!R) || (!Q || P))) = true → C = true := by decide

/-- M14 : la conclusion suit des prémisses. -/
theorem M14_suit : ∀ C P Q R S T : Bool, ((!(!C) || !Q) && (!(!R) || S) && !(!T && P) && (!(R && !P) || S) && !(!Q && S) && (!(!S) || !T)) = true → C = true := by decide

/-- M15 : la conclusion ne suit pas. -/
theorem M15_ne_suit_pas : ¬ ∀ C P Q R S T U : Bool, ((!(S) || !R) && !(!U && !P) && !U && (!(!R) || C) && !(T && !S) && (!(!Q) || T) && (!(!Q) || !P)) = true → C = true := by decide

/-- M16 : la conclusion suit des prémisses. -/
theorem M16_suit : ∀ C P Q R S T : Bool, ((!S || C) && (!(!S) || !T) && !P && (!(!R) || (!Q || P)) && (!(!P) || Q) && !(R && !T)) = true → C = true := by decide

/-- M17 : la conclusion suit des prémisses. -/
theorem M17_suit : ∀ C P Q R S T : Bool, ((T || S) && (!(R) || S) && (!(!P && !Q) || R) && (!(T) || !Q) && (!(!Q) || !P) && !(S && !C)) = true → C = true := by decide

/-- M18 : la conclusion ne suit pas. -/
theorem M18_ne_suit_pas : ¬ ∀ C P Q R S T : Bool, (!(!T && P) && (!(!R) || S) && (!(!C) || Q) && !(!Q && S) && (!(R && !P) || S) && (!(!S) || !T)) = true → C = true := by decide

/-- M19 : la conclusion suit des prémisses. -/
theorem M19_suit : ∀ C P Q R S T U V : Bool, ((!(R) || U) && (!(U) || P) && (!(!R) || T) && (!(!C) || !V) && (!(Q) || P) && (!(T) || Q) && (S || !P) && (!(S) || V)) = true → C = true := by decide

/-- M20 : la conclusion suit des prémisses. -/
theorem M20_suit : ∀ C P Q R S T U V : Bool, ((!(S) || V) && (!(T) || C) && (!(U) || R) && !(!P && !S) && (!(R) || !V) && (!(S) || U) && (!(P) || !Q) && (!(!Q) || T)) = true → C = true := by decide

/-- M21 : la conclusion ne suit pas. -/
theorem M21_ne_suit_pas : ¬ ∀ C P Q R S T U V : Bool, (!V && (!(U) || Q) && (U || !S) && (!(!S) || Q) && (!(!V) || T) && (!(!C) || !R) && (!(Q) || (R || P)) && (!(T) || P)) = true → C = true := by decide

/-- M22 : la conclusion ne suit pas. -/
theorem M22_ne_suit_pas : ¬ ∀ C P Q R S T U V : Bool, ((!(S) || V) && (!(U) || R) && (!(T) || C) && !(!P && !S) && (!(P) || !Q) && (!(S) || U) && (!(Q) || T) && (!(R) || !V)) = true → C = true := by decide

/-- M23 : la conclusion suit des prémisses. -/
theorem M23_suit : ∀ C P Q R S T U : Bool, ((!(!P) || R) && (!(!U) || R) && (!(!T) || !U) && Q && !(S && !C) && (!(P) || !T) && (!(!S) || (!Q || !R))) = true → C = true := by decide

/-- M24 : la conclusion ne suit pas. -/
theorem M24_ne_suit_pas : ¬ ∀ C P Q R S T U : Bool, (!(S && !C) && (!(P) || !T) && (!(!U) || R) && (!(!P) || R) && Q && (!(!S) || (!Q || !R)) && (!(T) || !U)) = true → C = true := by decide

/-- M25 : la conclusion ne suit pas. -/
theorem M25_ne_suit_pas : ¬ ∀ C P Q R S T U : Bool, ((!(!R) || (P || Q)) && (!(!S) || P) && (!(!Q) || (!S || !T)) && (!(!T) || !U) && (!(C) || Q) && (!(!U) || !R) && (Q || !P)) = true → C = true := by decide

/-- M26 : la conclusion ne suit pas. -/
theorem M26_ne_suit_pas : ¬ ∀ C P Q R S T U V : Bool, ((!(!T) || !V) && (!(!R) || Q) && (!(Q && S) || R) && (!(!C) || V) && (!(R) || P) && (!(!S) || !T) && (!(!U) || !S) && (!(!U) || P)) = true → C = true := by decide

/-- M27 : la conclusion suit des prémisses. -/
theorem M27_suit : ∀ C P Q R S T U : Bool, ((!(!C) || !P) && (U || R) && (!(!R && !S) || P) && T && (!(U) || !Q) && (!(T) || !R) && (!(!Q) || !S)) = true → C = true := by decide

/-- M28 : la conclusion ne suit pas. -/
theorem M28_ne_suit_pas : ¬ ∀ C P Q R S T U V : Bool, ((!(!C) || !V) && (!(S) || V) && (!(R) || U) && (!(!R) || T) && (S || !P) && (!(U) || P) && (!(Q) || P) && (!(Q) || T)) = true → C = true := by decide

/-- M29 : la conclusion suit des prémisses. -/
theorem M29_suit : ∀ C P Q R S T U : Bool, (U && (!(!Q) || (!S || P)) && (!(!T) || S) && (R || !Q) && (!(!Q && P) || C) && (!(U) || !T) && (!(R) || !Q)) = true → C = true := by decide

/-- M30 : la conclusion suit des prémisses. -/
theorem M30_suit : ∀ C P Q R S T : Bool, ((!(T) || Q) && (!S || !Q) && (!(R) || !P) && (P || C) && (!(!R) || S) && T) = true → C = true := by decide

/-- M31 : la conclusion suit des prémisses. -/
theorem M31_suit : ∀ C P Q R S T U V : Bool, ((!(!C) || V) && (!(!S) || !T) && (!(!R) || Q) && (!(P) || !U) && (!(!U) || !S) && (!(R) || P) && (!(!T) || !V) && (!(Q && S) || R)) = true → C = true := by decide

/-- M32 : la conclusion ne suit pas. -/
theorem M32_ne_suit_pas : ¬ ∀ C P Q R S T : Bool, ((!(!P && !Q) || !R) && (!(!Q) || !P) && (T || S) && (!(R) || S) && !(S && !C) && (!(T) || !Q)) = true → C = true := by decide

/-- M33 : la conclusion suit des prémisses. -/
theorem M33_suit : ∀ C P Q R S T U : Bool, ((!(!T) || !U) && (!(!U) || !R) && (Q || !P) && (!(!S) || P) && (!(!Q) || (!S || !T)) && (!(Q) || C) && (!(!R) || (P || Q))) = true → C = true := by decide

/-- M34 : la conclusion ne suit pas. -/
theorem M34_ne_suit_pas : ¬ ∀ C P Q R S T U V : Bool, ((!(!Q) || V) && (!(!S) || T) && (!(!U) || V) && (!(T) || (!P || C)) && (!(Q) || S) && (!(!R && !P) || !U) && (!(!P) || !R) && !S) = true → C = true := by decide

/-- M35 : la conclusion suit des prémisses. -/
theorem M35_suit : ∀ C P Q R S T U V : Bool, ((!(S) || U) && (!(R) || !U) && (!(!Q) || V) && (!(!R) || C) && (!(P) || !Q) && !(!P && R) && (S || T) && (!(T) || !V)) = true → C = true := by decide

/-- M36 : la conclusion ne suit pas. -/
theorem M36_ne_suit_pas : ¬ ∀ C P Q R S T : Bool, ((!(!C) || Q) && (!(!T) || !R) && !S && (!T || P) && (S || !P) && !(Q && R)) = true → C = true := by decide

/-- M37 : la conclusion suit des prémisses. -/
theorem M37_suit : ∀ C P Q R S T U : Bool, ((!(!P) || T) && (!(R) || !P) && (!(S && !R) || !P) && (!(!C) || !T) && (!(Q) || U) && (!(!S) || Q) && (!(P) || !U)) = true → C = true := by decide

/-- M38 : la conclusion suit des prémisses. -/
theorem M38_suit : ∀ C P Q R S T U : Bool, ((!(Q) || T) && (!(!R) || C) && (!(P) || U) && (!(U) || !T) && (!(!P) || S) && (!(P) || Q) && (!(R) || !S)) = true → C = true := by decide

/-- M39 : la conclusion ne suit pas. -/
theorem M39_ne_suit_pas : ¬ ∀ C P Q R S T : Bool, ((!(R && S) || C) && (!P || !T) && (!(!Q) || !S) && (!(!T) || R) && !Q && (!(S) || P)) = true → C = true := by decide

/-- M40 : la conclusion suit des prémisses. -/
theorem M40_suit : ∀ C P Q R S T : Bool, ((!P || !T) && !Q && (!(!Q) || S) && (!(S) || P) && (!(R && S) || C) && (!(!T) || R)) = true → C = true := by decide

/-- M41 : la conclusion ne suit pas. -/
theorem M41_ne_suit_pas : ¬ ∀ C P Q R S T : Bool, ((!(!P) || T) && (!(T) || !R) && (!(!S) || R) && (!(Q) || !P) && (!S || P) && (!(!C) || !Q)) = true → C = true := by decide

/-- M42 : la conclusion ne suit pas. -/
theorem M42_ne_suit_pas : ¬ ∀ C P Q R S T U : Bool, ((!(U) || P) && Q && (!S || C) && (!(R) || !P) && (!(R) || !T) && (!(!S) || U) && (!(Q) || T)) = true → C = true := by decide

/-- M43 : la conclusion suit des prémisses. -/
theorem M43_suit : ∀ C P Q R S T : Bool, ((S || !P) && (!T || P) && (!(!T) || !R) && !S && !(Q && !R) && (!(!C) || Q)) = true → C = true := by decide

/-- M44 : la conclusion ne suit pas. -/
theorem M44_ne_suit_pas : ¬ ∀ C P Q R S T : Bool, ((S || !Q) && (P || C) && (!(T) || Q) && (!(R) || !P) && T && (!(!R) || S)) = true → C = true := by decide

/-- M45 : la conclusion ne suit pas. -/
theorem M45_ne_suit_pas : ¬ ∀ C P Q R S T U V : Bool, (!(!Q && P) && (!(!V) || !R) && (!(R) || (!S || C)) && (!(Q) || V) && (!(!S) || !T) && (!(Q) || U) && (!(!P) || Q) && (!(!T) || !U)) = true → C = true := by decide

/-- M46 : la conclusion ne suit pas. -/
theorem M46_ne_suit_pas : ¬ ∀ C P Q R S T U : Bool, ((!(!R && !S) || P) && T && (!(U) || !Q) && (!(T) || !R) && (!(Q) || !S) && (U || R) && (!(!C) || !P)) = true → C = true := by decide

/-- M47 : la conclusion ne suit pas. -/
theorem M47_ne_suit_pas : ¬ ∀ C P Q R S T U : Bool, ((R || !Q) && (!(Q && P) || C) && U && (!(R) || !Q) && (!(!T) || S) && (!(!Q) || (!S || P)) && (!(U) || !T)) = true → C = true := by decide

/-- M48 : la conclusion ne suit pas. -/
theorem M48_ne_suit_pas : ¬ ∀ C P Q R S T U V : Bool, ((!(S) || !T) && (!(R) || !P) && (!(!U) || R) && (!(!Q) || !V) && (!(!R) || V) && (!(R) || P) && (!(Q) || (!U || !T)) && (!(Q && S) || C)) = true → C = true := by decide

end Miroir
