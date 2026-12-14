import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Reveal } from '../Reveal';
import { Newspaper, ArrowUpRight, ExternalLink, ChevronRight } from 'lucide-react';
import { useLanguage } from '../../context/LanguageContext';
import { useGlobalSync } from '../../hooks/useGlobalSync';
import { useDeviceCapability } from '../../context/DeviceCapabilityContext';
import { Judicial3DNewsSlider } from '../news/Judicial3DNewsSlider';
import { toReadableTitle } from '../../lib/textCase';

interface SectionNewsProps {
  onOpenNews: () => void;
}

/**
 * Press center and news — the second chapter of the portal.
 *
 * The lead story is the same 3D carousel the news hub uses, so the front page
 * shows the real editorial weight of the press centre instead of three equal
 * cards. Underneath sits a compact headline list: the carousel is for the
 * featured story, the list is for scanning.
 */
export const SectionNews: React.FC<SectionNewsProps> = ({ onOpenNews }) => {
  const { language, t } = useLanguage();
  const { tier, isReducedMotion } = useDeviceCapability();
  const motionOff = tier === 'low-end' || isReducedMotion;
  const navigate = useNavigate();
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
  const latestLabel =
    language === 'tj' ? 'Хабарҳои охирин' : language === 'en' ? 'Latest headlines' : 'Последние заголовки';
  const allLabel =
    language === 'tj' ? 'Ҳамаи хабарҳо' : language === 'en' ? 'All news' : 'Все новости';

  const formatDate = (value: string) => {
    const d = new Date(value);
    return Number.isNaN(d.getTime()) ? '' : d.toLocaleDateString();
  };

  const headlineTitle = (item: any) =>
    language === 'en'
      ? item.title_en || item.title_ru
      : language === 'tj'
        ? item.title_tj || item.title_ru
        : item.title_ru;

  /**
   * A carousel slide links to a news article (`/news/<slug>`), an uploaded
   * file (`/uploads/...`) or an external press release. Router navigation is
   * only right for the first case: an upload must be served by the server and
   * an external link leaves the portal.
   */
  const openSlide = (item: any) => {
    const raw = typeof item?.url === 'string' ? item.url.trim() : '';
    if (!raw) {
      onOpenNews();
      return;
    }
    if (raw.startsWith('/news')) {
      navigate(raw);
      return;
    }
    if (raw.startsWith('/') || /^https?:\/\//i.test(raw)) {
      window.location.assign(raw);
      return;
    }
    onOpenNews();
  };

  const openHeadline = (item: any) => {
    if (item?.slug) navigate(`/news/${item.slug}`);
    else onOpenNews();
  };

  return (
    <section
      id="news"
      aria-label={t('contacts.pressTitle')}
      className="relative section-rhythm px-4 md:px-6 text-theme-text overflow-hidden select-none"
    >
      <div className="site-container relative z-10 space-y-6">
        <Reveal delay={100}>
          <div className="title-pod p-5 sm:p-6 md:p-8 max-w-4xl">
            <div className="flex items-center gap-3 font-mono text-xs text-theme-textSec mb-4">
              <span className="tracking-widest text-theme-gold font-semibold">( 02 )</span>
              <span className="text-theme-textMuted">[ 002 / 008 ]</span>
              <span
                className={`w-1.5 h-1.5 rounded-full bg-status-success ml-1 ${motionOff ? '' : 'animate-pulse'}`}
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

        {/* The carousel loads /api/slider-3d itself and falls back to the
            bundled slides, so the first screen never waits for the feed. */}
        <Reveal delay={200}>
          <div className="surface surface-panel p-3 sm:p-4">
            <Judicial3DNewsSlider onOpenNewsItem={openSlide} onOpenAllNews={onOpenNews} />
          </div>
        </Reveal>

        <Reveal delay={300}>
          <div className="surface surface-panel p-4 sm:p-5">
            <div className="mb-3 flex items-center justify-between gap-3">
              <span className="font-mono text-2xs uppercase tracking-widest text-theme-textMuted">
                {latestLabel}
              </span>
              <button
                type="button"
                onClick={onOpenNews}
                className="tap-target inline-flex items-center gap-1 font-mono text-2xs font-semibold text-theme-goldText transition-colors hover:text-theme-gold"
              >
                <span>{allLabel}</span>
                <ChevronRight size={12} aria-hidden="true" />
              </button>
            </div>

            {news.length === 0 ? (
              <div className="flex items-center gap-3 py-2 text-sm text-theme-textSec">
                <Newspaper size={18} className="text-theme-gold shrink-0" aria-hidden="true" />
                <span>{emptyLabel}</span>
              </div>
            ) : (
              <ul className="m-0 grid list-none gap-2 p-0 sm:grid-cols-3">
                {news.slice(0, 3).map((item: any) => (
                  <li key={item.id} className="min-w-0">
                    <button
                      type="button"
                      onClick={() => openHeadline(item)}
                      className="group flex h-full min-h-[44px] w-full flex-col gap-1 rounded-xl border border-transparent px-2 py-2 text-left transition-colors hover:border-theme-border hover:bg-theme-surface/60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-theme-gold/70"
                    >
                      <span className="flex items-center justify-between gap-2 font-mono text-2xs text-theme-textMuted">
                        <span>{formatDate(item.published_at)}</span>
                        <ArrowUpRight
                          size={12}
                          aria-hidden="true"
                          className="shrink-0 text-theme-textMuted transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
                        />
                      </span>
                      <span className="block text-sm leading-snug text-theme-text transition-colors group-hover:text-theme-goldText line-clamp-2">
                        {toReadableTitle(headlineTitle(item) || '')}
                      </span>
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </div>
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
