#!/usr/bin/env node
/**
 * Corpus de l'Inde (T-10) : C-14 Véda, C-15 Upanishads principales, C-16 Bhagavad-Gita, C-17 canon pali. Aucune dépendance.
 *
 *   node _agents/scripts/corpus/inde.mjs telecharger [C-xx]   télécharge les fichiers absents et les note au manifeste
 *   node _agents/scripts/corpus/inde.mjs compter [C-xx]       compte livres, hymnes et versets dans les fichiers ; code 1 si une partie est vide ou absente
 */
import { existsSync, readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { gunzipSync } from 'node:zlib';
import { brut, lireJson, manifeste, racine, telecharger } from './commun.mjs';

const GRETIL = 'https://gretil.sub.uni-goettingen.de/gretil/';
const TXT = GRETIL + 'corpustei/transformations/plaintext/';
const BILARA = '1be3182f01317af882f6427c2b8474a0c6d6bd3b';
const suite = n => Array.from({ length: n }, (_, i) => i + 1);
const deux = n => String(n).padStart(2, '0');
const indien = s => String(s).replace(/\d/g, c => '०१२३४५६७८९'[c]);
const wiki = (langue, page) => `https://${langue}.wikisource.org/w/api.php?` + new URLSearchParams({
  action: 'parse', page: page.normalize('NFC'), prop: 'text|revid', redirects: '1', format: 'json', formatversion: '2' });

const PRAPATHAKAS = [8, 6, 5, 7, 7, 6, 5]; // chapitres de chaque livre de la Taittiriya-Samhita
const LANGLOIS = 'Rig Véda ou Livre des hymnes', BURNOUF = 'La Bhagavad-Gîtâ, ou le Chant du Bienheureux';

/** fichier local : adresse */
const fichiers = {
  'C-14': {
    'rig_veda_gretil.txt': TXT + 'sa_Rgveda-edAufrecht.txt',
    'sama_veda_gretil.txt': TXT + 'sa_sAmavedasaMhitA.txt',
    'atharva_veda_saunaka_gretil.htm': GRETIL + '1_sanskr/1_veda/1_sam/avs_acu.htm',
    'yajur_maitrayani_gretil.htm': GRETIL + '1_sanskr/1_veda/1_sam/maitrs_pu.htm',
    ...Object.fromEntries(suite(40).map(n => [`yajur_vajasaneyi/${deux(n)}.json`, wiki('sa', 'शुक्लयजुर्वेदः/अध्यायः ' + indien(deux(n)))])),
    ...Object.fromEntries(PRAPATHAKAS.flatMap((max, k) => suite(max).map(p =>
      [`yajur_taittiriya/${k + 1}-${p}.json`, wiki('sa', `तैत्तिरीयसंहिता(विस्वरः)/काण्डम् ${indien(k + 1)}/प्रपाठकः ${indien(p)}`)]))),
    'langlois/preface.json': wiki('fr', LANGLOIS + '/Préface'),
    'langlois/introduction.json': wiki('fr', LANGLOIS + '/Introduction'),
    ...Object.fromEntries(suite(8).flatMap(s => [[`langlois/${s}.json`, wiki('fr', `${LANGLOIS}/Section ${s}`)],
      ...suite(8).map(l => [`langlois/${s}-${l}.json`, wiki('fr', `${LANGLOIS}/Section ${s}/Lecture ${l}`)])])),
  },
  'C-15': {
    'aitareya_gretil.txt': TXT + 'sa_aitareyopaniSad-comm.txt',
    'brihadaranyaka_gretil.txt': TXT + 'sa_bRhadAraNyakopaniSadkANva-recension-comm.txt',
    'chandogya_gretil.txt': TXT + 'sa_chAndogyopaniSad-comm.txt',
    'isha_gretil.txt': TXT + 'sa_IzopaniSad-or-IzAvAsyopaniSadkANva-recension-comm.txt',
    'katha_gretil.txt': TXT + 'sa_kathopaniSad.txt',
    'mandukya_gretil.txt': TXT + 'sa_mANDUkyopaniSad-alt.txt',
    'prashna_gretil.txt': TXT + 'sa_praznopaniSad-comm.txt',
    'shvetashvatara_gretil.txt': TXT + 'sa_zvetAzvataropaniSad.txt',
    'taittiriya_gretil.txt': TXT + 'sa_taittirIyopaniSad-zaMkarabhASya.txt',
    'kena_wikisource.json': wiki('sa', 'केनोपनिषद्'),
    'mundaka_wikisource.json': wiki('sa', 'मुण्डकोपनिषद्'),
    'kaushitaki_wikisource.json': wiki('sa', 'कौषीतकिब्राह्मणोपनिषत्'),
    'maitri_wikisource.json': wiki('sa', 'मैत्रायण्युपनिषत्'),
    'traductions/brihadaranyaka_herold_1894.txt': 'https://archive.org/download/lupanishaddugra00herogoog/lupanishaddugra00herogoog_djvu.txt',
    'traductions/treize_upanishads_hume_1921.txt': 'https://archive.org/download/thirteenprincipa00hume/thirteenprincipa00hume_djvu.txt',
    'traductions/upanishads_1_muller_1879.txt': 'https://archive.org/download/upanishads01mluoft/upanishads01mluoft_djvu.txt',
    'traductions/upanishads_2_muller_1884.txt': 'https://archive.org/download/p2upanishads00mluoft/p2upanishads00mluoft_djvu.txt',
  },
  'C-16': {
    'gita_edition_critique_gretil.htm': GRETIL + '1_sanskr/2_epic/mbh/ext/bhgce__u.htm',
    'gita_texte_courant_gretil.htm': GRETIL + '1_sanskr/2_epic/mbh/ext/bhagvg_u.htm',
    'burnouf/preface.json': wiki('fr', BURNOUF + '/Préface'),
    ...Object.fromEntries(suite(18).map(n => [`burnouf/${deux(n)}.json`, wiki('fr', `${BURNOUF}/Chapitre ${n}`)])),
  },
  'C-17': {
    [`bilara-data-${BILARA}.tar.gz`]: `https://codeload.github.com/suttacentral/bilara-data/tar.gz/${BILARA}`,
    'dhammapada_hu_1878.json': wiki('fr', 'Le Dhammapada/Texte entier'),
  },
};

async function charger(id) {
  let n = 0;
  for (const [fichier, url] of Object.entries(fichiers[id])) {
    const octets = await telecharger(id, url, fichier, { attente: url.includes('wikisource') ? 2500 : 1000, essais: 5 });
    if (fichier.endsWith('.json') && !JSON.parse(octets).parse?.text) throw new Error(`${id}/${fichier} : la page n'existe pas`);
    if (++n % 20 === 0) console.log(`${id} ${n} fichiers`);
  }
  console.log(`${id} : ${n} fichiers, ${manifeste(id).length} au manifeste`);
}

/* ---------- comptes ---------- */

const lire = (id, f) => readFileSync(resolve(brut(id), f), 'utf8');
const chiffres = s => s.replace(/[०-९]/g, c => '०१२३४५६७८९'.indexOf(c));
/** Lignes de texte d'une page Wikisource, sans les notes ni les balises. */
const lignes = (id, f) => chiffres(JSON.parse(lire(id, f)).parse.text
  .replace(/<style[\s\S]*?<\/style>|<!--[\s\S]*?-->|<ol class="references"[\s\S]*?<\/ol>/g, '')
  .replace(/<br ?\/?>|<\/(?:p|div|h\d|td|tr|li|dd)>/g, '\n').replace(/<[^>]+>/g, '')
  .replace(/&#(\d+);/g, (_, n) => String.fromCodePoint(n))).split('\n').map(l => l.replace(/\s+/g, ' ').trim()).filter(Boolean);
/** Corps d'un fichier texte GRETIL, sans l'en-tête. */
const corps = (id, f) => { const s = lire(id, f); return s.slice(s.indexOf('\n# Text')); };

/** Range des repères [livre, chapitre…, verset] en groupes : { '1.1' => Set(1, 2, 3) }. */
function ranger(reperes) {
  const groupes = new Map();
  for (const r of reperes) {
    const cle = r.slice(0, -1).map(Number).join('.');
    if (!groupes.has(cle)) groupes.set(cle, new Set());
    groupes.get(cle).add(Number(r.at(-1)));
  }
  return groupes;
}
const reperes = (texte, regle) => ranger([...texte.matchAll(regle)].map(m => m.slice(1)));
const somme = liste => [...liste].reduce((a, b) => a + b, 0);
const total = groupes => somme([...groupes.values()].map(s => s.size));
const trous = groupes => [...groupes].flatMap(([cle, s]) => suite(Math.max(...s)).filter(n => !s.has(n)).map(n => cle + '.' + n));
const detail = groupes => [...groupes].map(([cle, s]) => cle + ' : ' + s.size).join(' ; ');

const compteurs = {
  'C-14'(note, alerte) {
    const rv = reperes(lire('C-14', 'rig_veda_gretil.txt'), /RV_(\d+),(\d+)\.(\d+)/g);
    const parLivre = suite(10).map(l => [...rv.keys()].filter(c => c.startsWith(l + '.')).length);
    note('Rig-Véda, livres', parLivre.filter(Boolean).length);
    note('Rig-Véda, hymnes', rv.size, 'par livre : ' + parLivre.join(', '));
    note('Rig-Véda, hymnes Valakhilya (8, 49 à 59)', suite(11).filter(n => rv.has('8.' + (48 + n))).length);
    note('Rig-Véda, versets', total(rv));
    if (trous(rv).length) alerte('Rig-Véda, numéros absents : ' + trous(rv).join(' '));

    const av = reperes(lire('C-14', 'atharva_veda_saunaka_gretil.htm'), /\(AVŚ_(\d+),(\d+)(?:\[[^\]]*\])?\.(\d+)/g);
    note('Atharva-Véda (Shaunaka), livres', new Set([...av.keys()].map(c => c.split('.')[0])).size);
    note('Atharva-Véda (Shaunaka), hymnes', av.size);
    note('Atharva-Véda (Shaunaka), versets', total(av));

    // Quatre numéros de fin de verset sont mal imprimés : on compte les fins de verset, pas les numéros distincts.
    const fins = [...corps('C-14', 'sama_veda_gretil.txt').matchAll(/\.\.?\s*(\d{1,4})(?=\s|clsdir|$)(?!\s\d\s\d\s\d\d)/g)].map(m => Number(m[1]));
    note('Sama-Véda (Kauthuma), versets', fins.length, 'dernier numéro imprimé : ' + Math.max(...fins));

    let kandikas = 0, adhyayas = 0;
    for (const a of suite(40)) {
      const l = lignes('C-14', 'yajur_vajasaneyi/' + deux(a) + '.json');
      let n = 0;
      for (const x of l) {
        const m = x.match(/^(?:(\d+) ?\. ?)?(\d+)(?!\d)(.*)$/);
        if (!m || (m[1] ? Number(m[1]) !== a : m[3])) continue; // « 1.2 », ou un numéro seul sur sa ligne
        if (Number(m[2]) === n + 1 || (m[1] && Number(m[2]) === n && n && x === a + '.' + n)) n++;
      }
      if (!n) alerte('Vajasaneyi, chapitre vide ' + a);
      else adhyayas++;
      kandikas += n;
    }
    note('Yajur-Véda blanc (Vajasaneyi), chapitres', adhyayas);
    note('Yajur-Véda blanc (Vajasaneyi), sections', kandikas);

    let anuvakas = 0;
    const prapathakas = PRAPATHAKAS.map(() => 0);
    PRAPATHAKAS.forEach((max, k) => suite(max).forEach(p => {
      const f = 'yajur_taittiriya/' + (k + 1) + '-' + p + '.json';
      const s = new Set(lignes('C-14', f).map(x => x.match(/^(\d+)\.+(\d+)\.(\d+)/)).filter(m => m && Number(m[1]) === k + 1 && Number(m[2]) === p).map(m => Number(m[3])));
      if (!s.size) alerte('Taittiriya, chapitre vide ' + f);
      else prapathakas[k]++;
      anuvakas += s.size;
    }));
    note('Yajur-Véda noir (Taittiriya), livres', prapathakas.filter(Boolean).length);
    note('Yajur-Véda noir (Taittiriya), chapitres', somme(prapathakas));
    note('Yajur-Véda noir (Taittiriya), sections', anuvakas);

    const ms = reperes(lire('C-14', 'yajur_maitrayani_gretil.htm'), /MS_(\d+),(\d+)\.(\d+)/g);
    note('Yajur-Véda noir (Maitrayani), livres', new Set([...ms.keys()].map(c => c[0])).size);
    note('Yajur-Véda noir (Maitrayani), chapitres', ms.size);

    let hymnes = 0, lectures = 0;
    for (const s of suite(8)) for (const l of suite(8)) {
      // La page de la lecture 2-6 finit sur le début de la 2-7 : on s'arrête au titre de lecture suivant.
      const [, page] = lignes('C-14', 'langlois/' + s + '-' + l + '.json').join('\n').split(/^LECTURE .*$/m);
      const n = page?.match(/^HYMNE [IVXLCDM]+/gim)?.length;
      if (!n) alerte('Langlois, lecture vide ' + s + '-' + l);
      else lectures++;
      hymnes += n ?? 0;
    }
    note('Traduction Langlois, lectures (8 sections de 8)', lectures);
    note('Traduction Langlois, hymnes', hymnes);
  },

  'C-15'(note, alerte) {
    const g = (f, regle) => reperes(corps('C-15', f + '_gretil.txt'), regle);
    const page = (f, regle) => reperes(lignes('C-15', f + '_wikisource.json').join('\n'), regle);
    /** Pages où chaque chapitre recommence à 1 : le chapitre change quand le numéro redescend. */
    const suites = f => {
      const s = lignes('C-15', f + '_wikisource.json').join('\n');
      const debut = s.indexOf('प्रथम');
      let c = 1, avant = 0;
      return ranger([...s.slice(debut).matchAll(/॥ ?(\d+) ?॥/g)].map(m => {
        const n = Number(m[1]);
        if (n < avant) c++;
        avant = n;
        return [c, n];
      }));
    };
    // Dans le fichier de la Mandukya, les 29 vers du commentaire de Gaudapada sont mêlés aux 12 du texte.
    const mandukya = corps('C-15', 'mandukya_gretil.txt').split(/\n(?=[^\n]*māṇḍūkya (?:upaniṣad|kārikā))/).filter(x => /^[^\n]*māṇḍūkya upaniṣad/.test(x)).join('\n');
    // Cinq sections de la Chandogya portent un repère d’une autre forme, comme « 3.15.5 » ou « 4.7.1-2 ».
    const chandogya = g('chandogya', /\bchup_(\d+),(\d+)\.(\d+)/gi);
    for (const m of corps('C-15', 'chandogya_gretil.txt').matchAll(/^\s*(\d)\.(\d+)\.(\d+)(?:-(\d+))?\s/gm)) for (const n of suite(Number(m[4] ?? m[3]))) if (n >= m[3]) chandogya.get(m[1] + '.' + m[2])?.add(n);
    // L'Aitareya écrit « 1,3.14 » au chapitre 1, puis « 2.6 » aux chapitres 2 et 3, qui n'ont qu'une partie.
    const aitareya = ranger([...corps('C-15', 'aitareya_gretil.txt').matchAll(/\baitup_(\d+)(?:,(\d+))?\.(\d+)/gi)].map(m => [m[1], m[2] ?? 1, m[3]]));
    const treize = {
      Brihadaranyaka: g('brihadaranyaka', /\bbrhup_(\d+),(\d+)\.(\d+)/gi), Chandogya: chandogya,
      Taittiriya: g('taittiriya', /\btaittu_(\d+),(\d+)\.(\d+)/gi), Aitareya: aitareya,
      Kaushitaki: suites('kaushitaki'), Kena: suites('kena'), Katha: g('katha', /\bkau_(\d+)\.(\d+)/gi),
      Isha: g('isha', /\bisup_(\d+)/gi), Shvetashvatara: g('shvetashvatara', /\bsvetup_(\d+)\.(\d+)/gi),
      Mundaka: page('mundaka', /॥ ?(\d)\.(\d)\.(\d+) ?॥/g), Prashna: g('prashna', /\bprup_(\d+)\.(\d+)/gi),
      Mandukya: ranger([...mandukya.matchAll(/^\s*verse (\d+)/gim)].map(m => ['', m[1]])),
      Maitri: page('maitri', /(?<!\d)(\d)\.(\d+) ?॥/g),
    };
    note('Upanishads en sanskrit', Object.values(treize).filter(x => x.size).length);
    for (const [nom, groupes] of Object.entries(treize)) {
      note(nom + ', sections numérotées', total(groupes), groupes.size > 1 ? groupes.size + ' groupes' + (groupes.size < 10 ? ' (' + detail(groupes) + ')' : '') : null);
      if (trous(groupes).length) alerte(nom + ', numéros absents : ' + trous(groupes).join(' '));
    }
    const titres = (f, noms) => { const s = lire('C-15', 'traductions/' + f); return noms.filter(n => n.test(s)).length; };
    note('Traduction Hume (anglais), Upanishads', titres('treize_upanishads_hume_1921.txt', [/BRIHAD-ARANYAKA +UPANISHAD/, /CHANDOGYA +UPANISHAD/, /TAITTIRIYA +UPANISHAD/,
      /AITAREYA +UPANISHAD/, /KAUSHITAKI +UPANISHAD/, /KENA +UPANISHAD/, /KATHA +UPANISHAD/, /ISA +UPANISHAD/, /MUNDAKA +UPANISHAD/, /PRASNA +UPANISHAD/,
      /MANDUKYA +UPANISHAD/, /SVETASVATARA +UPANISHAD/, /MAITRI +UPANISHAD/]));
    note('Traduction Müller (anglais), Upanishads', titres('upanishads_1_muller_1879.txt', [/ANDOGYA-UPANISHAD/, /TALAVAKARA-UPANISHAD/, /AITAREYA-ARA/, /KAUSHITAKI-UPANISHAD/, /V[AÂ]GASANEYI-/i])
      + titres('upanishads_2_muller_1884.txt', [/KATHA-UPANISHAD/, /MU.{1,4}DAKA-UPANISHAD/, /TAITTIRIYAKA-UPANISHAD/, /HADARA.{1,4}YAKA-UPANISHAD/, /[SV]VET.{1,4}VATARA-UPANISHAD/i, /PRA.{1,5}A-UPANISHAD/, /MAITRAYA.{1,4}A-BRAHMA/]));
    note('Traduction Hérold (français), lectures de la Brihadaranyaka', titres('brihadaranyaka_herold_1894.txt',
      [/PREMI[ÈE]RE LECTURE/, /SECONDE LECTURE/, /TROISI[ÈE]ME LECTURE/, /[QOa][UD]?ATRI[ÈE]ME LECTURE/, /CIN.{1,3}I?[ÈE]ME LECTURE/, /SIXI[ÈE]ME LECTURE/]));
  },

  'C-16'(note, alerte) {
    const critique = reperes(lire('C-16', 'gita_edition_critique_gretil.htm'), /Bhg_(\d+)\.(\d+)/g);
    note('Édition critique, chapitres', critique.size);
    note('Édition critique, versets', total(critique), detail(critique));
    if (trous(critique).length) alerte('Édition critique, numéros absents : ' + trous(critique).join(' '));
    const courant = reperes(lire('C-16', 'gita_texte_courant_gretil.htm'), /(\d+)\.(\d+)\s*<BR>/gi);
    note('Texte courant, chapitres', courant.size);
    note('Texte courant, dernier verset de chaque chapitre, total', somme([...courant.values()].map(s => Math.max(...s))), [...courant].map(([c, s]) => c + ' : ' + Math.max(...s)).join(' ; '));
    note('Texte courant, versets du chapitre 13', Math.max(...courant.get('13')));
    const burnouf = suite(18).map(n => lignes('C-16', 'burnouf/' + deux(n) + '.json').filter(x => /^\d+(?:\.| |(?=\D))/.test(x)).length);
    note('Traduction Burnouf, chapitres', burnouf.filter(Boolean).length);
    note('Traduction Burnouf, versets', somme(burnouf), burnouf.join(', '));

    // Demi-vers écrits avec les mêmes lettres dans la Gita et dans deux Upanishads de C-15 (si C-15 est téléchargé).
    const lettres = t => t.toLowerCase().replace(/[ṃṁ]/g, 'm').replace(/[^a-zāīūṛṝḷṅñṭḍṇśṣḥ]/g, '');
    const demis = [...lire('C-16', 'gita_edition_critique_gretil.htm').matchAll(/^(.*?)\s+Bhg_(\d+\.\d+[a-d]+) /gm)].map(m => [m[2], lettres(m[1])]).filter(d => d[1].length > 13);
    for (const [nom, f] of [['Katha', 'katha_gretil.txt'], ['Shvetashvatara', 'shvetashvatara_gretil.txt']]) {
      if (!existsSync(resolve(brut('C-15'), f))) continue;
      const t = lettres(corps('C-15', f)), communs = demis.filter(d => t.includes(d[1])).map(d => d[0]);
      note('Demi-vers identiques, Gita et ' + nom, communs.length, communs.join(' '));
    }
  },

  'C-17'(note, alerte) {
    const pali = new Map(), traduits = { fr: new Map(), en: new Map() };
    for (const [f, octets] of archive(gunzipSync(readFileSync(resolve(brut('C-17'), 'bilara-data-' + BILARA + '.tar.gz'))))) {
      const m = f.match(/^(root\/pli\/ms|translation\/(fr|en)\/[^/]+)\/(sutta|vinaya|abhidhamma)\/(.+)_(?:root|translation)-[^/]*\.json$/);
      if (!m) continue;
      const uid = m[4].split('/').at(-1);
      const texte = Object.values(JSON.parse(octets.toString('utf8'))).join('').trim();
      if (m[2]) { if (texte) traduits[m[2]].set(uid, true); continue; }
      if (!texte) alerte('texte pali vide : ' + f);
      const morceaux = m[4].split('/');
      const recueil = m[3] === 'sutta' ? morceaux[0] === 'kn' ? morceaux[1] : morceaux[0] : m[3] === 'vinaya' ? uid.match(/^pli-tv-(?:b[iu]-)?(?:vb|kd|pvr|pm)/)[0] : morceaux[0];
      pali.set(uid, { corbeille: m[3], recueil, uid });
    }
    const liste = [...pali.values()];
    const de = (cle, v) => liste.filter(x => x[cle] === v);
    const recueils = c => [...new Set(de('corbeille', c).map(x => x.recueil))];
    /** Nombre de textes numérotés : « sn12.93-213 » en compte 121. */
    const numeros = r => somme(de('recueil', r).map(x => { const m = x.uid.match(/(\d+)(?:-(\d+))?$/); return m[2] ? m[2] - m[1] + 1 : 1; }));
    note('Corbeilles', new Set(liste.map(x => x.corbeille)).size);
    note('Fichiers pali', liste.length, ['vinaya', 'sutta', 'abhidhamma'].map(c => c + ' : ' + de('corbeille', c).length).join(' ; '));
    note('Digha-Nikaya, discours', numeros('dn'));
    note('Majjhima-Nikaya, discours', numeros('mn'));
    note('Samyutta-Nikaya, groupes', new Set(de('recueil', 'sn').map(x => x.uid.match(/^sn(\d+)/)[1])).size);
    note('Samyutta-Nikaya, discours numérotés', numeros('sn'));
    note('Anguttara-Nikaya, livres', new Set(de('recueil', 'an').map(x => x.uid.match(/^an(\d+)/)[1])).size);
    note('Anguttara-Nikaya, discours numérotés', numeros('an'));
    const kn = recueils('sutta').filter(r => !['dn', 'mn', 'sn', 'an'].includes(r)).sort();
    note('Khuddaka-Nikaya, recueils', kn.length, kn.map(r => r + ' : ' + de('recueil', r).length).join(' ; '));
    note('Dhammapada, vers', numeros('dhp'));
    note('Vinaya, règles des moines', numeros('pli-tv-bu-vb'));
    note('Vinaya, chapitres des Khandhaka', numeros('pli-tv-kd'));
    note('Vinaya, fichiers du Parivara', de('recueil', 'pli-tv-pvr').length);
    note('Abhidhamma, livres', recueils('abhidhamma').length, recueils('abhidhamma').map(r => r + ' : ' + de('recueil', r).length).join(' ; '));
    for (const [langue, nom] of [['en', 'anglais'], ['fr', 'français']]) {
      const t = liste.filter(x => traduits[langue].has(x.uid));
      note('Fichiers pali traduits en ' + nom, t.length, ['vinaya', 'sutta', 'abhidhamma'].map(c => c + ' : ' + t.filter(x => x.corbeille === c).length).join(' ; '));
    }
    const hu = lignes('C-17', 'dhammapada_hu_1878.json').join('\n').split(/^CHAPITRE PREMIER$/m).at(-1);
    note('Dhammapada de Hû (français), chapitres', 1 + (hu.match(/^CHAPITRE /gm)?.length ?? 0));
    note('Dhammapada de Hû (français), vers', hu.match(/^\d+(?: (?=\D)|$)/gm)?.length ?? 0);
  },
};

/** Lit une archive tar en mémoire, sans rien écrire ni exécuter. */
function* archive(b) {
  let long = null;
  for (let p = 0; p + 512 <= b.length && b[p];) {
    const champ = (a, n) => b.toString('utf8', p + a, p + a + n).split('\0')[0];
    const taille = parseInt(champ(124, 12), 8) || 0, genre = champ(156, 1), prefixe = champ(345, 155);
    const contenu = b.subarray(p + 512, p + 512 + taille);
    if (genre === 'x') long = contenu.toString('utf8').match(/ path=([^\n]*)\n/)?.[1] ?? null;
    else {
      if (genre === '0' || genre === '') yield [(long ?? (prefixe ? prefixe + '/' : '') + champ(0, 100)).replace(/^[^/]*\//, ''), contenu];
      long = null;
    }
    p += 512 + Math.ceil(taille / 512) * 512;
  }
}

/** Affiche les comptes, contrôle les fichiers attendus et compare à la fiche si elle existe. */
function compter(id) {
  const absents = Object.keys(fichiers[id]).filter(f => !existsSync(resolve(brut(id), f)));
  if (absents.length) { console.log(id + ' : ' + absents.length + ' fichiers absents, lancer telecharger ' + id); return 1; }
  const comptes = new Map(), alertes = [];
  compteurs[id]((unite, trouve, precision) => { comptes.set(unite, trouve); console.log(id + ' | ' + unite + ' : ' + trouve + (precision ? ' (' + precision + ')' : '')); }, a => alertes.push(a));
  const chemin = resolve(racine, 'data/inventaire', id + '.json');
  let erreurs = 0;
  for (const [unite, trouve] of comptes) if (!trouve) { erreurs++; console.log(id + ' ERREUR, rien trouvé : ' + unite); }
  if (existsSync(chemin)) for (const c of lireJson(chemin).comptes) {
    if (comptes.get(c.unite) !== c.trouve) { erreurs++; console.log(id + ' ERREUR, la fiche dit ' + c.trouve + ' pour « ' + c.unite + ' », le fichier ' + comptes.get(c.unite)); }
  }
  for (const a of alertes) { if (/vide/.test(a)) erreurs++; console.log(id + ' à noter, ' + a); }
  return erreurs;
}

const [cmd, choix] = process.argv.slice(2);
const ids = choix ? [choix] : Object.keys(fichiers);
if (!['telecharger', 'compter'].includes(cmd) || ids.some(i => !fichiers[i])) {
  console.error('usage : inde.mjs telecharger|compter [C-14|C-15|C-16|C-17]');
  process.exit(1);
}
if (cmd === 'telecharger') for (const id of ids) await charger(id);
else process.exitCode = ids.reduce((n, id) => n + compter(id), 0) ? 1 : 0;
