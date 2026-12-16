import React, { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import { useLocation } from 'react-router-dom';
import { Pause, Play } from 'lucide-react';
import { lockBodyScroll } from '../lib/scrollLock';

/**
 * Intro splash — a short local clip shown in a window ON TOP of the portal.
 *
 * A04 (v2.53.0): the dialog AND its <video poster> are part of the server-
 * rendered HTML, so the poster is the LCP element from the very first paint
 * instead of appearing ~1.3s later after React hydration. SSR and the client's
 * first render produce byte-identical markup; the node is never replaced.
 * Every client-only decision (reduced motion, Save-Data, 2g, autoplay policy)
 * happens in effects, after hydration, and only then is the video activated.
 *
 * The portal is fully rendered underneath: the intro is a glass dialog over the
 * live page, not a black full-screen takeover, and once it closes the visitor
 * is straight on the site (no reload, no scroll jump).
 *
 * Rules implemented here:
 *  - The video is a local static asset. Nothing is fetched from a third party.
 *  - It plays on every full page load (a refresh included) and exactly once
 *    per load: route changes inside the portal do not replay it, because the
 *    component lives above the router.
 *  - It closes on `ended`, on a media error and on a hard timeout, so a
 *    visitor can never be trapped behind it.
 *  - A "Skip" button is a real <button> (keyboard reachable); Escape also
 *    skips.
 *  - prefers-reduced-motion: the intro is skipped entirely (CSS hides the
 *    server-rendered dialog before any JS runs; the effect closes it without
 *    activating the video).
 *  - Autoplay is muted and inline, so the clip never plays sound unexpectedly
 *    and never goes fullscreen on phones.
 *  - Data saver / 2g connections skip it: no video request at all.
 *  - The clip keeps its own proportions: object-contain letterboxes it on any
 *    aspect ratio instead of stretching it.
 */

const VIDEO_SOURCES = [
  { src: '/video/sud-intro-251.webm', type: 'video/webm' },
  { src: '/video/sud-intro-251.mp4', type: 'video/mp4' },
];
const POSTER_SRC = '/video/sud-intro-251-poster.jpg';
/** The clip is ~13s; give it slack for slow connections, then bail out. */
const HARD_TIMEOUT_MS = 22000;
/** Duration of the closing transition that reveals the site again. */
const CLOSE_MS = 320;

/* One intro per page load, even if React mounts the component twice. */
let introStarted = false;

type Phase = 'opening' | 'playing' | 'closing' | 'hidden';

export const IntroSplash: React.FC = () => {
  const location = useLocation();
  /* Deterministic on the server AND on the client's first render. Client-only
     gates must never influence this value during render. */
  const [phase, setPhase] = useState<Phase>('opening');
  const [progress, setProgress] = useState(0);
  const [toggleIcon, setToggleIcon] = useState<'play' | 'pause' | null>(null);
  const toggleIconTimer = useRef<number | null>(null);
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const dialogRef = useRef<HTMLDivElement | null>(null);
  const timerRef = useRef<number | null>(null);
  const activatedRef = useRef(false);

  const close = useCallback(() => {
    setPhase((current) => (current === 'closing' || current === 'hidden' ? current : 'closing'));
  }, []);

  /* Client-only activation. The <video> node already exists from SSR; we only
     attach the sources and start playback. No DOM replacement, no poster
     re-fetch (the preload link and this poster use the same URL). */
  const activate = useCallback(() => {
    if (activatedRef.current) return;
    activatedRef.current = true;
    const video = videoRef.current;
    if (!video) return;

    for (const source of VIDEO_SOURCES) {
      const element = document.createElement('source');
      element.src = source.src;
      element.type = source.type;
      video.appendChild(element);
    }
    video.preload = 'auto';
    video.load();

    const attempt = video.play();
    if (attempt && typeof attempt.catch === 'function') {
      attempt.catch((err: unknown) => {
        // A rejected play() is only fatal when playback really cannot
        // happen: AbortError means the call was interrupted (a pause, a seek,
        // a reload) and the clip is still fine, so the dialog must stay.
        const name = (err as { name?: string })?.name;
        if (name === 'AbortError') return;
        if (video.error) close(); // the source failed to load
        else if (name === 'NotAllowedError') close(); // autoplay refused
      });
    }
  }, [close]);

  /* Static-first-paint handoff: on static hosting (Cloudflare Pages) the
     identical dialog lives in index.html so the poster paints immediately.
     Remove it in the layout phase, before React's first paint — the visitor
     sees one continuous dialog, never two. On Express SSR it is already
     hidden by the :has() rule in index.html. */
  useLayoutEffect(() => {
    document.getElementById('intro-static')?.remove();
  }, []);

  // 1. Client gates + activation — effects run only after hydration.
  useEffect(() => {
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
    const onMotionChange = (event: MediaQueryListEvent) => {
      if (event.matches) close();
    };
    reducedMotion.addEventListener('change', onMotionChange);

    if (!introStarted) {
      // The intro belongs to the home page only. SPA route changes never
      // remount this component, and other routes must never start the video.
      const isHome = window.location.pathname === '/' || window.location.pathname === '';
      const isAdmin = window.location.pathname.startsWith('/admin');
      const connection = (navigator as Navigator & {
        connection?: { saveData?: boolean; effectiveType?: string };
      }).connection;
      const slow = !!connection?.saveData || connection?.effectiveType === 'slow-2g' || connection?.effectiveType === '2g';

      if (!isHome || isAdmin || reducedMotion.matches || slow) {
        close(); // no video request at all
      } else {
        introStarted = true;
        setPhase('playing'); // same visual state: no DOM/class change
        activate();
      }
    }

    return () => reducedMotion.removeEventListener('change', onMotionChange);
  }, [close, activate]);

  // 1b. Leaving home while the clip is running: stop it, never replay it.
  useEffect(() => {
    if (location.pathname !== '/' && location.pathname !== '') close();
  }, [location.pathname, close]);

  // 2. While the intro is up: lock the page scroll, arm the timeout and add
  //    keyboard support. Starts after hydration together with activation.
  useEffect(() => {
    if (phase === 'hidden' || phase === 'closing') return;

    const releaseScrollLock = lockBodyScroll();

    timerRef.current = window.setTimeout(close, HARD_TIMEOUT_MS);

    dialogRef.current?.focus();

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') close();
    };
    window.addEventListener('keydown', onKeyDown);

    return () => {
      window.removeEventListener('keydown', onKeyDown);
      if (timerRef.current) {
        window.clearTimeout(timerRef.current);
        timerRef.current = null;
      }
      releaseScrollLock();
    };
  }, [phase, close]);

  // 3. After the closing transition the dialog leaves the tree for good.
  useEffect(() => {
    if (phase !== 'closing') return;
    const id = window.setTimeout(() => setPhase('hidden'), CLOSE_MS);
    return () => window.clearTimeout(id);
  }, [phase]);

  if (phase === 'hidden') return null;

  const isOpen = phase === 'opening' || phase === 'playing';

  const flashToggleIcon = (icon: 'play' | 'pause') => {
    setToggleIcon(icon);
    if (toggleIconTimer.current) window.clearTimeout(toggleIconTimer.current);
    toggleIconTimer.current = window.setTimeout(() => setToggleIcon(null), 450);
  };

  return (
    <div
      className={`fixed inset-0 z-[100] flex items-center justify-center p-3 transition-opacity duration-300 ease-out motion-reduce:transition-none sm:p-6 ${
        isOpen ? 'opacity-100' : 'opacity-0'
      }`}
      style={{
        background:
          'radial-gradient(120% 90% at 50% 38%, rgba(12, 22, 40, 0.62) 0%, rgba(3, 7, 15, 0.82) 100%)',
        backdropFilter: 'blur(6px) saturate(1.15)',
        WebkitBackdropFilter: 'blur(6px) saturate(1.15)',
      }}
      aria-hidden={!isOpen}
      onClick={(event) => {
        if (event.target === event.currentTarget) close();
      }}
    >
      {/* The portal stays visible behind the dialog — this is a window on the
          site, not a takeover of it. */}
      <div className="w-full max-w-6xl rounded-[28px] bg-gradient-to-br from-theme-gold/50 via-theme-border/30 to-theme-gold/10 p-[1px] shadow-[0_40px_120px_rgba(0,0,0,0.7)]">
      <div
        ref={dialogRef}
        role="dialog"
        aria-modal="true"
        aria-label="Вступительная заставка Верховного суда"
        tabIndex={-1}
        data-intro-splash={isOpen ? 'playing' : 'closing'}
        className={`relative overflow-hidden rounded-[27px] shadow-[0_30px_90px_rgba(0,0,0,0.55)] outline-none transition-[opacity,transform] duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none ${
          isOpen ? 'translate-y-0 scale-100 opacity-100' : 'translate-y-3 scale-[0.97] opacity-0'
        }`}
        style={{ background: 'rgba(6, 12, 22, 0.96)' }}
      >
        {/* 16:9 stage — the clip's own ratio, never stretched. The poster is
            present in SSR HTML; sources are attached by activate() only. */}
        <div className="relative w-full aspect-video bg-black">
          <video
            ref={videoRef}
            className="h-full w-full cursor-pointer object-contain"
            poster={POSTER_SRC}
            muted
            playsInline
            preload="none"
            disablePictureInPicture
            controlsList="nodownload noplaybackrate"
            onEnded={close}
            onError={close}
            onTimeUpdate={(event) => {
              const el = event.currentTarget;
              if (el.duration) {
                const next = Math.round((el.currentTime / el.duration) * 100);
                setProgress((prev) => (prev === next ? prev : next));
              }
            }}
            onClick={(event) => {
              const el = event.currentTarget;
              if (el.paused) {
                void el.play().catch(() => undefined);
                flashToggleIcon('play');
              } else {
                el.pause();
                flashToggleIcon('pause');
              }
            }}
            onCanPlay={(event) => {
              // Some browsers defer playback until data is ready; nudge it.
              const el = event.currentTarget;
              if (el.paused && !el.ended) {
                const attempt = el.play();
                if (attempt && typeof attempt.catch === 'function') attempt.catch(() => undefined);
              }
            }}
          />
          <div
            className="pointer-events-none absolute inset-x-0 bottom-0 h-20 bg-gradient-to-t from-black/60 to-transparent"
            aria-hidden="true"
          />
          {toggleIcon && (
            <div
              className="pointer-events-none absolute inset-0 flex items-center justify-center"
              aria-hidden="true"
            >
              <span className="flex h-16 w-16 items-center justify-center rounded-full border border-theme-gold/40 bg-black/55 text-theme-goldText">
                {toggleIcon === 'play' ? <Play size={26} /> : <Pause size={26} />}
              </span>
            </div>
          )}
          <div className="absolute inset-x-0 bottom-0 h-[3px] bg-white/10" aria-hidden="true">
            <div
              className="h-full bg-gradient-to-r from-theme-gold/70 via-theme-gold to-theme-gold/70 transition-[width] duration-200 ease-linear"
              style={{ width: `${progress}%` }}
            />
          </div>
        </div>

        {/* Footer strip: identity + skip */}
        <div className="flex items-center justify-between gap-4 border-t border-theme-gold/20 px-4 py-3.5 sm:px-6">
          <div className="flex min-w-0 items-center gap-3">
            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-theme-gold/40 bg-theme-gold/10">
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
              <div className="truncate font-sans text-xs leading-tight text-theme-textSec">
                Единая цифровая среда судебной власти
              </div>
            </div>
          </div>

          <div className="flex shrink-0 items-center gap-3">
            <span className="hidden items-center gap-1.5 font-mono text-[10px] uppercase tracking-widest text-theme-textMuted sm:flex">
              <kbd className="rounded border border-theme-border px-1.5 py-0.5">Esc</kbd>
            </span>
            <button
              type="button"
              onClick={close}
              className="min-h-[44px] shrink-0 rounded-full border border-theme-gold/40 bg-theme-gold/10 px-5 font-mono text-[11px] uppercase tracking-[0.18em] text-theme-goldText transition-colors duration-200 hover:bg-theme-gold/20 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-theme-gold"
            >
              Пропустить
            </button>
          </div>
        </div>
      </div>
      </div>
    </div>
  );
};

export default IntroSplash;
