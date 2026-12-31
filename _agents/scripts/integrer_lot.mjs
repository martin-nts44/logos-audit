#!/usr/bin/env node
/**
 * Ajoute un lot d'arguments nouveaux et ses lignes de sources au registre (T-19).
 *   node integrer_lot.mjs <lot.json> [controles.json]
 * Applique d'abord les corrections du vérificateur (« avant » doit se trouver mot pour mot dans le texte),
 * ajoute ses sources neuves au lot, contrôle, ajoute, puis complète 04_Sources_et_References.md.
 */
import { execFileSync } from 'node:child_process';
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const racine = fileURLToPath(new URL('../../', import.meta.url)), [f, c] = process.argv.slice(2).map(x => resolve(x));
const lot = JSON.parse(readFileSync(f, 'utf8')), net = s => String(s ?? '').replace(/[|\n]+/g, ' ').replace(/\s+/g, ' ').trim();
const cle = u => String(u ?? '').replace(/^https?:\/\/(www\.)?/, '').replace(/#.*$/, '').replace(/\/$/, '');
let corriges = 0, perdues = 0;
if (c && existsSync(c)) {
  let n = Math.max(...lot.sources.map(s => Number(s.id.slice(2))));
  for (const k of JSON.parse(readFileSync(c, 'utf8'))) {
    const e = lot.entrees.find(x => x.id === k.id);
    if (!e) continue;
    for (const x of k.corrections ?? []) {
      if (e[x.champ]?.includes(x.avant)) { e[x.champ] = e[x.champ].replace(x.avant, () => x.apres); corriges++; }
      else { perdues++; console.log(`${k.id} ${x.champ} : introuvable « ${x.avant?.slice(0, 80)} »`); }
    }
    for (const x of k.faits ?? []) {
      if (!['exact', 'imprecis'].includes(x.constat) || !/^https?:/.test(x.url ?? '')) continue;
      let s = lot.sources.find(y => cle(y.url) === cle(x.url));
      if (!s) { s = { id: 'S-' + (++n), reference: net(x.reference), domaine: e.natures[0].replaceAll('_', ' '), statut: 'verifie', url: x.url.trim(), controle: `2026-12-31, CLAUDE : contrôle par un second agent, ${net(x.lu)}` }; lot.sources.push(s); }
      if (!e.sources.includes(s.id)) e.sources.push(s.id);
    }
  }
}
const citees = new Set(lot.entrees.flatMap(e => e.sources));
lot.sources = lot.sources.filter(s => citees.has(s.id)).map(s => ({ ...s, reference: net(s.reference), controle: net(s.controle) }));
writeFileSync(f, JSON.stringify(lot, null, 1) + '\n');
const sortie = execFileSync('node', [resolve(racine, '_agents/scripts/dossier.mjs'), 'ajouter', f], { encoding: 'utf8' });
const lignes = sortie.split('\n').filter(l => /^\| S-\d+ \|/.test(l)), reg = resolve(racine, '04_Sources_et_References.md');
if (lignes.length) writeFileSync(reg, readFileSync(reg, 'utf8').replace(/\r\n/g, '\n').trimEnd() + '\n' + lignes.join('\n') + '\n');
console.log(lot.lot, lot.entrees.length, 'entrées,', lignes.length, 'sources au registre,', corriges, 'corrections,', perdues, 'introuvables');
