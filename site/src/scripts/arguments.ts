// Recherche instantanée : la même page est demandée au serveur, seule la liste est remplacée.
// Une seule règle de tri et de filtre, avec ou sans script, et l'adresse se partage telle quelle.
import { prefixe } from './page';

const formulaire = document.querySelector<HTMLFormElement>('[data-recherche]')!;
const resultats = document.getElementById('resultats')!;
const effacer = document.querySelector<HTMLElement>('[data-effacer]')!;
let encours: AbortController | undefined;
let attente = 0;

function adresse(): string {
  const p = new URLSearchParams();
  for (const [nom, valeur] of new FormData(formulaire)) if (String(valeur).trim()) p.set(nom, String(valeur).trim());
  const s = p.toString();
  return `${prefixe}/arguments${s ? `?${s}` : ''}`;
}

async function charger(url: string, ecrire = true) {
  encours?.abort();
  encours = new AbortController();
  resultats.setAttribute('aria-busy', 'true');
  try {
    const r = await fetch(url, { signal: encours.signal });
    if (!r.ok) throw new Error(String(r.status));
    const page = new DOMParser().parseFromString(await r.text(), 'text/html');
    document.getElementById('compte')!.replaceChildren(...page.getElementById('compte')!.childNodes);
    document.getElementById('liste')!.replaceChildren(...page.getElementById('liste')!.childNodes);
    for (const nom of ['tri'] as const) {
      const ici = formulaire.querySelector<HTMLSelectElement>(`#${nom}`)!;
      const la = page.querySelector<HTMLSelectElement>(`#${nom}`)!;
      const choisi = ici.value;
      ici.replaceChildren(...la.childNodes);
      ici.value = [...ici.options].some((o) => o.value === choisi) ? choisi : '';
    }
    effacer.hidden = page.querySelector<HTMLElement>('[data-effacer]')!.hidden;
    formulaire.querySelector('[data-actifs]')!.textContent = page.querySelector('[data-actifs]')!.textContent;
    if (ecrire) history.replaceState(null, '', url);
    resultats.removeAttribute('aria-busy');
  } catch (e) {
    if ((e as Error).name === 'AbortError') return;
    // Le réseau a échoué : on laisse le navigateur charger la page normalement.
    location.assign(url);
  }
}

formulaire.addEventListener('input', (e) => {
  clearTimeout(attente);
  const saisie = (e.target as HTMLElement).id === 'q';
  attente = window.setTimeout(() => charger(adresse()), saisie ? 160 : 0);
});
formulaire.addEventListener('submit', (e) => {
  e.preventDefault();
  clearTimeout(attente);
  charger(adresse());
});
effacer.addEventListener('click', (e) => {
  e.preventDefault();
  for (const c of formulaire.querySelectorAll<HTMLInputElement | HTMLSelectElement>('input, select')) c.value = '';
  charger(`${prefixe}/arguments`);
  formulaire.querySelector<HTMLInputElement>('#q')!.focus();
});
