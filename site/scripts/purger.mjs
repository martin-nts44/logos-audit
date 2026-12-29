#!/usr/bin/env node
/** Efface ce qui a dépassé sa durée de conservation. Le site le fait aussi tout seul, au démarrage puis toutes les heures. */
import { avecBase } from './outils/commun.mjs';
import { purger } from '../src/lib/purge.ts';

await avecBase(async b => {
  const r = await purger(b);
  console.log('Purge faite. Effacés : ' + Object.entries(r).map(([k, n]) => `${k} ${n}`).join(', ') + '.');
});
