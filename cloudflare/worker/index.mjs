// Site Worker: redirects retired URLs, www -> apex, and serves Markdown to AI agents on Accept: text/markdown.
import { markdownResponse } from './markdown.mjs';
import redirects from './redirects.json';

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    if (url.hostname.startsWith('www.')) {
      url.hostname = url.hostname.slice(4);
      return Response.redirect(url.href, 301);
    }
    const key = url.pathname;
    const to = redirects[key] || redirects[key.replace(/\/$/, '')];
    if (to) return Response.redirect(new URL(to, url).href, 301);
    const res = await env.ASSETS.fetch(request);
    const headers = new Headers(res.headers);
    if (/\.(woff2?|svg|png|jpe?g|webp|css|js)$/.test(key)) headers.set('Cache-Control', 'public, max-age=86400');
    return markdownResponse(request, new Response(res.body, { status: res.status, statusText: res.statusText, headers }));
  }
};
