import React, { useEffect, useState } from 'react';
import { ArrowDown, ArrowUpRight, ShieldCheck, Sparkles, FileText, Clock } from 'lucide-react';
import { Reveal } from '../Reveal';
import { useLanguage } from '../../context/LanguageContext';
import { useDeviceCapability } from '../../context/DeviceCapabilityContext';
import { InteractiveProcessFlow } from '../digital-court/InteractiveProcessFlow';

interface Section01HeroProps {
  onOpenESud: () => void;
  onOpenFiling?: () => void;
  onScrollNext: () => void;
}

export const Section01Hero: React.FC<Section01HeroProps> = ({
  onOpenESud,
  onOpenFiling,
  onScrollNext,
}) => {
  const { language, t } = useLanguage();
  const { tier, isReducedMotion } = useDeviceCapability();
  const motionOff = tier === 'low-end' || isReducedMotion;
  // Glass surfaces stay in normal document flow so their backdrop remains
  // stable while the page scrolls.
  // Live portal counters — real /api/stats only, never hardcoded.
  const [liveStats, setLiveStats] = useState<{ courts?: number; acts?: number; hearings?: number } | null>(null);
  useEffect(() => {
    let alive = true;
    fetch('/api/stats', { cache: 'no-store' })
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => {
        if (!alive || !d) return;
        setLiveStats({
          courts: Number(d.courts) || 0,
          acts: Number(d.acts) || 0,
          hearings: Number(d.hearings) || 0,
        });
      })
      .catch(() => undefined);
    return () => {
      alive = false;
    };
  }, []);

  return (
    <section
      id="hero"
      aria-label={t('nav.home')}
      className="relative min-h-[85vh] lg:min-h-[92vh] flex flex-col justify-between pt-20 lg:pt-28 pb-10 lg:pb-16 text-theme-text overflow-hidden select-none"
    >
      <div
        className="relative flex flex-1 flex-col justify-between"
        style={{ transformOrigin: '50% 0%' }}
      >
      {/* Background ambient rain */}

      {/* Top Meta Indicator */}
      <div className="px-4 sm:px-8 md:px-12 site-container mb-6">
        <Reveal delay={100}>
          <div className="flex items-center justify-between font-mono text-theme-textSec text-xs">
            <div className="flex items-center gap-3">
              <span className="tracking-widest text-theme-gold font-semibold">( 06 )</span>
              <span className="text-theme-textMuted">[ 006 / 008 ]</span>
              <span className={`w-1.5 h-1.5 rounded-full bg-emerald-400 ml-1 ${motionOff ? '' : 'animate-pulse'}`} />
              <span className="text-2xs text-theme-textMuted tracking-wider uppercase hidden sm:inline">
                {language === 'tj' ? 'ПЛАТФОРМАИ РАҚАМИИ АДОЛАТИ СУДӢ' : language === 'en' ? 'DIGITAL JUSTICE PLATFORM' : 'ЦИФРОВАЯ СУДЕБНАЯ ПЛАТФОРМА'}
              </span>
            </div>
            <div className="font-mono text-xs text-theme-textSec hidden md:flex items-center gap-2">
              <img
                src={`/emblems/emblem-${language}.png`}
                alt="Герб Суди Олии ҶТ"
                className="w-5 h-5 object-contain rounded-full drop-shadow-sm"
              />
              <span>SUD.TJ // SUPREME COURT OF TJ</span>
            </div>
          </div>
        </Reveal>
      </div>

      {/* Main Split Grid: Left Authority & CTA + Right Live Process Visualizer */}
      <div className="px-4 sm:px-8 md:px-12 site-container my-auto">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start">
          
          {/* LEFT: Institutional Authority & Direct Primary CTA */}
          <div className="lg:col-span-6 flex flex-col justify-center">
            
            <div className="liquid-glass-title-pod p-6 sm:p-8 md:p-9 mb-6">
              <Reveal delay={120}>
                <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full border border-theme-gold/30 bg-theme-gold/10 text-theme-gold font-mono text-xs mb-4">
                  <Sparkles size={13} />
                  <span>
                    {language === 'tj' ? 'НИЗОМИ «СУДИ ЭЛЕКТРОНӢ»' : language === 'en' ? 'E-JUSTICE ECOSYSTEM' : 'СИСТЕМА «ЭЛЕКТРОННЫЙ СУД»'}
                  </span>
                </div>
              </Reveal>

              {/* The page's only h1. It was a <div>, so the document outline
                  started at h2 and assistive technology had no top-level
                  heading to navigate to. Size is unaffected: the unlayered
                  .md:text-6xl utility outranks the element-level h1 rule. */}
              <h1 className="public-section-title type-glass text-3xl font-medium leading-[1.08] tracking-tight text-theme-text sm:text-5xl md:text-6xl hero-blur-in" style={{ animationDelay: '0.15s' }}>
                <Reveal delay={0} priority={true}>
                  <div>
                    {t('hero.line1')}{' '}
                    <span className="italic font-light text-theme-gold">
                      {t('hero.line1Italic')}
                    </span>
                  </div>
                </Reveal>
                <Reveal delay={150} priority={true}>
                  <div className="text-theme-text">
                    {t('hero.line2')}
                  </div>
                </Reveal>
              </h1>

              <Reveal delay={300}>
                <p className="mt-5 text-sm sm:text-base leading-relaxed text-theme-textSec font-normal max-w-lg">
                  {language === 'tj'
                    ? 'Муҳити ягонаи рақамӣ барои пешниҳод, баррасӣ ва пайгирии парвандаҳои судӣ дар тамоми Ҷумҳурии Тоҷикистон.'
                    : language === 'en'
                    ? 'Unified national digital justice platform for electronic filing, automated judicial routing, and online trial management.'
                    : 'Единая цифровая среда для подачи, рассмотрения и процессуального сопровождения судебных дел в Республике Таджикистан.'}
                </p>
              </Reveal>
            </div>

            {/* CTAs — label states the action, the line beneath states the
                result and the measurable anchor, so the visitor knows what
                happens next before clicking rather than after.
                v2.48.0: the block now sits on a glass pod like every other
                surface on the page. */}
            <Reveal delay={380}>
              <div className="mt-8 glass glass-card rounded-2xl p-4 sm:p-5 flex flex-col items-start gap-3 max-w-full">
                <div className="flex flex-wrap items-center gap-between-1">
                  <button
                    type="button"
                    onClick={onOpenFiling || onOpenESud}
                    aria-describedby="hero-cta-outcome"
                    className="btn-primary shadow-lg shadow-theme-gold/20"
                  >
                    <FileText size={15} aria-hidden="true" />
                    <span>
                      {language === 'tj' ? 'Пешниҳоди ҳуҷҷат' : language === 'en' ? 'File Document' : 'Подать документ'}
                    </span>
                    <ArrowUpRight size={14} aria-hidden="true" />
                  </button>

                  <button
                    type="button"
                    onClick={onOpenESud}
                    aria-describedby="hero-cta-outcome"
                    className="btn-secondary"
                  >
                    <ShieldCheck size={15} className="text-theme-gold" aria-hidden="true" />
                    <span>
                      {language === 'tj' ? 'Воридшавӣ бо ЭЦП' : language === 'en' ? 'Sign In (PKI)' : 'Войти через ЭЦП'}
                    </span>
                  </button>
                </div>

                <p id="hero-cta-outcome" className="u-meta max-w-[46ch] leading-relaxed">
                  {language === 'tj'
                    ? 'Ҳуҷҷати шумо ба тартиби электронӣ қабул мешавад — аз рӯи қабул то ҷавоби расмӣ дар давоми 3 рӯз.'
                    : language === 'en'
                      ? 'Your filing is registered in the e-filing queue. A registered case number is issued immediately; a ruling follows within 3 business days.'
                      : 'Документ попадает в электронную очередь. Номер дела выдаётся сразу, ответ — в течение 3 рабочих дней.'}
                </p>
              </div>
            </Reveal>

            {/* Live portal counters (real /api/stats; skeleton until loaded) — each
                counter opens the e-Sud platform, so the strip is informative AND actionable. */}
            <Reveal delay={450}>
              <div className="mt-6 glass glass-card rounded-2xl px-5 sm:px-6 py-4 grid grid-cols-3 gap-4 text-left font-mono max-w-full">
                <button
                  type="button"
                  onClick={onOpenESud}
                  aria-label={language === 'tj' ? 'Кушодани низоми суди электронӣ' : language === 'en' ? 'Open the e-justice system' : 'Открыть систему электронного суда'}
                  className="group text-left rounded-lg outline-none focus-visible:ring-2 focus-visible:ring-theme-gold/70"
                >
                  <span className="text-xs text-theme-textMuted uppercase block group-hover:text-theme-gold transition-colors">
                    {language === 'tj' ? 'Судҳо' : language === 'en' ? 'Courts' : 'Суды'}
                  </span>
                  <span className="text-lg font-bold text-theme-text stat-value" aria-live="polite">
                    {liveStats ? liveStats.courts : <span className="skeleton stat-skeleton w-12 h-6 rounded" />}
                  </span>
                </button>
                <button
                  type="button"
                  onClick={onOpenESud}
                  aria-label={language === 'tj' ? 'Кушодани низоми суди электронӣ' : language === 'en' ? 'Open the e-justice system' : 'Открыть систему электронного суда'}
                  className="group text-left rounded-lg outline-none focus-visible:ring-2 focus-visible:ring-theme-gold/70"
                >
                  <span className="text-xs text-theme-textMuted uppercase block group-hover:text-theme-gold transition-colors">
                    {language === 'tj' ? 'Санадҳо' : language === 'en' ? 'Acts' : 'Акты'}
                  </span>
                  <span className="text-lg font-bold text-theme-gold stat-value" aria-live="polite">
                    {liveStats ? liveStats.acts : <span className="skeleton stat-skeleton w-12 h-6 rounded" />}
                  </span>
                </button>
                <button
                  type="button"
                  onClick={onOpenESud}
                  aria-label={language === 'tj' ? 'Кушодани низоми суди электронӣ' : language === 'en' ? 'Open the e-justice system' : 'Открыть систему электронного суда'}
                  className="group text-left rounded-lg outline-none focus-visible:ring-2 focus-visible:ring-theme-gold/70"
                >
                  <span className="text-xs text-theme-textMuted uppercase block group-hover:text-theme-gold transition-colors">
                    {language === 'tj' ? 'Маҷлисҳо' : language === 'en' ? 'Hearings' : 'Заседания'}
                  </span>
                  <span className="text-lg font-bold text-emerald-700 dark:text-emerald-400 stat-value" aria-live="polite">
                    {liveStats ? liveStats.hearings : <span className="skeleton stat-skeleton w-12 h-6 rounded" />}
                  </span>
                </button>
              </div>
            </Reveal>
          </div>

          {/* RIGHT: Live Interactive Court Process Visualizer */}
          <div className="lg:col-span-6">
            <Reveal delay={200}>
              <InteractiveProcessFlow />
            </Reveal>
          </div>

        </div>
      </div>

      {/* Hero advantage cards — three trust signals under the counters */}
      <Reveal delay={520}>
        <div className="mt-8 grid grid-cols-1 sm:grid-cols-3 gap-4 max-w-full">
          {[
            {
              icon: ShieldCheck,
              title: language === 'tj' ? 'Ҳимояи электронии' : language === 'en' ? 'E-signature protection' : 'Защита ЭЦП',
              desc: language === 'tj' ? 'Ҳуҷҷатҳо бо имзои рақамӣ ва 256-bit шифрҳо' : language === 'en' ? 'E-signature + 256-bit encryption' : 'Электронная подпись + 256-битное шифрование',
            },
            {
              icon: Clock,
              title: language === 'tj' ? 'Ҷавоб 3 рӯз' : language === 'en' ? '3-day response' : 'Ответ за 3 дня',
              desc: language === 'tj' ? 'Расмӣ ҷавоб ба давоми 3 рӯзи корӣ' : language === 'en' ? 'Official response within 3 business days' : 'Официальный ответ в течение 3 рабочих дней',
            },
            {
              icon: ArrowUpRight,
              title: language === 'tj' ? 'Онлайн ба ҳама вақт' : language === 'en' ? 'Online 24/7' : 'Онлайн круглосуточно',
              desc: language === 'tj' ? 'Парвандаҳоро дар ҳама вақт баррасӣ кунед' : language === 'en' ? 'Track cases anytime, anywhere' : 'Отслеживайте дела в любое время',
            },
          ].map((card) => (
            <div key={card.title} className="glass glass-card p-4 rounded-xl border border-theme-gold/20 flex flex-col gap-2">
              <div className="p-2 rounded-lg bg-theme-gold/10 text-theme-gold">
                <card.icon size={18} />
              </div>
              <h4 className="text-sm font-semibold text-theme-text">{card.title}</h4>
              <p className="text-xs text-theme-textSec leading-relaxed">{card.desc}</p>
            </div>
          ))}
        </div>
      </Reveal>

      {/* Bottom Scroll Down trigger — glass pill */}
      <div className="px-5 sm:px-8 md:px-12 max-w-7xl mx-auto w-full mt-8 flex justify-between items-center text-xs font-mono text-theme-textMuted glass glass-card rounded-full px-5 sm:px-6 py-2.5">
        <span>SUD.TJ // DIGITAL JUSTICE 2026</span>
        <button
          type="button"
          onClick={onScrollNext}
          className="tap-target flex items-center gap-1.5 text-theme-textSec hover:text-theme-gold transition-colors"
        >
          <span>{language === 'tj' ? 'Ба пеш' : language === 'en' ? 'Explore' : 'Исследовать'}</span>
          <ArrowDown size={13} className={`text-theme-gold ${motionOff ? '' : 'animate-bounce'}`} />
        </button>
      </div>
      </div>
    </section>
  );
};

