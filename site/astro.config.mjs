import { defineConfig } from 'astro/config';
import node from '@astrojs/node';

// Rien d'incorporé dans le HTML : la politique de sécurité interdit les scripts et styles en ligne.
export default defineConfig({
  site: process.env.SITE_URL ?? 'http://localhost:4321',
  output: 'server',
  adapter: node({ mode: 'standalone' }),
  build: { inlineStylesheets: 'never' },
  devToolbar: { enabled: false },
  security: { checkOrigin: true },
  vite: { build: { assetsInlineLimit: 0 } },
});
