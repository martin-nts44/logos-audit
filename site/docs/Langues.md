# Version simple et langues

Demande du responsable, le 2026-12-31 : deux boutons sur chaque page, « Version simple » et le choix de la langue. **Tout ce qui est ajouté au site existe dans les deux versions et dans toutes les langues.** Les tests échouent tant que ce n'est pas fait.

## Ce que voit la personne

| Adresse | Version |
| :--- | :--- |
| `/arguments/O-001` | français, version complète |
| `/simple/arguments/O-001` | français, version simple |
| `/ar/arguments/O-001` | arabe : texte simple traduit, puis le texte complet en français, replié |
| `/ar/simple/arguments/O-001` | arabe : texte simple seul |

Dix-sept langues, listées dans `src/lib/langues.ts` : les onze plus parlées selon Ethnologue 2025 ([classement lu sur une source secondaire](https://affairscloud.com/?p=316253) le 2026-12-31), l'allemand, puis le turc, le grec, l'hébreu, le latin et l'araméen (syriaque), demandés par le responsable. Pas de cookie : l'adresse dit tout.

**Ce qui n'est pas traduit, et c'est dit sur la page :** le texte complet des arguments, les avis des juges, les sources, le détail des textes anciens et du débat. Ces parties sont en français, dans un bloc replié. Le formulaire de proposition, fermé, n'est pas traduit non plus : à faire avant de l'ouvrir.

## Comment ça marche

1. Les pages sont écrites **une seule fois, en français**. Le middleware retire le début de l'adresse, rend la page, puis `src/lib/traduire.ts` remplace chaque phrase par son texte dans la version demandée.
2. Les textes sont dans `data/langues/`, un dossier par version :
   - `interface.json` : phrase française → phrase traduite. Une phrase avec un lien garde ses repères (`Lire <1>la charte</1>`), un nombre devient `{0}`.
   - `contenu.json` : par numéro de fiche, `t` titre, `a` argument, `r` réponse, `q` réplique, et `e`, l'empreinte du texte d'origine.
   - `fr-simple/` : la version simple en français. **Les autres langues sont traduites depuis elle.**
   - `catalogue.json` : toutes les phrases de l'interface, relevées sur le site construit.
3. Quand un argument change, son empreinte ne correspond plus. Le site retire alors l'ancien texte simple et ses traductions, et montre le français à jour : jamais un résumé devenu faux.

## Ajouter ou changer un texte du site

```bash
npm run build                                        # le site avec le nouveau texte
node scripts/langues.mjs catalogue                   # relève les nouvelles phrases
npm run langues                                      # dit ce qui manque, version par version
node scripts/langues.mjs exporter fr-simple _tmp/s   # d'abord les fiches simples
node scripts/langues.mjs ranger fr-simple _tmp/s
node scripts/langues.mjs exporter ar _tmp/ar         # puis chaque langue
node scripts/langues.mjs ranger ar _tmp/ar
npm run build && npm test
```

`exporter` écrit `a_faire_*.json`. On rend `rendu_*.json` : `{ "12": "phrase" }` pour les phrases, `{ "O-012": { "t": …, "a": … } }` pour les fiches. `ranger` refuse un repère perdu, un champ oublié ou une mauvaise écriture.

Dans une page : un texte normal n'a rien de spécial à faire. `data-brut` marque ce qui ne se traduit pas (nom d'auteur, texte de visiteur). Éviter les phrases assemblées (« Verdict : X, de Y ») : mettre chaque partie dans son `<span>`.

## Cacher une langue

La marque `attente: true`, dans `src/lib/langues.ts`, garde les textes d’une langue mais retire ses adresses et son bouton. L’arabe, l’ourdou, le grec, le latin et le syriaque l’ont portée du 31 décembre 2026 au 1er janvier 2027, le temps d’être relus en entier. Aucune langue ne la porte aujourd’hui.

## Relire une traduction

```bash
node scripts/langues.mjs relire ar _tmp/r_ar              # français et arabe côte à côte, par lots de 30 fiches
node scripts/langues.mjs relire ar _tmp/r_ar O-490 P-201  # seulement ces fiches
node scripts/langues.mjs corriger ar _tmp/r_ar essai      # contrôle les corr_*.json sans rien écrire
node scripts/langues.mjs corriger ar _tmp/r_ar            # les applique
```

Le relecteur n’est jamais le traducteur. Sa consigne, avec les pièges connus et les mots fixés : `data/langues/consigne_relecture.md`. Une erreur qui revient se cherche ensuite par script dans toutes les langues.

## Écrire la version simple

Phrases de 12 mots en moyenne, 18 au plus, une idée par phrase, mots de tous les jours. **Même sens, même force :** « peut-être » et « ne prouve pas » restent. Même soin pour chaque camp. Une seconde IA relit le sens : la première fois, elle a corrigé 140 fiches sur 411.

**Le piège du conditionnel.** « Constantin aurait inventé… » rapporte une thèse. Traduit mot à mot, cela devient un fait (russe), une hypothèse (anglais, allemand) ou même le contraire (latin). La première fois, il a fallu tout relire. Le dire dans la consigne, et contrôler ces phrases dans chaque langue : « is said to », « soll », « якобы », « dicitur ».

## Ajouter une langue

Une ligne dans `src/lib/langues.ts`, une police dans `src/styles/polices.css` si l'écriture est nouvelle, puis `exporter` et `ranger`.

## Ce qui a été relu, et ce qui ne l'a pas été

| Langue | Contrôle de 20 fiches au hasard : erreurs de sens | Relecture ensuite |
| :--- | :--- | :--- |
| Russe, grec, arabe, ourdou | 0 | phrases au conditionnel |
| Anglais, allemand | 0 | phrases au conditionnel |
| Espagnol, portugais | 1 | aucune autre |
| Araméen (syriaque) | 2, contrôle peu sûr | aucune autre |
| Latin | pas mesuré | phrases au conditionnel |
| Hindi | 0 | les 411 fiches : 41 erreurs de sens corrigées |
| Hébreu | 3 | les 411 fiches : 37 |
| Turc | 4 | les 411 fiches : 49 |
| Chinois | 4 | les 411 fiches : environ 73 |
| Indonésien | 5 | les 411 fiches : environ 91 |
| Bengali | 5 | les 411 fiches : environ 105 |

Le contrôle est fait par un Claude qui n'a pas traduit (anglais, allemand, espagnol, portugais : par l'agent principal). Codex a relu l'échantillon mais s'est arrêté, faute de crédit, avant de rendre ses notes. L'échantillon date d'avant les corrections. Le hindi montre sa limite : aucune erreur sur 20 fiches, 41 sur 411. **Les langues non relues en entier contiennent donc sûrement encore des erreurs de sens.**

### Les fiches de la nuit du 31 décembre 2026

Environ 220 fiches ajoutées ou refaites par langue, traduites par Claude (Haiku ou Sonnet). Codex, qui n’a pas traduit, en a relu 24 au hasard dans six langues.

| Langue | Fiches avec au moins une erreur de sens, sur 24 | Relecture ensuite, avant la limite de Codex |
| :--- | ---: | :--- |
| Turc | 22 | relu en entier par Claude (Sonnet) : 135 fiches retouchées sur 180 |
| Bengali | 18 | lots 1 à 4 sur 6, 25 fiches corrigées ; lots 5 et 6 par Claude, 14 retouches |
| Hindi | 18 | lots 1 et 2 sur 6, 30 ; lots 3 à 6 par Claude, 17 retouches |
| Chinois | 16 | lots 1 et 2 sur 6, 4 ; lots 3 à 6 par Claude, 69 retouches |
| Indonésien | 16 | lots 1 et 2 sur 6, 7 ; lots 3 à 6 par Claude, 94 retouches |
| Hébreu | 13 | lots 1 à 3 sur 6, 22 ; lots 4 à 6 par Claude, 28 retouches |
| Arabe | pas d’échantillon | lot 1 sur 7, 18 ; lots 2 et 3 par Claude, 4 retouches |
| Ourdou | pas d’échantillon | lot 1 sur 7, 15 ; lots 2 et 3 par Claude, 9 retouches |
| Anglais, allemand, russe | pas d’échantillon | lots 1 à 3 sur 7 ; 4, 3 et 4 |
| Espagnol, portugais | pas d’échantillon | lots 1 à 3 sur 7 ; aucune |
| Grec, latin | pas d’échantillon | lot 1 sur 7 ; 3 et aucune rangée |

Un lot compte 30 fiches. Le relecteur était plus sévère sur l’échantillon que sur les lots : les deux colonnes ne se comparent pas. **À faire : relire en entier l’anglais, l’espagnol, le portugais, l’allemand et le russe. Claude, lecteur rapide, y a trouvé bien moins d’erreurs que Codex : ce n’est pas une garantie.** Le contrôle des mots à deux sens est utile : « violer un devoir » était devenu un viol en cinq langues (P-011).

### Relecture complète de cinq langues, 1er janvier 2027

Essai d’abord : les mêmes 24 fiches, en arabe et en latin, données à trois relecteurs. Erreurs de sens vues : Codex 67, Claude Opus 54, Claude Sonnet 30. **Aucun relecteur seul n’en voit beaucoup plus de la moitié** (estimation tirée de ce qu’ils ont trouvé en commun). Claude Opus a donc relu les 609 fiches et les 918 phrases de l’interface, puis Codex a mesuré ce qui restait, sur 20 autres fiches.

| Langue | Corrections appliquées | Fiches avec une erreur de sens, avant | Après, selon Codex |
| :--- | ---: | ---: | ---: |
| Arabe | 542 | 13 sur 24 | 3 sur 20 |
| Latin | 858 | 17 sur 24 | 3 sur 20 |
| Grec | 528 | pas mesuré | 1 sur 20 |
| Ourdou | 735 | pas mesuré | 5 sur 20 |
| Araméen (syriaque) | 893 | pas mesuré | 7 sur 20 (Codex dit sa confiance moyenne) |

Les deux mesures ne se comparent pas tout à fait : la seconde consigne demandait de ne pas compter les nuances de style. Les erreurs trouvées dans cet échantillon sont corrigées aussi. Il en reste donc ailleurs : environ une fiche sur huit en arabe, latin et grec, une sur quatre en ourdou, une sur trois en araméen.

Trouvé en chemin, et corrigé partout :
- **« Sans doute »** était devenu « certainement » en latin, et dans 29 champs déjà en ligne (espagnol, portugais, allemand, russe). Un test le refuse maintenant.
- **« 603 550 » s’affichait « 550 603 »** en arabe, en ourdou et en hébreu, à cause d’une espace simple. Un test le refuse maintenant.
- **« Incroyant »** se lisait « malhonnête » en ourdou, et « infidèle » en grec.
- **La devise du site** était un ordre (« Crois ! ») en arabe, en turc et en hindi.

## Limites

- Des IA ont écrit et traduit ces textes. Aucune personne parlant ces langues ne les a relus. Chaque page étrangère le dit.
- Le syriaque et le latin sont les plus fragiles. Le syriaque est annoncé comme un essai.
- **À relire en premier par un syriacisant :** les mots de l'interface (site ܫܘܦܐ, navigateur ܡܦܐܬܢܐ, projet ܬܪܡܝܬܐ, ordinateur ܚܫܘܒܬܐ, IA ܗܘܢܐ ܐܘܡܢܝܐ), pris au syriaque moderne ou inventés faute de mot classique ; le verdict « réfuté » (ܐܫܬܪܝ), qui veut aussi dire « résolu » ; les mots de science (singularité ܣܝܢܓܘܠܪܝܛܐ, réglage fin ܬܘܩܢܐ ܚܬܝܬܐ, mutation ܡܘܛܐܣܝܘܢ).
- **À trancher par un locuteur :** en arabe, « personnes » de la Trinité et Ashéra ; en ourdou, برہم ou برہمن pour le brahman, et les noms modernes laissés en lettres latines ; en grec, « renaissance » et la numérotation des Psaumes ; en latin, « à l’aveugle » et « turban ».
- **À relire par un hébraïsant :** Jésus est écrit ישו, la forme la plus courante ; des chrétiens préfèrent ישוע.
- L'araméen a plusieurs formes. Le site emploie le syriaque classique, encore écrit et lu dans des Églises.
