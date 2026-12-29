import { defineMiddleware } from 'astro:middleware';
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

export const onRequest = defineMiddleware(async ({ request, url, rewrite }, next) => {
  if (!['GET', 'HEAD', 'OPTIONS'].includes(request.method)) {
    // Complète security.checkOrigin, qui ne regarde que les envois de formulaire : ici, tout envoi doit venir du site.
    const origine = request.headers.get('origin');
    if (origine !== url.origin) return poser(new Response('Envoi refusé : il ne vient pas de ce site.', { status: 403, headers: { 'Content-Type': 'text/plain; charset=utf-8' } }), url);
  }
  if (vitrine()) {
    // Lecture seule : aucune page ne reçoit d'envoi, et ce qui dépend d'une base n'existe pas.
    if (!['GET', 'HEAD', 'OPTIONS'].includes(request.method)) return poser(new Response('Ce site ne reçoit rien pour le moment.', { status: 405, headers: { 'Content-Type': 'text/plain; charset=utf-8', Allow: 'GET, HEAD' } }), url);
    if (FERME.test(url.pathname)) return poser(await rewrite('/404'), url);
    const r = poser(await next(), url);
    // Les pages sont les mêmes pour tous : l'hébergeur en garde une copie une heure, vidée à chaque mise en ligne.
    if (r.status === 200 && !r.headers.has('Cache-Control')) r.headers.set('Cache-Control', 'public, max-age=0, s-maxage=3600, stale-while-revalidate=86400');
    return r;
  }
  return poser(await next(), url);
});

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
