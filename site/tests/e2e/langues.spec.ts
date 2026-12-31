/** Version simple et langues, dans un vrai navigateur : boutons, sens de lecture, débordements, accessibilité. */
import AxeBuilder from '@axe-core/playwright';
import { expect, test } from '@playwright/test';
import { LANGUES } from '../../src/lib/langues.ts';

const NORMES = ['wcag2a', 'wcag2aa', 'wcag21aa', 'wcag22aa'];

test('le bouton « Version simple » garde la page, et le retour aussi', async ({ page }) => {
  await page.goto('/arguments/O-055');
  const complet = await page.locator('h1').innerText();
  await page.locator('.versions a').nth(1).click();
  await expect(page).toHaveURL(/\/simple\/arguments\/O-055$/);
  expect(await page.locator('h1').innerText()).not.toBe(complet);
  await expect(page.locator('.en-bref section')).toHaveCount(3);
  await page.locator('.versions a').first().click();
  await expect(page).toHaveURL(/\/arguments\/O-055$/);
  await expect(page.locator('h1')).toHaveText(complet);
});

test('le choix de la langue garde la page et la version', async ({ page }) => {
  await page.goto('/simple/arguments/P-010');
  await page.locator('.langues > summary').click();
  await expect(page.locator('.langues li a')).toHaveCount(LANGUES.length);
  await page.locator('.langues li a[lang="he"]').click();
  await expect(page).toHaveURL(/\/he\/simple\/arguments\/P-010$/);
  await expect(page.locator('html')).toHaveAttribute('dir', 'rtl');
  await page.locator('nav.fil a').first().click();
  await expect(page).toHaveURL(/\/he\/simple\/arguments$/);
});

test('sans JavaScript, les deux boutons marchent', async ({ browser, baseURL }) => {
  const c = await browser.newContext({ javaScriptEnabled: false, baseURL }), page = await c.newPage();
  await page.goto('/arguments');
  await page.locator('.langues > summary').click();
  await page.locator('.langues li a[lang="tr"]').click();
  await expect(page.locator('html')).toHaveAttribute('lang', 'tr');
  await c.close();
});

test('une personne qui ne lit pas le français voit un lien vers sa langue', async ({ browser, baseURL }) => {
  const c = await browser.newContext({ locale: 'es-MX', baseURL }), page = await c.newPage();
  await page.goto('/methode');
  await expect(page.locator('[data-suggestion]')).toHaveText('Español');
  await expect(page.locator('[data-suggestion]')).toHaveAttribute('href', /\/es\/methode$/);
  await c.close();
});

test('recherche et favoris restent dans la langue', async ({ page }) => {
  await page.goto('/en/arguments');
  await page.locator('#q').fill('future');
  await expect(page).toHaveURL(/\/en\/arguments\?q=future/);
  await expect(page.locator('.ligne[data-id="O-055"] h2')).toContainText(/future/i);
  await page.goto('/en/arguments/O-055');
  await page.locator('[data-favori]').click();
  await page.goto('/en/favoris');
  await expect(page.locator('.ligne[data-id="O-055"]')).toContainText(/future/i);
});

for (const l of LANGUES.filter(l => l.code !== 'fr')) {
  test(`${l.francais} : rien ne déborde, aucune erreur, axe`, async ({ page }) => {
    const erreurs: string[] = [];
    page.on('pageerror', e => erreurs.push(String(e)));
    page.on('console', m => { if (m.type() === 'error') erreurs.push(m.text()); });
    for (const p of ['', '/arguments/O-001', '/simple/textes/L-001', '/statistiques']) {
      await page.emulateMedia({ reducedMotion: 'reduce' });
      await page.goto(`/${l.code}${p}`);
      await page.evaluate(() => document.fonts.ready.then(() => 0));
      expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth), `${p} déborde`).toBeLessThanOrEqual(0);
      const { violations } = await new AxeBuilder({ page }).withTags(NORMES).analyze();
      expect(violations.map(v => `${p} ${v.id} : ${v.nodes[0].target.join(' ')} ${v.nodes[0].failureSummary?.slice(0, 160)}`)).toEqual([]);
    }
    expect(erreurs).toEqual([]);
  });
}

test('version simple : rien ne déborde, axe', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  for (const p of ['', '/arguments', '/arguments/O-101', '/debat', '/debat/IS-01', '/origines/F-01', '/parcours', '/face-a-face?a=O-012&b=P-010']) {
    await page.goto(`/simple${p}`);
    expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth), `${p} déborde`).toBeLessThanOrEqual(0);
    const { violations } = await new AxeBuilder({ page }).withTags(NORMES).analyze();
    expect(violations.map(v => `${p} ${v.id} : ${v.nodes[0].target.join(' ')}`)).toEqual([]);
  }
});
