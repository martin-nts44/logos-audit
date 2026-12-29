#!/usr/bin/env node
/**
 * Débat entre religions (T-12). Règles : 01_Epistemologie_et_Limites/Debat_Religions/Debat_Religions_Bilan.md
 *
 *   node debat.mjs ouverture <sortie.json>   numérote les arguments et les sources, désigne les attaquants
 *   node debat.mjs dossiers                 écrit un dossier lisible par équipe dans _tmp/debat/, pour les agents
 *   node debat.mjs echanges <sortie.json>    ajoute attaques, défenses et constats
 *   node debat.mjs a_juger                   écrit le fichier remis aux deux juges, ordre tiré au sort
 *   node debat.mjs verifier                  contrôle la forme de toutes les données
 *   node debat.mjs adresses                  teste les adresses des sources, en parallèle
 *   node debat.mjs fiches                    écrit les tableaux du bilan et la page du débat
 *   node debat.mjs registre                  ajoute les sources au registre du coffre
 *
 * Les pages sont écrites par ce script : modifier les données de data/debat/, pas les pages.
 */
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

const racine = fileURLToPath(new URL('../../../', import.meta.url));
const donnees = racine + 'data/debat/';
const dossier = racine + '01_Epistemologie_et_Limites/Debat_Religions/';
const registre = racine + '04_Sources_et_References.md';
const DATE = '2026-12-28';
const PREMIER = 1001;

export const EQUIPES = { JU: 'Judaïsme', CH: 'Christianisme', IS: 'Islam', HI: 'Hindouisme' };
const AXES = {
  livres: 'Livres', histoire: 'Histoire', theologie: 'Théologie', ciel: 'Ciel (astronomie et astrologie)',
  corps: 'Corps (anatomie et médecine)', archeologie: 'Archéologie', propheties: 'Prophéties et miracles',
};
const VERDICTS = ['refute', 'affaibli', 'ouvert', 'tient'];
const NOMS = { refute: 'Réfuté', affaibli: 'Affaibli', ouvert: 'Ouvert', tient: 'Tient', desaccord: 'Juges en désaccord' };
const MIROIRS = ['propre', 'partiel', 'partage'];
const ISSUES = ['sans_reponse', 'partielle', 'repondue'];
const NOMS_ISSUES = { sans_reponse: 'Sans réponse', partielle: 'Réponse partielle', repondue: 'Répondue' };
const CONSTATS = ['exact', 'imprecis', 'faux', 'non_verifiable'];
const POSITIONS = ['maintenu', 'nuance', 'retire'];

const lire = n => JSON.parse(readFileSync(donnees + n, 'utf8'));
const si = (n, defaut) => existsSync(donnees + n) ? lire(n) : defaut;
const ecrire = (n, v) => writeFileSync(donnees + n, JSON.stringify(v, null, 1) + '\n');
// La sortie d'un workflow est soit le résultat nu, soit { result: ... }.
const sortie = f => { const j = JSON.parse(readFileSync(f, 'utf8')); return j.result ?? j; };
const net = s => String(s ?? '').replace(/\s*[—–]\s*/g, ' : ').replace(/\s+/g, ' ').trim();
const cle = u => /^https?:/.test(u) ? u.replace(/^https?:\/\/(www\.)?/, '').replace(/[#].*$/, '').replace(/\/$/, '') : u;

/** Ajoute des sources au fichier commun, une ligne par adresse, et rend la table clé locale → S-NNN. */
const partagees = new Map(); // clés vues chez tous les agents d'une même étape
function ajouterSources(liste, qui, muet) {
  const toutes = si('sources.json', []);
  const table = {};
  for (const brute of liste) {
    // Un texte du corpus local (T-10) devient une seule source, avec l'adresse de son édition.
    const local = /corpus local (C-\d\d)/.exec(brute.url)?.[1];
    const fiche = local && JSON.parse(readFileSync(racine + `data/inventaire/${local}.json`, 'utf8'));
    const s = local ? { ...brute, reference: `${fiche.titre} (${local})`, url: fiche.adresse, controle: `versets cités lus dans le fichier du corpus ${local}, avec leur contexte` } : brute;
    let vue = toutes.find(t => cle(t.url) === cle(s.url) && (/^https?:/.test(s.url) || t.reference === net(s.reference)));
    if (!vue) {
      vue = { id: 'S-' + (PREMIER + toutes.length), reference: net(s.reference), url: s.url.trim(), statut: s.statut, controle: net(s.controle), par: [] };
      toutes.push(vue);
    } else if (vue.statut !== 'verifie' && s.statut === 'verifie') Object.assign(vue, { statut: 'verifie', controle: net(s.controle) });
    if (!muet && !vue.par.includes(qui)) vue.par.push(qui);
    table[s.cle.toLowerCase()] = vue.id;
    const k = s.cle.toLowerCase();
    if (!partagees.has(k)) partagees.set(k, new Set());
    partagees.get(k).add(vue.id);
  }
  ecrire('sources.json', toutes);
  // Clé propre à l'agent d'abord, puis clé d'un autre agent si elle ne désigne qu'une seule source.
  const chercher = c => {
    if (/^S-\d{4}$/.test(c)) return c;
    const k = c.toLowerCase().trim(), nues = [k, k.replace(/^(ju|ch|is|hi)-/, '')];
    for (const n of nues) if (table[n]) return table[n];
    for (const n of [...nues, ...['ju-', 'ch-', 'is-', 'hi-'].map(p => p + k)]) if (partagees.get(n)?.size === 1) return [...partagees.get(n)][0];
    return '?' + c;
  };
  return cles => [...new Set((cles ?? []).map(chercher))];
}

function ouverture(fichier) {
  const args = [], passes = [];
  const noms = Object.keys(EQUIPES);
  for (const code of noms) {
    const lots = sortie(fichier).filter(l => l.code === code).sort((a, b) => a.lot.localeCompare(b.lot));
    let n = 0;
    for (const lot of lots) {
      const ids = ajouterSources(lot.sources, `${code}-${lot.lot}`);
      for (const a of lot.arguments) {
        const autres = noms.filter(x => x !== code);
        // Tour de rôle fixe, décalé d'une équipe à l'autre.
        const attaquant = autres[(n + noms.indexOf(code)) % 3];
        args.push({
          id: `${code}-${String(++n).padStart(2, '0')}`, equipe: code, axe: a.axe, attaquant, titre: net(a.titre).replace(/\.$/, ''), these: net(a.these),
          faits: a.faits.map(f => ({ enonce: net(f.enonce), sources: ids(f.sources) })),
          mots: a.mots.map(m => ({ reference: net(m.reference), original: m.original.trim(), translitteration: net(m.translitteration), traduction: net(m.traduction), sens: net(m.sens), contexte: net(m.contexte), autres_traductions: net(m.autres_traductions), sources: ids(m.sources) })),
          contre_les_autres: net(a.contre_les_autres), limite: net(a.limite), divergences: net(a.divergences),
        });
      }
      for (const p of lot.passes) passes.push({ equipe: code, axe: p.axe, raison: net(p.raison) });
    }
  }
  ecrire('arguments.json', args);
  ecrire('passes.json', passes);
  for (const c of noms) console.log(c, args.filter(a => a.equipe === c).length, 'arguments,', args.filter(a => a.attaquant === c).length, 'à attaquer');
}

function echanges(fichier) {
  const { attaques, dossiers, langue } = sortie(fichier);
  const att = [], que = [], def = [], con = [];
  const suivi = [...attaques, ...dossiers.flatMap(d => [d.defense, d.controle]), ...langue];
  suivi.forEach((x, i) => ajouterSources(x.sources, 'clés ' + i, true));
  for (const a of attaques) {
    const ids = ajouterSources(a.sources, 'attaque ' + a.code);
    for (const x of a.attaques) att.push({ id: x.id, par: a.code, type: x.type, texte: net(x.texte), sources: ids(x.sources) });
    for (const q of a.questions) que.push({ id: `Q-${a.code}-${q.cible}`, par: a.code, cible: q.cible, titre: net(q.titre), texte: net(q.question), sources: ids(q.sources) });
  }
  for (const d of dossiers) {
    const ids = ajouterSources(d.defense.sources, 'défense ' + d.code);
    for (const r of d.defense.reponses) def.push({ id: r.id, equipe: d.code, position: r.position, texte: net(r.texte), sources: ids(r.sources) });
    const idc = ajouterSources(d.controle.sources, 'contrôle ' + d.code);
    for (const c of d.controle.constats) con.push({ id: c.id, ou: c.ou, type: 'fait', fait: net(c.fait), constat: c.constat, essentiel: c.essentiel, explication: net(c.explication), sources: idc(c.sources) });
  }
  for (const l of langue) {
    const ids = ajouterSources(l.sources, 'philologue ' + l.lot);
    for (const c of l.constats) con.push({ id: c.id, ou: c.ou, type: 'langue', fait: net(c.fait), constat: c.constat, essentiel: c.essentiel, explication: net(c.explication), sources: ids(c.sources) });
  }
  for (const k of si('corrections.json', [])) {
    const c = con.find(x => x.id === k.id && x.ou === k.ou && x.fait.startsWith(k.debut));
    if (!c || c[k.champ] !== k.avant) throw new Error('correction sans objet : ' + k.id);
    c[k.champ] = k.apres;
  }
  ecrire('attaques.json', att); ecrire('questions.json', que); ecrire('defenses.json', def); ecrire('constats.json', con);
  console.log(att.length, 'attaques,', que.length, 'questions,', def.length, 'réponses,', con.length, 'constats');
}

function dossiers() {
  mkdirSync(racine + '_tmp/debat', { recursive: true });
  const sources = lire('sources.json');
  for (const [c, nom] of Object.entries(EQUIPES)) {
    const args = lire('arguments.json').filter(a => a.equipe === c);
    const out = ['# ' + nom, ''];
    for (const p of lire('passes.json').filter(p => p.equipe === c)) out.push(`Passe sur ${p.axe} : ${p.raison}`, '');
    for (const a of args) {
      out.push(`## ${a.id} [${a.axe}] ${a.titre}`, `Attaqué par ${a.attaquant}.`, '', a.these, '');
      a.faits.forEach(x => out.push(`- Fait : ${x.enonce}${cite(x.sources)}`));
      a.mots.forEach(m => out.push(`- Mot : ${m.reference} | ${m.original} (${m.translitteration}) | traduit : ${m.traduction} | sens : ${m.sens} | contexte : ${m.contexte} | autres traductions : ${m.autres_traductions}${cite(m.sources)}`));
      out.push('', 'Face aux autres : ' + a.contre_les_autres, 'Limite reconnue : ' + a.limite, 'Divergences internes : ' + a.divergences, '');
    }
    const vues = new Set(args.flatMap(a => [...a.faits, ...a.mots].flatMap(x => x.sources)));
    out.push('# Sources', '');
    sources.filter(x => vues.has(x.id)).forEach(x => out.push(`- ${x.id} [${x.statut}] ${x.reference} | ${x.url} | ${x.controle}`));
    writeFileSync(racine + `_tmp/debat/${c}.md`, out.join('\n') + '\n');
    console.log(c, out.join('\n').length, 'caractères');
  }
}

function mulberry32(a) {
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function aJuger() {
  const att = lire('attaques.json'), def = lire('defenses.json'), con = lire('constats.json');
  const constats = id => con.filter(c => c.id === id).map(c => ({ type: c.type, ou: c.ou, fait: c.fait, constat: c.constat, essentiel: c.essentiel, explication: c.explication }));
  const items = lire('arguments.json').map(a => {
    const x = att.find(t => t.id === a.id), d = def.find(t => t.id === a.id);
    return {
      id: a.id, axe: a.axe, titre: a.titre, argument: a.these, faits: a.faits.map(f => f.enonce), mots: a.mots.map(({ sources, ...m }) => m), contre_les_autres: a.contre_les_autres, limite: a.limite,
      attaque: { par: x.par, type: x.type, texte: x.texte }, defense: { position: d.position, texte: d.texte }, constats: constats(a.id),
    };
  });
  const hasard = mulberry32(20261228);
  for (let i = items.length - 1; i > 0; i--) { const j = Math.floor(hasard() * (i + 1)); [items[i], items[j]] = [items[j], items[i]]; }
  const questions = lire('questions.json').map(q => {
    const d = def.find(t => t.id === q.id);
    return { id: q.id, par: q.par, cible: q.cible, titre: q.titre, question: q.texte, reponse: d.texte, constats: constats(q.id) };
  });
  for (let i = questions.length - 1; i > 0; i--) { const j = Math.floor(hasard() * (i + 1)); [questions[i], questions[j]] = [questions[j], questions[i]]; }
  // Cinq parties pour la lecture : quatre fois neuf arguments, puis les questions.
  for (let i = 0; i < 4; i++) ecrire(`a_juger_${i + 1}.json`, items.slice(9 * i, 9 * i + 9));
  ecrire('a_juger_5.json', questions);
  console.log(items.length, 'arguments,', questions.length, 'questions à juger');
}

/** Même verdict : retenu. Un cran : le plus haut de l'échelle. Plus : désaccord. */
function retenir(echelle, a, b) {
  const i = echelle.indexOf(a), j = echelle.indexOf(b);
  if (i < 0 || j < 0) return undefined;
  return Math.abs(i - j) > 1 ? 'desaccord' : echelle[Math.max(i, j)];
}

function resultats() {
  const j1 = si('juge_1.json'), j2 = si('juge_2.json');
  if (!j1 || !j2) return null;
  const de = (j, l, id) => j[l].find(v => v.id === id);
  const verdicts = lire('arguments.json').map(a => {
    const x = de(j1, 'verdicts', a.id), y = de(j2, 'verdicts', a.id);
    const m = Math.abs(MIROIRS.indexOf(x.miroir) - MIROIRS.indexOf(y.miroir));
    return { id: a.id, equipe: a.equipe, axe: a.axe, titre: a.titre, j1: x, j2: y, verdict: retenir(VERDICTS, x.verdict, y.verdict), miroir: m === 0 ? x.miroir : m === 1 ? 'partiel' : 'desaccord' };
  });
  const questions = lire('questions.json').map(q => {
    const x = de(j1, 'questions', q.id), y = de(j2, 'questions', q.id);
    return { ...q, j1: x, j2: y, issue: retenir(ISSUES, x.issue, y.issue) };
  });
  const axes = Object.keys(AXES).map(axe => {
    const x = j1.axes.find(v => v.axe === axe), y = j2.axes.find(v => v.axe === axe);
    return { axe, j1: x, j2: y, retenu: x.mieux_etaye === y.mieux_etaye ? x.mieux_etaye : 'desaccord' };
  });
  return { verdicts, questions, axes, j1, j2 };
}

function kappa(paires, valeurs) {
  const n = paires.length, po = paires.filter(([a, b]) => a === b).length / n;
  const pe = valeurs.reduce((s, v) => s + (paires.filter(p => p[0] === v).length / n) * (paires.filter(p => p[1] === v).length / n), 0);
  return { n, po, k: (po - pe) / (1 - pe) };
}

function verifier() {
  const err = [];
  const args = lire('arguments.json'), sources = lire('sources.json'), ids = new Set(sources.map(s => s.id));
  const refs = (ou, l) => (l ?? []).forEach(s => ids.has(s) || err.push(`${ou} : source ${s} inconnue`));
  const parAxe = {};
  for (const a of args) {
    if (!AXES[a.axe]) err.push(`${a.id} : domaine ${a.axe}`);
    a.faits.forEach(f => refs(a.id, f.sources));
    a.mots.forEach(m => refs(a.id, m.sources));
    if (!a.faits.some(f => f.sources.some(s => sources.find(t => t.id === s)?.statut === 'verifie'))) err.push(`${a.id} : aucune source ouverte`);
    (parAxe[a.equipe] ??= new Set()).add(a.axe);
  }
  for (const c of Object.keys(EQUIPES)) {
    const n = args.filter(a => a.equipe === c).length;
    if (n > 9) err.push(`${c} : ${n} arguments, 9 au plus`);
    for (const x of Object.keys(AXES)) if (!parAxe[c]?.has(x) && !lire('passes.json').some(p => p.equipe === c && p.axe === x)) err.push(`${c} : domaine ${x} ni traité ni passé`);
  }
  for (const s of sources) if (s.statut === 'verifie' && !/^https?:/.test(s.url)) err.push(`${s.id} : vérifiée sans adresse (${s.url})`);
  if (existsSync(donnees + 'attaques.json')) {
    const att = lire('attaques.json'), que = lire('questions.json'), def = lire('defenses.json'), con = lire('constats.json');
    for (const a of args) {
      const x = att.filter(t => t.id === a.id);
      if (x.length !== 1 || x[0].par !== a.attaquant) err.push(`${a.id} : ${x.length} attaque(s), attendu une de ${a.attaquant}`);
      if (def.filter(t => t.id === a.id).length !== 1) err.push(`${a.id} : défense absente ou double`);
      if (!con.some(t => t.id === a.id)) err.push(`${a.id} : aucun constat`);
    }
    for (const p of Object.keys(EQUIPES)) for (const c of Object.keys(EQUIPES)) if (p !== c) {
      if (que.filter(q => q.id === `Q-${p}-${c}`).length !== 1) err.push(`Q-${p}-${c} : absente ou double`);
      if (def.filter(q => q.id === `Q-${p}-${c}`).length !== 1) err.push(`Q-${p}-${c} : réponse absente ou double`);
    }
    att.forEach(x => refs('attaque ' + x.id, x.sources)); que.forEach(x => refs(x.id, x.sources));
    def.forEach(x => { refs('défense ' + x.id, x.sources); if (!POSITIONS.includes(x.position)) err.push(`${x.id} : position ${x.position}`); });
    con.forEach(x => { refs('constat ' + x.id, x.sources); if (!CONSTATS.includes(x.constat)) err.push(`${x.id} : constat ${x.constat}`); if (x.constat === 'faux' && !x.sources.length) err.push(`${x.id} : « faux » sans source`); });
  }
  for (const n of ['juge_1.json', 'juge_2.json']) {
    const j = si(n);
    if (!j) continue;
    for (const a of args) {
      const v = j.verdicts.filter(t => t.id === a.id);
      if (v.length !== 1 || !VERDICTS.includes(v[0].verdict) || !MIROIRS.includes(v[0].miroir)) err.push(`${n} ${a.id} : verdict absent, double ou invalide`);
      else if (['ouvert', 'tient'].includes(v[0].verdict) && lire('constats.json').some(c => c.id === a.id && c.ou === 'argument' && c.essentiel && c.constat === 'faux')) err.push(`${n} ${a.id} : ${v[0].verdict} malgré un fait essentiel faux`);
    }
    for (const q of lire('questions.json')) { const v = j.questions.filter(t => t.id === q.id); if (v.length !== 1 || !ISSUES.includes(v[0].issue)) err.push(`${n} ${q.id} : issue absente ou invalide`); }
    for (const x of Object.keys(AXES)) if (j.axes.filter(t => t.axe === x).length !== 1) err.push(`${n} : domaine ${x}`);
  }
  err.forEach(e => console.log(e));
  console.log(`${args.length} arguments, ${sources.length} sources dont ${sources.filter(s => s.statut === 'verifie').length} ouvertes, ${err.length} erreur(s).`);
  process.exitCode = err.length ? 1 : 0;
}

async function adresses() {
  const liste = lire('sources.json').filter(s => /^https?:/.test(s.url));
  const mauvais = [];
  await Promise.all(Array.from({ length: 16 }, async () => {
    for (let s; (s = liste.pop());) {
      try {
        const r = await fetch(s.url, { signal: AbortSignal.timeout(20_000), headers: { 'user-agent': 'lecture-de-sources/1.0' } });
        await r.body?.cancel();
        if (!r.ok) mauvais.push(`${s.id} ${r.status} ${s.statut} ${s.url}`);
      } catch (e) { mauvais.push(`${s.id} ${e.cause?.code ?? e.name} ${s.statut} ${s.url}`); }
    }
  }));
  mauvais.sort().forEach(m => console.log(m));
  console.log(mauvais.length, 'adresse(s) à regarder');
}

const pc = x => Math.round(100 * x) + ' %';
const cite = l => l?.length ? ` (${l.join(', ')})` : '';
const cellule = s => String(s).replace(/\|/g, '\\|');

function tableaux(r) {
  const out = [];
  const colonnes = [...VERDICTS, 'desaccord'];
  out.push('### Verdicts par équipe', '', `| Équipe | ${colonnes.map(c => NOMS[c]).join(' | ')} | Total |`, `| :--- |${' ---: |'.repeat(colonnes.length + 1)}`);
  for (const [c, nom] of Object.entries(EQUIPES)) {
    const v = r.verdicts.filter(x => x.equipe === c);
    out.push(`| ${nom} | ${colonnes.map(k => v.filter(x => x.verdict === k).length).join(' | ')} | ${v.length} |`);
  }
  out.push('', '### Verdict et test du miroir, argument par argument', '', '| Argument | Domaine | Claude | Codex | Retenu | Miroir |', '| :--- | :--- | :--- | :--- | :--- | :--- |');
  for (const v of r.verdicts) out.push(`| **${v.id}** ${cellule(v.titre)} | ${AXES[v.axe].split(' (')[0]} | ${NOMS[v.j1.verdict]} | ${NOMS[v.j2.verdict]} | **${NOMS[v.verdict]}** | ${v.miroir === 'desaccord' ? 'désaccord' : v.miroir === 'partage' ? 'partagé' : v.miroir} |`);
  const nom = k => EQUIPES[k] ?? { egalite: 'Égalité', aucune: 'Aucune', desaccord: 'Pas d’accord' }[k];
  out.push('', '### Dossier le mieux étayé, par domaine', '', '| Domaine | Claude | Codex | Retenu |', '| :--- | :--- | :--- | :--- |');
  for (const a of r.axes) out.push(`| ${AXES[a.axe]} | ${nom(a.j1.mieux_etaye)} | ${nom(a.j2.mieux_etaye)} | **${nom(a.retenu)}** |`);
  out.push('', '### Questions croisées', '', '| Question | De | À | Claude | Codex | Retenu |', '| :--- | :--- | :--- | :--- | :--- | :--- |');
  for (const q of r.questions) out.push(`| ${cellule(q.titre)} | ${EQUIPES[q.par]} | ${EQUIPES[q.cible]} | ${NOMS_ISSUES[q.j1.issue]} | ${NOMS_ISSUES[q.j2.issue]} | **${NOMS_ISSUES[q.issue] ?? 'Juges en désaccord'}** |`);
  const kv = kappa(r.verdicts.map(v => [v.j1.verdict, v.j2.verdict]), VERDICTS), km = kappa(r.verdicts.map(v => [v.j1.miroir, v.j2.miroir]), MIROIRS), kq = kappa(r.questions.map(q => [q.j1.issue, q.j2.issue]), ISSUES);
  const f = x => x.toFixed(2).replace('.', ',');
  out.push('', '### Accord entre les deux juges', '', '| Sur quoi | Nombre | Accord exact | Kappa de Cohen |', '| :--- | ---: | ---: | ---: |',
    `| Verdicts | ${kv.n} | ${pc(kv.po)} | ${f(kv.k)} |`, `| Test du miroir | ${km.n} | ${pc(km.po)} | ${f(km.k)} |`, `| Questions croisées | ${kq.n} | ${pc(kq.po)} | ${f(kq.k)} |`);
  const con = lire('constats.json'), att = lire('attaques.json'), que = lire('questions.json');
  // Un constat appartient à l'équipe qui a écrit le passage contrôlé.
  const auteur = c => {
    const q = que.find(x => x.id === c.id);
    if (q) return c.ou === 'defense' ? q.cible : q.par;
    return c.ou === 'attaque' ? att.find(x => x.id === c.id).par : c.id.slice(0, 2);
  };
  out.push('', '### Faits et mots contrôlés, selon l’équipe qui les avance', '', '| Équipe | Exact | Imprécis | Faux | Non vérifiable | Total |', '| :--- | ---: | ---: | ---: | ---: | ---: |');
  for (const [c, n] of Object.entries(EQUIPES)) { const l = con.filter(x => auteur(x) === c); out.push(`| ${n} | ${CONSTATS.map(k => l.filter(x => x.constat === k).length).join(' | ')} | ${l.length} |`); }
  const faux = con.filter(c => c.constat === 'faux');
  if (faux.length) { out.push('', '**Constats « faux » :**', ''); for (const c of faux) out.push(`- ${EQUIPES[auteur(c)]}, ${c.id} (${c.ou === 'defense' ? 'défense' : c.ou}) : ${c.fait} **Contrôle :** ${c.explication}${cite(c.sources)}`); }
  return out.join('\n');
}

function actes(r) {
  const args = lire('arguments.json'), att = lire('attaques.json'), def = lire('defenses.json'), con = lire('constats.json'), que = lire('questions.json');
  const out = ['---', 'titre: "Débat entre religions : le texte complet"', 'domaine: "epistemologie"', 'statut_epistemique: "debattu"', 'auteur_initial: "claude"', 'verifie_par: "aucun"', 'confiance: "moyenne"', `derniere_maj: "${DATE}"`, 'tags: [dieu, debat, religions, arguments]', '---', '',
    '# Débat entre religions : le texte complet', '', '> Page écrite par `_agents/scripts/debat/debat.mjs`. Règles, verdicts et bilan : [[Debat_Religions_Bilan]].', '',
    'Les avocats sont des IA qui jouent un rôle. Leurs phrases défendent un camp : elles ne sont pas l’avis du projet. Le contrôle des faits et le verdict suivent chaque échange.', ''];
  const constats = id => { const l = con.filter(c => c.id === id); if (!l.length) return; out.push('**Contrôle des faits et de la langue**', ''); for (const c of l) out.push(`- \`${c.constat}\` (${c.type === 'langue' ? 'langue, ' : ''}${c.ou === 'defense' ? 'défense' : c.ou}) ${c.fait} ${c.explication}${cite(c.sources)}`); out.push(''); };
  for (const [c, nom] of Object.entries(EQUIPES)) {
    out.push(`## ${nom}`, '');
    for (const p of lire('passes.json').filter(p => p.equipe === c)) out.push(`*Passe sur « ${AXES[p.axe]} » : ${p.raison}*`, '');
    for (const a of args.filter(a => a.equipe === c)) {
      const x = att.find(t => t.id === a.id), d = def.find(t => t.id === a.id), v = r?.verdicts.find(t => t.id === a.id);
      out.push(`### ${a.id} : ${a.titre}`, '', `**Domaine :** ${AXES[a.axe]}${v ? ` · **Verdict :** ${NOMS[v.verdict]} · **Miroir :** ${v.miroir === 'partage' ? 'partagé' : v.miroir}` : ''}`, '', a.these, '');
      for (const f of a.faits) out.push(`- ${f.enonce}${cite(f.sources)}`);
      if (a.mots.length) out.push('', '**Les mots**', '');
      for (const m of a.mots) out.push(`- **${m.reference}** ${m.original} (*${m.translitteration.replace(/\*/g, '')}*) : « ${m.traduction.replace(/^«\s*|\s*»$/g, '')} ». *Sens :* ${m.sens} *Contexte :* ${m.contexte} *Autres traductions :* ${m.autres_traductions}${cite(m.sources)}`);
      out.push('', `**Face aux autres.** ${a.contre_les_autres}`, '', `**Limite reconnue.** ${a.limite}`, '');
      if (!/^aucune notable/i.test(a.divergences)) out.push(`**Désaccords internes.** ${a.divergences}`, '');
      out.push(`**${x.type === 'concession' ? 'Concession' : 'Attaque'} (${EQUIPES[x.par]}).** ${x.texte}${cite(x.sources)}`, '');
      out.push(`**Défense (${{ maintenu: 'maintenu', nuance: 'nuancé', retire: 'retiré' }[d.position]}).** ${d.texte}${cite(d.sources)}`, '');
      constats(a.id);
      if (v) out.push(`**Juge Claude : ${NOMS[v.j1.verdict].toLowerCase()}.** ${net(v.j1.motif)}`, '', `**Juge Codex : ${NOMS[v.j2.verdict].toLowerCase()}.** ${net(v.j2.motif)}`, '');
    }
  }
  out.push('## Questions croisées', '');
  for (const q of que) {
    const d = def.find(t => t.id === q.id), v = r?.questions.find(t => t.id === q.id);
    out.push(`### ${EQUIPES[q.par]} à ${EQUIPES[q.cible]} : ${q.titre}`, '', `${q.texte}${cite(q.sources)}`, '', `**Réponse.** ${d.texte}${cite(d.sources)}`, '');
    constats(q.id);
    if (v) out.push(`**Juges : ${(NOMS_ISSUES[v.issue] ?? 'en désaccord').toLowerCase()}.** Claude : ${net(v.j1.motif)} Codex : ${net(v.j2.motif)}`, '');
  }
  out.push('## Liens du coffre', '- [[Debat_Religions_Bilan]]', '- [[00_INDEX]]', '- [[04_Sources_et_References]]', '');
  return out.join('\n');
}

function fiches() {
  const r = resultats();
  writeFileSync(dossier + 'Debat_Religions_Actes.md', actes(r));
  if (!r) return console.log('page du débat écrite, juges absents : bilan inchangé');
  const f = dossier + 'Debat_Religions_Bilan.md';
  const texte = readFileSync(f, 'utf8').replace(/\r/g, '');
  const re = /(<!-- resultats : écrits par debat\.mjs, ne pas modifier -->\n)[\s\S]*?(\n<!-- fin des resultats -->)/;
  if (!re.test(texte)) throw new Error('repères des résultats absents du bilan');
  writeFileSync(f, texte.replace(re, (_, a, b) => a + '\n' + tableaux(r) + '\n' + b));
  console.log('page du débat et bilan écrits');
}

function versRegistre() {
  let texte = readFileSync(registre, 'utf8').replace(/\r/g, '').trimEnd();
  let n = 0;
  const domaine = { livres: 'textes' };
  for (const s of lire('sources.json')) {
    if (new RegExp(`^\\| ${s.id} \\|`, 'm').test(texte)) continue;
    const controle = s.statut === 'verifie' ? `${DATE}, CLAUDE, ${s.controle} (T-12)` : `non ouverte : ${s.controle || 'à lire'} (T-12)`;
    texte += `\n| ${s.id} | ${cellule(s.reference)} | ${domaine[s.axe] ?? 'religions'} | ${s.statut} | ${s.url.replace(/\|/g, '%7C')} | ${cellule(controle)} |`;
    n++;
  }
  writeFileSync(registre, texte + '\n');
  console.log(n, 'sources ajoutées au registre');
}

const [commande, fichier] = process.argv.slice(2);
const commandes = { ouverture, dossiers, echanges, a_juger: aJuger, verifier, adresses, fiches, registre: versRegistre };
if (!commandes[commande]) { console.error('commandes : ' + Object.keys(commandes).join(', ')); process.exitCode = 2; }
else await commandes[commande](fichier);
