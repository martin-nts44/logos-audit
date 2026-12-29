/** Modèles d'e-mails, en texte et en HTML simple. Le HTML est fabriqué à la main : tout y passe par echapper(). */
import { echapper } from '../texte.ts';
import { courriels as t, typo, verdictsCourriel, type VerdictProposition } from '../textes/fr.formulaires.ts';

export interface Courriel { modele: string; sujet: string; texte: string; html: string }
type Bloc = string | { citation: string } | { bouton: string; lien: string } | { titre: string; texte: string };
export interface Liens { suivi?: string; effacer?: string; desinscrire?: string }

/** Adresse publique du site, pour les liens. Ne vient jamais de la demande du visiteur : elle pourrait être truquée. */
export const adresseSite = (): string => (process.env.SITE_URL ?? `http://localhost:${process.env.PORT ?? 4321}`).replace(/\/+$/, '');

function composer(modele: string, sujet: string, salut: string, blocs: (Bloc | false | null | undefined)[], liens: Liens): Courriel {
  const l = blocs.filter((b): b is Bloc => Boolean(b));
  const pied = [liens.suivi && [t.suivre, liens.suivi], liens.desinscrire && [t.desinscrire, liens.desinscrire], liens.effacer && [t.effacer, liens.effacer]].filter(Boolean) as [string, string][];
  const enTexte = (b: Bloc): string => typeof b === 'string' ? typo(b) : 'citation' in b ? b.citation.split('\n').map(x => `> ${x}`).join('\n') : 'bouton' in b ? `${b.bouton} :\n${b.lien}` : `${b.titre} : ${typo(b.texte)}`;
  const enHtml = (b: Bloc): string => typeof b === 'string' ? `<p>${echapper(typo(b))}</p>`
    : 'citation' in b ? `<blockquote style="margin:16px 0;padding:0 16px;border-left:3px solid #8a8f98">${b.citation.split(/\n+/).map(x => `<p>${echapper(x)}</p>`).join('')}</blockquote>`
    : 'bouton' in b ? `<p><a href="${echapper(b.lien)}" style="display:inline-block;padding:12px 20px;background:#1f3a5f;color:#ffffff;text-decoration:none;border-radius:4px">${echapper(b.bouton)}</a></p>`
    : `<p><strong>${echapper(b.titre)}${'\u00a0'}:</strong> ${echapper(typo(b.texte))}</p>`;
  return {
    modele, sujet: typo(sujet),
    texte: [typo(salut), ...l.map(enTexte), t.signature, '--', typo(t.ia), ...pied.map(([n, u]) => `${typo(n)} :\n${u}`)].join('\n\n') + '\n',
    html: `<!doctype html><html lang="fr"><head><meta charset="utf-8"><title>${echapper(typo(sujet))}</title></head><body style="margin:0;padding:24px;font:17px/1.55 Georgia,serif;color:#1b2230;background:#ffffff"><div style="max-width:36em;margin:0 auto"><p>${echapper(typo(salut))}</p>${l.map(enHtml).join('')}<p>${echapper(t.signature)}</p><hr style="border:0;border-top:1px solid #c9ccd1"><p style="font-size:14px">${echapper(typo(t.ia))}</p>${pied.map(([n, u]) => `<p style="font-size:14px"><a href="${echapper(u)}" style="color:#1f3a5f">${echapper(typo(n))}</a></p>`).join('')}</div></body></html>`,
  };
}

/** Avant le clic, l'adresse peut être celle d'une autre personne : ni pseudo ni texte du visiteur dans ce message. */
export const confirmation = (lien: string, liens: Liens) => composer('confirmation', t.confirmation.sujet, t.bonjour(null), [t.confirmation.corps, { bouton: t.confirmation.bouton, lien }, t.confirmation.sinon], liens);
export const confirmationSuivi = (titre: string, lien: string, liens: Liens) => composer('confirmation_suivi', t.confirmationSuivi.sujet, t.bonjour(null), [t.confirmationSuivi.corps(titre), { bouton: t.confirmationSuivi.bouton, lien }, t.confirmation.sinon], liens);
export const precision = (pseudo: string | null, question: string, liens: Liens) => composer('precision', t.precision.sujet, t.bonjour(pseudo), [t.precision.corps, { citation: question }, liens.suivi ? { bouton: t.precision.bouton, lien: liens.suivi } : null], liens);
export const relie = (pseudo: string | null, a: { titre: string; lien: string }, message: string | null, liens: Liens) => composer('relie', t.relie.sujet, t.bonjour(pseudo), [t.relie.corps, { citation: a.titre }, message, { bouton: t.relie.bouton, lien: a.lien }, t.relie.suite], liens);
export const refus = (pseudo: string | null, raison: string, liens: Liens) => composer('refus', t.refus.sujet, t.bonjour(pseudo), [t.refus.corps, { citation: raison }, t.refus.suite], liens);
export const resultat = (pseudo: string | null, r: { verdict: VerdictProposition; raison: string; lien: string; contester: string; gardee: boolean }, liens: Liens) => {
  const v = verdictsCourriel[r.verdict];
  return composer(`resultat_${r.verdict}`, t.resultat.sujet(v.nom), t.bonjour(pseudo), [
    t.resultat.merci, { titre: t.resultat.verdict, texte: `${v.nom}. ${v.sens}` }, { titre: t.resultat.pourquoi, texte: r.raison }, { bouton: t.resultat.bouton, lien: r.lien },
    t.resultat.contester, { bouton: t.resultat.boutonContester, lien: r.contester }, r.gardee ? t.resultat.gardee : t.resultat.effacee,
  ], liens);
};
export const changement = (a: { titre: string; lien: string }, avant: string, apres: string, liens: Liens) => composer('changement', t.changement.sujet, t.bonjour(null), [t.changement.corps(a.titre, avant, apres), { bouton: t.changement.bouton, lien: a.lien }], liens);
export const desinscription = () => composer('desinscription', t.desinscription.sujet, t.bonjour(null), [t.desinscription.corps], {});

/** Un exemple de chaque message, pour l'aperçu dans l'administration. */
export function exemples(): Courriel[] {
  const u = adresseSite(), liens = { suivi: `${u}/suivi/exemple`, effacer: `${u}/desinscription/exemple` }, a = { titre: "Titre d'un argument du site", lien: `${u}/arguments/O-001` };
  const raison = 'Première phrase : le point qui décide. Seconde phrase : ce qui reste debout.';
  return [
    confirmation(`${u}/confirmer/exemple`, liens), confirmationSuivi(a.titre, `${u}/confirmer/exemple`, { desinscrire: liens.effacer }),
    precision('Alex', 'De quel passage parlez-vous exactement ?', liens), relie('Alex', a, null, liens), refus('Alex', 'Le texte ne contient pas d’argument que l’on puisse examiner.', liens),
    ...(Object.keys(verdictsCourriel) as VerdictProposition[]).map(v => resultat('Alex', { verdict: v, raison, lien: a.lien, contester: `${u}/proposer?type=contestation&argument=O-001`, gardee: v === 'ouvert' }, liens)),
    changement(a, 'ouvert', 'affaibli', { desinscrire: liens.effacer }), desinscription(),
  ];
}
