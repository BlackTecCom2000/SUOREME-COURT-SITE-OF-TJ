import React, { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowLeft,
  ChevronLeft,
  ChevronRight,
  LibraryBig,
  Search,
} from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';
import { useDeviceCapability } from '../context/DeviceCapabilityContext';
import { pickTri } from '../sites/types';
import {
  ShelfBook,
  DOC_KINDS,
  DOC_KIND_LABEL,
  DocKind,
  actToShelfBook,
  useShelfBooks,
} from '../components/digital-court/LawBookshelf';
import { FoliantReader } from '../components/digital-court/FoliantReader';
import { JUDICIAL_ACTS, SAMPLE_DOCUMENTS, LEGISLATIVE_ACTS } from '../data/sudTjData';
import { DiamondCatalog } from '../components/library/DiamondCatalog';
import { Reveal } from '../components/Reveal';
import { usePageMeta } from '../hooks/usePageMeta';
import './LibraryPage.css';

const L = (language: string, tj: string, ru: string, en: string) =>
  language === 'tj' ? tj : language === 'en' ? en : ru;

/** Catalogue dedupe key: same code from different sources collapses to one
 *  card (DB copy with the PDF wins — it is merged first). */
const normTitle = (s: string) =>
  s
    .toLowerCase()
    .replace(/[«»""]/g, ' ')
    .replace(/республики таджикистан/g, ' ')
    .replace(/\bрт\b/g, ' ')
    .replace(/,?\s*часть\s*\d+/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();

export const LibraryPage: React.FC = () => {
  const { language } = useLanguage();
  const { tier, isReducedMotion } = useDeviceCapability();
  const motionOff = tier === 'low-end' || isReducedMotion;
  usePageMeta(
    L(language, 'Китобхонаи электронии суд', 'Электронная библиотека суда', 'Electronic Court Library')
  );
  const shelfBooks = useShelfBooks();
  const [acts, setActs] = useState<ShelfBook[]>([]);
  const [query, setQuery] = useState('');
  const [kindFilter, setKindFilter] = useState<'all' | DocKind>('all');
  const [docLangFilter, setDocLangFilter] = useState<'all' | 'tj' | 'ru' | 'en' | 'multi'>('all');
  const [yearFilter, setYearFilter] = useState<'all' | string>('all');
  const [selectedKey, setSelectedKey] = useState<string | null>(null);
  const [docPage, setDocPage] = useState(1);
  const [contents, setContents] = useState<Record<string, any>>({});
  const [loadingKey, setLoadingKey] = useState<string | null>(null);
  const [initialDoc] = useState(() => {
    try {
      return new URLSearchParams(window.location.search).get('doc');
    } catch {
      return null;
    }
  });
  const [initialPage] = useState(() => {
    try {
      const n = Number(new URLSearchParams(window.location.search).get('page'));
      return Number.isFinite(n) && n > 0 ? Math.floor(n) : 1;
    } catch {
      return 1;
    }
  });
  const initialDocUsed = React.useRef(false);

  useEffect(() => {
    let alive = true;
    fetch('/api/judicial_acts', { cache: 'no-store' })
      .then((r) => (r.ok ? r.json() : []))
      .then((d) => {
        if (alive && Array.isArray(d)) setActs(d.map(actToShelfBook));
      })
      .catch(() => undefined);
    return () => {
      alive = false;
    };
  }, []);

  // Static site collections (demo acts, sample forms, legislative list) —
  // merged in so the catalog holds every document the portal already has.
  const staticBooks = useMemo<ShelfBook[]>(() => {
    const pick = (tj: string, ru: string) => (language === 'tj' ? tj : ru);
    return [
      ...LEGISLATIVE_ACTS.map((a) => ({
        key: `leg:${a.id}`,
        url: a.url || null,
        urlRu: a.url || null,
        urlTj: a.url || null,
        urlEn: a.url || null,
        title: { ru: a.titleRu, tj: a.titleTj, en: a.titleEn },
        badge: a.typeRu,
        kind: (a.type === 'constitution' ? 'constitution' : a.type === 'code' ? 'code' : 'law') as DocKind,
        cover: a.id,
        docLang: null,
        meta: [
          {
            label: { tj: 'Навъ', ru: 'Тип', en: 'Type' },
            value: language === 'tj' ? a.typeTj : language === 'en' ? a.typeEn : a.typeRu,
          },
        ],
      })),
      ...JUDICIAL_ACTS.map((a) => {
        const [d, m, y] = a.date.split('.');
        const iso = y && m && d ? `${y}-${m}-${d}` : null;
        return {
          key: `demo:${a.id}`,
          url: null,
          title: { ru: a.titleRu, tj: a.titleTj, en: a.titleRu },
          badge: a.id,
          kind: 'document' as DocKind,
          docLang: null,
          docNumber: a.id,
          actDate: iso,
          publishedAt: iso,
          meta: [
            { label: { tj: 'Коллегия', ru: 'Коллегия', en: 'Collegium' }, value: pick(a.collegiumNameTj, a.collegiumNameRu) },
            { label: { tj: 'Статус', ru: 'Статус', en: 'Status' }, value: pick(a.statusTj, a.statusRu) },
            { label: { tj: 'Сана', ru: 'Дата', en: 'Date' }, value: a.date },
          ],
        };
      }),
      ...SAMPLE_DOCUMENTS.map((d) => ({
        key: `sample:${d.id}`,
        url: null,
        title: { ru: d.titleRu, tj: d.titleTj, en: d.titleRu },
        badge: d.format,
        kind: 'document' as DocKind,
        docLang: null,
        meta: [
          { label: { tj: 'Гурӯҳ', ru: 'Категория', en: 'Category' }, value: pick(d.categoryTj, d.categoryRu) },
          { label: { tj: 'Формат', ru: 'Формат', en: 'Format' }, value: d.format },
          { label: { tj: 'Ҳаҷм', ru: 'Размер', en: 'Size' }, value: d.size },
        ],
      })),
    ];
  }, [language]);

  const all = useMemo(() => {
    const seen = new Set<string>();
    const out: ShelfBook[] = [];
    for (const b of [...shelfBooks, ...acts, ...staticBooks]) {
      const urlKey = b.url ? `u:${String(b.url).toLowerCase()}` : '';
      const titleKey = `t:${normTitle(pickTri(b.title, 'ru'))}`;
      if ((urlKey && seen.has(urlKey)) || seen.has(titleKey)) continue;
      if (urlKey) seen.add(urlKey);
      seen.add(titleKey);
      out.push(b);
    }
    return out;
  }, [shelfBooks, acts, staticBooks]);

  const kindCounts = useMemo(() => {
    const c: Record<DocKind, number> = { constitution: 0, code: 0, law: 0, document: 0, quote: 0, other: 0 };
    all.forEach((b) => {
      const dl = (b.docLang || '').toLowerCase();
      if (dl && dl !== 'auto' && dl !== 'multi' && dl !== language) return;
      c[(b.kind || 'other') as DocKind]++;
    });
    return c;
  }, [all, language]);

  const yearOptions = useMemo(() => {
    const years = new Set<string>();
    all.forEach((b) => {
      const raw = b.actDate || b.publishedAt || '';
      const y = String(raw).slice(0, 4);
      if (/^\d{4}$/.test(y)) years.add(y);
    });
    return Array.from(years).sort((a, b) => Number(b) - Number(a));
  }, [all]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return all.filter((b) => {
      const dl = (b.docLang || '').toLowerCase();
      if (dl && dl !== 'auto' && dl !== 'multi' && dl !== language) return false;
      if (kindFilter !== 'all' && (b.kind || 'other') !== kindFilter) return false;
      if (docLangFilter !== 'all') {
        const fl = dl || 'multi';
        if (fl !== docLangFilter && !(docLangFilter === 'multi' && (fl === 'auto' || fl === 'multi'))) return false;
      }
      if (yearFilter !== 'all') {
        const raw = b.actDate || b.publishedAt || '';
        if (String(raw).slice(0, 4) !== yearFilter) return false;
      }
      if (!q) return true;
      const hay = [
        pickTri(b.title, language),
        b.docNumber || '',
        b.badge || '',
        ...(b.meta || []).map((m) => `${m.value}`),
      ]
        .join(' ')
        .toLowerCase();
      return hay.includes(q);
    });
  }, [all, query, language, kindFilter, docLangFilter, yearFilter]);

  useEffect(() => {
    if (filtered.length === 0) return;
    if (initialDoc && !initialDocUsed.current && all.some((b) => b.key === initialDoc)) {
      initialDocUsed.current = true;
      setSelectedKey(initialDoc);
      setDocPage(initialPage);
      return;
    }
    // Не автовыбирать первую книгу если пользователь закрыл читалку (selectedKey === null) — остаётся только полка
    if (selectedKey === null) return;
    const alive = all.some((b) => b.key === selectedKey);
    if (!alive) setSelectedKey(filtered[0].key);
  }, [filtered, selectedKey, all, initialDoc, initialPage]);

  const selected =
    filtered.find((b) => b.key === selectedKey) ||
    all.find((b) => b.key === selectedKey) ||
    null;
  const selIdx = selected ? filtered.findIndex((b) => b.key === selected.key) : -1;

  // Lazy-load full text per book (lists exclude content for weight) — multilingual with doc_lang
  useEffect(() => {
    if (!selected || !selected.key.startsWith('db:')) return;
    if (contents[selected.key] !== undefined) return;
    const id = selected.key.slice(3);
    let alive = true;
    setLoadingKey(selected.key);
    fetch(`/api/shelf-books/${id}`, { cache: 'no-store' })
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => {
        if (!alive) return;
        if (!d) { setContents((prev) => ({ ...prev, [selected.key as string]: null })); setLoadingKey(null); return; }
        // Store full multilingual object; keep legacy string fallback for old code
        setContents((prev) => ({ ...prev, [selected.key as string]: d }));
        setLoadingKey(null);
      })
      .catch(() => {
        if (!alive) return;
        setContents((prev) => ({ ...prev, [selected.key as string]: null }));
        setLoadingKey(null);
      });
    return () => {
      alive = false;
    };
  }, [selected, contents]);

  // Pick content for current UI language — строго, не смешивать файлы до переключения
  const selectedRaw = selected ? contents[selected.key] : null;
  const selectedText: string | null = useMemo(() => {
    if (!selectedRaw) {
      // Static catalogue entries have no stored text: show title + meta
      // instead of an empty reader.
      if (!selected) return null;
      const head = pickTri(selected.title, language);
      const lines = (selected.meta || []).map((mm) => `${pickTri(mm.label, language)}: ${mm.value}`);
      const body = [head, ...lines].join('\n\n');
      return body.trim() ? body : null;
    }
    if (typeof selectedRaw === 'string') return selectedRaw;
    const r: any = selectedRaw;
    const dl = (r.doc_lang || '').toLowerCase();
    // Одноязычный документ — только свой язык, без fallback на другой
    if (dl && dl !== 'auto' && dl !== 'multi') {
      if (dl === 'tj') return (r.content_tj as string) || null;
      if (dl === 'en') return (r.content_en as string) || null;
      if (dl === 'ru') return (r.content_ru as string) || (r.content as string) || null;
      return null;
    }
    // multi/auto/legacy — строго текущий язык, без подмешивания другого языка
    if (language === 'tj') return (r.content_tj as string) || null;
    if (language === 'en') return (r.content_en as string) || null;
    if (language === 'ru') return (r.content_ru as string) || (r.content as string) || null;
    return null;
  }, [selectedRaw, language, selected]);

  // Pick URL for current language — строго, не показывать файл другого языка до переключения
  const selectedUrl = useMemo(() => {
    if (!selected) return null;
    const raw: any = selectedRaw;
    if (raw && typeof raw === 'object') {
      const dl = (raw.doc_lang || '').toLowerCase();
      if (dl && dl !== 'auto' && dl !== 'multi') {
        if (dl === 'tj') return (raw.url_tj as string) || null;
        if (dl === 'en') return (raw.url_en as string) || null;
        if (dl === 'ru') return (raw.url_ru as string) || (raw.url as string) || null;
        return null;
      }
      if (language === 'tj') return (raw.url_tj as string) || null;
      if (language === 'en') return (raw.url_en as string) || null;
      if (language === 'ru') return (raw.url_ru as string) || (raw.url as string) || null;
      return null;
    }
    const dl2 = ((selected as any).docLang || '').toLowerCase();
    if (dl2 && dl2 !== 'auto' && dl2 !== 'multi') {
      if (dl2 === 'tj') return (selected as any).urlTj || null;
      if (dl2 === 'en') return (selected as any).urlEn || null;
      if (dl2 === 'ru') return (selected as any).urlRu || (selected as any).url || null;
      return null;
    }
    if (language === 'tj' && (selected as any).urlTj) return (selected as any).urlTj as string;
    if (language === 'en' && (selected as any).urlEn) return (selected as any).urlEn as string;
    if (language === 'ru' && ((selected as any).urlRu || (selected as any).url)) return ((selected as any).urlRu as string) || ((selected as any).url as string);
    return null;
  }, [selected, selectedRaw, language]);

  const goDoc = (dir: 1 | -1) => {
    if (filtered.length === 0) return;
    const next = selIdx < 0 ? 0 : (selIdx + dir + filtered.length) % filtered.length;
    setSelectedKey(filtered[next].key);
    setDocPage(1);
  };

  const selectDoc = (key: string) => {
    setSelectedKey(key);
    setDocPage(1);
  };

  // URL state (?doc=&page=): direct opening, refresh preserves page,
  // browser back/forward work via history entries replaced on change.
  // On close (selectedKey null) clear stale ?doc so next entry shows catalog, not reader.
  useEffect(() => {
    try {
      const url = new URL(window.location.href);
      if (!selectedKey) {
        if (url.searchParams.has('doc') || url.searchParams.has('page')) {
          url.searchParams.delete('doc');
          url.searchParams.delete('page');
          window.history.replaceState(null, '', url.toString());
        }
        return;
      }
      url.searchParams.set('doc', selectedKey);
      url.searchParams.set('page', String(docPage));
      window.history.replaceState(null, '', url.toString());
    } catch {
      /* ignore */
    }
  }, [selectedKey, docPage]);

  // Esc to close reader overlay
  useEffect(() => {
    if (!selected) return;
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') setSelectedKey(null); };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [selected]);

  const visibleAllCount = useMemo(() => all.filter(b => {
    const dl = (b.docLang || '').toLowerCase();
    if (dl && dl !== 'auto' && dl !== 'multi' && dl !== language) return false;
    return true;
  }).length, [all, language]);
  const selTitle = selected ? pickTri(selected.title, language) : '';
  const selKind = (selected?.kind || 'other') as DocKind;

  return (
    <div className="elib">
      {/* The subsite had no level-one heading at all (axe: page-has-heading-one).
          It is for screen readers only: the visual brand line stays as designed. */}
      <h1 className="sr-only">
        {L(language, 'Китобхонаи электронии суд', 'Электронная библиотека суда', 'Electronic Court Library')}
      </h1>
      {/* Top bar */}
      <header className="elib-topbar">
        <Reveal delay={100}>
          <div className="elib-topbar-inner">
          <Link
            to="/"
            className="elib-back"
            aria-label={`SUD.TJ — ${L(language, 'ба саҳифаи асосӣ', 'на главную', 'back to home')}`}
          >
            <ArrowLeft size={15} />
            <span className="elib-back-text">SUD.TJ</span>
          </Link>
          <div className="elib-brand">
            <span className="elib-brand-icon">
              <LibraryBig size={18} />
            </span>
            <div className="elib-brand-text">
              <strong>{L(language, 'Китобхонаи электронии суд', 'Электронная библиотека суда', 'Electronic Court Library')}</strong>
              <span>SUD.TJ // {L(language, 'Ҳамаи санадҳо', 'Все документы', 'All documents')} · {visibleAllCount}</span>
            </div>
          </div>

        </div>
        <div className="elib-toolbar">
          <div className="elib-search">
            <Search size={15} aria-hidden="true" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder={L(language, 'Ҷустуҷӯи санад...', 'Поиск документа...', 'Search documents...')}
              aria-label={L(language, 'Ҷустуҷӯи санад', 'Поиск документа', 'Search documents')}
            />
          </div>
          <div className="leglib-chips elib-chips" role="tablist" aria-label={L(language, 'Категорияҳо', 'Категории', 'Categories')}>
            <button
              type="button"
              role="tab"
              aria-selected={kindFilter === 'all'}
              onClick={() => setKindFilter('all')}
              className={'leglib-chip' + (kindFilter === 'all' ? ' is-active' : '')}
            >
              {L(language, 'Ҳама', 'Все', 'All')} · {all.length}
            </button>
            {DOC_KINDS.map(
              (k) =>
                kindCounts[k] > 0 && (
                  <button
                    key={k}
                    type="button"
                    role="tab"
                    aria-selected={kindFilter === k}
                    onClick={() => setKindFilter(kindFilter === k ? 'all' : k)}
                    className={'leglib-chip' + (kindFilter === k ? ' is-active' : '')}
                  >
                    {pickTri(DOC_KIND_LABEL[k], language)} · {kindCounts[k]}
                  </button>
                )
            )}
          </div>

          <div className="elib-filters" role="group" aria-label={L(language, 'Филтрҳои иловагӣ', 'Дополнительные фильтры', 'Additional filters')}>
            <label className="elib-filter">
              <span>{L(language, 'Забон', 'Язык', 'Language')}</span>
              <select
                value={docLangFilter}
                onChange={(e) => setDocLangFilter(e.target.value as typeof docLangFilter)}
                aria-label={L(language, 'Филтр аз рӯи забон', 'Фильтр по языку', 'Filter by language')}
              >
                <option value="all">{L(language, 'Ҳама', 'Все', 'All')}</option>
                <option value="tj">TJ</option>
                <option value="ru">RU</option>
                <option value="en">EN</option>
                <option value="multi">{L(language, 'Бисёрзабонӣ', 'Многоязычный', 'Multilingual')}</option>
              </select>
            </label>
            {yearOptions.length > 0 && (
              <label className="elib-filter">
                <span>{L(language, 'Сол', 'Год', 'Year')}</span>
                <select
                  value={yearFilter}
                  onChange={(e) => setYearFilter(e.target.value)}
                  aria-label={L(language, 'Филтр аз рӯи сол', 'Фильтр по году', 'Filter by year')}
                >
                  <option value="all">{L(language, 'Ҳама', 'Все', 'All')}</option>
                  {yearOptions.map((y) => (
                    <option key={y} value={y}>
                      {y}
                    </option>
                  ))}
                </select>
              </label>
            )}
            {(docLangFilter !== 'all' || yearFilter !== 'all') && (
              <button
                type="button"
                className="elib-filter-reset"
                onClick={() => {
                  setDocLangFilter('all');
                  setYearFilter('all');
                }}
              >
                {L(language, 'Тоза кардан', 'Сбросить', 'Reset')}
              </button>
            )}
          </div>
        </div>
      </Reveal>
      </header>

      {/* Body — book catalog */}
      <Reveal delay={400}>
        <div className="elib-body !max-w-none !p-0">
        {/* Mobile doc picker */}
        <div className="elib-mobilepick !block sm:!hidden">
          <select
            value={selected?.key || ''}
            onChange={(e) => selectDoc(e.target.value)}
            aria-label={L(language, 'Интихоби санад', 'Выбор документа', 'Choose a document')}
          >
            <option value="">{L(language, 'Интихоби китоб...', 'Выберите книгу...', 'Choose a book...')}</option>
            {filtered.map((b) => (
              <option key={b.key} value={b.key}>
                {pickTri(b.title, language)}
              </option>
            ))}
          </select>
        </div>

        {/* Diamond catalog — CodePen style, adapted to SUD.TJ */}
        <DiamondCatalog books={filtered} onSelect={(b) => selectDoc(b.key)} selectedKey={selectedKey} />

        {/* Reader overlay */}
        {selected && (
          <div className={`fixed inset-0 z-40 flex flex-col bg-black/78 ${motionOff ? '' : 'backdrop-blur-[6px]'}`} role="dialog" aria-modal="true" onClick={(e) => { if (e.target === e.currentTarget) setSelectedKey(null); }}>
            <div className="flex-1 min-h-0 overflow-auto p-3 sm:p-4 md:p-6">
              <div className="max-w-[980px] mx-auto">
                <div className="flex items-center justify-between gap-3 mb-3">
                  <button type="button" onClick={() => setSelectedKey(null)} className="surface-nest inline-flex min-h-[44px] items-center gap-2 rounded-full border border-theme-gold/50 px-4 py-2 font-mono text-xs text-theme-goldText transition-colors hover:border-theme-gold hover:bg-theme-gold hover:text-theme-onGold focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-theme-gold">
                    <ChevronLeft size={14} /> {L(language, 'Ба китобҳо', 'К книгам', 'Back to books')}
                  </button>
                  <div className="flex items-center gap-2">
                    <button type="button" onClick={() => goDoc(-1)} disabled={filtered.length < 2} className="surface-nest inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-full border border-theme-border p-2 text-theme-text transition-colors hover:border-theme-gold hover:text-theme-goldText disabled:opacity-40 focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-theme-gold">
                      <ChevronLeft size={16} />
                    </button>
                    <span className="surface-nest rounded-full border border-theme-border px-2.5 py-1 font-mono text-xs tabular-nums text-theme-text">{selIdx >= 0 ? selIdx + 1 : '—'} / {filtered.length}</span>
                    <button type="button" onClick={() => goDoc(1)} disabled={filtered.length < 2} className="surface-nest inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-full border border-theme-border p-2 text-theme-text transition-colors hover:border-theme-gold hover:text-theme-goldText disabled:opacity-40 focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-theme-gold">
                      <ChevronRight size={16} />
                    </button>
                    <button type="button" onClick={() => setSelectedKey(null)} aria-label={L(language, 'Пӯшидан', 'Закрыть', 'Close')} className="surface-nest ml-2 inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-full border border-theme-border p-2 text-theme-text transition-colors hover:border-status-danger hover:text-status-danger focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-theme-gold">
                      <span className="text-lg leading-none">×</span>
                    </button>
                  </div>
                </div>
                <div className="surface rounded-2xl overflow-hidden border border-theme-gold/30">
                  <div className="border-b border-theme-border bg-theme-surface p-4 sm:p-5">
                    <span className="elib-kindchip">{pickTri(DOC_KIND_LABEL[selKind], language)}</span>
                    <h1 className="text-xl sm:text-2xl font-serif font-bold text-theme-text mt-1">{selTitle}</h1>
                    <div className="elib-docmeta mt-2">
                      <span className="elib-badge">{selected.badge || 'PDF'}</span>
                      <span className="text-theme-textMuted">sud.tj</span>
                    </div>
                  </div>
                  <div className="p-3 sm:p-4">
                    <FoliantReader
                      key={selected.key + '|' + language}
                      bookKey={selected.key + '|' + language}
                      book={selected}
                      kindLabel={pickTri(DOC_KIND_LABEL[selKind], language)}
                      textContent={selectedText}
                      pdfUrl={selectedUrl}
                      downloadUrl={selectedUrl}
                      loading={loadingKey === selected.key}
                      initialPage={docPage}
                      onPage={(p) => setDocPage(p)}
                    />
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
      </Reveal>
    </div>
  );
};

export default LibraryPage;
