#!/usr/bin/env node
/**
 * Textes anciens (T-10) : C-10 littérature sumérienne, C-11 Hénoch, C-12 apocryphes chrétiens, C-13 Avesta.
 *
 *   node _agents/scripts/corpus/anciens.mjs telecharger [C-xx]   remplit data/raw/textes et les manifestes
 *   node _agents/scripts/corpus/anciens.mjs compter [C-xx]       recompte les fichiers et compare avec la fiche
 */
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { inflateRawSync } from 'node:zlib';
import { brut, lireJson, manifeste, noterTous, racine, telecharger } from './commun.mjs';

// ---------------------------------------------------------------- adresses
const suite = (a, b) => Array.from({ length: b - a + 1 }, (_, i) => a + i);
const archive = (id, fichier = id + '_djvu.txt') => `https://archive.org/download/${id}/${encodeURIComponent(fichier)}`;
const github = (depot, commit, chemin) => `https://raw.githubusercontent.com/${depot}/${commit}/${chemin}`;
const wikisource = titre => 'https://fr.wikisource.org/w/index.php?title=' + encodeURIComponent(titre) + '&action=render';
const kirby = page => `https://www.earlychristianwritings.com/text/${page}.html`;
const mattison = page => `https://www.luminescence-llc.net/gospels/${page}`;
const avesta = page => 'https://www.avesta.org/' + page;
const premierGrec = chemin => github('OpenGreekAndLatin/First1KGreek', '7d1ceb0a8849a07f79705836bd573917432bd173', 'data/' + chemin);
const peresGrecs = f => github('jtauber/apostolic-fathers', 'a07f9207902d2a7a88aa3e7c8fb3671d7ef6f0ff', 'texts/' + f);

// L'archive d'Oxford (Oxford Text Archive, n° 2518) ne répondait pas le 2026-12-28 : copies de la Wayback Machine.
const ZIP = 'https://web.archive.org/web/20190115234420id_/http://ota.ox.ac.uk/text/2518.zip';

const D = 'Le Zend-Avesta (trad. Darmesteter)/Volume ';
const has = n => n === 1 ? ['Yasna/Hâ I'] : n === 11 ? ['YASNA/Hâ11-1.', 'YASNA/Hâ11-2.', 'YASNA/Hâ11-3.']
  : n === 12 ? ['YASNA/Hâ12-1.', 'YASNA/Hâ12-2.'] : [15, 17].includes(n) ? [`YASNA/Hâ${n}.`, `YASNA/Hâ${n}-2.`]
  : n === 27 ? ['YASNA/Hâ27.', 'YASNA/Hâ27b.'] : [`YASNA/Hâ${n}.`];
const nn = n => String(n).padStart(2, '0');

// Dossier « lecture_seulement » : fichiers protégés, ou dont les droits n'ont pas pu être établis.
const sources = {
  'C-10': [['etcsl_2518.zip', ZIP],
    ['notice_ota_2518.html', 'https://web.archive.org/web/20190115024629id_/http://ota.ox.ac.uk/desc/2518']],
  'C-11': [
    ['gez_LIT1340EnochE.xml', github('BetaMasaheft/Works', 'e99e697ce7f56b34a2ba740c078c257fd0e175d9', '1001-2000/LIT1340EnochE.xml')],
    ['grc_swete_1905.xml', premierGrec('tlg1463/tlg001/tlg1463.tlg001.1st1K-grc1.xml')],
    ['grc_radermacher_1901.xml', premierGrec('tlg1463/tlg001/tlg1463.tlg001.1st1K-grc2.xml')],
    ['lat_radermacher_1901.xml', premierGrec('tlg1463/tlg001/tlg1463.tlg001.1st1K-lat1.xml')],
    ['lecture_seulement/fr_martin_1906_ocr.txt', archive('henoch-ethiopien', 'Henoch_Ethiopien_djvu.txt')],
    ['fr_migne_1856.html', wikisource('Jacques-Paul Migne/Livre d’Énoch')],
    ['en_charles_1917.txt', 'https://www.gutenberg.org/cache/epub/77935/pg77935.txt']],
  'C-12': [
    ['thomas/cop_scriptorium.xml', github('CopticScriptorium/corpora', '6fb51458e7156dd5387c2b2dca207aac1692e4d0', 'thomas-gospel/thomas.gospel_TEI/thomas_gospel.xml')],
    ['thomas/en_mattison.html', mattison('thomas')],
    ['pierre/grc_lods_1893.html', wikisource('L’évangile et l’apocalypse de Pierre/Texte de l’évangile de Pierre')],
    ['pierre/en_robinson.html', kirby('gospelpeter')],
    ['marie/en_mattison.html', mattison('mary')],
    ['philippe/en_mattison.html', mattison('philip')],
    ['judas/en_mattison.html', mattison('judas')],
    ['recueils/grc_lat_tischendorf_1876_ocr.txt', archive('evangeliaapocry02tiscgoog')],
    ['recueils/fr_grc_michel_peeters_1914_ocr.txt', archive('vangilesapocry01peet')],
    ['recueils/fr_brunet_1848_ocr.txt', archive('lesvangilesapoc00thilgoog')],
    ['lecture_seulement/fr_grc_hemmer_oger_laurent_1907_ocr.txt', archive('doctrinedesaptr00ogergoog')],
    ['protevangile/en_roberts_donaldson.html', kirby('infancyjames-roberts')],
    ['enfance_thomas/en_roberts_donaldson_grec_a.html', kirby('infancythomas-a-roberts')],
    ['nicodeme/en_roberts_donaldson_1.html', kirby('gospelnicodemus-roberts')],
    ['nicodeme/en_roberts_donaldson_2.html', kirby('gospelnicodemus-roberts2')],
    ['paul_thecle/grc_lipsius_1891_ocr.txt', archive('actaapostolorvm01tiscgoog')],
    ['paul_thecle/fr_grc_vouaux_1913_ocr.txt', archive('actes-de-paul', 'Actes de Paul_djvu.txt')],
    ['paul_thecle/en_james_1924.html', kirby('actspaul')],
    ['apocalypse_pierre/grc_lods_1893.html', wikisource('L’évangile et l’apocalypse de Pierre/Texte de l’apocalypse de Pierre')],
    ['apocalypse_pierre/en_james_1924.html', kirby('apocalypsepeter-mrjames')],
    ['didache/grc_tauber_macdonald.txt', peresGrecs('011-didache.txt')],
    ['didache/fr_bonet_maury_1884_ocr.txt', archive('gdidahtnddekapo01didagoog')],
    ['barnabe/grc_tauber_macdonald.txt', peresGrecs('012-barnabas.txt')],
    ['barnabe/en_roberts_donaldson.html', kirby('barnabas-roberts')],
    ['hermas/grc_tauber_macdonald.txt', peresGrecs('013-shepherd.txt')],
    ['hermas/fr_grc_lelong_1912_ocr.txt', archive('lesperesapostoli0000vari')]],
  'C-13': [
    ...['y0to8', 'y9to11', 'y12', 'y13to27', 'y28to34', 'y35to42', 'y43to46', 'y47to50', 'y51', 'y52', 'y53', 'y54to72']
      .map(p => [`ae/yasna_${p}.html`, avesta(`yasna/${p}.htm`)]),
    ['ae/vendidad.html', avesta('vendidad/vd.htm')], ['ae/visperad.html', avesta('visperad/visperad.htm')],
    ...['ka_part1', 's1', 's2', 'a1', 'a2', 'a3', 'a4', ...suite(1, 21).map(n => 'yt' + n), 'yt11a']
      .map(p => [`ae/ka_${p}.html`, avesta(`ka/${p}.htm`)]),
    ...['gahs', 'niyayesh'].map(p => [`lecture_seulement/ka_${p}.html`, avesta(`ka/${p}.htm`)]),
    ...['aog', 'az', 'dkb131', 'f', 'frd', 'frgr', 'frw', 'h', 'n', 'p', 'vid', 'vn', 'vyt']
      .map(p => [`ae/fragment_${p}.html`, avesta(`fragment/${p}.htm`)]),
    ['fr/yasna_00.html', wikisource(D + 'I/Yasna/Formules d\'introduction')],
    ...suite(1, 72).flatMap(n => has(n).map((t, i) => [`fr/yasna_${nn(n)}${'abc'[i]}.html`, wikisource(D + 'I/' + t)])),
    ...suite(1, 24).map(n => [`fr/visperad_${nn(n)}.html`, wikisource(`${D}I/Vispéred/Karda ${n}.`)]),
    // Vendidad et Yashts : les pages de Wikisource sont lacunaires, d'où l'OCR du livre entier.
    ['fr/darmesteter_1_1892_ocr.txt', archive('lezendavestatrad01darm')],
    ['fr/darmesteter_2_1892_ocr.txt', archive('lezendavestatrad02darm')],
    ['fr/darmesteter_3_1893_ocr.txt', archive('lezendavestatrad03darm')],
    ...[...suite(1, 19), 21].map(n => [`lecture_seulement/yt${nn(n)}_sbe23.html`, avesta(`ka/yt${n}sbe.htm`)])],
};

// ---------------------------------------------------------------- téléchargement
/** Lit une archive ZIP en mémoire. Rien n'est exécuté ; les noms sont vérifiés par l'appelant. */
function* lireZip(z) {
  let p = z.readUInt32LE(z.lastIndexOf(Buffer.from('PK\x05\x06')) + 16);
  while (z.readUInt32LE(p) === 0x02014b50) {
    const [methode, taille] = [z.readUInt16LE(p + 10), z.readUInt32LE(p + 20)];
    const [n, extra, com] = [z.readUInt16LE(p + 28), z.readUInt16LE(p + 30), z.readUInt16LE(p + 32)];
    const local = z.readUInt32LE(p + 42);
    const debut = local + 30 + z.readUInt16LE(local + 26) + z.readUInt16LE(local + 28);
    const nom = z.toString('utf8', p + 46, p + 46 + n);
    const octets = z.subarray(debut, debut + taille);
    if (!nom.endsWith('/')) yield [nom, methode === 8 ? inflateRawSync(octets) : octets];
    p += 46 + n + extra + com;
  }
}

function extraireSumerien() {
  const entrees = [];
  for (const [nom, octets] of lireZip(readFileSync(resolve(brut('C-10'), 'etcsl_2518.zip')))) {
    const m = nom.match(/^2518\/etcsl\/((?:(?:transliterations|translations|bibliography)\/)?[\w.-]+\.(?:xml|ent|html|txt))$/);
    if (!m || m[1].includes('..')) continue; // le dossier tei/ contient des programmes : laissé dans l'archive
    const but = resolve(brut('C-10'), 'etcsl', m[1]);
    mkdirSync(dirname(but), { recursive: true });
    writeFileSync(but, octets);
    entrees.push({ fichier: 'etcsl/' + m[1], url: ZIP + '#' + nom });
  }
  noterTous('C-10', entrees);
}

async function recuperer(id) {
  // Un seul fil par site ; les sites différents avancent en même temps.
  const parSite = Map.groupBy(sources[id], ([, url]) => new URL(url).host);
  const echecs = [];
  await Promise.all([...parSite].map(async ([site, liste]) => {
    for (const [fichier, url] of liste) {
      try { await telecharger(id, url, fichier, { attente: /wikisource/.test(site) ? 3000 : 1000 }); }
      catch (e) { echecs.push(`${fichier} : ${e.message}`); }
    }
  }));
  if (id === 'C-10' && existsSync(resolve(brut(id), 'etcsl_2518.zip'))) extraireSumerien();
  console.log(`${id} : ${manifeste(id).length} fichiers au manifeste, ${echecs.length} échec(s)`);
  for (const e of echecs) console.log('  ' + e);
  if (echecs.length) process.exitCode = 1;
}

// ---------------------------------------------------------------- comptage
const lire = (id, f, code = 'utf8') => readFileSync(resolve(brut(id), f), code);
const present = (id, f) => existsSync(resolve(brut(id), f));
const lettres = s => (s.replace(/<(script|style)\b[\s\S]*?<\/\1>/gi, ' ').replace(/<[^>]+>|&[^;\s]{1,12};/g, ' ').match(/\p{L}/gu) ?? []).length;
const romain = s => [...s].reduce((t, c, i, a) => { const v = { I: 1, V: 5, X: 10, L: 50, C: 100 }; return t + (v[c] < v[a[i + 1]] ? -v[c] : v[c]); }, 0);

/** Découpe un texte à chaque repère ; renvoie une table numéro -> nombre de lettres (le plus long morceau si doublon). */
function decouper(texte, repere, numero = m => Number(m[1])) {
  const r = [...texte.matchAll(repere)];
  const t = new Map();
  r.forEach((m, i) => {
    const n = numero(m);
    t.set(n, Math.max(t.get(n) ?? 0, lettres(texte.slice(m.index + m[0].length, r[i + 1]?.index))));
  });
  return t;
}
/** Sans accents ni majuscules, espaces simples : pour retrouver une phrase dans un OCR. */
const plat = s => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/\s+/g, ' ');
/** Texte d'une page HTML, une ligne par bloc. */
const page = (id, f) => lire(id, f).replace(/<(script|style)\b[\s\S]*?<\/\1>/gi, ' ').replace(/<(br|\/p|\/div|\/h\d|\/li|dt|dd)\b[^>]*>/gi, '\n')
  .replace(/<[^>]+>/g, '').replace(/&nbsp;|&#160;/g, ' ');

/** Un chapitre compte s'il contient au moins `min` lettres ; sinon il est signalé vide. */
function bilan(unite, table, attendu, min = 15) {
  const vides = [...table].filter(([, n]) => n < min).map(([k]) => k);
  const cles = [...table.keys()].filter(k => !vides.includes(k));
  const manquants = attendu && typeof cles[0] === 'number' ? suite(1, attendu).filter(n => !cles.includes(n)) : [];
  return { unite, attendu, trouve: cles.filter(k => k !== 0).length, vides, manquants };
}

const compteurs = {
  'C-10'() {
    const noms = manifeste('C-10').map(l => l.fichier);
    const dossier = d => new Map(noms.filter(f => f.startsWith(`etcsl/${d}/`))
      .map(f => { const x = lire('C-10', f, 'latin1'); return [f.match(/[ct]\.(.+)\.xml$/)[1], lettres(x.slice(x.indexOf('<text')))]; }));
    const [tr, en] = [dossier('transliterations'), dossier('translations')];
    const lignes = noms.filter(f => f.includes('/transliterations/')).reduce((s, f) => s + (lire('C-10', f, 'latin1').match(/<l[ >]/g) ?? []).length, 0);
    const sans = [...tr.keys()].filter(k => !en.has(k));
    return [bilan('compositions en translittération sumérienne', tr, 394, 10), bilan('compositions avec traduction anglaise', en, 394, 10),
      { unite: 'compositions sans traduction', attendu: null, trouve: sans.length, note: sans.join(' ') },
      { unite: 'lignes de texte sumérien', attendu: null, trouve: lignes }];
  },
  'C-11'() {
    const gez = lire('C-11', 'gez_LIT1340EnochE.xml');
    const coupe = gez.indexOf('xml:id="EOTCed"');
    const chap = /<div[^>]*subtype="chapter"[^>]*?\bn="(\d+)"[^>]*>/g;
    const grc = f => decouper(lire('C-11', f), chap);
    const [g1, g2] = [grc('grc_swete_1905.xml'), grc('grc_radermacher_1901.xml')];
    const charles = lire('C-11', 'en_charles_1917.txt');
    const cvi = t => t.replace(/\s/g, '').replace(/[^IVXLC]/g, '');
    const martin = lire('C-11', 'lecture_seulement/fr_martin_1906_ocr.txt');
    const debut = martin.search(/^CHAPITRE I\s*$/m);
    return [
      bilan('chapitres, guèze, édition 1 (Dillmann 1851)', decouper(gez.slice(0, coupe), chap), 108),
      bilan('chapitres, guèze, édition 2 (texte courant éthiopien)', decouper(gez.slice(coupe), chap), 108),
      bilan('chapitres, anglais (Charles 1917)', decouper(charles.slice(charles.indexOf('I. 1. The words of the blessing'), charles.indexOf('*** END')), /^\s*([IVXLC]+)\.(?= )/gm, m => romain(m[1])), 108),
      bilan('chapitres, français (Martin 1906, OCR)', decouper(martin.slice(debut), /^[^\p{L}\n]{0,3}(?:CHAPITRE|CuarirRe|Cuarirre) ([IVXLC][IVXLC ]*)\b[ ,.]*$/gmu, m => romain(cvi(m[1]))), 108),
      bilan('chapitres, français (Migne 1856)', decouper(lire('C-11', 'fr_migne_1856.html').replace(/<[^>]+>/g, ' '), /CHAPITRE\s+(PREMIER|\d+|[IVXLC]+)\b/g, m => m[1] === 'PREMIER' ? 1 : Number(m[1]) || romain(m[1])), 105),
      { ...bilan('chapitres conservés en grec (Swete 1905)', g1, null), note: [...g1.keys()].join(' ') },
      { ...bilan('chapitres conservés en grec (Radermacher 1901)', g2, null), note: [...g2.keys()].join(' ') }];
  },
  'C-12'() {
    const l = (f, re, n) => decouper(/html$/.test(f) ? page('C-12', f) : lire('C-12', f), re, n);
    const jusqua = (t, n) => new Map([...t].filter(([k]) => k >= 1 && k <= n)); // au-delà : numéros étrangers au texte
    const pagesCodex = f => decouper(lire('C-12', f), /<strong>\s*(\d+)\s*(?:<\/strong>|<)/g);
    const vers = f => decouper(lire('C-12', f), /^(\d+)\.\d+(?:\.\d+)? /gm);
    const ligne = /^ ?(\d+)\.? (?=\S)/gm;
    const chapitre = /Chapter (\d+|II?)\b/g;
    const nico = page('C-12', 'nicodeme/en_roberts_donaldson_1.html');
    const forme = [...nico.matchAll(/Chapter (?:1|I)\./g)].map(m => m.index); // deux formes grecques à la suite
    const n = m => m[1] === 'I' ? 1 : m[1] === 'II' ? 11 : Number(m[1]);
    // Traductions françaises : première et dernière phrase, dans l'ordre, pour prouver que rien n'est coupé.
    const reperes = [
      ['Protévangile', 'recueils/fr_grc_michel_peeters_1914_ocr.txt', 'on lit dans les histoires des douze tribus', 'or moi, jacques, qui ai ecrit cette histoire'],
      ['Enfance', 'recueils/fr_grc_michel_peeters_1914_ocr.txt', 'je viens, moi, thomas israelite', 'et jesus grandissait en sagesse'],
      ['Nicodème', 'recueils/fr_brunet_1848_ocr.txt', 'moi, emee, hebreu', 'est jesus-christ, fils de dieu, vrai'],
      ['Thècle', 'paul_thecle/fr_grc_vouaux_1913_ocr.txt', 'comme paul montait a iconium', 's’endormit d’un beau sommeil'],
      ['Didachè', 'didache/fr_bonet_maury_1884_ocr.txt', 'deux chemins, celui de la vie et celui de la mort', 'venant sur les nuees du ciel'],
      ['Barnabé', 'lecture_seulement/fr_grc_hemmer_oger_laurent_1907_ocr.txt', 'salut dans la paix, a vous fils et filles', 'que le seigneur de gloire et de toute grace soit avec'],
      ['Hermas', 'hermas/fr_grc_lelong_1912_ocr.txt', 'le maitre qui m’avait eleve me vendit', 'la tour va etre finie et vous en serez exclus']];
    const fr = reperes.map(([nom, f, a, b]) => { const t = plat(lire('C-12', f)); const i = t.indexOf(a); return [nom, i, t.indexOf(b, i)]; });
    const coupes = fr.filter(([, i, j]) => i < 0 || j < i).map(([nom]) => nom);
    const grec = [['Pierre', 'pierre/grc_lods_1893.html', 'ιουδαιων ουδεις ενιψατο', 'ον κυριος'], ['Apocalypse', 'apocalypse_pierre/grc_lods_1893.html', 'πολλοι εξ αυτων εσονται', '']]
      .filter(([, f, a, b]) => { const t = plat(page('C-12', f)); const i = t.indexOf(a); return i >= 0 && t.indexOf(b, i) >= i; });
    return [
      bilan('Thomas : paroles, copte', jusqua(decouper(lire('C-12', 'thomas/cop_scriptorium.xml'), /<div1 n="(\d+)"[^>]*>/g), 114), 114, 10),
      bilan('Thomas : paroles, anglais', l('thomas/en_mattison.html', /^ ?Saying (\d+)/gm), 114),
      bilan('Pierre : chapitres, anglais', jusqua(l('pierre/en_robinson.html', ligne), 14), 14),
      { unite: 'Pierre et Apocalypse : fragments grecs entiers', attendu: 2, trouve: grec.length },
      bilan('Marie : pages conservées du codex, anglais', pagesCodex('marie/en_mattison.html'), null),
      bilan('Philippe : pages du codex, anglais', pagesCodex('philippe/en_mattison.html'), null),
      bilan('Judas : pages du codex, anglais', pagesCodex('judas/en_mattison.html'), null),
      bilan('Protévangile : chapitres, anglais', jusqua(l('protevangile/en_roberts_donaldson.html', ligne), 25), 25),
      bilan('Enfance selon Thomas : chapitres, anglais', jusqua(l('enfance_thomas/en_roberts_donaldson_grec_a.html', ligne), 19), 19),
      bilan('Nicodème, Actes de Pilate : chapitres, anglais', decouper(nico.slice(forme[0], forme[1]), chapitre, n), 16),
      bilan('Nicodème, Descente aux enfers : chapitres, anglais', l('nicodeme/en_roberts_donaldson_2.html', /Chapter (?:\d+|I) \((\d+)\)/g, m => Number(m[1]) - 16), 13),
      bilan('Paul et Thècle : chapitres, anglais', jusqua(l('paul_thecle/en_james_1924.html', ligne), 43), 43),
      bilan('Apocalypse de Pierre, fragment d’Akhmîm : versets, anglais', jusqua(l('apocalypse_pierre/en_james_1924.html', /(?:^| )(\d+)(?: (?=[A-Z])| ?$)/gm), 34), 34),
      bilan('Didachè : chapitres, grec', vers('didache/grc_tauber_macdonald.txt'), 16),
      bilan('Barnabé : chapitres, grec', vers('barnabe/grc_tauber_macdonald.txt'), 21),
      bilan('Hermas : visions, préceptes et similitudes, grec', vers('hermas/grc_tauber_macdonald.txt'), 27),
      { unite: 'traductions françaises en OCR, du début à la fin', attendu: 7, trouve: 7 - coupes.length, note: coupes.join(' ') }];
  },
  'C-13'() {
    const noms = manifeste('C-13').map(l => l.fichier);
    const entites = f => lire('C-13', f, 'latin1').replace(/&(\w)\w+;/g, '$1'); // &acirc; compte pour une lettre
    const yasna = new Map(noms.filter(f => f.startsWith('ae/yasna')).flatMap(f => [...decouper(entites(f), /<H\d[^>]*>.*?Chapter (\d+)/gi)]));
    const chapitresDe = (f, re) => decouper(entites(f), re);
    // Wikisource : le titre imprimé dans la page doit porter le numéro du chapitre annoncé, et aucune page ne doit manquer.
    const francais = (livre, titre) => new Map(noms.filter(f => f.startsWith('fr/' + livre) && !/_00/.test(f)).map(f => {
      const numero = Number(f.match(/_(\d+)/)[1]);
      const brute = lire('C-13', f);
      const corps = plat(page('C-13', f)).replace(/&#160;/g, ' ');
      const imprime = corps.slice(corps.search(/djvu\/\d/)).match(titre);
      const bon = !/Page:[^"]*\(page inexistante\)/.test(brute) && (!imprime || imprime[0].replace(/\(sp[^)]*\)?/g, '').match(/\d+/g).map(Number).includes(numero));
      return [numero, bon ? lettres(brute) : 0];
    }));
    const ocr2 = lire('C-13', 'fr/darmesteter_2_1892_ocr.txt').replace(/[ \t]+/g, ' ');
    const suiteDe = (t, titres) => { // titres dans l'ordre du livre ; renvoie numéro -> lettres jusqu'au titre suivant
      const pos = []; let i = 0;
      for (const re of titres) { const m = t.slice(i).match(re); pos.push(m ? (i += m.index) : -1); if (m) i += m[0].length; }
      return new Map(pos.map((p, k) => [k + 1, p < 0 ? 0 : lettres(t.slice(p, pos.slice(k + 1).find(x => x > p) ?? p + 3000))]));
    };
    const debutVd = ocr2.search(/^ ?FARGARD I ?$/m);
    const fargards = new Set([...ocr2.slice(debutVd, ocr2.search(/^ ?SIROZA ?$/m)).matchAll(/F ?A ?R ?G ?A ?R ?D ?(\d{1,2}|I)\b/g)].map(m => m[1] === 'I' ? 1 : Number(m[1])).filter(x => x >= 1 && x <= 22));
    const ap = ocr2.slice(ocr2.search(/YASHT J\. - ORMAZD/));
    const yashtsFr = suiteDe(ap, [/YASHT J\. - ORMAZD/, /YASHT 2\. - HAFT/, /YASHT 3\. - ARD/, /YASHT 4\. - K/, /AB.N YASHT\. - /, /YASHT 6\. - KHOR/, /YASHT 7\. - MAH/,
      /TISHTAR YASHT\. - /, /GOSH OU DRVASP/, /M I H I R YASHT\. - /, /SROSH YASHT HADHOKHT\. - /, /RASHN YASHT\. - /, /FARVARDIN YASHT\. - /, /BAHRAM YASHT\. - /, /RAM YASHT\. - /,
      /DIN YASHT\. - /, /A RD YASHT\. - /, /ASHTAD YASHT\. - /, /ZAMYAD YASHT\. - /, /HUM YASHT \(/, /VANAND YASHT\. - /]);
    const fichiers = re => new Map(noms.filter(f => re.test(f)).map(f => [Number(f.match(/(\d+)(?:_sbe23)?\.html$/)[1]), lettres(entites(f))]));
    const courts = [['lecture_seulement/ka_gahs.html', /<H3 id=g(\d)/g], ['lecture_seulement/ka_niyayesh.html', /<H3[^>]*>(?=(?:Khwarshed|Mihr|Mah|Aban|Atash) Niyayesh)()/g]]
      .map(([f, re], k) => { let i = 0; return decouper(entites(f), re, m => k ? ++i : Number(m[1])); });
    return [
      bilan('Yasna : chapitres, avestique', yasna, 72),
      bilan('Yasna : chapitres, français (Wikisource)', francais('yasna', /\bhas? \d+[^\n]*/), 72),
      bilan('Visperad : chapitres, avestique', chapitresDe('ae/visperad.html', /<H3>.*?Chapter (\d+)/gi), 24),
      bilan('Visperad : chapitres, français (Wikisource)', francais('visperad', /\bkarda \d+[^\n]*/), 24),
      bilan('Vendidad : fargards, avestique', chapitresDe('ae/vendidad.html', /<H3[^>]*>[^<]*Fargard (\d+)/gi), 22),
      { unite: 'Vendidad : fargards repérés, français (OCR)', attendu: 22, trouve: fargards.size, manquants: suite(1, 22).filter(x => !fargards.has(x)) },
      bilan('Yashts, avestique', fichiers(/^ae\/ka_yt\d+\.html$/), 21),
      bilan('Yashts, français (OCR)', yashtsFr, 21, 300),
      bilan('Yashts, anglais (Darmesteter 1883)', fichiers(/_sbe23\.html$/), 21),
      bilan('Khorda Avesta : Gahs, avestique', courts[0], 5), bilan('Khorda Avesta : Niyayesh, avestique', courts[1], 5),
      bilan('Khorda Avesta : Afrinagan, avestique', fichiers(/^ae\/ka_a\d/), 4), bilan('Khorda Avesta : Siroza, avestique', fichiers(/^ae\/ka_s\d/), 2),
      bilan('fragments avestiques, fichiers', new Map(noms.filter(f => f.startsWith('ae/fragment')).map(f => [f.slice(12, -5), lettres(entites(f))])), null)];
  },
};

function compter(id) {
  console.log('\n' + id);
  const absents = manifeste(id).filter(l => !present(id, l.fichier));
  if (absents.length || !manifeste(id).length) { console.log(`  ${absents.length} fichier(s) absent(s) : lancer « telecharger ${id} »`); process.exitCode = 1; return; }
  const comptes = compteurs[id]();
  const chemin = resolve(racine, 'data/inventaire', id + '.json');
  const fiche = existsSync(chemin) ? new Map(lireJson(chemin).comptes.map(c => [c.unite, c])) : null;
  for (const c of comptes) {
    const details = [c.manquants?.length && 'manquants : ' + c.manquants.join(' '), c.vides?.length && 'vides : ' + c.vides.join(' '), c.note].filter(Boolean).join(' ; ');
    console.log(`  ${c.unite} : ${c.trouve}${c.attendu == null ? '' : ' / ' + c.attendu}${details ? ' (' + details + ')' : ''}`);
    if (fiche && fiche.get(c.unite)?.trouve !== c.trouve) { console.log(`    ERREUR : la fiche dit ${fiche.get(c.unite)?.trouve}`); process.exitCode = 1; }
  }
  if (fiche) for (const u of fiche.keys()) if (!comptes.some(c => c.unite === u)) { console.log(`    ERREUR : « ${u} » de la fiche n'est pas recompté`); process.exitCode = 1; }
}

const [commande, choix] = process.argv.slice(2);
const ids = choix ? [choix] : Object.keys(sources);
if (!['telecharger', 'compter'].includes(commande) || ids.some(i => !sources[i])) {
  console.error('usage : anciens.mjs telecharger|compter [C-10|C-11|C-12|C-13]');
  process.exit(1);
}
for (const id of ids) commande === 'telecharger' ? await recuperer(id) : compter(id);
