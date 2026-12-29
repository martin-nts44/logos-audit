// Améliore /proposer : arguments proches pendant la saisie, copie du lien. La page marche aussi sans ce fichier.
const $ = <T extends HTMLElement>(s: string) => document.querySelector<T>(s);

$('[data-erreurs]')?.focus();

// La copie elle-même est faite par src/scripts/interface.ts, commun à tout le site.
const copier = $<HTMLButtonElement>('[data-copier="lien-suivi"]');
if (copier && navigator.clipboard) copier.hidden = false;

// Le numéro d'un argument n'a de sens que pour une réponse, une source, une erreur ou une contestation.
const visee = $('[data-argument]'), numero = $<HTMLInputElement>('#champ-argument');
if (visee && numero) {
  const regler = () => {
    const neuf = $<HTMLInputElement>('input[name="type"]:checked')?.value === 'argument';
    visee.hidden = neuf && !numero.value;
    numero.required = !neuf;
  };
  for (const r of document.querySelectorAll('input[name="type"]')) r.addEventListener('change', regler);
  regler();
}

/** Espace insécable avant ? ! : ; pour ne pas laisser un signe seul en début de ligne. */
const typo = (t: string) => t.replace(/ ([;?!:])/g, '\u00a0$1');

const texte = $<HTMLTextAreaElement>('[data-texte]'), encart = $('[data-proches]'), liste = $('[data-proches-liste]'), annonce = $('[data-proches-annonce]');
if (texte && encart && liste && annonce) {
  let attente: number | undefined, demande: AbortController | undefined, dernier = '';
  const chercher = async () => {
    const t = texte.value.trim();
    if (t === dernier) return;
    dernier = t;
    demande?.abort();
    if (t.length < 20) { encart.hidden = true; return; }
    demande = new AbortController();
    try {
      // Envoyé en POST : le texte d'un visiteur ne doit pas se retrouver dans une adresse ou un journal de serveur.
      const r = await fetch('/api/proches', { method: 'POST', body: new URLSearchParams({ texte: t.slice(0, 3000) }), signal: demande.signal });
      if (!r.ok) return;
      const { arguments: l } = await r.json() as { arguments: { id: string; titre: string; verdict: string; url: string }[] };
      liste.replaceChildren(...l.map(a => {
        const li = document.createElement('li'), lien = document.createElement('a');
        lien.href = a.url; lien.target = '_blank'; lien.rel = 'noopener'; lien.textContent = typo(a.titre);
        li.append(lien, ` (${a.verdict.toLowerCase()}, nouvel onglet)`);
        return li;
      }));
      encart.hidden = !l.length;
      annonce.textContent = l.length ? `${l.length} argument${l.length > 1 ? 's' : ''} proche${l.length > 1 ? 's' : ''} déjà sur le site.` : '';
    } catch { /* demande annulée ou réseau coupé : la saisie continue */ }
  };
  texte.addEventListener('input', () => { clearTimeout(attente); attente = window.setTimeout(chercher, 600); });
  if (texte.value) void chercher();
}
