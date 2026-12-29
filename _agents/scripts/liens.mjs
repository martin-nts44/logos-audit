#!/usr/bin/env node
/**
 * node _agents/scripts/liens.mjs
 * Contrôle les liens Markdown relatifs [texte](chemin#ancre) de tout le dépôt : fichier présent, ancre présente.
 * Les liens Obsidian [[...]] sont contrôlés par check_vault.mjs. Les adresses web ne sont pas testées.
 */
import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs';
import { dirname, relative, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { ancre } from './dossier.mjs';

const racine = fileURLToPath(new URL('../../', import.meta.url));
const ignores = new Set(['.git', '.lake', '.obsidian', 'node_modules', '_tmp', '.trash', 'raw', '.tmp', 'test-results']);

function* notes(dossier) {
  for (const e of readdirSync(dossier, { withFileTypes: true })) {
    if (ignores.has(e.name)) continue;
    const chemin = resolve(dossier, e.name);
    if (e.isDirectory()) yield* notes(chemin);
    else if (e.name.endsWith('.md')) yield chemin;
  }
}

const sansCode = t => t.replace(/^```[\s\S]*?^```/gm, m => m.replace(/[^\n]/g, '')).replace(/`[^`\n]*`/g, '');
const ancres = new Map();
function ancresDe(fichier) {
  if (!ancres.has(fichier)) {
    const vues = new Map();
    const liste = new Set();
    for (const [, titre] of readFileSync(fichier, 'utf8').replace(/\r/g, '').replace(/^```[\s\S]*?^```/gm, '').matchAll(/^#{1,6} (.+)$/gm)) {
      const a = ancre(titre.replace(/\[([^\]]*)\]\([^)]*\)/g, '$1').replace(/[*`]/g, '').trim());
      const n = vues.get(a) ?? 0;
      vues.set(a, n + 1);
      liste.add(n ? `${a}-${n}` : a);
    }
    ancres.set(fichier, liste);
  }
  return ancres.get(fichier);
}

let total = 0;
const erreurs = [];
for (const fichier of notes(racine)) {
  const lignes = sansCode(readFileSync(fichier, 'utf8').replace(/\r/g, '')).split('\n');
  for (const [i, ligne] of lignes.entries()) {
    for (const [, cible] of ligne.matchAll(/\]\(([^)\s]+)\)/g)) {
      if (/^[a-z]+:/i.test(cible)) continue;
      total++;
      const [chemin, a] = decodeURIComponent(cible).split('#');
      const but = chemin ? resolve(dirname(fichier), chemin) : fichier;
      const ou = `${relative(racine, fichier)}:${i + 1}`;
      if (!existsSync(but)) erreurs.push(`${ou} fichier absent ${cible}`);
      else if (a && statSync(but).isFile() && but.endsWith('.md') && !ancresDe(but).has(a)) erreurs.push(`${ou} ancre absente ${cible}`);
    }
  }
}
for (const e of erreurs) console.log(e);
console.log(`${total} liens relatifs, ${erreurs.length} erreur(s).`);
process.exitCode = erreurs.length ? 1 : 0;
