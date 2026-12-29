#!/usr/bin/env node
/** Après un import : compare les verdicts au dernier passage et prépare un e-mail pour chaque abonné concerné. npm run prevenir */
import { avecBase, fiches } from './outils/commun.mjs';
import { prevenir } from '../src/lib/propositions.ts';
import { verdicts } from '../src/lib/textes/fr.pages.ts';

await avecBase(async b => {
  const r = await prevenir(b, fiches().liste, v => verdicts[v]?.nom ?? v);
  console.log(`${r.changes.length} verdict(s) changé(s)${r.changes.length ? ` (${r.changes.join(', ')})` : ''}, ${r.courriels} e-mail(s) dans la boîte locale.`);
});
