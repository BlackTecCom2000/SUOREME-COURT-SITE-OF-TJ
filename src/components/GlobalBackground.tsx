import React, { useEffect, useRef } from 'react';
import { useTheme } from '../context/ThemeContext';
import { useSiteBackground } from '../hooks/useSiteBackground';
import { useSkyMask } from '../hooks/useSkyMasks';
import CloudSky from './CloudSky';

/**
 * ONE GLOBAL BACKGROUND (public portal, admin, login).
 *
 * Layer order, bottom to top:
 *   0. CloudSky      live WebGL sky + interactive clouds
 *   1. photograph    Supreme Court building, masked with a generated
 *                    silhouette so the sky part of the photo dissolves and the
 *                    live clouds fill the space around the building
 *   1b. cloud veil   dark mode only. The night photograph is opaque, so it
 *                    hides layer 0 completely; this second cloud layer sits
 *                    above it, masked away from the building. The stars stay
 *                    and the sky moves again. See `.clouds-over-sky`.
 *   2. white haze    weak, configurable, keeps the architecture bright
 *   3. gold glow     very subtle top vignette, ties the palette together
 *   4. vignette      edge falloff so content reads at any scroll position
 *
 * Glass (`backdrop-filter`) is intentionally absent from this whole stack - it
 * belongs to cards/buttons/modals only, otherwise the page seams and blanks.
 *
 * Mobile behaviour:
 * - The layer is sized in `lvh` (see `.global-background` in index.css). A
 *   fixed `inset: 0` box resizes when the phone URL bar collapses mid-gesture;
 *   `object-fit: cover` then re-crops the photograph and the building visibly
 *   jumps. The tall viewport unit never changes during a scroll.
 * - The scroll parallax and the scroll-speed grade are desktop-only. They were
 *   the source of the jerking background on phones: a per-frame scale on a
 *   full-screen photograph competes with the compositor for the same GPU, and
 *   the spring lag made the plate trail the finger and overshoot on every
 *   direction change. On touch the background is a static plate.
 * - Reduced motion, a11y mode and the low-end tier switch the same animation
 *   off, so the effect is never the only thing honouring the preference.
 *
 * The day mask is generated from the day photograph by
 * `scripts/make-sky-mask.ps1`. There is deliberately no night mask: cutting the
 * night photo open removes the star field, and the earlier generated mask was
 * fully transparent, which made the building disappear entirely. Layer 1b
 * solves the same problem without an asset to keep aligned.
 */

/* Spring constant for the desktop parallax. Expressed per second so the plate
   moves at the same speed on a 60 Hz and a 120 Hz screen (a fixed per-frame
   factor ran twice as fast on high-refresh displays). */
const PARALLAX_RESPONSE = 4.3;

export const GlobalBackground: React.FC = () => {
  const { isDark } = useTheme();
  const { imageDay, imageNight } = useSiteBackground();
  const mask = useSkyMask();
  const parallaxRef = useRef<HTMLDivElement>(null);
  const gradeRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const parallax = parallaxRef.current;
    const grade = gradeRef.current;
    if (!parallax || !grade) return;

    const root = document.documentElement;
    const coarseQuery = window.matchMedia('(pointer: coarse)');
    const compactQuery = window.matchMedia('(max-width: 768px)');
    const motionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');

    let frame = 0;
    let lastTime = 0;
    let maxScroll = 1;
    let target = window.scrollY;
    let current = target;
    let listening = false;
    let resizeObserver: ResizeObserver | null = null;

    // One predicate for "the desktop background may animate". Touch, small
    // screens, reduced motion, a11y mode and the low-end tier all land in the
    // static branch, and the inline styles are cleared rather than left stale.
    const allowed = () =>
      !coarseQuery.matches &&
      !compactQuery.matches &&
      !motionQuery.matches &&
      root.dataset.a11y !== 'true' &&
      root.dataset.deviceTier !== 'low-end';

    const measure = () => {
      // clientHeight, not innerHeight: the phone URL bar changes innerHeight in
      // the middle of a scroll gesture, which used to shift the progress (and
      // therefore the zoom) in a single frame.
      maxScroll = Math.max(1, root.scrollHeight - root.clientHeight);
    };

    const reset = () => {
      if (frame) cancelAnimationFrame(frame);
      frame = 0;
      lastTime = 0;
      parallax.style.transform = '';
      grade.style.opacity = '0';
    };

    const apply = (now: number) => {
      frame = 0;
      if (!allowed()) {
        reset();
        return;
      }

      const dt = lastTime
        ? Math.min(0.05, Math.max(0.008, (now - lastTime) / 1000))
        : 1 / 60;
      lastTime = now;

      const diff = target - current;
      current =
        Math.abs(diff) < 0.4
          ? target
          : current + diff * (1 - Math.exp(-dt * PARALLAX_RESPONSE));

      // The zoom eases toward a limit instead of stopping abruptly at the page end.
      const progress = Math.min(1, Math.max(0, current / maxScroll));
      const zoom = 1 + 0.14 * (1 - Math.exp(-progress * 1.35));
      const translate = 108 * (1 - Math.exp(-progress * 1.1));
      parallax.style.transform = `scale(${zoom.toFixed(5)}) translate3d(0, -${translate.toFixed(2)}px, 0)`;

      // Cinematic speed grade: the edges darken a touch while the page is
      // moving fast and lift again at rest. Only this overlay's opacity is
      // written, so it stays on the compositor. Hidden entirely on touch (see
      // index.css) because a full-screen brightness change reads as flicker
      // during momentum scrolling.
      const speed = Math.min(1, Math.abs(target - current) / 360);
      grade.style.opacity = (speed * 0.24).toFixed(3);

      if (Math.abs(target - current) > 0.4) {
        frame = requestAnimationFrame(apply);
      } else {
        lastTime = 0;
      }
    };

    const schedule = () => {
      if (!allowed()) return;
      target = Math.max(0, window.scrollY);
      if (!frame) {
        lastTime = 0;
        frame = requestAnimationFrame(apply);
      }
    };

    const onScroll = () => schedule();
    const onResize = () => {
      measure();
      target = window.scrollY;
      schedule();
    };
    const onVisibility = () => {
      if (document.hidden) reset();
      else schedule();
    };

    const connect = () => {
      if (listening) return;
      listening = true;
      window.addEventListener('scroll', onScroll, { passive: true });
      window.addEventListener('resize', onResize);
      window.addEventListener('orientationchange', onResize);
      // Lazy sections grow the document long after load; the percentage must
      // not keep using the height measured at mount.
      resizeObserver = new ResizeObserver(measure);
      resizeObserver.observe(document.body);
    };

    const disconnect = () => {
      if (!listening) return;
      listening = false;
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onResize);
      window.removeEventListener('orientationchange', onResize);
      resizeObserver?.disconnect();
      resizeObserver = null;
    };

    const sync = () => {
      measure();
      if (!allowed()) {
        disconnect();
        reset();
        return;
      }
      // Adopt the real position: the animation must never replay a stale queue
      // after the page was scrolled with the background switched off.
      target = current = Math.max(0, window.scrollY);
      connect();
      schedule();
    };

    const queries = [coarseQuery, compactQuery, motionQuery];
    queries.forEach((query) => query.addEventListener('change', sync));
    const attributes = new MutationObserver(sync);
    attributes.observe(root, {
      attributes: true,
      attributeFilter: ['data-a11y', 'data-device-tier'],
    });
    document.addEventListener('visibilitychange', onVisibility);

    sync();

    return () => {
      queries.forEach((query) => query.removeEventListener('change', sync));
      attributes.disconnect();
      document.removeEventListener('visibilitychange', onVisibility);
      disconnect();
      reset();
    };
  }, []);

  const photoStyle = (mask: string | null): React.CSSProperties => ({
    filter: 'saturate(var(--bg-saturation, 100%)) brightness(var(--bg-brightness, 100%)) contrast(var(--bg-contrast, 100%))',
    objectFit: 'var(--bg-image-fit, cover)' as React.CSSProperties['objectFit'],
    objectPosition: 'var(--bg-image-position, center)',
    ...(mask
      ? {
          maskImage: `url(${mask})`,
          WebkitMaskImage: `url(${mask})`,
          maskSize: 'cover',
          WebkitMaskSize: 'cover',
          maskPosition: 'center',
          WebkitMaskPosition: 'center',
          maskRepeat: 'no-repeat',
          WebkitMaskRepeat: 'no-repeat',
        }
      : {}),
  });

  return (
    <div aria-hidden="true" className="global-background z-0">
      {/* 0 — live sky + interactive clouds (WebGL), under the photograph.
          LIGHT MODE ONLY: in dark mode the night photograph is fully opaque and
          sits above this layer, so these pixels are never visible. Rendering a
          second WebGL loop behind them cost a full extra 60fps draw every
          frame. The masked cloud layer 1b below is the visible one at night. */}
      {!isDark && (
        <CloudSky
          className="absolute inset-0 w-full h-full"
          background="#2f6fb5"
          baseColor="#b9d6f0"
          accentColor="#ffffff"
          density={62}
          speed={34}
          size={140}
          clouds={{ softness: 170, shadow: 78, cirrus: 60 }}
          sun={{ x: 82, y: 94, glow: 'rgba(255, 246, 224, 0.95)' }}
          interactive={false}
          resolutionScale={0.5}
          opacity={1}
        />
      )}

      {/* Layer 1 wrapper. No inline transform: the only writer is the desktop
          parallax loop above, and on touch/compact screens it stays untouched
          so the photograph is a plain, stable plate. */}
      <div ref={parallaxRef} className="global-background__parallax">
        {/* 1 — the building; the baked sky is cut away so the live sky surrounds it */}
        <img
          src={imageDay}
          alt=""
          loading={isDark ? 'lazy' : 'eager'}
          decoding="async"
          draggable={false}
          className={`absolute inset-0 w-full h-full object-cover object-center transition-opacity duration-700 ease-in-out ${
            !isDark ? 'opacity-100 z-10' : 'opacity-0 z-0'
          }`}
          style={photoStyle(mask.day)}
        />
        <img
          src={imageNight}
          alt=""
          loading={isDark ? 'eager' : 'lazy'}
          decoding="async"
          draggable={false}
          className={`absolute inset-0 w-full h-full object-cover object-center transition-opacity duration-700 ease-in-out ${
            isDark ? 'opacity-100 z-10' : 'opacity-0 z-0'
          }`}
          style={photoStyle(null)}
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

      {/* Dark only: in light mode the sky is cut out of the day photograph by
          its alpha mask, so the CloudSky layer underneath already shows through.
          A second layer here would double the clouds. */}
      {/* 1b - live clouds drifting across the night sky, masked away from the
          building so they never pass over the architecture. Dark only: the day
          photograph is cut open by its alpha mask, so the CloudSky layer below
          already shows through there and a second layer would double it. */}
      {isDark && (
        <div className="clouds-over-sky" aria-hidden="true">
      {/* CloudSky builds its WebGL program once, on mount. The theme
          reconciles from the SSR default a beat after hydration, so without
          this key the program was created from the previous palette and a
          light-theme visitor got the dark night sky painted over the day
          photograph. Remounting on the theme flip costs one GL context and
          happens during the reveal transition anyway. */}
      <CloudSky
        key={isDark ? 'sky-night' : 'sky-day'}
            className="absolute inset-0 w-full h-full"
            background="#050d1f"
            baseColor="#16233d"
            accentColor="#8fa3c4"
            density={44}
            speed={26}
            size={150}
            clouds={{ softness: 200, shadow: 35, cirrus: 55 }}
            sun={{ x: 84, y: 96, glow: 'rgba(150, 172, 212, 0.28)' }}
            interactive={false}
            resolutionScale={0.45}
            opacity={0.55}
          />
        </div>
      )}
      {/* 1c — atmospheric field: sits above the photograph and below the content
          so every frosted surface has light and colour to refract. Without it
          the glass had only a near-black night sky behind it and every panel
          collapsed into a dark slab, however translucent the material was. */}
      <div className="bg-field" aria-hidden="true" />

      {/* 2 — Atmospheric White Overlay: configurable but capped by
          .bg-atmosphere-haze, so a high CMS value cannot turn the glass
          into milk. Building and live sky stay visible. */}
      <div className="absolute inset-0 pointer-events-none bg-atmosphere-haze" />
      {/* 3 — gold glow ties the live sky to the court palette */}
      <div
        className={`absolute inset-0 pointer-events-none transition-opacity duration-700 ${
          isDark ? 'opacity-25' : 'opacity-10'
        }`}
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
      {/* 5 — cinematic speed grade, opacity driven by scroll velocity */}
      <div ref={gradeRef} data-cinema-grade className="global-background__grade absolute inset-0 pointer-events-none" />
    </div>
  );
};

export default GlobalBackground;
