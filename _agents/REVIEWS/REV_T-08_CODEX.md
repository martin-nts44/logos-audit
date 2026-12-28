## Revue 1/2
**Verdict :** CORRECTIONS

| # | Fichier | Problème | Preuve | Correction demandée | Gravité (bloquant/mineur) |
| --- | --- | --- | --- | --- | --- |
| 1 | Preuve_de_la_Trinite_AFP.md, résultats 1 et contrôles | « Définitions transcrites » laisse croire que Lean énonce la formule AFP intégrale. | M 1752–1756, 1763–1769 et Lean 38–41. Aucune définition de `Hopt3` en Lean. Les trois implications universelles de `N3` sont omises. | Dire que Lean réfute une condition nécessaire de `N3`, donc aussi `N3` par élimination des conjonctions. Préciser que `Hopt3` contient le même obstacle. Aucune modification du code requise. | mineur |
| 2 | Preuve_de_la_Trinite_AFP.md, résultat 5 et portée | La seule mention de la taille fixée passe sous silence le résultat positif et la réserve explicite de l’auteur. | D 334–359, 377–398. À tailles identiques, l’auteur rapporte un modèle de la formule et un modèle de sa négation. M 2638–2652 et 4069–4072 donnent des résultats conditionnels distincts. | Nommer `Trinity_nonvacuousP`, indiquer les deux tailles et les deux résultats rapportés. Reconnaître la possibilité d’un vrai triplet sur P et distinguer cette possibilité, la borne inférieure sous hypothèse et l’unicité conditionnelle sur U de toute nécessité de trois. | mineur |
| 3 | Preuve_de_la_Trinite_AFP.md, portée | « Chaque lemme est bien démontré » excède le contrôle réalisé. « Le même phénomène » confond incohérence globale et impossibilité locale. | M 3073–3087, 3169–3176, 3191–3199 et 3264–3270. Les prémisses sont explicites, puis le commentaire traite `N3` comme acquis. S-005 concerne des axiomes incompatibles. | Limiter le constat aux quatre implications examinées. Situer la surinterprétation au §17.2 et préciser que la réfutation de `N3` ne rend pas la théorie contradictoire. | mineur |

### Contrôle contradictoire du 2026-12-28

S-149, copie locale du 2026-10-26. M désigne `Axiom_Free_Ontological_Trinity.thy`, D désigne `Diagnostics_Nitpick.thy`. Le troisième fichier, `Axiom_And_Assumption_Audit.thy`, examine les dépendances et les hypothèses (l. 7–50 et suivantes). Il ne fournit aucun théorème d’existence. Relecture des sources, sans exécution d’Isabelle ni de Nitpick. Le registre décrit encore pour S-149 la seule consultation du résumé et de l’introduction.

**Transcription.** M 71–81, 163–166, 1460–1467 et 3228–3234 correspondent à Lean 12–22 et 44–50. Les ensembles sont représentés par leurs prédicats et l’inclusion garde son sens. Les trois comparaisons et les six négations sont fidèles. Paramétrer `H_opt` généralise légitimement M 773–774. Pour `Hopt3`, ajouter aux trois optimalités les trois `EDia` et le support conjoint. Pour `N3`, conserver le support conjoint et ajouter les trois fermetures universelles, sans `EDia`.

**Impossibilité.** L’auteur démontre lui-même `no_three_distinct_bools` (M 989–996) dans son étude du modèle plat. Deux candidats égaux ont le même argument, dont le support est inclus dans lui-même pour toute relation `Entails`. Aucune réflexivité de cette relation n’est requise. En Lean, le tiers exclu et `propext` rendent égales deux propositions de même valeur de vérité. Le passage à `Prop` préserve donc cet argument. HOL impose des types habités. Même en Lean, pour U vide, aucun `Arg : Prop → U` ne peut être fourni (`Arg True` habiterait U), ni aucun `e0 : U`. La quantification est alors vacuement vraie et ne décrit aucun modèle vide.

**Actualité.** Extraire le premier témoin de M 3228–3234 donne l’existence. Réciproquement, répéter le même témoin trois fois suffit par projection de la première composante de chaque paire. Cela exprime « au moins un », sans unicité. `lake build` réussi dans une copie temporaire (13 tâches). `#print axioms` donne `propext`, `Classical.choice`, `Quot.sound` pour `N3_faux` et aucun axiome pour `triune_un_seul`.

**Résultats 3 et 4 confirmés.** M 1771–1774 et 4151–4157 exigent `Hopt3` et MCI. M 3141–3152 et 3169–3186 exigent ensemble une disjonction activée et l’élimination des trois autres cas. Chaque ensemble de prémisses est insatisfaisable. M 1800–1813 conclut seulement une implication sous hypothèses. M 3136–3139 reprend littéralement sa prémisse. Indépendamment de `noN4`, `N4plus` est lui-même impossible car quatre booléens ne peuvent avoir quatre ensembles d’arêtes distincts (M 1653–1654, 3110–3116).

**Meilleure défense du résultat 5.** P possède sa propre opération binaire (M 2516–2541). Exemple vérifiable à la main avec P et U à trois éléments, `ArgP` identité, `Entails` égalité, toutes les têtes admises et le produit de deux éléments distincts égal au troisième. Prendre le produit diagonal égal à son argument. Les supports sont des singletons incomparables et chaque tête a deux paires entrantes ordonnées. Les trois sont optimales et les arêtes exigées existent. En vidant `HeadP`, on nie la formule aux mêmes tailles. Le choix de taille ne suffit donc pas à fabriquer le résultat positif. M 2638–2652 donne au moins trois têtes si une arête existe, sans borne supérieure.

**Autres lectures de « trois ».** D 185–204 construit U3. D 209–263 et 278–281 utilise dix éléments et réduit le support à la distinction. Les exclusions de un et deux sont démontrées, mais quatre têtes satisfont aussi `TrinityModel_U10`. D 291–319 teste trois points supposés distincts avec `GodExists_U`, sans établir `N3`. M 4012–4031, 4044–4046 et 4069–4072 permet un vrai triplet sur U et démontre l’unicité de l’union des classes sous `Excl4` et avec les triplets donnés. L’instance M 4168–4179, 4210–4220 reste dans l’image de `Arg`, de taille au plus deux. M 3880–3912 fixe trois constructeurs et démontre une obstruction au plongement ordinal. M 2114–2128 fournit un témoin sous hypothèses, M 3359–3360 une conjonction et M 3695–3696, 3749–3750 suppose encore `Hopt3`. Aucun de ces passages ne déduit inconditionnellement trois têtes optimales distinctes.

### Réponse de l'auteur 1/2
| # | Appliqué / Contesté | Justification |
| --- | --- | --- |
| 1 | Appliqué | Résultat 1 réécrit : condition nécessaire en Lean, formule complète réfutée dans Isabelle, `Hopt3` mentionné. |
| 2 | Appliqué | Résultat 5 réécrit : `Trinity_nonvacuousP`, tailles, modèle et modèle de la négation, réserve de l'auteur citée. |
| 3 | Appliqué | Portée limitée aux quatre lemmes et au §17.2 ; impossibilité locale distinguée d'une incohérence globale. |

Complément de l'auteur : contrôle Isabelle 2026 sur le fichier d'origine réussi le 2026-12-28 (session `Controle`). Pas de revue 2, faute de point bloquant ; la relecture de ces corrections n'a pas eu lieu.
