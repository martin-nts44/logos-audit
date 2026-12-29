/** Limites d'envoi, sans service extérieur et sans garder d'adresse IP. */
import { createHmac, randomBytes } from 'node:crypto';
import type { Base } from './base.ts';
import { desceller, sceller } from './secret.ts';

export type Action = 'proposer' | 'suivre' | 'connexion' | 'precision' | 'recherche' | 'courriel';
const MINUTE = 60_000;
/** Nombre d'envois permis par adresse IP (ou par adresse e-mail pour « courriel ») et par fenêtre de temps. */
export const PLAFONDS: Record<Action, { nombre: number; duree: number }> = {
  proposer: { nombre: 5, duree: 60 * MINUTE },
  suivre: { nombre: 10, duree: 60 * MINUTE },
  precision: { nombre: 10, duree: 60 * MINUTE },
  connexion: { nombre: 5, duree: 15 * MINUTE },
  // Empêche d'utiliser le formulaire pour remplir la boîte de quelqu'un d'autre.
  courriel: { nombre: 10, duree: 24 * 60 * MINUTE },
  recherche: { nombre: 240, duree: MINUTE },
};

/**
 * Adresse du visiteur. Derrière un relais, il faut dire combien il y en a (PROXIES=1) : on compte depuis la droite,
 * car le visiteur peut écrire lui-même le début de X-Forwarded-For. Un en-tête sans relais déclaré n'est pas cru.
 */
export function adresseVisiteur(entete: string | null, adresseDirecte: string | undefined, relais = Number(process.env.PROXIES ?? 0)): string {
  if (!entete) return bloc(adresseDirecte ?? 'inconnue');
  if (!(relais > 0)) return 'non-fiable';
  return bloc(entete.split(',').map(x => x.trim()).filter(Boolean).at(-relais) ?? 'non-fiable');
}

/** En IPv6, un abonné possède tout un bloc /64 : c'est le bloc qui compte. */
export function bloc(ip: string): string {
  const v4 = /^(?:::ffff:)?(\d+\.\d+\.\d+\.\d+)$/i.exec(ip)?.[1];
  if (v4) return v4;
  if (!ip.includes(':')) return ip;
  const [debut = '', fin = ''] = ip.toLowerCase().split('%')[0]!.split('::');
  const g = debut.split(':').filter(Boolean), d = fin.split(':').filter(Boolean);
  const tout = ip.includes('::') ? [...g, ...Array(Math.max(0, 8 - g.length - d.length)).fill('0'), ...d] : g;
  return tout.slice(0, 4).map(x => x.replace(/^0+(?=.)/, '')).join(':') + '::/64';
}

/** Sel du jour : tiré au hasard, effacé par la purge. Sans lui, l'empreinte ne peut plus être rattachée à une adresse. */
async function selDuJour(b: Base, maintenant: Date): Promise<string> {
  const jour = maintenant.toISOString().slice(0, 10);
  await b.requete('insert into sels (jour, sel) values ($1, $2) on conflict do nothing', [jour, randomBytes(32).toString('hex')]);
  return (await b.requete<{ sel: string }>('select sel from sels where jour = $1', [jour]))[0]!.sel;
}
export const empreinteAdresse = (sel: string, action: Action, qui: string): string => createHmac('sha256', sel).update(`${action}\n${qui}`).digest('hex');

/** Compte un envoi. Rend false quand le plafond est dépassé. */
export async function permis(b: Base, action: Action, qui: string, maintenant = new Date()): Promise<boolean> {
  const { nombre, duree } = PLAFONDS[action];
  const cle = empreinteAdresse(await selDuJour(b, maintenant), action, qui);
  const fenetre = Math.floor(maintenant.getTime() / duree);
  const [l] = await b.requete<{ nombre: number }>(
    'insert into limites (cle, fenetre, nombre, expire_le) values ($1, $2, 1, $3) on conflict (cle, fenetre) do update set nombre = limites.nombre + 1 returning nombre',
    [cle, fenetre, new Date((fenetre + 1) * duree)]);
  return l!.nombre <= nombre;
}

/** Limite en mémoire, pour les adresses de lecture très appelées (recherche) : rien n'est écrit. */
const compteurs = new Map<string, number>();
let fenetreEnCours = 0;
const selMemoire = randomBytes(32).toString('hex');
export function permisLecture(ip: string, maintenant = Date.now()): boolean {
  const { nombre, duree } = PLAFONDS.recherche;
  const f = Math.floor(maintenant / duree);
  if (f !== fenetreEnCours) { compteurs.clear(); fenetreEnCours = f; }
  const cle = empreinteAdresse(selMemoire, 'recherche', ip);
  const n = (compteurs.get(cle) ?? 0) + 1;
  compteurs.set(cle, n);
  return n <= nombre;
}

export const DELAI_MINIMAL = 3000, DELAI_MAXIMAL = 24 * 60 * MINUTE;
/** À mettre dans un champ caché « depart » : heure d'ouverture du formulaire, signée. */
export const jetonDepart = (maintenant = Date.now()): string => sceller('depart', String(maintenant));
export function delaiCorrect(jeton: string | null, maintenant = Date.now()): 'ok' | 'trop_vite' | 'expire' {
  const debut = Number(desceller('depart', jeton) ?? NaN);
  if (!Number.isFinite(debut) || maintenant - debut > DELAI_MAXIMAL || debut > maintenant + MINUTE) return 'expire';
  return maintenant - debut < DELAI_MINIMAL ? 'trop_vite' : 'ok';
}
