# Reprise de la nuit 2 (T-19)

Consigne : `C:\Users\PC\.t3-personal\projects\logos-audit\Consigne_nuit_2.md`. Copie de travail : `D:\logos-audit-nuit-2`, branche `nuit-arguments-2`.

- **Extinction du PC** programmée à 01:23:20 le 2026-12-31, prévue à 06:30:00. Contrôlée dans le journal Windows.
- **Reprise automatique** toutes les 30 minutes : tâche `scheduled-task:886ba12c-dc95-4f88-9f7d-438561e82124`. À désactiver à 6h20 au plus tard.
- **Autre session** : « Simplification et langues du site » (`03b8f72d-62a7-43eb-ad4d-1b3bb6ae8bc6`) traduit dans `D:\logos-audit`. Donc 4 agents d'arguments au plus tant qu'elle travaille. La prévenir à 5h45 si elle tourne encore.
- **Demande du responsable** : un ou deux agents dédiés au site, à côté des autres, sans attendre 4h30.

## Fait
- 01:25 Règles écrites (section 3 de Revisions_des_Arguments), T-19 ouvert.
- 01:28 Scripts adaptés (second passage). Verdicts en vigueur identiques pour les 255 entrées. Au départ : 187 résolus, 68 à résoudre.
- 01:31 Site : plusieurs versions par argument, carte affichée (agent Sonnet). 6 phrases d'interface à traduire, notées plus bas.
- 01:33 Lot A18 (6 thèses resserrées, écrites par l'orchestrateur) ajouté, feuille J-03.
- 01:34 Caillou.lean : prouvé, aucun axiome.

## En cours (agents lancés, voir _tmp/lots/)
| Tâche | Sortie attendue | Modèle |
| :--- | :--- | :--- |
| R-12 attaque (rendue), défense | R-12_attaque.json, R-12_defense.json | Opus moyen |
| R-13 attaque, défense | R-13_attaque.json, R-13_defense.json | Opus moyen |
| Cartes des 22 ouverts | cartes.json | Opus moyen |
| Contrôle A14 et A15 (lots rendus) | A14_A15_controles.json | Sonnet moyen |
| Juges J-03 (Claude rendu), Codex | data/revisions/J-03_codex.json | Opus moyen, Codex élevé |

## Prochaine action exacte
1. R-12 : `revisions.mjs faits R-12`, vérificateur (consigne_controle.md) vers R-12_controles.json, R-12_choix.json, `assembler`, `verifier`, `a_juger`, commit, deux juges.
2. A14 et A15 : `integrer_lot.mjs <lot> _tmp/lots/A14_A15_controles.json`, puis `nouvelles J-04`, commit, deux juges.
3. Cartes : ranger dans data/revisions/cartes.json, sources au registre.
4. Lancer A16 (contre) et A17 (pour), arguments de fond, Opus moyen, avec consigne_recherche_2.md. Puis R-14, R-15.

## À traduire à la fin (interface du site)
« Ce qui décide » ; « Pourquoi un croyant peut garder sa position » ; « Pourquoi un incroyant peut garder la sienne » ; « Ce qui la rendrait plus probable » ; « Ce qui la rendrait moins probable » ; « Élément neuf ».

## Choix faits à la place du responsable
- Désaccords : 9 traités par une nouvelle version (le désaccord porte sur un fait ou un exemple), 3 par deux entrées resserrées (O-088, O-090, O-172).
- Ouvertes avec juges d'accord : une carte, sans nouveau jugement, car leur texte ne change pas.
- Agent du site lancé tout de suite et non à 4h30 : demande du responsable.
