// Local AI proxy: exposes the PC's Ollama to the Cloudflare Worker through
// the existing named tunnel (ai.interlude-design.org -> 127.0.0.1:11435).
//
// The public Ollama port must never be reachable without this gate: every
// request needs `Authorization: Bearer <token>`, where the token lives in
// %USERPROFILE%\.sudtj\ai-local-token.txt (same value as the Worker secret
// OLLAMA_API_TOKEN). The proxy itself only forwards the chat/embeddings/tag
// routes the site's aiGateway uses, to Ollama on 127.0.0.1:11434.
//
// Run: node scripts/local-ai-proxy.mjs   (env: AI_PROXY_PORT, OLLAMA_BASE_URL)
import { createServer } from 'node:http';
import { readFileSync } from 'node:fs';
import { homedir } from 'node:os';
import { join } from 'node:path';

const PORT = Number(process.env.AI_PROXY_PORT || 11435);
const OLLAMA_BASE = (process.env.OLLAMA_BASE_URL || 'http://127.0.0.1:11434').replace(/\/$/, '');
const TOKEN_FILE =
  process.env.AI_LOCAL_TOKEN_FILE || join(homedir(), '.sudtj', 'ai-local-token.txt');

function readToken() {
  if (process.env.AI_LOCAL_TOKEN) return process.env.AI_LOCAL_TOKEN.trim();
  try {
    return readFileSync(TOKEN_FILE, 'utf8').trim();
  } catch {
    return '';
  }
}

const ALLOWED_PATHS = new Set(['/api/chat', '/api/embeddings', '/api/tags', '/api/version']);

const server = createServer(async (req, res) => {
  const sendJson = (status, payload) => {
    res.writeHead(status, { 'Content-Type': 'application/json; charset=utf-8' });
    res.end(JSON.stringify(payload));
  };

  const url = new URL(req.url || '/', 'http://127.0.0.1');
  if (url.pathname === '/health') {
    return sendJson(200, { ok: true, service: 'local-ai-proxy' });
  }
  if (!ALLOWED_PATHS.has(url.pathname)) {
    return sendJson(404, { error: 'not found' });
  }
  const token = readToken();
  if (!token) {
    return sendJson(500, { error: 'ai token not configured' });
  }
  if (req.headers.authorization !== `Bearer ${token}`) {
    return sendJson(401, { error: 'unauthorized' });
  }

  try {
    const chunks = [];
    for await (const chunk of req) chunks.push(chunk);
    const body = Buffer.concat(chunks);
    const upstream = await fetch(`${OLLAMA_BASE}${url.pathname}`, {
      method: req.method,
      headers: { 'Content-Type': 'application/json' },
      body: body.length ? body : undefined,
    });
    res.writeHead(upstream.status, {
      'Content-Type': upstream.headers.get('content-type') || 'application/json; charset=utf-8',
      'Cache-Control': 'no-store',
    });
    if (upstream.body) {
      const reader = upstream.body.getReader();
      for (;;) {
        const { done, value } = await reader.read();
        if (done) break;
        res.write(value);
      }
    }
    res.end();
  } catch (err) {
    if (!res.headersSent) sendJson(502, { error: 'ollama unreachable' });
    else res.end();
    console.error('[local-ai-proxy]', err?.message || err);
  }
});

server.listen(PORT, '127.0.0.1', () => {
  console.log(`[local-ai-proxy] http://127.0.0.1:${PORT} -> ${OLLAMA_BASE}`);
});
