import type { APIRoute } from 'astro';
import { prochesAvecScore } from '../../lib/contenu.ts';
import { permisLecture } from '../../lib/limites.ts';
import { verdicts } from '../../lib/textes/fr.pages.ts';
import { formulaire, json, qui } from '../../lib/visiteur.ts';

function repondre(texte: string, n: number) {
  const l = texte.trim().length < 10 ? [] : prochesAvecScore(texte.slice(0, 3000), Math.min(10, Math.max(1, n || 5)));
  return json({ arguments: l.map(({ argument: a, score }) => ({ id: a.id, titre: a.titre, camp: a.camp, verdict: verdicts[a.verdict].nom, url: `/arguments/${a.id}`, score: Math.round(score * 100) / 100 })) }, 200, { 'Cache-Control': 'no-store' });
}
const trop = () => json({ erreur: 'Trop de demandes. Attendez une minute.' }, 429);

/** Pendant la saisie : en POST, pour que le texte du visiteur n'apparaisse dans aucune adresse. Rien n'est gardé. */
export const POST: APIRoute = async c => {
  if (!permisLecture(qui(c))) return trop();
  const t = (await formulaire(c.request))?.get('texte');
  return repondre(typeof t === 'string' ? t : '', 5);
};
export const GET: APIRoute = c => permisLecture(qui(c)) ? repondre(c.url.searchParams.get('texte') ?? '', Number(c.url.searchParams.get('n'))) : trop();
