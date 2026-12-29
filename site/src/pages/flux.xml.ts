import type { APIRoute } from 'astro';
import { changements, versionContenu } from '../lib/contenu.ts';
import { adresseSite } from '../lib/courriels/modeles.ts';
import { echapper } from '../lib/texte.ts';

/** Derniers changements, en RSS. */
export const GET: APIRoute = () => {
  const site = adresseSite();
  const date = (j: string) => new Date(`${j}T12:00:00Z`).toUTCString();
  const lignes = changements().slice(0, 50).map(c => {
    const lien = c.id ? `${site}/arguments/${c.id}` : `${site}/avancement`;
    return `<item><title>${echapper(c.texte)}</title><link>${echapper(lien)}</link><guid isPermaLink="false">${echapper(`${c.date}-${c.id ?? ''}-${c.texte.slice(0, 60)}`)}</guid><pubDate>${date(c.date)}</pubDate></item>`;
  });
  return new Response(`<?xml version="1.0" encoding="UTF-8"?>\n<rss version="2.0"><channel><title>logos-audit : derniers changements</title><link>${echapper(site)}/</link><description>Verdicts, corrections et nouveaux arguments.</description><language>fr</language><lastBuildDate>${new Date(versionContenu().importe).toUTCString()}</lastBuildDate>${lignes.join('')}</channel></rss>\n`,
    { headers: { 'Content-Type': 'application/rss+xml; charset=utf-8', 'Cache-Control': 'public, max-age=300' } });
};
