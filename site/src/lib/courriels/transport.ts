import { randomUUID } from 'node:crypto';
import type { Base } from '../base.ts';
import { masquerCourriel, uneLigne } from '../texte.ts';

export interface Message {
  modele: string; destinataire: string; sujet: string; texte: string; html: string;
  proposition?: string | null; suivi?: string | null;
  /** Après un effacement : le message part, mais l'adresse ne doit rester nulle part. */
  sansTrace?: boolean;
}

/** Pour un vrai envoi, écrire une autre classe avec cette forme et la rendre dans transport(). Rien d'autre à changer. */
export interface Transport { readonly nom: string; /** Vrai si aucun e-mail ne quitte l'ordinateur. */ readonly local: boolean; envoyer(b: Base, m: Message): Promise<void> }

/** Boîte d'envoi locale : une table, lisible dans l'administration. */
export const boiteLocale: Transport = {
  nom: 'boîte locale', local: true,
  async envoyer(b, m) {
    await b.requete('insert into courriels (id, proposition_id, suivi_id, modele, destinataire, sujet, texte, html) values ($1, $2, $3, $4, $5, $6, $7, $8)',
      [randomUUID(), m.proposition ?? null, m.suivi ?? null, m.modele, m.sansTrace ? masquerCourriel(m.destinataire) : m.destinataire, uneLigne(m.sujet).slice(0, 200), m.texte, m.html]);
  },
};

export const transport = (): Transport => boiteLocale;
