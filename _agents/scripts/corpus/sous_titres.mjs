#!/usr/bin/env node
/**
 * Sous-titres du corpus (T-10). La vidéo n'est jamais téléchargée.
 *
 *   node _agents/scripts/corpus/sous_titres.mjs telecharger V-01 h6rmg7L-3FI [langue]   métadonnées et sous-titres (outil libre yt-dlp, lancé par uvx)
 *   node _agents/scripts/corpus/sous_titres.mjs texte                                   écrit data/raw/videos/V-xx.txt, horodaté, et affiche la couverture
 *
 * V-xx.txt vient des sous-titres humains quand ils existent, sinon des automatiques.
 * V-xx.auto.txt garde alors les automatiques, pour comparer.
 */
import { spawnSync } from 'node:child_process';
import { existsSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { racine, sha256 } from './commun.mjs';

const dossier = resolve(racine, 'data/raw/videos');
const ytdlp = args => spawnSync('uvx', ['yt-dlp', '--js-runtimes', 'node', '--skip-download', '--no-warnings', ...args],
  { cwd: dossier, stdio: 'inherit' }).status;
const horodate = s => [s >= 3600 && Math.floor(s / 3600), Math.floor(s / 60) % 60, s % 60]
  .filter(x => x !== false).map((x, i) => i ? String(x).padStart(2, '0') : x).join(':');

/** Regroupe les mots par tranches d'environ 20 secondes. */
export function versTexte(json, pas = 20) {
  const lignes = [];
  for (const ev of json.events ?? []) {
    const t = (ev.segs ?? []).map(s => s.utf8).join('').replace(/\s+/g, ' ').trim();
    if (!t) continue;
    const s = Math.floor(ev.tStartMs / 1000);
    const d = lignes.at(-1);
    if (d && s - d.s < pas) d.t += ' ' + t; else lignes.push({ s, t });
  }
  return { texte: lignes.map(l => `[${horodate(l.s)}] ${l.t}`).join('\n') + '\n', fin: Math.max(0, ...(json.events ?? []).filter(e => e.segs).map(e => (e.tStartMs + (e.dDurationMs ?? 0)) / 1000)) };
}

const [cmd, id, yt, langue = 'fr'] = process.argv.slice(2);
if (cmd === 'telecharger') {
  process.exitCode = ytdlp(['--write-info-json', '--write-description', '--write-subs', '--write-auto-subs', '--sub-format', 'json3',
    '--sub-langs', `${langue},${langue}-orig`, '--sleep-subtitles', '1', '-o', `${id}.%(ext)s`, `https://www.youtube.com/watch?v=${yt}`]);
} else if (cmd === 'texte') {
  for (const f of readdirSync(dossier).filter(x => x.endsWith('.info.json')).sort()) {
    const v = f.slice(0, 4);
    const info = JSON.parse(readFileSync(resolve(dossier, f), 'utf8'));
    const l = (info.language ?? 'fr').slice(0, 2);
    const humain = Object.keys(info.subtitles ?? {}).some(k => k.startsWith(l));
    const lire = nom => existsSync(resolve(dossier, nom)) ? versTexte(JSON.parse(readFileSync(resolve(dossier, nom), 'utf8'))) : null;
    const principal = lire(`${v}.${l}.json3`) ?? lire(`${v}.${l}-orig.json3`);
    if (!principal) { console.log(v, 'aucun sous-titre'); continue; }
    writeFileSync(resolve(dossier, v + '.txt'), principal.texte);
    if (humain) { const a = lire(`${v}.${l}-orig.json3`); if (a) writeFileSync(resolve(dossier, v + '.auto.txt'), a.texte); }
    console.log([v, humain ? 'humain' : 'automatique', `${principal.texte.split(/\s+/).length} mots`,
      `jusqu'à ${horodate(Math.floor(Math.min(principal.fin, info.duration)))} sur ${horodate(info.duration)}`,
      sha256(readFileSync(resolve(dossier, v + '.txt')))].join(' | '));
  }
} else { console.error('commande inconnue'); process.exitCode = 1; }
