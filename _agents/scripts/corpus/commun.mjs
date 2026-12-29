/**
 * Outils partagés du corpus (T-10). Aucune dépendance.
 * Chaque fichier téléchargé est noté dans data/manifestes/<id>.json : fichier, url, date, octets, sha256.
 */
import { createHash } from 'node:crypto';
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

export const racine = fileURLToPath(new URL('../../../', import.meta.url));
export const brut = id => resolve(racine, 'data/raw/textes', id);
export const lireJson = f => JSON.parse(readFileSync(f, 'utf8').replace(/^\uFEFF/, ''));
export const sha256 = octets => createHash('sha256').update(octets).digest('hex');
export const pause = ms => new Promise(r => setTimeout(r, ms));
const chemin = id => resolve(racine, 'data/manifestes', id + '.json');
export const manifeste = id => existsSync(chemin(id)) ? lireJson(chemin(id)) : [];

/** Une ligne par fichier : les différences restent lisibles dans Git. */
export function ecrireManifeste(id, lignes) {
  mkdirSync(dirname(chemin(id)), { recursive: true });
  const triees = [...lignes].sort((a, b) => a.fichier < b.fichier ? -1 : 1);
  writeFileSync(chemin(id), '[\n' + triees.map(l => JSON.stringify(l)).join(',\n') + '\n]\n');
}

/** Note un fichier déjà présent dans data/raw/textes/<id>/ (extrait d'une archive, ou obtenu autrement). */
export function noter(id, fichier, url, date = new Date().toISOString()) {
  return noterTous(id, [{ fichier, url, date }]);
}
export function noterTous(id, entrees) {
  const table = new Map(manifeste(id).map(l => [l.fichier, l]));
  for (const { fichier, url, date = new Date().toISOString() } of entrees) {
    const octets = readFileSync(resolve(brut(id), fichier));
    const empreinte = sha256(octets);
    if (table.get(fichier)?.sha256 === empreinte) continue; // garde la date du premier téléchargement
    table.set(fichier, { fichier, url, date, octets: octets.length, sha256: empreinte });
  }
  ecrireManifeste(id, table.values());
}

/** Télécharge une adresse dans data/raw/textes/<id>/<fichier>. Ne recommence pas si le fichier est là. */
export async function telecharger(id, url, fichier, { attente = 1000, essais = 3, refaire = false, options = {} } = {}) {
  const but = resolve(brut(id), fichier);
  if (existsSync(but) && !refaire) { noter(id, fichier, url); return readFileSync(but); }
  let erreur;
  for (let i = 0; i < essais; i++) {
    try {
      const r = await fetch(url, { redirect: 'follow', ...options,
        headers: { 'user-agent': 'Mozilla/5.0 (compatible; corpus-recherche/1.0)', ...options.headers } });
      if (!r.ok) throw Object.assign(new Error('HTTP ' + r.status + ' ' + url), { definitif: [401, 403, 404, 410].includes(r.status) });
      const octets = Buffer.from(await r.arrayBuffer());
      if (!octets.length) throw new Error('fichier vide ' + url);
      mkdirSync(dirname(but), { recursive: true });
      writeFileSync(but, octets);
      noter(id, fichier, url);
      await pause(attente);
      return octets;
    } catch (e) {
      erreur = e;
      if (e.definitif) break;
      await pause(attente * 3 * (i + 1));
    }
  }
  throw erreur;
}
