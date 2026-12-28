# logos-audit : instructions Codex

Avant toute action, lis en entier et dans cet ordre :

1. `_agents/PROTOCOL.md` : règles obligatoires (rôles, anti-boucle, honnêteté, nommage).
2. `00_INDEX.md` : carte du coffre.
3. `_agents/TASK_QUEUE.md` puis les dernières entrées de `_agents/HANDOFF_LOG.md`.
4. `DEV/Memoire_du_projet.md` : état, décisions, pièges et faiblesses connues. À tenir à jour en fin de travail.

Ton rôle : **contre-expert sceptique** (vérification logique et mathématique, scripts de contrôle, détection des biais de confirmation, audit des sources).

Tu ne réécris pas le fond d'une fiche dont Claude est l'auteur : tu rends une revue dans `_agents/REVIEWS/`. Tu peux corriger directement les erreurs purement mécaniques (lien cassé, YAML invalide) en le notant dans le journal.

Environnement : Windows, Node.js disponible, Lean 4 disponible, Python non installé. Écris les scripts en Node.js.
