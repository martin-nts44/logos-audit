/** Ouvre un site de test complet : un processus Node, une base neuve, un journal gardé en mémoire. */
import { spawn, spawnSync } from 'node:child_process';
import { randomBytes, scryptSync } from 'node:crypto';
import { existsSync, mkdirSync, mkdtempSync, readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

export const RACINE = join(dirname(fileURLToPath(import.meta.url)), '..', '..');
export const TMP = join(RACINE, 'tests', '.tmp');
export const DIST = join(TMP, 'dist');
export const LOT = Number(process.env.LOT ?? 0);
export const BASES = join(TMP, `bases-${LOT}`);
/** Port libre pour ce lot : 4340 à 4399, plus 200 par lot. */
export const portDeLot = n => n + LOT * 200;
/** Mot de passe de l'administration, pour les tests seulement. */
export const MOT_DE_PASSE = 'mot-de-passe-des-tests-4333';

/** Même forme que src/lib/admin.ts, calculée ici : si le format change, les tests le voient. */
const sel = randomBytes(16);
const EMPREINTE = ['scrypt', 2 ** 15, 8, 3, sel.toString('base64url'), scryptSync(MOT_DE_PASSE, sel, 32, { N: 2 ** 15, r: 8, p: 3, maxmem: 2 ** 28 }).toString('base64url')].join('$');

/** @param {{ port: number, env?: Record<string, string | undefined>, dist?: string }} options */
export async function lancer({ port, env = {}, dist = DIST }) {
  const entree = join(RACINE, 'scripts', 'serveur.mjs');
  if (!existsSync(join(dist, 'server', 'entry.mjs'))) throw new Error('Site non construit : lancez node tests/outils/serveur.mjs');
  mkdirSync(BASES, { recursive: true });
  const base = mkdtempSync(join(BASES, `${port}-`));
  const adresse = `http://localhost:${port}`;
  const journal = [];
  const { DATABASE_URL: _a, SITE_SECRET: _b, ...propre } = process.env; // jamais la vraie base
  const reglages = {
    ...propre, NODE_ENV: 'production', HOST: 'localhost', PORT: String(port), SITE_URL: adresse,
    DIST_DIR: dist, DONNEES_DIR: base, ADMIN_EMPREINTE: EMPREINTE, PROXIES: '1', ...env,
  };
  const ouvrir = () => {
    const p = spawn(process.execPath, [entree], { cwd: RACINE, env: reglages, stdio: ['ignore', 'pipe', 'pipe'] });
    for (const flux of [p.stdout, p.stderr]) flux.on('data', d => journal.push(String(d)));
    return p;
  };
  const site = {
    adresse, base, processus: ouvrir(), journal: () => journal.join(''),
    arreter: () => new Promise(fin => {
      const p = site.processus;
      if (p.exitCode !== null || p.signalCode) return fin(undefined);
      p.once('exit', () => fin(undefined));
      p.kill();
    }),
    /** Lance un script du site (export, import, purge) sur la même base. PGlite n'accepte qu'un programme : le site s'arrête pendant ce temps. */
    async script(fichier, args = [], env2 = {}) {
      await site.arreter();
      const r = spawnSync(process.execPath, [join(RACINE, 'scripts', fichier), ...args], { cwd: RACINE, env: { ...reglages, ...env2 }, encoding: 'utf8', timeout: 60_000 });
      site.processus = ouvrir();
      await pret();
      return { code: r.status, sortie: r.stdout, erreurs: r.stderr };
    },
  };
  async function pret() {
    const limite = Date.now() + 40_000;
    for (;;) {
      if (site.processus.exitCode !== null) throw new Error(`Le site s'est arrêté (code ${site.processus.exitCode}) :\n${site.journal().slice(-3000)}`);
      try {
        const r = await fetch(`${adresse}/api/sante`, { signal: AbortSignal.timeout(15_000) });
        await r.arrayBuffer();
        return; // une réponse, même 404, prouve que le serveur écoute
      } catch {
        if (Date.now() > limite) { await site.arreter(); throw new Error(`Le site ne répond pas sur ${adresse} :\n${site.journal().slice(-3000)}`); }
        await new Promise(f => setTimeout(f, 120));
      }
    }
  }
  await pret();
  return site;
}

export const lireFichier = f => readFileSync(join(RACINE, f), 'utf8');
