---
titre: "La « preuve de la nécessité de la Trinité » (AFP, 2026)"
domaine: "logique-formelle"
statut_epistemique: "prouve"
auteur_initial: "claude"
verifie_par: "aucun"
confiance: "moyenne"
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

1. `[PROUVÉ]` (relativement aux définitions transcrites) **`N3` est faux.** Parmi trois booléens, deux sont égaux ; leurs arguments sont donc comparables, ce que la définition interdit. Preuve Lean : `TriniteAFP.N3_faux`, valable quel que soit le prédicat `H_opt`.
2. `[PROUVÉ]` (même réserve) **`TriuneGod_e0` ne parle pas de trois.** Cette formule n'exige pas que a, b, c soient différents. Elle équivaut à « il existe au moins un candidat » (`TriniteAFP.triune_un_seul`).
3. Les lemmes qui concluent `N3` (`OnlyN3_from_Hopt3_unboxed`, `force_N3_from_exhaust_and_exclusions`, `N3_forced_clean`, `Trinity_actuality`) sont corrects mais **conditionnels**. Puisque `N3` est faux, leurs hypothèses ne peuvent jamais être toutes réunies.
4. Le cas « quatre ou plus » n'est pas exclu par `noN4` : ce lemme suppose `¬ N4plus` pour conclure `¬ N4plus`.
5. Le « modèle authentique » de la Trinité est trouvé sur un **autre** type, `P`, abstrait, avec l'option `card P = 3` : le nombre d'éléments est fixé à la main.

## Portée

- Isabelle n'a commis aucune erreur : chaque lemme est bien démontré. C'est la lecture qu'en fait le texte qui ne suit pas. Le fichier affirme avoir « déjà prouvé N3 » ; il a prouvé des implications dont la prémisse est impossible.
- Le même phénomène a été trouvé en 2013 dans le manuscrit de Gödel de 1970 (S-005), où les axiomes se contredisaient. Voir [[Preuve_Ontologique_Godel]].
- Aucune critique publiée de cette entrée n'a été trouvée le 2026-12-28. L'auteur n'a pas été contacté.

## Ce qui ne peut pas être conclu

- « La Trinité est contradictoire. » Le défaut est dans le codage par des booléens.
- « Les preuves formelles sur Dieu ne valent rien. » C'est justement un contrôle formel qui montre le défaut.

## Contrôles

| Contrôle | État |
| :--- | :--- |
| Transcription Lean (`Trinite_AFP.lean`), sans `sorry` ni `axiom` | fait, `lake build` réussi |
| Contrôle dans Isabelle sur le fichier d'origine | en cours |
| Relecture indépendante (CODEX) | demandée |

## Sources

S-005, S-149 : voir [[04_Sources_et_References]].

## Liens du coffre
- [[00_INDEX]]
- [[Preuve_Ontologique_Godel]]
- [[Lean4_Squelette]]
- [[Tests_empiriques_de_Dieu]]
- [[04_Sources_et_References]]
