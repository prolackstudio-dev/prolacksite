import { createServer } from 'node:http';
import { readFileSync, readdirSync } from 'node:fs';
import { join, extname } from 'node:path';
import { brotliCompressSync, gzipSync } from 'node:zlib';
import { createHash } from 'node:crypto';
import { layout, escape } from './layout.js';
import { pages, message } from './pages.js';
import { limiter, receive, purge, FormError, inboxDirectory } from './inbox.js';

const types = {
  '.css': 'text/css; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.woff2': 'font/woff2',
  '.ico': 'image/x-icon', '.png': 'image/png', '.webp': 'image/webp', '.jpg': 'image/jpeg',
};
const html = 'text/html; charset=utf-8';
const text = 'text/plain; charset=utf-8';
const policy = [
  "default-src 'self'", "object-src 'none'", "frame-ancestors 'none'",
  "form-action 'self'", "base-uri 'none'", "img-src 'self'", "script-src 'self'",
].join('; ');

export function siteOrigin(value, port, production) {
  if (!value && production) throw new Error('Set SITE_URL to the public HTTPS origin before production.');
  const url = new URL(value || 'http://localhost:' + port);
  if (!['http:', 'https:'].includes(url.protocol) || (production && url.protocol !== 'https:') ||
      url.username || url.password || url.pathname !== '/' || url.search || url.hash) {
    throw new Error('SITE_URL must be an origin without credentials, path, query or fragment.');
  }
  return url.origin;
}

// The public file list and all server-rendered pages are built once at startup.
function buildRoutes(origin) {
  const routes = new Map();
  function add(url, content, type, cache = 'public, max-age=0, must-revalidate') {
    const body = Buffer.from(content);
    const tag = 'W/"' + createHash('sha256').update(body).digest('hex').slice(0, 20) + '"';
    const compressed = type.startsWith('text/') || type.startsWith('application/xml');
    routes.set(url, { type, cache, body, tag,
      encodings: compressed ? { br: brotliCompressSync(body), gzip: gzipSync(body) } : null });
  }
  const all = pages();
  for (const page of all) add(page.path, layout(origin, page), html);
  for (const filename of readdirSync('public', { recursive: true })) {
    const type = types[extname(filename)];
    if (type) add('/' + filename.replaceAll('\\', '/'), readFileSync(join('public', filename)), type,
      type.startsWith('text') ? 'public, max-age=0, must-revalidate' : 'public, max-age=86400');
  }
  const urls = all.filter(p => p.index !== false).map(p =>
    `  <url><loc>${escape(origin + p.path)}</loc></url>`);
  add('/sitemap.xml', `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls.join('\n')}\n</urlset>`, 'application/xml; charset=utf-8');
  add('/robots.txt', `User-agent: *\nAllow: /\nDisallow: /api/\nSitemap: ${origin}/sitemap.xml\n`, text);
  return routes;
}

function serve(req, res, route) {
  res.setHeader('Cache-Control', route.cache);
  res.setHeader('Content-Type', route.type);
  res.setHeader('ETag', route.tag);
  if (route.encodings) res.setHeader('Vary', 'Accept-Encoding');
  if (req.headers['if-none-match'] === route.tag) return res.writeHead(304).end();
  let body = route.body;
  if (route.encodings) {
    const accepts = (req.headers['accept-encoding'] || '').split(',').map(s => s.trim());
    const encoding = ['br', 'gzip'].find(method => accepts.includes(method));
    if (encoding) {
      body = route.encodings[encoding];
      res.setHeader('Content-Encoding', encoding);
    }
  }
  res.setHeader('Content-Length', body.length);
  res.end(req.method === 'HEAD' ? undefined : body);
}

export function createApp({ origin, dataDir, sendmail, trustProxy = false }) {
  const dir = inboxDirectory(dataDir);
  const routes = buildRoutes(origin);
  const allowedOrigins = new Set([origin]);
  const local = new URL(origin);
  if (local.protocol === 'http:' && ['localhost', '127.0.0.1'].includes(local.hostname)) {
    local.hostname = local.hostname === 'localhost' ? '127.0.0.1' : 'localhost';
    allowedOrigins.add(local.origin);
  }
  const notFound = layout(origin, message('', 'Seite nicht gefunden', 'Diese Seite ist nicht verfügbar.'));
  const limit = limiter(trustProxy);
  let inFlight = 0;
  const server = createServer({ requestTimeout: 60000, headersTimeout: 15000 }, async (req, res) => {
    res.setHeader('Content-Security-Policy', policy);
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
    res.setHeader('Permissions-Policy', 'camera=(), microphone=(), geolocation=()');
    res.setHeader('Cache-Control', 'no-store');
    const json = req.headers.accept?.includes('application/json');
    const path = req.url.split('?')[0];
    const redirect = (location, code = 301) => res.writeHead(code, { Location: location }).end();
    const allowed = path === '/api/anfragen' ? 'POST' : 'GET, HEAD';
    if (!allowed.split(', ').includes(req.method)) {
      return res.writeHead(405, { Allow: allowed, 'Content-Type': text }).end('Methode nicht erlaubt');
    }
    try {
      if (path === '/api/anfragen') {
        if (req.headers['sec-fetch-site'] === 'cross-site' ||
            (req.headers.origin && !allowedOrigins.has(req.headers.origin))) {
          throw new FormError('Bitte öffnen Sie das Formular direkt auf unserer Website.', 403);
        }
        limit(req);
        if (inFlight >= 4) throw new FormError('Bitte versuchen Sie es in Kürze erneut.', 503);
        inFlight++;
        let id;
        try {
          id = await receive(req, dir, sendmail);
        } finally {
          inFlight--;
        }
        if (!json) return redirect('/danke', 303);
        return res.writeHead(201, { 'Content-Type': 'application/json' }).end(JSON.stringify({ id }));
      }
      if (path === '/index.html') return redirect('/');
      if (path === '/favicon.ico') return redirect('/images/favicon.ico');
      if (path.startsWith('/') && !path.startsWith('//') && path.endsWith('/') && routes.has(path.slice(0, -1))) return redirect(path.slice(0, -1));
      const route = routes.get(path);
      if (!route) return res.writeHead(404, { 'Content-Type': html }).end(req.method === 'HEAD' ? undefined : notFound);
      serve(req, res, route);
    } catch (error) {
      const expected = error instanceof FormError;
      const status = expected ? error.status : 500;
      if (!expected) console.error('Request error:', error.code || error.name);
      const reason = expected ? error.message : 'Speichern fehlgeschlagen. Bitte rufen Sie uns an oder versuchen Sie es später erneut.';
      if (json) return res.writeHead(status, { 'Content-Type': 'application/json' }).end(JSON.stringify({ error: reason }));
      res.writeHead(status, { 'Content-Type': html }).end(layout(origin, message('', 'Anfrage nicht gesendet', reason)));
    }
  });
  const clean = () => purge(dir).catch(err => console.error('Retention error:', err.code));
  server.once('listening', clean);
  const timer = setInterval(clean, 86400_000).unref();
  server.once('close', () => clearInterval(timer));
  return server;
}
