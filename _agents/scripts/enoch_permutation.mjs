#!/usr/bin/env node
/**
 * node _agents/scripts/enoch_permutation.mjs
 * Ticket T-06 : le 79 % de prédictions « realistes » d'Enoch (S-050, annexe S7) face au hasard.
 * Le protocole et la règle de lecture sont fixés dans TASK_QUEUE.md (T-06), avant tout calcul.
 * Données : enoch_S11.tsv. Aucune dépendance, sortie déterministe.
 * Chaque permutation repart de la même graine : l'ordre des analyses ne change rien.
 */
import { readFileSync } from 'node:fs';
import assert from 'node:assert/strict';

const GRAINE = 20261228, TIRAGES = 10_000;
const lignes = readFileSync(new URL('./enoch_S11.tsv', import.meta.url), 'utf8')
  .split(/\r?\n/).filter(l => l && !l.startsWith('#')).slice(1);
const M = lignes.map(l => {
  const [ms, a, b, verdict, c, d, img] = l.split('\t');
  return { ms, e: [+a, +b], p: [+c, +d], verdict, mauvaise: img === '1' };
});

// --- Outils ---
const somme = t => t.reduce((s, x) => s + x, 0);
const moy = t => somme(t) / t.length;
const nb = (t, f) => t.filter(f).length;
const pc = x => (100 * x).toFixed(1) + ' %';
const part = (k, n) => `${k}/${n} = ${pc(k / n)}`;
const titre = t => console.log(`\n== ${t} ==`);
const controle = (nom, calcule, publie) =>
  console.log(`${String(calcule) === String(publie) ? 'OK   ' : 'ÉCART'} ${nom} : calculé ${calcule}, publié ${publie}`);
function mulberry32(a) {
  return () => {
    a = (a + 0x6D2B79F5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// --- Mesures sur un couple (plage prédite e, plage paléographique p) ---
const regleA = (e, p) => +(Math.max(e[0], p[0]) <= Math.min(e[1], p[1]));
const regleB = (e, p) => { const c = (e[0] + e[1]) / 2; return +(c >= p[0] && c <= p[1]); };
const mesureC = (e, p) => {
  const inter = Math.max(0, Math.min(e[1], p[1]) - Math.max(e[0], p[0]));
  const union = e[1] - e[0] + p[1] - p[0] - inter;
  return inter / union;
};
const brute = m => m.e[1] - m.e[0];
const largeur = m => Math.round(brute(m) / 10) * 10; // -50 à -1 compte pour 50 ans, comme au tableau S10

// --- Permutation des plages prédites, à l'intérieur des groupes donnés ---
function permuter(groupes, mesure) {
  const n = somme(groupes.map(g => g.length));
  const observe = somme(groupes.flat().map(m => mesure(m.e, m.p))) / n;
  // Valeur exacte : dans chaque groupe, moyenne sur tous les couples (prédiction, paléographie)
  const exact = somme(groupes.map(g => somme(g.flatMap(a => g.map(b => mesure(a.e, b.p)))) / g.length)) / n;
  const alea = mulberry32(GRAINE), tirages = [];
  for (let k = 0; k < TIRAGES; k++) {
    let s = 0;
    for (const g of groupes) {
      const e = g.map(m => m.e);
      for (let i = e.length - 1; i > 0; i--) { // Fisher-Yates
        const j = Math.floor(alea() * (i + 1));
        [e[i], e[j]] = [e[j], e[i]];
      }
      for (let i = 0; i < g.length; i++) s += mesure(e[i], g[i].p);
    }
    tirages.push(s / n);
  }
  tirages.sort((a, b) => a - b);
  const hasard = moy(tirages);
  const ecartType = Math.sqrt(somme(tirages.map(x => (x - hasard) ** 2)) / (TIRAGES - 1));
  const q = f => tirages[Math.ceil(f * TIRAGES) - 1];
  // La tolérance 1e-12 évite de perdre des ex aequo par arrondi machine
  const auMoins = nb(tirages, x => x >= observe - 1e-12);
  assert.ok(Math.abs(hasard - exact) < 5 * ecartType / Math.sqrt(TIRAGES), 'moyenne permutée trop loin de la valeur exacte');
  return { n, observe, hasard, exact, ecartType, q025: q(0.025), q50: q(0.5), q975: q(0.975), max: tirages.at(-1), auMoins, p: (1 + auMoins) / (TIRAGES + 1) };
}
function afficher(nom, r) {
  console.log(`${nom} (n = ${r.n})
  observé ${pc(r.observe)} | hasard ${pc(r.hasard)} (exact ${pc(r.exact)}) | écart ${(100 * (r.observe - r.hasard)).toFixed(1)} points | part de l'écart entre le hasard et 100 % : ${pc((r.observe - r.hasard) / (1 - r.hasard))}
  tirages : écart-type ${(100 * r.ecartType).toFixed(2)} points ; quantiles 2,5 / 50 / 97,5 % = ${pc(r.q025)} / ${pc(r.q50)} / ${pc(r.q975)} ; max ${pc(r.max)} ; ${r.auMoins} tirage(s) >= observé ; p = ${r.p.toFixed(5)}`);
}

// --- Assertions sur les données ---
assert.equal(M.length, 135, '135 lignes attendues');
assert.equal(new Set(M.map(m => m.ms)).size, 135, 'manuscrit en double');
for (const m of M) {
  assert.ok([...m.e, ...m.p].every(Number.isInteger), `valeur non entière : ${m.ms}`);
  assert.ok(m.e[0] <= m.e[1] && m.p[0] <= m.p[1], `min > max : ${m.ms}`);
}

titre('1. Chiffres publiés');
const estReel = m => m.verdict === 'realistic', abstenu = m => m.verdict.startsWith('see comment');
const etroit = m => largeur(m) <= 110;
controle('« realistic »', nb(M, estReel), 107);
controle('autres (28 publiés)', nb(M, m => !estReel(m)), 28);
controle('too old', nb(M, m => m.verdict === 'too old'), 13);
controle('too young', nb(M, m => m.verdict === 'too young'), 11);
controle('abstentions', nb(M, abstenu), 4);
controle('largeur > 110 ans', nb(M, m => !etroit(m)), 42);
controle('largeur > 130 ans', nb(M, m => largeur(m) > 130), 29);
controle('largeur <= 90 ans', nb(M, m => largeur(m) <= 90), 78);
controle('« realistic » parmi les 93 autres', nb(M, m => etroit(m) && estReel(m)), 68);
const S10 = { 280: 2, 240: 1, 210: 4, 190: 2, 170: 6, 160: 5, 150: 5, 140: 4, 130: 8, 120: 5, 110: 8, 100: 7, 90: 18, 80: 9, 70: 4, 60: 11, 50: 22, 40: 8, 30: 5, 20: 1 };
for (const l of [...new Set([...Object.keys(S10).map(Number), ...M.map(largeur)])].sort((a, b) => b - a))
  controle(`S10, ${l} ans`, nb(M, m => largeur(m) === l), S10[l] ?? 0);
const moyL = (t, f) => moy(t.map(f)).toFixed(2);
const brutes = M.map(brute).sort((a, b) => a - b);
for (const [nom, f] of [['brutes', brute], ['arrondies à 10', largeur]]) {
  controle(`moyenne, largeurs ${nom}, <= 110`, moyL(M.filter(etroit), f), '69.35');
  controle(`moyenne, largeurs ${nom}, <= 135`, moyL(M.filter(m => largeur(m) <= 135), f), '76.32');
  controle(`moyenne, largeurs ${nom}, toutes`, moyL(M, f), '98.76');
}
// Les moyennes publiées viennent-elles de S10 plutôt que de S11 ?
const moyS10 = max => { const t = Object.entries(S10).filter(([l]) => +l <= max); return (somme(t.map(([l, k]) => l * k)) / somme(t.map(([, k]) => k))).toFixed(2); };
for (const [max, publie] of [[110, '69.35'], [135, '76.32'], [Infinity, '98.76']]) controle(`moyenne refaite depuis S10, ${max === Infinity ? 'toutes' : '<= ' + max}`, moyS10(max), publie);
controle('médiane des largeurs', brutes[67], 90);
const bonnes = M.filter(m => !m.mauvaise), bE = bonnes.filter(etroit);
controle('S13, images de mauvaise qualité', nb(M, m => m.mauvaise), 25);
controle('S13, « realistic » sur 110 (%)', Math.round(100 * nb(bonnes, estReel) / bonnes.length), 91);
controle('S13, largeur > 110 ans', bonnes.length - bE.length, 36);
controle('S13, étroits et « realistic » sur 110 (%)', Math.round(100 * nb(bE, estReel) / 110), 61);
controle('S13, étroits et « realistic » sur 74 (%)', Math.round(100 * nb(bE, estReel) / 74), 89);
console.log(`      effectifs S13 : ${part(nb(bonnes, estReel), bonnes.length)} ; étroits ${part(nb(bE, estReel), bE.length)}`);
// Test binomial publié (p = 4,44e-12) : quel taux de hasard suppose-t-il ?
const binomiale = (k, n, p) => { // P(X >= k)
  let lc = 0, s = 0;
  for (let i = 0; i <= n; i++) { if (i >= k) s += Math.exp(lc + i * Math.log(p) + (n - i) * Math.log(1 - p)); lc += Math.log((n - i) / (i + 1)); }
  return s;
};
console.log(`      test binomial publié p = 4,44e-12 ; recalcul 107/135 : taux 50 % -> ${binomiale(107, 135, 0.5).toExponential(2)} (bilatéral ${(2 * binomiale(107, 135, 0.5)).toExponential(2)}) ; taux 5 % -> ${binomiale(107, 135, 0.05).toExponential(2)}`);

// Combien de manuscrits, au moins, ont une largeur différente entre S10 et S11
const surplus = somme([...new Set(M.map(largeur))].map(l => Math.max(0, nb(M, m => largeur(m) === l) - (S10[l] ?? 0))));
console.log(`      S10 et S11 diffèrent pour au moins ${surplus} manuscrits`);

titre('2. Verdict des experts contre règle A');
const A = m => regleA(m.e, m.p) === 1;
const decides = M.filter(m => !abstenu(m)), ecarts = decides.filter(m => estReel(m) !== A(m));
console.log(`accord sur les cas tranchés : ${part(decides.length - ecarts.length, decides.length)} ; écarts : ${ecarts.length}`);
for (const m of ecarts) console.log(`  écart ${m.ms} : prédiction ${m.e.join(' à ')}, paléographie ${m.p.join(' à ')}, verdict ${m.verdict}, règle A ${A(m) ? 'oui' : 'non'}`);
for (const m of M.filter(abstenu)) console.log(`  abstention ${m.ms} : prédiction ${m.e.join(' à ')}, paléographie ${m.p.join(' à ')}, ${m.verdict}, règle A ${A(m) ? 'oui' : 'non'}`);

titre('3. Règle A, statistique principale');
const rA = permuter([M], regleA);
console.log(`règle A : ${part(nb(M, A), M.length)}`);
afficher('Règle A', rA);
const pts = 100 * (rA.observe - rA.hasard);
console.log('lecture, lien :', rA.p < 0.01 ? 'dépasse le hasard' : rA.p >= 0.05 ? 'non distingué du hasard' : 'indécis');
console.log('lecture, ampleur :', pts < 5 ? "n'informe presque pas" : pts < 20 ? 'informe mais doit surtout au critère indulgent' : 'porte une information nette');

titre('4. Descriptif : règle B et mesure C');
afficher('Règle B (centre dans la plage)', permuter([M], regleB));
afficher('Mesure C (intersection / union)', permuter([M], mesureC));

titre('5. Largeur des plages prédites');
for (const [nom, f] of [['<= 50', l => l <= 50], ['60 à 110', l => l >= 60 && l <= 110], ['> 110', l => l > 110]]) {
  const g = M.filter(m => f(largeur(m)));
  const attendu = moy(g.flatMap(a => M.map(b => regleA(a.e, b.p)))); // contre les 135 plages paléographiques
  console.log(`${nom} ans : observé ${part(nb(g, A), g.length)} ; attendu par hasard ${pc(attendu)} ; écart ${(100 * (nb(g, A) / g.length - attendu)).toFixed(1)} points`);
}
afficher('Règle A, largeurs <= 110 seules', permuter([M.filter(etroit)], regleA));

titre('6. Repère constant (choisi après coup, donc avantagé)');
const essais = [];
for (let d = -400; d <= 200; d += 10) essais.push({ d, k: nb(M, m => regleA([d, d + 90], m.p)) });
const kMax = Math.max(...essais.map(x => x.k));
console.log(`meilleure plage unique de 90 ans : ${essais.filter(x => x.k === kMax).map(x => `${x.d} à ${x.d + 90}`).join(' ; ')} -> ${part(kMax, M.length)}`);

titre('7. Exploratoire : permutation à l\'intérieur de deux groupes paléographiques');
const centreP = m => (m.p[0] + m.p[1]) / 2;
const ancien = M.filter(m => centreP(m) < -50), recent = M.filter(m => centreP(m) >= -50);
console.log(`centre avant -50 : ${part(nb(ancien, A), ancien.length)} ; centre à partir de -50 : ${part(nb(recent, A), recent.length)}`);
afficher('Règle A, deux groupes', permuter([ancien, recent], regleA));

titre('8. Sensibilité');
const C14 = ['4Q27', '4Q161', '4Q267', '4Q375', '11Q5'];
const sansC14 = M.filter(m => !C14.includes(m.ms));
assert.equal(sansC14.length, 130, 'manuscrits C14 introuvables');
afficher('Sans les 4 abstentions', permuter([decides], regleA));
afficher('Sans les 5 cotes du protocole aussi présentes dans les données C14', permuter([sansC14], regleA));

// Recoupements relevés par la revue 1 : 5-6Hev1b (annexe S9, tableaux S15 et S16) et 4Q319,
// même manuscrit que 4Q259 (annexe S7, note du tableau S11). Puis manuscrits d'essais
// d'entraînement complémentaires (tableau S17), dont l'emploi final n'est pas vérifié.
titre('9. Hors protocole, ajouté après la revue 1');
const sans = liste => { const g = M.filter(m => !liste.includes(m.ms)); assert.equal(g.length, 135 - liste.length); return g; };
const sept = [...C14, '5-6Hev1b', '4Q319'];
afficher('Sans les 7 manuscrits présents à l\'entraînement', permuter([sans(sept)], regleA));
afficher('Sans ces 7 ni 1QIsaa, 1QpHab, 1QS, 11Q19', permuter([sans([...sept, '1QIsaa', '1QpHab', '1QS', '11Q19'])], regleA));
