import type { Base } from './base.ts';

export type Acteur = 'visiteur' | 'administration' | 'systeme';
/** Note une action. Ne jamais passer ici un texte de visiteur, un pseudo, un e-mail ou une adresse IP. */
export async function noter(b: Base, acteur: Acteur, action: string, objet: string | null = null, detail: string | null = null): Promise<void> {
  await b.requete('insert into journal (acteur, action, objet, detail) values ($1, $2, $3, $4)', [acteur, action, objet, detail?.slice(0, 120) ?? null]);
}
