#!/usr/bin/env node
/**
 * Enregistre les verdicts des juges et prépare les e-mails de résultat dans la boîte locale.
 *   npm run propositions:verdicts -- verdicts.json
 * Forme : [{ id, verdict, raison, argument_id?, avis? }], ou un objet avec une liste « verdicts ». Si une ligne est fausse, rien n'est enregistré.
 */
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { avecBase, fiches } from './outils/commun.mjs';
import { importerVerdicts, verifierVerdicts } from '../src/lib/propositions.ts';

if (!process.argv[2]) { console.error('Donnez le fichier : npm run propositions:verdicts -- verdicts.json'); process.exit(1); }
await avecBase(async b => {
  let brut;
  try { brut = JSON.parse(readFileSync(resolve(process.argv[2]), 'utf8').replace(/^\uFEFF/, '')); } catch (e) { throw new Error(`fichier illisible (${e.message})`); }
  const liste = Array.isArray(brut) ? brut : brut?.verdicts;
  const { catalogue } = fiches();
  const erreurs = verifierVerdicts(liste, catalogue);
  if (erreurs.length) throw new Error(`rien n'est enregistré, ${erreurs.length} erreur(s) :\n- ${erreurs.join('\n- ')}`);
  const r = await importerVerdicts(b, liste, catalogue);
  console.log(`${r.faits} verdict(s) enregistré(s), ${r.courriels} e-mail(s) dans la boîte locale.`);
  for (const i of r.ignores) console.log('Ignoré : ' + i);
});
