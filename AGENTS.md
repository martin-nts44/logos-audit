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

Demande du responsable, le 2026-12-29. **Toute page faite pour être lue par le public est illustrée par des peintures, sans qu'on ait à le demander** : site, `README.md`, `GRAND_PUBLIC/`, `DEV/`, bilans.

1. Domaine public vérifié sur la fiche du musée ou de Wikimedia Commons, avec auteur, date et ligne au registre des sources. Jamais d'image faite par une IA.
2. L'œuvre telle quelle : on peut cadrer et réduire, jamais retoucher.
3. **Toujours par deux** : une œuvre du monde catholique et une œuvre du monde musulman sunnite, même taille, côte à côte. Les deux répondent au sujet de la page.
4. Aucun prophète représenté par une œuvre du monde musulman. Pas d'œuvre qui se moque d'une religion ou d'un peuple.
5. Texte alternatif qui décrit ce que l'on voit. Une légende ne dit que ce que sa source dit.
6. Pas de peinture au milieu d'un tableau, d'une preuve ou d'une fiche d'argument : elle accompagne, elle n'argumente pas.

Prendre d'abord dans `assets/oeuvres/` (listées dans `site/src/lib/oeuvres.ts`). Pour en ajouter une : `site/scripts/oeuvres.mjs`.
