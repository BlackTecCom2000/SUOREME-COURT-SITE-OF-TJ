#!/usr/bin/env node
/**
 * Copies the laptop's SQLite database and upload folders into the Cloudflare
 * Worker (a Durable Object). Run it once, against a Worker that has
 * CMS_IMPORT_TOKEN configured.
 *
 *   node scripts/worker-import.mjs --url http://127.0.0.1:8788
 *   node scripts/worker-import.mjs --url https://sud-tj-api-v2.<sub>.workers.dev
 *
 * The token is read from --token, CMS_IMPORT_TOKEN, or .dev.vars (in that
 * order); it is never printed.
 */
import Database from 'better-sqlite3';
import fs from 'node:fs';
import path from 'node:path';
import process from 'node:process';

const args = process.argv.slice(2);
const arg = (name, fallback = '') => {
  const i = args.indexOf(`--${name}`);
  return i >= 0 && args[i + 1] ? args[i + 1] : fallback;
};

const url = arg('url', 'http://127.0.0.1:8788').replace(/\/+$/, '');
const dbFile = arg('db', path.join('data', 'sudtj.sqlite'));
const dataDir = arg('data', 'data');
const onlyTables = arg('tables', '').split(',').filter(Boolean);
const skipFiles = args.includes('--no-files');

function readToken() {
  const fromArg = arg('token');
  if (fromArg) return fromArg;
  if (process.env.CMS_IMPORT_TOKEN) return process.env.CMS_IMPORT_TOKEN;
  try {
    const raw = fs.readFileSync('.dev.vars', 'utf8');
    const m = /^CMS_IMPORT_TOKEN=(.+)$/m.exec(raw);
    if (m) return m[1].trim();
  } catch {}
  throw new Error('No import token: pass --token, set CMS_IMPORT_TOKEN, or create .dev.vars');
}

const token = readToken();
const headers = { 'x-import-token': token };

async function post(pathname, body, contentType = 'application/json') {
  const res = await fetch(`${url}${pathname}`, { method: 'POST', headers: { ...headers, 'content-type': contentType }, body });
  const text = await res.text();
  if (!res.ok) throw new Error(`${pathname} -> ${res.status} ${text.slice(0, 300)}`);
  try {
    return JSON.parse(text);
  } catch {
    return text;
  }
}

const db = new Database(dbFile, { readonly: true });
const master = db
  .prepare("SELECT name, sql FROM sqlite_master WHERE type='table' ORDER BY name")
  .all()
  .filter((t) => !t.name.startsWith('sqlite_'))
  .filter((t) => !/^CREATE VIRTUAL TABLE/i.test(String(t.sql || '')))
  .filter((t) => !/_fts(_|$)/.test(t.name))
  .filter((t) => t.name !== 'stored_files');

const tables = onlyTables.length ? master.filter((t) => onlyTables.includes(t.name)) : master;

function toJsonValue(value, table, column) {
  if (value === null || typeof value === 'string' || typeof value === 'number') return value;
  if (typeof value === 'bigint') return Number(value);
  if (Buffer.isBuffer(value)) throw new Error(`Blob column ${table}.${column} is not supported by the JSON import`);
  return value;
}

const counts = {};
let totalRows = 0;
let totalBytes = 0;

for (const { name } of tables) {
  const columns = db.prepare(`PRAGMA table_info("${name}")`).all().map((c) => c.name);
  if (!columns.length) continue;
  const rows = db.prepare(`SELECT * FROM "${name}"`).all().map((row) => columns.map((c) => toJsonValue(row[c], name, c)));

  if (!rows.length) {
    counts[name] = 0;
    continue;
  }

  // The Worker parses JSON with an 8 MB limit, so batch by size as well as count.
  let batch = [];
  let batchBytes = 0;
  let sent = 0;
  const flush = async () => {
    if (!batch.length) return;
    const result = await post('/api/admin/import/table', JSON.stringify({
      table: name,
      columns,
      rows: batch,
      mode: sent === 0 ? 'replace' : 'append',
    }));
    sent += result.inserted ?? batch.length;
    totalBytes += batchBytes;
    batch = [];
    batchBytes = 0;
  };

  for (const row of rows) {
    const size = JSON.stringify(row).length;
    if (batch.length && (batchBytes + size > 3_000_000 || batch.length >= 400)) await flush();
    batch.push(row);
    batchBytes += size;
  }
  await flush();
  counts[name] = sent;
  totalRows += sent;
  console.log(`  ${name}: ${sent}/${rows.length}`);
}

db.close();

if (!skipFiles) {
  const roots = [
    { dir: path.join(dataDir, 'uploads'), key: 'uploads' },
    { dir: path.join(dataDir, 'library'), key: 'library' },
  ];
  for (const root of roots) {
    if (!fs.existsSync(root.dir)) continue;
    const files = [];
    const walk = (dir) => {
      for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
        const full = path.join(dir, entry.name);
        if (entry.isDirectory()) walk(full);
        else files.push(full);
      }
    };
    walk(root.dir);
    let bytes = 0;
    for (const file of files) {
      const rel = path.relative(root.dir, file).split(path.sep).join('/');
      const body = fs.readFileSync(file);
      await post(`/api/admin/import/file?key=${encodeURIComponent(`${root.key}/${rel}`)}`, body, 'application/octet-stream');
      bytes += body.length;
    }
    console.log(`  ${root.key}: ${files.length} files, ${(bytes / 1024 / 1024).toFixed(1)} MB`);
  }
}

const remote = await (await fetch(`${url}/api/admin/import/counts`, { headers })).json();
const mismatches = [];
for (const [name, local] of Object.entries(counts)) {
  const server = remote?.counts?.[name];
  if (server !== local && !(server > 0 && local === 0)) mismatches.push(`${name}: local ${local} / worker ${server}`);
}

console.log(`\nRows sent: ${totalRows} (${(totalBytes / 1024 / 1024).toFixed(1)} MB)`);
if (mismatches.length) {
  console.log('Count mismatches:');
  for (const line of mismatches) console.log(`  ! ${line}`);
  process.exitCode = 1;
} else {
  console.log('Counts match.');
}
