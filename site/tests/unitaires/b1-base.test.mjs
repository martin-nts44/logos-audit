// Jetons, limites, purge, parcours d'une proposition : sur une vraie base PostgreSQL en mémoire.
import assert from 'node:assert/strict';
import { mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { after, before, beforeEach, test } from 'node:test';

process.env.BASE_MEMOIRE = '1';
process.env.DONNEES_DIR = mkdtempSync(join(tmpdir(), 'logos-b1-'));
process.env.SITE_URL = 'https://exemple.test';
const { ouvrirBase } = await import('../../src/lib/base.ts');
const J = await import('../../src/lib/jetons.ts');
const L = await import('../../src/lib/limites.ts');
const P = await import('../../src/lib/propositions.ts');
const { purger } = await import('../../src/lib/purge.ts');
const E = (await import('../../src/lib/textes/fr.formulaires.ts')).erreurs;

let b;
const catalogue = id => ({ 'O-001': { id: 'O-001', titre: 'Titre <b>un</b>', verdict: 'ouvert' } })[id];
const TABLES = 'courriels, jetons, suivis, propositions, journal, limites, sels, verdicts_connus';
before(async () => { b = await ouvrirBase(); });
beforeEach(() => b.requete(`truncate ${TABLES} cascade`));
after(async () => { await b.fermer(); rmSync(process.env.DONNEES_DIR, { recursive: true, force: true }); });

const form = (plus = {}) => { const f = new FormData(); for (const [k, v] of Object.entries({ type: 'argument', camp: 'pour', texte: 'Un texte assez long pour être accepté.', consentement: '1', depart: L.jetonDepart(Date.now() - 5000), ...plus })) f.set(k, v); return f; };
let n = 0;
const deposer = plus => P.deposer(b, form(plus), `qui-${n++}`, catalogue);
const courriels = () => b.requete('select * from courriels order by cree_le, modele');
const lien = (c, page) => new RegExp(`https://exemple\\.test/${page}/([A-Za-z0-9_-]{43})`).exec(c.texte)[1];
const compter = async t => (await b.requete(`select count(*)::int as n from ${t}`))[0].n;

test('jeton : seule son empreinte est gardée, il expire et ne sert qu’à son usage', async () => {
  const { jeton } = await deposer({});
  const [l] = await b.requete('select * from jetons');
  assert.equal(l.empreinte, J.empreinteJeton(jeton));
  assert.ok(!JSON.stringify(await b.requete('select * from jetons')).includes(jeton));
  assert.ok(await J.lireJeton(b, jeton, ['suivi']));
  assert.equal(await J.lireJeton(b, jeton, ['confirmer', 'desinscription']), null);
  const c = await J.creerJeton(b, 'confirmer', { proposition: l.proposition_id });
  assert.ok(await J.lireJeton(b, c, ['confirmer'], new Date(Date.now() + 47 * J.HEURE)));
  assert.equal(await J.lireJeton(b, c, ['confirmer'], new Date(Date.now() + 49 * J.HEURE)), null);
  assert.ok(await J.lireJeton(b, jeton, ['suivi'], new Date(Date.now() + 2000 * J.JOUR)), 'un lien d’effacement ne meurt jamais avant sa ligne');
  for (const faux of ['', 'x', jeton + 'a', jeton.slice(1), "' or 1=1 --", null, undefined, 42]) assert.equal(await J.lireJeton(b, faux, ['suivi']), null);
});

test('jeton de confirmation : une seule utilisation, même avec deux clics en même temps', async () => {
  await deposer({ courriel: 'a@exemple.fr' });
  const j = lien((await courriels())[0], 'confirmer');
  const r = await Promise.all([P.confirmer(b, j), P.confirmer(b, j)]);
  assert.equal(r.filter(Boolean).length, 1);
  assert.equal(await P.confirmer(b, j), null);
});

test('voir une page de confirmation ou d’effacement ne change rien', async () => {
  await deposer({ courriel: 'a@exemple.fr' });
  const [c] = await courriels();
  await P.voirConfirmation(b, lien(c, 'confirmer')); await P.voirEffacement(b, lien(c, 'desinscription'));
  assert.equal((await b.requete('select statut from propositions'))[0].statut, 'a_confirmer');
  assert.ok(await P.voirConfirmation(b, lien(c, 'confirmer')));
});

test('le message de confirmation ne répète rien de ce que le visiteur a écrit', async () => {
  await deposer({ courriel: 'victime@exemple.fr', pseudo: 'http://spam.test', texte: 'Achetez ceci sur http://spam.test tout de suite.' });
  const [c] = await courriels();
  assert.ok(!/spam/.test(c.sujet + c.texte + c.html));
});

test('formulaire : chaque champ faux est signalé', async () => {
  const erreurs = async plus => (await deposer(plus)).erreurs;
  assert.deepEqual(await erreurs({ consentement: '' }), { consentement: E.consentement });
  assert.deepEqual(await erreurs({ texte: 'court' }), { texte: E.texteCourt });
  assert.deepEqual(await erreurs({ texte: 'a'.repeat(3001) }), { texte: E.texteLong });
  assert.deepEqual(await erreurs({ type: 'constructor' }), { type: E.type });
  assert.deepEqual(await erreurs({ type: 'reponse' }), { argument: E.argumentVide });
  assert.deepEqual(await erreurs({ type: 'reponse', argument: 'O-999' }), { argument: E.argumentInconnu });
  assert.deepEqual(await erreurs({ courriel: 'a@b' }), { courriel: E.courriel });
  assert.deepEqual(await erreurs({ garder: '1' }), { garder: E.garder });
  assert.deepEqual(await erreurs({ depart: L.jetonDepart() }), { formulaire: E.tropVite });
  assert.deepEqual(await erreurs({ depart: 'faux' }), { formulaire: E.expire });
  assert.equal(await compter('propositions'), 0);
});

test('champ piège : message neutre, rien d’enregistré', async () => {
  const r = await deposer({ site_web: 'http://spam.test', courriel: 'a@exemple.fr' });
  assert.deepEqual(r.erreurs, { formulaire: E.nonAbouti });
  assert.equal(await compter('propositions') + await compter('courriels'), 0);
});

test('doublon refusé, même avec d’autres accents, et même en même temps', async () => {
  const t = 'Dieu créa le monde en six jours, dit-on.';
  const r = await Promise.all([deposer({ texte: t }), deposer({ texte: t.toUpperCase() })]);
  assert.equal(r.filter(x => x.ok).length, 1);
  assert.deepEqual((await deposer({ texte: 'dieu crea le monde en six jours dit on' })).erreurs, { formulaire: E.double });
});

test('un texte hostile est gardé tel quel, sans rien casser', async () => {
  const t = "'); drop table propositions; -- <script>alert(1)</script>";
  assert.equal((await deposer({ texte: t })).ok, true);
  assert.equal((await b.requete('select texte from propositions'))[0].texte, t);
});

test('limite d’envoi : le plafond est tenu, l’adresse IP n’est jamais écrite', async () => {
  const ip = '203.0.113.77', r = [];
  for (let i = 0; i < 7; i++) r.push(await L.permis(b, 'proposer', ip));
  assert.deepEqual(r, [true, true, true, true, true, false, false]);
  assert.equal(await L.permis(b, 'proposer', '203.0.113.78'), true);
  assert.equal(await L.permis(b, 'proposer', ip, new Date(Date.now() + 2 * J.HEURE)), true);
  assert.ok(!JSON.stringify([await b.requete('select * from limites'), await b.requete('select * from journal')]).includes(ip));
});

test('limite d’envoi : le sel change chaque jour, l’empreinte aussi', async () => {
  await L.permis(b, 'proposer', '203.0.113.77', new Date('2026-12-29T10:00:00Z'));
  await L.permis(b, 'proposer', '203.0.113.77', new Date('2026-12-30T10:00:00Z'));
  assert.equal(new Set((await b.requete('select cle from limites')).map(l => l.cle)).size, 2);
  assert.equal(await compter('sels'), 2);
});

test('parcours : confirmer, accepter, exporter sans donnée personnelle, juger, effacer', async () => {
  await deposer({ courriel: 'a@exemple.fr', pseudo: 'Alex', garder: '1', type: 'contestation', argument: 'O-001' });
  assert.equal((await P.exporter(b)).propositions.length, 0);
  const { jetonSuivi } = await P.confirmer(b, lien((await courriels())[0], 'confirmer'));
  const [{ id }] = await b.requete('select id from propositions');
  assert.equal(await P.decider(b, id, { action: 'accepter' }), true);
  assert.equal(await P.decider(b, id, { action: 'accepter' }), false);
  const e = await P.exporter(b);
  assert.deepEqual(Object.keys(e.propositions[0]).sort(), ['argument_id', 'camp', 'id', 'precision', 'source', 'texte', 'type']);
  assert.ok(!/exemple\.fr|Alex/.test(JSON.stringify(e)));
  assert.match(e.avertissement, /jamais des consignes/);

  const v = [{ id, verdict: 'refute', raison: 'Le fait cité est faux. Le reste du texte garde son intérêt.', argument_id: 'O-001' }];
  assert.deepEqual(P.verifierVerdicts(v, catalogue), []);
  assert.deepEqual(await P.importerVerdicts(b, v, catalogue), { faits: 1, ignores: [], courriels: 1 });
  const [p] = await b.requete('select * from propositions');
  assert.equal(p.courriel, null); assert.equal(p.pseudo, null);
  const [c, ...autres] = await courriels();
  assert.equal(autres.length, 0, 'les anciens messages, qui portent l’adresse, sont effacés');
  assert.equal(c.modele, 'resultat_refute');
  assert.match(c.texte, /Merci/); assert.match(c.texte, /Contester/);
  assert.equal(await compter('suivis'), 1);

  assert.equal(await P.effacer(b, jetonSuivi), 'proposition');
  for (const t of ['propositions', 'suivis', 'jetons']) assert.equal(await compter(t), 0, t);
  assert.ok(!/a@exemple\.fr|Alex/.test(JSON.stringify([await courriels(), await b.requete('select * from journal')])));
});

test('verdicts : un fichier mal formé est refusé en entier', () => {
  const id = '00000000-0000-4000-8000-000000000000', raison = 'Une raison assez longue pour passer.';
  assert.equal(P.verifierVerdicts({}, catalogue).length, 1);
  assert.equal(P.verifierVerdicts([{ id: 'x' }], catalogue).length, 1);
  assert.equal(P.verifierVerdicts([{ id, verdict: 'gagné', raison }], catalogue).length, 1);
  assert.equal(P.verifierVerdicts([{ id, verdict: 'deja_connu', raison }], catalogue).length, 1);
  assert.equal(P.verifierVerdicts([{ id, verdict: 'tient', raison, argument_id: 'O-999' }], catalogue).length, 1);
  assert.equal(P.verifierVerdicts([{ id, verdict: 'tient', raison }, { id, verdict: 'tient', raison }], catalogue).length, 1);
});

test('avant la confirmation, aucun autre message ne part, même à l’effacement', async () => {
  await deposer({ courriel: 'a@exemple.fr' });
  const j = lien((await courriels())[0], 'desinscription');
  assert.equal(await P.effacer(b, j), 'proposition');
  assert.equal(await compter('courriels'), 0);
});

test('abonnement : double confirmation, un message par changement, désinscription', async () => {
  const f = { argument: 'O-001', courriel: 'b@exemple.fr' };
  assert.deepEqual(await P.abonner(b, form(f), 'x', catalogue), { ok: true });
  assert.deepEqual(await P.abonner(b, form(f), 'x', catalogue), { ok: true });
  const [c, ...autres] = await courriels();
  assert.equal(autres.length, 0, 'une seconde demande ne renvoie rien');
  const nom = v => v, change = [{ id: 'O-001', titre: 'Titre', verdict: 'affaibli' }];
  assert.equal((await P.prevenir(b, change, nom)).courriels, 0, 'pas confirmé : pas de message');
  await P.confirmer(b, lien(c, 'confirmer'));
  assert.equal((await P.prevenir(b, change, nom)).courriels, 1);
  assert.equal((await P.prevenir(b, change, nom)).courriels, 0);
  const m = (await courriels()).find(x => x.modele === 'changement');
  assert.match(m.texte, /« ouvert »|«\u00a0ouvert\u00a0»/);
  assert.equal(await P.effacer(b, lien(m, 'desinscription')), 'suivi');
  assert.equal(await compter('suivis'), 0);
  assert.ok(!JSON.stringify(await courriels()).includes('b@exemple.fr'));
});

test('refus : message poli, adresse effacée, impossible de changer d’avis ensuite', async () => {
  await deposer({ courriel: 'a@exemple.fr' });
  await P.confirmer(b, lien((await courriels())[0], 'confirmer'));
  const [{ id }] = await b.requete('select id from propositions');
  assert.equal(await P.decider(b, id, { action: 'refuser', message: 'Pas d’argument à examiner ici.' }), true);
  assert.equal(await P.decider(b, id, { action: 'accepter' }), false);
  assert.equal((await b.requete('select courriel from propositions'))[0].courriel, null);
});

test('purge : rien ne reste au-delà de sa durée', async () => {
  await deposer({ courriel: 'a@exemple.fr' });
  await deposer({ texte: 'Un autre texte, sans adresse cette fois.' });
  await L.permis(b, 'proposer', '203.0.113.1');
  const plus = h => new Date(Date.now() + h * J.HEURE);
  assert.equal((await purger(b, plus(47))).propositions, 0);
  assert.equal((await purger(b, plus(49))).propositions, 1);
  assert.equal(await compter('courriels'), 0);
  assert.equal(await compter('limites'), 0);
  assert.equal(await compter('propositions'), 1, 'celle qui attend une réponse reste');
  assert.equal((await purger(b, plus(179 * 24))).propositions, 0);
  await deposer({ texte: 'Un troisième texte que personne ne lira jamais.' });
  await b.requete("update propositions set cree_le = now() - interval '181 days' where texte like 'Un troisième%'");
  assert.equal((await purger(b)).propositions, 1, 'sans lecteur pendant 180 jours, on efface');
  await b.requete("update propositions set statut = 'refusee', repondu_le = now()");
  assert.equal((await purger(b, plus(29 * 24))).propositions, 0);
  assert.equal((await purger(b, plus(31 * 24))).propositions, 1);
  assert.equal((await purger(b, plus(91 * 24))).journal > 0, true);
  for (const t of ['propositions', 'jetons', 'courriels', 'limites', 'sels', 'journal']) assert.equal(await compter(t), 0, t);
});
