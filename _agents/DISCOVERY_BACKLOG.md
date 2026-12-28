# Backlog des découvertes

Règles : [[PROTOCOL]] §8. Au plus 2 pistes par recherche, jamais traitées dans la session qui les découvre.

- **Pertinence :** 1 (anecdotique) à 5 (centrale).
- **Vérifiabilité :** `mesurable`, `testable` ou `formalisable`. Une piste qui n'est rien de cela n'entre pas.

| ID | Date | Agent | Piste | Pertinence (1-5) | Vérifiabilité | Test concret | Justification | État |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| D-001 | 2026-12-28 | CLAUDE | Taux de faux positifs d'un détecteur d'interpolations en grec ancien (recherche T-02) | 5 | mesurable | Insérer des passages de 36, 90 et environ 170 mots d'un auteur grec dans un autre, à genre égal puis différent ; seuil fixé d'avance ; mesurer rappel et faux positifs. Échec si le rappel ne dépasse pas le taux de faux positifs | Aucun taux relu par des pairs trouvé pour des ajouts courts en grec. Un dépôt (S-116) en mesure pour Josèphe contre Eusèbe seulement : à reprendre comme point de départ. Longueurs de 1 Co 14.34-35, du *Testimonium* et de la finale de Marc. Voir [[Detection_Interpolations_Locales]] | ouverte |
| D-002 | 2026-12-28 | CLAUDE | Que vaut face au hasard le 79 % de prédictions « réalistes » du modèle Enoch ? (recherche T-02) | 4 | testable | Permuter 10 000 fois les plages prédites des 135 manuscrits (tableau S11, annexe S7 de S-050) et recalculer la part de recouvrements avec les plages paléographiques | Le critère des auteurs accepte un recouvrement minime. Si la moyenne permutée approche 79 %, le chiffre n'informe presque pas. Voir [[Datation_et_Paleographie_IA]] | promue T-06 |
| D-003 | 2026-12-28 | CLAUDE | Formaliser en Lean la variante d'Anderson (recherche T-03) | 5 | formalisable | Structure `Anderson P`, preuve de l'existence nécessaire, et modèle explicite à deux mondes où l'effondrement modal échoue, sans `axiom` ni `sorry` | S-030 annonce les deux résultats sous Isabelle/HOL. Une vérification indépendante isolerait ce qui bloque l'effondrement. Voir [[Lean4_Squelette]] | promue T-05 |
