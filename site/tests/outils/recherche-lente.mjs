#!/usr/bin/env node
/** Recherches les plus coûteuses que l'on puisse demander : temps d'une demande, puis de 40 en même temps. */
import { lancer, portDeLot } from './lancer.mjs';
const s = await lancer({ port: portDeLot(4435) });
const cas = { normale: 'mal', vide: 'zzzzqqqq', faute: 'big bnag', longue: 'a '.repeat(100), 'mots inconnus': 'azertyui '.repeat(22), 'mots fréquents puis inconnu': 'univers existe cause monde homme raison morale '.repeat(3) + 'zzzzz', 'une lettre d’écart partout': 'mande monte honde ronde sonde '.repeat(6) };
for (const chemin of ['/arguments?q=', '/api/recherche?q=']) for (const [nom, q] of Object.entries(cas)) {
  const u = s.adresse + chemin + encodeURIComponent(q.slice(0, 200)), l = [];
  for (let i = 0; i < 7; i++) { const t = performance.now(); await (await fetch(u)).text(); l.push(performance.now() - t); }
  l.sort((a, b) => a - b);
  const t = performance.now();
  await Promise.all(Array.from({ length: 40 }, () => fetch(u).then(r => r.text())));
  console.log(`${chemin.split('?')[0]} ${nom} : ${l[3].toFixed(0)} ms ; 40 en même temps : ${(performance.now() - t).toFixed(0)} ms`);
}
await s.arreter();
