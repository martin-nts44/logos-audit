#!/usr/bin/env node
/**
 * Lit les fichiers du dépôt et écrit src/generated/*.json. Seule source de vérité : les données du dépôt.
 *
 *   npm run importer
 *
 * Ne lit jamais data/raw. Ce que data/inventaire marque « non publiable » est retiré, puis contrôlé (outils/publiable.mjs).
 * S'arrête avec un message clair si une donnée obligatoire manque ou si une référence ne mène nulle part.
 */
import { execFileSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { existsSync, mkdirSync, readFileSync, readdirSync, renameSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { EXPRESSIONS_ORDINAIRES, Filtre, controler, sansCitation, sourcesBloquees, textesBloques } from './outils/publiable.mjs';
import { indexer, normaliser, ressemblances } from '../src/lib/recherche.ts';
import { VERSIONS, contenuAJour, lire as lireLangue, originaux } from './outils/langues.mjs';

const site = fileURLToPath(new URL('../', import.meta.url));
const racine = resolve(process.env.LOGOS_RACINE ?? resolve(site, '..'));
const sortie = resolve(process.env.LOGOS_GENERATED ?? resolve(site, 'src/generated'));

const VERDICTS = ['refute', 'affaibli', 'ouvert', 'tient', 'litige', 'attente'];
const EQUIPES = { JU: 'Judaïsme', CH: 'Christianisme', IS: 'Islam', HI: 'Hindouisme' };
const AXES = { livres: 'Livres', histoire: 'Histoire', theologie: 'Théologie', ciel: 'Ciel (astronomie et astrologie)', corps: 'Corps (anatomie et médecine)', archeologie: 'Archéologie', propheties: 'Prophéties et miracles' };

const erreurs = [], avertissements = [];
class Arret extends Error {}

const chemin = (...p) => resolve(racine, ...p);
function lire(f) {
  if (!existsSync(chemin(f))) throw new Arret(`Fichier manquant : ${f}. L'import a besoin de ce fichier.`);
  try { return JSON.parse(readFileSync(chemin(f), 'utf8').replace(/^\uFEFF/, '')); }
  catch (e) { throw new Arret(`Fichier illisible : ${f} n'est pas un JSON valide (${e.message}).`); }
}
const lireSi = (f, defaut) => existsSync(chemin(f)) ? lire(f) : defaut;
function dossier(d, motif) {
  if (!existsSync(chemin(d))) throw new Arret(`Dossier manquant : ${d}.`);
  const l = readdirSync(chemin(d)).filter(f => motif.test(f)).sort();
  if (!l.length) throw new Arret(`Dossier vide : ${d}.`);
  return l.map(f => ({ fichier: `${d}/${f}`, ...lire(`${d}/${f}`) }));
}
/** Importe un script du dépôt sans lui passer nos arguments (certains lisent process.argv au chargement). */
async function script(f) {
  const argv = process.argv;
  process.argv = argv.slice(0, 2);
  try { return await import(pathToFileURL(chemin(f)).href); }
  finally { process.argv = argv; }
}
function git(...args) {
  try { return execFileSync('git', ['-C', racine, ...args], { encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] }).trim(); }
  catch { return ''; }
}

const secondes = m => m.split(':').reduce((s, n) => s * 60 + Number(n), 0);
const lien = (url, minute) => `${url}${url.includes('?') ? '&' : '?'}t=${secondes(minute)}s`;
const compter = l => Object.fromEntries(VERDICTS.map(v => [v, l.filter(a => a.verdict === v).length]));
const trancher = (a, b, echelle) => { const i = echelle.indexOf(a), j = echelle.indexOf(b); return i < 0 || j < 0 ? 'attente' : Math.abs(i - j) > 1 ? 'litige' : echelle[Math.max(i, j)]; };

/**
 * Traditions d'un argument. Règle : les mots du titre et de la cible d'abord ; si aucun ne désigne une tradition,
 * la tradition des vidéos où l'argument a été entendu ; sinon « general ».
 */
const MOTS_TRADITIONS = {
  christianisme: /\b(chretien\w*|jesus|christ\w*|evangile\w*|nouveau testament|trinite|incarnation|eglise|catholi\w*|protestant\w*|orthodoxe|pape|paul|apotres?|resurrection|saint suaire|linceul|messie|peche originel|eucharistie|marie|lourdes|fatima|guadalupe|bible|biblique\w*|galilee|croisades|inquisition)\b/,
  judaisme: /\b(juif\w*|juda\w*|israel\w*|torah|talmud|tanakh|moise|mosaique|abraham|hebr\w*|ancien testament|genese|exode|deluge|jericho|canaan\w*|josue|david|isaie|daniel|ezechiel|tyr|prophete\w* d israel|bible|biblique\w*)\b/,
  islam: /\b(islam\w*|coran\w*|musulman\w*|mohammed|mahomet|muhammad|hadith\w*|kalam)\b/,
  hindouisme: /\b(hindou\w*|veda\w*|vedique\w*|vedanta|krishna|brahman|upanishad\w*|bhagavad|gita|karma)\b/,
  bouddhisme: /\b(bouddh\w*|nirvana)\b/,
  zoroastrisme: /\b(zoroastr\w*|avesta|mazd\w*)\b/,
};
const TRADITION_VIDEO = [[/catholi|christian/i, 'christianisme'], [/juda/i, 'judaisme'], [/^islam/i, 'islam'], [/hindou/i, 'hindouisme'], [/^bouddh/i, 'bouddhisme']];
function traditions(e, entendu, videos) {
  const t = normaliser(`${e.titre} ${e.cible}`);
  const mots = Object.keys(MOTS_TRADITIONS).filter(k => MOTS_TRADITIONS[k].test(t));
  if (mots.length) return mots;
  const vues = new Set(entendu.map(x => TRADITION_VIDEO.find(([r]) => r.test(videos.get(x.video).tradition))?.[1]).filter(Boolean));
  return vues.size ? [...vues].sort() : ['general'];
}

/** Registre des sources : tableau Markdown, plus data/debat/sources.json pour ce qui n'y serait pas encore. */
function registre() {
  const f = '04_Sources_et_References.md';
  if (!existsSync(chemin(f))) throw new Arret(`Fichier manquant : ${f} (registre des sources).`);
  const carte = new Map();
  for (const l of readFileSync(chemin(f), 'utf8').split(/\r?\n/)) {
    if (!/^\| S-\d{3,4} \|/.test(l)) continue;
    const c = l.replace(/^\|\s*|\s*\|\s*$/g, '').split(/\s*(?<!\\)\|\s*/).map(x => x.replace(/\\\|/g, '|').trim());
    if (c.length !== 6) { erreurs.push(`${f} : ligne ${c[0]} avec ${c.length} colonnes au lieu de 6`); continue; }
    const url = /https?:\/\/[^\s;]+/.exec(c[4])?.[0] ?? null;
    // Les étoiles d'italique du Markdown n'ont pas de sens hors de la page du coffre.
    carte.set(c[0], { id: c[0], reference: c[1].replace(/\*(.+?)\*/g, '$1'), url, statut: c[3], controle: c[5] });
  }
  if (!carte.size) throw new Arret(`${f} : aucune source lue, le format du tableau a changé.`);
  return carte;
}

async function importer() {
  const inventaire = dossier('data/inventaire', /^C-\d\d\.json$/);
  const bloques = textesBloques(inventaire);
  const filtre = new Filtre(bloques);

  const sources = registre();
  const debatSources = lire('data/debat/sources.json');
  for (const s of debatSources) if (!sources.has(s.id)) sources.set(s.id, { id: s.id, reference: s.reference, url: /^https?:/.test(s.url) ? s.url : null, statut: s.statut, controle: s.controle });
  const interdites = sourcesBloquees([...sources.values()], bloques);
  for (const [id, s] of sources) sources.set(id, filtre.source(s, interdites));
  const source = (ou, id) => { const s = sources.get(id); if (!s) erreurs.push(`${ou} cite la source ${id}, absente du registre`); return s; };
  const resoudre = (ou, l) => (l ?? []).map(id => source(ou, id)).filter(Boolean);

  // Arguments et avis
  const bruts = lire('_agents/scripts/dossier/arguments.json');
  const { LOTS } = await script('_agents/scripts/dossier.mjs');
  const [j1, j2] = [1, 2].map(n => new Map(lire(`_agents/scripts/dossier/juge_${n}.json`).map(j => [j.id, j])));
  const archive = new Map(lireSi('_agents/scripts/dossier/archive_juge_2_claude.json', []).map(j => [j.id, j]));

  let bilan = null;
  if (existsSync(chemin('_agents/scripts/revisions.mjs'))) {
    try {
      const m = await script('_agents/scripts/revisions.mjs');
      bilan = m.bilan();
    } catch (e) { avertissements.push(`Révisions ignorées : data/revisions ne se lit pas encore (${e.message}). Les verdicts affichés sont ceux de la version 1.`); }
  }
  const revisions = new Map((bilan?.entrees ?? []).map(e => [e.id, e]));

  // Vidéos
  const videosBrutes = dossier('data/videos', /^V-\d\d\.json$/);
  const videoDe = new Map(videosBrutes.map(v => [v.id, v]));
  const argVideo = new Map(videosBrutes.flatMap(v => v.arguments.map(a => [a.id, { v, a }])));
  const entendre = (ou, id) => {
    const x = argVideo.get(id);
    if (!x) { erreurs.push(`${ou} renvoie à ${id}, absent de data/videos`); return null; }
    return { id, video: x.v.id, titre: x.v.titre_reel, minute: x.a.minute, url: lien(x.v.url, x.a.minute) };
  };
  const tri = lire('data/tri.json');
  const entendus = new Map();
  const ajouter = (e, id) => { const l = entendus.get(e) ?? []; if (!l.some(x => x.id === id)) { const x = entendre(`tri.json (${e})`, id); if (x) l.push(x); } entendus.set(e, l); };
  const renvoisDe = new Map();
  const renvoyer = (id, e) => renvoisDe.set(id, [...new Set([...(renvoisDe.get(id) ?? []), e])]);
  for (const a of tri.arguments) for (const e of a.renvoi ?? []) { ajouter(e, a.id); renvoyer(a.id, e); }
  for (const g of tri.groupes) if (g.entree) for (const m of g.membres) { ajouter(g.entree, m); renvoyer(m, g.entree); }

  // Textes traduits et affirmations
  const controles = new Map(lire('data/traductions_controle.json').passages.map(p => [p.id, p]));
  const passages = dossier('data/traductions', /\.json$/).flatMap(g => g.passages.map(p => {
    const c = controles.get(p.id);
    const { entrees, sources: ids, comparaison, retraits, ...q } = filtre.passage(p);
    return {
      groupe: g.groupe, ...q, edition: q.edition ?? null, comparaison: comparaison ?? null, effet: q.effet ?? '',
      controle: c ? filtre.tout(`${p.id}.controle`, { constat: c.constat, note: c.note, litterale: c.b.litterale, lisible: c.b.lisible, confiance: c.b.confiance }) : null,
      arguments: entrees ?? [], sources: resoudre(p.id, ids), retraits,
    };
  })).sort((a, b) => a.id.localeCompare(b.id));
  const affirmations = dossier('data/affirmations', /^F-\d\d\.json$/).map(({ fichier, entrees, videos, ...f }) => ({
    ...filtre.tout(f.id, f),
    chaine: f.chaine.map((m, i) => ({ ...filtre.tout(`${f.id}.chaine[${i}]`, m), sources: resoudre(f.id, m.sources) })),
    explications: f.explications.map((x, i) => ({ ...filtre.tout(`${f.id}.explications[${i}]`, x), sources: resoudre(f.id, x.sources) })),
    arguments: entrees ?? [], entendu: (videos ?? []).map(id => entendre(f.id, id)).filter(Boolean),
  }));

  // Arguments
  const index = indexer(bruts.map(e => ({ id: e.id, champs: [{ texte: e.titre, poids: 3 }, { texte: e.cible, poids: 2 }, { texte: e.argument, poids: 1 }] })));
  const texteDe = new Map(bruts.map(e => [e.id, `${e.titre} ${e.titre} ${e.cible} ${e.argument}`]));
  const avisDe = (j, juge, version, plus = {}) => ({ juge, verdict: j.verdict, motif: j.motif, version, ...(j.alerte ? { alerte: j.alerte } : {}), ...plus });
  const argumentsSite = bruts.map(e => {
    const cadre = LOTS[e.lot];
    if (!cadre) throw new Arret(`${e.id} : lot ${e.lot} inconnu dans _agents/scripts/dossier.mjs.`);
    for (const k of ['titre', 'argument', 'cible', 'defenseur', 'reponse', 'replique', 'changerait']) if (!e[k]?.trim()) erreurs.push(`${e.id} : champ « ${k} » vide`);
    const [a, b] = [j1.get(e.id), j2.get(e.id)];
    const avis = [];
    if (a) avis.push(avisDe(a, 'Claude', 1));
    if (b) avis.push(avisDe(b, (b.juge ?? 'codex') === 'claude' ? 'Second Claude' : 'Codex', 1));
    if (archive.has(e.id)) avis.push(avisDe(archive.get(e.id), 'Second Claude', 1, { archive: true }));
    const verdict1 = a && b ? trancher(a.verdict, b.verdict, VERDICTS.slice(0, 4)) : 'attente';
    const versions = [{ numero: 1, argument: e.argument, reponse: e.reponse, replique: e.replique, verdict: verdict1, avis }];
    const tentatives = [];
    const r = revisions.get(e.id);
    if (r) {
      const avis2 = [...(r.claude ? [avisDe(r.claude, 'Claude', 2)] : []), ...(r.codex ? [avisDe(r.codex, 'Codex', 2)] : [])];
      versions.push({ numero: 2, argument: r.argument ?? e.argument, reponse: r.reponse, replique: r.replique, verdict: r.verdict ?? 'attente', avis: avis2 });
      tentatives.push({
        lot: r.lot, attaque: r.attaque, defense: r.defense, resume: r.resume,
        controles: (r.controles ?? []).map(c => ({ fait: c.fait ?? c.phrase_juste ?? c.enonce ?? '', constat: c.constat, ...(/^https?:/.test(c.url ?? '') ? { url: c.url } : {}) })),
        change: r.change === true, avant: r.avant, apres: r.verdict ?? null, fragile: bilan.fragile,
      });
    }
    // En vigueur : la dernière version jugée par Claude et par Codex.
    const jugees = versions.filter(v => v.verdict !== 'attente');
    const enVigueur = jugees.at(-1)?.verdict ?? 'attente';
    const courante = jugees.at(-1) ?? versions[0];
    const avancement = enVigueur === 'attente' ? 'examen' : r && r.verdict === null ? 'verification' : enVigueur === 'litige' ? 'revoir' : 'juge';
    const entendu = (entendus.get(e.id) ?? []).sort((x, y) => x.id.localeCompare(y.id));
    const citees = [...new Set([...e.sources, ...(r?.sources ?? [])])];
    return {
      id: e.id, camp: e.sens, titre: e.titre, defenseur: e.defenseur, cible: e.cible, domaine: cadre.titre, domaineCode: e.lot,
      natures: e.natures, traditions: traditions(e, entendu, videoDe), verdict: enVigueur, avancement, courante, versions, tentatives,
      changerait: e.changerait, sources: resoudre(e.id, citees), entendu,
      passages: passages.filter(p => p.arguments.includes(e.id)).map(p => p.id),
      affirmations: affirmations.filter(f => f.arguments.includes(e.id)).map(f => f.id),
      voisins: ressemblances(index, texteDe.get(e.id), 5, e.id).filter(x => x.score > 0.08).map(x => x.id),
    };
  });
  const connus = new Set(argumentsSite.map(a => a.id));
  for (const x of [...passages, ...affirmations]) for (const id of x.arguments) if (!connus.has(id)) erreurs.push(`${x.id} renvoie à l'argument ${id}, inconnu`);
  const libres = filtre.tout('arguments', argumentsSite);

  const videos = videosBrutes.map(({ fichier, sous_titres, vues, passages_douteux, titre_reel, ...v }) => ({
    ...v, titre: titre_reel,
    arguments: v.arguments.map(({ rapprochement, sources: ids, ...a }) => ({ ...a, citation: a.citation ?? null, url: lien(v.url, a.minute), arguments: renvoisDe.get(a.id) ?? rapprochement?.entrees ?? [], sources: ids ?? [] })),
    faits: (v.faits ?? []).map(f => ({ ...f, url: lien(v.url, f.minute), sources: f.sources ?? [] })),
  })).map(v => filtre.tout(v.id, v));

  // Débat entre religions
  const D = n => lire(`data/debat/${n}.json`);
  const [att, def, con, dj1, dj2] = [D('attaques'), D('defenses'), D('constats'), D('juge_1'), D('juge_2')];
  const sansId = ({ id, equipe, ...x }) => x;
  const constats = id => con.filter(c => c.id === id).map(sansId);
  const paire = (cle, champ, id) => [['Claude', dj1], ['Codex', dj2]].flatMap(([juge, j]) => j[cle].filter(v => v[champ] === id).map(({ [champ]: _, alerte, ...v }) => ({ juge, ...v })));
  const MIROIRS = ['propre', 'partiel', 'partage'], ISSUES = ['sans_reponse', 'partielle', 'repondue'];
  const debatArguments = D('arguments').map(a => {
    const avis = paire('verdicts', 'id', a.id), x = att.find(t => t.id === a.id), d = def.find(t => t.id === a.id);
    const [m, n] = avis.map(v => MIROIRS.indexOf(v.miroir));
    return {
      id: a.id, equipe: a.equipe, axe: a.axe, titre: a.titre, these: a.these, faits: a.faits,
      mots: a.mots.map((w, i) => filtre.mot(`${a.id}.mots[${i}]`, w, interdites)), contre_les_autres: a.contre_les_autres, limite: a.limite, divergences: a.divergences,
      attaque: x ? sansId(x) : null, defense: d ? sansId(d) : null, constats: constats(a.id),
      verdict: trancher(avis[0]?.verdict, avis[1]?.verdict, VERDICTS.slice(0, 4)), miroir: m === n ? MIROIRS[m] : Math.abs(m - n) === 1 ? 'partiel' : 'desaccord', avis,
    };
  });
  const debatQuestions = D('questions').map(q => {
    const avis = paire('questions', 'id', q.id), d = def.find(t => t.id === q.id), issue = trancher(avis[0]?.issue, avis[1]?.issue, ISSUES);
    return { ...q, reponse: d ? sansId(d) : null, constats: constats(q.id), issue: issue === 'litige' ? 'desaccord' : issue, avis };
  });
  const debat = filtre.tout('debat', {
    equipes: EQUIPES, axes: AXES, arguments: debatArguments, questions: debatQuestions,
    bilanAxes: Object.keys(AXES).map(axe => { const avis = paire('axes', 'axe', axe); return { axe, retenu: avis[0]?.mieux_etaye === avis[1]?.mieux_etaye ? avis[0]?.mieux_etaye : 'desaccord', avis }; }),
    bilanEquipes: Object.keys(EQUIPES).map(equipe => ({ equipe, avis: paire('equipes', 'equipe', equipe) })),
  });
  const citeesDebat = new Set(); JSON.stringify(debat, (k, v) => { if (k === 'sources' && Array.isArray(v)) v.forEach(s => citeesDebat.add(s)); return v; });
  debat.sources = Object.fromEntries([...citeesDebat].sort().map(id => [id, source('data/debat', id)]).filter(([, s]) => s));

  const textes = inventaire.map(t => bloques.some(b => b.id === t.id) ? sansCitation(t) : t).map(({ fichier, fichiers, ...t }) => ({
    ...t, date_composition: { ...t.date_composition, sources: resoudre(t.id, t.date_composition.sources) },
    plus_ancien_manuscrit: { ...t.plus_ancien_manuscrit, sources: resoudre(t.id, t.plus_ancien_manuscrit.sources) }, autres_sources: resoudre(t.id, t.autres_sources),
    passages: passages.filter(p => new RegExp(`\\b${t.id}\\b`).test(`${p.edition?.nom} ${p.temoin?.nom}`) || p.temoin?.acces === t.adresse).map(p => p.id),
  }));

  // Statistiques
  const groupe = (cles, de) => cles.map(code => { const l = libres.filter(a => de(a).includes(code)); return { code, total: l.length, verdicts: compter(l) }; }).filter(g => g.total);
  const ecart = libres.filter(a => a.courante.verdict !== 'attente').map(a => { const [x, y] = a.courante.avis.filter(v => !v.archive).map(v => VERDICTS.indexOf(v.verdict)); return Math.abs(x - y); });
  const tentees = libres.filter(a => a.tentatives.length), jugees = tentees.filter(a => a.tentatives[0].apres);
  const citees = new Map(libres.flatMap(a => a.sources).map(s => [s.id, s]));
  const importe = new Date().toISOString();
  const statistiques = {
    importe, total: libres.length,
    camps: Object.fromEntries(['contre', 'pour'].map(c => { const l = libres.filter(a => a.camp === c); return [c, { total: l.length, verdicts: compter(l) }]; })),
    domaines: Object.entries(LOTS).map(([code, c]) => { const l = libres.filter(a => a.domaineCode === code); return { code, titre: c.titre, camp: c.sens, total: l.length, verdicts: compter(l) }; }).filter(d => d.total),
    traditions: groupe([...Object.keys(MOTS_TRADITIONS), 'general'], a => a.traditions),
    natures: groupe([...new Set(libres.flatMap(a => a.natures))].sort(), a => a.natures),
    avancement: Object.fromEntries(['propose', 'verification', 'examen', 'juge', 'revoir'].map(k => [k, libres.filter(a => a.avancement === k).length])),
    juges: { total: ecart.length, accord: ecart.filter(e => e === 0).length, unCran: ecart.filter(e => e === 1).length, desaccord: ecart.filter(e => e > 1).length },
    tentatives: {
      total: tentees.length, jugees: jugees.length, changees: jugees.filter(a => a.tentatives[0].change).length, inchangees: jugees.filter(a => !a.tentatives[0].change).length,
      fragile: bilan?.fragile ?? false, stabilite: bilan?.stabilite ?? { claude: null, codex: null }, temoins: { claude: bilan?.temoins.claude.length ?? 0, codex: bilan?.temoins.codex.length ?? 0 },
    },
    sources: { total: citees.size, verifiees: [...citees.values()].filter(s => s.statut === 'verifie').length, aVerifier: [...citees.values()].filter(s => s.statut !== 'verifie').length },
    corpus: { textes: textes.length, passages: passages.length, affirmations: affirmations.length, videos: videos.length, argumentsEntendus: argVideo.size, debat: debatArguments.length, questions: debatQuestions.length },
  };

  // Changements : verdicts rejugés, puis les derniers enregistrements du dépôt sur les données.
  const NOM = { refute: 'réfuté', affaibli: 'affaibli', ouvert: 'ouvert', tient: 'tient', litige: 'juges en désaccord' };
  const jour = f => git('log', '-1', '--format=%cs', '--', f) || importe.slice(0, 10);
  // À date égale, un verdict changé passe avant une tentative sans effet.
  const parVerdict = [...jugees].sort((a, b) => Number(b.tentatives[0].change) - Number(a.tentatives[0].change)).map(a => { const t = a.tentatives[0]; return { date: jour(`data/revisions/${t.lot}_codex.json`), id: a.id, titre: a.titre, avant: t.avant, apres: t.apres, quoi: t.change ? `Verdict changé, de « ${NOM[t.avant]} » à « ${NOM[t.apres]} »` : `Nouvelle tentative, verdict inchangé (« ${NOM[t.apres]} »)` }; }).map(c => ({ ...c, texte: `${c.quoi} : ${c.titre}` }));
  const parGit = git('log', '-25', '--no-merges', '--format=%cs%x09%s', '--', 'data', '_agents/scripts/dossier').split('\n').filter(l => l && !/\bT-14\b|^\S+\tFusion/.test(l)).map(l => {
    const [date, sujet] = l.split('\t');
    const texte = sujet.replace(/\bT-\d\d(, T-\d\d)*( : )?/g, '').replace(/\s*\(S-\d+ à S-\d+\)/g, '').replace(/\s+/g, ' ').replace(/^[\s:;,]+/, '').trim();
    return { date, texte: texte.charAt(0).toUpperCase() + texte.slice(1) };
  });
  const changements = [...parVerdict, ...parGit].sort((a, b) => b.date.localeCompare(a.date));

  if (erreurs.length) throw new Arret(`${erreurs.length} donnée(s) à corriger :\n- ${erreurs.slice(0, 40).join('\n- ')}${erreurs.length > 40 ? '\n- …' : ''}`);

  const donnees = {
    arguments: libres, passages, affirmations, videos, debat, textes, sources: [...sources.values()], statistiques, changements,
    progres: lireSi('MEMOIRE/progres.json', null),
  };
  const fuites = controler(donnees, filtre, { autorises: EXPRESSIONS_ORDINAIRES });
  if (fuites.length) throw new Arret(`Des extraits non publiables seraient affichés :\n- ${fuites.slice(0, 20).join('\n- ')}`);

  donnees.miroir = lireSi('data/miroir/resultats.json', null);
  donnees.meta = { importe, empreinte: createHash('sha256').update(JSON.stringify(libres)).digest('hex').slice(0, 16), commit: git('rev-parse', '--short', 'HEAD') || null, retraits: filtre.retires.map(({ ou, id }) => ({ ou, id })), avertissements };
  // Version simple et langues : seules les fiches à jour passent. Le détail de ce qui manque : npm run langues.
  const sourcesLangues = originaux(donnees), langues = {};
  for (const code of VERSIONS) {
    const { bon, perimes, absents } = contenuAJour(code, sourcesLangues);
    langues[code] = { interface: lireLangue(code, 'interface'), contenu: bon };
    if (perimes.length || absents.length) avertissements.push(`Version « ${code} » : ${perimes.length} fiche(s) à revoir, ${absents.length} à écrire. Le site montre le français à leur place.`);
  }
  mkdirSync(resolve(sortie, 'langues'), { recursive: true });
  for (const [code, v] of Object.entries(langues)) writeFileSync(resolve(sortie, 'langues', `${code}.json`), JSON.stringify(v));
  for (const [nom, v] of Object.entries(donnees)) {
    const f = resolve(sortie, `${nom}.json`);
    writeFileSync(f + '.neuf', JSON.stringify(v));
    renameSync(f + '.neuf', f);
  }
  return donnees;
}

try {
  const d = await importer();
  const s = d.statistiques;
  for (const a of avertissements) console.warn('Attention : ' + a);
  console.log(`Import réussi : ${s.total} arguments, ${s.corpus.passages} passages, ${s.corpus.affirmations} affirmations, ${s.corpus.videos} vidéos, ${s.corpus.debat} arguments du débat, ${d.sources.length} sources.`);
  console.log(`Révisions : ${s.tentatives.total} tentative(s), ${s.tentatives.jugees} rejugée(s). Contrôle des droits : ${d.meta.retraits.length} extrait(s) retiré(s), aucune fuite.`);
} catch (e) {
  if (!(e instanceof Arret)) throw e;
  console.error('Import arrêté. ' + e.message);
  process.exitCode = 1;
}
