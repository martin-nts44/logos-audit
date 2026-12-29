/** Effacement automatique. Lancé au démarrage du site, puis toutes les heures, et par « npm run purger ». */
import type { Base } from './base.ts';
import { HEURE, JOUR } from './jetons.ts';

/** Durées de conservation : la page Confidentialité doit dire la même chose. */
export const CONSERVATION = {
  nonConfirmee: 48 * HEURE,   // proposition ou suivi jamais confirmé
  refusee: 30 * JOUR,         // proposition refusée, comptée depuis la réponse
  repondue: 400 * JOUR,       // proposition traitée (texte seul, sans e-mail), comptée depuis la réponse
  sansReponse: 60 * JOUR,     // demande de précision restée sans suite
  enAttente: 180 * JOUR,      // jamais lue, ou acceptée mais jamais jugée : on efface plutôt que de garder sans fin
  courriel: 7 * JOUR,         // copie d'un e-mail dans la boîte d'envoi
  journal: 90 * JOUR,
  sel: 2 * JOUR,
};

export interface BilanPurge { propositions: number; suivis: number; adresses: number; courriels: number; jetons: number; limites: number; journal: number }

export async function purger(b: Base, maintenant = new Date()): Promise<BilanPurge> {
  const avant = (duree: number) => new Date(maintenant.getTime() - duree);
  return b.transaction(async t => {
    const n = async (sql: string, v: unknown[] = []) => (await t.requete(sql, v)).length;
    const r = {
      propositions: await n(`delete from propositions where (statut = 'a_confirmer' and cree_le < $1) or (statut = 'refusee' and repondu_le < $2)
        or (statut in ('jugee', 'reliee') and repondu_le < $3) or (statut = 'precision' and maj_le < $4)
        or (statut in ('en_attente', 'acceptee') and cree_le < $5) returning id`,
        [avant(CONSERVATION.nonConfirmee), avant(CONSERVATION.refusee), avant(CONSERVATION.repondue), avant(CONSERVATION.sansReponse), avant(CONSERVATION.enAttente)]),
      suivis: await n(`delete from suivis where statut = 'a_confirmer' and cree_le < $1 returning id`, [avant(CONSERVATION.nonConfirmee)]),
      // Une réponse donnée : l'e-mail et le pseudo ne servent plus. Le suivi demandé a sa propre ligne dans « suivis ».
      adresses: await n(`update propositions set courriel = null, pseudo = null where repondu_le is not null and (courriel is not null or pseudo is not null) returning id`),
      courriels: await n('delete from courriels where cree_le < $1 returning id', [avant(CONSERVATION.courriel)]),
      jetons: await n('delete from jetons where expire_le < $1 returning empreinte', [maintenant]),
      limites: await n('delete from limites where expire_le < $1 returning cle', [maintenant]),
      journal: await n('delete from journal where le < $1 returning id', [avant(CONSERVATION.journal)]),
    };
    await t.requete('delete from sels where jour < $1', [avant(CONSERVATION.sel).toISOString().slice(0, 10)]);
    return r;
  });
}
