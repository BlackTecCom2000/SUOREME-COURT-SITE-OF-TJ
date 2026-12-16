// Pages Function: /uploads/* — public media of the CMS.
//
// Since v2.113.0 the API worker stores uploads in its Durable Object storage,
// so these files are served without the laptop and its tunnel.
//
// Audit 16 (P1): this used to forward every method, header and cookie to the
// API worker. It now serves GET/HEAD only, only known media extensions, never
// carries a session cookie upstream, has a deadline, and marks the response
// cacheable for a day (uploads get a new name on every write).
const API_ORIGIN = 'https://sud-tj-api-v2.djaborov2000.workers.dev';
const UPSTREAM_TIMEOUT_MS = 15000;
// Documents (pdf/doc/docx/odt/rtf/txt) are included because the Document Center
// attaches example files stored in the same uploads/ area.
const MEDIA_EXT = /\.(png|jpe?g|webp|gif|pdf|docx?|odt|rtf|txt|mp4|webm|mp3)$/i;
const SAFE_PATH = /^\/uploads\/[A-Za-z0-9][A-Za-z0-9._/-]*$/;

const STRIPPED_HEADERS = new Set([
  'authorization', 'cookie', 'proxy-authorization', 'host', 'connection',
  'keep-alive', 'transfer-encoding', 'te', 'trailer', 'upgrade', 'proxy-connection',
]);

function notFound() {
  return new Response('Not Found', {
    status: 404,
    headers: { 'content-type': 'text/plain; charset=utf-8', 'cache-control': 'no-store' },
  });
}

export async function onRequest({ request }) {
  const url = new URL(request.url);
  const method = request.method.toUpperCase();

  if (method !== 'GET' && method !== 'HEAD') {
    return new Response(null, { status: 405, headers: { allow: 'GET, HEAD' } });
  }
  if (
    !SAFE_PATH.test(url.pathname) ||
    url.pathname.includes('..') ||
    /\\|%00|%2e|%2f|%5c/i.test(url.pathname) ||
    !MEDIA_EXT.test(url.pathname)
  ) {
    return notFound();
  }

  const headers = new Headers();
  for (const [name, value] of request.headers) {
    if (!STRIPPED_HEADERS.has(name.toLowerCase())) headers.set(name, value);
  }

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), UPSTREAM_TIMEOUT_MS);
  let upstream;
  try {
    upstream = await fetch(new URL(url.pathname + url.search, API_ORIGIN), {
      method,
      headers,
      redirect: 'manual',
      signal: controller.signal,
    });
  } catch {
    return new Response('Upstream unreachable', {
      status: 502,
      headers: { 'content-type': 'text/plain; charset=utf-8', 'cache-control': 'no-store' },
    });
  } finally {
    clearTimeout(timer);
  }

  const response = new Response(upstream.body, upstream);
  response.headers.set('cache-control', 'public, max-age=86400');
  response.headers.set('x-content-type-options', 'nosniff');
  return response;
}
