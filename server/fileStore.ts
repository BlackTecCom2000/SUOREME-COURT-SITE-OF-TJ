/**
 * Storage for uploaded media and library files.
 *
 * The Express server has always kept these on disk under `data/`. That works on
 * a PC but not on Workers, where the filesystem is per-isolate and ephemeral.
 * Both runtimes therefore go through this module:
 *
 *   Node    -> data/<key> on disk (unchanged behaviour)
 *   Worker  -> chunked rows in the Durable Object's SQLite storage
 *
 * Keys are always forward-slash relative paths such as
 * `uploads/2026-11/photo.jpg` or `library/books/act.pdf`.
 */
import fs from 'node:fs';
import path from 'node:path';
import type express from 'express';

const isWorker = () => process.env.CF_WORKER === '1';

/** Durable Object SQLite caps a row at 8 MB, so files are chunked well below it. */
const CHUNK_SIZE = 4 * 1024 * 1024;

const dataRoot = () => path.join(process.cwd(), 'data');

type SqlLike = {
  exec(query: string, ...bindings: any[]): { toArray(): Record<string, any>[]; one(): Record<string, any> };
};

function sql(): SqlLike {
  const handle = (globalThis as any).__CF_SQL__ as SqlLike | undefined;
  if (!handle) throw new Error('[fileStore] SQL handle is not attached');
  return handle;
}

let filesTableReady = false;
function ensureFilesTable(): void {
  if (!isWorker() || filesTableReady) return;
  sql().exec(`CREATE TABLE IF NOT EXISTS stored_files (
    key   TEXT    NOT NULL,
    chunk INTEGER NOT NULL,
    data  BLOB    NOT NULL,
    size  INTEGER NOT NULL,
    PRIMARY KEY (key, chunk)
  )`);
  filesTableReady = true;
}

function diskPath(key: string): string {
  // Keys never contain `..`, but normalise anyway so a crafted key cannot escape.
  const safe = key.replace(/\\/g, '/').split('/').filter((p) => p && p !== '.' && p !== '..').join(path.sep);
  return path.join(dataRoot(), safe);
}

export function saveStoredFile(key: string, data: Buffer, _mime?: string): void {
  const clean = key.replace(/\\/g, '/').replace(/^\/+/, '');
  if (!isWorker()) {
    const target = diskPath(clean);
    fs.mkdirSync(path.dirname(target), { recursive: true });
    fs.writeFileSync(target, data);
    return;
  }
  ensureFilesTable();
  const db = sql();
  db.exec('DELETE FROM stored_files WHERE key = ?', clean);
  const size = data.length;
  const total = Math.max(1, Math.ceil(size / CHUNK_SIZE));
  for (let chunk = 0; chunk < total; chunk += 1) {
    const slice = data.subarray(chunk * CHUNK_SIZE, Math.min(size, (chunk + 1) * CHUNK_SIZE));
    const buffer = slice.buffer.slice(slice.byteOffset, slice.byteOffset + slice.byteLength) as ArrayBuffer;
    db.exec('INSERT INTO stored_files (key, chunk, data, size) VALUES (?, ?, ?, ?)', clean, chunk, buffer, size);
  }
}

export function readStoredFile(key: string): Buffer | null {
  const clean = key.replace(/\\/g, '/').replace(/^\/+/, '');
  if (!isWorker()) {
    const target = diskPath(clean);
    try {
      return fs.readFileSync(target);
    } catch {
      return null;
    }
  }
  ensureFilesTable();
  const rows = sql().exec('SELECT data FROM stored_files WHERE key = ? ORDER BY chunk ASC', clean).toArray();
  if (!rows.length) return null;
  return Buffer.concat(rows.map((row) => Buffer.from(row.data as ArrayBuffer)));
}

export function storedFileExists(key: string): boolean {
  const clean = key.replace(/\\/g, '/').replace(/^\/+/, '');
  if (!isWorker()) {
    try {
      return fs.statSync(diskPath(clean)).isFile();
    } catch {
      return false;
    }
  }
  ensureFilesTable();
  return sql().exec('SELECT 1 AS ok FROM stored_files WHERE key = ? LIMIT 1', clean).toArray().length > 0;
}

export function deleteStoredFile(key: string): void {
  const clean = key.replace(/\\/g, '/').replace(/^\/+/, '');
  if (!isWorker()) {
    try {
      fs.unlinkSync(diskPath(clean));
    } catch {}
    return;
  }
  ensureFilesTable();
  sql().exec('DELETE FROM stored_files WHERE key = ?', clean);
}

/** Parses `bytes=0-1023` (single range only, which is all browsers send for media). */
function parseRange(header: string | undefined, size: number): { start: number; end: number } | null {
  if (!header) return null;
  const match = /^bytes=(\d*)-(\d*)$/.exec(header.trim());
  if (!match) return null;
  const [, rawStart, rawEnd] = match;
  if (!rawStart && !rawEnd) return null;
  let start = rawStart ? Number(rawStart) : size - Number(rawEnd);
  let end = rawStart && rawEnd ? Number(rawEnd) : size - 1;
  if (!rawStart && rawEnd) {
    start = Math.max(0, size - Number(rawEnd));
    end = size - 1;
  }
  if (!Number.isFinite(start) || !Number.isFinite(end) || start > end || start >= size) return null;
  return { start: Math.max(0, start), end: Math.min(end, size - 1) };
}

/**
 * Express handler that serves `prefix` (for example `/uploads`) out of the file
 * store, with the same cache headers express.static used to send.
 */
export function serveStoredFiles(prefix: string, keyRoot: string, cacheSeconds = 2592000): express.RequestHandler {
  const mount = prefix.replace(/\/+$/, '');
  return (req, res, next) => {
    if (req.method !== 'GET' && req.method !== 'HEAD') return next();
    const rel = decodeURIComponent(req.path.replace(/^\/+/, ''));
    if (!rel || rel.includes('..')) return res.status(404).json({ error: 'Not found' });
    const key = `${keyRoot}/${rel}`;
    const data = readStoredFile(key);
    if (!data) return res.status(404).json({ error: 'Not found' });
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.setHeader('Cache-Control', `public, max-age=${cacheSeconds}`);
    res.type(path.extname(rel) || 'application/octet-stream');
    res.setHeader('Accept-Ranges', 'bytes');
    const range = parseRange(req.headers.range, data.length);
    if (range) {
      res.status(206);
      res.setHeader('Content-Range', `bytes ${range.start}-${range.end}/${data.length}`);
      res.setHeader('Content-Length', String(range.end - range.start + 1));
      if (req.method === 'HEAD') return res.end();
      return res.end(data.subarray(range.start, range.end + 1));
    }
    res.setHeader('Content-Length', String(data.length));
    if (req.method === 'HEAD') return res.end();
    res.end(data);
  };
}

/** True when the runtime has no durable local disk (Cloudflare Workers). */
export const isWorkerRuntime = isWorker;
