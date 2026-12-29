/** Recherche et ressemblance entre textes, sans service extérieur. Aucune dépendance : sert aussi à l'import. */

const VIDES = new Set(('a au aux avec ce ces cet cette ceux celui celle cela dans de des du elle elles en est et etait etre eu il ils je la le les leur leurs lui ma mais me meme mes moi mon ne nos notre nous on ou par pas plus pour qu que quel quelle quelles quels qui sa sans se ses si son sont sur ta te tes toi ton tu un une vos votre vous y ont fait faire comme tout tous toute toutes alors donc car dire dit peut deux aussi bien rien '
  + 'argument arguments existe exister existence dieu').split(' '));

/** Minuscules, sans accents ni ponctuation. */
export const normaliser = (t: string): string => t.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/œ/g, 'oe').replace(/æ/g, 'ae').replace(/[^a-z0-9]+/g, ' ').trim();

/** Racine grossière d'un mot français : retire les fins courantes. */
export function racine(mot: string): string {
  if (mot.length <= 4) return mot.replace(/s$/, '');
  const m = mot.replace(/(ements|ement|ations|ation|itions|ition|istes|iste|ismes|isme|ances|ance|ences|ence|iques|ique|euses|euse|eurs|eur|ives|ive|ables|able|ibles|ible|antes|ante|ants|ant|ees|ee|es|er|ez|ent|e|s|x)$/, '');
  return m.length >= 3 ? m : mot;
}

export const mots = (t: string): string[] => normaliser(t).split(' ').filter(m => m.length > 1 && !VIDES.has(m)).map(racine);

export interface Document { id: string; champs: { texte: string; poids: number }[] }
export interface Index { idf: Map<string, number>; docs: { id: string; vecteur: Map<string, number>; norme: number }[] }

function vecteur(champs: { texte: string; poids: number }[]): Map<string, number> {
  const v = new Map<string, number>();
  for (const { texte, poids } of champs) for (const m of mots(texte)) v.set(m, (v.get(m) ?? 0) + poids);
  return v;
}

function peser(v: Map<string, number>, idf: Map<string, number>): { vecteur: Map<string, number>; norme: number } {
  const w = new Map<string, number>();
  let n = 0;
  for (const [m, f] of v) {
    const p = (1 + Math.log(f)) * (idf.get(m) ?? 0);
    if (p > 0) { w.set(m, p); n += p * p; }
  }
  return { vecteur: w, norme: Math.sqrt(n) || 1 };
}

export function indexer(documents: Document[]): Index {
  const bruts = documents.map(d => ({ id: d.id, v: vecteur(d.champs) }));
  const df = new Map<string, number>();
  for (const { v } of bruts) for (const m of v.keys()) df.set(m, (df.get(m) ?? 0) + 1);
  const idf = new Map([...df].map(([m, n]) => [m, Math.log(1 + documents.length / n)]));
  return { idf, docs: bruts.map(({ id, v }) => ({ id, ...peser(v, idf) })) };
}

export interface Resultat { id: string; score: number }

/** Documents les plus proches d'un texte (cosinus), du plus proche au moins proche. */
export function ressemblances(index: Index, texte: string, n: number, sauf?: string): Resultat[] {
  const q = peser(vecteur([{ texte, poids: 1 }]), index.idf);
  if (!q.vecteur.size) return [];
  const sortie: Resultat[] = [];
  for (const d of index.docs) {
    if (d.id === sauf) continue;
    let s = 0;
    for (const [m, p] of q.vecteur) s += p * (d.vecteur.get(m) ?? 0);
    const score = s / (q.norme * d.norme);
    if (score > 0) sortie.push({ id: d.id, score });
  }
  return sortie.sort((a, b) => b.score - a.score || a.id.localeCompare(b.id)).slice(0, n);
}

/** Textes normalisés une seule fois : la recherche instantanée relit tous les arguments à chaque frappe. */
const prepares = new WeakMap<Document, { texte: string; poids: number }[]>();
function preparer(d: Document) {
  let p = prepares.get(d);
  if (!p) prepares.set(d, p = d.champs.map(c => ({ texte: ` ${normaliser(c.texte)} `, poids: c.poids })));
  return p;
}

/** Vrai si une seule faute de frappe sépare deux mots : lettre en trop, oubliée, changée, ou deux lettres inversées. */
export function presque(a: string, b: string): boolean {
  if (Math.abs(a.length - b.length) > 1) return false;
  let i = 0, j = a.length, k = b.length;
  while (i < j && i < k && a[i] === b[i]) i++;
  while (j > i && k > i && a[j - 1] === b[k - 1]) { j--; k--; }
  const [x, y] = [a.slice(i, j), b.slice(i, k)];
  return x.length + y.length <= 1 || (x.length === 1 && y.length === 1) || (x.length === 2 && y.length === 2 && x[0] === y[1] && x[1] === y[0]);
}

/** Second essai quand rien n'est trouvé : mots collés (« bigbang ») et fautes de frappe (« Big Bnag »). */
function chercherTolerant(documents: Document[], termes: string[]): Resultat[] {
  const colle = termes.join('');
  const sortie: Resultat[] = [];
  for (const d of documents) {
    const champs = preparer(d);
    let total = 0;
    if (colle.length >= 5) for (const c of champs) if (c.texte.replaceAll(' ', '').includes(colle)) total = Math.max(total, 2 * c.poids);
    if (!total) {
      for (const t of termes) {
        let meilleur = 0;
        for (const c of champs) if (c.texte.includes(` ${t}`) || (t.length >= 4 && c.texte.split(' ').some(m => m.length >= 4 && presque(t, m)))) meilleur = Math.max(meilleur, c.poids);
        if (!meilleur) { total = 0; break; }
        total += meilleur;
      }
    }
    if (total) sortie.push({ id: d.id, score: total });
  }
  return sortie.sort((a, b) => b.score - a.score || a.id.localeCompare(b.id));
}

/** Recherche : chaque mot tapé doit se trouver dans le document, en entier ou au début d'un mot. */
export function chercher(documents: Document[], texte: string): Resultat[] {
  const demandes = normaliser(texte).split(' ').filter(Boolean);
  const utiles = demandes.filter(m => !VIDES.has(m));
  const termes = utiles.length ? utiles : demandes;
  if (!termes.length) return documents.map(d => ({ id: d.id, score: 0 }));
  const sortie: Resultat[] = [];
  for (const d of documents) {
    let total = 0, complet = true;
    const champs = preparer(d);
    for (const t of termes) {
      const r = racine(t);
      let meilleur = 0;
      for (const c of champs) {
        const p = c.texte.includes(` ${t} `) ? 3 : c.texte.includes(` ${t}`) ? 2 : r.length > 2 && c.texte.includes(` ${r}`) ? 1 : 0;
        meilleur = Math.max(meilleur, p * c.poids);
      }
      if (!meilleur) { complet = false; break; }
      total += meilleur;
    }
    if (complet) sortie.push({ id: d.id, score: total });
  }
  if (!sortie.length) return chercherTolerant(documents, termes);
  return sortie.sort((a, b) => b.score - a.score || a.id.localeCompare(b.id));
}
