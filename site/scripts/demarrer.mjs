#!/usr/bin/env node
/**
 * npm start : installe si besoin, importe le contenu, construit si besoin, puis lance le site.
 * PORT (4321 par défaut), HOST (localhost par défaut). --reconstruire force la construction.
 */
import { spawnSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { existsSync, readFileSync, readdirSync, statSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { servir } from './serveur.mjs';

const site = fileURLToPath(new URL('../', import.meta.url));
process.chdir(site);
const port = Number(process.env.PORT ?? 4321), hote = process.env.HOST ?? 'localhost';
const arret = m => { console.error('\n' + m); process.exit(1); };

const [majeur, mineur] = process.versions.node.split('.').map(Number);
if (majeur < 22 || (majeur === 22 && mineur < 18)) arret(`Node ${process.versions.node} est trop ancien. Installez Node 24 depuis https://nodejs.org, puis relancez « npm start ».`);

function lancer(nom, commande, args, options = {}) {
  console.log(nom + '…');
  const r = spawnSync(commande, args, { stdio: 'inherit', cwd: site, ...options });
  if (r.status !== 0) arret(`Échec : ${nom.toLowerCase()}. Le message juste au-dessus dit pourquoi.`);
}

if (!existsSync('node_modules/astro/package.json') || !existsSync('node_modules/@electric-sql/pglite/package.json')) lancer('Installation (une seule fois, quelques minutes)', 'npm ci --no-audit --no-fund', [], { shell: true });
lancer('Lecture des données', process.execPath, ['scripts/importer.mjs']);

/** Empreinte de tout ce qui entre dans la construction : on ne reconstruit que si quelque chose a changé. */
function empreinte() {
  const h = createHash('sha256').update(process.env.SITE_URL ?? '');
  const voir = f => {
    if (!existsSync(f)) return;
    if (statSync(f).isDirectory()) { for (const x of readdirSync(f).sort()) voir(`${f}/${x}`); return; }
    // La date de l'import change à chaque fois : elle ne doit pas, seule, forcer une construction.
    h.update(f).update(f.startsWith('src/generated/') ? readFileSync(f, 'utf8').replace(/"(importe|commit)":("[^"]*"|null)/g, '') : readFileSync(f));
  };
  for (const f of ['src', 'public', 'astro.config.mjs', 'package-lock.json']) voir(f);
  return h.digest('hex');
}
const marque = 'dist/.empreinte', voulue = empreinte();
if (process.argv.includes('--reconstruire') || !existsSync('dist/server/entry.mjs') || !existsSync(marque) || readFileSync(marque, 'utf8') !== voulue) {
  lancer('Construction du site', process.execPath, ['node_modules/astro/bin/astro.mjs', 'build']);
  writeFileSync(marque, voulue);
}

const adresse = process.env.SITE_URL ?? `http://localhost:${port}`;
try { await servir({ port, hote }); }
catch (e) {
  arret(e.code === 'EADDRINUSE' ? `Le port ${port} est déjà pris. Le site tourne peut-être déjà : ouvrez http://localhost:${port}. Sinon, choisissez un autre port avec la variable PORT.` : `Le site ne démarre pas : ${e.message}`);
}
// Cette première visite ouvre la base et lance la purge.
const sante = await fetch(`http://${hote === '0.0.0.0' ? 'localhost' : hote}:${port}/api/sante`).catch(() => null);
console.log(sante?.ok
  ? `\nLe site est prêt : ${adresse}\nPour l'arrêter : Ctrl+C dans cette fenêtre.\nAdministration : ${adresse}/admin (créez d'abord un mot de passe avec « npm run admin:motdepasse »).`
  : `\nLes pages s'ouvrent sur ${adresse}, mais la base ne répond pas : proposer un argument ne marchera pas. Le message au-dessus dit pourquoi.`);
