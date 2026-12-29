#!/usr/bin/env node
/**
 * Construit le site dans tests/.tmp/dist (sans toucher à dist/), puis le sert avec une base neuve et jetable.
 * PORT=4333 node tests/outils/serveur.mjs      SANS_BUILD=1 : garde la construction précédente.
 */
import { spawnSync } from 'node:child_process';
import { cpSync, existsSync, mkdirSync, rmSync } from 'node:fs';
import { join } from 'node:path';
import { BASES, DIST, RACINE, TMP, lancer } from './lancer.mjs';

const port = Number(process.env.PORT ?? 4333);
const astro = join(RACINE, 'node_modules', 'astro', 'bin', 'astro.mjs');

if (!(process.env.SANS_BUILD === '1' && existsSync(join(DIST, 'server', 'entry.mjs')))) {
  mkdirSync(TMP, { recursive: true });
  if (!existsSync(join(RACINE, 'src', 'generated', 'arguments.json'))) executer([join(RACINE, 'scripts', 'importer.mjs')]);
  executer([existsSync(astro) ? astro : join(RACINE, 'node_modules', 'astro', 'astro.js'), 'build', '--outDir', DIST]);
  cpSync(join(RACINE, 'src', 'generated'), join(TMP, 'contenu'), { recursive: true });
}
// Bases des lancements précédents : créées par ces tests, jamais ailleurs que dans tests/.tmp.
rmSync(BASES, { recursive: true, force: true, maxRetries: 3 });

const site = await lancer({ port });
console.log(`Site de test prêt : ${site.adresse}`);
for (const s of ['SIGINT', 'SIGTERM', 'SIGHUP']) process.on(s, async () => { await site.arreter(); process.exit(0); });
site.processus.on('exit', c => process.exit(c ?? 1));

function executer(args) {
  // Sans SITE_URL : Astro accepte alors localhost sur n'importe quel port, ce qu'il faut pour plusieurs sites de test.
  const { SITE_URL: _, ...env } = process.env;
  const r = spawnSync(process.execPath, args, { cwd: RACINE, stdio: 'inherit', env });
  if (r.status !== 0) process.exit(r.status ?? 1);
}
