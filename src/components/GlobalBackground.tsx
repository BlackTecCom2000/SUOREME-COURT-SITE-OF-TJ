import React from 'react';

/**
 * ONE GLOBAL BACKGROUND (public portal, admin, login) — SOLID PLATE.
 *
 * v2.128.9 (user request): no photographs, atmospheric fields, glows or
 * vignettes anywhere behind the content. The layer is a single fixed
 * plate painted with --bg-primary: pure black in dark schemes, pure
 * white in light schemes (tokens in src/index.css + src/theme/presets).
 * Content images (news photos, portraits, slider art) are content, not
 * backdrops, and stay as they are.
 */
export const GlobalBackground: React.FC = () => (
  <div aria-hidden="true" className="global-background z-0" />
);

export default GlobalBackground;
