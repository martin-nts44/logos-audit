# Mettre le site en ligne

## Aujourd'hui : en ligne chez Vercel, en lecture seule

Décision du responsable, le 2026-12-29 : le site est chez Vercel, offre gratuite, à l'adresse https://croire-douter-verifier.vercel.app. Chaque envoi sur `main` le met à jour.

- **Tout se lit, rien ne s'envoie.** Sans `DATABASE_URL`, le site passe seul en lecture seule (`src/lib/vitrine.ts`) : pas de formulaire, pas d'administration, pas de suivi, aucun e-mail, aucune donnée gardée. « Proposer un argument » renvoie vers GitHub.
- **Pourquoi :** un avis sur Dieu peut révéler une croyance. La partie « La loi, en France », plus bas, doit être faite et relue avant d'ouvrir le formulaire.
- **Moteurs de recherche :** pas encore invités. Le jour voulu, mettre `SITE_PUBLIC=1` dans les réglages du projet Vercel, puis relancer une mise en ligne.
- **Réglages du projet :** dossier `site`, Node 24, région Paris, `SITE_URL` = l'adresse publique. L'offre gratuite de Vercel est réservée à un usage non commercial.
- **Pour ouvrir le formulaire chez Vercel :** une base PostgreSQL (`DATABASE_URL`), `SITE_SECRET`, `ADMIN_EMPREINTE`, un service d'e-mail, et la partie juridique terminée. Jamais essayé.

Le reste de ce document concerne un hébergement complet, avec le formulaire. Il dit ce qu'il faudra, combien cela coûte et dans quel ordre le faire. Prix lus le 2026-12-29 sur les pages officielles ; un prix que je n'ai pas pu lire est marqué « non vérifié ».

## Ce qu'il faut

| Besoin | Pourquoi |
| :--- | :--- |
| Un hébergeur qui lance Node 22.23.4 ou plus | Le site est un programme, pas un simple dossier de pages. Commande : `node scripts/serveur.mjs`, après `npm ci` et `npm run build` |
| Une base PostgreSQL | Les propositions des visiteurs. La base du PC (PGlite) n'accepte qu'un programme à la fois : elle ne convient pas en ligne |
| Un nom de domaine | Les liens des e-mails et le certificat HTTPS en dépendent |
| Un service d'envoi d'e-mails | Un message envoyé directement par un serveur neuf finit souvent dans les indésirables |
| 512 Mo de mémoire | Mesuré sur ce PC : 115 Mo au départ et 176 Mo après 300 pages avec une base extérieure ; 380 à 510 Mo avec PGlite |

## Trois hébergeurs européens

| | [Scalingo](https://scalingo.com/fr/pricing) | [alwaysdata](https://www.alwaysdata.com/fr/offers/) | [OVHcloud, VPS-1](https://www.ovhcloud.com/fr/vps/) |
| :--- | :--- | :--- | :--- |
| Prix lu | Site 512 Mo : 14,40 € HT par mois. PostgreSQL 512 Mo, 10 Go : 7,20 € HT par mois. Total : **21,60 € HT** (mois de 30 jours) | Offre Plus, 1 Go de mémoire, 50 Go : **à partir de 5 € HT** par mois, bases comprises, 30 jours offerts | 2 cœurs, 4 Go, 40 Go : **à partir de 3,81 € HT, soit 4,57 € TTC** par mois |
| Où | Paris ([liste des régions](https://doc.scalingo.com/platform/internals/regions)) | Société à Paris ; lieu des machines non vérifié | Au choix à la commande |
| Node et PostgreSQL | Oui, gérés par eux | Oui, gérés par eux ([page d'accueil](https://www.alwaysdata.com/fr/)) | À installer soi-même |
| Sauvegardes | Chaque jour, et retour à un moment précis pour PostgreSQL | 7 à 30 jours | Une par semaine comprise. Il en faut une par jour en plus |
| Mises à jour de sécurité | Par eux | Par eux | **Par vous**, toutes les semaines |

**Mon conseil : alwaysdata Plus.** C'est le moins cher des deux où quelqu'un d'autre tient la machine à jour. Le VPS coûte un peu moins, mais une machine mal tenue à jour est un risque trop grand pour des données sensibles. L'offre gratuite d'alwaysdata a 256 Mo de mémoire : trop juste. Avant de choisir, vérifiez chez eux la version de Node : je n'ai pas pu lire cette page.

**Nom de domaine en .fr** : [OVHcloud](https://www.ovhcloud.com/fr/domains/tld/fr/), 4,99 € HT la première année puis 7,79 € HT. [Gandi](https://www.gandi.net/fr/domain/tld/fr), 7,20 € puis 28,78 €. Regardez toujours le prix du renouvellement.

## Trois services d'e-mail européens

| | [Scaleway, Transactional Email](https://www.scaleway.com/en/transactional-email-tem/) | [Lettermint](https://lettermint.co/pricing) | [Brevo](https://www.brevo.com/fr/products/transactional-email/) |
| :--- | :--- | :--- | :--- |
| Gratuit | 300 e-mails compris | 300 par mois, 1 domaine | 300 par jour |
| Ensuite | **0,25 € les 1 000** | 10 € par mois pour 10 000 | 9 $ par mois à partir de 5 000 ; prix en euros **non vérifié** (page affichée en dollars) |
| Données | Nuage européen de Scaleway | « Partenaire européen » | « Hébergé dans l'UE » |

Une proposition demande deux à quatre e-mails. 300 par mois suffisent donc pour au moins 75 propositions. **Mon conseil : Scaleway**, sans abonnement. Brevo est surtout un outil de publicité : s'il est choisi, coupez le suivi des ouvertures et des clics.

Il faudra écrire la classe d'envoi dans `src/lib/courriels/transport.ts` (la boîte locale montre la forme attendue), et garder la clé dans une variable d'environnement, jamais dans Git.

### Pour que les messages arrivent : trois lignes dans le domaine

- **SPF** dit quels serveurs ont le droit d'écrire pour le domaine.
- **DKIM** signe chaque message. Le service d'e-mail donne la ligne à copier.
- **DMARC** dit quoi faire d'un faux. Commencer par `v=DMARC1; p=none; rua=mailto:…`, lire les rapports deux semaines, puis passer à `quarantine`, puis à `reject`.

Gmail demande SPF ou DKIM à tout le monde, les trois au-dessus de 5 000 messages par jour, et moins de 0,3 % de messages signalés comme indésirables ([consignes de Google](https://support.google.com/mail/answer/81126?hl=fr), lues le 2026-12-29). Mettez les trois dès le départ.

## Réglages du site

| Variable | Valeur en ligne |
| :--- | :--- |
| `SITE_URL` | `https://votre-domaine.fr`, **à la construction et au lancement**. Tout autre nom est refusé |
| `DATABASE_URL` | adresse PostgreSQL donnée par l'hébergeur, avec chiffrement |
| `SITE_SECRET` | 32 caractères au hasard ou plus. Le changer ferme les sessions |
| `ADMIN_EMPREINTE` | affichée par `npm run admin:motdepasse -- --montrer-empreinte` |
| `PROXIES` | nombre de relais devant le site, `1` le plus souvent. **S'il est faux, tous les visiteurs partagent la même limite d'envoi** |
| `HOST`, `PORT` | `0.0.0.0` et le port demandé par l'hébergeur |
| `SITE_PUBLIC` | `1` le jour où les moteurs de recherche ont le droit de venir, pas avant |

`migrations/` et `scripts/` doivent être envoyés avec `dist/`. Un test fait déjà tourner le site derrière un faux relais HTTPS : formulaire accepté, faux nom de domaine refusé, cookie protégé.

## Sauvegardes

1. Une copie chaque jour, chiffrée, gardée 30 jours, chez un autre hébergeur que le site.
2. Une remise en place essayée pour de vrai avant l'ouverture, puis deux fois par an. Une sauvegarde jamais essayée n'est pas une sauvegarde.
3. Une copie contient des textes déjà effacés du site. Il faut donc dire dans Confidentialité « effacé des sauvegardes au bout de 30 jours », et relancer `npm run purger` après une remise en place.

## La loi, en France

Je ne suis pas juriste. Faites relire cette partie avant l'ouverture.

| Obligation | Ce que cela demande ici | Source lue le 2026-12-29 |
| :--- | :--- | :--- |
| Donnée sensible | Un avis sur Dieu peut révéler une conviction religieuse ou philosophique. Le traiter est interdit, sauf exception ; ici, l'accord exprès : actif, explicite, libre, précis et informé | [CNIL, donnée sensible](https://www.cnil.fr/fr/definition/donnee-sensible) |
| Analyse d'impact (AIPD) | Demandée si deux critères sur neuf sont remplis. J'en vois deux ici : données sensibles, et usage nouveau d'une technique (des IA lisent les textes). **À faire avant l'ouverture** | [CNIL, AIPD](https://www.cnil.fr/fr/ce-quil-faut-savoir-sur-lanalyse-dimpact-relative-la-protection-des-donnees-aipd) |
| Fuite de données | La signaler à la CNIL dans les 72 heures si possible. Écrire à l'avance qui le fait | [CNIL, violations](https://www.cnil.fr/fr/services-en-ligne/notifier-une-violation-de-donnees-personnelles) |
| Mentions légales | Dire qui est responsable du site et qui l'héberge | [CNIL, question 1](https://www.cnil.fr/en/cnil-direct/question/les-mentions-legales-sur-un-site-web-est-ce-obligatoire) |
| Rester anonyme quand on est un particulier | La loi du 21 juin 2004 le permettrait, à condition de donner son identité à l'hébergeur. **Non vérifié** : Légifrance et economie.gouv.fr ont refusé la lecture automatique | à ouvrir à la main |

À préparer aussi : un registre des traitements d'une page, un contrat de sous-traitance avec l'hébergeur et le service d'e-mail, et la réponse à une question encore ouverte : **les textes acceptés partent chez deux fournisseurs d'IA américains.** Il faut l'écrire clairement, choisir une offre qui n'entraîne pas de modèle avec ces textes, et vérifier la base légale de ce transfert hors d'Europe.

## Ordre conseillé

1. Faire relire la partie juridique, écrire l'AIPD, les mentions légales et une adresse de contact.
2. Prendre le domaine, l'hébergeur et le service d'e-mail.
3. Installer avec `SITE_PUBLIC` vide. Lancer les tests, puis envoyer de vrais e-mails à soi-même (Gmail, Outlook, un fournisseur français).
4. Essayer une sauvegarde et sa remise en place.
5. Inviter cinq personnes. Corriger. Puis seulement mettre `SITE_PUBLIC=1`.
