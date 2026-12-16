import React from 'react';
import { Reveal } from '../Reveal';
import { JUDICIAL_ACTS } from '../../data/sudTjData';
import { FileText, ArrowUpRight, CheckCircle2 } from 'lucide-react';
import { useLanguage } from '../../context/LanguageContext';

interface Section06JudicialInformationProps {
  onOpenActs: () => void;
}

export const Section06JudicialInformation: React.FC<Section06JudicialInformationProps> = ({
  onOpenActs,
}) => {
  const { language, t } = useLanguage();

  return (
    <section
      id="information"
      aria-label={t('nav.acts')}
      className="relative section-rhythm px-4 md:px-6 text-theme-text overflow-hidden select-none"
    >

      <div className="site-container relative z-10 space-y-8">
        {/* Section header pod. The President now lives beside the contacts
            header and the news feed has its own second chapter, so this pod
            stands alone. */}
        <Reveal delay={100}>
          <div className="title-pod w-full p-5 sm:p-6 md:p-8 text-center">
            <div className="flex flex-wrap items-center justify-center gap-3 font-mono text-xs text-theme-textSec mb-4">
              <span className="tracking-widest text-theme-gold font-semibold">( 03 )</span>
              <span className="text-theme-textMuted">[ 003 / 008 ]</span>
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse ml-1" />
              <span className="text-2xs text-theme-textMuted tracking-wider uppercase hidden sm:inline">
                {t('acts.badge')}
              </span>
            </div>

            <h2 className="public-section-title text-3xl sm:text-5xl md:text-6xl font-medium tracking-tight mb-4 drop-shadow-sm text-theme-text hero-blur-in" style={{ animationDelay: '0.15s' }}>
              {t('acts.title1')}{' '}
              <span className="italic font-light text-theme-gold">
                {t('acts.title1Italic')}
              </span>{' '}
              {t('acts.title2')}
            </h2>

            <p className="w-full text-center text-sm sm:text-base leading-relaxed text-theme-textSec font-normal hero-blur-in" style={{ animationDelay: '0.3s' }}>
              {t('acts.description')}
            </p>
          </div>
        </Reveal>

        {/* Judicial acts database — full width now that the press center has
            moved to chapter 02. */}
        <Reveal delay={200}>
          <div>
            <div className="flex flex-col sm:flex-row items-center justify-center gap-2 mb-4 font-mono text-xs text-theme-textSec text-center">
              <span className="inline-flex items-center gap-2 lg-material lg-chip rounded-lg uppercase tracking-wider px-3 py-2 text-xs font-semibold shadow-md" style={{ color: 'var(--accent-gold)' }}>
                <FileText size={14} />
                <span>{t('acts.badge')}</span>
              </span>
              <span className="text-xs text-theme-textMuted hidden xl:inline">SUD.TJ // DATABASE</span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-3 mb-6">
              {JUDICIAL_ACTS.slice(0, 4).map((act, i) => (
                <Reveal key={act.id} delay={200 + i * 50} className="h-full">
                  <button
                    type="button"
                    onClick={onOpenActs}
                    className="group w-full text-center p-4 surface surface-chip sheen press-tactile hover:border-theme-gold transition-[border-color,background-color,box-shadow] duration-200 cursor-pointer relative overflow-hidden flex flex-col items-center gap-3 h-full outline-none focus-visible:ring-2 focus-visible:ring-theme-gold/70 focus-visible:ring-offset-2 focus-visible:ring-offset-transparent"
                  >
                    <div className="w-full">
                      <div className="flex flex-wrap items-center justify-center gap-2 text-2xs font-mono text-theme-textMuted mb-1">
                        <span className="text-theme-gold font-semibold uppercase">{act.id}</span>
                        <span>•</span>
                        <span className="text-theme-textSec">{act.date}</span>
                      </div>
                      <h3 className="w-full text-center text-xs sm:text-sm font-medium text-theme-text group-hover:text-theme-goldText transition-colors leading-snug">
                        {language === 'en' ? (act.titleEn || act.titleRu) : language === 'tj' ? (act.titleTj || act.titleRu) : act.titleRu}
                      </h3>
                    </div>

                    <div className="mt-auto w-full flex flex-wrap items-center justify-center gap-2 font-mono text-2xs">
                      <span className="inline-flex items-center gap-1 text-emerald-800 dark:text-emerald-400 bg-emerald-600/10 dark:bg-emerald-400/10 px-2 py-1 rounded border border-emerald-700/25 dark:border-emerald-400/25 font-medium">
                        <CheckCircle2 size={11} />
                        <span>{t('acts.inForce')}</span>
                      </span>
                      <ArrowUpRight size={13} className="text-theme-textMuted group-hover:text-theme-gold transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
                    </div>
                  </button>
                </Reveal>
              ))}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <button
                type="button"
                onClick={onOpenActs}
                className="btn-secondary w-full justify-center"
              >
                <FileText size={14} />
                <span>{t('acts.ctaOpenBank')}</span>
              </button>
              <button
                type="button"
                onClick={() => onOpenActs()}
                className="btn-outline w-full justify-center"
              >
                <span>{language === 'tj' ? 'Санадҳои Қонунгузорӣ (24)' : language === 'en' ? 'Legislation & Codes (24)' : 'Законодательные акты (24)'}</span>
                <ArrowUpRight size={14} />
              </button>
            </div>
          </div>
        </Reveal>
      </div>
    </section>
  );
};
