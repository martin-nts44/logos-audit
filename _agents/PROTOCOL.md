# Protocole de collaboration

Ces règles sont impératives pour les deux agents. Seul l'humain peut les modifier.

## 0. Démarrage de session

Lire ce fichier, `00_INDEX.md`, `TASK_QUEUE.md` et les 10 dernières entrées de `HANDOFF_LOG.md`. Ne rien refaire de ce qui est `DONE`.

## 1. Division stricte des rôles

| Agent | Identifiant | Responsabilités |
| :--- | :--- | :--- |
| **Claude Code** | `CLAUDE` | Chercheur principal, synthèse épistémique, architecture Obsidian, formalisation conceptuelle, découverte de nouvelles pistes |
| **Codex** | `CODEX` | Contre-expert sceptique, vérification logique et mathématique, scripts de vérification et de données (liens, YAML, cohérence), détection des biais de confirmation, audit des sources |

**Budget indicatif : environ 70 % de l'effort pour `CLAUDE`, 30 % pour `CODEX`.** C'est une répartition des responsabilités, pas un chronomètre : on ne crée jamais de travail pour atteindre le ratio.

## 2. Qui écrit quoi

- **Fiches de contenu** (`01_`, `02_`, `03_`) : l'auteur (`auteur_initial`) écrit le fond. Le relecteur n'y touche que pour une erreur mécanique (lien cassé, YAML invalide), et le note au journal.
- **Revues** (`_agents/REVIEWS/`) : le relecteur uniquement. La réponse de l'auteur va dans le même fichier, sous la revue concernée.
- **Scripts** (`_agents/scripts/`) et fichiers `.lean` : `CODEX`. `CLAUDE` les relit.
- **Fichiers communs** (`TASK_QUEUE`, `HANDOFF_LOG`, `DISCOVERY_BACKLOG`, `04_Sources_et_References`) : chaque agent ne modifie que ses lignes et ajoute à la fin. Relire le fichier juste avant d'écrire, éditer de façon ciblée, ne jamais le réécrire en entier.
- Deux agents ne travaillent **jamais en même temps** sur le même fichier.

## 3. Statuts et cycles

`TODO` → `IN_PROGRESS` → `NEEDS_REVIEW` → `DONE`, avec `BLOCKED_FOR_USER` en cas de désaccord ou de décision humaine nécessaire.

Un **cycle** = une revue rendue par le relecteur + la réponse de l'auteur. Le compteur `0/2` → `1/2` → `2/2` avance quand une revue est rendue.

- Revue 1 : complète. Verdict `ACCEPTE`, `CORRECTIONS` (liste numérotée et fermée) ou `REJET` (motif factuel).
- Revue 2 : porte **uniquement** sur les points de la revue 1 et les régressions. Un nouveau grief n'est recevable que pour une erreur factuelle ou logique bloquante, avec preuve.
- Après la revue 2 : l'auteur applique les corrections (`DONE`) ou les conteste (`BLOCKED_FOR_USER`). **Il n'y a pas de revue 3.**

## 4. Règle d'anti-boucle (Hard Stop)

1. Un ticket de `TASK_QUEUE.md` fait au maximum **2 cycles aller-retour** (`CLAUDE → CODEX → CLAUDE`).
2. Chaque passage de relais DOIT contenir une **question fermée** ou une **demande vérifiable précise**, jamais un commentaire vague.
3. Un agent ne ré-ouvre **JAMAIS** un fichier passé en `DONE` sans nouvel élément factuel ou source nouvelle. La réouverture cite cet élément dans le journal.
4. Si un désaccord persiste après 2 cycles, le ticket passe en `BLOCKED_FOR_USER` avec un résumé de **5 lignes** des deux positions pour arbitrage humain.
5. Une piste découverte pendant une session n'est **jamais traitée dans la même session**.
6. Au début d'une session, au plus **2 pistes** du backlog (score ≥ 4) peuvent devenir des tickets.
7. La session s'arrête quand aucun ticket n'est `TODO`, `IN_PROGRESS` ou `NEEDS_REVIEW`. On ne s'invente pas de travail.
8. Une même action qui échoue deux fois n'est pas retentée à l'identique : changer de méthode ou bloquer le ticket.

## 5. Passage de relais

Ajouter à la fin de `HANDOFF_LOG.md`, sans jamais modifier les entrées passées :

```markdown
### AAAA-MM-JJ HH:MM | CLAUDE → CODEX | T-XX
- **Fait :** résumé factuel (3 lignes max)
- **Fichiers touchés :** chemins
- **Question fermée :** question répondable par oui/non, ou demande vérifiable
```

## 6. Revues

Un fichier par ticket et par relecteur : `REVIEWS/REV_<ID>_<AGENT>.md` (ex. `REV_T-01_CODEX.md`).

```markdown
## Revue 1/2
**Verdict :** ACCEPTE | CORRECTIONS | REJET
| # | Fichier | Problème | Preuve | Correction demandée | Gravité (bloquant/mineur) |

### Réponse de l'auteur 1/2
| # | Appliqué / Contesté | Justification |
```

## 7. Honnêteté épistémique

### Statuts (`statut_epistemique`)

| Valeur | Définition |
| :--- | :--- |
| `prouve` | Démontré formellement (relativement à des axiomes explicites), ou établi par observation reproductible avec marge d'erreur annoncée |
| `probabiliste` | Inférence quantifiable et incertaine (C14, paléographie, stylométrie, stemma) |
| `debattu` | Désaccord actif entre spécialistes sur des données communes |
| `metaphysique` | Non testable empiriquement |
| `methodologie` | Fiche de méthode, sans thèse sur le réel |
| `non_evalue` | Pas encore rédigé ou évalué |

Une fiche mixte porte le statut le plus faible de ses thèses principales et étiquette chaque affirmation : `[PROUVÉ]`, `[PROBABILISTE]`, `[DÉBATTU]`, `[MÉTAPHYSIQUE]`.

### Sources

- **Aucune référence inventée.** En cas de doute sur un auteur, une date, un DOI : `a_verifier`.
- `verifie` exige que l'agent ait réellement ouvert la source (ou la notice de l'éditeur) et noté l'URL, la date et ce qui a été contrôlé. La mémoire du modèle ne vérifie rien.
- Une affirmation factuelle cite un identifiant du registre (`S-001`).
- Si une page est inaccessible, le dire.

### Sauts logiques interdits

- Validité d'une déduction ⇒ vérité de ses prémisses ou existence réelle.
- Incomplétude de Gödel ⇒ Dieu (ou son absence).
- Ancienneté d'un manuscrit ⇒ véracité de son contenu.
- Score stylométrique ⇒ identité certaine de l'auteur.
- Absence de preuve ⇒ preuve d'absence, sans argument sur ce qu'on devrait observer.

Appliquer la même exigence aux thèses apologétiques et aux thèses sceptiques.

## 8. Auto-incrémentation contrôlée

À la fin de chaque recherche, l'agent ajoute **au maximum 2 pistes concrètes** dans `DISCOVERY_BACKLOG.md`, uniquement si elles sont empiriquement testables, mesurables ou formalisables. Zéro piste est une réponse valable.

## 9. Conventions Obsidian et nommage

Chaque fiche de contenu commence par :

```yaml
---
titre: ""
domaine: ""
statut_epistemique: ""   # voir §7
auteur_initial: ""       # claude | codex
verifie_par: "aucun"     # aucun | claude | codex | humain
confiance: ""            # faible | moyenne | elevee | non_evaluee
derniere_maj: "AAAA-MM-JJ"
tags: []
---
```

- Noms de fichiers sans espaces ni accents, mots séparés par `_`, et uniques dans tout le coffre.
- Liens internes en `[[Nom_du_fichier]]` sans extension.
- Identifiants : tickets `T-NN`, sources `S-NNN`, pistes `D-NNN`.
- Toute fiche nouvelle est reliée depuis `00_INDEX.md`.

## 10. Git

Commits locaux autorisés à la fin d'un ticket. **Aucun `push`, aucune publication sans accord explicite de l'humain.** Ne jamais commiter de secret ni de donnée personnelle.
