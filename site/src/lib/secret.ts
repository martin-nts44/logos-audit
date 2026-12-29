import { createHash, createHmac, randomBytes, timingSafeEqual } from 'node:crypto';
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { dossierDonnees } from './dossiers.ts';

let garde: Buffer | undefined;

/** Secret du site : SITE_SECRET, ou tiré au hasard au premier lancement et gardé dans .data/secret. */
export function secret(): Buffer {
  if (garde) return garde;
  if (process.env.SITE_SECRET) {
    if (process.env.SITE_SECRET.length < 32) throw new Error('SITE_SECRET est trop court : 32 caractères au moins.');
    return garde = Buffer.from(process.env.SITE_SECRET);
  }
  const f = resolve(dossierDonnees(), 'secret');
  if (!existsSync(f)) {
    try { writeFileSync(f, randomBytes(32).toString('hex'), { mode: 0o600, flag: 'wx' }); }
    catch (e) { if ((e as NodeJS.ErrnoException).code !== 'EEXIST') throw e; }
  }
  return garde = Buffer.from(readFileSync(f, 'utf8').trim(), 'hex');
}

/** Signature liée à un usage : une signature faite pour un formulaire ne vaut rien pour une session. */
export const signer = (usage: string, texte: string): string => createHmac('sha256', secret()).update(`${usage}\n${texte}`).digest('base64url');

export function memeTexte(a: string, b: string): boolean {
  const [x, y] = [a, b].map(t => createHash('sha256').update(t).digest());
  return timingSafeEqual(x!, y!);
}

/** « valeur.signature ». */
export const sceller = (usage: string, valeur: string): string => `${valeur}.${signer(usage, valeur)}`;
export function desceller(usage: string, scelle: string | null | undefined): string | null {
  const i = scelle?.lastIndexOf('.') ?? -1;
  if (!scelle || i < 1) return null;
  const valeur = scelle.slice(0, i);
  return memeTexte(scelle.slice(i + 1), signer(usage, valeur)) ? valeur : null;
}
