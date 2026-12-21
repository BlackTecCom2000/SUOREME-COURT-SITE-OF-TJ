import React from 'react';
import { useTheme } from '../context/ThemeContext';

/**
 * ONE GLOBAL BACKGROUND (public portal, admin, login).
 *
 * Was a solid warm plate with a single gold glow. Glassmorphism (user
 * request, glassmorphism skill): frosted surfaces only read as glass when
 * there is light behind them to scatter, so the plate now carries a static
 * luminous field — warm gold, amber and a cool institutional cyan bloom.
 * No photographs, no animated layers, no blend modes: the orbs are plain
 * radial gradients painted once behind the content. Cards stay dark/light
 * enough for AA text contrast (the fills sit over this at ~60% opacity).
 */
export const GlobalBackground: React.FC = () => {
  const { isDark } = useTheme();
  const field = isDark
    ? [
        'radial-gradient(ellipse 78% 48% at 50% -6%, rgba(223,190,126,0.24) 0%, rgba(223,190,126,0.06) 44%, transparent 72%)',
        'radial-gradient(circle at 6% 30%, rgba(212,152,52,0.26) 0%, rgba(212,152,52,0.08) 34%, transparent 62%)',
        'radial-gradient(circle at 95% 42%, rgba(36,146,188,0.24) 0%, rgba(36,146,188,0.07) 32%, transparent 60%)',
        'radial-gradient(circle at 20% 95%, rgba(150,90,34,0.24) 0%, transparent 58%)',
        'radial-gradient(circle at 84% 88%, rgba(200,150,56,0.16) 0%, transparent 55%)',
      ]
    : [
        'radial-gradient(ellipse 78% 48% at 50% -6%, rgba(196,148,52,0.26) 0%, rgba(196,148,52,0.07) 44%, transparent 72%)',
        'radial-gradient(circle at 6% 30%, rgba(226,166,92,0.26) 0%, rgba(226,166,92,0.09) 34%, transparent 62%)',
        'radial-gradient(circle at 95% 42%, rgba(3,105,161,0.16) 0%, rgba(3,105,161,0.05) 32%, transparent 60%)',
        'radial-gradient(circle at 20% 95%, rgba(214,164,84,0.20) 0%, transparent 58%)',
        'radial-gradient(circle at 84% 88%, rgba(80,150,150,0.12) 0%, transparent 55%)',
      ];
  return (
    <div aria-hidden="true" className="global-background z-0">
      <div
        className="absolute inset-0 pointer-events-none"
        style={{ background: field.join(', ') }}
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
