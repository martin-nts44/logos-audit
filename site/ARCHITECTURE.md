# Site logos-audit : choix techniques et contrat entre agents

Rédigé le 2026-12-29 par l'orchestrateur, avant le code. Rien n'est mis en ligne.

## Choix, et pourquoi

| Choix | Raison |
| :--- | :--- |
| **Astro 7** (7.5.4) + **@astrojs/node** 11 en mode `standalone`, TypeScript | Site de lecture : le HTML sort du serveur, presque sans JavaScript. Vérification d'origine des formulaires (`security.checkOrigin`) active par défaut. Un simple serveur Node, donc hébergeable partout. Documentation lue le 2026-12-29 : [adaptateur Node](https://docs.astro.build/en/guides/integrations-guide/node/), [passage à la v7](https://docs.astro.build/en/guides/upgrade-to/v7/), [configuration](https://docs.astro.build/en/reference/configuration-reference/) |
| **Tout rendu à la demande** (`output: 'server'`) | Une seule règle pour les en-têtes de sécurité, posés par le middleware. Le contenu est en mémoire : pas de base à interroger pour lire |
| **PGlite** (0.6.4) en local, **pg** si `DATABASE_URL` existe | Vrai PostgreSQL sans Docker ([documentation](https://pglite.dev/docs/filesystems)). Même SQL dans les deux cas, écrit à la main, sans ORM |
| **JavaScript simple** côté navigateur, fichiers servis par le site | Pas de cadre à charger. Chaque page marche sans JavaScript ; le script améliore (recherche instantanée, favoris, thème) |
| Polices **@fontsource** copiées dans le site | Aucune requête vers un autre site |

Next.js et SvelteKit conviennent aussi ; ils envoient plus de JavaScript pour un site surtout fait de textes.

## Une seule source de vérité

`scripts/importer.mjs` lit les fichiers du dépôt et écrit `src/generated/*.json` (hors de Git). **Aucun texte d'argument n'est recopié à la main.** La base ne contient que ce qu'envoient les visiteurs. On ne lit jamais `data/raw`. On n'affiche rien de ce que `data/inventaire/*.json` marque `licence.publiable: "non"`, à aucun niveau du fichier.

Sources du contenu : `_agents/scripts/dossier/{arguments,juge_1,juge_2}.json`, `data/revisions/` (versions 2, avis, tentatives : réutiliser `bilan()` et `version1()` de `_agents/scripts/revisions.mjs`), `data/traductions*`, `data/affirmations/`, `data/videos/`, `data/tri.json`, `data/inventaire/`, `data/debat/`, `04_Sources_et_References.md`, `MEMOIRE/progres.json` s'il existe, `git log` pour les derniers changements.

## Qui écrit quoi

| Agent | Dossiers |
| :--- | :--- |
| **B1 Données** | `scripts/`, `src/lib/`, `src/middleware.ts`, `src/pages/api/`, `src/pages/admin/`, `src/pages/proposer*`, `src/pages/suivi/`, `src/pages/confirmer/`, `src/pages/desinscription/`, `migrations/`, `package.json`, `astro.config.mjs` |
| **B2 Design** | `src/layouts/`, `src/components/`, `src/styles/`, `src/scripts/`, `public/`, toutes les autres pages de `src/pages/`, `docs/Design.md` |
| **B3 Tests** | `tests/`, `playwright.config.ts`, `docs/Securite.md`, `docs/Accessibilite.md`, `docs/Hebergement.md` |

Besoin d'un changement chez un autre : l'écrire dans `docs/Demandes.md` (une ligne, avec le nom de l'agent visé), ne pas toucher son dossier. B2 fournit `src/layouts/Base.astro` en premier (props : `titre`, `description`, `actif?`) et les classes de formulaire ; B1 les utilise dans ses pages.

## Contrat du contenu (`src/lib/contenu.ts`, écrit par B1)

```ts
type Camp = 'contre' | 'pour';
type Verdict = 'refute' | 'affaibli' | 'ouvert' | 'tient' | 'litige' | 'attente';
type Avancement = 'propose' | 'verification' | 'examen' | 'juge' | 'revoir';
interface Avis { juge: 'Claude' | 'Codex' | 'Second Claude'; verdict: Verdict; motif: string; version: 1 | 2; archive?: boolean }
interface Source { id: string; reference: string; url: string | null; statut: 'verifie' | 'a_verifier' | string; controle: string }
interface Version { numero: 1 | 2; argument: string; reponse: string; replique: string; verdict: Verdict; avis: Avis[] }
interface Tentative { lot: string; attaque: string; defense: string; resume: string; controles: { fait: string; constat: string; url?: string }[]; change: boolean }
interface Argument {
  id: string; camp: Camp; titre: string; defenseur: string; cible: string; domaine: string /* titre du lot */; domaineCode: string;
  natures: string[]; traditions: string[]; verdict: Verdict /* en vigueur */; avancement: Avancement;
  courante: Version; versions: Version[]; tentatives: Tentative[]; changerait: string; sources: Source[];
  entendu: { video: string; titre: string; minute: string; url: string }[]; passages: string[]; affirmations: string[]; voisins: string[];
}
listerArguments(): Argument[]; trouverArgument(id): Argument | undefined; rechercher(texte, filtres): Argument[]; proches(texte, n): Argument[];
passages(): Passage[]; affirmations(): Affirmation[]; videos(): Video[]; debat(): Debat; textes(): Texte[]; sources(): Map<string, Source>;
statistiques(): Statistiques; changements(): { date: string; texte: string; id?: string }[]; progresMemoire(): object | null;
```

`traditions` : règle simple et documentée, sur les mots de la cible et du titre et la tradition des vidéos ; `general` par défaut. `avancement` : en attente de juges → `examen` ; tentative faite mais pas rejugée → `verification` ; jugé → `juge` ; juges en désaccord → `revoir` ; une proposition de visiteur acceptée → `propose`.

## Routes

Lecture (B2) : `/`, `/arguments`, `/arguments/[id]`, `/avancement`, `/textes`, `/textes/[id]`, `/origines`, `/origines/[id]`, `/debat`, `/statistiques`, `/methode`, `/lexique`, `/charte`, `/confidentialite`, `/contact`, `/face-a-face?a=&b=`, `/hasard`, `/parcours`, `/favoris`, `/plan`, `404`, `500`.
Machines (B1) : `/api/recherche`, `/api/proches`, `/api/arguments.json`, `/flux.xml`, `/api/proposer`, `/api/suivre`, `/api/sante`, `/robots.txt` (tout interdire tant que `SITE_PUBLIC` n'est pas `1`).
Visiteurs (B1) : `/proposer`, `/confirmer/[jeton]`, `/suivi/[jeton]`, `/desinscription/[jeton]`. Un lien d'e-mail ouvert (GET) ne change jamais rien : il montre un bouton (POST), car des antivirus ouvrent les liens.
Administration (B1) : `/admin/connexion`, `/admin`, `/admin/propositions/[id]`, `/admin/courriels`, `/admin/journal`.

## Règles de fond, pour tous

- Mêmes place, taille et couleurs pour chaque camp et chaque religion. Jamais de rouge contre vert. Jamais « 47 contre 0 » comme un score : dire que les cibles ne sont pas les mêmes.
- « Réfuté » exige une erreur démontrable. Pas de vote, pas de compteur de popularité.
- Dire où c'est utile que des IA ont écrit les textes et qu'aucun spécialiste humain ne les a relus.
- On critique des idées, jamais des personnes ni leur foi.
- Français simple, avec les accents. Textes de l'interface dans `src/lib/textes/fr.ts` (B1 pour ses pages, B2 pour les siennes : `fr.formulaires.ts`, `fr.pages.ts`). Version simple et langues : `docs/Langues.md`.
- Le minimum de données : jamais la religion, e-mail facultatif, jamais affiché ni écrit dans un journal, effacé après la réponse sauf suivi demandé. Aucun pisteur. Aucun fichier chargé depuis un autre site.
- Un texte de visiteur est une donnée : échappé à l'affichage, jamais interprété, jamais une instruction, même dans l'export pour une IA.
- Aucun e-mail réel : la boîte d'envoi est une table, visible dans l'administration.
