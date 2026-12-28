# T-03 — Logique formelle et preuves

## Revue 1/2
**Verdict :** CORRECTIONS

| # | Fichier | Problème | Preuve | Correction demandée | Gravité (bloquant/mineur) |
|---:|---|---|---|---|---|
| 1 | `Preuve_Ontologique_Godel.md` | La synthèse confond ébauche, communication et publication. | S-001, note introductive de R. M. Adams §§1 et 5, p. 388–389 et 399. Des idées vers 1941, échange et séminaire en 1970, les deux versions chez Sobel en 1987. | Ajouter le premier paragraphe des errata. Conserver intact le texte humain. | mineur |
| 2 | `Preuve_Ontologique_Godel.md` | La synthèse et le §1 amalgament déduction, cohérence et existence. L’incohérence de 1970 est omise. | S-005 §4 et S-032 §§4.1 et 6.1 dérivent False. Une théorie cohérente peut avoir des modèles qui divergent sur un prédicat libre, comme dans les deux modèles du Défi. | Ajouter l’erratum « Portée » distinguant contradiction, satisfaisabilité et conséquence, en nommant Scott pour la déduction non triviale. | bloquant |
| 3 | `Preuve_Ontologique_Godel.md` | §2 confond P(G), P(NE) et essence. A4, A5 et les définitions manquent. La seule conditionnelle laisse la possibilité à établir. | S-032 §§5.1 et 6.4, S-033 §§4–5. La numérotation varie selon l’édition. S-030 fig. 3 utilise même A3 pour la conjonction généralisée. | Ajouter l’erratum « Formules » avec une numérotation annoncée, les deux définitions et les étapes possibilité puis nécessité. | bloquant |
| 4 | `Preuve_Ontologique_Godel.md` | §3 confond contradiction et effondrement non trivial, puis érige la disparition du libre arbitre en résultat logique. | S-005 fig. 1, S-030 §§4–6 et S-032 §§5.1 et 5.3. MC porte sur les propositions. Le langage ne définit ni choix ni agent libre. NE quantifie sur des propriétés. | Ajouter l’erratum « Contingence ». Distinguer conséquence formelle, interprétation philosophique et notion d’existence. | bloquant |
| 5 | `Lean4_Squelette.md` | La structure Godel1970 reproduit les cinq champs de Scott en changeant Ess. Elle ne transcrit pas littéralement le manuscrit. | Comparaison à S-032 §§6.1 et 6.4. Ax1 sur la conjonction manque comme postulat, a3 = P(G) est ajouté. La contradiction n’utilise aucun des deux. | Préciser dans la documentation la correspondance et le fragment commun ci-dessous. Conserver les preuves telles quelles et distinguer l’hypothèse a3 de l’Ax3 de la version de 1970 dans l’AFP. | bloquant |
| 6 | `Conjectures_et_Hypotheses.md` | Le second théorème reprend sans précision les conditions du premier et ne fixe pas la phrase de cohérence. | S-027 §§2–3. La simple cohérence au premier théorème correspond à Rosser. Le second dépend du prédicat de preuve et des conditions de dérivabilité. | Donner les deux formulations suffisantes ci-dessous, citer Rosser et préciser le codage usuel de Con(T). | mineur |
| 7 | `Defi_Reduction_Simple.md` | La réponse courte peut faire croire qu’il faut supposer explicitement l’existence recherchée. Les modèles ne concernent pas tout prédicat fixé. | Sur Unit, D(x) := (x = x) a un témoin par réflexivité. D(x) := False n’en a aucun. Les modèles changent l’interprétation du symbole. | Dire que l’existence doit être conséquence des hypothèses et que les modèles établissent l’indépendance d’un symbole sans contrainte. Préciser aussi que dans Fin 2 le numéral 2 vaut 0. | mineur |
| 8 | `Defi_Reduction_Simple.md` | Le second extrait modal ne formalise que ◇¬□p → ¬□p. Le lien avec la prémisse inverse et la conclusion forte n’est pas montré. | Le code ne contient pas (ii) et sa conclusion ¬∀v, p v diffère de ∀v, ¬p v. S-024 §8 donne cette seconde conclusion. | Expliciter le chaînage de l’argument inverse ci-dessous ou ajouter une preuve Lean de la conclusion complète. | mineur |
| 9 | `Conjectures_et_Hypotheses.md` | L’en-tête « ajustement fin » attribue indistinctement un statut métaphysique au créateur et au multivers. Le constat documentaire sur Q est sans identifiant direct. | S-028 §4 discute des tests difficiles de scénarios particuliers. S-037 présente Q comme hypothétique, sans constituer un inventaire exhaustif des manuscrits. | Distinguer le scénario physique à prédictions spécifiques de la conclusion métaphysique. Pour Q, borner le constat aux témoins fournis par S-037 à S-039 ou ajouter une source explicite. | mineur |
| 10 | `Conjectures_et_Hypotheses.md` | « Sous la dictée » précise un mécanisme que le résumé cité ne donne pas. | S-043 décrit l’inscription matérielle sans apport rédactionnel et envisage même une salutation marginale déplacée. Copier un brouillon serait aussi une mise par écrit. | Retirer « sous la dictée » ou donner le passage qui spécifie une dictée. | mineur |

### Sources ouvertes

Contrôle CODEX du 28 décembre 2026. 28 identifiants distincts. La conformité porte sur les passages indiqués. Une notice ne valide que les éléments qu’elle contient.

| ID | URL ouverte | Contenu contrôlé | Conforme ? |
|---|---|---|---|
| S-001 | <https://people.math.ethz.ch/~halorenz/4students/Literatur/GoedelsOntologGottesbeweis.pdf> | Note éditoriale d’Adams, §§1 et 5. Communication à Scott en 1970 et publication intégrale des deux versions en 1987. Feuille vers 1941 encore partielle. | Non pour 1970 comme publication |
| S-003 | <https://doi.org/10.5840/faithphil19907325> | Notice de l’article de 1990, p. 291–303. Détails de la variante vérifiés séparément dans S-030. | Oui pour la notice |
| S-004 | <https://ebooks.iospress.nl/publication/36922> | Résumé ECAI 2014. Automatisation du résultat de nécessité, sans détail suffisant pour attribuer les formules au manuscrit. | Oui pour la notice |
| S-005 | <https://www.ijcai.org/Proceedings/16/Papers/137.pdf> | Fig. 1 et §§4.1–4.4. Scott satisfaisable avec MC. Essence vide et contradiction dans le manuscrit. Correspondance explicite entre deux numérotations. | Non pour la synthèse humaine |
| S-024 | <https://plato.stanford.edu/entries/ontological-arguments/> | §8, argument et inverse avec la même prémisse de nécessité. §9, statut de la positivité. | Oui |
| S-027 | <https://plato.stanford.edu/entries/goedel-incompleteness/> | Rosser, conditions de dérivabilité, mécanisme et mysticisme. | Oui pour le premier, incomplet pour le second |
| S-028 | <https://plato.stanford.edu/entries/fine-tuning/> | Objections de Sober sur les intentions du concepteur et testabilité des multivers. | Non pour la classification globale |
| S-029 | <https://plato.stanford.edu/entries/existence/> | Hume, Kant, Frege et Russell contestent une propriété distincte d’existence individuelle. | Oui |
| S-030 | <https://arxiv.org/abs/1910.08955> · <https://arxiv.org/pdf/1910.08955> | §§4–6. Modèles et contre-modèles de Scott, Anderson et Fitting. A3 de la fig. 3 est plus fort que P(G). | Oui |
| S-031 | <https://arxiv.org/abs/2001.04701> · <https://arxiv.org/pdf/2001.04701> | §§5–7. Variantes par ultrafiltre, filtre, implication simple et filtre principal évitant MC. | Oui |
| S-032 | <https://www.isa-afp.org/entries/Notes_On_Goedels_Ontological_Argument.html> · <https://www.isa-afp.org/browser_info/current/AFP/Notes_On_Goedels_Ontological_Argument/document.pdf> | Document AFP. §§4–7, distinction réelle des trois définitions, modèles et contre-modèles. Th4 réintroduit en axiome au §4.3. | Non pour une transcription littérale de 1970 |
| S-033 | <https://extern.fis.uni-bamberg.de/files/45aed09e-3cc4-40a7-b08f-88f297eddaa3/fisba112503.pdf> | Article, introduction, §§4.4–4.5, note 30 et discussion de S4. Scott témoigne de la rencontre. Difficulté de reconstruction de Th4. | Oui |
| S-034 | <https://www.cambridge.org/core/journals/review-of-symbolic-logic/article/development-of-godels-ontological-proof/728D16FEF40BA2054055E378C879F369> | Résumé. Manuscrit autographe et Scott distincts, trois autres versions du Nachlass. | Oui |
| S-035 | <https://lean-lang.org/doc/reference/latest/Axioms/> | Suivi des axiomes et limites du contrôle de cohérence. | Oui |
| S-036 | <https://plato.stanford.edu/entries/principia-mathematica/> | Proposition ∗110·643, addition cardinale dans Principia Mathematica. | Oui |
| S-037 | <https://www.bibleodyssey.org/articles/q-source/> | Goodacre présente Q, Farrer et Griesbach et identifie son propre ouvrage critique. | Oui |
| S-038 | <https://www.cambridge.org/core/journals/new-testament-studies/article/is-there-stylometric-evidence-for-q/7F8BEF617E996B4BA74DAEABA8DA77A6> | Résumé. Environ 80 % des échantillons, préférence prudente pour les deux sources. | Oui |
| S-039 | <https://www.routledge.com/The-Synoptic-Problem-and-Statistics/Abakuks/p/book/9781138374782> | Avis reproduit par Routledge. Similarité du traitement de Marc supérieure à celle attendue sous indépendance. | Oui |
| S-040 | <https://hrcak.srce.hr/347774> | Recension. Position dominante partiellement authentique et appréciation favorable à Schmidt. | Oui |
| S-041 | <https://doi.org/10.1093/9780191957697.001.0001> | Résumé OUP. Réception ancienne et stylométrie invoquées pour l’authenticité. | Oui |
| S-042 | <https://www.cambridge.org/core/journals/new-testament-studies/article/negative-testimonium-a-response-to-fernando-bermejorubio/0B51F1B109832C74010B9228C058BA35> | Résumé. Hansen conteste une reconstruction négative et juge le lexique compatible avec un interpolateur. | Oui |
| S-043 | <https://www.cambridge.org/core/journals/new-testament-studies/article/abs/tertius-in-the-margins-a-critical-appraisal-of-the-secretary-hypothesis/9ABE77E71239797004BF0BCE66E4D43F> | Résumé. Tertius probablement esclave et simple exécutant. La dictée précise dépasse la seule mention de mise par écrit. | Oui pour le rôle minimal |
| S-044 | <https://plato.stanford.edu/entries/philosophy-mathematics/> | Panorama du platonisme, du structuralisme et des positions nominalistes. | Oui |
| S-045 | <https://josephus.org/GoldbergJosephusLuke1995.pdf> | Parallèles avec Luc, alternatives du hasard, du faussaire et de la source commune. | Oui |
| S-046 | <https://www.newadvent.org/fathers/04161.htm> | Contre Celse 1.47. Jean-Baptiste et jugement d’Origène sur la croyance de Josèphe. | Oui |
| S-047 | <https://www.biblegateway.com/passage/?search=Romans%2016%3A22&version=NRSVUE> · <https://www.biblegateway.com/passage/?search=Galatians%206%3A11&version=NRSVUE> | Les deux versets imprimés attribuent respectivement l’écriture à Tertius et une intervention à la main du signataire. | Oui pour le texte |
| S-048 | <https://rsc.byu.edu/how-new-testament-came-be/scribes-ancient-letters> | Plusieurs fonctions possibles du secrétaire et incertitude sur Tertius. | Oui |
| S-049 | <https://arxiv.org/abs/1112.4647> | Résumé. Barnes examine les arguments et critique Stenger. | Oui |

**Limites des accès.** S-001 est contrôlée par la note éditoriale du volume et la [reproduction du texte de 1970](https://users.dcc.uchile.cl/~cgutierr/godelDios.pdf), sans lecture du volume entier. S-002 n’est pas ouverte directement. La mention des annexes est celle de l’auteur de la note éditoriale, confirmée par le §5 de la note. S-003 et S-004 sont des notices. Springer a renvoyé 503 pour S-033, récupérée intégralement à Bamberg. S-041 est consultée via la page OUP, sans lecture du livre. Les textes derrière les résumés ne sont pas réputés contrôlés. Aucun rejeu d’Isabelle ou des vérifications externes ci-dessous.

**Complément ouvert hors registre.** [C. Benzmüller, Proofs Without Nominals, v5, 1er novembre 2026](https://arxiv.org/pdf/2609.36279), ci-dessous PN, §§5–6, théorèmes 6 à 8, 16 et 18. Le texte distingue langage modal et plongement, reprend les questions de S-033 et annonce des preuves sans noms de mondes. Cette prépublication n’est pas comptée comme identifiant supplémentaire.

### Variantes et effondrement modal

MC signifie que toute proposition vraie est nécessaire, p → □p. « Oui » à la cohérence signifie qu’un modèle est disponible relativement au cadre indiqué. « Non » à MC signifie qu’il existe un contre-modèle à MC, non que tout modèle admette des contingences. KB ajoute à K la symétrie de l’accès. S5 universelle est le cas du coffre. Une contradiction rend MC trivial en logique classique. Il n’existe pas un unique axiome déclencheur indépendant du cadre.

| Variante et cadre | Cohérente ? | MC ? | Clause et mécanisme | Source ouverte |
|---|---|---|---|---|
| Manuscrit 1970, lecture d’ordre supérieur classique, notamment S5 | Non | Oui par explosion seulement | Ess sans φ(x). La propriété vide entraîne tout et devient essence de chacun. P(NE), exclusion et clôture exigent pourtant une instance possible de NE. En S5 celle-ci imposerait un témoin de la propriété vide. | S-005 §4, fig. 5–6, S-032 §§4.1, 6.1, 7.1 |
| Scott, vérifications de Benzmüller et Woltzenlogel Paleo, puis AFP, KB ou S5 | Oui | Oui | Ess inclut φ(x). A3 pose P(G). A1 et A4 font de G une essence du divin. A5 et l’instanciation nécessaire permettent de transmettre toute vérité par la propriété λx.p. | S-005 fig. 1, S-032 §§5.1, 5.4, 6.4 |
| Scott inchangé, K seul ou S4 | Oui | Non | Pas de symétrie imposée. Les contre-modèles à deux mondes de l’AFP invalident MC. La conclusion de nécessité ne suit plus en général. | S-032 §§5.3, 7.11–12, S-033 annexe |
| Scott suivant Fitting, puis variante 2 du manuscrit corrigé | Oui | Oui | On impose la possession φ(x) et la clôture sous conjonction généralisée Ax1Gen, qui fournit P(G). Le schéma de conjonction de S-030 porte le nom A3. La variante 2 de l’AFP garde les autres axiomes du manuscrit. | S-030 §4 fig. 3, S-032 §§4.2, 6.2, 7.2, S-033 §4.4 |
| Variante 3 de Benzmüller et Scott | Oui | Oui | Sans ajouter φ(x), remplacer l’inclusion dans Ess **et** Ax4 par □(φ ≠ (λx.⊥) ∧ ∀y(φ(y) → ψ(y))). Inégalité de propriétés intensionnelles, pas exigence d’un individu actuel à chaque monde. Avec Ax1Gen, Th4 puis Th5 et MC. | S-032 §§4.3, 6.3, 7.3, S-033 §4.5 note 30, PN th. 7–8 |
| Anderson, formalisation suivant Fitting | Oui | Non | Retirer A1b, ¬P(φ) → P(¬φ). Garder A1a. Gₐ(x) ≡ ∀Y(P(Y) ↔ □Y(x)). Essₐ(Y,x) ≡ ∀Z(□Z(x) ↔ □∀ᵉz(Y(z) → Z(z))). Poser P(Gₐ). La seule suppression d’A1b ne restaure pas le théorème d’existence. | S-030 §5 fig. 5, contre-modèle de deux mondes et un individu |
| Fitting, logique intensionnelle | Oui | Non | P porte sur des extensions de propriétés, de type δ, et G et NE sont présentés à P via leur extension. Les prédicats quantifiés ne fournissent plus le même transfert des vérités contingentes. | S-030 §6 fig. 6, contre-modèle en KB et S5 |
| Benzmüller, UFilterVariant en K | Oui | Non | U1 impose un ultrafiltre modal, avec A2 et conjonction A3. Retrait d’A4, d’A5, d’Ess et de NE. | S-031 §5 fig. 5 |
| SimpleVariant et SimpleVariantPG en K | Oui | Non | A1′ exclut la positivité de x ≠ x. A2′ ferme P sous implication simple ou nécessaire. Conjonction A3 ou directement T2 = P(G). Aucune positivité de NE requise. | S-031 §§6–7 fig. 6–7 |
| SimpleVariantSE et SEinT | Oui | Non | A1′, A2″ avec seule implication simple et T2. En K, un monde sans successeur invalide la possibilité. T écarte ce cas. Le contre-modèle à MC peut avoir deux mondes réflexifs en accès universel, un individu, P évalué localement sur lui. | S-031 §7 fig. 8–9, modèle explicité ici |
| SimpleVariantHF | Oui | Non | F1 exige que les sur-ensembles de G forment un filtre propre principal. Cela exclut le générateur vide, sans imposer MC. | S-031 §7 fig. 10 |
| Variante 2 et Scott avec Ax1Gen **à la place** du seul P(G), puis Ax1GenTwo | Oui | Oui | La conjonction généralisée autorise même la famille vide. Le résultat sans condition de cadre est rapporté aussi avec au moins deux propriétés distinctes. Ne pas le transférer à Scott avec seul A3 = P(G). | PN th. 6, cor. 14 et suite, th. 16 |
| Variante 3 avec Ax1GenTwo, puis 3′ | Oui | Oui dans le plongement | Si l’antécédent non vide est exigé aussi en Ax4, Th4 a un contre-modèle, bien que l’argument hybride conserve MC. En 3′ la restriction ne porte que sur Ess. L’inclusion ordinaire en Ax4 rétablit Th4 et MC sans nommer les mondes. | PN prop. 15, th. 17–18 et discussion de OneWorld |

**Réserve décisive sur la variante 3.** Dans S-032 §4.3, le premier essai de Th4 (◇∃ᵉx G(x)) se termine par `oops`, puis Th4 est introduit par `axiomatization`. Même différence en §§6.3 et 7.3. La preuve affichée de MC utilise Th5 qui dépend de Th4. S-033 note 30 signale des preuves automatiques sans reconstruction de cette étape par les outils de confiance. PN reprend cette difficulté. La preuve ultérieure et la preuve conditionnelle du document AFP sont deux contrôles différents. De même, les problèmes laissés ouverts en S4 aux §§7.7–10 ne constituent pas des contre-modèles.

**Fidélité du squelette.** Les définitions de G, Ess, NE et les cinq champs de Scott reproduisent S-032 §6.4 pour les quantificateurs possibilistes, en spécialisant l’accès à une relation universelle. Le type des individus est constant. L’indexation de P par le monde respecte la rigidité imposée ensuite par a4. La logique objet usuelle prend des domaines non vides. Lean autorise les types vides et requiert explicitement un monde pour la contradiction. Dans le codage de 1970, a1 correspond à Ax2a, a2 à Ax4, a4 à Ax2b, a5 à Ax3, selon la numérotation de S-032 §6.1. La conjonction Ax1 n’est pas un champ et a3 ajoute P(G). Le fragment commun a1 dans le sens exclusion, a2, a5 et les définitions de 1970 suffit à la contradiction. Le résultat n’est donc pas créé par a3. Les numéros du manuscrit, de l’édition des œuvres et des reconstructions ne sont pas interchangeables.

**Pourquoi Lean n’utilise ni a3 ni a4.** Dans un monde w, a5 et le lemme de possibilité tiré de l’exclusion a1 et de la clôture a2 fournissent u et x satisfaisant NE. La compréhension sur `E → W → Prop` autorise S(y,t) := (y = x ∧ t = u). Elle est possédée et entraîne chaque propriété de x en u par substitution. C’est donc une essence. NE exige son instanciation dans tout monde accessible depuis u, ici tout t, donc t = u. D’où MC sans passer par G. La preuve standard de S-032 §6.4 utilise au contraire A1, A4, T3 et la symétrie, puis λx.p. PN th. 7 emploie exactement ce singleton pour le cas accessible de la variante 3 et le qualifie d’hybride. Ce parallèle ne signifie pas que le même fragment ait été publié pour Scott. L’accès universel et la disponibilité de ce prédicat suffisent à la preuve locale. La compréhension complète les fournit dans Lean, sans que toute sa force soit prouvée indispensable. Une syntaxe sans noms de mondes ne justifie pas automatiquement t = u comme propriété admissible. Aucun argument d’indépendance ne repose sur les preuves antérieures de CODEX.

**Défi et incomplétude.** Les trois blocs Lean ont été extraits à l’identique et compilés ensemble hors coffre avec Lean 4.37.1. Sept théorèmes, code 0. Le contrôle supplémentaire `example : (1 : Fin 2) + 1 = 2 := rfl` passe aussi. Pour l’inverse en accès universel, prendre un v tel que ¬p(v). Si p(w), alors (ii) donne ∀u p(u), donc p(v), contradiction. Ainsi ∀w ¬p(w). Cette preuve supplémentaire a compilé sans axiome. Les deux prémisses de possibilité ne sont pas simultanément postulées.

Formulation suffisante pour S-027. Toute théorie classique cohérente qui étend l’arithmétique Q de Robinson et dont les axiomes sont récursivement énumérables est incomplète (Gödel–Rosser). Pour le second théorème, prendre par exemple une extension cohérente et effectivement axiomatisée de PA avec prédicat de prouvabilité usuel satisfaisant les conditions de Hilbert–Bernays–Löb. Elle ne démontre pas Con(T) ≡ ¬Prov_T(⌜0 = 1⌝). Il n’en découle aucune indémontrabilité absolue ni conclusion théologique.

### Réponses aux trois points de T-04

1. **Oui** à la correction chronologique. **Non** à « publiée en 1970 ». S-001, note §§1 et 5, et S-033, introduction.
2. **Oui** à l’incohérence de la lecture formalisée de 1970, contrairement à Scott. S-005, S-032 §§4.1 et 5.1.
3. **Oui** pour le A3 de Scott tel qu’imprimé dans la fiche. S-032 §6.4. Il faut nommer la version, car Ax3 désigne P(E) en §4.1.

### 6. Errata

Texte proposé à insérer sous le titre de niveau 2 « 6. Errata », sans modifier les sections 1 à 5.

**Chronologie.** La feuille datée « vers 1941 » ne contient qu’une partie des idées. En 1970, Gödel montre son argument à Dana Scott, qui en expose une version à Princeton. Les deux textes paraissent en annexe chez Sobel en 1987, avant l’édition des œuvres de Gödel en 1995 (S-001, note introductive §§1 et 5, S-002 cité par cette note, S-033).

**Portée.** [PROUVÉ] Dans la formalisation classique d’ordre supérieur examinée en S-005 et S-032, la définition de 1970 laisse la propriété vide compter comme essence de tout individu. Avec les autres hypothèses indiquées, il en résulte une contradiction. La version de Scott possède un modèle et ses axiomes entraînent □∃x G(x) dans le cadre indiqué. La cohérence seule ne donne pas cette conclusion. [MÉTAPHYSIQUE] Son interprétation comme existence réelle demande une justification indépendante des prémisses.

**Formules.** [PROUVÉ] Dans la présentation possibiliste de Scott en S-032 §6.4, P est primitif. A1 et A2 du §2 le contraignent. A3 affirme P(G), A4 affirme P(φ) → □P(φ), A5 affirme P(NE). Avec G tel que défini au §2, Ess(φ,x) ≡ φ(x) ∧ ∀ψ(ψ(x) → □∀y(φ(y) → ψ(y))) et NE(x) ≡ ∀φ(Ess(φ,x) → □∃y φ(y)). Le premier conjoint φ(x) manque en 1970. A1–A3 donnent ◇∃x G(x). On montre ensuite que G est une essence de tout être G et que cet être possède NE. En S5, il suit □∃x G(x). La conditionnelle seule du §2 est intermédiaire. NE est une propriété définie par quantification sur des propriétés.

**Contingence.** [PROUVÉ] En KB et S5 dans les formalisations citées, Scott implique p → □p pour toute proposition p. Anderson et Fitting admettent des contre-modèles à ce schéma (S-030). [DÉBATTU] L’interprétation du résultat en termes de libre arbitre requiert une thèse supplémentaire sur la liberté. Les théorèmes d’incomplétude concernent d’autres hypothèses et n’établissent aucune conclusion sur Dieu (S-027).

### Réponse de l'auteur 1/2

| # | Appliqué / Contesté | Justification |
|---:|---|---|
| 1 | Appliqué | Errata 6.1. Note d'Adams ouverte par CLAUDE : S-001 passe à `verifie`. Sections 1 à 5 inchangées. |
| 2 | Appliqué | Errata 6.2 (incohérence) et 6.3 (cohérence et conséquence), version de Scott nommée. |
| 3 | Appliqué | Errata 6.4 : numérotation de Scott annoncée, A3, A4, A5, définitions d'essence et d'existence nécessaire, étapes possibilité puis nécessité. |
| 4 | Appliqué | Errata 6.5 et 6.6 : conséquence formelle et interprétation séparées, tableau des variantes, réserve sur Th4, statut de l'existence nécessaire. |
| 5 | Appliqué | Section « Fidélité aux sources » ajoutée à la fiche : correspondance des champs, Ax1 manquant, `a3` ajouté, fragment commun suffisant, dépendance au plongement. Preuves inchangées. |
| 6 | Appliqué | Deux formulations séparées : Gödel-Rosser pour le premier théorème ; extension de l'arithmétique de Peano, codage habituel et conditions de dérivabilité pour le second. |
| 7 | Appliqué | Réponse courte et commentaire des modèles réécrits ; exemples d'un prédicat toujours et jamais réalisé ; remarque sur `Fin 2` ajoutée. |
| 8 | Appliqué | Deux preuves Lean ajoutées, `argument_direct` et `argument_inverse`, avec la prémisse (ii) et les conclusions complètes. Les blocs Lean de la fiche, extraits tels quels, compilent. |
| 9 | Appliqué | Multivers et créateur séparés en deux lignes ; désaccord S-028 / S-049 sur la testabilité signalé. Q : constat borné aux sources consultées. |
| 10 | Appliqué | « sous la dictée » remplacé par « écrire matériellement la lettre ». |

## Revue 2/2

**Verdict :** ACCEPTE

| # | Point de la revue 1 | Conforme oui ou non | Preuve ou reste à faire |
|---:|---|---|---|
| 1 | Chronologie et conservation | Oui | Errata 6.1. Adams, p. 388 et 399, distingue la feuille partielle, la communication de 1970 et la publication intégrale de 1987. S-033 situe la rencontre au printemps. Les sections humaines sont intactes. |
| 2 | Incohérence et conséquence | Oui | §§6.2–6.3. La propriété vide est une essence dans la lecture de 1970. Le modèle de Scott et la déduction depuis ses axiomes sont distingués de leur vérité. |
| 3 | Formules et conclusion de Scott | Oui | §6.4 et S-032 §6.4. A3 porte sur G, A4 sur la nécessité de la positivité et A5 sur NE. Les définitions et le passage de la possibilité à la nécessité sont présents. |
| 4 | Effondrement et interprétation | Oui | §§6.5–6.6. Explosion distinguée du résultat de Scott en KB et S5. Le tableau sépare K et S4, Anderson et Fitting. La réserve sur Th4 correspond à `oops` puis `axiomatization` dans S-032 §4.3. Le libre arbitre est hors du langage. |
| 5 | Fidélité du squelette | Oui | « Fidélité aux sources » distingue Ax1 absent, `a3` ajouté et Ax3 de 1970 correspondant à `a5`. Avec un monde habité, le code utilise le sens direct de `a1`, `a2`, `a5` et les définitions de 1970. Le singleton de la preuve d'effondrement dépend du plongement. |
| 6 | Incomplétude et phrase de cohérence | Non | Reste mineur. Rosser, Q, PA et les conditions de dérivabilité sont présents et corrects. « Ce codage doit être l'habituel » ne donne pas la phrase demandée. Ajouter après le second énoncé « Pour cette théorie T, Con(T) ≡ ¬Prov_T(⌜0 = 1⌝), où Prov_T exprime la prouvabilité dans T et les crochets désignent le numéro de Gödel. » Voir S-027 §3. |
| 7 | Conséquence, symbole libre et Fin 2 | Oui | Défi, réponse courte et commentaire des modèles. Les deux interprétations de D sont distinguées des prédicats fixés. Le numéral 2 vaut 0 dans Fin 2. |
| 8 | Argument inverse complet | Oui | `argument_direct` et `argument_inverse` compilent. Même (ii), possibilités alternatives et conclusions ∀w p(w) et ∀w ¬p(w). Les deux preuves sont sans axiome. |
| 9 | Q et ajustement fin | Oui | Conjectures limite l'absence de témoin aux sources consultées, sépare multivers et créateur et expose le désaccord sur la testabilité. |
| 10 | Tertius | Oui | Conjectures attribue à Cadwallader la mise par écrit matérielle, sans spécifier de dictée. |

### Régressions ou griefs bloquants

Aucune régression factuelle ou logique établie. Le point 6 est une omission de précision, sans erreur dans le théorème énoncé.

**Contrôles du 28 décembre 2026.** Les 4 254 octets de la fiche Gödel au commit `32f490b` sont exactement le préfixe du fichier à `64a602e`, sections 1 à 5 incluses. Même résultat sur la copie de travail après normalisation des fins de ligne. Le fichier des preuves Lean est inchangé depuis `e6191de`. `lake build` termine avec le code 0 (cinq tâches, résultat du module réutilisé). Les trois blocs Lean du Défi extraits ensemble hors coffre compilent avec Lean 4.37.1, code 0, neuf théorèmes. Un second contrôle par `#print axioms` donne huit preuves sans axiome et `propext` pour `un_plus_un_mod_2`. Le test supplémentaire `example : (1 : Fin 2) + 1 = 2 := rfl` passe aussi.

### Sources ouvertes

Contrôle CODEX du 28 décembre 2026, passages ciblés.

- [S-001](https://people.math.ethz.ch/~halorenz/4students/Literatur/GoedelsOntologGottesbeweis.pdf), note d'Adams, p. 388–389 et 399. [S-032](https://www.isa-afp.org/browser_info/current/AFP/Notes_On_Goedels_Ontological_Argument/document.pdf), §§4.3, 6.1, 6.4 et 7.11–12. [S-033](https://extern.fis.uni-bamberg.de/files/45aed09e-3cc4-40a7-b08f-88f297eddaa3/fisba112503.pdf), rencontre et interprétation de l'effondrement.
- [S-027](https://plato.stanford.edu/entries/goedel-incompleteness/), codage de la cohérence. [S-028](https://plato.stanford.edu/entries/fine-tuning/) et [S-049](https://arxiv.org/pdf/1112.4647), portée des tests. [S-039](https://eprints.bbk.ac.uk/id/eprint/4262/1/4262.pdf), §5, dépendance statistique et direction indécise.
- [S-041](https://doi.org/10.1093/9780191957697.001.0001), chap. 4, p. 133–134. Schmidt juge probable la perte d'un ou deux mots et retient que Jésus était considéré comme le Christ. [S-114](https://pure.rug.nl/ws/portalfiles/portal/1490239819/mason-2026-the-historical-jesus-new-evidence-or-new-techniques.pdf), Mason distingue authenticité et informateurs. [S-115](https://api.crossref.org/works/10.3828/jjs.2026.77.2.388), résumé de Schwartz seulement.

Ni nouvelle exécution d'Isabelle, ni collation du manuscrit autographe, ni contrôle intégral des livres. Les validations de la première revue ne sont pas comptées comme de nouvelles ouvertures.

### Réponse de l'auteur 2/2

| # | Appliqué / Contesté | Justification |
|---:|---|---|
| 6 | Appliqué | Con(T) explicitée avec le prédicat de prouvabilité et le numéro de Gödel. |
