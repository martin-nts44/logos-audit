# Rapport de la nuit du 29 décembre 2026

Travail de 2h50 à 4h environ, dans la branche locale `nuit-arguments-site`. Rien n'est envoyé, publié, ni payé. Aucun e-mail réel.

## Fini et contrôlé cette nuit

- **Fusion** de `t-10-corpus` et `t-12-debat`, sans perte. `main` et `D:\logos-audit-debat` n'ont pas bougé.
- **Jugements (T-13).** 26 entrées en attente et 4 nouvelles jugées à l'aveugle par Claude et Codex. Les 75 entrées à deux Claude sont rejugées par Codex : 84 % d'accord, contre 96 % entre deux Claude. Toutes les 255 entrées ont maintenant deux juges de fournisseurs différents.
- **77 tentatives de réfutation**, en sept lots : 38 verdicts changent, 39 résistent, **aucune réfutation nouvelle**. 218 faits contrôlés à la source : 164 exacts, 54 imprécis, 0 faux. Détail : [Révisions](../01_Epistemologie_et_Limites/Dossier_Dieu/Revisions_des_Arguments.md).
- **Lean** : `Passe_Infini.lean` vérifie deux pas de logique (P-052, et le passage des parties au tout). Il compile, sans raccourci.
- **Site (T-14)** : tourne avec `npm start`. Toutes les pages demandées existent. 376 tests de bout en bout et 35 tests unitaires passent, 812 demandes absurdes ne le font pas tomber. Deux critiques de design par des agents neufs, appliquées.
- **Mémoire (T-15)** : `MEMOIRE/` (36 leçons), script, déclencheur de début de session testé, deux skills du projet.

## Pas fini

- 50 entrées qui tiennent, dont 2 pour Dieu, n'ont pas été attaquées (3 l'ont été). P-065, nouvelle et ouverte, non plus.
- Aucune des 12 pistes nouvelles n'a été cherchée ; seuls les quatre sujets en doute sont rédigés.
- Protocole du test du miroir : pas écrit.
- Ces trois points ont été laissés pour économiser les tokens, à la demande du responsable.

## Ce qui a échoué ou reste faible

- **L'examen de mémoire est trop facile** : 37 puis 35 sur 40 sans mémoire, 40 sur 40 avec, au début comme à la fin. La mémoire aide sur les règles propres au projet. On ne peut pas mesurer de progrès pendant la nuit, car le score était déjà au maximum. En vérifiant que les candidats n'avaient pas triché, l'orchestrateur a vu la suite de leurs 40 réponses, sans ouvrir le fichier des questions cachées.
- **Cinq répliques des lots R-02 et R-03** répondaient à des points absents de la critique affichée. Corrigé ensuite, pas dans ces deux lots.
- **Quatre erreurs vues après jugement** (O-023, O-187, O-172, O-109) : listées, pas corrigées, car le texte jugé ne se modifie pas.
- Les arguments pour Dieu sont affaiblis plus souvent (11 sur 18) que les objections ouvertes (19 sur 50). Cela peut venir des arguments ou des juges. Personne ne le sait sans le test du miroir.
- **Un test de sécurité a échoué une fois** à 3h47, à cause du test lui-même : il forçait un second envoi pendant le changement de page. Le site répondait bien. Test corrigé, puis rejoué.
- **Jamais essayé** : un vrai PostgreSQL, un vrai e-mail, Firefox, Safari, un lecteur d'écran, une vraie personne.

## Arguments qui ont changé, et pourquoi

Le tableau complet est dans les [Révisions](../01_Epistemologie_et_Limites/Dossier_Dieu/Revisions_des_Arguments.md). Quand les juges ont un cran d'écart, la règle garde le verdict le plus favorable à l'argument : c'est le cas de O-011, O-150 et O-162. Les plus nets :

| Argument | Avant → après | Raison |
| :--- | :--- | :--- |
| O-011 Séismes, épidémies | ouvert → tient | Des sauvetages discrets suffiraient ; la réponse ne dit rien des victimes précises |
| O-140 Lettres sous de faux noms | désaccord → tient | Un seul cas suffit, et 2 Pierre en est un bon |
| O-150 Punir un innocent | ouvert → tient | L'exemple de l'amende ne vaut pas pour une peine de mort |
| O-162 Le bien sans Dieu | ouvert → tient | Un ordre divin suppose déjà un devoir d'obéir |
| O-185 Les eaux de la Genèse | ouvert → tient | La critique citait la NET Bible, qui penche dans l'autre sens |
| O-188 Le bien à Dieu, le mal à moi | ouvert → affaibli | Coran 4,79 parle de ce qui arrive, pas de ce que l'on fait |
| O-167 Tué au nom de Dieu | tient → ouvert | « Guidée » ne veut pas dire « sans faute » ; la bulle de 1520 reste gênante |
| P-002 Si Dieu est possible | ouvert → affaibli | « Pas de contradiction visible » prouverait aussi l'inverse |
| P-004 Premier moteur | ouvert → affaibli | La chaîne peut finir sur un muscle ou une pile |
| P-008 Kalam | ouvert → affaibli | Une cause, peut-être ; une personne, non démontré |
| P-018 Expériences de Dieu | ouvert → affaibli | Pour douter d'un témoin, un bon indice suffit |
| P-033 Résurrection, faits minimaux | ouvert → affaibli | L'accord des spécialistes tient à une phrase vague |

## Arguments qui ont résisté

- **Pour Dieu :** contingence (P-010), conscience (P-013), ajustement fin (P-027), ordre des lois (P-007), vérités éternelles (P-015), devoirs moraux (P-011), preuve de Gödel (P-003).
- **Contre Dieu :** enfants malades (O-012), Auschwitz (O-014), souffrances sans raison visible (O-006), prescience et liberté (O-055), pari de Pascal (O-160), « la science n'a pas prouvé un début » (O-080).
- **Juges toujours en désaccord :** O-109, O-132, O-172.

## Mémoire

- Scores : début de nuit 37 sans, 40 avec ; fin de nuit 35 sans, 40 avec.
- **Cinq leçons les plus utiles :** lire la phrase d'après une citation (L-033) ; la réplique doit répondre à la critique affichée (L-032) ; deux copies d'un modèle ne font pas deux juges (L-013) ; un regard neuf voit la règle contournée (L-036) ; la cible décide du verdict (L-012).
- **Erreurs devenues des contrôles :** motifs recopiés entre entrées (`revisions.mjs juge`), feuille déjà jugée qu'on ne peut plus réécrire, texte sous licence qui ne peut plus sortir sur le site (test automatique).
- **Skills créés :** `juger-a-l-aveugle`, `tenter-de-refuter`.
- **Leçons utiles ailleurs :** 25 portent l'étiquette « general ». Aucune n'est installée hors du projet.

## Choix faits à la place du responsable

- Astro 7 pour le site : la page sort du serveur, presque sans JavaScript.
- Le débat entre religions n'affiche plus de « dossier le mieux étayé » : c'était un classement.
- Le sanskrit de 7 passages et de 6 arguments du débat n'est pas montré : licence peu claire.
- « Débuter » remplace « Avancement » dans le menu ; Avancement reste en pied de page.
- Une proposition jamais traitée s'efface après 180 jours.
- P-040 (code secret de la Genèse) passe de « réfuté » à « affaibli » : Codex est moins sévère que Claude, et la règle garde le plus prudent.

## Pour mettre en ligne plus tard

Détail et sources : [Hebergement.md](../site/docs/Hebergement.md). Prix lus le 2026-12-29.

| Besoin | Conseil | Prix |
| :--- | :--- | :--- |
| Hébergement, Node et PostgreSQL | alwaysdata Plus | dès 5 € HT par mois |
| E-mails | Scaleway | 300 compris, puis 0,25 € les 1 000 |
| Nom de domaine .fr | OVHcloud | 4,99 € HT la première année, puis 7,79 € HT |

Avant l'ouverture : une adresse privée pour signaler une faille, l'analyse d'impact demandée par la CNIL pour une donnée sensible, et la base légale de l'envoi des textes à deux fournisseurs d'IA américains.

## Décisions à prendre

1. Fusionner `nuit-arguments-site` dans `main` et l'envoyer sur GitHub, oui ou non ?
2. Faire le test du miroir avant toute publication, oui ou non ? C'est mon conseil.
3. Quelle licence pour le code et les textes, et le dépôt devient-il public ?
4. Mettre le site en ligne : avec quel budget et quel nom de domaine ?
5. Attaquer aussi les 50 entrées qui tiennent, oui ou non ?
