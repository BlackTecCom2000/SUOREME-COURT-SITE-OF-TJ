import React from 'react';
import { ArrowDown, ArrowUpRight, ShieldCheck, Sparkles, FileText, Clock, Building2, CalendarDays } from 'lucide-react';
import { Reveal } from '../Reveal';
import { useLanguage } from '../../context/LanguageContext';
import { useDeviceCapability } from '../../context/DeviceCapabilityContext';
import { InteractiveProcessFlow } from '../digital-court/InteractiveProcessFlow';

interface Section01HeroProps {
  onOpenESud: () => void;
  onOpenSection: (tab: 'courts' | 'acts' | 'hearings') => void;
  onOpenFiling?: () => void;
  onScrollNext: () => void;
}

export const Section01Hero: React.FC<Section01HeroProps> = ({
  onOpenESud,
  onOpenSection,
  onOpenFiling,
  onScrollNext,
}) => {
  const { language, t } = useLanguage();
  const { tier, isReducedMotion } = useDeviceCapability();
  const motionOff = tier === 'low-end' || isReducedMotion;
  // Glass surfaces stay in normal document flow so their backdrop remains
  // stable while the page scrolls.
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
              <span className="tracking-widest text-theme-gold font-semibold">( 07 )</span>
              <span className="text-theme-textMuted">[ 007 / 008 ]</span>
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
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 lg:items-stretch">
          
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

            {/* Quick destinations remain useful when the live API is unavailable. */}
            <Reveal delay={450}>
              <div className="mt-6 grid grid-cols-1 gap-2.5 sm:grid-cols-3">
                {[
                  {
                    tab: 'courts' as const,
                    icon: Building2,
                    label: language === 'tj' ? 'Судҳо' : language === 'en' ? 'Courts' : 'Суды',
                    detail: language === 'tj' ? 'Сохтори судӣ' : language === 'en' ? 'Court system' : 'Судебная система',
                  },
                  {
                    tab: 'acts' as const,
                    icon: FileText,
                    label: language === 'tj' ? 'Санадҳо' : language === 'en' ? 'Court acts' : 'Судебные акты',
                    detail: language === 'tj' ? 'Феҳристи санадҳо' : language === 'en' ? 'Acts register' : 'Реестр актов',
                  },
                  {
                    tab: 'hearings' as const,
                    icon: CalendarDays,
                    label: language === 'tj' ? 'Маҷлисҳо' : language === 'en' ? 'Hearings' : 'Заседания',
                    detail: language === 'tj' ? 'Ҷадвали маҷлисҳо' : language === 'en' ? 'Hearing schedule' : 'Расписание заседаний',
                  },
                ].map((item) => (
                  <button
                    key={item.tab}
                    type="button"
                    onClick={() => onOpenSection(item.tab)}
                    className="hero-shortcut group flex min-h-[76px] items-center gap-3 rounded-xl border border-theme-border bg-[var(--surface-solid-alt)] px-3 py-3 text-left outline-none transition-[transform,border-color,background-color] duration-200 hover:-translate-y-0.5 hover:border-theme-gold/50 focus-visible:ring-2 focus-visible:ring-theme-gold/70"
                  >
                    <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-theme-gold/10 text-theme-gold">
                      <item.icon size={17} aria-hidden="true" />
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="block text-sm font-semibold leading-tight text-theme-text">{item.label}</span>
                      <span className="mt-1 block text-[11px] leading-tight text-theme-textMuted">{item.detail}</span>
                    </span>
                    <ArrowUpRight size={14} className="shrink-0 text-theme-textMuted transition-transform duration-200 group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-theme-gold" aria-hidden="true" />
                  </button>
                ))}
              </div>
            </Reveal>
          </div>

          {/* RIGHT: Live Interactive Court Process Visualizer.
              The column stretches to the left column's height so the two big
              cards end on the same line instead of a tall card beside a short one. */}
          <div className="lg:col-span-6 flex flex-col">
            <Reveal delay={200} className="flex h-full w-full flex-col">
              <InteractiveProcessFlow />
            </Reveal>
          </div>

        </div>
      </div>

      {/* Hero advantage cards — three trust signals under the counters.
          They used to sit outside the site container, so the row ran from edge
          to edge while every other block was inset. Same container, same edges. */}
      <Reveal delay={520} className="px-4 sm:px-8 md:px-12 site-container mt-8">
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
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
              <h3 className="text-sm font-semibold text-theme-text">{card.title}</h3>
              <p className="text-xs text-theme-textSec leading-relaxed">{card.desc}</p>
            </div>
          ))}
        </div>
      </Reveal>

      {/* Bottom Scroll Down trigger — glass pill, same edges as the grid */}
      <div className="px-4 sm:px-8 md:px-12 site-container mt-8">
        <div className="w-full flex justify-between items-center text-xs font-mono text-theme-textMuted glass glass-card rounded-full px-5 sm:px-6 py-2.5">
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
      </div>
    </section>
  );
};

