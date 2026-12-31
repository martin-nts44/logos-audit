/** Pages de lecture : elles répondent, se lisent sans erreur, ne débordent pas et ne parlent à aucun autre site. */
import { expect, test, type Page } from '@playwright/test';
import { ARGUMENTS, DEBAT, EXEMPLES, PAGES, PAGES_FIXES, PAGES_VISITEURS, PASSAGES, TEXTES, AFFIRMATIONS } from '../outils/contenu.ts';

/** Note les erreurs de console et les requêtes vers d'autres sites. À appeler avant goto. */
function surveiller(page: Page, adresse: string) {
  const erreurs: string[] = [], dehors: string[] = [];
  page.on('console', m => { if (m.type() === 'error' || m.type() === 'warning') erreurs.push(`${m.type()} : ${m.text()}`); });
  page.on('pageerror', e => erreurs.push(`exception : ${e.message}`));
  page.on('request', r => { if (!/^(data|blob|about):/.test(r.url()) && new URL(r.url()).origin !== adresse) dehors.push(r.url()); });
  page.on('response', r => { if (r.status() >= 400 && r.request().resourceType() !== 'document') erreurs.push(`${r.status()} ${r.url()}`); });
  return { erreurs, dehors };
}

/** Éléments visibles qui sortent de l'écran sans être dans une zone qui défile. */
const debordements = (page: Page) => page.evaluate(() => {
  const large = document.documentElement.clientWidth, sortie: string[] = [];
  if (document.documentElement.scrollWidth > large) sortie.push(`page large de ${document.documentElement.scrollWidth} px pour ${large} px`);
  for (const e of document.body.querySelectorAll<HTMLElement>('*')) {
    const r = e.getBoundingClientRect();
    // Entièrement à gauche de l'écran : caché exprès (champ piège), et jamais de barre de défilement.
    if (r.width === 0 || r.height === 0 || r.right <= large + 1 && r.left >= -1 || r.right <= 0) continue;
    if (!e.checkVisibility({ opacityProperty: true, visibilityProperty: true })) continue;
    let p: HTMLElement | null = e, range = false;
    // Une image recadrée par son cadre n'est pas un débordement ; un texte coupé, si.
    const image = !e.textContent?.trim();
    // Une zone qui défile (tableau) ou un texte réservé aux lecteurs d'écran (rogné à 1 px) ne déborde pas.
    for (; p && p !== document.body; p = p.parentElement) {
      const s = getComputedStyle(p);
      if (/(auto|scroll)/.test(s.overflowX) || image && p !== e && /(hidden|clip)/.test(s.overflowX) && p.getBoundingClientRect().right <= large + 1 || s.position === 'absolute' && (s.clipPath !== 'none' || p.offsetWidth <= 1) || s.position === 'fixed') { range = true; break; }
    }
    if (!range) sortie.push(`${e.tagName.toLowerCase()}.${e.className} de ${Math.round(r.left)} à ${Math.round(r.right)} : ${(e.textContent ?? '').trim().slice(0, 40)}`);
  }
  return sortie.slice(0, 5);
});

for (const chemin of [...PAGES, ...PAGES_VISITEURS]) {
  test(`${chemin} : se lit, sans erreur ni débordement`, async ({ page, baseURL }) => {
    const { erreurs, dehors } = surveiller(page, baseURL!);
    const reponse = await page.goto(chemin, { waitUntil: 'networkidle' });
    expect(reponse!.status()).toBe(200);
    expect(reponse!.headers()['content-type']).toContain('text/html');
    await expect(page.locator('h1')).toHaveCount(1);
    await expect(page.locator('h1')).not.toHaveText(/^\s*$/);
    expect((await page.title()).trim().length).toBeGreaterThan(5);
    await expect(page.locator('html')).toHaveAttribute('lang', 'fr');
    await expect(page.locator('main')).toHaveCount(1);
    await expect(page.locator('meta[name=description]')).toHaveAttribute('content', /\S{3}/);

    const evitement = page.locator('body a[href^="#"]').first();
    const cible = await evitement.getAttribute('href');
    await expect(page.locator(cible!), 'le lien d’évitement mène au contenu').toHaveCount(1);
    expect(await page.evaluate(() => document.querySelector('a[href], button, input, select, textarea, summary')?.getAttribute('href')), 'premier élément au clavier').toBe(cible);

    const ids = await page.evaluate(() => { const v = new Map<string, number>(); for (const e of document.querySelectorAll('[id]')) v.set(e.id, (v.get(e.id) ?? 0) + 1); return [...v].filter(([, n]) => n > 1).map(([i]) => i); });
    expect(ids, 'identifiants en double').toEqual([]);
    const texte = await page.locator('body').innerText();
    expect(texte, 'valeur vide affichée').not.toMatch(/\bundefined\b|\[object Object\]|\bNaN\b|\bnull\b/);

    expect.soft(await debordements(page), 'largeur de l’écran').toEqual([]);
    if (page.viewportSize()!.width < 600) {
      await page.setViewportSize({ width: 320, height: 640 });
      expect.soft(await debordements(page), 'à 320 px').toEqual([]);
    }
    // En dernier : les images et scripts différés ont eu le temps de se charger.
    await page.evaluate(() => scrollTo(0, document.body.scrollHeight));
    await page.waitForLoadState('networkidle');
    expect(erreurs, 'console et fichiers').toEqual([]);
    expect(dehors, 'requêtes vers un autre site').toEqual([]);
  });
}

test.describe('une seule fois', () => {
  test.beforeEach(({}, info) => { test.skip(info.project.name !== 'ordinateur', 'sans rapport avec la taille de l’écran'); });

  test('titres de page tous différents', async ({ request }) => {
    const titres = new Map<string, string[]>();
    for (const c of new Set(PAGES_FIXES.map(p => p.split('?')[0]))) {
      const t = /<title>([^<]*)<\/title>/.exec(await (await request.get(c)).text())?.[1] ?? '';
      titres.set(t, [...(titres.get(t) ?? []), c]);
    }
    expect([...titres].filter(([, c]) => c.length > 1)).toEqual([]);
  });

  test('chaque argument, texte et affirmation a sa page', async ({ request }) => {
    test.setTimeout(180_000);
    const chemins = [...ARGUMENTS.map(a => `/arguments/${a.id}`), ...PASSAGES.map(p => `/textes/${p.id}`), ...DEBAT.map(a => `/debat/${a.id}`), ...AFFIRMATIONS.map(a => `/origines/${a.id}`)];
    const ratees: string[] = [];
    await parLots(chemins, 16, async c => {
      const r = await request.get(c, { maxRedirects: 0 });
      const html = await r.text();
      const n = html.match(/<h1[\s>]/g)?.length ?? 0;
      if (r.status() !== 200 || n !== 1) ratees.push(`${c} : ${r.status()}, ${n} h1`);
    });
    expect(ratees).toEqual([]);
    // Les livres n'ont pas chacun leur page : ils sont tous décrits dans /textes, avec une ancre.
    const livres = await (await request.get('/textes')).text();
    expect(TEXTES.filter(t => !livres.includes(`id="${t.id}"`)).map(t => t.id)).toEqual([]);
  });

  test('aucun lien interne mort, ancres comprises', async ({ request }) => {
    test.setTimeout(240_000);
    const vues = new Map<string, Set<string> | null>(), depuis = new Map<string, string>(), morts: string[] = [], ancres: [string, string, string][] = [];
    let file = ['/', ...PAGES];
    while (file.length) {
      const lot = [...new Set(file)].filter(c => !vues.has(c)).slice(0, 4000);
      file = [];
      await parLots(lot, 16, async c => {
        vues.set(c, null);
        const r = await request.get(c);
        if (r.status() !== 200) { morts.push(`${r.status()} ${c} (lié depuis ${depuis.get(c) ?? '?'})`); return; }
        if (!r.headers()['content-type']?.includes('text/html')) return;
        const html = await r.text();
        vues.set(c, new Set([...html.matchAll(/\sid="([^"]+)"/g)].map(m => decoder(m[1]))));
        for (const [, brut] of html.matchAll(/<a\b[^>]*?\shref="([^"]*)"/g)) {
          const href = decoder(brut);
          if (/^(https?:|mailto:|tel:)/.test(href)) continue;
          const u = new URL(href, `http://x${c}`), cible = u.pathname + u.search;
          if (u.hash.length > 1) ancres.push([c, cible, decodeURIComponent(u.hash.slice(1))]);
          // Les listes filtrées forment une infinité d'adresses : une seule page de chaque suffit.
          if (/^\/(hasard|admin)/.test(u.pathname) || u.search && !/^\/face-a-face/.test(u.pathname) && c.includes('?')) continue;
          if (!vues.has(cible)) { depuis.set(cible, c); file.push(cible); }
        }
      });
    }
    for (const [de, vers, id] of ancres) { const i = vues.get(vers); if (i && !i.has(id)) morts.push(`ancre #${id} absente de ${vers} (lien dans ${de})`); }
    expect([...new Set(morts)].slice(0, 40)).toEqual([]);
    expect(vues.size).toBeGreaterThan(ARGUMENTS.length);
  });

  for (const c of ['/nexiste-pas', '/arguments/O-999999', '/arguments/<b>', '/textes/C-99', '/origines/F-99', '/arguments/O-001/rien']) {
    test(`${c} : page 404 utile`, async ({ page }) => {
      const r = await page.goto(encodeURI(c));
      expect(r!.status()).toBe(404);
      await expect(page.locator('h1')).toHaveCount(1);
      await expect(page.locator('main a[href^="/"]').first(), 'un lien pour repartir').toBeVisible();
    });
  }

  test('/hasard mène à un argument, et pas toujours au même', async ({ request }) => {
    const vus = new Set<string>();
    for (let i = 0; i < 12; i++) {
      const r = await request.get('/hasard', { maxRedirects: 0 });
      expect([302, 303, 307]).toContain(r.status());
      expect(r.headers()['location']).toMatch(/^\/arguments\/[OP]-\d+$/);
      expect(r.headers()['cache-control'] ?? '').toMatch(/no-store|no-cache/);
      vus.add(r.headers()['location']);
    }
    expect(vus.size).toBeGreaterThan(3);
  });

  test('le flux et le fichier robots sont valides', async ({ request, page }) => {
    const flux = await request.get('/flux.xml');
    expect(flux.status()).toBe(200);
    expect(flux.headers()['content-type']).toMatch(/xml/);
    const faute = await page.evaluate(x => new DOMParser().parseFromString(x, 'application/xml').querySelector('parsererror')?.textContent, await flux.text());
    expect(faute ?? null).toBeNull();
    expect(await flux.text()).toMatch(/<(item|entry)>/);
    expect(await (await request.get('/robots.txt')).text()).toMatch(/User-agent: \*\s+Disallow: \/\s*$/im);
  });

  test('chaque camp a la même place, et aucun score n’est affiché', async ({ page }) => {
    await page.goto('/statistiques');
    const texte = await page.locator('main').innerText();
    expect(texte, '« 47 contre 0 » n’est pas un score').not.toMatch(/\b\d+\s+(contre|à)\s+0\b/);
    expect(texte.toLowerCase()).toContain('cible');
  });
});

test.describe('filtres de /arguments', () => {
  const ids = async (page: Page) => page.locator('main a[href^="/arguments/"]').evaluateAll(l => [...new Set(l.map(a => a.getAttribute('href')!.split(/[?#]/)[0].split('/').pop()!))].filter(i => /^[OP]-\d/.test(i)));

  test('l’adresse suffit : camp, verdict, recherche', async ({ page }) => {
    await page.goto('/arguments?camp=pour');
    let vus = await ids(page);
    expect(vus.length).toBeGreaterThan(0);
    expect(vus.filter(i => !i.startsWith('P-'))).toEqual([]);
    await page.goto('/arguments?camp=contre&verdict=ouvert');
    vus = await ids(page);
    expect(vus.length).toBeGreaterThan(0);
    const bons = new Set(ARGUMENTS.filter(a => a.camp === 'contre' && a.verdict === 'ouvert').map(a => a.id));
    expect(vus.filter(i => !bons.has(i))).toEqual([]);
  });

  test('le nombre annoncé est le bon', async ({ page }) => {
    for (const [q, n] of [['', ARGUMENTS.length], ['?camp=pour', ARGUMENTS.filter(a => a.camp === 'pour').length], ['?verdict=refute', ARGUMENTS.filter(a => a.verdict === 'refute').length]] as const) {
      await page.goto(`/arguments${q}`);
      expect((await page.locator('main').innerText()).replace(/[\s\u00a0\u202f]/g, ''), `/arguments${q}`).toContain(String(n));
    }
  });

  test('choisir un filtre change l’adresse, et la page rechargée est la même', async ({ page }) => {
    await page.goto('/arguments', { waitUntil: 'networkidle' });
    await choisir(page, 'camp', 'pour');
    await expect.poll(() => page.url()).toMatch(/[?&]camp=pour\b/);
    await expect.poll(async () => (await ids(page)).filter(i => !i.startsWith('P-'))).toEqual([]);
    const avant = await ids(page);
    await page.reload({ waitUntil: 'networkidle' });
    expect(await ids(page)).toEqual(avant);
    expect(await page.evaluate(() => { const c = document.querySelector<HTMLSelectElement | HTMLInputElement>('[name=camp]:checked, select[name=camp]'); return c?.value; })).toBe('pour');
    // Ouvrir un argument puis revenir en arrière : le filtre est toujours là.
    await page.locator('main a[href^="/arguments/P-"]').first().click();
    await expect(page).toHaveURL(/\/arguments\/P-/);
    await page.goBack();
    await expect(page).toHaveURL(/camp=pour/);
    await expect.poll(() => ids(page)).toEqual(avant);
  });

  test('recherche sans résultat : la page le dit', async ({ page }) => {
    await page.goto('/arguments');
    const champ = page.locator('main input[type=search]').first();
    const nom = await champ.getAttribute('name');
    expect(nom).toBeTruthy();
    await page.goto(`/arguments?${nom}=zzzzxqwk`);
    expect(await ids(page)).toEqual([]);
    await expect(page.locator('main')).toContainText(/aucun/i);
    await expect(page.locator(`main input[name="${nom}"]`).first()).toHaveValue('zzzzxqwk');
  });

  test('sans JavaScript, les filtres marchent aussi', async ({ browser, baseURL }) => {
    const c = await browser.newContext({ javaScriptEnabled: false, baseURL });
    const page = await c.newPage();
    await page.goto('/arguments');
    await choisir(page, 'camp', 'pour', true);
    await expect(page).toHaveURL(/camp=pour/);
    expect((await ids(page)).filter(i => !i.startsWith('P-'))).toEqual([]);
    await c.close();
  });
});

test.describe('langues anciennes', () => {
  /** Chaque suite de lettres d'une écriture : langue la plus proche et sens de lecture. */
  const morceaux = (page: Page, plage: string) => page.evaluate(plage => {
    const re = new RegExp(`[${plage}]{2,}`, 'u'), sortie: { texte: string; lang: string; dir: string }[] = [];
    const w = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
    for (let n = w.nextNode(); n; n = w.nextNode()) {
      const p = n.parentElement!;
      if (!re.test(n.textContent!) || p.closest('script,style')) continue;
      sortie.push({ texte: n.textContent!.trim().slice(0, 40), lang: p.closest('[lang]')?.getAttribute('lang') ?? '', dir: getComputedStyle(p).direction });
    }
    return sortie;
  }, plage);

  test('hébreu et arabe : langue et sens de lecture', async ({ page }) => {
    test.setTimeout(90_000);
    let hebreu = 0, arabe = 0;
    const fautes: string[] = [];
    for (const c of ['/textes', ...PASSAGES.map(p => `/textes/${p.id}`), '/debat', ...DEBAT.map(a => `/debat/${a.id}`), '/origines', ...AFFIRMATIONS.slice(0, 6).map(a => `/origines/${a.id}`), ...EXEMPLES.slice(0, 4).map(i => `/arguments/${i}`)]) {
      await page.goto(c);
      for (const m of await morceaux(page, '\\u0590-\\u05ff')) { hebreu++; if (!/^(he|hbo|arc|yi)\b/.test(m.lang) || m.dir !== 'rtl') fautes.push(`${c} : « ${m.texte} » lang=${m.lang} dir=${m.dir}`); }
      for (const m of await morceaux(page, '\\u0600-\\u06ff')) { arabe++; if (!/^(ar|fa|ur)\b/.test(m.lang) || m.dir !== 'rtl') fautes.push(`${c} : « ${m.texte} » lang=${m.lang} dir=${m.dir}`); }
    }
    expect(fautes.slice(0, 15)).toEqual([]);
    expect(hebreu, 'textes en hébreu affichés').toBeGreaterThan(0);
    expect(arabe, 'textes en arabe affichés').toBeGreaterThan(0);
  });

  test('les autres écritures ne sont pas annoncées comme du français', async ({ page }) => {
    const fautes: string[] = [];
    for (const c of ['/textes', ...PASSAGES.map(p => `/textes/${p.id}`), '/debat', ...DEBAT.map(a => `/debat/${a.id}`)]) {
      await page.goto(c);
      // Grec, copte, dévanagari, éthiopien, brahmi.
      for (const m of await morceaux(page, '\\u0370-\\u03ff\\u1f00-\\u1fff\\u2c80-\\u2cff\\u0900-\\u097f\\u1200-\\u137f\\u{11000}-\\u{1107f}')) if (/^(fr\b|$)/.test(m.lang)) fautes.push(`${c} : « ${m.texte} »`);
    }
    expect(fautes.slice(0, 15)).toEqual([]);
  });
});

test.describe('réglages d’affichage', () => {
  test('thème et taille du texte gardés d’une page à l’autre', async ({ page }) => {
    await page.goto('/');
    const fond = () => page.evaluate(() => getComputedStyle(document.body).backgroundColor);
    const lettre = () => page.evaluate(() => parseFloat(getComputedStyle(document.querySelector('main p')!).fontSize));
    const [clair, petite] = [await fond(), await lettre()];
    await page.locator('summary', { hasText: 'Affichage' }).click();
    await page.getByRole('button', { name: 'Sombre' }).click();
    await page.getByRole('button', { name: 'Très grande' }).click();
    const sombre = await fond();
    expect(sombre).not.toBe(clair);
    expect(await lettre()).toBeGreaterThan(petite);
    await page.goto('/methode');
    expect(await fond()).toBe(sombre);
    await expect(page.locator('html')).toHaveAttribute('data-taille', 'tres-grand');
    await page.reload();
    expect(await fond()).toBe(sombre);
    await page.locator('summary', { hasText: 'Affichage' }).click();
    await expect(page.getByRole('button', { name: 'Sombre' })).toHaveAttribute('aria-pressed', 'true');
    expect(await debordements(page), 'très grand texte').toEqual([]);
    await page.getByRole('button', { name: 'Automatique' }).click();
    expect(await fond()).toBe(clair);
  });

  test('sans JavaScript, les pages se lisent', async ({ browser, baseURL }) => {
    const c = await browser.newContext({ javaScriptEnabled: false, baseURL });
    const page = await c.newPage();
    for (const chemin of ['/', '/arguments', `/arguments/${EXEMPLES[0]}`, '/textes', '/debat', '/favoris', '/statistiques']) {
      await page.goto(chemin);
      await expect(page.locator('h1')).toBeVisible();
      await expect(page.locator('summary', { hasText: 'Affichage' })).toBeHidden();
    }
    await expect(page.locator('main')).toContainText(/\S/);
    await c.close();
  });

  test('favoris : gardés dans le navigateur seulement', async ({ page }) => {
    const envois: string[] = [];
    const id = EXEMPLES[0];
    await page.goto(`/arguments/${id}`, { waitUntil: 'networkidle' });
    // Une adresse demandée finit dans le journal de l'hébergeur, à côté de l'adresse IP.
    page.on('request', r => { if (r.method() !== 'GET' || decodeURIComponent(r.url()).includes(id)) envois.push(`${r.method()} ${r.url()}`); });
    await page.getByRole('button', { name: /favori/i }).first().click();
    await page.goto('/favoris');
    await expect(page.locator(`main a[href="/arguments/${id}"]`).first()).toBeVisible();
    expect(envois, 'un favori peut révéler une croyance : il ne part pas').toEqual([]);
    expect(await page.context().cookies()).toEqual([]);
  });
});

/** Choisit une valeur, que le filtre soit une liste, un bouton radio, une case ou un lien. */
async function choisir(page: Page, nom: string, valeur: string, envoyer = false) {
  const liste = page.locator(`main select[name="${nom}"]`), choix = page.locator(`main input[name="${nom}"][value="${valeur}"]`);
  const replis = page.locator('main details:has([name="' + nom + '"]):not([open]) > summary');
  if (await replis.count() && await replis.first().isVisible()) await replis.first().click();
  if (await liste.count()) await liste.first().selectOption(valeur);
  else if (await choix.count()) await page.locator(`label:has(input[name="${nom}"][value="${valeur}"]), label[for="${await choix.first().getAttribute('id')}"]`).first().click();
  else return page.locator(`main a[href*="${nom}=${valeur}"]`).first().click();
  if (envoyer) await page.locator('main form').filter({ has: page.locator(`[name="${nom}"]`) }).locator('button:not([type=button]):not([type=reset])').first().click();
}

function decoder(t: string) { return t.replace(/&#38;|&#x26;|&amp;/g, '&').replace(/&quot;|&#34;/g, '"').replace(/&#39;/g, "'"); }

async function parLots<T>(liste: T[], n: number, f: (x: T) => Promise<void>) {
  let i = 0;
  await Promise.all(Array.from({ length: n }, async () => { while (i < liste.length) await f(liste[i++]); }));
}
