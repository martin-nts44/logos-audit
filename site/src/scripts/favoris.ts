// Les favoris restent dans le navigateur. Rien n'est envoyé au site, sauf la liste des numéros
// quand la personne ouvre sa page de favoris.
import { message } from './page';

const CLE = 'favoris';

export function lireFavoris(): string[] {
  try {
    const v = JSON.parse(localStorage.getItem(CLE) ?? '[]');
    return Array.isArray(v) ? v.filter((x): x is string => typeof x === 'string' && /^[OP]-\d{3}$/.test(x)) : [];
  } catch {
    return [];
  }
}

export function ecrireFavoris(liste: string[]): boolean {
  try {
    localStorage.setItem(CLE, JSON.stringify([...new Set(liste)]));
    return true;
  } catch {
    return false;
  }
}

for (const bouton of document.querySelectorAll<HTMLButtonElement>('[data-favori]')) {
  const id = bouton.dataset.favori!;
  const montrer = () => {
    const garde = lireFavoris().includes(id);
    bouton.setAttribute('aria-pressed', String(garde));
    bouton.textContent = (garde ? bouton.dataset.retirer : bouton.dataset.ajouter)!;
  };
  montrer();
  bouton.addEventListener('click', () => {
    const liste = lireFavoris();
    const garde = liste.includes(id);
    const ok = ecrireFavoris(garde ? liste.filter((x) => x !== id) : [...liste, id]);
    const etat = document.getElementById('etat-actions');
    if (etat)
      etat.textContent = !ok
        ? message('refus')
        : garde
          ? message('retire')
          : message('ajoute');
    montrer();
  });
}
