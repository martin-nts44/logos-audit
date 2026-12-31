/** Recherche dans les textes d'une autre langue que le français. Les règles du français (racines, petits mots) n'y valent pas. */
import { filtrer, listerArguments, rechercher, type Argument, type Filtres } from './contenu.ts';
import { contenuDe } from './dictionnaires.ts';
import type { Version } from './langues.ts';

/** Minuscules, sans accents latins, grecs ou cyrilliques, sans points-voyelles arabes, hébreux ou syriaques. Les voyelles indiennes restent. */
export const normaliserTout = (t: string): string =>
  t.normalize('NFD').replace(/[\u0300-\u036f\u0591-\u05c7\u0610-\u061a\u0640\u064b-\u065f\u0670\u0730-\u074a]/g, '').normalize('NFC').toLowerCase()
    .replace(/[أإآٱ]/g, 'ا').replace(/ى/g, 'ي').replace(/ς/g, 'σ').replace(/ı/g, 'i').replace(/[^\p{L}\p{M}\p{N}]+/gu, ' ').trim();

/** Un numéro de fiche seul : « O-012 », « p 45 ». Cherché comme un mot, « 012 » ramènerait tous les textes qui citent 2012. */
const NUMERO = /^\s*[op][-\s]?\d{1,3}\s*$/i;

export async function rechercherDansLangue(v: Version, texte: string, f: Filtres): Promise<Argument[]> {
  if (NUMERO.test(texte)) return rechercher(texte, f);
  const contenu = await contenuDe(v), liste = listerArguments().filter(a => filtrer(a, f));
  const titre = (a: Argument) => contenu[a.id]?.t ?? a.titre;
  const parTitre = (l: Argument[]) => [...l].sort((a, b) => titre(a).localeCompare(titre(b), v.langue.intl));
  const termes = normaliserTout(texte.slice(0, 200)).split(' ').filter(Boolean);
  if (!termes.length) return f.tri === 'titre' ? parTitre(liste) : rechercher('', f);
  const notes = new Map<string, number>();
  for (const a of liste) {
    const x = contenu[a.id];
    if (!x) continue;
    const champs = [[x.t, 5], [x.a, 2], [`${x.r ?? ''} ${x.q ?? ''}`, 1]] as const;
    let total = 0;
    for (const t of termes) {
      let meilleur = 0;
      // Au milieu d'un mot aussi : l'arabe et l'hébreu collent l'article au nom, le chinois n'a pas d'espaces.
      for (const [c, poids] of champs) { const n = ` ${normaliserTout(c)} `; meilleur = Math.max(meilleur, n.includes(` ${t}`) ? 2 * poids : n.includes(t) ? poids : 0); }
      if (!meilleur) { total = 0; break; }
      total += meilleur;
    }
    if (total) notes.set(a.id, total);
  }
  // Un nom connu en français : la recherche française prend le relais.
  if (!notes.size) return rechercher(texte, f);
  const trouves = liste.filter(a => notes.has(a.id));
  return f.tri === 'titre' ? parTitre(trouves) : f.tri === 'numero' ? trouves.sort((a, b) => a.id.localeCompare(b.id)) : trouves.sort((a, b) => notes.get(b.id)! - notes.get(a.id)! || a.id.localeCompare(b.id));
}
