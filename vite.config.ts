import { defineConfig, type Plugin } from 'vite';
import react from '@vitejs/plugin-react';
import pkg from './package.json';
import { COURT_SITE_IDS } from './src/sites/registry';

/**
 * sitemap.xml is generated from the court registry on every build (and served
 * in dev), so a new court site can never be missing from the sitemap again.
 * The previous hand-written public/sitemap.xml listed only two courts while
 * the registry had grown to dozens.
 */
const courtSitemap = (): Plugin => {
  const STATIC_PATHS = [
    '/', '/about', '/leadership', '/faq', '/contact', '/privacy', '/accessibility',
    '/sitemap', '/library', '/heroes', '/search',
    '/court-info/plenum', '/court-info/structure', '/court-info/collegiums',
    '/court-info/presidium', '/court-info/history', '/court-info/legislation',
    '/court-info/reception',
  ];
  const xml = () => {
    const lastmod = new Date().toISOString().slice(0, 10);
    const urls = [...STATIC_PATHS, ...COURT_SITE_IDS.map((id) => `/courts/${id}`)];
    return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls
      .map((u) => `  <url><loc>https://sud.tj${u}</loc><lastmod>${lastmod}</lastmod></url>`)
      .join('\n')}\n</urlset>\n`;
  };
  return {
    name: 'court-sitemap',
    configureServer(server) {
      server.middlewares.use('/sitemap.xml', (_req, res) => {
        res.setHeader('Content-Type', 'application/xml');
        res.end(xml());
      });
    },
    generateBundle() {
      this.emitFile({ type: 'asset', fileName: 'sitemap.xml', source: xml() });
    },
  };
};

// https://vitejs.dev/config/
export default defineConfig({
  plugins: [react(), courtSitemap()],
  base: '/',
  /* The footer used to hardcode "v2.6.0", so the site advertised a version ten
     releases behind and every bump had to be remembered by hand. Reading it
     from package.json at build time makes the displayed version correct by
     construction, and the release script only has to touch the one file. */
  define: {
    __APP_VERSION__: JSON.stringify(pkg.version),
  },
  server: {
    port: 5173,
    host: true,
    allowedHosts: true,
    // The dev server must not watch build output or runtime data. Running
    // `build:client` while the dev server is up used to crash it with
    // `EBUSY: watch dist/client/.../scales.glb` (a locked .glb during write)
    // and triggered a spurious "page reload dist/client/index.html".
    // Glob strings did not match absolute Windows paths, so this is a
    // predicate on the path separator-agnostic directory name.
    watch: {
      ignored: (path: string) =>
        /(^|[\\/])(dist|data|backups|node_modules|\.git)([\\/]|$)/.test(path),
    },
    proxy: {
      '/api': {
        target: 'http://127.0.0.1:8787',
        changeOrigin: true,
        secure: false,
        ws: true,
      },
      // Media lives in data/uploads and is served by the API server. Without
      // this the dev build showed every uploaded photo as a broken image while
      // production (Cloudflare functions) served it fine.
      '/uploads': {
        target: 'http://127.0.0.1:8787',
        changeOrigin: true,
        secure: false,
      },
    },
  },
  build: {
    sourcemap: false,
    chunkSizeWarningLimit: 1000,
    rollupOptions: {
      output: process.env.npm_lifecycle_event === 'build:server' ? undefined : {
        manualChunks: {
          vendor: ['react', 'react-dom', 'react-router-dom'],
          editor: ['@tiptap/react', '@tiptap/starter-kit'],
        },
      },
    },
  },
});
