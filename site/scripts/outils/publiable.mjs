/**
 * Textes que l'on n'a pas le droit de publier (licence.publiable = "non" dans data/inventaire).
 *
 * Trois protections :
 *  1. chaque texte bloqué a une signature (nom du traducteur, adresse du fichier) ; sans signature, l'import s'arrête ;
 *  2. les champs qui viennent d'un texte bloqué sont vidés, et ce qui a été retiré est noté ;
 *  3. controler() relit tout ce qui a été écrit et refuse l'import si un extrait retiré s'y trouve encore.
 */

/** Comment reconnaître un texte bloqué dans les données. À compléter si l'inventaire marque un nouveau texte « non ». */
export const SIGNATURES = {
  'C-08': { nom: /hamidullah/i, adresses: [/fr\.hamidullah/i] },
  'C-14': { nom: null, adresses: [/sa_Rgveda-edAufrecht/i, /sa_(sAmaveda|atharvaveda|maitrAyaNI)/i] },
  'C-16': { nom: null, adresses: [/bhgce__u/i, /mbh\/ext\/bhg/i], libre: /Burnouf/ }, // la traduction de Burnouf est libre, le sanskrit non
};

/**
 * Mots ordinaires que la traduction bloquée partage avec les nôtres, faites depuis l'arabe et relus un par un le 2026-12-29.
 * Seule cette liste, exacte, est tolérée par controler(). Ne rien y ajouter sans avoir comparé les deux traductions.
 */
export const EXPRESSIONS_ORDINAIRES = [
  'à partir de rien', 'le jour des comptes', 'dans quelques années', 'des gens qui ne savent pas',
  'dans leur vie et dans leur mort', // L-044, traduction mot à mot
  'entre leurs mains et derrière eux', // L-037 : ce que la traduction bloquée a justement remplacé
  'dans chaque communauté un messager', // IS-03, traduction mot à mot
  'il est éternel', // O-213, trois mots de notre propre texte sur le Veda, sans rapport avec la traduction bloquée
];

/** Tous les endroits marqués « non », à n'importe quelle profondeur du fichier. */
export function marquesNon(valeur, chemin = '') {
  if (!valeur || typeof valeur !== 'object') return [];
  const ici = valeur.publiable === 'non' ? [chemin || '.'] : [];
  return [...ici, ...Object.entries(valeur).flatMap(([k, v]) => marquesNon(v, `${chemin}.${k}`))];
}

/** Liste des textes bloqués : { id, role, nom, adresses }. */
export function textesBloques(inventaire) {
  return inventaire.filter(t => marquesNon(t).length).map(t => {
    const s = SIGNATURES[t.id];
    if (!s) throw new Error(`${t.id} (${t.titre}) est marqué « non publiable », mais aucune signature ne permet de le reconnaître. Ajoutez-la dans site/scripts/outils/publiable.mjs.`);
    return { id: t.id, origine: t.role !== 'traduction', titre: t.titre, nom: s.nom, adresses: s.adresses, libre: s.libre };
  });
}

/** Ce texte cite-t-il, par son nom ou son adresse, un texte bloqué ? */
export const cite = (bloque, texte) => typeof texte === 'string'
  && ((bloque.nom?.test(texte) ?? false) || bloque.adresses.some(a => a.test(texte)) || new RegExp(`\\b${bloque.id}\\b`).test(texte));

/** Identifiants des sources du registre qui sont un texte bloqué. */
export function sourcesBloquees(sources, bloques) {
  const carte = new Map();
  for (const s of sources) for (const b of bloques) {
    if (b.libre?.test(s.reference)) continue;
    if (b.adresses.some(a => a.test(s.url ?? '')) || b.nom?.test(s.reference) || new RegExp(`\\(([^)]*\\s)?${b.id}\\)`).test(s.reference)) carte.set(s.id, b);
  }
  return carte;
}

/** Découpe en phrases sans couper dans une citation « … ». */
export function phrases(texte) {
  const sortie = [];
  let debut = 0, ouvert = 0;
  for (let i = 0; i < texte.length; i++) {
    const c = texte[i];
    if (c === '«') ouvert++;
    else if (c === '»') ouvert = Math.max(0, ouvert - 1);
    else if ('.!?'.includes(c) && !ouvert && (i + 1 === texte.length || /\s/.test(texte[i + 1])) && !/(^|\s)[A-ZÉ]$/.test(texte.slice(0, i))) {
      sortie.push(texte.slice(debut, i + 1).trim());
      debut = i + 1;
    }
  }
  const reste = texte.slice(debut).trim();
  return reste ? [...sortie, reste] : sortie;
}

/** Extraits entre guillemets d'un texte. */
export const extraits = texte => [...String(texte ?? '').matchAll(/«\s*([^«»]+?)\s*»/g)].map(m => m[1]);

const REFERENCES = new Set(['sources', 'autres_sources', 'reference', 'url', 'titre', 'edition', 'licence']);
const SANSKRIT = /[āīūṛṝḷṣṭḍṇṅśṃṁḥ\u0900-\u097f]/;

export class Filtre {
  constructor(bloques) {
    this.bloques = bloques;
    this.traductions = bloques.filter(b => b.nom);
    /** Extraits retirés : { ou, id, texte }. */
    this.retires = [];
  }
  noter(ou, b, texte) { this.retires.push({ ou, id: b.id, texte }); }

  /** Retire les phrases qui parlent d'une traduction bloquée. */
  prose(ou, texte) {
    const b = this.traductions.find(t => t.nom.test(texte ?? ''));
    if (!b) return texte;
    return phrases(texte).filter(p => !b.nom.test(p) || (this.noter(ou, b, p), false)).join(' ');
  }

  /** Applique prose() à toutes les chaînes d'un objet, sauf aux références (une référence n'est pas un extrait). */
  tout(ou, v) {
    if (typeof v === 'string') return this.prose(ou, v);
    if (Array.isArray(v)) return v.map((x, i) => this.tout(`${ou}[${x?.id ?? i}]`, x));
    if (v && typeof v === 'object') return Object.fromEntries(Object.entries(v).map(([k, x]) => [k, REFERENCES.has(k) ? x : this.tout(`${ou}.${k}`, x)]));
    return v;
  }

  /** Passage traduit : texte d'origine et comparaison retirés s'ils viennent d'un texte bloqué. */
  passage(p) {
    const retraits = [];
    const origine = this.bloques.find(b => b.origine && b.adresses.some(a => a.test(p.temoin?.acces ?? '')));
    let q = p;
    if (origine) {
      for (const k of ['texte', 'translitteration']) if (p[k]) this.noter(`${p.id}.${k}`, origine, p[k]);
      if (p.edition?.texte) this.noter(`${p.id}.edition.texte`, origine, p.edition.texte);
      q = { ...q, texte: null, translitteration: null, edition: q.edition && { ...q.edition, texte: undefined }, mots: [],
        variantes: (q.variantes ?? []).map(v => SANSKRIT.test(v.lecture) ? (this.noter(`${p.id}.variantes`, origine, v.lecture), { ...v, lecture: null }) : v) };
      retraits.push('Texte d’origine non affiché : le fichier lu n’a pas de licence de publication. La traduction est faite pour ce projet.');
    }
    const compare = q.comparaison && this.traductions.find(b => b.nom.test(`${q.comparaison.traduction} ${q.comparaison.note}`));
    if (compare) {
      // La note entière part : une phrase peut citer la traduction sans la nommer.
      this.noter(`${p.id}.comparaison.note`, compare, q.comparaison.note);
      q = { ...q, comparaison: { ...q.comparaison, note: null } };
      retraits.push('Détail de la comparaison non affiché : une des traductions comparées est protégée par le droit d’auteur.');
    }
    const { comparaison, ...reste } = q;
    return { ...this.tout(p.id, reste), comparaison, retraits };
  }

  /** Mot en langue d'origine du débat : original retiré si une de ses sources est un texte d'origine bloqué. */
  mot(ou, m, sources) {
    const b = m.sources.map(s => sources.get(s)).find(x => x?.origine);
    if (b) for (const k of ['original', 'translitteration']) this.noter(`${ou}.${k}`, b, m[k]);
    return { ...this.tout(ou, m), ...(b ? { original: null, translitteration: null } : {}) };
  }

  /** Source du registre : la référence reste, les extraits cités dans la note de contrôle partent. */
  source(s, sources) {
    const b = sources.get(s.id);
    if (!b || !/[«»]/.test(s.controle)) return s;
    this.noter(`${s.id}.controle`, b, s.controle);
    return { ...s, controle: s.controle.replace(/«[^«»]*»/g, '[extrait non affiché]') };
  }
}

/** Fiche d'inventaire d'un texte bloqué : décrite, mais sans aucune citation. */
export const sansCitation = v => typeof v === 'string' ? v.replace(/«[^«»]*»/g, '[extrait non affiché]')
  : Array.isArray(v) ? v.map(sansCitation) : v && typeof v === 'object' ? Object.fromEntries(Object.entries(v).map(([k, x]) => [k, REFERENCES.has(k) ? x : sansCitation(x)])) : v;

const net = t => t.normalize('NFC').replace(/[’ʼ]/g, "'").replace(/\s+/g, ' ').toLowerCase();

/** Toutes les chaînes d'un objet, avec leur chemin. */
export function* chaines(v, chemin = '') {
  if (typeof v === 'string') yield [chemin, v];
  else if (v && typeof v === 'object') for (const [k, x] of Object.entries(v)) yield* chaines(x, `${chemin}.${v[k]?.id ?? k}`);
}

/**
 * Preuve : relit les données à publier. Rend la liste des fuites (vide si tout va bien).
 *  - un texte d'origine retiré ne doit se retrouver nulle part ;
 *  - une citation de trois mots ou plus, retirée avec une traduction bloquée, non plus ;
 *  - le nom d'une traduction bloquée n'apparaît que dans une référence, jamais à côté d'une citation.
 */
export function controler(donnees, filtre, { autorises = [] } = {}) {
  const fuites = [];
  const permis = new Set(autorises.map(net));
  const interdits = new Set();
  for (const r of filtre.retires) {
    const b = filtre.bloques.find(x => x.id === r.id);
    if (b.origine) interdits.add(net(r.texte));
    else for (const e of extraits(r.texte)) if (e.split(/\s+/).length >= 3 && !permis.has(net(e))) interdits.add(net(e));
  }
  for (const [chemin, texte] of chaines(donnees)) {
    const t = net(texte);
    for (const i of interdits) if (t.includes(i)) fuites.push(`${chemin} contient un extrait retiré : « ${i.slice(0, 60)} »`);
    for (const b of filtre.traductions) if (b.nom.test(texte) && /«[^»]*»/.test(texte) && !/\.(reference|titre|edition|nom)$/.test(chemin)) fuites.push(`${chemin} cite ${b.titre} avec un extrait`);
  }
  return fuites;
}
