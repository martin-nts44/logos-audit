#!/usr/bin/env node
/**
 * Crée le mot de passe de l'administration. Seule son empreinte (scrypt) est gardée, dans .data/admin.empreinte.
 *   npm run admin:motdepasse             demande le mot de passe, sans l'afficher
 *   npm run admin:motdepasse -- --hasard  en fabrique un et l'affiche une seule fois
 *   npm run admin:motdepasse -- --montrer-empreinte  affiche l'empreinte, pour ADMIN_EMPREINTE chez un hébergeur
 * Sans clavier (essais automatiques) : le mot de passe est lu sur l'entrée standard.
 */
import { randomBytes } from 'node:crypto';
import './outils/commun.mjs';
import { LONGUEUR_MIN, empreinteMotDePasse, enregistrerEmpreinte } from '../src/lib/admin.ts';

function demander(question) {
  return new Promise((ok, non) => {
    process.stdout.write(question);
    let mot = '';
    const { stdin } = process;
    stdin.setRawMode(true); stdin.resume(); stdin.setEncoding('utf8');
    const lire = bloc => {
      for (const c of bloc) {
        if (c === '\r' || c === '\n') { fin(); return ok(mot); }
        if (c === '\u0003') { fin(); return non(new Error('annulé')); }
        if (c === '\u007f' || c === '\b') mot = mot.slice(0, -1);
        else if (c >= ' ') mot += c;
      }
    };
    const fin = () => { stdin.setRawMode(false); stdin.pause(); stdin.off('data', lire); process.stdout.write('\n'); };
    stdin.on('data', lire);
  });
}
async function entree() { let t = ''; for await (const c of process.stdin) t += c; return t.split(/\r?\n/)[0]; }

try {
  let mot;
  if (process.argv.includes('--hasard')) {
    mot = randomBytes(18).toString('base64url');
    console.log(`Mot de passe (affiché une seule fois, notez-le) : ${mot}`);
  } else if (process.stdin.isTTY) {
    mot = await demander(`Nouveau mot de passe (${LONGUEUR_MIN} caractères au moins) : `);
    if (mot !== await demander('Le même, une seconde fois : ')) throw new Error('les deux mots de passe sont différents');
  } else mot = await entree();
  if (mot.length < LONGUEUR_MIN || mot.length > 200) throw new Error(`il faut entre ${LONGUEUR_MIN} et 200 caractères`);
  const e = await empreinteMotDePasse(mot);
  if (process.argv.includes('--montrer-empreinte')) console.log(`ADMIN_EMPREINTE='${e}'`);
  else { enregistrerEmpreinte(e); console.log("C'est fait. L'administration est ouverte sur /admin. Les anciennes sessions sont fermées."); }
} catch (e) { console.error(`Rien n'a été changé : ${e.message}.`); process.exitCode = 1; }
