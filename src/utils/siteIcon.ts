// Self-hosted favicons for the useful-sites links (audit P2).
// The footer and the admin list used to load icons from google.com/s2, which
// sent every visitor to a third party and forced https://www.google.com into
// img-src. The icons now ship in public/site-icons; a host without a bundled
// icon (e.g. parlament.tj, which only served the favicon service's generic
// globe) keeps the caller's monogram fallback and no external request is made.
const SITE_ICON_HOSTS = new Set([
  'president.tj',
  'majmilli.tj',
  'constcourt.tj',
  'mmih.tj',
  'khovar.tj',
  'jumhuriyat.tj',
]);

export function siteIconUrl(rawUrl: string): string | null {
  let host = '';
  try {
    host = new URL(rawUrl).hostname.replace(/^www\./, '').toLowerCase();
  } catch {
    return null;
  }
  return SITE_ICON_HOSTS.has(host) ? `/site-icons/${host}.png` : null;
}
