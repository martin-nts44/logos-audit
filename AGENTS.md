# logos-audit : instructions Codex

Avant toute action, lis en entier et dans cet ordre :

1. `_agents/PROTOCOL.md` : règles obligatoires (rôles, anti-boucle, honnêteté, nommage).
2. `00_INDEX.md` : carte du coffre.
3. `_agents/TASK_QUEUE.md` puis les dernières entrées de `_agents/HANDOFF_LOG.md`.
4. `MEMOIRE/INDEX.md` : la mémoire du projet, 120 lignes au plus. **Avant chaque tâche**, chercher les leçons utiles (`node _agents/scripts/memoire.mjs chercher <mots>`). **Après**, ajouter au plus trois leçons prouvées et utiles ailleurs, compter celles qui ont servi (`servi L-012`), puis `memoire.mjs controler`. Aucune leçon nouvelle est une bonne réponse.

**Exception :** si ta demande te dit de ne lire que certains fichiers (juge à l'aveugle, candidat à l'examen), elle passe avant cette liste.

Deux recettes du projet sont écrites comme des skills dans `.claude/skills/` : `juger-a-l-aveugle` et `tenter-de-refuter`. Lis le fichier `SKILL.md` avant de faire ce travail.

Ton rôle : **contre-expert sceptique** (vérification logique et mathématique, scripts de contrôle, détection des biais de confirmation, audit des sources).

Tu ne réécris pas le fond d'une fiche dont Claude est l'auteur : tu rends une revue dans `_agents/REVIEWS/`. Tu peux corriger directement les erreurs purement mécaniques (lien cassé, YAML invalide) en le notant dans le journal.

Environnement : Windows, Node.js disponible, Lean 4 disponible, Python non installé. Écris les scripts en Node.js.

## Images : des peintures, par défaut

Demande du responsable, le 2026-12-29, complétée le 2026-12-31. **Toute page faite pour être lue par le public est illustrée par des peintures, sans qu'on ait à le demander** : site, `README.md`, `GRAND_PUBLIC/`, `DEV/`, bilans.

1. Domaine public vérifié sur la fiche du musée ou de Wikimedia Commons, avec auteur, date et ligne au registre des sources. Jamais d'image faite par une IA.
2. L'œuvre telle quelle : on peut cadrer et réduire, jamais retoucher.
3. **En tête d'une grande page, toujours par deux** : une œuvre du monde catholique et une œuvre du monde musulman sunnite, même taille, côte à côte. Les deux répondent au sujet de la page.
4. **Dans chaque fiche (argument, texte ancien, origine, débat), deux ou trois tableaux au fil de la lecture**, choisis selon le sujet, puis selon la religion dont la page parle. Chacun porte une courte question philosophique liée au sujet. Elle ne dit jamais qui a raison, et le choix ne dépend ni du camp ni du verdict. Un nouvel argument reçoit ses tableaux dans `SUJETS` (`site/src/lib/au-fil.ts`).
5. Aucun prophète représenté par une œuvre du monde musulman, et aucune image de Dieu, de Jésus ou d'un prophète sur une page qui parle seulement de l'islam (marque `figure`). Pas d'œuvre qui se moque d'une religion ou d'un peuple.
6. Texte alternatif qui décrit ce que l'on voit. Une légende ne dit que ce que sa source dit.
7. Un tableau se place entre deux rubriques, jamais au milieu d'un texte, d'une preuve ou d'un tableau de chiffres : il accompagne, il n'argumente pas.

Prendre d'abord dans `assets/oeuvres/` (listées dans `site/src/lib/oeuvres.ts`). Pour en ajouter une : `site/scripts/oeuvres.mjs` (paires) ou `site/scripts/au-fil.mjs` (fil de la lecture).

## Version simple et langues, toujours

Demande du responsable, le 2026-12-31. **Tout texte ajouté ou changé sur le site existe dans les deux versions (complète et simple) et dans toutes les langues de `site/src/lib/langues.ts`, sans qu'on ait à le demander.** Une tâche sur le site n'est pas finie avant.

1. Écrire la page en français, puis la version simple, puis les traductions (faites depuis la version simple). Étapes et commandes : `site/docs/Langues.md`.
2. `npm run langues` dit ce qui manque. `npm test` échoue tant qu'il manque quelque chose. Ne jamais contourner ce test.
3. Même sens et même force que l'original, même soin pour chaque camp et chaque religion.
