/**
 * Base de données : PGlite (vrai PostgreSQL, dans .data/pg) en local, ou un serveur PostgreSQL si DATABASE_URL existe.
 * Même SQL dans les deux cas. Les valeurs passent toujours par des paramètres ($1, $2…), jamais dans le texte de la requête.
 */
import { existsSync, readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { dossierDonnees, racineSite } from './dossiers.ts';
import { purger } from './purge.ts';

export type Ligne = Record<string, any>;
export interface Base {
  requete<T extends Ligne = Ligne>(sql: string, valeurs?: unknown[]): Promise<T[]>;
  /** Tout ou rien : une erreur annule tout ce qui a été fait dans la fonction. */
  transaction<T>(travail: (b: Base) => Promise<T>): Promise<T>;
  fermer(): Promise<void>;
}

/** PGlite n'accepte qu'un programme à la fois : un fichier verrou évite d'abîmer la base. */
function verrouiller(fichier: string): () => void {
  const vivant = (pid: number) => { try { process.kill(pid, 0); return true; } catch (e) { return (e as NodeJS.ErrnoException).code === 'EPERM'; } };
  for (let essai = 0; essai < 2; essai++) {
    try {
      writeFileSync(fichier, String(process.pid), { flag: 'wx' });
      return () => { try { if (readFileSync(fichier, 'utf8') === String(process.pid)) rmSync(fichier); } catch { /* déjà retiré */ } };
    } catch (e) {
      if ((e as NodeJS.ErrnoException).code !== 'EEXIST') throw e;
      const pid = Number(readFileSync(fichier, 'utf8'));
      if (pid && pid !== process.pid && vivant(pid)) throw new Error(`La base locale est déjà ouverte par un autre programme (numéro ${pid}). Arrêtez le site (Ctrl+C dans sa fenêtre), puis recommencez.`);
      rmSync(fichier, { force: true });
    }
  }
  throw new Error('Impossible de réserver la base locale.');
}

async function ouvrirPglite(): Promise<Base> {
  const { PGlite } = await import('@electric-sql/pglite');
  const enMemoire = process.env.BASE_MEMOIRE === '1';
  const dossier = resolve(dossierDonnees(), 'pg');
  const liberer = enMemoire ? () => {} : verrouiller(dossier + '.verrou');
  let db: InstanceType<typeof PGlite>;
  try {
    db = enMemoire ? new PGlite() : new PGlite(dossier);
    await db.waitReady;
  } catch (e) { liberer(); throw e; }
  process.once('exit', liberer);
  type Executeur = Pick<typeof db, 'query'>;
  const habiller = (x: Executeur, dedans: boolean): Base => ({
    requete: async <T extends Ligne>(sql: string, valeurs: unknown[] = []) => (await x.query<T>(sql, valeurs as any[])).rows,
    transaction: travail => dedans ? travail(habiller(x, true)) : db.transaction(t => travail(habiller(t, true))) as Promise<any>,
    fermer: async () => { if (!dedans) { await db.close(); liberer(); } },
  });
  return habiller(db, false);
}

async function ouvrirPostgres(url: string): Promise<Base> {
  const { default: pg } = await import('pg');
  const bassin = new pg.Pool({ connectionString: url, max: 5 });
  bassin.on('error', () => console.error('Connexion à la base perdue.'));
  // Les nombres « bigint » arrivent en texte avec pg et en nombre avec PGlite : même forme partout.
  pg.types.setTypeParser(20, Number);
  const dans = (c: { query: Function }): Base => ({
    requete: async <T extends Ligne>(sql: string, valeurs: unknown[] = []) => (await c.query(sql, valeurs)).rows as T[],
    transaction: travail => travail(dans(c)),
    fermer: async () => {},
  });
  return {
    ...dans(bassin),
    async transaction(travail) {
      const c = await bassin.connect();
      try {
        await c.query('begin');
        const r = await travail(dans(c));
        await c.query('commit');
        return r;
      } catch (e) { await c.query('rollback').catch(() => {}); throw e; }
      finally { c.release(); }
    },
    fermer: () => bassin.end(),
  };
}

/** Découpe un fichier SQL en ordres. Nos migrations n'ont ni fonction ni point-virgule dans un texte. */
const ordres = (sql: string): string[] => sql.replace(/--.*$/gm, '').split(';').map(s => s.trim()).filter(Boolean);

async function migrer(b: Base): Promise<void> {
  await b.requete('create table if not exists migrations (nom text primary key, faite_le timestamptz not null default now())');
  const dossier = resolve(racineSite(), 'migrations');
  if (!existsSync(dossier)) throw new Error(`Dossier des migrations introuvable : ${dossier}. Lancez le site depuis son dossier, ou donnez SITE_DOSSIER.`);
  for (const nom of readdirSync(dossier).filter(f => f.endsWith('.sql')).sort()) {
    await b.transaction(async t => {
      // La ligne est écrite d'abord : deux démarrages en même temps ne passent pas deux fois la même migration.
      const [neuve] = await t.requete('insert into migrations (nom) values ($1) on conflict do nothing returning nom', [nom]);
      if (neuve) for (const o of ordres(readFileSync(resolve(dossier, nom), 'utf8'))) await t.requete(o);
    });
  }
}

export async function ouvrirBase(): Promise<Base> {
  const b = process.env.DATABASE_URL ? await ouvrirPostgres(process.env.DATABASE_URL) : await ouvrirPglite();
  try { await migrer(b); } catch (e) { await b.fermer(); throw e; }
  return b;
}

// Sur globalThis : le rechargement du code en développement ne doit pas ouvrir la base deux fois.
const partage = globalThis as typeof globalThis & { __logosBase?: Promise<Base>; __logosEntretien?: boolean };

/** Purge au démarrage puis toutes les heures ; fermeture propre à l'arrêt. */
function entretenir(): void {
  if (partage.__logosEntretien) return;
  partage.__logosEntretien = true;
  const nettoyer = () => partage.__logosBase?.then(b => purger(b)).catch(e => console.error('Purge impossible :', e.message));
  void nettoyer();
  setInterval(nettoyer, 3_600_000).unref();
  for (const s of ['SIGINT', 'SIGTERM'] as const) process.once(s, () => { void partage.__logosBase?.then(b => b.fermer()).finally(() => process.exit(0)); });
}

/** Base du serveur, ouverte à la première demande. Un échec n'est pas gardé : la demande suivante réessaie. */
export function base(): Promise<Base> {
  if (!partage.__logosBase) {
    partage.__logosBase = ouvrirBase();
    partage.__logosBase.then(entretenir, () => { partage.__logosBase = undefined; });
  }
  return partage.__logosBase;
}
