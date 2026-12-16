import React, { useEffect, useRef, useState } from 'react';
import {
  ArrowRight,
  BarChart3,
  BookOpen,
  Briefcase,
  Calendar,
  ChevronRight,
  FileText,
  Gavel,
  HelpCircle,
  MapPin,
  Newspaper,
  Sparkles,
  Users,
  type LucideIcon,
} from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';
import { HEROES } from '../data/heroes';
import {
  HEARINGS_SCHEDULE,
  JUDICIAL_ACTS,
  LEGISLATIVE_ACTS,
  PRESS_NEWS,
  REGIONAL_CLUSTERS,
  SAMPLE_DOCUMENTS,
} from '../data/sudTjData';
import { vacancyRegionLabel } from '../lib/vacancyMeta';

/**
 * Hover / focus previews for navigation links. The desktop navigation chevron
 * promised a continuation of the menu; each catalogue-like destination now
 * opens a compact flyout with its live list, while single-action links stay
 * plain buttons without a chevron.
 */
export type NavPreviewKind =
  | 'acts'
  | 'docs'
  | 'legislation'
  | 'vacancies'
  | 'journal'
  | 'news'
  | 'hearings'
  | 'courts'
  | 'stats'
  | 'leadership'
  | 'heroes'
  | 'library'
  | 'faq';

interface PreviewRow {
  id: string;
  title: string;
  meta?: string;
  badge?: string;
  onSelect: () => void;
  // Optional second level (e.g. courts inside a region): hovering or focusing
  // the row expands these rows inline under it.
  children?: PreviewRow[];
}

const COURT_TYPE_LABEL: Record<string, readonly [string, string, string]> = {
  supreme: ['Верховный суд', 'Суди Олӣ', 'Supreme court'],
  regional: ['Областной суд', 'Суди вилоятӣ', 'Regional court'],
  city: ['Городской суд', 'Суди шаҳрӣ', 'City court'],
  district: ['Районный суд', 'Суди ноҳӣ', 'District court'],
  military: ['Военный суд', 'Суди ҳарбӣ', 'Military court'],
};

type Tri = readonly [string, string, string];

const tr = (value: Tri, language: string) =>
  language === 'en' ? value[2] : language === 'tj' ? value[1] : value[0];

const pick = (language: string, ru?: string | null, tj?: string | null, en?: string | null) =>
  language === 'en'
    ? en || ru || tj || ''
    : language === 'tj'
      ? tj || ru || en || ''
      : ru || tj || en || '';

const fmtDate = (value?: string | null) => {
  if (!value) return '';
  const m = /^(\d{4})-(\d{2})-(\d{2})/.exec(value);
  if (m) return `${m[3]}.${m[2]}.${m[1]}`;
  const d = new Date(value);
  return Number.isNaN(d.getTime()) ? String(value) : d.toLocaleDateString();
};

const KICKER: Record<NavPreviewKind, Tri> = {
  acts: ['Банк судебных актов', 'Бонки санадҳои судӣ', 'Judicial acts bank'],
  docs: ['Образцы заявлений', 'Намунаи аризаҳо', 'Document templates'],
  legislation: ['Нормативная база', 'Пойгоҳи меъёрӣ', 'Legal framework'],
  vacancies: ['Открытые вакансии', 'Ҷойҳои кории кушод', 'Open vacancies'],
  journal: ['Официальное издание', 'Нашрияи расмӣ', 'Official periodical'],
  news: ['Пресс-центр', 'Маркази матбуот', 'Press centre'],
  hearings: ['Расписание заседаний', 'Ҷадвали мурофиаҳо', 'Hearings schedule'],
  courts: ['Судебная сеть', 'Шабакаи судҳо', 'Judicial network'],
  stats: ['Суды в цифрах', 'Суд дар рақамҳо', 'Courts in numbers'],
  leadership: ['Руководство суда', 'Роҳбарияти суд', 'Court leadership'],
  heroes: ['Герои Таджикистана', 'Қаҳрамонони Тоҷикистон', 'Heroes of Tajikistan'],
  library: ['Правовая библиотека', 'Китобхонаи ҳуқуқӣ', 'Legal library'],
  faq: ['Частые вопросы', 'Саволҳои маъмул', 'Frequently asked questions'],
};

const FOOTER_LABEL: Record<NavPreviewKind, Tri> = {
  acts: ['Все судебные акты', 'Ҳамаи санадҳои судӣ', 'All judicial acts'],
  docs: ['Все образцы документов', 'Ҳамаи ҳуҷҷатҳои намунавӣ', 'All document templates'],
  legislation: ['Все законодательные акты', 'Ҳамаи санадҳои қонунгузорӣ', 'All legislative acts'],
  vacancies: ['Все вакансии', 'Ҳамаи ҷойҳои корӣ', 'All vacancies'],
  journal: ['Открыть журнал', 'Кушодани нашрия', 'Open journal'],
  news: ['Все новости', 'Ҳамаи хабарҳо', 'All news'],
  hearings: ['График заседаний', 'Ҷадвали мурофиаҳо', 'Hearings schedule'],
  courts: ['Карта судов', 'Харитаи судҳо', 'Court map'],
  stats: ['Подробная статистика', 'Омори пурра', 'Full statistics'],
  leadership: ['Открыть раздел', 'Кушодани бахш', 'Open section'],
  heroes: ['Все герои', 'Ҳамаи қаҳрамонон', 'All heroes'],
  library: ['Открыть библиотеку', 'Кушодани китобхона', 'Open library'],
  faq: ['Все вопросы', 'Ҳамаи саволҳо', 'All questions'],
};

const ICONS: Record<NavPreviewKind, LucideIcon> = {
  acts: Gavel,
  docs: FileText,
  legislation: BookOpen,
  vacancies: Briefcase,
  journal: Newspaper,
  news: Newspaper,
  hearings: Calendar,
  courts: MapPin,
  stats: BarChart3,
  leadership: Users,
  heroes: Sparkles,
  library: BookOpen,
  faq: HelpCircle,
};

const ENDPOINTS: Partial<Record<NavPreviewKind, string>> = {
  acts: '/api/judicial_acts',
  docs: '/api/sample_docs',
  vacancies: '/api/vacancies',
  journal: '/api/journal',
  news: '/api/news',
  hearings: '/api/hearings',
  stats: '/api/stats',
  leadership: '/api/leadership',
  library: '/api/shelf-books',
};

const STAT_META: Array<{ key: string; label: Tri }> = [
  { key: 'courts', label: ['Судов', 'Судҳо', 'Courts'] },
  { key: 'hearings', label: ['Заседаний', 'Маҷлисҳо', 'Hearings'] },
  { key: 'acts', label: ['Актов', 'Санадҳо', 'Acts'] },
  { key: 'news', label: ['Новостей', 'Хабарҳо', 'News'] },
  { key: 'announcements', label: ['Объявлений', 'Эълонҳо', 'Notices'] },
  { key: 'vacancies', label: ['Вакансий', 'Ҷойҳои корӣ', 'Vacancies'] },
  { key: 'appeals', label: ['Обращений', 'Муроҷиатҳо', 'Appeals'] },
];

const FAQ_PREVIEW: Array<{ id: string; q: Tri }> = [
  {
    id: 'faq-appeal',
    q: [
      'Как подать обращение в Верховный суд?',
      'Чӣ тавр ба Суди Олӣ муроҷиат фиристодан мумкин аст?',
      'How can I submit an appeal to the Supreme Court?',
    ],
  },
  {
    id: 'faq-status',
    q: [
      'Как узнать о ходе рассмотрения обращения?',
      'Чӣ гуна аз рафти муроҷиат хабардор шудан мумкин аст?',
      'How do I check the status of my appeal?',
    ],
  },
  {
    id: 'faq-details',
    q: [
      'Какие сведения указать в обращении?',
      'Кадом маълумотро дар муроҷиат нишон додан лозим аст?',
      'What information should an appeal include?',
    ],
  },
  {
    id: 'faq-deadline',
    q: [
      'В какой срок рассматривается обращение?',
      'Дар кадом муҳлат муроҷиат баррасӣ мешавад?',
      'How long does an appeal take?',
    ],
  },
];

const resolved = new Map<string, any>();
const inflight = new Map<string, Promise<any>>();

const loadJson = (url: string): Promise<any> => {
  if (resolved.has(url)) return Promise.resolve(resolved.get(url));
  const pending = inflight.get(url);
  if (pending) return pending;
  const request = fetch(url)
    .then((response) => (response.ok ? response.json() : null))
    .catch(() => null)
    .then((data) => {
      inflight.delete(url);
      if (data != null) resolved.set(url, data);
      return data;
    });
  inflight.set(url, request);
  return request;
};

export interface NavLinkPreviewProps {
  id: string;
  kind: NavPreviewKind;
  linkLabel: string;
  style: React.CSSProperties;
  previewRef: React.RefObject<HTMLDivElement>;
  // Ref for the separate second-level panel (e.g. courts of a region), so the
  // navbar's scroll-to-close guard can exempt scrolling inside it too.
  subPreviewRef?: React.RefObject<HTMLDivElement>;
  onEnter: () => void;
  onLeave: () => void;
  onGo: (path: string) => void;
  onOpenTab: (tab: string) => void;
  onGoAnchor: (href: string) => void;
  onFooterAction: () => void;
}

export const NavLinkPreview: React.FC<NavLinkPreviewProps> = ({
  id,
  kind,
  linkLabel,
  style,
  previewRef,
  subPreviewRef,
  onEnter,
  onLeave,
  onGo,
  onOpenTab,
  onGoAnchor,
  onFooterAction,
}) => {
  const { language } = useLanguage();
  const endpoint = ENDPOINTS[kind];
  const [raw, setRaw] = useState<any>(() => (endpoint ? resolved.get(endpoint) : undefined));
  const [loading, setLoading] = useState<boolean>(() => !!endpoint && !resolved.has(endpoint));
  const [failed, setFailed] = useState(false);
  // Second-level panel (e.g. courts of the hovered region), shown separately
  // beside this preview rather than inline under the row.
  const [subPanel, setSubPanel] = useState<{ rowId: string; top: number; left: number } | null>(null);
  const subCloseTimer = useRef<number | null>(null);

  const cancelSubClose = () => {
    if (subCloseTimer.current) {
      window.clearTimeout(subCloseTimer.current);
      subCloseTimer.current = null;
    }
  };
  const scheduleSubClose = () => {
    cancelSubClose();
    subCloseTimer.current = window.setTimeout(() => setSubPanel(null), 180);
  };

  // The component instance survives a switch to another preview link, so a
  // previously opened second-level panel must not leak into the next preview.
  useEffect(() => {
    setSubPanel(null);
    return cancelSubClose;
  }, [id, kind]);

  useEffect(() => {
    if (!endpoint) return;
    if (resolved.has(endpoint)) {
      setRaw(resolved.get(endpoint));
      setLoading(false);
      setFailed(false);
      return;
    }
    let alive = true;
    setLoading(true);
    setFailed(false);
    loadJson(endpoint).then((data) => {
      if (!alive) return;
      if (data == null) {
        setFailed(true);
        setRaw(null);
      } else {
        setRaw(data);
      }
      setLoading(false);
    });
    return () => {
      alive = false;
    };
  }, [endpoint]);

  const list = Array.isArray(raw) && raw.length > 0 ? raw : null;
  const langKey = language === 'en' ? 'en' : language === 'tj' ? 'tj' : 'ru';

  const buildRows = (): PreviewRow[] => {
    switch (kind) {
      case 'acts': {
        if (list) {
          return list.map((act: any) => ({
            id: String(act.id),
            title: pick(language, act.title_ru, act.title_tj, act.title_en),
            badge: act.doc_number || '',
            meta: [act.doc_type, act.category, fmtDate(act.act_date || act.published_at)]
              .filter(Boolean)
              .join(' · '),
            onSelect: () => onOpenTab('acts'),
          }));
        }
        return JUDICIAL_ACTS.map((act) => ({
          id: act.id,
          title: language === 'tj' ? act.titleTj : act.titleRu,
          badge: act.id,
          meta: [language === 'tj' ? act.collegiumNameTj : act.collegiumNameRu, act.date]
            .filter(Boolean)
            .join(' · '),
          onSelect: () => onOpenTab('acts'),
        }));
      }
      case 'docs': {
        if (list) {
          return list.map((doc: any) => ({
            id: String(doc.id),
            title: pick(language, doc.title_ru, doc.title_tj, doc.title_en),
            badge: doc.format || '',
            meta: pick(language, doc.category_ru, doc.category_tj, doc.category_en),
            onSelect: () => onOpenTab('docs'),
          }));
        }
        return SAMPLE_DOCUMENTS.map((doc) => ({
          id: doc.id,
          title: pick(language, doc.titleRu, doc.titleTj, doc.titleEn),
          badge: doc.format,
          meta: pick(language, doc.categoryRu, doc.categoryTj, doc.categoryEn),
          onSelect: () => onOpenTab('docs'),
        }));
      }
      case 'legislation':
        return LEGISLATIVE_ACTS.slice(0, 5).map((act) => ({
          id: String(act.id),
          title: pick(language, act.titleRu, act.titleTj, act.titleEn),
          badge: pick(language, act.typeRu, act.typeTj, act.typeEn),
          onSelect: () => onGo('/court-info/legislation'),
        }));
      case 'vacancies': {
        if (!list) return [];
        return list.map((vacancy: any) => ({
          id: String(vacancy.id),
          title: pick(language, vacancy.title_ru, vacancy.title_tj, vacancy.title_en),
          meta: [vacancyRegionLabel(vacancy.region, language, true), fmtDate(vacancy.published_at)]
            .filter(Boolean)
            .join(' · '),
          onSelect: () => onGo(`/vacancies/${vacancy.slug}`),
        }));
      }
      case 'journal': {
        if (!list) return [];
        return list.map((issue: any) => ({
          id: String(issue.id),
          title: pick(language, issue.title_ru, issue.title_tj, issue.title_en),
          meta: fmtDate(issue.published_at),
          onSelect: () => onGo(`/journal/${issue.slug}`),
        }));
      }
      case 'news': {
        if (list) {
          return list.map((item: any) => ({
            id: String(item.id),
            title: pick(language, item.title_ru, item.title_tj, item.title_en),
            meta: fmtDate(item.published_at),
            onSelect: () => onGo(`/news/${item.slug}`),
          }));
        }
        return PRESS_NEWS.map((item) => ({
          id: item.id,
          title: pick(language, item.titleRu, item.titleTj, item.titleEn),
          meta: item.date,
          onSelect: () => onGoAnchor('#news'),
        }));
      }
      case 'hearings': {
        if (list) {
          return list.map((hearing: any) => ({
            id: String(hearing.id),
            title:
              pick(language, hearing.category_ru, hearing.category_tj, hearing.category_en) ||
              pick(language, hearing.court_ru, hearing.court_tj, hearing.court_en),
            meta: [
              `${fmtDate(hearing.hearing_date)} ${hearing.hearing_time || ''}`.trim(),
              pick(language, hearing.court_ru, hearing.court_tj, hearing.court_en),
            ]
              .filter(Boolean)
              .join(' · '),
            onSelect: () => onOpenTab('hearings'),
          }));
        }
        return HEARINGS_SCHEDULE.map((hearing) => ({
          id: hearing.id,
          title: pick(language, hearing.categoryRu, hearing.categoryTj, hearing.categoryEn),
          meta: [`${hearing.date} ${hearing.time}`, pick(language, hearing.courtRu, hearing.courtTj, hearing.courtEn)]
            .filter(Boolean)
            .join(' · '),
          onSelect: () => onOpenTab('hearings'),
        }));
      }
      case 'courts': {
        const courtWord = tr(['судов', 'судҳо', 'courts'], language);
        return REGIONAL_CLUSTERS.map((cluster) => ({
          id: cluster.id,
          title: pick(language, cluster.nameRu, cluster.nameTj, cluster.nameEn),
          meta: `${cluster.courts.length} ${courtWord}`,
          onSelect: () => onOpenTab('courts'),
          // Second level: hovering or focusing the region reveals its courts.
          children: cluster.courts.map((court) => ({
            id: court.id,
            title: pick(language, court.nameRu, court.nameTj, court.nameEn),
            meta: COURT_TYPE_LABEL[court.type]
              ? tr(COURT_TYPE_LABEL[court.type], language)
              : undefined,
            onSelect: () => onOpenTab('courts'),
          })),
        }));
      }
      case 'leadership': {
        if (!list) return [];
        return list.map((person: any) => ({
          id: String(person.id),
          title: pick(language, person.name_ru, person.name_tj, person.name_en),
          meta: pick(language, person.title_ru, person.title_tj, person.title_en),
          onSelect: () => onGo('/leadership'),
        }));
      }
      case 'heroes':
        return HEROES.map((hero) => ({
          id: hero.id,
          title: hero[langKey].name,
          meta: hero[langKey].title,
          onSelect: () => onGo(`/heroes/${hero.id}`),
        }));
      case 'library': {
        if (list) {
          return list.map((book: any) => ({
            id: String(book.id),
            title: pick(language, book.title_ru, book.title_tj, book.title_en),
            badge: book.badge || '',
            onSelect: () => onGo('/library'),
          }));
        }
        return LEGISLATIVE_ACTS.slice(0, 5).map((act) => ({
          id: `lib-${act.id}`,
          title: pick(language, act.titleRu, act.titleTj, act.titleEn),
          badge: pick(language, act.typeRu, act.typeTj, act.typeEn),
          onSelect: () => onGo('/library'),
        }));
      }
      case 'faq':
        return FAQ_PREVIEW.map((item) => ({
          id: item.id,
          title: tr(item.q, language),
          onSelect: () => onGo('/faq'),
        }));
      default:
        return [];
    }
  };

  const rows = kind === 'stats' ? [] : buildRows();
  const visibleRows = rows.slice(0, 6);
  const metrics =
    kind === 'stats' && raw && typeof raw === 'object' && !Array.isArray(raw)
      ? STAT_META.map((stat) => ({
          label: tr(stat.label, language),
          value: Number((raw as Record<string, unknown>)[stat.key] ?? 0),
        }))
      : [];
  const Icon = ICONS[kind];
  const kicker = tr(KICKER[kind], language);
  const footerLabel = tr(FOOTER_LABEL[kind], language);
  const countLabel = kind === 'stats' ? metrics.length : rows.length;

  const SUB_PANEL_WIDTH = 300;
  const openSubPanel = (row: PreviewRow, target: HTMLElement) => {
    cancelSubClose();
    const panel = previewRef.current;
    if (!panel || !row.children) return;
    const panelRect = panel.getBoundingClientRect();
    const rowRect = target.getBoundingClientRect();
    // Touching edge (no gap) so mouse travel row -> sub-panel never crosses
    // dead space; flip to the left when the right side would leave the viewport.
    const fitsRight = panelRect.right + SUB_PANEL_WIDTH <= window.innerWidth - 8;
    const left = fitsRight
      ? panelRect.right
      : Math.max(8, panelRect.left - SUB_PANEL_WIDTH);
    const top = Math.min(Math.max(8, rowRect.top), Math.max(8, window.innerHeight - 360));
    setSubPanel({ rowId: row.id, top, left });
  };
  const subPanelRow = subPanel
    ? visibleRows.find((row) => row.id === subPanel.rowId && row.children)
    : undefined;

  return (
    <>
    <div
      ref={previewRef}
      id={id}
      role="region"
      aria-label={`${linkLabel} — ${kicker}`}
      onMouseEnter={() => {
        cancelSubClose();
        onEnter();
      }}
      onMouseLeave={() => {
        scheduleSubClose();
        onLeave();
      }}
      onFocusCapture={() => {
        cancelSubClose();
        onEnter();
      }}
      style={style}
      className="content-card !p-0 fixed z-[80] overflow-y-auto overscroll-contain rounded-2xl shadow-2xl"
    >
      <div className="flex items-start gap-2.5 px-3.5 pb-2 pt-3">
        <span
          className="grid h-8 w-8 shrink-0 place-items-center rounded-lg border border-theme-gold/30 bg-theme-gold/10 text-theme-goldText"
          aria-hidden="true"
        >
          <Icon size={15} />
        </span>
        <div className="min-w-0 flex-1">
          <div className="truncate text-xs font-semibold leading-snug text-theme-text">{linkLabel}</div>
          <div className="mt-0.5 truncate font-mono text-2xs uppercase tracking-[0.12em] text-theme-textMuted">
            {kicker}
          </div>
        </div>
        {!loading && !failed && countLabel > 0 && (
          <span className="shrink-0 rounded-full border border-theme-border px-1.5 py-0.5 font-mono text-2xs text-theme-textMuted">
            {countLabel}
          </span>
        )}
      </div>

      {loading ? (
        <div className="px-3.5 pb-3 pt-1 font-mono text-2xs text-theme-textMuted" role="status">
          {tr(['Загрузка…', 'Боргирӣ…', 'Loading…'], language)}
        </div>
      ) : kind === 'stats' ? (
        metrics.length > 0 ? (
          <div className="grid grid-cols-2 gap-1.5 px-2.5 pb-2">
            {metrics.map((metric) => (
              <div
                key={metric.label}
                className="rounded-lg border border-theme-border/60 bg-theme-bg/30 px-2 py-2 text-center"
              >
                <div className="font-mono text-base font-semibold leading-none text-theme-text">
                  {metric.value}
                </div>
                <div className="mt-1 font-mono text-2xs uppercase tracking-wider text-theme-textMuted">
                  {metric.label}
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="px-3.5 pb-3 pt-1 font-mono text-2xs text-theme-textMuted">
            {tr(['Нет данных', 'Маълумот нест', 'No data'], language)}
          </div>
        )
      ) : visibleRows.length > 0 ? (
        <ul className="m-0 max-h-[min(19rem,42dvh)] list-none overflow-y-auto overscroll-contain px-1.5 pb-1.5">
          {visibleRows.map((row) => (
            <li
              key={row.id}
              onMouseEnter={
                row.children ? (event) => openSubPanel(row, event.currentTarget) : undefined
              }
              onMouseLeave={row.children ? scheduleSubClose : undefined}
              onFocusCapture={
                row.children ? (event) => openSubPanel(row, event.currentTarget) : undefined
              }
            >
              <button
                type="button"
                onClick={row.onSelect}
                className="group/preview flex min-h-[44px] w-full items-start gap-2 rounded-lg px-2 py-1.5 text-left transition-colors hover:bg-theme-bg/60 focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-theme-gold"
              >
                <span className="min-w-0 flex-1">
                  {row.badge && (
                    <span className="mb-0.5 block font-mono text-2xs font-semibold text-theme-goldText">
                      {row.badge}
                    </span>
                  )}
                  <span className="line-clamp-2 text-xs leading-snug text-theme-text group-hover/preview:text-theme-goldText">
                    {row.title}
                  </span>
                  {row.meta && (
                    <span className="mt-0.5 line-clamp-2 font-mono text-2xs leading-snug text-theme-textMuted">
                      {row.meta}
                    </span>
                  )}
                </span>
                <ChevronRight
                  size={13}
                  aria-hidden="true"
                  className="mt-1 shrink-0 text-theme-textMuted opacity-50 transition-opacity group-hover/preview:opacity-100"
                />
              </button>
            </li>
          ))}
        </ul>
      ) : (
        <div className="px-3.5 pb-3 pt-1 font-mono text-2xs text-theme-textMuted">
          {failed
            ? tr(['Не удалось загрузить список', 'Рӯйхатро боргирӣ кардан нашуд', 'Could not load the list'], language)
            : tr(['Пока нет опубликованных материалов', 'Ҳоло маводи нашршуда нест', 'Nothing published yet'], language)}
        </div>
      )}

      <div className="px-2.5 pb-2.5 pt-1">
        <button
          type="button"
          onClick={onFooterAction}
          className="flex min-h-[44px] w-full items-center justify-between gap-2 rounded-xl border border-theme-gold/30 bg-theme-gold/10 px-3 font-mono text-xs font-semibold text-theme-goldText transition-colors hover:border-theme-gold/50 hover:bg-theme-gold/15 focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-theme-gold"
        >
          <span className="truncate">{footerLabel}</span>
          <ArrowRight size={13} aria-hidden="true" className="shrink-0" />
        </button>
      </div>
    </div>

    {subPanel && subPanelRow?.children && (
      <div
        ref={subPreviewRef}
        id={`${id}-sub`}
        role="region"
        aria-label={subPanelRow.title}
        onMouseEnter={() => {
          cancelSubClose();
          onEnter();
        }}
        onMouseLeave={() => {
          setSubPanel(null);
          onLeave();
        }}
        onFocusCapture={() => {
          cancelSubClose();
          onEnter();
        }}
        style={{ position: 'fixed', top: subPanel.top, left: subPanel.left }}
        className="content-card !p-0 fixed z-[81] w-[300px] max-w-[calc(100vw-16px)] rounded-2xl shadow-2xl"
      >
        <div className="flex items-start gap-2.5 px-3.5 pb-2 pt-3">
          <span
            className="grid h-8 w-8 shrink-0 place-items-center rounded-lg border border-theme-gold/30 bg-theme-gold/10 text-theme-goldText"
            aria-hidden="true"
          >
            <Icon size={15} />
          </span>
          <div className="min-w-0 flex-1">
            <div className="truncate text-xs font-semibold leading-snug text-theme-text">
              {subPanelRow.title}
            </div>
            <div className="mt-0.5 truncate font-mono text-2xs uppercase tracking-[0.12em] text-theme-textMuted">
              {kicker}
            </div>
          </div>
          <span className="shrink-0 rounded-full border border-theme-border px-1.5 py-0.5 font-mono text-2xs text-theme-textMuted">
            {subPanelRow.children.length}
          </span>
        </div>
        <ul className="m-0 max-h-[min(24rem,62dvh)] list-none overflow-y-auto overscroll-contain px-1.5 pb-1.5">
          {subPanelRow.children.map((child) => (
            <li key={child.id}>
              <button
                type="button"
                onClick={child.onSelect}
                className="group/preview-court flex min-h-[44px] w-full items-start gap-2 rounded-lg px-2 py-1.5 text-left transition-colors hover:bg-theme-bg/60 focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-theme-gold"
              >
                <span className="min-w-0 flex-1">
                  <span className="line-clamp-2 text-xs leading-snug text-theme-text group-hover/preview-court:text-theme-goldText">
                    {child.title}
                  </span>
                  {child.meta && (
                    <span className="mt-0.5 block font-mono text-2xs leading-snug text-theme-textMuted">
                      {child.meta}
                    </span>
                  )}
                </span>
                <ChevronRight
                  size={13}
                  aria-hidden="true"
                  className="mt-1 shrink-0 text-theme-textMuted opacity-50 transition-opacity group-hover/preview-court:opacity-100"
                />
              </button>
            </li>
          ))}
        </ul>
      </div>
    )}
    </>
  );
};

export default NavLinkPreview;
