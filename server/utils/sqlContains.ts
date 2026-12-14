/**
 * "Column contains text" predicates that work on both runtimes.
 *
 * Local server: better-sqlite3 with a desktop SQLite, LIKE ?.
 * Cloudflare Durable Object: SQLite caps a LIKE pattern at 50 bytes, so a
 * Cyrillic query of more than ~25 letters throws instead of matching. instr()
 * has no pattern limit and gives the same "contains" result; lower() on both
 * sides keeps the old case-insensitive behaviour for ASCII input.
 *
 * The runtime check reads the SQL handle the Worker entry installs on
 * globalThis. A plain env var is not enough: on Cloudflare, secrets reach
 * process.env but ordinary `vars` need not, and a wrong guess here only shows
 * up as a 500 on long queries.
 */
function onWorker(): boolean {
  return typeof (globalThis as { __CF_SQL__?: unknown }).__CF_SQL__ !== 'undefined' || process.env.CF_WORKER === '1';
}

/** SQL: "(col_a ... OR col_b ...)" with one placeholder per column. */
export function containsClause(columns: string[]): string {
  const predicate = onWorker()
    ? (column: string) => `instr(lower(${column}), lower(?)) > 0`
    : (column: string) => `${column} LIKE ?`;
  return `(${columns.map(predicate).join(' OR ')})`;
}

/** Placeholder values matching one containsClause() over `count` columns. */
export function containsValues(count: number, value: string): string[] {
  const needle = onWorker() ? value : `%${value}%`;
  return Array.from({ length: count }, () => needle);
}
