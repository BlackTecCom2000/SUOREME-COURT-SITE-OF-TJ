// Regional accent colors for the judicial map (single source of truth).
// Hue matches `colorHex` in src/data/sudTjData.ts; the map canvas is darker
// than a card, so each hue is lifted one step here. v2.103.0: the capital
// moved from purple to the institutional blue the reference court sites use.
export const REGION_ACCENT: Record<string, string> = {
  gbao: '#16BFFF',
  khatlon: '#20E6B5',
  sugd: '#E6B84A',
  dushanbe_rrp: '#3B82F6',
};

export const regionAccent = (regionId: string, fallback = '#E8C76A'): string =>
  REGION_ACCENT[regionId] || fallback;
