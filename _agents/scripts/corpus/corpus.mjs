#!/usr/bin/env node
/**
 * Contrôle du corpus (T-10). Règles : 01_Epistemologie_et_Limites/Corpus_Ecritures_et_Arguments.md
 *
 *   node _agents/scripts/corpus/corpus.mjs texte <C-xx>      contrôle une fiche de texte
 *   node _agents/scripts/corpus/corpus.mjs video <V-xx>      contrôle une fiche de vidéo
 *   node _agents/scripts/corpus/corpus.mjs verifier          contrôle toutes les fiches présentes
 *   node _agents/scripts/corpus/corpus.mjs empreintes        recalcule les SHA-256 des fichiers présents dans data/raw
 */
import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs';
import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import { brut, lireJson, manifeste, racine, sha256 } from './commun.mjs';

const dossiers = { texte: 'data/inventaire', video: 'data/videos' };
const fiche = (genre, id) => resolve(racine, dossiers[genre], id + '.json');
export const lister = genre => existsSync(resolve(racine, dossiers[genre]))
  ? readdirSync(resolve(racine, dossiers[genre])).filter(f => /^[CV]-\d{2}\.json$/.test(f)).map(f => f.slice(0, 4)).sort() : [];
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
      if (!cles.has(c) && !/^S-\d{3}$/.test(c)) erreurs.push(`${ou} cite ${c}, absente des sources de la fiche`);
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
    if (c.constat === 'faux' && !(c.sources ?? []).some(s => /^S-\d{3}$/.test(s) || f.sources?.some(x => x.cle === s && x.statut === 'verifie'))) e.push(ou + ' : « faux » exige une source ouverte');
  }
  finir();
  if (!Array.isArray(f.passages_douteux)) e.push('passages_douteux : liste requise, même vide');
  for (const p of f.passages_douteux ?? []) {
    minute(p.minute, 'passage douteux');
    if (!plein(p.lu) || !plein(p.probable) || !plein(p.effet)) e.push('passage douteux incomplet');
  }
  return e;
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
  else if (cmd === 'empreintes') erreurs = empreintes();
  else if (cmd === 'verifier') {
    erreurs = [...lister('texte').flatMap(x => verifierTexte(x).map(m => x + ' ' + m)),
      ...lister('video').flatMap(x => verifierVideo(x).map(m => x + ' ' + m))];
    console.log(`${lister('texte').length} textes, ${lister('video').length} vidéos`);
  } else { console.error('commande inconnue'); process.exit(1); }
  for (const x of erreurs) console.log(x);
  console.log(erreurs.length ? erreurs.length + ' erreur(s)' : 'OK');
  process.exitCode = erreurs.length ? 1 : 0;
}
