/**
 * Langues et versions du site. Une adresse par version : /arguments (français complet), /simple/arguments (français simple),
 * /en/arguments (anglais), /en/simple/arguments (anglais, version simple). Pas de cookie : l'hébergeur peut garder chaque page.
 *
 * Ajouter une langue : une ligne ici, puis data/langues/<code>/. Voir docs/Langues.md.
 */
export interface Langue {
  /** Première partie de l'adresse, et nom du dossier dans data/langues. */
  code: string;
  /** Nom de la langue dans cette langue. */
  nom: string;
  /** Nom français, pour les consignes et les messages. */
  francais: string;
  /** Valeur de l'attribut lang. */
  html: string;
  dir: 'ltr' | 'rtl';
  /** Réglage des dates et des nombres. */
  intl: string;
  /** Noms des mois, quand le navigateur et le serveur ne connaissent pas la langue. */
  mois?: readonly string[];
  /** Traduite, mais pas montrée : trop peu relue. Retirer cette marque suffit à la publier. */
  attente?: true;
}

/** Les onze langues les plus parlées (Ethnologue 2025), l'allemand, puis celles demandées pour leur lien avec les textes étudiés. */
export const TOUTES: readonly Langue[] = [
  { code: 'fr', nom: 'Français', francais: 'français', html: 'fr', dir: 'ltr', intl: 'fr-FR' },
  { code: 'en', nom: 'English', francais: 'anglais', html: 'en', dir: 'ltr', intl: 'en-GB' },
  { code: 'es', nom: 'Español', francais: 'espagnol', html: 'es', dir: 'ltr', intl: 'es' },
  { code: 'pt', nom: 'Português', francais: 'portugais', html: 'pt', dir: 'ltr', intl: 'pt-BR' },
  { code: 'de', nom: 'Deutsch', francais: 'allemand', html: 'de', dir: 'ltr', intl: 'de' },
  { code: 'ru', nom: 'Русский', francais: 'russe', html: 'ru', dir: 'ltr', intl: 'ru' },
  { code: 'zh', nom: '简体中文', francais: 'chinois simplifié', html: 'zh-Hans', dir: 'ltr', intl: 'zh-Hans' },
  { code: 'hi', nom: 'हिन्दी', francais: 'hindi', html: 'hi', dir: 'ltr', intl: 'hi-u-nu-latn' },
  { code: 'bn', nom: 'বাংলা', francais: 'bengali', html: 'bn', dir: 'ltr', intl: 'bn-u-nu-latn' },
  { code: 'id', nom: 'Bahasa Indonesia', francais: 'indonésien', html: 'id', dir: 'ltr', intl: 'id' },
  { code: 'ar', attente: true, nom: 'العربية', francais: 'arabe', html: 'ar', dir: 'rtl', intl: 'ar-u-nu-latn' },
  { code: 'ur', attente: true, nom: 'اردو', francais: 'ourdou', html: 'ur', dir: 'rtl', intl: 'ur-u-nu-latn' },
  { code: 'tr', nom: 'Türkçe', francais: 'turc', html: 'tr', dir: 'ltr', intl: 'tr' },
  { code: 'el', attente: true, nom: 'Ελληνικά', francais: 'grec', html: 'el', dir: 'ltr', intl: 'el' },
  { code: 'he', nom: 'עברית', francais: 'hébreu', html: 'he', dir: 'rtl', intl: 'he' },
  { code: 'la', attente: true, nom: 'Latina', francais: 'latin', html: 'la', dir: 'ltr', intl: 'fr-FR', mois: 'Ianuarii Februarii Martii Aprilis Maii Iunii Iulii Augusti Septembris Octobris Novembris Decembris'.split(' ') },
  // L'araméen écrit encore employé (Églises, écoles) est le syriaque classique.
  { code: 'syc', attente: true, nom: 'ܐܪܡܝܐ', francais: 'araméen (syriaque)', html: 'syc', dir: 'rtl', intl: 'en-GB', mois: 'ܟܢܘܢ ܐܚܪܝ,ܫܒܛ,ܐܕܪ,ܢܝܣܢ,ܐܝܪ,ܚܙܝܪܢ,ܬܡܘܙ,ܐܒ,ܐܝܠܘܠ,ܬܫܪܝܢ ܩܕܝܡ,ܬܫܪܝܢ ܐܚܪܝ,ܟܢܘܢ ܩܕܝܡ'.split(',') },
];
/** Les langues que le site montre. */
export const LANGUES: readonly Langue[] = TOUTES.filter(l => !l.attente);
export const FRANCAIS = LANGUES[0];

/** Fausse langue des contrôles : la page étrangère, avec ses textes français d'origine. Ouverte seulement si LANGUES_TEST=1. */
export const TEST: Langue = { ...FRANCAIS, code: 'x-source', nom: 'Source' };

export interface Version {
  langue: Langue;
  simple: boolean;
  /** Début des adresses de cette version : '', '/simple', '/ar', '/ar/simple'. */
  prefixe: string;
  /** Adresse demandée, sans son début. */
  chemin: string;
  /** Vrai si la page montre d'abord les textes simples : version simple, ou autre langue que le français. */
  bref: boolean;
}

export const prefixeDe = (code: string, simple: boolean): string => `${code === 'fr' ? '' : `/${code}`}${simple ? '/simple' : ''}`;

/** « /ar/simple/arguments » : arabe, version simple, page « /arguments ». */
export function lireVersion(pathname: string, test = false): Version {
  const m = /^\/([a-z]{2,3}|x-source)(?=\/|$)/.exec(pathname);
  const langue = m && m[1] !== 'fr' ? (LANGUES.find(l => l.code === m[1]) ?? (test && m[1] === TEST.code ? TEST : undefined)) : undefined;
  let reste = langue ? pathname.slice(m![0].length) : pathname;
  const simple = /^\/simple(?=\/|$)/.test(reste);
  if (simple) reste = reste.slice('/simple'.length);
  const l = langue ?? FRANCAIS;
  return { langue: l, simple, prefixe: prefixeDe(l.code, simple), chemin: reste || '/', bref: simple || l.code !== 'fr' };
}

/** Version de la page en cours. Une page rendue sans passer par le middleware est en français complet. */
export const version = (locals: App.Locals): Version => locals.version ?? { langue: FRANCAIS, simple: false, prefixe: '', chemin: '/', bref: false };

/** Pages et fichiers sans version : administration, liens privés, données pour les machines, images. */
export const SANS_VERSION = /^\/(admin|suivi|confirmer|desinscription|api|oeuvres|_astro)(\/|$)|\.[a-z\d]{2,5}$/;
