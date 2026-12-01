// Site Worker: https + apex in one hop, retired-URL redirects, security headers, Markdown for AI agents (Accept: text/markdown).
import { markdownResponse } from './markdown.mjs';
import redirects from './redirects.json';

const CSP = "default-src 'self'; img-src 'self' data:; style-src 'self' 'unsafe-inline' https://fonts.googleapis.com; font-src 'self' https://fonts.gstatic.com; script-src 'self'; connect-src 'self'; base-uri 'self'; form-action 'self'; frame-ancestors 'none'; object-src 'none'";

function secure(res) {
  const h = new Headers(res.headers);
  h.set('Strict-Transport-Security', 'max-age=31536000; includeSubDomains');
  h.set('X-Content-Type-Options', 'nosniff');
  h.set('X-Frame-Options', 'DENY');
  h.set('Referrer-Policy', 'strict-origin-when-cross-origin');
  h.set('Permissions-Policy', 'camera=(), microphone=(), geolocation=()');
  h.set('Content-Security-Policy', CSP);
  return new Response(res.body, { status: res.status, statusText: res.statusText, headers: h });
}

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    if (url.protocol === 'http:' || url.hostname.startsWith('www.')) {
      url.protocol = 'https:';
      if (url.hostname.startsWith('www.')) url.hostname = url.hostname.slice(4);
      return Response.redirect(url.href, 301);
    }
    const key = url.pathname;
    const to = redirects[key];
    if (to && new URL(to, url).pathname !== url.pathname) return secure(Response.redirect(new URL(to, url).href, 301));
    const res = await env.ASSETS.fetch(request);
    const headers = new Headers(res.headers);
    if (/\.(woff2?|svg|png|jpe?g|webp|css|js)$/.test(key)) headers.set('Cache-Control', 'public, max-age=86400');
    return secure(await markdownResponse(request, new Response(res.body, { status: res.status, statusText: res.statusText, headers })));
  }
};
