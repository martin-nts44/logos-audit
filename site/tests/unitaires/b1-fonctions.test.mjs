// Fonctions sans base : échappement, nettoyage, adresses, signatures, mot de passe, e-mails, recherche.
import assert from 'node:assert/strict';
import { mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { after, test } from 'node:test';

process.env.DONNEES_DIR = mkdtempSync(join(tmpdir(), 'logos-b1-'));
delete process.env.ADMIN_EMPREINTE;
after(() => rmSync(process.env.DONNEES_DIR, { recursive: true, force: true }));
const T = await import('../../src/lib/texte.ts');
const L = await import('../../src/lib/limites.ts');
const S = await import('../../src/lib/secret.ts');
const A = await import('../../src/lib/admin.ts');
const M = await import('../../src/lib/courriels/modeles.ts');
const R = await import('../../src/lib/recherche.ts');

test('échappement : aucun caractère actif ne passe', () => {
  assert.equal(T.echapper(`<img src=x onerror="a('b')">&`), '&lt;img src=x onerror=&quot;a(&#39;b&#39;)&quot;&gt;&amp;');
  assert.equal(T.echapper('a\u0000b\u000bc'), 'abc');
  assert.equal(T.echapper(null), '');
});

test('nettoyage : caractères invisibles et retours à la ligne', () => {
  assert.equal(T.nettoyer('a\u202eb\u200bc\r\n\r\n\r\n\r\nd\u0000'), 'abc\n\nd');
  assert.equal(T.uneLigne('Sujet\r\nBcc: tous@exemple.fr'), 'Sujet Bcc: tous@exemple.fr');
});

test('adresse e-mail : forme et masque', () => {
  for (const v of ['a@b.fr', 'prenom.nom+site@sous.exemple.org']) assert.ok(T.courrielValide(v), v);
  for (const f of ['a@b', 'a b@c.fr', 'a@b..fr', 'a@-b.fr', '<a@b.fr>', 'a@b.fr,c@d.fr', 'a@b.fr\nBcc:x', `${'a'.repeat(250)}@b.fr`]) assert.ok(!T.courrielValide(f), f);
  assert.equal(T.masquerCourriel('martin@exemple.fr'), 'm•••@exemple.fr');
});

test('adresse IP : relais crus seulement s’ils sont déclarés, bloc en IPv6', () => {
  assert.equal(L.adresseVisiteur(null, '198.51.100.1', 0), '198.51.100.1');
  assert.equal(L.adresseVisiteur('1.1.1.1', '198.51.100.1', 0), 'non-fiable');
  assert.equal(L.adresseVisiteur('9.9.9.9, 203.0.113.5', '10.0.0.1', 1), '203.0.113.5');
  assert.equal(L.bloc('::ffff:203.0.113.5'), '203.0.113.5');
  assert.equal(L.bloc('2001:db8:1:2:aaaa::1'), L.bloc('2001:0db8:0001:0002:ffff:1:2:3'));
  assert.notEqual(L.bloc('2001:db8:1:2::1'), L.bloc('2001:db8:1:3::1'));
});

test('signature : liée à son usage, refusée si on la touche', () => {
  const s = S.sceller('a', '123');
  assert.equal(S.desceller('a', s), '123');
  assert.equal(S.desceller('b', s), null);
  assert.equal(S.desceller('a', s.replace('123', '124')), null);
  for (const f of [null, undefined, '', '.', 'x', '.abc']) assert.equal(S.desceller('a', f), null);
});

test('délai de saisie', () => {
  const t0 = Date.now(), j = L.jetonDepart(t0);
  assert.equal(L.delaiCorrect(j, t0 + 1000), 'trop_vite');
  assert.equal(L.delaiCorrect(j, t0 + 4000), 'ok');
  assert.equal(L.delaiCorrect(j, t0 + 25 * 3_600_000), 'expire');
  assert.equal(L.delaiCorrect(null, t0), 'expire');
});

test('administration : fermée sans mot de passe, puis ouverte avec le bon seulement', async () => {
  assert.equal(A.empreinteAdmin(), null);
  assert.equal(await A.verifierMotDePasse(''), false);
  const e = await A.empreinteMotDePasse('correct cheval pile');
  assert.ok(!e.includes('correct'));
  assert.equal(await A.verifierMotDePasse('correct cheval pile', e), true);
  assert.equal(await A.verifierMotDePasse('correct cheval pilE', e), false);
  assert.equal(await A.verifierMotDePasse('x'.repeat(201), e), false);
});

test('session : signée, courte, fermée quand le mot de passe change', async () => {
  const pot = new Map(), cookies = { get: n => pot.has(n) ? { value: pot.get(n) } : undefined, set: (n, v, o) => { pot.set(n, v); cookies.options = o; }, delete: n => pot.delete(n) };
  A.enregistrerEmpreinte(await A.empreinteMotDePasse('premier mot de passe'));
  A.ouvrirSession(cookies, true);
  assert.equal(cookies.options.httpOnly, true); assert.equal(cookies.options.sameSite, 'strict'); assert.equal(cookies.options.secure, true);
  const s = A.lireSession(cookies);
  assert.ok(s); assert.ok(A.csrfValide(s, s.csrf)); assert.ok(!A.csrfValide(s, 'faux')); assert.ok(!A.csrfValide(s, null));
  const bon = pot.get('logos_admin');
  pot.set('logos_admin', bon.replace(/^\d+/, x => String(Number(x) + 1e9)));
  assert.equal(A.lireSession(cookies), null);
  pot.set('logos_admin', bon);
  A.fermerSession(cookies); pot.set('logos_admin', bon);
  assert.equal(A.lireSession(cookies), null, 'une session fermée ne se rouvre pas avec une copie du cookie');
  A.ouvrirSession(cookies, true);
  A.enregistrerEmpreinte(await A.empreinteMotDePasse('second mot de passe'));
  assert.equal(A.lireSession(cookies), null);
});

test('e-mails : tous les modèles se fabriquent, le texte du visiteur est échappé', () => {
  const l = M.exemples();
  assert.equal(l.length, 13);
  for (const c of l) { assert.ok(c.sujet && c.texte && c.html.startsWith('<!doctype html>'), c.modele); assert.ok(!/undefined|null|\[object/.test(c.texte + c.sujet), c.modele); }
  const m = M.refus('<b>Alex</b>', '<script>alert(1)</script>', { effacer: 'https://x.test/?a="><script>' });
  assert.ok(!/<script>|<b>Alex/.test(m.html));
  for (const c of l.filter(x => x.modele.startsWith('resultat_'))) assert.match(c.texte, /Merci/);
});

test('recherche : accents, début de mot, tous les mots exigés', () => {
  const d = [{ id: 'a', champs: [{ texte: "Le trilemme d'Épicure", poids: 1 }] }, { id: 'b', champs: [{ texte: 'Le kalam et la cause', poids: 1 }] }];
  assert.deepEqual(R.chercher(d, 'epicure').map(r => r.id), ['a']);
  assert.deepEqual(R.chercher(d, 'ÉPIC').map(r => r.id), ['a']);
  assert.deepEqual(R.chercher(d, 'kalam epicure'), []);
  assert.equal(R.chercher(d, '').length, 2);
  assert.deepEqual(R.ressemblances(R.indexer(d), 'une cause première, dit le kalam', 1).map(r => r.id), ['b']);
  assert.deepEqual(R.ressemblances(R.indexer(d), '!!! ???', 1), []);
});
