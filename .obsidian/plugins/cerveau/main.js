'use strict';
/*
 * Cerveau : carte du coffre, rangée par catégorie.
 *
 * 1. lireFichier : une fiche Markdown -> points (O-038, V-04, S-196, la fiche...) et mentions.
 * 2. construire  : tous les fichiers  -> points, liens, catégories.
 * 3. disposer    : catégories         -> positions.
 * 4. VueCerveau  : dessin, souris, recherche.
 *
 * Rien n'est écrit dans les fiches. Un nouveau fichier, un nouveau titre « ## O-191 ... » ou une
 * nouvelle ligne de source apparaît seul. Pour imposer une catégorie : « categorie: Nom » en tête de fiche.
 */
const { Plugin, ItemView, setIcon, debounce } = require('obsidian');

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
const propre = (s) => s.replace(/\[([^\]]*)\]\([^)]*\)/g, '$1').replace(/\[\[(?:[^\]|]*\|)?([^\]]*)\]\]/g, '$1').replace(/[*`#]/g, '').trim();

function categorieDe(chemin, imposee) {
  if (imposee) return imposee;
  const m = /\/(Objections|Preuves)_([^/]+)\.md$/.exec(chemin);
  for (const [motif, nom] of CATEGORIES.slice(0, 7)) if (motif.test(chemin)) return nom;
  if (m) return (m[1] === 'Objections' ? 'Contre : ' : 'Pour : ') + lisible(m[2]);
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
  return { points, liens, groupes, seuls, ponts };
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
  return { R: R + rangs * 11, groupes };
}

const CLAIR = { fond: '#f5f4ef', lien: '120,112,98', source: '#5b2d91', idee: '#2f45e8', pont: '#22b8dc', texte: '#5d5a52', carte: 'rgba(255,255,255,.88)', titres: ['#2f45e8', '#5b2d91', '#1488c4'] };
const SOMBRE = { fond: '#15151b', lien: '190,190,215', source: '#9a6be0', idee: '#6478ff', pont: '#38d3f5', texte: '#b9b7c4', carte: 'rgba(33,33,43,.9)', titres: ['#8b9aff', '#b58cf2', '#4fc3ee'] };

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
    const barre = c.createDiv('cerveau-barre');
    this.champ = barre.createEl('input', { type: 'search', placeholder: 'Chercher une idée, une source…' });
    this.bouton(barre, 'maximize', 'Tout voir', () => { this.fermerPanneau(); this.cadrer(); });
    this.bouton(barre, 'sun-moon', 'Clair ou sombre', () => {
      this.plugin.donnees.sombre = !this.plugin.donnees.sombre;
      this.plugin.sauver();
      this.dessiner();
    });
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
  }

  bouton(parent, icone, nom, action) {
    const b = parent.createEl('button', { attr: { 'aria-label': nom } });
    setIcon(b, icone);
    b.addEventListener('click', action);
  }

  onResize() { if (this.navigation) this.dessiner(); else this.cadrer(); }

  /** Appelé après chaque relecture du coffre. Garde le zoom et la recherche en cours. */
  majCarte() {
    this.carte = this.plugin.carte;
    if (!this.toile || !this.carte) return;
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
    const e = (this.etiquettes || []).find((t) => mx >= t.x && mx <= t.x + t.l && my >= t.y && my <= t.y + t.h);
    if (e) return { groupe: e.groupe };
    const x = (mx - this.vue.x) / this.vue.k, y = (my - this.vue.y) / this.vue.k, bord = 3 / this.vue.k;
    let mieux = null, dm = Infinity;
    for (const p of this.carte ? this.carte.points.values() : []) {
      const d = Math.hypot(p.x - x, p.y - y) - p.r;
      if (d < bord && d < dm) { mieux = p; dm = d; }
    }
    return { point: mieux };
  }

  survoler(mx, my) {
    const { point, groupe } = this.sous(mx, my);
    this.toile.style.cursor = point || groupe ? 'pointer' : 'grab';
    if (point) {
      this.bulle.empty();
      this.bulle.createEl('strong', { text: (point.id ? point.id + '  ' : '') + point.titre });
      const lieu = point.pont ? 'Partagée : ' + point.pont.map((c) => c[0]).join(', ') : point.cat || 'Citée nulle part dans les fiches';
      this.bulle.createDiv({ text: lieu + ' · ' + point.degre + ' lien' + (point.degre > 1 ? 's' : '') });
      this.bulle.show();
      const l = this.contentEl.clientWidth, h = this.contentEl.clientHeight;
      this.bulle.style.left = Math.max(8, Math.min(mx + 14, l - this.bulle.offsetWidth - 8)) + 'px';
      this.bulle.style.top = Math.max(8, Math.min(my + 14, h - this.bulle.offsetHeight - 8)) + 'px';
    } else this.bulle.hide();
    if (point !== this.survol) { this.survol = point; this.dessiner(); }
  }

  cliquer(mx, my, onglet) {
    const { point, groupe } = this.sous(mx, my);
    if (groupe) this.ouvrirCategorie(groupe, true);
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

    const visibles = carte.liens;
    const vif = this.survol, zone = this.trouves;
    const trait = (filtre) => { g.beginPath(); for (const [a, b] of visibles) if (filtre(a, b)) { g.moveTo(a.x, a.y); g.lineTo(b.x, b.y); } g.stroke(); };
    const dedans = (a, b) => a.groupe && a.groupe === b.groupe && !a.pont && !b.pont;
    const second = (a, b) => SECONDAIRE.test(a.chemin) || SECONDAIRE.test(b.chemin);
    const force = vif || zone ? 0.35 : 1;
    g.lineWidth = 0.7 / k;
    g.strokeStyle = `rgba(${C.lien},${0.15 * force})`;
    trait((a, b) => !dedans(a, b) && !second(a, b));
    g.setLineDash([4 / k, 4 / k]);
    g.strokeStyle = `rgba(${C.lien},${0.09 * force})`;
    trait((a, b) => !dedans(a, b) && second(a, b));
    g.strokeStyle = `rgba(${C.lien},.35)`;
    for (const z of carte.groupes) { g.beginPath(); g.arc(z.x, z.y, z.r + 12, 0, 6.2832); g.stroke(); }
    g.setLineDash([]);
    g.beginPath(); g.arc(0, 0, carte.R, 0, 6.2832); g.strokeStyle = `rgba(${C.lien},.18)`; g.stroke();
    for (const z of carte.groupes) {
      const d = g.createRadialGradient(z.x, z.y, z.r * 0.6, z.x, z.y, z.r + 16);
      d.addColorStop(0, C.source + '40'); d.addColorStop(1, C.source + '00');
      g.fillStyle = d; g.beginPath(); g.arc(z.x, z.y, z.r + 16, 0, 6.2832); g.fill();
    }

    const allume = (p) => (vif ? p === vif || vif.voisins.has(p) : zone ? zone.has(p) : true);
    const lots = new Map();
    for (const p of carte.points.values()) {
      const coul = p.pont ? C.pont : C[p.genre];
      const cle = coul + (allume(p) ? '|1' : '|0.16');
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
    g.strokeStyle = C.pont; g.lineWidth = 2 / k;
    for (const p of carte.points.values()) if (p.nouveau) { g.beginPath(); g.arc(p.x, p.y, p.r + 2.5 / k, 0, 6.2832); g.stroke(); }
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
      if (p.id) { g.fillText(p.id, px, py); continue; }
      const t = Math.min(13, r * 0.27), lignes = [''];
      g.font = '600 ' + t + 'px sans-serif';
      for (const mot of p.titre.split(' ')) {
        const essai = (lignes[lignes.length - 1] + ' ' + mot).trim();
        if (g.measureText(essai).width < r * 1.6) lignes[lignes.length - 1] = essai; else lignes.push(mot);
      }
      if (lignes.length > 4) { lignes.length = 4; lignes[3] += '…'; }
      lignes.forEach((m, i) => g.fillText(m, px, py + (i - (lignes.length - 1) / 2) * t * 1.15, r * 1.75));
    }
  }

  etiqueter(g, C, l, h) {
    const { x, y, k } = this.vue, pris = [];
    const disques = this.carte.groupes.map((z) => ({ z, x: x + z.x * k, y: y + z.y * k, r: z.r * k }));
    this.etiquettes = [];
    disques.forEach((d, i) => {
      if (d.x + d.r < 0 || d.y + d.r < 0 || d.x - d.r > l || d.y - d.r > h) return;
      const titre = d.z.nom.toUpperCase(), detail = d.z.liste.length + ' points · ' + d.z.liens.toLocaleString('fr-FR') + ' liens';
      g.letterSpacing = '0.8px'; g.font = '700 10.5px sans-serif';
      const lt = g.measureText(titre).width;
      g.letterSpacing = '0px'; g.font = '10.5px ui-monospace, Consolas, monospace';
      const long = Math.max(lt, g.measureText(detail).width) + 16;
      let mieux = null;
      // Place serrée : le titre seul, puis rien (il revient en zoomant).
      for (const [L, H, plein] of [[long, 34, true], [lt + 12, 20, false]]) {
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
      g.fillStyle = C.carte; g.beginPath(); g.roundRect(mieux.x, mieux.y, L, mieux.h, 6); g.fill();
      g.textAlign = 'center'; g.textBaseline = 'middle';
      g.fillStyle = C.titres[i % 3]; g.letterSpacing = '0.8px'; g.font = '700 10.5px sans-serif';
      g.fillText(titre, mieux.x + L / 2, mieux.y + (mieux.plein ? 11 : 10.5));
      if (!mieux.plein) { g.letterSpacing = '0px'; return; }
      g.letterSpacing = '0px'; g.fillStyle = C.texte; g.font = '10.5px ui-monospace, Consolas, monospace';
      g.fillText(detail, mieux.x + L / 2, mieux.y + 24);
    });
  }

  legender(C) {
    const c = this.carte, cle = [C.fond, c.points.size, c.liens.length, c.seuls.length, c.ponts.length].join();
    if (cle === this.cleLegende) return;
    this.cleLegende = cle;
    this.legende.empty();
    const ligne = (coul, texte) => { const d = this.legende.createDiv(); d.createSpan().style.background = coul; d.appendText(texte); };
    ligne(C.idee, 'Idées, fiches, leçons');
    ligne(C.source, 'Sources et passages');
    ligne(C.pont, c.ponts.length + ' sources partagées entre catégories');
    ligne(C.source, c.seuls.length + ' sur le cercle : cités nulle part');
    this.legende.createDiv({ text: c.points.size.toLocaleString('fr-FR') + ' points · ' + c.liens.length.toLocaleString('fr-FR') + ' liens' });
  }

  async onClose() { if (this.image) window.cancelAnimationFrame(this.image); this.image = 0; }
}

class Cerveau extends Plugin {
  async onload() {
    this.donnees = Object.assign({ sombre: false, positions: null, vus: null }, await this.loadData());
    this.lus = new Map();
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
    const maintenant = Date.now(), avant = this.donnees.vus, vus = {};
    for (const [cle, p] of g.points) {
      vus[cle] = avant ? avant[cle] ?? maintenant : 0; // premier lancement : rien n'est « nouveau »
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
module.exports.interne = { lireFichier, construire, disposer, IGNORER };
