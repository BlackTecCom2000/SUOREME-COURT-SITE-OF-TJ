import React, { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowUpRight, Landmark, Search, ScrollText, Sparkles, X } from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';
import { usePageMeta } from '../hooks/usePageMeta';
import { Breadcrumbs } from '../components/Breadcrumbs';
import { HeroImage } from '../components/HeroImage';
import { HERO_CATEGORIES, heroCategoryLabel, type HeroRow } from '../hooks/useHeroes';
import { HEROES } from '../data/heroes';
import { heroPortraitFor, heroPortraitNote } from '../data/heroPortraits';
import { Reveal } from '../components/Reveal';

const L = (language: string, tj: string, ru: string, en: string) =>
  language === 'tj' ? tj : language === 'en' ? en : ru;

interface CategoryCount {
  category: string;
  n: number;
  official?: number | null;
}

const initialsOf = (name: string) => {
  const parts = (name || '').trim().split(/\s+/).filter(Boolean);
  if (!parts.length) return '—';
  return (parts[0][0] || '') + (parts.length > 1 ? parts[parts.length - 1][0] : '');
};

const yearsOf = (row: HeroRow) => {
  const b = (row.birth_date || '').match(/(\d{4})/);
  const d = (row.death_date || '').match(/(\d{4})/);
  if (b && d) return `${b[1]} – ${d[1]}`;
  return b ? b[1] : '';
};

const fallbackRows: HeroRow[] = HEROES.map((hero, index) => {
  const [birth, death] = hero.ru.years.split(/\s*[–—-]\s*/);
  const category = hero.id === 'ayni' || hero.id === 'tursunzoda' ? 'writer'
    : hero.id === 'gafurov' ? 'scientist' : 'statesman';
  return {
    id: index + 1,
    slug: hero.id,
    name_ru: hero.ru.name,
    name_tj: hero.tj.name,
    name_en: hero.en.name,
    profession_ru: hero.ru.title,
    profession_tj: hero.tj.title,
    profession_en: hero.en.title,
    category,
    is_official_hero: 1,
    birth_date: birth || null,
    death_date: death || null,
    bio_ru: hero.ru.bio.join('\n\n'),
    bio_tj: hero.tj.bio.join('\n\n'),
    bio_en: hero.en.bio.join('\n\n'),
    hero_decree_ru: hero.ru.decree,
    hero_decree_tj: hero.tj.decree,
    hero_decree_en: hero.en.decree,
    portrait_url: hero.portrait,
    confidence: 'verified',
  };
});

/**
 * Қаҳрамонони Тоҷикистон — the archive of historical personalities.
 * Reads the CMS table `heroes`; every card links to the full biography with
 * timeline and sources.
 */
export const HeroesPage: React.FC = () => {
  const { language } = useLanguage();
  usePageMeta(
    L(language, 'Қаҳрамонони Тоҷикистон', 'Герои Таджикистана', 'Heroes of Tajikistan'),
    L(
      language,
      'Биографии шахсониятҳои таърихӣ, давлатӣ, илмӣ ва фарҳангии Тоҷикистон бо манбаъҳои расмӣ',
      'Биографии исторических, государственных, научных и культурных деятелей Таджикистана с указанием источников',
      'Biographies of historical, state, scientific and cultural figures of Tajikistan with verified sources'
    )
  );

  const [rows, setRows] = useState<HeroRow[]>([]);
  const [counts, setCounts] = useState<CategoryCount[]>([]);
  const [category, setCategory] = useState('');
  const [q, setQ] = useState('');
  const [officialOnly, setOfficialOnly] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [usingFallback, setUsingFallback] = useState(false);

  useEffect(() => {
    fetch('/api/heroes/categories')
      .then((r) => (r.ok ? r.json() : Promise.reject(new Error('request failed'))))
      .then((c: CategoryCount[]) => setCounts(Array.isArray(c) ? c : []))
      .catch(() => setCounts(HERO_CATEGORIES.filter((c) => c.id !== 'official-hero').map((c) => ({
        category: c.id,
        n: fallbackRows.filter((row) => row.category === c.id).length,
      }))));
  }, []);

  useEffect(() => {
    const params = new URLSearchParams();
    if (category) params.set('category', category);
    if (officialOnly) params.set('official', '1');
    if (q.trim().length >= 2) params.set('q', q.trim());
    const controller = new AbortController();
    const timer = window.setTimeout(() => {
      setLoading(true);
      setError('');
      fetch(`/api/heroes?${params.toString()}`, { signal: controller.signal })
        .then((r) => (r.ok ? r.json() : Promise.reject(new Error('request failed'))))
        .then((data: HeroRow[]) => {
          setRows(Array.isArray(data) ? data : []);
          setUsingFallback(false);
          setLoading(false);
        })
        .catch((e) => {
          if (e?.name === 'AbortError') return;
          setRows(fallbackRows);
          setUsingFallback(true);
          setError(L(language, 'Нусхаи маҳаллӣ нишон дода мешавад.', 'Показана сохранённая версия каталога.', 'Showing the saved catalog.'));
          setLoading(false);
        });
    }, q ? 250 : 0);
    return () => {
      controller.abort();
      window.clearTimeout(timer);
    };
  }, [category, officialOnly, q, language]);

  const total = useMemo(() => counts.reduce((acc, c) => acc + (c.n || 0), 0), [counts]);
  const visibleRows = useMemo(() => {
    if (!usingFallback) return rows;
    const term = q.trim().toLocaleLowerCase();
    return rows.filter((row) => {
      if (category && row.category !== category) return false;
      if (officialOnly && !row.is_official_hero) return false;
      if (!term || term.length < 2) return true;
      const haystack = [row.name_ru, row.name_tj, row.name_en, row.profession_ru, row.profession_tj,
        row.profession_en, row.bio_ru, row.bio_tj, row.bio_en].filter(Boolean).join(' ').toLocaleLowerCase();
      return haystack.includes(term);
    });
  }, [rows, usingFallback, category, officialOnly, q]);

  const heroBadge = L(language, 'Қаҳрамони Тоҷикистон', 'Герой Таджикистана', 'Hero of Tajikistan');

  return (
    <div className="site-container px-4 sm:px-8 md:px-12 py-10 text-theme-text">
      <Breadcrumbs
        items={[{ label: L(language, 'Қаҳрамонони Тоҷикистон', 'Герои Таджикистана', 'Heroes of Tajikistan') }]}
      />

      <Reveal delay={100}>
        <div data-cinematic-stage="page" className="title-pod p-6 sm:p-8 md:p-10 max-w-4xl mb-8">
          <div className="flex items-center gap-3 font-mono text-xs text-theme-textSec mb-4">
            <span className="tracking-widest text-theme-gold font-semibold">( 09 )</span>
            <span className="text-theme-textMuted">[ 009 / 009 ]</span>
            <span className="w-1.5 h-1.5 rounded-full bg-theme-gold ml-1" aria-hidden="true" />
          </div>
          <h1 className="public-section-title type-halo text-3xl sm:text-4xl md:text-5xl font-medium tracking-tight">
            {L(language, 'Қаҳрамонони Тоҷикистон', 'Герои Таджикистана', 'Heroes of Tajikistan')}
          </h1>
          <p className="text-theme-textSec text-sm sm:text-base leading-relaxed mt-4 max-w-2xl">
            {L(
              language,
              'Биографии шахсониятҳои таърихӣ, давлатӣ, илмӣ ва фарҳангии Тоҷикистон. Ҳар як маълумот бо манбаъи расмӣ ва истиноди манбаъ оварда шудааст.',
              'Биографии исторических, государственных, научных и культурных деятелей Таджикистана. Каждый материал сопровождается официальными источниками и указанием первоисточника.',
              'Biographies of historical, state, scientific and cultural figures of Tajikistan. Every entry carries its official sources and the original reference.'
            )}
          </p>
        </div>
      </Reveal>

      {/* Filters */}
      <Reveal delay={200}>
        <div className="surface surface-card rounded-2xl border p-4 sm:p-5 mb-8 space-y-4">
        <div className="flex flex-col sm:flex-row gap-3 sm:items-center">
          <label className="relative flex-1">
            <span className="sr-only">
              {L(language, 'Ҷустуҷӯ', 'Поиск', 'Search')}
            </span>
            <Search
              size={16}
              className="absolute left-3.5 top-1/2 -translate-y-1/2 text-theme-textMuted pointer-events-none"
              aria-hidden="true"
            />
            <input
              type="search"
              name="hero-search"
              autoComplete="off"
              value={q}
              onChange={(e) => setQ(e.target.value)}
              placeholder={L(
                language,
                'Номи шахсият, касб ё зоҳир кардан...',
                'Имя, профессия или достижения...',
                'Name, profession or achievements...'
              )}
              className="w-full h-11 pl-10 pr-12 rounded-xl bg-theme-surface/60 border border-theme-border text-sm text-theme-text placeholder:text-theme-textMuted focus-visible:border-theme-gold/60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-theme-gold/50"
            />
            {q && (
              <button
                type="button"
                onClick={() => setQ('')}
                aria-label={L(language, 'Тоза кардан', 'Очистить', 'Clear')}
                className="absolute right-1 top-1/2 -translate-y-1/2 w-10 h-10 rounded-full flex items-center justify-center text-theme-textMuted hover:text-theme-gold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-theme-gold"
              >
                <X size={14} />
              </button>
            )}
          </label>

          <button
            type="button"
            onClick={() => setOfficialOnly((v) => !v)}
            aria-pressed={officialOnly}
            className={`tap-target inline-flex items-center justify-center gap-2 h-11 px-4 rounded-xl border text-sm transition-colors ${
              officialOnly
                ? 'bg-theme-gold/15 border-theme-gold/50 text-theme-goldText'
                : 'bg-theme-surface/60 border-theme-border text-theme-textSec hover:border-theme-gold/40'
            }`}
          >
            <Sparkles size={15} aria-hidden="true" />
            {L(language, 'Танҳо Қаҳрамони расмӣ', 'Только Герои', 'Official heroes only')}
          </button>
        </div>

        <div className="flex flex-wrap gap-2" role="group" aria-label={L(language, 'Категорияҳо', 'Категории', 'Categories')}>
          <button
            type="button"
            onClick={() => setCategory('')}
            aria-pressed={category === ''}
            className={`tap-target px-3.5 h-9 rounded-full border text-xs font-medium transition-colors ${
              category === ''
                ? 'bg-theme-gold text-theme-onGold border-theme-gold font-semibold'
                : 'bg-theme-surface/50 border-theme-border text-theme-textSec hover:border-theme-gold/40'
            }`}
          >
            {L(language, 'Ҳамаи', 'Все', 'All')}
            {total > 0 && <span className="ml-1.5 font-mono opacity-70">{total}</span>}
          </button>
          {HERO_CATEGORIES.filter((c) => c.id !== 'official-hero' && (counts.find((x) => x.category === c.id)?.n || 0) > 0).map((c) => {
            const count = counts.find((x) => x.category === c.id)?.n || 0;
            const active = category === c.id;
            return (
              <button
                key={c.id}
                type="button"
                onClick={() => setCategory(active ? '' : c.id)}
                aria-pressed={active}
                className={`tap-target px-3.5 h-9 rounded-full border text-xs font-medium transition-colors ${
                  active
                    ? 'bg-theme-gold text-theme-onGold border-theme-gold font-semibold'
                    : 'bg-theme-surface/50 border-theme-border text-theme-textSec hover:border-theme-gold/40'
                }`}
              >
                {heroCategoryLabel(c.id, language)}
                {count > 0 && <span className="ml-1.5 font-mono opacity-70">{count}</span>}
              </button>
            );
          })}
        </div>
      </div>
      </Reveal>

      {error && (
        <Reveal delay={300}>
          <p role="status" className="surface surface-card rounded-xl border border-theme-gold/30 p-4 text-sm text-theme-textSec mb-6">
            {error}
          </p>
        </Reveal>
      )}

      {loading && rows.length === 0 && (
        <Reveal delay={400}>
          <p className="text-sm text-theme-textMuted font-mono" role="status">
            {L(language, 'Бор мешавад…', 'Загрузка…', 'Loading…')}
          </p>
        </Reveal>
      )}

      {!loading && visibleRows.length === 0 && (
        <Reveal delay={400}>
          <div className="surface surface-card rounded-2xl border p-10 text-center">
            <Landmark size={26} className="mx-auto text-theme-gold mb-3" aria-hidden="true" />
            <p className="text-theme-textSec text-sm">
              {L(
                language,
                'Дар ин база маълумот ёфт нашуд.',
                'В этой базе пока нет записей.',
                'No entries in this base yet.'
              )}
            </p>
            {(q || category || officialOnly) && (
              <button
                type="button"
                onClick={() => { setQ(''); setCategory(''); setOfficialOnly(false); }}
                className="tap-target mt-4 inline-flex items-center justify-center gap-2 rounded-lg px-4 text-sm text-theme-goldText hover:bg-theme-gold/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-theme-gold"
              >
                <X size={14} aria-hidden="true" />
                {L(language, 'Пок кардан', 'Сбросить фильтры', 'Clear filters')}
              </button>
            )}
          </div>
        </Reveal>
      )}

      {loading && rows.length === 0 && (
        <Reveal delay={400}>
          {/* Skeleton cards keep the footer below the fold while the archive is
             fetched, so the page does not jump when the real cards arrive
             (that jump was worth 0.42 CLS). */}
          <ul className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4" aria-hidden="true">
            {Array.from({ length: 8 }).map((_, i) => (
              <li key={i} className="surface surface-card rounded-2xl border overflow-hidden animate-pulse">
                <div className="aspect-[3/4] bg-theme-surface/40" />
                <div className="p-5 space-y-2">
                  <div className="h-3 w-2/3 rounded bg-theme-surface/50" />
                  <div className="h-3 w-full rounded bg-theme-surface/40" />
                  <div className="h-3 w-1/2 rounded bg-theme-surface/30" />
                </div>
              </li>
            ))}
          </ul>
        </Reveal>
      )}

      <Reveal delay={500}>
        <div className="flex flex-wrap items-center justify-between gap-3 mb-4" aria-live="polite">
          <p className="text-sm text-theme-textSec">
            {L(language, 'Шахсиятҳо', 'Личности', 'People')}: <span className="font-mono tabular-nums text-theme-gold">{visibleRows.length}</span>
          </p>
          {(q || category || officialOnly) && (
            <button
              type="button"
              onClick={() => { setQ(''); setCategory(''); setOfficialOnly(false); }}
              className="tap-target inline-flex items-center gap-2 rounded-lg px-3 text-sm text-theme-goldText hover:bg-theme-gold/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-theme-gold"
            >
              <X size={14} aria-hidden="true" />
              {L(language, 'Пок кардан', 'Сбросить фильтры', 'Clear filters')}
            </button>
          )}
        </div>
        <ul className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 content-start" aria-label={L(language, 'Герои Таджикистана', 'Герои Таджикистана', 'Heroes of Tajikistan')}>
          {visibleRows.map((row) => {
            const name =
              (language === 'tj' ? row.name_tj : language === 'en' ? row.name_en : row.name_ru) || row.name_ru;
            const portraitInfo = heroPortraitFor(row.slug, [row.name_ru, row.name_tj, row.name_en]);
            const profession =
              (language === 'tj' ? row.profession_tj : language === 'en' ? row.profession_en : row.profession_ru) || '';
            const years = yearsOf(row);
            const official = !!row.is_official_hero;
            const portraitNote = heroPortraitNote(row.slug, language, [row.name_ru, row.name_tj, row.name_en]) ||
              (language === 'tj'
                ? row.portrait_note_tj
                : language === 'en'
                  ? row.portrait_note_en
                  : row.portrait_note_ru) || '';
            return (
              <li key={row.id} className="min-w-0">
                <Link
                  to={`/heroes/${row.slug}`}
                  className="group block h-full surface surface-card rounded-2xl border overflow-hidden hover:border-theme-gold/50 transition-[border-color]"
                >
                {/* Portraits are mostly 3:4 (photographs, banknote crops); a
                    short wide frame would zoom them into the top of a head. */}
                <div className="relative aspect-[3/4] overflow-hidden bg-theme-bg/40">
                  {(portraitInfo?.src || row.portrait_url) ? (
                    <HeroImage
                      src={portraitInfo?.src || row.portrait_url || ''}
                      alt={name}
                      className="w-full h-full object-cover object-top"
                    />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center">
                      <span className="font-serif font-bold text-4xl text-theme-gold/80">
                        {initialsOf(name)}
                      </span>
                    </div>
                  )}
                  {official && (
                    <span className="absolute top-3 left-3 inline-flex items-center gap-1.5 px-2.5 h-7 rounded-full bg-theme-gold/90 text-theme-onGold text-[11px] font-semibold">
                      <Sparkles size={12} aria-hidden="true" />
                      {heroBadge}
                    </span>
                  )}
                  {portraitNote && (
                    <span className="absolute bottom-0 inset-x-0 px-3 py-2 text-[10px] leading-tight text-white/85 bg-gradient-to-t from-black/75 to-transparent">
                      {portraitNote}
                    </span>
                  )}
                </div>
                <div className="p-5">
                  <div className="flex min-w-0 items-center gap-2 font-mono text-[11px] text-theme-textMuted mb-2">
                    <ScrollText size={12} aria-hidden="true" />
                    <span className="truncate">{heroCategoryLabel(row.category || 'other', language)}</span>
                  </div>
                  <h2 className="font-serif text-xl leading-tight text-theme-text group-hover:text-theme-gold transition-[color]">
                    {name}
                  </h2>
                  {profession && <p className="text-sm text-theme-textSec mt-1.5 leading-snug">{profession}</p>}
                  {(() => {
                    const bio = language === 'tj' ? row.bio_tj : language === 'en' ? row.bio_en : row.bio_ru;
                    const excerpt = (bio || '').replace(/\s+/g, ' ').trim();
                    if (!excerpt) return null;
                    const short = excerpt.length > 132 ? `${excerpt.slice(0, 129).replace(/\s+\S*$/, '')}…` : excerpt;
                    return <p className="text-xs text-theme-textMuted mt-3 leading-relaxed line-clamp-3">{short}</p>;
                  })()}
                  {years && (
                    <p className="font-mono text-xs text-theme-textMuted mt-2 tracking-[0.2em]">{years}</p>
                  )}
                  <span className="mt-4 inline-flex min-h-11 items-center gap-2 text-sm font-medium text-theme-goldText">
                    {L(language, 'Тарҷумаи ҳолро хондан', 'Читать биографию', 'Read biography')}
                    <ArrowUpRight size={15} aria-hidden="true" />
                  </span>
                </div>
              </Link>
            </li>
          );
          })}
        </ul>
      </Reveal>
    </div>
  );
};
