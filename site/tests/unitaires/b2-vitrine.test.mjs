/** Mode lecture seule (SITE_VITRINE=1) : tout se lit, rien ne s'envoie, aucune base n'est ouverte. */
import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import { existsSync, mkdtempSync, readdirSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { after, before, test } from 'node:test';
import { fileURLToPath } from 'node:url';

const site = fileURLToPath(new URL('../../', import.meta.url)), port = 4900 + (process.pid % 90), u = `http://localhost:${port}`;
const dist = ['tests/.tmp/dist', 'dist'].map(d => resolve(site, d)).find(existsSync), donnees = mkdtempSync(join(tmpdir(), 'vitrine-'));
let p;
before(async () => {
  assert.ok(dist, 'site pas construit : npm run build');
  p = spawn(process.execPath, ['scripts/serveur.mjs'], { cwd: site, env: { ...process.env, SITE_VITRINE: '1', PORT: String(port), DIST_DIR: dist, DONNEES_DIR: donnees }, stdio: 'ignore' });
  for (let i = 0; i < 60; i++) { try { await fetch(u); return; } catch { await new Promise(r => setTimeout(r, 150)); } }
});
after(() => p?.kill());

test('les pages se lisent et se gardent une heure chez l’hébergeur', async () => {
  for (const c of ['/', '/arguments', '/arguments/O-001', '/textes', '/debat', '/methode', '/statistiques', '/avancement', '/images', '/mentions', '/confidentialite', '/contact', '/charte', '/plan', '/parcours', '/origines', '/flux.xml']) {
    const r = await fetch(u + c); assert.equal(r.status, 200, c);
    if (c === '/arguments') assert.match(r.headers.get('cache-control'), /s-maxage=3600/);
  }
  assert.equal((await fetch(u + '/hasard', { redirect: 'manual' })).headers.get('cache-control'), 'no-store');
});
test('administration, suivi et envois n’existent pas', async () => {
  for (const c of ['/admin', '/admin/connexion', '/admin/courriels', '/suivi/abc', '/confirmer/abc', '/desinscription/abc', '/api/proposer', '/api/suivre']) assert.equal((await fetch(u + c)).status, 404, c);
  for (const c of ['/proposer', '/api/proposer', '/api/suivre', '/admin/connexion']) {
    const r = await fetch(u + c, { method: 'POST', headers: { Origin: u, 'Content-Type': 'application/x-www-form-urlencoded' }, body: 'texte=bonjour' }); assert.equal(r.status, 405, c);
  }
});
test('la page « Proposer » renvoie vers GitHub, sans formulaire', async () => {
  const h = await (await fetch(u + '/proposer?type=contestation&argument=O-012')).text();
  assert.match(h, /issues\/new\/choose/); assert.match(h, /O-012/); assert.doesNotMatch(h, /<form class="formulaire"/); assert.doesNotMatch(h, /type="email"/);
  assert.doesNotMatch(await (await fetch(u + '/arguments/O-012')).text(), /type="email"/);
});
test('aucune base et aucun secret ne sont créés', () => assert.deepEqual(readdirSync(donnees), []));
