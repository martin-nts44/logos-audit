// Ce que la page dit aux scripts : ses messages, déjà dans la bonne langue, et le début de ses adresses (« /ar/simple »).
export const message = (nom: string): string => document.querySelector(`#messages [data-message="${nom}"]`)?.textContent ?? '';
export const prefixe = document.documentElement.dataset.prefixe ?? '';
