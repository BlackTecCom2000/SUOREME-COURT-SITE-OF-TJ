/**
 * Cloudflare Worker entry: runs the existing Express API inside a Durable
 * Object, backed by the object's SQLite storage.
 *
 * Why a Durable Object instead of a plain Worker:
 *   - the API is written against better-sqlite3, which is synchronous; Durable
 *     Object SQL storage is the only synchronous SQLite on Workers;
 *   - a single object also gives one consistent database (the site has one).
 *
 * The Express app is imported *after* the SQL handle is attached, because it
 * creates tables and seeds rows while the module loads.
 */
import { DurableObject } from 'cloudflare:workers';
import { createServer } from 'node:http';
import { handleAsNodeRequest } from 'cloudflare:node';
import { setSqlHandle } from './sqlite';

type Env = { API: DurableObjectNamespace };

const INSTANCE = 'sudtj-api';

export class SudApi extends DurableObject {
  private port = 0;
  private ready: Promise<void>;

  constructor(ctx: DurableObjectState, env: Env) {
    super(ctx, env);
    const sql = (ctx.storage as any).sql;
    setSqlHandle(sql);
    (globalThis as any).__CF_SQL__ = sql;
    this.ready = this.start();
  }

  private async start(): Promise<void> {
    const { app } = await import('../server/index');
    const server = createServer(app as any);
    // Port 0: a fixed port collides when the object is re-instantiated on a
    // runtime that already has the previous listener bound.
    await new Promise<void>((resolve) => server.listen(0, '127.0.0.1', resolve));
    this.port = (server.address() as any).port;
  }

  async fetch(request: Request): Promise<Response> {
    await this.ready;
    return handleAsNodeRequest(this.port, request);
  }

  /** Called by the Cron Trigger; mirrors the local setInterval scheduler. */
  async runScheduled(): Promise<void> {
    await this.ready;
    const { runScheduler } = await import('../server/index');
    runScheduler();
  }
}

export default {
  async fetch(request: Request, env: Env): Promise<Response> {
    const stub = env.API.get(env.API.idFromName(INSTANCE));
    return stub.fetch(request);
  },

  async scheduled(_event: ScheduledController, env: Env, _ctx: ExecutionContext): Promise<void> {
    await env.API.get(env.API.idFromName(INSTANCE)).runScheduled();
  },
};
