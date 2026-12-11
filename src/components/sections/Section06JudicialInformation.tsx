import React, { useState, useEffect } from 'react';
import { Reveal } from '../Reveal';
import { JUDICIAL_ACTS } from '../../data/sudTjData';
import { FileText, ArrowUpRight, CheckCircle2, Newspaper, ExternalLink } from 'lucide-react';
import { useLanguage } from '../../context/LanguageContext';
import { JudicialNewsHub } from '../news/JudicialNewsHub';
import { useGlobalSync } from '../../hooks/useGlobalSync';
import { PRESIDENT_MESSAGE } from '../../data/portalLinks';

interface Section06JudicialInformationProps {
  onOpenActs: () => void;
  onOpenNews: () => void;
}

// Excerpts are plain-text previews: strip any editor HTML so that
// untrusted markup can never execute in the public page (stored XSS).
const stripHtml = (s: string) =>
  (s || '')
    .replace(/<script[\s\S]*?<\/script>/gi, '')
    .replace(/<style[\s\S]*?<\/style>/gi, '')
    .replace(/<[^>]*>/g, '')
    .replace(/&nbsp;/g, ' ')
    .trim();

export const Section06JudicialInformation: React.FC<Section06JudicialInformationProps> = ({
  onOpenActs,
  onOpenNews,
}) => {
  const { language, t } = useLanguage();
  const [news, setNews] = useState<any[]>([]);

  const refetchNews06 = () => {
    fetch('/api/news')
      .then(res => res.ok ? res.json() : [])
      .then(data => setNews(Array.isArray(data) ? data : []))
      .catch(() => setNews([]));
  };
  useEffect(() => { refetchNews06(); }, []);
  useGlobalSync(refetchNews06, 5000);

  const presidentLabel =
    language === 'tj' ? 'Паёмҳои Президент' : language === 'en' ? 'Messages of the President' : 'Послания Президента';
  const presidentAlt =
    language === 'tj'
      ? 'Эмомалӣ Раҳмон, Президенти Ҷумҳурии Тоҷикистон'
      : language === 'en'
        ? 'Emomali Rahmon, President of the Republic of Tajikistan'
        : 'Эмомали Рахмон, Президент Республики Таджикистан';
  const leaderLabel =
    language === 'tj' ? 'Пешвои миллат' : language === 'en' ? 'Leader of the Nation' : 'Лидер нации';

  return (
    <section
      id="information"
      aria-label={t('nav.acts')}
      className="relative section-rhythm px-4 sm:px-8 md:px-12 text-theme-text overflow-hidden select-none"
    >

      <div className="site-container relative z-10 space-y-16">
        {/* Section Header with Liquid Glass UI Pod + Presidential Messages */}
        <Reveal delay={100}>
          <div className="liquid-glass-title-pod p-6 sm:p-8 md:p-10 max-w-5xl mb-8">
            <div className="flex flex-col gap-8 sm:flex-row sm:items-start">
              <div className="min-w-0 flex-1">
                <div className="flex items-center gap-3 font-mono text-xs text-theme-textSec mb-4">
                  <span className="tracking-widest text-theme-gold font-semibold">( 01 )</span>
                  <span className="text-theme-textMuted">[ 001 / 008 ]</span>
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

                <p className="text-sm sm:text-base leading-relaxed text-theme-textSec font-normal max-w-3xl hero-blur-in" style={{ animationDelay: '0.3s' }}>
                  {t('acts.description')}
                </p>
              </div>

              {/* Presidential messages: portrait + caption, whole card is the link. */}
              <a
                href={PRESIDENT_MESSAGE.url}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={presidentLabel}
                className="group mx-auto block w-full max-w-[16rem] shrink-0 rounded-xl outline-none sm:mx-0 sm:w-44 md:w-48 focus-visible:ring-2 focus-visible:ring-theme-gold/70 focus-visible:ring-offset-2 focus-visible:ring-offset-transparent"
              >
                <div className="relative overflow-hidden rounded-xl border border-theme-gold/35 bg-theme-surface/40 shadow-lg transition-transform duration-300 ease-out group-hover:-translate-y-1 group-focus-visible:-translate-y-1">
                  <img
                    src="/images/heroes/rahmon.jpg"
                    alt={presidentAlt}
                    width={320}
                    height={427}
                    loading="lazy"
                    decoding="async"
                    className="aspect-[3/4] w-full object-cover object-top transition-transform duration-500 ease-out group-hover:scale-[1.04]"
                  />
                  <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/45 via-transparent to-transparent" />
                  <span className="absolute left-2 top-2 rounded border border-theme-gold/40 bg-black/35 px-1.5 py-0.5 font-mono text-[9px] uppercase tracking-[0.18em] text-theme-gold">
                    {leaderLabel}
                  </span>
                </div>
                <div className="mt-3 text-center sm:text-left">
                  <p className="text-sm font-semibold text-theme-text transition-colors group-hover:text-theme-gold">
                    {presidentLabel}
                  </p>
                  <span className="mt-1 inline-flex items-center gap-1 font-mono text-2xs uppercase tracking-wider text-theme-textMuted transition-colors group-hover:text-theme-gold">
                    president.tj
                    <ArrowUpRight size={11} />
                  </span>
                </div>
              </a>
            </div>
          </div>
        </Reveal>

        {/* 🌟 FULL JUDICIAL PRESS & MEDIA PORTAL (3D NEWS SLIDER, REGIONAL NEWS & OFFICIAL ANNOUNCEMENTS) */}
        <Reveal delay={200}>
          <JudicialNewsHub onOpenNewsModal={() => onOpenNews()} />
        </Reveal>

        {/* 2-Column Split: Judicial Acts Database & Legal Bank */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          
          {/* Left: Verified Judicial Acts & Plenum Decisions */}
          <div className="lg:col-span-7 flex flex-col justify-between">
            <div className="flex-1 flex flex-col min-h-0">
              <div className="flex items-center justify-between gap-2 mb-4 font-mono text-xs text-theme-textSec">
                <span className="inline-flex items-center gap-2 lg-material lg-chip rounded-lg uppercase tracking-wider px-3 py-1.5 text-xs font-semibold shadow-md" style={{ color: 'var(--accent-gold)' }}>
                  <FileText size={14} />
                  <span>{t('acts.badge')}</span>
                </span>
                <span className="text-xs text-theme-textMuted">SUD.TJ // DATABASE</span>
              </div>

              <div className="flex-1 flex flex-col gap-3 mb-6">
                {JUDICIAL_ACTS.slice(0, 4).map((act, i) => (
                  <Reveal key={act.id} delay={200 + i * 50} className="flex-1">
                    <div
                      onClick={onOpenActs}
                      className="group p-4 glass glass-chip sheen press-tactile hover:border-theme-gold transition-[border-color,background-color,box-shadow] duration-200 cursor-pointer relative overflow-hidden flex flex-col sm:flex-row sm:items-center justify-between gap-3 h-full"
                    >
                      <div>
                        <div className="flex items-center gap-2 text-2xs font-mono text-theme-textMuted mb-1">
                          <span className="text-theme-gold font-semibold uppercase">{act.id}</span>
                          <span>•</span>
                          <span>{act.date}</span>
                        </div>
                        <h4 className="text-xs sm:text-sm font-medium text-theme-text group-hover:text-theme-gold transition-colors line-clamp-1">
                          {language === 'en' ? (act.titleEn || act.titleRu) : language === 'tj' ? act.titleTj : act.titleRu}
                        </h4>
                      </div>

                      <div className="flex items-center gap-2 font-mono text-2xs shrink-0">
                        <span className="inline-flex items-center gap-1 text-emerald-800 dark:text-emerald-400 bg-emerald-600/10 dark:bg-emerald-400/10 px-2 py-0.5 rounded border border-emerald-700/25 dark:border-emerald-400/25 font-medium">
                          <CheckCircle2 size={11} />
                          <span>{t('acts.inForce')}</span>
                        </span>
                        <ArrowUpRight size={13} className="text-theme-textMuted group-hover:text-theme-gold transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
                      </div>
                    </div>
                  </Reveal>
                ))}
              </div>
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

          {/* Right: Press Center, News & "Мизони Қонун" */}
          <div className="lg:col-span-5 flex flex-col justify-between">
            <div className="flex-1 flex flex-col min-h-0">
              <div className="flex items-center justify-between gap-2 mb-4 font-mono text-xs text-theme-textSec">
                <span className="inline-flex items-center gap-2 lg-material lg-chip rounded-lg uppercase tracking-wider px-3 py-1.5 text-xs font-semibold shadow-md" style={{ color: 'var(--accent-gold)' }}>
                  <Newspaper size={14} />
                  <span>{t('contacts.pressTitle')}</span>
                </span>
                <span className="text-xs text-theme-textMuted">«МИЗОНИ ҚОНУН»</span>
              </div>

              <div className="flex-1 flex flex-col gap-3 mb-6">
                {news.length === 0 && <p className="text-sm text-theme-textSec">Нет новостей.</p>}
                {news.slice(0, 3).map((item, idx) => (
                  <Reveal key={item.id} delay={250 + idx * 60} className="flex-1">
                    <div
                      onClick={onOpenNews}
                      className="group p-4 glass glass-chip sheen press-tactile hover:border-theme-gold transition-[border-color,background-color,box-shadow] duration-200 cursor-pointer relative overflow-hidden h-full"
                    >
                      <div className="flex items-center justify-between font-mono text-2xs text-theme-textMuted mb-1.5">
                        <span className="text-theme-gold font-semibold">ПРЕСС-ЦЕНТР</span>
                        <span>{new Date(item.published_at).toLocaleDateString()}</span>
                      </div>
                      <h4 className="text-xs sm:text-sm font-medium text-theme-text group-hover:text-theme-gold transition-colors mb-1 line-clamp-2">
                        {language === 'en' ? (item.title_en || item.title_ru) : language === 'tj' ? (item.title_tj || item.title_ru) : item.title_ru}
                      </h4>
                      <p className="text-xs text-theme-textSec line-clamp-2 leading-relaxed">{stripHtml((language === 'en' ? (item.body_en || item.body_ru) : language === 'tj' ? (item.body_tj || item.body_ru) : item.body_ru) || '')}</p>
                    </div>
                  </Reveal>
                ))}
              </div>
            </div>

            <button
              type="button"
              onClick={onOpenNews}
              className="btn-outline w-full justify-center"
            >
              <span>{t('contacts.ctaPress')}</span>
              <ExternalLink size={13} />
            </button>
          </div>

        </div>
      </div>
    </section>
  );
};
