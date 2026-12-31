/**
 * Dictionnaire de chaque version : les phrases de l'interface (data/langues/<code>/interface.json) et les textes simples
 * des arguments, des origines, du débat et des passages (contenu.json). Écrits dans src/generated/langues par l'importeur.
 */
import { affirmations, debat, listerArguments, passages } from './contenu.ts';
import type { Version } from './langues.ts';
import { cle } from './traduire.ts';

/** Texte simple d'une fiche. t : titre ; a, r, q : argument, réponse, réplique (ou ce qui en tient lieu). */
export interface Bref { t: string; a: string; r?: string; q?: string }
export interface Dictionnaire { interface: Record<string, string>; contenu: Record<string, Bref> }

const fichiers = import.meta.glob<Dictionnaire>('../generated/langues/*.json', { import: 'default' });
const charges = new Map<string, Promise<Dictionnaire>>();
const lire = (code: string): Promise<Dictionnaire> => {
  let p = charges.get(code);
  if (!p) charges.set(code, p = fichiers[`../generated/langues/${code}.json`]?.() ?? Promise.resolve({ interface: {}, contenu: {} }));
  return p;
};

/** Titre complet, en français, de chaque fiche qui a un texte simple. */
let titres: Map<string, string> | undefined;
const titresComplets = () => titres ??= new Map<string, string>([
  ...listerArguments().map(a => [a.id, a.titre] as const), ...affirmations().map(f => [f.id, f.affirmation] as const),
  ...debat().arguments.map(a => [a.id, a.titre] as const), ...debat().questions.map(q => [q.id, q.titre] as const),
  ...passages().map(p => [p.id, p.reference] as const),
]);

const CHAMPS = ['t', 'a', 'r', 'q'] as const;
const prets = new Map<string, Promise<Map<string, string>>>();

/** Toutes les phrases françaises connues, avec leur texte dans cette version. */
export function dictionnaire(v: Version): Promise<Map<string, string>> {
  const nom = `${v.langue.code}/${v.simple}`;
  let p = prets.get(nom);
  if (!p) prets.set(nom, p = construire(v));
  return p;
}

async function construire(v: Version): Promise<Map<string, string>> {
  const simple = await lire('fr-simple'), d = new Map<string, string>(), francais = v.langue.code === 'fr';
  const langue = francais ? simple : await lire(v.langue.code);
  for (const [id, titre] of titresComplets()) {
    const x = langue.contenu[id], s = simple.contenu[id];
    if (!x || !s) continue;
    d.set(cle(titre), x.t);
    if (!francais) for (const c of CHAMPS) if (s[c] && x[c]) d.set(cle(s[c]), x[c]);
  }
  for (const [k, t] of Object.entries(langue.interface)) d.set(k, t);
  return d;
}

/** Texte simple français d'une fiche. Le traducteur le remplace ensuite, si la page est dans une autre langue. */
export const bref = async (id: string): Promise<Bref | undefined> => (await lire('fr-simple')).contenu[id];
/** Textes simples d'une langue, pour la recherche. */
export const contenuDe = async (v: Version): Promise<Record<string, Bref>> => (await lire(v.langue.code === 'fr' || v.langue.code === 'x-source' ? 'fr-simple' : v.langue.code)).contenu;
