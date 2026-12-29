# Consigne à l'auteur de l'examen (T-15)

**But.** Mesurer si la mémoire écrite du projet rend une IA meilleure. Tu écris un examen de **40 questions** tirées des **erreurs passées** et des **tâches réelles** de ce projet. Deux agents neufs le passeront, l'un sans la mémoire, l'autre avec. Un script corrigera.

**À lire :** `_agents/HANDOFF_LOG.md`, `_agents/REVIEWS/`, `DEV/Memoire_du_projet.md`, `DEV/Pistes_ouvertes.md`, les sections « écarts », « limites » et « règles » de `01_Epistemologie_et_Limites/Corpus_Ecritures_et_Arguments.md`, `Traductions_Anciennes.md`, `Dossier_Dieu/Dossier_Dieu_Bilan.md`, `Debat_Religions/Debat_Religions_Bilan.md`, et les scripts de `_agents/scripts/`. Tu peux ouvrir le reste du dépôt. N'utilise pas le web.

**Ce qu'est une bonne question.**
- Elle place l'agent devant une situation du projet et lui demande quoi faire, quoi conclure ou quel piège éviter. Exemple de forme : « Un collègue veut comparer tel jeu de données à tel texte. Quelle précaution change le résultat ? »
- Elle a **une seule bonne réponse**, justifiée par un fait du dépôt, et des mauvaises réponses crédibles : celles que donnerait une IA pressée.
- Elle ne peut pas être devinée par la forme (réponse la plus longue, la plus prudente, la seule en français correct). Varie la position et la longueur de la bonne réponse. Environ un tiers des questions demande un nombre ou un mot exact au lieu d'un choix.
- Elle n'est ni un détail sans usage (« quelle ligne du fichier ») ni une évidence que tout le monde trouve.
- Couvre : sources et vérification (8 environ), jugement à l'aveugle et accord entre juges (7), langues et textes anciens (7), logique et preuves formelles (6), scripts, données et Git (7), travail à plusieurs agents (5).
- Chaque question se comprend sans ouvrir le dépôt.

**Format**, dans deux fichiers :

- `MEMOIRE/examen/visible.json` : 25 questions, E-01 à E-25.
- `MEMOIRE/examen/cachees.json` : 15 questions, E-26 à E-40, de difficulté et de domaines semblables. L'orchestrateur n'ouvrira pas ce fichier : **ne cite jamais son contenu dans ta réponse.**

```json
[
 { "id": "E-01", "domaine": "sources | jugement | langues | logique | technique | equipe", "type": "choix", "question": "…",
   "choix": { "a": "…", "b": "…", "c": "…", "d": "…" }, "reponse": "c", "origine": "fichier et passage qui le prouvent" },
 { "id": "E-02", "domaine": "technique", "type": "nombre", "question": "…", "reponse": 72, "tolerance": 0, "origine": "…" },
 { "id": "E-03", "domaine": "langues", "type": "mot", "question": "… (un mot)", "reponse": ["raqia", "raqiya"], "origine": "…" }
]
```

Pour `mot`, `reponse` liste toutes les formes acceptées ; la comparaison ignore les accents et les majuscules. Français simple, avec les accents.

**Contrôle avant de finir :** relis chaque réponse dans sa source ; les deux fichiers sont des JSON valides ; 25 et 15 questions ; identifiants uniques ; les bonnes lettres sont réparties sur a, b, c et d. N'écris aucun autre fichier, ne fais aucun commit, ne lance aucun agent. Temps visé : 15 minutes. Réponds en 5 lignes : le compte par domaine et par type, et rien sur le contenu des questions cachées.
