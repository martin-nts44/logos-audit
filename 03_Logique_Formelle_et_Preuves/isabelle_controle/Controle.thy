theory Controle
  imports Axiom_Free_Ontological_Trinity.Axiom_Free_Ontological_Trinity
begin

lemma tri_impossible: "\<not> TriSupport_Joint a b c"
  by (cases a; cases b; cases c) (simp_all add: TriSupport_Joint_def LeU_def)

theorem N3_faux: "\<not> N3"
  unfolding N3_def using tri_impossible by blast

theorem Hopt3_faux: "\<not> Hopt3 a b c"
  unfolding Hopt3_def using tri_impossible by blast

theorem triune_un_seul: "TriuneGod_e0 \<longleftrightarrow> (\<exists>x. H_opt x)"
  unfolding TriuneGod_e0_def by blast

ML \<open>
  val _ = List.app (fn th =>
    writeln (Thm.string_of_thm @{context} th ^ " | oracles: " ^
      string_of_int (length (Thm_Deps.all_oracles [th]))))
    [@{thm N3_faux}, @{thm Hopt3_faux}, @{thm triune_un_seul}]
\<close>

end
