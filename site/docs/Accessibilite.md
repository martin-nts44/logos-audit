# Accessibilité : ce qui a été testé, et ce qui ne l'a pas été

**Aucune personne handicapée n'a essayé le site. Aucun vrai lecteur d'écran n'a été utilisé.** Tout ce qui suit vient de programmes. Ils voient bien les fautes de code ; ils ne savent pas si une page est agréable ou claire. On ne peut donc pas écrire « site conforme » : on peut écrire « aucune faute connue des tests automatiques ».

Dernier passage, le 2026-12-29 à 21h53 : **222 contrôles d’accessibilité sur 222 réussis**, et 122 contrôles de pages sur 122. Défauts trouvés cette nuit puis corrigés : élément actif qui sortait de l'écran au clavier sur téléphone, mots arabes, hébreux et grecs annoncés dans la mauvaise langue, menu trop large en très grand texte, identifiants en double.

## Ce qui est testé à chaque fois

Lancer : `bash tests/outils/tout.sh` (environ une minute).

| Sujet | Comment | Où |
| :--- | :--- | :--- |
| Règles WCAG 2.0, 2.1 et 2.2, niveaux A et AA | axe-core sur chaque sorte de page : clair et sombre, 1440 px et 390 px, menu ouvert, tout déplié, très grand texte, recherche vide | `accessibilite.spec.ts` |
| Clavier | Chaque élément de sept pages est atteint avec Tab ; il a un anneau visible, il n'est pas caché, on peut en sortir | `accessibilite.spec.ts` |
| Aller au contenu | Premier élément de chaque page, visible au clavier, mène au texte | les deux |
| Menus | Entrée ouvre, Échap ferme et rend la main | `accessibilite.spec.ts` |
| Formulaire | Chaque erreur est dite, liée à son champ, et le résumé prend la main ; la saisie est gardée | `parcours.spec.ts` |
| Sans JavaScript | Lire, filtrer, proposer, confirmer, suivre, modérer | `pages.spec.ts`, `parcours.spec.ts` |
| Mouvement réduit | Aucune animation, aucun défilement animé | `accessibilite.spec.ts` |
| Petits écrans | Rien ne déborde à 390 px et à 320 px (équivalent d'un zoom à 400 % sur 1280 px) | `pages.spec.ts` |
| Espacement du texte (WCAG 1.4.12) | Lignes, lettres et mots écartés : rien n'est coupé | `accessibilite.spec.ts` |
| Langues | Hébreu et arabe : `lang` et sens de lecture justes ; grec, copte, guèze, dévanagari : pas annoncés comme du français | `pages.spec.ts` |
| Structure | Un seul titre principal, aucun niveau sauté, titres de page tous différents, aucun identifiant en double | les deux |
| Contraste forcé de Windows, impression | Les champs gardent un bord ; le menu disparaît du papier | `accessibilite.spec.ts` |

## Ce qui n'est pas testé

- Un vrai lecteur d'écran : NVDA ou JAWS sous Windows, VoiceOver sur iPhone, TalkBack sur Android. En particulier, la façon dont ils disent l'hébreu, l'arabe et le grec au milieu du français.
- Firefox et Safari : seul Chromium 1248 est installé ici.
- La commande à la voix, la loupe, un interrupteur, un clavier d'écran.
- La facilité de lecture, avec des personnes dyslexiques ou qui ont un trouble de l'attention. Les textes parlent de philosophie : c'est sans doute là que se trouve la plus grande difficulté.
- Les e-mails dans de vrais logiciels de messagerie.
- La règle française (RGAA) dans son ensemble : elle demande un contrôle humain, page par page.

## À faire avant l'ouverture

1. Une heure avec NVDA (gratuit) : trouver un argument, lire ses avis, envoyer une proposition.
2. La même chose sur iPhone avec VoiceOver.
3. Trois personnes concernées, avec leur propre matériel. Noter où elles s'arrêtent, sans les aider.
4. Une adresse pour signaler une difficulté sur la page Contact, avec un délai de réponse.
