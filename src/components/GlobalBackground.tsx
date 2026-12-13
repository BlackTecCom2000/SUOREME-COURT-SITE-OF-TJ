import React from 'react';
import { useTheme } from '../context/ThemeContext';
import { useSiteBackground } from '../hooks/useSiteBackground';

/**
 * ONE GLOBAL BACKGROUND (public portal, admin, login) — STATIC.
 *
 * Layer order, bottom to top:
 *   1. photograph    Supreme Court building, full frame (the baked sky stays)
 *   1b. bg field     configurable colour washes and film grain
 *   2. white haze    weak, configurable, keeps the architecture bright
 *   3. gold glow     very subtle top vignette, ties the palette together
 *   4. vignette      edge falloff so content reads at any scroll position
 *
 * The background is deliberately motionless: no WebGL clouds, no scroll
 * parallax and no scroll-velocity grade. It is a fixed plate that never
 * re-renders or transforms while the visitor reads or scrolls. Theme switching
 * swaps the two photographs instantly for the same reason.
 *
 * Glass (`backdrop-filter`) is intentionally absent from this whole stack - it
 * belongs to cards/buttons/modals only, otherwise the page seams and blanks.
 *
 * Mobile behaviour: the layer is sized in `lvh` (see `.global-background` in
 * index.css). A fixed `inset: 0` box resizes when the phone URL bar collapses
 * mid-gesture; the tall viewport unit never changes during a scroll.
 */
export const GlobalBackground: React.FC = () => {
  const { isDark } = useTheme();
  const { imageDay, imageNight } = useSiteBackground();

  const photoStyle: React.CSSProperties = {
    filter:
      'saturate(var(--bg-saturation, 100%)) brightness(var(--bg-brightness, 100%)) contrast(var(--bg-contrast, 100%))',
    objectFit: 'var(--bg-image-fit, cover)' as React.CSSProperties['objectFit'],
    objectPosition: 'var(--bg-image-position, center)',
  };

  return (
    <div aria-hidden="true" className="global-background z-0">
      <div className="global-background__parallax">
        {/* 1 — the building. The photograph is shown whole; without the live
            clouds there is no reason to cut its sky away. */}
        <img
          src={imageDay}
          alt=""
          loading={isDark ? 'lazy' : 'eager'}
          decoding="async"
          draggable={false}
          className={`absolute inset-0 w-full h-full object-cover object-center ${
            !isDark ? 'opacity-100 z-10' : 'opacity-0 z-0'
          }`}
          style={photoStyle}
        />
        <img
          src={imageNight}
          alt=""
          loading={isDark ? 'eager' : 'lazy'}
          decoding="async"
          draggable={false}
          className={`absolute inset-0 w-full h-full object-cover object-center ${
            isDark ? 'opacity-100 z-10' : 'opacity-0 z-0'
          }`}
          style={photoStyle}
          onLoad={(e) => {
            // The night plate is underexposed by design. Without a lift the
            // building sank into the dark theme, so nudge the midtones once it
            // has decoded - a no-op while the editor's own brightness token
            // is doing the work.
            const el = e.currentTarget;
            const v = getComputedStyle(el).getPropertyValue('--bg-brightness').trim();
            if (v === '100%' || v === '') el.style.filter = 'brightness(1.12)';
          }}
        />
      </div>

      {/* 1c — atmospheric field: sits above the photograph and below the content
          so every frosted surface has light and colour to refract. */}
      <div className="bg-field" aria-hidden="true" />

      {/* 2 — Atmospheric White Overlay: configurable but capped by
          .bg-atmosphere-haze, so a high CMS value cannot turn the glass
          into milk. Building and sky stay visible. */}
      <div className="absolute inset-0 pointer-events-none bg-atmosphere-haze" />
      {/* 3 — gold glow ties the sky to the court palette */}
      <div
        className={`absolute inset-0 pointer-events-none ${isDark ? 'opacity-25' : 'opacity-10'}`}
        style={{
          background: isDark
            ? 'radial-gradient(ellipse at 50% 0%, rgba(223,190,126,0.10) 0%, transparent 58%)'
            : 'radial-gradient(ellipse at 50% 0%, rgba(184,138,36,0.05) 0%, transparent 62%)',
        }}
      />
      {/* 4 — vignette so foreground content always reads */}
      <div
        className="absolute inset-0 pointer-events-none opacity-10"
        style={{ background: 'radial-gradient(ellipse at center, transparent 70%, rgba(0,0,0,0.08) 100%)' }}
      />
    </div>
  );
};

export default GlobalBackground;
