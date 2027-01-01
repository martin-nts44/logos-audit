#!/usr/bin/env node
/**
 * Version simple et langues du site : ce qui existe, ce qui manque. Mode d'emploi : docs/Langues.md.
 *
 *   npm run langues                                  dit ce qui manque dans chaque version (code 1 s'il manque quelque chose)
 *   node scripts/langues.mjs catalogue               relit tout le site construit et met à jour la liste des phrases de l'interface
 *   node scripts/langues.mjs exporter <code> <dossier>   écrit ce qui reste à faire pour cette version, en petits fichiers
 *   node scripts/langues.mjs ranger <code> <dossier>     contrôle les fichiers rendus (rendu_*.json) et les range dans data/langues
 *   node scripts/langues.mjs relire <code> <dossier> [O-012 P-003…]   écrit le français et la traduction côte à côte, pour une relecture
 *   node scripts/langues.mjs corriger <code> <dossier> [essai]        applique les corrections rendues (corr_*.json) ; « essai » contrôle sans écrire
 *
 * <code> : fr-simple, en, ar… (src/lib/langues.ts).
 */
import { spawn } from 'node:child_process';
import { existsSync, mkdirSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { LANGUES, SANS_VERSION } from '../src/lib/langues.ts';
import { cle, traduireHtml } from '../src/lib/traduire.ts';
import { lireContenu, site } from './outils/commun.mjs';
import { SIMPLE, VERSIONS, contenuAJour, defaut, empreinte, empreinteBref, fichier, lire, originaux, racine } from './outils/langues.mjs';

const CATALOGUE = resolve(racine, 'data/langues/catalogue.json');
const contenus = Object.fromEntries(['arguments', 'affirmations', 'debat', 'passages'].map(n => [n, lireContenu(n)]));
const sources = originaux(contenus);
const trier = o => Object.fromEntries(Object.entries(o).sort(([a], [b]) => a.localeCompare(b, 'fr')));
const ecrire = (f, v) => { mkdirSync(dirname(f), { recursive: true }); writeFileSync(f, JSON.stringify(v, null, 1) + '\n'); };
const catalogue = () => existsSync(CATALOGUE) ? JSON.parse(readFileSync(CATALOGUE, 'utf8')) : {};

/** Toutes les pages publiques, et quelques recherches qui font apparaître des phrases rares. */
export const PAGES = [
  '/', '/arguments', '/arguments?q=zzzz', '/arguments?q=dieu&tri=titre', '/arguments?camp=pour&verdict=ouvert', '/avancement', '/charte', '/confidentialite', '/contact', '/debat', '/face-a-face', '/face-a-face?a=O-012&b=P-010',
  '/favoris', '/images', '/lexique', '/mentions', '/methode', '/origines', '/parcours', '/plan', '/proposer', '/proposer?type=contestation&argument=O-012', '/statistiques', '/textes', '/cette-page-n-existe-pas', '/500',
];
export const FICHES = [...contenus.arguments.map(a => `/arguments/${a.id}`), ...contenus.passages.map(p => `/textes/${p.id}`), ...contenus.affirmations.map(f => `/origines/${f.id}`), ...contenus.debat.arguments.map(a => `/debat/${a.id}`)];

/** Ouvre le site construit, en lecture seule, avec la fausse langue des contrôles. */
export async function ouvrir() {
  const dist = [process.env.DIST_DIR, 'tests/.tmp/dist', 'dist'].filter(Boolean).map(d => resolve(site, d)).find(existsSync);
  if (!dist) throw new Error('Site non construit : lancez « npm run build ».');
  const port = 5100 + process.pid % 800, p = spawn(process.execPath, ['scripts/serveur.mjs'], { cwd: site, env: { ...process.env, SITE_VITRINE: '1', LANGUES_TEST: '1', PORT: String(port), DIST_DIR: dist }, stdio: 'ignore' });
  const u = `http://localhost:${port}`;
  for (let i = 0; i < 80; i++) { try { await fetch(`${u}/api/sante`); return { u, fermer: () => p.kill() }; } catch { await new Promise(r => setTimeout(r, 150)); } }
  p.kill();
  throw new Error('Le site construit ne démarre pas.');
}

/** Phrases françaises que le dictionnaire donné ne connaît pas, avec la première page où on les voit. */
export async function manquantes(u, dico, adresses = ['', '/simple'].flatMap(s => [...PAGES, ...FICHES].map(p => `/x-source${s}${p}`))) {
  const trouvees = new Map(), file = [...adresses];
  await Promise.all(Array.from({ length: 8 }, async () => {
    for (let a; (a = file.shift());) {
      const html = await (await fetch(u + a)).text();
      traduireHtml(html, { dico, intl: 'fr-FR', prefixe: '', sansVersion: SANS_VERSION, manque: (k, ex) => { if (!trouvees.has(k)) trouvees.set(k, { ex, page: a.replace('/x-source', '') }); } });
    }
  }));
  return trouvees;
}

/** Phrases françaises des fiches : elles ont leurs propres traductions, rangées par numéro. */
export function phrasesDesFiches() {
  const simple = lire(SIMPLE, 'contenu'), d = new Map();
  for (const [id, s] of sources) { d.set(cle(s.titre), ''); for (const c of ['t', 'a', 'r', 'q']) if (simple[id]?.[c]) d.set(cle(simple[id][c]), ''); }
  return d;
}

function etat(code) {
  const { perimes, absents } = contenuAJour(code, sources), phrases = lire(code, 'interface'), cat = catalogue();
  // Une phrase déjà simple n'a pas besoin de version simple : rien n'est exigé pour fr-simple.
  const aFaire = code === SIMPLE ? [] : Object.keys(cat).filter(k => !phrases[k]);
  const fautes = Object.entries(phrases).filter(([k]) => cat[k]).map(([k, t]) => [k, defaut(code, k, t)]).filter(([, d]) => d);
  return { perimes, absents, aFaire, fautes };
}

const [ordre = 'verifier', code, dossier, ...suite] = process.argv.slice(2);
const executer = {
  verifier() {
    let mal = 0;
    for (const c of VERSIONS) {
      const e = etat(c), n = e.perimes.length + e.absents.length + e.aFaire.length + e.fautes.length;
      mal += n;
      console.log(`${n ? 'À FAIRE' : 'complet'}  ${c.padEnd(9)} ${n ? `fiches à revoir : ${e.perimes.length} (${e.perimes.slice(0, 5).join(', ')}), fiches à écrire : ${e.absents.length}, phrases à traduire : ${e.aFaire.length}, phrases fautives : ${e.fautes.length}` : ''}`);
      for (const [k, d] of e.fautes.slice(0, 5)) console.log(`           ${d} : ${k.slice(0, 90)}`);
    }
    if (mal) process.exitCode = 1;
  },
  async catalogue() {
    const s = await ouvrir();
    try {
      const m = await manquantes(s.u, phrasesDesFiches()), avant = catalogue();
      ecrire(CATALOGUE, trier(Object.fromEntries([...m].map(([k, v]) => [k, v.ex === k ? { page: v.page } : { page: v.page, ex: v.ex }]))));
      console.log(`Catalogue : ${m.size} phrases, ${[...m.keys()].join('').length} signes. Nouvelles : ${[...m.keys()].filter(k => !avant[k]).length}. Disparues : ${Object.keys(avant).filter(k => !m.has(k)).length}.`);
    } finally { s.fermer(); }
  },
  exporter() {
    if (!VERSIONS.includes(code) || !dossier) throw new Error('Usage : exporter <code> <dossier>');
    mkdirSync(dossier, { recursive: true });
    const e = etat(code), simple = lire(SIMPLE, 'contenu'), simples = lire(SIMPLE, 'interface'), cat = catalogue();
    // Une fiche sans version simple ne peut pas encore être traduite : elle attend.
    const fiches = [...e.perimes, ...e.absents].filter(id => code === SIMPLE || simple[id]).map(id => code === SIMPLE ? { id, ...sources.get(id) } : (({ e: _, ...x }) => ({ id, ...x }))(simple[id] ?? {}));
    // Chaque phrase porte un numéro : l'agent rend { "12": "traduction" }, sans recopier le français.
    const cles = [...e.aFaire, ...e.fautes.map(([k]) => k)], phrases = cles.map((k, i) => ({ n: i + 1, texte: simples[k] ?? k, ...(cat[k]?.ex && !simples[k] ? { exemple: cat[k].ex } : {}) }));
    const parts = (l, t) => Array.from({ length: Math.ceil(l.length / t) }, (_, i) => l.slice(i * t, (i + 1) * t));
    parts(phrases, 160).forEach((l, i) => ecrire(resolve(dossier, `a_faire_phrases_${String(i + 1).padStart(2, '0')}.json`), l));
    parts(fiches, 60).forEach((l, i) => ecrire(resolve(dossier, `a_faire_fiches_${String(i + 1).padStart(2, '0')}.json`), l));
    ecrire(resolve(dossier, 'cles.json'), cles);
    // L'état des originaux au départ : si l'un d'eux change pendant le travail, sa traduction sera à revoir.
    ecrire(resolve(dossier, 'empreintes.json'), Object.fromEntries(fiches.map(({ id }) => [id, code === SIMPLE ? empreinte(sources.get(id)) : empreinteBref(simple[id])])));
    console.log(`${code} : ${phrases.length} phrases et ${fiches.length} fiches à faire, dans ${dossier}`);
  },
  ranger() {
    if (!VERSIONS.includes(code) || !dossier) throw new Error('Usage : ranger <code> <dossier>');
    const contenu = lire(code, 'contenu'), phrases = lire(code, 'interface'), simple = code === SIMPLE ? null : lire(SIMPLE, 'contenu'), cles = existsSync(resolve(dossier, 'cles.json')) ? JSON.parse(readFileSync(resolve(dossier, 'cles.json'), 'utf8')) : [];
    const departs = existsSync(resolve(dossier, 'empreintes.json')) ? JSON.parse(readFileSync(resolve(dossier, 'empreintes.json'), 'utf8')) : {};
    const refus = [];
    let n = 0;
    for (const f of readdirSync(dossier).filter(f => /^rendu_.*\.json$/.test(f)).sort()) {
      for (const [k, v] of Object.entries(JSON.parse(readFileSync(resolve(dossier, f), 'utf8')))) {
        if (typeof v === 'string') {
          const francais = cles[Number(k) - 1] ?? k, d = defaut(code, francais, v);
          if (d) refus.push(`${f} ${k} : ${d}`); else { phrases[francais] = v.trim(); n++; }
          continue;
        }
        const modele = simple ? simple[k] : null, source = sources.get(k);
        if (!source || (simple && !modele)) { refus.push(`${f} ${k} : fiche inconnue`); continue; }
        const champs = Object.fromEntries(['t', 'a', 'r', 'q'].filter(c => v[c]).map(c => [c, String(v[c]).trim()]));
        const mal = simple ? ['t', 'a', 'r', 'q'].map(c => !!modele[c] !== !!champs[c] ? `champ ${c} absent ou en trop` : champs[c] && defaut(code, modele[c], champs[c])).find(Boolean) : !champs.t || !champs.a ? 'champ t ou a absent' : null;
        if (mal) { refus.push(`${f} ${k} : ${mal}`); continue; }
        contenu[k] = { e: departs[k] ?? (simple ? empreinteBref(modele) : empreinte(source)), ...champs };
        n++;
      }
    }
    ecrire(fichier(code, 'contenu'), trier(contenu));
    ecrire(fichier(code, 'interface'), trier(phrases));
    console.log(`${code} : ${n} textes rangés, ${refus.length} refusés.`);
    for (const r of refus.slice(0, 40)) console.log('  ' + r);
    if (refus.length) process.exitCode = 1;
  },
  relire() {
    if (!VERSIONS.includes(code) || code === SIMPLE || !dossier) throw new Error('Usage : relire <code> <dossier> [numéros]');
    mkdirSync(dossier, { recursive: true });
    const simple = lire(SIMPLE, 'contenu'), simples = lire(SIMPLE, 'interface'), t = lire(code, 'contenu'), ph = lire(code, 'interface'), cat = catalogue();
    const ids = (suite.length ? suite : Object.keys(simple)).filter(id => t[id]), cles = suite.length ? [] : Object.keys(cat).filter(k => ph[k]);
    const lots = (nom, l, n) => { for (let i = 0; i * n < l.length; i++) writeFileSync(resolve(dossier, `${nom}_${String(i + 1).padStart(2, '0')}.txt`), l.slice(i * n, (i + 1) * n).join('\n')); };
    lots('fiches', ids.map(id => `### ${id}\n${['t', 'a', 'r', 'q'].filter(c => simple[id][c]).map(c => `FR ${c}: ${simple[id][c]}\n${code.toUpperCase()} ${c}: ${t[id][c]}\n`).join('')}`), 30);
    lots('phrases', cles.map((k, i) => `### P${i + 1} (${cat[k].page})\nFR: ${simples[k] ?? k}\n${code.toUpperCase()}: ${ph[k]}\n`), 230);
    ecrire(resolve(dossier, 'cles_relecture.json'), cles);
    console.log(`${code} : ${ids.length} fiches et ${cles.length} phrases à relire, dans ${dossier}. Consigne : data/langues/consigne_relecture.md`);
  },
  corriger() {
    if (!VERSIONS.includes(code) || code === SIMPLE || !dossier) throw new Error('Usage : corriger <code> <dossier> [essai]');
    const simple = lire(SIMPLE, 'contenu'), t = lire(code, 'contenu'), ph = lire(code, 'interface'), cles = JSON.parse(readFileSync(resolve(dossier, 'cles_relecture.json'), 'utf8')), refus = [];
    let n = 0;
    for (const f of readdirSync(dossier).filter(f => /^corr_.*\.json$/.test(f)).sort()) for (const x of JSON.parse(readFileSync(resolve(dossier, f), 'utf8'))) {
      const k = /^P\d+$/.test(x.id) ? cles[Number(x.id.slice(1)) - 1] : null, avant = (k ? ph[k] : t[x.id]?.[x.c])?.normalize('NFC'), de = (x.de ?? '').normalize('NFC');
      const morceaux = avant && de ? avant.split(de) : [], apres = morceaux.join((x.vers ?? '').normalize('NFC'));
      const mal = !avant ? 'texte inconnu' : morceaux.length !== 2 ? `extrait trouvé ${Math.max(0, morceaux.length - 1)} fois` : defaut(code, k ?? simple[x.id][x.c], apres);
      if (mal) { refus.push(`${f} ${x.id} ${x.c ?? ''} : ${mal}`); continue; }
      if (k) ph[k] = apres; else t[x.id][x.c] = apres;
      n++;
    }
    if (!suite.includes('essai')) { ecrire(fichier(code, 'contenu'), t); ecrire(fichier(code, 'interface'), ph); }
    console.log(`${code} : ${n} corrections ${suite.includes('essai') ? 'bonnes, rien d’écrit' : 'appliquées'}, ${refus.length} refusées.`);
    for (const r of refus.slice(0, 40)) console.log('  ' + r);
    if (refus.length) process.exitCode = 1;
  },
};
if (process.argv[1]?.replaceAll('\\', '/').endsWith('scripts/langues.mjs')) {
  if (!executer[ordre]) { console.error('Ordre inconnu. Voir le début de scripts/langues.mjs.'); process.exitCode = 1; }
  else try { await executer[ordre](); } catch (e) { console.error('Arrêt : ' + e.message); process.exitCode = 1; }
}
