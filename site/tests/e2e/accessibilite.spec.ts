/** Accessibilité : axe-core sur chaque type de page, clavier, mouvement réduit, espacement du texte. */
import AxeBuilder from '@axe-core/playwright';
import { expect, test, type Page } from '@playwright/test';
import { ARGUMENTS, EXEMPLES, PAGES, PAGES_VISITEURS } from '../outils/contenu.ts';

const NORMES = ['wcag2a', 'wcag2aa', 'wcag21aa', 'wcag22aa'];
const analyser = async (page: Page) => {
  const { violations, passes } = await new AxeBuilder({ page }).withTags(NORMES).analyze();
  expect(passes.length, 'axe a bien contrôlé quelque chose').toBeGreaterThan(5);
  return violations.map(v => ({ regle: v.id, gravite: v.impact, aide: v.help, nombre: v.nodes.length, exemples: v.nodes.slice(0, 3).map(n => `${n.target.join(' ')} | ${n.failureSummary?.split('\n').slice(1, 3).join(' ; ').trim()}`) }));
};

for (const theme of ['light', 'dark'] as const) {
  test.describe(theme === 'light' ? 'clair' : 'sombre', () => {
    test.use({ colorScheme: theme, reducedMotion: 'reduce' } as object);
    for (const chemin of [...PAGES, ...PAGES_VISITEURS, '/nexiste-pas']) {
      test(`axe : ${chemin}`, async ({ page }) => {
        await page.goto(chemin);
        await page.evaluate(() => document.fonts.ready.then(() => 0));
        expect(await analyser(page)).toEqual([]);
      });
    }
    test('axe : tout déplié, menu ouvert, très grand texte', async ({ page }) => {
      await page.goto(`/arguments/${EXEMPLES[0]}`);
      await page.evaluate(() => { document.documentElement.setAttribute('data-taille', 'tres-grand'); for (const d of document.querySelectorAll<HTMLDetailsElement>('main details')) d.open = true; });
      await page.locator('header summary:visible').first().click();
      expect(await analyser(page)).toEqual([]);
    });
    test('axe : résultats de recherche vides', async ({ page }) => {
      await page.goto('/arguments?q=zzzzxqwk&camp=pour');
      expect(await analyser(page)).toEqual([]);
    });
  });
}

test.describe('clavier', () => {
  const actif = (page: Page) => page.evaluate(() => {
    const e = document.activeElement as HTMLElement | null;
    if (!e || e === document.body) return null;
    const r = e.getBoundingClientRect();
    // L'anneau peut être posé sur la ligne entière plutôt que sur le lien seul.
    const entoure = (x: HTMLElement | null) => { for (let i = 0; x && x !== document.body && i < 4; i++, x = x.parentElement) { const s = getComputedStyle(x); if (s.outlineStyle !== 'none' && parseFloat(s.outlineWidth) >= 2) return true; } return false; };
    // Un point de l'élément est-il visible, ou tout est-il caché sous l'en-tête ?
    const points = [[.5, .5], [.05, .5], [.95, .5], [.5, .1], [.5, .9]].map(([x, y]) => document.elementFromPoint(r.left + r.width * x, r.top + r.height * y));
    const visible = points.some(p => p && (e.contains(p) || p.contains(e) && p !== document.body && p !== document.documentElement && p.tagName !== 'MAIN' || (e as HTMLInputElement).labels && [...(e as HTMLInputElement).labels!].some(l => l.contains(p))));
    return {
      nom: `${e.tagName.toLowerCase()}.${e.className} « ${(e.getAttribute('aria-label') ?? e.textContent ?? (e as HTMLInputElement).name ?? '').trim().replace(/\s+/g, ' ').slice(0, 40)} »`,
      cle: [e.tagName, e.id, r.left + scrollX, r.top + scrollY, r.width].join(), anneau: entoure(e), visible, taille: [r.width, r.height],
    };
  });

  for (const chemin of ['/', '/arguments', `/arguments/${EXEMPLES[0]}`, '/debat', '/textes', '/face-a-face', '/proposer']) {
    test(`${chemin} : tout s’atteint, tout se voit, aucun piège`, async ({ page }) => {
      test.setTimeout(120_000);
      await page.goto(chemin, { waitUntil: 'networkidle' });
      const fautes: string[] = [], vus = new Set<string>();
      let sorties = 0, memes = 0, dernier = '';
      for (let i = 0; i < 150 && !sorties; i++) {
        await page.keyboard.press('Tab');
        let a = await actif(page);
        // Le défilement vers l'élément peut être animé : on regarde quand il est fini.
        for (let n = 0; a && !a.visible && n < 8; n++) { await page.waitForTimeout(100); a = await actif(page); }
        if (!a) { sorties++; break; }
        memes = a.cle === dernier ? memes + 1 : 0;
        dernier = a.cle;
        if (memes > 2) { fautes.push(`piège sur ${a.nom}`); break; }
        if (vus.has(a.cle)) continue;
        vus.add(a.cle);
        if (!a.anneau) fautes.push(`pas d’anneau visible : ${a.nom}`);
        if (!a.visible) fautes.push(`élément actif caché : ${a.nom}`);
      }
      expect(vus.size).toBeGreaterThan(8);
      expect(fautes.slice(0, 10)).toEqual([]);
    });
  }

  test('le lien d’évitement apparaît et mène au contenu', async ({ page }) => {
    await page.goto('/arguments');
    await page.keyboard.press('Tab');
    const lien = page.locator(':focus');
    await expect(lien).toHaveText(/contenu/i);
    await expect(lien).toBeInViewport({ ratio: 1 });
    await page.keyboard.press('Enter');
    await expect(page.locator('main')).toBeFocused();
    await page.keyboard.press('Tab');
    expect(await page.evaluate(() => !!document.activeElement?.closest('main')), 'la suite est dans le contenu').toBe(true);
  });

  test('menus : Entrée ouvre, Échap ferme et rend la main', async ({ page }) => {
    await page.goto('/');
    for (const s of await page.locator('header summary:visible').all()) {
      await s.focus();
      await page.keyboard.press('Enter');
      await expect(s.locator('xpath=..')).toHaveAttribute('open', '');
      await page.keyboard.press('Tab');
      expect(await page.evaluate(() => !!document.activeElement?.closest('details[open]')), 'la suite est dans le menu').toBe(true);
      await page.keyboard.press('Escape');
      await expect(s.locator('xpath=..')).not.toHaveAttribute('open', '');
      await expect(s).toBeFocused();
    }
  });

  test('chercher un argument puis l’ouvrir, sans souris', async ({ page }) => {
    const a = ARGUMENTS[0];
    await page.goto('/arguments', { waitUntil: 'networkidle' });
    await page.locator('main input[type=search]').first().focus();
    await page.keyboard.type(a.id);
    await page.keyboard.press('Enter');
    // La liste complète contient déjà cet argument : on attend la liste filtrée, annoncée aux lecteurs d'écran.
    await expect(page.locator('#compte')).toContainText(a.id);
    await expect(page.locator('#resultats')).not.toHaveAttribute('aria-busy', 'true');
    const lien = page.locator(`main a[href^="/arguments/${a.id}"]`).first();
    await expect(lien).toBeVisible();
    await lien.focus();
    await page.keyboard.press('Enter');
    await expect(page).toHaveURL(new RegExp(`/arguments/${a.id}`));
  });
});

test.describe('gêne au mouvement et lecture difficile', () => {
  test('mouvement réduit : rien ne bouge', async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' });
    for (const c of ['/', '/arguments', `/arguments/${EXEMPLES[0]}`, '/statistiques', '/avancement']) {
      await page.goto(c);
      const bouge = await page.evaluate(() => {
        const l = document.getAnimations().filter(a => Number(a.effect?.getComputedTiming().duration) > 20).map(a => (a.effect as KeyframeEffect).target?.className ?? '?');
        if (getComputedStyle(document.documentElement).scrollBehavior === 'smooth') l.push('défilement animé');
        for (const e of document.querySelectorAll('a, button, summary, details, img')) { const s = getComputedStyle(e); if (s.transitionProperty.match(/transform|translate|scale|all/) && Math.max(...s.transitionDuration.split(',').map(parseFloat)) > .02) l.push(`transition : ${e.tagName}.${e.className}`); }
        return [...new Set(l)].slice(0, 8);
      });
      expect(bouge, c).toEqual([]);
    }
  });

  test('espacement du texte (WCAG 1.4.12) : rien n’est coupé', async ({ page }) => {
    for (const c of ['/', '/arguments', `/arguments/${EXEMPLES[0]}`, '/proposer', '/debat']) {
      await page.goto(c);
      const coupes = await page.evaluate(() => {
        const f = new CSSStyleSheet();
        f.replaceSync('*{line-height:1.5!important;letter-spacing:.12em!important;word-spacing:.16em!important}p{margin-bottom:2em!important}');
        document.adoptedStyleSheets = [f];
        const l: string[] = [];
        if (document.documentElement.scrollWidth > document.documentElement.clientWidth) l.push('la page déborde');
        for (const e of document.querySelectorAll<HTMLElement>('main *, header *, footer *')) {
          const s = getComputedStyle(e);
          if (!/(hidden|clip)/.test(s.overflow) || !e.textContent?.trim() || s.position === 'absolute' || !e.checkVisibility()) continue;
          if (e.scrollHeight > e.clientHeight + 2 || e.scrollWidth > e.clientWidth + 2) l.push(`${e.tagName}.${e.className} : ${e.textContent.trim().slice(0, 30)}`);
        }
        return l.slice(0, 5);
      });
      expect(coupes, c).toEqual([]);
    }
  });

  test('contraste forcé de Windows : les boutons gardent un bord', async ({ page }) => {
    await page.emulateMedia({ forcedColors: 'active' });
    await page.goto('/proposer');
    const sans = await page.locator('main button:visible, main input:visible:not([type=checkbox]):not([type=radio]), main textarea:visible').evaluateAll(l => l.filter(e => { const s = getComputedStyle(e); return s.borderStyle === 'none' && s.outlineStyle === 'none'; }).map(e => e.outerHTML.slice(0, 80)));
    expect(sans).toEqual([]);
  });

  test('titres dans l’ordre, sans niveau sauté', async ({ page }) => {
    const fautes: string[] = [];
    for (const c of [...PAGES, '/proposer']) {
      await page.goto(c);
      const n = await page.locator('h1,h2,h3,h4,h5,h6').evaluateAll(l => l.filter(e => e.checkVisibility()).map(e => [Number(e.tagName[1]), e.textContent!.trim().slice(0, 30)] as const));
      n.forEach(([niveau, t], i) => { if (i && niveau > n[i - 1][0] + 1) fautes.push(`${c} : h${n[i - 1][0]} puis h${niveau} « ${t} »`); });
    }
    expect(fautes.slice(0, 15)).toEqual([]);
  });

  test('impression : le menu disparaît, le texte reste', async ({ page }) => {
    await page.goto(`/arguments/${EXEMPLES[0]}`);
    await page.emulateMedia({ media: 'print' });
    await expect(page.locator('h1')).toBeVisible();
    await expect(page.locator('nav[aria-label="Menu principal"]')).toBeHidden();
  });
});
