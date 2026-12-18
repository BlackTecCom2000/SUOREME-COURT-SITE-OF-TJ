import React from 'react';
import { useTheme } from '../context/ThemeContext';

/**
 * ONE GLOBAL BACKGROUND (public portal, admin, login) — SOLID WARM PLATE.
 *
 * v2.129.2 (user request: bring the gold back): no photographs and no
 * animated layers, but the field itself is warm — solid --bg-primary
 * (warm black in dark schemes, warm ivory in light ones; tokens live in
 * src/index.css) with one static gold glow from the top edge, the
 * institutional gold of the portal.
 * Content images (news photos, portraits, slider art) are content,
 * not backdrops, and stay as they are.
 */
export const GlobalBackground: React.FC = () => {
  const { isDark } = useTheme();
  return (
    <div aria-hidden="true" className="global-background z-0">
      <div
        className="absolute inset-0 pointer-events-none"
        style={{
          background: isDark
            ? 'radial-gradient(ellipse 80% 45% at 50% 0%, rgba(223,190,126,0.16) 0%, transparent 62%)'
            : 'radial-gradient(ellipse 80% 45% at 50% 0%, rgba(184,138,36,0.13) 0%, transparent 62%)',
        }}
      />
      <div
        className="absolute inset-0 pointer-events-none"
        style={{
          background: isDark
            ? 'linear-gradient(180deg, rgba(223,190,126,0.05) 0%, transparent 32%)'
            : 'linear-gradient(180deg, rgba(184,138,36,0.05) 0%, transparent 32%)',
        }}
      />
    </div>
  );
};

export default GlobalBackground;
