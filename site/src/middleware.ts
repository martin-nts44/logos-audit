import { defineMiddleware } from 'astro:middleware';
import { dictionnaire } from './lib/dictionnaires.ts';
import { SANS_VERSION, lireVersion, type Version } from './lib/langues.ts';
import { traduireHtml } from './lib/traduire.ts';
import { FERME, vitrine } from './lib/vitrine.ts';

/**
 * En-têtes de sécurité de toutes les pages, et refus des envois venus d'un autre site.
 * Les fichiers de public/ et _astro/ sont servis avant ce code par l'adaptateur Node : ils ne contiennent rien de privé.
 */

/** Le site n'est ouvert aux moteurs de recherche que si SITE_PUBLIC vaut exactement 1. */
export const sitePublic = (): boolean => process.env.SITE_PUBLIC === '1';

const CSP = [
  "default-src 'self'", "script-src 'self'", "style-src 'self'", "img-src 'self' data:", "font-src 'self'", "connect-src 'self'",
  "form-action 'self'", "base-uri 'none'", "object-src 'none'", "frame-src 'none'", "frame-ancestors 'none'",
].join('; ');
// En développement seulement, Vite incorpore ses styles et son rechargement dans la page.
const CSP_DEV = CSP.replace("script-src 'self'", "script-src 'self' 'unsafe-inline'").replace("style-src 'self'", "style-src 'self' 'unsafe-inline'").replace("connect-src 'self'", "connect-src 'self' ws:");

const PERMISSIONS = ['accelerometer', 'autoplay', 'browsing-topics', 'camera', 'display-capture', 'encrypted-media', 'fullscreen', 'geolocation', 'gyroscope', 'magnetometer', 'microphone', 'midi', 'payment', 'picture-in-picture', 'publickey-credentials-get', 'screen-wake-lock', 'usb', 'xr-spatial-tracking'].map(p => `${p}=()`).join(', ');

/** Pages qui dépendent d'une personne : jamais gardées en mémoire, jamais indexées. */
const PRIVE = /^\/(admin|suivi|confirmer|desinscription|proposer|api\/(proposer|suivre))(\/|$)/;

export const onRequest = defineMiddleware(async ({ request, url, rewrite, locals }, suivant) => {
  // Second passage, après Astro.rewrite('/404') : la version est déjà connue, et la page sera traduite par le premier passage.
  const v = locals.version ?? lireVersion(url.pathname, process.env.LANGUES_TEST === '1');
  const premier = !locals.version;
  locals.version = v;
  /** Rend la page sans le début de l'adresse, puis met ses textes dans la version demandée. */
  const next = async () => {
    if (!premier || !v.prefixe) return suivant();
    if (SANS_VERSION.test(v.chemin)) return rewrite('/404');
    return enVersion(await suivant(v.chemin + url.search), v);
  };
  const chemin = premier ? v.chemin : url.pathname;
  if (!['GET', 'HEAD', 'OPTIONS'].includes(request.method)) {
    // Complète security.checkOrigin, qui ne regarde que les envois de formulaire : ici, tout envoi doit venir du site.
    const origine = request.headers.get('origin');
    if (origine !== url.origin) return poser(new Response('Envoi refusé : il ne vient pas de ce site.', { status: 403, headers: { 'Content-Type': 'text/plain; charset=utf-8' } }), url);
  }
  // /fr/arguments : le français n'a pas de début d'adresse.
  if (premier && /^\/fr(\/|$)/.test(url.pathname) && ['GET', 'HEAD'].includes(request.method)) return poser(new Response(null, { status: 301, headers: { Location: (url.pathname.slice(3).replace(/^\/{2,}/, '/') || '/') + url.search } }), url);
  if (vitrine()) {
    // Lecture seule : aucune page ne reçoit d'envoi, et ce qui dépend d'une base n'existe pas.
    if (!['GET', 'HEAD', 'OPTIONS'].includes(request.method)) return poser(new Response('Ce site ne reçoit rien pour le moment.', { status: 405, headers: { 'Content-Type': 'text/plain; charset=utf-8', Allow: 'GET, HEAD' } }), url);
    if (FERME.test(chemin)) return poser(await rewrite('/404'), url);
    const r = poser(await next(), url);
    // Les pages sont les mêmes pour tous : l'hébergeur en garde une copie une heure, vidée à chaque mise en ligne.
    if (r.status === 200 && !r.headers.has('Cache-Control')) r.headers.set('Cache-Control', 'public, max-age=0, s-maxage=3600, stale-while-revalidate=86400');
    return r;
  }
  return poser(await next(), url);
});

/** Traduit une page, ou ajoute le début de l'adresse à une redirection. */
async function enVersion(r: Response, v: Version): Promise<Response> {
  const vers = r.headers.get('Location');
  if (vers && /^\/(?!\/)/.test(vers)) {
    const h = new Headers(r.headers);
    h.set('Location', v.prefixe + vers);
    return new Response(null, { status: r.status, headers: h });
  }
  if (!r.headers.get('Content-Type')?.includes('text/html') || !r.body) return r;
  const h = new Headers(r.headers);
  h.delete('Content-Length');
  h.set('Content-Language', v.langue.html);
  // Contrôles : la page étrangère telle qu'elle est avant sa traduction.
  if (v.langue.code === 'x-source') return new Response(r.body, { status: r.status, headers: h });
  const dico = await dictionnaire(v);
  return new Response(traduireHtml(await r.text(), { dico, intl: v.langue.intl, mois: v.langue.mois, prefixe: v.prefixe, sansVersion: SANS_VERSION }), { status: r.status, headers: h });
}

function poser(reponse: Response, url: URL): Response {
  const h = reponse.headers;
  h.set('Content-Security-Policy', import.meta.env.DEV ? CSP_DEV : CSP);
  h.set('X-Content-Type-Options', 'nosniff');
  h.set('X-Frame-Options', 'DENY');
  // same-origin et non no-referrer : sans cela, le navigateur envoie « Origin: null » et nos formulaires sont refusés.
  h.set('Referrer-Policy', 'same-origin');
  h.set('Permissions-Policy', PERMISSIONS);
  h.set('Cross-Origin-Opener-Policy', 'same-origin');
  h.set('Cross-Origin-Resource-Policy', 'same-origin');
  if (url.protocol === 'https:') h.set('Strict-Transport-Security', 'max-age=31536000; includeSubDomains');
  if (PRIVE.test(url.pathname) && !(vitrine() && url.pathname === '/proposer')) h.set('Cache-Control', 'no-store');
  if (!sitePublic() || (PRIVE.test(url.pathname) && url.pathname !== '/proposer')) h.set('X-Robots-Tag', 'noindex, nofollow');
  return reponse;
}
