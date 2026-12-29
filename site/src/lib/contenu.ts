/**
 * Contenu du site, en mémoire. Écrit par scripts/importer.mjs à partir des fichiers du dépôt.
 * Rien ici ne vient des visiteurs, et aucun texte n'est écrit à la main.
 */
import { chercher, indexer, normaliser, ressemblances, type Document } from './recherche.ts';
import type { Affirmation, Argument, Changement, Debat, Filtres, Miroir, Passage, Source, Statistiques, Texte, Video } from './types.ts';

export type * from './types.ts';

// import.meta.glob plutôt que des imports directs : TypeScript n'a pas à analyser plusieurs mégaoctets de JSON.
const fichiers = import.meta.glob<unknown>('../generated/*.json', { eager: true, import: 'default' });
function lire<T>(nom: string): T {
  const v = fichiers[`../generated/${nom}.json`];
  if (v === undefined) throw new Error(`Contenu absent (src/generated/${nom}.json). Lancez « npm run importer », puis redémarrez.`);
  return v as T;
}

const lesArguments = lire<Argument[]>('arguments');
const parId = new Map(lesArguments.map(a => [a.id, a]));
const lesSources = new Map(lire<Source[]>('sources').map(s => [s.id, s]));
const meta = lire<{ importe: string; empreinte: string; commit: string | null; avertissements: string[] }>('meta');

const documents: Document[] = lesArguments.map(a => ({
  id: a.id,
  champs: [
    { texte: a.id, poids: 6 }, { texte: a.titre, poids: 5 }, { texte: a.cible, poids: 3 }, { texte: a.courante.argument, poids: 2 },
    { texte: `${a.courante.reponse} ${a.courante.replique} ${a.defenseur} ${a.domaine}`, poids: 1 },
  ],
}));
const index = indexer(lesArguments.map(a => ({ id: a.id, champs: [{ texte: a.titre, poids: 3 }, { texte: a.cible, poids: 2 }, { texte: a.courante.argument, poids: 1 }] })));

export const listerArguments = (): Argument[] => lesArguments;
/** Accepte « O-012 », « o-012 » ou « O012 ». */
export const trouverArgument = (id: string): Argument | undefined => parId.get(id) ?? parId.get(id.trim().toUpperCase().replace(/^([OP])-?(\d{3})$/, '$1-$2'));

/** Vrai si l'argument passe tous les filtres donnés. */
export function filtrer(a: Argument, f: Filtres = {}): boolean {
  return (!f.camp || a.camp === f.camp) && (!f.verdict || a.verdict === f.verdict) && (!f.avancement || a.avancement === f.avancement)
    && (!f.domaine || a.domaineCode === f.domaine) && (!f.nature || a.natures.includes(f.nature)) && (!f.tradition || a.traditions.includes(f.tradition));
}

/** Recherche dans le titre, la cible, l'argument, la réponse et la réplique. Sans texte : tous les arguments filtrés. */
export function rechercher(texte = '', filtres: Filtres = {}): Argument[] {
  const vide = !normaliser(texte);
  const liste = (vide ? lesArguments : chercher(documents, texte.slice(0, 200)).map(r => parId.get(r.id)!)).filter(a => filtrer(a, filtres));
  const tri = filtres.tri ?? (vide ? 'numero' : 'pertinence');
  if (tri === 'titre') return [...liste].sort((a, b) => a.titre.localeCompare(b.titre, 'fr'));
  if (tri === 'numero') return [...liste].sort((a, b) => a.id.localeCompare(b.id));
  return liste;
}

/** Arguments dont le sens est proche d'un texte libre, du plus proche au moins proche. */
export function prochesAvecScore(texte: string, n = 5): { argument: Argument; score: number }[] {
  return ressemblances(index, texte.slice(0, 5000), n).filter(r => r.score >= 0.08).map(r => ({ argument: parId.get(r.id)!, score: r.score }));
}
export const proches = (texte: string, n = 5): Argument[] => prochesAvecScore(texte, n).map(r => r.argument);

export const passages = (): Passage[] => lire<Passage[]>('passages');
export const affirmations = (): Affirmation[] => lire<Affirmation[]>('affirmations');
export const videos = (): Video[] => lire<Video[]>('videos');
export const debat = (): Debat => lire<Debat>('debat');
export const textes = (): Texte[] => lire<Texte[]>('textes');
export const sources = (): Map<string, Source> => lesSources;
export const statistiques = (): Statistiques => lire<Statistiques>('statistiques');
export const changements = (): Changement[] => lire<Changement[]>('changements');
/** Résultats de l'examen de mémoire, ou null tant qu'il n'a pas eu lieu. */
export const miroir = (): Miroir | null => lire<Miroir | null>('miroir');
export const progresMemoire = (): object | null => lire<object | null>('progres');
/** Date de l'import et empreinte du contenu (change dès qu'un argument change). */
export const versionContenu = () => ({ importe: meta.importe, empreinte: meta.empreinte, commit: meta.commit });
