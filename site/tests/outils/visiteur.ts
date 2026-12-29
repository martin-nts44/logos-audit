/** Gestes d'un visiteur et de l'administration, et serveurs de test isolés. */
import { randomInt } from 'node:crypto';
import { readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { test as base, expect, type APIRequestContext, type Browser, type BrowserContext, type Page } from '@playwright/test';
import { lancer, MOT_DE_PASSE, portDeLot } from './lancer.mjs';

export { expect, MOT_DE_PASSE };
export type Site = Awaited<ReturnType<typeof lancer>>;

/** Un site par ouvrier, avec sa base : les groupes de tests ne se voient pas. */
export const test = base.extend<{ ip: string }, { site: Site }>({
  site: [async ({}, use, info) => {
    const site = await lancer({ port: portDeLot(4340 + info.workerIndex) });
    await use(site);
    await site.arreter();
  }, { scope: 'worker', timeout: 60_000 }],
  baseURL: async ({ site }, use) => use(site.adresse),
  /** Une adresse par test (documentation, RFC 5737 et 2544) : les limites d'envoi d'un test ne gênent pas les autres. */
  ip: async ({}, use) => use(nouvelleIp()),
  extraHTTPHeaders: async ({ ip }, use) => use({ 'X-Forwarded-For': ip }),
});
export const nouvelleIp = () => `198.18.${randomInt(256)}.${randomInt(1, 255)}`;
export const courrielNeuf = (nom = 'personne') => `${nom}.${Date.now().toString(36)}${randomInt(1e6)}@exemple.org`;
/** Le numéro est au début : les tests reconnaissent un texte à ses quarante premiers signes. */
export const texteNeuf = (t = 'Un argument de test sur le premier moteur immobile, la causalité et le mouvement') => `N° ${Date.now().toString(36)}${randomInt(1e6)}. ${t}.`;

/** Le formulaire refuse un envoi fait en moins de trois secondes : le jeton « depart » est pris, puis on attend. */
const departs = new Map<string, { jeton: string; pret: number }>();
export async function depart(request: APIRequestContext, adresse: string): Promise<string> {
  let d = departs.get(adresse);
  if (!d) {
    const html = await (await request.get(`${adresse}/proposer`)).text();
    d = { jeton: /name="depart" value="([^"]+)"/.exec(html)![1], pret: Date.now() + 3200 };
    departs.set(adresse, d);
  }
  await new Promise(f => setTimeout(f, Math.max(0, d!.pret - Date.now())));
  return d.jeton;
}

export type Envoi = Partial<Record<'type' | 'camp' | 'argument' | 'texte' | 'source' | 'pseudo' | 'courriel' | 'garder' | 'consentement' | 'site_web' | 'depart', string>>;
/** Envoi direct, sans navigateur. */
export async function proposer(request: APIRequestContext, site: Site, champs: Envoi = {}, entetes: Record<string, string> = {}) {
  const form = { type: 'argument', camp: 'pour', argument: '', texte: texteNeuf(), source: '', pseudo: '', courriel: '', consentement: '1', depart: await depart(request, site.adresse), ...champs };
  const r = await request.post(`${site.adresse}/api/proposer`, { form, headers: { Origin: site.adresse, ...entetes } });
  return { r, form, corps: r.headers()['content-type']?.includes('json') ? await r.json() as { ok: boolean; suivi?: string | null; aConfirmer?: boolean; erreurs?: Record<string, string> } : null };
}

/** Remplit /proposer dans un navigateur et l'envoie. */
export async function remplir(page: Page, champs: Envoi) {
  await page.goto('/proposer');
  const debut = Date.now();
  await page.locator(`input[name=type][value="${champs.type ?? 'argument'}"]`).check();
  if (champs.argument) await page.locator('[name=argument]').fill(champs.argument);
  await page.locator(`input[name=camp][value="${champs.camp ?? 'pour'}"]`).check();
  for (const n of ['texte', 'source', 'pseudo', 'courriel'] as const) if (champs[n]) await page.locator(`[name=${n}]`).fill(champs[n]!);
  if (champs.garder) await page.locator('[name=garder]').check();
  await page.locator('[name=consentement]').check();
  await page.waitForTimeout(Math.max(0, 3200 - (Date.now() - debut)));
  await page.locator('main form button[type=submit]').click();
}

/** Contexte connecté à l'administration. Chaque appel prend une adresse neuve : la connexion est limitée à cinq essais. */
export async function administration(browser: Browser, site: Site, options: Parameters<Browser['newContext']>[0] = {}): Promise<{ page: Page; contexte: BrowserContext }> {
  const contexte = await browser.newContext({ baseURL: site.adresse, extraHTTPHeaders: { 'X-Forwarded-For': nouvelleIp() }, ...options });
  const page = await contexte.newPage();
  await page.goto('/admin/connexion');
  await page.locator('[name=mot]').fill(MOT_DE_PASSE);
  await page.locator('main form button[type=submit]').click();
  await expect(page).toHaveURL(/\/admin$/);
  return { page, contexte };
}

/** Ouvre dans l'administration la proposition qui contient ce texte. */
export async function ouvrirProposition(page: Page, texte: string, statut = 'en_attente') {
  await page.goto(`/admin?statut=${statut}`);
  await page.locator('main a[href^="/admin/propositions/"]').filter({ hasText: texte.slice(0, 40) }).first().click();
  await expect(page.locator('[data-texte-visiteur]')).toContainText(texte.slice(0, 60));
}

/** Messages de la boîte locale pour un modèle, avec leurs liens, du plus récent au plus ancien. */
export async function boite(page: Page, modele: string) {
  await page.goto('/admin/courriels');
  return page.locator(`[data-courriel][data-modele^="${modele}"]`).evaluateAll(l => l.map(d => ({
    sujet: d.querySelector('summary')!.textContent!.trim(), texte: d.querySelector('.depli-corps')!.textContent!, html: d.querySelector('pre')!.textContent!,
    liens: [...d.querySelectorAll('a')].map(a => a.getAttribute('href')!),
  })));
}
export const lienVers = (m: { liens: string[] }, debut: string) => m.liens.find(l => new URL(l).pathname.startsWith(debut)) ?? '';

export async function exporter(site: Site) {
  const f = join(site.base, `export-${Date.now()}.json`);
  const r = await site.script('exporter-propositions.mjs', [f]);
  expect(r.code, r.erreurs).toBe(0);
  return { fichier: f, donnees: JSON.parse(readFileSync(f, 'utf8')) as { avertissement: string; propositions: Record<string, unknown>[] }, brut: readFileSync(f, 'utf8') };
}
export async function importerVerdicts(site: Site, verdicts: unknown) {
  const f = join(site.base, `verdicts-${Date.now()}.json`);
  writeFileSync(f, JSON.stringify(verdicts));
  return site.script('importer-verdicts.mjs', [f]);
}
