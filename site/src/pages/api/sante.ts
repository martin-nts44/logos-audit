import type { APIRoute } from 'astro';
import { base } from '../../lib/base.ts';
import { listerArguments, versionContenu } from '../../lib/contenu.ts';
import { json } from '../../lib/visiteur.ts';
import { vitrine } from '../../lib/vitrine.ts';

/** Pour un outil de surveillance : 200 si le contenu et la base répondent, 503 sinon. Aucun détail interne. */
export const GET: APIRoute = async () => {
  let ok = true;
  const sansBase = vitrine();
  if (!sansBase) try { await (await base()).requete('select 1'); } catch (e) { ok = false; console.error('Base injoignable :', e instanceof Error ? e.message : 'erreur inconnue'); }
  const v = versionContenu();
  return json({ etat: ok ? 'ok' : 'panne', base: sansBase ? 'aucune' : ok, arguments: listerArguments().length, importe: v.importe, version: v.empreinte }, ok ? 200 : 503, { 'Cache-Control': 'no-store' });
};
