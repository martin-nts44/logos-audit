---
titre: "Révisions des arguments : règles et résultats"
domaine: "epistemologie"
statut_epistemique: "methodologie"
auteur_initial: "claude"
verifie_par: "aucun"
confiance: "moyenne"
derniere_maj: "2026-12-29"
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

Travail de la nuit du 2026-12-29 : 7 lots, toutes les entrées ouvertes ou en désaccord au début du travail, et 3 des entrées qui tiennent.

<!-- revisions : écrit par revisions.mjs, ne pas modifier -->

**77 tentatives : 38 verdicts changent, 39 résistent.** 0 argument nouvellement réfuté par les deux juges.

| | Réfuté | Affaibli | Ouvert | Tient | Désaccord |
| :--- | ---: | ---: | ---: | ---: | ---: |
| Contre Dieu, version 1 | 10 | 73 | 50 | 51 | 6 |
| Contre Dieu, en vigueur | 10 | 94 | 28 | 55 | 3 |
| Pour Dieu, version 1 | 10 | 34 | 19 | 2 | 0 |
| Pour Dieu, en vigueur | 10 | 45 | 8 | 2 | 0 |

Faits contrôlés à la source : 218, dont 164 exacts, 54 imprécis (réécrits plus justement ou laissés de côté), 0 faux, 0 non vérifiables.

Témoins : Claude redonne son propre verdict dans 91 % des cas (70 témoins), Codex dans 91 %. Au-dessus du seuil de 80 % fixé d’avance.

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

<!-- fin des revisions -->

### Lecture

- `[DÉBATTU]` **Aucun argument n'a été réfuté de plus.** Beaucoup annonçaient plus qu'ils ne prouvaient : le mouvement principal va d'« ouvert » à « affaibli ».
- **Les arguments pour Dieu sont affaiblis plus souvent (11 sur 18) que les objections ouvertes (19 sur 50).** Les cibles expliquent une partie de l'écart : « Dieu existe » est plus dur à atteindre qu'une doctrine précise. Une part peut aussi venir des juges. Le [[Test_du_miroir]], fait le soir même, n'a trouvé aucun parti pris des juges sur la conclusion (écart de 0,1 point sur 100 pour les deux juges).
- Ce qui résiste le mieux chez les croyants : la contingence (P-010), la conscience (P-013), l'ajustement fin (P-027). Chez les critiques : la souffrance des enfants (O-012), Auschwitz (O-014), les souffrances sans raison visible (O-006).
- Le second avis d'un autre fournisseur compte : sur les 75 entrées rejugées, Codex est d'accord avec Claude dans 84 % des cas, contre 96 % entre deux Claude. Trois verdicts ont changé (O-167, O-174, P-040).

### Erreurs vues après le jugement

Le texte jugé n'est pas modifié. Ces points sont à corriger dans une version 3.

- **O-023.** « Une peine qui diminuerait toujours aurait un total limité » est trop fort : elle **peut** avoir un total limité (alerte de Codex, exacte : la série 1 + 1/2 + 1/3 + … décroît et n'a pas de limite). La conclusion reste vraie, car un seul barème de ce genre suffit contre « quel que soit le barème ».
- **O-187.** En 1847, on avait déjà vu des microbes. On ignorait leur rôle dans les maladies.
- **O-172.** Le Coran n'appelle pas Dieu « Père » : l'argument ne vaut pas pour toutes les religions monothéistes.
- **O-109.** Le texte ne prouve pas que plusieurs langues existaient avant 3500 av. J.-C. ; c'est ce qui manque pour l'accord des juges.

### Écarts aux règles

- **Lot R-01 formé avant la fin des jugements en attente**, pour ne pas laisser les agents sans travail : les cinq désaccords, puis six entrées ouvertes déjà jugées par Codex. L'ordre prévu passait par les nouvelles entrées d'abord.
- **Le spécialiste des langues n'a pas été un agent à part** : le vérificateur a contrôlé les mots anciens.
- **À partir de R-04, faits contrôlés moins nombreux** (le premier de chaque camp et tout fait chiffré du texte) et agents réglés sur un effort moyen, à la demande du responsable, pour économiser.
- **Dans R-02 et R-03, cinq répliques répondaient à des points de l'ancienne critique.** Un juge l'a signalé. Corrigé pour les lots suivants.
- Les versions 2 sont plus longues que les versions 1 : un juge attentif pouvait deviner lesquelles étaient neuves.
- Claude a lu l'index de sa mémoire automatique, chargé d'office, qui dit le but général du projet, sans aucun verdict.
- Douze pistes nouvelles étaient permises : aucune n'a été cherchée, seuls les quatre sujets en doute ont été rédigés (O-189, O-190, P-064, P-065).

## Liens du coffre
- [[00_INDEX]]
- [[Dossier_Dieu_Bilan]]
- [[Corpus_Propositions]]
- [[04_Sources_et_References]]
