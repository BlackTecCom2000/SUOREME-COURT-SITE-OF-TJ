import React, { useState, useEffect } from 'react';
import { Reveal } from '../Reveal';
import { JUDICIAL_ACTS } from '../../data/sudTjData';
import { FileText, ArrowUpRight, CheckCircle2, Newspaper, ExternalLink } from 'lucide-react';
import { useLanguage } from '../../context/LanguageContext';
import { useGlobalSync } from '../../hooks/useGlobalSync';
import { PRESIDENT_MESSAGE } from '../../data/portalLinks';

interface Section06JudicialInformationProps {
  onOpenActs: () => void;
  onOpenNews: () => void;
}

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

  const presidentLinks = [
    { url: 'https://president.tj/meetings', label: language === 'tj' ? 'Мулоқотҳо' : language === 'en' ? 'Meetings' : 'Встречи' },
    { url: 'https://president.tj/speeches', label: language === 'tj' ? 'Суханрониҳо' : language === 'en' ? 'Speeches' : 'Выступления' },
    { url: 'https://president.tj/missives', label: language === 'tj' ? 'Паёмҳо' : language === 'en' ? 'Missives' : 'Послания' },
  ];

  return (
    <section
      id="information"
      aria-label={t('nav.acts')}
      className="relative section-rhythm px-4 sm:px-8 md:px-12 text-theme-text overflow-hidden select-none"
    >

      <div className="site-container relative z-10 space-y-16">
        {/* Section header pod and Presidential card: two separate glass surfaces, side by side */}
        <Reveal delay={100}>
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-stretch mb-12">
            {/* Header pod */}
            <div className="lg:col-span-8 xl:col-span-9 liquid-glass-title-pod p-6 sm:p-8 md:p-10">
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

            {/* Presidential card — separate glass card, equal height with the header pod */}
            <div className="lg:col-span-4 xl:col-span-3 flex">
              <div className="flex w-full flex-col overflow-hidden rounded-2xl glass">
                <a
                  href={PRESIDENT_MESSAGE.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={presidentLabel}
                  className="group relative block aspect-[5/6] w-full overflow-hidden outline-none focus-visible:ring-2 focus-visible:ring-theme-gold/70 sm:aspect-[16/10] lg:aspect-auto lg:min-h-[11rem] lg:flex-1"
                >
                  {/* The official portrait is 5:6. Cropped into a short landscape
                      strip it lost the subject at the chest, so a phone gets the
                      portrait almost whole; the wide window keeps the head
                      centred instead of slicing it. */}
                  <img
                    src="/images/heroes/rahmon-official.jpg"
                    alt={presidentAlt}
                    width={1712}
                    height={2048}
                    loading="lazy"
                    decoding="async"
                    className="absolute inset-0 h-full w-full object-cover object-[50%_16%] transition-transform duration-500 ease-out group-hover:scale-[1.03] lg:object-[50%_12%]"
                  />
                  <span className="absolute left-2 top-2 inline-flex items-center gap-1.5 rounded-md bg-black/80 px-2 py-1 font-mono text-[10px] font-semibold uppercase tracking-[0.14em] text-amber-200 ring-1 ring-white/20">
                    <span className="h-1 w-1 rounded-full bg-theme-gold" aria-hidden="true" />
                    {leaderLabel}
                  </span>
                </a>
                <div className="px-3 py-2.5">
                  <p className="truncate text-xs font-semibold text-theme-text sm:text-sm">
                    {presidentLabel}
                  </p>
                  <div className="mt-2 grid grid-cols-3 gap-1.5">
                    {presidentLinks.map((link) => (
                      <a
                        key={link.url}
                        href={link.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="group/link flex min-h-[44px] flex-col items-center justify-center gap-0.5 rounded-lg border border-theme-border px-1 py-1 text-center font-mono text-[9px] uppercase tracking-wider text-theme-textSec outline-none transition-colors hover:border-theme-gold hover:text-theme-gold focus-visible:ring-2 focus-visible:ring-theme-gold/70"
                      >
                        <span className="leading-tight">{link.label}</span>
                        <ArrowUpRight size={10} className="shrink-0 transition-transform group-hover/link:-translate-y-0.5 group-hover/link:translate-x-0.5" />
                      </a>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </Reveal>

        {/* 2-Column Split: Judicial Acts Database & Legal Bank */}
        <Reveal delay={200}>
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
            {/* Left: Verified Judicial Acts & Plenum Decisions */}
            <div className="lg:col-span-7 flex flex-col justify-between">
              <div className="flex-1 flex flex-col min-h-0">
                <div className="flex items-center justify-between gap-2 mb-4 font-mono text-xs text-theme-textSec">
                  <span className="inline-flex items-center gap-2 lg-material lg-chip rounded-lg uppercase tracking-wider px-3 py-1.5 text-xs font-semibold shadow-md" style={{ color: 'var(--accent-gold)' }}>
                    <FileText size={14} />
                    <span>{t('acts.badge')}</span>
                  </span>
                  <span className="text-xs text-theme-textMuted hidden xl:inline">SUD.TJ // DATABASE</span>
                </div>

                <div className="flex-1 flex flex-col gap-3 mb-6">
                  {JUDICIAL_ACTS.slice(0, 4).map((act, i) => (
                    <Reveal key={act.id} delay={200 + i * 50} className="flex-1">
                      <button
                        type="button"
                        onClick={onOpenActs}
                        className="group w-full text-left p-4 glass glass-chip sheen press-tactile hover:border-theme-gold transition-[border-color,background-color,box-shadow] duration-200 cursor-pointer relative overflow-hidden flex flex-col sm:flex-row sm:items-center justify-between gap-3 h-full outline-none focus-visible:ring-2 focus-visible:ring-theme-gold/70 focus-visible:ring-offset-2 focus-visible:ring-offset-transparent"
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
                      </button>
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
                  <span className="text-xs text-theme-textMuted hidden xl:inline">«МИЗОНИ ҚОНУН»</span>
                </div>

                <div className="flex-1 flex flex-col gap-3 mb-6">
                  {news.length === 0 && (
                    <p className="text-sm text-theme-textSec">
                      {language === 'tj' ? 'Хабарҳо нест.' : language === 'en' ? 'No news yet.' : 'Нет новостей.'}
                    </p>
                  )}
                  {news.slice(0, 3).map((item: any, idx: number) => (
                    <Reveal key={item.id} delay={250 + idx * 60} className="flex-1">
                      <button
                        type="button"
                        onClick={onOpenNews}
                        className="group w-full text-left p-4 glass glass-chip sheen press-tactile hover:border-theme-gold transition-[border-color,background-color,box-shadow] duration-200 cursor-pointer relative overflow-hidden h-full outline-none focus-visible:ring-2 focus-visible:ring-theme-gold/70 focus-visible:ring-offset-2 focus-visible:ring-offset-transparent"
                      >
                        <div className="flex items-center justify-between font-mono text-2xs text-theme-textMuted mb-1.5">
                          <span className="text-theme-gold font-semibold">
                            {language === 'tj' ? 'МАРКАЗИ МАТБУОТ' : language === 'en' ? 'PRESS CENTER' : 'ПРЕСС-ЦЕНТР'}
                          </span>
                          <span>{new Date(item.published_at).toLocaleDateString()}</span>
                        </div>
                        <h4 className="text-xs sm:text-sm font-medium text-theme-text group-hover:text-theme-gold transition-colors mb-1 line-clamp-2">
                          {language === 'en' ? (item.title_en || item.title_ru) : language === 'tj' ? (item.title_tj || item.title_ru) : item.title_ru}
                        </h4>
                        <p className="text-xs text-theme-textSec line-clamp-2 leading-relaxed">{stripHtml((language === 'en' ? (item.body_en || item.body_ru) : language === 'tj' ? (item.body_tj || item.body_ru) : item.body_ru) || '')}</p>
                      </button>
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
        </Reveal>
      </div>
    </section>
  );
};
