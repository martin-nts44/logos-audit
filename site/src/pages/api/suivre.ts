import type { APIRoute } from 'astro';
import { base } from '../../lib/base.ts';
import { abonner } from '../../lib/propositions.ts';
import { commun, erreurs as E } from '../../lib/textes/fr.formulaires.ts';
import { catalogue, formulaire, json, qui } from '../../lib/visiteur.ts';

/** Champs : argument, courriel, consentement=1, depart (jetonDepart()), site_web (piège). JSON si demandé, sinon page /suivi/envoye. */
export const POST: APIRoute = async c => {
  const enJson = c.request.headers.get('accept')?.includes('application/json');
  const f = await formulaire(c.request);
  let r: Awaited<ReturnType<typeof abonner>>;
  try { r = f ? await abonner(await base(), f, qui(c), catalogue) : { ok: false, erreur: E.expire }; }
  catch (e) {
    console.error('Abonnement non enregistré :', e instanceof Error ? e.message : 'erreur inconnue');
    r = { ok: false, erreur: commun.panne };
  }
  if (enJson) return json(r, r.ok ? 202 : r.erreur === E.limite ? 429 : 422);
  const code = r.ok ? null : Object.entries(E).find(([, m]) => m === (r as { erreur: string }).erreur)?.[0] ?? 'expire';
  return c.redirect(`/suivi/envoye${code ? `?erreur=${code}` : ''}`, 303);
};
