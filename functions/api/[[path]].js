// Pages Function: the public bridge between sud-tj.pages.dev and the API worker.
//
// Since v2.113.0 the worker hosts the Express app itself (inside a Durable
// Object with SQLite storage), so requests no longer travel to a laptop through
// a Cloudflare tunnel: the API stays up when that machine is off.
//
// Audit 16 (P1) hardening — the proxy is no longer a transparent relay:
//   * only the verbs the site and the CMS actually use reach the origin;
//   * only top-level /api/ segments that exist in server/index.ts are proxied,
//     so the tunnel cannot be used as an open relay for arbitrary paths;
//   * the session cookie travels only to endpoints that authenticate with it,
//     and Authorization / hop-by-hop headers never cross the origin boundary;
//   * every upstream call has a deadline and failures answer JSON, not HTML;
//   * public GETs reuse the origin's own Cache-Control via the edge cache.
const API_ORIGIN = 'https://sud-tj-api-v2.djaborov2000.workers.dev';
const UPSTREAM_TIMEOUT_MS = 15000;
const EDGE_TTL_MAX_S = 60;

// The CMS is a REST client (GET/POST/PUT/PATCH/DELETE) and the public forms
// POST. Anything else (TRACE, CONNECT, PROPFIND, ...) is refused here.
const ALLOWED_METHODS = ['GET', 'HEAD', 'POST', 'PUT', 'PATCH', 'DELETE'];

// Top-level /api/ segments that exist in server/index.ts. A new endpoint has
// to be added here as well; an unknown segment is a 404, not a tunnel request.
const ALLOWED_SEGMENTS = new Set([
  'admin', 'ai', 'announcements', 'appeals', 'cooperation', 'content', 'courts',
  'design-settings', 'duty', 'editor', 'health', 'hearings', 'heroes',
  'journal', 'judicial_acts', 'leadership', 'library', 'marquee-config',
  'news', 'portraits', 'questionnaire', 'region_clusters', 'sample_docs',
  'search', 'shelf-books', 'site-sections', 'slider-3d', 'stats', 'subscribe',
  'sync', 'useful-sites', 'vacancies',
]);

// Endpoints that read the httpOnly cms_token cookie. Everywhere else the
// cookie is dropped: a public GET has no business carrying a session.
const SESSION_PATHS = ['/api/admin/', '/api/editor/', '/api/ai/index-knowledge'];

// Never forwarded to the upstream origin: credentials that are not needed
// (Bearer is not used by the site), and hop-by-hop / topology headers.
const STRIPPED_HEADERS = new Set([
  'authorization', 'proxy-authorization', 'host', 'connection', 'keep-alive',
  'transfer-encoding', 'te', 'trailer', 'upgrade', 'proxy-connection',
]);

function json(status, message) {
  return new Response(JSON.stringify({ error: message }), {
    status,
    headers: {
      'content-type': 'application/json; charset=utf-8',
      'cache-control': 'no-store',
      'x-content-type-options': 'nosniff',
    },
  });
}

// Returns the request path below /api, or null when it is not a real API path:
// traversal attempts, overly long paths and unknown top-level segments are
// rejected before any upstream connection is made.
function apiPath(pathname) {
  if (!pathname.startsWith('/api/')) return null;
  const rest = pathname.slice('/api'.length);
  if (rest.length > 512) return null;
  if (/\.\.|\\|%00|%2e|%2f|%5c/i.test(rest)) return null;
  const segment = rest.split('/')[1] || '';
  return ALLOWED_SEGMENTS.has(segment) ? rest : null;
}

function upstreamHeaders(request, withSession) {
  const headers = new Headers();
  for (const [name, value] of request.headers) {
    const lower = name.toLowerCase();
    if (STRIPPED_HEADERS.has(lower)) continue;
    if (lower === 'cookie' && !withSession) continue;
    headers.set(name, value);
  }
  return headers;
}

// Cache only what the origin itself marked public for a positive max-age, and
// never for longer than EDGE_TTL_MAX_S so a CMS edit shows up quickly.
function edgeTtl(response) {
  const cc = response.headers.get('cache-control') || '';
  if (!/(?:^|,)\s*public\b/i.test(cc)) return 0;
  const m = /(?:^|,)\s*max-age\s*=\s*(\d+)/i.exec(cc);
  return m ? Math.min(Number(m[1]), EDGE_TTL_MAX_S) : 0;
}

export async function onRequest(context) {
  const { request } = context;
  const url = new URL(request.url);
  const method = request.method.toUpperCase();

  if (!ALLOWED_METHODS.includes(method)) {
    return new Response(null, { status: 405, headers: { allow: ALLOWED_METHODS.join(', ') } });
  }

  const path = apiPath(url.pathname);
  if (path === null) return json(404, 'Not Found');

  const withSession = SESSION_PATHS.some((prefix) => url.pathname.startsWith(prefix));
  const mayCache = method === 'GET' && !withSession;
  const cache = typeof caches !== 'undefined' ? caches.default : null;
  const cacheKey = mayCache
    ? new Request(`https://api-edge.sud-tj.internal${url.pathname}${url.search}`, { method: 'GET' })
    : null;

  if (cache && cacheKey) {
    const hit = await cache.match(cacheKey);
    if (hit) {
      const headers = new Headers(hit.headers);
      headers.set('x-sudtj-edge-cache', 'HIT');
      return new Response(hit.body, { status: hit.status, headers });
    }
  }

  const controller = new AbortController();
  let timedOut = false;
  const timer = setTimeout(() => {
    timedOut = true;
    controller.abort();
  }, UPSTREAM_TIMEOUT_MS);

  let upstream;
  try {
    upstream = await fetch(new URL(url.pathname + url.search, API_ORIGIN), {
      method,
      headers: upstreamHeaders(request, withSession),
      body: method === 'GET' || method === 'HEAD' ? undefined : request.body,
      redirect: 'manual',
      signal: controller.signal,
    });
  } catch {
    return timedOut ? json(504, 'Upstream timeout') : json(502, 'Upstream unreachable');
  } finally {
    clearTimeout(timer);
  }

  const ttl =
    cache && cacheKey && upstream.ok && upstream.status !== 206 &&
    !upstream.headers.has('set-cookie') &&
    !String(upstream.headers.get('vary') || '').includes('*')
      ? edgeTtl(upstream)
      : 0;

  if (!ttl || !cache || !cacheKey) return upstream;

  const response = new Response(upstream.body, upstream);
  response.headers.set('cache-control', `public, max-age=${ttl}`);
  response.headers.set('x-sudtj-edge-cache', 'MISS');
  context.waitUntil(cache.put(cacheKey, response.clone()));
  return response;
}
