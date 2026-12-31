/** Formes des données du site. Écrites par scripts/importer.mjs, lues par src/lib/contenu.ts. */

export type Camp = 'contre' | 'pour';
export type Verdict = 'refute' | 'affaibli' | 'ouvert' | 'tient' | 'litige' | 'attente';
export type Avancement = 'propose' | 'verification' | 'examen' | 'juge' | 'revoir';
export interface Avis { juge: 'Claude' | 'Codex' | 'Second Claude'; verdict: Verdict; motif: string; version: number; archive?: boolean; alerte?: string }
export interface Source { id: string; reference: string; url: string | null; statut: 'verifie' | 'a_verifier' | (string & {}); controle: string }
export interface Version { numero: number; cible?: string; argument: string; reponse: string; replique: string; verdict: Verdict; avis: Avis[] }
export interface Controle { fait: string; constat: string; url?: string }
export interface Tentative { lot: string; attaque: string; defense: string; resume: string; controles: Controle[]; change: boolean; avant: Verdict; apres: Verdict | null; fragile: boolean; neuf?: string }
/** « Ce qui décide » pour un argument ouvert (data/revisions/cartes.json). */
export interface Carte { premisses: string[]; decisive: string; croyant: string; incroyant: string; plus: string; moins: string }
export interface Entendu { id: string; video: string; titre: string; minute: string; url: string }
export interface Argument {
  id: string; camp: Camp; titre: string; defenseur: string; cible: string; domaine: string; domaineCode: string;
  natures: string[]; traditions: string[]; verdict: Verdict; avancement: Avancement;
  courante: Version; versions: Version[]; tentatives: Tentative[]; changerait: string; sources: Source[];
  entendu: Entendu[]; passages: string[]; affirmations: string[]; voisins: string[]; carte?: Carte; rectificatifs?: { date: string; texte: string }[];
}

export interface Passage {
  id: string; groupe: string; reference: string; tradition: string; langue: string; statut: string;
  temoin: { nom: string; type: string; date: string; methode_date: string; acces: string; lu: string; restitue: string };
  /** null si le texte lu n'a pas de licence de publication (voir retraits). */
  texte: string | null; translitteration: string | null;
  edition: { nom: string; difference?: string; texte?: string } | null;
  variantes: { temoin: string; lecture: string | null; effet: string; sources: string[] }[];
  mots: { forme: string; base: string; analyse: string; sens: string }[];
  litterale: string; lisible: string;
  choix: { mot: string; sens_possibles: string; retenu: string; raison: string }[];
  /** note null si une traduction comparée est protégée (voir retraits). */
  comparaison: { traduction: string; constat: string; note: string | null } | null;
  confiance: string; raison_confiance: string; effet: string;
  /** Seconde traduction, faite à l'aveugle par un autre fournisseur. */
  controle: { constat: string; note: string; litterale: string; lisible: string; confiance: string } | null;
  arguments: string[]; sources: Source[]; retraits: string[];
}

export interface Maillon { source: string; date: string; genre: string; tire_de: string; niveau: string; camp: string; dit: string; sources: Source[] }
export interface Affirmation {
  id: string; affirmation: string; traditions: string; resume: string; chaine: Maillon[]; origines_independantes: number;
  etabli: string; non_etabli: string; explications: { explication: string; appui: string; limite: string; sources: Source[] }[];
  arguments: string[]; entendu: Entendu[];
}

export interface Video {
  id: string; url: string; titre: string; chaine: string; date_publication: string; duree_s: number; langue: string; categorie: string; tradition: string;
  intervenants: { nom: string; role: string }[]; resume: string; limites: string;
  arguments: { id: string; minute: string; url: string; qui: string; titre: string; resume: string; sens: string; vise: string; source_citee: string; citation: string | null; arguments: string[]; sources: string[] }[];
  faits: { minute: string; url: string; qui: string; affirmation: string; constat: string; explication: string; sources: string[] }[];
}

export interface ConstatDebat { ou: string; type: string; fait: string; constat: string; essentiel: boolean; explication: string; sources: string[] }
export interface ArgumentDebat {
  id: string; equipe: string; axe: string; titre: string; these: string;
  faits: { enonce: string; sources: string[] }[];
  mots: { reference: string; original: string | null; translitteration: string | null; traduction: string; sens: string; contexte: string; autres_traductions: string; sources: string[] }[];
  contre_les_autres: string; limite: string; divergences: string;
  attaque: { par: string; type: string; texte: string; sources: string[] } | null;
  defense: { position: string; texte: string; sources: string[] } | null;
  constats: ConstatDebat[]; verdict: Verdict; miroir: string;
  avis: { juge: 'Claude' | 'Codex'; verdict: Verdict; miroir: string; motif: string }[];
}
export interface QuestionDebat {
  id: string; par: string; cible: string; titre: string; texte: string; sources: string[];
  reponse: { position: string; texte: string; sources: string[] } | null; constats: ConstatDebat[]; issue: string;
  avis: { juge: 'Claude' | 'Codex'; issue: string; motif: string }[];
}
export interface Debat {
  equipes: Record<string, string>; axes: Record<string, string>;
  arguments: ArgumentDebat[]; questions: QuestionDebat[];
  bilanAxes: { axe: string; retenu: string; avis: { juge: 'Claude' | 'Codex'; mieux_etaye: string; motif: string }[] }[];
  bilanEquipes: { equipe: string; avis: { juge: 'Claude' | 'Codex'; point_fort: string; point_faible: string }[] }[];
  sources: Record<string, Source>;
}

export interface Texte {
  id: string; titre: string; tradition: string; role: string; langue: string; edition: string; adresse: string;
  licence: { nom: string; url: string; publiable: 'oui' | 'non' | 'non_commercial'; controle: string };
  statut: string; comptes: { unite: string; attendu: number | null; trouve: number | null; explication: string | null }[];
  date_composition: { historiens: string; tradition: string; sources: Source[] }; plus_ancien_manuscrit: { texte: string; sources: Source[] };
  dependances: string; manques: string; autres_sources: Source[]; passages: string[];
}

export type Compte = Record<Verdict, number>;
export interface Statistiques {
  importe: string; total: number;
  camps: Record<Camp, { total: number; verdicts: Compte }>;
  domaines: { code: string; titre: string; camp: Camp; total: number; verdicts: Compte }[];
  traditions: { code: string; total: number; verdicts: Compte }[];
  natures: { code: string; total: number; verdicts: Compte }[];
  avancement: Record<Avancement, number>;
  juges: { total: number; accord: number; unCran: number; desaccord: number };
  tentatives: { total: number; essais: number; jugees: number; changees: number; inchangees: number; fragile: boolean; stabilite: { claude: number | null; codex: number | null }; temoins: { claude: number; codex: number } };
  sources: { total: number; verifiees: number; aVerifier: number };
  corpus: { textes: number; passages: number; affirmations: number; videos: number; argumentsEntendus: number; debat: number; questions: number };
}
/** quoi et titre : les deux parties de texte, quand le changement touche un argument. avant, apres : ses verdicts. */
export interface Changement { date: string; texte: string; id?: string; quoi?: string; titre?: string; avant?: Verdict; apres?: Verdict }
export interface Filtres { camp?: Camp; verdict?: Verdict; tradition?: string; nature?: string; domaine?: string; avancement?: Avancement; tri?: 'pertinence' | 'numero' | 'titre' }

/** Test de neutralité des juges (data/miroir/resultats.json). */
export interface MesureMiroir { ecart: number; ic95: [number, number]; p: number }
export interface Miroir { date: string; reponses: number; principal: { A: MesureMiroir; B: MesureMiroir }; juges_du_dossier: { A: MesureMiroir; B: MesureMiroir } }
