/** Lecture et contrôle de data/langues : textes simples, traductions, et ce qui leur manque. */
import { createHash } from 'node:crypto';
import { existsSync, readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { LANGUES, TOUTES } from '../../src/lib/langues.ts';

export const racine = resolve(process.env.LOGOS_RACINE ?? fileURLToPath(new URL('../../../', import.meta.url)));
export const SIMPLE = 'fr-simple';
/** Versions qui ont un dossier dans data/langues : le français simple, puis chaque langue. */
const codes = liste => [SIMPLE, ...liste.filter(l => l.code !== 'fr').map(l => l.code)];
/** Tout ce qui se traduit, et ce que le site montre (les langues en attente de relecture n'y sont pas). */
export const VERSIONS = codes(TOUTES), PUBLIEES = codes(LANGUES);
const CHAMPS = ['t', 'a', 'r', 'q'];

export const fichier = (code, nom) => resolve(racine, 'data/langues', code, `${nom}.json`);
export const lire = (code, nom) => existsSync(fichier(code, nom)) ? JSON.parse(readFileSync(fichier(code, nom), 'utf8')) : {};
export const empreinte = v => createHash('sha256').update(JSON.stringify(v)).digest('hex').slice(0, 10);
export const empreinteBref = x => empreinte(CHAMPS.map(c => x[c] ?? ''));

/** Pour chaque fiche du site : les textes français complets dont dépend la version simple. */
export function originaux({ arguments: args, affirmations, debat, passages }) {
  const m = new Map();
  for (const a of args) m.set(a.id, { titre: a.titre, cible: a.cible, argument: a.courante.argument, reponse: a.courante.reponse, replique: a.courante.replique });
  for (const f of affirmations) m.set(f.id, { titre: f.affirmation, resume: f.resume, etabli: f.etabli, non_etabli: f.non_etabli });
  for (const x of debat.arguments) m.set(x.id, { titre: x.titre, these: x.these, attaque: x.attaque?.texte, defense: x.defense?.texte });
  for (const q of debat.questions) m.set(q.id, { titre: q.titre, question: q.texte, reponse: q.reponse?.texte });
  for (const p of passages) m.set(p.id, { titre: p.reference, effet: p.effet });
  return m;
}

/**
 * Textes d'une version encore justes. Une fiche dont l'original a changé depuis est laissée de côté :
 * le site montre alors le texte français à jour, plutôt qu'un résumé devenu faux.
 */
export function contenuAJour(code, sources) {
  const simple = lire(SIMPLE, 'contenu'), langue = code === SIMPLE ? simple : lire(code, 'contenu');
  const bon = {}, perimes = [], absents = [];
  for (const [id, source] of sources) {
    const s = simple[id], x = langue[id];
    if (!x) { absents.push(id); continue; }
    const juste = s?.e === empreinte(source) && (code === SIMPLE || x.e === empreinteBref(s));
    if (!juste) { perimes.push(id); continue; }
    bon[id] = Object.fromEntries(CHAMPS.filter(c => x[c]).map(c => [c, x[c]]));
  }
  return { bon, perimes, absents };
}

/** Repères d'un texte de l'interface : <1>, </1>, <2/>, {0}. Une traduction doit garder les mêmes. */
export const reperes = t => (t.match(/<\/?\d+\/?>|\{\d+\}/g) ?? []).sort().join(' ');

/** Lettres attendues dans chaque langue. Le latin seul ne prouve rien : on cherche aussi les mots français restés là. */
const ECRITURES = { ru: 'Cyrillic', zh: 'Han', hi: 'Devanagari', bn: 'Bengali', ar: 'Arabic', ur: 'Arabic', el: 'Greek', he: 'Hebrew', syc: 'Syriac' };
const INVARIABLES = new Set(['logos', 'audit', 'vercel.com', 'youtube.com', 'npm']);
export function defaut(code, francais, texte) {
  if (typeof texte !== 'string' || !texte.trim()) return 'vide';
  if (reperes(francais) !== reperes(texte)) return `repères différents (${reperes(francais) || 'aucun'} → ${reperes(texte) || 'aucun'})`;
  const e = ECRITURES[code], mots = francais.match(/\p{Ll}{3,}/gu) ?? [];
  // Les noms propres (« EB Garamond, Ysabeau Office ») peuvent rester en lettres latines : on compte seulement le reste.
  const noms = new Set(francais.match(/\p{Lu}[\p{L}.]*/gu) ?? []);
  const reste = texte.replace(/[\p{Script=Latin}.]+/gu, m => noms.has(m) || INVARIABLES.has(m) ? '' : m);
  if (e && mots.length > 3) {
    const n = (texte.match(new RegExp(`\\p{Script=${e}}`, 'gu')) ?? []).length, latin = (reste.match(/\p{Script=Latin}/gu) ?? []).length;
    if (n < latin) return 'pas écrit dans la bonne écriture';
  }
  if (code !== SIMPLE && mots.length > 5 && texte === francais) return 'resté en français';
  if (/\u2014/.test(texte) && !/\u2014/.test(francais) && !['ru', 'zh'].includes(code)) return 'tiret long';
  return null;
}
