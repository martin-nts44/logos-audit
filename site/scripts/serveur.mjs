#!/usr/bin/env node
/**
 * Lance le site déjà construit : node scripts/serveur.mjs
 * Ajoute deux choses au serveur d'Astro : les en-têtes de sécurité sur les fichiers statiques (images, styles, scripts),
 * que le middleware ne voit pas, et l'écoute sur 127.0.0.1 comme sur ::1 quand l'hôte est « localhost ».
 * PORT (4321), HOST (localhost), DIST_DIR (dist).
 */
import { createServer } from 'node:http';
import { resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const site = fileURLToPath(new URL('../', import.meta.url));

export async function servir({ port = Number(process.env.PORT ?? 4321), hote = process.env.HOST ?? 'localhost', dist = resolve(site, process.env.DIST_DIR ?? 'dist') } = {}) {
  Object.assign(process.env, { PORT: String(port), HOST: hote, ASTRO_NODE_AUTOSTART: 'disabled', ASTRO_NODE_LOGGING: 'disabled' });
  process.env.SITE_DOSSIER ??= site;
  const { startServer } = await import(pathToFileURL(resolve(dist, 'server/entry.mjs')).href);
  const { server: { server }, done } = startServer();
  await new Promise((ok, non) => { if (server.listening) ok(); server.once('listening', ok); done.catch(non); });
  // Avant le code d'Astro : pour une page, le middleware remplace ensuite ces valeurs par les siennes.
  const suite = server.listeners('request');
  server.removeAllListeners('request');
  server.on('request', (q, r) => {
    r.setHeader('X-Content-Type-Options', 'nosniff');
    r.setHeader('X-Frame-Options', 'DENY');
    r.setHeader('Referrer-Policy', 'same-origin');
    r.setHeader('Cross-Origin-Resource-Policy', 'same-origin');
    if (process.env.SITE_PUBLIC !== '1') r.setHeader('X-Robots-Tag', 'noindex, nofollow');
    if (q.method === 'TRACE' || q.method === 'TRACK') return r.writeHead(405, { Allow: 'GET, HEAD, POST' }).end();
    for (const f of suite) f.call(server, q, r);
  });
  server.requestTimeout = 30_000;
  const serveurs = [server];
  if (hote === 'localhost' && !process.env.SERVER_CERT_PATH) {
    const autre = server.address().address === '::1' ? '127.0.0.1' : '::1';
    const second = createServer((q, r) => {
      // Le site ne connaît que le nom « localhost » : ses formulaires refuseraient ceux d'une page ouverte par 127.0.0.1.
      if (!process.env.SITE_URL && /^127\.|^\[::1\]/.test(q.headers.host ?? '')) return r.writeHead(307, { Location: `http://localhost:${port}${q.url.startsWith('/') ? q.url : '/'}` }).end();
      server.emit('request', q, r);
    });
    second.requestTimeout = 30_000;
    // Pas grave si l'autre adresse n'existe pas sur cette machine.
    await new Promise(ok => second.once('error', ok).listen(port, autre, () => { serveurs.push(second); ok(); }));
  }
  return { port, serveurs };
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  try { const { port } = await servir(); console.log(`Le site écoute sur ${process.env.SITE_URL ?? `http://localhost:${port}`}`); }
  catch (e) { console.error(e.code === 'EADDRINUSE' ? `Le port ${process.env.PORT} est déjà pris.` : e.code === 'ERR_MODULE_NOT_FOUND' ? 'Site non construit : lancez « npm run build ».' : e.message); process.exit(1); }
}
