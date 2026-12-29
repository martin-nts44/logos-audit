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
