#!/usr/bin/env node
/**
 * node lire.mjs <adresse> [motif] [contexte]
 * Ouvre une page (HTML, texte, JSON ou PDF) et affiche son texte brut.
 * Avec un motif (expression régulière, sans casse) : seulement les passages trouvés,
 * avec `contexte` caractères autour (250 par défaut), 12 passages au plus.
 * Une page refusée (403, 503) est signalée : on change de source, on ne contourne pas.
 */
import { execFileSync } from 'node:child_process';
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

const [adresse, motif, contexte = '250'] = process.argv.slice(2);
if (!adresse) { console.error('usage : node lire.mjs <adresse> [motif] [contexte]'); process.exit(2); }

const entites = { amp: '&', lt: '<', gt: '>', quot: '"', apos: "'", nbsp: ' ', rsquo: '’', lsquo: '‘', ldquo: '“', rdquo: '”', ndash: '–', mdash: '—', hellip: '…', eacute: 'é', egrave: 'è', agrave: 'à' };
const texteHtml = h => h
  .replace(/<(script|style|noscript|svg)\b[\s\S]*?<\/\1>/gi, ' ')
  .replace(/<\/?(p|div|li|tr|h[1-6]|br|section|blockquote|dd|dt)\b[^>]*>/gi, '\n')
  .replace(/<[^>]+>/g, ' ')
  .replace(/&#x([0-9a-f]+);/gi, (_, n) => String.fromCodePoint(parseInt(n, 16)))
  .replace(/&#(\d+);/g, (_, n) => String.fromCodePoint(+n))
  .replace(/&(\w+);/g, (m, n) => entites[n] ?? m)
  .replace(/[ \t\u00a0]+/g, ' ').replace(/ ?\n[ \n]*/g, '\n').trim();

let reponse;
const arret = (...m) => { console.log(...m); process.exitCode = 1; };
try {
  reponse = await fetch(adresse, { signal: AbortSignal.timeout(25_000), headers: { 'user-agent': 'lecture-de-sources/1.0', 'accept-language': 'fr,en;q=0.8' } });
} catch (e) { arret('ECHEC', e.cause?.code ?? e.name, adresse); }
if (reponse && !reponse.ok) arret('REFUS', reponse.status, adresse);
if (reponse?.ok) await afficher(reponse);
else await reponse?.body?.cancel();

async function afficher(reponse) {
const octets = Buffer.from(await reponse.arrayBuffer());
const type = reponse.headers.get('content-type') ?? '';
let texte;
if (octets.subarray(0, 5).toString() === '%PDF-') {
  const d = mkdtempSync(join(tmpdir(), 'lire-'));
  writeFileSync(join(d, 'a.pdf'), octets);
  execFileSync('pdftotext', ['-enc', 'UTF-8', join(d, 'a.pdf'), join(d, 'a.txt')], { timeout: 20_000 });
  texte = readFileSync(join(d, 'a.txt'), 'utf8');
  rmSync(d, { recursive: true });
} else {
  const jeu = /charset=["']?([\w-]+)/i.exec(type)?.[1] ?? /<meta[^>]+charset=["']?([\w-]+)/i.exec(octets.subarray(0, 3000).toString('latin1'))?.[1] ?? 'utf-8';
  const brut = new TextDecoder(jeu).decode(octets);
  texte = /html/i.test(type) || /^\s*<(!doctype|html)/i.test(brut) ? texteHtml(brut) : brut;
}

console.log(`OUVERT ${reponse.status} ${reponse.url} (${texte.length} caractères)`);
if (!motif) console.log(texte.slice(0, 12_000));
else {
  const n = +contexte, re = new RegExp(motif, 'gi');
  let fin = -1, vus = 0;
  for (const m of texte.matchAll(re)) {
    if (m.index < fin) continue;
    if (++vus > 12) { console.log('... autres passages non affichés'); break; }
    fin = m.index + n;
    console.log(`--- [${m.index}]\n${texte.slice(Math.max(0, m.index - n), fin)}`);
  }
  if (!vus) console.log('motif absent de la page');
}
}
