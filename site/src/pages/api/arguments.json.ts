import type { APIRoute } from 'astro';
import { listerArguments, versionContenu } from '../../lib/contenu.ts';

let garde: string | undefined;
/** Tous les arguments, pour les personnes qui veulent réutiliser ou vérifier les données. */
export const GET: APIRoute = ({ request }) => {
  const v = versionContenu(), etag = `"${v.empreinte}"`, entetes = { ETag: etag, 'Cache-Control': 'public, max-age=300', 'Content-Type': 'application/json; charset=utf-8' };
  if (request.headers.get('if-none-match') === etag) return new Response(null, { status: 304, headers: entetes });
  garde ??= JSON.stringify({
    source: 'https://github.com/martin-nts44/logos-audit', importe: v.importe, version: v.empreinte,
    note: 'Textes écrits et jugés par des IA (Claude et Codex). Aucun spécialiste humain ne les a relus. Un verdict porte sur la cible indiquée, jamais sur Dieu en général.',
    arguments: listerArguments(),
  });
  return new Response(garde, { headers: entetes });
};
