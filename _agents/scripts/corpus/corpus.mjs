#!/usr/bin/env node
/**
 * Contrôle du corpus (T-10). Règles : 01_Epistemologie_et_Limites/Corpus_Ecritures_et_Arguments.md
 *
 *   node _agents/scripts/corpus/corpus.mjs texte <C-xx>      contrôle une fiche de texte
 *   node _agents/scripts/corpus/corpus.mjs video <V-xx>      contrôle une fiche de vidéo
 *   node _agents/scripts/corpus/corpus.mjs traduction <groupe>   contrôle un groupe de passages traduits (T-11)
 *   node _agents/scripts/corpus/corpus.mjs affirmation <F-xx>    contrôle une affirmation remontée à ses origines
 *   node _agents/scripts/corpus/corpus.mjs verifier          contrôle toutes les fiches présentes
 *   node _agents/scripts/corpus/corpus.mjs empreintes        recalcule les SHA-256 des fichiers présents dans data/raw
 *   node _agents/scripts/corpus/corpus.mjs fiches            écrit les pages Corpus_Textes, Corpus_Videos, Corpus_Affirmations et Traductions_Passages
 */
import { existsSync, readdirSync, readFileSync, statSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import { brut, lireJson, manifeste, racine, sha256 } from './commun.mjs';

const dossiers = { texte: 'data/inventaire', video: 'data/videos' };
const fiche = (genre, id) => resolve(racine, dossiers[genre], id + '.json');
export const lister = genre => existsSync(resolve(racine, dossiers[genre]))
  ? readdirSync(resolve(racine, dossiers[genre])).filter(f => /^[CV]-\d{2}\.json$/.test(f)).map(f => f.slice(0, 4)).sort() : [];
/** Statut de chaque source du registre commun. */
const registre = new Map([...readFileSync(resolve(racine, '04_Sources_et_References.md'), 'utf8')
  .matchAll(/^\| (S-\d{3,4}) \|(?:[^|\n]*\|){2} (\w+) \|/gm)].map(m => [m[1], m[2]]));
const entrees = new Set(lireJson(resolve(racine, '_agents/scripts/dossier/arguments.json')).map(e => e.id));

const plein = s => typeof s === 'string' && s.trim().length > 0;
const mots = s => (s.match(/[\p{L}\p{N}]+(?:['’-][\p{L}\p{N}]+)*/gu) ?? []).length;
const MINUTE = /^(\d+:)?[0-5]?\d:[0-5]\d$/;
export const enSecondes = m => m.split(':').reduce((s, n) => s * 60 + Number(n), 0);

/** Les sources propres à la fiche ont une clé libre ; elles reçoivent un numéro S-xxx à l'intégration au registre. */
function sources(f, erreurs) {
  const cles = new Set();
  for (const s of f.sources ?? []) {
    if (!plein(s.cle)) erreurs.push('source sans clé');
    if (cles.has(s.cle)) erreurs.push('source en double ' + s.cle);
    cles.add(s.cle);
    if (!['verifie', 'a_verifier'].includes(s.statut)) erreurs.push(s.cle + ' : statut invalide');
    if (s.statut === 'verifie' && !/^https?:\/\/\S+/.test(s.url ?? '')) erreurs.push(s.cle + ' : sans URL');
    for (const k of ['reference', 'domaine', 'controle']) {
      if (!plein(s[k])) erreurs.push(s.cle + ' : champ vide ' + k);
      if (/[|\n]/.test(s[k] ?? '')) erreurs.push(s.cle + ' : barre verticale ou retour à la ligne dans ' + k);
    }
  }
  const citees = new Set();
  const citer = (liste, ou) => {
    for (const c of liste ?? []) {
      citees.add(c);
      if (!cles.has(c) && !registre.has(c)) erreurs.push(`${ou} cite ${c}, absente de la fiche et du registre`);
    }
  };
  return { citer, finir: () => { for (const c of cles) if (!citees.has(c)) erreurs.push(c + ' jamais citée'); } };
}

export function verifierTexte(id) {
  const f = lireJson(fiche('texte', id));
  const e = [];
  if (f.id !== id) e.push('id différent du nom de fichier');
  for (const k of ['titre', 'tradition', 'langue', 'adresse', 'edition', 'dependances', 'manques']) if (!plein(f[k])) e.push('champ vide ' + k);
  if (!['original', 'traduction', 'mixte'].includes(f.role)) e.push('role : original, traduction ou mixte');
  if (!['complet', 'partiel', 'absent'].includes(f.statut)) e.push('statut : complet, partiel ou absent');
  if (!plein(f.licence?.nom) || !/^https?:/.test(f.licence?.url ?? '') || !plein(f.licence?.controle)) e.push('licence : nom, url et controle requis');
  if (!['oui', 'non_commercial', 'non'].includes(f.licence?.publiable)) e.push('licence.publiable : oui, non_commercial ou non');
  const { citer, finir } = sources(f, e);
  for (const k of ['date_composition', 'plus_ancien_manuscrit']) {
    if (!plein(f[k]?.historiens ?? f[k]?.texte)) e.push(k + ' : texte requis');
    if (!f[k]?.sources?.length) e.push(k + ' : sans source');
    citer(f[k]?.sources, k);
  }
  if (!plein(f.date_composition?.tradition)) e.push('date_composition.tradition : requis (« aucune date traditionnelle trouvée » est accepté)');
  citer(f.autres_sources, 'autres_sources');
  finir();
  if (!Array.isArray(f.comptes) || (f.statut !== 'absent' && !f.comptes.length)) e.push('comptes manquants');
  for (const c of f.comptes ?? []) {
    if (!plein(c.unite) || !Number.isFinite(c.trouve)) e.push('compte invalide');
    if (c.attendu != null && c.attendu !== c.trouve && !plein(c.explication)) e.push(`écart non commenté : ${c.unite}, attendu ${c.attendu}, trouvé ${c.trouve}`);
  }
  const m = manifeste(id);
  if (f.statut !== 'absent' && !m.length) e.push('manifeste vide');
  if (f.fichiers !== m.length) e.push(`fichiers : ${f.fichiers} annoncés, ${m.length} au manifeste`);
  return e;
}

export function verifierVideo(id) {
  const f = lireJson(fiche('video', id));
  const e = [];
  if (f.id !== id) e.push('id différent du nom de fichier');
  for (const k of ['url', 'titre_reel', 'chaine', 'date_publication', 'langue', 'tradition', 'resume', 'limites']) if (!plein(f[k])) e.push('champ vide ' + k);
  if (!['croyante', 'critique', 'neutre', 'debat', 'inconnue'].includes(f.categorie)) e.push('categorie invalide');
  const st = f.sous_titres ?? {};
  if (!['humain', 'automatique', 'absent'].includes(st.type)) e.push('sous_titres.type : humain, automatique ou absent');
  if (st.type === 'absent') return f.arguments?.length ? [...e, 'arguments relevés sans sous-titres'] : e;
  if (!/^[0-9a-f]{64}$/.test(st.sha256 ?? '') || !plein(st.fichier) || !plein(st.lecture)) e.push('sous_titres : fichier, sha256 et lecture requis');
  if (!Number.isFinite(f.duree_s)) e.push('duree_s manquante');
  if (!f.intervenants?.length) e.push('intervenants manquants');
  const { citer, finir } = sources(f, e);
  const vus = new Set();
  const minute = (m, ou) => {
    if (!MINUTE.test(m ?? '')) e.push(ou + ' : minute invalide ' + m);
    else if (enSecondes(m) > f.duree_s) e.push(ou + ' : minute après la fin');
  };
  for (const a of f.arguments ?? []) {
    const ou = a.id;
    if (!new RegExp(`^${id}-a\\d{2}$`).test(a.id ?? '') || vus.has(a.id)) e.push(ou + ' : id invalide ou en double');
    vus.add(a.id);
    minute(a.minute, ou);
    for (const k of ['qui', 'titre', 'resume', 'vise', 'source_citee']) if (!plein(a[k])) e.push(`${ou} : champ vide ${k}`);
    if (!['pour', 'contre', 'methode'].includes(a.sens)) e.push(ou + ' : sens invalide');
    if (a.citation && mots(a.citation) > 15) e.push(`${ou} : citation de ${mots(a.citation)} mots, 15 au plus`);
    const r = a.rapprochement ?? {};
    if (!['present', 'meilleure_version', 'nouveau', 'doute'].includes(r.statut) || !plein(r.note)) e.push(ou + ' : rapprochement incomplet');
    if (!r.entrees?.length) e.push(ou + ' : citer au moins l\'entrée la plus proche');
    for (const x of r.entrees ?? []) if (!entrees.has(x)) e.push(`${ou} : entrée inconnue ${x}`);
    citer(a.sources, ou);
  }
  for (const [i, c] of (f.faits ?? []).entries()) {
    const ou = 'fait ' + (i + 1);
    minute(c.minute, ou);
    for (const k of ['qui', 'affirmation', 'explication']) if (!plein(c[k])) e.push(`${ou} : champ vide ${k}`);
    if (!['exact', 'imprecis', 'faux', 'non_verifiable'].includes(c.constat)) e.push(ou + ' : constat invalide');
    if (c.constat !== 'non_verifiable' && !c.sources?.length) e.push(ou + ' : sans source');
    citer(c.sources, ou);
    if (c.constat === 'faux' && !(c.sources ?? []).some(s => registre.get(s) === 'verifie' || f.sources?.some(x => x.cle === s && x.statut === 'verifie'))) e.push(ou + ' : « faux » exige une source ouverte');
  }
  finir();
  if (!Array.isArray(f.passages_douteux)) e.push('passages_douteux : liste requise, même vide');
  for (const p of f.passages_douteux ?? []) {
    minute(p.minute, 'passage douteux');
    if (!plein(p.lu) || !plein(p.probable) || !plein(p.effet)) e.push('passage douteux incomplet');
    if (mots(p.lu ?? '') > 15) e.push(`passage douteux ${p.minute} : extrait de plus de 15 mots`);
  }
  return e;
}

const GROUPES = { hebreu: [1, 18], grec: [19, 35], arabe: [36, 48], sanskrit: [49, 60], avestique: [61, 64], pali: [65, 74], sumerien: [75, 80], henoch: [81, 90] };
const presents = dossier => existsSync(resolve(racine, dossier)) ? readdirSync(resolve(racine, dossier)).filter(f => f.endsWith('.json')).map(f => f.replace('.json', '')).sort() : [];

export function verifierTraduction(groupe) {
  const f = lireJson(resolve(racine, 'data/traductions', groupe + '.json'));
  const e = [];
  const [debut, fin] = GROUPES[groupe] ?? [];
  if (!debut) return ['groupe inconnu ' + groupe];
  if (!plein(f.traducteur)) e.push('traducteur manquant');
  const { citer, finir } = sources(f, e);
  const vus = new Set((f.passages ?? []).map(p => p.id));
  for (let n = debut; n <= fin; n++) if (!vus.has('L-' + String(n).padStart(3, '0'))) e.push('L-' + String(n).padStart(3, '0') + ' manquant');
  if (vus.size !== f.passages?.length || vus.size !== fin - debut + 1) e.push('nombre de passages inattendu');
  for (const p of f.passages ?? []) {
    const exiger = (o, cles, ou) => { for (const k of cles) if (!plein(o?.[k])) e.push(`${p.id} : champ vide ${ou}${k}`); };
    exiger(p, ['reference', 'tradition', 'langue', 'raison_confiance', 'effet'], '');
    if (!['traduit', 'partiel', 'absent'].includes(p.statut)) e.push(p.id + ' : statut invalide');
    for (const x of p.entrees ?? []) if (!entrees.has(x)) e.push(`${p.id} : entrée inconnue ${x}`);
    citer(p.sources, p.id);
    for (const v of p.variantes ?? []) { exiger(v, ['temoin', 'lecture', 'effet'], 'variantes.'); citer(v.sources, p.id); }
    if (p.statut === 'absent') continue;
    exiger(p, ['texte', 'translitteration', 'litterale', 'lisible'], '');
    exiger(p.temoin, ['nom', 'date', 'methode_date', 'acces', 'lu', 'restitue'], 'temoin.');
    exiger(p.edition, ['nom', 'difference'], 'edition.');
    exiger(p.comparaison, ['traduction', 'note'], 'comparaison.');
    if (!['manuscrit', 'temoin_complet', 'edition'].includes(p.temoin?.type)) e.push(p.id + ' : temoin.type invalide');
    if (!['accord', 'nuance', 'divergence'].includes(p.comparaison?.constat)) e.push(p.id + ' : comparaison.constat invalide');
    if (!['elevee', 'moyenne', 'faible'].includes(p.confiance)) e.push(p.id + ' : confiance invalide');
    if (!p.sources?.length) e.push(p.id + ' : sans source');
    if (!p.mots?.length) e.push(p.id + ' : mot à mot manquant');
    for (const m of p.mots ?? []) exiger(m, ['forme', 'base', 'analyse', 'sens'], 'mots.');
    for (const c of p.choix ?? []) exiger(c, ['mot', 'sens_possibles', 'retenu', 'raison'], 'choix.');
  }
  finir();
  return e;
}

export function verifierControle() {
  const c = lireJson(resolve(racine, 'data/traductions_controle.json'));
  const attendus = presents('data/traductions').flatMap(g => lireJson(resolve(racine, 'data/traductions', g + '.json')).passages.map(p => p.id));
  const e = [];
  const vus = new Set(c.passages.map(p => p.id));
  for (const id of attendus) if (!vus.has(id)) e.push(id + ' sans contrôle');
  for (const p of c.passages) {
    if (!['accord', 'nuance', 'divergence'].includes(p.constat) || !plein(p.note)) e.push(p.id + ' : contrôle incomplet');
    if (!plein(p.b?.lisible) || !plein(p.b?.litterale)) e.push(p.id + ' : traduction B manquante');
  }
  return e;
}

const NIVEAUX = ['independant', 'partiel', 'meme_origine', 'repetition', 'origine_inconnue'];
export function verifierAffirmation(id) {
  const f = lireJson(resolve(racine, 'data/affirmations', id + '.json'));
  const e = [];
  if (f.id !== id) e.push('id différent du nom de fichier');
  for (const k of ['affirmation', 'traditions', 'resume', 'etabli', 'non_etabli']) if (!plein(f[k])) e.push('champ vide ' + k);
  for (const x of f.entrees ?? []) if (!entrees.has(x)) e.push('entrée inconnue ' + x);
  const { citer, finir } = sources(f, e);
  if (!f.chaine?.length) e.push('chaîne vide');
  for (const c of f.chaine ?? []) {
    for (const k of ['source', 'date', 'tire_de', 'dit']) if (!plein(c[k])) e.push('chaîne, champ vide ' + k);
    if (!NIVEAUX.includes(c.niveau)) e.push('niveau invalide ' + c.niveau);
    if (!['temoignage_direct', 'recit_rapporte', 'enquete', 'etude', 'archive', 'archeologie', 'presse', 'synthese'].includes(c.genre)) e.push('genre invalide ' + c.genre);
    if (!['favorable', 'critique', 'neutre'].includes(c.camp)) e.push('camp invalide ' + c.camp);
    if (!c.sources?.length) e.push('chaîne sans source : ' + c.source);
    citer(c.sources, 'chaîne');
  }
  if (f.origines_independantes !== (f.chaine ?? []).filter(c => c.niveau === 'independant').length) e.push('origines_independantes ne correspond pas à la chaîne');
  if (!f.explications?.length) e.push('explications manquantes');
  for (const x of f.explications ?? []) { for (const k of ['explication', 'appui', 'limite']) if (!plein(x[k])) e.push('explication, champ vide ' + k); citer(x.sources, 'explication'); }
  finir();
  return e;
}

const STATUTS = ['present', 'meilleure_version', 'nouveau', 'doute'];
const tri = () => lireJson(resolve(racine, 'data/tri.json'));

/** data/tri.json : avis des deux lecteurs, décision, et regroupement des doublons entre vidéos. */
export function verifierTri() {
  const { groupes, arguments: liste } = tri();
  const e = [];
  const proposes = new Map(lister('video').flatMap(v => lireJson(fiche('video', v)).arguments ?? []).map(a => [a.id, a.rapprochement.statut]));
  const vus = new Map(liste.map(a => [a.id, a]));
  for (const id of proposes.keys()) if (!vus.has(id)) e.push(id + ' absent du tri');
  for (const a of liste) {
    if (!proposes.has(a.id)) e.push(a.id + ' : argument inconnu');
    else if (proposes.get(a.id) !== a.lecteur_1) e.push(a.id + ' : avis du lecteur 1 modifié');
    if ([a.lecteur_1, a.lecteur_2, a.final].some(s => !STATUTS.includes(s))) e.push(a.id + ' : statut invalide');
    if (a.lecteur_1 === a.lecteur_2 ? a.final !== a.lecteur_1 : !plein(a.arbitrage)) e.push(a.id + ' : décision sans raison');
    for (const x of a.entrees) if (!entrees.has(x)) e.push(`${a.id} : entrée inconnue ${x}`);
    if (['nouveau', 'meilleure_version'].includes(a.final) && !a.groupe) e.push(a.id + ' : sans groupe');
  }
  for (const g of groupes) {
    for (const m of g.membres) if (vus.get(m)?.final !== g.statut || vus.get(m)?.groupe !== g.id) e.push(`${g.id} : membre incohérent ${m}`);
    if (g.points.length !== 4 || g.points.some(p => p !== 0 && p !== 1)) e.push(g.id + ' : quatre points attendus');
  }
  return e;
}

/** data/propositions.json : corrections proposées aux entrées déjà jugées, dont le texte n'est pas modifié. */
export function verifierPropositions() {
  const l = lireJson(resolve(racine, 'data/propositions.json'));
  const e = [];
  for (const [i, p] of l.entries()) {
    if (p.id !== 'R-' + String(i + 1).padStart(2, '0')) e.push(p.id + ' : numéro inattendu');
    if (!p.entrees?.length || p.entrees.some(x => !entrees.has(x))) e.push(p.id + ' : entrée inconnue');
    if (!['meilleure_version', 'precision', 'confirmation'].includes(p.genre)) e.push(p.id + ' : genre invalide');
    if (!p.origine?.length || p.origine.some(o => !/^([NM]-\d{2}|[LVF]-\d{2,3})/.test(o))) e.push(p.id + ' : origine invalide');
    if (!plein(p.constat) || !plein(p.proposition)) e.push(p.id + ' : champ vide');
  }
  return e;
}

const NOM = { present: 'déjà présent', meilleure_version: 'meilleure version', nouveau: '**nouveau**', doute: 'doute' };
const PUBLIER = { oui: 'oui', non_commercial: 'sans but commercial', non: 'non' };
/** « ](» dans un texte transcrit ne doit pas devenir un lien Markdown. */
const cellule = s => String(s ?? '').replace(/\s+/g, ' ').replaceAll('|', '/').replaceAll('](', ']\\(').trim();
const nombre = n => String(n).replace(/\B(?=(\d{3})+$)/g, ' ');
const entete = (titre, tags) => ['---', `titre: "${titre}"`, 'domaine: "epistemologie"', 'statut_epistemique: "methodologie"', 'auteur_initial: "claude"',
  'verifie_par: "aucun"', 'confiance: "moyenne"', `derniere_maj: "${JOUR}"`, `tags: [${tags}]`, '---', '', '# ' + titre, ''];
const pied = ['## Liens du coffre', '- [[00_INDEX]]', '- [[Corpus_Ecritures_et_Arguments]]', '- [[04_Sources_et_References]]', ''];
// À changer à la main quand les données changent : les pages restent identiques d'un jour à l'autre.
const JOUR = '2026-12-28';

function fiches() {
  const sortie = nom => resolve(racine, '01_Epistemologie_et_Limites', nom);
  const textes = lister('texte').map(x => lireJson(fiche('texte', x)));
  const p = [...entete('Corpus : inventaire des textes', 'corpus, textes, inventaire'),
    'Page écrite par `corpus.mjs` à partir de `data/inventaire/` : corriger les données, pas cette page. Règles et limites : [[Corpus_Ecritures_et_Arguments]].', '',
    '| ID | Texte | Langue | État | Publiable |', '| :--- | :--- | :--- | :--- | :--- |',
    ...textes.map(t => `| ${t.id} | ${cellule(t.titre)} | ${cellule(t.langue)} | ${t.statut} | ${PUBLIER[t.licence.publiable]} |`), ''];
  for (const t of textes) {
    const dates = manifeste(t.id).map(l => l.date.slice(0, 10)).sort();
    p.push(`## ${t.id} ${t.titre}`, '', `- **Édition :** ${t.edition}`, `- **Adresse :** ${t.adresse}`,
      `- **Téléchargé :** ${dates[0]}${dates.at(-1) !== dates[0] ? ' au ' + dates.at(-1) : ''}, ${nombre(t.fichiers)} fichier(s), empreintes dans \`data/manifestes/${t.id}.json\``,
      `- **Licence :** ${t.licence.nom} (${t.licence.url}). ${t.licence.controle}`,
      `- **Composition, selon les historiens :** ${t.date_composition.historiens}`, `- **Composition, selon la tradition :** ${t.date_composition.tradition}`,
      `- **Plus ancien manuscrit :** ${t.plus_ancien_manuscrit.texte}`, `- **Liens avec d'autres textes :** ${t.dependances}`, `- **Manques et doutes :** ${t.manques}`,
      `- **Sources :** ${[...new Set([...t.date_composition.sources, ...t.plus_ancien_manuscrit.sources, ...(t.autres_sources ?? [])])].join(', ')}`, '',
      '| Compte | Attendu | Trouvé | Remarque |', '| :--- | ---: | ---: | :--- |',
      ...t.comptes.map(c => `| ${cellule(c.unite)} | ${c.attendu == null ? '' : nombre(c.attendu)} | ${nombre(c.trouve)} | ${cellule(c.explication)} |`), '');
  }
  writeFileSync(sortie('Corpus_Textes.md'), [...p, ...pied].join('\n'));

  const { groupes, arguments: liste } = tri();
  const final = new Map(liste.map(a => [a.id, a]));
  const videos = lister('video').map(x => lireJson(fiche('video', x)));
  const lien = (v, m) => `[${m}](${v.url}&t=${enSecondes(m)}s)`;
  const q = [...entete('Corpus : vidéos et arguments relevés', 'corpus, videos, arguments'),
    'Page écrite par `corpus.mjs` à partir de `data/videos/` et `data/tri.json` : corriger les données, pas cette page. Règles et limites : [[Corpus_Ecritures_et_Arguments]]. Le résumé de chaque argument est dans les données.', '',
    'Le classement dit si un argument est déjà dans le dossier. **Il ne dit rien de sa vérité.**', '',
    '| ID | Chaîne | Position défendue | Arguments | Nouveaux | Meilleures versions | Doutes |', '| :--- | :--- | :--- | ---: | ---: | ---: | ---: |',
    ...videos.map(v => { const n = s => v.arguments.filter(a => final.get(a.id).final === s).length;
      return `| ${v.id} | [${cellule(v.chaine)}](${v.url}) | ${v.categorie} | ${v.arguments.length} | ${n('nouveau')} | ${n('meilleure_version')} | ${n('doute')} |`; }), '',
    '## Arguments nouveaux et meilleures versions', '',
    'Un même argument vu dans plusieurs vidéos compte une fois. Points : absent ou mieux formulé, cible précise, fait contrôlable, source retrouvable.', '',
    '| Réf. | Camp | Argument | Où | Entrées proches | Points | À examiner |', '| :--- | :--- | :--- | :--- | :--- | ---: | :--- |',
    ...groupes.map(g => `| ${g.id} | ${g.sens} | ${cellule(g.titre)} | ${g.membres.join(', ')} | ${g.entrees.join(', ')} | ${g.points.reduce((a, b) => a + b)}/4 | ${cellule(g.faiblesse)} |`), ''];
  for (const v of videos) {
    q.push(`## ${v.id} ${cellule(v.titre_reel)}`, '',
      `- **Chaîne :** ${v.chaine}, ${v.date_publication}, ${Math.round(v.duree_s / 60)} min, ${nombre(v.vues)} vues le jour du relevé`,
      `- **Position :** ${v.categorie}. **Tradition :** ${v.tradition}`, `- **Orateurs :** ${v.intervenants.map(i => `${i.nom} (${i.role})`).join(' ; ')}`,
      `- **Sous-titres :** ${v.sous_titres.type}, lecture ${v.sous_titres.lecture}`, `- **Résumé :** ${v.resume}`, `- **Limites :** ${v.limites}`, '',
      '| Réf. | Minute | Qui | Argument | Sens | Classement | Entrées |', '| :--- | :--- | :--- | :--- | :--- | :--- | :--- |',
      ...v.arguments.map(a => `| ${a.id.slice(5)} | ${lien(v, a.minute)} | ${cellule(a.qui)} | ${cellule(a.titre)} | ${a.sens} | ${NOM[final.get(a.id).final]}${final.get(a.id).groupe ? ' (' + final.get(a.id).groupe + ')' : ''} | ${a.rapprochement.entrees.join(', ')} |`), '');
    if (v.faits.length) q.push('**Faits contrôlés**', '', '| Minute | Affirmation | Constat | Ce que dit la source | Sources |', '| :--- | :--- | :--- | :--- | :--- |',
      ...v.faits.map(c => `| ${lien(v, c.minute)} | ${cellule(c.affirmation)} | ${c.constat.replace('_', ' ')} | ${cellule(c.explication)} | ${(c.sources ?? []).join(', ')} |`), '');
    if (v.passages_douteux.length) q.push('**Passages douteux des sous-titres**', '', '| Minute | Lu | Lecture probable | Effet |', '| :--- | :--- | :--- | :--- |',
      ...v.passages_douteux.map(d => `| ${lien(v, d.minute)} | ${cellule(d.lu)} | ${cellule(d.probable)} | ${cellule(d.effet)} |`), '');
  }
  writeFileSync(sortie('Corpus_Videos.md'), [...q, ...pied].join('\n'));
  affirmations(sortie);
  propositions(sortie);
  passages(sortie);
  console.log('Pages du corpus écrites.');
  return [];
}

const NOMS_NIVEAU = { independant: '**indépendant**', partiel: 'partiel', meme_origine: 'même origine', repetition: 'répétition', origine_inconnue: 'origine inconnue' };
const piedAvec = lien => pied.map(l => l === '- [[Corpus_Ecritures_et_Arguments]]' ? `- [[${lien}]]` : l);

function affirmations(sortie) {
  const l = presents('data/affirmations').map(x => lireJson(resolve(racine, 'data/affirmations', x + '.json')));
  if (!l.length) return;
  const p = [...entete('Corpus : affirmations remontées à leur origine', 'corpus, sources, independance'),
    'Page écrite par `corpus.mjs` à partir de `data/affirmations/` : corriger les données, pas cette page. Définition de « indépendant » : [[Corpus_Ecritures_et_Arguments]], section 4.', '',
    'Le nombre d\'origines porte sur l\'affirmation telle qu\'elle est écrite. **Il ne dit rien d\'une cause divine.** Un témoignage prouve que quelqu\'un l\'a raconté.', '',
    '| ID | Affirmation | Origines indépendantes | Sources examinées |', '| :--- | :--- | ---: | ---: |',
    ...l.map(f => `| ${f.id} | ${cellule(f.affirmation)} | ${f.origines_independantes} | ${f.chaine.length} |`), ''];
  for (const f of l) {
    p.push(`## ${f.id} ${cellule(f.affirmation)}`, '', f.resume, '', `- **Établi :** ${f.etabli}`, `- **Pas établi :** ${f.non_etabli}`,
      `- **Entrées du dossier :** ${(f.entrees ?? []).join(', ') || 'aucune'}. **Vidéos :** ${(f.videos ?? []).join(', ') || 'aucune'}`, '',
      '| Source | Date | Tire l\'affirmation de | Niveau | Camp | Ce qu\'elle dit | Réf. |', '| :--- | :--- | :--- | :--- | :--- | :--- | :--- |',
      ...f.chaine.map(c => `| ${cellule(c.source)} | ${cellule(c.date)} | ${cellule(c.tire_de)} | ${NOMS_NIVEAU[c.niveau]} | ${c.camp} | ${cellule(c.dit)} | ${c.sources.join(', ')} |`), '',
      '| Explication | Appui | Limite |', '| :--- | :--- | :--- |',
      ...f.explications.map(x => `| ${cellule(x.explication)} | ${cellule(x.appui)} | ${cellule(x.limite)} |`), '');
  }
  writeFileSync(sortie('Corpus_Affirmations.md'), [...p, ...piedAvec('Corpus_Ecritures_et_Arguments')].join('\n'));
}

function propositions(sortie) {
  if (!existsSync(resolve(racine, 'data/propositions.json'))) return;
  const l = lireJson(resolve(racine, 'data/propositions.json'));
  const titres = new Map(lireJson(resolve(racine, '_agents/scripts/dossier/arguments.json')).map(a => [a.id, a.titre]));
  const genres = { precision: 'Précisions et corrections de fait', meilleure_version: 'Meilleures versions entendues dans les vidéos', confirmation: 'Points confirmés par le texte ancien' };
  const p = [...entete('Corpus : propositions pour les entrées déjà jugées', 'corpus, propositions, dossier'),
    'Page écrite par `corpus.mjs` à partir de `data/propositions.json` : corriger les données, pas cette page.', '',
    `**Rien n'est appliqué.** Le texte des 225 entrées est celui que les juges ont lu. Ces ${l.length} propositions attendent l'accord du responsable, puis un nouveau jugement si le sens change. Origines : \`N\` et \`M\` dans [[Corpus_Videos]], \`L\` dans [[Traductions_Passages]], \`F\` dans [[Corpus_Affirmations]].`, ''];
  for (const [g, titre] of Object.entries(genres)) {
    p.push('## ' + titre, '', '| Réf. | Entrée | Constat | Proposition | Origine |', '| :--- | :--- | :--- | :--- | :--- |',
      ...l.filter(x => x.genre === g).map(x => `| ${x.id} | ${x.entrees.map(i => i + ' ' + cellule(titres.get(i))).join(' ; ')} | ${cellule(x.constat)} | ${cellule(x.proposition)} | ${x.origine.join(', ')} |`), '');
  }
  writeFileSync(sortie('Corpus_Propositions.md'), [...p, ...piedAvec('Corpus_Ecritures_et_Arguments')].join('\n'));
}

const TITRES = { hebreu: 'Hébreu', grec: 'Grec du Nouveau Testament', arabe: 'Arabe du Coran', sanskrit: 'Sanskrit', avestique: 'Avestique', pali: 'Pali et gandhari', sumerien: 'Sumérien', henoch: 'Hénoch, apocryphes et livres grecs' };
const TYPES = { manuscrit: 'manuscrit', temoin_complet: 'plus ancien témoin complet', edition: 'édition savante' };
const CONFIANCE = { elevee: 'élevée', moyenne: 'moyenne', faible: 'faible' };

function passages(sortie) {
  const noms = Object.keys(GROUPES).filter(g => presents('data/traductions').includes(g));
  if (!noms.length) return;
  const controle = lireJson(resolve(racine, 'data/traductions_controle.json'));
  const c = new Map(controle.passages.map(x => [x.id, x]));
  const groupes = noms.map(g => [g, lireJson(resolve(racine, 'data/traductions', g + '.json')).passages]);
  const tous = groupes.flatMap(([, l]) => l);
  const p = [...entete('Traductions : les 90 passages', 'corpus, traduction, manuscrits'),
    'Page écrite par `corpus.mjs` à partir de `data/traductions/` et `data/traductions_controle.json` : corriger les données, pas cette page. Règles et limites : [[Traductions_Anciennes]]. L\'analyse de chaque mot est dans les données.', '',
    '**A** : Claude Opus 5.6, qui a cherché le témoin et analysé les mots. **B** : Codex, qui a reçu le texte nu, sans référence. Entre crochets : lettres perdues, restituées par un éditeur.', '',
    '| ID | Passage | Témoin traduit | Date | A et B | Confiance |', '| :--- | :--- | :--- | :--- | :--- | :--- |',
    ...tous.map(x => `| ${x.id} | ${cellule(x.reference)} | ${cellule(x.temoin.nom)} | ${cellule(x.temoin.date)} | ${c.get(x.id).constat} | ${CONFIANCE[x.confiance]} |`), ''];
  for (const [g, l] of groupes) {
    p.push(`## ${TITRES[g]}`, '');
    for (const x of l) {
      const k = c.get(x.id);
      p.push(`### ${x.id} ${cellule(x.reference)}`, '',
        `- **Témoin :** ${cellule(x.temoin.nom)} (${TYPES[x.temoin.type]}), ${cellule(x.temoin.date)}. Date connue par : ${cellule(x.temoin.methode_date)}. [Page ouverte](${x.temoin.acces.match(/https?:\/\/[^\s)]+/)?.[0] ?? '#'})`,
        `- **Lu :** ${cellule(x.temoin.lu)} **Restitué :** ${cellule(x.temoin.restitue)}`,
        `- **Texte :** ${cellule(x.texte)}`, `- **Translittération :** ${cellule(x.translitteration)}`,
        `- **Mot à mot (A) :** ${cellule(x.litterale)}`, `- **Traduction A :** ${cellule(x.lisible)}`, `- **Traduction B :** ${cellule(k.b.lisible)}`,
        `- **A et B, ${k.constat} :** ${cellule(k.note)}`,
        ...(x.choix?.length ? [`- **Mots ouverts :** ${x.choix.map(m => `*${cellule(m.mot)}* : ${cellule(m.sens_possibles)}. Retenu : ${cellule(m.retenu)}`).join(' ; ')}`] : []),
        ...(x.variantes?.length ? [`- **Autres témoins :** ${x.variantes.map(v => `${cellule(v.temoin)} : ${cellule(v.lecture)} (${cellule(v.effet)})`).join(' ; ')}`] : []),
        `- **Traduction publiée, ${x.comparaison.constat} :** ${cellule(x.comparaison.traduction)}. ${cellule(x.comparaison.note)}`,
        `- **Confiance ${CONFIANCE[x.confiance]} :** ${cellule(x.raison_confiance)}`,
        `- **Effet sur le dossier${x.entrees?.length ? ' (' + x.entrees.join(', ') + ')' : ''} :** ${cellule(x.effet)}`, `- **Sources :** ${x.sources.join(', ')}`, '');
    }
  }
  writeFileSync(sortie('Traductions_Passages.md'), [...p, ...piedAvec('Traductions_Anciennes')].join('\n'));
}

function empreintes() {
  const erreurs = [];
  let n = 0;
  for (const id of readdirSync(resolve(racine, 'data/manifestes')).map(f => f.replace('.json', ''))) {
    for (const l of manifeste(id)) {
      const f = resolve(brut(id), l.fichier);
      if (!existsSync(f)) erreurs.push(`${id}/${l.fichier} absent de data/raw`);
      else if (statSync(f).size !== l.octets || sha256(readFileSync(f)) !== l.sha256) erreurs.push(`${id}/${l.fichier} a changé`);
      n++;
    }
  }
  console.log(n + ' fichiers au manifeste');
  return erreurs;
}

if (import.meta.url === pathToFileURL(process.argv[1] ?? '').href) {
  const [cmd, id] = process.argv.slice(2);
  let erreurs;
  if (cmd === 'texte') erreurs = verifierTexte(id);
  else if (cmd === 'video') erreurs = verifierVideo(id);
  else if (cmd === 'traduction') erreurs = verifierTraduction(id);
  else if (cmd === 'affirmation') erreurs = verifierAffirmation(id);
  else if (cmd === 'empreintes') erreurs = empreintes();
  else if (cmd === 'fiches') erreurs = fiches();
  else if (cmd === 'verifier') {
    erreurs = [...lister('texte').flatMap(x => verifierTexte(x).map(m => x + ' ' + m)),
      ...lister('video').flatMap(x => verifierVideo(x).map(m => x + ' ' + m)), ...verifierTri(), ...verifierPropositions(),
      ...presents('data/traductions').flatMap(x => verifierTraduction(x).map(m => x + ' : ' + m)), ...verifierControle(),
      ...presents('data/affirmations').flatMap(x => verifierAffirmation(x).map(m => x + ' ' + m))];
    console.log(`${lister('texte').length} textes, ${lister('video').length} vidéos`);
  } else { console.error('commande inconnue'); process.exit(1); }
  for (const x of erreurs) console.log(x);
  console.log(erreurs.length ? erreurs.length + ' erreur(s)' : 'OK');
  process.exitCode = erreurs.length ? 1 : 0;
}
