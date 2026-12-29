import type { APIRoute } from 'astro';
import { rechercher, versionContenu, type Filtres } from '../../lib/contenu.ts';
import { permisLecture } from '../../lib/limites.ts';
import { verdicts } from '../../lib/textes/fr.pages.ts';
import { json, qui } from '../../lib/visiteur.ts';

/** GET /api/recherche?q=&camp=&verdict=&tradition=&nature=&domaine=&avancement=&tri=&n=&debut= */
export const GET: APIRoute = c => {
  if (!permisLecture(qui(c))) return json({ erreur: 'Trop de demandes. Attendez une minute.' }, 429);
  const p = c.url.searchParams, q = (p.get('q') ?? '').slice(0, 200);
  const filtres = Object.fromEntries(['camp', 'verdict', 'tradition', 'nature', 'domaine', 'avancement', 'tri'].map(k => [k, p.get(k)]).filter(([, v]) => v)) as Filtres;
  const l = rechercher(q, filtres), n = Math.min(300, Math.max(1, Number(p.get('n')) || 50)), debut = Math.max(0, Math.floor(Number(p.get('debut')) || 0));
  return json({
    total: l.length, contenu: versionContenu().empreinte,
    arguments: l.slice(debut, debut + n).map(a => ({ id: a.id, titre: a.titre, cible: a.cible, camp: a.camp, verdict: a.verdict, verdictNom: verdicts[a.verdict].nom, avancement: a.avancement, domaine: a.domaine, traditions: a.traditions, url: `/arguments/${a.id}` })),
  }, 200, { 'Cache-Control': 'public, max-age=60' });
};
