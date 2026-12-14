/**
 * News → 3D slider mapping, shared by the public API (server/index.ts), the
 * admin import dialog and the seed script. One definition for the cover image,
 * date format, category and summary keeps all three surfaces in agreement.
 */

export const NEWS_SLIDE_FALLBACK_IMAGE = '/supreme-court-night.jpg';

export const NEWS_SLIDE_DEFAULT_CATEGORY = {
  tj: 'ХАБАРҲОИ СУДИ ОЛӢ',
  ru: 'НОВОСТИ ВЕРХОВНОГО СУДА',
  en: 'SUPREME COURT NEWS',
} as const;

export interface NewsSlideSource {
  id?: number | string;
  slug?: string | null;
  title_ru?: string | null;
  title_tj?: string | null;
  title_en?: string | null;
  excerpt_ru?: string | null;
  excerpt_tj?: string | null;
  excerpt_en?: string | null;
  body_ru?: string | null;
  body_tj?: string | null;
  body_en?: string | null;
  gallery?: string | string[] | null;
  cover_image?: string | null;
  published_at?: string | null;
  keywords?: string | null;
  category?: string | null;
}

export interface MappedNewsSlide {
  titleTj: string;
  titleRu: string;
  titleEn: string;
  summaryTj: string;
  summaryRu: string;
  summaryEn: string;
  categoryTj: string;
  categoryRu: string;
  categoryEn: string;
  imageUrl: string;
  linkUrl?: string;
  dateText: string;
}

/** Gallery is a JSON array of URLs in the CMS; tolerate an already-parsed array. */
export function parseGallery(gallery: unknown): string[] {
  let list: unknown[] = [];
  if (Array.isArray(gallery)) {
    list = gallery;
  } else if (typeof gallery === 'string' && gallery.trim()) {
    try {
      const parsed = JSON.parse(gallery);
      list = Array.isArray(parsed) ? parsed : [];
    } catch {
      list = gallery.split(/[\n,]/);
    }
  }
  return list
    .map((entry) => {
      if (typeof entry === 'string') return entry.trim();
      if (entry && typeof entry === 'object' && typeof (entry as any).url === 'string') {
        return String((entry as any).url).trim();
      }
      return '';
    })
    .filter((url) => url.length > 0);
}

export function stripNewsHtml(input: string | null | undefined): string {
  return (input || '')
    .replace(/<script[\s\S]*?<\/script>/gi, ' ')
    .replace(/<style[\s\S]*?<\/style>/gi, ' ')
    .replace(/<[^>]+>/g, ' ')
    .replace(/&nbsp;/gi, ' ')
    .replace(/&laquo;/gi, '«')
    .replace(/&raquo;/gi, '»')
    .replace(/&mdash;/gi, '—')
    .replace(/&ndash;/gi, '–')
    .replace(/&quot;/gi, '"')
    .replace(/&#0*39;|&apos;/gi, "'")
    .replace(/&amp;/gi, '&')
    .replace(/\s+/g, ' ')
    .trim();
}

export function truncateNewsSummary(input: string, max = 190): string {
  const text = input.trim();
  if (text.length <= max) return text;
  const cut = text.slice(0, max);
  const lastSpace = cut.lastIndexOf(' ');
  return `${(lastSpace > max * 0.6 ? cut.slice(0, lastSpace) : cut).replace(/[.,;:!?—-]+$/, '')}…`;
}

/** dd.mm.yyyy, timezone independent for the date-only values the CMS stores. */
export function formatNewsSlideDate(value: string | null | undefined): string {
  if (!value) return '';
  const raw = String(value).trim();
  const iso = /^(\d{4})-(\d{2})-(\d{2})/.exec(raw);
  if (iso) return `${iso[3]}.${iso[2]}.${iso[1]}`;
  const parsed = new Date(raw);
  if (Number.isNaN(parsed.getTime())) return raw;
  const dd = String(parsed.getDate()).padStart(2, '0');
  const mm = String(parsed.getMonth() + 1).padStart(2, '0');
  return `${dd}.${mm}.${parsed.getFullYear()}`;
}

type CategoryTriplet = { tj: string; ru: string; en: string };

const CATEGORY_RULES: Array<{ test: RegExp; category: CategoryTriplet }> = [
  {
    test: /(моликияти зеҳнӣ|интеллектуал|wipo|intellectual property)/i,
    category: { tj: 'МОЛИКИЯТИ ЗЕҲНӢ', ru: 'ИНТЕЛЛЕКТУАЛЬНАЯ СОБСТВЕННОСТЬ', en: 'INTELLECTUAL PROPERTY' },
  },
  {
    test: /(кӯдак|кудак|ребён|ребен|дети|child)/i,
    category: { tj: 'АДОЛАТИ СУДӢ БАРОИ КӮДАКОН', ru: 'ПРАВОСУДИЕ ДЛЯ ДЕТЕЙ', en: 'JUSTICE FOR CHILDREN' },
  },
  {
    test: /(волоияти қонун|верховенств|rule of law)/i,
    category: { tj: 'ҲОКОМИЯТИ ҚОНУН', ru: 'ВЕРХОВЕНСТВО ЗАКОНА', en: 'RULE OF LAW' },
  },
  {
    test: /(созмони судяҳо|союз судей|union of judges)/i,
    category: { tj: 'СОЗМОНИ СУДЯҲО', ru: 'СОЮЗ СУДЕЙ', en: 'UNION OF JUDGES' },
  },
  {
    test: /(давлатдор|государственност|statehood|пешвои миллат)/i,
    category: { tj: 'ДАВЛАТДОРӢ', ru: 'ГОСУДАРСТВЕННОСТЬ', en: 'STATEHOOD' },
  },
  {
    test: /(пленум|plenum)/i,
    category: { tj: 'ПЛЕНУМИ СУДИ ОЛӢ', ru: 'ПЛЕНУМ ВЕРХОВНОГО СУДА', en: 'SUPREME COURT PLENUM' },
  },
  {
    test: /(ҳалнома|приговор|амалияи судӣ|судебная практика|judicial practice)/i,
    category: { tj: 'АМАЛИЯИ СУДӢ', ru: 'СУДЕБНАЯ ПРАКТИКА', en: 'JUDICIAL PRACTICE' },
  },
  {
    test: /(байналмилал|международ|international|снг|\bcis\b|женев|geneva|минск|minsk|unhcr|iplp)/i,
    category: { tj: 'ҲАМКОРИИ БАЙНАЛМИЛАЛӢ', ru: 'МЕЖДУНАРОДНОЕ СОТРУДНИЧЕСТВО', en: 'INTERNATIONAL COOPERATION' },
  },
  {
    test: /(форум|конференс|forum|conference)/i,
    category: { tj: 'ФОРУМУ КОНФЕРЕНСИЯҲО', ru: 'ФОРУМЫ И КОНФЕРЕНЦИИ', en: 'FORUMS & CONFERENCES' },
  },
];

export function getNewsSlideCategory(item: NewsSlideSource): CategoryTriplet {
  const haystack = [item.keywords, item.category, item.title_ru, item.title_tj, item.title_en]
    .filter(Boolean)
    .join(' ');
  return CATEGORY_RULES.find((rule) => rule.test.test(haystack))?.category || NEWS_SLIDE_DEFAULT_CATEGORY;
}

export function getNewsSlideImage(item: NewsSlideSource): string {
  const gallery = parseGallery(item.gallery);
  if (gallery.length > 0) return gallery[0];
  if (item.cover_image) {
    return item.cover_image.startsWith('/') ? item.cover_image : `/uploads/${item.cover_image}`;
  }
  return NEWS_SLIDE_FALLBACK_IMAGE;
}

function summaryOf(...candidates: Array<string | null | undefined>): string {
  for (const candidate of candidates) {
    const plain = stripNewsHtml(candidate);
    if (plain) return truncateNewsSummary(plain);
  }
  return '';
}

export function mapNewsToSlideData(item: NewsSlideSource): MappedNewsSlide {
  const category = getNewsSlideCategory(item);
  const imageUrl = getNewsSlideImage(item);
  return {
    titleTj: item.title_tj || item.title_ru || item.title_en || '',
    titleRu: item.title_ru || item.title_tj || item.title_en || '',
    titleEn: item.title_en || item.title_ru || item.title_tj || '',
    summaryTj: summaryOf(item.excerpt_tj, item.body_tj, item.excerpt_ru, item.body_ru, item.excerpt_en, item.body_en),
    summaryRu: summaryOf(item.excerpt_ru, item.body_ru, item.excerpt_en, item.body_en, item.excerpt_tj, item.body_tj),
    summaryEn: summaryOf(item.excerpt_en, item.body_en, item.excerpt_ru, item.body_ru, item.excerpt_tj, item.body_tj),
    categoryTj: category.tj,
    categoryRu: category.ru,
    categoryEn: category.en,
    imageUrl,
    linkUrl: item.slug ? `/news/${item.slug}` : undefined,
    dateText: formatNewsSlideDate(item.published_at) || '2026',
  };
}
