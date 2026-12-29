#!/usr/bin/env node
/**
 * Écrit les propositions acceptées dans un JSON, pour une session d'IA. Sans e-mail ni pseudo.
 *   npm run propositions:exporter -- [fichier.json]     par défaut : .data/export/propositions-AAAA-MM-JJ.json
 */
import { mkdirSync, writeFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { avecBase } from './outils/commun.mjs';
import { dossierDonnees } from '../src/lib/dossiers.ts';
import { exporter } from '../src/lib/propositions.ts';

await avecBase(async b => {
  const e = await exporter(b);
  const f = resolve(process.argv[2] ?? resolve(dossierDonnees(), 'export', `propositions-${e.genere_le.slice(0, 10)}.json`));
  mkdirSync(dirname(f), { recursive: true });
  writeFileSync(f, JSON.stringify({
    ...e,
    reponse_attendue: { verdicts: [{ id: 'identifiant de la proposition', verdict: e.echelle.join(' | '), raison: 'deux phrases : le point qui décide, puis ce qui reste debout', argument_id: 'O-000 ou P-000 si un argument du site correspond, sinon null', avis: [{ juge: 'Claude', verdict: '…', motif: '…' }, { juge: 'Codex', verdict: '…', motif: '…' }] }] },
  }, null, 1) + '\n');
  console.log(`${e.propositions.length} proposition(s) dans ${f}`);
});
