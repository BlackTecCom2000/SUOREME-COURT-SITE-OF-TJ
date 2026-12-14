/**
 * One-off data import endpoints for the Cloudflare runtime.
 *
 * Moving the site from the laptop to a Durable Object means copying the existing
 * SQLite database and the uploaded files into the object's storage. Both routes
 * only exist when CMS_IMPORT_TOKEN is configured, and every request must carry
 * that token, so they cannot be used by anyone else.
 *
 *   POST /api/admin/import/table   { table, columns, rows, mode }
 *   POST /api/admin/import/file?key=uploads/2026-11/photo.jpg   (raw body)
 *   GET  /api/admin/import/counts
 */
import express from 'express';
import { saveStoredFile } from '../fileStore';

type Db = {
  prepare(sql: string): { all(...p: unknown[]): any[]; get(...p: unknown[]): any; run(...p: unknown[]): any };
  exec(sql: string): unknown;
};

const IDENT = /^[A-Za-z0-9_]+$/;

export function createImportRouter(db: Db): express.Router {
  const router = express.Router();

  const guard: express.RequestHandler = (req, res, next) => {
    const expected = process.env.CMS_IMPORT_TOKEN;
    if (!expected) return res.status(503).json({ error: 'Import is disabled' });
    if (req.get('x-import-token') !== expected) return res.status(403).json({ error: 'Forbidden' });
    next();
  };

  router.post('/table', guard, (req, res) => {
    const body = req.body || {};
    const table = String(body.table || '');
    const columns: string[] = Array.isArray(body.columns) ? body.columns.map(String) : [];
    const rows: unknown[][] = Array.isArray(body.rows) ? body.rows : [];
    const mode = body.mode === 'append' ? 'append' : 'replace';

    if (!IDENT.test(table) || !columns.length || columns.some((c) => !IDENT.test(c))) {
      return res.status(400).json({ error: 'Bad table or columns' });
    }
    if (!rows.length) return res.json({ table, inserted: 0 });

    try {
      if (mode === 'replace') db.prepare(`DELETE FROM "${table}"`).run();
      const sql = `INSERT OR REPLACE INTO "${table}" (${columns.map((c) => `"${c}"`).join(',')}) VALUES (${columns.map(() => '?').join(',')})`;
      const insert = db.prepare(sql);
      let inserted = 0;
      for (const row of rows) {
        if (!Array.isArray(row) || row.length !== columns.length) {
          return res.status(400).json({ error: `Row width does not match columns at ${inserted}` });
        }
        insert.run(...row);
        inserted += 1;
      }
      return res.json({ table, inserted });
    } catch (e: any) {
      return res.status(500).json({ error: 'Import failed', table, details: String(e?.message || e).slice(0, 300) });
    }
  });

  router.post('/file', guard, express.raw({ type: '*/*', limit: '110mb' }), (req, res) => {
    const key = String(req.query.key || '');
    if (!/^(uploads|library)\/[A-Za-z0-9._\/-]+$/.test(key) || key.includes('..')) {
      return res.status(400).json({ error: 'Bad key' });
    }
    const body = req.body;
    if (!Buffer.isBuffer(body) || !body.length) return res.status(400).json({ error: 'Empty body' });
    try {
      saveStoredFile(key, body);
      return res.json({ key, bytes: body.length });
    } catch (e: any) {
      return res.status(500).json({ error: 'Store failed', details: String(e?.message || e).slice(0, 300) });
    }
  });

  // FTS5 shadow tables are skipped by the row import, so the index is rebuilt
  // from knowledge_chunks once the rows are in place.
  router.post('/rebuild-fts', guard, (_req, res) => {
    try {
      db.exec("INSERT INTO knowledge_chunks_fts(knowledge_chunks_fts) VALUES('rebuild')");
      return res.json({ ok: true });
    } catch (e: any) {
      return res.status(500).json({ ok: false, details: String(e?.message || e).slice(0, 300) });
    }
  });

  router.get('/counts', guard, (_req, res) => {
    const tables = db
      .prepare("SELECT name FROM sqlite_master WHERE type='table' AND name NOT LIKE 'sqlite_%' ORDER BY name")
      .all()
      .map((r: any) => String(r.name));
    const counts: Record<string, number> = {};
    for (const t of tables) {
      try {
        counts[t] = Number((db.prepare(`SELECT count(*) AS c FROM "${t}"`).get() as any)?.c ?? 0);
      } catch {
        counts[t] = -1;
      }
    }
    res.json({ counts });
  });

  return router;
}
