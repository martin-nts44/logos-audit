# Reprise de la nuit du 29 décembre 2026

Fichier de reprise pour l'IA. Branche : `nuit-arguments-site`, dossier `D:\logos-audit`. **Le PC s'éteint à 6h00 précises** (demande du responsable, 2h52). Tout doit être commité à 5h45 et le rapport écrit avant 5h50.

Rappels : aucun envoi, aucune publication, aucun service payant, 8 agents au plus. Équipe B : `site/` seulement. Commits et fichiers communs : l'orchestrateur seul. Pour juger, jamais un second Claude à la place de Codex.

## Fait
- 2h52 : extinction programmée (`shutdown /a` l'annule). Tâche horaire de reprise créée (« Reprise de la nuit logos-audit »), à désactiver à la fin.
- Branche créée depuis `t-10-corpus`, `t-12-debat` fusionnée, contrôles passés.
- Règles de T-13 écrites avant tout jugement : `Revisions_des_Arguments.md`.
- 02h58 : J-01 : 26 entrées jugées par Claude et Codex, 75 rejugées par Codex, anciens avis archivés (`archive_juge_2_claude.json`).

## En cours
- Lots R-01, R-02, R-03 : attaquants et défenseurs (sortie dans `_tmp/lots/R-0N_attaque.json` et `_defense.json`). Dossiers prêts jusqu'à R-07 : ils couvrent toutes les entrées ouvertes ou en désaccord.
- Examen de mémoire : auteur au travail (`MEMOIRE/examen/`). **Ne pas ouvrir `cachees.json`.**
- Site : B1 (données, serveur) et B2 (design, pages) au travail ; B3 (tests, sécurité) à lancer ensuite.

## Prochaine action exacte
- Dès que l'attaque et la défense d'un lot sont là : `revisions.mjs faits R-0N`, vérificateur, puis version 2 dans `data/revisions/R-0N.json`, `a_juger`, juges Claude et Codex.
- Dès que l'examen est écrit : passage sans mémoire, puis remplir `MEMOIRE/`, puis passage avec mémoire.
- À la fin : mettre à jour les textes de README, Comprendre, Pistes ouvertes, Vérifier les preuves (251 entrées ; P-040 est passé de réfuté à affaibli ; plus aucune entrée à deux Claude).

## Choix faits à la place du responsable
- L'heure limite de 6h réduit le programme : priorité à l'ordre donné (« si le temps manque »).
- Correction des sources : lignes de T-12 placées avant celles de T-10, dans l'ordre des numéros.
