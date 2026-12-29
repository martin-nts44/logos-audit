import type { APIRoute } from 'astro';
import { adresseSite } from '../lib/courriels/modeles.ts';
import { sitePublic } from '../middleware.ts';

/** Tout est interdit tant que SITE_PUBLIC ne vaut pas 1. */
export const GET: APIRoute = () => new Response(sitePublic()
  ? `User-agent: *\nDisallow: /admin\nDisallow: /suivi/\nDisallow: /confirmer/\nDisallow: /desinscription/\nDisallow: /api/\nAllow: /api/arguments.json\n\n# Flux : ${adresseSite()}/flux.xml\n`
  : 'User-agent: *\nDisallow: /\n', { headers: { 'Content-Type': 'text/plain; charset=utf-8', 'Cache-Control': 'no-cache' } });
