#!/usr/bin/env node
/**
 * Dossier « pour et contre Dieu » (T-09).
 *
 *   node _agents/scripts/dossier.mjs verifier <fichier.json>   contrôle un lot d'auteur
 *   node _agents/scripts/dossier.mjs assembler <dossier>       réunit A*.json, écrit arguments.json et aveugle.json
 *   node _agents/scripts/dossier.mjs juge <fichier.json> [partie.json]   contrôle un fichier de jugements
 *   node _agents/scripts/dossier.mjs bilan                     calcule les verdicts finaux et les statistiques
 *   node _agents/scripts/dossier.mjs fiches                    écrit les fiches Markdown
 *
 * Données : _agents/scripts/dossier/{arguments,juge_1,juge_2}.json. Juge 1 : Claude ; juge 2 : Codex.
 */
import { existsSync, mkdirSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const racine = fileURLToPath(new URL('../../', import.meta.url));
const donnees = resolve(racine, '_agents/scripts/dossier');
const sortie = resolve(racine, '01_Epistemologie_et_Limites/Dossier_Dieu');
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
};

const numero = id => Number(id.slice(2));
const registreIds = () => new Set([...readFileSync(resolve(racine, '04_Sources_et_References.md'), 'utf8')
  .matchAll(/^\| (S-\d{3}) \|/gm)].map(m => m[1]));

function verifier(fichier) {
  const lot = lire(fichier);
  const erreurs = [];
  const cadre = LOTS[lot.lot];
  if (!cadre) return ['lot inconnu ' + lot.lot];
  const connues = registreIds();
  const nouvelles = new Set();
  for (const s of lot.sources ?? []) {
    const n = numero(s.id ?? 'S-0');
    if (!/^S-\d{3}$/.test(s.id ?? '') || n < cadre.src[0] || n > cadre.src[1]) erreurs.push(s.id + ' hors de la plage du lot');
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
    for (const k of TEXTES) if (/\bS-\d{3}\b/.test(e[k] ?? '')) erreurs.push(e.id + ' : mettre les identifiants dans « sources », pas dans ' + k);
  }
  for (const s of nouvelles) if (!citees.has(s)) erreurs.push(s + ' jamais citée');
  return erreurs;
}

function assembler(dossier) {
  mkdirSync(donnees, { recursive: true });
  const entrees = [];
  const sources = [];
  for (const f of readdirSync(dossier).filter(f => /^A\d\.json$/.test(f)).sort()) {
    const chemin = resolve(dossier, f);
    const erreurs = verifier(chemin);
    if (erreurs.length) throw new Error(f + '\n  ' + erreurs.join('\n  '));
    const lot = lire(chemin);
    for (const e of lot.entrees) entrees.push({ ...e, lot: lot.lot, sens: LOTS[lot.lot].sens });
    sources.push(...lot.sources);
  }
  ecrire(resolve(donnees, 'arguments.json'), entrees);
  // Les juges ne voient ni le verdict de l'auteur, ni les sources (elles trahissent parfois le camp).
  ecrire(resolve(donnees, 'aveugle.json'), entrees.map(({ id, titre, argument, cible, reponse, replique }) =>
    ({ id, titre, argument, cible, reponse, replique })));
  // La seconde moitié sert seulement au registre.
  const connues = registreIds();
  const lignes = sources.filter(s => !connues.has(s.id)).sort((a, b) => a.id.localeCompare(b.id))
    .map(s => `| ${s.id} | ${s.reference} | ${s.domaine} | ${s.statut} | ${s.url ?? ''} | ${s.controle} |`);
  writeFileSync(resolve(dossier, 'registre_a_ajouter.md'), lignes.join('\n') + '\n');
  console.log(entrees.length + ' entrées, ' + lignes.length + ' sources à ajouter.');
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
  const lignes = args.map(e => {
    const a = j1.get(e.id), b = j2.get(e.id);
    // Sans second juge, le verdict du premier est provisoire et compté à part.
    return { ...e, juge_1: a, juge_2: b, provisoire: !b, verdict: b ? trancher(a.verdict, b.verdict) : a.verdict };
  });
  const compter = (l, f) => Object.fromEntries([...VERDICTS, 'litige'].map(v => [v, l.filter(e => f(e) === v).length]));
  const stats = {};
  for (const sens of ['contre', 'pour']) {
    const l = lignes.filter(e => e.sens === sens);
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
  stats.par_lot = Object.fromEntries(Object.keys(LOTS).map(k => [k, compter(lignes.filter(e => e.lot === k), e => e.verdict)]));
  return { lignes, stats };
}

const ETIQUETTE = {
  refute: 'Réfuté', affaibli: 'Affaibli', ouvert: 'Ouvert', tient: 'Tient', litige: 'Juges en désaccord',
};

function fiches() {
  const { lignes } = bilan();
  mkdirSync(sortie, { recursive: true });
  const jour = new Date().toISOString().slice(0, 10);
  for (const [k, c] of Object.entries(LOTS)) {
    const l = lignes.filter(e => e.lot === k);
    if (!l.length) continue;
    const nom = c.sens === 'contre' ? 'objection' : 'argument';
    const texte = ['---', `titre: "${c.titre}"`, 'domaine: "epistemologie"', 'statut_epistemique: "debattu"',
      'auteur_initial: "claude"', `verifie_par: "${l.some(e => e.provisoire) ? 'aucun' : 'codex'}"`, 'confiance: "moyenne"', `derniere_maj: "${jour}"`,
      `tags: [recherche, dieu, dossier, ${c.sens}]`, '---', '', `# ${c.titre}`, '',
      `${l.length} ${nom}s **${c.sens} Dieu**. Règles et bilan : [[Dossier_Dieu_Bilan]]. Fiche écrite par \`dossier.mjs\` : corriger les données, pas ce fichier.`, '',
      `| Réf. | ${c.sens === 'contre' ? 'Objection' : 'Argument'} | Verdict |`, '| :--- | :--- | :--- |',
      ...l.map(e => `| ${e.id} | ${e.titre} | ${ETIQUETTE[e.verdict]}${e.provisoire ? ' (provisoire)' : ''} |`), ''];
    for (const e of l) {
      texte.push(`## ${e.id} ${e.titre}`, '',
        e.provisoire ? `**Verdict provisoire :** ${ETIQUETTE[e.verdict]} (un seul juge)`
          : `**Verdict :** ${ETIQUETTE[e.verdict]} (juge 1 : ${ETIQUETTE[e.juge_1.verdict].toLowerCase()} ; juge 2 : ${ETIQUETTE[e.juge_2.verdict].toLowerCase()})`, '',
        `- **Vise :** ${e.cible}`, `- **L'${nom}** (${e.defenseur}) : ${e.argument}`,
        `- **${c.sens === 'contre' ? 'Réponse' : 'Critique'}** (${e.natures.join(', ').replaceAll('_', ' ')}) : ${e.reponse}`,
        `- **Réplique :** ${e.replique}`, `- **Ce qui changerait le verdict :** ${e.changerait}`,
        `- **Motif du juge 1 :** ${e.juge_1.motif}`, ...(e.provisoire ? [] : [`- **Motif du juge 2 :** ${e.juge_2.motif}`]),
        `- **Sources :** ${e.sources.join(', ')}`, '');
    }
    texte.push('## Liens du coffre', '- [[00_INDEX]]', '- [[Dossier_Dieu_Bilan]]', '- [[04_Sources_et_References]]', '');
    writeFileSync(resolve(sortie, c.fiche + '.md'), texte.join('\n'));
  }
  console.log('Fiches écrites dans ' + sortie);
}

const [cmd, cible, partie] = process.argv.slice(2);
const rendre = erreurs => {
  for (const e of erreurs) console.log(e);
  console.log(erreurs.length ? erreurs.length + ' erreur(s)' : 'OK');
  process.exitCode = erreurs.length ? 1 : 0;
};
if (cmd === 'verifier') rendre(verifier(resolve(cible)));
else if (cmd === 'assembler') assembler(resolve(cible));
else if (cmd === 'juge') rendre(verifierJuge(resolve(cible), partie));
else if (cmd === 'bilan') console.log(JSON.stringify(bilan().stats, null, 1));
else if (cmd === 'fiches') fiches();
else if (cmd) { console.error('commande inconnue'); process.exitCode = 1; }
else if (!existsSync(donnees)) console.log('Aucune donnée pour le moment.');
