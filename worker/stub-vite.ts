/**
 * Bundle-time stub for `vite`.
 *
 * server/index.ts imports Vite dynamically for the local dev SSR pipeline. That
 * branch never runs inside the Worker (Cloudflare Pages serves the SPA shell),
 * but a bundler still has to resolve the import and would otherwise pull all of
 * Vite - and its optional native dependencies - into the Worker bundle.
 */
const unavailable = (): never => {
  throw new Error('vite is not available in the Worker runtime');
};

export const createServer = unavailable;
export default { createServer: unavailable };
