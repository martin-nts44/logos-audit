#!/usr/bin/env node
/**
 * Dossier « pour et contre Dieu » (T-09).
 *
 *   node _agents/scripts/dossier.mjs verifier <fichier.json>   contrôle un lot d'auteur
 *   node _agents/scripts/dossier.mjs ajouter <lot.json>        ajoute un lot aux données et affiche ses sources
 *   node _agents/scripts/dossier.mjs juge <fichier.json> [partie.json]   contrôle un fichier de jugements
 *   node _agents/scripts/dossier.mjs bilan                     calcule les verdicts finaux et les statistiques
 *   node _agents/scripts/dossier.mjs fiches                    écrit les fiches, la liste publique et les tableaux du README
 *
 * Données : _agents/scripts/dossier/{arguments,juge_1,juge_2}.json. Juge 1 : Claude. Juge 2 : Codex.
 * archive_juge_2_claude.json : 75 anciens avis d'un second Claude, remplacés par ceux de Codex le 2026-12-29.
 * Versions 2 et tentatives de réfutation (T-13) : data/revisions/, lues par revisions.mjs.
 */
import { existsSync, mkdirSync, readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { bilan as bilanRevisions, page as pageRevisions } from './revisions.mjs';

const racine = fileURLToPath(new URL('../../', import.meta.url));
const donnees = resolve(racine, '_agents/scripts/dossier');
const sortie = resolve(racine, '01_Epistemologie_et_Limites/Dossier_Dieu');
// Date de la dernière modification des données, à changer à la main : les fiches restent identiques d'un jour à l'autre.
const JOUR = '2026-12-31';
const lire = f => JSON.parse(readFileSync(f, 'utf8').replace(/^\uFEFF/, ''));
const ecrire = (f, o) => writeFileSync(f, JSON.stringify(o, null, 1) + '\n');

export const VERDICTS = ['refute', 'affaibli', 'ouvert', 'tient'];
const NATURES = ['logique', 'mathematiques', 'informatique', 'science', 'histoire', 'archeologie',
  'critique_textuelle', 'theologie', 'philosophie', 'sciences_humaines'];
const TEXTES = ['titre', 'argument', 'defenseur', 'cible', 'reponse', 'replique', 'changerait'];

export const LOTS = {
  A1: { sens: 'contre', titre: 'Le mal, la souffrance et l’enfer', fiche: 'Objections_Mal_et_Souffrance', ids: ['O', 1, 25], src: [160, 184] },
  A2: { sens: 'contre', titre: 'Dieu caché, religions multiples, psychologie', fiche: 'Objections_Dieu_Cache_et_Psychologie', ids: ['O', 26, 50], src: [185, 209] },
  A3: { sens: 'contre', titre: 'Cohérence des attributs, logique, maths, informatique', fiche: 'Objections_Coherence_et_Logique', ids: ['O', 51, 75], src: [210, 234] },
  A4: { sens: 'contre', titre: 'Sciences de la nature', fiche: 'Objections_Sciences', ids: ['O', 76, 100], src: [235, 259] },
  A5: { sens: 'contre', titre: 'Ancien Testament, histoire et archéologie', fiche: 'Objections_Ancien_Testament', ids: ['O', 101, 125], src: [260, 284] },
  A6: { sens: 'contre', titre: 'Jésus, Nouveau Testament, miracles, Église', fiche: 'Objections_Nouveau_Testament', ids: ['O', 126, 150], src: [285, 309] },
  A7: { sens: 'contre', titre: 'Morale, méthode et critique de la religion', fiche: 'Objections_Morale_et_Methode', ids: ['O', 151, 175], src: [310, 334] },
  A8: { sens: 'pour', titre: 'Arguments philosophiques pour Dieu', fiche: 'Preuves_Philosophiques', ids: ['P', 1, 25], src: [335, 359] },
  A9: { sens: 'pour', titre: 'Arguments scientifiques et historiques pour Dieu', fiche: 'Preuves_Scientifiques_et_Historiques', ids: ['P', 26, 50], src: [360, 384] },
  // T-10 : arguments relevés dans des vidéos et absents des 225 premières entrées.
  A10: { sens: 'contre', titre: 'Objections entendues en ligne', fiche: 'Objections_Entendues_en_Ligne', ids: ['O', 176, 188], src: [2700, 2749] },
  A11: { sens: 'pour', titre: 'Arguments pour Dieu entendus en ligne', fiche: 'Preuves_Entendues_en_Ligne', ids: ['P', 51, 63], src: [2750, 2799] },
  // T-13 : quatre sujets restés en « doute » au tri de T-10, et des pistes nouvelles. Les versions 2 utilisent S-3001 à S-3699.
  A12: { sens: 'contre', titre: 'Objections nouvelles', fiche: 'Objections_Nouvelles', ids: ['O', 189, 196], src: [3700, 3749] },
  A13: { sens: 'pour', titre: 'Arguments nouveaux pour Dieu', fiche: 'Preuves_Nouvelles', ids: ['P', 64, 71], src: [3750, 3799] },
  // T-19 (session 2) : 12 numéros et 50 sources réservés par lot ; un numéro resté vide n'est pas une erreur.
  A14: { sens: 'contre', titre: 'Affirmations répandues contre Dieu, vérifiées', fiche: 'Objections_Repandues', ids: ['O', 197, 208], src: [5001, 5050] },
  A15: { sens: 'pour', titre: 'Affirmations répandues pour Dieu, vérifiées', fiche: 'Preuves_Repandues', ids: ['P', 72, 83], src: [5051, 5100] },
  A16: { sens: 'contre', titre: 'Objections de fond, seconde série', fiche: 'Objections_de_Fond', ids: ['O', 209, 220], src: [5101, 5150] },
  A17: { sens: 'pour', titre: 'Arguments de fond pour Dieu, seconde série', fiche: 'Preuves_de_Fond', ids: ['P', 84, 95], src: [5151, 5200] },
  A18: { sens: 'contre', titre: 'Thèses resserrées après un désaccord entre juges', fiche: 'Objections_Resserrees', ids: ['O', 221, 226], src: [5201, 5250] },
  A19: { sens: 'pour', titre: 'Thèses modestes pour Dieu ou pour une religion', fiche: 'Preuves_Modestes', ids: ['P', 96, 107], src: [5251, 5300] },
  A20: { sens: 'contre', titre: 'Thèses modestes contre Dieu ou contre une doctrine', fiche: 'Objections_Modestes', ids: ['O', 227, 238], src: [5301, 5350] },
  A21: { sens: 'contre', titre: 'Affirmations répandues contre Dieu, seconde série', fiche: 'Objections_Repandues_2', ids: ['O', 239, 250], src: [5351, 5400] },
  A22: { sens: 'pour', titre: 'Affirmations répandues pour Dieu, seconde série', fiche: 'Preuves_Repandues_2', ids: ['P', 108, 119], src: [5401, 5450] },
  A23: { sens: 'contre', titre: 'Objections d’autres traditions et d’autres époques', fiche: 'Objections_Autres_Traditions', ids: ['O', 251, 262], src: [5451, 5500] },
  A24: { sens: 'pour', titre: 'Arguments d’autres traditions et d’autres époques', fiche: 'Preuves_Autres_Traditions', ids: ['P', 120, 131], src: [5501, 5550] },
  A25: { sens: 'contre', titre: 'Affirmations répandues contre Dieu, troisième série', fiche: 'Objections_Repandues_3', ids: ['O', 263, 274], src: [5551, 5600] },
  A26: { sens: 'pour', titre: 'Affirmations répandues pour Dieu, troisième série', fiche: 'Preuves_Repandues_3', ids: ['P', 132, 143], src: [5601, 5650] },
  A27: { sens: 'contre', titre: 'Affirmations répandues contre Dieu, quatrième série', fiche: 'Objections_Repandues_4', ids: ['O', 275, 286], src: [5651, 5700] },
  A28: { sens: 'pour', titre: 'Affirmations répandues pour Dieu, quatrième série', fiche: 'Preuves_Repandues_4', ids: ['P', 144, 155], src: [5701, 5750] },
  A29: { sens: 'contre', titre: 'Objections de fond, seconde série', fiche: 'Objections_de_Fond_2', ids: ['O', 287, 298], src: [5751, 5800] },
  A30: { sens: 'pour', titre: 'Arguments de fond pour Dieu, seconde série', fiche: 'Preuves_de_Fond_2', ids: ['P', 156, 167], src: [5801, 5850] },
  A31: { sens: 'contre', titre: 'Objections de fond, troisième série', fiche: 'Objections_de_Fond_3', ids: ['O', 299, 310], src: [5851, 5900] },
  A32: { sens: 'pour', titre: 'Arguments de fond pour Dieu, troisième série', fiche: 'Preuves_de_Fond_3', ids: ['P', 168, 179], src: [5901, 5950] },
  A33: { sens: 'contre', titre: 'Thèses resserrées contre Dieu ou contre une doctrine, seconde série', fiche: 'Objections_Resserrees_2', ids: ['O', 311, 322], src: [5951, 5999] },
  A34: { sens: 'pour', titre: 'Thèses resserrées pour Dieu, seconde série', fiche: 'Preuves_Resserrees_2', ids: ['P', 180, 191], src: [6001, 6050] },
  A35: { sens: 'contre', titre: 'Histoire et textes anciens, contre Dieu ou contre une doctrine', fiche: 'Objections_Histoire_et_Textes', ids: ['O', 323, 334], src: [6051, 6100] },
  A36: { sens: 'pour', titre: 'Témoins, textes anciens et expérience, pour Dieu ou pour une religion', fiche: 'Preuves_Temoins_et_Textes', ids: ['P', 192, 203], src: [6101, 6150] },
};

const numero = id => Number(id.slice(2));
const registreIds = () => new Set([...readFileSync(resolve(racine, '04_Sources_et_References.md'), 'utf8')
  .matchAll(/^\| (S-\d{3,4}) \|/gm)].map(m => m[1]));

/** T-10 : où un argument a été entendu, et les passages traduits qui le concernent. Le texte jugé n'est pas modifié. */
function renvois() {
  const lireSi = f => existsSync(resolve(racine, f)) ? lire(resolve(racine, f)) : null;
  const tri = lireSi('data/tri.json');
  const carte = new Map();
  if (!tri) return carte;
  const mettre = (id, cle, texte) => { const c = carte.get(id) ?? { videos: [], passages: [], affirmations: [] }; if (!c[cle].includes(texte)) c[cle].push(texte); carte.set(id, c); };
  const videos = new Map();
  const minute = id => {
    const v = id.slice(0, 4);
    if (!videos.has(v)) videos.set(v, lire(resolve(racine, 'data/videos', v + '.json')));
    const { url, arguments: l } = videos.get(v);
    const m = l.find(a => a.id === id).minute;
    return `[${v} à ${m}](${url}&t=${m.split(':').reduce((s, n) => s * 60 + Number(n), 0)}s)`;
  };
  for (const a of tri.arguments) for (const e of a.renvoi ?? []) mettre(e, 'videos', minute(a.id));
  for (const g of tri.groupes) if (g.entree) for (const m of g.membres) mettre(g.entree, 'videos', minute(m));
  const dossier = d => existsSync(resolve(racine, d)) ? readdirSync(resolve(racine, d)).filter(f => f.endsWith('.json')).sort().map(f => lire(resolve(racine, d, f))) : [];
  for (const g of dossier('data/traductions')) for (const p of g.passages) for (const e of p.entrees ?? []) mettre(e, 'passages', `${p.id} (${p.reference})`);
  for (const f of dossier('data/affirmations')) for (const e of f.entrees ?? []) mettre(e, 'affirmations', `${f.id} (${f.affirmation})`);
  return carte;
}

function verifier(fichier) {
  const lot = lire(fichier);
  const erreurs = [];
  const cadre = LOTS[lot.lot];
  if (!cadre) return ['lot inconnu ' + lot.lot];
  const connues = registreIds();
  const nouvelles = new Set();
  for (const s of lot.sources ?? []) {
    const n = numero(s.id ?? 'S-0');
    if (!/^S-\d{3,4}$/.test(s.id ?? '') || n < cadre.src[0] || n > cadre.src[1]) erreurs.push(s.id + ' hors de la plage du lot');
    if (nouvelles.has(s.id)) erreurs.push(s.id + ' en double');
    nouvelles.add(s.id);
    if (!['verifie', 'a_verifier'].includes(s.statut)) erreurs.push(s.id + ' statut invalide');
    if (s.statut === 'verifie' && !/https?:\/\/[^\s]+/.test(s.url ?? '')) erreurs.push(s.id + ' sans URL');
    for (const k of ['reference', 'domaine', 'controle']) {
      if (!s[k]?.trim()) erreurs.push(s.id + ' champ vide ' + k);
      if (/[|\n]/.test(s[k] ?? '')) erreurs.push(s.id + ' barre verticale ou retour à la ligne dans ' + k);
    }
  }
  const vus = new Set();
  const citees = new Set();
  for (const e of lot.entrees ?? []) {
    const n = numero(e.id ?? 'X-0');
    if (!new RegExp('^' + cadre.ids[0] + '-\\d{3}$').test(e.id ?? '') || n < cadre.ids[1] || n > cadre.ids[2]) erreurs.push(e.id + ' hors de la plage du lot');
    if (vus.has(e.id)) erreurs.push(e.id + ' en double');
    vus.add(e.id);
    for (const k of TEXTES) if (typeof e[k] !== 'string' || !e[k].trim()) erreurs.push(e.id + ' champ vide ' + k);
    if (!Array.isArray(e.natures) || !e.natures.length || e.natures.some(x => !NATURES.includes(x))) erreurs.push(e.id + ' natures invalides');
    if (!VERDICTS.includes(e.verdict_auteur)) erreurs.push(e.id + ' verdict invalide');
    if (!Array.isArray(e.sources) || !e.sources.length) erreurs.push(e.id + ' sans source');
    for (const s of e.sources ?? []) {
      citees.add(s);
      if (!connues.has(s) && !nouvelles.has(s)) erreurs.push(e.id + ' cite ' + s + ', absente du registre et du lot');
    }
    for (const k of TEXTES) if (/\bS-\d{3,4}\b/.test(e[k] ?? '')) erreurs.push(e.id + ' : mettre les identifiants dans « sources », pas dans ' + k);
  }
  for (const s of nouvelles) if (!citees.has(s)) erreurs.push(s + ' jamais citée');
  return erreurs;
}

/** Ajoute ou remplace un lot. Le texte déjà soumis aux juges (aveugle.json) n'est jamais réécrit. */
function ajouter(fichier) {
  const erreurs = verifier(fichier);
  if (erreurs.length) return erreurs;
  const lot = lire(fichier);
  const charger = f => existsSync(resolve(donnees, f)) ? lire(resolve(donnees, f)) : [];
  mkdirSync(donnees, { recursive: true });
  // Un ajout à un lot existant garde ses autres entrées : seules celles du fichier sont remplacées.
  const remplacees = new Set(lot.entrees.map(e => e.id)), autres = charger('arguments.json').filter(e => !remplacees.has(e.id));
  const entrees = lot.entrees.map(e => ({ ...e, lot: lot.lot, sens: LOTS[lot.lot].sens }));
  ecrire(resolve(donnees, 'arguments.json'), [...autres, ...entrees].sort((a, b) => a.id.localeCompare(b.id)));
  // Les juges ne voient ni le verdict de l'auteur, ni les sources (elles trahissent parfois le camp).
  const aveugle = charger('aveugle.json');
  const soumis = new Set(aveugle.map(e => e.id));
  const nouveaux = entrees.filter(e => !soumis.has(e.id)).map(({ id, titre, argument, cible, reponse, replique }) =>
    ({ id, titre, argument, cible, reponse, replique }));
  ecrire(resolve(donnees, 'aveugle.json'), [...aveugle, ...nouveaux]);
  const connues = registreIds();
  const lignes = lot.sources.filter(s => !connues.has(s.id)).sort((a, b) => a.id.localeCompare(b.id))
    .map(s => `| ${s.id} | ${s.reference} | ${s.domaine} | ${s.statut} | ${s.url ?? ''} | ${s.controle} |`);
  if (lignes.length) console.log('Lignes à ajouter à la fin de 04_Sources_et_References.md :\n' + lignes.join('\n'));
  return [];
}

function verifierJuge(fichier, partie) {
  const attendus = new Set(lire(partie ? resolve(partie) : resolve(donnees, 'aveugle.json')).map(e => e.id));
  const erreurs = [];
  const vus = new Set();
  for (const j of lire(fichier)) {
    if (!attendus.has(j.id)) erreurs.push(j.id + ' inconnu');
    if (vus.has(j.id)) erreurs.push(j.id + ' en double');
    vus.add(j.id);
    if (!VERDICTS.includes(j.verdict)) erreurs.push(j.id + ' verdict invalide');
    if (!j.motif?.trim()) erreurs.push(j.id + ' sans motif');
  }
  for (const id of attendus) if (!vus.has(id)) erreurs.push(id + ' non jugé');
  return erreurs;
}

/** Règle fixée d'avance : deux juges d'accord donnent le verdict ; écart d'un cran, le plus prudent ; au-delà, litige. */
export function trancher(a, b) {
  const rang = v => ['refute', 'affaibli', 'ouvert', 'tient'].indexOf(v);
  if (a === b) return a;
  if (Math.abs(rang(a) - rang(b)) > 1) return 'litige';
  return rang(a) > rang(b) ? a : b;
}

function kappa(paires) {
  const n = paires.length;
  const accord = paires.filter(([a, b]) => a === b).length / n;
  const part = (k, v) => paires.filter(p => p[k] === v).length / n;
  const hasard = VERDICTS.reduce((s, v) => s + part(0, v) * part(1, v), 0);
  return { accord, kappa: (accord - hasard) / (1 - hasard) };
}

function bilan() {
  const args = lire(resolve(donnees, 'arguments.json'));
  const [j1, j2] = ['juge_1.json', 'juge_2.json'].map(f => new Map(lire(resolve(donnees, f)).map(j => [j.id, j])));
  const rev = bilanRevisions(), revisions = new Map(rev.entrees.map(e => [e.id, e]));
  const lignes = args.map(e => {
    const a = j1.get(e.id), b = j2.get(e.id);
    // Sans second juge, le verdict du premier est provisoire et compté à part.
    const verdict = a && b ? trancher(a.verdict, b.verdict) : (a ?? b)?.verdict ?? 'attente';
    // Le verdict en vigueur est celui de la dernière version jugée par Claude et par Codex.
    const revision = revisions.get(e.id);
    return { ...e, carte: rev.cartes.get(e.id), rectificatifs: rev.rectificatifs.filter(r => r.id === e.id), juge_1: a ?? b, juge_2: a ? b : undefined, provisoire: !(a && b), verdict, revision, en_vigueur: revision?.en_vigueur ?? verdict };
  });
  const compter = (l, f) => Object.fromEntries([...VERDICTS, 'litige'].map(v => [v, l.filter(e => f(e) === v).length]));
  const stats = {};
  for (const sens of ['contre', 'pour']) {
    const l = lignes.filter(e => e.sens === sens && e.juge_1);
    const d = l.filter(e => !e.provisoire);
    stats[sens] = {
      total: l.length,
      deux_juges: d.length,
      auteur: compter(l, e => e.verdict_auteur),
      juge_1: compter(l, e => e.juge_1.verdict),
      juge_1_meme_base: compter(d, e => e.juge_1.verdict),
      juge_2: compter(d, e => e.juge_2.verdict),
      final_deux_juges: compter(d, e => e.verdict),
      final_provisoire: compter(l.filter(e => e.provisoire), e => e.verdict),
      ...kappa(d.map(e => [e.juge_1.verdict, e.juge_2.verdict])),
    };
  }
  stats.ensemble = kappa(lignes.filter(e => !e.provisoire).map(e => [e.juge_1.verdict, e.juge_2.verdict]));
  const parJuge = nom => lignes.filter(e => !e.provisoire && (e.juge_2.juge ?? 'codex') === nom);
  for (const nom of ['codex', 'claude']) {
    const l = parJuge(nom);
    if (l.length) stats['second_juge_' + nom] = { total: l.length, ...kappa(l.map(e => [e.juge_1.verdict, e.juge_2.verdict])) };
  }
  stats.en_vigueur = Object.fromEntries(['contre', 'pour'].map(s => [s, compter(lignes.filter(e => e.sens === s), e => e.en_vigueur)]));
  stats.par_lot = Object.fromEntries(Object.keys(LOTS).map(k => [k, compter(lignes.filter(e => e.lot === k), e => e.verdict)]));
  return { lignes, stats };
}

const ETIQUETTE = {
  refute: 'Réfuté', affaibli: 'Affaibli', ouvert: 'Ouvert', tient: 'Tient', litige: 'Juges en désaccord',
  attente: 'Pas encore jugé',
};

const suffixe = e => e.provisoire && e.juge_1 ? ' (provisoire)' : '';

const CONSTAT = { exact: 'exact', imprecis: 'imprécis', faux: 'faux', non_verifiable: 'non vérifiable' };

/** Carte d'un argument ouvert (T-19) : ce qui décide, et ce qui ferait basculer. */
const carteDe = e => e.carte ? [`### ${e.id}, ce qui décide`, '', `- **Prémisses :** ${e.carte.premisses.join(' ; ')}`, `- **Prémisse décisive :** ${e.carte.decisive}`,
  `- **Pourquoi un croyant peut raisonnablement garder sa position :** ${e.carte.croyant}`, `- **Pourquoi un incroyant peut raisonnablement garder la sienne :** ${e.carte.incroyant}`,
  `- **Ce qui la rendrait plus probable :** ${e.carte.plus}`, `- **Ce qui la rendrait moins probable :** ${e.carte.moins}`,
  ...(e.carte.sources?.length ? [`- **Sources de la carte :** ${e.carte.sources.join(', ')}`] : []), ''] : [];

const rectificatifsDe = e => e.rectificatifs?.length ? [...e.rectificatifs.map(r => `- **Rectificatif du ${r.date} (${r.signale_par}) :** ${r.texte}`), ''] : [];

/** Ce qui a été tenté sur une entrée (T-13, T-19), avec chaque version jugée, de la plus ancienne à la plus récente. */
const version2 = (e, c) => e.revision ? [...e.revision.historique, e.revision].flatMap(r => uneVersion(e, r, c, r === e.revision)) : [];
function uneVersion(e, r, c, derniere) {
  const nom = c.sens === 'contre' ? 'Réponse' : 'Critique';
  return [`### ${e.id}, version ${r.version} (lot ${r.lot})`, '',
    r.verdict ? `**Verdict ${derniere ? 'en vigueur' : `de la version ${r.version}`} :** ${ETIQUETTE[r.verdict]} (Claude : ${ETIQUETTE[r.claude.verdict].toLowerCase()} ; Codex : ${ETIQUETTE[r.codex.verdict].toLowerCase()}). ${r.change ? 'Il change' : 'Il ne change pas'}.` : `**Pas encore rejugée** : le verdict de la version ${r.version - 1} reste en vigueur.`, '',
    `- **Résumé de la tentative :** ${r.resume}`,
    ...(r.neuf ? [`- **Élément neuf :** ${r.neuf}`] : []),
    ...(r.argument ? [`- **Argument corrigé :** ${r.argument}`] : []), ...(r.cible ? [`- **Cible précisée :** ${r.cible}`] : []),
    `- **${nom}, version ${r.version} :** ${r.reponse}`, `- **Réplique, version ${r.version} :** ${r.replique}`,
    `- **Attaque tentée :** ${r.attaque}`, `- **Défense tentée :** ${r.defense}`,
    ...((r.controles ?? []).length ? [`- **Faits contrôlés :** ${r.controles.map(k => `${k.phrase_juste ?? k.fait} [${CONSTAT[k.constat]}]`).join(' ; ')}`] : []),
    ...(r.claude ? [`- **Motif de Claude :** ${r.claude.motif}`] : []), ...(r.codex ? [`- **Motif de Codex :** ${r.codex.motif}`] : []),
    ...((r.sources ?? []).length ? [`- **Sources ajoutées :** ${r.sources.join(', ')}`] : []), ''];
}

function fiches() {
  const { lignes } = bilan();
  const carte = renvois();
  const archive = new Map((existsSync(resolve(donnees, 'archive_juge_2_claude.json')) ? lire(resolve(donnees, 'archive_juge_2_claude.json')) : []).map(j => [j.id, j]));
  mkdirSync(sortie, { recursive: true });
  for (const [k, c] of Object.entries(LOTS)) {
    const l = lignes.filter(e => e.lot === k);
    if (!l.length) continue;
    const nom = c.sens === 'contre' ? 'objection' : 'argument';
    const texte = ['---', `titre: "${c.titre}"`, 'domaine: "epistemologie"', 'statut_epistemique: "debattu"',
      'auteur_initial: "claude"', `verifie_par: "${l.every(e => e.juge_2 && (e.juge_2.juge ?? 'codex') === 'codex') ? 'codex' : 'aucun'}"`, 'confiance: "moyenne"', `derniere_maj: "${JOUR}"`,
      `tags: [recherche, dieu, dossier, ${c.sens}]`, '---', '', `# ${c.titre}`, '',
      `${l.length} ${nom}s **${c.sens} Dieu**. Règles et bilan : [[Dossier_Dieu_Bilan]]. Fiche écrite par \`dossier.mjs\` : corriger les données, pas ce fichier.`, '',
      `| Réf. | ${c.sens === 'contre' ? 'Objection' : 'Argument'} | Verdict |`, '| :--- | :--- | :--- |',
      ...l.map(e => `| ${e.id} | ${e.titre} | ${ETIQUETTE[e.en_vigueur]}${suffixe(e)}${e.revision?.verdict ? ` (version ${e.revision.version})` : e.revision?.historique.length ? ` (version ${e.revision.version - 1})` : ''} |`), ''];
    for (const e of l) {
      texte.push(`## ${e.id} ${e.titre}`, '',
        !e.juge_1 ? '**Pas encore jugé**' : e.provisoire ? `**Verdict provisoire :** ${ETIQUETTE[e.verdict]} (un seul juge)`
          : `**Verdict${e.revision?.verdict || e.revision?.historique.length ? ' de la version 1' : ''} :** ${ETIQUETTE[e.verdict]} (juge 1, Claude : ${ETIQUETTE[e.juge_1.verdict].toLowerCase()} ; juge 2, ${(e.juge_2.juge ?? 'codex') === 'codex' ? 'Codex' : 'autre Claude'} : ${ETIQUETTE[e.juge_2.verdict].toLowerCase()})`, '',
        `- **Vise :** ${e.cible}`, `- **L'${nom}** (${e.defenseur}) : ${e.argument}`,
        `- **${c.sens === 'contre' ? 'Réponse' : 'Critique'}** (${e.natures.join(', ').replaceAll('_', ' ')}) : ${e.reponse}`,
        `- **Réplique :** ${e.replique}`, `- **Ce qui changerait le verdict :** ${e.changerait}`,
        ...(e.juge_1 ? [`- **Motif du juge 1 :** ${e.juge_1.motif}`] : []), ...(e.provisoire ? [] : [`- **Motif du juge 2 :** ${e.juge_2.motif}`]),
        ...(archive.has(e.id) ? [`- **Ancien avis d'un second Claude, remplacé par Codex :** ${ETIQUETTE[archive.get(e.id).verdict].toLowerCase()}. ${archive.get(e.id).motif}`] : []),
        ...(carte.get(e.id)?.videos.length ? [`- **Entendu dans :** ${carte.get(e.id).videos.join(', ')}`] : []),
        ...(carte.get(e.id)?.passages.length ? [`- **Textes traduits depuis un témoin ancien :** ${carte.get(e.id).passages.join(' ; ')}. Voir [[Traductions_Passages]]`] : []),
        ...(carte.get(e.id)?.affirmations.length ? [`- **Affirmations remontées à leur origine :** ${carte.get(e.id).affirmations.join(' ; ')}. Voir [[Corpus_Affirmations]]`] : []),
        `- **Sources :** ${e.sources.join(', ')}`, '', ...version2(e, c), ...rectificatifsDe(e), ...carteDe(e));
    }
    texte.push('## Liens du coffre', '- [[00_INDEX]]', '- [[Dossier_Dieu_Bilan]]', '- [[04_Sources_et_References]]', '');
    writeFileSync(resolve(sortie, c.fiche + '.md'), texte.join('\n'));
  }
  pagesPubliques(lignes);
  pageRevisions();
  console.log('Fiches et pages publiques écrites.');
}

/** Ancre d'un titre telle que GitHub la calcule. */
export const ancre = t => t.toLowerCase().replace(/[^\p{L}\p{M}\p{N}\p{Pc}\- ]/gu, '').replaceAll(' ', '-');

const DEBUT = '<!-- bilan : tableau écrit par dossier.mjs, ne pas modifier -->', FIN = '<!-- fin du bilan -->';

function pagesPubliques(lignes) {
  const colonnes = ['refute', 'affaibli', 'ouvert', 'tient', 'litige'];
  const rang = (titre, l) => `| ${titre} | ${colonnes.map(v => l.filter(e => e.en_vigueur === v).length).join(' | ')} | ${l.filter(e => e.juge_1).length} |`;
  const tableau = [DEBUT, '', '| | Réfuté | Affaibli | Ouvert | Tient | Juges en désaccord | Total |',
    '| :--- | ---: | ---: | ---: | ---: | ---: | ---: |',
    rang('Objections **contre** Dieu', lignes.filter(e => e.sens === 'contre')),
    rang('Arguments **pour** Dieu', lignes.filter(e => e.sens === 'pour')), '', FIN].join('\n');
  for (const f of ['README.md', 'GRAND_PUBLIC/Comprendre.md', '01_Epistemologie_et_Limites/Dossier_Dieu/Dossier_Dieu_Bilan.md']) {
    const chemin = resolve(racine, f);
    const texte = readFileSync(chemin, 'utf8').replace(/\r\n/g, '\n');
    const [a, b] = [texte.indexOf(DEBUT), texte.indexOf(FIN)];
    if (a < 0 || b < a) throw new Error(f + ' : repères du bilan absents');
    writeFileSync(chemin, texte.slice(0, a) + tableau + texte.slice(b + FIN.length));
  }
  const page = ['# Tous les arguments, sur une page', '',
    `${lignes.length} arguments, une ligne chacun${lignes.some(e => !e.juge_1) ? `, dont ${lignes.filter(e => !e.juge_1).length} pas encore jugés` : ''}. Cliquez sur un titre pour lire l'argument, la réponse, la réplique, l'avis des deux juges et les sources.`, '',
    '**Réfuté** : une erreur démontrable. **Affaibli** : ne prouve pas tout ce qu\'il annonce. **Ouvert** : chaque camp peut raisonnablement garder sa position. **Tient** : pas de bonne réponse connue, contre la cible précise de l\'argument.', '',
    'Page écrite automatiquement. Pour comprendre la méthode : [Comprendre le projet](Comprendre.md).', ''];
  for (const [k, c] of Object.entries(LOTS)) {
    const l = lignes.filter(e => e.lot === k);
    if (!l.length) continue;
    page.push(`## ${c.sens === 'contre' ? 'Contre Dieu' : 'Pour Dieu'} : ${c.titre}`, '', '| Réf. | Argument | Ce qu\'il vise | Verdict |', '| :--- | :--- | :--- | :--- |');
    for (const e of l) {
      page.push(`| ${e.id} | [${e.titre}](../01_Epistemologie_et_Limites/Dossier_Dieu/${c.fiche}.md#${ancre(e.id + ' ' + e.titre)}) | ${e.cible} | ${ETIQUETTE[e.en_vigueur]}${suffixe(e)} |`);
    }
    page.push('');
  }
  writeFileSync(resolve(racine, 'GRAND_PUBLIC/Tous_les_arguments.md'), page.join('\n'));
}

const [cmd, cible, partie] = process.argv.slice(2);
const rendre = erreurs => {
  for (const e of erreurs) console.log(e);
  console.log(erreurs.length ? erreurs.length + ' erreur(s)' : 'OK');
  process.exitCode = erreurs.length ? 1 : 0;
};
if (cmd === 'verifier') rendre(verifier(resolve(cible)));
else if (cmd === 'ajouter') rendre(ajouter(resolve(cible)));
else if (cmd === 'juge') rendre(verifierJuge(resolve(cible), partie));
else if (cmd === 'bilan') console.log(JSON.stringify(bilan().stats, null, 1));
else if (cmd === 'fiches') fiches();
else if (cmd) { console.error('commande inconnue'); process.exitCode = 1; }
else if (!existsSync(donnees)) console.log('Aucune donnée pour le moment.');
