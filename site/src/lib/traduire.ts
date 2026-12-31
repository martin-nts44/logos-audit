/**
 * Remplace les textes français d'une page HTML par leur version dans une autre langue, ou par des mots plus simples.
 *
 * Les pages sont écrites une seule fois, en français. Chaque phrase affichée sert de clé dans data/langues/<code>/interface.json.
 * Rien n'est à faire dans les pages pour qu'un nouveau texte soit traduit, et un texte oublié se voit : `manque` le signale,
 * et les tests échouent. Aucune dépendance : sert aussi aux scripts et aux tests.
 *
 *  - Une phrase coupée par un lien garde ses repères : « Lire <1>la charte</1> ».
 *  - Les nombres et les dates sont remplacés par {0}, {1}… : une clé reste bonne quand un compte change.
 *  - Une zone `data-brut` ou écrite dans une autre langue (attribut lang) n'est jamais touchée.
 */
export interface Reglages {
  dico: ReadonlyMap<string, string>;
  /** Pour écrire les dates et les nombres. */
  intl: string;
  mois?: readonly string[];
  /** Début des adresses de cette version, ajouté aux liens internes. */
  prefixe: string;
  /** Adresses qui n'ont pas de version. */
  sansVersion: RegExp;
  /** Appelé pour chaque texte français absent du dictionnaire. */
  manque?: (cle: string, exemple: string) => void;
}

const ENTITES: Record<string, string> = { amp: '&', lt: '<', gt: '>', quot: '"', apos: "'", nbsp: '\u00a0' };
export const decoder = (t: string): string =>
  t.replace(/&(?:#x([\da-f]+)|#(\d+)|([a-z]+));/gi, (tout, hexa, deci, nom) => hexa ? String.fromCodePoint(parseInt(hexa, 16)) : deci ? String.fromCodePoint(Number(deci)) : ENTITES[nom.toLowerCase()] ?? tout);
const ECHAPPE: Record<string, string> = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&#34;' };
export const encoder = (t: string): string => t.replace(/[&<>"]/g, c => ECHAPPE[c]);

/** Même texte aux espaces et à l'apostrophe près : la typographie peut changer sans perdre la traduction. */
export const cle = (t: string): string => t.normalize('NFC').replace(/[\s\u00a0\u202f\u2009]+/g, ' ').replace(/’/g, "'").trim();

const MOIS = ['janvier', 'février', 'mars', 'avril', 'mai', 'juin', 'juillet', 'août', 'septembre', 'octobre', 'novembre', 'décembre'];
const VARIABLE = new RegExp(`(?<jour>\\d{1,2})(?:er)? (?<mois>${MOIS.join('|')}) (?<an>\\d{4})|\\d+(?: \\d{3})*(?:,\\d+)?`, 'g');

/** Remplace dates et nombres par {0}, {1}… et garde leurs valeurs. Les repères <1> sont laissés. */
export function gabarit(texte: string): { modele: string; valeurs: { date?: Date; texte: string }[] } {
  const valeurs: { date?: Date; texte: string }[] = [];
  const modele = texte.split(/(<\/?\d+\/?>)/).map((bout, i) => i % 2 ? bout : bout.replace(VARIABLE, (m, ...a) => {
    const g = a.at(-1) as { jour?: string; mois?: string; an?: string };
    valeurs.push({ texte: m, ...(g.mois ? { date: new Date(Date.UTC(Number(g.an), MOIS.indexOf(g.mois), Number(g.jour), 12)) } : {}) });
    return `{${valeurs.length - 1}}`;
  })).join('');
  return { modele, valeurs };
}

function valeur(v: { date?: Date; texte: string }, intl: string, mois?: readonly string[]): string {
  if (v.date && mois) return `${v.date.getUTCDate()} ${mois[v.date.getUTCMonth()]} ${v.date.getUTCFullYear()}`;
  if (v.date) return v.date.toLocaleDateString(intl, { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' });
  // Une année ou un numéro reste tel quel ; « 3 840 » et « 0,5 » suivent l'usage de la langue.
  return /[ ,]/.test(v.texte) ? new Intl.NumberFormat(intl).format(Number(v.texte.replace(/ /g, '').replace(',', '.'))) : v.texte;
}

/** Un numéro (O-012), un nombre ou un signe seul n'a pas besoin de traduction. */
export const aTraduire = (t: string): boolean => /\p{L}/u.test(t.replace(/<\/?\d+\/?>/g, '').replace(/\{\d+\}/g, '').replace(/\b(?:[OP]|L|F|S|JU|CH|IS|HI|Q)-(?:\d+|(?:JU|CH|IS|HI)-(?:JU|CH|IS|HI))\b/g, ''));

/** Traduction d'un texte entier, ou undefined. */
export function trouver(texte: string, r: Pick<Reglages, 'dico' | 'intl' | 'mois'>): string | undefined {
  const k = cle(texte);
  const exact = r.dico.get(k);
  if (exact !== undefined) return exact;
  const g = gabarit(k);
  if (!g.valeurs.length) return undefined;
  return r.dico.get(g.modele)?.replace(/\{(\d+)\}/g, (m, i) => g.valeurs[Number(i)] ? valeur(g.valeurs[Number(i)], r.intl, r.mois) : m);
}

const VIDES = new Set('area base br col embed hr img input link meta source track wbr'.split(' '));
const DANS_LA_LIGNE = new Set('a abbr b bdi br cite code em i q small span strong sub sup time u'.split(' '));
const JETON = /<!--[\s\S]*?-->|<!doctype[^>]*>|<(script|style|textarea)\b(?:"[^"]*"|'[^']*'|[^'">])*>[\s\S]*?<\/\1\s*>|<(\/?)([a-z][\w:-]*)((?:"[^"]*"|'[^']*'|[^'">])*)>/gi;
const ATTRIBUTS = /(\s)(alt|title|aria-label|placeholder|label|data-ajouter|data-retirer|content|href|action)=("[^"]*"|'[^']*')/gi;
const METAS = /\b(?:name|property)="(?:description|og:title|og:description|og:image:alt)"/;
const NOM_DU_SITE = ' | logos-audit';
const FRANCAIS = /^fr/;
/** Listes de verdicts comptés : leur contenu change à chaque nouveau jugement. */
const VERDICT = '(?:réfuté|affaibli|ouvert|tient|juges en désaccord|en attente)';
const COMPTES = new RegExp(`^(?:(.+?) : )?(${VERDICT} \\d+(?:, ${VERDICT} \\d+)*)$`, 'iu');
const PART = new RegExp(`^(${VERDICT}) : (\\d+) sur (\\d+)$`, 'iu');
const LEGENDE = /^(Voir en grand) : (.+)$/;

type Piece = { genre: 'texte'; brut: string } | { genre: 'ouvre' | 'ferme'; nom: string; sortie: string } | { genre: 'opaque'; sortie: string };

export function traduireHtml(html: string, r: Reglages): string {
  let sortie = '', fin = 0, opaque = '';
  let ligne: Piece[] = [];
  const pile: { nom: string; muet: boolean; opaque: boolean }[] = [];
  const muet = () => pile.at(-1)?.muet ?? false;

  let silence = false;
  const traduire = (texte: string): string | undefined => {
    if (!aTraduire(cle(texte))) return undefined;

    const suffixe = texte.endsWith(NOM_DU_SITE) ? NOM_DU_SITE : '';
    const base = suffixe ? texte.slice(0, -suffixe.length) : texte;
    const t = trouver(base, r) ?? composer(base);
    if (t === undefined && !silence) r.manque?.(gabarit(cle(base)).modele, cle(base));
    return t === undefined ? undefined : t + suffixe;
  };
  /** « Le mal : réfuté 3, ouvert 7 » et « Voir en grand : Forêt » : chaque partie a déjà sa traduction. */
  const composer = (texte: string): string | undefined => {
    const k = cle(texte), partie = (p: string) => traduire(p) ?? p, comptes = COMPTES.exec(k), legende = LEGENDE.exec(k), part = PART.exec(k);
    if (part) return `${partie(part[1])}: ${part[2]}/${part[3]}`;
    if (legende) return `${partie(legende[1])}: ${partie(legende[2])}`;
    if (!comptes) return undefined;
    const liste = comptes[2].split(', ').map(p => { const m = /^(.+) (\d+)$/.exec(p)!; return `${partie(m[1].charAt(0).toUpperCase() + m[1].slice(1))} ${m[2]}`; }).join(' · ');
    return comptes[1] ? `${partie(comptes[1])}: ${liste}` : liste;
  };
  const adresse = (u: string): string => /^\/(?!\/)/.test(u) && !r.sansVersion.test(u.split(/[?#]/)[0]) ? (r.prefixe + u).replace(/^(\/.+)\/(?=[?#]|$)/, '$1') : u;
  const attributs = (nom: string, brut: string, traduit: boolean): string => brut.replace(ATTRIBUTS, (tout, espace, attribut, cite) => {
    const a = attribut.toLowerCase(), v = decoder(cite.slice(1, -1));
    if (a === 'href' || a === 'action') {
      const libre = (nom === 'a' && a === 'href' && !/\shreflang=/i.test(brut)) || (nom === 'form' && a === 'action' && !/method="post"/i.test(brut));
      return libre ? `${espace}${attribut}="${encoder(adresse(v))}"` : tout;
    }
    if (!traduit || !v.trim() || (a === 'content' && !(nom === 'meta' && METAS.test(brut)))) return tout;
    const t = traduire(v);
    return t === undefined ? tout : `${espace}${attribut}="${encoder(t)}"`;
  });

  const texteSeul = (brut: string): string => {
    // « Vise : » et « : Jugé » : les deux-points restent en dehors de la clé.
    const m = /^((?:\s|&nbsp;)*(?::\s+)?)([\s\S]*?)([\s\u00a0\u202f]*:?\s*)$/.exec(brut)!;
    if (!m[2]) return brut;
    const t = traduire(decoder(m[2]));
    if (t === undefined) return brut;
    // Le français met une espace avant les deux-points, les autres langues non.
    return m[1] + encoder(t) + (FRANCAIS.test(r.intl) && !r.mois ? m[3] : m[3].replace(/^[\s\u00a0\u202f]+:/, ':'));
  };
  const lettres = (p: Piece) => p.genre === 'texte' && /\p{L}/u.test(decoder(p.brut));

  /** Écrit une suite de textes et de balises de ligne. */
  const vider = () => {
    if (!ligne.length) return;
    const suite = ligne;
    ligne = [];
    // Morceaux de premier niveau : un texte, ou une balise avec tout ce qu'elle contient.
    const unites: Piece[][] = [];
    let niveau = 0, entier = true;
    for (const p of suite) {
      if (niveau === 0) unites.push([p]); else unites.at(-1)!.push(p);
      if (p.genre === 'ouvre' && !VIDES.has(p.nom)) niveau++;
      // Une image dans un lien coupe la suite en deux : la fin du lien arrive alors sans son début.
      else if (p.genre === 'ferme') { if (niveau) niveau--; else entier = false; }
    }
    if (niveau) entier = false;
    const utile = (u: Piece[]) => u.some(p => p.genre === 'opaque' || lettres(p));
    let de = 0, a = unites.length;
    while (de < a && !utile(unites[de])) de++;
    while (a > de && !utile(unites[a - 1])) a--;
    const un = (pieces: Piece[]) => pieces.map(p => p.genre === 'texte' ? texteSeul(p.brut) : p.sortie).join('');
    const milieu = unites.slice(de, a);
    const melange = entier && milieu.length > 1 && milieu.some(u => u[0].genre === 'texte' && lettres(u[0])) && milieu.some(u => u[0].genre !== 'texte');
    sortie += un(unites.slice(0, de).flat());
    sortie += melange ? phrase(milieu.flat(), un) : un(milieu.flat());
    sortie += un(unites.slice(a).flat());
  };

  /** Une phrase avec des liens ou des mots en gras : traduite d'un bloc, pour que l'ordre des mots puisse changer. */
  const phrase = (pieces: Piece[], un: (p: Piece[]) => string): string => {
    const balises: { ouvre: string; ferme: string }[] = [], ouvertes: number[] = [];
    let texte = '';
    for (const p of pieces) {
      if (p.genre === 'texte') texte += decoder(p.brut).replace(/</g, '‹');
      else if (p.genre === 'opaque' || (p.genre === 'ouvre' && VIDES.has(p.nom))) { balises.push({ ouvre: p.sortie, ferme: '' }); texte += `<${balises.length}/>`; }
      else if (p.genre === 'ouvre') { balises.push({ ouvre: p.sortie, ferme: `</${p.nom}>` }); ouvertes.push(balises.length); texte += `<${balises.length}>`; }
      else texte += `</${ouvertes.pop()}>`;
    }
    const avant = /^\s*/.exec(texte)![0], apres = /\s*$/.exec(texte)![0];
    if (!aTraduire(cle(texte))) return un(pieces);
    const t = trouver(texte, r);
    if (t === undefined) {
      const k = cle(texte);
      if (!silence) r.manque?.(gabarit(k).modele, k);
      silence = true;
      const seuls = un(pieces);
      silence = false;
      return seuls;
    }
    return avant + t.split(/(<\/?\d+\/?>)/).map((bout, i) => {
      if (i % 2 === 0) return encoder(bout);
      const b = balises[Number(/\d+/.exec(bout)![0]) - 1];
      return !b ? '' : bout.startsWith('</') ? b.ferme : bout.endsWith('/>') ? b.ouvre + b.ferme : b.ouvre;
    }).join('') + apres;
  };

  const ajouterTexte = (brut: string) => {
    if (!brut) return;
    if (pile.some(p => p.opaque)) opaque += brut;
    else if (muet()) { vider(); sortie += brut; }
    else ligne.push({ genre: 'texte', brut });
  };

  for (const m of html.matchAll(JETON)) {
    ajouterTexte(html.slice(fin, m.index));
    fin = m.index + m[0].length;
    const nom = m[3]?.toLowerCase();
    if (!nom) { vider(); sortie += m[0]; continue; }
    const enOpaque = pile.some(p => p.opaque);
    if (m[2]) {
      const haut = pile.pop();
      if (enOpaque) {
        opaque += m[0];
        if (!pile.some(p => p.opaque)) { ligne.push({ genre: 'opaque', sortie: opaque }); opaque = ''; }
      } else if (haut?.muet && !muet()) { vider(); sortie += m[0]; }
      else if (muet()) sortie += m[0];
      else if (DANS_LA_LIGNE.has(nom)) ligne.push({ genre: 'ferme', nom, sortie: m[0] });
      else { vider(); sortie += m[0]; }
      continue;
    }
    const brut = m[4] ?? '', vide = VIDES.has(nom) || brut.trimEnd().endsWith('/');
    const etrangere = /\sdata-brut(?=[\s=>/]|$)/.test(brut) || (nom !== 'html' && /\slang="(?!fr")[^"]*"/i.test(brut));
    const dejaMuet = muet(), ici = `<${m[3]}${attributs(nom, brut, !dejaMuet && !etrangere)}>`;
    const ligneSimple = DANS_LA_LIGNE.has(nom);
    if (enOpaque) { opaque += ici; if (!vide) pile.push({ nom, muet: true, opaque: false }); }
    else if (dejaMuet) { sortie += ici; if (!vide) pile.push({ nom, muet: true, opaque: false }); }
    else if (etrangere && ligneSimple && !vide) { opaque = ici; pile.push({ nom, muet: true, opaque: true }); }
    else if (ligneSimple) { ligne.push({ genre: 'ouvre', nom, sortie: ici }); if (!vide) pile.push({ nom, muet: false, opaque: false }); }
    else { vider(); sortie += ici; if (!vide) pile.push({ nom, muet: etrangere, opaque: false }); }
  }
  ajouterTexte(html.slice(fin));
  vider();
  return sortie;
}
