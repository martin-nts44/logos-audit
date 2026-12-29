#!/usr/bin/env node
/** Résume tests/.tmp/resultats-N.json (premier argument : nombre de lots) : comptes par fichier, puis chaque échec sur une ligne. --tout : messages plus longs. */
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { TMP } from './lancer.mjs';

const long = process.argv.includes('--tout') ? 1500 : 330;
const lots = Number(process.argv.find(a => /^\d$/.test(a)) ?? 1);
const comptes = {}, echecs = [];
const voir = (s, fichier) => {
  for (const x of s.specs ?? []) for (const t of x.tests) {
    const c = comptes[fichier] ??= { reussis: 0, rates: 0, sautes: 0 };
    const d = t.results.at(-1);
    if (!d || d.status === 'skipped') { c.sautes++; continue; }
    if (d.status === 'passed') { c.reussis++; continue; }
    c.rates++;
    for (const e of d.errors ?? []) {
      const m = e.message.replace(/\u001b\[[0-9;]*m/g, '');
      // Ce qui compte : le titre de l'erreur et les lignes reçues.
      const recu = m.split('\n').filter(l => /^\s*\+ {2,}|Received|Locator|Timeout/.test(l)).join(' ').replace(/\s+/g, ' ');
      echecs.push(`[${t.projectName}] ${x.title} | ${m.split('\n')[0]} ${recu}`.slice(0, long));
    }
  }
  for (const c of s.suites ?? []) voir(c, fichier);
};
for (let i = 0; i < lots; i++) { const r = JSON.parse(readFileSync(join(TMP, `resultats-${i}.json`), 'utf8')); for (const s of r.suites) voir(s, s.file.split('/').pop()); }
console.table(comptes);
for (const e of echecs) console.log('- ' + e);
