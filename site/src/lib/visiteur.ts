/** Petits outils communs aux pages de B1. */
import type { APIContext } from 'astro';
import { trouverArgument } from './contenu.ts';
import { adresseVisiteur } from './limites.ts';
import type { Catalogue } from './propositions.ts';

export const catalogue: Catalogue = id => { const a = trouverArgument(id); return a && { id: a.id, titre: a.titre, verdict: a.verdict }; };

/** Sert seulement à compter les envois : jamais gardée ni écrite dans un journal. */
export function qui(c: Pick<APIContext, 'request' | 'clientAddress'>): string {
  let directe: string | undefined;
  try { directe = c.clientAddress; } catch { directe = undefined; }
  return adresseVisiteur(c.request.headers.get('x-forwarded-for'), directe);
}

/** Lit un formulaire sans planter sur un envoi mal formé. */
export async function formulaire(request: Request): Promise<FormData | null> {
  try { return await request.formData(); } catch { return null; }
}

export const dateHeure = (d: Date): string => d.toLocaleString('fr-FR', { dateStyle: 'long', timeStyle: 'short', timeZone: 'Europe/Paris' });
export const jourLong = (d: Date): string => d.toLocaleDateString('fr-FR', { dateStyle: 'long', timeZone: 'Europe/Paris' });

export const json = (corps: unknown, status = 200, entetes: Record<string, string> = {}): Response =>
  new Response(JSON.stringify(corps), { status, headers: { 'Content-Type': 'application/json; charset=utf-8', ...entetes } });
