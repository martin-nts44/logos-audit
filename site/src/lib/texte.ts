import { createHash } from 'node:crypto';
import { normaliser } from './recherche.ts';

/** Pour écrire un texte dans du HTML ou du XML fabriqué à la main (e-mails, flux). Astro échappe déjà le reste. */
export const echapper = (t: unknown): string => String(t ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]!)
  // Caractères interdits en XML.
  .replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f\ufffe\uffff]/g, '');

/** Nettoie un champ : caractères de contrôle et marques invisibles de sens d'écriture retirés, fins de ligne simples. */
export const nettoyer = (t: string): string => t.normalize('NFC').replace(/\r\n?/g, '\n').replace(/[\u0000-\u0008\u000b-\u001f\u007f\u200b\u202a-\u202e\u2066-\u2069\ufeff]/g, '').replace(/\n{3,}/g, '\n\n').trim();
/** Champ sur une seule ligne : un retour à la ligne dans un sujet d'e-mail permettrait d'y glisser un en-tête. */
export const uneLigne = (t: string): string => nettoyer(t).replace(/\s+/g, ' ');

/** Même texte à la casse, aux accents et à la ponctuation près. */
export const empreinteTexte = (type: string, argument: string | null, texte: string): string => createHash('sha256').update(`${type}\n${argument ?? ''}\n${normaliser(texte) || texte.trim()}`).digest('hex');

/** Forme générale d'une adresse e-mail. Le seul vrai contrôle est le clic de confirmation. */
export const courrielValide = (t: string): boolean => t.length <= 254 && /^[^\s@<>"(),:;\\[\]]{1,64}@[a-z0-9](?:[a-z0-9-]*[a-z0-9])?(?:\.[a-z0-9](?:[a-z0-9-]*[a-z0-9])?)+$/i.test(t);
/** « m•••@exemple.org » : assez pour reconnaître, pas assez pour écrire. */
export const masquerCourriel = (t: string | null): string => t ? t.replace(/^(.).*(@.*)$/, '$1•••$2') : '';

/** Première partie d'un texte, coupée sur un mot. */
export const debut = (t: string, n: number): string => { const u = uneLigne(t); return u.length <= n ? u : u.slice(0, n).replace(/\s+\S*$/, '') + '…'; };
