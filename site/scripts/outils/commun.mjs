/** Ce que partagent les scripts : dossier du site, base, catalogue des arguments, messages d'erreur lisibles. */
import { existsSync, readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

export const site = fileURLToPath(new URL('../../', import.meta.url));
process.env.SITE_DOSSIER ??= site;

export const lireContenu = nom => {
  const f = resolve(site, 'src/generated', `${nom}.json`);
  if (!existsSync(f)) throw new Error('Contenu absent. Lancez d’abord « npm run importer ».');
  return JSON.parse(readFileSync(f, 'utf8'));
};
export function fiches() {
  const l = lireContenu('arguments').map(({ id, titre, verdict }) => ({ id, titre, verdict }));
  const par = new Map(l.map(f => [f.id, f]));
  return { liste: l, catalogue: id => par.get(id) };
}

/** Ouvre la base, travaille, la ferme toujours. Une erreur s'affiche en une phrase, sans pile. */
export async function avecBase(travail) {
  const { ouvrirBase } = await import('../../src/lib/base.ts');
  let b;
  try { b = await ouvrirBase(); await travail(b); }
  catch (e) { console.error('Arrêt : ' + e.message); process.exitCode = 1; }
  finally { await b?.fermer(); }
}
