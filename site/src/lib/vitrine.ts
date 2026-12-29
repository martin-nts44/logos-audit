/**
 * Mode « lecture seule » : tout se lit, rien ne s'envoie. Pas de base de données, pas d'e-mail, pas d'administration.
 * Choisi par SITE_VITRINE=1, et d'office chez Vercel tant qu'aucune base (DATABASE_URL) n'est donnée : là-bas, le disque ne garde rien.
 */
export const vitrine = (): boolean => process.env.SITE_VITRINE === '1' || (!!process.env.VERCEL && !process.env.DATABASE_URL && process.env.SITE_VITRINE !== '0');

/** Pages qui n'ont pas de sens sans base : elles répondent « introuvable ». */
export const FERME = /^\/(admin|suivi|confirmer|desinscription|api\/(proposer|suivre))(\/|$)/;
export const GITHUB_PROPOSER = 'https://github.com/martin-nts44/logos-audit/issues/new/choose';
