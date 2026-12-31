// Page des favoris. Une liste de favoris sur Dieu peut révéler une croyance : elle ne part jamais vers le site.
// On demande la page de tous les arguments, la même pour tout le monde, et on garde ici les lignes voulues.
import { ecrireFavoris, lireFavoris } from './favoris';
import { message, prefixe } from './page';

const zone = document.querySelector<HTMLElement>('[data-favoris-page]')!;
const actions = document.querySelector<HTMLElement>('[data-favoris-actions]')!;
const etat = document.getElementById('etat-actions')!;
const vide = [...zone.childNodes];
// Une adresse avec # est une liste reçue de quelqu'un : on la montre telle quelle. Ce qui suit # ne part pas non plus.
const recue = () => location.hash.slice(1).split(',').filter((id) => /^[OP]-\d{3}$/.test(id));
const adresse = (l: string[]) => `${prefixe}/favoris#${l.join(',')}`;

async function afficher() {
  const partagee = recue();
  const liste = partagee.length ? partagee : lireFavoris();
  actions.hidden = partagee.length > 0 || liste.length === 0;
  if (!liste.length) return zone.replaceChildren(...vide);
  const r = await fetch(`${prefixe}/arguments`);
  if (!r.ok) throw new Error(String(r.status));
  const page = new DOMParser().parseFromString(await r.text(), 'text/html');
  const lignes = liste.map((id) => page.querySelector(`.ligne[data-id="${id}"]`)).filter((l) => l !== null);
  const compte = document.createElement('p');
  compte.className = 'ui compte';
  compte.setAttribute('role', 'status');
  compte.textContent = prefixe ? String(lignes.length) : `${lignes.length} argument${lignes.length > 1 ? 's' : ''}`;
  const ul = document.createElement('ul');
  ul.className = 'lignes';
  ul.append(...lignes);
  zone.replaceChildren(compte, ul);
}

const montrer = () => afficher().catch(() => {
  etat.textContent = message('charge');
});
montrer();
addEventListener('hashchange', montrer);

document.querySelector('[data-favoris-vider]')!.addEventListener('click', async () => {
  const avant = lireFavoris();
  ecrireFavoris([]);
  await afficher();
  // Une erreur de clic se rattrape : un bouton remet la liste.
  const annuler = document.createElement('button');
  annuler.type = 'button';
  annuler.className = 'bouton bouton--discret';
  annuler.textContent = message('annuler');
  annuler.addEventListener('click', async () => {
    ecrireFavoris(avant);
    await afficher();
    etat.textContent = message('revenus');
  });
  etat.replaceChildren(`${message('vides')} `, annuler);
});

document.querySelector('[data-favoris-lien]')!.addEventListener('click', async () => {
  try {
    await navigator.clipboard.writeText(new URL(adresse(lireFavoris()), location.origin).href);
    etat.textContent = message('lien');
  } catch {
    etat.textContent = message('echec');
  }
});
