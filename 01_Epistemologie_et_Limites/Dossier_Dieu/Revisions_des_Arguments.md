---
titre: "Révisions des arguments : règles et résultats"
domaine: "epistemologie"
statut_epistemique: "methodologie"
auteur_initial: "claude"
verifie_par: "aucun"
confiance: "moyenne"
derniere_maj: "2026-12-31"
tags: [methode, dieu, dossier, revisions]
---

# Révisions des arguments (T-13)

**But, demandé par l'humain :** faire juger les entrées qui attendent, puis tenter sérieusement de réfuter celles qui ne le sont pas, dans les deux camps. Échelle des verdicts : section 1 de [[Dossier_Dieu_Bilan]], inchangée.

## 1. Règles fixées avant tout jugement (2026-12-29)

**Ce qui ne bouge jamais.** Le texte de la version 1, `aveugle.json` et tous les anciens avis restent en place. Une version 2 s'ajoute, elle ne remplace pas.

**Jugements en attente.**
- Les 26 entrées O-176 à O-188 et P-051 à P-063 sont notées par un Claude neuf et par Codex, chacun de son côté, dans un ordre tiré au sort (graine 20261229).
- Les 75 entrées dont les deux juges étaient des Claude sont rejugées par Codex. Son avis devient celui du juge 2. L'ancien avis du second Claude est gardé dans `archive_juge_2_claude.json`.
- Les juges ne reçoivent que l'échelle et le texte. Si Codex est indisponible, l'entrée attend : un second Claude ne le remplace jamais.

**Tentatives de réfutation.**
- Ordre : juges en désaccord, nouvelles entrées restées ouvertes, anciennes entrées ouvertes, puis entrées qui tiennent. Dans chaque groupe, l'ordre est tiré au sort et mêle objections et arguments pour Dieu. Lots de 10 à 12.
- Une seule tentative par entrée. Un attaquant et un défenseur différents, qui ne voient pas le travail l'un de l'autre. Les faits dont dépend le résultat sont contrôlés à la source par un troisième agent ; un quatrième contrôle les mots quand un texte ancien est en jeu.
- L'orchestrateur écrit la version 2 de la réponse et de la réplique. Il y met ce qui a résisté au contrôle, des deux côtés, et les corrections justes de `data/propositions.json`. Un fait `faux` ou `non_verifiable` n'y entre pas.
- L'argument lui-même n'est pas réécrit, sauf erreur de fait contrôlée, signalée dans la révision.

**Jugement des versions 2.** Un Claude neuf et Codex, à l'aveugle. Chaque lot est mélangé à 10 témoins : des entrées déjà jugées par Claude et Codex, tirées au sort, montrées dans leur version 1. Les numéros sont remplacés par des codes ; le juge ne sait pas ce qui est neuf.

**Lecture du résultat.**
- Verdict de la version 2 : même règle que pour la version 1 (accord, un cran d'écart : le plus favorable à l'argument, plus d'un cran : désaccord). « Réfuté » exige donc les deux juges, et l'erreur doit pouvoir s'écrire en une phrase.
- Le verdict en vigueur est celui de la dernière version jugée par Claude **et** Codex. Les tableaux des deux versions sont publiés.
- Témoins : on publie la part de témoins pour lesquels chaque juge redonne son propre verdict. Sous 80 % pour un juge, tous les changements de la nuit sont marqués « fragiles ».
- Une entrée qui résiste est publiée avec ce qui a été tenté. C'est un résultat.

**Rangement.** `data/revisions/` : un fichier par lot avec les tentatives et la version 2, le texte exact lu par les juges, et leurs avis. Tout est gardé, même quand rien n'a changé.

**Nouvelles preuves.** Au plus 4 sujets restés en doute et 12 pistes nouvelles, 6 pour et 6 contre. « Nouveau » et « indépendant » : définitions de [[Corpus_Ecritures_et_Arguments]]. Sources numérotées à partir de 3001. Jugées comme les autres.

**Suite, règles fixées le 2026-12-29 au soir, avant toute nouvelle attaque.** Le responsable demande d'attaquer aussi les 51 entrées encore jamais tentées, presque toutes du groupe « tient » (48 objections, 3 arguments pour Dieu). Mêmes règles, mêmes consignes, même ordre tiré au sort, en quatre lots de 12 ou 13 (R-08 à R-11). Deux écarts, décidés pour économiser : un même agent attaque deux lots, un autre défend deux lots ; un seul contrôleur et un seul juge par fournisseur lisent deux lots chacun. Ce déséquilibre entre les camps vient de la première passe, où peu d'arguments pour Dieu ont tenu : il est à garder en tête en lisant les nouveaux totaux.

**Limites connues d'avance.** L'orchestrateur, l'attaquant, le défenseur et un juge sur deux sont des Claude. La version 2 est écrite pour être plus forte : un changement de verdict peut venir du texte, du juge, ou du hasard. Les témoins ne mesurent que les deux derniers.

## 2. Résultats

Travail du 2026-12-29, en deux fois. La nuit : lots R-01 à R-07, toutes les entrées ouvertes ou en désaccord, et 3 de celles qui tenaient. Le soir : lots R-08 à R-11, les 51 dernières entrées jamais tentées. **Tout ce qui n'était pas déjà réfuté ou affaibli a donc été attaqué une fois.**

<!-- revisions : écrit par revisions.mjs, ne pas modifier -->

**128 tentatives : 56 verdicts changent, 72 résistent.** 0 argument nouvellement réfuté par les deux juges.

| | Réfuté | Affaibli | Ouvert | Tient | Désaccord |
| :--- | ---: | ---: | ---: | ---: | ---: |
| Contre Dieu, version 1 | 10 | 73 | 50 | 51 | 6 |
| Contre Dieu, après la première session | 10 | 99 | 31 | 38 | 12 |
| Pour Dieu, version 1 | 10 | 34 | 19 | 2 | 0 |
| Pour Dieu, après la première session | 10 | 46 | 7 | 2 | 0 |

Faits contrôlés à la source : 329, dont 258 exacts, 71 imprécis (réécrits plus justement ou laissés de côté), 0 faux, 0 non vérifiables.

Témoins : Claude redonne son propre verdict dans 90 % des cas (110 témoins), Codex dans 88 %. Au-dessus du seuil de 80 % fixé d’avance.

### Ce qui a changé

| Réf. | Argument | Avant | Après | Ce qui a été tenté |
| :--- | :--- | :--- | :--- | :--- |
| O-163 | Une morale de carotte et de bâton | Désaccord | Affaibli | L'attaque voit un saut de « agir pour la récompense » à « toute la morale religieuse ». La défense répond que la doctrine admet ce motif au lieu de le rejeter. |
| O-140 | Des lettres du Nouveau Testament portent de faux noms | Désaccord | Tient | Aucune erreur décisive trouvée contre « chaque lettre est de l'auteur nommé ». La critique porte seulement sur le mot « tromperie ». |
| O-162 | Le bien et le mal existent très bien sans Dieu | Ouvert | Tient | L'attaque accorde que la morale n'a pas besoin d'auteur, mais demande comment nous la connaissons. La défense renvoie la même question au croyant. |
| O-174 | « Dieu est mort » | Désaccord | Affaibli | L'attaque voit deux sauts : de « on croit moins » à « ce n'est plus croyable », puis à « il faut créer ses valeurs ». La défense garde le défi : dire pourquoi on conserve la morale sans son ancienne base. |
| O-188 | Le bien viendrait de Dieu, et le mal seulement de moi | Ouvert | Affaibli | L'attaque trouve un contresens : Coran 4.79 parle de ce qui arrive, pas de ce que l'on fait, et le concile d'Orange dit « en nous et avec nous ». La défense garde l'argument contre la seule thèse stricte de la grâce donnée à certains. |
| P-060 | Le karma : la souffrance est la suite de nos actes, pas une décision de Dieu | Ouvert | Affaibli | L'attaque cite le commentaire de Shankara, où le Seigneur répartit les sorts et fait même faire la mauvaise action. La défense présente le karma comme une réponse au reproche de favoritisme, si l'on admet les vies passées. |
| O-176 | La morale vient de l’évolution et de la vie en groupe | Ouvert | Affaibli | L'attaque montre que l'origine d'une idée ne décide pas de l'existence du bien. La défense abandonne « il n'y a pas de bien absolu » et garde : rien ici n'oblige à en admettre un. |
| O-185 | Dans la Genèse, les eaux sont déjà là avant la première parole | Ouvert | Tient | Aucune erreur décisive trouvée. La défense montre que la NET Bible, citée par la critique, favorise elle aussi un verset 1 servant de titre. |
| P-053 | L’idée d’infini ne peut venir que d’un être infini (Descartes) | Ouvert | Affaibli | L'attaque sépare « penser à l'infini » et « avoir quelque chose d'infini dans l'esprit ». La défense accorde que « ne peut venir que » est trop fort et garde un indice. |
| O-082 | Le multivers explique le réglage fin sans régleur | Ouvert | Affaibli | L'attaque rappelle que Weinberg écrit « peut expliquer » et avoue une confiance bien moindre que pour Darwin. La défense ajoute sa prévision réussie sur la constante cosmologique. |
| O-159 | Des gens aussi compétents pensent le contraire | Ouvert | Affaibli | L'attaque sépare « aussi intelligent que moi » et « aussi fiable que moi sur Dieu ». La défense limite la conclusion à une confiance plus modeste, égale pour les deux camps. |
| O-033 | Des gens aussi intelligents et honnêtes que vous pensent le contraire | Ouvert | Affaibli | Aucune erreur décisive trouvée. La défense resserre la conclusion : baisser sa confiance, pas devenir agnostique. |
| O-018 | La souffrance brise aussi : elle ne fait pas toujours grandir | Ouvert | Affaibli | L'attaque montre que Hick ne dit pas que chaque épreuve fait grandir ici-bas. La défense répond que tout le poids passe alors sur l'après-mort. |
| O-030 | Dieu se tait même pour ceux qui le cherchent de tout leur cœur | Ouvert | Affaibli | L'attaque retire l'exemple de Mère Teresa, qui disait avoir entendu Jésus en 1946 et a gardé la foi. La défense s'appuie sur ceux qui ont cherché et ne croient plus. |
| P-033 | La résurrection explique le mieux les « faits minimaux » | Ouvert | Affaibli | L'attaque montre que l'accord des spécialistes tient à une phrase vague. La défense s'appuie sur Paul, adversaire devenu témoin, et sur ses rencontres avec Pierre et Jacques. |
| P-002 | Si Dieu est possible, alors il existe | Ouvert | Affaibli | L'attaque montre que « pas de contradiction visible, donc possible » prouverait aussi bien que Dieu n'existe pas. La défense cherche des raisons positives de croire que Dieu est possible. |
| O-150 | Punir un innocent à la place des coupables est injuste | Ouvert | Tient | L'attaque montre que Harnack visait la théorie d'Anselme, pas la punition d'un remplaçant, et cite David Lewis sur les amendes. La défense garde le cœur : une faute grave ne se transfère pas. |
| O-066 | Un Dieu parfaitement simple rendrait le monde obligatoire | Ouvert | Affaibli | L'attaque montre la prémisse qui manque entre « l'acte est nécessaire » et « ce monde est nécessaire ». La défense l'accorde et déplace la question : rien en Dieu ne viserait alors ce monde plutôt qu'un autre. |
| O-054 | Les nombres et la logique existeraient sans Dieu | Ouvert | Affaibli | L'attaque sépare « nécessaire » et « sans source ». La défense répond sur les qualités de Dieu, qu'il devrait déjà avoir pour les produire. |
| O-045 | Une drogue peut donner la même rencontre avec Dieu | Ouvert | Affaibli | L'attaque montre que l'enquête n'a interrogé que des gens ayant vécu une « rencontre », et que les athées y changent d'avis autant sans drogue. La défense garde : rien ne permet de séparer les bonnes rencontres des mauvaises. |
| P-014 | L'efficacité étonnante des mathématiques | Ouvert | Affaibli | L'attaque répond qu'une carte n'agit pas sur les montagnes et leur ressemble pourtant. La défense abandonne l'accord de deux mondes et garde l'élégance des lois. |
| O-153 | Une affirmation extraordinaire demande des preuves extraordinaires | Ouvert | Affaibli | L'attaque accepte la règle mais pas la conclusion « c'est trop peu », jamais chiffrée. La défense répond sur l'indépendance des témoins. |
| P-004 | Premier moteur et cause première | Ouvert | Affaibli | L'attaque montre qu'une chaîne présente peut finir sur une chose ordinaire, comme un muscle ou une pile. La défense insiste sur un pouvoir reçu, qu'une chaîne sans fin n'expliquerait pas. |
| P-019 | On peut croire en Dieu sans preuve et sans être irrationnel | Ouvert | Affaibli | L'attaque trouve la dernière phrase trop forte : on peut ôter ses raisons à une croyance sans la montrer fausse. La défense montre qu'une croyance de base reste ouverte aux objections. |
| O-008 | Si les raisons de Dieu nous dépassent, sa parole n'est plus fiable | Ouvert | Affaibli | Aucune erreur décisive trouvée. L'attaque dit que « ne pas pouvoir exclure » n'est pas « aussi probable ». La défense demande si Dieu laisserait un autre nous tromper en son nom. |
| O-073 | « Le plus grand être possible », comme « le plus grand nombre » | Ouvert | Affaibli | L'attaque montre qu'Anselme ne dit pas « le plus grand de tous » mais « rien de plus grand ». La défense répond que la possibilité d'un tel être n'est pas gratuite. |
| O-011 | Séismes, tsunamis, épidémies : un mal sans coupable humain | Ouvert | Tient | Aucune erreur décisive trouvée. L'attaque relève un « donc » trop rapide et des interventions peut-être invisibles. La défense demande quelques interventions rares, pas une autre physique. |
| P-008 | Tout ce qui commence a une cause (kalam) | Ouvert | Affaibli | L'attaque accepte « l'univers a une cause » mais pas le pas vers une cause libre : un atome se désintègre sans rien décider. La défense limite la cause personnelle à une préférence, pas une preuve. |
| O-031 | Les premiers humains n’avaient pas l’idée d’un Dieu unique | Ouvert | Affaibli | L'attaque rappelle que l'étude porte sur 33 sociétés modernes et que l'auteur ne tranche pas pour un dieu créateur ancien. La défense vise un Dieu qui cherche une relation, pas un créateur lointain. |
| O-149 | La Trinité n’est pas dans la Bible | Ouvert | Affaibli | L'attaque accorde trois faits mais refuse le passage de « pas écrit en toutes lettres » à « pas enseigné ». La défense limite sa conclusion : c'est une déduction, pas une phrase de la Bible. |
| O-092 | La physique quantique montre des événements sans cause | Ouvert | Affaibli | L'attaque sépare « sans cause suffisante » et « sans cause ». La défense retire seulement au principe de causalité son caractère d'évidence. |
| O-062 | Avoir peur, pécher, être moi : un savoir que Dieu n’aurait pas | Ouvert | Affaibli | L'attaque sépare avoir vécu et savoir. La défense garde la seconde partie : découvrir « c'est moi » change la conduite. |
| O-023 | Une faute finie ne mérite pas une peine infinie | Ouvert | Affaibli | L'attaque dit que la peine dure parce que le refus dure. La défense demande alors que la porte reste ouverte et que le choix soit éclairé. |
| P-012 | Le naturalisme scie la branche de la raison | Ouvert | Affaibli | L'attaque montre qu'une calculatrice juste est faite de pièces qui ne calculent pas. La défense garde la question du sens : comment une preuve agit-elle dans un monde physique ? |
| O-024 | Pourquoi créer des personnes que l'on sait damnées ? | Ouvert | Affaibli | L'attaque sépare voir l'avenir et savoir ce que chacun ferait. La défense répond que créer à l'aveugle en risquant une perte infinie demande aussi une raison. |
| P-018 | Des millions de personnes ont fait l'expérience de Dieu | Ouvert | Affaibli | L'attaque montre que la règle change en route : pour douter d'un témoin, un bon indice suffit. La défense réduit la conclusion : le monde visible n'est peut-être pas tout. |
| P-022 | Un faisceau d'indices qui rend Dieu probable | Ouvert | Affaibli | L'attaque refait le calcul : sept indices qui doublent les chances mènent à 56 % ou à 11 % selon le départ, et le mal est oublié. La défense garde la pesée d'ensemble, sans le résultat. |
| O-167 | Croisades, Inquisition, bûchers : on a tué au nom de Dieu | Tient | Ouvert | Tentative sans succès : l'argument sort renforcé par la bulle de 1520, où Léon X rejette l'idée que brûler les hérétiques soit contraire à l'Esprit. |
| P-065 | Sans justice finale, la morale nous demanderait l’impossible | Ouvert | Affaibli | L'attaque sépare « viser une justice complète » et « être sûr qu'elle arrivera ». La défense garde le problème : pour une victime morte sans avoir été entendue, il n'y a plus rien à viser. |
| O-022 | Punir les descendants pour la faute d'Adam est injuste | Tient | Désaccord | L'attaque montre que Calvin nie punir un innocent pour la faute d'un autre. La défense répond que la corruption héritée reste, elle aussi, un état que personne n'a choisi. |
| O-088 | La vie est née de la chimie, sans intervention | Tient | Désaccord | L'attaque montre que le titre dépasse la preuve : une voie chimique plausible n'est pas une voie établie. La défense l'accorde et garde ceci : personne n'a montré qu'une intervention était nécessaire. |
| O-137 | Morts revenus et ténèbres : des prodiges que personne d’autre ne signale | Tient | Affaibli | L'attaque corrige le titre : Marc et Luc rapportent aussi les ténèbres. La défense garde les morts revenus, que seul Matthieu raconte. |
| O-085 | Des organes mal conçus contredisent un concepteur direct | Tient | Désaccord | Aucune erreur décisive trouvée. L'attaque demande de mesurer ce que coûte le détour du nerf. La défense répond que le même détour chez tous s'explique par la parenté, pas par le meilleur plan. |
| O-009 | La souffrance animale existait bien avant l'humain | Tient | Affaibli | L'attaque trouve une réponse oubliée, celle de Dembski : Dieu aurait appliqué d'avance les effets d'une faute qu'il connaissait. La défense répond que rien ne l'indique et que des animaux auraient payé pour rien. |
| O-097 | La génétique exclut un couple unique et récent | Tient | Désaccord | L'attaque montre que le calcul des 190 000 lettres suppose un couple sans diversité de départ. La défense déplace la preuve : le seul modèle publié s'accorde avec un couple d'environ 500 000 ans, pas de quelques milliers. |
| O-164 | Les croyants ne sont pas meilleurs que les autres | Tient | Désaccord | L'attaque montre que l'étude compare des degrés de religiosité, pas des croyants et des non-croyants. La défense garde la version simple : des non-croyants agissent bien, donc croire n'est pas nécessaire pour cela. |
| O-026 | Des gens sincères ne croient pas, sans faute de leur part | Tient | Ouvert | L'attaque vise la prémisse qui porte tout : on pourrait commencer une relation avec quelqu'un dont on espère seulement l'existence. La défense répond qu'un amour compatible avec n'importe quel silence ne veut plus rien dire. |
| O-094 | Les essais cliniques montrent que la prière ne guérit pas | Tient | Affaibli | L'attaque montre que les essais comparent une prière ajoutée à une situation où d'autres prient peut-être déjà. La défense garde le constat : aucun effet mesurable n'a été montré. |
| O-067 | Si tout a une raison qui l’impose, Dieu n’a pas pu créer librement | Tient | Ouvert | L'attaque montre qu'il manque une étape : dire ce que veut dire « libre ». La défense répond que garder le mot sans le pouvoir de faire autrement change ce que l'on voulait défendre. |
| O-110 | Personne n'a vécu 900 ans | Tient | Désaccord | L'attaque corrige deux appuis : la survie de Mathusalem au déluge dépend des manuscrits, et des âges arrondis donneraient aussi des chiffres non dus au hasard. La défense garde le fond : personne n'a vécu 969 ans. |
| O-090 | La conscience dépend du cerveau, donc l'âme ne survit pas | Tient | Désaccord | L'attaque montre que le titre dépasse la preuve : les lésions ne concernent que des vivants, et Thomas d'Aquin admettait déjà cette dépendance. La défense garde un indice, pas une démonstration. |
| O-007 | La douleur et le plaisir suivent la biologie, pas la morale | Tient | Ouvert | L'attaque demande pourquoi un Dieu bon devrait rendre visible le lien entre douleur et mérite. La défense répond que, si l'on ne peut rien prévoir de lui, la beauté du monde ne compte pas non plus. |
| O-047 | Pourquoi Dieu ne guérit-il jamais les amputés ? | Tient | Désaccord | L'attaque montre que « rien n'expliquerait » et « les seuls cas » vont trop loin. La défense garde le constat : les guérisons rapportées ressemblent à celles qui sont possibles sans miracle. |
| O-170 | Les Églises ont justifié l'esclavage | Tient | Désaccord | L'attaque montre que la déclaration du Vatican de 2023 porte sur les terres des peuples autochtones, pas sur l'esclavage. La défense garde les baptistes du Sud et la lettre papale de 1839. |
| O-189 | Le criminel repenti est sauvé, l’incroyant généreux est perdu | Tient | Affaibli | L'attaque montre que le criminel de l'argument se repent, et que la foi visée est une confiance, pas une opinion. La défense garde la question : pourquoi refuser le remède à qui, de bonne foi, n'y a pas cru ? |
| O-053 | Un Dieu au-dessus de la logique ne veut plus rien dire | Tient | Affaibli | L'attaque montre un glissement : pouvoir rendre vraie une contradiction n'est pas dire qu'une contradiction est vraie. La défense garde le reproche contre ceux qui passent de « incompréhensible » à « bon » selon les besoins. |

### Ce qui a résisté

| Réf. | Argument | Avant | Après | Ce qui a été tenté |
| :--- | :--- | :--- | :--- | :--- |
| O-172 | Un Dieu masculin au service des hommes | Désaccord | Désaccord | L'attaque sépare l'usage d'une image et son origine. La défense abandonne « ce Dieu-là ressemble à une invention » et garde la critique de l'image, texte de Pie XI à l'appui. |
| O-109 | Les langues ne viennent pas de la tour de Babel | Désaccord | Désaccord | Aucune erreur décisive trouvée. L'indice des premières tablettes est remplacé par un plus solide : les matériaux du récit et le peuplement ancien de la Terre. |
| O-132 | Les récits de la résurrection se contredisent | Désaccord | Désaccord | L'attaque montre que l'ordre de rester à Jérusalem, « le premier soir », n'est pas daté par Luc. La défense déplace le poids sur la phrase dite aux femmes, changée de Marc à Luc. |
| O-141 | Jésus avait annoncé la fin pour sa génération | Ouvert | Ouvert | L'attaque lit « tout cela » comme les signes, pas la venue. La défense s'appuie sur Matthieu 16 et sur des théologiens chrétiens qui jugent le délai difficile à nier. Le contrôle a montré que le grec ne tranche pas. |
| O-015 | Dieu ferait des miracles, mais pas à Auschwitz | Ouvert | Ouvert | Aucune erreur décisive trouvée. L'attaque conteste le passage de quelques interventions à toutes. |
| O-010 | Créer par l'évolution, c'est créer par la lutte, la faim et la mort | Ouvert | Ouvert | Aucune erreur décisive trouvée : les faits sont exacts, et tout repose sur l'existence d'une autre voie, ni prouvée ni exclue. |
| P-007 | L'ordre et la stabilité des lois de la nature | Ouvert | Ouvert | L'attaque conteste la mesure des « mondes possibles ». La défense renonce au chiffre et garde une simple comparaison entre deux explications. |
| P-015 | Les vérités éternelles demandent un esprit éternel | Ouvert | Ouvert | L'attaque distingue l'acte de penser et ce qui est pensé. La défense cite trois philosophes du langage qui refusent aussi des contenus sans esprit, mais sans conclure à Dieu. |
| O-187 | Un Dieu bienveillant aurait donné des conseils qui sauvent des vies | Ouvert | Ouvert | L'attaque montre que l'eau bouillie était connue dans l'Antiquité : le silence n'est donc pas de l'ignorance sur ce point. La défense passe à l'eau salée et sucrée et aux mains lavées, plus solides. |
| O-027 | La croyance en Dieu suit la carte du monde | Ouvert | Ouvert | Le chiffre central était faux : « 5 % de croyants en Thaïlande » était déduit de l'étiquette bouddhiste, et une enquête directe trouve 48 %. L'argument est corrigé avec les vrais chiffres. |
| O-016 | Même si un peu de mal est utile, il y en a beaucoup trop | Ouvert | Ouvert | L'attaque dit que « je ne vois pas à quoi cela sert » n'est pas « cela ne sert à rien ». La défense répond par un cas réel : la mortalité des enfants a presque disparu sans que le monde cesse d'être sérieux. |
| O-145 | Tombeau vide et apparitions : vol, erreur ou visions de deuil | Ouvert | Ouvert | L'attaque montre que deux des causes s'excluent et que « souvent » est trop fort pour les crucifiés sans sépulture. La défense additionne les causes et répond sur Paul et sur les groupes. |
| O-113 | Yahvé était d'abord un dieu parmi d'autres, avec une épouse | Ouvert | Ouvert | L'attaque sépare l'histoire d'une croyance et sa vérité : « pas d'une révélation » ne suit pas. La défense ajoute la collecte d'Éléphantine et limite la conclusion à un Dieu unique connu dès l'origine. |
| O-055 | Si Dieu sait d’avance ce que je ferai, je ne suis pas libre | Ouvert | Ouvert | Aucune erreur trouvée : dans cette version le raisonnement est valide. On ne peut que refuser une prémisse, surtout « hier, Dieu savait ». |
| O-064 | Un Dieu hors du temps ne pourrait rien créer | Ouvert | Ouvert | L'attaque relève que « éternel » change de sens et que la conclusion est déjà dans la définition de « créer ». La défense garde une tension : créer sans temps, c'est soutenir, pas faire commencer. |
| O-071 | Jésus omniscient et ignorant à la fois | Ouvert | Ouvert | L'attaque complète la règle logique : la contradiction n'existe que « sous le même rapport ». La défense répond que savoir appartient à quelqu'un, pas à une partie de lui. |
| O-063 | Dieu sait-il quelle heure il est ? | Ouvert | Ouvert | L'attaque dit qu'un être hors du temps n'a pas de « maintenant ». La défense force un choix : un temps qui ne passe pas vraiment, ou un Dieu qui change. Norman Kretzmann, cité comme défenseur, a retiré son accord en 1981. |
| P-013 | La conscience et son accord avec le corps | Ouvert | Ouvert | L'attaque ajoute le fait oublié : toute conscience connue dépend d'un cerveau. La défense répond que l'accord entre douleur et danger aurait pu manquer. |
| O-003 | Si l'on est libre et sans péché au ciel, pourquoi ne pas avoir créé le ciel directement ? | Ouvert | Ouvert | Aucune erreur décisive trouvée. La défense prend un cas admis par les catholiques : Marie, libre de tout péché par la grâce. |
| P-011 | Sans Dieu, pas de devoirs moraux objectifs | Ouvert | Ouvert | L'attaque demande pourquoi obéir à Dieu, et relève que Kant ne défend pas cet argument. La défense passe au problème de la connaissance du bien. |
| P-010 | Pourquoi y a-t-il quelque chose plutôt que rien ? | Ouvert | Ouvert | Aucune erreur décisive trouvée. L'attaque retourne le principe de raison contre l'argument. Le passage « chaque chose aurait pu ne pas exister, donc le tout aussi » a été vérifié en Lean : il ne suit pas. |
| O-005 | Toute personne bonne empêcherait un crime atroce qu'elle peut arrêter sans risque | Ouvert | Ouvert | L'attaque trouve une phrase trop forte : certains biens, comme pardonner, n'existent que si le mal a eu lieu. La défense répond que ces biens ne valent pas le prix d'un crime atroce. |
| P-027 | L’univers est réglé avec précision pour permettre la vie | Ouvert | Ouvert | Aucune erreur décisive trouvée. Le désaccord porte sur la mesure : peut-on donner des chances à des constantes que l'on n'a vues qu'une fois ? |
| O-069 | Dieu aurait toujours pu créer un monde meilleur | Ouvert | Ouvert | Aucune erreur décisive trouvée. L'attaque dit qu'un meilleur résultat ne prouve pas une plus grande bonté. La défense répond qu'un choix toujours dépassable n'est pas « insurpassable ». |
| O-083 | Un univers immense et presque partout mortel n'est pas fait pour nous | Ouvert | Ouvert | L'attaque montre que des chrétiens admettaient déjà un ciel immense, bien avant les télescopes. La défense garde l'attente déçue, surtout pour la durée. |
| O-025 | Et si Dieu était mauvais ? Les mêmes arguments marcheraient | Ouvert | Ouvert | Aucune erreur décisive trouvée. L'attaque écarte le dieu mauvais par une autre voie que la quantité de bien. La défense répond que ce n'est pas ainsi que nous l'écartons d'habitude. |
| O-173 | Un Dieu d'amour ne condamnerait pas l'homosexualité | Ouvert | Ouvert | L'attaque montre que l'enquête citée mesure une difficulté à parler en famille, pas l'effet d'une doctrine. La défense s'en passe : absence de tort, et règle inégale avec les couples stériles. |
| O-002 | Dieu pouvait créer des êtres libres qui choisissent toujours le bien | Ouvert | Ouvert | L'attaque sépare « ce monde est possible » et « Dieu pouvait l'obtenir ». La défense répond par les bienheureux au ciel et par Dieu lui-même, libres sans pouvoir mal agir. |
| O-099 | Le rasoir d'Ockham : un univers sans Dieu est plus simple | Ouvert | Ouvert | L'attaque rappelle que le rasoir ne sert qu'à explications égales. La défense garde un désavantage de départ pour une hypothèse très précise, selon Paul Draper. |
| O-006 | Des souffrances apparemment inutiles rendent Dieu improbable | Ouvert | Ouvert | L'attaque demande si nous verrions la raison au cas où elle existerait, et signale que Rowe a changé d'argument en 1996. La défense montre le prix : ne plus savoir quand il faut empêcher un mal. |
| O-052 | Un Dieu incapable de faire le mal n’est pas tout-puissant | Ouvert | Ouvert | L'attaque montre qu'aucun être ne pourrait remplir la règle « pouvoir tout ce que quelqu'un peut ». La défense accorde une issue : un Dieu le plus parfait, pas celui qui a tous les pouvoirs. |
| O-152 | Aucune preuve de Dieu, donc Dieu n'existe pas | Ouvert | Ouvert | L'attaque montre que tout dépend du signe que l'on attendait. La défense s'appuie sur des religions qui annoncent un Dieu désireux d'être connu. Le titre reste trop fort. |
| O-012 | Des enfants naissent pour souffrir et mourir : maladies de naissance et cancers | Ouvert | Ouvert | Aucune erreur décisive trouvée. L'attaque sépare « aucune raison visible » et « aucune raison possible ». La défense répond que compenser n'est pas justifier. |
| O-014 | Auschwitz et le silence de Dieu | Ouvert | Ouvert | Aucune erreur décisive trouvée. L'attaque montre que la plainte sans réponse est déjà dans le psaume 44. La défense garde la question : pourquoi l'Égypte et pas Auschwitz ? |
| P-003 | La preuve ontologique de Gödel | Ouvert | Ouvert | L'attaque montre que les axiomes accordent déjà que Dieu est possible. La défense garde une valeur modeste : l'endroit exact du désaccord. La déduction et l'effondrement sont vérifiés en Lean dans ce dépôt. |
| O-029 | S’il existait, Dieu pourrait se montrer clairement | Ouvert | Ouvert | L'attaque dit qu'un signe absent ne compte que si on l'attendait. La défense répond par l'Exode : voir n'a pas empêché le veau d'or, donc la clarté ne force personne. |
| O-155 | Dieu est une hypothèse inutile : le rasoir d'Ockham | Ouvert | Ouvert | L'attaque dit que « la nature suffit » est affirmé, pas montré. La défense limite le rasoir à la charge de la preuve. |
| O-160 | Le pari de Pascal marche pour n'importe quel dieu | Tient | Tient | Tentative sans succès contre le pari pris seul. La défense ajoute un défaut interne : à gain infini, tirer à pile ou face vaut autant que parier. |
| O-080 | La science n'a pas prouvé que l'univers a commencé | Tient | Tient | Tentative sans succès contre le mot « prouvé ». Vilenkin, cité en entier, dit « probablement », et la question reste ouverte en 2022. |
| O-048 | On compte les prières exaucées et on oublie les autres | Tient | Tient | Aucune erreur décisive trouvée. L'attaque rappelle qu'un cas très improbable, annoncé d'avance, demanderait un examen à part. La défense l'accepte et demande comment le cas a été choisi. |
| O-131 | Les Évangiles sont anonymes et tardifs | Tient | Tient | L'attaque montre que le silence du récit ne prouve pas un livre sans nom, et que l'ajout des noms « pour l'autorité » est une hypothèse. La défense garde la version modeste : ni Marc ni Luc ne sont présentés comme témoins. |
| O-017 | « Dieu n'envoie que ce qu'on peut porter » : la répartition des malheurs dit le contraire | Tient | Tient | Aucune erreur décisive trouvée. L'attaque note que les chiffres mesurent la mort, pas les épreuves, et que Paul parle de la tentation. La défense garde le cas de l'enfant qui meurt à deux ans. |
| O-119 | Les livres des Rois et des Chroniques se contredisent | Tient | Tient | Aucune erreur décisive trouvée. L'attaque range les écarts d'âge parmi les fautes de copie. La défense répond que c'est justement une erreur dans le texte reçu. |
| O-013 | Certains maux détruisent le sens d'une vie entière | Tient | Tient | Aucune erreur décisive trouvée. L'attaque rappelle que Marilyn Adams parle d'un doute qui peut être levé. La défense répond que les raisons générales, seules, ne le lèvent pas. |
| O-103 | Jéricho et Aï n'étaient plus des villes quand Josué les aurait prises | Tient | Tient | L'attaque corrige un fait : Josué 12 compte 31 rois vaincus, pas 31 villes prises. L'argument a été corrigé. La défense garde Jéricho et Aï. |
| O-095 | Le dessein intelligent n'est pas une science | Tient | Tient | L'attaque sépare « réfuté » et « pas scientifique », et écarte le procès de Dover comme preuve. La défense garde deux points : l'impossibilité affirmée par Behe n'est pas montrée, et il manque une prédiction positive. |
| O-106 | Aucun déluge n'a recouvert la Terre, aucune arche n'a sauvé les animaux | Tient | Tient | Aucune erreur trouvée contre un déluge mondial récent. L'attaque retire l'exemple de l'Everest. La défense garde les sols, les traces et les anneaux des arbres. |
| O-122 | Dieu fait lapider un homme qui ramasse du bois | Tient | Tient | L'attaque replace l'épisode après la règle sur la faute commise par mépris de Dieu. La défense répond que cela explique la gravité, pas la mise à mort. |
| O-134 | Les deux généalogies de Jésus ne concordent pas | Tient | Tient | Aucune erreur décisive trouvée. L'attaque rappelle qu'une liste peut sauter des noms ou suivre un droit de succession. La défense répond que la liste n'est alors plus complète. |
| O-112 | Moïse n'a pas écrit les cinq premiers livres | Tient | Tient | L'attaque rappelle que le Talmud attribue déjà à Josué, selon un avis, les huit derniers versets. La défense répond que l'on accorde alors l'essentiel : tout n'est pas de Moïse. |
| P-064 | Dieu est au-delà de toute description : les objections viseraient une image, pas lui | Tient | Tient | L'attaque montre que l'argument écarte seulement un Dieu avec un corps ou des humeurs, pas toutes les objections. La défense l'accorde et laisse entière la question du mal. |
| O-148 | Le martyre des apôtres est mal attesté | Tient | Tient | Aucune erreur décisive trouvée. L'attaque ajoute les cas de Thomas et d'André, et rappelle que l'argument sérieux porte sur des hommes prêts à souffrir. La défense répond que ce n'est plus « presque tous sont morts martyrs ». |
| O-020 | Dire que le mal n'est qu'une absence de bien ne disculpe pas Dieu | Tient | Tient | L'attaque rappelle qu'une privation est le manque d'un bien dû, pas une simple absence. La défense répond que c'est justement de ce manque qu'il faut rendre compte. |
| O-120 | Dieu ordonne des massacres, même de nourrissons | Tient | Tient | Aucune erreur décisive trouvée. L'attaque note que la prémisse morale est posée, et que Nombres 31 rapporte les mots de Moïse. La défense répond qu'avoir le droit de reprendre une vie n'explique pas l'ordre donné à des soldats. |
| O-135 | Le recensement de Quirinius est mal daté | Tient | Tient | Aucune erreur décisive trouvée. L'attaque apporte le cas des Clites, recensés « à la manière romaine » chez un roi allié. La défense répond que rien ne place Quirinius en Syrie du vivant d'Hérode. |
| O-019 | Un paradis futur ne justifie pas la torture d'un enfant | Tient | Tient | Aucune erreur décisive trouvée. L'attaque rappelle que le refus d'Ivan est un cri, pas une démonstration. La défense garde la différence entre réparer et avoir eu raison de permettre. |
| O-037 | Des expériences et des conversions dans tous les sens | Tient | Tient | Aucune erreur décisive trouvée. L'attaque note que personne n'a mesuré si la certitude est « la même » partout. La défense répond que, pour choisir entre ces certitudes, il faut une autre preuve. |
| P-059 | Deux niveaux de réalité : l’absolu, et le Dieu que l’on prie | Tient | Tient | L'attaque montre que l'image du pot et de l'argile ne convient pas à Shankara, pour qui l'absolu ne se transforme pas. La défense garde le point visé : distinguer deux niveaux n'est pas se contredire. |
| O-077 | Le Dieu bouche-trou recule à chaque découverte | Tient | Tient | Aucune erreur décisive trouvée. L'attaque note qu'une liste de succès ne donne pas un taux de succès. La défense répond que l'ignorance ne serait pas une preuve, même si elle durait toujours. |
| O-138 | La fin de Marc et la femme adultère ont été ajoutées | Tient | Tient | Aucune erreur trouvée. L'attaque sépare la question de l'auteur et celle de l'autorité religieuse. La défense répond que la transmission sans ajout, elle, est bien écartée. |
| O-046 | « Tout ce que vous demanderez, je le ferai » : les prières restent sans effet | Tient | Tient | L'attaque montre que les deux versets portent une condition : croire sans douter, demander en son nom. La défense prend le cas de Paul, qui croit, prie trois fois et ne reçoit pas ce qu'il demande. |
| O-114 | Le livre de Daniel a été écrit après les événements qu'il « prédit » | Tient | Tient | Aucune erreur décisive trouvée. L'attaque limite la preuve aux visions, ou à la forme finale du livre. La défense répond que les prédictions sont justement dans les visions. |
| O-096 | Genèse 1 contredit la cosmologie | Tient | Tient | Aucune erreur décisive trouvée. L'attaque rappelle qu'un texte ne se trompe que sur ce qu'il affirme. La défense répond que l'objection vise seulement ceux qui y lisent un rapport exact. |
| O-171 | Les abus sexuels et leur couverture par l'Église | Tient | Tient | Aucune erreur trouvée. L'attaque demande d'écrire que le nombre de victimes est une estimation. La défense répond que le reproche porte sur la réaction de l'institution, pas sur le chiffre. |
| O-184 | Prouver Dieu par un livre qui tire son autorité de Dieu, c’est tourner en rond | Tient | Tient | Aucune erreur trouvée. L'attaque rappelle que beaucoup de croyants donnent d'abord des raisons de croire le livre. La défense répond que ce n'est alors plus le raisonnement critiqué. |
| O-004 | Des milliards de bébés morts : l'épreuve terrestre n'est donc pas nécessaire | Tient | Tient | L'attaque limite la conclusion : l'épreuve n'est pas nécessaire à chacun, et l'on pourrait choisir après la mort. La défense répond que l'on accorde alors qu'on peut mûrir sans cette épreuve. |
| O-101 | 600 000 hommes ont quitté l'Égypte : un chiffre impossible | Tient | Tient | Aucune erreur décisive trouvée. L'attaque demande des phrases plus prudentes sur les traces et sur les fils aînés. La défense montre, par le compte de l'argent, que le texte veut bien dire 603 550 hommes. |
| O-121 | La loi de Moïse autorise l'esclavage | Tient | Tient | L'attaque corrige deux détails : la loi punit le maître si l'esclave meurt sous les coups, et le sabbat a une exception pour le culte. L'argument a été corrigé. La défense garde l'achat et l'héritage des étrangers. |
| O-028 | Que deviennent ceux qui n’ont jamais entendu parler de Jésus ? | Tient | Tient | L'attaque montre que Thomas d'Aquin n'exigeait pas une foi explicite avant la venue de Jésus : le chiffre de 55 milliards vise à côté. La défense garde les peuples nés plus tard et jamais atteints. |
| O-182 | Un être divin peut se croire créateur et se tromper | Tient | Tient | L'attaque montre que le récit gnostique n'est pas parallèle : son chef crée réellement, il se trompe en se croyant seul. La défense garde le récit bouddhique, et la question du témoin que personne ne peut contrôler. |
| O-115 | La prophétie d'Ézéchiel contre Tyr ne s'est pas réalisée | Tient | Tient | Aucune erreur décisive trouvée. L'attaque rappelle que des menaces bibliques peuvent être levées, comme à Ninive. La défense répond qu'aucun repentir de Tyr n'est signalé. |
| O-130 | Matthieu détourne les prophéties de leur sens | Tient | Tient | L'attaque montre que le titre accuse Matthieu plus que la preuve ne le permet. La défense l'accorde et garde ceci : ces versets ne sont pas des prédictions contrôlables. |

<!-- fin des revisions -->

### Lecture

- `[DÉBATTU]` **Aucun argument n'a été réfuté de plus.** Beaucoup annonçaient plus qu'ils ne prouvaient : le mouvement principal va d'« ouvert » à « affaibli ».
- **Les arguments pour Dieu sont affaiblis plus souvent (11 sur 18) que les objections ouvertes (19 sur 50).** Les cibles expliquent une partie de l'écart : « Dieu existe » est plus dur à atteindre qu'une doctrine précise. Une part peut aussi venir des juges. Le [[Test_du_miroir]], fait le soir même, n'a trouvé aucun parti pris des juges sur la conclusion (écart de 0,1 point sur 100 pour les deux juges).
- Ce qui résiste le mieux chez les croyants : la contingence (P-010), la conscience (P-013), l'ajustement fin (P-027). Chez les critiques : la souffrance des enfants (O-012), Auschwitz (O-014), les souffrances sans raison visible (O-006).
- Le second avis d'un autre fournisseur compte : sur les 75 entrées rejugées, Codex est d'accord avec Claude dans 84 % des cas, contre 96 % entre deux Claude. Trois verdicts ont changé (O-167, O-174, P-040).

- **Les 51 dernières, le soir :** aucune erreur décisive trouvée, 33 verdicts résistent et 18 changent. Neuf passent en désaccord, le plus souvent parce qu'un juge corrige un titre trop fort et que l'autre juge seulement la cible. Neuf autres descendent à « affaibli » ou « ouvert ».
- **Ce qui résiste le mieux après attaque :** les contradictions de chiffres et de dates dans la Bible lue à la lettre (O-119, O-134, O-135, O-101), le Déluge mondial (O-106), et deux objections morales (O-013, O-019).

### Erreurs vues après le jugement

Le texte jugé n'est pas modifié. Ces points sont à corriger dans une version 3.

- **O-023.** « Une peine qui diminuerait toujours aurait un total limité » est trop fort : elle **peut** avoir un total limité (alerte de Codex, exacte : la série 1 + 1/2 + 1/3 + … décroît et n'a pas de limite). La conclusion reste vraie, car un seul barème de ce genre suffit contre « quel que soit le barème ».
- **O-187.** En 1847, on avait déjà vu des microbes. On ignorait leur rôle dans les maladies.
- **O-172.** Le Coran n'appelle pas Dieu « Père » : l'argument ne vaut pas pour toutes les religions monothéistes.
- **O-109.** Le texte ne prouve pas que plusieurs langues existaient avant 3500 av. J.-C. ; c'est ce qui manque pour l'accord des juges.

- **O-137.** Le titre dit que personne d'autre ne signale ces prodiges : Marc et Luc rapportent aussi les ténèbres. Seuls les morts revenus sont propres à Matthieu.
- **O-028.** Les 55 milliards de personnes nées avant l'an 1 ne concernent pas la version de Thomas d'Aquin, qui admet pour elles une foi implicite.
- **O-170.** La déclaration du Vatican de 2023 porte sur la « doctrine de la découverte », pas sur l'esclavage. Ce n'est pas un aveu de l'avoir justifié.
- **O-182.** Dans le récit gnostique, le chef ignorant crée vraiment son monde. Il se trompe en se croyant le seul Dieu.
- **O-094.** L'essai comptait trois groupes ; 52 % et 51 % valent pour les deux groupes qui ignoraient si l'on priait pour eux.

### Écarts aux règles

- **Deux arguments corrigés avant le jugement du soir** (O-103, O-121), sur un fait contrôlé, comme la règle le permet.

- **Lot R-01 formé avant la fin des jugements en attente**, pour ne pas laisser les agents sans travail : les cinq désaccords, puis six entrées ouvertes déjà jugées par Codex. L'ordre prévu passait par les nouvelles entrées d'abord.
- **Le spécialiste des langues n'a pas été un agent à part** : le vérificateur a contrôlé les mots anciens.
- **À partir de R-04, faits contrôlés moins nombreux** (le premier de chaque camp et tout fait chiffré du texte) et agents réglés sur un effort moyen, à la demande du responsable, pour économiser.
- **Dans R-02 et R-03, cinq répliques répondaient à des points de l'ancienne critique.** Un juge l'a signalé. Corrigé pour les lots suivants.
- Les versions 2 sont plus longues que les versions 1 : un juge attentif pouvait deviner lesquelles étaient neuves.
- Claude a lu l'index de sa mémoire automatique, chargé d'office, qui dit le but général du projet, sans aucun verdict.
- Douze pistes nouvelles étaient permises : aucune n'a été cherchée, seuls les quatre sujets en doute ont été rédigés (O-189, O-190, P-064, P-065).

## 3. Session 2, règles fixées le 2026-12-31, avant toute attaque (T-19)

**Ce que le responsable autorise pour cette session seulement :** un second passage sur des entrées déjà attaquées, et le traitement immédiat des arguments trouvés pendant la nuit. Les sections 1 et 2 restent vraies pour les lots R-01 à R-11.

**« Résolu » veut dire :** 1. l'argument est écrit sous sa forme la plus forte, avec un défenseur nommé ; 2. ses faits décisifs ont été contrôlés à la source ; 3. la meilleure réponse et la meilleure réplique sont écrites ; 4. Claude et Codex l'ont jugé à l'aveugle et sont **d'accord** ; 5. la raison du verdict tient en une phrase. « Réfuté », « affaibli » et « tient » sont donc tous des résolutions. « Ouvert » en est une aussi, à condition que la **prémisse décisive** soit nommée, avec ce qui ferait basculer chaque camp (`data/revisions/cartes.json`).

**Ce qui ne se négocie pas.** Même sévérité pour croyants, athées et chaque religion. « Réfuté » exige une erreur démontrable et l'accord des deux juges. Un seul nouveau jugement par entrée pendant la session : on ne rejuge pas jusqu'à obtenir le verdict voulu. On n'affaiblit pas un argument pour mieux le battre. Zéro réfutation nouvelle est un résultat honnête.

**Second passage (lots R-12 et suivants, sources numérotées de 3152 à 3699).**
- Permis seulement avec un **élément neuf** : un fait ou une source absents des versions précédentes, une lecture dans la langue d'origine, un calcul refait, un pas vérifié en Lean, ou une cible mieux précisée. Sinon : « rien de neuf trouvé », avec ce qui a été cherché (`data/revisions/sans_neuf.json`), et pas de nouveau jugement.
- Ordre et lots, fixés maintenant. **R-12** : neuf désaccords qui portent sur un fait ou un exemple (O-022, O-047, O-085, O-097, O-109, O-110, O-132, O-164, O-170), avec P-003, P-007, P-011 pour mêler les camps. **R-13** : O-002, O-003, O-005, O-012, O-029, O-064, O-067, O-113, O-145, O-152, P-040, P-052. **R-14** : O-155, O-167, O-187, O-011, O-051, O-056, O-057, O-072, O-079, O-087, O-089, P-056. **R-15** : O-093, O-120, O-122, O-126, O-150, O-162, O-180, puis celles qui tiennent.
- **Trois désaccords portent sur la cible** (O-088, O-090, O-172) : l'ancienne entrée garde son texte et son verdict ; deux entrées nouvelles, thèse forte et thèse modeste, la complètent.
- **Les 22 entrées ouvertes où les juges sont d'accord** reçoivent une carte : prémisses, prémisse décisive, pourquoi chaque camp la refuse, ce qui ferait basculer. Leur texte ne change pas, donc elles ne sont pas rejugées.
- **Lot R-16** (fixé le 2026-12-31 à 02:42, avant l'attaque) : les douze premières entrées du groupe « tient », dans l'ordre de leur numéro (O-004, O-013, O-017, O-019, O-020, O-028, O-037, O-046, O-048, O-077, O-080, O-095). Toutes sont des objections : c'est au tour du camp le plus solide d'être attaqué par la meilleure réponse publiée de l'autre camp.
- **Lot R-17** (fixé le 2026-12-31 à 02:50, avant l'attaque) : douze entrées « affaiblies » jamais attaquées, six par camp, tirées au sort (graine 20261231), hors témoins de la nuit : P-029, P-043, P-042, P-017, P-023, P-045, O-041, O-183, O-075, O-034, O-074, O-091. Question posée : peut-on écrire une version plus forte, ou tombent-elles pour de bon ?
- **Équité des corrections** (précision du 2026-12-31 à 01:41, avant tout jugement de second passage). On corrige un fait, un exemple ou une prémisse cachée. On ne remplace jamais la conclusion par une plus faible, dans aucun camp : sinon un camp gagnerait des « tient » en promettant moins. La version plus modeste, quand elle mérite d'exister, devient une entrée nouvelle.
- L'attaquant et le défenseur ne se voient pas et reçoivent tout ce qui a déjà été tenté. Un vérificateur rouvre chaque source décisive.

**Jugement.** Un Claude neuf (Opus 5.6, effort moyen) et Codex (gpt-6.3-astra, effort élevé), les mêmes toute la nuit, à l'aveugle. Dix témoins par lot de second passage. Il reste 51 témoins jamais utilisés ; ensuite, on reprend ceux des lots les plus anciens. Un lot où un juge redonne moins de 80 % de ses propres verdicts est marqué « fragile ». Si Codex manque, le lot attend.

**Arguments nouveaux (lots A14 et suivants, O-197 et P-072 et suivants, sources à partir de 5001, 50 numéros par lot).** Deux chercheurs par vague, un par camp, même consigne, même nombre. Autant d'entrées pour que contre, à deux près, sur toute la session, thèses resserrées comprises. Au moins un tiers hors du christianisme. Un argument faible n'entre que si beaucoup de gens l'emploient vraiment, preuve à l'appui. Une reformulation est écartée et notée.

**Horaire.** Dernier lot lancé si sa durée mesurée, plus 10 minutes, tient avant 6h05. Après 6h00, plus aucun argument nouveau ni attaque. Ce qui n'est pas jugé à 6h15 est rangé dans `data/attente_nuit_2/`.

**Limites connues d'avance.** Tous les auteurs et un juge sur deux sont des Claude. L'orchestrateur connaît les anciens verdicts et choisit le texte final. Un accord entre deux IA n'est pas une vérité : c'est un contrôle.

## 4. Session 2, résultats

<!-- session 2 : écrit par revisions.mjs, ne pas modifier -->

| | Résolus au départ | Résolus à la fin |
| :--- | ---: | ---: |
| Contre Dieu | 132 sur 190 | 150 sur 190 |
| Pour Dieu | 55 sur 65 | 59 sur 65 |

**Arguments nouveaux : 80** (40 contre, 40 pour), dont 0 jugés.

| Nouveaux | Réfuté | Affaibli | Ouvert | Tient | Désaccord |
| :--- | ---: | ---: | ---: | ---: | ---: |
| Contre Dieu | 0 | 0 | 0 | 0 | 0 |
| Pour Dieu | 0 | 0 | 0 | 0 | 0 |

**Second passage : 43 entrées**, 0 rejugées, 0 verdicts changent. Faits contrôlés : 127, dont 103 exacts, 23 imprécis, 1 faux, 0 non vérifiables. Cartes d'arguments ouverts : 22. Sans élément neuf : 2.

Témoins, part des verdicts redonnés à l’identique :

| Lot | Claude | Codex |
| :--- | ---: | ---: |
| R-12 | 100 % | pas encore |
| R-13 | 100 % | pas encore |
| R-14 | 90 % | pas encore |
| R-15 | 100 % | pas encore |

### Second passage, entrée par entrée

| Réf. | Argument | Avant | Après | Élément neuf | Ce qui a été tenté |
| :--- | :--- | :--- | :--- | :--- | :--- |
| O-022 | Punir les descendants pour la faute d'Adam est injuste | Désaccord | à juger | La cible exacte est trouvée : la Confession de Westminster (VI, 3) emploie le mot « imputée » pour la culpabilité, et le distingue de la corruption « transmise ». Calvin, mal choisi, est retiré. | Le mauvais exemple (Calvin) est remplacé par le texte qui enseigne vraiment la faute imputée. L'attaque montre qu'Augustin parle d'une unité avec Adam ; la défense garde l'objection contre la seule imputation. |
| O-047 | Pourquoi Dieu ne guérit-il jamais les amputés ? | Désaccord | à juger | Une étude historique des guérisons de Lourdes les classe « au-delà » du cours de la nature et non « contre » elle, avec la repousse d'un membre pour exemple de ce qui manque. Et un cas de lésion osseuse visible (Micheli) est ajouté du côté de la critique. | « Jamais » et « les seuls cas sans ambiguïté » disparaissent de l'argument. L'attaque ajoute le dossier Micheli et Calanda ; la défense montre que la limite est reconnue par des historiens favorables à Lourdes. |
| O-085 | Des organes mal conçus contredisent un concepteur direct | Désaccord | à juger | Un trajet direct du nerf existe chez environ 0,7 % des humains (synthèse de 53 études, 33 571 nerfs), le plus souvent sans trouble : on n'a plus à imaginer un autre plan, on l'observe. | La demande des juges, « montrez qu'un autre trajet marche », reçoit une réponse mesurée. L'attaque rappelle que le nerf dessert aussi la trachée et l'œsophage, et que le trajet direct accompagne souvent une artère anormale. |
| O-097 | La génétique exclut un couple unique et récent | Désaccord | à juger | Un calcul qui vaut même pour un couple à l'ADN très varié, refait après contrôle : le lien entre variantes voisines tiendrait sur environ 150 000 lettres, contre 60 000 observées en Europe du Nord et moins de 5 000 au Nigeria (Reich et al., 2001). | L'attaque montre que l'ancien calcul (190 000) ne touchait pas un couple créé avec un ADN varié. La défense apporte un calcul sur le brassage de l'ADN ; le contrôle en a corrigé l'hypothèse de départ. |
| O-109 | Les langues ne viennent pas de la tour de Babel | Désaccord | à juger | Des peuples étaient séparés du Proche-Orient bien avant toute tour possible (traces de White Sands, 21 000 à 23 000 ans), et la famille indo-européenne est plus ancienne que 3500 av. J.-C. selon les deux hypothèses rivales. | L'attaque voit que les tablettes n'écartent que la date tardive de Babel. La défense remplace la preuve par des peuples déjà séparés avant 3500 av. J.-C., ce qui vaut aussi pour la date la plus haute. |
| O-110 | Personne n'a vécu 900 ans | Désaccord | à juger | Deux appuis directs remplacent les preuves secondaires : une limite de résilience du corps estimée entre 120 et 150 ans (2021), et la liste royale sumérienne, où des rois d'avant le déluge règnent de 21 000 à 43 200 ans. | L'attaque montre que des âges arrondis existent aussi sur des tombes romaines bien réelles. La défense met la biologie et la comparaison sumérienne au centre, et laisse les chiffres ronds de côté. |
| O-132 | Les récits de la résurrection se contredisent | Désaccord | à juger | Lecture suivie du grec : en Matthieu 28,1 à 9, le groupe qui rencontre Jésus en chemin comprend Marie de Magdala, sans changement de sujet ; en Jean 20,2 et 20,14, la même Marie dit qu'on a enlevé le corps et ne reconnaît pas Jésus. L'harmoniste John Wenham admet que Matthieu lu seul désigne les deux Marie. | L'attaque montre que l'argument coupait Jean au milieu et s'appuyait sur l'ordre de rester à Jérusalem, que les quarante jours desserrent. La défense recentre tout sur Marie de Magdala, chez Matthieu et chez Jean. |
| O-164 | Les croyants ne sont pas meilleurs que les autres | Désaccord | à juger | Deux mesures plus directes : 1 252 personnes suivies au quotidien (religieux et non religieux ne diffèrent pas), et des dons d'argent réel selon la croyance en Dieu (petit avantage aux croyants, lien d'environ 0,12). | Le chiffre de 0,06, qui compare des degrés de religiosité, ne portait pas sur la cible. Deux études plus directes le complètent, dont une qui va un peu en sens contraire et qui est dite. |
| O-170 | Les Églises ont justifié l'esclavage | Désaccord | à juger | Le latin des bulles de Nicolas V (1452 et 1455) : « in perpetuam servitutem redigendi », réduire en servitude perpétuelle. Et la contre-preuve : Grégoire de Nysse au IVe siècle, Paul III en 1537. | L'exemple du Vatican en 2023 (les terres) est remplacé par les bulles qui parlent bien d'esclavage. L'attaque ajoute les condamnations chrétiennes, de Grégoire de Nysse à Grégoire XVI. |
| P-003 | La preuve ontologique de Gödel | Ouvert | à juger | Démontré en Lean, sans aucun axiome ajouté (fichier Caillou.lean) : quel que soit l'objet choisi, un caillou par exemple, on peut satisfaire toutes les règles de Gödel et Scott, ou d'Anderson, avec cet objet pour seul être « divin ». Et, du côté de la défense : deux perfections sont toujours compatibles, c'est démontré et non posé. | L'attaque prouve que les règles ne disent pas ce qu'est une perfection : un caillou les satisfait. La défense répond que le sens de « positif » vient de l'extérieur, et montre ce que la preuve démontre vraiment. |
| P-007 | L'ordre et la stabilité des lois de la nature | Ouvert | à juger | Du côté de l'attaque, un pas de logique : le poids égal donné à tous les mondes, qui rend l'ordre étonnant, empêche aussi d'apprendre du passé. Du côté de la défense : la régularité fait partie du contenu de presque tout but, elle n'est pas un outil. | La formule « de loin le plus probable » disparaît. L'attaque montre qu'elle repose sur un compte qui interdirait toute science ; la défense compare des explications sans chiffre. |
| P-011 | Sans Dieu, pas de devoirs moraux objectifs | Ouvert | à juger | Le problème des incroyants de bonne foi (Morriston, 2009), et la réponse publiée : on peut connaître un ordre de Dieu sans savoir qu'il vient de lui (Evans, encyclopédie de Stanford). | L'attaque vise la prémisse cachée, « un devoir est une exigence adressée par quelqu'un », avec le cas de l'incroyant de bonne foi. La défense répond par la version d'Adams, où l'ordre et le devoir sont une seule chose. |
| O-002 | Dieu pouvait créer des êtres libres qui choisissent toujours le bien | Ouvert | à juger | La version d'origine de l'hypothèse de Plantinga est jugée fausse par Richard Otte, qui défend pourtant cette voie ; et la prémisse qui manque à l'argument est nommée (Alexander Pruss, 2012). | L'attaque montre le trou entre « ce monde est possible » et « Dieu pouvait l'obtenir ». La défense le comble par le cas de Dieu, bon sans l'avoir mérité, et par la critique d'Otte. |
| O-003 | Si l'on est libre et sans péché au ciel, pourquoi ne pas avoir créé le ciel directement ? | Ouvert | à juger | La constitution Benedictus Deus (1336) affirme, sans parler de simple espérance, que des enfants baptisés morts avant tout choix sont au ciel : un exemple plus net que Marie. | L'exemple contesté de Marie est remplacé par celui des enfants baptisés. L'attaque répond qu'un bonheur possible sans épreuve n'a pas forcément tous les biens d'une vie choisie. |
| O-005 | Toute personne bonne empêcherait un crime atroce qu'elle peut arrêter sans risque | Ouvert | à juger | La seconde règle de Sterba, absente de l'ancienne version, répond aux biens qui supposent le crime, comme le pardon ; et sa réponse de 2023 au consentement donné après la mort, face aux cas de Robin Collins (2022). | La phrase fausse (« un tout-puissant peut toujours les donner autrement ») est remplacée par les deux règles de Sterba. L'attaque vise la seconde, que Sterba dit lui-même plus difficile à établir. |
| O-012 | Des enfants naissent pour souffrir et mourir : maladies de naissance et cancers | Ouvert | à juger | La distinction entre se servir de quelqu'un et laisser se produire un effet prévu (encyclopédie de Stanford), et le dilemme de Stephen Maitzen : si chaque maladie servait l'enfant, pourquoi serait-ce un devoir de la soigner ? | « Simple moyen » et « corps destiné à cela » sont corrigés, car ils supposaient une intention. L'attaque défend une raison tirée de lois générales ; la défense répond par le devoir de soigner. |
| O-029 | S’il existait, Dieu pourrait se montrer clairement | Ouvert | à juger | L'exemple du message caché dans le fond du ciel est retiré : Scott et Zibin (2005) montrent qu'il ne pouvait pas être lu à l'identique par tous. Le signe attendu est défini par ce que la tradition annonce elle-même (Romains 1, 19-20). | Le mauvais exemple disparaît. L'argument porte sur un signe suffisant pour chaque personne qui cherche. L'attaque demande quel prix un tel signe aurait pour une relation libre. |
| O-064 | Un Dieu hors du temps ne pourrait rien créer | Ouvert | à juger | La prémisse cachée est nommée : la difficulté n'existe que si le temps passe réellement. Et un pas de logique du côté de l'attaque : la règle « il faut un avant » interdirait tout premier instant, avec ou sans Dieu. | L'ancienne règle (« il faut un avant et un après ») prouvait trop. L'argument s'appuie maintenant sur la relation nouvelle entre Dieu et un univers qui surgit. L'attaque répond que la nouveauté peut être toute du côté du monde. |
| O-067 | Si tout a une raison qui l’impose, Dieu n’a pas pu créer librement | Ouvert | à juger | Le concile Vatican I (1870) fournit la définition de « libre » qui manquait : une volonté libre de toute nécessité, et non aussi nécessaire que l'amour de Dieu pour lui-même. | La règle non dite, « être libre exige de pouvoir s'abstenir », est maintenant énoncée, avec un texte de croyants qui l'affirme. L'attaque vise la thèse d'une raison qui rend inévitable. |
| O-113 | Yahvé était d'abord un dieu parmi d'autres, avec une épouse | Ouvert | à juger | Juges 11, 24 lu en hébreu : le même verbe (« faire posséder », ou « déposséder ») sert pour Kemosh « ton dieu » et pour Yahvé « notre Dieu ». Du côté de l'attaque : 213 noms de personnes formés sur Yahvé contre 20 probablement païens (Tigay), et Osée 13, 4 en hébreu. | La preuve passe des pratiques populaires à la parole d'un chef d'Israël. L'attaque ajoute les noms de personnes et le verset d'Osée. « Pas d'une révélation » est ramené à la cible : pas une révélation claire dès l'origine. |
| O-145 | Tombeau vide et apparitions : vol, erreur ou visions de deuil | Ouvert | à juger | Un calcul explicite compare les ensembles au lieu de comparer chaque cause seule ; Jean 20 montre que l'enlèvement du corps est la première explication de Marie de Magdala ; et le Digeste (48.24) lu en latin donne la règle romaine et son exception. | L'attaque exige de comparer toutes les causes réunies. La défense l'accepte, et rappelle que la résurrection a elle aussi une probabilité de départ, qui dépend de ce que l'on croit déjà. |
| O-152 | Aucune preuve de Dieu, donc Dieu n'existe pas | Ouvert | à juger | L'inégalité exacte est écrite : l'absence divise les chances selon (1 - p) / (1 - q). Elle donne le sens, la force, et le seuil à partir duquel « probablement pas » devient juste. | L'image de l'éléphant est remplacée par un calcul dont les hypothèses sont dites. L'attaque montre que la conclusion dépend du point de départ ; la défense montre ce qu'il faut soutenir pour y échapper. |
| P-040 | Un code caché dans la Genèse annonce l’avenir | Affaibli | à juger | Les deux essais du comité de l'Université hébraïque (Aumann, Bar-Natan, Furstenberg, Lapides, Rips) sur l'expérience voisine de Gans : rangs de 463 406 et 578 075 sur un million, ce que donne le hasard. Et effacer 50 lettres au hasard suffit en moyenne à supprimer l'effet de 1994. | L'argument garde son texte. L'attaque et la défense s'accordent sur les essais refaits, qui n'ont rien trouvé ; la défense dit elle-même qu'il ne reste aucun résultat solide. |
| P-052 | On ne peut pas traverser un passé infini, instant après instant | Affaibli | à juger | Un contre-exemple exact à la phrase « car on peut toujours ajouter un pas » : les nombres …, -3, -2, -1, 0. Et la cohérence de tous les comptes décalés est vérifiée en Lean (Passe_Infini.lean) : la logique seule n'exclut rien. | L'argument garde son texte. L'attaque donne un contre-modèle simple à la phrase centrale. La défense l'admet et garde l'énigme du compte à rebours, qui relève d'un autre principe. |
| O-155 | Dieu est une hypothèse inutile : le rasoir d'Ockham | Ouvert | à juger | Les deux rasoirs séparés par Elliott Sober (nier, ou suspendre son jugement), et l'argument des faibles probabilités de départ de Paul Draper, qui relie « de trop » à « improbable ». | L'attaque montre que « de trop » ne dit pas s'il faut nier Dieu ou se taire. La défense fournit le pas manquant : une affirmation plus chargée part avec moins de chances. |
| O-167 | Croisades, Inquisition, bûchers : on a tué au nom de Dieu | Ouvert | à juger | La loi 25 de la bulle Ad extirpanda (1252), qui ordonne la contrainte, et deux textes de l'Église sur elle-même : le Catéchisme, n° 2298, et Vatican II, Dignitatis humanae, n° 12. | L'argument cite maintenant la règle, et non seulement les fautes. L'attaque demande ce que « guidée » promet au juste ; la défense répond que la règle elle-même était mauvaise. |
| O-187 | Un Dieu bienveillant aurait donné des conseils qui sauvent des vies | Ouvert | à juger | Lévitique 15, 11 lu en hébreu parle déjà de mains rincées à l'eau, et le chapitre 12 traite de l'accouchée : le geste et la situation sont dans le même livre sans être réunis. L'exemple de l'eau bouillie est retiré. | L'exemple contesté (l'eau bouillie, déjà connue) disparaît. L'attaque montre que la Bible parle de mains rincées ; la défense retourne ce fait : le conseil était à portée de main. |
| O-011 | Séismes, tsunamis, épidémies : un mal sans coupable humain | Tient | à juger | Un fait de géologie : des failles glissent lentement, sans secousse ressentie, avec l'énergie d'un séisme de magnitude 6 à 7. L'intervention discrète existe déjà dans la nature. | L'aide discrète n'est plus une simple idée, elle a un modèle réel. L'attaque répond par Peter van Inwagen : chaque malheur était évitable, sans que tous le soient. |
| O-051 | La pierre que Dieu ne peut pas soulever | Affaibli | à juger | Un second cas, absent des textes : un être qui pourrait cesser d'être tout-puissant peut créer la pierre sans contradiction. Et la limite du côté de la défense : même la définition par les situations possibles doit être retouchée. | L'argument garde son texte. L'attaque sépare « pouvoir créer la pierre » et « l'avoir créée ». La défense admet que seule la définition naïve tombe. |
| O-056 | Dieu connaît ses propres décisions, donc il ne choisit pas | Affaibli | à juger | Le pas de logique exact, la place du mot « nécessairement », et la prémisse qui manquait : un savoir passé, fixé, qui ne peut plus changer. | L'argument reçoit la prémisse qui lui manquait (le passé est fixé), sans changer de conclusion. L'attaque montre le mot « nécessairement » déplacé ; la défense demande quand ce Dieu a choisi. |
| O-057 | Il n’existe pas d’ensemble de toutes les vérités (Cantor) | Affaibli | à juger | Un contre-exemple exact : on sait que tout ensemble est égal à lui-même, alors qu'il n'existe pas d'ensemble de tous les ensembles. Et, du côté de la défense, le paradoxe de Russell et Myhill, qui touche toute théorie parlant de « toutes les vérités ». | L'argument garde son texte. L'attaque montre que savoir chaque vérité ne demande pas d'ensemble. La défense garde une question sur l'expression « toutes les vérités », qui ne vise pas Dieu en particulier. |
| O-072 | Une personne sans corps et sans lieu serait une idée absurde | Affaibli | à juger | Le pas fautif est nommé : la façon d'apprendre un mot ne fixe pas ses limites. Et Theodore Drange, cité comme défenseur, déclare le sujet « difficile et très controversé » et ne tranche pas. | L'argument garde son texte. L'attaque montre qu'aucune contradiction n'est donnée, seulement des observations. La défense reconnaît que « incohérente » ne peut pas être sauvé. |
| O-079 | Un univers sans premier instant ne laisse aucune place à un créateur | Affaibli | à juger | Le petit livre de Thomas d'Aquin sur l'éternité du monde, qui pose et tranche la question exacte ; et le passage entier de Hawking, avec ses deux « si ». | L'argument garde son texte et sa cible. L'attaque montre qu'il n'écarte qu'un geste au premier instant. La défense admet que « Dieu créateur en général » n'est pas touché. |
| O-087 | Les mutations sont dues au hasard, donc personne ne nous a voulus | Affaibli | à juger | L'expérience de Lenski (2008), qui a vraiment « rejoué » l'évolution, et une revue de 2018 sur l'évolution qui se répète ou non. Du côté de l'attaque : peu probable ne veut pas dire non voulu. | L'argument garde son texte. Il passe du mot « hasard » à la fragilité de l'histoire. L'attaque montre qu'un événement peu probable peut être voulu ou non ; la défense garde un indice, pas une preuve. |
| O-089 | Le monde physique est fermé et l'énergie se conserve : Dieu ne peut pas agir | Affaibli | à juger | Le cercle est rendu exact : la conservation de l'énergie vaut là où rien d'extérieur n'agit (Cucu et Pitts, 2019). Ces auteurs indiquent eux-mêmes la seule voie recevable, l'observation. | L'argument est réparé sur un point (déplacer un atome ne crée pas forcément d'énergie), sans changer de conclusion. L'attaque montre qu'il tourne en rond ; la défense se replie sur l'observation. |
| P-056 | Celui qui dit « je suis la vérité » dit vrai ou il est fou | Affaibli | à juger | Marc 2, 6-8 et 14, 61-64 lus en grec : l'appui passe de Jean à Marc, plus ancien, et une erreur est corrigée (les scribes pensent au blasphème, ils ne crient pas). Et la version par comparaison des explications (Matthew Frise, 2013). | L'argument compte maintenant les portes oubliées, l'erreur sincère et les paroles prêtées, et s'appuie sur Marc. La conclusion ne change pas. L'attaque montre que ces portes restent ouvertes. |
| O-093 | Les lois de la nature rendent les miracles impossibles | Affaibli | à juger | Spinoza et Voltaire lus dans le texte. Spinoza part de Dieu lui-même et répond d'avance à « au-dessus de la nature » ; Voltaire prête la formule sur la contradiction à « plusieurs physiciens » et doit y ajouter une thèse sur la sagesse de Dieu. | L'argument reçoit sa version la plus forte, celle de Spinoza, sans changer de conclusion. L'attaque montre que « immuable » est mis d'avance dans le mot « loi », ou que l'on suppose un Dieu qui ne choisit pas. |
| O-120 | Dieu ordonne des massacres, même de nourrissons | Tient | à juger | Le texte donne lui-même sa raison, une faute ancienne, qui ne peut pas viser un nourrisson (Wes Morriston, 2012) ; et le Talmud (Yoma 22b) met déjà l'objection dans la bouche de Saül. Du côté de l'attaque : le droit de déléguer, défendu par Richard Swinburne. | L'attaque défend un droit de Dieu à charger quelqu'un de reprendre la vie. La défense répond que le texte donne une raison, et qu'elle ne vaut pas pour un nourrisson. |
| O-122 | Dieu fait lapider un homme qui ramasse du bois | Tient | à juger | Exode 31, 14-15 lu en hébreu et le Talmud (Sanhédrin 78b) : la mort pour le travail du sabbat était déjà annoncée par Dieu. Cela corrige une erreur de notre ancienne réplique, et montre que ce cas n'est pas isolé. | Notre ancien texte disait que la peine naissait dans ce récit : c'était faux, elle était déjà dans l'Exode. L'homme n'a pas été surpris ; mais la règle elle-même est attribuée à Dieu. |
| O-126 | Jésus n’a jamais existé | Affaibli | à juger | Les aveux de Richard Carrier, son meilleur défenseur : jusqu'à une chance sur trois que Jésus ait existé selon ses estimations prudentes, et Galates 1, 19 compté comme un indice en faveur de son existence. | L'argument est mis à jour : Nazareth, réfuté par les fouilles, en sort ; la lecture de « frère du Seigneur » y entre. L'attaque montre que la conclusion dépasse même son meilleur défenseur. |
| O-150 | Punir un innocent à la place des coupables est injuste | Tient | à juger | David Lewis lu jusqu'au bout (1997) : son exemple de l'amende n'est pas, dit-il, une défense de la substitution pénale. Et le catéchisme des disciples de Socin : celui qui est payé n'a rien pardonné. Du côté de l'attaque : « avoir commis la faute » n'est pas « devoir encore une peine ». | La raison qui visait à côté est retirée. L'argument repose maintenant sur l'injustice du remplacement et sur l'opposition entre être payé et pardonner. L'attaque répond par la faute comptée au Christ. |
| O-162 | Le bien et le mal existent très bien sans Dieu | Tient | à juger | Deux pas de logique : « vrai dans tous les cas » ne veut pas dire « indépendant de Dieu » ; et celui qui dit « sans Dieu, pas de morale » affirme une impossibilité, qu'une seule option cohérente suffit à bloquer. | « Que Dieu existe ou non » supposait la conclusion : la phrase est remplacée par la raison du mal, la souffrance de l'enfant. L'attaque montre que bloquer une preuve n'est pas établir le contraire. |
| O-180 | Un Dieu infini ne peut pas dicter un texte à un homme fini | Affaibli | à juger | Un défenseur publié d'une version plus forte : Spinoza (Traité théologico-politique, chapitre IV, lu en latin), pour qui la forme du message est changée par celui qui le reçoit. Du côté de l'attaque : le Coran (18, 109 et 43, 3) dit lui-même être en arabe pour être compris, et ne pas épuiser les paroles de Dieu. | L'argument reçoit sa version la plus forte, celle de Spinoza, sans changer de conclusion. L'attaque répond qu'un texte fini peut être exactement voulu ; la défense passe de la dictée à la compréhension. |

### Arguments ouverts : la prémisse qui décide

| Réf. | Argument | Prémisse décisive |
| :--- | :--- | :--- |
| O-006 | Des souffrances apparemment inutiles rendent Dieu improbable | Si un bien justifiait l’agonie du faon ou le meurtre de la fillette, nous le verrions probablement. |
| O-007 | La douleur et le plaisir suivent la biologie, pas la morale | Un Dieu bon donnerait probablement à la douleur un rôle moral visible, en plus de son rôle biologique. |
| O-010 | Créer par l'évolution, c'est créer par la lutte, la faim et la mort | Un tout-puissant pouvait obtenir des êtres de même valeur sans passer par des millions d’années de souffrance. |
| O-014 | Auschwitz et le silence de Dieu | La bonté d’un Dieu puissant doit nous rester un peu compréhensible, même devant Auschwitz. |
| O-015 | Dieu ferait des miracles, mais pas à Auschwitz | Un Dieu bon qui fait des miracles devrait les répartir selon l’urgence du secours, et non selon leur valeur de signe. |
| O-016 | Même si un peu de mal est utile, il y en a beaucoup trop | De grandes masses de souffrance pouvaient disparaître sans perdre aucun bien important qui en dépende. |
| O-025 | Et si Dieu était mauvais ? Les mêmes arguments marcheraient | Un être qui connaît parfaitement le bien, et que rien ne contraint, veut forcément ce bien. |
| O-026 | Des gens sincères ne croient pas, sans faute de leur part | On ne peut pas commencer une relation consciente avec Dieu sans croire déjà qu’il existe. |
| O-027 | La croyance en Dieu suit la carte du monde | Un Dieu qui veut être connu de tous ne laisserait pas cette connaissance dépendre du pays de naissance. |
| O-052 | Un Dieu incapable de faire le mal n’est pas tout-puissant | Pouvoir mal agir est un vrai pouvoir, et non une simple possibilité d’échouer. |
| O-055 | Si Dieu sait d’avance ce que je ferai, je ne suis pas libre | Ce que Dieu sait de mon acte futur est déjà fixé, exactement comme un fait passé ordinaire. |
| O-063 | Dieu sait-il quelle heure il est ? | « Il est midi maintenant » est un fait du réel lui-même, et non un simple point de vue. |
| O-069 | Dieu aurait toujours pu créer un monde meilleur | Si l’œuvre d’un être pouvait être meilleure, l’être lui-même pouvait être meilleur. |
| O-071 | Jésus omniscient et ignorant à la fois | Savoir et ignorer se disent de la personne entière, et jamais selon l’une de ses natures seulement. |
| O-083 | Un univers immense et presque partout mortel n'est pas fait pour nous | Un Dieu soucieux d’abord des humains aurait fait un univers à leur échelle, en taille et en durée. |
| O-099 | Le rasoir d'Ockham : un univers sans Dieu est plus simple | Un Dieu sans limites est une hypothèse chargée, faite de plusieurs affirmations risquées, et non une idée simple. |
| O-141 | Jésus avait annoncé la fin pour sa génération | Dans Marc 13,30, « tout cela » comprend la fin du monde, et pas seulement la ruine du Temple. |
| O-173 | Un Dieu d'amour ne condamnerait pas l'homosexualité | Un acte sexuel aimant et consenti, qui ne fait de tort à personne, ne peut pas être moralement mauvais. |
| P-010 | Pourquoi y a-t-il quelque chose plutôt que rien ? | Tout fait qui aurait pu ne pas être a une explication, même l’univers pris en entier. |
| P-013 | La conscience et son accord avec le corps | Le même état du cerveau aurait pu s’accompagner d’un autre vécu, ou d’aucun. |
| P-015 | Les vérités éternelles demandent un esprit éternel | Rien ne peut parler du monde ou le représenter sans un esprit qui le pense. |
| P-027 | L’univers est réglé avec précision pour permettre la vie | On peut donner une probabilité fiable aux constantes de la physique sans avoir observé d’autres univers. |

### Rien de neuf trouvé

| Réf. | Argument | Date | Ce qui a été cherché |
| :--- | :--- | :--- | :--- |
| P-059 | Deux niveaux de réalité : l’absolu, et le Dieu que l’on prie | 2026-12-31 | Attaque et défense séparées. Ramanuja (Shri Bhashya) lu en anglais : il parle bien de « contradiction flagrante », mais à propos du porteur de l'ignorance, un autre point que la cible. Shankara (I, 1, 11) distingue lui-même objet de dévotion et objet de connaissance. Texte sanskrit et réponse de Madhva non consultés. Le verdict « tient » des deux juges reste. |
| P-064 | Dieu est au-delà de toute description : les objections viseraient une image, pas lui | 2026-12-31 | Attaque et défense séparées. Hume, Dialogues, partie IV, lu en anglais : Cléanthe demande ce qui distingue un Dieu dont on ne peut rien dire d'une cause inconnue. L'objection est forte, mais vise le contenu de la foi, pas la cible. Alston et Jacobs non consultés. Le verdict « tient » des deux juges reste. |

<!-- fin de la session 2 -->

## Liens du coffre
- [[00_INDEX]]
- [[Dossier_Dieu_Bilan]]
- [[Corpus_Propositions]]
- [[04_Sources_et_References]]
