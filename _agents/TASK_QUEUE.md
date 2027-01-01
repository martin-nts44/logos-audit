# File d'attente des tâches

Règles : [[PROTOCOL]]. Statuts : `TODO | IN_PROGRESS | NEEDS_REVIEW | DONE | BLOCKED_FOR_USER`.

| ID | Domaine | Assigné | Statut | Cycle | Critère de fin |
| :--- | :--- | :--- | :--- | :--- | :--- |
| T-01 | Épistémologie et limites | CLAUDE | DONE | 2/2 | Les 3 fiches de `01_` rédigées ; chaque affirmation étiquetée prouvé / probabiliste / débattu / métaphysique ; sources au registre |
| T-02 | Domaines prouvables par IA | CLAUDE | DONE | 2/2 | Les 8 fiches de `02_` rédigées avec : méthode, ce que l'IA mesure, marge d'erreur, ce que le résultat ne prouve pas, au moins 2 sources |
| T-03 | Logique formelle | CLAUDE | DONE | 2/2 | `Defi_Reduction_Simple` et `Conjectures_et_Hypotheses` rédigées ; fiche Gödel et squelette Lean en place (faits à l'initialisation) et reliés |
| T-04 | Audit de T-01 à T-03 | CODEX | DONE | 2/2 | `REV_T-01_CODEX`, `REV_T-02_CODEX`, `REV_T-03_CODEX` rendues ; script de contrôle liens + YAML dans `_agents/scripts/` qui passe ; variantes du *modal collapse* traitées |
| T-05 | Variante d'Anderson en Lean (D-003) | CLAUDE | DONE | 1/2 | `lake build` passe sans `axiom`, `sorry`, `native_decide` ni `unsafe` ; sortie de `#print axioms` recopiée ; résultat expliqué dans `Lean4_Squelette` ; ligne d'état en section 6 de `Preuve_Ontologique_Godel` |
| T-06 | Le 79 % d'Enoch face au hasard (D-002) | CLAUDE | DONE | 1/2 | Script Node relançable donnant les mêmes chiffres ; extraction du tableau S11 contrôlée par une deuxième lecture indépendante ; section courte dans `Datation_et_Paleographie_IA` |
| T-07 | Tester l'existence de Dieu : état des lieux et plan | CLAUDE | NEEDS_REVIEW | 0/2 | Tests déjà menés recensés, chacun avec source ouverte ; calculs de probabilité refaits ; plan avec critères d'arrêt ; contrôle du coffre sans anomalie |
| T-08 | La « preuve de la Trinité » d'Isabelle (S-149) | CLAUDE | DONE | 1/2 | Condition N3 réfutée dans Lean sur transcription, puis dans Isabelle sur le fichier d'origine ; relecture CODEX |
| T-09 | Dossier d'arguments pour et contre Dieu | CLAUDE | NEEDS_REVIEW | 0/2 | Entrées sourcées et validées par `dossier.mjs` ; deux juges à l'aveugle de fournisseurs différents ; bilan publié avec l'accord entre juges et tout ce qui tient |
| T-10 | Corpus des écritures et des arguments en ligne | CLAUDE | NEEDS_REVIEW | 0/2 | Règles commitées avant collecte ; inventaire des textes contrôlé par script, écarts expliqués ; chaque vidéo lue en entier ou marquée absente ; arguments comparés aux 225 ; arrêt pour accord de l'humain après la phase 1 et les 10 premières vidéos |
| T-11 | Traductions depuis les plus anciens témoins | CLAUDE | NEEDS_REVIEW | 0/2 | Règles et liste de 90 passages commitées avant traduction ; témoin, date et lacunes notés ; deux traductions séparées et un contrôle ; divergences affichées |
| T-12 | Débat entre religions | CLAUDE | NEEDS_REVIEW | 0/2 | Règles commitées avant le débat ; chaque argument attaqué, défendu et contrôlé ; deux juges de fournisseurs différents ; bilan publié avec l'accord entre juges, les faits faux et les questions sans réponse |
| T-13 | Juger et tenter de réfuter les arguments | CLAUDE | NEEDS_REVIEW | 0/2 | Règles commitées avant tout jugement ; 26 entrées jugées par deux fournisseurs ; 75 entrées rejugées par CODEX ; chaque tentative rangée dans `data/revisions/`, réussie ou non ; versions 1 intactes ; accord des juges et témoins publiés |
| T-14 | Site public du projet | CLAUDE | NEEDS_REVIEW | 0/2 | Le site démarre en une commande ; contenu importé des fichiers du dépôt ; parcours complet d'une proposition testé ; aucun e-mail réel ; tests d'accessibilité et de sécurité ; pages ouvertes et regardées sur ordinateur et téléphone |
| T-15 | Mémoire du projet | CLAUDE | NEEDS_REVIEW | 0/2 | `MEMOIRE/` rangée et contrôlée par script ; examen de 40 questions passé sans et avec mémoire, en début et en fin de nuit ; scores publiés même s'ils sont mauvais |
| T-16 | Test du miroir (D-006) | CLAUDE | NEEDS_REVIEW | 0/2 | Protocole, raisonnements et script commités avant toute mesure ; bonnes réponses prouvées en Lean ; 48 demandes à quatre modèles de deux fournisseurs ; résultat publié tel quel |
| T-17 | Peintures et mise en ligne | CLAUDE | NEEDS_REVIEW | 0/2 | Chaque grande page porte une peinture du domaine public créditée ; règle écrite pour les prochains agents ; site en ligne sur Vercel, lecture seule tant que la partie juridique n'est pas relue |
| T-18 | Version simple, langues et tableaux au fil de la lecture | CLAUDE | NEEDS_REVIEW | 0/2 | Chaque page existe en version simple et dans 17 langues ; `npm run langues` et `npm test` échouent s'il manque un texte ; chaque fiche porte deux ou trois tableaux accordés à son sujet et à sa religion |
| T-19 | Remplir et résoudre les arguments (session 2) | CLAUDE | NEEDS_REVIEW | 0/2 | Règles commitées avant la première attaque ; verdicts des 255 entrées inchangés par l’adaptation des scripts ; chaque second passage apporte un élément neuf ; autant d’entrées nouvelles pour que contre, à deux près ; tout jugé à l’aveugle par CLAUDE et CODEX ; rapport `DEV/Rapport_nuit_2.md` |

## Détails

### T-01 (CLAUDE)
[[Limites_de_la_science]], [[Limites_de_l_IA]], [[Ce_qui_est_non_prouve]]. Séparation étanche entre prouvé, probabiliste et métaphysique.

### T-02 (CLAUDE)
[[Datation_et_Paleographie_IA]] (avec C14), [[Stylometrie_et_Paternite]], [[Restauration_et_Lecture_Fragments]] (rouleaux carbonisés, palimpsestes), [[Transmission_et_Critique_Textuelle]] (stemmatologie), [[Archeologie_et_Chronologie]], [[Reseaux_Citations_Patristiques]], [[Coherence_Astronomique_et_Calendaire]], [[Detection_Interpolations_Locales]].

### T-03 (CLAUDE)
[[Preuve_Ontologique_Godel]], [[Defi_Reduction_Simple]], [[Conjectures_et_Hypotheses]], [[Lean4_Squelette]].

### T-04 (CODEX)
Audit : biais, sources non vérifiées, `[[wikilinks]]` cassés, frontmatter YAML, variantes du *modal collapse*. Démarre quand T-01 à T-03 sont en `NEEDS_REVIEW` (le script et le travail Lean peuvent commencer avant).

Points à contrôler dans la fiche Gödel, repérés à l'initialisation et **non vérifiés en source** :

1. « publiée en 1970 » : 1970 serait la date de diffusion à Dana Scott, la publication imprimée datant de 1987.
2. Les axiomes originaux de 1970 seraient incohérents (Benzmüller et Woltzenlogel Paleo), contrairement à la version de Scott. La fiche ne le dit pas.
3. L'« Axiome 3 (positivité de l'essence) » porte sur le prédicat « Dieu-like » et non sur l'essence ; les définitions d'essence et d'existence nécessaire manquent.

### T-05 (CLAUDE, session 2)
[[Lean4_Squelette]], [[Preuve_Ontologique_Godel]] (section 6 seulement). Nouveau fichier `Anderson.lean` ; `Ontologique.lean` n'est pas modifié.

1. Structure `Anderson P` : axiomes et définitions de S-003 et S-030 (fig. 5).
2. Existence nécessaire d'un être « Dieu-like » au sens d'Anderson.
3. Modèle explicite à deux mondes satisfaisant tous les axiomes, où l'effondrement modal échoue.
4. Que se passe-t-il si l'on retire seulement ¬P(φ) → P(¬φ) à la version de Scott ? Preuve ou contre-modèle, sans préjuger du sens de la réponse.

### T-06 (CLAUDE, session 2)
[[Datation_et_Paleographie_IA]]. **Protocole fixé avant tout calcul**, le 2026-12-28. Le tableau S11 avait été vu (affichage du texte extrait) par l'orchestrateur ; aucune statistique n'avait été calculée. Les chiffres publiés par les auteurs étaient connus.

**Données.** Tableau S11 de l'annexe S7 de S-050 : 135 manuscrits, plage prédite lue sur les graphiques d'Enoch (est min, est max), plage paléographique (pal min, pal max), verdict des experts. Aucune correction des valeurs publiées ; toute anomalie est signalée.

**Contrôle préalable.** Retrouver les chiffres publiés : 107 et 28 sur 135 ; 42 plages de plus de 110 ans et 68 « réalistes » sur les 93 autres ; distribution des largeurs (tableau S10) ; sous-ensemble sans les 25 images de mauvaise qualité (tableau S13). Comparer, manuscrit par manuscrit, le verdict des experts et la règle A. Le 79 % est un jugement : tout écart est dit.

| Élément | Choix |
| :--- | :--- |
| Règle A (principale) | Recouvrement même minime : max(est min, pal min) ≤ min(est max, pal max), bornes incluses, années prises comme nombres |
| Statistique principale | Part des 135 manuscrits qui satisfont la règle A, calculée par la règle et non par le verdict des experts, pour l'observé comme pour les tirages |
| Hasard | Les plages prédites (paire min, max indissociable) sont permutées entre les 135 manuscrits ; les plages paléographiques restent fixes. 10 000 tirages, Fisher-Yates, générateur mulberry32, graine **20261228** |
| Valeur p | Unilatérale : (1 + nombre de tirages ≥ observé) / 10 001 |
| Contrôle du tirage | La moyenne permutée doit rejoindre la valeur exacte : moyenne de la règle A sur les 135 × 135 couples |
| Règle B (sévère) | Le centre de la plage prédite tombe dans la plage paléographique, bornes incluses |
| Mesure C (sévère, sans seuil) | Moyenne du rapport intersection / union des deux plages |
| Largeur | Règle A observée et attendue par hasard pour les largeurs ≤ 50, 60 à 110, > 110 ans ; permutation refaite sur les seules largeurs ≤ 110 |
| Repère constant | Meilleure part obtenue, règle A, en donnant à tous les manuscrits la même plage de 90 ans (médiane publiée), position cherchée par pas de 10 ans. Repère choisi après coup, donc avantagé |
| Exploratoire | Permutation à l'intérieur de deux groupes paléographiques (centre avant −50, ou à partir de −50) : le modèle fait-il mieux que séparer ancien et récent ? |
| Sensibilité | Sans les 4 cas où les experts se sont abstenus ; sans les manuscrits aussi présents dans les données C14 (4Q27, 4Q161, 4Q267, 4Q375, 11Q5) |

**Règle de lecture, fixée d'avance.**
- p < 0,01 : le lien entre prédictions et paléographie dépasse le hasard. p ≥ 0,05 : non distingué du hasard. Entre les deux : indécis.
- Ampleur, soit part observée moins moyenne permutée : moins de 5 points, le 79 % n'informe presque pas ; de 5 à moins de 20 points, il informe mais doit surtout au critère indulgent ; 20 points ou plus, il porte une information nette. On publie aussi l'écart rapporté au maximum possible, (observé − hasard) / (1 − hasard).
- Le verdict porte sur la règle A. B, C et le reste sont descriptifs, sans correction pour tests multiples. Tous les résultats sont publiés, favorables ou non à Enoch.
- Ce test ne dit rien de l'exactitude des dates. Les plages paléographiques viennent de coauteurs de l'article, qui connaissaient les prédictions au moment de l'évaluation : un accord au-delà du hasard peut refléter en partie cette dépendance.

### T-07 (CLAUDE, session 3)
[[Tests_empiriques_de_Dieu]], [[Plan_d_action]]. Demande directe de l'humain : que faudrait-il prouver, qu'est-ce qui a été fait, que pouvons-nous faire. Le ticket s'arrête au plan : aucune étape du plan n'est commencée.

### T-08 (CLAUDE, session 4)
[[Preuve_de_la_Trinite_AFP]]. Vérification acceptée par l'humain le 2026-12-28. Aucun contact avec l'auteur ni publication sans son accord.

### T-09 (CLAUDE, session 4)
[[Dossier_Dieu_Bilan]]. Demande directe de l'humain : vérifier les preuves de Dieu et répondre aux objections, avec plusieurs agents. **Règles fixées avant la collecte** dans la section 1 de la fiche. L'humain demande la réfutation des objections ; le dossier cherche la meilleure réponse et note honnêtement si elle suffit.

### T-10 (CLAUDE, session 5)
[[Corpus_Ecritures_et_Arguments]]. Demande directe de l'humain, en quatre phases : textes, vidéos, sources en ligne, tri. **Règles fixées avant la collecte** dans les sections 1 à 7 de la fiche. Arrêt obligatoire après la phase 1 et les 10 vidéos imposées. Le jugement viendra plus tard, à l'aveugle, avec deux modèles de fournisseurs différents.

### T-11 (CLAUDE, session 6)
[[Traductions_Anciennes]]. Demande directe de l'humain : partir des versions les plus anciennes et traduire, langues mortes comprises. Règles et passages fixés d'avance dans les sections 1 à 5 de la fiche.

### T-12 (CLAUDE, session 7)
[[Debat_Religions_Bilan]]. Demande directe de l'humain : un débat entre les trois grandes religions monothéistes et une polythéiste, sans les athées, avec plusieurs agents. Règles fixées avant le débat dans la section 1 de la fiche. Travail dans une copie séparée (`D:\logos-audit-debat`, branche `t-12-debat`), car T-10 et T-11 avancent en même temps. Sources réservées : numéros à quatre chiffres, à partir de 1001.

### T-13 (CLAUDE, session 8)
[[Revisions_des_Arguments]]. Demande directe de l'humain, qui dort : aucune question posée, choix prudents notés dans `DEV/Reprise_nuit.md`. Règles fixées avant tout jugement dans la section 1 de la fiche.

### T-14 (CLAUDE, session 8)
Dossier `site/`, règles et choix techniques dans `site/ARCHITECTURE.md`. Mis en ligne le 2026-12-29 par T-17.

### T-15 (CLAUDE, session 8)
Dossier `MEMOIRE/`. L'examen est écrit par un agent neuf avant que la mémoire soit remplie.

### T-16 (CLAUDE, session 9)
[[Test_du_miroir]]. Accord de l'humain le 2026-12-29 (« Fais le test »). Protocole fixé avant la mesure dans la section 1 de la fiche.

### T-17 (CLAUDE, session 9)
Demande directe de l'humain le 2026-12-29 : fusion dans `main`, peintures pour illustrer, par défaut désormais, et mise en ligne sur Vercel.

### T-18 (CLAUDE, session 10)
Demande directe de l'humain le 2026-12-31 : un bouton pour une version simple de tout le site, des boutons de langue (langues les plus parlées, arabe, turc, araméen, hébreu, grec, latin), une règle permanente pour les ajouts futurs, et plus de 25 tableaux dans les fiches, philosophiques et accordés au sujet et à la religion. Mode d'emploi : `site/docs/Langues.md`. Travail dans la branche locale `langues-et-version-simple`, sans envoi.
Suite le 2027-01-01, à la demande de l'humain (« Fais les langues encore non présente sur le site ») : arabe, ourdou, grec, latin et syriaque relus en entier, syriaque complété, marque `attente` retirée. Branche locale `cinq-langues`, partie de `main`.

### T-19 (CLAUDE, session 11)
[[Revisions_des_Arguments]], sections 3 et 4. Demande directe de l'humain le 2026-12-31, qui dort : aucune question posée, choix prudents notés dans `DEV/Reprise_nuit_2.md`. Pour cette session seulement, l'humain lève les points 5, 6 et 7 de la section 4 du protocole pour les arguments, et autorise un second passage. CLAUDE écrit scripts et Lean, CODEX juge. Copie séparée (`D:\logos-audit-nuit-2`, branche `nuit-arguments-2`), aucun envoi.
