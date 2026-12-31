// Réglages d'affichage et menus. Sans ce fichier, tout le site reste lisible.
import { message } from './page';

const racine = document.documentElement;

for (const groupe of document.querySelectorAll<HTMLElement>('[data-reglage]')) {
  const nom = groupe.dataset.reglage!;
  const attribut = `data-${nom}`;
  const boutons = [...groupe.querySelectorAll<HTMLButtonElement>('button')];
  const montrer = () => {
    const actuel = racine.getAttribute(attribut) ?? '';
    for (const b of boutons) b.setAttribute('aria-pressed', String(b.value === actuel));
  };
  montrer();
  groupe.addEventListener('click', (e) => {
    const bouton = (e.target as HTMLElement).closest('button');
    if (!bouton) return;
    if (bouton.value) racine.setAttribute(attribut, bouton.value);
    else racine.removeAttribute(attribut);
    try {
      if (bouton.value) localStorage.setItem(nom, bouton.value);
      else localStorage.removeItem(nom);
    } catch {
      // Stockage refusé : le réglage vaut pour cette page seulement.
    }
    montrer();
  });
}

// Un seul panneau ouvert à la fois ; Échap ou un clic dehors le ferme.
const panneaux = [...document.querySelectorAll<HTMLDetailsElement>('[data-panneau]')];
for (const p of panneaux) {
  p.addEventListener('toggle', () => {
    if (p.open) for (const autre of panneaux) if (autre !== p) autre.open = false;
  });
}
document.addEventListener('keydown', (e) => {
  if (e.key !== 'Escape') return;
  for (const p of panneaux) {
    if (!p.open) continue;
    p.open = false;
    p.querySelector('summary')?.focus();
  }
});
document.addEventListener('click', (e) => {
  for (const p of panneaux) if (p.open && !p.contains(e.target as Node)) p.open = false;
});

// Boutons communs à plusieurs pages.
document.addEventListener('click', async (e) => {
  const cible = (e.target as HTMLElement).closest<HTMLElement>('[data-imprimer],[data-copier],[data-partager]');
  if (!cible) return;
  if (cible.hasAttribute('data-imprimer')) return window.print();
  const dire = (texte: string) => {
    const etat = document.getElementById('etat-actions');
    if (etat) etat.textContent = texte;
  };
  if (cible.hasAttribute('data-partager') && navigator.share) {
    try {
      await navigator.share({ title: document.title, url: location.href.split('#')[0] });
    } catch {
      // Partage annulé par la personne : rien à dire.
    }
    return;
  }
  const source = cible.dataset.copier ? document.getElementById(cible.dataset.copier) : null;
  // Un champ de formulaire garde son texte dans value, un paragraphe dans textContent.
  const texte = source
    ? (source instanceof HTMLInputElement ? source.value : source.innerText).trim()
    : location.href.split('#')[0];
  try {
    await navigator.clipboard.writeText(texte);
    dire(source?.id === 'citation' ? message('citation') : message('adresse'));
  } catch {
    dire(message('copie'));
  }
});

// Le navigateur dit quelle langue la personne lit. Si le site l'a, un lien vers elle apparaît à côté du choix des langues.
const suggestion = document.querySelector<HTMLAnchorElement>('[data-suggestion]');
if (suggestion && racine.lang === 'fr') {
  const liens = [...document.querySelectorAll<HTMLAnchorElement>('.langues [data-version-lien]')];
  const voulue = navigator.languages.map((l) => l.toLowerCase().split('-')[0]);
  // Une personne qui lit aussi le français n'a pas besoin de cette aide.
  const lien = voulue.includes('fr') ? undefined : voulue.map((l) => liens.find((a) => a.hreflang.split('-')[0] === l)).find(Boolean);
  if (lien) {
    suggestion.href = lien.href;
    suggestion.lang = lien.lang;
    suggestion.hreflang = lien.hreflang;
    suggestion.textContent = lien.textContent!.trim();
    suggestion.hidden = false;
  }
}
