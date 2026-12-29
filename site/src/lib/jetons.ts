import { createHash, randomBytes } from 'node:crypto';
import type { Base } from './base.ts';

export type Usage = 'confirmer' | 'suivi' | 'desinscription';
export interface Jeton { usage: Usage; proposition_id: string | null; suivi_id: string | null }
type Objet = { proposition: string } | { suivi: string };

export const HEURE = 3_600_000, JOUR = 24 * HEURE;
/** Un lien de suivi ou d'effacement vit autant que la ligne qu'il ouvre : il disparaît avec elle (cascade), jamais avant. */
const SANS_FIN = 36_500 * JOUR;
export const DUREES: Record<Usage, number> = { confirmer: 48 * HEURE, suivi: SANS_FIN, desinscription: SANS_FIN };

/** 32 octets au hasard : impossible à deviner. */
export const nouveauJeton = (): string => randomBytes(32).toString('base64url');
export const empreinteJeton = (jeton: string): string => createHash('sha256').update(jeton).digest('hex');
export const jetonValide = (t: unknown): t is string => typeof t === 'string' && /^[A-Za-z0-9_-]{43}$/.test(t);

/** Crée un jeton, en garde l'empreinte seulement, et le rend : il ne pourra plus être relu. */
export async function creerJeton(b: Base, usage: Usage, objet: Objet, maintenant = new Date()): Promise<string> {
  const jeton = nouveauJeton();
  await b.requete('insert into jetons (empreinte, usage, proposition_id, suivi_id, expire_le) values ($1, $2, $3, $4, $5)',
    [empreinteJeton(jeton), usage, 'proposition' in objet ? objet.proposition : null, 'suivi' in objet ? objet.suivi : null, new Date(maintenant.getTime() + DUREES[usage])]);
  return jeton;
}

/** Cherche un jeton encore valable pour un de ces usages. Ne change rien. */
export async function lireJeton(b: Base, jeton: unknown, usages: Usage[], maintenant = new Date()): Promise<Jeton | null> {
  if (!jetonValide(jeton)) return null;
  const [j] = await b.requete<Jeton>('select usage, proposition_id, suivi_id from jetons where empreinte = $1 and usage = any($2) and expire_le > $3', [empreinteJeton(jeton), usages, maintenant]);
  return j ?? null;
}

/** Utilise un jeton une seule fois : il est effacé, même si deux demandes arrivent en même temps. */
export async function consommerJeton(b: Base, jeton: unknown, usage: Usage, maintenant = new Date()): Promise<Jeton | null> {
  if (!jetonValide(jeton)) return null;
  const [j] = await b.requete<Jeton>('delete from jetons where empreinte = $1 and usage = $2 and expire_le > $3 returning usage, proposition_id, suivi_id', [empreinteJeton(jeton), usage, maintenant]);
  return j ?? null;
}
