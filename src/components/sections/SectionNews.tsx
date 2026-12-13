import React, { useState, useEffect } from 'react';
import { Reveal } from '../Reveal';
import { Newspaper, ArrowUpRight, ExternalLink } from 'lucide-react';
import { useLanguage } from '../../context/LanguageContext';
import { useGlobalSync } from '../../hooks/useGlobalSync';
import { useDeviceCapability } from '../../context/DeviceCapabilityContext';

interface SectionNewsProps {
  onOpenNews: () => void;
}

const stripHtml = (s: string) =>
  (s || '')
    .replace(/<script[\s\S]*?<\/script>/gi, '')
    .replace(/<style[\s\S]*?<\/style>/gi, '')
    .replace(/<[^>]*>/g, '')
    .replace(/&nbsp;/g, ' ')
    .trim();

/**
 * Press center and news — the second chapter of the portal.
 *
 * It lives on its own so the news feed is not buried at the bottom of the
 * judicial-acts block: the user asked for news in second place, right after
 * contacts.
 */
export const SectionNews: React.FC<SectionNewsProps> = ({ onOpenNews }) => {
  const { language, t } = useLanguage();
  const { tier, isReducedMotion } = useDeviceCapability();
  const motionOff = tier === 'low-end' || isReducedMotion;
  const [news, setNews] = useState<any[]>([]);

  const refetchNews = () => {
    fetch('/api/news')
      .then((res) => (res.ok ? res.json() : []))
      .then((data) => setNews(Array.isArray(data) ? data : []))
      .catch(() => setNews([]));
  };
  useEffect(() => {
    refetchNews();
  }, []);
  useGlobalSync(refetchNews, 5000);

  const titleLead =
    language === 'tj' ? 'Хабарҳо ва ' : language === 'en' ? 'News & ' : 'Новости и ';
  const titleAccent =
    language === 'tj' ? 'маркази матбуот' : language === 'en' ? 'Press Center' : 'пресс-центр';
  const description =
    language === 'tj'
      ? 'Паёмҳо, изҳоротҳо ва маводи расмии маркази матбуоти Суди Олии Ҷумҳурии Тоҷикистон.'
      : language === 'en'
        ? 'Official statements, announcements and press-center materials of the Supreme Court of Tajikistan.'
        : 'Официальные сообщения, заявления и материалы пресс-центра Верховного суда Республики Таджикистан.';
  const emptyLabel =
    language === 'tj' ? 'Хабарҳо нест.' : language === 'en' ? 'No news yet.' : 'Нет новостей.';

  const formatDate = (value: string) => {
    const d = new Date(value);
    return Number.isNaN(d.getTime()) ? '' : d.toLocaleDateString();
  };

  return (
    <section
      id="news"
      aria-label={t('contacts.pressTitle')}
      className="relative section-rhythm px-4 sm:px-8 md:px-12 text-theme-text overflow-hidden select-none"
    >
      <div className="site-container relative z-10 space-y-8">
        <Reveal delay={100}>
          <div className="liquid-glass-title-pod p-6 sm:p-8 md:p-10 max-w-4xl">
            <div className="flex items-center gap-3 font-mono text-xs text-theme-textSec mb-4">
              <span className="tracking-widest text-theme-gold font-semibold">( 02 )</span>
              <span className="text-theme-textMuted">[ 002 / 008 ]</span>
              <span
                className={`w-1.5 h-1.5 rounded-full bg-emerald-400 ml-1 ${motionOff ? '' : 'animate-pulse'}`}
              />
              <span className="text-2xs text-theme-textMuted tracking-wider uppercase hidden sm:inline">
                {t('contacts.pressTitle')}
              </span>
            </div>

            <h2 className="public-section-title text-3xl sm:text-5xl md:text-6xl font-medium tracking-tight mb-4 drop-shadow-sm text-theme-text">
              {titleLead}
              <span className="italic font-light text-theme-gold">{titleAccent}</span>
            </h2>

            <p className="text-sm sm:text-base leading-relaxed text-theme-textSec font-normal max-w-2xl">
              {description}
            </p>
          </div>
        </Reveal>

        <Reveal delay={200}>
          {news.length === 0 ? (
            <div className="content-card p-6 flex items-center gap-3 text-sm text-theme-textSec">
              <Newspaper size={18} className="text-theme-gold shrink-0" />
              <span>{emptyLabel}</span>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {news.slice(0, 3).map((item: any, idx: number) => (
                <Reveal key={item.id} delay={200 + idx * 60} className="h-full">
                  <button
                    type="button"
                    onClick={onOpenNews}
                    className="group flex h-full w-full flex-col rounded-2xl glass glass-card p-5 text-left press-tactile hover:border-theme-gold transition-[border-color,background-color,box-shadow] duration-200 outline-none focus-visible:ring-2 focus-visible:ring-theme-gold/70 focus-visible:ring-offset-2 focus-visible:ring-offset-transparent"
                  >
                    <div className="flex items-center justify-between gap-3 font-mono text-2xs text-theme-textMuted mb-2">
                      <span className="text-theme-gold font-semibold uppercase">
                        {language === 'tj' ? 'МАРКАЗИ МАТБУОТ' : language === 'en' ? 'PRESS CENTER' : 'ПРЕСС-ЦЕНТР'}
                      </span>
                      <span className="shrink-0">{formatDate(item.published_at)}</span>
                    </div>
                    <h3 className="text-sm sm:text-base font-medium text-theme-text group-hover:text-theme-gold transition-colors mb-2 line-clamp-2">
                      {language === 'en'
                        ? item.title_en || item.title_ru
                        : language === 'tj'
                          ? item.title_tj || item.title_ru
                          : item.title_ru}
                    </h3>
                    <p className="text-xs text-theme-textSec line-clamp-3 leading-relaxed">
                      {stripHtml(
                        (language === 'en'
                          ? item.body_en || item.body_ru
                          : language === 'tj'
                            ? item.body_tj || item.body_ru
                            : item.body_ru) || ''
                      )}
                    </p>
                    <span className="mt-auto pt-4 inline-flex items-center gap-1.5 font-mono text-2xs uppercase tracking-wider text-theme-gold">
                      {language === 'tj' ? 'Хондан' : language === 'en' ? 'Read' : 'Читать'}
                      <ArrowUpRight
                        size={12}
                        className="transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
                      />
                    </span>
                  </button>
                </Reveal>
              ))}
            </div>
          )}
        </Reveal>

        <Reveal delay={350}>
          <button type="button" onClick={onOpenNews} className="btn-outline w-full justify-center">
            <span>{t('contacts.ctaPress')}</span>
            <ExternalLink size={13} />
          </button>
        </Reveal>
      </div>
    </section>
  );
};
