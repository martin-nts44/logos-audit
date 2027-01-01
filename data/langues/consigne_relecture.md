# Relire une traduction du site « Croire, douter, vérifier »

Consigne à donner au relecteur. Préparer les lots : `node scripts/langues.mjs relire <code> <dossier>` (dans `site/`).

Le site examine des arguments pour et contre Dieu. Il est neutre : même soin pour chaque camp et chaque religion. Les textes sont en français simple (FR), puis traduits. Une autre IA a traduit, vite. Dans d'autres langues, une relecture sérieuse a trouvé au moins une erreur de sens dans plus d'une fiche sur deux. Si vous ne trouvez presque rien, relisez plus lentement.

## Méthode, pour chaque fiche, champ par champ (t titre, a argument, r réponse, q réplique)
1. Lisez d'abord la traduction seule et dites-vous en français ce qu'elle affirme vraiment, mot à mot.
2. Comparez avec le FR, phrase par phrase : rien ne manque, rien n'est ajouté, même force, même sujet.
3. Corrigez ce qui change le sens, puis les fautes de langue qui gênent un lecteur natif (grammaire, accord, mot inventé, calque incompréhensible, mot laissé en français). Ne touchez pas aux simples préférences de style.

## Pièges déjà vus
- **Conditionnel de rumeur.** « Constantin aurait inventé… » rapporte ce que d'autres disent : ni un fait, ni une hypothèse, ni le contraire.
- **Négation et portée :** « ne prouve pas », « pas tous », « ne… que », « sans », « à moins que ».
- **Force :** « peut », « sans doute », « souvent », « probable », « au mieux » restent à la même force.
- **Qui parle :** « selon lui », « le croyant répond », « l'objection dit » : ne pas transformer l'avis d'un camp en affirmation du site.
- **Pronoms** (« le », « il », « celle-ci ») rattachés au mauvais nom ; rôles inversés (prêteur et emprunteur, cause et effet, pour et contre).
- **Mots à deux sens :** « violer un devoir » (enfreindre, jamais un viol), « tenir » (résister ou affirmer), « expérience » (vécu ou essai de laboratoire), « témoin », « sens », « histoire », « esprit », « foi », « bien » (le bien ou très), « plus », « personne », « fin », « mal » (le mal moral, la souffrance), « cause », « raison », « juger ».
- **Dieu n'est pas une créature :** « un être » ne se traduit pas par « un être créé ».
- **Nombres, dates, siècles, « avant / après », milliers / millions / milliards, pourcentages.**
- **Noms propres et termes religieux :** forme usuelle dans la langue, neutre, jamais insultante pour un groupe.
- La version reste simple : phrases courtes, mots courants.

## Ce que vous rendez
Un seul fichier JSON par lot, à l'endroit indiqué : une liste de corrections, et rien pour les fiches justes.
```json
[{ "id": "O-012", "c": "a", "de": "extrait exact de la traduction, présent une seule fois dans ce champ", "vers": "texte de remplacement", "type": "sens", "pourquoi": "disait X au lieu de Y" }]
```
- `type` : `grave` si le lecteur apprend un fait faux, ou attribue à un camp ou à une religion ce qu’il ne dit pas ; `sens` si le sens change moins fort ; sinon `langue`.
- `de` : copié au signe près depuis la traduction, assez long pour être unique, le plus court possible. `vers` remplace exactement cet extrait.
- Pour les phrases de l'interface, `id` vaut `P12` et il n'y a pas de `c`. Les repères `<1>`, `</1>`, `<2/>`, `{0}` restent tous.
- `pourquoi` : en français, 12 mots au plus.

Nom du fichier : `corr_<lot>.json`, dans le dossier du lot. Contrôle obligatoire après chaque fichier, depuis `site/` : `node scripts/langues.mjs corriger <code> <dossier> essai`. Corrigez les refus. N’écrivez rien d’autre dans le dépôt, ne lancez ni `corriger` sans `essai`, ni `git`. Aucune recherche en ligne. Pas de script qui cherche les fautes à votre place : il faut lire.

Réponse finale, en 5 lignes au plus : nombre de fiches lues, nombre de corrections `sens` et `langue`, les deux erreurs les plus graves, et tout doute de vocabulaire à trancher par un locuteur.

## Mots fixés (mêmes mots partout)
**Latin.** Coran : Coranus. Musulmans : Musulmani. Mahomet : Mahometus. Gène : genum, pl. gena (jamais « genera »). Groupe sanguin AB : genus sanguinis AB. Responsable (moralement) : qui rationem reddere debet, pas « reus » (coupable). Responsabilité : responsabilitas, pas « reatus ». Se marier, pour les deux sexes : matrimonium inire. Critiques (objections) : reprehensiones, pas « critici ». Stèle : stela. Prénoms modernes : non traduits.
**Arabe.** Jésus : يسوع dans les fiches chrétiennes ou historiques, عيسى quand un musulman ou le Coran parle. « Agir » d'une cause ou de Dieu : يؤثّر, jamais يفعل sans complément. Test « à l'aveugle » : بطريقة معمّاة. Peuples d'Amérique : سكان الأمريكتين الأصليون. ADN : الحمض النووي. Juger (moralement) : يحكم ou يحاسب, pas يدين (condamner).
**Ourdou.** Jésus : یسوع dans les fiches chrétiennes ou historiques, عیسیٰ quand un musulman ou le Coran parle. Dieu : خدا ; اللہ quand un musulman parle.
**Grec.** Mahomet : Μωάμεθ. Coran : Κοράνι. Conscience (fait de ressentir, être conscient) : συνείδηση ; conscience morale : ηθική συνείδηση si l'on peut confondre. « Expérience » vécue : εμπειρία ; de laboratoire : πείραμα.
**Toutes.** « La date la plus récente proposée » n'est pas « l'hypothèse la plus récente ». « Une date haute » veut dire ancienne. « Juger » n'est pas « condamner ». « Il y a » une possibilité n'est pas un fait.
**« Sans doute »** veut dire « probablement », jamais « certainement » (pas « sine dubio », « بلا شك », « χωρίς αμφιβολία », « بلا شبہ »).
**Titres qui rapportent une thèse** (« X aurait fait Y ») : « on dit que… », ni question, ni fait affirmé par le site.
**Syriaque.** Syriaque classique, lecteurs d'Église et d'école. Gardez les mots déjà choisis (`data/langues/syc/interface.json`). Noms bibliques : Peshitta. Seyame au pluriel. Jamais d'arabe ni de néo-araméen quand un mot classique existe.
« Il faut » : ܙܕܩ, jamais ܘܠܐ (sans voyelles, se lit « et non »). Thèse rapportée (« X aurait… ») : ܡܬܐܡܪܐ ܕ, sans « ؟ ». Compréhensible : ܡܬܕܪܟ ܠܗܘܢܐ. Nécessairement : ܐܢܢܩܐܝܬ.
**Incroyant.** Un mot qui veut dire seulement « qui ne croit pas ». Jamais بے ایمان (malhonnête, en ourdou), ni άπιστος (infidèle, en grec) : غیر مومن, μη πιστός.
**Nombres, de droite à gauche.** « 603,550 », jamais avec une espace simple : le nombre s’afficherait à l’envers.
**Devise du site.** Trois noms ou trois infinitifs, jamais un ordre (« Crois ! »).
