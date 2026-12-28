#!/usr/bin/env node
/**
 * Corpus T-10 : Coran arabe (C-06), Coran de Savary (C-07), Coran de Hamidullah (C-08), manuscrits de Qumrân (C-09).
 * Aucune dépendance. Règles : 01_Epistemologie_et_Limites/Corpus_Ecritures_et_Arguments.md
 *
 *   node _agents/scripts/corpus/coran_qumran.mjs telecharger [C-xx]
 *   node _agents/scripts/corpus/coran_qumran.mjs compter [C-xx]
 *
 * Les comptes sont faits sur les fichiers de data/raw/textes/C-xx/, jamais recopiés d'une page.
 */
import { createHash } from 'node:crypto';
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import { brut, noter, telecharger } from './commun.mjs';

const lire = (id, f) => readFileSync(resolve(brut(id), f), 'utf8');
const lireObjet = (id, f) => JSON.parse(lire(id, f));
const somme = t => t.reduce((a, b) => a + b, 0);
const mediane = t => [...t].sort((a, b) => a - b)[Math.floor(t.length / 2)];
const n3 = n => String(n).padStart(3, '0');
const SOURATES = Array.from({ length: 114 }, (_, i) => i + 1);

/** Un fichier de texte lisible, tiré des fichiers bruts par ce script. */
function deriver(id, fichier, lignes, origine) {
  mkdirSync(brut(id), { recursive: true });
  writeFileSync(resolve(brut(id), fichier), lignes.join('\n') + '\n');
  noter(id, fichier, origine);
}

// ---------------------------------------------------------------- C-06 et C-08 : fichiers de tanzil.net

const TANZIL = 'https://tanzil.net/pub/download/index.php?marks=true&sajdah=true&tatweel=true&agree=true';
const FICHIERS_06 = [
  ['quran-uthmani.xml', TANZIL + '&quranType=uthmani&outType=xml'],
  ['quran-uthmani.txt', TANZIL + '&quranType=uthmani&outType=txt-2'],
  ['quran-simple.xml', TANZIL + '&quranType=simple&outType=xml'],
  ['quran-simple-clean.txt', TANZIL + '&quranType=simple-clean&outType=txt-2'],
  ['quran-data.xml', 'https://tanzil.net/res/text/metadata/quran-data.xml'],
  ['licence.html', 'https://tanzil.net/docs/text_license'],
];
const FICHIERS_08 = [
  ['fr.hamidullah.xml', 'https://tanzil.net/trans/?transID=fr.hamidullah&type=xml'],
  ['fr.hamidullah.txt', 'https://tanzil.net/trans/?transID=fr.hamidullah&type=txt-2'],
  ['conditions.html', 'https://tanzil.net/trans/'],
];

/** Lignes « sourate|verset|texte » ; les lignes de notice commencent par #. */
function versets(id, fichier) {
  const v = new Map();
  for (const l of lire(id, fichier).split(/\r?\n/)) {
    const m = /^(\d+)\|(\d+)\|(.*)$/.exec(l);
    if (!m) continue;
    const cle = m[1] + ':' + m[2];
    if (v.has(cle)) throw new Error(`${id}/${fichier} : verset en double ${cle}`);
    v.set(cle, m[3].trim());
  }
  return v;
}

/** Balises <sura index> et <aya index text bismillah> du format XML de Tanzil. */
function versetsXml(id, fichier) {
  const v = new Map();
  const basmalas = [];
  let s = 0;
  for (const m of lire(id, fichier).matchAll(/<(sura|aya) ([^>]*)>/g)) {
    const a = Object.fromEntries([...m[2].matchAll(/(\w+)="([^"]*)"/g)].map(x => [x[1], x[2]]));
    if (m[1] === 'sura') { s = Number(a.index); continue; }
    v.set(s + ':' + a.index, (a.text ?? '').trim());
    if (a.bismillah) basmalas.push(s);
  }
  return { v, basmalas };
}

const parSourate = v => {
  const c = Array(115).fill(0);
  for (const cle of v.keys()) c[Number(cle.split(':')[0])]++;
  return c;
};

/** Sourates absentes, versets vides, trous dans la numérotation. */
function defauts(v) {
  const c = parSourate(v);
  const d = [];
  for (const s of SOURATES) {
    if (!c[s]) d.push('sourate absente ' + s);
    for (let i = 1; i <= c[s]; i++) if (!v.get(s + ':' + i)) d.push(`verset absent ou vide ${s}:${i}`);
  }
  return d;
}

/** Longueur d'un texte comparée à une autre langue, verset par verset : un verset coupé sort du lot. */
function rapports(a, b, facteur) {
  const r = [...a].filter(([k]) => b.get(k)).map(([k, t]) => [k, t.length / b.get(k).length]);
  const m = mediane(r.map(x => x[1]));
  return { mediane: m, courts: r.filter(x => x[1] < m / facteur), longs: r.filter(x => x[1] > m * facteur) };
}

function compter06() {
  const { v, basmalas } = versetsXml('C-06', 'quran-uthmani.xml');
  const c = parSourate(v);
  const meta = [...lire('C-06', 'quran-data.xml').matchAll(/<sura index="(\d+)" ayas="(\d+)"/g)].map(m => [Number(m[1]), Number(m[2])]);
  const autres = [['quran-uthmani.txt', versets('C-06', 'quran-uthmani.txt')], ['quran-simple.xml', versetsXml('C-06', 'quran-simple.xml').v],
    ['quran-simple-clean.txt', versets('C-06', 'quran-simple-clean.txt')]];
  const propre = autres[2][1];
  const basmala = propre.get('1:1');
  return {
    sourates: SOURATES.filter(s => c[s]).length,
    versets: v.size,
    defauts: defauts(v),
    ecarts_avec_metadonnees: meta.filter(([s, n]) => c[s] !== n),
    sourates_dans_metadonnees: meta.length,
    autres_fichiers: Object.fromEntries(autres.map(([f, w]) => [f, { versets: w.size, defauts: defauts(w).length,
      sourates_differentes: SOURATES.filter(s => parSourate(w)[s] !== c[s]).length }])),
    basmala: {
      verset_1_1: basmala,
      en_tete_hors_compte: basmalas.length,
      sourates_sans_en_tete: SOURATES.filter(s => !basmalas.includes(s)),
      dans_un_verset: [...propre].filter(([, t]) => t.includes(basmala)).map(([k]) => k).filter(k => !k.endsWith(':1') || k === '1:1'),
      collee_au_premier_verset_dans_le_txt: [...propre].filter(([k, t]) => k.endsWith(':1') && k !== '1:1' && t.startsWith(basmala)).length,
    },
    versets_nommant: Object.fromEntries(Object.entries({ Moïse: 'موسى', Abraham: 'إبراهيم', Noé: 'نوح', Marie: 'مريم', Jésus: 'عيسى' })
      .map(([nom, mot]) => [nom, [...propre.values()].filter(t => t.includes(mot)).length])),
    mots_texte_simple: somme([...versetsXml('C-06', 'quran-simple.xml').v.values()].map(t => t.split(/\s+/).filter(x => /\p{L}/u.test(x)).length)),
  };
}

/** Tournures propres à l'édition révisée à Médine (1990 et 2000), d'après GloQur, université de Fribourg, « Qur'an translation of the week #07 ». */
const REVISION = { '1:1': "Au nom d'Allah", '3:85': "autre que l'Islam, ne sera point agréé", '12:23': 'Zulikha', '95:1': "Par le figuier et l'olivier" };

function compter08() {
  const { v } = versetsXml('C-08', 'fr.hamidullah.xml');
  const txt = versets('C-08', 'fr.hamidullah.txt');
  const arabe = versetsXml('C-06', 'quran-simple.xml').v;
  const c = parSourate(v), a = parSourate(arabe);
  const r = rapports(v, arabe, 4);
  return {
    sourates: SOURATES.filter(s => c[s]).length,
    versets: v.size,
    defauts: defauts(v),
    versets_du_txt: txt.size,
    sourates_au_compte_different_de_C06: SOURATES.filter(s => c[s] !== a[s]).map(s => ({ sourate: s, 'C-06': a[s], 'C-08': c[s] })),
    longueur_francais_sur_arabe: { mediane: Number(r.mediane.toFixed(2)), tres_courts: r.courts.map(x => x[0]), tres_longs: r.longs.map(x => x[0]) },
    versets_avec_ajouts_entre_crochets_ou_parentheses: [...v.values()].filter(t => /[[(]/.test(t)).length,
    tournures_de_l_edition_revisee: Object.fromEntries(Object.entries(REVISION).map(([k, t]) => [k, v.get(k).includes(t)])),
    versets_avec_Allah: [...v.values()].filter(t => /\bAllah\b/.test(t)).length,
    versets_avec_Dieu: [...v.values()].filter(t => /\bDieu\b/.test(t)).length,
  };
}

// ---------------------------------------------------------------- C-07 : Savary, fr.wikisource.org

const API = 'https://fr.wikisource.org/w/api.php?format=json&formatversion=2&action=query&';
const LIVRE = v => `Livre:Le Coran - Traduction de Savary, volume ${v}, 1821.djvu`;
/** 10 requêtes par minute au plus pour un client sans adresse de contact (mediawiki.org, « Rate limits »). */
const LENT = { attente: 8000, essais: 6 };

async function telecharger07() {
  for (let i = 0; i < 114; i += 50) {
    const titres = SOURATES.slice(i, i + 50).map(s => 'Coran Savary/' + n3(s)).join('|');
    await telecharger('C-07', API + 'prop=revisions&rvprop=content%7Cids%7Ctimestamp&rvslots=main&titles=' + encodeURIComponent(titres), `sourates_${n3(i + 1)}.json`, LENT);
  }
  for (const vol of [1, 2]) {
    const liste = JSON.parse(await telecharger('C-07', API + 'list=proofreadpagesinindex&prppiiprop=ids%7Ctitle&prppiititle=' + encodeURIComponent(LIVRE(vol)), `liste_v${vol}.json`, LENT));
    const ids = liste.query.proofreadpagesinindex.map(p => p.pageid);
    for (let i = 0; i < ids.length; i += 50) {
      await telecharger('C-07', API + 'prop=revisions%7Cproofread&rvprop=content%7Cids%7Ctimestamp&rvslots=main&prlimit=50&pageids=' + ids.slice(i, i + 50).join('%7C'), `pages_v${vol}_${n3(i + 1)}.json`, LENT);
    }
  }
  await telecharger('C-07', API + 'meta=siteinfo&siprop=rightsinfo%7Cgeneral', 'licence_site.json', LENT);
  await telecharger('C-07', 'https://fr.wikisource.org/wiki/Coran_Savary', 'accueil.html', LENT);
  const lignes = ['# Le Coran, trad. Savary, éd. G. Dufour, 1821 ; relu par les contributeurs de fr.wikisource.org ; colonnes : sourate, paragraphe, texte',
    ...lireSavary().sourates.flatMap(s => s.paragraphes.map((p, i) => `${s.n}\t${i + 1}\t${p}`))];
  deriver('C-07', 'savary_texte.tsv', lignes, 'https://fr.wikisource.org/wiki/Coran_Savary');
}

/** Retire les modèles MediaWiki en gardant le texte qu'ils affichent. */
function sansModeles(t) {
  const rendu = corps => {
    const [nom, ...args] = corps.split('|').map(x => x.trim());
    const p = args.filter(x => !/^[a-zéè]+=/i.test(x));
    const cle = nom.toLowerCase();
    if (['refancre', 'séparateur', '—', 'nr', 'interligne', 'saut', 'brn', 'ancre', 'références'].includes(cle)) return '';
    if (cle === 'tiret') return p[0] ?? ''; // le mot coupé en fin de page est complété par tiret2
    if (cle === 'tiret2') return p[1] ?? '';
    if (cle === 'corr') return p[1] ?? p[0] ?? '';
    if (/^[ivxlc]+(re|e|er)$/i.test(cle)) return nom;
    return p[0] ?? '';
  };
  let avant;
  do { avant = t; t = t.replace(/\{\{([^{}]*)\}\}/g, (_, c) => rendu(c)); } while (t !== avant);
  return t;
}

function lireSavary() {
  const pages = { 1: new Map(), 2: new Map() };
  for (const vol of [1, 2]) {
    const total = lireObjet('C-07', `liste_v${vol}.json`).query.proofreadpagesinindex.length;
    for (let i = 0; i < total; i += 50) {
      for (const p of lireObjet('C-07', `pages_v${vol}_${n3(i + 1)}.json`).query.pages) {
        pages[vol].set(Number(p.title.split('/').pop()), { etat: p.proofread?.quality_text ?? 'inconnu', texte: p.revisions[0].slots.main.content });
      }
    }
  }
  const sourates = [];
  for (const f of ['sourates_001.json', 'sourates_051.json', 'sourates_101.json']) {
    for (const p of lireObjet('C-07', f).query.pages) {
      const n = Number(p.title.split('/').pop());
      const wiki = p.revisions?.[0].slots.main.content ?? '';
      const balise = /<pages ([^>]*)>/.exec(wiki)?.[1] ?? '';
      const at = nom => new RegExp(nom + '\\s*=\\s*"?([^"\\s/]+)').exec(balise)?.[1];
      const vol = Number(/volume (\d)/.exec(balise)?.[1]);
      const de = Number(at('from')), a = Number(at('to') ?? at('from'));
      const morceaux = [];
      const etats = [];
      for (let k = de; k <= a; k++) {
        const page = pages[vol]?.get(k);
        if (!page) { morceaux.push(''); etats.push('absente'); continue; }
        etats.push(page.etat);
        const section = (k === de && at('fromsection')) || (k === a && at('tosection'));
        let t = page.texte;
        if (section) {
          const m = [...t.matchAll(new RegExp(`<section begin="?${section}"?\\s*/>([\\s\\S]*?)<section end="?${section}"?\\s*/>`, 'g'))];
          t = m.map(x => x[1]).join('\n');
        }
        morceaux.push(t.replace(/<noinclude>[\s\S]*?<\/noinclude>/g, '').trim());
      }
      // Une page qui suit continue le paragraphe, sauf si elle commence par une ligne vide marquée <nowiki/>.
      let brutTexte = morceaux[0] ?? '';
      for (const m of morceaux.slice(1)) brutTexte += (/^<nowiki\s*\/>/.test(m) ? '\n\n' : ' ') + m;
      const notes = (brutTexte.match(/<ref(?![^>]*\/>)[^>]*>/g) ?? []).length;
      const nettoye = sansModeles(brutTexte.replace(/\[\[(?:[^\]|]*\|)?([^\]]*)\]\]/g, '$1').replace(/<ref[^>]*\/>/g, '').replace(/<ref[^>]*>[\s\S]*?<\/ref>/g, '').replace(/<!--[\s\S]*?-->/g, ''))
        .replace(/<br\s*\/?>/g, '\n').replace(/<[^>]*>/g, '').replace(/'{2,}/g, '').replace(/&nbsp;/g, ' ');
      const paragraphes = nettoye.split(/\n\s*\n/).map(x => x.replace(/\s+/g, ' ').trim()).filter(x => /\p{L}/u.test(x));
      const annonce = paragraphes.slice(0, 4).map(x => /compos[ée]+ (?:de|d’) ?(\d+) versets?/i.exec(x)?.[1]).find(Boolean);
      const debut = paragraphes.findIndex(x => /^Au nom d[eu] Dieu/i.test(x));
      const corps = paragraphes.slice(debut >= 0 ? debut + 1 : paragraphes.findIndex(x => /compos[ée]+ d/i.test(x)) + 1);
      sourates.push({ n, vol, de, a, etats, notes, paragraphes, annonce: annonce ? Number(annonce) : null, basmala: debut >= 0,
        titre: paragraphes[1] ?? '', corps, reste: nettoye.match(/\{\{|\}\}|\[\[|<ref/g) ?? [] });
    }
  }
  sourates.sort((x, y) => x.n - y.n);
  return { pages, sourates };
}

function compter07() {
  const { pages, sourates } = lireSavary();
  const etats = {};
  for (const vol of [1, 2]) for (const p of pages[vol].values()) etats[p.etat] = (etats[p.etat] ?? 0) + 1;
  const etatsCoran = {};
  const vues = new Set();
  for (const s of sourates) s.etats.forEach((e, i) => {
    const k = s.vol + '/' + (s.de + i);
    if (!vues.has(k)) { vues.add(k); etatsCoran[e] = (etatsCoran[e] ?? 0) + 1; }
  });
  const trous = sourates.slice(1).filter((s, i) => {
    const p = sourates[i];
    return s.vol === p.vol ? s.de < p.a || s.de > p.a + 1 : false;
  }).map(s => s.n);
  const long = s => somme(s.corps.map(x => x.length));
  const ham = versetsXml('C-08', 'fr.hamidullah.xml').v;
  const parH = Array(115).fill(0);
  for (const [k, t] of ham) parH[Number(k.split(':')[0])] += t.length;
  const r = sourates.map(s => [s.n, long(s) / parH[s.n]]);
  const m = mediane(r.map(x => x[1]));
  const arabe = parSourate(versetsXml('C-06', 'quran-uthmani.xml').v);
  const differents = sourates.filter(s => s.annonce !== arabe[s.n]);
  return {
    sourates: sourates.filter(s => s.corps.length && long(s) > 0).length,
    sourates_vides: sourates.filter(s => !long(s)).map(s => s.n),
    pages_par_volume: [pages[1].size, pages[2].size],
    etat_de_relecture_du_livre: etats,
    etat_de_relecture_des_pages_du_Coran: etatsCoran,
    pages_non_suivies_entre_deux_sourates: trous,
    etendue: sourates.length ? [1, 2].map(v => sourates.filter(s => s.vol === v)).map(t => `sourates ${t[0]?.n} à ${t.at(-1)?.n}, pages ${t[0]?.de} à ${t.at(-1)?.a}`) : [],
    sourates_sans_formule_au_nom_de_dieu: sourates.filter(s => !s.basmala).map(s => s.n),
    paragraphes: somme(sourates.map(s => s.corps.length)),
    sourates_ou_paragraphes_egalent_versets_annonces: sourates.filter(s => s.corps.length === s.annonce).length,
    sourates_ou_paragraphes_egalent_versets_de_C06: sourates.filter(s => s.corps.length === arabe[s.n]).length,
    annonce_et_paragraphes_tres_differents: sourates.filter(s => Math.abs(s.corps.length - s.annonce) > 3).map(s => `${s.n}: ${s.corps.length} paragraphes, ${s.annonce} annoncés`),
    mots: somme(sourates.map(s => s.corps.join(' ').split(/\s+/).filter(x => /\p{L}/u.test(x)).length)),
    notes: somme(sourates.map(s => s.notes)),
    numeros_de_verset_dans_le_texte: somme(sourates.map(s => s.corps.filter(x => /^\(?\d+[.)]/.test(x)).length)),
    versets_annonces_dans_les_titres: { sourates_avec_annonce: sourates.filter(s => s.annonce).length, total: somme(sourates.map(s => s.annonce ?? 0)),
      sourates_differentes_de_C06: differents.length, detail: differents.map(s => `${s.n}: ${s.annonce} (C-06 : ${arabe[s.n]})`).join(', ') },
    longueur_Savary_sur_Hamidullah: { mediane: Number(m.toFixed(2)), hors_de_la_moitie_au_double: r.filter(x => x[1] < m / 2 || x[1] > m * 2).map(x => [x[0], Number(x[1].toFixed(2))]) },
    dernier_paragraphe_sans_ponctuation_finale: sourates.filter(s => !/[.!?»]$/.test(s.corps.at(-1) ?? '')).map(s => [s.n, (s.corps.at(-1) ?? '').slice(-40)]),
    code_wiki_restant: sourates.filter(s => s.reste.length).map(s => [s.n, s.reste.length]),
  };
}

// ---------------------------------------------------------------- C-09 : transcriptions, dépôt ETCBC/dss

const COMMIT = '10eef762bdad862305947e17e8c34b29c0a86604';
const VERSION = 'tf/2.0.10';
const BRUT_GIT = `https://raw.githubusercontent.com/ETCBC/dss/${COMMIT}/`;

async function telecharger09() {
  await telecharger('C-09', `https://api.github.com/repos/ETCBC/dss/git/trees/${COMMIT}?recursive=1`, 'arbre_du_depot.json');
  const chemins = lireObjet('C-09', 'arbre_du_depot.json').tree.filter(x => x.type === 'blob')
    .filter(x => x.path.startsWith(VERSION + '/') || /^(LICENSE|README\.md|docs\/(about|feature_documentation)\.md|docs\/(assets|original)\/.+)$/.test(x.path));
  const file = [...chemins];
  const ouvrier = async () => {
    for (let x = file.shift(); x; x = file.shift()) {
      const octets = await telecharger('C-09', BRUT_GIT + x.path, x.path, { attente: 300 });
      const empreinteGit = createHash('sha1').update(`blob ${octets.length}\0`).update(octets).digest('hex');
      if (empreinteGit !== x.sha) throw new Error(`contenu différent de celui du commit : ${x.path}`);
    }
  };
  await Promise.all([ouvrier(), ouvrier(), ouvrier()]);
  for (const [f, u] of [['leon_levy_conditions.html', 'https://www.deadseascrolls.org.il/terms'], ['leon_levy_catalogue.html', 'https://www.deadseascrolls.org.il/explore-the-archive']]) await telecharger('C-09', u, f);
  const { lignes } = lireRouleaux();
  deriver('C-09', 'transcriptions.tsv', ['# Transcriptions de M. Abegg, jeu ETCBC/dss, commit ' + COMMIT + ', CC BY-NC 4.0 ; colonnes : manuscrit, colonne ou fragment, ligne, biblique (1, 2 ou vide), texte ; [ ] = restitué par un éditeur moderne',
    ...lignes.map(l => [l.rouleau, l.fragment, l.ligne, l.biblique, l.texte].join('\t'))], BRUT_GIT + VERSION);
}

/** Un champ Text-Fabric : après l'en-tête, « nœud<TAB>valeur », ou la valeur seule pour le nœud suivant. */
function champ(nom, valeur = x => x) {
  const t = lire('C-09', `${VERSION}/${nom}.tf`);
  const m = new Map();
  let n = 0;
  for (const l of t.slice(t.indexOf('\n\n') + 2).replace(/\n$/, '').split('\n')) {
    const i = l.indexOf('\t');
    if (i < 0) { m.set(++n, valeur(l)); continue; }
    for (const bout of l.slice(0, i).split(',')) {
      const [a, b = a] = bout.split('-').map(Number);
      for (let k = a; k <= b; k++) m.set(k, valeur(l.slice(i + 1)));
      n = b;
    }
  }
  return m;
}

function lireRouleaux() {
  const t = lire('C-09', `${VERSION}/otype.tf`);
  const bornes = Object.fromEntries([...t.matchAll(/^(\d+)-(\d+)\t(\w+)$/gm)].map(m => [m[3], [Number(m[1]), Number(m[2])]]));
  const [rouleau, fragment, ligne, biblique, plein, apres] = ['scroll', 'fragment', 'line', 'biblical', 'full', 'after'].map(c => champ(c));
  // Case de départ et de fin de chaque nœud ; les cases (signes) sont numérotées dans l'ordre du texte.
  const cases = new Map();
  for (const [n, v] of champ('oslots')) cases.set(n, v.split(',').map(x => x.split('-').map(Number)).map(([a, b = a]) => [a, b]));
  const ligneDeCase = new Map();
  const lignes = [];
  for (let n = bornes.line[0]; n <= bornes.line[1]; n++) {
    const l = { n, rouleau: rouleau.get(n), fragment: fragment.get(n), ligne: ligne.get(n), biblique: biblique.get(n) ?? '', texte: '', mots: 0, debut: cases.get(n)[0][0] };
    lignes.push(l);
    for (const [a, b] of cases.get(n)) for (let k = a; k <= b; k++) ligneDeCase.set(k, l);
  }
  const mots = [];
  for (let n = bornes.word[0]; n <= bornes.word[1]; n++) mots.push([cases.get(n)[0][0], n]);
  mots.sort((x, y) => x[0] - y[0] || x[1] - y[1]);
  for (const [c, n] of mots) {
    const l = ligneDeCase.get(c);
    if (!l) continue;
    l.texte += (plein.get(n) ?? '') + (apres.get(n) ?? '');
    l.mots++;
  }
  for (const l of lignes) l.texte = l.texte.replace(/[\t\n]/g, ' ').trim();
  lignes.sort((x, y) => x.debut - y.debut);
  return { bornes, rouleau, biblique, lignes, mots, cases };
}

/** Lieu d'après le sigle du manuscrit : 1Q, 4Q, 11Q… pour les grottes de Qumrân. */
const LIEUX = [
  [/^CD$/i, () => 'Genizah du Caire (CD, copies médiévales)'],
  [/^(\d+)Q/i, m => 'Qumrân, grotte ' + m[1]],
  [/^(KhQ|XQ)/i, () => 'Qumrân, ruines ou grotte inconnue'],
  [/^PAM/i, () => 'planches de fragments non identifiés (PAM)'],
  [/^Mas/i, () => 'Massada'],
  [/^Mur/i, () => "Wadi Murabba'at"],
  [/Hev/i, () => 'Nahal Hever ou Seelim'],
  [/^\d+Se/i, () => 'Nahal Seelim'],
  [/^Sdeir/i, () => 'Wadi Sdeir'],
  [/^Arug/i, () => 'Nahal Arugot'],
];
const lieu = r => { for (const [motif, nom] of LIEUX) { const m = motif.exec(r); if (m) return nom(m); } return 'provenance inconnue'; };
const NATURE = { 1: 'biblique', 2: 'mixte' };
const LIVRES = 'Gen Ex Lev Num Deut Josh Judg Ruth 1Sam 2Sam 1Kgs 2Kgs 1Chr 2Chr Ezra Neh Esth Job Ps Prov Eccl Song Is Jer Lam Ezek Dan Hos Joel Amos Obad Jonah Mic Nah Hab Zeph Hag Zech Mal'.split(' ');

function compter09() {
  const { bornes, rouleau, biblique, lignes, mots, cases } = lireRouleaux();
  const total = k => bornes[k][1] - bornes[k][0] + 1;
  const ajouter = (o, k, n = 1) => { o[k] = (o[k] ?? 0) + n; };
  const nature = n => NATURE[biblique.get(n)] ?? 'non_biblique';
  const part = k => { const r = {}; for (let n = bornes[k][0]; n <= bornes[k][1]; n++) ajouter(r, nature(n)); return r; };
  const noms = [];
  const lieux = {};
  for (let n = bornes.scroll[0]; n <= bornes.scroll[1]; n++) { noms.push(rouleau.get(n)); ajouter(lieux[lieu(rouleau.get(n))] ??= {}, nature(n)); }
  const type = champ('type'), rec = champ('rec'), langue = champ('lang'), livre = champ('book');
  const ecrits = {}, lisibles = {}, langues = {}, livres = {}, lettres = {}, restituees = {};
  for (const [, n] of mots) {
    if (type.get(n) !== 'glyph') continue;
    const g = nature(n);
    let reste = 0;
    for (const [a, b] of cases.get(n)) for (let k = a; k <= b; k++) if (type.get(k) === 'cons') {
      ajouter(lettres, g);
      if (rec.get(k) === '1') ajouter(restituees, g); else reste++;
    }
    ajouter(ecrits, g);
    if (reste) ajouter(lisibles, g);
    ajouter(langues, { a: 'araméen', g: 'grec' }[langue.get(n)] ?? 'hébreu');
    if (g !== 'non_biblique' && LIVRES.includes(livre.get(n))) ajouter(livres, livre.get(n));
  }
  const s = o => somme(Object.values(o));
  const vides = new Set(noms);
  for (const l of lignes) if (/\p{Script=Hebrew}|\p{Script=Greek}/u.test(l.texte)) vides.delete(l.rouleau);
  const attendus = ['1Q59', '1Q60', '1Q61', '4Q362', '4Q363', '11Q24', '4Q119', '4Q120', '4Q121', '4Q122', '7Q1', '7Q5', '8Hev1', 'EnGedi'];
  return {
    manuscrits: total('scroll'), sigles_distincts: new Set(noms.map(x => x.toUpperCase())).size,
    sigles_en_double: [...new Set(noms.filter((x, i) => noms.findIndex(y => y.toUpperCase() === x.toUpperCase()) !== i))],
    manuscrits_par_nature: part('scroll'), nature_par_lieu: lieux,
    manuscrits_de_Qumran: s(Object.fromEntries(Object.entries(lieux).filter(([k]) => k.startsWith('Qumrân')).map(([k, v]) => [k, s(v)]))),
    colonnes_ou_fragments: total('fragment'), colonnes_ou_fragments_par_nature: part('fragment'),
    lignes: total('line'), lignes_par_nature: part('line'),
    mots: s(ecrits), mots_par_nature: ecrits, mots_avec_au_moins_une_lettre_lue: s(lisibles), mots_lus_par_nature: lisibles, mots_par_langue: langues,
    lettres: s(lettres), lettres_restituees_par_un_editeur: s(restituees),
    part_restituee: Object.fromEntries([['ensemble', s(restituees) / s(lettres)], ...Object.keys(lettres).map(k => [k, restituees[k] / lettres[k]])].map(([k, v]) => [k, Number(v.toFixed(3))])),
    manuscrits_sans_aucune_lettre: [...vides],
    livres_bibliques_presents: Object.keys(livres).length, livres_bibliques_absents: LIVRES.filter(x => !livres[x]), mots_par_livre_biblique: livres,
    presence_de_sigles_temoins: Object.fromEntries(attendus.map(x => [x, noms.some(y => y.toUpperCase() === x.toUpperCase())])),
  };
}

// ---------------------------------------------------------------- commandes

const travaux = {
  'C-06': { telecharger: async () => { for (const [f, u] of FICHIERS_06) await telecharger('C-06', u, f); }, compter: compter06 },
  'C-07': { telecharger: telecharger07, compter: compter07 },
  'C-08': { telecharger: async () => { for (const [f, u] of FICHIERS_08) await telecharger('C-08', u, f); }, compter: compter08 },
  'C-09': { telecharger: telecharger09, compter: compter09 },
};

if (import.meta.url === pathToFileURL(process.argv[1] ?? '').href) {
  const [cmd, id] = process.argv.slice(2);
  if (!['telecharger', 'compter'].includes(cmd) || (id && !travaux[id])) {
    console.error('usage : coran_qumran.mjs telecharger|compter [C-06|C-07|C-08|C-09]');
    process.exit(1);
  }
  for (const x of id ? [id] : Object.keys(travaux)) {
    if (cmd === 'compter' && !existsSync(brut(x))) { console.log(x + ' : fichiers absents, lancer « telecharger »'); continue; }
    const r = await travaux[x][cmd]();
    console.log(x + (r ? ' ' + JSON.stringify(r, null, 1).replace(/\[\n\s+([^\[\]{}]*?)\n\s+\]/g, (_, c) => '[' + c.replace(/\n\s+/g, ' ') + ']') : ' téléchargé'));
  }
}
