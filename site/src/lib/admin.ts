/** Accès à l'administration : un mot de passe, une session courte, aucun compte par défaut. */
import { randomBytes, scrypt as scryptRappel, timingSafeEqual, type ScryptOptions } from 'node:crypto';
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';
import type { AstroCookies } from 'astro';
import { dossierDonnees } from './dossiers.ts';
import { desceller, memeTexte, sceller, signer } from './secret.ts';

const N = 2 ** 15, R = 8, P = 3, TAILLE = 32;
const scrypt = (mot: string, sel: Buffer, taille: number, o: ScryptOptions) => new Promise<Buffer>((ok, non) => scryptRappel(mot.normalize('NFKC'), sel, taille, { ...o, maxmem: 256 * 1024 * 1024 }, (e, r) => e ? non(e) : ok(r)));
const fichier = () => resolve(dossierDonnees(), 'admin.empreinte');

export const LONGUEUR_MIN = 12;
export async function empreinteMotDePasse(mot: string): Promise<string> {
  const sel = randomBytes(16);
  return ['scrypt', N, R, P, sel.toString('base64url'), (await scrypt(mot, sel, TAILLE, { N, r: R, p: P })).toString('base64url')].join('$');
}
export function enregistrerEmpreinte(empreinte: string): void { writeFileSync(fichier(), empreinte + '\n', { mode: 0o600 }); }

/** ADMIN_EMPREINTE, ou .data/admin.empreinte. null : l'administration est fermée. */
export function empreinteAdmin(): string | null {
  const e = (process.env.ADMIN_EMPREINTE || (existsSync(fichier()) ? readFileSync(fichier(), 'utf8') : '')).trim();
  return /^scrypt\$\d+\$\d+\$\d+\$[\w-]+\$[\w-]+$/.test(e) ? e : null;
}

export async function verifierMotDePasse(mot: string, empreinte = empreinteAdmin()): Promise<boolean> {
  if (!empreinte || !mot || mot.length > 200) return false;
  const [, n, r, p, sel, attendu] = empreinte.split('$') as [string, string, string, string, string, string];
  const voulu = Buffer.from(attendu, 'base64url');
  const obtenu = await scrypt(mot, Buffer.from(sel, 'base64url'), voulu.length, { N: Number(n), r: Number(r), p: Number(p) });
  return timingSafeEqual(voulu, obtenu);
}

const COOKIE = 'logos_admin', DUREE = 4 * 3_600_000;
export interface Session { id: string; csrf: string }
const fermees = new Set<string>();

/** « expiration.identifiant.version », signé. La version change avec le mot de passe : le changer ferme toutes les sessions. */
const version = () => signer('version', empreinteAdmin() ?? '').slice(0, 12);

export function ouvrirSession(cookies: AstroCookies, securise: boolean): void {
  cookies.set(COOKIE, sceller('session', `${Date.now() + DUREE}.${randomBytes(16).toString('base64url')}.${version()}`), { httpOnly: true, sameSite: 'strict', secure: securise, path: '/admin', maxAge: DUREE / 1000 });
}
export function fermerSession(cookies: AstroCookies): void {
  const s = lireSession(cookies);
  if (s) fermees.add(s.id);
  cookies.delete(COOKIE, { path: '/admin' });
}
export function lireSession(cookies: AstroCookies): Session | null {
  if (!empreinteAdmin()) return null;
  const [fin, id, v] = desceller('session', cookies.get(COOKIE)?.value)?.split('.') ?? [];
  if (!fin || !id || !v || Number(fin) < Date.now() || v !== version() || fermees.has(id)) return null;
  return { id, csrf: signer('csrf', id) };
}
/** Jeton anti-CSRF, lié à la session, en plus de la vérification de l'origine. */
export const csrfValide = (s: Session, recu: FormDataEntryValue | null): boolean => typeof recu === 'string' && memeTexte(recu, s.csrf);
