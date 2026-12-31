#!/usr/bin/env node
/**
 * Révisions des arguments (T-13). Règles : 01_Epistemologie_et_Limites/Dossier_Dieu/Revisions_des_Arguments.md
 *
 *   node revisions.mjs attente                      prépare les 26 + 75 entrées à juger (ordre tiré au sort)
 *   node revisions.mjs nouvelles J-02               feuille des entrées sans aucun juge ; avis dans J-02_claude.json et J-02_codex.json
 *   node revisions.mjs integrer_nouvelles J-02      range ces avis dans juge_1.json et juge_2.json
 *   node revisions.mjs integrer                     range ces avis dans juge_1.json et juge_2.json, archive ceux du second Claude
 *   node revisions.mjs file                         affiche l'ordre des tentatives
 *   node revisions.mjs file2                        reste à résoudre, second passage (T-19), par groupe
 *   node revisions.mjs cartes <cartes.json>        range des cartes d'arguments ouverts et leurs sources
 *   node revisions.mjs resolus                      combien d'arguments sont résolus, au sens de la section 3 des règles
 *   node revisions.mjs dossier R-01 O-109 P-052 …   écrit dans _tmp/lots/ ce que lisent l'attaquant et le défenseur
 *   node revisions.mjs faits R-01                   réunit les faits à contrôler
 *   node revisions.mjs assembler R-01 <choix.json>  écrit data/revisions/R-01.json et ajoute les sources contrôlées au registre
 *   node revisions.mjs verifier [R-01]              contrôle la forme des lots de révision
 *   node revisions.mjs a_juger R-01                 mêle les versions 2 à 10 témoins, sous des codes
 *   node revisions.mjs juge <a_juger.json> <avis.json>   contrôle un fichier d'avis
 *   node revisions.mjs page                         réécrit les tableaux de Revisions_des_Arguments.md (aussi lancé par dossier.mjs fiches)
 *   node revisions.mjs bilan                        verdicts des versions 2, stabilité des juges sur les témoins
 *
 * Données : data/revisions/. Un lot R-NN.json contient les tentatives et les versions 2 ;
 * R-NN_a_juger.json est le texte exact lu par les juges ; R-NN_codes.json dit qui est qui ;
 * R-NN_claude.json et R-NN_codex.json sont leurs avis.
 * Session 2 (T-19) : à partir de R-12, une entrée peut être tentée une seconde fois. Sa version 3 s'ajoute, rien n'est remplacé.
 * rectificatifs.json : erreurs de fait trouvées après le jugement, affichées sans toucher au texte jugé.
 * cartes.json : prémisses des arguments ouverts. sans_neuf.json : secondes tentatives abandonnées, faute d'élément neuf.
 */
import { existsSync, mkdirSync, readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const racine = fileURLToPath(new URL('../../', import.meta.url));
const dossier = resolve(racine, '_agents/scripts/dossier');
export const revisions = resolve(racine, 'data/revisions');
const GRAINE = 20261229;
const lire = f => JSON.parse(readFileSync(f, 'utf8').replace(/^\uFEFF/, ''));
const lireSi = (f, d) => existsSync(f) ? lire(f) : d;
const ecrire = (f, o) => writeFileSync(f, JSON.stringify(o, null, 1) + '\n');
const VERDICTS = ['refute', 'affaibli', 'ouvert', 'tient'];
const CHAMPS = ['titre', 'argument', 'cible', 'reponse', 'replique'];
const SESSION_2 = 12; // premier lot de la session 2
const rangLot = nom => Number(nom.slice(2));
const jour = () => { const d = new Date(), z = n => String(n).padStart(2, '0'); return `${d.getFullYear()}-${z(d.getMonth() + 1)}-${z(d.getDate())}`; };

/** Tirage reproductible (mulberry32 + Fisher-Yates). */
export function melanger(liste, graine) {
  let a = graine >>> 0;
  const h = () => { a = (a + 0x6D2B79F5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  const l = [...liste];
  for (let i = l.length - 1; i > 0; i--) { const j = Math.floor(h() * (i + 1)); [l[i], l[j]] = [l[j], l[i]]; }
  return l;
}

const trancher = (a, b) => {
  const [i, j] = [VERDICTS.indexOf(a), VERDICTS.indexOf(b)];
  return Math.abs(i - j) > 1 ? 'litige' : VERDICTS[Math.max(i, j)];
};
const args = () => lire(resolve(dossier, 'arguments.json'));
const avis = n => new Map(lire(resolve(dossier, `juge_${n}.json`)).map(j => [j.id, j]));
const texte = (e, code) => ({ code, ...Object.fromEntries(CHAMPS.map(k => [k, e[k]])) });

/** Prépare des feuilles pour les juges : même texte que la version 1, codes à la place des numéros. */
function attente() {
  const aveugle = new Map(lire(resolve(dossier, 'aveugle.json')).map(e => [e.id, e]));
  const [j1, j2] = [avis(1), avis(2)];
  const neuves = [...aveugle.keys()].filter(id => !j1.has(id));
  const deuxClaude = [...j2.values()].filter(j => j.juge === 'claude').map(j => j.id);
  const feuille = (nom, ids, prefixe) => {
    const codes = Object.fromEntries(ids.map((id, i) => [`${prefixe}${String(i + 1).padStart(3, '0')}`, id]));
    ecrire(resolve(revisions, nom + '_codes.json'), codes);
    ecrire(resolve(revisions, nom + '_a_juger.json'), Object.entries(codes).map(([c, id]) => texte(aveugle.get(id), c)));
    console.log(nom, ids.length);
  };
  feuille('J-01_claude', melanger(neuves, GRAINE), 'A');
  const tout = melanger([...neuves, ...deuxClaude], GRAINE + 1);
  const moitie = Math.ceil(tout.length / 2);
  feuille('J-01_codex1', tout.slice(0, moitie), 'B');
  feuille('J-01_codex2', tout.slice(moitie), 'C');
}

/** Feuille des entrées que personne n'a jugées, dans un ordre tiré au sort. Refuse d'écraser une feuille existante. */
function nouvelles(nom) {
  const f = resolve(revisions, nom + '_a_juger.json');
  if (existsSync(f)) throw new Error('feuille déjà faite');
  const enCours = new Set(readdirSync(revisions).filter(x => /^J-\d\d_codes\.json$/.test(x)).flatMap(x => Object.values(lire(resolve(revisions, x)))));
  const j1 = avis(1), l = lire(resolve(dossier, 'aveugle.json')).filter(e => !j1.has(e.id) && !enCours.has(e.id));
  const ordre = melanger(l, GRAINE + Number(nom.slice(2)) * 1000), code = i => 'N' + nom.slice(2) + String(i + 1).padStart(2, '0');
  ecrire(resolve(revisions, nom + '_codes.json'), Object.fromEntries(ordre.map((e, i) => [code(i), e.id])));
  ecrire(f, ordre.map((e, i) => texte(e, code(i))));
  console.log(nom, l.length);
}
function integrerNouvelles(nom) {
  const codes = lire(resolve(revisions, nom + '_codes.json'));
  for (const [n, q] of [[1, 'claude'], [2, 'codex']]) {
    const f = resolve(dossier, `juge_${n}.json`), l = lire(f), vus = new Set(l.map(j => j.id));
    const plus = lire(resolve(revisions, `${nom}_${q}.json`)).map(({ code, verdict, motif, alerte }) => ({ id: codes[code], verdict, motif, alerte: alerte ?? '' })).filter(j => !vus.has(j.id));
    ecrire(f, [...l, ...plus].sort((a, b) => a.id.localeCompare(b.id)));
    console.log(q, plus.length, 'avis rangés');
  }
}

/** Range les avis de J-01 à leur place. Les avis du second Claude, remplacés par ceux de Codex, sont archivés. */
function integrer() {
  const archive = resolve(dossier, 'archive_juge_2_claude.json');
  if (existsSync(archive)) throw new Error('déjà intégré');
  const recus = n => { const c = lire(resolve(revisions, n + '_codes.json')); return lire(resolve(revisions, n + '_avis.json')).map(({ code, verdict, motif, alerte }) => ({ id: c[code], verdict, motif, alerte: alerte ?? '' })); };
  const trier = l => l.sort((a, b) => a.id.localeCompare(b.id));
  const j2 = lire(resolve(dossier, 'juge_2.json'));
  const anciens = j2.filter(j => j.juge === 'claude');
  const codex = [...recus('J-01_codex1'), ...recus('J-01_codex2')];
  const faits = new Set(codex.map(j => j.id));
  if (anciens.some(j => !faits.has(j.id))) throw new Error('il manque des avis de Codex');
  ecrire(archive, anciens);
  ecrire(resolve(dossier, 'juge_2.json'), trier([...j2.filter(j => j.juge !== 'claude'), ...codex]));
  ecrire(resolve(dossier, 'juge_1.json'), trier([...lire(resolve(dossier, 'juge_1.json')), ...recus('J-01_claude')]));
  console.log(anciens.length, 'avis archivés,', codex.length, 'avis de Codex rangés');
}

/** Verdicts de la version 1 : { id, verdict, j1, j2 }. */
export function version1() {
  const [j1, j2] = [avis(1), avis(2)];
  return args().filter(e => j1.has(e.id) && j2.has(e.id)).map(e => ({ id: e.id, sens: e.sens, lot: e.lot, j1: j1.get(e.id), j2: j2.get(e.id), verdict: trancher(j1.get(e.id).verdict, j2.get(e.id).verdict) }));
}

/** Ordre des tentatives, fixé par les règles : désaccords, nouvelles ouvertes, anciennes ouvertes, celles qui tiennent. */
export function file() {
  const v = version1();
  const nouvelle = e => ['A10', 'A11'].includes(e.lot);
  const groupes = [v.filter(e => e.verdict === 'litige'), v.filter(e => e.verdict === 'ouvert' && nouvelle(e)), v.filter(e => e.verdict === 'ouvert' && !nouvelle(e)), v.filter(e => e.verdict === 'tient')];
  const faites = new Set(lots().flatMap(l => l.entrees.map(e => e.id))); // une seule tentative par entrée
  return groupes.flatMap((g, i) => melanger(g.map(e => e.id).sort(), GRAINE + 10 + i)).filter(id => !faites.has(id));
}

/** Texte, verdict et avis en vigueur pour chaque entrée, avant un lot donné : { id, sens, verdict, j1, j2, version, e }. */
export function enVigueur(avant = 'R-99') {
  const carte = new Map(version1().map(v => [v.id, { ...v, version: 1 }])), par = new Map(args().map(e => [e.id, e]));
  for (const v of carte.values()) v.e = par.get(v.id);
  for (const l of lots()) if (rangLot(l.nom) < rangLot(avant)) {
    const { a, b, codeDe } = lireAvis(l.nom);
    for (const r of l.entrees) {
      const v = carte.get(r.id), [x, y] = [a.get(codeDe.get(r.id)), b.get(codeDe.get(r.id))];
      if (!v || !x || !y) continue;
      carte.set(r.id, { ...v, verdict: trancher(x.verdict, y.verdict), j1: x, j2: y, version: v.version + 1, lotRevision: l.nom,
        e: { ...v.e, argument: r.argument ?? v.e.argument, cible: r.cible ?? v.e.cible, reponse: r.reponse, replique: r.replique } });
    }
  }
  return carte;
}
function lireAvis(nom) {
  const codes = lireSi(resolve(revisions, nom + '_codes.json'), {});
  const [a, b] = ['claude', 'codex'].map(q => new Map(lireSi(resolve(revisions, `${nom}_${q}.json`), []).map(j => [j.code, j])));
  return { codes, a, b, codeDe: new Map(Object.entries(codes).filter(([, c]) => !c.temoin).map(([k, c]) => [c.id, k])) };
}
/** Erreur de fait trouvée après le jugement : le texte jugé ne bouge pas, la correction s'affiche à côté. */
const rectificatifs = () => lireSi(resolve(revisions, 'rectificatifs.json'), []);
const cartes = () => new Map(lireSi(resolve(revisions, 'cartes.json'), []).map(c => [c.id, c]));
const sansNeuf = () => lireSi(resolve(revisions, 'sans_neuf.json'), []);

/** Résolu (règles, section 3) : les deux juges donnent le même verdict et, si c'est « ouvert », la prémisse décisive est nommée. */
export function resolus(avant) {
  const c = cartes();
  return [...enVigueur(avant).values()].map(v => ({ id: v.id, sens: v.sens, verdict: v.verdict, version: v.version,
    resolu: v.j1.verdict === v.j2.verdict && (v.verdict !== 'ouvert' || (avant ? false : c.has(v.id))) }));
}

/** Second passage : ce qui reste à résoudre, dans l'ordre des règles. */
export function file2() {
  const faites = new Set([...lots().filter(l => rangLot(l.nom) >= SESSION_2).flatMap(l => l.entrees.map(e => e.id)), ...sansNeuf().map(x => x.id)]);
  const v = [...enVigueur().values()].filter(x => !faites.has(x.id)), cran = x => x.j1.verdict !== x.j2.verdict, c = cartes();
  const noms = l => l.map(x => x.id).sort();
  return {
    desaccords: noms(v.filter(x => x.verdict === 'litige')),
    ouverts_un_cran: noms(v.filter(x => x.verdict === 'ouvert' && cran(x))),
    ouverts_sans_carte: noms(v.filter(x => x.verdict === 'ouvert' && !cran(x) && !c.has(x.id))),
    autres_un_cran: noms(v.filter(x => !['ouvert', 'litige'].includes(x.verdict) && cran(x))),
    tiennent: noms(v.filter(x => x.verdict === 'tient' && !cran(x))),
  };
}

export const lots = () => existsSync(revisions) ? readdirSync(revisions).filter(f => /^R-\d\d\.json$/.test(f)).sort().map(f => ({ nom: f.slice(0, 4), entrees: lire(resolve(revisions, f)) })) : [];

/** Tout ce qu'un attaquant ou un défenseur doit savoir sur les entrées d'un lot, dans un fichier hors de Git. */
function dossierLot(nom, ids) {
  const courant = enVigueur(nom), avant = lots().filter(l => rangLot(l.nom) < rangLot(nom));
  const propositions = lire(resolve(racine, 'data/propositions.json'));
  const passages = readdirSync(resolve(racine, 'data/traductions')).flatMap(f => lire(resolve(racine, 'data/traductions', f)).passages.map(p => ({ ...p, fichier: 'data/traductions/' + f })));
  const affirmations = readdirSync(resolve(racine, 'data/affirmations')).map(f => ({ ...lire(resolve(racine, 'data/affirmations', f)), fichier: 'data/affirmations/' + f }));
  mkdirSync(resolve(racine, '_tmp/lots'), { recursive: true });
  ecrire(resolve(racine, '_tmp/lots', nom + '.json'), ids.map(id => {
    const v = courant.get(id), { verdict_auteur, lot, ...e } = v.e;
    const deja = avant.flatMap(l => l.entrees.filter(r => r.id === id).map(r => ({ lot: l.nom, resume: r.resume, attaque: r.attaque, defense: r.defense, limite: r.limite,
      faits_controles: (r.controles ?? []).map(k => `${k.phrase_juste ?? k.fait} [${k.constat}] ${k.url ?? ''}`) })));
    return { ...e, version: v.version, verdict_actuel: v.verdict, avis_anciens_juges: [v.j1, v.j2].map(({ verdict, motif, alerte }) => ({ verdict, motif, alerte })), deja_tente: deja,
      corrections_proposees: propositions.filter(p => p.entrees.includes(id)).map(p => `${p.id} : ${p.constat} ${p.proposition}`),
      passages_anciens: passages.filter(p => (p.entrees ?? []).includes(id)).map(p => `${p.id} ${p.reference} (${p.fichier})`),
      affirmations_remontees: affirmations.filter(a => (a.entrees ?? []).includes(id)).map(a => `${a.id} ${a.affirmation} (${a.fichier})`) };
  }));
  console.log('_tmp/lots/' + nom + '.json', ids.length);
}

/** Réunit les faits avancés par les deux camps, numérotés, pour le vérificateur. */
function faits(nom) {
  const rang = new Map(); // MAX_FAITS=1 : le premier fait décisif de chaque camp, pour économiser
  const l = ['attaque', 'defense'].flatMap(c => lireSi(resolve(racine, '_tmp/lots', `${nom}_${c}.json`), []).flatMap(e => (e.faits ?? []).map(f => ({ id: e.id, avance_par: c, ...f }))));
  const tri = l.filter(f => f.decisif !== false && (!process.env.MAX_FAITS || (rang.set(f.id + f.avance_par, (rang.get(f.id + f.avance_par) ?? 0) + 1), rang.get(f.id + f.avance_par) <= Number(process.env.MAX_FAITS)))).sort((a, b) => a.id.localeCompare(b.id)).map((f, i) => ({ n: i + 1, ...f }));
  ecrire(resolve(racine, '_tmp/lots', nom + '_faits.json'), tri);
  console.log(nom, tri.length, 'faits,', tri.filter(f => f.decisif).length, 'décisifs');
}

/**
 * Assemble un lot à partir de l'attaque, de la défense, des contrôles et des choix de l'orchestrateur.
 * choix.json : { "O-001": { resume, reponse, replique, argument?, propositions? } }. « = » reprend le texte de l'attaquant
 * ou du défenseur tel quel ; { base: "=", changer: [["avant", "après"]] } le reprend avec des corrections.
 */
function assembler(nom, fichierChoix) {
  const sortie = resolve(revisions, nom + '.json');
  if (existsSync(resolve(revisions, nom + '_a_juger.json'))) throw new Error('déjà soumis aux juges');
  const tmp = f => lire(resolve(racine, '_tmp/lots', `${nom}_${f}.json`));
  const [att, def, listeFaits, controles] = [tmp('attaque'), tmp('defense'), tmp('faits'), tmp('controles')];
  const choix = lire(fichierChoix), par = new Map(args().map(e => [e.id, e])), courant = enVigueur(nom);
  const reg = resolve(racine, '04_Sources_et_References.md');
  let registre = readFileSync(reg, 'utf8').replace(/\r\n/g, '\n');
  const cle = u => u.replace(/^https?:\/\/(www\.)?/, '').replace(/#.*$/, '').replace(/\/$/, '');
  const connues = new Map([...registre.matchAll(/^\| (S-\d{3,4}) \|.*?(https?:\/\/[^\s|]+)/gm)].map(m => [cle(m[2]), m[1]]));
  let n = Math.max(3000, ...[...registre.matchAll(/^\| S-(3\d{3}) \|/gm)].map(m => Number(m[1])).filter(x => x < 3700)); // 3700 et plus : lots A12 et A13
  const lignes = [], net = s => String(s ?? '').replace(/[|\n]+/g, ' ').replace(/\s+/g, ' ').trim();
  const texteDe = (v, origine, id) => {
    if (v === '=') return origine;
    if (typeof v === 'string') return v;
    let s = v.base === '=' ? origine : v.base;
    for (const [a, b] of v.changer) { if (!s.includes(a)) throw new Error(`${id} : « ${a} » absent`); s = s.replace(a, () => b); }
    return s;
  };
  const entrees = att.map(a => {
    const c = choix[a.id], d = def.find(x => x.id === a.id);
    if (!c || !d) throw new Error(a.id + ' : choix ou défense absent');
    const mes = listeFaits.filter(f => f.id === a.id).map(f => ({ f, k: controles.find(k => k.n === f.n) }));
    const sources = new Set();
    for (const { k } of mes) {
      if (!k || !['exact', 'imprecis'].includes(k.constat) || !/^https?:/.test(k.url ?? '')) continue;
      let id = connues.get(cle(k.url));
      if (!id) {
        id = 'S-' + (++n); connues.set(cle(k.url), id);
        lignes.push(`| ${id} | ${net(k.reference)} | ${par.get(a.id).natures[0].replaceAll('_', ' ')} | verifie | ${k.url.trim()} | ${jour()}, CLAUDE : ${net(k.lu)} |`);
      }
      sources.add(id);
    }
    // Un argument déjà corrigé dans une version précédente garde sa correction.
    const ancien = courant.get(a.id)?.e, corrige = k => c[k] ?? (ancien && ancien[k] !== par.get(a.id)[k] ? ancien[k] : undefined);
    return { id: a.id, resume: c.resume, ...(corrige('argument') ? { argument: corrige('argument') } : {}), ...(corrige('cible') ? { cible: corrige('cible') } : {}), ...(c.neuf ? { neuf: c.neuf } : {}),
      reponse: texteDe(c.reponse ?? '=', a.reponse, a.id), replique: texteDe(c.replique ?? '=', d.replique, a.id),
      attaque: `${a.erreur.enonce} (${a.erreur.type === 'aucune' ? 'aucune erreur décisive trouvée' : 'type : ' + a.erreur.type}, force : ${a.force})`,
      defense: d.forme_forte, limite: d.limite, propositions: c.propositions ?? [],
      controles: mes.map(({ f, k }) => ({ fait: f.fait, avance_par: f.avance_par, constat: k?.constat ?? 'non_verifiable', phrase_juste: k?.phrase_juste, url: k?.url })), sources: [...sources] };
  });
  ecrire(sortie, entrees);
  if (lignes.length) writeFileSync(reg, registre.trimEnd() + '\n' + lignes.join('\n') + '\n');
  console.log(nom, entrees.length, 'entrées,', lignes.length, 'sources ajoutées');
}

/** Range des cartes (consigne_cartes.md) dans cartes.json ; leurs sources vont au registre, numéros 3152 à 3699. */
function rangerCartes(fichier) {
  const reg = resolve(racine, '04_Sources_et_References.md'), f = resolve(revisions, 'cartes.json'), carte = cartes();
  let registre = readFileSync(reg, 'utf8').replace(/\r\n/g, '\n');
  const cle = u => u.replace(/^https?:\/\/(www\.)?/, '').replace(/#.*$/, '').replace(/\/$/, ''), net = s => String(s ?? '').replace(/[|\n]+/g, ' ').replace(/\s+/g, ' ').trim();
  const connues = new Map([...registre.matchAll(/^\| (S-\d{3,4}) \|.*?(https?:\/\/[^\s|]+)/gm)].map(m => [cle(m[2]), m[1]]));
  let n = Math.max(3000, ...[...registre.matchAll(/^\| S-(3\d{3}) \|/gm)].map(m => Number(m[1])).filter(x => x < 3700));
  const lignes = [], par = new Map(args().map(e => [e.id, e]));
  for (const { sources, ...c } of lire(fichier)) {
    for (const k of ['decisive', 'croyant', 'incroyant', 'plus', 'moins']) if (!c[k]?.trim()) throw new Error(c.id + ' : champ vide ' + k);
    const ids = sources.map(x => {
      let id = connues.get(cle(x.url));
      if (!id) { id = 'S-' + (++n); connues.set(cle(x.url), id); lignes.push(`| ${id} | ${net(x.reference)} | ${par.get(c.id).natures[0].replaceAll('_', ' ')} | verifie | ${x.url.trim()} | ${jour()}, CLAUDE : ${net(x.lu)} |`); }
      return id;
    });
    carte.set(c.id, { ...c, sources: [...new Set(ids)] });
  }
  ecrire(f, [...carte.values()].sort((a, b) => a.id.localeCompare(b.id)));
  if (lignes.length) writeFileSync(reg, registre.trimEnd() + '\n' + lignes.join('\n') + '\n');
  console.log(carte.size, 'cartes,', lignes.length, 'sources ajoutées');
}

function verifier(seul) {
  const erreurs = [], ids = new Set(args().map(e => e.id)), vus = new Set();
  const registre = readFileSync(resolve(racine, '04_Sources_et_References.md'), 'utf8');
  for (const { nom, entrees } of lots()) {
    if (seul && nom !== seul) continue;
    for (const e of entrees) {
      const dire = m => erreurs.push(`${nom} ${e.id} ${m}`);
      if (!ids.has(e.id)) dire('inconnu');
      // Une tentative par entrée et par session : une dans R-01 à R-11, une à partir de R-12.
      const session = rangLot(nom) >= SESSION_2 ? 2 : 1;
      if (vus.has(session + e.id)) dire('déjà tenté dans un autre lot'); vus.add(session + e.id);
      if (session === 2 && !e.neuf?.trim()) dire('sans élément neuf : un second passage doit dire ce qu\'il apporte');
      for (const k of ['attaque', 'defense', 'reponse', 'replique', 'resume']) if (!e[k]?.trim()) dire('champ vide ' + k);
      for (const c of e.controles ?? []) if (!['exact', 'imprecis', 'faux', 'non_verifiable'].includes(c.constat)) dire('constat inconnu ' + c.constat);
      for (const s of e.sources ?? []) if (!registre.includes(`\n| ${s} |`)) dire(s + ' absente du registre');
      for (const k of ['reponse', 'replique']) if (/\bS-\d{3,4}\b/.test(e[k] ?? '')) dire('identifiant de source dans ' + k);
    }
  }
  return erreurs;
}

function aJuger(nom) {
  const f = resolve(revisions, nom + '_a_juger.json');
  if (existsSync(f)) throw new Error(f + ' existe déjà : ce que les juges ont lu ne se réécrit pas.');
  const lot = lots().find(l => l.nom === nom);
  const par = new Map(args().map(e => [e.id, e]));
  const aveugle = new Map(lire(resolve(dossier, 'aveugle.json')).map(e => [e.id, e]));
  const tentes = new Set(lots().flatMap(l => l.entrees.map(e => e.id)));
  const dejaTemoins = new Set(lots().flatMap(l => Object.values(lireSi(resolve(revisions, l.nom + '_codes.json'), {})).filter(c => c.temoin).map(c => c.id)));
  const n = Number(nom.slice(2));
  // Un témoin a été jugé par Claude et par Codex, et n'est retenté dans aucun lot déjà écrit.
  // Les entrées nouvelles de la session 2 (A14 et suivants) ne servent pas de témoins : elles viennent d'être jugées.
  const admis = version1().filter(e => (e.j2.juge ?? 'codex') === 'codex' && !tentes.has(e.id) && Number(e.lot.slice(1)) < 14).map(e => e.id);
  const possibles = admis.filter(id => !dejaTemoins.has(id)).sort();
  // Plus assez de témoins jamais utilisés : on reprend ceux des lots les plus anciens.
  const reprises = lots().flatMap(l => Object.values(lireSi(resolve(revisions, l.nom + '_codes.json'), {})).filter(c => c.temoin).map(c => c.id)).filter(id => admis.includes(id));
  const temoins = [...new Set([...melanger(possibles, GRAINE + 100 + n), ...reprises])].slice(0, 10);
  const items = melanger([
    ...lot.entrees.map(e => ({ id: e.id, temoin: false, e: { ...par.get(e.id), ...(e.argument ? { argument: e.argument } : {}), ...(e.cible ? { cible: e.cible } : {}), reponse: e.reponse, replique: e.replique } })),
    ...temoins.map(id => ({ id, temoin: true, e: aveugle.get(id) })),
  ], GRAINE + 200 + n);
  const code = i => `K${n}${String(i + 1).padStart(2, '0')}`;
  ecrire(resolve(revisions, nom + '_codes.json'), Object.fromEntries(items.map((x, i) => [code(i), { id: x.id, temoin: x.temoin }])));
  ecrire(f, items.map((x, i) => texte(x.e, code(i))));
  console.log(nom, lot.entrees.length, 'révisions et', temoins.length, 'témoins');
}

function juge(feuille, fichier) {
  const attendus = new Set(lire(feuille).map(e => e.code)), vus = new Set(), erreurs = [];
  for (const j of lire(fichier)) {
    if (!attendus.has(j.code)) erreurs.push(j.code + ' inconnu');
    if (vus.has(j.code)) erreurs.push(j.code + ' en double'); vus.add(j.code);
    if (!VERDICTS.includes(j.verdict)) erreurs.push(j.code + ' verdict invalide');
    if (!j.motif?.trim()) erreurs.push(j.code + ' sans motif');
  }
  for (const c of attendus) if (!vus.has(c)) erreurs.push(c + ' non jugé');
  const motifs = new Map();
  for (const j of lire(fichier)) { const m = j.motif?.trim(); if (motifs.has(m)) erreurs.push(`${j.code} et ${motifs.get(m)} : même motif, jugement en série ?`); motifs.set(m, j.code); }
  return erreurs;
}

/**
 * Résultats des révisions et stabilité des juges sur les témoins.
 * tentatives : une ligne par tentative, comparée au verdict en vigueur juste avant son lot.
 * entrees : une ligne par entrée, sa dernière tentative, avec « historique » (les précédentes) et « en_vigueur ».
 */
export function bilan() {
  const v1 = new Map(version1().map(e => [e.id, e])), courant = new Map([...v1].map(([id, v]) => [id, { verdict: v.verdict, j1: v.j1, j2: v.j2, version: 1 }]));
  const tentatives = [], temoins = { claude: [], codex: [] }, parLot = {}, c = cartes();
  const stable = l => l.length ? l.filter(t => t.avant === t.apres).length / l.length : null;
  for (const { nom, entrees: l } of lots()) {
    const { codes, a, b, codeDe } = lireAvis(nom), t = { claude: [], codex: [] };
    for (const [k, x] of Object.entries(codes)) if (x.temoin) {
      if (a.get(k)) t.claude.push({ id: x.id, avant: v1.get(x.id).j1.verdict, apres: a.get(k).verdict, motif: a.get(k).motif });
      if (b.get(k)) t.codex.push({ id: x.id, avant: v1.get(x.id).j2.verdict, apres: b.get(k).verdict, motif: b.get(k).motif });
    }
    temoins.claude.push(...t.claude); temoins.codex.push(...t.codex);
    parLot[nom] = { claude: stable(t.claude), codex: stable(t.codex) };
    const fragile = Object.values(parLot[nom]).some(x => x !== null && x < 0.8);
    for (const e of l) {
      const k = codeDe.get(e.id), ja = a.get(k), jb = b.get(k), avant = courant.get(e.id);
      const verdict = ja && jb ? trancher(ja.verdict, jb.verdict) : null;
      tentatives.push({ ...e, lot: nom, session: rangLot(nom) >= SESSION_2 ? 2 : 1, version: avant.version + 1, avant: avant.verdict, avant_claude: avant.j1, avant_codex: avant.j2, claude: ja, codex: jb, verdict, change: verdict !== null && verdict !== avant.verdict, fragile });
      if (verdict) courant.set(e.id, { verdict, j1: ja, j2: jb, version: avant.version + 1 });
    }
  }
  // Session 1 : le seuil de 80 % portait sur tous ses témoins ensemble. Session 2 : il porte sur chaque lot.
  const lots1 = Object.keys(parLot).filter(n => rangLot(n) < SESSION_2), nb = lots1.reduce((k, n) => k + Object.values(lireAvis(n).codes).filter(c => c.temoin).length, 0), t1 = q => stable(temoins[q].slice(0, nb));
  const fragile1 = ['claude', 'codex'].some(q => { const x = t1(q); return x !== null && x < 0.8; });
  for (const t of tentatives) if (t.session === 1) t.fragile = fragile1;
  const entrees = [...new Set(tentatives.map(t => t.id))].map(id => {
    const l = tentatives.filter(t => t.id === id);
    return { ...l.at(-1), historique: l.slice(0, -1), en_vigueur: courant.get(id).verdict, ...(c.has(id) ? { carte: c.get(id) } : {}) };
  });
  const stabilite = { claude: stable(temoins.claude), codex: stable(temoins.codex) };
  const fragile = Object.values(stabilite).some(x => x !== null && x < 0.8);
  return { entrees, tentatives, temoins, stabilite, stabiliteLots: parLot, fragile, cartes: c, sansNeuf: sansNeuf(), rectificatifs: rectificatifs() };
}

const NOM = { refute: 'Réfuté', affaibli: 'Affaibli', ouvert: 'Ouvert', tient: 'Tient', litige: 'Désaccord' };
const DEBUT = '<!-- revisions : écrit par revisions.mjs, ne pas modifier -->', FIN = '<!-- fin des revisions -->';
const DEBUT_2 = '<!-- session 2 : écrit par revisions.mjs, ne pas modifier -->', FIN_2 = '<!-- fin de la session 2 -->';

/** Section 4 : la session 2 (T-19). Totaux par entrée, comparés au verdict en vigueur juste avant. */
function pageSession2(b, titre) {
  const l = b.tentatives.filter(t => t.session === 2), jugees = l.filter(t => t.verdict), pct = x => x === null ? 'pas encore' : Math.round(100 * x) + ' %';
  const nouveaux = args().filter(e => Number(e.lot.slice(1)) >= 14), v = new Map(version1().map(e => [e.id, e.verdict]));
  const etat = resolus(), depart = resolus('R-12').filter(x => !nouveaux.some(e => e.id === x.id));
  const cle = ['refute', 'affaibli', 'ouvert', 'tient', 'litige'], faits = l.flatMap(t => t.controles ?? []), n = k => faits.filter(x => x.constat === k).length;
  const part = camp => { const x = etat.filter(e => e.sens === camp); return `${x.filter(e => e.resolu).length} sur ${x.length}`; };
  const partAvant = camp => { const x = depart.filter(e => e.sens === camp); return `${x.filter(e => e.resolu).length} sur ${x.length}`; };
  const lignesNeuves = camp => cle.map(k => nouveaux.filter(e => e.sens === camp && v.get(e.id) === k).length).join(' | ');
  const ligne = t => `| ${t.id} | ${titre.get(t.id)} | ${NOM[t.avant]} | ${t.verdict ? NOM[t.verdict] : 'à juger'}${t.fragile ? ' (fragile)' : ''} | ${t.neuf ?? ''} | ${t.resume} |`;
  return [DEBUT_2, '', '| | Résolus au départ | Résolus à la fin |', '| :--- | ---: | ---: |', `| Contre Dieu | ${partAvant('contre')} | ${part('contre')} |`, `| Pour Dieu | ${partAvant('pour')} | ${part('pour')} |`, '',
    `**Arguments nouveaux : ${nouveaux.length}** (${nouveaux.filter(e => e.sens === 'contre').length} contre, ${nouveaux.filter(e => e.sens === 'pour').length} pour), dont ${nouveaux.filter(e => v.has(e.id)).length} jugés.`, '',
    '| Nouveaux | Réfuté | Affaibli | Ouvert | Tient | Désaccord |', '| :--- | ---: | ---: | ---: | ---: | ---: |', `| Contre Dieu | ${lignesNeuves('contre')} |`, `| Pour Dieu | ${lignesNeuves('pour')} |`, '',
    `**Second passage : ${l.length} entrées**, ${jugees.length} rejugées, ${jugees.filter(t => t.change).length} verdicts changent. Faits contrôlés : ${faits.length}, dont ${n('exact')} exacts, ${n('imprecis')} imprécis, ${n('faux')} faux, ${n('non_verifiable')} non vérifiables. Cartes d'arguments ouverts : ${b.cartes.size}. Sans élément neuf : ${b.sansNeuf.length}.`, '',
    ...(Object.keys(b.stabiliteLots).some(k => rangLot(k) >= SESSION_2) ? ['Témoins, part des verdicts redonnés à l’identique :', '', '| Lot | Claude | Codex |', '| :--- | ---: | ---: |', ...Object.entries(b.stabiliteLots).filter(([k]) => rangLot(k) >= SESSION_2).map(([k, x]) => `| ${k} | ${pct(x.claude)} | ${pct(x.codex)} |`), ''] : []),
    ...(l.length ? ['### Second passage, entrée par entrée', '', '| Réf. | Argument | Avant | Après | Élément neuf | Ce qui a été tenté |', '| :--- | :--- | :--- | :--- | :--- | :--- |', ...l.map(ligne), ''] : []),
    ...(b.cartes.size ? ['### Arguments ouverts : la prémisse qui décide', '', '| Réf. | Argument | Prémisse décisive |', '| :--- | :--- | :--- |', ...[...b.cartes.values()].map(c => `| ${c.id} | ${titre.get(c.id)} | ${c.decisive} |`), ''] : []),
    ...(b.sansNeuf.length ? ['### Rien de neuf trouvé', '', '| Réf. | Argument | Date | Ce qui a été cherché |', '| :--- | :--- | :--- | :--- |', ...b.sansNeuf.map(x => `| ${x.id} | ${titre.get(x.id)} | ${x.date} | ${x.cherche} |`), ''] : []), FIN_2].join('\n');
}

export function page() {
  const f = resolve(racine, '01_Epistemologie_et_Limites/Dossier_Dieu/Revisions_des_Arguments.md');
  const b = bilan(), titre = new Map(args().map(e => [e.id, e.titre]));
  // Section 2 : la première session, telle qu'elle s'est terminée. Section 4 : la session 2.
  const premiere = b.tentatives.filter(t => t.session === 1), v = version1().filter(e => Number(e.lot.slice(1)) < 14), t1 = { claude: [], codex: [] };
  for (const l of lots().filter(x => rangLot(x.nom) < SESSION_2)) { const { codes, a, b: c } = lireAvis(l.nom), un = new Map(v.map(e => [e.id, e])); for (const [k, x] of Object.entries(codes)) if (x.temoin) { t1.claude.push(un.get(x.id).j1.verdict === a.get(k)?.verdict); t1.codex.push(un.get(x.id).j2.verdict === c.get(k)?.verdict); } }
  const moyenne = l => l.filter(Boolean).length / l.length, fragile1 = moyenne(t1.claude) < 0.8 || moyenne(t1.codex) < 0.8;
  const faits = premiere.flatMap(e => e.controles ?? []), n = k => faits.filter(x => x.constat === k).length, pct = x => Math.round(100 * x) + ' %';
  const changes = premiere.filter(e => e.change), restent = premiere.filter(e => e.verdict && !e.change);
  const compte = (camp, get) => ['refute', 'affaibli', 'ouvert', 'tient', 'litige'].map(k => v.filter(e => e.sens === camp && get(e) === k).length).join(' | ');
  const r2 = new Map(premiere.map(e => [e.id, e.verdict])), vigueur = e => r2.get(e.id) ?? e.verdict;
  const ligne = e => `| ${e.id} | ${titre.get(e.id)} | ${NOM[e.avant]} | ${e.verdict ? NOM[e.verdict] : 'à juger'} | ${e.resume} |`;
  const texte = [DEBUT, '', `**${premiere.length} tentatives : ${changes.length} verdicts changent, ${restent.length} résistent.** ${changes.filter(e => e.verdict === 'refute').length} argument nouvellement réfuté par les deux juges.`, '',
    '| | Réfuté | Affaibli | Ouvert | Tient | Désaccord |', '| :--- | ---: | ---: | ---: | ---: | ---: |',
    `| Contre Dieu, version 1 | ${compte('contre', e => e.verdict)} |`, `| Contre Dieu, après la première session | ${compte('contre', vigueur)} |`,
    `| Pour Dieu, version 1 | ${compte('pour', e => e.verdict)} |`, `| Pour Dieu, après la première session | ${compte('pour', vigueur)} |`, '',
    `Faits contrôlés à la source : ${faits.length}, dont ${n('exact')} exacts, ${n('imprecis')} imprécis (réécrits plus justement ou laissés de côté), ${n('faux')} faux, ${n('non_verifiable')} non vérifiables.`, '',
    `Témoins : Claude redonne son propre verdict dans ${pct(moyenne(t1.claude))} des cas (${t1.claude.length} témoins), Codex dans ${pct(moyenne(t1.codex))}. ${fragile1 ? 'Sous 80 % : les changements sont fragiles.' : 'Au-dessus du seuil de 80 % fixé d’avance.'}`, '',
    '### Ce qui a changé', '', '| Réf. | Argument | Avant | Après | Ce qui a été tenté |', '| :--- | :--- | :--- | :--- | :--- |', ...changes.map(ligne), '',
    '### Ce qui a résisté', '', '| Réf. | Argument | Avant | Après | Ce qui a été tenté |', '| :--- | :--- | :--- | :--- | :--- |', ...restent.map(ligne), '', FIN].join('\n');
  const s = readFileSync(f, 'utf8').replace(/\r\n/g, '\n'), i = s.indexOf(DEBUT), j = s.indexOf(FIN);
  if (i < 0 || j < i) throw new Error('repères absents de Revisions_des_Arguments.md');
  const suite = s.slice(0, i) + texte + s.slice(j + FIN.length), k = suite.indexOf(DEBUT_2), m = suite.indexOf(FIN_2);
  writeFileSync(f, k < 0 || m < k ? suite : suite.slice(0, k) + pageSession2(b, titre) + suite.slice(m + FIN_2.length));
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const [cmd, x, y, ...reste] = process.argv.slice(2);
  const rendre = e => { e.forEach(m => console.log(m)); console.log(e.length ? e.length + ' erreur(s)' : 'OK'); process.exitCode = e.length ? 1 : 0; };
  if (cmd === 'attente') attente();
  else if (cmd === 'integrer') integrer();
  else if (cmd === 'nouvelles') nouvelles(x);
  else if (cmd === 'integrer_nouvelles') integrerNouvelles(x);
  else if (cmd === 'page') page();
  else if (cmd === 'file') console.log(file().join(' '));
  else if (cmd === 'file2') console.log(JSON.stringify(file2(), null, 1));
  else if (cmd === 'resolus') { const l = resolus(), d = resolus('R-12'); for (const c of ['contre', 'pour']) { const x = l.filter(e => e.sens === c); console.log(c, x.filter(e => e.resolu).length, 'résolus sur', x.length, '(au départ', d.filter(e => e.sens === c && e.resolu).length + ')', 'restent :', x.filter(e => !e.resolu).map(e => e.id).join(' ')); } }
  else if (cmd === 'dossier') dossierLot(x, [y, ...reste]);
  else if (cmd === 'faits') faits(x);
  else if (cmd === 'assembler') assembler(x, resolve(y));
  else if (cmd === 'cartes') rangerCartes(resolve(x));
  else if (cmd === 'verifier') rendre(verifier(x));
  else if (cmd === 'a_juger') aJuger(x);
  else if (cmd === 'juge') rendre(juge(resolve(x), resolve(y)));
  else if (cmd === 'bilan') { const b = bilan(); console.log(JSON.stringify({ stabilite: b.stabilite, fragile: b.fragile, entrees: b.entrees.map(e => `${e.id} ${e.avant} -> ${e.verdict} (${e.claude?.verdict}/${e.codex?.verdict})`) }, null, 1)); }
  else { console.error('commande inconnue'); process.exitCode = 1; }
}
