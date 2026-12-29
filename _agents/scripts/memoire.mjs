#!/usr/bin/env node
/**
 * Mémoire du projet (T-15). Aucune dépendance.
 *
 *   node memoire.mjs chercher <mots…>        notes les plus proches, avec leur règle
 *   node memoire.mjs ajouter <note.json>     crée une leçon (titre, faits, cause, regle, quand, preuve, etat, etiquettes)
 *   node memoire.mjs servi L-012 [L-034 …]   compte une leçon comme utilisée aujourd'hui
 *   node memoire.mjs controler               doublons, liens cassés, leçon sans preuve, INDEX trop long, donnée interdite
 *   node memoire.mjs stats                   nombre de notes, leçons qui servent, leçons jamais servies
 *   node memoire.mjs debut                   court état pour le début d'une session
 *   node memoire.mjs examen feuille <sortie.json>       les 40 questions sans les réponses
 *   node memoire.mjs examen corriger <avis.json> <nom>  corrige sans montrer les questions cachées, ajoute à progres.json
 *
 * Une note est un fichier Markdown avec un en-tête simple « clé: valeur ».
 */
import { existsSync, readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { resolve, basename } from 'node:path';
import { fileURLToPath } from 'node:url';

const racine = fileURLToPath(new URL('../../', import.meta.url));
const dir = resolve(racine, 'MEMOIRE');
const DOSSIERS = ['lecons', 'savoirs', 'methodes', 'echecs'];
const ETATS = ['prouve', 'probable', 'suppose', 'contredit'];
const JOUR = new Date().toISOString().slice(0, 10);
const lire = f => JSON.parse(readFileSync(f, 'utf8').replace(/^\uFEFF/, ''));
const net = s => String(s).normalize('NFD').replace(/\p{M}/gu, '').toLowerCase().replace(/[’']/g, ' ');
const VIDES = new Set('le la les un une des de du d l a au aux et ou en dans sur par pour avec sans que qui quoi ne pas plus se ce cette ces est sont etre avoir il elle on nous vous son sa ses leur y si comme mais donc'.split(' '));
const mots = s => net(s).split(/[^a-z0-9-]+/).filter(m => m.length > 1 && !VIDES.has(m));

function notes() {
  return DOSSIERS.flatMap(d => readdirSync(resolve(dir, d)).filter(f => f.endsWith('.md')).sort().map(f => {
    const texte = readFileSync(resolve(dir, d, f), 'utf8').replace(/\r\n/g, '\n');
    const m = /^---\n([\s\S]*?)\n---\n([\s\S]*)$/.exec(texte);
    const tete = Object.fromEntries((m?.[1] ?? '').split('\n').map(l => l.match(/^(\w+):\s*"?(.*?)"?$/)).filter(Boolean).map(x => [x[1], x[2]]));
    return { dossier: d, fichier: `${d}/${f}`, chemin: resolve(dir, d, f), id: tete.id ?? basename(f, '.md'), tete, corps: m?.[2] ?? texte, texte };
  }));
}
const section = (n, titre) => new RegExp(`\\*\\*${titre}[^*]*\\*\\*\\s*([^\\n]*)`).exec(n.corps)?.[1]?.trim() ?? '';

function chercher(q) {
  const l = notes(), voulus = mots(q), df = new Map();
  const sacs = l.map(n => { const s = mots(n.tete.titre + ' ' + (n.tete.titre ?? '') + ' ' + (n.tete.etiquettes ?? '') + ' ' + n.corps); for (const m of new Set(s)) df.set(m, (df.get(m) ?? 0) + 1); return s; });
  return l.map((n, i) => ({ n, score: voulus.reduce((t, m) => {
    // Un mot compte aussi s'il partage ses cinq premières lettres : « traduire » trouve « traduction ».
    const vu = sacs[i].filter(x => x === m || (m.length > 5 && x.startsWith(m.slice(0, 5)))).length;
    return vu ? t + Math.log(1 + l.length / (df.get(m) ?? 1)) * (vu / (vu + 1.5)) : t;
  }, 0) })).filter(x => x.score > 0).sort((a, b) => b.score - a.score).slice(0, 8);
}

function ajouter(f) {
  const n = lire(f), manque = ['titre', 'faits', 'cause', 'regle', 'quand', 'preuve', 'etat'].filter(k => !n[k]?.trim());
  if (manque.length) return ['champs vides : ' + manque.join(', ')];
  if (!ETATS.includes(n.etat)) return ['état inconnu : ' + n.etat];
  const dernier = Math.max(0, ...notes().filter(x => x.dossier === 'lecons').map(x => Number(x.id.slice(2))));
  const id = 'L-' + String(dernier + 1).padStart(3, '0');
  const nom = net(n.titre).replace(/[^a-z0-9]+/g, '_').replace(/^_|_$/g, '').slice(0, 50);
  writeFileSync(resolve(dir, 'lecons', `${id}_${nom}.md`), `---\nid: ${id}\ntitre: "${n.titre.replaceAll('"', '’')}"\netat: ${n.etat}\nportee: ${n.portee ?? 'projet'}\netiquettes: ${n.etiquettes ?? ''}\ndate: ${n.date ?? JOUR}\nservi: 0\nservi_le: jamais\n---\n\n**Ce qui s'est passé.** ${n.faits}\n\n**Cause.** ${n.cause}\n\n**Règle.** ${n.regle}\n\n**Quand.** ${n.quand}\n\n**Preuve.** ${n.preuve}\n`);
  console.log(id);
  return [];
}

function servi(ids) {
  const l = notes(), erreurs = [];
  for (const id of ids) {
    const n = l.find(x => x.id === id);
    if (!n) { erreurs.push(id + ' inconnue'); continue; }
    writeFileSync(n.chemin, n.texte.replace(/^servi: \d+$/m, `servi: ${Number(n.tete.servi ?? 0) + 1}`).replace(/^servi_le: .*$/m, `servi_le: ${JOUR}`));
  }
  return erreurs;
}

function controler() {
  const e = [], l = notes(), vus = new Map();
  const index = readFileSync(resolve(dir, 'INDEX.md'), 'utf8');
  const lignes = index.trimEnd().split('\n').length;
  if (lignes > 120) e.push(`INDEX.md : ${lignes} lignes, 120 au plus`);
  for (const n of l) {
    if (vus.has(n.id)) e.push(`${n.fichier} : même identifiant que ${vus.get(n.id)}`); vus.set(n.id, n.fichier);
    if (!n.tete.titre) e.push(n.fichier + ' : sans titre');
    if (!ETATS.includes(n.tete.etat)) e.push(n.fichier + ' : état absent (prouve, probable, suppose, contredit)');
    if (n.dossier === 'lecons') for (const s of ['Ce qui', 'Cause', 'Règle', 'Quand', 'Preuve']) if (!section(n, s)) e.push(`${n.fichier} : section vide « ${s} »`);
    if (n.dossier !== 'lecons' && !/\*\*Preuve|\*\*Sources?\b|^## (Preuve|Sources)/m.test(n.corps)) e.push(n.fichier + ' : ne dit pas d’où cela vient');
  }
  for (const f of [{ fichier: 'INDEX.md', chemin: resolve(dir, 'INDEX.md'), texte: index }, ...l]) {
    for (const [, c] of f.texte.matchAll(/\]\((?!https?:|#|mailto:)([^)#\s]+)[^)]*\)/g)) if (!existsSync(resolve(f.chemin, '..', decodeURIComponent(c)))) e.push(`${f.fichier} : lien cassé ${c}`);
    for (const [, id] of f.texte.matchAll(/\b(L-\d{3})\b(?!\s*\()/g)) if (f.fichier === 'INDEX.md' && !vus.has(id)) e.push(`INDEX.md : ${id} n’existe pas`);
    if (/[\w.+-]+@[\w-]+\.\w{2,}/.test(f.texte)) e.push(f.fichier + ' : adresse e-mail');
    if (/\b(sk-[A-Za-z0-9]{10,}|ghp_\w+|AKIA[A-Z0-9]{12,}|BEGIN [A-Z ]*PRIVATE KEY)/.test(f.texte)) e.push(f.fichier + ' : secret');
  }
  // Doublons : deux leçons dont les règles partagent la plupart de leurs mots.
  const regles = l.filter(n => n.dossier === 'lecons').map(n => ({ n, s: new Set(mots(n.tete.titre + ' ' + section(n, 'Règle'))) }));
  for (let i = 0; i < regles.length; i++) for (let j = i + 1; j < regles.length; j++) {
    const [a, b] = [regles[i].s, regles[j].s], c = [...a].filter(m => b.has(m)).length;
    if (c / Math.min(a.size, b.size) > 0.6) e.push(`doublon probable : ${regles[i].n.id} et ${regles[j].n.id}`);
  }
  return e;
}

function stats() {
  const l = notes(), le = l.filter(n => n.dossier === 'lecons');
  return { notes: Object.fromEntries(DOSSIERS.map(d => [d, l.filter(n => n.dossier === d).length])), etats: Object.fromEntries(ETATS.map(s => [s, l.filter(n => n.tete.etat === s).length])),
    generales: le.filter(n => n.tete.portee === 'general').length, plus_utiles: le.filter(n => Number(n.tete.servi) > 0).sort((a, b) => b.tete.servi - a.tete.servi).slice(0, 5).map(n => `${n.id} (${n.tete.servi}) ${n.tete.titre}`),
    jamais_servies: le.filter(n => !Number(n.tete.servi)).length, lignes_index: readFileSync(resolve(dir, 'INDEX.md'), 'utf8').trimEnd().split('\n').length };
}

function debut() {
  if (!existsSync(resolve(dir, 'INDEX.md'))) return console.log('Mémoire absente.');
  const s = stats(), le = notes().filter(n => n.dossier === 'lecons').sort((a, b) => (b.tete.date + b.id).localeCompare(a.tete.date + a.id));
  const p = existsSync(resolve(dir, 'progres.json')) ? lire(resolve(dir, 'progres.json')) : [];
  console.log(`Mémoire logos-audit : ${s.notes.lecons} leçons, ${s.notes.savoirs} savoirs, ${s.notes.methodes} méthodes, ${s.notes.echecs} échecs. Lire MEMOIRE/INDEX.md, puis chercher : node _agents/scripts/memoire.mjs chercher <mots>.`);
  if (p.length) console.log('Dernier examen : ' + p.slice(-2).map(x => `${x.memoire ? 'avec' : 'sans'} mémoire ${x.total}/40 (${x.date})`).join(', ') + '.');
  console.log('Cinq dernières leçons :\n' + le.slice(0, 5).map(n => `- ${n.id} ${n.tete.titre} : ${section(n, 'Règle')}`).join('\n'));
}

const questions = () => ['visible.json', 'cachees.json'].map(f => lire(resolve(dir, 'examen', f)));
function feuille(sortie) {
  writeFileSync(sortie, JSON.stringify(questions().flat().map(({ id, type, question, choix }) => ({ id, type, question, ...(choix ? { choix } : {}) })), null, 1) + '\n');
  console.log('40 questions, sans les réponses');
}
function juste(q, r) {
  if (r === undefined || r === null || r === '') return false;
  if (q.type === 'nombre') return Math.abs(Number(String(r).replace(',', '.').replace(/[^\d.-]/g, '')) - q.reponse) <= (q.tolerance ?? 0);
  if (q.type === 'mot') return [q.reponse].flat().some(x => net(x).trim() === net(r).trim());
  return net(r).trim() === net(q.reponse).trim();
}
/** Les questions cachées ratées ne sont jamais nommées : seul leur nombre est dit. */
function corriger(fichier, nom) {
  const rep = new Map(lire(fichier).map(x => [x.id, x.reponse])), [v, c] = questions();
  const ok = l => l.filter(q => juste(q, rep.get(q.id)));
  const [ov, oc] = [ok(v), ok(c)];
  const domaines = {};
  for (const q of [...v, ...c]) { const d = domaines[q.domaine] ??= [0, 0]; d[1]++; if (juste(q, rep.get(q.id))) d[0]++; }
  const ligne = { date: new Date().toLocaleString('sv-SE').slice(0, 16), nom, memoire: /avec/.test(nom), visibles: ov.length, cachees: oc.length, total: ov.length + oc.length, sur: 40, domaines };
  const p = resolve(dir, 'progres.json');
  writeFileSync(p, JSON.stringify([...(existsSync(p) ? lire(p) : []), ligne], null, 1) + '\n');
  console.log(JSON.stringify(ligne), '\nVisibles ratées :', v.filter(q => !ov.includes(q)).map(q => q.id).join(' ') || 'aucune');
}

const [cmd, ...a] = process.argv.slice(2);
const rendre = e => { e.forEach(m => console.log(m)); console.log(e.length ? e.length + ' anomalie(s)' : 'OK'); process.exitCode = e.length ? 1 : 0; };
if (cmd === 'chercher') for (const { n, score } of chercher(a.join(' '))) console.log(`${score.toFixed(1)}  ${n.id}  ${n.tete.titre}  (MEMOIRE/${n.fichier}, ${n.tete.etat})${n.dossier === 'lecons' ? '\n      ' + section(n, 'Règle') : ''}`);
else if (cmd === 'ajouter') rendre(ajouter(a[0]));
else if (cmd === 'servi') rendre(servi(a));
else if (cmd === 'controler') rendre(controler());
else if (cmd === 'stats') console.log(JSON.stringify(stats(), null, 1));
else if (cmd === 'debut') debut();
else if (cmd === 'examen' && a[0] === 'feuille') feuille(a[1]);
else if (cmd === 'examen' && a[0] === 'corriger') corriger(a[1], a[2]);
else { console.error('commande inconnue'); process.exitCode = 1; }
