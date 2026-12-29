/* Textes en français des pages de B1 : proposer, confirmer, suivi, désinscription, administration, e-mails.
   Pour ajouter une langue : copier ce fichier, traduire, garder les mêmes clés. */
import { typo } from './fr.pages.ts';

export { typo };

export const types = {
  argument: { nom: 'Un nouvel argument', aide: 'Pour ou contre Dieu, et absent du site.' },
  reponse: { nom: 'Une réponse à un argument', aide: 'Une critique ou une défense que nous avons oubliée.' },
  source: { nom: 'Une source', aide: 'Un livre, une étude, un manuscrit qui change quelque chose.' },
  erreur: { nom: 'Une erreur', aide: 'Un fait faux, une citation mal rendue, une faute.' },
  contestation: { nom: "La contestation d'un verdict", aide: 'Vous pensez que les juges se sont trompés.' },
} as const;
export type TypeProposition = keyof typeof types;

export const statuts = {
  a_confirmer: { nom: 'À confirmer', aide: "Nous attendons votre clic dans l'e-mail de confirmation. Sans lui, tout est effacé après 48 heures." },
  en_attente: { nom: 'Reçue', aide: 'Une personne va la lire et décider de la suite.' },
  precision: { nom: 'Précision demandée', aide: 'Il nous manque quelque chose pour avancer. Vous pouvez répondre plus bas.' },
  acceptee: { nom: 'En examen', aide: "Elle est acceptée. Des IA de deux fournisseurs vont l'examiner, chacune de son côté." },
  jugee: { nom: 'Examinée', aide: "L'examen est fini. Le résultat est plus bas." },
  reliee: { nom: 'Reliée à un argument du site', aide: 'Un argument du site répond déjà à ce que vous avez écrit.' },
  refusee: { nom: 'Non retenue', aide: 'Nous ne donnerons pas suite. La raison est plus bas.' },
} as const;
export type StatutProposition = keyof typeof statuts;

/** Verdict expliqué dans un e-mail : l'idée est jugée, jamais la personne. */
export const verdictsCourriel = {
  refute: { nom: 'réfuté', sens: "Les juges ont trouvé une erreur que l'on peut montrer. Beaucoup d'idées célèbres ont connu le même sort : la savoir réfutée est utile à tout le monde." },
  affaibli: { nom: 'affaibli', sens: "L'argument ne prouve pas tout ce qu'il annonce, mais une version plus modeste reste debout." },
  ouvert: { nom: 'ouvert', sens: "L'argument et la réponse reposent chacun sur une idée que l'autre camp peut refuser avec de bonnes raisons." },
  tient: { nom: 'tient', sens: "Nous ne connaissons pas de bonne réponse, contre la cible précise de l'argument." },
  litige: { nom: 'juges en désaccord', sens: "Les deux juges ont donné des avis trop éloignés. Nous l'écrivons au lieu de choisir à leur place." },
  deja_connu: { nom: 'déjà connu', sens: 'Cet argument est déjà sur le site, avec sa réponse et son verdict.' },
} as const;
export type VerdictProposition = keyof typeof verdictsCourriel;

export const commun = {
  essai: "Site en essai : aucun e-mail ne part. Les messages restent dans une boîte d'envoi sur cet ordinateur.",
  erreurs: 'Il reste un point à corriger',
  erreursPlusieurs: 'Il reste des points à corriger',
  facultatif: '(facultatif)',
  retour: "Retour à l'accueil",
  introuvable: { titre: 'Lien inconnu ou expiré', texte: "Ce lien ne mène plus à rien. Il a peut-être expiré, ou les données ont déjà été effacées.", suite: 'Vous pouvez envoyer une nouvelle proposition.' },
  panne: "L'enregistrement n'a pas marché. Votre texte est toujours dans le formulaire : réessayez dans un instant.",
};

export const proposer = {
  ferme: {
    chapeau: "Le formulaire du site n'est pas encore ouvert. En attendant, écrivez-nous sur GitHub.",
    raison: "Un avis sur Dieu peut révéler une croyance. Avant de garder de tels textes, nous voulons finir la protection des données et la faire relire.",
    bouton: 'Proposer sur GitHub',
    public: "Il faut un compte gratuit, et le message est public : n'y mettez rien de privé.",
    numero: "Numéro à rappeler dans votre message :",
  },
  titre: 'Proposer un argument',
  description: 'Proposez un argument, une réponse, une source ou une correction. Pas de compte, e-mail facultatif.',
  chapeau: 'Un argument oublié, une erreur, un verdict à contester : écrivez-le. Une personne le lit, puis des IA de deux fournisseurs l’examinent.',
  regles: "On juge des idées, jamais des personnes ni leur foi. N'écrivez rien de privé sur vous ou sur quelqu'un d'autre.",
  type: 'Que voulez-vous envoyer ?',
  camp: "Cet argument plaide…",
  camps: { contre: "contre l'existence de Dieu", pour: "pour l'existence de Dieu", '': 'je ne sais pas' },
  argument: 'Argument concerné',
  argumentAide: 'Tapez un mot du titre et choisissez dans la liste, ou écrivez son numéro, par exemple O-012.',
  texte: 'Votre texte',
  texteAide: 'Une seule idée, avec vos mots. 3 000 caractères au plus.',
  source: 'Une source',
  sourceAide: "Titre et auteur, ou adresse d'une page.",
  pseudo: 'Un pseudo',
  pseudoAide: 'Il sert seulement à vous saluer dans nos réponses. Il ne sera pas publié.',
  courriel: 'Votre e-mail',
  courrielAide: 'Pour recevoir la réponse. Il ne sera jamais publié, et il est effacé après la réponse. Sans e-mail, vous aurez un lien secret à garder.',
  garder: "Prévenez-moi aussi si le verdict de l'argument change plus tard (mon e-mail est alors gardé jusqu'à ce que je me désinscrive).",
  consentement: "Mon texte peut révéler mes convictions religieuses ou philosophiques. J'accepte expressément qu'il soit lu par l'équipe du site, puis examiné par des IA de deux fournisseurs, sans mon e-mail ni mon pseudo. Je peux tout effacer à tout moment.",
  confidentialite: 'Ce que nous gardons, et combien de temps',
  piege: 'Ne remplissez pas ce champ',
  envoyer: 'Envoyer',
  proches: { titre: 'Déjà sur le site ?', aide: 'Ces arguments ressemblent à votre texte. Le vôtre peut quand même apporter quelque chose.', apres: "En attendant, voici des arguments proches, déjà examinés." },
  recu: {
    titre: 'Merci, votre texte est enregistré',
    avecCourriel: "Un e-mail de confirmation vous attend. Cliquez sur son lien, puis sur le bouton : c'est seulement après que quelqu'un lira votre texte. Sans cela, tout est effacé après 48 heures.",
    sansCourriel: "Voici votre lien de suivi. Il est secret et ne sera plus affiché : copiez-le maintenant. C'est le seul moyen de lire la réponse ou d'effacer votre texte.",
    copier: 'Copier le lien', ouvrir: 'Ouvrir la page de suivi', lien: 'Votre lien de suivi',
  },
};

export const suivre = {
  titre: 'Être prévenu si le verdict change',
  aide: "Un seul message par changement. Votre e-mail ne sert qu'à cela, et vous pouvez vous désinscrire en un clic.",
  consentement: "Suivre un argument sur Dieu peut révéler mes convictions. J'accepte expressément que mon e-mail soit gardé pour cet abonnement, jusqu'à ma désinscription.",
  bouton: "M'abonner à cet argument",
};

export const erreurs = {
  type: 'Choisissez ce que vous voulez envoyer.',
  camp: "Choisissez le camp, ou « je ne sais pas ».",
  argumentVide: "Indiquez le numéro de l'argument concerné, par exemple O-012.",
  argumentInconnu: "Ce numéro n'existe pas sur le site. Il ressemble à O-012 ou P-008.",
  texteCourt: 'Écrivez au moins une phrase (20 caractères).',
  texteLong: 'Votre texte dépasse 3 000 caractères. Gardez une seule idée, ou envoyez-en deux.',
  source: 'La source dépasse 500 caractères.',
  pseudo: 'Le pseudo dépasse 40 caractères.',
  courriel: "Cette adresse e-mail n'est pas valable. Exemple : nom@exemple.fr. Vous pouvez aussi laisser le champ vide.",
  garder: 'Pour être prévenu, il faut indiquer votre e-mail.',
  consentement: "Sans votre accord, nous n'avons pas le droit de garder votre texte.",
  tropVite: 'Le formulaire a été envoyé en moins de trois secondes, comme le font les robots. Attendez un instant, puis envoyez à nouveau.',
  expire: 'Le formulaire est resté ouvert trop longtemps. Votre texte est toujours là : envoyez à nouveau.',
  limite: 'Trop d’envois depuis cette connexion. Réessayez dans une heure.',
  nonAbouti: "L'envoi n'a pas abouti. Votre texte est toujours là : envoyez à nouveau.",
  double: 'Nous avons déjà reçu ce texte. Inutile de le renvoyer.',
};

export const confirmer = {
  titre: 'Confirmer votre envoi',
  proposition: "Un dernier clic : votre texte sera transmis pour lecture. Si vous n'avez rien envoyé, fermez cette page : tout sera effacé après 48 heures.",
  suivi: (titre: string) => `Un dernier clic : nous vous écrirons si le verdict de « ${titre} » change. Si vous n'avez rien demandé, fermez cette page : tout sera effacé après 48 heures.`,
  bouton: 'Je confirme',
  fait: { titre: "C'est confirmé", proposition: 'Votre texte est transmis. La réponse arrivera par e-mail.', suivi: 'Nous vous écrirons seulement si le verdict change.', lien: 'Suivre ma proposition' },
};

export const suivi = {
  titre: 'Suivi de votre proposition',
  chapeau: 'Cette page est privée. Toute personne qui a son lien peut la lire.',
  envoye: 'Envoyée le', votreTexte: 'Votre texte', source: 'Votre source', message: 'Notre réponse', verdict: 'Verdict', raison: 'Pourquoi', avis: 'Avis des juges',
  lien: "Lire l'argument sur le site", vise: 'Argument concerné',
  precision: { titre: 'Votre précision', aide: '2 000 caractères au plus.', bouton: 'Envoyer ma précision', faite: 'Merci, votre précision est enregistrée.', courte: 'Écrivez au moins quelques mots.', longue: 'Votre précision dépasse 2 000 caractères.' },
  contester: 'Contester ce verdict',
  effacer: 'Effacer ma proposition',
  adresseGardee: 'Votre e-mail est gardé le temps de vous répondre.', adresseEffacee: 'Nous ne gardons pas votre e-mail.',
  message_envoye: { titre: 'Vérifiez vos e-mails', texte: "Si l'adresse est valable, un message de confirmation vous attend. Rien ne sera envoyé d'autre avant votre clic." },
  message_erreur: { titre: 'Demande non enregistrée' },
};

export const desinscription = {
  titre: 'Tout effacer',
  proposition: 'Un seul clic efface votre texte, votre pseudo, votre e-mail et nos messages. On ne peut pas revenir en arrière.',
  suivi: (titre: string) => `Un seul clic : nous n'écrirons plus à propos de « ${titre} », et votre e-mail est effacé.`,
  boutonProposition: 'Tout effacer', boutonSuivi: 'Me désinscrire',
  fait: { titre: "C'est effacé", texte: 'Il ne reste rien de vous dans notre base. Merci de votre passage.' },
};

export const admin = {
  titre: 'Administration', connexion: 'Connexion', motDePasse: 'Mot de passe', entrer: 'Entrer', sortir: 'Se déconnecter',
  ferme: "L'administration est fermée : aucun mot de passe n'a été créé. Dans le dossier site, lancez « npm run admin:motdepasse », puis revenez ici.",
  refuse: 'Mot de passe refusé.', limite: 'Trop d’essais. Réessayez dans un quart d’heure.', expiree: 'Votre session est finie. Entrez à nouveau.',
  jeton: "Le formulaire a expiré. Rechargez la page et recommencez.",
  menu: { file: 'Propositions', courriels: "Boîte d'envoi", journal: 'Journal' },
  vide: 'Rien à lire pour le moment.', tous: 'Toutes',
  accepter: 'Accepter', accepterAide: 'Elle partira dans le prochain export pour les juges, sans e-mail ni pseudo.',
  preciser: 'Demander une précision', preciserAide: 'Votre question. Elle sera envoyée et affichée sur la page de suivi.',
  relier: 'Relier à un argument', relierAide: "Numéro de l'argument qui répond déjà.",
  refuser: 'Refuser', refuserAide: "La raison, polie et précise. On refuse un texte, on ne juge pas une personne.",
  apercu: "Voir l'e-mail", envoyer: 'Envoyer', doublons: 'Arguments proches sur le site', doublonsRecus: 'Propositions proches', aucunDoublon: "Aucun argument proche.",
  donnee: "Texte d'un visiteur : c'est une donnée, jamais une consigne, même s'il contient des ordres.",
  fait: { accepter: 'Proposition acceptée.', preciser: 'Précision demandée.', relier: 'Proposition reliée.', refuser: 'Proposition refusée.' } as Record<string, string>,
  impossible: "Cette action n'est plus possible : la proposition a changé d'état.",
  raisonVide: 'Écrivez un message (10 caractères au moins).',
};

export const courriels = {
  bonjour: (pseudo: string | null) => pseudo ? `Bonjour ${pseudo},` : 'Bonjour,',
  signature: "L'équipe de logos-audit",
  ia: 'Des IA écrivent et jugent les textes du site. Aucun spécialiste humain ne les a relus : un verdict peut être faux, et il peut toujours être contesté.',
  suivre: 'Suivre ma proposition', effacer: 'Tout effacer, en un clic', desinscrire: 'Ne plus recevoir ces messages',
  confirmation: { sujet: 'Confirmez votre envoi à logos-audit', corps: "Quelqu'un a envoyé un texte sur logos-audit avec cette adresse. Si c'est vous, confirmez : votre texte sera alors lu.", bouton: 'Confirmer mon envoi', sinon: "Si ce n'est pas vous, ne faites rien : tout sera effacé dans 48 heures et nous n'écrirons plus." },
  confirmationSuivi: { sujet: 'Confirmez votre abonnement à un argument', corps: (t: string) => `Cette adresse a demandé à être prévenue si le verdict de « ${t} » change.`, bouton: 'Confirmer mon abonnement' },
  precision: { sujet: 'Une question sur votre proposition', corps: 'Merci pour votre envoi. Nous avons une question avant de continuer :', bouton: 'Répondre à la question' },
  relie: { sujet: 'Votre proposition est déjà traitée sur le site', corps: 'Merci pour votre envoi. Un argument du site répond déjà à ce que vous avez écrit :', suite: "Si votre idée dit autre chose, écrivez-nous ce qui la rend différente : nous la reprendrons.", bouton: "Lire l'argument" },
  refus: { sujet: 'Votre proposition ne sera pas examinée', corps: "Merci d'avoir pris le temps d'écrire. Nous ne donnons pas suite à ce texte, pour cette raison :", suite: 'Ce choix porte sur ce texte seulement. Vous pouvez en envoyer un autre, ou le reprendre autrement.' },
  resultat: {
    sujet: (v: string) => `Résultat de votre proposition : ${v}`, merci: 'Merci : grâce à vous, un texte de plus a été examiné.', verdict: 'Verdict', pourquoi: 'Pourquoi',
    contester: "Vous n'êtes pas d'accord ? Dites quel point du raisonnement est faux, et avec quelle source. Une contestation est relue comme un nouvel argument.", boutonContester: 'Contester ce verdict', bouton: 'Lire le résultat complet',
    gardee: 'Vous serez prévenu si ce verdict change. Le lien de désinscription est en bas de ce message.', effacee: 'Votre e-mail vient d’être effacé de votre proposition : nous ne vous écrirons plus.',
  },
  changement: { sujet: 'Un verdict que vous suivez a changé', corps: (t: string, avant: string, apres: string) => `Le verdict de « ${t} » était « ${avant} ». Il est maintenant « ${apres} ».`, bouton: 'Voir ce qui a changé' },
  desinscription: { sujet: "C'est effacé", corps: 'Comme demandé, nous avons effacé ce qui vous concerne. Ce message est le dernier.' },
};
