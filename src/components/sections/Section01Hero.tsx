import React from 'react';
import { ArrowDown, ArrowUpRight, ShieldCheck, Clock } from 'lucide-react';
import { Reveal } from '../Reveal';
import { useLanguage } from '../../context/LanguageContext';
import { useDeviceCapability } from '../../context/DeviceCapabilityContext';
import { InteractiveProcessFlow } from '../digital-court/InteractiveProcessFlow';

interface Section01HeroProps {
  onScrollNext: () => void;
}

export const Section01Hero: React.FC<Section01HeroProps> = ({ onScrollNext }) => {
  const { language, t } = useLanguage();
  const { tier, isReducedMotion } = useDeviceCapability();
  const motionOff = tier === 'low-end' || isReducedMotion;
  // Glass surfaces stay in normal document flow so their backdrop remains
  // stable while the page scrolls.
  return (
    <section
      id="hero"
      aria-label={t('nav.home')}
      className="relative min-h-[78vh] lg:min-h-[84vh] flex flex-col justify-between pt-8 lg:pt-10 pb-8 lg:pb-12 text-theme-text overflow-hidden select-none"
    >
      <div
        className="relative flex flex-1 flex-col justify-between"
        style={{ transformOrigin: '50% 0%' }}
      >
      {/* Background ambient rain */}

      {/* Top Meta Indicator */}
      <div className="px-4 md:px-6 site-container mb-6">
        <Reveal delay={100}>
          <div className="flex flex-col items-center justify-center gap-2 sm:flex-row sm:justify-between font-mono text-theme-textSec text-xs">
            <div className="flex flex-wrap items-center justify-center gap-3">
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

      {/* Main visual: Live Interactive Court Process Visualizer */}
      <div className="px-4 md:px-6 site-container my-auto">
        <div className="grid-12 lg:items-stretch">
          <div className="lg:col-span-12 flex flex-col">
            <Reveal delay={200} className="flex h-full w-full flex-col">
              <InteractiveProcessFlow />
            </Reveal>
          </div>
        </div>
      </div>

      {/* Hero advantage cards — three trust signals under the counters.
          They used to sit outside the site container, so the row ran from edge
          to edge while every other block was inset. Same container, same edges. */}
      <Reveal delay={520} className="px-4 md:px-6 site-container mt-6">
        <div className="cards-3">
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
            <div key={card.title} className="surface surface-card p-4 rounded-xl border border-theme-gold/20 flex flex-col items-center gap-2 text-center">
              <div className="p-2 rounded-lg bg-theme-gold/10 text-theme-goldText">
                <card.icon size={18} />
              </div>
              <h3 className="w-full text-center text-sm font-semibold text-theme-text">{card.title}</h3>
              <p className="w-full text-center text-xs text-theme-textSec leading-relaxed">{card.desc}</p>
            </div>
          ))}
        </div>
      </Reveal>

      {/* Bottom Scroll Down trigger — glass pill, same edges as the grid */}
      <div className="px-4 md:px-6 site-container mt-6">
        <div className="w-full flex flex-col sm:flex-row justify-center sm:justify-between items-center gap-2 text-xs font-mono text-theme-textMuted surface surface-card rounded-3xl sm:rounded-full px-5 sm:px-6 py-3 text-center">
          <span className="text-center">SUD.TJ // DIGITAL JUSTICE 2026</span>
          <button
            type="button"
            onClick={onScrollNext}
            className="tap-target flex items-center gap-2 text-theme-textSec hover:text-theme-goldText transition-colors"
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
