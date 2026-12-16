import React, { useCallback, useEffect, useRef, useState } from 'react';
import { ChevronLeft, ChevronRight, Landmark, ArrowUpRight } from 'lucide-react';
import { Link } from 'react-router-dom';
import { Reveal } from '../Reveal';
import { useHeroes } from '../../hooks/useHeroes';
import { useLanguage } from '../../context/LanguageContext';
import { useDeviceCapability } from '../../context/DeviceCapabilityContext';
import { heroPortraitFor } from '../../data/heroPortraits';

const AUTOPLAY_MS = 9000;
const SWIPE_PX = 50;

export const Section08Heroes: React.FC = () => {
  const { language } = useLanguage();
  const { tier, isReducedMotion } = useDeviceCapability();
  const motionOff = tier === 'low-end' || isReducedMotion;
  // The archive lives in the CMS; the curated static file is the fallback.
  const HEROES = useHeroes();
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);
  const [photoOk, setPhotoOk] = useState<Record<string, boolean>>({});
  const touchX = useRef<number | null>(null);
  // Manual navigation silences autoplay for a while: a carousel must never
  // move content from under the user's cursor (microinteraction rule).
  const quietUntil = useRef(0);
  const total = HEROES.length;

  const go = useCallback(
    (dir: 1 | -1) => {
      quietUntil.current = Date.now() + 30000;
      setIndex((i) => (i + dir + total) % total);
    },
    [total]
  );
  const jump = useCallback((d: number) => {
    quietUntil.current = Date.now() + 30000;
    setIndex(d);
  }, []);

  // Gentle autoplay: paused on hover, focus and reduced motion,
  // and for 30s after any manual navigation. The timer itself advances
  // silently (no quiet reset) so the 9s cadence resumes afterwards.
  useEffect(() => {
    if (paused || motionOff) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const wait = Math.max(0, quietUntil.current - Date.now());
    const t = window.setTimeout(function tick() {
      setIndex((i) => (i + 1) % total);
    }, wait + AUTOPLAY_MS);
    return () => window.clearTimeout(t);
  }, [paused, motionOff, index, total]);

  const kicker =
    language === 'tj' ? 'ҚАҲРАМОНОНИ ТОҶИКИСТОН' : language === 'en' ? 'HEROES OF TAJIKISTAN' : 'ГЕРОИ ТАДЖИКИСТАНА';
  const pad = (n: number) => String(n + 1).padStart(2, '0');

  return (
    <section
      id="heroes"
      aria-label={kicker}
      className="relative section-rhythm px-4 md:px-6 text-theme-text overflow-hidden select-none"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
    >
      <div className="site-container relative z-10 space-y-6">
        <Reveal delay={100}>
          <div className="title-pod w-full p-5 sm:p-6 md:p-8 mb-8 text-center">
            <div className="flex flex-wrap items-center justify-center gap-3 font-mono text-xs text-theme-textSec mb-4">
              <span className="tracking-widest text-theme-goldText font-semibold">( 08 )</span>
              <span className="text-theme-textMuted">[ 008 / 008 ]</span>
              <span className={`w-1.5 h-1.5 rounded-full bg-theme-gold ml-1 ${motionOff ? '' : 'animate-pulse'}`} />
            </div>
            <h2 className="public-section-title type-halo text-3xl sm:text-5xl md:text-6xl font-medium tracking-tight mb-4 text-theme-text">
              {kicker}
            </h2>
            <Link
              to="/heroes"
              className="inline-flex items-center gap-2 text-sm text-theme-goldText hover:underline underline-offset-4"
            >
              {language === 'tj'
                ? 'Барчаи қаҳрамонон ва архиви биографиҳо'
                : language === 'en'
                  ? 'All heroes and the biography archive'
                  : 'Все герои и архив биографий'}
              <ArrowUpRight size={15} aria-hidden="true" />
            </Link>
          </div>
        </Reveal>

        {/* Showcase window */}
        <Reveal delay={200}>
          <div
            className="heroes-showcase relative rounded-2xl overflow-hidden border border-theme-border aspect-[3/4] sm:aspect-video min-h-0 sm:min-h-[420px] lg:min-h-[470px] flex flex-col"
            onTouchStart={(e) => {
              touchX.current = e.touches[0].clientX;
            }}
            onTouchEnd={(e) => {
              if (touchX.current === null) return;
              const dx = e.changedTouches[0].clientX - touchX.current;
              if (Math.abs(dx) > SWIPE_PX) go(dx < 0 ? 1 : -1);
              touchX.current = null;
            }}
          >
            {HEROES.map((hero, i) => {
              const L = hero[language];
              const active = i === index;
              const [first, ...rest] = L.name.split(' ');
              const mobilePortrait = heroPortraitFor(hero.id, [L.name])?.src;
              return (
                <article
                  key={hero.id}
                  aria-hidden={!active}
                                      {...({ inert: !active ? '' : undefined } as any)}
                    className="heroes-slide absolute inset-0"
                  style={{
                    opacity: active ? 1 : 0,
                    transform: active ? 'none' : 'scale(1.015)',
                    pointerEvents: active ? 'auto' : 'none',
                    zIndex: active ? 1 : 0,
                  }}
                >
                  {/* A quiet architectural backdrop keeps attention on the person. */}
                  <div className="absolute inset-0 bg-[#17283c]" aria-hidden="true" />
                  <picture className="absolute inset-0 block h-full w-full">
                    {mobilePortrait && <source media="(max-width: 639px)" srcSet={mobilePortrait} type="image/webp" />}
                    <img
                      src={hero.showcase || hero.portrait}
                      alt=""
                      aria-hidden="true"
                      /* Load the active hero immediately; defer hidden slides. */
                      loading={active ? 'eager' : 'lazy'}
                      onLoad={() => setPhotoOk((p) => ({ ...p, [hero.id]: true }))}
                      onError={() => setPhotoOk((p) => ({ ...p, [hero.id]: false }))}
                      className="heroes-portrait absolute inset-0 h-full w-full object-cover"
                      style={{ opacity: photoOk[hero.id] === false ? 0 : 1, transition: 'opacity 0.8s ease' }}
                    />
                  </picture>
                  {/* Fallback monogram while the portrait file is missing */}
                  {photoOk[hero.id] === false && (
                    <div className="absolute inset-0 flex items-center justify-center" aria-hidden="true">
                      <div className="w-32 h-32 sm:w-44 sm:h-44 rounded-full border-2 border-theme-gold/60 bg-theme-bg/40 backdrop-blur-xl flex flex-col items-center justify-center gap-2 shadow-xl">
                        <Landmark size={30} className="text-theme-gold" />
                        <span className="font-serif font-bold text-3xl sm:text-4xl text-theme-gold tracking-widest">
                          {hero.initials}
                        </span>
                      </div>
                    </div>
                  )}
                  {/* Scrims: readable name on top, readable card at bottom */}
                  <div className="heroes-scrim absolute inset-0" aria-hidden="true" />

                  {/* Name block — type steps up only when the 16:9 window
                      is tall enough to hold it without collision. */}
                  {/* On a phone the copy sits at the bottom of the window, in its
                      own opaque panel. It used to be pinned to the top by a
                      `top-4` utility, so the name landed across the face; the
                      hero is a portrait first and a caption second. */}
                  <div className="heroes-copy absolute z-[2] left-3 right-3 bottom-16 sm:bottom-auto sm:left-8 sm:right-auto sm:top-1/2 sm:-translate-y-1/2 sm:w-[min(50%,34rem)] lg:left-12">
                    <div className="heroes-copy-panel rounded-2xl sm:rounded-3xl p-4 sm:p-5 lg:p-7">
                      <div className="w-9 h-0.5 bg-theme-gold mb-3 sm:w-12 sm:mb-5" aria-hidden="true" />
                      <h3 className="font-serif font-medium leading-[1.12] tracking-tight text-[clamp(1.4rem,6vw,1.8rem)] sm:text-3xl sm:leading-[1.12] lg:text-4xl">
                        <span className="text-white">{first}</span>{' '}
                        <span className="text-theme-gold">{rest.join(' ')}</span>
                      </h3>
                      <p className="text-white/90 text-xs sm:text-base lg:text-lg leading-snug sm:leading-relaxed font-medium mt-2 sm:mt-4">{L.title}</p>
                      {L.years && <p className="font-mono text-2xs sm:text-sm text-white/70 mt-2 sm:mt-2 tracking-[0.16em]">{L.years}</p>}
                    </div>
                  </div>

                  <div className="heroes-controls absolute z-[3] bottom-4 right-4 sm:bottom-7 sm:right-8 flex items-center gap-3 sm:gap-4">
                    <span className="font-mono text-sm sm:text-base tracking-widest text-white/80">{pad(index)} / {pad(total - 1)}</span>
                    <div className="flex items-center gap-1" role="tablist" aria-label={kicker}>
                      {HEROES.map((h, d) => (
                        <button
                          key={h.id}
                          type="button"
                          role="tab"
                          aria-selected={d === index}
                          aria-label={`${h[language].name} — ${pad(d)}`}
                          onClick={() => jump(d)}
                          className="tap-target group flex h-11 w-5 items-center justify-center"
                        >
                          <span className={`block h-1.5 w-full rounded-full transition-colors duration-300 ${d === index ? 'bg-theme-gold' : 'bg-white/45 group-hover:bg-white/80'}`} />
                        </button>
                      ))}
                    </div>
                    <button
                      type="button"
                      onClick={() => go(-1)}
                      aria-label={language === 'tj' ? 'Қаҳрамони қаблӣ' : language === 'en' ? 'Previous hero' : 'Предыдущий герой'}
                      className="tap-target press-tactile w-11 h-11 rounded-full heroes-arrow flex items-center justify-center"
                    >
                      <ChevronLeft size={19} />
                    </button>
                    <button
                      type="button"
                      onClick={() => go(1)}
                      aria-label={language === 'tj' ? 'Қаҳрамони баъдӣ' : language === 'en' ? 'Next hero' : 'Следующий герой'}
                      className="tap-target press-tactile w-11 h-11 rounded-full heroes-arrow flex items-center justify-center"
                    >
                      <ChevronRight size={19} />
                    </button>
                  </div>
                </article>
              );
            })}
          </div>
        </Reveal>

        {/* Heroes stats row — scale and reach signals */}
        <Reveal delay={450}>
          <div className="mt-6 grid grid-cols-1 sm:grid-cols-3 gap-3 max-w-full">
            {[
              {
                label: language === 'tj' ? 'Қаҳрамонон' : language === 'en' ? 'Heroes' : 'Герои',
                value: String(total),
                accent: 'text-theme-gold',
              },
              {
                label: language === 'tj' ? 'Эсороҳои адабиётӣ' : language === 'en' ? 'Literary schools' : 'Литературные школы',
                value: '29',
                accent: 'text-cyan-600 dark:text-cyan-400',
              },
              {
                label: language === 'tj' ? 'Асaroиҳо' : language === 'en' ? 'Works' : 'Произведения',
                value: '100+',
                accent: 'text-emerald-600 dark:text-emerald-400',
              },
            ].map((s) => (
              <div key={s.label} className="surface surface-card p-4 rounded-xl border border-theme-gold/20 flex flex-col items-center justify-center gap-1 text-center">
                <span className={`font-mono text-3xl font-bold ${s.accent}`}>{s.value}</span>
                <span className="font-mono text-2xs text-theme-textMuted uppercase tracking-wider text-center">{s.label}</span>
              </div>
            ))}
          </div>
        </Reveal>
      </div>

    </section>
  );
};
