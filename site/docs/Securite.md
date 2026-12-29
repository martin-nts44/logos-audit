# Sécurité : ce qui est protégé, et ce qui ne l'est pas

Contrôles faits le 2026-12-29 par un agent IA, sur le PC, avec des serveurs de test et des bases jetables. Aucun spécialiste humain n'a relu le code. Un avis sur Dieu peut révéler une croyance : c'est une donnée sensible, et le site est construit pour en garder le moins possible.

## Ce qui est protégé, et par quel test

Tests dans `tests/e2e/securite.spec.ts`. Lancer : `bash tests/outils/tout.sh securite`. Dernier passage, le 2026-12-29 à 3h42 : 28 sur 28.

| Attaque | Protection | Essayé |
| :--- | :--- | :--- |
| Script glissé dans un texte (XSS) | Tout est échappé. En plus, la CSP interdit tout script ou style écrit dans la page | 8 pièges dans chaque champ et chaque adresse ; relus dans le formulaire, le suivi, l'administration et les e-mails |
| Injection SQL | Valeurs toujours passées à part | Textes, adresses, filtres, jetons |
| Formulaire posé sur un autre site (CSRF) | Origine vérifiée pour tout envoi ; jeton en plus dans l'administration ; cookie `Strict` | 8 routes, 5 fausses origines, 4 types d'envoi |
| Lien d'e-mail ouvert par un antivirus | Ouvrir ne change rien, seul le bouton agit | GET, HEAD, OPTIONS |
| Jeton deviné | 256 bits au hasard, seule l'empreinte est dans la table des jetons, usage unique pour confirmer | Faux jetons, mauvais usage, six clics en même temps |
| Mot de passe essayé en boucle | 5 essais par quart d'heure et par adresse, calcul volontairement lent (scrypt) | Y compris avec une fausse adresse dans `X-Forwarded-For` |
| Administration ouverte par oubli | Sans mot de passe créé, elle répond 503 | Oui. Aucun mot de passe par défaut |
| Cookie d'administration volé ou modifié | Signé, 4 heures, invisible aux scripts, fermé à la déconnexion | Oui |
| Envois en masse | 5 propositions par heure et par adresse ; 10 messages par jour vers un même e-mail ; champ piège ; 3 secondes au moins | 12 envois en même temps, 14 adresses différentes |
| Textes énormes | 3 000 signes ; 512 Ko par envoi | 3 Mo, adresse de 12 000 signes |
| Demandes absurdes | Une erreur ne montre ni chemin ni code | 812 demandes sur 32 routes et 7 formulaires : aucune erreur 500 (`tests/outils/flou.mjs`) |
| Favoris, qui peuvent révéler une croyance | Ils restent dans le navigateur | Aucune adresse demandée ne contient un favori |
| Sortir du dossier servi | Chemins nettoyés | 19 écritures |
| Redirection vers un site pirate, faux nom de site | Aucune adresse prise dans la demande ; liens des e-mails fixés par `SITE_URL` | 11 écritures, `Host` et `X-Forwarded-Host` |
| Ordres cachés pour les IA qui jugent | Le texte reste une donnée dans un champ, avec un avertissement lu avant lui | Un texte qui imite une réponse et une consigne |
| Fuite de données dans les journaux | Ni e-mail, ni texte, ni pseudo, ni adresse IP, ni dans les journaux, ni dans les réponses, ni dans les fichiers de la base | Fichiers relus un par un |
| Texte sans droit de publication | Retiré à l'import, puis cherché dans toutes les pages et dans `/api/arguments.json` | Traduction de Hamidullah (6 236 versets), sanskrit de C-14 et C-16, sous-titres des vidéos |

## Ce qui n'est pas protégé

1. **Une attaque par saturation.** Les limites comptent par adresse. Mille machines les contournent. La page `/arguments?q=…` n'a aucune limite, contrairement à `/api/recherche` (240 par minute) : la recherche la plus lourde trouvée prend 34 ms, donc une trentaine par seconde occupent tout le site (`tests/outils/recherche-lente.mjs`). Seul l'hébergeur ou un service devant le site peut aider.
2. **L'injection d'ordres pour une IA n'est pas « réglée ».** L'export est propre, mais aucune étiquette n'empêche à coup sûr une IA d'obéir à un texte. Un humain doit relire les verdicts avant de les importer, et les juges ne doivent avoir ni outil ni accès à Internet pendant ce travail.
3. **Une copie de la base.** Les textes, les e-mails en attente et, pendant 7 jours, les messages avec leurs liens de confirmation, de suivi et d'effacement y sont lisibles. L'empreinte des jetons ne protège donc pas ces liens-là. Il faut chiffrer le disque et les sauvegardes.
4. **Un seul mot de passe** pour toute l'administration, sans second facteur. Prendre celui que fabrique `npm run admin:motdepasse -- --hasard`. En ligne, limiter aussi `/admin` à votre adresse chez l'hébergeur.
5. **Déconnexion et redémarrage** : la liste des sessions fermées est en mémoire. Si le site redémarre, un cookie volé avant la déconnexion remarche jusqu'à la fin de ses 4 heures. Changer le mot de passe ferme tout.
6. **Le lien de suivi est la seule clé.** Qui l'a peut lire et effacer. C'est écrit sur la page.
7. **« Nous avons déjà reçu ce texte »** apprend à une personne qui envoie exactement le même texte qu'il a déjà été envoyé. Elle ne sait pas par qui.
8. **Bibliothèques** : `npm audit` signale 6 alertes (2 élevées, 4 moyennes) dans `svgo`, `css-select`, `css-what` et `domutils`, amenées par Astro. Elles demandent un fichier piégé donné à l'outil d'images au moment de la construction ; aucun texte de visiteur n'y passe. La correction proposée revient à Astro 5 : à ne pas faire. Relancer `npm audit --omit=dev` chaque mois.
9. **Pas testé** : HTTPS réel, un vrai PostgreSQL (tous les essais utilisent PGlite), un vrai service d'e-mail, Firefox et Safari, une attaque menée par un humain.

## Signaler un problème

**Aujourd'hui, il n'y a pas de voie privée** : la page Contact renvoie vers les demandes GitHub, qui sont publiques. Avant l'ouverture, il faut :

- une adresse dédiée (par exemple `securite@` suivi du domaine), écrite sur la page Contact et dans `/.well-known/security.txt` ;
- une promesse simple : réponse sous 7 jours, aucune poursuite contre une personne qui prévient sans abuser ;
- demander de **ne pas** mettre le problème dans une demande publique GitHub, ni d'y joindre le texte d'un visiteur.

En cas de fuite : couper le site, garder les journaux, changer `SITE_SECRET` et le mot de passe, prévenir la CNIL dans les 72 heures si possible, puis les personnes si le risque est élevé. Une donnée sensible rend ce risque élevé par défaut.
