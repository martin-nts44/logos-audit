import { defineConfig, devices } from '@playwright/test';

/**
 * Tests du site : `npm run test:e2e`.
 *
 *  - `LOT=1` (0 à 9) : ports et fichiers à part, pour lancer plusieurs groupes en même temps (voir tests/outils/tout.sh).
 *  - `SANS_BUILD=1` : réutilise la construction déjà faite dans tests/.tmp/dist.
 *  - `CHROMIUM=/chemin/vers/le/navigateur` : autre Chromium que celui de ce PC. Rien n'est téléchargé.
 *
 * Le serveur du port 4333 sert aux tests de lecture. Les tests qui écrivent (parcours, sécurité) ouvrent
 * chacun leur propre serveur avec une base neuve : ils peuvent donc tourner en même temps, sans se gêner.
 */
export const CHROMIUM = process.env.CHROMIUM
  ?? 'C:/Users/PC/AppData/Local/ms-playwright/chromium_headless_shell-1248/chrome-headless-shell-win64/chrome-headless-shell.exe';
export const LOT = Number(process.env.LOT ?? 0);
export const PORT = 4333 + LOT * 200;
export const ADRESSE = `http://localhost:${PORT}`;

const ordinateur = { ...devices['Desktop Chrome'], viewport: { width: 1440, height: 900 } };
const telephone = { ...devices['Desktop Chrome'], viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true, deviceScaleFactor: 2 };
const lecture = /(pages|accessibilite|langues)\.spec\.ts/;
const ecriture = /(parcours|securite)\.spec\.ts/;

export default defineConfig({
  testDir: './tests/e2e',
  outputDir: `./tests/.tmp/resultats-${LOT}`,
  fullyParallel: true,
  workers: Number(process.env.OUVRIERS ?? 8),
  retries: 0,
  forbidOnly: true,
  timeout: 45_000,
  expect: { timeout: 6_000 },
  reporter: [['list'], ['json', { outputFile: `./tests/.tmp/resultats-${LOT}.json` }]],
  use: {
    baseURL: ADRESSE,
    locale: 'fr-FR',
    timezoneId: 'Europe/Paris',
    // Un geste bloqué dix secondes est un défaut : inutile d'attendre la fin du test.
    actionTimeout: 10_000,
    navigationTimeout: 15_000,
    // Lourd : seulement à la demande, avec TRACE=1.
    trace: process.env.TRACE === '1' ? 'retain-on-failure' : 'off',
    screenshot: 'only-on-failure',
    launchOptions: { executablePath: CHROMIUM },
  },
  projects: [
    { name: 'ordinateur', testMatch: lecture, use: ordinateur },
    { name: 'telephone', testMatch: lecture, use: telephone },
    { name: 'ecriture', testMatch: ecriture, use: ordinateur },
    { name: 'ecriture-telephone', testMatch: /parcours\.spec\.ts/, grep: /@telephone/, use: telephone },
  ],
  webServer: {
    command: 'node tests/outils/serveur.mjs',
    url: `${ADRESSE}/`,
    reuseExistingServer: false,
    timeout: 240_000,
    stdout: 'pipe',
    env: { PORT: String(PORT), LOT: String(LOT) },
  },
});
