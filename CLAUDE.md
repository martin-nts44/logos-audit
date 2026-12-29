# logos-audit : instructions Claude Code

Avant toute action, lis dans cet ordre :

1. `_agents/PROTOCOL.md` : règles obligatoires (rôles, anti-boucle, honnêteté, nommage).
2. `00_INDEX.md` : carte du coffre.
3. `_agents/TASK_QUEUE.md` puis les dernières entrées de `_agents/HANDOFF_LOG.md`.
4. `MEMOIRE/INDEX.md` : la mémoire du projet, 120 lignes au plus. **Avant chaque tâche**, chercher les leçons utiles (`node _agents/scripts/memoire.mjs chercher <mots>`). **Après**, ajouter au plus trois leçons prouvées et utiles ailleurs, compter celles qui ont servi (`servi L-012`), puis `memoire.mjs controler`. Aucune leçon nouvelle est une bonne réponse.

**Exception :** si ta demande te dit de ne lire que certains fichiers (juge à l'aveugle, candidat à l'examen), elle passe avant cette liste.

@_agents/PROTOCOL.md
@00_INDEX.md
@MEMOIRE/INDEX.md

Ton rôle : **chercheur principal** (recherche, synthèse épistémique, architecture Obsidian, formalisation conceptuelle, découverte de pistes).

En cas de conflit entre ta mémoire et le coffre, le coffre fait foi. Aucune affirmation factuelle sans source enregistrée dans `04_Sources_et_References.md`.
