import React, { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import { useLocation } from 'react-router-dom';
import { lockBodyScroll } from '../lib/scrollLock';

/**
 * Intro emblem loop (SVG, no media files): the judge's gavel disassembles,
 * its parts fly together as the scales of justice, those disassemble into
 * Themis, and the cycle repeats — until the overlay dissolves into the
 * already-rendered site over the final seconds. The part keyframes live in
 * index.css (.gj-gavel-part / .gj-scales-part / .gj-themis-part, 12s cycle).
 *
 * The static first-paint copy in index.html carries the same markup (gavel
 * assembled, animation already running from CSS) and is removed in a layout
 * effect before React's first paint, so there is never a visible swap.
 *
 * Rules:
 *  - home page only, exactly once per page load; reduced-motion / admin /
 *    leaving home closes it immediately without playing anything;
 *  - hard deadlines (fade at 9s, close at 11s) so nobody is trapped;
 *  - Skip button and Escape close it; body scroll is locked while up.
 */

const INTRO_TOTAL_MS = 11000;
/** Duration of the closing fade that reveals the site again. */
const CLOSE_MS = 650;

/* One intro per page load, even if React mounts the component twice. */
let introStarted = false;

type Phase = 'opening' | 'playing' | 'closing' | 'hidden';

export const IntroSplash: React.FC = () => {
  const location = useLocation();
  /* Deterministic on the server AND on the client's first render. Client-only
     gates must never influence this value during render. */
  const [phase, setPhase] = useState<Phase>('opening');
  const dialogRef = useRef<HTMLDivElement | null>(null);
  const overlayRef = useRef<HTMLDivElement | null>(null);
  const progressBarRef = useRef<HTMLDivElement | null>(null);
  const timerRef = useRef<number | null>(null);

  const close = useCallback(() => {
    const overlay = overlayRef.current;
    if (overlay) {
      overlay.style.transition = 'opacity 600ms ease';
      overlay.style.opacity = '0';
    }
    setPhase((current) => (current === 'closing' || current === 'hidden' ? current : 'closing'));
  }, []);

  /* Static-first-paint handoff: on static hosting (Cloudflare Pages) the
     identical emblem lives in index.html so it paints immediately. Remove
     it in the layout phase, before React's first paint — the visitor sees
     one continuous animation, never two. On Express SSR it is already
     hidden by the :has() rule in index.html. */
  useLayoutEffect(() => {
    document.getElementById('intro-static')?.remove();
  }, []);

  // 1. Client gates — effects run only after hydration.
  useEffect(() => {
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
    const onMotionChange = (event: MediaQueryListEvent) => {
      if (event.matches) close();
    };
    reducedMotion.addEventListener('change', onMotionChange);

    if (!introStarted) {
      // The intro belongs to the home page only. SPA route changes never
      // remount this component, and other routes must never start it.
      const isHome = window.location.pathname === '/' || window.location.pathname === '';
      const isAdmin = window.location.pathname.startsWith('/admin');

      if (!isHome || isAdmin || reducedMotion.matches) {
        close();
      } else {
        introStarted = true;
        setPhase('playing'); // same visual state: no DOM/class change
      }
    }

    return () => reducedMotion.removeEventListener('change', onMotionChange);
  }, [close]);

  // 1b. Leaving home while the intro is running: stop it, never replay it.
  useEffect(() => {
    if (location.pathname !== '/' && location.pathname !== '') close();
  }, [location.pathname, close]);

  // 2. While the intro is up: lock page scroll, drive the progress bar and
  //    the final dissolve into the site, arm keyboard support.
  useEffect(() => {
    if (phase === 'hidden' || phase === 'closing') return;

    const releaseScrollLock = lockBodyScroll();
    const startedAt = performance.now();
    let raf = 0;

    const tick = (now: number) => {
      const elapsed = now - startedAt;
      if (progressBarRef.current) {
        const pct = Math.min(100, (elapsed / INTRO_TOTAL_MS) * 100);
        progressBarRef.current.style.width = `${pct}%`;
      }
      // Seamless ending: from the last ~2s the overlay dissolves into the
      // already-rendered site underneath, so there is no visible moment
      // where "the intro ended" (the CSS loop keeps running behind it).
      const remaining = INTRO_TOTAL_MS - elapsed;
      if (remaining < 2100 && overlayRef.current && overlayRef.current.style.opacity !== '0') {
        overlayRef.current.style.transition = 'opacity 2000ms ease';
        overlayRef.current.style.opacity = '0';
      }
      if (elapsed < INTRO_TOTAL_MS) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);

    timerRef.current = window.setTimeout(close, INTRO_TOTAL_MS);

    dialogRef.current?.focus();

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') close();
    };
    window.addEventListener('keydown', onKeyDown);

    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('keydown', onKeyDown);
      if (timerRef.current) {
        window.clearTimeout(timerRef.current);
        timerRef.current = null;
      }
      releaseScrollLock();
    };
  }, [phase, close]);

  // 3. After the closing fade the dialog leaves the tree for good.
  useEffect(() => {
    if (phase !== 'closing') return;
    const id = window.setTimeout(() => setPhase('hidden'), CLOSE_MS);
    return () => window.clearTimeout(id);
  }, [phase]);

  if (phase === 'hidden') return null;

  const isOpen = phase === 'opening' || phase === 'playing';

  return (
    <div
      ref={overlayRef}
      className={`fixed inset-0 z-[100] overflow-hidden bg-[#04070d] transition-opacity duration-500 ease-out motion-reduce:transition-none ${
        isOpen ? 'opacity-100' : 'opacity-0'
      }`}
      aria-hidden={!isOpen}
    >
      <div
        ref={dialogRef}
        role="dialog"
        aria-modal="true"
        aria-label="Вступительная заставка Верховного суда"
        tabIndex={-1}
        data-intro-splash={isOpen ? 'playing' : 'closing'}
        className="absolute inset-0 outline-none"
      >
        {/* Endless emblem loop: gavel -> scales -> Themis -> gavel.
            A soft radial glow sits behind the figure so it reads as part of
            the page background rather than a framed picture. */}
        <div
          className="pointer-events-none absolute left-1/2 top-1/2 h-[70vmin] w-[70vmin] -translate-x-1/2 -translate-y-1/2 rounded-full"
          style={{
            background:
              'radial-gradient(closest-side, rgba(201,162,39,0.16) 0%, rgba(201,162,39,0.05) 55%, transparent 100%)',
          }}
          aria-hidden="true"
        />
        <svg
          viewBox="0 0 600 600"
          className="absolute left-1/2 top-1/2 h-[86vmin] w-[86vmin] max-h-[640px] max-w-[640px] -translate-x-1/2 -translate-y-1/2 overflow-visible"
          role="img"
          aria-label="Молоток судьи превращается в весы правосудия и Фемиду"
        >
          <defs>
            <linearGradient id="gj-gold" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#F0D488" />
              <stop offset="55%" stopColor="#C9A227" />
              <stop offset="100%" stopColor="#8A6D1F" />
            </linearGradient>
            <linearGradient id="gj-cream" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#F7EBCE" />
              <stop offset="100%" stopColor="#D9BE7A" />
            </linearGradient>
          </defs>

          {/* ---- Gavel ---- */}
          <g>
            <g transform="rotate(-32 360 210)">
              <rect
                className="gj-gavel-part"
                style={{ ['--sx' as string]: '90px', ['--sy' as string]: '-120px', ['--sr' as string]: '38deg' }}
                x="272" y="178" width="176" height="64" rx="22" fill="url(#gj-gold)"
              />
            </g>
            <g transform="rotate(-32 360 210)">
              <rect
                className="gj-gavel-part"
                style={{ ['--sx' as string]: '-70px', ['--sy' as string]: '110px', ['--sr' as string]: '-46deg' }}
                x="346" y="210" width="26" height="210" rx="13" fill="#7A5C1E"
              />
            </g>
            <ellipse
              className="gj-gavel-part"
              style={{ ['--sx' as string]: '-40px', ['--sy' as string]: '130px', ['--sr' as string]: '-18deg' }}
              cx="300" cy="452" rx="112" ry="21" fill="url(#gj-cream)"
            />
            <rect
              className="gj-gavel-part"
              style={{ ['--sx' as string]: '30px', ['--sy' as string]: '150px', ['--sr' as string]: '14deg' }}
              x="214" y="462" width="172" height="24" rx="9" fill="url(#gj-gold)"
            />
          </g>

          {/* ---- Scales of justice ---- */}
          <g>
            <circle
              className="gj-scales-part"
              style={{ ['--sx' as string]: '0px', ['--sy' as string]: '-140px', ['--sr' as string]: '30deg' }}
              cx="300" cy="126" r="14" fill="url(#gj-gold)"
            />
            <rect
              className="gj-scales-part"
              style={{ ['--sx' as string]: '-30px', ['--sy' as string]: '60px', ['--sr' as string]: '-12deg' }}
              x="291" y="138" width="18" height="312" rx="8" fill="url(#gj-gold)"
            />
            <rect
              className="gj-scales-part"
              style={{ ['--sx' as string]: '0px', ['--sy' as string]: '-90px', ['--sr' as string]: '8deg' }}
              x="138" y="166" width="324" height="13" rx="6.5" fill="url(#gj-gold)"
            />
            <g
              className="gj-scales-part"
              style={{ ['--sx' as string]: '-130px', ['--sy' as string]: '-30px', ['--sr' as string]: '-34deg' }}
            >
              <path d="M152 179 L104 302 M152 179 L200 302" stroke="#C9A227" strokeWidth="4" strokeLinecap="round" fill="none" />
              <path d="M82 302 A70 34 0 0 0 222 302 Z" fill="url(#gj-cream)" />
            </g>
            <g
              className="gj-scales-part"
              style={{ ['--sx' as string]: '130px', ['--sy' as string]: '-30px', ['--sr' as string]: '34deg' }}
            >
              <path d="M448 179 L400 302 M448 179 L496 302" stroke="#C9A227" strokeWidth="4" strokeLinecap="round" fill="none" />
              <path d="M378 302 A70 34 0 0 0 518 302 Z" fill="url(#gj-cream)" />
            </g>
            <g
              className="gj-scales-part"
              style={{ ['--sx' as string]: '0px', ['--sy' as string]: '140px', ['--sr' as string]: '-8deg' }}
            >
              <path d="M242 450 L358 450 L376 482 L224 482 Z" fill="url(#gj-gold)" />
              <rect x="206" y="482" width="188" height="17" rx="7" fill="url(#gj-gold)" />
            </g>
          </g>

          {/* ---- Themis ---- */}
          <g>
            <g
              className="gj-themis-part"
              style={{ ['--sx' as string]: '0px', ['--sy' as string]: '-150px', ['--sr' as string]: '16deg' }}
            >
              <circle cx="300" cy="172" r="28" fill="url(#gj-cream)" />
              <path d="M272 162 A28 28 0 0 1 328 162 L322 148 A22 22 0 0 0 278 148 Z" fill="url(#gj-gold)" />
            </g>
            <path
              className="gj-themis-part"
              style={{ ['--sx' as string]: '-60px', ['--sy' as string]: '80px', ['--sr' as string]: '-20deg' }}
              d="M272 208 C258 300 242 382 230 452 L370 452 C358 382 342 300 328 208 Z"
              fill="url(#gj-cream)"
            />
            <path
              className="gj-themis-part"
              style={{ ['--sx' as string]: '60px', ['--sy' as string]: '70px', ['--sr' as string]: '22deg' }}
              d="M284 250 L356 340"
              stroke="url(#gj-gold)"
              strokeWidth="13"
              strokeLinecap="round"
              fill="none"
            />
            <g
              className="gj-themis-part"
              style={{ ['--sx' as string]: '150px', ['--sy' as string]: '-90px', ['--sr' as string]: '42deg' }}
            >
              <path d="M322 238 L392 208" stroke="url(#gj-cream)" strokeWidth="15" strokeLinecap="round" fill="none" />
              <rect x="338" y="186" width="118" height="9" rx="4.5" fill="url(#gj-gold)" />
              <path d="M352 195 L334 238 M352 195 L370 238" stroke="#C9A227" strokeWidth="3" strokeLinecap="round" fill="none" />
              <path d="M322 238 A26 13 0 0 0 382 238 Z" fill="url(#gj-gold)" />
              <path d="M442 195 L424 238 M442 195 L460 238" stroke="#C9A227" strokeWidth="3" strokeLinecap="round" fill="none" />
              <path d="M412 238 A26 13 0 0 0 472 238 Z" fill="url(#gj-gold)" />
            </g>
            <g
              className="gj-themis-part"
              style={{ ['--sx' as string]: '-150px', ['--sy' as string]: '-40px', ['--sr' as string]: '-38deg' }}
            >
              <path d="M278 240 L212 308" stroke="url(#gj-cream)" strokeWidth="15" strokeLinecap="round" fill="none" />
              <rect x="176" y="336" width="12" height="104" rx="6" fill="#D8DEE6" transform="rotate(18 182 388)" />
              <rect x="158" y="322" width="52" height="11" rx="5.5" fill="url(#gj-gold)" transform="rotate(18 184 327)" />
            </g>
            <g
              className="gj-themis-part"
              style={{ ['--sx' as string]: '0px', ['--sy' as string]: '150px', ['--sr' as string]: '10deg' }}
            >
              <rect x="238" y="452" width="124" height="19" rx="7" fill="url(#gj-gold)" />
              <rect x="216" y="471" width="168" height="17" rx="7" fill="url(#gj-gold)" />
            </g>
          </g>
        </svg>

        <div className="absolute inset-x-0 bottom-0 h-[3px] bg-white/10" aria-hidden="true">
          <div
            ref={progressBarRef}
            className="h-full bg-gradient-to-r from-theme-gold/70 via-theme-gold to-theme-gold/70"
            style={{ width: '0%' }}
          />
        </div>

        {/* Footer overlay: identity + skip, floating over the emblem */}
        <div className="absolute inset-x-0 bottom-0 z-10 flex items-end justify-between gap-4 px-5 pb-7 sm:px-10 sm:pb-9">
          <div className="flex min-w-0 items-center gap-3 [text-shadow:0_1px_12px_rgba(0,0,0,0.8)]">
            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-white/20 bg-black/35 backdrop-blur-sm">
              <img
                src="/emblems/emblem-tj.png"
                alt=""
                aria-hidden="true"
                className="h-7 w-7 object-contain"
                loading="lazy"
              />
            </span>
            <div className="min-w-0">
              <div className="font-mono text-[11px] uppercase leading-tight tracking-[0.22em] text-theme-goldText">
                Суди Олии Ҷумҳурии Тоҷикистон
              </div>
              <div className="truncate font-sans text-xs leading-tight text-white/75">
                Единая цифровая среда судебной власти
              </div>
            </div>
          </div>

          <div className="flex shrink-0 items-center gap-3">
            <span className="hidden items-center gap-1.5 font-mono text-[10px] uppercase tracking-widest text-white/60 sm:flex">
              <kbd className="rounded border border-white/25 bg-black/30 px-1.5 py-0.5">Esc</kbd>
            </span>
            <button
              type="button"
              onClick={close}
              className="min-h-[44px] shrink-0 rounded-full border border-white/25 bg-black/35 px-5 font-mono text-[11px] uppercase tracking-[0.18em] text-white/85 backdrop-blur-sm transition-colors duration-200 hover:border-theme-gold/60 hover:text-theme-goldText focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-theme-gold"
            >
              Пропустить
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default IntroSplash;
