/**
 * Ce que le site doit montrer : la copie de src/generated prise au moment de la construction (tests/.tmp/contenu).
 * Un import fait pendant les tests ne change donc pas ce qui est attendu.
 */
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import type { Affirmation, Argument, Passage, Texte } from '../../src/lib/types.ts';

const copie = join(import.meta.dirname, '..', '.tmp', 'contenu');
export const DOSSIER = existsSync(copie) ? copie : join(import.meta.dirname, '..', '..', 'src', 'generated');
const lire = <T>(nom: string): T => JSON.parse(readFileSync(join(DOSSIER, `${nom}.json`), 'utf8'));
export const ARGUMENTS = lire<Argument[]>('arguments');
export const TEXTES = lire<Texte[]>('textes');
export const PASSAGES = lire<Passage[]>('passages');
export const DEBAT = lire<{ arguments: { id: string }[] }>('debat').arguments;
export const AFFIRMATIONS = lire<Affirmation[]>('affirmations');

const choisir = (f: (a: Argument) => unknown) => ARGUMENTS.find(f)?.id;
const uniques = (l: (string | undefined)[]) => [...new Set(l.filter((x): x is string => !!x))];

/** Un argument de chaque sorte : camp, verdict, avancement, deuxième version, tentative, entendu en vidéo, passage lié. */
export const EXEMPLES = uniques([
  choisir(a => a.camp === 'contre'), choisir(a => a.camp === 'pour'),
  ...(['refute', 'affaibli', 'ouvert', 'tient', 'litige', 'attente'] as const).map(v => choisir(a => a.verdict === v)),
  ...(['verification', 'examen', 'revoir'] as const).map(v => choisir(a => a.avancement === v)),
  choisir(a => a.versions.length > 1), choisir(a => a.tentatives.length), choisir(a => a.entendu.length), choisir(a => a.passages.length),
]);
export const FACE = `/face-a-face?a=${ARGUMENTS.find(a => a.camp === 'contre')!.id}&b=${ARGUMENTS.find(a => a.camp === 'pour')!.id}`;

/** Pages fixes de lecture. `/hasard` est à part : elle renvoie vers un argument. */
export const PAGES_FIXES = [
  '/', '/arguments', '/avancement', '/textes', '/origines', '/debat', '/statistiques', '/methode', '/lexique', '/charte',
  '/confidentialite', '/contact', '/face-a-face', FACE, '/parcours', '/favoris', '/plan', '/images', '/mentions',
];
/** Un passage par langue, plus un passage dont le texte d'origine n'est pas publiable. */
export const EXEMPLES_PASSAGES = [...new Map(PASSAGES.map(p => [p.langue.split(/[ ,(]/)[0], p.id])).values(), PASSAGES.find(p => p.texte === null)!.id].filter((x, i, l) => l.indexOf(x) === i);
/** Un exemplaire de chaque type de page. */
export const PAGES = [
  ...PAGES_FIXES, ...EXEMPLES.map(id => `/arguments/${id}`), ...EXEMPLES_PASSAGES.map(i => `/textes/${i}`), ...AFFIRMATIONS.slice(0, 4).map(a => `/origines/${a.id}`), ...DEBAT.slice(0, 2).map(a => `/debat/${a.id}`),
];
/** Pages des visiteurs, sans jeton. */
export const PAGES_VISITEURS = ['/proposer', '/admin/connexion'];
