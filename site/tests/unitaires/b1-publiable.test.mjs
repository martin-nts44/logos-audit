// Droits : rien de ce qui vient d'un texte « non publiable » ne sort. Vérifié sur des cas fabriqués, puis sur les vraies données importées.
import assert from 'node:assert/strict';
import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { test } from 'node:test';
import { EXPRESSIONS_ORDINAIRES, Filtre, chaines, controler, extraits, marquesNon, phrases, sansCitation, sourcesBloquees, textesBloques } from '../../scripts/outils/publiable.mjs';

const racine = new URL('../../../', import.meta.url);
const lire = f => JSON.parse(readFileSync(new URL(f, racine), 'utf8').replace(/^\uFEFF/, ''));
const inventaire = readdirSync(new URL('data/inventaire', racine)).map(f => lire('data/inventaire/' + f));
const bloques = textesBloques(inventaire);

test('la marque « non » est vue à toute profondeur', () => {
  assert.deepEqual(marquesNon({ licence: { publiable: 'oui' }, fichiers: [{ licence: { publiable: 'non' } }] }), ['.fichiers.0.licence']);
  assert.deepEqual(marquesNon({ licence: { publiable: 'non_commercial' } }), []);
});

test('un texte bloqué sans signature arrête l’import', () => {
  assert.throws(() => textesBloques([{ id: 'C-99', titre: 'Inconnu', role: 'traduction', licence: { publiable: 'non' } }]), /C-99/);
});

test('tous les textes « non » de l’inventaire ont une signature', () => {
  assert.deepEqual(bloques.map(b => b.id), inventaire.filter(t => marquesNon(t).length).map(t => t.id));
  assert.ok(bloques.length >= 3);
});

test('phrases : une citation n’est pas coupée', () => {
  assert.deepEqual(phrases('Il dit « Oui. Non. » puis part. Fin.'), ['Il dit « Oui. Non. » puis part.', 'Fin.']);
});

test('traduction bloquée : la note de comparaison part en entier, les phrases ailleurs', () => {
  const f = new Filtre(bloques);
  const p = f.passage({ id: 'L-X', temoin: { acces: 'https://exemple.test' }, texte: 'arabe', comparaison: { traduction: 'Hamidullah ; Savary', constat: 'nuance', note: 'Hamidullah : « première citation protégée ». Puis « seconde citation protégée ».' }, choix: [{ mot: 'x', raison: 'Sens sûr. Hamidullah écrit « un mot protégé ici ». Fin.' }] });
  assert.equal(p.comparaison.note, null);
  assert.equal(p.choix[0].raison, 'Sens sûr. Fin.');
  assert.equal(p.texte, 'arabe');
  assert.equal(p.retraits.length, 1);
  assert.deepEqual(controler({ p }, f), []);
  assert.equal(controler({ p, fuite: 'On y lit « Seconde  citation protégée ».' }, f).length, 1, 'une fuite sans le nom du traducteur est vue');
  assert.equal(controler({ x: 'Hamidullah dit « oui »' }, f).length, 1);
});

test('texte d’origine bloqué : original, translittération et mots retirés', () => {
  const f = new Filtre(bloques);
  const p = f.passage({ id: 'L-Y', temoin: { acces: 'https://gretil.test/mbh/ext/bhgce__u.htm' }, texte: 'dharmakṣetre kurukṣetre', translitteration: 'dharmakṣetre', mots: [{ forme: 'x' }], variantes: [{ temoin: 't', lecture: 'kurukṣetre samavetā', effet: 'aucun' }], litterale: 'Sur le champ', comparaison: null });
  assert.equal(p.texte, null); assert.equal(p.translitteration, null); assert.deepEqual(p.mots, []); assert.equal(p.variantes[0].lecture, null); assert.equal(p.litterale, 'Sur le champ');
  assert.equal(controler({ ailleurs: 'voir dharmakṣetre kurukṣetre, premier vers' }, f).length > 0, true);
});

const genere = f => JSON.parse(readFileSync(new URL('site/src/generated/' + f, racine), 'utf8'));
const pret = existsSync(new URL('site/src/generated/meta.json', racine));

test('vraies données : aucune citation retirée ne se retrouve dans ce qui est publié', { skip: !pret && 'lancer npm run importer' }, () => {
  // On refait la liste des extraits interdits depuis les fichiers du dépôt, sans se fier à l'importateur.
  const net = t => t.normalize('NFC').replace(/[’ʼ]/g, "'").replace(/\s+/g, ' ').toLowerCase();
  const interdits = new Map(), permis = new Set(EXPRESSIONS_ORDINAIRES.map(net));
  for (const f of readdirSync(new URL('data/traductions', racine))) for (const p of lire('data/traductions/' + f).passages) {
    if (bloques.some(b => b.nom?.test(`${p.comparaison?.traduction} ${p.comparaison?.note}`))) for (const e of extraits(p.comparaison.note)) if (e.split(/\s+/).length >= 3) interdits.set(net(e), p.id);
    if (bloques.some(b => b.origine && b.adresses.some(a => a.test(p.temoin?.acces ?? '')))) for (const k of ['texte', 'translitteration']) interdits.set(net(p[k]), p.id);
  }
  const sources = lire('data/debat/sources.json'), interdites = sourcesBloquees(sources, bloques);
  for (const a of lire('data/debat/arguments.json')) for (const m of a.mots) { for (const x of phrases(m.autres_traductions)) if (bloques.some(b => b.nom?.test(x))) for (const e of extraits(x)) if (e.split(/\s+/).length >= 3) interdits.set(net(e), a.id); if (m.sources.some(s => interdites.get(s)?.origine)) { interdits.set(net(m.original), a.id); interdits.set(net(m.translitteration), a.id); } }
  assert.ok(interdits.size > 40, `trop peu d'extraits trouvés : ${interdits.size}`);
  const fuites = [];
  for (const f of readdirSync(new URL('site/src/generated', racine)).filter(f => f.endsWith('.json'))) for (const [chemin, t] of chaines(genere(f))) {
    const n = net(t);
    for (const [i, de] of interdits) if (!permis.has(i) && n.includes(i)) fuites.push(`${f}${chemin} : ${de} « ${i.slice(0, 50)} »`);
  }
  assert.deepEqual(fuites, []);
});

test('vraies données : les textes bloqués sont décrits, sans citation', { skip: !pret && 'lancer npm run importer' }, () => {
  for (const t of genere('textes.json').filter(t => bloques.some(b => b.id === t.id))) assert.deepEqual(extraits([t.manques, t.dependances, JSON.stringify(t.comptes)].join(' ')), [], t.id);
  assert.equal(sansCitation({ a: 'il dit « x »', url: '« gardé »' }).a, 'il dit [extrait non affiché]');
});

test('vraies données : aucun chemin vers data/raw, aucun compteur de vues', { skip: !pret && 'lancer npm run importer' }, () => {
  const v = genere('videos.json');
  assert.ok(!JSON.stringify(v).includes('data/raw'));
  assert.ok(v.every(x => !('vues' in x)));
});
