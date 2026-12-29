import type { APIRoute } from 'astro';
import { base } from '../../lib/base.ts';
import { deposer } from '../../lib/propositions.ts';
import { commun, erreurs as E } from '../../lib/textes/fr.formulaires.ts';
import { catalogue, formulaire, json, qui } from '../../lib/visiteur.ts';

/** Même envoi que la page /proposer, réponse en JSON. */
export const POST: APIRoute = async c => {
  const f = await formulaire(c.request);
  if (!f) return json({ ok: false, erreurs: { formulaire: E.expire } }, 400);
  try {
    const r = await deposer(await base(), f, qui(c), catalogue);
    if (!r.ok) return json(r, r.erreurs.formulaire === E.limite ? 429 : 422);
    return json({ ok: true, aConfirmer: r.aConfirmer, suivi: r.jeton ? `/suivi/${r.jeton}` : null }, 201);
  } catch (e) {
    console.error('Proposition non enregistrée :', e instanceof Error ? e.message : 'erreur inconnue');
    return json({ ok: false, erreurs: { formulaire: commun.panne } }, 503);
  }
};
