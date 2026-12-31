/**
 * Tableaux au fil de la lecture : deux ou trois par page, choisis selon le sujet et la religion dont la page parle.
 * Demande du responsable, le 2026-12-31. Domaine public, œuvres entières, jamais retouchées (scripts/au-fil.mjs).
 *
 *  - La légende pose une question. Elle ne dit jamais qui a raison, et le choix ne dépend ni du camp ni du verdict.
 *  - `figure` : l'œuvre montre Dieu, Jésus, un ange ou un prophète. Elle n'est jamais mise sur une page qui parle de l'islam
 *    sans parler du christianisme ou du judaïsme.
 *  - L'auteur et la date s'écrivent sans mot français (« c. 1668 ») : cette ligne n'est pas traduite.
 */
import tailles from './oeuvres-au-fil-tailles.json';
import { PAIRES } from './oeuvres';
import taillesPaires from './oeuvres-tailles.json';
import commons from '../../scripts/outils/au-fil.json';

export interface Tableau { nom: string; titre: string; auteur: string; alt: string; question: string; source: string; taille: readonly [number, number]; figure: boolean; /** Auteur écrit sans mot français. */ neutre: boolean }

/** nom : titre, auteur et date, ce que l'on voit, question. Un « + » en cinquième place : `figure`. */
const NOUVEAUX: Record<string, readonly [string, string, string, string, '+'?]> = {
  kippour: ['Juifs priant à la synagogue le jour de Yom Kippour', 'Maurycy Gottlieb, 1878', "Des hommes en châle de prière entourent un rouleau de la Torah ; des femmes regardent d'un balcon.", 'Que cherche-t-on quand on prie ensemble ?'],
  haggadah: ["La Haggadah aux têtes d'oiseaux", 'Menahem, c. 1300', "Un livre ouvert, écrit en hébreu ; en bas des pages, des personnages à tête d'oiseau.", "Comment parler de ce que l'on ne veut pas dessiner ?"],
  sarajevo: ['La Haggadah de Sarajevo', 'Barcelona, c. 1350', "Une page en hébreu, avec un grand mot doré dans un cadre bleu et des feuilles tout autour.", 'Un livre peut-il porter la mémoire de tout un peuple ?'],
  belz: ['Le Fils du rabbin de Belz', 'Isidor Kaufmann, c. 1900', "Un garçon coiffé d'un grand chapeau de fourrure est assis dans un fauteuil rouge.", "Ce que l'on reçoit de ses parents, peut-on le choisir ?"],
  temple: ['La Destruction du temple de Jérusalem', 'Francesco Hayez, 1867', "Des gens se battent et tombent d'un haut mur, devant le temple ; de la fumée monte.", 'Une foi peut-elle survivre à la perte de son lieu ?'],
  jeremie: ['Jérémie pleurant la destruction de Jérusalem', 'Rembrandt, 1630', "Un vieil homme triste appuie sa tête sur sa main ; au loin, une ville brûle.", 'Que dire à Dieu quand tout est détruit ?', '+'],
  mer_rouge: ['Le Passage de la mer Rouge', 'Ivan Aïvazovski, 1891', "Une mer agitée sous un ciel noir ; des gens se tiennent sur un rocher, dans la lumière.", "Un récit doit-il s'être passé ainsi pour être vrai ?", '+'],
  roublev: ['La Trinité', 'Andrei Rublev, c. 1410', "Trois anges sont assis autour d'une table, une coupe au milieu.", 'Peut-on être plusieurs et ne faire qu\'un ?', '+'],
  prodigue: ['Le Retour du fils prodigue', 'Rembrandt, c. 1668', "Un vieux père pose ses mains sur le dos de son fils à genoux, en haillons.", 'Le pardon est-il plus grand que la justice ?'],
  samaritain: ['Le Bon Samaritain', 'Vincent van Gogh, 1890', "Un homme aide un blessé à monter sur son cheval ; deux autres s'éloignent sur le chemin.", 'Devant la souffrance, faut-il expliquer ou aider ?'],
  arche: ["L'Arche de Noé", 'Edward Hicks, 1846', "Des animaux entrent deux par deux dans un grand bateau, sous un ciel noir.", "Pourquoi tant de peuples racontent-ils un déluge ?"],
  isaac: ["Le Sacrifice d'Isaac", 'Caravaggio, c. 1603', "Un ange arrête le bras d'un vieil homme qui tient un couteau au-dessus de son fils.", 'Faut-il obéir quand un ordre paraît mauvais ?', '+'],
  desert: ['Le Christ dans le désert', 'Ivan Kramskoï, 1872', "Un homme seul est assis sur une pierre, les mains serrées, à l'aube.", 'Peut-on douter et continuer ?', '+'],
  verite: ["Qu'est-ce que la vérité ?", 'Nikolai Ge, 1890', "Un homme en toge, dans la lumière, interroge un homme fatigué, debout dans l'ombre.", "Comment reconnaître la vérité quand elle est devant nous ?", '+'],
  nicee: ['Le Premier Concile de Nicée', 'Michael Damaskinos, 1591', "Des dizaines d'évêques sont assis en cercle, autour d'un livre ouvert.", 'Une vérité se décide-t-elle à plusieurs ?', '+'],
  guadalupe: ['Notre-Dame de Guadalupe', 'México, 1531 ?', "Une femme en manteau étoilé, les mains jointes, entourée de rayons.", "Une image peut-elle être une preuve ?", '+'],
  mains: ['Mains en prière', 'Albrecht Dürer, 1508', "Deux mains jointes, dessinées à l'encre sur un papier bleu.", 'La prière change-t-elle le monde, ou celui qui prie ?'],
  scribe: ['Le Scribe Esdras', 'Codex Amiatinus, c. 700', "Un homme assis écrit dans un livre, devant une armoire pleine de livres.", 'Que reste-t-il d\'un texte copié pendant des siècles ?'],
  montee: ["La Montée vers l'empyrée", 'Hieronymus Bosch, c. 1500', "Des âmes, portées par des anges, montent vers un tunnel de lumière.", 'Que peut-on savoir de la mort avant de mourir ?', '+'],
  burnand: ['Pierre et Jean courant au tombeau', 'Eugène Burnand, 1898', "Deux hommes courent à l'aube, inquiets et pleins d'espoir.", "Qu'est-ce qui peut changer une vie en un matin ?"],
  josue: ["Josué arrêtant le soleil", 'John Martin, 1816', "Un homme minuscule lève le bras au-dessus d'une armée ; le ciel s'ouvre sur une ville.", 'Que faire quand un récit et le ciel ne disent pas la même chose ?', '+'],
  belsazar: ['Le Festin de Balthazar', 'Rembrandt, c. 1636', "Un roi effrayé voit une main écrire sur le mur, en lettres de lumière.", "L'avenir est-il déjà écrit ?"],
  colere: ['Le Grand Jour de sa colère', 'John Martin, 1851', "Des montagnes s'écroulent dans un ciel rouge ; des gens tombent.", 'Une peine sans fin peut-elle être juste ?'],
  abbaye: ["L'Abbaye dans une forêt de chênes", 'Caspar David Friedrich, c. 1810', "Des moines marchent vers une église en ruine, parmi des arbres nus.", "Que reste-t-il quand la foi d'une époque s'éteint ?"],
  shankara: ['Shankara et ses élèves', 'Raja Ravi Varma, 1904', "Un maître en rouge enseigne à quatre élèves, assis près de l'eau.", 'Le monde que je vois est-il toute la réalité ?'],
  saraswati: ['Saraswati', 'Raja Ravi Varma, 1896', "Une déesse en blanc joue d'un instrument à cordes, près d'un paon et d'une rivière.", "D'où vient la beauté qui nous touche ?"],
  arjuna: ['Arjuna et Krishna face à Karna', 'Himachal Pradesh, c. 1820', "Deux chars se font face au milieu d'une bataille ; des flèches volent.", 'Peut-on faire son devoir quand il fait du mal ?'],
  gita: ['Une page de la Bhagavad-Gita', 'India, 1824', "À gauche, un texte en sanskrit ; à droite, un guerrier parle avec le conducteur de son char.", "Pourquoi un grand livre commence-t-il par un doute ?"],
  oeuf_dor: ["L'Œuf d'or", 'Manaku, c. 1740', "Un grand œuf doré flotte sur des eaux sombres, en cercles.", "Qu'y avait-il avant le début ?"],
  avadana: ['Le Bouddha et les récits de ses vies', 'Tibet, 1800-1900', "Un bouddha assis, entouré de dizaines de petites scènes dans un paysage vert et bleu.", 'Une vie peut-elle être la suite d\'une autre ?'],
  munis: ['Le Bouddha touchant la terre', 'Guge, c. 1650', "Un bouddha sur fond rouge touche le sol de la main droite.", 'Peut-on guérir la souffrance sans parler de Dieu ?'],
  kakis: ['Six Kakis', 'Muqi, c. 1250', "Six fruits posés dans le vide, peints en quelques traits d'encre.", "Le vide est-il un manque ?"],
  vinaigre: ['Les Trois Buveurs de vinaigre', 'Kanō, c. 1500', "Trois hommes goûtent le même pot, et chacun fait une grimace différente.", 'Le même monde a-t-il le même goût pour tous ?'],
  aveugles: ["Les Aveugles et l'éléphant", 'Hanabusa Itchō, 1888', "Des moines aveugles touchent un éléphant, chacun à un endroit différent.", 'Chacun a-t-il touché une partie de la même chose ?'],
  vague: ['La Grande Vague', 'Hokusai, c. 1831', "Une vague immense va tomber sur trois barques ; au loin, une montagne.", "La nature nous veut-elle quelque chose ?"],
  oiseaux: ['La Conférence des oiseaux', 'Habiballah, c. 1600', "Des oiseaux de toutes sortes sont réunis au bord d'un ruisseau et écoutent une huppe.", "Ce que nous cherchons si loin est-il déjà en nous ?"],
  sughrat: ['Socrate et ses élèves', 'al-Mubashshir, c. 1250', "Un vieux maître à barbe blanche parle à deux élèves, sur un fond clair.", 'Une bonne question vaut-elle mieux qu\'une réponse ?'],
  derviches: ['Derviche et lion', 'India, c. 1650', "Un homme en turban blanc médite sous un arbre, près d'un lion couché.", 'Une paix profonde parle-t-elle du monde, ou seulement de nous ?'],
  dodo: ['Le Dodo', 'Ustad Mansur, c. 1625', "Un dodo, oiseau aujourd'hui disparu, parmi d'autres oiseaux.", "Une espèce qui disparaît avait-elle un but ?"],
  gayumars: ['La Cour de Gayumars', 'Sultan Muhammad, c. 1525', "Un premier roi, assis sur un rocher, entouré d'hommes et d'animaux en paix.", 'Pourquoi rêvons-nous d\'un début parfait ?'],
  mari: ["L'Investiture de Zimri-Lim", 'Mari, c. 1750 BC', "Une peinture sur mur, très abîmée : une déesse remet à un roi les signes du pouvoir.", "Que disent de nous les dieux que l'on a oubliés ?"],
  ani: ['La Pesée du cœur', 'Papyrus Ani, c. 1250 BC', "Un cœur est posé sur une balance, face à une plume ; des dieux regardent.", 'Qui peut juger une vie ?'],
  orrery: ['Le Philosophe et la machine du ciel', 'Joseph Wright of Derby, 1766', "Autour d'une lampe, des adultes et des enfants regardent une machine qui montre les planètes.", 'Comprendre comment, est-ce savoir pourquoi ?'],
  astronome: ["L'Astronome", 'Johannes Vermeer, 1668', "Un homme seul touche un globe du ciel, près d'une fenêtre.", "Jusqu'où peut-on connaître le ciel depuis une chambre ?"],
  voyageur: ['Le Voyageur au-dessus de la mer de nuages', 'Caspar David Friedrich, c. 1818', "Un homme, de dos, regarde des montagnes couvertes de brouillard.", "Que peut-on dire de ce que l'on ne voit pas ?"],
  moine: ['Le Moine au bord de la mer', 'Caspar David Friedrich, 1810', "Un homme minuscule est seul devant une mer noire et un ciel immense.", 'Le silence est-il une absence ou une réponse ?'],
  etoiles: ['La Nuit étoilée', 'Vincent van Gogh, 1889', "Un ciel bleu plein d'étoiles qui tournent, au-dessus d'un village endormi.", 'Pourquoi y a-t-il quelque chose plutôt que rien ?'],
  philosophe: ['Philosophe en méditation', 'Rembrandt, 1632', "Un vieil homme est assis près d'une fenêtre, à côté d'un escalier qui tourne dans l'ombre.", 'La pensée seule peut-elle trouver Dieu ?'],
  socrate: ['La Mort de Socrate', 'Jacques-Louis David, 1787', "Un vieil homme parle encore à ses amis en pleurs, au moment de prendre une coupe de poison.", 'Peut-on mourir pour une idée fausse ?'],
  averroes: ['Averroès et Porphyre discutent', 'Manfredus, c. 1330', "Deux savants, l'un en turban, se parlent face à face.", 'Peut-on discuter avec quelqu\'un qui vivait mille ans avant nous ?'],
  danse_temps: ['La Danse de la vie au son du temps', 'Nicolas Poussin, c. 1635', "Quatre personnes dansent en rond pendant qu'un vieil homme ailé joue de la musique.", 'Le temps a-t-il commencé un jour ?'],
  mai: ['Le Trois Mai 1808', 'Francisco de Goya, 1814', "La nuit, des soldats visent des hommes ; l'un, en chemise blanche, lève les bras.", "Au nom de quoi un homme en tue-t-il un autre ?"],
  glaneuses: ['Des glaneuses', 'Jean-François Millet, 1857', "Trois femmes pauvres ramassent les épis laissés dans un champ.", 'La religion console-t-elle, ou fait-elle accepter ?'],
  vanite: ['Allégorie de la vanité', 'Antonio de Pereda, c. 1634', "Un ange montre un globe, près de crânes, de pièces et d'une horloge.", 'Faut-il que la vie dure toujours pour avoir un sens ?', '+'],
  ambassadeurs: ['Les Ambassadeurs', 'Hans Holbein, 1533', "Deux hommes riches, des instruments de science ; au sol, une forme étrange devient un crâne si l'on se place de côté.", "Ce que je vois dépend-il de l'endroit où je suis ?"],
  melencolia: ['Melencolia I', 'Albrecht Dürer, 1514', "Une figure ailée réfléchit, un compas à la main, parmi des outils et des nombres.", 'La raison a-t-elle une limite ?', '+'],
  anatomie: ["La Leçon d'anatomie", 'Rembrandt, 1632', "Un médecin montre à sept hommes l'intérieur d'un bras.", 'Suis-je seulement mon corps ?'],
  icare: ["La Chute d'Icare", 'Pieter Bruegel (?), c. 1600', "Un paysan laboure ; au loin, deux jambes disparaissent dans la mer, et personne ne regarde.", 'Le monde voit-il ceux qui souffrent ?'],
  menines: ['Les Ménines', 'Diego Velázquez, 1656', "Un peintre et une petite princesse nous regardent ; un miroir montre un roi et une reine.", 'Une chose existe-t-elle sans personne pour la voir ?'],
  cartes: ['Les Joueurs de cartes', 'Paul Cézanne, 1890', "Deux hommes jouent aux cartes en silence, face à face.", 'Peut-on parier sur ce que l\'on ne sait pas ?'],
  temeraire: ['Le Dernier Voyage du Téméraire', 'J. M. W. Turner, 1839', "Un petit bateau noir tire un grand navire blanc vers le soleil couchant.", 'Ce qui finit a-t-il servi à rien ?'],
  cosmos: ['Le Système de Copernic', 'Andreas Cellarius, 1661', "Une carte du ciel : le Soleil au centre, les planètes en cercles, des savants dans les coins.", "L'ordre du ciel demande-t-il quelqu'un qui ordonne ?"],
  horizon: ['Au bord du monde', 'Camille Flammarion, 1888', "Un homme passe la tête à travers le ciel et découvre des roues et des nuages.", "Y a-t-il quelque chose derrière ce que l'on peut savoir ?"],
  negrier: ['Le Bateau négrier', 'J. M. W. Turner, 1840', "Un navire dans une mer en feu ; des mains et des chaînes dépassent de l'eau.", 'Comment des croyants ont-ils pu accepter cela ?'],
  medecin: ['Le Docteur', 'Luke Fildes, 1891', "Un médecin veille un enfant malade ; dans l'ombre, les parents attendent.", 'Pourquoi un enfant souffre-t-il ?'],
  echecs: ["Les Joueurs d'échecs", 'Thomas Eakins, 1876', "Deux hommes âgés jouent aux échecs, un troisième les regarde.", 'Si mon prochain coup est connu, suis-je libre ?'],
  lievre: ['Le Lièvre', 'Albrecht Dürer, 1502', "Un lièvre au repos ; on voit chaque poil et une fenêtre dans son œil.", 'Faut-il un dessinateur pour qu\'il y ait un dessin ?'],
  narcisse: ['Narcisse', 'Caravaggio, c. 1598', "Un jeune homme penché sur l'eau regarde son propre reflet.", 'En cherchant Dieu, ne voyons-nous que nous-mêmes ?'],
  raison: ['Le Sommeil de la raison produit des monstres', 'Francisco de Goya, 1799', "Un homme dort sur sa table ; des hiboux et des chauves-souris volent autour de lui.", 'Peut-on faire confiance à sa propre raison ?'],
  aieul: ['Un vieil homme et son petit-fils', 'Domenico Ghirlandaio, 1490', "Un vieil homme au nez abîmé et un enfant blond se regardent avec tendresse.", 'Avons-nous besoin d\'un père pour être grands ?'],
  galilee: ["Galilée devant l'Inquisition", 'Cristiano Banti, 1857', "Un savant debout fait face à trois religieux ; l'un d'eux montre un papier.", 'La foi et la science parlent-elles de la même chose ?'],
  job: ['Job et ses amis', 'Ilia Répine, 1869', "Un homme amaigri est assis par terre ; autour de lui, ses amis se taisent.", 'Faut-il une raison à chaque souffrance ?', '+'],
};

/** Questions des peintures qui vont aussi par deux en tête des grandes pages (oeuvres.ts). */
const QUESTIONS: Record<string, string> = {
  ecole_athenes: "Peut-on chercher la vérité ensemble sans être d'accord ?",
  emir2: 'Un livre suffit-il pour connaître ?',
  emmaus: 'Peut-on marcher avec la réponse sans la voir ?',
  foret: 'Faut-il savoir où mène un chemin pour le prendre ?',
  jerome: 'Traduire un texte, est-ce déjà le changer ?',
  theologien: "Comment lire un livre que l'on croit parfait ?",
  babel: 'Pourquoi ne parlons-nous pas tous la même langue ?',
  istanbul_nasuh: "Que voit-on de loin que l'on ne voit pas de près ?",
  disputa: "Peut-on discuter de ce que l'on croit ?",
  ibadat: 'Peut-on apprendre de la religion des autres ?',
  balance: 'Comment peser ce qui ne se mesure pas ?',
  tortues: 'Faut-il forcer les autres à avancer ?',
  pacioli: 'Les nombres existent-ils sans nous ?',
  elephant: 'Une machine bien faite a-t-elle toujours un auteur ?',
  cecile: 'La musique dit-elle quelque chose de vrai ?',
  musiciennes: 'Que partage-t-on quand on joue ensemble ?',
  allegorie: 'Qui a le droit de dire à quoi ressemble le monde ?',
  ecrivain: 'Qui parle quand un autre écrit pour nous ?',
};

const lien = (f: string) => `https://commons.wikimedia.org/wiki/File:${encodeURIComponent(f.replaceAll(' ', '_'))}`;
const lesTailles = tailles as Record<string, number[]>;
/** Œuvres des paires où l'on voit Dieu, Jésus ou un ange. */
const FIGURES = new Set(['disputa', 'emmaus']);
const TABLEAUX = new Map<string, Tableau>([
  ...Object.values(PAIRES).flat().map((o) => [o.fichier, { nom: o.fichier, titre: o.titre, auteur: o.auteur, alt: o.alt, question: QUESTIONS[o.fichier] ?? o.note, neutre: false, source: o.source, taille: (taillesPaires as Record<string, number[]>)[o.fichier] as [number, number], figure: FIGURES.has(o.fichier) }] as const),
  ...Object.entries(NOUVEAUX).filter(([nom]) => lesTailles[nom]).map(([nom, [titre, auteur, alt, question, figure]]) => [nom, { nom, titre, auteur, alt, question, neutre: true, source: lien((commons as Record<string, string>)[nom]), taille: lesTailles[nom] as [number, number], figure: figure === '+' }] as const),
]);
/** Les tableaux propres au fil des pages, pour la galerie. */
export const AU_FIL: Tableau[] = Object.keys(NOUVEAUX).flatMap((n) => TABLEAUX.get(n) ?? []);

/** Par religion, du plus parlant au moins parlant. */
const RELIGIONS: Record<string, readonly string[]> = {
  judaisme: ['kippour', 'haggadah', 'sarajevo', 'belz', 'temple', 'jeremie', 'mer_rouge'],
  christianisme: ['roublev', 'prodigue', 'desert', 'jerome', 'verite', 'burnand', 'nicee', 'samaritain', 'scribe', 'mains', 'disputa', 'emmaus'],
  islam: ['oiseaux', 'theologien', 'sughrat', 'derviches', 'ibadat', 'istanbul_nasuh', 'emir2', 'musiciennes', 'foret', 'ecrivain', 'elephant'],
  hindouisme: ['shankara', 'saraswati', 'arjuna', 'gita', 'oeuf_dor'],
  bouddhisme: ['munis', 'avadana', 'kakis', 'vinaigre', 'aveugles'],
  zoroastrisme: ['gayumars', 'aveugles', 'etoiles'],
  mesopotamie: ['mari', 'arche', 'gayumars'],
  general: ['voyageur', 'philosophe', 'horizon', 'moine', 'etoiles', 'ambassadeurs', 'aveugles', 'vanite'],
};

/** Dans chaque religion, les œuvres qui vont avec un sujet (codes des sujets : A1 le mal, A2 Dieu caché, A3 logique, A4 sciences, A5 Ancien Testament, A6 Jésus…). */
const ACCORDS: Record<string, Record<string, string>> = {
  christianisme: { A1: 'samaritain prodigue desert', A2: 'mains burnand emmaus', A3: 'roublev nicee disputa', A4: 'mains samaritain', A5: 'scribe jerome arche', A6: 'verite burnand scribe nicee desert', A7: 'samaritain prodigue cecile', A8: 'disputa nicee emmaus', A9: 'burnand jerome mains', A10: 'verite desert scribe', A11: 'verite disputa mains' },
  judaisme: { A1: 'jeremie kippour', A2: 'kippour belz', A4: 'haggadah sarajevo', A5: 'sarajevo temple haggadah kippour', A6: 'kippour sarajevo', A7: 'kippour belz', A8: 'haggadah kippour', A9: 'temple kippour sarajevo', A10: 'sarajevo kippour', A11: 'kippour belz' },
  islam: { A2: 'oiseaux derviches', A4: 'elephant dodo', A6: 'theologien sughrat', A7: 'theologien ecrivain', A8: 'sughrat oiseaux emir2', A9: 'elephant theologien', A11: 'theologien oiseaux' },
  hindouisme: { A1: 'arjuna gita', A2: 'saraswati shankara', A3: 'shankara', A8: 'oeuf_dor saraswati', A11: 'shankara gita' },
  bouddhisme: { A2: 'aveugles vinaigre', A3: 'kakis', A4: 'avadana', A7: 'munis kakis', A8: 'kakis munis', A9: 'munis', A10: 'munis avadana', A11: 'aveugles' },
};

/** Pour chaque argument, les tableaux qui parlent le mieux de son sujet. Choisis en lisant chaque titre et chaque texte simple. */
const SUJETS: Record<string, string> = Object.fromEntries(`
O-001 job kippour|O-002 echecs|O-003 vanite montee|O-004 aieul medecin|O-005 mai icare|O-006 job samaritain|O-007 lievre vague|O-008 voyageur job|O-009 lievre dodo|O-010 dodo vague
O-011 vague icare|O-012 medecin samaritain|O-013 jeremie mai|O-014 jeremie kippour|O-015 temple moine|O-016 icare job|O-017 job glaneuses|O-018 arjuna job|O-019 vanite medecin|O-020 philosophe raison
O-021 samaritain arjuna|O-022 prodigue aieul|O-023 colere prodigue|O-024 belsazar colere|O-025 raison ani|O-026 moine voyageur|O-027 ambassadeurs belz|O-028 aveugles voyageur|O-029 moine voyageur|O-030 moine mains
O-031 horizon etoiles|O-032 aveugles vinaigre|O-033 vinaigre averroes|O-034 mari ani|O-035 mari ani|O-036 aveugles munis|O-037 derviches kippour|O-038 raison anatomie|O-039 narcisse haggadah|O-040 aieul prodigue
O-041 glaneuses abbaye|O-042 ani belsazar|O-043 anatomie derviches|O-044 anatomie orrery|O-045 derviches raison|O-046 mains kippour|O-047 samaritain medecin|O-048 mains cartes|O-049 philosophe ecole_athenes|O-050 glaneuses abbaye
O-051 melencolia philosophe|O-052 philosophe ani|O-053 melencolia socrate|O-054 pacioli melencolia|O-055 echecs belsazar|O-056 echecs philosophe|O-057 melencolia horizon|O-058 melencolia pacioli|O-059 echecs cartes|O-060 averroes melencolia
O-061 menines munis|O-062 menines desert|O-063 danse_temps astronome|O-064 danse_temps etoiles|O-065 mains moine|O-066 philosophe kakis|O-067 echecs etoiles|O-068 saraswati etoiles|O-069 dodo philosophe|O-070 roublev nicee
O-071 desert verite|O-072 anatomie shankara|O-073 philosophe horizon|O-074 prodigue ani|O-075 cosmos melencolia|O-076 orrery astronome|O-077 horizon orrery|O-078 etoiles cosmos|O-079 oeuf_dor munis|O-080 astronome etoiles
O-081 balance etoiles|O-082 etoiles cosmos|O-083 vague etoiles|O-084 lievre dodo|O-085 anatomie lievre|O-086 dodo vague|O-087 cartes lievre|O-088 vague orrery|O-089 orrery cosmos|O-090 anatomie vanite
O-091 anatomie echecs|O-092 cartes etoiles|O-093 orrery josue|O-094 mains medecin|O-095 orrery lievre|O-096 etoiles haggadah|O-097 aieul anatomie|O-098 elephant menines|O-099 balance etoiles|O-100 temeraire etoiles
O-101 mer_rouge kippour|O-102 mer_rouge sarajevo|O-103 josue temple|O-104 temple scribe|O-105 sarajevo scribe|O-106 arche haggadah|O-107 arche mari|O-108 sarajevo babel|O-109 babel haggadah|O-110 aieul danse_temps
O-111 scribe belz|O-112 scribe sarajevo|O-113 mari kippour|O-114 belsazar scribe|O-115 vague belsazar|O-116 scribe kippour|O-117 scribe sarajevo|O-118 vague haggadah|O-119 scribe temple|O-120 mai isaac
O-121 negrier sarajevo|O-122 ani mai|O-123 isaac jeremie|O-124 josue cosmos|O-125 lievre cosmos|O-126 verite scribe|O-127 ani desert|O-128 scribe verite|O-129 scribe temple|O-130 scribe kippour
O-131 scribe jerome|O-132 burnand scribe|O-133 scribe desert|O-134 aieul scribe|O-135 scribe istanbul_nasuh|O-136 mai icare|O-137 colere icare|O-138 scribe jerome|O-139 scribe jerome|O-140 ecrivain scribe
O-141 colere desert|O-142 nicee scribe|O-143 roublev nicee|O-144 nicee scribe|O-145 burnand raison|O-146 burnand cartes|O-147 averroes verite|O-148 socrate burnand|O-149 roublev haggadah|O-150 desert prodigue
O-151 cosmos philosophe|O-152 voyageur balance|O-153 balance astronome|O-154 kakis averroes|O-155 orrery balance|O-156 babel philosophe|O-157 oeuf_dor aieul|O-158 voyageur aveugles|O-159 averroes vinaigre|O-160 cartes aveugles
O-161 isaac socrate|O-162 samaritain socrate|O-163 ani prodigue|O-164 samaritain narcisse|O-165 isaac socrate|O-166 mai temple|O-167 mai temple|O-168 galilee cosmos|O-169 astronome horizon|O-170 negrier samaritain
O-171 abbaye jeremie|O-172 allegorie cecile|O-173 prodigue narcisse|O-174 abbaye temeraire|O-175 voyageur vanite|O-176 samaritain lievre|O-177 arche aieul|O-178 desert samaritain|O-179 kippour verite|O-180 sarajevo ecrivain
O-181 munis medecin|O-182 echecs avadana|O-183 kakis etoiles|O-184 scribe narcisse|O-185 oeuf_dor vague|O-186 vague foret|O-187 medecin scribe|O-188 philosophe echecs|O-189 prodigue ani|O-190 danse_temps temeraire
P-001 philosophe horizon|P-002 melencolia philosophe|P-003 melencolia pacioli|P-004 averroes elephant|P-005 temeraire etoiles|P-006 cecile balance|P-007 cosmos orrery|P-008 averroes oiseaux|P-009 danse_temps sughrat|P-010 etoiles oeuf_dor
P-011 socrate kippour|P-012 raison lievre|P-013 menines anatomie|P-014 pacioli cosmos|P-015 ecole_athenes pacioli|P-016 cecile etoiles|P-017 oiseaux voyageur|P-018 derviches burnand|P-019 mains emir2|P-020 aveugles gayumars
P-021 cartes vanite|P-022 balance astronome|P-023 narcisse philosophe|P-024 menines shankara|P-025 pacioli melencolia|P-026 etoiles oeuf_dor|P-027 cosmos orrery|P-028 danse_temps cosmos|P-029 lievre cartes|P-030 anatomie lievre
P-031 dodo vague|P-032 menines orrery|P-033 burnand desert|P-034 burnand emmaus|P-035 socrate burnand|P-036 cartes burnand|P-037 scribe desert|P-038 belsazar temple|P-039 cartes scribe|P-040 haggadah pacioli
P-041 burnand narcisse|P-042 roublev orrery|P-043 etoiles josue|P-044 guadalupe allegorie|P-045 medecin mains|P-046 montee anatomie|P-047 scribe jerome|P-048 temple kippour|P-049 theologien orrery|P-050 mains medecin
P-051 temeraire etoiles|P-052 danse_temps horizon|P-053 horizon etoiles|P-054 haggadah philosophe|P-055 guadalupe aveugles|P-056 verite desert|P-057 mer_rouge kippour|P-058 orrery belz|P-059 shankara menines|P-060 arjuna avadana
P-061 arjuna job|P-062 kakis moine|P-063 theologien ecrivain|P-064 narcisse haggadah|P-065 ani job
O-197 etoiles nicee|O-198 mai negrier|O-199 galilee cosmos|O-200 mari sarajevo|O-201 balance pacioli|O-202 theologien orrery|O-203 theologien etoiles|O-204 ecrivain sughrat|O-205 gita arjuna|O-206 glaneuses balance
O-221 oeuf_dor lievre|O-222 lievre horizon|O-223 anatomie orrery|O-224 anatomie melencolia|O-225 narcisse aieul|O-226 allegorie aieul
P-072 astronome etoiles|P-073 dodo socrate|P-074 astronome orrery|P-075 mai temple|P-076 arche mari|P-077 pacioli theologien|P-078 horizon theologien|P-079 etoiles theologien|P-080 saraswati ambassadeurs|P-081 orrery oeuf_dor
O-209 colere balance|O-210 aieul colere|O-211 gayumars vague|O-212 oeuf_dor elephant|O-213 shankara gita|O-214 theologien sughrat|O-215 vague pacioli|O-216 theologien ecrivain|O-217 sarajevo scribe|O-218 anatomie menines
O-227 ecrivain istanbul_nasuh|O-228 pacioli balance|O-229 dodo lievre|O-230 mer_rouge sarajevo|P-084 orrery oiseaux|P-085 lievre shankara|P-086 horizon cosmos|P-087 cosmos temeraire|P-088 etoiles philosophe|P-089 voyageur horizon
P-090 menines anatomie|P-091 burnand scribe|P-092 theologien emir2|P-093 avadana narcisse|P-096 burnand verite|P-097 theologien ecrivain|P-098 sarajevo scribe|P-099 scribe jerome|P-100 kippour medecin|P-101 mer_rouge haggadah
P-102 danse_temps echecs|P-103 verite samaritain|P-104 belz aieul|P-105 avadana medecin
O-239 ecrivain emir2|O-240 scribe theologien|O-241 scribe voyageur|O-242 mer_rouge balance|O-243 sarajevo kippour|O-244 aveugles cosmos|O-245 averroes theologien|O-246 tortues philosophe|O-247 nicee babel|O-248 menines ambassadeurs
P-108 avadana anatomie|P-109 temeraire lievre|P-110 istanbul_nasuh astronome|P-111 sughrat ecrivain|P-112 cartes istanbul_nasuh|P-113 vague theologien|P-114 mai mains|P-115 aieul narcisse|P-116 vanite voyageur|P-117 gita ambassadeurs
O-251 vinaigre etoiles|O-252 colere vague|O-253 temeraire aveugles|O-254 oeuf_dor samaritain|O-255 socrate josue|O-256 averroes philosophe|O-257 dodo sarajevo|O-258 cartes negrier
P-120 danse_temps etoiles|P-121 cosmos sughrat|P-122 vinaigre moine|P-123 montee horizon|P-124 derviches etoiles|P-125 shankara saraswati|P-126 mains horizon|P-127 menines astronome
O-263 echecs narcisse|O-264 ani anatomie|O-265 mari scribe|O-266 ani temple|O-267 oeuf_dor orrery|O-268 istanbul_nasuh horizon|O-269 oiseaux ecrivain|O-270 raison medecin
P-132 vanite horizon|P-133 aveugles socrate|P-134 ecrivain sughrat|P-135 medecin burnand|P-136 scribe burnand|P-137 anatomie moine|P-138 arjuna etoiles|P-139 munis vanite
O-275 anatomie burnand|O-276 glaneuses scribe|O-277 pacioli temple|O-278 ani haggadah|O-279 lievre burnand|O-280 temple jerome|O-281 anatomie astronome|O-282 istanbul_nasuh colere|O-283 glaneuses cartes|O-284 mai raison
P-144 scribe pacioli|P-145 pacioli lievre|P-146 vague orrery|P-147 balance medecin|P-148 dodo horizon|P-149 scribe abbaye|P-150 vanite abbaye|P-151 balance voyageur|P-152 etoiles guadalupe|P-153 mains medecin|P-154 ecrivain pacioli|P-155 orrery horizon
O-287 cartes cosmos|O-288 mai horizon|O-289 sughrat averroes|O-290 averroes danse_temps|O-291 mains aieul|O-292 voyageur moine|O-293 echecs cartes|O-294 theologien elephant
P-156 orrery astronome|P-157 balance icare|P-158 shankara narcisse|P-159 balance gita|P-160 aieul vinaigre|P-161 sughrat icare|P-162 samaritain medecin|P-163 verite scribe
O-299 philosophe balance|O-300 kakis vague|O-301 babel etoiles|O-302 jerome scribe|O-303 gita moine|O-304 sarajevo scribe|O-305 ani ecrivain|O-306 nicee theologien|O-307 narcisse arjuna|O-308 cosmos babel
P-168 philosophe oeuf_dor|P-169 orrery cartes|P-170 aieul burnand|P-171 lievre sarajevo|P-172 shankara etoiles|P-173 gayumars anatomie|P-174 montee vanite|P-175 josue astronome|P-176 aieul oeuf_dor
O-311 scribe gayumars|O-312 aieul echecs|O-313 mai samaritain|O-314 orrery icare|O-315 burnand jeremie
P-180 echecs pacioli|P-181 aieul belz|P-182 menines anatomie|P-183 jeremie mer_rouge|P-184 balance gita
P-192 mer_rouge vague|P-193 dodo lievre|P-194 avadana etoiles|P-195 scribe ecrivain|P-196 aveugles babel|P-197 gita medecin|P-198 oiseaux aieul|P-199 samaritain mains|P-200 verite josue
O-323 ecrivain nicee|O-324 avadana narcisse|O-325 cosmos munis|O-326 horizon burnand|O-327 scribe philosophe|O-328 shankara voyageur|O-329 philosophe socrate|O-330 ambassadeurs vanite|O-331 scribe raison|O-332 burnand haggadah`.trim().split(/[|\n]/).map((l) => { const [id, ...n] = l.split(' '); return [id, n.join(' ')]; }));

/** Nombre stable tiré d'un identifiant : deux pages voisines ne montrent pas les mêmes tableaux. */
const rang = (id: string) => [...id].reduce((n, c) => (n * 31 + c.charCodeAt(0)) >>> 0, 7);

/**
 * Tableaux d'une page : d'abord son sujet, puis une œuvre de chaque religion dont elle parle.
 * Le premier tableau d'une page sur une religion précise vient de cette religion, s'il existe pour ce sujet.
 */
export function tableauxPour(id: string, religions: readonly string[], n: number, domaine = ''): Tableau[] {
  const permis = (t: Tableau | undefined): t is Tableau => !!t && (!t.figure || !religions.includes('islam') || religions.includes('christianisme') || religions.includes('judaisme'));
  const sujet = (SUJETS[id] ?? '').split(' ').filter(Boolean), r = rang(id);
  const connues = religions.filter((x) => RELIGIONS[x] && x !== 'general');
  const pools = connues.map((x) => RELIGIONS[x]), accordes = connues.map((x) => ACCORDS[x]?.[domaine]?.split(' ') ?? RELIGIONS[x]);
  // Une œuvre par religion : la première qui n'est pas déjà choisie pour le sujet.
  const desReligions = accordes.flatMap((p, i) => p.map((_, k) => p[(r + i + k) % p.length]).find((x) => !sujet.includes(x)) ?? []);
  // Une page dont le sujet n'a pas d'œuvre choisie (texte ancien, débat) ne montre que ses religions.
  const reste = (pools.length ? pools : [RELIGIONS.general]).flatMap((p) => p.map((_, i) => p[(r + i + 1) % p.length]));
  // Les deux tableaux du sujet, avec celui de la religion entre les deux : on le voit même quand il n'y en a que deux.
  const dejaLa = sujet.some((s) => pools.some((p) => p.includes(s)));
  const ordre = dejaLa || !pools.length ? [...sujet, ...desReligions, ...reste] : [...sujet.slice(0, 1), ...desReligions, ...sujet.slice(1), ...reste];
  return [...new Set(ordre)].map((x) => TABLEAUX.get(x)).filter(permis).slice(0, n);
}

/** Religion des équipes du débat. */
export const RELIGION_EQUIPE: Record<string, string> = { JU: 'judaisme', CH: 'christianisme', IS: 'islam', HI: 'hindouisme' };
const GROUPES: Record<string, readonly string[]> = { hebreu: ['judaisme'], grec: ['christianisme'], arabe: ['islam'], sanskrit: ['hindouisme'], avestique: ['zoroastrisme'], pali: ['bouddhisme'], sumerien: ['mesopotamie'], henoch: ['judaisme', 'christianisme'] };
/** Religion d'un groupe de textes anciens. */
export const religionsDuGroupe = (g: string): readonly string[] => GROUPES[g] ?? ['general'];
const MOTS: [RegExp, string][] = [[/chr[ée]t|cathol|jésus/i, 'christianisme'], [/juda|juif|juiv|hébr/i, 'judaisme'], [/islam|musulm|coran/i, 'islam'], [/hindou/i, 'hindouisme'], [/bouddh/i, 'bouddhisme']];
/** Religions nommées dans un texte libre. */
export const religionsDuTexte = (t: string): string[] => MOTS.filter(([r]) => r.test(t)).map(([, x]) => x);
