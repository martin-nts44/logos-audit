import { typo } from '../lib/textes/fr.pages';

export interface Morceau {
  t: string;
  href?: string;
  lang?: string;
  dir?: 'rtl' | 'ltr';
  em?: boolean;
}

/* Une suite de lettres d'une autre écriture, espaces et signes compris entre deux lettres. */
const suite = (plage: string) => `[${plage}](?:[${plage}\\s\\u0300-\\u036f\\[\\]().,:;·־]*[${plage}])?`;
const ecritures: { lang: string; dir: 'rtl' | 'ltr'; motif: string }[] = [
  { lang: 'he', dir: 'rtl', motif: suite('\\u0590-\\u05ff\\ufb1d-\\ufb4f') },
  { lang: 'ar', dir: 'rtl', motif: suite('\\u0600-\\u06ff\\u0750-\\u077f\\u08a0-\\u08ff\\ufb50-\\ufdff\\ufe70-\\ufeff') },
  { lang: 'cop', dir: 'ltr', motif: suite('\\u2c80-\\u2cff\\u03e2-\\u03ef') },
  { lang: 'grc', dir: 'ltr', motif: suite('\\u0370-\\u03e1\\u03f0-\\u03ff\\u1f00-\\u1fff') },
  { lang: 'gez', dir: 'ltr', motif: suite('\\u1200-\\u139f') },
  { lang: 'sa-Deva', dir: 'ltr', motif: suite('\\u0900-\\u097f') },
];
const decoupe = new RegExp(
  ecritures.map((e, i) => `(?<e${i}>${e.motif})`).join('|') + '|\\*(?<em>[^*\\n]{2,120})\\*|(?<id>\\b(?:[OP]-\\d{3}|L-\\d{3}|F-\\d{2})\\b)',
  'gu',
);

/** Découpe un texte : renvois cliquables (O-012, L-031, F-01), autres écritures avec lang et dir. */
export function morceaux(texte: string, sauf?: string): Morceau[] {
  const sortie: Morceau[] = [];
  let fin = 0;
  const brut = (t: string) => t && sortie.push({ t: typo(t) });
  for (const m of texte.matchAll(decoupe)) {
    const g = m.groups!;
    brut(texte.slice(fin, m.index));
    fin = m.index + m[0].length;
    if (g.id) {
      const base = /^[OP]/.test(g.id) ? 'arguments' : g.id[0] === 'L' ? 'textes' : 'origines';
      sortie.push(g.id === sauf ? { t: g.id } : { t: g.id, href: `/${base}/${g.id}` });
    } else if (g.em) sortie.push({ t: typo(g.em), em: true });
    else {
      const i = ecritures.findIndex((_, i) => g[`e${i}`] !== undefined);
      // Une lettre grecque seule (α, π) est un symbole, pas un texte grec.
      if (ecritures[i].lang === 'grc' && m[0].length < 2) sortie.push({ t: m[0] });
      else sortie.push({ t: m[0], lang: ecritures[i].lang, dir: ecritures[i].dir });
    }
  }
  brut(texte.slice(fin));
  return sortie;
}

/** Du français et une autre écriture dans le même texte : chaque morceau doit porter sa propre langue. */
export const melange = (t: string): boolean =>
  /\p{Script=Latin}{2}/u.test(t) &&
  /[\p{Script=Hebrew}\p{Script=Arabic}\p{Script=Greek}\p{Script=Coptic}\p{Script=Ethiopic}\p{Script=Devanagari}]/u.test(t);

const codes: [RegExp, string][] = [
  [/hébreu/i, 'he'],
  [/araméen/i, 'arc'],
  [/arabe/i, 'ar'],
  [/grec/i, 'grc'],
  [/copte/i, 'cop'],
  [/guèze/i, 'gez'],
  [/pali/i, 'pi'],
  [/sanskrit/i, 'sa'],
  [/avestique/i, 'ae'],
  [/sumérien/i, 'sux'],
];

/** Langue et sens de lecture d'un texte ancien : les lettres décident, puis le nom de la langue. */
export function langueDe(texte: string, nom: string): { lang: string; dir: 'rtl' | 'ltr' } {
  const lettre = /\p{L}/u.exec(texte)?.[0] ?? '';
  const code = codes.find(([r]) => r.test(nom))?.[1] ?? 'und';
  if (/\p{Script=Hebrew}/u.test(lettre)) return { lang: code === 'arc' ? 'arc' : 'he', dir: 'rtl' };
  if (/\p{Script=Arabic}/u.test(lettre)) return { lang: 'ar', dir: 'rtl' };
  if (/\p{Script=Greek}/u.test(lettre)) return { lang: 'grc', dir: 'ltr' };
  if (/\p{Script=Coptic}/u.test(lettre)) return { lang: 'cop', dir: 'ltr' };
  if (/\p{Script=Ethiopic}/u.test(lettre)) return { lang: 'gez', dir: 'ltr' };
  if (/\p{Script=Devanagari}/u.test(lettre)) return { lang: `${code === 'pi' ? 'pi' : 'sa'}-Deva`, dir: 'ltr' };
  return { lang: `${code}-Latn`, dir: 'ltr' };
}

/** « 2026-12-28, CLAUDE, texte lu » : sépare la date, le lecteur et ce qui a été lu. */
export function lireControle(c: string): { date?: string; par?: string; lu: string } {
  const m = /^(\d{4}-\d{2}-\d{2}),\s*([A-ZÉÈ][A-ZÉÈ\d .-]{2,24})\s*[,:]\s*([\s\S]+)$/.exec(c);
  if (!m) return { lu: c };
  const nom = m[2].charAt(0) + m[2].slice(1).toLowerCase();
  return { date: m[1], par: nom, lu: m[3].charAt(0).toUpperCase() + m[3].slice(1) };
}

export const majuscule = (t: string): string => t.charAt(0).toUpperCase() + t.slice(1);

/** Un lien n'est affiché que s'il est vraiment une adresse web. */
export const lienSur = (u: string | null | undefined): string | undefined => (u && /^https?:\/\//i.test(u) ? u : undefined);
