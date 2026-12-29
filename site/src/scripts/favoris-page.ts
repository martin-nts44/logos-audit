// Page des favoris : lit la liste gardée dans le navigateur et demande au site d'afficher ces arguments.
import { ecrireFavoris, lireFavoris } from './favoris';

const zone = document.querySelector<HTMLElement>('[data-favoris-page]')!;
const actions = document.querySelector<HTMLElement>('[data-favoris-actions]')!;
const etat = document.getElementById('etat-actions')!;
// Une adresse avec ?ids= est une liste reçue de quelqu'un : on la montre telle quelle.
const partagee = new URLSearchParams(location.search).has('ids');
const adresse = (l: string[]) => `/favoris?ids=${l.join(',')}`;

async function afficher() {
  const liste = lireFavoris();
  actions.hidden = liste.length === 0;
  const r = await fetch(liste.length ? adresse(liste) : '/favoris');
  if (!r.ok) throw new Error(String(r.status));
  const page = new DOMParser().parseFromString(await r.text(), 'text/html');
  zone.replaceChildren(...page.querySelector('[data-favoris-page]')!.childNodes);
}

if (!partagee) {
  afficher().catch(() => {
    etat.textContent = 'La liste ne se charge pas. Vérifiez votre connexion, puis rechargez la page.';
  });
}

document.querySelector('[data-favoris-vider]')!.addEventListener('click', async () => {
  const avant = lireFavoris();
  ecrireFavoris([]);
  await afficher();
  // Une erreur de clic se rattrape : un bouton remet la liste.
  const annuler = document.createElement('button');
  annuler.type = 'button';
  annuler.className = 'bouton bouton--discret';
  annuler.textContent = 'Annuler';
  annuler.addEventListener('click', async () => {
    ecrireFavoris(avant);
    await afficher();
    etat.textContent = 'Vos favoris sont revenus.';
  });
  etat.replaceChildren('Favoris retirés. ', annuler);
});

document.querySelector('[data-favoris-lien]')!.addEventListener('click', async () => {
  try {
    await navigator.clipboard.writeText(new URL(adresse(lireFavoris()), location.origin).href);
    etat.textContent = 'Lien copié. Il montre votre liste à qui le reçoit.';
  } catch {
    etat.textContent = 'La copie a échoué.';
  }
});
