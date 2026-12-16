/** @type {import('tailwindcss').Config} */

// Design tokens live in src/styles/tokens.css. This config only re-exposes them
// to Tailwind so `font-display`, `text-2xs`, `ink-700`, `gold-500` etc. resolve to
// the same custom properties the CSS uses — there is no second palette here.
// Theme roles are authored once in CSS (`--bg-primary`, `--accent-gold`, …),
// including a few with an intrinsic alpha (cards at 88%, borders at 12%).
// Re-exposing them as plain `var()` values made every opacity modifier
// silently disappear: `bg-theme-gold/15` and `border-theme-border/30` generated
// no rule at all. `color-mix` against transparent scales the authored alpha
// instead of replacing it, so both the bare role and a modified one stay
// meaningful and there is still exactly one source of colour.
const role = (token) =>
  `color-mix(in srgb, var(${token}) calc(<alpha-value> * 100%), transparent)`;

export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  darkMode: ['class', '[data-theme="dark"]'],
  theme: {
    extend: {
      fontFamily: {
        // Inter for UI/body (full Cyrillic), Cormorant for display headings,
        // a real monospace for case numbers and citations.
        sans: ['var(--font-sans)'],
        display: ['var(--font-display)'],
        // Deliberately NOT the display face: `font-serif` is used on 12-13px
        // card titles where Cormorant's hairline strokes are illegible.
        serif: ['var(--font-serif)'],
        mono: ['var(--font-mono)'],
      },
      fontSize: {
        '2xs': ['var(--text-2xs)', { lineHeight: '1.5' }],
        xs: ['var(--text-xs)', { lineHeight: '1.5' }],
        sm: ['var(--text-sm)', { lineHeight: '1.55' }],
        base: ['var(--text-base)', { lineHeight: 'var(--leading-body)' }],
        md: ['var(--text-md)', { lineHeight: '1.55' }],
        lg: ['var(--text-lg)', { lineHeight: '1.5' }],
        xl: ['var(--text-xl)', { lineHeight: '1.5' }],
        '2xl': ['var(--text-2xl)', { lineHeight: 'var(--leading-heading)' }],
        // Display step: a 26-34px heading set at 1.2 collided on three-line
        // Cyrillic titles, so the 3xl step reads the display leading too.
        '3xl': ['var(--text-3xl)', { lineHeight: 'var(--leading-display)' }],
        '4xl': ['var(--text-4xl)', { lineHeight: 'var(--leading-display)' }],
        '5xl': ['var(--text-5xl)', { lineHeight: 'var(--leading-display)' }],
        '6xl': ['var(--text-6xl)', { lineHeight: 'var(--leading-display)' }],
      },
      // v2.109.0: two body values only — 1.55 running text, 1.5 compact UI —
      // plus the heading (1.2) and display (1.12) steps. Tailwind's stock
      // 1.25/1.375/1.625/1.7 are replaced so `leading-*` cannot drift.
      lineHeight: {
        none: '1',
        tight: 'var(--leading-heading)',
        snug: '1.5',
        normal: 'var(--leading-body)',
        relaxed: 'var(--leading-body)',
        loose: 'var(--leading-body)',
      },
      letterSpacing: {
        display: 'var(--tracking-display)',
        tight: 'var(--tracking-tight)',
        label: 'var(--tracking-label)',
      },
      maxWidth: {
        prose: 'var(--measure-prose)',
        sm: 'var(--container-md)',
        md: 'var(--container-md)',
        lg: 'var(--container-lg)',
        xl: 'var(--container-xl)',
        '2xl': 'var(--container-2xl)',
      },
      // Three spacing levels, mirroring src/styles/tokens.css. Using
      // `p-inside-3` instead of `p-3` documents intent: this is padding
      // inside a component, not an arbitrary gap.
      spacing: {
        inside: {
          1: 'var(--space-inside-1)',
          2: 'var(--space-inside-2)',
          3: 'var(--space-inside-3)',
          4: 'var(--space-inside-4)',
        },
        between: {
          1: 'var(--space-between-1)',
          2: 'var(--space-between-2)',
          3: 'var(--space-between-3)',
        },
        section: {
          1: 'var(--space-section-1)',
          2: 'var(--space-section-2)',
          3: 'var(--space-section-3)',
        },
      },
      colors: {
        // Theme roles -> semantic CSS variables (set per light/dark/a11y theme)
        theme: {
          bg: role('--bg-primary'),
          bgSec: role('--bg-secondary'),
          solid: role('--surface-solid'),
          surface: role('--surface-card'),
          surfaceHover: role('--surface-card-hover'),
          text: role('--text-primary'),
          textSec: role('--text-secondary'),
          textMuted: role('--text-muted'),
          border: role('--border-primary'),
          borderHover: role('--border-hover'),
          gold: role('--accent-gold'),
          goldDark: role('--accent-gold-dark'),
          goldText: role('--accent-gold-text'),
          onGold: role('--text-on-gold'),
          digital: role('--accent-digital'),
        },
        // Four status meanings, one palette (v2.102.0). The values are the
        // rgb triplets in src/styles/tokens.css / index.css; `<alpha-value>`
        // keeps `bg-status-danger/15` and `border-status-success/30` working.
        // Use these instead of emerald/amber/rose/sky/indigo/purple in any
        // place that reports a state.
        status: {
          success: 'rgb(var(--status-success-rgb) / <alpha-value>)',
          warning: 'rgb(var(--status-warning-rgb) / <alpha-value>)',
          danger: 'rgb(var(--status-danger-rgb) / <alpha-value>)',
          info: 'rgb(var(--status-info-rgb) / <alpha-value>)',
        },
        // Court gold ramp
        gold: {
          100: 'var(--gold-100)',
          200: 'var(--gold-200)',
          300: 'var(--gold-300)',
          400: 'var(--gold-400)',
          500: 'var(--gold-500)',
          600: 'var(--gold-600)',
          700: 'var(--gold-700)',
          800: 'var(--gold-800)',
          900: 'var(--gold-900)',
        },
        // Cool ink ramp, matched to the live sky
        ink: {
          50: 'var(--ink-50)',
          100: 'var(--ink-100)',
          200: 'var(--ink-200)',
          300: 'var(--ink-300)',
          400: 'var(--ink-400)',
          500: 'var(--ink-500)',
          600: 'var(--ink-600)',
          700: 'var(--ink-700)',
          800: 'var(--ink-800)',
          900: 'var(--ink-900)',
          950: 'var(--ink-950)',
        },
        // Sky accent, matches the CloudSky background
        sky: {
          300: 'var(--sky-300)',
          400: 'var(--sky-400)',
          500: 'var(--sky-500)',
          600: 'var(--sky-600)',
          700: 'var(--sky-700)',
        },
      },
      boxShadow: {
        'theme-glow': 'var(--glow-gold)',
        'theme-card': 'var(--card-shadow)',
      },
      // Three radius steps, mirrored from src/styles/tokens.css. Tailwind's
      // default ladder (2/6/8/12/16/24) exposed five values; every key now
      // resolves to 12, 16 or 24 so a card, a panel and a chip group read as
      // one material instead of three near-misses.
      borderRadius: {
        none: '0',
        sm: 'var(--radius-sm)',
        DEFAULT: 'var(--radius-md)',
        md: 'var(--radius-md)',
        lg: 'var(--radius-lg)',
        xl: 'var(--radius-lg)',
        '2xl': 'var(--radius-xl)',
        '3xl': 'var(--radius-xl)',
        full: 'var(--radius-full)',
        glass: 'var(--glass-radius-card)',
      },
      transitionTimingFunction: {
        out: 'cubic-bezier(0.22, 1, 0.36, 1)',
      },
      keyframes: {
        'fade-in-up': {
          '0%': { opacity: '0', transform: 'translateY(2rem)', filter: 'blur(10px)' },
          '100%': { opacity: '1', transform: 'translateY(0)', filter: 'blur(0px)' },
        },
        'blur-out-up': {
          '0%': { opacity: '0', transform: 'translateY(1.5rem)', filter: 'blur(10px)' },
          '100%': { opacity: '1', transform: 'translateY(0)', filter: 'blur(0px)' },
        },
        'rise-in': {
          '0%': { opacity: '0', transform: 'translateY(12px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
      },
      animation: {
        'fade-in-up': 'fade-in-up 0.7s cubic-bezier(0.16, 1, 0.3, 1) forwards',
        'blur-out-up': 'blur-out-up 0.6s cubic-bezier(0.22, 1, 0.36, 1) both',
        // Legacy class still used across the admin (and a few public hubs):
        // map it onto the site's entrance motion instead of leaving it dead.
        'fadeIn': 'blur-out-up 0.6s cubic-bezier(0.22, 1, 0.36, 1) both',
        'rise-in': 'rise-in 0.45s cubic-bezier(0.22, 1, 0.36, 1) both',
      },
    },
  },
  plugins: [],
};
