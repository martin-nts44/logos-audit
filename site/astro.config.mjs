import { defineConfig } from 'astro/config';
import node from '@astrojs/node';
import vercel from '@astrojs/vercel';

// Chez Vercel, l'adresse publique est connue sans réglage. SITE_URL passe toujours avant.
const chezVercel = Boolean(process.env.VERCEL);
if (chezVercel && !process.env.SITE_URL && process.env.VERCEL_PROJECT_PRODUCTION_URL) process.env.SITE_URL = `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`;
const adresse = new URL(process.env.SITE_URL ?? 'http://localhost:4321');

// Rien d'incorporé dans le HTML : la politique de sécurité interdit les scripts et styles en ligne.
export default defineConfig({
  site: adresse.href,
  output: 'server',
  // 512 Ko au plus par envoi : le plus long formulaire fait moins de 20 Ko.
  adapter: chezVercel ? vercel({ maxDuration: 15 }) : node({ mode: 'standalone', bodySizeLimit: 512 * 1024 }),
  build: { inlineStylesheets: 'never' },
  devToolbar: { enabled: false },
  security: {
    checkOrigin: true,
    // Hors du PC, seul le nom de SITE_URL est accepté. Sans SITE_URL, Astro ne connaît que localhost.
    ...(process.env.SITE_URL ? { allowedDomains: [{ protocol: adresse.protocol.slice(0, -1), hostname: adresse.hostname, ...(adresse.port ? { port: adresse.port } : {}) }] } : {}),
  },
  vite: {
    build: { assetsInlineLimit: 0 },
    // PGlite lit ses fichiers à côté de son code : il doit rester dans node_modules.
    ssr: { external: ['@electric-sql/pglite', 'pg'] },
    optimizeDeps: { exclude: ['@electric-sql/pglite'] },
  },
});
