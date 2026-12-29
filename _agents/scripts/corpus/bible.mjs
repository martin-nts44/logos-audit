#!/usr/bin/env node
/**
 * Bible (T-10) : C-01 hébreu, C-02 grec, C-03 Segond 1910, C-04 deutérocanoniques, C-05 Rabbinat 1899.
 *
 *   node _agents/scripts/corpus/bible.mjs telecharger [C-xx]
 *   node _agents/scripts/corpus/bible.mjs compter [C-xx]
 *
 * Les fichiers des archives sont copiés tels quels. Adresse au manifeste : « archive.zip#chemin ».
 */
import { existsSync, mkdirSync, readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { inflateRawSync } from 'node:zlib';
import { brut, lireJson, manifeste, noterTous, telecharger } from './commun.mjs';

// ---------- Origines ----------

const MORPHHB = 'db6c5c9b46b8f39346f10915ddb1a70dcd429901'; // openscriptures/morphhb, 2026-11-14
const SBLGNT = '489e9591fcb25c7d13c953247376aec4e3b5f431'; // Faithlife/SBLGNT (ancien nom LogosBible/SBLGNT), 2026-12-15
const TORAH = ['Genesis', 'Exodus', 'Leviticus', 'Numbers', 'Deuteronomy'];
const RABBINAT = 'Bible du Rabbinat 1899 [fr]';

/** Code eBible → nom. Le français range l'Épître de Jérémie dans Baruch 6, Suzanne et Bel dans Daniel 13 et 14. */
const DEUTERO = {
  francl: { TOB: 'Tobie', JDT: 'Judith', WIS: 'Sagesse', SIR: 'Siracide', BAR: 'Baruch', '1MA': '1 Maccabées', '2MA': '2 Maccabées',
    EST: 'Esther (livre entier)', DAN: 'Daniel (livre entier)' },
  grcbrent: { TOB: 'Tobie', JDT: 'Judith', WIS: 'Sagesse', SIR: 'Siracide', BAR: 'Baruch', LJE: 'Épître de Jérémie', '1MA': '1 Maccabées', '2MA': '2 Maccabées',
    ESG: 'Esther grec (livre entier)', DAG: 'Daniel grec 1-12', SUS: 'Suzanne', BEL: 'Bel et le dragon' },
};

/** Giguet, 1872 : traduction française faite sur la Septante (fr.wikisource.org). Page → nom. */
const GIGUET = { Tobit: 'Tobie', Judith: 'Judith', Sagesse: 'Sagesse', 'Ecclésiastique': 'Siracide', Baruch: 'Baruch', 'Lettre de Jérémie': 'Épître de Jérémie',
  'I Machabées': '1 Maccabées', 'II Machabées': '2 Maccabées', Esther: 'Esther grec (livre entier)', Daniel: 'Daniel grec 1-12', Suzanne: 'Suzanne', 'Bel et le dragon': 'Bel et le dragon' };
const sansAccent = t => t.normalize('NFD').replace(/\p{M}/gu, '').replace(/ /g, '_');

const depot = (nom, commit) => `https://codeload.github.com/${nom}/zip/${commit}`;
const usfm = id => `https://ebible.org/Scriptures/${id}_usfm.zip`;

/** Lit une archive zip en mémoire. Rien n'est exécuté. */
function* entreesZip(b) {
  let fin = b.length - 22;
  while (fin >= 0 && b.readUInt32LE(fin) !== 0x06054b50) fin--;
  if (fin < 0) throw new Error('archive zip illisible');
  let p = b.readUInt32LE(fin + 16);
  for (let i = b.readUInt16LE(fin + 10); i > 0; i--) {
    if (b.readUInt32LE(p) !== 0x02014b50) throw new Error('table zip abîmée');
    const [methode, compresse, taille] = [b.readUInt16LE(p + 10), b.readUInt32LE(p + 20), b.readUInt32LE(p + 24)];
    const [n, x, c] = [b.readUInt16LE(p + 28), b.readUInt16LE(p + 30), b.readUInt16LE(p + 32)];
    const local = b.readUInt32LE(p + 42);
    const nom = b.toString('utf8', p + 46, p + 46 + n);
    p += 46 + n + x + c;
    if (nom.endsWith('/')) continue;
    yield { nom, lire() {
      const debut = local + 30 + b.readUInt16LE(local + 26) + b.readUInt16LE(local + 28);
      const octets = b.subarray(debut, debut + compresse);
      const clair = methode === 0 ? octets : inflateRawSync(octets);
      if (clair.length !== taille) throw new Error('taille inattendue ' + nom);
      return clair;
    } };
  }
}

/** Copie dans data/raw les fichiers retenus par `nommer` (chemin dans l'archive → nom local, ou null). */
function extraire(id, archive, url, nommer) {
  const notes = [];
  for (const e of entreesZip(archive)) {
    const fichier = nommer(e.nom);
    if (!fichier) continue;
    if (/(^|[\\/])\.\.([\\/]|$)|^[\\/]|:/.test(fichier)) throw new Error('chemin refusé ' + fichier);
    const but = resolve(brut(id), fichier);
    mkdirSync(dirname(but), { recursive: true });
    writeFileSync(but, e.lire());
    notes.push({ fichier, url: `${url}#${e.nom}` });
  }
  noterTous(id, notes);
  return notes.length;
}

async function depuisDepot(id, url, nommer) {
  const deja = manifeste(id);
  if (deja.length && deja.every(l => l.url.startsWith(url) && existsSync(resolve(brut(id), l.fichier)))) return deja.length; // commit figé : rien à reprendre
  const r = await fetch(url, { headers: { 'user-agent': 'Mozilla/5.0 (compatible; corpus-recherche/1.0)' } });
  if (!r.ok) throw new Error('HTTP ' + r.status + ' ' + url);
  return extraire(id, Buffer.from(await r.arrayBuffer()), url, nommer);
}

/** eBible n'a pas de versions figées : l'archive elle-même est gardée à côté des livres. */
async function depuisEbible(id, trad, dossier = '', garder = () => true) {
  const url = usfm(trad);
  const archive = await telecharger(id, url, `${dossier}${trad}_usfm.zip`);
  await telecharger(id, `https://ebible.org/${trad}/copyright.htm`, `${dossier}licence_ebible.htm`);
  return extraire(id, archive, url, nom => {
    const livre = nom.match(/(?:^|\/)\d+-([A-Z0-9]{3})\w*\.usfm$/)?.[1];
    return livre ? (garder(livre) ? dossier + nom : null) : /\.(txt|htm)$/.test(nom) ? dossier + nom : null;
  });
}

const telechargements = {
  'C-01': () => depuisDepot('C-01', depot('openscriptures/morphhb', MORPHHB), nom => {
    const n = nom.replace(/^[^/]+\//, '');
    return /^(wlc\/\w+\.xml|LICENSE\.md|README\.md)$/.test(n) ? n : null;
  }),
  'C-02': () => depuisDepot('C-02', depot('Faithlife/SBLGNT', SBLGNT), nom => {
    const n = nom.replace(/^[^/]+\//, '');
    return /^(data\/sblgnt\/(text|xml)\/[^/]+|LICENSE|README\.md|About\.md)$/.test(n) ? n : null;
  }),
  'C-03': () => depuisEbible('C-03', 'fraLSG'),
  'C-04': async () => {
    let n = await depuisEbible('C-04', 'francl', 'francais/', l => DEUTERO.francl[l])
      + await depuisEbible('C-04', 'grcbrent', 'grec/', l => DEUTERO.grcbrent[l]);
    for (const page of Object.keys(GIGUET)) {
      const url = 'https://fr.wikisource.org/w/api.php?action=parse&prop=text|revid&format=json&formatversion=2&page='
        + encodeURIComponent('Traduction de la Septante et du Nouveau Testament/' + page);
      await telecharger('C-04', url, `francais_giguet/${sansAccent(page)}.json`, { attente: 5000, essais: 5 });
      n++;
    }
    return n;
  },
  'C-05': async () => {
    for (const livre of TORAH) {
      const url = `https://www.sefaria.org/api/v3/texts/${livre}?version=${encodeURIComponent('french|' + RABBINAT)}`;
      await telecharger('C-05', url, livre + '.json');
    }
    return TORAH.length;
  },
};

// ---------- Lecture : chaque texte devient une liste de versets { livre, ch, v, texte } ----------

const ATTENDUS = { 'C-01': { livres: 39, chapitres: 929 }, 'C-02': { livres: 27, chapitres: 260 }, 'C-03': { livres: 66, chapitres: 1189 }, 'C-05': { livres: 5, chapitres: 187 } };
const LIVRES_TORAH = { 'C-01': ['Gen', 'Exod', 'Lev', 'Num', 'Deut'], 'C-03': ['GEN', 'EXO', 'LEV', 'NUM', 'DEU'], 'C-05': TORAH };
const NOMS_TORAH = ['Genèse', 'Exode', 'Lévitique', 'Nombres', 'Deutéronome'];

const lire = (id, f) => readFileSync(resolve(brut(id), f), 'utf8').replace(/^\uFEFF/, '').replace(/\r/g, '');
const lister = (id, dossier, fin) => readdirSync(resolve(brut(id), dossier)).filter(f => f.endsWith(fin)).map(f => (dossier ? dossier + '/' : '') + f);
const net = t => t.replace(/\s+/g, ' ').trim();

function osis(id) {
  const versets = [];
  for (const f of lister(id, 'wlc', '.xml').filter(f => !f.endsWith('VerseMap.xml'))) {
    const xml = lire(id, f);
    for (const [, ref, corps] of xml.matchAll(/<verse osisID="([^"]+)"[^>]*>([\s\S]*?)<\/verse>/g)) {
      const [livre, ch, v] = ref.split('.');
      // Les notes portent les variantes et les remarques des éditeurs : hors du texte compté.
      versets.push({ livre, ch: +ch, v, texte: net(corps.replace(/<note[\s\S]*?<\/note>/g, '').replace(/<[^>]+>/g, '').replace(/\//g, '')) });
    }
    const chapitres = [...xml.matchAll(/<chapter osisID="[^"]+"/g)].length;
    const vus = new Set(versets.filter(x => f.endsWith('/' + x.livre + '.xml')).map(x => x.ch)).size;
    if (chapitres !== vus) throw new Error(`${f} : ${chapitres} chapitres ouverts, ${vus} avec des versets`);
  }
  return versets;
}

function sblgnt() {
  const versets = [];
  for (const f of lister('C-02', 'data/sblgnt/text', '.txt')) {
    const livre = f.match(/([^/]+)\.txt$/)[1];
    for (const ligne of lire('C-02', f).split('\n')) {
      const m = ligne.match(/^\S+ (\d+):(\d+)\t(.*)$/);
      if (m) versets.push({ livre, ch: +m[1], v: m[2], texte: net(m[3]) });
    }
  }
  return versets;
}

const TITRES = /^\\(id|h|toc\d|rem|sts|mt\d?|mte\d?|imt\d?|is\d?|ip|ipi|im|io\d?|iot|ie|ib|ili\d?|s\d?|sr|r|ms\d?|mr|d|sp|qa|cl|cp|cd|toca\d)\b/;
function usfmVersets(id, fichiers) {
  const versets = [];
  for (const f of fichiers) {
    const t = lire(id, f).replace(/\\(f|fe|x) [\s\S]*?\\\1\*/g, '').replace(/\|[a-z-]+="[^"]*"(\s+[a-z-]+="[^"]*")*/g, '');
    const livre = t.match(/\\id (\w{3})/)[1];
    let ch = 0, courant = null;
    for (const ligne of t.split('\n')) {
      const c = ligne.match(/^\\c (\d+)/);
      if (c) { ch = +c[1]; courant = null; continue; }
      if (TITRES.test(ligne)) continue;
      const morceaux = ligne.split(/\\v (\S+)/);
      if (courant) courant.texte += ' ' + morceaux[0];
      for (let i = 1; i < morceaux.length; i += 2) versets.push(courant = { livre, ch, v: morceaux[i], texte: morceaux[i + 1] });
    }
  }
  for (const x of versets) x.texte = net(x.texte.replace(/\\\+?[a-z]+\d?\*?/g, ''));
  return versets;
}

function sefaria() {
  return TORAH.flatMap(livre => {
    const j = lireJson(resolve(brut('C-05'), livre + '.json'));
    if (j.versions.length !== 1 || j.versions[0].versionTitle !== RABBINAT) throw new Error(livre + ' : autre version que ' + RABBINAT);
    return j.versions[0].text.flatMap((chap, c) => chap.map((texte, v) => ({ livre, ch: c + 1, v: String(v + 1), texte: net(String(texte).replace(/<[^>]+>/g, '')) })));
  });
}

const ROMAINS = { I: 1, V: 5, X: 10, L: 50 };
const romain = r => [...r].reduce((s, c, i) => s + (ROMAINS[c] < (ROMAINS[r[i + 1]] ?? 0) ? -1 : 1) * ROMAINS[c], 0);
/** Pages Wikisource : titres « CHAPITRE IV », puis un paragraphe par verset, « 12. Texte ». */
function giguet() {
  const versets = [];
  for (const [page, livre] of Object.entries(GIGUET)) {
    const html = lireJson(resolve(brut('C-04'), 'francais_giguet', sansAccent(page) + '.json')).parse.text
      .replace(/<!--[\s\S]*?-->|<ol class="references"[\s\S]*?<\/ol>|<(style|sup|table)[\s\S]*?<\/\1>/g, '').replace(/&#160;|&nbsp;|&#32;/g, ' ').replace(/&#39;/g, '’').replace(/&amp;/g, '&');
    // Avant le premier titre de chapitre : l'en-tête du site, et le prologue du Siracide (présent dans le fichier, non compté).
    let ch = 0, courant = null;
    for (const bloc of html.split(/<(?=h\d|p|div|dd|li)\b/)) {
      const t = net(('<' + bloc).replace(/<[^>]*>/g, ''));
      const c = t.match(/^CHAPITRE (UNIQUE|[IVXL]+)\b/);
      if (c) { ch = c[1] === 'UNIQUE' ? 1 : romain(c[1]); courant = null; continue; }
      if (!ch) continue;
      const v = t.match(/^(\d+)\s*\. ?(.*)$/);
      if (!v) {
        if (courant) courant.texte += ' ' + t;
        else if (/\p{L}{3}/u.test(t) && bloc.startsWith('p')) versets.push(courant = { livre, ch, v: '0', texte: t }); // passage sans numéro
        continue;
      }
      versets.push(courant = { livre, ch, v: v[1], texte: v[2] });
      // Deux versets dans un même paragraphe : on coupe si le numéro qui suit est le bon.
      for (let m; (m = courant.texte.match(new RegExp(`^(.+?) ${+courant.v + 1}\\s*\\. (.*)$`)));) {
        courant.texte = m[1];
        versets.push(courant = { livre, ch, v: String(+courant.v + 1), texte: m[2] });
      }
    }
  }
  return versets;
}

const lectures = {
  'C-01': () => ({ '': osis('C-01') }),
  'C-02': () => ({ '': sblgnt() }),
  'C-03': () => ({ '': usfmVersets('C-03', lister('C-03', '', '.usfm')) }),
  'C-04': () => ({ francais: usfmVersets('C-04', lister('C-04', 'francais', '.usfm')), grec: usfmVersets('C-04', lister('C-04', 'grec', '.usfm')), giguet: giguet() }),
  'C-05': () => ({ '': sefaria() }),
};

// ---------- Comptes et contrôles ----------

const parCle = (liste, cle) => { const m = new Map(); for (const x of liste) (m.get(cle(x)) ?? m.set(cle(x), []).get(cle(x))).push(x); return m; };
const lettres = t => (t.match(/\p{L}/gu) ?? []).length;

/** Numéros sautés, répétés, regroupés ou subdivisés ; versets vides ; chapitres manquants. */
function anomalies(versets) {
  const notes = [];
  for (const [livre, l] of parCle(versets, x => x.livre)) {
    const chapitres = [...parCle(l, x => x.ch)];
    const max = Math.max(...chapitres.map(c => c[0]));
    for (let c = 1; c <= max; c++) if (!chapitres.some(x => x[0] === c)) notes.push(`${livre} ${c} : chapitre sans verset`);
    for (const [ch, vs] of chapitres) {
      const nus = vs.map(x => x.v);
      const doubles = nus.filter((v, i) => nus.indexOf(v) !== i);
      if (doubles.length) notes.push(`${livre} ${ch} : numéro répété ${doubles}`);
      const lettres = nus.filter(v => !/^\d+$/.test(v));
      if (lettres.length) notes.push(`${livre} ${ch} : versets regroupés ou subdivisés ${lettres.join(' ')}`);
      const nombres = new Set(nus.flatMap(v => { const [a, b = a] = v.split('-').map(n => parseInt(n)); return Array.from({ length: b - a + 1 }, (_, i) => a + i); }));
      const sautes = [];
      for (let n = 1; n <= Math.max(...nombres); n++) if (!nombres.has(n)) sautes.push(n);
      if (sautes.length) notes.push(`${livre} ${ch} : numéros absents ${sautes.join(' ')}`);
      const vides = vs.filter(x => !/\p{L}/u.test(x.texte)).map(x => x.v);
      if (vides.length) notes.push(`${livre} ${ch} : versets sans texte ${vides.join(' ')}`);
    }
  }
  return notes;
}

/** Codes OSIS (C-01, C-02) → codes USFM (C-03). */
const CODES = Object.fromEntries((`Gen GEN Exod EXO Lev LEV Num NUM Deut DEU Josh JOS Judg JDG Ruth RUT 1Sam 1SA 2Sam 2SA 1Kgs 1KI 2Kgs 2KI 1Chr 1CH 2Chr 2CH Ezra EZR Neh NEH
  Esth EST Job JOB Ps PSA Prov PRO Eccl ECC Song SNG Isa ISA Jer JER Lam LAM Ezek EZK Dan DAN Hos HOS Joel JOL Amos AMO Obad OBA Jonah JON Mic MIC Nah NAM Hab HAB Zeph ZEP Hag HAG Zech ZEC Mal MAL
  Matt MAT Mark MRK Luke LUK John JHN Acts ACT Rom ROM 1Cor 1CO 2Cor 2CO Gal GAL Eph EPH Phil PHP Col COL 1Thess 1TH 2Thess 2TH 1Tim 1TI 2Tim 2TI Titus TIT Phlm PHM Heb HEB Jas JAS
  1Pet 1PE 2Pet 2PE 1John 1JN 2John 2JN 3John 3JN Jude JUD Rev REV`).match(/\S+ \S+/g).map(x => x.split(' ')));

/** Compare une traduction à l'original, chapitre par chapitre : nombre de versets, puis longueur (un chapitre tronqué serait trop court). */
function comparer(titre, original, traduction, nommer, tousEcarts) {
  const [o, t] = [parCle(original.filter(x => nommer(x.livre)), x => nommer(x.livre) + ' ' + x.ch), parCle(traduction, x => x.livre + ' ' + x.ch)];
  const ecarts = [], rapports = [];
  for (const [k, l] of o) {
    const m = t.get(k) ?? [];
    if (m.length !== l.length) ecarts.push(`${k} ${l.length}/${m.length}`);
    const somme = x => x.reduce((s, y) => s + lettres(y.texte), 0);
    if (m.length === l.length || !tousEcarts) rapports.push([k, somme(m) / somme(l)]);
  }
  const mediane = rapports.map(x => x[1]).sort((a, b) => a - b)[rapports.length >> 1];
  const hors = rapports.filter(([, r]) => r < mediane * 0.7 || r > mediane * 1.45);
  if (tousEcarts) console.log(`  ${titre}, chapitres au nombre de versets différent (original/traduction) : ${ecarts.join(', ') || 'aucun'}`);
  console.log(`  ${titre}, longueur : ${rapports.length} chapitres comparés, rapport médian ${mediane.toFixed(2)}, hors de l'intervalle 0,70 à 1,45 fois la médiane : ${hors.map(([k, r]) => k + ' ' + r.toFixed(2)).join(', ') || 'aucun'}`);
}

const comparaisons = {
  'C-03': c03 => {
    const c = l => CODES[l];
    comparer('hébreu', lectures['C-01']()[''], c03[''], c, true);
    comparer('grec', lectures['C-02']()[''], c03[''], c, true);
  },
  'C-04': c04 => {
    comparer('grec et Giguet', c04.grec, c04.giguet, l => DEUTERO.grcbrent[l]);
    // Esther et Daniel ont d'autres divisions en chapitres dans la néo-Crampon.
    comparer('grec et néo-Crampon', c04.grec, c04.francais, l => ['TOB', 'JDT', 'WIS', 'SIR', 'BAR', '1MA', '2MA'].includes(l) && l);
  },
  'C-05': c05 => comparer('hébreu', lectures['C-01']()[''], c05[''], l => TORAH[LIVRES_TORAH['C-01'].indexOf(l)], true),
};

function compter(id) {
  const parties = lectures[id]();
  for (const [partie, versets] of Object.entries(parties)) {
    const livres = parCle(versets, x => x.livre);
    const nbCh = l => new Set(l.map(x => x.ch)).size;
    const total = { livres: livres.size, chapitres: [...livres.values()].reduce((s, l) => s + nbCh(l), 0), versets: versets.length };
    console.log(`\n${id}${partie && ' ' + partie} : ` + Object.entries(total).map(([k, n]) => `${n} ${k}${ATTENDUS[id]?.[k] ? ` (attendu ${ATTENDUS[id][k]})` : ''}`).join(', '));
    const detail = LIVRES_TORAH[id] ?? [...livres.keys()];
    for (const [i, livre] of detail.entries()) {
      const l = livres.get(livre) ?? [];
      console.log(`  ${LIVRES_TORAH[id] ? NOMS_TORAH[i] : DEUTERO[partie === 'grec' ? 'grcbrent' : 'francl'][livre] ?? livre} : ${nbCh(l)} chapitres, ${l.length} versets`);
    }
    for (const n of anomalies(versets)) console.log('  ! ' + n);
  }
  comparaisons[id]?.(parties);
}

const [cmd, seul] = process.argv.slice(2);
if (seul && !lectures[seul]) {
  console.error('texte inconnu ' + seul + ' ; choix : ' + Object.keys(lectures).join(', '));
  process.exitCode = 1;
} else if (cmd === 'telecharger') {
  for (const id of seul ? [seul] : Object.keys(telechargements)) console.log(id, await telechargements[id](), 'fichiers');
} else if (cmd === 'compter') {
  for (const id of seul ? [seul] : Object.keys(lectures)) compter(id);
} else {
  console.error('usage : bible.mjs telecharger|compter [C-xx]');
  process.exitCode = 1;
}
