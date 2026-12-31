/* Textes de l'interface en français, pages de lecture (agent B2).
   Pour ajouter une langue : copier ce fichier, traduire, garder les mêmes clés. */

/** Espaces insécables du français : jamais de « ? » ou de « : » seul en début de ligne. */
export const typo = (t: string): string =>
  t
    .replace(/(\p{L})'(?=[\p{L}\d«])/gu, '$1’')
    .replace(/ ([;?!])/g, '\u202f$1')
    .replace(/ (:)(?=\s|$)/g, '\u00a0$1')
    .replace(/« /g, '«\u00a0')
    .replace(/ »/g, '\u00a0»')
    .replace(/(\d) (?=\d{3}\b)/g, '$1\u202f')
    .replace(/(\d) %/g, '$1\u00a0%');

const soigner = <T>(v: T): T =>
  typeof v === 'string'
    ? (typo(v) as T)
    : Array.isArray(v)
      ? (v.map(soigner) as T)
      : v && typeof v === 'object'
        ? (Object.fromEntries(Object.entries(v).map(([k, x]) => [k, k === 'href' ? x : soigner(x)])) as T)
        : v;

const nombres = new Intl.NumberFormat('fr-FR');
export const nombre = (n: number): string => nombres.format(n);
export const pluriel = (n: number, un: string, plusieurs = `${un}s`): string => `${nombre(n)} ${n > 1 ? plusieurs : un}`;
export const dateLongue = (iso: string): string =>
  new Date(`${iso.slice(0, 10)}T12:00:00Z`).toLocaleDateString('fr-FR', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' });

export const verdicts = soigner({
  refute: {
    nom: 'Réfuté',
    court: 'Une erreur que tout le monde devrait reconnaître.',
    long: "L'argument contient une erreur démontrable : un fait faux, ou un raisonnement qui ne tient pas. Ne pas aimer sa conclusion ne suffit pas.",
  },
  affaibli: {
    nom: 'Affaibli',
    court: "Il ne prouve pas tout ce qu'il annonce, mais il en reste quelque chose.",
    long: "Une bonne réponse retire une partie de l'argument. Ce qui reste compte encore.",
  },
  ouvert: {
    nom: 'Ouvert',
    court: 'Les deux camps ont de bonnes raisons de ne pas céder.',
    long: "L'argument et la réponse sont solides. Rien de connu ne force à choisir l'un ou l'autre.",
  },
  tient: {
    nom: 'Tient',
    court: "On ne connaît pas de bonne réponse, contre la cible précise de l'argument.",
    long: "Aucune réponse connue ne suffit. Attention : cela vaut seulement contre ce que l'argument vise, et cette cible est souvent étroite.",
  },
  litige: {
    nom: 'Juges en désaccord',
    court: "Les juges ne sont pas d'accord. Rien n'est tranché.",
    long: "Les juges ont donné des avis trop éloignés. Nous l'écrivons au lieu de choisir à leur place.",
  },
  attente: {
    nom: 'En attente',
    court: "Les juges n'ont pas encore rendu leur avis.",
    long: "Le texte est écrit, mais il n'a pas encore été jugé.",
  },
} as const);

export const camps = soigner({
  contre: { nom: 'Contre Dieu', court: 'Contre', phrase: 'Argument contre Dieu' },
  pour: { nom: 'Pour Dieu', court: 'Pour', phrase: 'Argument pour Dieu' },
} as const);

export const avancements = soigner({
  propose: { nom: 'Proposé', aide: 'Une personne a proposé cet argument. Il attend son tour.' },
  verification: {
    nom: 'En vérification',
    aide: 'Une nouvelle version ou une réponse est en cours de contrôle.',
  },
  examen: { nom: 'En examen', aide: 'Le texte est prêt. Les juges doivent encore rendre leur avis.' },
  juge: { nom: 'Jugé', aide: 'Les juges ont rendu leur avis. Il peut toujours être contesté.' },
  revoir: { nom: 'À revoir', aide: 'Les juges sont en désaccord. Il faut reprendre le dossier.' },
} as const);

export const commun = soigner({
  egalite: 'Femmes et hommes, de toutes origines, croyants ou non : égaux et en paix.',
  avisIA:
    "Des IA ont écrit et jugé ces textes. Aucun spécialiste humain ne les a encore relus : gardez l'œil ouvert.",
  menu: [
    { href: '/parcours', nom: 'Débuter' },
    { href: '/arguments', nom: 'Arguments' },
    { href: '/textes', nom: 'Textes anciens' },
    { href: '/origines', nom: 'Origines' },
    { href: '/debat', nom: 'Débat entre religions' },
    { href: '/methode', nom: 'Méthode' },
  ],
  pied: [
    {
      titre: 'Lire',
      liens: [
        { href: '/parcours', nom: 'Débuter ici' },
        { href: '/arguments', nom: 'Tous les arguments' },
        { href: '/face-a-face', nom: 'Face à face' },
        { href: '/hasard', nom: 'Un argument au hasard' },
        { href: '/textes', nom: 'Textes anciens' },
        { href: '/origines', nom: 'Origines' },
        { href: '/debat', nom: 'Débat entre religions' },
        { href: '/favoris', nom: 'Mes favoris' },
      ],
    },
    {
      titre: 'Vérifier',
      liens: [
        { href: '/methode', nom: 'Méthode et limites' },
        { href: '/statistiques', nom: 'Chiffres' },
        { href: '/avancement', nom: 'Avancement' },
        { href: '/lexique', nom: 'Lexique' },
        { href: 'https://github.com/martin-nts44/logos-audit', nom: 'Code et données' },
      ],
    },
    {
      titre: 'Participer',
      liens: [
        { href: '/proposer', nom: 'Proposer un argument' },
        { href: '/charte', nom: 'Charte' },
        { href: '/confidentialite', nom: 'Confidentialité' },
        { href: '/mentions', nom: 'Mentions légales' },
        { href: '/images', nom: 'Galerie' },
        { href: '/contact', nom: 'Contact' },
        { href: '/plan', nom: 'Plan du site' },
      ],
    },
  ],
} as const);

/** Barre de lecture : version complète ou simple, et langue. */
export const lecture = soigner({
  versions: 'Choisir la version',
  complete: 'Version complète',
  simple: 'Version simple',
  langue: 'Langue :',
  choisir: 'Choisir la langue',
  avisSimple: 'Version simple : des mots plus faciles, le même sens. Pour les détails et les sources, choisissez la version complète.',
  avisLangue: "Une IA a traduit cette page depuis le français. Personne qui parle cette langue ne l'a encore relue.",
});

/** Textes simples d'une fiche (composants EnBref et Detail). */
export const enBref = soigner({
  titres: {
    argument: { a: "L'argument", r: 'La meilleure réponse', q: 'La réplique' },
    origine: { a: 'Ce que nous avons trouvé', r: "Ce qui n'est pas sûr", q: '' },
    debat: { a: 'La thèse', r: "L'attaque", q: 'La défense' },
    question: { a: 'La question', r: 'La réponse', q: '' },
    texte: { a: 'Ce que cela change', r: '', q: '' },
  } as Record<string, { a: string; r: string; q: string }>,
  complet: 'Voir la version complète, avec les sources',
  detail: 'Texte complet, avis des juges et sources, en français',
});

/** Phrases écrites par les scripts du navigateur. Elles sont dans la page, pour être traduites comme le reste. */
export const messages = soigner({
  adresse: 'Adresse copiée.',
  citation: 'Citation copiée.',
  copie: 'La copie a échoué. Sélectionnez le texte et copiez-le à la main.',
  refus: 'Votre navigateur refuse de garder les favoris.',
  retire: 'Retiré de vos favoris.',
  ajoute: 'Ajouté. Vos favoris restent dans ce navigateur.',
  charge: 'La liste ne se charge pas. Vérifiez votre connexion, puis rechargez la page.',
  annuler: 'Annuler',
  revenus: 'Vos favoris sont revenus.',
  vides: 'Favoris retirés.',
  lien: 'Lien copié. Il montre votre liste à qui le reçoit.',
  echec: 'La copie a échoué.',
});

export const accueil = soigner({
  titre: 'logos-audit : croire, douter, vérifier',
  description:
    'Des arguments pour et contre Dieu, examinés avec les mêmes règles par des IA. Chacun reçoit un verdict, avec ses sources.',
  h1: 'Croire, douter, vérifier.',
  chapeau: 'Des arguments pour et contre Dieu, examinés par des IA avec les mêmes règles. Chacun reçoit un verdict, avec ses sources.',
  boutonLire: 'Lire les arguments',
  boutonDebuter: 'Débuter en cinq minutes',
  chercher: 'Chercher un sujet : souffrance, Big Bang, Trinité…',
  chercherBouton: 'Chercher',
  frise: {
    alt: "Détail de La Création d'Adam de Michel-Ange : la main d'Adam et la main de Dieu se tendent sans se toucher.",
    legende: "Michel-Ange, La Création d'Adam, 1511, détail. Les deux doigts ne se touchent pas : notre question tient dans cet écart.",
    lien: 'Pourquoi ces images ?',
  },
  trente: {
    titre: 'Le projet en 30 secondes',
    textes: [
      "Peut-on prouver que Dieu existe ? Peut-on prouver qu'il n'existe pas ? Nous prenons les arguments des deux camps, un par un, sous leur forme la plus forte.",
      "Des IA écrivent la meilleure réponse, puis la meilleure réplique à cette réponse. Deux juges IA notent ensuite l'argument, sans savoir ce que l'auteur en pense ni ce que l'autre juge a dit.",
    ],
    conclusion: "Aucun argument de ce site ne prouve que Dieu existe. Aucun ne prouve qu'il n'existe pas.",
    echelle: 'Quatre verdicts possibles',
  },
  verbes: {
    titre: 'Trois verbes, six œuvres',
    liste: [
      {
        verbe: 'Croire',
        texte: "Prendre chaque argument au sérieux, celui d'un croyant comme celui d'un athée.",
        oeuvres: [
          {
            fichier: 'croire_millet',
            alt: 'Une femme et un homme prient dans un champ, la tête baissée.',
            titre: "L'Angélus",
            detail: "Jean-François Millet, 1857-1859. Une femme et un homme arrêtent leur travail pour une prière catholique.",
          },
          {
            fichier: 'croire_hamdi_bey',
            alt: "Un homme en vert est assis sur un tapis devant la porte d'une mosquée.",
            titre: 'À la porte de la mosquée',
            detail: "Osman Hamdi Bey, Istanbul, 1879. Un homme est assis devant l'entrée, où l'on a laissé ses chaussures.",
          },
        ],
      },
      {
        verbe: 'Douter',
        texte: 'Lui opposer la meilleure réponse connue, puis laisser la parole à la défense.',
        oeuvres: [
          {
            fichier: 'douter_caravage',
            alt: 'Saint Thomas pose le doigt dans la plaie du Christ, sous le regard de deux apôtres.',
            titre: "L'Incrédulité de saint Thomas",
            detail: "Le Caravage, vers 1601-1602. Thomas refuse de croire tant qu'il n'a pas touché.",
          },
          {
            fichier: 'douter_ebussuud',
            alt: 'Un grand mufti enseigne, entouré de savants assis avec des livres.',
            titre: 'Le grand Ebussuud enseignant le droit',
            detail: 'Bagdad, milieu du XVIe siècle. Ce juriste sunnite avait pour charge de répondre aux questions.',
          },
        ],
      },
      {
        verbe: 'Vérifier',
        texte: "Ouvrir les sources, dire ce qui a été lu, et corriger quand on s'est trompé.",
        oeuvres: [
          {
            fichier: 'verifier_copernic',
            alt: 'Copernic regarde le ciel la nuit, un compas à la main, à côté de son schéma du système solaire.',
            titre: 'Copernic, conversation avec Dieu',
            detail: "Jan Matejko, 1873. L'astronome était aussi chanoine de la cathédrale que l'on voit derrière lui.",
          },
          {
            fichier: 'verifier_istanbul',
            alt: 'Des astronomes ottomans utilisent un astrolabe, des compas et des équerres.',
            titre: "L'observatoire d'Istanbul",
            detail: 'Manuscrit ottoman, fin du XVIe siècle. Les astronomes de Taqi al-Din mesurent le ciel.',
          },
        ],
      },
    ],
  },
  egalite: {
    titre: 'Femmes et hommes, de toutes origines, croyants ou non : égaux et en paix.',
    texte: "Ce n'est pas un résultat du projet. C'est la règle pour y discuter : on critique des idées, jamais la valeur d'une personne.",
    lien: 'Lire la charte',
  },
  themes: {
    titre: 'Choisir un sujet',
    contre: 'Arguments contre Dieu',
    pour: 'Arguments pour Dieu',
    note: "Les deux camps n'ont pas le même nombre d'arguments, et ne visent pas la même chose. Ce n'est pas un match.",
    noteLien: 'Pourquoi on ne compte pas les points',
  },
  galerie: {
    titre: 'Des peintures pour réfléchir',
    texte: "Une œuvre du monde catholique, une œuvre du monde sunnite, toujours côte à côte. Elles ne prouvent rien : elles accompagnent.",
    lien: 'Voir toute la galerie',
  },
  aujourdhui: {
    titre: 'Où en est le projet',
    changements: 'Derniers changements',
    lien: "Voir tout l'avancement",
  },
  proposer: {
    titre: 'Un argument manque ? Une erreur ?',
    texte: "Écrivez-le avec vos mots. Pas besoin de compte, ni d'e-mail, ni de savoir coder. Nous cherchons s'il existe déjà, puis il passe par les mêmes étapes que les autres.",
    ferme: "Écrivez-le avec vos mots. Le formulaire du site n'est pas encore ouvert : en attendant, les propositions passent par GitHub.",
    bouton: 'Proposer un argument',
  },
});

export const traditions = soigner({
  bouddhisme: 'Bouddhisme',
  christianisme: 'Christianisme',
  hindouisme: 'Hindouisme',
  islam: 'Islam',
  judaisme: 'Judaïsme',
  zoroastrisme: 'Zoroastrisme',
  general: 'Aucune en particulier',
}) as Record<string, string>;

export const natures = soigner({
  archeologie: 'archéologie',
  critique_textuelle: 'étude des textes',
  histoire: 'histoire',
  informatique: 'informatique',
  logique: 'logique',
  mathematiques: 'mathématiques',
  philosophie: 'philosophie',
  science: 'sciences',
  sciences_humaines: 'sciences humaines',
  theologie: 'théologie',
}) as Record<string, string>;

export const liste = soigner({
  titre: 'Tous les arguments',
  description: 'Chercher et filtrer les arguments pour et contre Dieu : par sujet, verdict, tradition ou avancement.',
  chapeau: "Chaque argument est écrit sous sa forme la plus forte, avec la meilleure réponse connue et l'avis des juges.",
  recherche: 'Chercher un argument',
  rechercheAide: 'Un mot suffit : souffrance, Big Bang, Trinité, code caché.',
  filtres: 'Filtres',
  camp: 'Camp',
  verdict: 'Verdict',
  domaine: 'Sujet',
  tradition: 'Religion visée',
  avancement: 'Avancement',
  tri: 'Classer par',
  tous: 'Tous',
  toutes: 'Toutes',
  tris: { pertinence: 'Proximité avec la recherche', numero: 'Sujet', titre: 'Ordre alphabétique' },
  appliquer: 'Afficher',
  effacer: 'Tout effacer',
  vise: 'Vise :',
  vide: {
    titre: 'Aucun argument trouvé',
    texte: 'Essayez un mot plus court ou retirez un filtre.',
    proches: 'Peut-être cherchez-vous :',
    proposer: 'Proposer cet argument',
  },
});

export const juges = soigner({
  Claude: 'Claude, IA de la société Anthropic',
  Codex: 'Codex, IA de la société OpenAI',
  'Second Claude': 'Second Claude, même modèle que le premier juge',
}) as Record<string, string>;

export const fiche = soigner({
  vise: "Ce qu'il vise",
  argument: "L'argument",
  defendu: 'Défendu par',
  reponse: 'La meilleure réponse',
  replique: 'La réplique',
  juges: "L'avis des juges",
  jugesNote: "Chaque juge a lu le texte sans connaître l'avis de l'auteur ni celui de l'autre juge.",
  jugeAlerte: 'Le juge a aussi signalé ceci. La remarque date du vote : elle a pu être traitée depuis.',
  jugeAncien: 'Avis remplacé',
  rectificatif: 'Rectificatif',
  rectificatifNote: 'Une erreur de fait a été trouvée après le jugement. Le texte lu par les juges reste tel quel, et la correction est écrite ici.',
  decide: 'Ce qui décide',
  croyant: 'Pourquoi un croyant peut garder sa position',
  incroyant: 'Pourquoi un incroyant peut garder la sienne',
  plus: 'Ce qui la rendrait plus probable',
  moins: 'Ce qui la rendrait moins probable',
  neuf: 'Élément neuf',
  changerait: 'Ce qui changerait le verdict',
  sources: 'Les sources',
  entendu: "Où on l'entend",
  entenduNote: 'Le lien ouvre la vidéo au bon moment, sur YouTube.',
  passages: 'Les textes anciens cités',
  affirmations: "D'où vient cette idée",
  histoire: 'Historique',
  histoireSeule: "Une seule version pour l'instant. Aucune tentative de la renverser n'est encore enregistrée.",
  voisins: 'Arguments voisins',
  outils: 'Garder, partager, contester',
  favori: 'Ajouter aux favoris',
  favoriRetirer: 'Retirer des favoris',
  partager: 'Partager',
  copier: 'Copier la citation',
  imprimer: 'Imprimer',
  contester: 'Contester ce verdict',
  citer: 'Citer cette page',
  comparer: 'Mettre face à face',
  avis: "Texte écrit par des IA. Aucun spécialiste humain ne l'a encore relu.",
});

export const suivi = soigner({
  titre: 'Où en est le projet',
  description: 'Le tableau public du projet : ce qui est proposé, en vérification, en examen, jugé ou à revoir.',
  chapeau: 'Un argument avance par étapes. Rien ne disparaît : même jugé, il peut revenir au début si quelqu’un apporte mieux.',
  etapes: "Les étapes d'un argument",
  aucun: 'Rien à cette étape en ce moment.',
  voir: 'Voir la liste',
  chiffres: 'Les chiffres du jour',
  chiffresNote: 'Comptés automatiquement à partir des fichiers du projet, le',
  changements: 'Derniers changements',
  flux: "S'abonner au flux RSS",
  participer: 'Faire avancer le projet',
  participerTexte: "Proposez un argument, une source ou une correction. Vous recevrez un lien pour suivre votre proposition, même sans donner d'e-mail.",
});

export const textesAnciens = soigner({
  titre: 'Textes anciens',
  description: "90 passages de la Bible, du Coran, des Véda, du canon bouddhique et d'autres livres, traduits deux fois depuis leur langue d'origine.",
  chapeau:
    "Beaucoup d'arguments reposent sur un verset. Nous sommes repartis de la langue d'origine et du plus ancien manuscrit accessible, avec deux traductions faites séparément.",
  groupes: {
    hebreu: 'Bible hébraïque',
    grec: 'Nouveau Testament et textes grecs',
    arabe: 'Coran',
    sanskrit: 'Véda, Upanishads et Bhagavad-Gita',
    avestique: 'Avesta',
    pali: 'Canon bouddhique',
    sumerien: 'Mésopotamie',
    henoch: "Hénoch et livres hors de la Bible",
  } as Record<string, string>,
  constats: {
    accord: "Les deux traductions s'accordent",
    nuance: 'Une nuance entre les deux',
    divergence: 'Les deux traductions divergent',
  } as Record<string, string>,
  confiances: { elevee: 'élevée', moyenne: 'moyenne', faible: 'faible' } as Record<string, string>,
  original: "Le texte d'origine",
  crochets:
    "Entre crochets et en plus clair : des lettres perdues sur le manuscrit. Les éditeurs modernes les ont remises d'après d'autres copies.",
  translitteration: 'Lire à voix haute, en lettres latines',
  deux: 'Deux traductions, faites séparément',
  a: 'Traduction A, par Claude',
  b: 'Traduction B, par Codex',
  bNote: 'Codex a traduit sans voir la première version ni la référence du passage.',
  lisible: 'En français courant',
  litterale: 'Au plus près des mots',
  mots: 'Mot à mot',
  motsNote: 'Dans le sens de lecture du texte. Sous chaque mot : son sens, puis sa forme de dictionnaire et son analyse.',
  choix: 'Les mots difficiles',
  sensPossibles: 'Sens possibles :',
  retenu: 'Choix retenu :',
  temoin: 'Le manuscrit',
  variantes: 'Ce que disent les autres manuscrits',
  comparaison: 'Face à une traduction publiée',
  effet: 'Ce que cela change',
  confiance: 'Confiance',
  sources: 'Les sources',
  corpus: 'Les 17 livres étudiés',
  corpusTexte: "Pour chaque livre : ce que disent les historiens, ce que dit la tradition, et le plus ancien manuscrit. Les deux datations sont écrites côte à côte, sans choisir à votre place.",
  historiens: 'Les historiens',
  tradition: 'La tradition',
  manuscrit: 'Le plus ancien manuscrit',
  manques: 'Ce qui manque',
  avis: "Traductions faites par des IA. Aucun spécialiste de ces langues ne les a encore relues.",
});

export const origines = soigner({
  avis: "Recherche faite et écrite par des IA. Aucun spécialiste humain ne l'a encore relue.",
  titre: 'Remonter à la source',
  description: 'Des phrases répétées partout, suivies pas à pas jusqu’à leur première source : vidéo, article, livre, puis texte ancien.',
  chapeau:
    "« Tout le monde le dit » n'est pas une source. Pour ces 18 phrases, nous avons cherché qui l'a dit, d'après qui, et ainsi de suite jusqu'au premier texte.",
  resume: 'En bref',
  etabli: 'Ce qui est établi',
  nonEtabli: "Ce qui ne l'est pas",
  schema: 'Le chemin des sources',
  schemaNote: '',
  chaine: 'Les sources, une par une',
  independantes: 'Sources indépendantes à l’origine',
  explications: 'Les explications possibles',
  appui: 'Pour :',
  limite: 'Limite :',
  arguments: 'Arguments qui utilisent cette idée',
  entendu: "Où on l'entend",
  niveaux: {
    independant: 'source indépendante',
    partiel: 'en partie indépendante',
    meme_origine: 'reprend une source déjà citée',
    repetition: 'répète sans rien ajouter',
    origine_inconnue: 'origine inconnue',
  } as Record<string, string>,
  genres: {
    etude: 'Étude',
    recit_rapporte: 'Récit rapporté',
    synthese: 'Synthèse',
    temoignage_direct: 'Témoignage direct',
    archive: 'Archive',
    archeologie: 'Archéologie',
    enquete: 'Enquête',
    presse: 'Presse',
  } as Record<string, string>,
  camps: { neutre: 'neutre', favorable: "favorable à l'idée", critique: "critique envers l'idée" } as Record<string, string>,
});

export const debatTextes = soigner({
  titre: 'Le débat entre religions',
  description: 'Judaïsme, christianisme, islam et hindouisme défendent chacun leur dossier, avec les mêmes règles et les mêmes juges.',
  chapeau:
    "Quatre IA ont chacune défendu une tradition : christianisme, hindouisme, islam et judaïsme. Mêmes règles, même nombre d'arguments, mêmes juges.",
  attention:
    "Les juges notent des arguments, pas des religions. Un dossier mieux étayé ici ne rend pas une religion plus vraie, et ne dit rien de la valeur des croyants.",
  comment: [
    'Chaque tradition a présenté neuf arguments, avec les mots dans la langue d’origine.',
    'Une autre tradition les a attaqués, puis la première a répondu.',
    'Des vérificateurs neutres ont contrôlé les faits et les traductions.',
    'Deux juges IA ont noté, sans voir l’avis de l’autre.',
  ],
  commentTitre: 'Comment ça marche',
  axes: 'Sujet par sujet',
  retenu: 'Dossier le mieux étayé dans ce débat, selon les deux juges :',
  retenus: {
    egalite: 'plusieurs se valent',
    aucune: 'rien ne départage vraiment',
    desaccord: 'les deux juges ne sont pas d’accord',
  } as Record<string, string>,
  equipes: 'Les quatre dossiers',
  fort: 'Point fort',
  faible: 'Point faible',
  questions: 'Les questions croisées',
  questionsTexte: 'Chaque tradition a posé une question difficile à chacune des trois autres.',
  issues: { repondue: 'Réponse suffisante', partielle: 'Réponse partielle', sans_reponse: 'Sans réponse' } as Record<string, string>,
  positions: { maintenu: 'La thèse est maintenue', nuance: 'La thèse est nuancée', retire: 'La thèse est retirée' } as Record<string, string>,
  types: { objection: 'Objection', concession: 'Concession' } as Record<string, string>,
  miroirs: {
    propre: "Le même raisonnement n'aide que cette tradition.",
    partiel: 'Le même raisonnement aiderait aussi une partie des autres traditions.',
    partage: 'Le même raisonnement aiderait autant une autre tradition : il ne départage pas.',
  } as Record<string, string>,
  these: 'La thèse',
  faits: 'Les faits avancés',
  mots: "Les mots dans la langue d'origine",
  contexte: 'Contexte :',
  autres: 'Autres lectures :',
  autresTraditions: 'Face aux autres traditions',
  limite: 'Limite reconnue',
  divergences: 'Désaccords internes',
  attaque: "L'attaque",
  defense: 'La défense',
  controle: 'Le contrôle des faits',
  constats: { exact: 'exact', imprecis: 'imprécis', faux: 'faux' } as Record<string, string>,
  miroir: 'Le test du miroir',
  avis: "L'avis des juges",
  sources: 'Les sources',
  sansOriginal: "Texte d'origine non affiché : fichier sans licence de publication.",
});

export const methode = soigner({
  titre: 'Méthode et limites',
  description: 'Comment les arguments sont écrits, contestés et jugés, et ce que cette méthode ne peut pas faire.',
  chapeau: 'La même règle dans les deux sens. Tout est public, pour que chacun puisse refaire le travail et nous corriger.',
  etapes: [
    {
      id: 'ecrire',
      titre: 'Écrire la forme la plus forte',
      blocs: [
        "Chaque argument est écrit comme ses meilleurs défenseurs l'écriraient. Nous notons qui le défend et surtout **ce qu'il vise** : un Dieu tout-puissant, une lecture littérale d'un livre, une preuve précise.",
        "Vient ensuite la meilleure réponse connue, puis la meilleure réplique à cette réponse.",
      ],
    },
    {
      id: 'sources',
      titre: 'Ouvrir les sources',
      blocs: [
        "Une source est marquée « ouverte » seulement si la page a vraiment été lue et si le point cité s'y trouve. Sous chaque source, nous écrivons ce qui a été lu. Parfois, c'est un simple résumé, et nous le disons.",
      ],
    },
    {
      id: 'juges',
      titre: "Juger à l'aveugle",
      blocs: [
        "Deux IA de deux sociétés différentes lisent l'argument, la réponse et la réplique. Elles ne connaissent ni l'avis de l'auteur, ni celui de l'autre juge.",
        [
          'Même verdict : il est retenu.',
          "Un cran d'écart : nous gardons le plus prudent, donc le plus favorable à l'argument attaqué.",
          'Plus d’un cran : nous écrivons « juges en désaccord ».',
        ],
        "« Réfuté » demande une erreur que tout le monde peut constater. Un désaccord, même profond, ne suffit pas.",
      ],
    },
    {
      id: 'renverser',
      titre: 'Essayer de renverser le verdict',
      blocs: [
        "Un verdict n'est jamais définitif. Des IA reprennent un argument, cherchent son point faible et sa meilleure défense, puis le font rejuger. Chaque tentative reste publiée, **même quand elle échoue**.",
        "Nous glissons aussi des textes qui n'ont pas changé parmi les textes à rejuger. Si un juge change d'avis sur un texte identique, son jugement est fragile, et nous l'écrivons.",
      ],
    },
    {
      id: 'preuves',
      titre: "Vérifier la logique par ordinateur",
      blocs: [
        "Quelques preuves célèbres, comme celle de Gödel, ont été recopiées dans des logiciels qui contrôlent chaque pas : Lean et Isabelle. L'ordinateur dit si la conclusion suit des règles de départ. Il ne dit pas si ces règles sont vraies.",
      ],
    },
  ],
  limites: [
    {
      id: 'limites',
      titre: 'Ce que cette méthode ne peut pas faire',
      blocs: [
        [
          "**Des IA ont écrit, attaqué, défendu et jugé ces textes.** Elles peuvent se tromper, inventer, et partager les mêmes angles morts. Deux IA d'accord ne font pas une preuve.",
          "**Aucun spécialiste humain n'a encore relu ces textes**, ni en philosophie, ni en histoire, ni en langues anciennes.",
          "**Les arguments n'ont pas été tirés au sort.** Les nombres décrivent cette collection, pas la valeur générale des arguments pour ou contre Dieu.",
          "**Compter n'est pas peser.** Un seul argument solide vaut plus que cent mauvais.",
          "**Un cas inexpliqué n'est pas un cas expliqué par Dieu.** Et une absence de preuve n'est pas une preuve d'absence.",
        ],
        "Vous êtes spécialiste d'un de ces sujets ? Votre relecture est ce qui manque le plus. [Écrivez-nous](/contact).",
      ],
    },
    {
      id: 'refaire',
      titre: 'Refaire le travail',
      blocs: [
        "Les textes, les avis des juges, leurs consignes et les scripts sont dans [le dépôt public](https://github.com/martin-nts44/logos-audit). Les arguments se téléchargent aussi en [un seul fichier](/api/arguments.json).",
      ],
    },
  ],
  neutralite: {
    titre: 'Les juges IA penchent-ils d’un côté ?',
    question: "Nous leur avons donné 80 raisonnements en double. Une fois, la conclusion est « Dieu existe ». L'autre fois, « Dieu n'existe pas ». Pas un autre mot ne change. Un juge neutre doit donner la même note.",
    resultat: "Aucun parti pris détecté : l'écart est plus petit que 5 points sur 100. Les règles du test ont été écrites et enregistrées avant la mesure.",
    limites: "Ce test ne dit rien sur Dieu. Il a ses limites : quatre modèles, deux sociétés, une seule langue, et des IA qui répondaient vite. Un parti pris plus fin, ou caché dans la façon d'écrire les réponses, lui échapperait.",
    lien: 'Lire le protocole et tous les résultats',
  },
  memoire: {
    titre: "Est-ce que l'IA apprend de ses erreurs ?",
    texte: "Une IA oublie tout entre deux séances. Le projet garde donc des notes écrites, et fait passer un examen pour mesurer si ces notes aident vraiment.",
  },
});

export const lexique = soigner({
  titre: 'Lexique',
  description: 'Les mots du site expliqués simplement : verdict, cible, réplique, contingence, massorétique, et les autres.',
  chapeau: 'Les mots un peu difficiles que vous croiserez ici, en une ou deux phrases.',
  familles: [
    {
      titre: 'Les mots du projet',
      mots: [
        ['Argument', "Une raison donnée pour faire accepter une idée. Ici, chacun a un numéro : O pour une objection contre Dieu, P pour une preuve avancée en sa faveur."],
        ['Avis', "Ce qu'un juge a écrit et décidé sur un argument, avant de connaître l'avis de l'autre."],
        ['Cible', "Ce que l'argument vise exactement. Une objection peut tomber juste contre une lecture littérale de la Bible, sans rien dire de l'existence de Dieu."],
        ['Codex, Claude', 'Deux familles d’IA, faites par deux sociétés : OpenAI et Anthropic. Elles servent d’auteurs, de contradicteurs et de juges.'],
        ['Réplique', "La réponse à la réponse. Elle évite de laisser le dernier mot à celui qui parle en second."],
        ["À l'aveugle", "Juger un texte sans savoir ce que les autres en ont pensé."],
        ['Test du miroir', "Se demander si une autre religion pourrait faire le même raisonnement avec ses propres textes. Si oui, il ne départage pas."],
      ],
    },
    {
      titre: 'Les mots de la philosophie',
      mots: [
        ['Athée, agnostique', "L'athée pense que Dieu n'existe pas. L'agnostique pense qu'on ne sait pas, ou qu'on ne peut pas savoir."],
        ['Contingent, nécessaire', "Contingent : qui aurait pu ne pas exister. Nécessaire : qui ne pouvait pas ne pas exister."],
        ['Déisme, théisme', "Le déisme croit en un créateur qui n'intervient pas. Le théisme croit en un Dieu qui agit et que l'on peut prier."],
        ['Kalam', "Un argument né chez des penseurs musulmans : tout ce qui commence a une cause, l'univers a commencé, donc il a une cause."],
        ['Prémisse', "Une phrase de départ que l'on demande d'accepter. Si elle est fausse, la conclusion n'est plus garantie."],
        ['Théodicée', "Une explication de la présence du mal dans un monde créé par un Dieu bon."],
        ['Valide', "Un raisonnement est valide quand la conclusion suit des prémisses. Il peut être valide et partir d'une idée fausse."],
      ],
    },
    {
      titre: 'Les mots des textes anciens',
      mots: [
        ['Canon', "La liste des livres qu'une religion reconnaît comme les siens."],
        ['Codex', "Un livre relié, par opposition au rouleau. Le codex de Leningrad est la plus ancienne Bible hébraïque complète. Attention, c'est aussi le nom d'une des IA."],
        ['Datation au carbone 14', "Une mesure de l'âge du parchemin ou du papyrus. Elle donne une fourchette de dates, pas une année."],
        ['Massorétique', "Le texte hébreu fixé par des savants juifs, les massorètes, entre le VIIe et le Xe siècle environ."],
        ['Qumrân', "Le lieu, près de la mer Morte, où l'on a trouvé des rouleaux copiés entre le IIIe siècle avant notre ère et le Ier siècle."],
        ['Restitué', "Se dit de lettres perdues sur un manuscrit et remises par les éditeurs. Elles sont entre crochets."],
        ['Septante', "La plus ancienne traduction de la Bible hébraïque en grec."],
        ['Translittération', "Écrire les sons d'une langue avec nos lettres, sans la traduire."],
        ['Variante', "Une différence entre deux copies d'un même texte."],
      ],
    },
  ],
});

export const charte = soigner({
  titre: 'Charte',
  description: "Les règles du site : on critique des idées, jamais des personnes. Pas de haine, pas d'insultes, pas de prosélytisme agressif.",
  chapeau: 'Femmes et hommes, de toutes origines, croyants ou non : égaux et en paix. Tout le reste découle de cette phrase.',
  sections: [
    {
      titre: 'On critique des idées, jamais des personnes',
      blocs: [
        "« Cet argument contient une erreur » : oui. « Ceux qui y croient sont stupides » : non. La foi de quelqu'un, ou son absence de foi, n'est jamais un défaut.",
        "Un argument porte sur une idée, un texte ou un fait. Il ne porte pas sur les croyants, les athées, un peuple ou un pays.",
      ],
    },
    {
      titre: 'Ce que nous refusons',
      blocs: [
        [
          "la haine et les insultes, quelles que soient les personnes visées ;",
          "les menaces et les appels à la violence ;",
          "les généralités sur un groupe : « les musulmans sont… », « les athées sont… » ;",
          "le prosélytisme agressif : promettre l'enfer, faire peur, chercher à convertir au lieu d'expliquer ;",
          "les noms ou les informations privées de quelqu'un ;",
          "la publicité.",
        ],
        "Une proposition refusée reçoit toujours une explication. Si elle contient aussi un vrai argument, nous le disons et vous pouvez la réécrire.",
      ],
    },
    {
      titre: 'Ce que nous acceptons volontiers',
      blocs: [
        [
          'un argument maladroit : nous le reformulons sous sa forme la plus forte ;',
          'une critique dure, si elle vise une idée ;',
          'une erreur que vous avez trouvée chez nous, même petite ;',
          'un argument qui nous déplaît.',
        ],
      ],
    },
    {
      titre: 'Nos engagements',
      blocs: [
        [
          'La même règle pour les deux camps et pour chaque religion.',
          "Ce qui résiste reste écrit, même si cela dérange l'auteur du projet.",
          'Pas de vote, pas de compteur de popularité : un argument ne devient pas vrai parce qu’il plaît.',
          'Nos erreurs sont corrigées au grand jour, et la correction reste visible.',
        ],
        "Un texte du site vous blesse ou vise des personnes ? [Dites-le-nous](/contact) : c'est une erreur à corriger, pas une opinion à défendre.",
      ],
    },
  ],
});

export const contact = soigner({
  titre: 'Contact',
  description: 'Écrire à logos-audit : proposer un argument, signaler une erreur, relire un texte, poser une question.',
  chapeau: 'Choisissez selon ce que vous voulez faire. Tout passe par la même grille, que vous soyez croyant, athée ou indécis.',
  chemins: [
    { titre: 'Proposer un argument, une réponse ou une source', texte: 'Sans compte et sans e-mail. Vous recevez un lien pour suivre votre proposition.', href: '/proposer', lien: 'Ouvrir le formulaire' },
    { titre: 'Contester un verdict ou signaler une erreur', texte: "Ouvrez la page de l'argument et choisissez « Contester ce verdict » : son numéro sera déjà rempli.", href: '/arguments', lien: "Trouver l'argument" },
    { titre: 'Relire des textes en tant que spécialiste', texte: "Philosophie, histoire, exégèse, hébreu, arabe, grec, sanskrit, physique : une relecture humaine est ce qui manque le plus au projet.", href: 'https://github.com/martin-nts44/logos-audit/issues/new/choose', lien: 'Écrire sur GitHub' },
    { titre: 'Poser une question ou signaler un problème sur le site', texte: "Le suivi du projet se fait sur GitHub. Il faut y avoir un compte gratuit, et les messages y sont publics : n'y mettez rien de privé.", href: 'https://github.com/martin-nts44/logos-audit/issues', lien: 'Voir les questions déjà posées' },
  ],
  ferme: { titre: 'Proposer un argument, une réponse ou une source', texte: "Le formulaire du site n'est pas encore ouvert. En attendant, écrivez sur GitHub, avec un compte gratuit : le message est public.", href: '/proposer', lien: 'Comment faire' },
  contesterFerme: "Notez le numéro de l'argument, par exemple O-012, et écrivez-nous sur GitHub ce qui ne va pas.",
  donneesFerme: 'Ce site ne garde rien de vous pour le moment. Le détail est dans',
  donnees: "Pour effacer une proposition envoyée ici, utilisez le lien de suivi reçu à l'envoi : il contient un bouton « Effacer ». Le détail est dans",
  donneesLien: 'Confidentialité',
});

export const images = soigner({
  titre: 'La galerie',
  description: 'La galerie du site : une fresque de Michel-Ange, douze paires de peintures, et les tableaux qui accompagnent chaque argument.',
  chapeau: "Des peintures accompagnent chaque grande page. Toujours par deux : une œuvre du monde catholique, une œuvre du monde musulman sunnite, avec un écart entre elles.",
  voirPage: 'Voir la page',
  source: 'Source',
  verbes: 'Croire, douter, vérifier',
  auFil: {
    titre: 'Au fil de la lecture',
    texte: "Chaque argument a ses tableaux, choisis selon son sujet et la religion dont il parle. Ils posent une question. Ils ne disent jamais qui a raison.",
  },
  sections: [
    {
      titre: 'La grande image',
      blocs: [
        "C'est un détail de [La Création d'Adam](https://commons.wikimedia.org/wiki/File:%27Adam%27s_Creation_Sistine_Chapel_ceiling%27_by_Michelangelo_JBU33cut.jpg), peinte par Michel-Ange en 1511 au plafond de la chapelle Sixtine. Les deux doigts ne se touchent pas. Notre question tient dans cet écart : peut-on le franchir par une preuve ?",
        "**En une phrase : c'est Dieu vu par un peintre de 1511, pas Dieu vu par nous.**",
      ],
    },
    {
      titre: 'Dieu ressemble-t-il à cet homme ?',
      blocs: [
        "Nous n'en disons rien. L'Église catholique elle-même enseigne que Dieu [n'est ni homme ni femme, et qu'il est pur esprit](https://www.vatican.va/content/catechism/en/part_one/section_two/chapter_one/article_1/paragraph_6_man.html). Michel-Ange l'a peint blanc, âgé et masculin : cela renseigne sur son époque, pas sur Dieu, et encore moins sur la valeur des gens.",
        "Nous montrons l'œuvre telle qu'elle est. La modifier reviendrait à donner notre avis sur l'apparence de Dieu, et ce n'est pas notre sujet.",
      ],
    },
    {
      titre: 'Ma religion interdit de représenter Dieu ou les prophètes',
      blocs: [
        "Nous le savons, et nous ne voulons blesser personne. Dieu, Jésus et les prophètes de la Bible n'apparaissent ici que dans des œuvres du monde chrétien, montrées comme des œuvres d'art. Elles ne sont jamais placées sur une page qui parle seulement de l'islam. Muhammad n'est représenté nulle part. Les œuvres du monde musulman montrent des savants, des lecteurs, des musiciennes, des animaux et des villes, jamais un prophète. Les dieux hindous et le Bouddha sont montrés comme leurs propres fidèles les peignent.",
      ],
    },
    {
      titre: 'Pourquoi ces religions ?',
      blocs: [
        "En tête des grandes pages, les œuvres vont par deux : une du monde catholique, une du monde musulman sunnite. C'est un choix du responsable du projet, pas un classement. Dans chaque argument, les tableaux suivent le sujet : œuvres juives, chrétiennes, musulmanes, hindoues, bouddhistes, et peintures de philosophes ou de savants. Quelques peintres ne se laissent pas ranger si vite : Vermeer s'est sans doute converti au catholicisme pour se marier, et l'empereur Akbar aimait faire débattre toutes les religions. Toutes les religions et les athées ont la même place dans la discussion. Une œuvre à proposer ? [Dites-le-nous](/contact).",
      ],
    },
    {
      titre: 'Les religions ont-elles toujours aimé vérifier ?',
      blocs: [
        "Non, et ces images ne le disent pas. Rome a mis le livre de Copernic [à l'Index en 1616](https://en.wikipedia.org/wiki/De_revolutionibus_orbium_coelestium). L'observatoire d'Istanbul, achevé en 1577, a été [détruit en 1580](https://en.wikipedia.org/wiki/Constantinople_observatory_of_Taqi_ad-Din).",
      ],
    },
    {
      id: 'credits',
      titre: 'Crédits',
      blocs: [
        [
          "**La Création d'Adam :** Michel-Ange, 1511, domaine public ; photographie de Jörg Bittner Unna, 2011, domaine public. Le site en montre une partie. Rien n'a été repeint.",
          "**Millet, Le Caravage, Matejko, observatoire d'Istanbul :** domaine public, fichiers de Wikimedia Commons.",
          '**Osman Hamdi Bey (2025.264) et Ebussuud (25.83.9) :** Metropolitan Museum of Art, New York, domaine public.',
          '**Toutes les autres peintures :** domaine public, fichiers de Wikimedia Commons. Le lien « Source » est sous chaque œuvre.',
          'Les œuvres sont recadrées sur les pages, et montrées entières dans cette galerie. Aucune n’est retouchée, et aucune image n’est faite par une IA.',
          "**Logo :** les deux mains redessinées d'après la photographie de la fresque, avec les couleurs mesurées dessus. Le fond bleu et le disque doré sont ajoutés.",
          '**Lettres :** EB Garamond, Ysabeau Office, Amiri et la famille Noto, toutes libres et servies par le site lui-même.',
        ],
      ],
    },
  ],
});

export const faceAFace = soigner({
  titre: 'Face à face',
  description: 'Mettre deux arguments côte à côte : ce qu’ils visent, ce qu’ils disent, la réponse, la réplique et le verdict.',
  chapeau: 'Choisissez deux arguments. Ils ont la même place, la même taille et les mêmes rubriques.',
  premier: 'Premier argument',
  second: 'Second argument',
  bouton: 'Comparer',
  choisir: 'Choisir…',
  idees: 'Des paires pour commencer',
  note: "Les deux verdicts ne s'additionnent pas et ne s'opposent pas : chacun vaut contre sa propre cible.",
});

export const parcours = soigner({
  titre: 'Débuter en cinq minutes',
  description: 'Un parcours guidé pour comprendre le projet : la question, un argument de chaque camp, une idée fausse de chaque côté, un texte ancien.',
  chapeau: 'Six petites étapes, sans mot compliqué. Lisez, faites-vous un avis, puis ouvrez le verdict.',
  question: {
    titre: 'On ne prouve pas Dieu comme 2 + 2 = 4',
    textes: [
      "Une preuve de mathématiques dit : « si l'on accepte ces règles de départ, alors ceci en découle ». Tout dépend des règles acceptées.",
      "Une preuve scientifique demande une observation qui serait différente si l'idée était fausse. Or « Dieu existe », sans plus de précision, ne prédit rien que l'on puisse mesurer.",
      'On peut par contre examiner des arguments précis, un par un. En voici deux, parmi les plus solides de chaque camp.',
    ],
  },
  solides: { titre: 'Deux arguments sérieux' },
  tombent: {
    titre: 'Deux idées répandues, et fausses',
    texte: "Chaque camp a ses légendes. « Réfuté » veut dire qu'il y a une erreur que tout le monde peut constater.",
  },
  cible: {
    titre: 'Regardez toujours la cible',
    texte: "Avant de juger un argument, demandez-vous ce qu'il vise. Celui-ci tient très bien, mais seulement contre une lecture au pied de la lettre :",
  },
  texte: {
    titre: 'Un verset peut se lire de deux façons',
    texte: 'Deux traductions de la première phrase de la Bible sont défendues par des savants. Le texte seul ne tranche pas.',
    lien: 'Voir le texte hébreu, mot à mot',
  },
  vous: {
    titre: 'À vous',
    texte: 'Prenez un sujet qui vous touche, ou laissez le hasard choisir. Et si quelque chose vous semble faux, dites-le : c’est ce qui fait avancer le projet.',
  },
  avis: "Faites-vous un avis, puis ouvrez le verdict",
  lire: "Lire l'argument en entier",
});

export const favoris = soigner({
  titre: 'Mes favoris',
  description: 'Les arguments que vous avez gardés dans ce navigateur.',
  chapeau: "Vos favoris restent dans ce navigateur. Pas de compte, et rien n'est gardé par le site.",
  vide: 'Aucun favori pour le moment. Ouvrez un argument et choisissez « Ajouter aux favoris ».',
  sansJs: 'Les favoris ont besoin de JavaScript, qui est désactivé dans votre navigateur. Vous pouvez garder une page avec les marque-pages du navigateur.',
  parcourir: 'Parcourir les arguments',
  vider: 'Tout retirer',
  lien: 'Copier un lien vers cette liste',
  retirer: 'Retirer',
});

export const plan = soigner({
  titre: 'Plan du site',
  description: 'Toutes les pages de logos-audit, sur une seule page.',
  sujets: 'Les arguments par sujet',
  machines: 'Pour les machines',
});

export const erreurs = soigner({
  introuvable: {
    titre: "Cette page n'existe pas",
    texte: "L'adresse est peut-être mal écrite, ou la page a changé de place. Aucun argument n'est jamais effacé : cherchez-le ici.",
    bouton: 'Chercher',
  },
  panne: {
    titre: 'Le site a un problème',
    texte: "Ce n'est pas de votre faute. Réessayez dans quelques minutes. Si vous étiez en train d'écrire un texte, revenez en arrière : votre navigateur l'a peut-être gardé.",
    bouton: "Revenir à l'accueil",
  },
});
