// Versions d'un argument tenté deux fois : version 1, puis 2, puis 3. Sur un cas fabriqué.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { versionsDe } from '../../scripts/outils/versions.mjs';

const e = { argument: 'a1', cible: 'c1', reponse: 'r1', replique: 'q1' };
const avisDe = (j, juge, version) => ({ juge, verdict: j.verdict, version });
const juges = verdict => ({ claude: { verdict }, codex: { verdict }, verdict });
const t2 = { version: 2, lot: 'R-01', argument: 'a2', cible: 'c2', reponse: 'r2', replique: 'q2', avant: 'ouvert', change: true, fragile: true, sources: ['S-2'], ...juges('affaibli') };
const t3 = { version: 3, lot: 'R-12', reponse: 'r3', replique: 'q3', neuf: 'n', avant: 'affaibli', change: false, fragile: false, sources: ['S-3'], ...juges('affaibli') };
const v1 = { verdict: 'ouvert', avis: [] };

test('trois versions : toutes gardées dans l’ordre, les corrections suivent', () => {
  const x = versionsDe(e, v1, { ...t3, historique: [t2] }, avisDe);
  assert.deepEqual(x.versions.map(v => [v.numero, v.argument, v.cible, v.reponse]), [[1, 'a1', 'c1', 'r1'], [2, 'a2', 'c2', 'r2'], [3, 'a2', 'c2', 'r3']]);
  assert.deepEqual(x.versions[2].avis.map(a => a.version), [3, 3]);
  assert.equal(x.courante.numero, 3);
  assert.equal(x.cible, 'c2');
  assert.deepEqual(x.tentatives.map(t => [t.lot, t.fragile, t.neuf]), [['R-01', true, undefined], ['R-12', false, 'n']]);
  assert.deepEqual(x.sources, ['S-2', 'S-3']);
});

test('troisième version pas encore jugée : la deuxième reste en vigueur', () => {
  const x = versionsDe(e, v1, { ...t3, claude: null, codex: null, verdict: null, cible: 'c3', historique: [t2] }, avisDe);
  assert.equal(x.courante.numero, 2);
  assert.equal(x.cible, 'c2');
  assert.equal(x.tentatives[1].apres, null);
});
