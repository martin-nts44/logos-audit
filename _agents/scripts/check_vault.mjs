#!/usr/bin/env node
/**
 * node _agents/scripts/check_vault.mjs [--root dossier | --self-test]
 * §9 : les fiches sont les .md sous les dossiers racine 01_*, 02_*, 03_*
 * (sous-dossiers compris), plus 00_INDEX.md et 04_Sources_et_References.md.
 * L'index est dispensé du lien vers lui-même. Toutes les notes, y compris
 * celles des agents, participent aux contrôles des noms, liens et citations.
 * YAML limité au gabarit du protocole (scalaires, tags en ligne ou en bloc).
 * Les ancres des notes sont contrôlées sur les titres Markdown et les ^blocs.
 */
import { readdirSync, readFileSync } from 'node:fs';
import { posix, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('../../', import.meta.url));
const index = '00_INDEX.md';
const registry = '04_Sources_et_References.md';
const ignored = new Set(['.git', '.lake', '.obsidian', 'node_modules', '.trash', 'raw', '_tmp', '.tmp', 'test-results', '.claude']);
const fold = s => s.normalize('NFC').toLowerCase();
const isContent = f => f === index || f === registry || /^0[123]_[^/]*\//.test(f);

function* files(dir, prefix = '') {
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    if (ignored.has(fold(entry.name))) continue;
    const name = prefix + entry.name;
    if (entry.isDirectory()) yield* files(resolve(dir, entry.name), name + '/');
    else if (entry.isFile()) yield name;
  }
}

// Conserver les numéros de ligne. Les identifiants sont souvent cités
// entre accents graves dans le coffre, donc seul le contrôle des liens
// masque aussi le code en ligne. Les commentaires et blocs masquent les deux.
function markdown(text) {
  const hide = s => s.replace(/[^\n]/g, ' ');
  const fenced = /^(?:[ \t]*>[ \t]?)*[ \t]*(?<fence>`{3,}(?!`)(?=[^`\n]*$)|~{3,})[^\n]*\n[\s\S]*?(?:^(?:[ \t]*>[ \t]?)*[ \t]*\k<fence>[`~]*[ \t]*$|(?![\s\S]))/;
  const comment = /<!--[\s\S]*?(?:-->|(?![\s\S]))/;
  const inline = /(?<!`)(?<ticks>`+)(?!`)(?:(?!\n[ \t]*\n)[\s\S])*?(?<!`)\k<ticks>(?!`)/;
  const indented = /^(?: {4}|\t)[^\n]*/;
  const tokens = new RegExp([fenced, comment, inline, indented].map(r => r.source).join('|'), 'gm');
  const citations = text.replace(tokens, (s, ...args) => args.at(-1).ticks ? s : hide(s));
  const links = text.replace(tokens, hide);
  return { citations: citations.split('\n'), links: links.split('\n') };
}

const anchorKey = s => fold(s.trim()).replace(/[`*_~]/g, '').replace(/\s+/g, ' ');

function anchors(lines) {
  const found = new Set();
  for (const [i, line] of lines.entries()) {
    const heading = /^\s*(?:>\s*)*#{1,6}\s+(.+)$/.exec(line);
    if (heading) found.add(anchorKey(heading[1].replace(/\s+#+\s*$/, '')));
    if (i && /^(?:=+|-+)\s*$/.test(line)) found.add(anchorKey(lines[i - 1]));
    const block = /(?:^|\s)(\^[\w-]+)\s*$/.exec(line);
    if (block) found.add(anchorKey(block[1]));
  }
  return found;
}

const schema = new Map([
  ['titre', null], ['domaine', null],
  ['statut_epistemique', ['prouve', 'probabiliste', 'debattu', 'metaphysique', 'methodologie', 'non_evalue']],
  ['auteur_initial', ['claude', 'codex']],
  ['verifie_par', ['aucun', 'claude', 'codex', 'humain']],
  ['confiance', ['faible', 'moyenne', 'elevee', 'non_evaluee']],
  ['derniere_maj', null], ['tags', null],
]);

function validDate(value) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const date = new Date(value);
  return Number.isFinite(+date) && date.toISOString().startsWith(value);
}

// Accepter les commentaires extérieurs aux guillemets, y compris après un tag.
function yamlLine(line) {
  return line.replace(/"(?:\\.|[^"\\])*"|'(?:''|[^'])*'|(?:^|\s)#.*$/g,
    token => token.trimStart().startsWith('#') ? '' : token).trimEnd();
}

function checkYaml(lines, report) {
  if (lines[0].trimEnd() !== '---') return report(1, 'YAML absent');
  const end = lines.findIndex((s, i) => i > 0 && s.trimEnd() === '---');
  if (end < 0) return report(1, 'YAML non fermé');
  const seen = new Set();
  for (let i = 1; i < end; i++) {
    const line = yamlLine(lines[i]);
    if (!line) continue;
    const entry = /^([^:\s][^:]*):(?:\s+(.*))?$/.exec(line);
    if (!entry) {
      report(i + 1, 'YAML invalide');
      continue;
    }
    const key = entry[1].trim().replace(/^(["'])(.*)\1$/, '$2');
    const raw = entry[2] ?? '';
    const value = raw.replace(/^(["'])(.*)\1$/, '$2');
    if (seen.has(key)) report(i + 1, 'clé répétée ' + key);
    seen.add(key);
    const allowed = schema.get(key);
    if (allowed === undefined) report(i + 1, 'clé inconnue ' + key);
    else if (allowed && !allowed.includes(value)) report(i + 1, key + ' invalide');
    else if (key === 'derniere_maj' && !validDate(value)) report(i + 1, 'derniere_maj invalide');
    else if (key === 'tags') {
      const start = i;
      let list = /^\[(?:[^"\[\]']|"(?:\\.|[^"\\])*"|'(?:''|[^'])*')*\]$/.test(raw);
      if (!raw) {
        while (i + 1 < end) {
          const item = yamlLine(lines[i + 1]);
          if (item && !/^ *-(?:\s+.+)?$/.test(item)) break;
          if (item) list = true;
          i++;
        }
      }
      if (!list) report(start + 1, 'tags doit être une liste');
    }
  }
  for (const key of schema.keys()) if (!seen.has(key)) report(1, 'clé manquante ' + key);
}

function checkRegistry(lines, ids, report) {
  // Table du registre : ID | Référence | Domaine | Statut | URL / DOI | Contrôlé…
  for (const [i, line] of lines.entries()) {
    const cells = line.trim().replace(/^\|/, '').split(/(?<!\\)\|/).map(s => s.trim());
    const [id, , , status = '', url = '', control = ''] = cells;
    if (!/^S-\d{3,4}$/.test(id) || cells.length < 2) continue;
    if (ids.has(id)) report(i + 1, id + ' en double (ligne ' + ids.get(id) + ')');
    else ids.set(id, i + 1);
    if (status === 'verifie') {
      if (!/https?:\/\/[^\s/<>()]+/i.test(url)) report(i + 1, id + ' sans URL');
      if (!/[\p{L}\d]/u.test(control)) report(i + 1, id + ' sans contrôle');
    } else if (status !== 'a_verifier') report(i + 1, id + ' statut invalide');
  }
}

function audit(dir) {
  const errors = [];
  const notes = new Map();
  const names = new Map();
  const targets = new Map();
  const ids = new Map();
  const linked = new Set();
  for (const file of [...files(dir)].sort()) {
    // Obsidian accepte un chemin complet, un suffixe unique ou le nom seul.
    const parts = fold(file).split('/');
    while (parts.length) {
      const suffix = parts.join('/');
      targets.set(suffix, targets.has(suffix) ? null : file);
      parts.shift();
    }
    if (!/\.md$/i.test(file)) continue;
    const name = posix.basename(file);
    const report = (line, message) => errors.push(file + ':' + line + ' ' + message);
    if (names.has(fold(name))) report(1, 'nom en double avec ' + names.get(fold(name)));
    names.set(fold(name), file);
    if (/\s/.test(name)) report(1, 'espace dans le nom');
    if (/\p{M}/u.test(name.normalize('NFD'))) report(1, 'accent dans le nom');
    const text = readFileSync(resolve(dir, file), 'utf8').replace(/^\uFEFF/, '').replace(/\r\n?/g, '\n');
    if (isContent(file)) checkYaml(text.split('\n'), report);
    const { citations, links } = markdown(text);
    notes.set(file, { citations, links, anchors: anchors(citations), report });
    if (file === registry) checkRegistry(citations, ids, report);
  }
  for (const required of [index, registry]) {
    if (!notes.has(required)) errors.push(required + ':1 fichier absent');
  }
  for (const [file, { citations, links, report }] of notes) {
    for (const [i, line] of links.entries()) {
      for (const [, body] of line.matchAll(/(?<!\\)\[\[([^\]\n]+)\]\]/g)) {
        const [name, ...sections] = body.split(/\\?\|/, 1)[0].split('#');
        const path = fold(name.trim().replaceAll('\\', '/'));
        const key = /^\.\.?\//.test(path) ? posix.join(fold(posix.dirname(file)), path)
          : path.replace(/^\//, '');
        const target = !path && sections.length ? file
          : targets.has(key + '.md') ? targets.get(key + '.md') : targets.get(key);
        if (!target) report(i + 1, 'lien ' + (target === null ? 'ambigu ' : 'cassé ') + body);
        else if (notes.has(target) && sections.some(s => s && !notes.get(target).anchors.has(anchorKey(s)))) {
          report(i + 1, 'ancre absente ' + body);
        } else if (file === index) linked.add(target);
      }
      // Une citation répétée sur la même ligne a une seule localisation.
      for (const id of new Set(citations[i].match(/\bS-\d{3,4}\b/g))) {
        if (!ids.has(id)) report(i + 1, id + ' absent du registre');
      }
    }
  }
  for (const [file, { report }] of notes) {
    if (isContent(file) && file !== index && !linked.has(file)) report(1, 'sans lien depuis ' + index);
  }
  return { errors, count: notes.size };
}

function main(args) {
  if (args.length && (args.length !== 2 || args[0] !== '--root' || !args[1])) {
    throw new Error('usage : node check_vault.mjs [--root dossier | --self-test]');
  }
  const { errors, count } = audit(args.length ? resolve(args[1]) : root);
  for (const error of errors) console.log(error);
  console.log(count + ' fichiers Markdown, ' + errors.length + ' anomalie(s).');
  return errors.length ? 1 : 0;
}

// Test de bout en bout, sans dépendance ni fixture permanente (Node 24.4+).
async function selfTest() {
  const { default: assert } = await import('node:assert/strict');
  const { spawnSync } = await import('node:child_process');
  const { mkdtempDisposableSync, mkdirSync, writeFileSync } = await import('node:fs');
  const { tmpdir } = await import('node:os');
  const tmp = mkdtempDisposableSync(resolve(tmpdir(), 'logos-audit-'));
  try {
    const put = (name, data) => {
      mkdirSync(resolve(tmp.path, posix.dirname(name)), { recursive: true });
      writeFileSync(resolve(tmp.path, name), data.replaceAll('\n', '\r\n'));
    };
    const run = (status, expected) => {
      const result = spawnSync(process.execPath, [fileURLToPath(import.meta.url), '--root', tmp.path],
        { cwd: tmpdir(), encoding: 'utf8' });
      assert.equal(result.status, status, result.stderr + result.stdout);
      const lines = result.stdout.trim().split(/\r?\n/);
      const summary = lines.pop();
      assert.deepEqual(lines.sort(), expected.sort());
      console.log(summary);
    };
    const header = [
      '---', 'titre: "A # B"', 'domaine: logique', 'statut_epistemique: prouve',
      'auteur_initial: codex', 'verifie_par: aucun', 'confiance: faible',
      'derniere_maj: "2024-02-29" # bissextile', 'tags: [a, b]', '---', '',
    ].join('\n');
    const source = '| S-001 | A | B | verifie | https://example.org | 2024-02-29, test, titre |\n';
    const note = '03_Test/Fiche.md';
    put(index, header + '[[Fiche#Titre|lire]] [[04_Sources_et_References]]');
    put(registry, header + source + '| S-002 | A | B | a_verifier | | |');
    put('assets/a.svg', '');
    put(note, header.replace('[a, b]', '\n  - a\n  - b') + [
      '# Titre', '[[#Titre]] ![[assets/a.svg|20]] [[00_INDEX|Accueil]] `S-001` S-002',
      '`[[Ignore]]` ``[[Ignore]]``', '```md', '[[Ignore]]', '```',
      '~~~', '![[Ignore]]', '~~~', '<!-- [[Ignore]]', '[[Ignore]] -->',
      '', '    [[Ignore]]', '', 'cible ^id', '[[#^id]]',
    ].join('\n'));
    for (const dir of ignored) put(dir + '/Fiche.md', '[[Ignore]]');
    run(0, []);

    put(index, header + '[[04_Sources_et_References]] `[[Fiche]]`\n[[X|alias]] [[Y#titre]] ![[Z]] [[#Absent]]');
    put(registry, header + source + '| S-001 | A | B | inconnu | | |\n| S-002 | A | B | verifie | | — |');
    put(note, [
      '---', 'autre: vide', 'domaine: logique', 'statut_epistemique: x',
      'auteur_initial: x', 'verifie_par: x', 'confiance: x', 'derniere_maj: 2025-02-29',
      'tags: "[]"', '---', '`S-999` et S-999',
    ].join('\n'));
    put('a/A é.md', '');
    put('b/a É.MD', '');
    run(1, [
      ...['X|alias', 'Y#titre', 'Z'].map(link => index + ':12 lien cassé ' + link),
      index + ':12 ancre absente #Absent',
      registry + ':12 S-001 en double (ligne 11)', registry + ':12 S-001 statut invalide',
      registry + ':13 S-002 sans URL', registry + ':13 S-002 sans contrôle',
      ...['1 clé manquante titre', '2 clé inconnue autre', '4 statut_epistemique invalide',
        '5 auteur_initial invalide', '6 verifie_par invalide', '7 confiance invalide',
        '8 derniere_maj invalide', '9 tags doit être une liste', '11 S-999 absent du registre',
        '1 sans lien depuis 00_INDEX.md'].map(error => note + ':' + error),
      'a/A é.md:1 espace dans le nom', 'a/A é.md:1 accent dans le nom',
      'b/a É.MD:1 espace dans le nom', 'b/a É.MD:1 accent dans le nom',
      'b/a É.MD:1 nom en double avec a/A é.md',
    ]);
    console.log('Les cinq familles de contrôles et les deux codes de sortie sont vérifiés.');
  } finally {
    tmp.remove();
  }
}

try {
  const args = process.argv.slice(2);
  if (args.length === 1 && args[0] === '--self-test') await selfTest();
  else process.exitCode = main(args);
} catch (error) {
  console.error('check_vault.mjs:1 ' + error.message);
  process.exitCode = 1;
}
