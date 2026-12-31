#!/usr/bin/env node
/**
 * Tableaux « au fil de la lecture » : téléchargés une fois depuis Wikimedia Commons, réduits, jamais recadrés ni retouchés.
 *   node scripts/au-fil.mjs <dossier de travail>     reprend où il s'était arrêté
 * Liste : scripts/outils/au-fil.json (nom → fichier sur Commons). Sorties : public/oeuvres/<nom>-m640.webp et -entier.webp,
 * et src/lib/oeuvres-au-fil-tailles.json. La licence et la date de chaque fiche sont écrites dans <dossier>/fiches.json.
 */
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import sharp from 'sharp';

const site = fileURLToPath(new URL('../', import.meta.url)), travail = resolve(process.argv[2] ?? '.');
const LISTE = JSON.parse(readFileSync(resolve(site, 'scripts/outils/au-fil.json'), 'utf8')), noms = Object.keys(LISTE);
const entetes = { 'User-Agent': 'Mozilla/5.0 (compatible; art-lookup/1.0)' }, pause = ms => new Promise(r => setTimeout(r, ms));
const net = s => (s ?? '').replace(/<[^>]*>/g, ' ').replace(/\s+/g, ' ').trim();
const LIBRES = /^(public domain|cc0)/i;
mkdirSync(travail, { recursive: true });

const fiches = existsSync(resolve(travail, 'fiches.json')) ? JSON.parse(readFileSync(resolve(travail, 'fiches.json'), 'utf8')) : {};
const infos = new Map();
for (let i = 0; i < noms.length; i += 50) {
  const p = new URLSearchParams({ format: 'json', action: 'query', titles: noms.slice(i, i + 50).map(n => `File:${LISTE[n]}`).join('|'), prop: 'imageinfo', iiprop: 'size|url|extmetadata', iiurlwidth: '1280' });
  const r = await (await fetch(`https://commons.wikimedia.org/w/api.php?${p}`, { headers: entetes })).json();
  for (const x of Object.values(r.query.pages)) if (x.imageinfo) infos.set(x.title.slice(5).replaceAll('_', ' '), x.imageinfo[0]);
  await pause(1500);
}
for (const n of noms) {
  const i = infos.get(LISTE[n]);
  if (!i) { console.log('absent de Commons :', n); continue; }
  const m = i.extmetadata;
  fiches[n] = { fichier: LISTE[n], auteur: net(m.Artist?.value).slice(0, 120), date: net(m.DateTimeOriginal?.value).replace(/ date QS.*/, ''), licence: m.LicenseShortName?.value ?? '?', page: i.descriptionurl };
  if (!LIBRES.test(fiches[n].licence)) { console.log('licence refusée :', n, fiches[n].licence); continue; }
  const f = resolve(travail, `${n}.jpg`);
  for (let essai = 0; !existsSync(f) && essai < 4; essai++) {
    const r = await fetch(i.width > 1280 ? i.thumburl : i.url, { headers: entetes });
    if (r.ok) writeFileSync(f, Buffer.from(await r.arrayBuffer())); else await pause(5000 * (essai + 1));
    await pause(400);
  }
  if (!existsSync(f)) console.log('pas téléchargé :', n);
}
writeFileSync(resolve(travail, 'fiches.json'), JSON.stringify(fiches, null, 1));

const tailles = {};
for (const n of noms) {
  const f = resolve(travail, `${n}.jpg`), pub = s => resolve(site, 'public/oeuvres', `${n}-${s}.webp`);
  if (!existsSync(f)) continue;
  await sharp(f, { limitInputPixels: false }).rotate().resize(640, 800, { fit: 'inside', withoutEnlargement: true }).webp({ quality: 76 }).toFile(pub('m640'));
  const e = await sharp(f, { limitInputPixels: false }).rotate().resize(1200, 1200, { fit: 'inside', withoutEnlargement: true }).webp({ quality: 74 }).toFile(pub('entier'));
  tailles[n] = [e.width, e.height];
}
writeFileSync(resolve(site, 'src/lib/oeuvres-au-fil-tailles.json'), JSON.stringify(tailles) + '\n');
console.log(`${Object.keys(tailles).length} tableaux prêts sur ${noms.length}.`);
