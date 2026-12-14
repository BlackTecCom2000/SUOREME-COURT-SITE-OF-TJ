import type { CSSProperties } from 'react';
import { buildCssVariables } from './cssVars';
import { getPreset } from './presets';

/**
 * CSS variables for a preview that must show the scheme being previewed
 * rather than the admin's own scheme.
 *
 * Values come from the preset through the same projection the live app uses,
 * so a preview cannot invent a colour and a preset edit reaches it. The scope
 * is the preview element: custom properties inherit, so everything inside
 * reads the simulated theme and nothing outside changes.
 *
 * `--accent-gold-text` is the readable twin of the accent for 11-13px type.
 * The projection does not carry it, because it is a static per-scheme pair in
 * the token sheet, so it is derived here without a new literal: the dark
 * scheme keeps the bright accent and the light scheme takes the same
 * 80%-toward-black step as the sheet.
 */
export const previewThemeVars = (scheme: 'dark' | 'light'): CSSProperties => {
  const preset = getPreset(scheme === 'dark' ? 'glass-dark' : 'glass-light');
  const vars = buildCssVariables(preset.config);
  const accent = preset.config.colors.accent;
  vars['--accent-gold-text'] =
    scheme === 'dark' ? accent : `color-mix(in srgb, ${accent} 80%, black)`;
  // Ink on a solid gold fill follows the same split as the token sheet: the
  // bright dark-scheme accent takes the dark field, the light scheme's deep
  // gold takes white. Without it a gold button inside a preview inherits the
  // page ink and can land under AA in the simulated scheme.
  vars['--text-on-gold'] = scheme === 'dark' ? preset.config.colors.background : 'white';
  return vars as CSSProperties;
};
