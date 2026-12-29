/**
 * Les peintures du site. Toujours par deux : une œuvre du monde catholique, une œuvre du monde musulman sunnite.
 * Domaine public, œuvres telles quelles (cadrage seulement), jamais d'image faite par une IA. Fichiers écrits par scripts/oeuvres.mjs.
 * Légendes : seulement ce que disent le musée, Wikimedia Commons ou la notice citée dans `source`.
 */
export interface Oeuvre {
  fichier: string;
  /** Ce que l'on voit, pour qui ne voit pas l'image. */
  alt: string;
  titre: string;
  auteur: string;
  /** Une phrase pour la galerie. */
  note: string;
  source: string;
}
export type Paire = readonly [Oeuvre, Oeuvre];
const commons = (f: string) => `https://commons.wikimedia.org/wiki/File:${encodeURIComponent(f.replaceAll(' ', '_'))}`;

export const PAIRES = {
  arguments: [
    { fichier: 'ecole_athenes', titre: "L'École d'Athènes", auteur: 'Raphaël, Vatican, 1509-1511', alt: 'Sous de hautes voûtes, des philosophes discutent, lisent et écrivent sur les marches.', note: "Les philosophes de l'Antiquité, peints chez un pape. On y reconnaît d'habitude aussi Averroès, savant musulman.", source: 'https://en.wikipedia.org/wiki/The_School_of_Athens' },
    { fichier: 'emir2', titre: "Jeune émir à l'étude", auteur: 'Osman Hamdi Bey, 1878', alt: 'Un jeune homme en vert et turban blanc lit un grand livre, allongé sur un tapis.', note: "Un lecteur seul avec son livre. Le peintre a aussi fondé l'école des beaux-arts d'Istanbul.", source: commons('OSMAN HAMDY BEY TURKISH 1842-1910 THE SCHOLAR.jpg') },
  ],
  debuter: [
    { fichier: 'emmaus', titre: "Le Chemin d'Emmaüs", auteur: 'Robert Zünd, Suisse, 1877', alt: 'Trois hommes marchent de dos sur un chemin, sous de grands arbres.', note: "Deux disciples marchent avec un inconnu. Ils discutent avant de comprendre.", source: commons('Zünd Gang nach Emmaus 1877.jpg') },
    { fichier: 'foret', titre: 'Forêt', auteur: 'Şeker Ahmed Paşa, Empire ottoman, 1894', alt: 'Un chemin clair entre dans une forêt très verte.', note: "Un chemin qui entre dans le bois, sans dire où il mène.", source: commons('Ahmed-Forest.jpg') },
  ],
  textes: [
    { fichier: 'jerome', titre: 'Saint Jérôme écrivant', auteur: 'Le Caravage, Rome, vers 1605-1606', alt: 'Un vieil homme drapé de rouge travaille sur de grands livres ouverts, une plume à la main.', note: 'Un vieil homme, des livres, une plume. Tout le travail sur les textes est là.', source: 'https://en.wikipedia.org/wiki/Saint_Jerome_Writing' },
    { fichier: 'theologien', titre: 'Théologien musulman avec le Coran', auteur: 'Osman Hamdi Bey, 1902', alt: 'Un homme en jaune, turban blanc, réfléchit devant un Coran ouvert sur un pupitre.', note: 'Le même travail, le même silence : un homme lit et cherche à comprendre.', source: commons('Osman Hamdi Bey - Islamischer Theologe mit Koran - 3077 - Kunsthistorisches Museum.jpg') },
  ],
  origines: [
    { fichier: 'babel', titre: 'La Tour de Babel', auteur: "Pieter Bruegel l'Ancien, 1563", alt: 'Une tour immense, inachevée, couverte de minuscules ouvriers, au bord de la mer.', note: "Le récit de la Genèse où une humanité qui parlait une seule langue se disperse.", source: 'https://en.wikipedia.org/wiki/The_Tower_of_Babel_(Bruegel)' },
    { fichier: 'istanbul_nasuh', titre: "Vue d'Istanbul", auteur: 'Matrakçı Nasuh, 1537', alt: 'Istanbul vue du ciel, avec chaque maison, chaque mosquée et les bateaux entre les deux rives.', note: "Une ville dessinée maison par maison, par un savant ottoman qui était aussi géographe et historien.", source: commons('Matrakçı Nasuh - İstanbul.jpg') },
  ],
  debat: [
    { fichier: 'disputa', titre: 'La Dispute du saint sacrement', auteur: 'Raphaël, Vatican, 1509-1510', alt: "Autour d'un autel, des théologiens discutent avec des livres ; au-dessus d'eux, le ciel.", note: "« Dispute » voulait dire débat. Cette salle du Vatican servait de bibliothèque privée au pape.", source: 'https://en.wikipedia.org/wiki/Disputation_of_the_Holy_Sacrament' },
    { fichier: 'ibadat', titre: "Des jésuites à la cour d'Akbar", auteur: 'Peinture moghole', alt: "Dans une cour, un empereur écoute des savants assis en cercle ; deux prêtres en noir sont parmi eux.", note: "En Inde, l'empereur Akbar réunissait des savants de plusieurs religions, et même des athées, pour débattre.", source: 'https://en.wikipedia.org/wiki/Ibadat_Khana' },
  ],
  methode: [
    { fichier: 'balance', titre: 'La Femme à la balance', auteur: 'Johannes Vermeer, vers 1662-1664', alt: 'Dans une pièce sombre, une femme tient une petite balance devant une fenêtre.', note: 'Les plateaux de la balance sont vides : rien n’est encore pesé.', source: 'https://en.wikipedia.org/wiki/Woman_Holding_a_Balance' },
    { fichier: 'tortues', titre: 'Le Dresseur de tortues', auteur: 'Osman Hamdi Bey, 1906', alt: 'Un homme en longue robe rouge, une flûte dans le dos, regarde des tortues à ses pieds.', note: 'On y lit souvent une moquerie des réformes trop lentes. Nous y voyons aussi la patience.', source: 'https://en.wikipedia.org/wiki/The_Tortoise_Trainer' },
  ],
  chiffres: [
    { fichier: 'pacioli', titre: 'Portrait de Luca Pacioli', auteur: "Attribué à Jacopo de' Barbari, vers 1500", alt: 'Un moine mathématicien trace une figure de géométrie sur une ardoise.', note: 'Un mathématicien de la Renaissance, en habit de moine, devant une figure de géométrie.', source: 'https://en.wikipedia.org/wiki/Portrait_of_Luca_Pacioli' },
    { fichier: 'elephant', titre: "L'Horloge à l'éléphant", auteur: "D'après al-Jazari, copie de 1315", alt: 'Une horloge à eau montée sur un éléphant, avec des personnages, des serpents et un oiseau.', note: "Une horloge à eau inventée par l'ingénieur al-Jazari (1136-1206), dessinée dans son livre de machines.", source: 'https://en.wikipedia.org/wiki/Elephant_clock' },
  ],
  egalite: [
    { fichier: 'cecile', titre: 'Sainte Cécile', auteur: 'Artemisia Gentileschi, vers 1620', alt: 'Une femme en jaune joue du luth, les yeux levés.', note: "Peinte par une femme, à une époque où la peinture était un métier d'hommes.", source: 'https://en.wikipedia.org/wiki/Saint_Cecilia_(Artemisia_Gentileschi)' },
    { fichier: 'musiciennes', titre: 'Deux musiciennes', auteur: 'Osman Hamdi Bey, 1880', alt: "Dans un intérieur couvert de carreaux bleus, deux femmes jouent d'un luth à long manche et d'un tambourin.", note: 'Deux musiciennes au travail, dans un intérieur ottoman.', source: commons('Osman Hamdi Bey - Two Musician Girls - Google Art Project.jpg') },
  ],
  proposer: [
    { fichier: 'allegorie', titre: 'Autoportrait en allégorie de la Peinture', auteur: 'Artemisia Gentileschi, 1638-1639', alt: 'Une femme peint, le bras levé, le pinceau à la main.', note: "L'artiste se peint elle-même au travail.", source: 'https://en.wikipedia.org/wiki/Self-Portrait_as_the_Allegory_of_Painting' },
    { fichier: 'ecrivain', titre: "L'Écrivain public", auteur: 'Osman Hamdi Bey, 1910', alt: "À l'ombre d'une toile, deux femmes parlent à un homme assis qui écrit pour elles.", note: 'Il écrit pour les autres. Votre idée compte, même si vous ne savez pas comment la tourner.', source: commons('Osman Hamdi Bey - Arzuhalci , Public Scribe - Google Art Project.jpg') },
  ],
} as const satisfies Record<string, Paire>;

export type NomPaire = keyof typeof PAIRES;
/** Titre de chaque paire dans la galerie, et la page où elle se trouve. */
export const SALLES: { paire: NomPaire; nom: string; page: string }[] = [
  { paire: 'arguments', nom: 'Discuter', page: '/arguments' },
  { paire: 'debuter', nom: 'Se mettre en route', page: '/parcours' },
  { paire: 'textes', nom: 'Lire', page: '/textes' },
  { paire: 'origines', nom: "Remonter à l'origine", page: '/origines' },
  { paire: 'debat', nom: 'Débattre', page: '/debat' },
  { paire: 'methode', nom: 'Peser, avec patience', page: '/methode' },
  { paire: 'chiffres', nom: 'Mesurer', page: '/statistiques' },
  { paire: 'egalite', nom: 'Être égaux', page: '/charte' },
  { paire: 'proposer', nom: 'Écrire', page: '/proposer' },
];
