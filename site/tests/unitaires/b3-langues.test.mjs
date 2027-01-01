/**
 * Version simple et langues. Le but principal : un texte ajouté au site sans sa version simple ou sans ses traductions
 * fait échouer ces tests. Pour savoir quoi faire : npm run langues, puis docs/Langues.md.
 */
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { after, before, test } from 'node:test';
import { FICHES, manquantes, ouvrir, phrasesDesFiches } from '../../scripts/langues.mjs';
import { lireContenu, site } from '../../scripts/outils/commun.mjs';
import { PUBLIEES, SIMPLE, contenuAJour, defaut, lire, originaux } from '../../scripts/outils/langues.mjs';
import { LANGUES, SANS_VERSION, TOUTES, lireVersion } from '../../src/lib/langues.ts';
import { cle, traduireHtml } from '../../src/lib/traduire.ts';

const NOMS = { [SIMPLE]: 'français simple', ...Object.fromEntries(LANGUES.map(l => [l.code, l.francais])) };
const etrangeres = PUBLIEES.filter(c => c !== SIMPLE);

// ---------- Le traducteur ----------
const traduire = (html, paires, plus = {}) => { const manque = []; const r = traduireHtml(html, { dico: new Map(Object.entries(paires)), intl: 'en-GB', prefixe: '/en', sansVersion: SANS_VERSION, manque: k => manque.push(k), ...plus }); return { r, manque }; };

test('une phrase coupée par un lien est traduite d’un bloc, et le lien reste dans la même version', () => {
  const { r, manque } = traduire('<p>Lire <a href="/charte">la charte</a> du site.</p>', { 'Lire <1>la charte</1> du site.': 'The site’s <1>rules</1>.' });
  assert.equal(r, '<p>The site’s <a href="/en/charte">rules</a>.</p>'); assert.deepEqual(manque, []);
});
test('les dates et les nombres suivent la langue, une année reste entière', () => {
  assert.equal(traduire('<p>Le 29 décembre 2026, 3 840 réponses.</p>', { 'Le {0}, {1} réponses.': '{1} answers on {0}.' }).r, '<p>3,840 answers on 29 December 2026.</p>');
  assert.equal(traduire('<p>Millet, 1857</p>', { 'Millet, {0}': 'Millet, {0}' }).r, '<p>Millet, 1857</p>');
});
test('une zone brute ou écrite dans une autre langue n’est pas touchée', () => {
  const h = '<div data-brut><p>Texte français</p></div><p lang="he" dir="rtl">בראשית</p>';
  const { r, manque } = traduire(h, { 'Texte français': 'French text' }); assert.equal(r, h); assert.deepEqual(manque, []);
});
test('un texte sans traduction reste en français et se signale une seule fois', () => {
  const { r, manque } = traduire('<p>Nouveau <strong>texte</strong> oublié</p>', {}); assert.equal(r, '<p>Nouveau <strong>texte</strong> oublié</p>'); assert.deepEqual(manque, ['Nouveau <1>texte</1> oublié']);
});
test('une traduction ne peut pas ajouter de balise', () => {
  assert.equal(traduire('<p title="Aide">Bonjour</p>', { Bonjour: '<script>alert(1)</script>', Aide: '" onclick="x' }).r, '<p title="&#34; onclick=&#34;x">&lt;script&gt;alert(1)&lt;/script&gt;</p>');
});
test('images, données pour les machines et envois gardent leur adresse', () => {
  const h = '<a href="/api/arguments.json"></a><a href="/oeuvres/x.webp"></a><a href="https://a.org/x"></a><a href="#sources"></a><form method="post" action="/proposer"></form>';
  assert.equal(traduire(h, {}).r, h);
});
test('l’adresse dit la langue et la version', () => {
  const v = a => { const x = lireVersion(a); return [x.langue.code, x.simple, x.chemin, x.prefixe]; };
  assert.deepEqual(v('/arguments'), ['fr', false, '/arguments', '']);
  assert.deepEqual(v('/simple'), ['fr', true, '/', '/simple']);
  assert.deepEqual(v('/he/simple/arguments/O-001'), ['he', true, '/arguments/O-001', '/he/simple']);
  assert.deepEqual(v('/syc'), ['syc', false, '/', '/syc']);
  for (const l of TOUTES.filter(l => l.attente)) assert.deepEqual(v(`/${l.code}/arguments`), ['fr', false, `/${l.code}/arguments`, ''], `${l.francais} attend sa relecture`);
  assert.deepEqual(v('/x-source/arguments'), ['fr', false, '/x-source/arguments', ''], 'la fausse langue des contrôles reste fermée');
  assert.deepEqual(v('/simplement'), ['fr', false, '/simplement', '']);
});

test('les langues demandées par le responsable sont montrées', () => {
  for (const c of ['ar', 'tr', 'syc', 'he', 'el', 'la']) assert.ok(LANGUES.some(l => l.code === c), c);
});

// ---------- Rien ne manque ----------
const sources = originaux(Object.fromEntries(['arguments', 'affirmations', 'debat', 'passages'].map(n => [n, lireContenu(n)])));
for (const code of PUBLIEES) {
  test(`fiches : la version « ${NOMS[code]} » est complète et à jour`, () => {
    const { perimes, absents } = contenuAJour(code, sources);
    assert.deepEqual({ perimes, absents }, { perimes: [], absents: [] }, 'npm run langues');
  });
}
test('chaque traduction est dans la bonne écriture et garde ses repères', () => {
  const simple = lire(SIMPLE, 'contenu'), mal = [];
  for (const code of etrangeres) {
    for (const [k, t] of Object.entries(lire(code, 'interface'))) { const d = defaut(code, k, t); if (d) mal.push(`${code} ${k.slice(0, 60)} : ${d}`); }
    for (const [id, x] of Object.entries(lire(code, 'contenu'))) for (const c of ['t', 'a', 'r', 'q']) if (simple[id]?.[c]) { const d = defaut(code, simple[id][c], x[c]); if (d) mal.push(`${code} ${id} ${c} : ${d}`); }
  }
  assert.deepEqual(mal.slice(0, 20), []);
});

test('de droite à gauche, un grand nombre ne se coupe pas', () => {
  // « 603 550 » avec une espace simple s'affiche « 550 603 » en arabe ou en hébreu. Écrire « 603,550 ».
  const mal = [];
  for (const l of LANGUES.filter(l => l.dir === 'rtl')) for (const nom of ['contenu', 'interface']) for (const [k, x] of Object.entries(lire(l.code, nom))) {
    for (const t of typeof x === 'string' ? [x] : ['t', 'a', 'r', 'q'].map(c => x[c] ?? '')) if (/(?<![\d.,])\d{1,3}(?: \d{3})+(?!\d)/.test(t)) mal.push(`${l.code} ${k.slice(0, 60)}`);
  }
  assert.deepEqual(mal.slice(0, 20), []);
});
test('« sans doute » veut dire « probablement », jamais « certainement »', () => {
  const certain = { en: /undoubtedly|without (a )?doubt/i, es: /sin duda/i, pt: /sem dúvida/i, de: /zweifellos|ohne Zweifel/i, ru: /без сомнения|несомненно/i, la: /sine dubio|procul dubio/i, ar: /بلا شك|دون شك/, el: /χωρίς αμφιβολία|αναμφίβολα/i, ur: /بلا ?شبہ|بے شک/, tr: /şüphesiz|kuşkusuz/i, he: /ללא ספק|בלי ספק/ };
  const simple = lire(SIMPLE, 'contenu'), mal = [];
  for (const [code, re] of Object.entries(certain)) for (const [id, x] of Object.entries(lire(code, 'contenu'))) for (const c of ['t', 'a', 'r', 'q']) {
    const fr = simple[id]?.[c] ?? '';
    if (/sans doute/i.test(fr) && !/aucun doute|certain/i.test(fr) && re.test(x[c] ?? '')) mal.push(`${code} ${id} ${c}`);
  }
  assert.deepEqual(mal, []);
});

test('chaque langue dit que le texte complet est en français', () => {
  // Une traduction trop libre écrivait « en portugais » : le lecteur ouvrait un texte qu'il ne pouvait pas lire.
  const francais = { en: /French/, es: /francés/, pt: /francês/, de: /Französisch/, ru: /французск/, zh: /法语|法文/, hi: /फ़्रेंच/, bn: /ফরাসি/, id: /Prancis/, ar: /فرنسية/, ur: /فرانسیسی/, tr: /Fransızca/, el: /γαλλικά/, he: /צרפתית/, la: /Gallic/, syc: /ܦܪܢ/ };
  for (const code of etrangeres) for (const k of ['Texte complet, avis des juges et sources, en français', "Une IA a traduit cette page depuis le français. Personne qui parle cette langue ne l'a encore relue."]) {
    const x = lire(code, 'interface')[k];
    if (x) assert.match(x, francais[code] ?? /./, `${code} : ${k}`);
  }
});

// ---------- Le site construit ----------
let s;
before(async () => { s = await ouvrir(); });
after(() => s?.fermer());

test('chaque phrase affichée a une traduction dans chaque langue', async () => {
  // Une seule lecture du site, avec un dictionnaire vide : toutes les phrases, à comparer à chaque langue.
  const phrases = await manquantes(s.u, phrasesDesFiches());
  assert.ok(phrases.size > 500, 'le relevé doit voir tout le site');
  const oublis = {};
  for (const code of etrangeres) { const connues = lire(code, 'interface'), l = [...phrases].filter(([k]) => !connues[k]).map(([k, v]) => `${v.page} : ${k.slice(0, 80)}`); if (l.length) oublis[code] = [l.length, ...l.slice(0, 5)]; }
  assert.deepEqual(oublis, {}, 'node scripts/langues.mjs catalogue, puis npm run langues');
});
test('langue, sens de lecture et liens', async () => {
  for (const l of LANGUES) for (const simple of ['', '/simple']) {
    const p = `${l.code === 'fr' ? '' : `/${l.code}`}${simple}`, r = await fetch(`${s.u}${p}/arguments/O-001`), h = await r.text();
    assert.equal(r.status, 200, p);
    assert.match(h, new RegExp(`<html lang="${l.html}" dir="${l.dir}"`));
    if (!p) continue;
    // Tous les liens internes restent dans la version, sauf le choix de version, les images et les données.
    const sortis = [...h.matchAll(/<a\s([^>]*)>/g)].map(m => m[1]).filter(a => !/hreflang=/.test(a)).map(a => /href="(\/[^"]*)"/.exec(a)?.[1]).filter(u => u && !SANS_VERSION.test(u.split(/[?#]/)[0]) && !(u === p || u.startsWith(`${p}/`) || u.startsWith(`${p}?`)));
    assert.deepEqual(sortis, [], p);
    assert.equal(r.headers.get('content-language'), l.html);
  }
});
test('l’avertissement sur la traduction est dans la langue de la page', async () => {
  const francais = /Une IA a traduit|Essai de traduction/;
  for (const code of etrangeres) {
    const h = await (await fetch(`${s.u}/${code}/methode`)).text(), avis = /<p class="avis-version"[^>]*>([\s\S]*?)<\/p>/.exec(h)?.[1] ?? '';
    assert.ok(avis.includes(lire(code, 'interface')["Une IA a traduit cette page depuis le français. Personne qui parle cette langue ne l'a encore relue."].slice(0, 12)), code);
    assert.doesNotMatch(avis, francais, code);
  }
});
test('chaque page propose les deux versions et toutes les langues', async () => {
  for (const p of ['/', '/arguments/P-010', '/he/debat', '/simple/textes/L-001']) {
    const h = await (await fetch(s.u + p)).text();
    for (const l of LANGUES) assert.ok(h.includes(`hreflang="${l.html}"`), `${p} ${l.code}`);
    for (const l of TOUTES.filter(l => l.attente)) assert.ok(!h.includes(`hreflang="${l.html}"`), `${p} : ${l.francais} ne doit pas être proposé`);
    assert.match(h, /class="versions"/);
  }
});
test('adresses : /fr mène au français, une langue inconnue ou une page privée n’existe pas', async () => {
  const r = await fetch(`${s.u}/fr/arguments?q=mal`, { redirect: 'manual' }); assert.equal(r.status, 301); assert.equal(r.headers.get('location'), '/arguments?q=mal');
  const h = await fetch(`${s.u}/he/hasard`, { redirect: 'manual' }); assert.match(h.headers.get('location'), /^\/he\/arguments\/[OP]-\d{3}$/);
  for (const c of ['/xx/arguments', '/he/admin', '/he/api/recherche', '/simple/suivi/abc', '/he/zzz', ...TOUTES.filter(l => l.attente).flatMap(l => [`/${l.code}`, `/${l.code}/arguments/O-001`])]) assert.equal((await fetch(s.u + c)).status, 404, c);
  assert.match(await (await fetch(`${s.u}/he/zzz`)).text(), /<html lang="he" dir="rtl"/);
});
test('la recherche trouve dans la langue de la page', async () => {
  for (const code of etrangeres) {
    // Le mot le plus long du titre traduit doit ramener sa fiche.
    const titre = lire(code, 'contenu')['O-055'].t, mot = titre.match(/[\p{L}\p{M}]+/gu).sort((a, b) => b.length - a.length)[0];
    const h = await (await fetch(`${s.u}/${code}/arguments?q=${encodeURIComponent(mot)}`)).text();
    assert.match(h, /data-id="O-055"/, `${code} : ${mot}`);
  }
  assert.match(await (await fetch(`${s.u}/en/arguments?q=O-012`)).text(), /data-id="O-012"/);
});

// ---------- Les tableaux ----------
test('chaque fiche a ses tableaux, et leurs fichiers existent', async () => {
  const file = [...FICHES], mal = [];
  const figures = new Set([...readFileSync(resolve(site, 'src/lib/au-fil.ts'), 'utf8').matchAll(/^ {2}(\w+): \[.*'\+'\],$/gm)].map(m => m[1]).concat('disputa', 'emmaus'));
  assert.ok(figures.size > 10);
  const religions = new Map(lireContenu('arguments').map(a => [a.id, a.traditions]));
  await Promise.all(Array.from({ length: 8 }, async () => {
    for (let p; (p = file.shift());) {
      const h = await (await fetch(s.u + p)).text(), noms = [...h.matchAll(/<img src="\/oeuvres\/([\w-]+)-entier\.webp"[^>]* alt="([^"]+)"/g)];
      if (noms.length < 2) mal.push(`${p} : ${noms.length} tableau(x)`);
      for (const [, n] of noms) for (const t of ['entier', 'm640']) if (!existsSync(resolve(site, 'public/oeuvres', `${n}-${t}.webp`))) mal.push(`${p} : ${n}-${t} absent`);
      const r = religions.get(p.split('/').at(-1));
      if (r?.includes('islam') && !r.includes('christianisme') && !r.includes('judaisme')) for (const [, n] of noms) if (figures.has(n)) mal.push(`${p} : ${n} montre Dieu ou un prophète`);
    }
  }));
  assert.deepEqual(mal, []);
});
test('la phrase d’une clé est la même avec ou sans la typographie', () => assert.equal(cle('L’argument\u202f: «\u00a0oui\u00a0»  '), "L'argument : « oui »"));

