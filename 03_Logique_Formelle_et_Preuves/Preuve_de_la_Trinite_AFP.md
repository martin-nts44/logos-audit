---
titre: "La « preuve de la nécessité de la Trinité » (AFP, 2026)"
domaine: "logique-formelle"
statut_epistemique: "prouve"
auteur_initial: "claude"
verifie_par: "codex"
confiance: "elevee"
derniere_maj: "2026-12-28"
tags: [recherche, trinite, isabelle, lean4, audit]
---

# La « preuve de la nécessité de la Trinité »

**Question directrice :** L'entrée `Axiom_Free_Ontological_Trinity` des archives d'Isabelle (S-149) démontre-t-elle que le nombre 3 s'impose ?

**Réponse courte :** non. La condition appelée `N3` y est **fausse** quelles que soient les interprétations, parce qu'elle demande trois éléments distincts à un type qui n'en a que deux. Cela ne dit rien pour ou contre la Trinité elle-même : seule cette preuve est en cause.

## Ce que dit le fichier

- Les candidats au titre de vérité suprême sont de type `bool`. En Isabelle/HOL, ce type a exactement deux valeurs, vrai et faux.
- `N3` demande trois candidats a, b, c vérifiant `TriSupport_Joint`, qui exige que leurs arguments soient deux à deux **non comparables**.
- La relation de comparaison `≼` est une inclusion d'ensembles, donc tout élément est comparable à lui-même.

## Résultats

1. `[PROUVÉ]` **`N3` est faux.** Parmi trois booléens, deux sont égaux ; leurs arguments sont donc comparables, ce que la définition interdit. Démontré dans Isabelle sur le fichier d'origine non modifié (`Controle.thy`, théorème `N3_faux`). En Lean, `TriniteAFP.N3_faux` réfute une condition nécessaire de `N3` (les trois témoins et leur soutien conjoint, sans les trois clauses finales), quel que soit `H_opt` ; cela suffit. `Hopt3` contient le même obstacle et est réfuté aussi. L'auteur démontre lui-même, dans une autre section, qu'il n'existe pas trois booléens distincts (`no_three_distinct_bools`, l. 989), sans en tirer cette conséquence.
2. `[PROUVÉ]` **`TriuneGod_e0` ne parle pas de trois.** Cette formule n'exige pas que a, b, c soient différents. Elle équivaut à « il existe au moins un candidat » (théorème `triune_un_seul`, en Isabelle et en Lean).
3. Les lemmes qui concluent `N3` (`OnlyN3_from_Hopt3_unboxed`, `force_N3_from_exhaust_and_exclusions`, `N3_forced_clean`, `Trinity_actuality`) sont corrects mais **conditionnels**. Puisque `N3` est faux, leurs hypothèses ne peuvent jamais être toutes réunies.
4. Le cas « quatre ou plus » n'est pas exclu par `noN4` : ce lemme suppose `¬ N4plus` pour conclure `¬ N4plus`.
5. **Ce qui reste vrai chez l'auteur.** Sur un autre type, `P`, abstrait et muni de sa propre opération, la formule `Trinity_nonvacuousP` admet un vrai modèle à trois éléments distincts (`card P = 3`, `card U = 3`). CODEX en a reconstruit un à la main. Mais aux mêmes tailles, la formule contraire a aussi un modèle, et l'auteur l'écrit : la formule n'est « pas imposée par les définitions seules ». Trois est donc **possible** sur `P`, pas nécessaire. D'autres passages donnent « au moins trois si une arête existe », ou une unicité sous hypothèses.

## Portée

- Isabelle n'a commis aucune erreur : le fichier d'origine compile. C'est la lecture du §17.2 qui ne suit pas. Elle affirme que `N3` est « déjà prouvé » ; les quatre lemmes examinés sont des implications dont les hypothèses ne peuvent pas être réunies.
- La théorie elle-même n'est **pas** contradictoire : c'est une condition particulière qui est impossible. Le cas de Gödel en 1970 est différent, puisque ses axiomes se contredisaient (S-005). Voir [[Preuve_Ontologique_Godel]].
- Aucune critique publiée de cette entrée n'a été trouvée le 2026-12-28. L'auteur n'a pas été contacté.

## Ce qui ne peut pas être conclu

- « La Trinité est contradictoire. » Le défaut est dans le codage par des booléens.
- « Les preuves formelles sur Dieu ne valent rien. » C'est justement un contrôle formel qui montre le défaut.

## Contrôles

| Contrôle | État |
| :--- | :--- |
| Transcription Lean (`Trinite_AFP.lean`), sans `sorry` ni `axiom` | fait, `lake build` réussi |
| Isabelle 2026, fichier d'origine du 2026-10-26 : `N3_faux`, `Hopt3_faux`, `triune_un_seul`, sans oracle | fait, session `Controle` construite sans erreur (`isabelle_controle/`) |
| Relecture indépendante, [[REV_T-08_CODEX]] | faite, 3 points mineurs appliqués |

## Sources

S-005, S-149 : voir [[04_Sources_et_References]].

## Liens du coffre
- [[00_INDEX]]
- [[Preuve_Ontologique_Godel]]
- [[Lean4_Squelette]]
- [[Tests_empiriques_de_Dieu]]
- [[04_Sources_et_References]]
