import React, { useEffect, useMemo, useRef } from 'react';
import { Link } from 'react-router-dom';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import SplitType from 'split-type';
import { LibraryBig, ArrowRight } from 'lucide-react';
import { Reveal } from '../Reveal';
import { useLanguage } from '../../context/LanguageContext';
import { InteractiveLawBook } from './InteractiveLawBook';
import { useShelfBooks } from './LawBookshelf';
import './LegislativeLibrary.css';

export const LegislativeLibrary: React.FC = () => {
  const { language, t } = useLanguage();
  const rootRef = useRef<HTMLElement>(null);
  const titleRef = useRef<HTMLHeadingElement>(null);
  const splitRef = useRef<SplitType | null>(null);

  // Featured showcase follows admin-managed books; the full collection
  // lives in the standalone e-library (/library) — no duplication.
  const shelfBooks = useShelfBooks();
  const showcaseBooks = useMemo(() => shelfBooks.slice(0, 3), [shelfBooks]);

  // Split-Type animated title (re-split on language change). Split by words,
  // not chars: per-character inline-block spans create a break opportunity
  // between every letter, so the browser could tear a word across lines
  // ("Ре / спублики") once the title wrapped.
  useEffect(() => {
    if (typeof window === 'undefined') return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    gsap.registerPlugin(ScrollTrigger);
    if (splitRef.current) {
      splitRef.current.revert();
      splitRef.current = null;
    }
    let split: SplitType | null = null;
    if (titleRef.current) {
      split = new SplitType(titleRef.current, { types: 'words' });
      splitRef.current = split;
      gsap.from(split.words || [], {
        yPercent: 55,
        opacity: 0,
        rotateX: -55,
        stagger: 0.07,
        duration: 0.6,
        ease: 'power3.out',
        scrollTrigger: { trigger: rootRef.current, start: 'top 82%' },
      });
    }
    return () => {
      if (splitRef.current) {
        splitRef.current.revert();
        splitRef.current = null;
      }
      ScrollTrigger.getAll().forEach((st) => {
        if (st.trigger === rootRef.current) st.kill();
      });
    };
  }, [language]);

  return (
    <section
      id="legislative-library"
      aria-label={t('leglib.badge')}
      ref={rootRef}
      className="relative py-10 lg:py-14 px-4 md:px-6 text-theme-text overflow-hidden select-none"
    >

      <div className="site-container relative z-10 space-y-8">
        {/* Section Header with Liquid Glass UI Pod */}
        <Reveal delay={100}>
          <div className="title-pod w-full p-5 sm:p-6 md:p-8 mb-6">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full border border-theme-gold/30 bg-theme-gold/10 text-theme-goldText font-mono text-2xs font-bold uppercase tracking-wider mb-4">
              <LibraryBig size={13} />
              <span>{t('leglib.badge')}</span>
            </div>

            <h2
              ref={titleRef}
              className="public-section-title text-3xl sm:text-5xl md:text-6xl font-medium leading-[1.12] tracking-tight mb-4 text-theme-text drop-shadow-sm"
            >
              {t('leglib.title1')}{' '}
              <span className="italic font-light text-theme-gold">{t('leglib.title1Italic')}</span>{' '}
              {t('leglib.title2')}
            </h2>

            <p className="w-full text-sm sm:text-base leading-relaxed text-theme-textSec font-normal">
              {t('leglib.description')}
            </p>
          </div>
        </Reveal>

        <InteractiveLawBook books={showcaseBooks} />

        <Reveal delay={200}>
          <Link
            to="/library"
            className="group flex w-full flex-col sm:flex-row items-center justify-center gap-3 surface surface-card px-4 py-3 border-theme-gold/50 hover:bg-[var(--surface-fill-hover)] transition-colors text-center"
          >
            <LibraryBig size={20} className="text-theme-gold shrink-0" />
            <span className="text-center">
              <span className="block text-center font-serif font-bold text-base sm:text-lg text-theme-text group-hover:text-theme-gold transition-colors">
                {language === 'tj'
                  ? 'Китобхонаи электронии суд — Ҳамаи китобҳо'
                  : language === 'en'
                  ? 'Electronic Court Library — All Books'
                  : 'Электронная библиотека суда — Все книги'}
              </span>
              <span className="block text-center font-mono text-2xs text-theme-textSec">
                {language === 'tj'
                  ? `Забонҳо • Кодексҳо • Санадҳо — ${shelfBooks.length}`
                  : language === 'en'
                  ? `Laws • Codes • Acts — ${shelfBooks.length}`
                  : `Законы • Кодексы • Акты — ${shelfBooks.length}`}
              </span>
            </span>
            <ArrowRight size={18} className="text-theme-gold transition-transform group-hover:translate-x-1" />
          </Link>
        </Reveal>
      </div>
    </section>
  );
};

export default LegislativeLibrary;
