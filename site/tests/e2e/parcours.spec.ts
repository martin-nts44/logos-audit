/** Un visiteur propose, on lui répond, il suit, il efface. Aucun e-mail réel : tout est lu dans la boîte locale. */
import { ARGUMENTS } from '../outils/contenu.ts';
import { administration, boite, courrielNeuf, expect, exporter, importerVerdicts, lienVers, nouvelleIp, ouvrirProposition, proposer, remplir, test, texteNeuf } from '../outils/visiteur.ts';

const chemin = (u: string) => new URL(u).pathname;
const VISE = ARGUMENTS[0].id;

test('avec e-mail, du début à la fin @telephone', async ({ page, browser, site }) => {
  test.setTimeout(150_000);
  const texte = texteNeuf('Le premier moteur immobile explique le mouvement mieux qu’une suite infinie de causes'), courriel = courrielNeuf();
  const { page: admin, contexte } = await administration(browser, site);

  await test.step('proposer : les arguments proches apparaissent', async () => {
    await page.goto('/proposer');
    await page.locator('[name=texte]').fill(texte);
    await expect(page.locator('[data-proches] a[href^="/arguments/"]').first()).toBeVisible();
    await remplir(page, { texte, courriel, pseudo: 'Alex', camp: 'pour', source: 'Aristote, Métaphysique, livre Lambda' });
    await expect(page.locator('.encart--succes')).toContainText(/e-mail de confirmation/i);
    await expect(page.locator('main')).not.toContainText(courriel);
  });

  let confirmer = '', effacer = '';
  await test.step('rien n’est lu avant la confirmation', async () => {
    await admin.goto('/admin?statut=en_attente');
    await expect(admin.locator('main')).not.toContainText(texte.slice(0, 40));
    const [m] = await boite(admin, 'confirmation');
    confirmer = lienVers(m, '/confirmer/');
    effacer = lienVers(m, '/desinscription/');
    expect(m.texte, 'avant le clic, l’adresse peut être celle de quelqu’un d’autre').not.toContain('Alex');
    expect(m.texte).not.toContain('moteur immobile');
  });

  await test.step('ouvrir le lien ne confirme rien ; le bouton, si', async () => {
    for (let i = 0; i < 3; i++) await page.goto(chemin(confirmer));
    await admin.goto('/admin?statut=en_attente');
    await expect(admin.locator('main')).not.toContainText(texte.slice(0, 40));
    await page.locator('main form button').click();
    await expect(page.locator('.encart--succes')).toBeVisible();
    const r = await page.goto(chemin(confirmer));
    expect(r!.status(), 'le lien ne sert qu’une fois').toBe(404);
  });

  await test.step('demander une précision', async () => {
    await ouvrirProposition(admin, texte);
    const f = admin.locator('form:has(input[value=preciser])');
    await f.locator('textarea').fill('De quel mouvement parlez-vous : le changement ou le déplacement ?');
    await f.locator('button[value=apercu]').click();
    await expect(admin.locator('section[aria-label="Aperçu"]')).toContainText('De quel mouvement');
    await admin.locator('form:has(input[value=preciser]) button[value=envoyer]').click();
    await expect(admin.locator('.encart--succes')).toBeVisible();
  });

  let suivi = '';
  await test.step('le visiteur répond depuis sa page de suivi', async () => {
    const [m] = await boite(admin, 'precision');
    expect(m.texte).toContain('Bonjour Alex');
    suivi = lienVers(m, '/suivi/');
    await page.goto(chemin(suivi));
    await expect(page.locator('main')).toContainText('De quel mouvement');
    await page.locator('[name=precision]').fill('Je parle du changement en général, au sens d’Aristote.');
    await page.locator('main form button').click();
    await expect(page.locator('[data-statut]')).toHaveAttribute('data-statut', 'en_attente');
  });

  await test.step('accepter, exporter sans e-mail ni pseudo', async () => {
    await ouvrirProposition(admin, texte);
    await expect(admin.locator('main')).toContainText('au sens d’Aristote');
    await admin.locator('form:has(input[value=accepter]) button').click();
    await expect(admin.locator('.encart--succes')).toBeVisible();
    await page.goto(chemin(suivi));
    await expect(page.locator('[data-statut]')).toHaveAttribute('data-statut', 'acceptee');
  });

  await test.step('importer un verdict', async () => {
    const e = await exporter(site);
    const p = e.donnees.propositions.find(x => x.texte === texte)!;
    expect(p, 'la proposition est dans l’export').toBeTruthy();
    expect(e.brut).not.toContain(courriel);
    expect(e.brut).not.toContain('Alex');
    expect(e.brut).not.toMatch(/[\w.]+@[\w.]+/);
    const faux = await importerVerdicts(site, [{ id: p.id, verdict: 'genial', raison: 'x' }]);
    expect(faux.code, 'un verdict inconnu est refusé').not.toBe(0);
    const r = await importerVerdicts(site, { verdicts: [{ id: p.id, verdict: 'affaibli', raison: 'La cause première ne prouve pas un Dieu personnel. Il reste une question sérieuse sur l’origine du changement.', argument_id: null, avis: [{ juge: 'Claude', verdict: 'affaibli', motif: 'Le saut final manque.' }, { juge: 'Codex', verdict: 'affaibli', motif: 'Conclusion trop forte.' }] }] });
    expect(r.code, r.erreurs).toBe(0);
  });

  await test.step('lire le résultat, puis tout effacer', async () => {
    await page.goto(chemin(suivi));
    await expect(page.locator('[data-statut]')).toHaveAttribute('data-statut', 'jugee');
    await expect(page.locator('main')).toContainText('Le saut final manque.');
    await expect(page.locator('main')).toContainText(/ne gardons pas votre e-mail/i);
    const [m] = await boite(admin, 'resultat_affaibli');
    expect(m.texte).toContain('La cause première ne prouve pas');
    expect(lienVers(m, '/desinscription/'), 'chaque e-mail permet de tout effacer').not.toBe('');
    await page.goto(chemin(effacer));
    await expect(page.locator('main form button')).toBeVisible();
    await page.goto(chemin(suivi));
    await expect(page.locator('main'), 'ouvrir le lien n’a rien effacé').toContainText(texte.slice(0, 40));
    await page.goto(chemin(effacer));
    await page.locator('main form button').click();
    await expect(page.locator('.encart--succes')).toBeVisible();
    expect((await page.goto(chemin(suivi)))!.status()).toBe(404);
    await admin.goto('/admin?statut=toutes');
    await expect(admin.locator('main')).not.toContainText(texte.slice(0, 40));
    await admin.goto('/admin/courriels');
    expect(await admin.content(), 'les messages partent avec la proposition').not.toContain(suivi);
  });
  await contexte.close();
});

test('sans e-mail : lien secret montré une fois, copiable, puis effacement @telephone', async ({ page, context, site, browser }) => {
  await context.grantPermissions(['clipboard-read', 'clipboard-write'], { origin: site.adresse });
  const texte = texteNeuf();
  await remplir(page, { texte, camp: 'contre' });
  const lien = await page.locator('[data-lien-suivi]').inputValue();
  expect(lien).toMatch(/\/suivi\/[\w-]{43}$/);
  await page.locator('[data-copier="lien-suivi"]').click();
  await page.waitForTimeout(300);
  expect(await page.evaluate(() => navigator.clipboard.readText()), 'le lien copié est le bon').toBe(lien);
  await page.goto(chemin(lien));
  await expect(page.locator('main')).toContainText(texte.slice(0, 40));
  await expect(page.locator('[data-statut]')).toHaveAttribute('data-statut', 'en_attente');
  const { page: admin, contexte } = await administration(browser, site);
  const avant = (await boite(admin, '')).length;
  await ouvrirProposition(admin, texte);
  await expect(admin.locator('main')).toContainText('Sans e-mail');
  await admin.locator('form:has(input[value=refuser]) textarea').fill('Le texte ne dit pas quel argument il attaque.');
  await admin.locator('form:has(input[value=refuser]) button[value=envoyer]').click();
  await expect(admin.locator('.encart--succes')).toBeVisible();
  expect((await boite(admin, '')).length, 'aucun message sans adresse').toBe(avant);
  await page.reload();
  await expect(page.locator('main')).toContainText('Le texte ne dit pas quel argument il attaque.');
  await page.locator('a[href^="/desinscription/"]').click();
  await page.locator('main form button').click();
  expect((await page.goto(chemin(lien)))!.status()).toBe(404);
  await contexte.close();
});

test('sans JavaScript, tout le parcours marche', async ({ browser, site }) => {
  const c = await browser.newContext({ javaScriptEnabled: false, baseURL: site.adresse, extraHTTPHeaders: { 'X-Forwarded-For': nouvelleIp() } });
  const page = await c.newPage(), texte = texteNeuf(), courriel = courrielNeuf();
  await remplir(page, { texte: 'Trop court', courriel });
  await expect(page.locator('[data-erreurs]')).toBeVisible();
  await expect(page.locator('[name=courriel]'), 'la saisie est gardée').toHaveValue(courriel);
  await expect(page.locator('[name=texte]')).toHaveAttribute('aria-invalid', 'true');
  await remplir(page, { texte, courriel });
  await expect(page.locator('.encart--succes')).toBeVisible();
  const { page: admin, contexte } = await administration(browser, site, { javaScriptEnabled: false });
  const m = (await boite(admin, 'confirmation'))[0];
  await page.goto(chemin(lienVers(m, '/confirmer/')));
  await page.locator('main form button').click();
  await page.locator('a[href^="/suivi/"]').click();
  await expect(page.locator('main')).toContainText(texte.slice(0, 40));
  await ouvrirProposition(admin, texte);
  await admin.locator('form:has(input[value=accepter]) button').click();
  await expect(admin.locator('.encart--succes')).toBeVisible();
  await contexte.close();
  await c.close();
});

test('relier à un argument : le message relu est bien celui qui part', async ({ page, browser, site, request }) => {
  const texte = texteNeuf(), courriel = courrielNeuf();
  await proposer(request, site, { texte, courriel, pseudo: 'Camille' });
  const { page: admin, contexte } = await administration(browser, site);
  await page.goto(chemin(lienVers((await boite(admin, 'confirmation'))[0], '/confirmer/')));
  await page.locator('main form button').click();
  await ouvrirProposition(admin, texte);
  const f = admin.locator('form:has(input[value=relier])');
  await f.locator('[name=argument]').fill('O-999');
  await f.locator('button[value=envoyer]').click();
  await expect(admin.locator('.encart--erreur')).toBeVisible();
  await f.locator('[name=argument]').fill(VISE);
  await f.locator('textarea').fill('Votre idée est au troisième paragraphe de cette page.');
  await f.locator('button[value=apercu]').click();
  await expect(admin.locator('section[aria-label="Aperçu"]')).toContainText('troisième paragraphe');
  await admin.locator('form:has(input[value=relier]) button[value=envoyer]').click();
  await expect(admin.locator('.encart--succes')).toBeVisible();
  const m = (await boite(admin, 'relie'))[0];
  expect(chemin(lienVers(m, '/arguments/'))).toBe(`/arguments/${VISE}`);
  expect(m.texte).toContain('troisième paragraphe');
  await contexte.close();
});

test('suivre un argument depuis sa page, puis se désinscrire', async ({ page, browser, site }) => {
  const courriel = courrielNeuf('suivi');
  await page.goto(`/arguments/${VISE}`);
  const debut = Date.now(), f = page.locator('form[action="/api/suivre"]');
  // Le formulaire est replié : on l'ouvre comme un visiteur.
  const volet = page.locator('details:has(form[action="/api/suivre"]) > summary');
  if (await volet.count()) await volet.click();
  await f.locator('input[type=email]').fill(courriel);
  const accord = f.locator('[name=consentement][type=checkbox]');
  if (await accord.count()) await accord.check();
  await page.waitForTimeout(Math.max(0, 3200 - (Date.now() - debut)));
  await f.locator('button[type=submit]').click();
  await expect(page.locator('main')).toContainText(/vérifiez vos e-mails|message de confirmation/i);
  const { page: admin, contexte } = await administration(browser, site);
  const m = (await boite(admin, 'confirmation_suivi'))[0];
  await page.goto(chemin(lienVers(m, '/confirmer/')));
  await page.locator('main form button').click();
  await expect(page.locator('.encart--succes')).toBeVisible();
  await page.goto(chemin(lienVers(m, '/desinscription/')));
  await expect(page.locator('main form button')).toBeVisible();
  await page.locator('main form button').click();
  await expect(page.locator('.encart--succes')).toBeVisible();
  expect((await page.goto(chemin(lienVers(m, '/desinscription/'))))!.status()).toBe(404);
  await contexte.close();
});

test('garder l’e-mail seulement si c’est demandé : suivi après verdict, puis désinscription', async ({ page, browser, site, request }) => {
  test.setTimeout(90_000);
  const texte = texteNeuf(), courriel = courrielNeuf('garde');
  await proposer(request, site, { type: 'reponse', argument: VISE, camp: '', texte, courriel, garder: '1' });
  let { page: admin, contexte } = await administration(browser, site);
  await page.goto(chemin(lienVers((await boite(admin, 'confirmation'))[0], '/confirmer/')));
  await page.locator('main form button').click();
  await ouvrirProposition(admin, texte);
  await admin.locator('form:has(input[value=accepter]) button').click();
  const p = (await exporter(site)).donnees.propositions.find(x => x.texte === texte)!;
  const r = await importerVerdicts(site, [{ id: p.id, verdict: 'ouvert', raison: 'La réponse est nouvelle et sérieuse. Le verdict du site reste le même pour le moment.', argument_id: VISE }]);
  expect(r.code, r.erreurs).toBe(0);
  const m = (await boite(admin, 'resultat_ouvert'))[0];
  expect(m.texte).toMatch(/prévenu si ce verdict change/i);
  const desinscrire = m.liens.filter(l => chemin(l).startsWith('/desinscription/'));
  expect(desinscrire.length, 'se désinscrire et tout effacer sont deux liens').toBeGreaterThanOrEqual(2);
  for (const l of desinscrire) {
    await page.goto(chemin(l));
    await page.locator('main form button').click();
    await expect(page.locator('.encart--succes')).toBeVisible();
  }
  await contexte.close();
});

test('erreurs du formulaire : chacune est dite, liée à son champ, et prend le focus', async ({ page }) => {
  await page.goto('/proposer');
  // Le navigateur bloquerait l'envoi avant nous : on retire ses contrôles pour lire ceux du site.
  await page.evaluate(() => document.querySelector<HTMLFormElement>('[data-proposer]')!.noValidate = true);
  await page.locator('input[name=type][value=reponse]').check();
  await page.locator('[name=courriel]').fill('pas-une-adresse');
  await page.locator('main form button[type=submit]').click();
  const resume = page.locator('[data-erreurs]');
  await expect(resume).toBeFocused();
  expect(await resume.locator('li').count()).toBeGreaterThanOrEqual(4);
  for (const a of await resume.locator('a[href^="#"]').all()) await expect(page.locator((await a.getAttribute('href'))!)).toHaveCount(1);
  for (const n of ['texte', 'courriel', 'argument']) {
    const c = page.locator(`[name=${n}]`);
    await expect(c).toHaveAttribute('aria-invalid', 'true');
    const ids = (await c.getAttribute('aria-describedby'))!.split(' ');
    const dit = await page.evaluate(i => i.map(x => document.getElementById(x)?.textContent ?? '').join(' '), ids);
    expect(dit.trim().length).toBeGreaterThan(20);
  }
  await expect(page.locator('input[name=type][value=reponse]')).toBeChecked();
});

test('un lien vers /proposer préremplit l’argument contesté', async ({ page }) => {
  await page.goto(`/arguments/${VISE}`);
  await page.locator('a[href^="/proposer?type=contestation"]').first().click();
  await expect(page.locator('input[name=type][value=contestation]')).toBeChecked();
  await expect(page.locator('[name=argument]')).toHaveValue(VISE);
});
