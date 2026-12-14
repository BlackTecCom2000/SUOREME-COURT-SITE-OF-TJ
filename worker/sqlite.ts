/**
 * better-sqlite3-compatible facade over the Durable Object SQLite storage API.
 *
 * The Express API (server/index.ts) is written against better-sqlite3, which is
 * a native module and cannot run on Workers. The Durable Object storage API is
 * synchronous and SQLite-backed, so the same SQL works unchanged; only the
 * statement/transaction surface has to be adapted:
 *
 *   better-sqlite3                      Durable Object storage.sql
 *   db.prepare(sql).all(...)            exec(sql, ...).toArray()
 *   db.prepare(sql).get(...)            first row or undefined
 *   db.prepare(sql).run(...)            { changes, lastInsertRowid }
 *   db.exec(sql)                        exec(sql) (multi-statement supported)
 *   db.transaction(fn)                  fn (each exec is already atomic)
 *
 * Positional `?` bindings only, which is what the API uses. Named parameters,
 * BEGIN/COMMIT and WAL are not available inside a Durable Object; the calls are
 * accepted and ignored so the server code stays identical on both runtimes.
 */

type SqlBinding = string | number | null | ArrayBuffer;

export interface SqlStorageLike {
  exec(query: string, ...bindings: SqlBinding[]): {
    toArray(): Record<string, unknown>[];
    one(): Record<string, unknown>;
  };
}

let handle: SqlStorageLike | null = null;

export function setSqlHandle(sql: SqlStorageLike): void {
  handle = sql;
}

function sql(): SqlStorageLike {
  if (!handle) throw new Error('[sqlite-shim] SQL handle is not attached');
  return handle;
}

/** better-sqlite3 rejects booleans/undefined; SQLite bindings need primitives. */
function normalize(value: unknown): SqlBinding {
  if (value === undefined || value === null) return null;
  if (typeof value === 'boolean') return value ? 1 : 0;
  if (value instanceof Uint8Array) {
    return value.buffer.slice(value.byteOffset, value.byteOffset + value.byteLength) as ArrayBuffer;
  }
  if (value instanceof Date) return value.toISOString();
  if (typeof value === 'object') return JSON.stringify(value);
  return value as SqlBinding;
}

export interface RunResult {
  changes: number;
  lastInsertRowid: number;
}

class Statement {
  constructor(private readonly text: string) {}

  all(...params: unknown[]): Record<string, unknown>[] {
    return sql().exec(this.text, ...params.map(normalize)).toArray();
  }

  get(...params: unknown[]): Record<string, unknown> | undefined {
    const rows = this.all(...params);
    return rows.length ? rows[0] : undefined;
  }

  run(...params: unknown[]): RunResult {
    sql().exec(this.text, ...params.map(normalize));
    // exec() reports rowsWritten for index bookkeeping as well, so ask SQLite
    // itself for the number of rows the statement actually changed.
    const changes = Number(sql().exec('SELECT changes() AS c').one().c ?? 0);
    const lastInsertRowid = Number(sql().exec('SELECT last_insert_rowid() AS id').one().id ?? 0);
    return { changes, lastInsertRowid };
  }

  /** Not used by the API, kept so an accidental call fails loudly. */
  pluck(): never {
    throw new Error('[sqlite-shim] .pluck() is not supported');
  }

  raw(): never {
    throw new Error('[sqlite-shim] .raw() is not supported');
  }

  iterate(): never {
    throw new Error('[sqlite-shim] .iterate() is not supported');
  }
}

export default class Database {
  constructor(_filename?: string, _options?: unknown) {
    // The database lives in the Durable Object, not in a file.
  }

  prepare(text: string): Statement {
    return new Statement(text);
  }

  exec(text: string): this {
    sql().exec(text);
    return this;
  }

  pragma(statement: string): unknown[] {
    // journal_mode/foreign_keys are managed by the Durable Object storage.
    if (/^\s*(journal_mode|foreign_keys|synchronous|busy_timeout|wal_checkpoint)/i.test(statement)) return [];
    try {
      return sql().exec(`PRAGMA ${statement}`).toArray();
    } catch {
      return [];
    }
  }

  transaction<T extends (...args: any[]) => any>(fn: T): (...args: Parameters<T>) => ReturnType<T> {
    // Every exec() inside a Durable Object is atomic already.
    return (...args: Parameters<T>) => fn(...args) as ReturnType<T>;
  }

  close(): void {}

  get open(): boolean {
    return true;
  }
}
