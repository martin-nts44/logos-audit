'use strict';
/*
 * Cerveau : carte du coffre, rangée par catégorie.
 *
 * 1. lireFichier : une fiche Markdown -> points (O-038, V-04, S-196, la fiche...) et mentions.
 * 2. construire  : tous les fichiers  -> points, liens, catégories.
 * 3. disposer    : catégories         -> positions.
 * 4. Journaux    : journaux de Claude Code et de Codex -> ce que font les agents.
 * 5. Scene       : animations (mascottes des agents, naissances).
 * 6. VueCerveau  : dessin, souris, recherche.
 *
 * Rien n'est écrit dans les fiches. Un nouveau fichier, un nouveau titre « ## O-191 ... » ou une
 * nouvelle ligne de source apparaît seul. Pour imposer une catégorie : « categorie: Nom » en tête de fiche.
 */
const { Plugin, ItemView, Notice, Platform, setIcon, debounce } = require('obsidian');

const TYPE_VUE = 'cerveau';
const IGNORER = /^(site|_tmp|node_modules|data)\/|\/node_modules\/|(^|\/)\./;
const SOMMAIRE = /(^|\/)(00_INDEX|INDEX|Tous_les_arguments|README|CLAUDE|AGENTS|CONTRIBUTING)\.md$/;
const SECONDAIRE = /^(_agents|DEV|MEMOIRE|GRAND_PUBLIC)\//;
const MIN_GROUPE = 4;
const NOUVEAU_MS = 3 * 24 * 3600 * 1000;

const REF = /(?<![\w-])(JU|CH|IS|HI|[SOPVFCLTDNMR])-(\d{2,4})(?!\d)/g;
const TITRE_ID = /^(#{2,4})\s+((?:JU|CH|IS|HI|[OPVFCLT])-\d{2,4})\b\s*:?\s*(.*)$/;
const LIGNE_ID = /^\|\s*((?:[SNMRDT])-\d{2,4})\s*\|(.*)$/;
// Un tableau ne définit un point que dans sa page d'origine ; ailleurs, c'est une mention.
const TABLES = {
  S: /04_Sources_et_References\.md$/, N: /Corpus_Videos\.md$/, M: /Corpus_Videos\.md$/,
  R: /Corpus_Propositions\.md$/, D: /DISCOVERY_BACKLOG\.md$/, T: /TASK_QUEUE\.md$/,
};
const TITRES = {
  O: /\/Objections_/, P: /\/Preuves_/, V: /Corpus_Videos\.md$/, F: /Corpus_Affirmations\.md$/,
  C: /Corpus_Textes\.md$/, L: /Traductions_Passages\.md$/, T: /TASK_QUEUE\.md$/,
  JU: /Debat_Religions_Actes/, CH: /Debat_Religions_Actes/, IS: /Debat_Religions_Actes/, HI: /Debat_Religions_Actes/,
};
const CATEGORIES = [
  [/\/Objections_(Entendues_en_Ligne|Nouvelles)\.md$/, 'Contre : en ligne et nouvelles'],
  [/\/Preuves_(Entendues_en_Ligne|Nouvelles)\.md$/, 'Pour : en ligne et nouvelles'],
  [/\/Objections_Dieu_Cache/, 'Contre : Dieu caché, psychologie'],
  [/\/Objections_Coherence/, 'Contre : cohérence et logique'],
  [/\/Objections_Morale/, 'Contre : morale et méthode'],
  [/\/Preuves_Philosophiques/, 'Pour : philosophie'],
  [/\/Preuves_Scientifiques/, 'Pour : sciences et histoire'],
  [/\/Debat_Religions\//, 'Débat entre religions'],
  [/\/Corpus_Videos/, 'Vidéos'],
  [/\/Corpus_Affirmations/, 'Affirmations vérifiées'],
  [/\/Corpus_Propositions/, 'Corrections proposées'],
  [/\/(Corpus_Textes|Corpus_Ecritures|Traductions_)/, 'Textes anciens'],
  [/^01_/, 'Limites et méthode'],
  [/^02_/, "Ce que l'IA mesure"],
  [/^03_/, 'Logique formelle'],
  [/^MEMOIRE\//, 'Mémoire et leçons'],
  [/^_agents\//, 'Tâches et pistes'],
  [/^(DEV|GRAND_PUBLIC)\/|^[^/]+$/, 'Guides du projet'],
];

const lisible = (s) => s.replace(/^\d+_/, '').replace(/_/g, ' ').trim();
// Les noms de fichiers n'ont pas d'accents ; les lots « X_2 », « X_3 » vont avec « X ».
const ACCENTS = { Repandues: 'répandues', Resserrees: 'resserrées', Temoins: 'témoins' };
const theme = (s) => lisible(s.replace(/_\d+$/, '').replace(/[A-Za-z]+/g, (m) => ACCENTS[m] || m));
const propre = (s) => s.replace(/\[([^\]]*)\]\([^)]*\)/g, '$1').replace(/\[\[(?:[^\]|]*\|)?([^\]]*)\]\]/g, '$1').replace(/[*`#]/g, '').trim();

function categorieDe(chemin, imposee) {
  if (imposee) return imposee;
  const m = /\/(Objections|Preuves)_([^/]+)\.md$/.exec(chemin);
  for (const [motif, nom] of CATEGORIES.slice(0, 7)) if (motif.test(chemin)) return nom;
  if (m) return (m[1] === 'Objections' ? 'Contre : ' : 'Pour : ') + theme(m[2]);
  for (const [motif, nom] of CATEGORIES.slice(7)) if (motif.test(chemin)) return nom;
  return lisible(chemin.split('/')[0]);
}

/** Lit une fiche. Résultat gardé en mémoire tant que le fichier ne change pas. */
function lireFichier(chemin, texte) {
  const lignes = texte.split(/\r?\n/);
  const nom = chemin.split('/').pop().replace(/\.md$/, '');
  const entete = {};
  let debut = 0;
  if (lignes[0] === '---') {
    const fin = lignes.indexOf('---', 1);
    if (fin > 0) {
      for (const l of lignes.slice(1, fin)) {
        const m = /^(\w+):\s*"?(.*?)"?\s*$/.exec(l);
        if (m) entete[m[1]] = m[2];
      }
      debut = fin + 1;
    }
  }
  const cat = categorieDe(chemin, entete.categorie);
  const lecon = /^MEMOIRE\/lecons\//.test(chemin);
  const cle = 'fiche:' + nom;
  const points = [{ cle, id: lecon ? entete.id : '', titre: entete.titre || lisible(nom), chemin, ligne: 0, cat, genre: 'idee', fiche: true }];
  const mentions = [];
  // L-012 est une leçon dans la mémoire et le suivi, un passage traduit ailleurs.
  const refCle = (p, n) => (p === 'L' && SECONDAIRE.test(chemin) ? 'lecon:L-' + n : p + '-' + n);
  let courant = cle, niveau = 0;

  for (let i = debut; i < lignes.length; i++) {
    const l = lignes[i];
    let source = courant;
    const h = /^(#{1,6})\s/.exec(l);
    if (h) {
      const t = TITRE_ID.exec(l);
      if (t) {
        const p = t[2].split('-')[0];
        courant = refCle(p, t[2].split('-')[1]);
        niveau = h[1].length;
        if (TITRES[p] && TITRES[p].test(chemin)) {
          points.push({ cle: courant, id: t[2], titre: propre(t[3]) || t[2], chemin, ligne: i, cat, genre: p === 'L' ? 'source' : 'idee' });
        }
      } else if (h[1].length <= niveau) { courant = cle; niveau = 0; }
      source = courant;
    } else {
      const r = LIGNE_ID.exec(l);
      const p = r && r[1].split('-')[0];
      if (r && TABLES[p].test(chemin)) {
        const cases = r[2].split('|').map(propre);
        const art = p === 'S' && cases[1] === 'art';
        const titre = p === 'D' ? cases[2] : p === 'M' ? cases[1] : p === 'N' ? (cases.find((c) => c.length > 20) || cases[0]) : cases[0];
        points.push({
          cle: r[1], id: r[1], titre: titre || r[1], chemin, ligne: i,
          cat: p === 'S' ? (art ? 'Peintures' : null) : cat, genre: p === 'S' ? 'source' : 'idee',
        });
        if (p === 'S') continue;
        source = r[1];
      }
    }
    REF.lastIndex = 0;
    let m;
    while ((m = REF.exec(l))) {
      if (m[1] === 'R' && !TABLES.R.test(chemin)) continue; // R-01 désigne aussi un lot de révision
      mentions.push([source, refCle(m[1], m[2])]);
    }
    for (const w of l.matchAll(/\[\[([^\]|#]+)/g)) mentions.push([source, 'fiche:' + w[1].trim().split('/').pop()]);
  }
  if (lecon && entete.id) points[0].alias = 'lecon:' + entete.id;
  return { chemin, points, mentions };
}

/** Assemble les fiches lues : points uniques, liens uniques, catégorie des sources. */
function construire(fichiers) {
  const points = new Map(), alias = new Map();
  for (const f of fichiers) for (const p of f.points) {
    if (points.has(p.cle)) continue;
    points.set(p.cle, { ...p, voisins: new Set(), degre: 0 });
    if (p.alias) alias.set(p.alias, p.cle);
  }
  const liens = [], vus = new Set();
  for (const f of fichiers) {
    if (SOMMAIRE.test(f.chemin)) continue; // une table des matières n'est pas une idée reliée à tout
    for (const [a0, b0] of f.mentions) {
      let a = alias.get(a0) || a0;
      const b = alias.get(b0) || b0;
      if (!points.has(a)) a = f.points[0].cle;
      if (a === b || !points.has(b)) continue;
      const k = a < b ? a + '\n' + b : b + '\n' + a;
      if (vus.has(k)) continue;
      vus.add(k);
      const pa = points.get(a), pb = points.get(b);
      liens.push([pa, pb]);
      pa.voisins.add(pb); pb.voisins.add(pa);
    }
  }
  for (const p of points.values()) p.degre = p.voisins.size;

  // Une source va là où on la cite ; citée par plusieurs catégories, elle fait le pont.
  for (const p of points.values()) {
    if (p.cat) continue;
    const compte = new Map(), secours = new Map();
    for (const v of p.voisins) if (v.cat) {
      const t = SECONDAIRE.test(v.chemin) || v.fiche ? secours : compte;
      t.set(v.cat, (t.get(v.cat) || 0) + 1);
    }
    const c = [...(compte.size ? compte : secours)].sort((x, y) => y[1] - x[1] || (x[0] < y[0] ? -1 : 1));
    if (compte.size > 1) p.pont = c;
    else if (c.length) p.catCalculee = c[0][0];
  }
  for (const p of points.values()) if (p.catCalculee) p.cat = p.catCalculee;

  const groupes = new Map(), seuls = [], ponts = [];
  for (const p of points.values()) {
    if (p.pont) ponts.push(p);
    else if (!p.cat) seuls.push(p);
    else (groupes.get(p.cat) || groupes.set(p.cat, []).get(p.cat)).push(p);
  }
  for (const [c, l] of groupes) if (l.length < MIN_GROUPE) { groupes.delete(c); seuls.push(...l); }
  return { points, liens, groupes, seuls, ponts, alias };
}

function hasard(graine) {
  let h = 2166136261;
  for (const c of graine) h = Math.imul(h ^ c.charCodeAt(0), 16777619);
  return () => { h = Math.imul(h ^ (h >>> 15), 2246822507); h ^= h >>> 13; return (h >>> 0) / 4294967296; };
}

/** Range des disques serrés, les premiers au centre. Donne x, y et rend le rayon du groupe. */
function serrer(liste) {
  const cote = 2 * Math.max(...liste.map((p) => p.r)) + 1;
  const grille = new Map();
  const depart = new Map();
  let rayon = 0;
  for (const p of liste) {
    let t = depart.get(p.r) || 0;
    for (;; t += 1) {
      const d = 1.9 * Math.sqrt(t), a = t * 2.399963;
      const x = d * Math.cos(a), y = d * Math.sin(a);
      const gx = Math.floor(x / cote), gy = Math.floor(y / cote);
      let libre = true;
      for (let i = gx - 1; libre && i <= gx + 1; i++) for (let j = gy - 1; libre && j <= gy + 1; j++) {
        for (const q of grille.get(i + ',' + j) || []) {
          const s = p.r + q.r + 0.5;
          if ((q.lx - x) ** 2 + (q.ly - y) ** 2 < s * s) { libre = false; break; }
        }
      }
      if (!libre) continue;
      p.lx = x; p.ly = y;
      const k = gx + ',' + gy;
      (grille.get(k) || grille.set(k, []).get(k)).push(p);
      rayon = Math.max(rayon, d + p.r);
      break;
    }
    depart.set(p.r, t);
  }
  return rayon;
}

/** Place les groupes dans le grand cercle. « anciennes » évite que la carte se mélange à chaque ajout. */
function disposer(g, anciennes) {
  const groupes = [...g.groupes].map(([nom, liste]) => {
    for (const p of liste) p.r = Math.round((p.genre === 'source' ? 3 : 5) + Math.min(13, (p.genre === 'source' ? 0.5 : 1.1) * Math.sqrt(p.degre)));
    liste.sort((a, b) => (a.genre === b.genre ? 0 : a.genre === 'source' ? -1 : 1) || a.r - b.r || (a.cle < b.cle ? -1 : 1));
    return { nom, liste, r: serrer(liste) + 4, liens: 0 };
  }).sort((a, b) => b.r - a.r || (a.nom < b.nom ? -1 : 1));
  const parNom = new Map(groupes.map((x) => [x.nom, x]));

  const poids = new Map();
  for (const [a, b] of g.liens) {
    const ga = !a.pont && parNom.get(a.cat), gb = !b.pont && parNom.get(b.cat);
    if (ga) ga.liens++;
    if (gb && gb !== ga) gb.liens++;
    if (ga && gb && ga !== gb) {
      const k = [groupes.indexOf(ga), groupes.indexOf(gb)].sort((x, y) => x - y).join();
      poids.set(k, (poids.get(k) || 0) + 1);
    }
  }
  const marge = 62;
  const aire = groupes.reduce((s, x) => s + (x.r + marge) ** 2, 0);
  let R = Math.max(300, Math.sqrt(aire / 0.62));
  groupes.forEach((x, i) => {
    const vieux = anciennes && anciennes[x.nom];
    const d = R * 0.75 * Math.sqrt((i + 0.3) / groupes.length), a = i * 2.399963 + 0.6;
    x.x = vieux ? vieux[0] : d * Math.cos(a);
    x.y = vieux ? vieux[1] : d * Math.sin(a);
  });
  const tours = 700;
  for (let t = 0; t < tours; t++) {
    const f = 1 - t / tours;
    for (const [k, w] of poids) {
      const [i, j] = k.split(',').map(Number), a = groupes[i], b = groupes[j];
      const dx = b.x - a.x, dy = b.y - a.y, d = Math.hypot(dx, dy) || 1;
      const e = (0.004 * f * Math.min(4, Math.log2(1 + w)) * Math.max(0, d - a.r - b.r - 2 * marge)) / d;
      a.x += dx * e; a.y += dy * e; b.x -= dx * e; b.y -= dy * e;
    }
    for (let i = 0; i < groupes.length; i++) {
      const a = groupes[i];
      for (let j = i + 1; j < groupes.length; j++) {
        const b = groupes[j];
        const dx = b.x - a.x || 0.01, dy = b.y - a.y, d = Math.hypot(dx, dy) || 1;
        const trop = a.r + b.r + 2 * marge - d;
        if (trop <= 0) continue;
        const pa = b.r / (a.r + b.r), e = (0.5 * trop) / d;
        a.x -= dx * e * pa; a.y -= dy * e * pa; b.x += dx * e * (1 - pa); b.y += dy * e * (1 - pa);
      }
      const d = Math.hypot(a.x, a.y), max = R - a.r - marge * 0.8;
      if (d > max) { a.x *= max / d; a.y *= max / d; }
    }
  }
  R = Math.max(200, ...groupes.map((x) => Math.hypot(x.x, x.y) + x.r + marge * 0.8));
  const faisceaux = [...poids].sort((a, b) => b[1] - a[1]).slice(0, 45).map(([k, w]) => [...k.split(',').map((i) => groupes[i]), w]);
  for (const x of groupes) for (const p of x.liste) { p.x = x.x + p.lx; p.y = x.y + p.ly; p.groupe = x; }

  for (const p of g.ponts) {
    p.r = Math.round(3 + Math.min(4, 0.5 * Math.sqrt(p.degre)));
    const al = hasard(p.cle), cs = p.pont.map(([c, n]) => [parNom.get(c), n]).filter(([c]) => c);
    if (!cs.length) { p.x = p.y = 0; continue; }
    const s = cs.reduce((t, [, n]) => t + n, 0);
    const a = al() * 6.2832, d = 55 * Math.sqrt(al());
    p.x = cs.reduce((t, [c, n]) => t + c.x * n, 0) / s + d * Math.cos(a);
    p.y = cs.reduce((t, [c, n]) => t + c.y * n, 0) / s + d * Math.sin(a);
    for (let k = 0; k < 6; k++) for (const x of groupes) {
      const dx = p.x - x.x, dy = p.y - x.y, dd = Math.hypot(dx, dy) || 1, min = x.r + 8 + al() * 14;
      if (dd < min) { p.x = x.x + (dx / dd) * min; p.y = x.y + (dy / dd) * min; }
    }
  }
  const n = g.seuls.length, rangs = Math.max(1, Math.ceil((n * 11) / (2 * Math.PI * R)));
  g.seuls.sort((a, b) => (a.cle < b.cle ? -1 : 1)).forEach((p, i) => {
    const a = (i / Math.max(1, n)) * 2 * Math.PI - Math.PI / 2, d = R + (i % rangs) * 11;
    p.r = 5; p.x = d * Math.cos(a); p.y = d * Math.sin(a);
  });
  return { R: R + rangs * 11, groupes, faisceaux };
}

const CLAIR = { fond: '#f5f4ef', lien: '120,112,98', source: '#8f6cc9', idee: '#3a50ee', bulle: 'rgba(255,255,255,.72)', pont: '#22b8dc', texte: '#5d5a52', carte: 'rgba(255,255,255,.88)', plein: '#ffffff', fort: '#2c2a26', titres: ['#2f45e8', '#5b2d91', '#1488c4'] };
const SOMBRE = { fond: '#15151b', lien: '190,190,215', source: '#8560c4', idee: '#7486ff', bulle: 'rgba(40,40,58,.75)', pont: '#38d3f5', texte: '#b9b7c4', carte: 'rgba(33,33,43,.9)', plein: '#21212b', fort: '#eceaf4', titres: ['#8b9aff', '#b58cf2', '#4fc3ee'] };

/* ---------- Agents au travail ----------
 * Claude Code et Codex tiennent déjà un journal local de chaque session. On en lit la fin, en lecture
 * seule : les agents n'ont rien à faire ni à savoir. Rien n'est copié, gardé ni envoyé.
 */
const AGENT_MUET_MS = 5 * 60 * 1000;

/** Ce que fait un outil, en un mot. null : outil interne, sans intérêt ici. */
function verbeDe(outil, texte) {
  if (/ToolSearch|TodoWrite|task_status|capabilities|request_secret/i.test(outil)) return null;
  if (/web_?(search|fetch)|firecrawl|perplexity/i.test(outil)) return 'cherche sur le web';
  if (/^(Agent|Task)$|delegate_task|thread_send|spawn_agent/i.test(outil)) return 'confie une tâche';
  if (/^(Edit|MultiEdit|Write|NotebookEdit)$|apply_patch/i.test(outil)) return 'écrit';
  if (/^(Read|Grep|Glob)$/.test(outil)) return 'lit';
  if (/bash|powershell|exec|shell/i.test(outil)) {
    return /writeFile|apply_patch|Set-Content|Out-File|\btee\b|\bcat\s*>|sed -i|git commit/.test(texte) ? 'écrit' : 'consulte';
  }
  return 'travaille';
}

/** Une ligne de journal -> { modele, actions, fin }, ou null. */
function lireLigne(ligne) {
  let j;
  try { j = JSON.parse(ligne); } catch { return null; }
  const actions = [], ajouter = (outil, entree) => {
    const texte = typeof entree === 'string' ? entree : JSON.stringify(entree || {});
    const verbe = verbeDe(outil || '', texte);
    if (verbe) actions.push({ verbe, texte });
  };
  if (j.message && (j.type === 'assistant' || j.type === 'user')) { // Claude Code
    const c = Array.isArray(j.message.content) ? j.message.content : [];
    for (const b of c) if (b.type === 'tool_use') ajouter(b.name, b.input);
    return { modele: j.message.model, actions, fin: j.type === 'assistant' && j.message.stop_reason === 'end_turn' };
  }
  const p = j.payload;
  if (!p) return null;
  if (j.type === 'turn_context') return { modele: p.model, actions }; // Codex
  if (j.type === 'event_msg') return { actions, fin: p.type === 'task_complete' || p.type === 'turn_aborted' };
  if (j.type !== 'response_item') return null;
  if (/^(custom_tool|function|local_shell)_call$/.test(p.type)) ajouter(p.name || 'shell', p.input || p.arguments || p.action);
  if (p.type === 'web_search_call') ajouter('web_search', p.action);
  return { actions };
}

/** Points du graphe cités par une action : numéros et noms de fiches, six au plus. */
function ciblesDe(texte, carte) {
  const vus = new Set(), fiches = [], idees = [], sources = [];
  const prendre = (cle, liste) => {
    const p = carte.points.get(carte.alias.get(cle) || cle);
    if (p && !vus.has(p)) { vus.add(p); liste.push(p); }
  };
  const lecon = /MEMOIRE|memoire\.mjs/.test(texte);
  for (const m of texte.matchAll(/([\w-]+)\.md\b/g)) prendre('fiche:' + m[1], fiches);
  for (const m of texte.matchAll(REF)) {
    if (m[1] === 'R') continue;
    prendre((m[1] === 'L' && lecon ? 'lecon:' : '') + m[0], m[1] === 'S' ? sources : idees);
  }
  return [...fiches.slice(0, 2), ...idees, ...sources].slice(0, 6);
}

/** Suit la fin des journaux qui concernent ce coffre et ses copies de travail (logos-audit-...). */
class Journaux {
  constructor(nomCoffre) {
    this.fs = require('fs'); this.path = require('path');
    const maison = require('os').homedir();
    this.nom = nomCoffre.toLowerCase();
    this.claude = this.path.join(process.env.CLAUDE_CONFIG_DIR || this.path.join(maison, '.claude'), 'projects');
    this.codex = this.path.join(process.env.CODEX_HOME || this.path.join(maison, '.codex'), 'sessions');
    this.suivis = new Map();
    this.hors = new Set();
    this.recherche = 0;
  }

  async lister(dossier, garder, profondeur = 0, sortie = []) {
    let l;
    try { l = await this.fs.promises.readdir(dossier, { withFileTypes: true }); } catch { return sortie; }
    for (const e of l) {
      const p = this.path.join(dossier, e.name);
      if (e.isDirectory()) { if (garder(e.name, profondeur)) await this.lister(p, garder, profondeur + 1, sortie); }
      else if (e.name.endsWith('.jsonl')) sortie.push(p);
    }
    return sortie;
  }

  async decouvrir() {
    const limite = Date.now() - AGENT_MUET_MS;
    const claude = await this.lister(this.claude, (n, p) => p > 0 || n.toLowerCase().includes(this.nom));
    // Codex range par jour ; une session reprise reste dans son jour de départ.
    let codex = [];
    for (let j = 0; j < 7; j++) {
      const d = new Date(Date.now() - j * 864e5), deux = (n) => String(n).padStart(2, '0');
      codex = codex.concat(await this.lister(this.path.join(this.codex, '' + d.getFullYear(), deux(d.getMonth() + 1), deux(d.getDate())), () => false));
    }
    for (const [liste, famille] of [[claude, 'claude'], [codex, 'codex']]) {
      await Promise.all(liste.map(async (f) => {
        if (this.suivis.has(f) || this.hors.has(f)) return;
        const s = await this.fs.promises.stat(f).catch(() => null);
        if (!s || s.mtimeMs < limite) return;
        if (famille === 'codex') {
          const debut = (await this.lire(f, 0, Math.min(s.size, 65536))).toString('utf8').toLowerCase();
          if (!debut.includes(this.nom)) { if (s.size >= 65536) this.hors.add(f); return; }
        }
        this.suivis.set(f, { famille, pos: Math.max(0, s.size - 65536), couper: s.size > 65536, vu: Date.now() });
      }));
    }
  }

  async lire(f, debut, taille) {
    const h = await this.fs.promises.open(f, 'r');
    try {
      const b = Buffer.alloc(taille), { bytesRead } = await h.read(b, 0, taille, debut);
      return b.subarray(0, bytesRead);
    } finally { await h.close(); }
  }

  /** Nouvelles lignes depuis le dernier passage : [{ cle, famille, ...lireLigne }]. */
  async relever() {
    const t = Date.now(), sortie = [];
    if (t - this.recherche > 4000) { this.recherche = t; await this.decouvrir(); }
    await Promise.all([...this.suivis].map(async ([f, s]) => {
      const info = await this.fs.promises.stat(f).catch(() => null);
      if (!info || t - s.vu > AGENT_MUET_MS) { this.suivis.delete(f); return; }
      if (info.size < s.pos) s.pos = 0;
      if (info.size === s.pos) return;
      if (info.size - s.pos > 8e6) { s.pos = info.size - 65536; s.couper = true; }
      const b = await this.lire(f, s.pos, info.size - s.pos).catch(() => null);
      const fin = b ? b.lastIndexOf(10) : -1;
      if (fin < 0) return; // ligne pas encore finie
      s.pos += fin + 1; s.vu = t;
      const lignes = b.subarray(0, fin).toString('utf8').split('\n');
      if (s.couper) { lignes.shift(); s.couper = false; }
      const lus = lignes.map(lireLigne).filter(Boolean);
      const premier = !s.ouvert;
      s.ouvert = true;
      if (premier && lus.length && lus[lus.length - 1].fin) return; // déjà fini avant qu'on regarde
      for (const e of lus) sortie.push({ cle: f, famille: s.famille, ...e });
    }));
    return sortie;
  }
}

/** Chemin le plus court de lien en lien. Sans chemin raisonnable : tout droit. */
function route(de, vers) {
  if (!de || de === vers) return [vers];
  const avant = new Map([[de, null]]);
  let bord = [de];
  for (let n = 0; n < 7 && bord.length; n++) {
    const suite = [];
    for (const p of bord) for (const v of p.voisins) {
      if (avant.has(v)) continue;
      avant.set(v, p);
      if (v === vers) { const c = []; for (let q = v; q !== de; q = avant.get(q)) c.unshift(q); return c; }
      suite.push(v);
    }
    bord = suite;
  }
  return [vers];
}

const doux = (u) => (u < 0.5 ? 4 * u * u * u : 1 - Math.pow(-2 * u + 2, 3) / 2);
const rebond = (u) => 1 + 2.7 * Math.pow(u - 1, 3) + 1.7 * Math.pow(u - 1, 2);
const borne = (x) => Math.max(0, Math.min(1, x));
const DUREE_NAISSANCE = 1900;

/* ---------- Mascottes ----------
 * Petits chats pour Claude (une couleur par modèle), petit robot pour Codex. Tout est dessiné ici, sans image.
 */
const MASCOTTES = {
  Opus: { coul: '#ee7446', fonce: '#b9481f', clair: '#ffdcc9' },
  Sonnet: { coul: '#f4ad2e', fonce: '#b87508', clair: '#ffefc8' },
  Haiku: { coul: '#ee7fae', fonce: '#b84678', clair: '#ffe0ec' },
  Fable: { coul: '#4aa8d8', fonce: '#1f6f9c', clair: '#d8f0fc' },
  Claude: { coul: '#ee7446', fonce: '#b9481f', clair: '#ffdcc9' },
  Codex: { coul: '#1fb389', fonce: '#0b7355', clair: '#d3f7ea' },
};

/** m : { x, y (pieds), s (demi-largeur), type, pose, t, phase, sens, alpha } */
function dessinerMascotte(g, m) {
  const c = MASCOTTES[m.type] || MASCOTTES.Claude, robot = m.type === 'Codex', { pose, t } = m;
  const w = t / 1000 + m.phase, marche = pose === 'marche', fete = pose === 'fini' || pose === 'joie';
  const pas = t / 95 + m.phase;
  const saut = marche ? Math.abs(Math.sin(pas)) * 0.3 : fete ? Math.abs(Math.sin(t / 170)) * 0.75 : 0;
  const souffle = marche || fete ? 0 : Math.sin(w * 2.6) * 0.035;
  const ecrase = saut < 0.1 && (marche || fete) ? 0.07 : 0;
  const trait = (chemin, coul, large) => { g.strokeStyle = coul; g.lineWidth = large; g.stroke(chemin); };
  const ligne = (...pts) => { const p = new Path2D(); pts.forEach(([x, y], i) => (i ? p.lineTo(x, y) : p.moveTo(x, y))); return p; };
  const rond = (x, y, r, coul) => { g.fillStyle = coul; g.beginPath(); g.arc(x, y, r, 0, 6.2832); g.fill(); };
  const noir = '#2b2430';

  g.save();
  g.globalAlpha = m.alpha; g.lineCap = 'round'; g.lineJoin = 'round';
  g.translate(m.x, m.y); g.scale(m.s, m.s);
  g.fillStyle = `rgba(40,30,60,${0.2 - saut * 0.12})`;
  g.beginPath(); g.ellipse(0, 0.05, 0.85 - saut * 0.3, 0.2, 0, 0, 6.2832); g.fill();
  g.translate(0, -saut);
  if (m.sens < 0) g.scale(-1, 1); // dessinée vers la droite
  if (marche) g.rotate(0.1);
  if (pose === 'pense') g.rotate(Math.sin(w * 1.3) * 0.07);
  g.scale(1 + ecrase - souffle * 0.5, 1 - ecrase + souffle);

  // Silhouette : pattes, queue ou antenne, corps, oreilles. Bord blanc pour ressortir sur la carte.
  const l1 = marche ? Math.sin(pas) * 0.32 : 0;
  const pattes = ligne([-0.38, -0.45], [-0.38 + l1, -0.1]); pattes.addPath(ligne([0.38, -0.45], [0.38 - l1, -0.1]));
  const corps = new Path2D();
  if (robot) corps.roundRect(-0.95, -1.95, 1.9, 1.62, 0.45); else corps.ellipse(0, -1.12, 1, 0.86, 0, 0, 6.2832);
  const haut = new Path2D(), appendice = new Path2D();
  if (robot) { appendice.moveTo(0, -1.9); appendice.lineTo(Math.sin(w * 5) * 0.08, -2.4); } else {
    haut.moveTo(-0.9, -1.35); haut.lineTo(-0.78, -2.3); haut.lineTo(-0.12, -1.9); haut.closePath();
    haut.moveTo(0.9, -1.35); haut.lineTo(0.78, -2.3); haut.lineTo(0.12, -1.9); haut.closePath();
    const q = Math.sin(w * (marche ? 9 : 3)) * 0.25;
    appendice.moveTo(-0.8, -0.75); appendice.quadraticCurveTo(-1.5, -0.6, -1.45 + q * 0.4, -1.4 + q);
  }
  trait(pattes, '#fff', 0.66); trait(appendice, '#fff', robot ? 0.4 : 0.56); trait(haut, '#fff', 0.34); trait(corps, '#fff', 0.34);
  trait(appendice, c.fonce, robot ? 0.13 : 0.28); trait(pattes, c.fonce, 0.38);
  g.fillStyle = c.coul; g.fill(haut); trait(haut, c.coul, 0.1); g.fill(corps);
  if (robot) {
    rond(Math.sin(w * 5) * 0.08, -2.45, 0.19, Math.sin(w * 6) > 0 ? '#ffd84d' : '#fff3b8');
    g.fillStyle = '#123c33'; g.beginPath(); g.roundRect(-0.72, -1.72, 1.44, 0.95, 0.3); g.fill();
  } else {
    g.fillStyle = c.clair;
    for (const x of [-1, 1]) { g.beginPath(); g.moveTo(x * 0.74, -1.6); g.lineTo(x * 0.71, -2.05); g.lineTo(x * 0.36, -1.84); g.fill(); }
    g.beginPath(); g.ellipse(0.05, -0.72, 0.55, 0.38, 0, 0, 6.2832); g.fill();
  }

  // Visage
  const yy = -1.28, oeil = robot ? '#7dffd9' : noir;
  const cligne = (w * 0.45) % 1 < 0.035;
  const rx = pose === 'lit' ? Math.sin(w * 4) * 0.1 : marche ? 0.1 : pose === 'web' ? Math.sin(w * 2) * 0.08 : 0.03;
  const ry = pose === 'lit' || pose === 'ecrit' || pose === 'clavier' ? 0.08 : pose === 'pense' ? -0.1 : 0;
  for (const x of [-0.36, 0.42]) {
    if (fete) { const a = new Path2D(); a.arc(x, yy + 0.06, 0.15, 3.3, 6.12); trait(a, oeil, 0.1); }
    else if (cligne) trait(ligne([x - 0.13, yy], [x + 0.13, yy]), oeil, 0.09);
    else { rond(x + rx, yy + ry, 0.17, oeil); if (!robot) rond(x + rx + 0.06, yy + ry - 0.07, 0.06, '#fff'); }
  }
  const bouche = new Path2D();
  if (pose === 'pense') bouche.arc(0.05, yy + 0.33, 0.06, 0, 6.2832); else bouche.arc(0.04, yy + 0.2, fete ? 0.17 : 0.12, 0.3, 2.85);
  trait(bouche, oeil, 0.08);
  if (!robot) { g.globalAlpha = m.alpha * 0.45; rond(-0.64, yy + 0.24, 0.13, '#ff5d6c'); rond(0.7, yy + 0.24, 0.13, '#ff5d6c'); g.globalAlpha = m.alpha; }

  // Bras et objet
  const bras = (x0, y0, x1, y1) => { const b = ligne([x0, y0], [x1, y1]); trait(b, '#fff', 0.46); trait(b, c.fonce, 0.25); };
  if (pose === 'lit') {
    const tourne = (w * 0.6) % 1;
    g.fillStyle = '#4257e8'; g.beginPath(); g.roundRect(-0.86, -0.78, 1.72, 0.72, 0.1); g.fill();
    g.fillStyle = '#fff'; g.beginPath(); g.moveTo(0, -0.66); g.quadraticCurveTo(-0.4, -0.86, -0.78, -0.7); g.lineTo(-0.78, -0.16); g.quadraticCurveTo(-0.4, -0.3, 0, -0.12); g.quadraticCurveTo(0.4, -0.3, 0.78, -0.16); g.lineTo(0.78, -0.7); g.quadraticCurveTo(0.4, -0.86, 0, -0.66); g.fill();
    for (const x of [-0.62, 0.16]) for (const y of [-0.58, -0.42]) trait(ligne([x, y], [x + 0.44, y]), '#b9bdd6', 0.05);
    if (tourne < 0.35) { const a = (tourne / 0.35) * Math.PI; g.fillStyle = '#eef0ff'; g.beginPath(); g.moveTo(0, -0.66); g.lineTo(0.74 * Math.cos(a), -0.68 - 0.35 * Math.sin(a)); g.lineTo(0.74 * Math.cos(a), -0.16 - 0.35 * Math.sin(a)); g.lineTo(0, -0.12); g.fill(); }
    bras(-0.9, -0.85, -0.86, -0.42); bras(0.9, -0.85, 0.86, -0.42);
  } else if (pose === 'ecrit') {
    g.save(); g.translate(0.95, -0.35); g.rotate(-0.06);
    g.fillStyle = '#fff'; g.strokeStyle = '#8d90ad'; g.lineWidth = 0.05; g.beginPath(); g.roundRect(-0.6, -0.62, 1.25, 0.85, 0.08); g.fill(); g.stroke();
    const u = (w * 0.7) % 1;
    for (let i = 0; i < 3; i++) { const q = borne(u * 3 - i); if (q) trait(ligne([-0.45, -0.42 + i * 0.22], [-0.45 + 0.9 * q, -0.42 + i * 0.22]), c.fonce, 0.07); }
    const i = Math.min(2, Math.floor(u * 3)), bx = -0.45 + 0.9 * (u * 3 - i), by = -0.42 + i * 0.22 + Math.sin(w * 30) * 0.03;
    trait(ligne([bx, by], [bx + 0.42, by - 0.85]), '#fff', 0.34); trait(ligne([bx + 0.08, by - 0.17], [bx + 0.42, by - 0.85]), '#ffc93c', 0.2); trait(ligne([bx, by], [bx + 0.05, by - 0.1]), noir, 0.1);
    g.restore();
    bras(0.75, -0.95, 0.72 + bx, -0.75 + by);
    bras(-0.85, -0.85, -0.6, -0.5);
  } else if (pose === 'web') {
    const a = w * 2.2, lx = 1.05 + Math.cos(a) * 0.2, ly = -1.25 + Math.sin(a) * 0.2;
    bras(0.8, -0.85, lx - 0.1, ly + 0.62);
    trait(ligne([lx, ly + 0.4], [lx - 0.1, ly + 0.85]), '#fff', 0.36); trait(ligne([lx, ly + 0.4], [lx - 0.1, ly + 0.85]), noir, 0.2);
    const v = new Path2D(); v.arc(lx, ly, 0.46, 0, 6.2832);
    trait(v, '#fff', 0.34); g.fillStyle = 'rgba(190,232,255,.92)'; g.fill(v); trait(v, noir, 0.14);
    const mer = new Path2D(); mer.ellipse(lx, ly, 0.16 + 0.1 * Math.sin(a), 0.36, 0, 0, 6.2832); mer.moveTo(lx - 0.36, ly); mer.lineTo(lx + 0.36, ly);
    trait(mer, '#3b8fd0', 0.07);
    bras(-0.85, -0.85, -0.7, -0.45);
  } else if (pose === 'clavier') {
    g.fillStyle = '#fff'; g.beginPath(); g.roundRect(-0.86, -0.92, 1.72, 0.98, 0.16); g.fill();
    g.fillStyle = '#3a3f58'; g.beginPath(); g.roundRect(-0.74, -0.82, 1.48, 0.78, 0.1); g.fill();
    rond(0, -0.43, 0.13, c.coul);
    bras(-0.9, -0.95, -0.72, -0.62 + Math.max(0, Math.sin(w * 16)) * -0.16); bras(0.9, -0.95, 0.72, -0.62 + Math.max(0, -Math.sin(w * 16)) * -0.16);
  } else if (pose === 'confie') {
    const u = (w * 0.55) % 1, px = 0.9 + u * 2.3, py = -1.3 - Math.sin(u * 2.6) * 1.1;
    bras(0.8, -0.95, 1.15, u < 0.25 ? -1.6 : -1.1); bras(-0.85, -0.85, -0.75, -0.45);
    g.save(); g.globalAlpha = m.alpha * (1 - Math.max(0, u - 0.75) * 4); g.translate(px, py); g.rotate(-0.5 + u * 0.9); g.fillStyle = '#fff'; g.strokeStyle = '#4257e8'; g.lineWidth = 0.08;
    g.beginPath(); g.moveTo(0.5, 0); g.lineTo(-0.42, -0.34); g.lineTo(-0.2, 0); g.lineTo(-0.42, 0.34); g.closePath(); g.fill(); g.stroke(); g.beginPath(); g.moveTo(0.5, 0); g.lineTo(-0.2, 0); g.stroke(); g.restore();
  } else if (pose === 'pense') {
    bras(0.8, -0.8, 0.4, -0.72); bras(-0.85, -0.85, -0.7, -0.45);
    const n = Math.floor(w * 1.6) % 4;
    const b = new Path2D(); b.roundRect(0.7, -3.05, 1.5, 0.72, 0.36); trait(b, '#a9a5bd', 0.14); g.fillStyle = '#fff'; g.fill(b);
    rond(0.82, -2.12, 0.13, '#fff'); for (let i = 0; i < 3; i++) rond(1.05 + i * 0.4, -2.69, 0.12, i < n ? c.coul : '#dcdae6');
  } else if (fete || pose === 'salut') {
    const a = Math.sin(w * 11) * 0.22;
    bras(0.82, -1, 1.3 + a, -1.85); if (fete) bras(-0.82, -1, -1.3 - a, -1.85); else bras(-0.85, -0.85, -0.75, -0.45);
  } else { bras(-0.85, -0.9, -0.95 - l1 * 0.9, -0.5); bras(0.85, -0.9, 0.95 + l1 * 0.9, -0.5); }
  g.restore();

  if (pose === 'fini') { // confettis
    g.save(); g.translate(m.x, m.y); g.scale(m.s, m.s);
    for (let i = 0; i < 12; i++) {
      const u = (t / 1500 + i * 0.083) % 1, a = i * 2.4;
      g.globalAlpha = m.alpha * (1 - u); g.fillStyle = ['#ffc93c', '#4257e8', '#22b8dc', '#ee7fae'][i % 4];
      g.save(); g.translate(Math.cos(a) * (0.5 + u * 1.7), -2.3 - Math.sin(u * 2.4) * 1.1 + u * 1.9); g.rotate(a + u * 9); g.fillRect(-0.12, -0.07, 0.24, 0.14); g.restore();
    }
    g.restore();
  }
}

/** Calque au-dessus de la carte : agents, naissances, glissement des groupes. */
class Scene {
  constructor(vue, toile) {
    this.vue = vue; this.toile = toile;
    this.agents = new Map();
    this.naissances = []; this.halos = []; this.glisse = null;
  }

  get active() { return this.agents.size > 0 || this.naissances.length > 0 || this.halos.length > 0 || !!this.glisse; }

  lancer() {
    if (this.image || !this.active) return;
    this.image = window.requestAnimationFrame((t) => {
      this.image = 0;
      // 60 images par seconde au plus : même vitesse sur tous les écrans, et moins de travail.
      if (!(t - this.derniere < 15)) { this.derniere = t; this.trame(t); }
      this.lancer();
    });
  }

  arreter() {
    if (this.image) window.cancelAnimationFrame(this.image);
    this.image = 0;
    for (const n of this.naissances) n.p.cache = false;
    this.naissances = []; this.halos = []; this.glisse = null; this.agents.clear();
    this.toile.getContext('2d').clearRect(0, 0, this.toile.width, this.toile.height);
    this.vue.listerAgents();
  }

  /** Une nouvelle carte remplace l'ancienne : on retrouve les mêmes points et on fait glisser les groupes. */
  changerCarte(avant, apres) {
    const meme = (p) => p && apres.points.get(p.cle);
    for (const a of this.agents.values()) {
      a.point = meme(a.point) || null;
      a.file = a.file.map(meme).filter(Boolean); a.chemin = a.chemin.map(meme).filter(Boolean);
      if (a.seg) { const v = meme(a.seg.vers); if (v) a.seg.vers = v; else a.seg = null; }
    }
    this.halos = this.halos.filter((h) => (h.p = meme(h.p)));
    this.naissances = this.naissances.filter((n) => { n.p = meme(n.p); if (n.p) n.p.cache = true; return n.p; });
    if (!avant) return;
    const liste = [];
    for (const [cle, p] of apres.points) { const q = avant.points.get(cle); if (q && Math.hypot(q.x - p.x, q.y - p.y) > 0.5) liste.push([p, q.x, q.y, p.x, p.y]); }
    for (const z of apres.groupes) { const q = avant.groupes.find((x) => x.nom === z.nom); if (q) liste.push([z, q.x, q.y, z.x, z.y]); }
    for (const l of liste) { l[0].x = l[1]; l[0].y = l[2]; }
    this.glisse = liste.length ? { t0: performance.now(), liste } : null;
  }

  naitre(points) {
    const t = performance.now(), pas = Math.min(260, 6000 / points.length);
    points.forEach((p, i) => { p.cache = true; this.naissances.push({ p, t0: t + 500 + i * pas, mot: points.length <= (this.vue.detail > 0.3 ? 12 : 3) }); });
    for (const a of this.agents.values()) a.joie = t + 2600; // tout le monde fête ça
    this.lancer();
  }

  /** Une ligne de journal devient un déplacement. */
  recevoir(e) {
    let a = this.agents.get(e.cle);
    const t = performance.now();
    if (!a) {
      if (e.fin || !e.actions.length && !e.modele) return;
      const pris = new Set([...this.agents.values()].map((x) => x.nom));
      const base = this.nommer(e);
      let nom = base;
      for (let i = 2; pris.has(nom); i++) nom = base + ' ' + i;
      // Il entre par le bord, et y reste tant qu'il ne touche à aucune fiche.
      const angle = hasard(e.cle)() * 6.2832, R = this.vue.carte.R;
      a = { cle: e.cle, nom, base, famille: e.famille, x: R * Math.cos(angle), y: R * Math.sin(angle), point: null, file: [], chemin: [], seg: null, pause: 0, trace: [], alpha: 0, phase: angle, verbe: 'arrive', cible: '' };
      this.agents.set(e.cle, a);
    }
    if (e.modele && a.base !== this.nommer(e)) { // le modèle est parfois connu après l'arrivée
      a.base = this.nommer(e);
      const pris = new Set([...this.agents.values()].filter((x) => x !== a).map((x) => x.nom));
      a.nom = a.base;
      for (let i = 2; pris.has(a.nom); i++) a.nom = a.base + ' ' + i;
    }
    a.vu = t; a.fin = e.fin ? t : 0;
    if (e.fin) { a.verbe = 'a fini'; a.cible = ''; }
    for (const x of e.actions) {
      a.verbe = x.verbe; a.cible = ''; a.acte = t;
      const c = ciblesDe(x.texte, this.vue.carte);
      a.file = a.file.concat(c).slice(-8);
      if (c.length) a.ecrit = x.verbe === 'écrit';
    }
    this.lancer();
  }

  nommer(e) {
    const m = /(opus|sonnet|haiku|fable)/i.exec(e.modele || '');
    return m ? m[1][0].toUpperCase() + m[1].slice(1).toLowerCase() : e.famille === 'codex' ? 'Codex' : 'Claude';
  }

  avancer(a, t, k) {
    if (a.fin && t - a.fin > 9000 && !a.seg || t - a.vu > AGENT_MUET_MS) a.part = true;
    a.alpha = borne(a.alpha + (a.part ? -0.02 : 0.03));
    if (a.part && !a.alpha) { this.agents.delete(a.cle); return; }
    if (!a.seg) {
      if (!a.chemin.length && a.file.length && t > a.pause) a.chemin = route(a.point, a.file.shift());
      if (a.chemin.length) {
        const vers = a.chemin.shift(), d = Math.hypot(vers.x - a.x, vers.y - a.y);
        a.seg = { x: a.x, y: a.y, vers, t0: t, d: Math.max(450, Math.min(1700, 350 + d * k * 3)), plie: (hasard(vers.cle)() - 0.5) * 0.3 };
      }
    }
    if (a.seg) {
      const s = a.seg, u = borne((t - s.t0) / s.d), e = doux(u), c = Math.sin(Math.PI * e) * s.plie;
      const dx = s.vers.x - s.x, dy = s.vers.y - s.y;
      if (Math.abs(dx) > 1) a.sens = Math.sign(dx);
      a.x = s.x + dx * e - dy * c; a.y = s.y + dy * e + dx * c;
      if (u >= 1) {
        a.point = s.vers; a.seg = null;
        const arret = !a.chemin.length;
        this.halos.push({ p: a.point, t0: t, coul: this.couleur(a), fort: arret && a.ecrit });
        if (arret) { a.pause = t + 1100; a.cible = a.point.id || a.point.titre; }
      }
    } else if (a.point) { a.x += (a.point.x - a.x) * 0.15; a.y += (a.point.y - a.y) * 0.15; }
    a.trace.push([a.x, a.y]);
    if (a.trace.length > 30) a.trace.shift();
  }

  trame(t) {
    const v = this.vue, { toile } = this, l = toile.clientWidth, h = toile.clientHeight, dpr = window.devicePixelRatio || 1;
    if (!l || !h || !v.carte) return;
    if (toile.width !== Math.round(l * dpr) || toile.height !== Math.round(h * dpr)) { toile.width = Math.round(l * dpr); toile.height = Math.round(h * dpr); }
    if (this.glisse) {
      const u = borne((t - this.glisse.t0) / 900), e = doux(u);
      for (const [o, x0, y0, x1, y1] of this.glisse.liste) { o.x = x0 + (x1 - x0) * e; o.y = y0 + (y1 - y0) * e; }
      if (u >= 1) this.glisse = null;
      v.dessiner();
    }
    const g = toile.getContext('2d'), { x, y, k } = v.vue, C = v.plugin.donnees.sombre ? SOMBRE : CLAIR;
    const X = (p) => x + p.x * k, Y = (p) => y + p.y * k;
    g.setTransform(dpr, 0, 0, dpr, 0, 0);
    g.clearRect(0, 0, l, h);

    this.halos = this.halos.filter((o) => {
      const u = borne((t - o.t0) / (o.fort ? 1700 : 900)), r = Math.max(4, o.p.r * k);
      g.strokeStyle = o.coul; g.lineWidth = 2;
      for (const d of o.fort ? [0, 0.22, 0.44] : [0]) {
        const w = borne((u - d) / (1 - d));
        if (w <= 0 || w >= 1) continue;
        g.globalAlpha = (1 - w) * 0.8;
        g.beginPath(); g.arc(X(o.p), Y(o.p), r + 3 + w * (o.fort ? 30 : 14), 0, 6.2832); g.stroke();
      }
      return u < 1;
    });
    g.globalAlpha = 1;
    this.peindreNaissances(g, C, t, X, Y, k);
    this.peindreAgents(g, C, t, x, y, k, l, h);
    v.listerAgents();
  }

  peindreNaissances(g, C, t, X, Y, k) {
    let finies = false;
    const mots = [];
    this.naissances = this.naissances.filter((n) => {
      const p = n.p, u = (t - n.t0) / DUREE_NAISSANCE;
      if (u < 0) return true;
      const px = X(p), py = Y(p), r = Math.max(p.r * k, 2), large = Math.max(48, r * 3), coul = p.pont ? C.pont : C[p.genre];
      if (u < 1) {
        // 1. Des étincelles convergent. 2. Le point éclôt. 3. Ses liens poussent vers ses voisins.
        const conv = borne(u / 0.38), al = hasard(p.cle);
        g.fillStyle = C.pont;
        for (let i = 0; conv < 1 && i < 10; i++) {
          const a = i * 0.6283 + al() + conv * 1.6, d = large * (1 - conv * conv) * (0.6 + 0.4 * al());
          g.globalAlpha = Math.min(1, conv * 3) * 0.9;
          g.beginPath(); g.arc(px + d * Math.cos(a), py + d * Math.sin(a), 3, 0, 6.2832); g.fill();
        }
        const pousse = doux(borne((u - 0.45) / 0.4));
        if (pousse > 0) {
          g.strokeStyle = C.pont; g.lineWidth = 1.3; g.globalAlpha = 0.75 * (1 - borne((u - 0.85) / 0.15));
          g.beginPath();
          let i = 0;
          for (const q of p.voisins) { if (i++ > 24) break; g.moveTo(px, py); g.lineTo(px + (X(q) - px) * pousse, py + (Y(q) - py) * pousse); }
          g.stroke();
        }
        const onde = borne((u - 0.34) / 0.5);
        if (onde > 0 && onde < 1) {
          g.strokeStyle = C.pont; g.lineWidth = 2.5 * (1 - onde) + 0.5; g.globalAlpha = 1 - onde;
          g.beginPath(); g.arc(px, py, r + onde * large, 0, 6.2832); g.stroke();
        }
        const taille = u < 0.32 ? 0 : rebond(borne((u - 0.32) / 0.35));
        if (taille > 0) { g.globalAlpha = 1; g.fillStyle = coul; g.beginPath(); g.arc(px, py, Math.max(r, 5 * (1 - borne((u - 0.7) / 0.3))) * taille, 0, 6.2832); g.fill(); }
      } else if (p.cache) { p.cache = false; finies = true; }
      if (n.mot && u > 0.4) mots.push([p, px, py - r - 16, Math.min(borne((u - 0.4) * 5), borne((2.9 - u) * 2))]);
      return u < (n.mot ? 2.9 : 1);
    });
    const pris = [];
    for (const [p, px, py, a] of mots) {
      const titre = p.titre.length > 52 ? p.titre.slice(0, 50) + '…' : p.titre;
      this.pastille(g, C, '+ ' + (p.id ? p.id + '  ' : '') + titre, px, py, C.pont, a, pris);
    }
    g.globalAlpha = 1;
    if (finies) this.vue.dessiner();
  }

  couleur(a) { return (MASCOTTES[a.base] || MASCOTTES.Claude).coul; }

  pose(a, t) {
    if (a.fin) return t - a.fin < 4500 ? 'fini' : 'salut';
    if (a.seg) return 'marche';
    if (a.joie > t) return 'joie';
    const e = this.etat(a, t);
    if (e === 'réfléchit') return 'pense';
    return { lit: 'lit', 'écrit': 'ecrit', consulte: 'clavier', travaille: 'clavier', arrive: 'salut', 'cherche sur le web': 'web', 'confie une tâche': 'confie' }[a.verbe] || 'clavier';
  }

  peindreAgents(g, C, t, x, y, k, l, h) {
    const D = this.vue.detail, s = Math.max(12, Math.min(19, Math.min(l, h) / 52)) * (1 + 0.45 * D);
    for (const a of [...this.agents.values()]) this.avancer(a, t, k);
    const liste = [...this.agents.values()];
    for (const a of liste) {
      // Debout sur son point ; en vue d'ensemble, jamais coupé par le bord.
      a.px = x + a.x * k + (a.ox || 0); a.py = y + a.y * k + (a.oy || 0) - (a.point ? a.point.r * k * 0.5 : 0);
      if (D < 0.3) { a.px = Math.max(s * 1.6, Math.min(l - s * 1.6, a.px)); a.py = Math.max(s * 3.2, Math.min(h - s, a.py)); }
      a.ox = (a.ox || 0) * 0.94; a.oy = (a.oy || 0) * 0.94;
    }
    // Deux mascottes au même endroit se poussent doucement.
    for (let i = 0; i < liste.length; i++) for (let j = i + 1; j < liste.length; j++) {
      const a = liste[i], b = liste[j], dx = b.px - a.px || (i + j) % 2 - 0.5, dy = (b.py - a.py) * 0.8, d = Math.hypot(dx, dy) || 1, trop = s * 3.1 - d;
      if (trop <= 0) continue;
      const e = (trop * 0.07) / d;
      a.ox -= dx * e; a.oy -= dy * e; b.ox += dx * e; b.oy += dy * e;
    }
    liste.sort((a, b) => a.py - b.py);
    const pris = [];
    for (const a of liste) {
      if (a.seg) {
        g.fillStyle = this.couleur(a);
        a.trace.forEach(([tx, ty], i) => {
          if (i % 5) return;
          g.globalAlpha = (a.alpha * 0.5 * i) / a.trace.length;
          g.beginPath(); g.arc(x + tx * k, y + ty * k, 1.5 + (2 * i) / a.trace.length, 0, 6.2832); g.fill();
        });
      }
      a.taille = s;
      dessinerMascotte(g, { x: a.px, y: a.py, s, type: a.base, pose: this.pose(a, t), t, phase: a.phase, sens: a.sens || 1, alpha: a.alpha });
    }
    // De loin, l'animation suffit. Le nom vient en zoomant, puis ce que fait l'agent.
    if (D > 0.25) for (const a of liste) this.pastille(g, C, D > 0.7 ? a.nom + ' · ' + this.etat(a, t) : a.nom, a.px, a.py + 15, this.couleur(a), a.alpha * borne((D - 0.25) * 5), pris);
    g.globalAlpha = 1;
  }

  /** L'agent sous la souris. */
  sous(mx, my) {
    return [...this.agents.values()].filter((a) => !a.part && a.taille).sort((a, b) => b.py - a.py)
      .find((a) => Math.abs(mx - a.px) < a.taille * 1.25 && my < a.py + 4 && my > a.py - a.taille * 2.5);
  }

  etat(a, t) {
    if (a.fin) return 'a fini';
    if (!a.seg && !a.file.length && t - (a.acte || a.vu) > 20000) return 'réfléchit';
    if (a.seg || a.file.length) return a.verbe;
    return a.cible && /lit|écrit|consulte/.test(a.verbe) ? a.verbe + ' ' + (a.cible.length > 34 ? a.cible.slice(0, 32) + '…' : a.cible) : a.verbe;
  }

  pastille(g, C, texte, cx, cy, coul, alpha, pris) {
    if (cx < 0 || cy < 0 || cx > this.toile.clientWidth || cy > this.toile.clientHeight + 24) return;
    g.font = '600 11px sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle';
    const L = g.measureText(texte).width + 16, H = 20;
    cx = Math.max(L / 2 + 4, Math.min(this.toile.clientWidth - L / 2 - 4, cx));
    for (let i = 0; i < 12 && pris.some((q) => Math.abs(q[0] - cx) < (q[2] + L) / 2 && Math.abs(q[1] - cy) < H + 2); i++) cy += H + 2;
    pris.push([cx, cy, L]);
    g.globalAlpha = alpha; g.fillStyle = C.plein; g.strokeStyle = coul; g.lineWidth = 1.2;
    g.beginPath(); g.roundRect(cx - L / 2, cy - H / 2, L, H, 10); g.fill(); g.stroke();
    g.fillStyle = C.fort; g.fillText(texte, cx, cy + 0.5);
  }
}

class VueCerveau extends ItemView {
  constructor(leaf, plugin) {
    super(leaf);
    this.plugin = plugin;
    this.vue = { x: 0, y: 0, k: 0 };
    this.navigation = false;
  }
  getViewType() { return TYPE_VUE; }
  getDisplayText() { return 'Cerveau'; }
  getIcon() { return 'brain'; }

  async onOpen() {
    const c = this.contentEl;
    c.empty();
    c.addClass('cerveau');
    this.toile = c.createEl('canvas');
    this.scene = new Scene(this, c.createEl('canvas', { cls: 'cerveau-calque' }));
    const barre = c.createDiv('cerveau-barre');
    this.champ = barre.createEl('input', { type: 'search', placeholder: 'Chercher une idée, une source…' });
    this.bouton(barre, 'maximize', 'Tout voir', () => { this.fermerPanneau(); this.cadrer(); });
    this.bouton(barre, 'sun-moon', 'Clair ou sombre', () => {
      this.plugin.donnees.sombre = !this.plugin.donnees.sombre;
      this.plugin.sauver();
      this.dessiner();
    });
    this.bouton(barre, 'help-circle', 'Légende', () => {
      this.plugin.donnees.legende = !this.plugin.donnees.legende;
      this.plugin.sauver();
      this.dessiner();
    });
    this.boutonAnim = this.bouton(barre, 'sparkles', 'Animations', () => {
      this.plugin.donnees.animer = !this.plugin.donnees.animer;
      this.plugin.sauver();
      this.reglerAnimations();
    });
    this.equipe = c.createDiv('cerveau-equipe');
    this.panneau = c.createDiv('cerveau-panneau');
    this.bulle = c.createDiv('cerveau-bulle');
    this.legende = c.createDiv('cerveau-legende');
    this.panneau.hide(); this.bulle.hide();

    this.champ.addEventListener('input', () => this.chercher(this.champ.value));
    this.registerDomEvent(this.toile, 'wheel', (e) => {
      e.preventDefault();
      this.zoomer(Math.exp(-e.deltaY * 0.0015), e.offsetX, e.offsetY);
    }, { passive: false });
    let tire = null;
    this.registerDomEvent(this.toile, 'pointerdown', (e) => {
      tire = { x: e.offsetX, y: e.offsetY, bouge: false };
      this.toile.setPointerCapture(e.pointerId);
    });
    this.registerDomEvent(this.toile, 'pointermove', (e) => {
      if (!tire) return this.survoler(e.offsetX, e.offsetY);
      const dx = e.offsetX - tire.x, dy = e.offsetY - tire.y;
      if (!tire.bouge && Math.hypot(dx, dy) < 4) return;
      tire.bouge = true; tire.x = e.offsetX; tire.y = e.offsetY;
      this.vue.x += dx; this.vue.y += dy;
      this.navigation = true;
      this.dessiner();
    });
    this.registerDomEvent(this.toile, 'pointerup', (e) => {
      const clic = tire && !tire.bouge;
      tire = null;
      if (clic) this.cliquer(e.offsetX, e.offsetY, e.ctrlKey || e.metaKey);
    });
    this.registerDomEvent(this.toile, 'pointercancel', () => { tire = null; });
    this.registerDomEvent(this.toile, 'pointerleave', () => this.survoler(-1e6, -1e6));
    this.majCarte();
    this.reglerAnimations();
    this.registerInterval(window.setInterval(() => this.suivreAgents(), 1000));
  }

  /** 0 en vue d'ensemble, 1 une fois zoomé : règle tout ce qui s'affiche en plus. */
  get detail() {
    if (!this.carte) return 0;
    const loin = (Math.min(this.toile.clientWidth, this.toile.clientHeight) - 70) / (2 * this.carte.R);
    return borne((this.vue.k / loin - 1.25) / 1.5);
  }

  get visible() { return !document.hidden && this.contentEl.isShown(); }

  reglerAnimations() {
    const oui = this.plugin.donnees.animer;
    this.boutonAnim.toggleClass('cerveau-actif', oui);
    this.boutonAnim.setAttribute('aria-pressed', String(oui));
    if (!oui) { this.scene.arreter(); this.dessiner(); }
  }

  /** Une fois par seconde, et seulement si la carte est sous les yeux. */
  async suivreAgents() {
    if (!this.plugin.donnees.animer || !this.visible || !this.carte || this.releve) return;
    this.feterNaissances();
    if (!Platform.isDesktopApp) return;
    this.releve = true;
    try {
      this.journaux = this.journaux || new Journaux(this.app.vault.adapter.getBasePath().split(/[\\/]/).pop());
      for (const e of await this.journaux.relever()) this.scene.recevoir(e);
    } catch (e) {
      console.error('Cerveau : journaux des agents illisibles', e);
    } finally { this.releve = false; }
  }

  /** Les points nés pendant que la carte était cachée attendent qu'on la regarde. */
  feterNaissances() {
    const l = this.plugin.aFeter.map((c) => this.carte.points.get(c)).filter(Boolean);
    this.plugin.aFeter = [];
    if (!l.length) return;
    this.scene.naitre(l);
    this.dessiner();
    if (l.length > 12) new Notice(l.length + ' nouveaux points dans le cerveau');
  }

  /** Liste des agents présents ; un clic va voir l'agent. */
  listerAgents() {
    const t = performance.now(), l = [...this.scene.agents.values()].filter((a) => !a.part);
    const ouvert = !!this.plugin.donnees.equipe;
    const cle = l.length + (ouvert ? l.map((a) => a.nom + this.scene.etat(a, t)).join('|') : '');
    if (cle === this.cleEquipe) return;
    this.cleEquipe = cle;
    const haut = this.equipe.offsetHeight;
    this.equipe.empty();
    if (!l.length) { this.dessiner(); return; }
    // « pointerdown » et non « click » : la liste se redessine souvent.
    const tete = this.equipe.createEl('button', { cls: 'cerveau-compte', text: l.length + (l.length > 1 ? ' agents au travail ' : ' agent au travail ') + (ouvert ? '▴' : '▾'), attr: { 'aria-expanded': String(ouvert) } });
    const basculer = () => { this.plugin.donnees.equipe = !ouvert; this.plugin.sauver(); this.listerAgents(); };
    tete.addEventListener('pointerdown', basculer);
    tete.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') basculer(); });
    for (const a of ouvert ? l.slice(0, 8) : []) {
      const b = this.equipe.createEl('button');
      this.portrait(b, a.base);
      b.createEl('b', { text: a.nom });
      b.appendText(' ' + this.scene.etat(a, t));
      b.addEventListener('pointerdown', () => this.viser(a.x, a.y, 130));
    }
    if (ouvert && l.length > 8) this.equipe.createEl('strong', { text: '+ ' + (l.length - 8) + ' sur la carte' });
    if (this.equipe.offsetHeight !== haut) this.dessiner();
  }

  portrait(parent, type) {
    const c = parent.createEl('canvas', { cls: 'cerveau-portrait', attr: { width: 52, height: 52 } });
    dessinerMascotte(c.getContext('2d'), { x: 26, y: 47, s: 17, type, pose: 'repos', t: 500, phase: 0.4, sens: 1, alpha: 1 });
  }

  bouton(parent, icone, nom, action) {
    const b = parent.createEl('button', { attr: { 'aria-label': nom } });
    setIcon(b, icone);
    b.addEventListener('click', action);
    return b;
  }

  onResize() { if (this.navigation) this.dessiner(); else this.cadrer(); }

  /** Appelé après chaque relecture du coffre. Garde le zoom et la recherche en cours. */
  majCarte() {
    const avant = this.carte;
    this.carte = this.plugin.carte;
    if (!this.toile || !this.carte) return;
    if (this.plugin.donnees.animer) {
      this.scene.changerCarte(avant, this.carte);
      if (this.visible) this.feterNaissances();
      this.scene.lancer();
    }
    this.survol = null;
    if (this.champ.value) this.chercher(this.champ.value);
    else if (this.categorie) this.ouvrirCategorie(this.carte.groupes.find((x) => x.nom === this.categorie), false);
    this.onResize();
  }

  cadrer() {
    const l = this.toile.clientWidth, h = this.toile.clientHeight;
    if (!l || !h || !this.carte) return;
    this.navigation = false;
    this.vue = { x: l / 2, y: h / 2, k: (Math.min(l, h) - 70) / (2 * this.carte.R) };
    this.dessiner();
  }

  zoomer(f, x, y) {
    const k = Math.min(12, Math.max(0.05, this.vue.k * f));
    f = k / this.vue.k;
    this.vue = { k, x: x - (x - this.vue.x) * f, y: y - (y - this.vue.y) * f };
    this.navigation = true;
    this.dessiner();
  }

  viser(x, y, rayon) {
    const l = this.toile.clientWidth, h = this.toile.clientHeight;
    const gauche = this.categorie && l > 650 ? 320 : 0; // place prise par la liste
    const k = Math.min(6, (Math.min(l - gauche, h) * 0.38) / rayon);
    this.vue = { k, x: (l + gauche) / 2 - x * k, y: h / 2 - y * k };
    this.navigation = true;
    this.dessiner();
  }

  sous(mx, my) {
    const agent = this.scene.sous(mx, my);
    if (agent) return { agent };
    const e = (this.etiquettes || []).find((t) => mx >= t.x && mx <= t.x + t.l && my >= t.y && my <= t.y + t.h);
    if (e) return { groupe: e.groupe };
    const x = (mx - this.vue.x) / this.vue.k, y = (my - this.vue.y) / this.vue.k, bord = 3 / this.vue.k;
    if (this.carte && this.detail < 0.5) { // de loin, on vise une catégorie, pas un point minuscule
      const z = this.carte.groupes.find((q) => Math.hypot(q.x - x, q.y - y) < q.r + 12);
      if (z) return { groupe: z };
    }
    let mieux = null, dm = Infinity;
    for (const p of this.carte ? this.carte.points.values() : []) {
      const d = Math.hypot(p.x - x, p.y - y) - p.r;
      if (d < bord && d < dm) { mieux = p; dm = d; }
    }
    return { point: mieux };
  }

  survoler(mx, my) {
    const { point, groupe, agent } = this.sous(mx, my);
    this.toile.style.cursor = point || groupe || agent ? 'pointer' : 'grab';
    const s = (n, mot) => n.toLocaleString('fr-FR') + ' ' + mot + (n > 1 ? 's' : '');
    let titre, texte;
    if (agent) { titre = agent.nom; texte = this.scene.etat(agent, performance.now()); }
    else if (groupe) { titre = groupe.nom; texte = s(groupe.liste.length, 'point') + ' · ' + s(groupe.liens, 'lien'); }
    else if (point) {
      titre = (point.id ? point.id + '  ' : '') + point.titre;
      texte = (point.pont ? 'Partagée : ' + point.pont.map((c) => c[0]).join(', ') : point.cat || 'Citée nulle part dans les fiches') + ' · ' + s(point.degre, 'lien');
    }
    if (titre) {
      this.bulle.empty();
      this.bulle.createEl('strong', { text: titre });
      this.bulle.createDiv({ text: texte });
      this.bulle.show();
      const l = this.contentEl.clientWidth, h = this.contentEl.clientHeight;
      this.bulle.style.left = Math.max(8, Math.min(mx + 14, l - this.bulle.offsetWidth - 8)) + 'px';
      this.bulle.style.top = Math.max(8, Math.min(my + 14, h - this.bulle.offsetHeight - 8)) + 'px';
    } else this.bulle.hide();
    if ((point || null) !== this.survol) { this.survol = point || null; this.dessiner(); }
  }

  cliquer(mx, my, onglet) {
    const { point, groupe, agent } = this.sous(mx, my);
    if (agent) this.viser(agent.x, agent.y, 130);
    else if (groupe) this.ouvrirCategorie(groupe, true);
    else if (point) this.ouvrir(point, onglet);
  }

  /** Ouvre la fiche à la bonne ligne, à côté de la carte, toujours dans le même volet. */
  async ouvrir(p) {
    const f = this.app.vault.getAbstractFileByPath(p.chemin);
    if (!f) return;
    const ws = this.app.workspace;
    if (!this.volet || !ws.getLeavesOfType('markdown').includes(this.volet)) this.volet = ws.getLeaf('split', 'vertical');
    await this.volet.openFile(f, { eState: { line: p.ligne } });
  }

  fermerPanneau() { this.categorie = null; this.trouves = null; this.champ.value = ''; this.panneau.hide(); }

  ouvrirCategorie(groupe, viser) {
    if (!groupe) return this.fermerPanneau();
    this.categorie = groupe.nom; this.trouves = null; this.champ.value = '';
    const l = groupe.liste.filter((p) => p.genre === 'idee').sort((a, b) => (a.id || '~' + a.titre).localeCompare(b.id || '~' + b.titre));
    this.lister(groupe.nom, l.length ? l : groupe.liste);
    if (viser) this.viser(groupe.x, groupe.y, groupe.r);
  }

  chercher(q) {
    const simple = (s) => s.normalize('NFD').replace(/[\u0300-\u036f’']/g, '').toLowerCase();
    const mots = simple(q).split(/\s+/).filter(Boolean);
    if (!mots.length) { this.fermerPanneau(); this.dessiner(); return; }
    this.categorie = null;
    const l = [...this.carte.points.values()].filter((p) => { const t = simple(p.id + ' ' + p.titre); return mots.every((m) => t.includes(m)); })
      .sort((a, b) => b.degre - a.degre);
    this.trouves = new Set(l);
    this.lister(l.length + ' résultat' + (l.length > 1 ? 's' : ''), l);
    this.dessiner();
  }

  lister(titre, liste) {
    const p = this.panneau;
    p.empty(); p.show();
    const tete = p.createDiv('cerveau-tete');
    tete.createEl('strong', { text: titre });
    this.bouton(tete, 'x', 'Fermer', () => { this.fermerPanneau(); this.dessiner(); });
    for (const x of liste.slice(0, 300)) {
      const b = p.createEl('button', { cls: 'cerveau-ligne' });
      if (x.id) b.createEl('span', { text: x.id });
      b.appendText(x.titre);
      b.addEventListener('click', () => this.ouvrir(x));
      b.addEventListener('mouseenter', () => { this.survol = x; this.dessiner(); });
      b.addEventListener('mouseleave', () => { this.survol = null; this.dessiner(); });
    }
    if (liste.length > 300) p.createDiv({ text: 'Les 300 premiers sont affichés.' });
  }

  dessiner() {
    if (this.image) return;
    this.image = window.requestAnimationFrame(() => { this.image = 0; this.peindre(); });
  }

  peindre() {
    const t = this.toile, l = t.clientWidth, h = t.clientHeight, dpr = window.devicePixelRatio || 1;
    if (!l || !h || !this.carte) return;
    if (t.width !== Math.round(l * dpr) || t.height !== Math.round(h * dpr)) { t.width = Math.round(l * dpr); t.height = Math.round(h * dpr); }
    const sombre = !!this.plugin.donnees.sombre, C = sombre ? SOMBRE : CLAIR;
    this.contentEl.toggleClass('cerveau-sombre', sombre);
    const g = t.getContext('2d'), { x, y, k } = this.vue, carte = this.carte;
    g.setTransform(dpr, 0, 0, dpr, 0, 0);
    g.fillStyle = C.fond; g.fillRect(0, 0, l, h);
    g.setTransform(dpr * k, 0, 0, dpr * k, dpr * x, dpr * y);

    const visibles = carte.liens.filter(([a, b]) => !a.cache && !b.cache);
    const vif = this.survol, zone = this.trouves;
    const trait = (filtre) => { g.beginPath(); for (const [a, b] of visibles) if (filtre(a, b)) { g.moveTo(a.x, a.y); g.lineTo(b.x, b.y); } g.stroke(); };
    const dedans = (a, b) => a.groupe && a.groupe === b.groupe && !a.pont && !b.pont;
    const second = (a, b) => SECONDAIRE.test(a.chemin) || SECONDAIRE.test(b.chemin);
    const force = vif || zone ? 0.35 : 1, D = this.detail;
    // De loin : de grands faisceaux entre catégories. De près : chaque lien.
    g.strokeStyle = C.source; g.lineCap = 'round';
    for (const [a, b, w] of carte.faisceaux) {
      const dx = b.x - a.x, dy = b.y - a.y;
      g.globalAlpha = Math.min(0.34, 0.1 + 0.035 * Math.log2(w)) * (1 - 0.8 * D) * force;
      g.lineWidth = Math.min(9, 1 + w / 14) * (1 - 0.5 * D) / Math.sqrt(k / 0.4) / 0.6;
      g.beginPath(); g.moveTo(a.x, a.y); g.quadraticCurveTo((a.x + b.x) / 2 - dy * 0.14, (a.y + b.y) / 2 + dx * 0.14, b.x, b.y); g.stroke();
    }
    g.globalAlpha = 1;
    if (D > 0) {
      g.lineWidth = 0.7 / k;
      g.strokeStyle = `rgba(${C.lien},${0.17 * force * D})`;
      trait((a, b) => !dedans(a, b) && !second(a, b));
      g.setLineDash([4 / k, 4 / k]);
      g.strokeStyle = `rgba(${C.lien},${0.1 * force * D})`;
      trait((a, b) => !dedans(a, b) && second(a, b));
      g.setLineDash([]);
    }
    g.lineWidth = 1 / k;
    g.beginPath(); g.arc(0, 0, carte.R, 0, 6.2832); g.strokeStyle = `rgba(${C.lien},.14)`; g.stroke();
    for (const z of carte.groupes) { // chaque catégorie dans sa bulle
      const r = z.r + 13, d = g.createRadialGradient(z.x, z.y, r * 0.9, z.x, z.y, r + 20);
      d.addColorStop(0, C.source + '38'); d.addColorStop(1, C.source + '00');
      g.fillStyle = d; g.beginPath(); g.arc(z.x, z.y, r + 20, 0, 6.2832); g.fill();
      g.fillStyle = C.fond; g.beginPath(); g.arc(z.x, z.y, r, 0, 6.2832); g.fill();
      g.fillStyle = C.bulle; g.fill();
      g.strokeStyle = C.source + '40'; g.stroke();
    }

    const allume = (p) => (vif ? p === vif || vif.voisins.has(p) : zone ? zone.has(p) : true);
    const lots = new Map();
    for (const p of carte.points.values()) {
      if (p.cache) continue; // en train de naître, dessiné par la scène
      const coul = p.pont ? C.pont : C[p.genre];
      const base = vif || zone ? 1 : p.groupe ? 1 : 0.35 + 0.65 * D; // les points hors catégorie s'effacent de loin
      const cle = coul + '|' + (allume(p) ? base.toFixed(2) : 0.16);
      (lots.get(cle) || lots.set(cle, []).get(cle)).push(p);
    }
    for (const [cle, liste] of lots) {
      const [coul, a] = cle.split('|');
      g.fillStyle = coul; g.globalAlpha = +a;
      g.beginPath();
      for (const p of liste) { const r = p.groupe ? p.r : Math.max(p.r, 1.4 / k); g.moveTo(p.x + r, p.y); g.arc(p.x, p.y, r, 0, 6.2832); }
      g.fill();
    }
    g.globalAlpha = 1;
    // Ajouts des trois derniers jours : cerclés.
    g.strokeStyle = C.pont; g.lineWidth = 2 / k; g.globalAlpha = D;
    if (D) for (const p of carte.points.values()) if (p.nouveau && !p.cache) { g.beginPath(); g.arc(p.x, p.y, p.r + 2.5 / k, 0, 6.2832); g.stroke(); }
    g.globalAlpha = 1;
    if (vif) {
      g.strokeStyle = C.pont; g.lineWidth = 1.3 / k; g.globalAlpha = 0.75;
      g.beginPath(); for (const v of vif.voisins) { g.moveTo(vif.x, vif.y); g.lineTo(v.x, v.y); } g.stroke();
      g.globalAlpha = 1; g.lineWidth = 2 / k;
      g.beginPath(); g.arc(vif.x, vif.y, vif.r + 2 / k, 0, 6.2832); g.stroke();
    }

    g.setTransform(dpr, 0, 0, dpr, 0, 0);
    this.numeros(g, C, l, h);
    this.etiqueter(g, C, l, h);
    this.legender(C);
  }

  /** Numéros dans les points quand le zoom les rend assez grands. */
  numeros(g, C, l, h) {
    const { x, y, k } = this.vue;
    g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = '#fff';
    for (const p of this.carte.points.values()) {
      const r = p.r * k, px = x + p.x * k, py = y + p.y * k;
      if (r < (p.id ? 15 : 30) || px < 0 || py < 0 || px > l || py > h) continue;
      g.font = '600 ' + Math.min(15, r * 0.52) + 'px sans-serif';
      if (p.id && r < 37) { g.fillText(p.id, px, py); continue; }
      // Très près : le titre entre dans le point, sous son numéro.
      const t = Math.min(13, r * 0.21 + 1), lignes = [''];
      if (p.id) { g.font = '700 ' + Math.min(13, r * 0.24) + 'px sans-serif'; g.fillText(p.id, px, py - r * 0.66); }
      g.font = '600 ' + t + 'px sans-serif';
      for (const mot of p.titre.split(' ')) {
        const essai = (lignes[lignes.length - 1] + ' ' + mot).trim();
        if (!lignes[lignes.length - 1] || g.measureText(essai).width < r * 1.6) lignes[lignes.length - 1] = essai; else lignes.push(mot);
      }
      if (lignes.length > 4) { lignes.length = 4; lignes[3] += '…'; }
      lignes.forEach((m, i) => g.fillText(m, px, py + (p.id ? r * 0.1 : 0) + (i - (lignes.length - 1) / 2) * t * 1.15, r * 1.7));
    }
  }

  etiqueter(g, C, l, h) {
    const { x, y, k } = this.vue;
    // Place déjà prise par la barre, la légende et la liste des agents.
    const pris = [this.champ.parentElement, this.legende, this.equipe].filter((e) => e.offsetHeight)
      .map((e) => ({ x: e.offsetLeft, y: e.offsetTop, l: e.offsetWidth, h: e.offsetHeight }));
    const disques = this.carte.groupes.map((z) => ({ z, x: x + z.x * k, y: y + z.y * k, r: z.r * k }));
    this.etiquettes = [];
    const D = this.detail, police = '600 ' + (D > 0.5 ? 13 : 14) + 'px sans-serif';
    disques.forEach((d, i) => {
      if (D <= 0.5) { // de loin, le nom est posé sur sa propre bulle ; faute de place, il se lit au survol ou en zoomant
        const [avant, apres] = d.z.nom.includes(' : ') ? d.z.nom.split(' : ') : ['', d.z.nom];
        const nom = apres[0].toUpperCase() + apres.slice(1), H = avant ? 30 : 18;
        g.font = police;
        const L = g.measureText(nom).width + 8;
        const place = [d.y + d.r - H * 0.45, d.y - d.r - H * 0.55].map((ey) => ({ x: d.x - L / 2, y: ey, l: L, h: H }))
          .find((e) => e.x > 2 && e.x + L < l - 2 && e.y > 2 && e.y + H < h - 2 && !pris.some((q) => e.x < q.x + q.l && q.x < e.x + L && e.y < q.y + q.h && q.y < e.y + H));
        if (!place) return;
        pris.push(place);
        this.etiquettes.push({ ...place, groupe: d.z });
        g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineJoin = 'round'; g.lineWidth = 5; g.strokeStyle = C.fond;
        const ecrire = (texte, ey, coul) => { g.strokeText(texte, d.x, ey); g.fillStyle = coul; g.fillText(texte, d.x, ey); };
        if (avant) { g.font = '600 11px sans-serif'; ecrire(avant, place.y + 6, C.texte); }
        g.font = police; ecrire(nom, place.y + H - 9, C.fort);
        return;
      }
      if (d.x + d.r < 0 || d.y + d.r < 0 || d.x - d.r > l || d.y - d.r > h) return;
      const titre = d.z.nom, detail = d.z.liste.length + ' points · ' + d.z.liens.toLocaleString('fr-FR') + ' liens';
      g.font = police;
      const lt = g.measureText(titre).width;
      g.font = '11px sans-serif';
      const long = Math.max(lt, g.measureText(detail).width) + 16;
      let mieux = null;
      // Place serrée : le titre seul, puis rien (il revient en zoomant).
      for (const [L, H, plein] of D > 0.5 ? [[long, 36, true], [lt + 12, 20, false]] : [[lt + 12, 20, false]]) {
      mieux = null;
      const essais = [];
      for (const e of [-6, 4, 14]) essais.push([d.x - L / 2, d.y - d.r - H - e, 0], [d.x - L / 2, d.y + d.r + e, 1], [d.x + d.r + e, d.y - H / 2, 4], [d.x - d.r - L - e, d.y - H / 2, 4],
        [d.x, d.y - d.r - H - e, 3], [d.x - L, d.y - d.r - H - e, 3], [d.x, d.y + d.r + e, 3], [d.x - L, d.y + d.r + e, 3]);
      for (let [ex, ey, cout] of essais) {
        ex = Math.max(4, Math.min(l - L - 4, ex)); ey = Math.max(4, Math.min(h - H - 4, ey));
        for (const q of pris) cout += 6 * Math.max(0, Math.min(ex + L, q.x + q.l) - Math.max(ex, q.x) + 3) * Math.max(0, Math.min(ey + H, q.y + q.h) - Math.max(ey, q.y) + 3);
        for (const q of disques) {
          const dx = Math.max(ex, Math.min(q.x, ex + L)) - q.x, dy = Math.max(ey, Math.min(q.y, ey + H)) - q.y;
          const dist = Math.hypot(dx, dy) - q.r;
          if (q === d) cout += 1.5 * Math.max(0, dist - 6);
          else { cout += 14 * Math.max(0, -dist); if (dist < 14) cout += 25 + 2 * (14 - dist); } // ne pas sembler nommer le voisin
        }
        if (!mieux || cout < mieux.cout) mieux = { x: ex, y: ey, l: L, h: H, cout, plein };
      }
      mieux.gene = pris.some((q) => mieux.x < q.x + q.l && q.x < mieux.x + L && mieux.y < q.y + q.h && q.y < mieux.y + H);
      if (!mieux.gene) break;
      }
      if (mieux.gene) return;
      const L = mieux.l;
      pris.push(mieux);
      this.etiquettes.push({ ...mieux, groupe: d.z });
      // Texte cerné de la couleur du fond : lisible partout, sans carton par-dessus le dessin.
      const ecrire = (texte, dy, coul) => { g.strokeText(texte, mieux.x + L / 2, mieux.y + dy); g.fillStyle = coul; g.fillText(texte, mieux.x + L / 2, mieux.y + dy); };
      g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineJoin = 'round'; g.lineWidth = 5; g.strokeStyle = C.fond;
      g.font = police; ecrire(titre, 10.5, C.fort);
      if (mieux.plein) { g.font = '11px sans-serif'; ecrire(detail, 26, C.texte); }
    });
  }

  legender(C) {
    this.legende.toggle(!!this.plugin.donnees.legende);
    const c = this.carte, cle = [C.fond, c.points.size, c.liens.length, c.seuls.length, c.ponts.length].join();
    if (cle === this.cleLegende) return;
    this.cleLegende = cle;
    this.legende.empty();
    const ligne = (coul, texte) => { const d = this.legende.createDiv(); d.createSpan().style.background = coul; d.appendText(texte); };
    ligne(C.idee, 'Idées, fiches, leçons');
    ligne(C.source, 'Sources et passages');
    ligne(C.pont, c.ponts.length + ' sources partagées entre catégories');
    ligne(C.source, c.seuls.length + ' sur le cercle : cités nulle part');
    for (const type of ['Opus', 'Sonnet', 'Haiku', 'Codex']) { const d = this.legende.createDiv(); this.portrait(d, type); d.appendText(type === 'Codex' ? 'Codex' : 'Claude ' + type); }
    this.legende.createDiv({ text: c.points.size.toLocaleString('fr-FR') + ' points · ' + c.liens.length.toLocaleString('fr-FR') + ' liens' });
  }

  async onClose() { this.scene.arreter(); if (this.image) window.cancelAnimationFrame(this.image); this.image = 0; }
}

class Cerveau extends Plugin {
  async onload() {
    this.donnees = Object.assign({ sombre: false, animer: true, positions: null, vus: null }, await this.loadData());
    this.lus = new Map();
    this.aFeter = [];
    this.registerView(TYPE_VUE, (leaf) => new VueCerveau(leaf, this));
    this.addRibbonIcon('brain', 'Ouvrir le cerveau', () => this.montrer());
    this.addCommand({ id: 'ouvrir', name: 'Ouvrir le cerveau', callback: () => this.montrer() });
    const bientot = debounce(() => this.relire(), 1200, true);
    this.app.workspace.onLayoutReady(async () => {
      // Écouter avant de lire : un changement pendant la première lecture serait perdu.
      for (const e of ['create', 'modify', 'delete', 'rename']) {
        this.registerEvent(this.app.vault.on(e, (f) => { if (/\.md$/.test(f.path) && !IGNORER.test(f.path) || e !== 'modify') bientot(); }));
      }
      await this.relire();
      if (!this.app.workspace.getLeavesOfType(TYPE_VUE).length) this.montrer();
    });
  }

  async montrer() {
    const ws = this.app.workspace;
    let leaf = ws.getLeavesOfType(TYPE_VUE)[0];
    if (!leaf) { leaf = ws.getLeaf('tab'); await leaf.setViewState({ type: TYPE_VUE, active: true }); }
    ws.revealLeaf(leaf);
  }

  /** Ne relit que les fiches changées. Une seule relecture à la fois. */
  async relire() {
    if (this.enCours) { this.encore = true; return; }
    this.enCours = true;
    try {
      do {
        this.encore = false;
        const fichiers = this.app.vault.getMarkdownFiles().filter((f) => !IGNORER.test(f.path));
        const presents = new Set(fichiers.map((f) => f.path));
        let change = !this.carte;
        for (const c of [...this.lus.keys()]) if (!presents.has(c)) { this.lus.delete(c); change = true; }
        for (const f of fichiers) {
          const avant = this.lus.get(f.path), sceau = f.stat.mtime + ':' + f.stat.size;
          if (avant && avant.sceau === sceau) continue;
          this.lus.set(f.path, { sceau, ...lireFichier(f.path, await this.app.vault.cachedRead(f)) });
          change = true;
        }
        if (change) await this.assembler();
      } while (this.encore);
    } catch (e) {
      console.error('Cerveau : relecture impossible', e);
    } finally { this.enCours = false; }
  }

  async assembler() {
    const g = construire([...this.lus.values()].sort((a, b) => (a.chemin < b.chemin ? -1 : 1)));
    const d = disposer(g, this.donnees.positions);
    // Un point retiré puis remis (changement de branche) n'est pas nouveau : on garde les anciens.
    const maintenant = Date.now(), avant = this.donnees.vus, vus = { ...avant };
    for (const [cle, p] of g.points) {
      vus[cle] = avant ? avant[cle] ?? maintenant : 0; // premier lancement : rien n'est « nouveau »
      if (avant && !(cle in avant)) this.aFeter.push(cle);
      p.nouveau = maintenant - vus[cle] < NOUVEAU_MS;
    }
    this.donnees.vus = vus;
    this.donnees.positions = Object.fromEntries(d.groupes.map((x) => [x.nom, [Math.round(x.x), Math.round(x.y)]]));
    this.carte = { ...g, ...d };
    await this.sauver();
    for (const leaf of this.app.workspace.getLeavesOfType(TYPE_VUE)) if (leaf.view instanceof VueCerveau) leaf.view.majCarte();
  }

  sauver() { return this.saveData(this.donnees); }
}

module.exports = Cerveau;
module.exports.interne = { dessinerMascotte, lireLigne, ciblesDe, route, Journaux, lireFichier, construire, disposer, IGNORER };
