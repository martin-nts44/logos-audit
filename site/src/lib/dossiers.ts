import { existsSync, mkdirSync, readFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';

/** Dossier du site : celui qui contient migrations/ et package.json. Marche en développement, après construction et dans les scripts. */
export function racineSite(): string {
  if (process.env.SITE_DOSSIER) return resolve(process.env.SITE_DOSSIER);
  for (let d = process.cwd(); ; d = dirname(d)) {
    const p = resolve(d, 'package.json');
    if (existsSync(p) && JSON.parse(readFileSync(p, 'utf8')).name === 'logos-audit-site') return d;
    if (dirname(d) === d) return process.cwd();
  }
}

/** Données locales, hors de Git : base, secret, mot de passe. DONNEES_DIR permet d'en avoir plusieurs (tests). */
export function dossierDonnees(): string {
  const d = resolve(process.env.DONNEES_DIR ?? resolve(racineSite(), '.data'));
  mkdirSync(d, { recursive: true });
  return d;
}
