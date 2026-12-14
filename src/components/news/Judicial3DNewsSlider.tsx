import React, { useState, useEffect, useRef, useCallback } from 'react';
import { ChevronLeft, ChevronRight, Play, Pause, Calendar, ArrowUpRight, Sparkles } from 'lucide-react';
import { useLanguage } from '../../context/LanguageContext';
import { useDeviceCapability } from '../../context/DeviceCapabilityContext';
import { NEWS_SLIDE_FALLBACK_IMAGE } from '../../lib/slider3dNews';
import {
  Slider3DConfig,
  Slider3DSlide,
  DEFAULT_SLIDER_3D_CONFIG,
  DEFAULT_SLIDER_3D_SLIDES,
} from '../../types/slider3d';

export interface NewsSlideItem {
  id: string;
  titleRu: string;
  titleTj: string;
  titleEn?: string;
  summaryRu: string;
  summaryTj: string;
  summaryEn?: string;
  date: string;
  categoryRu?: string;
  categoryTj?: string;
  categoryEn?: string;
  image: string;
  url?: string;
  slug?: string;
}

export interface Judicial3DNewsSliderProps {
  onOpenNewsItem?: (item: any) => void;
  onOpenAllNews?: () => void;
  region?: string;
  categoryTj?: string;
  categoryRu?: string;
  categoryEn?: string;
  // Optional configuration overrides for admin preview or customized embedding
  configOverride?: Partial<Slider3DConfig>;
  slidesOverride?: Slider3DSlide[];
  previewLanguage?: 'tj' | 'ru' | 'en';
  previewDark?: boolean;
}

const DEFAULT_CATEGORY = {
  tj: 'ХАБАРҲОИ СУДИ ОЛӢ',
  ru: 'НОВОСТИ ВЕРХОВНОГО СУДА',
  en: 'SUPREME COURT NEWS',
};

const UI_TEXT = {
  tj: {
    region: 'Слайдери 3D-и хабарҳои асосӣ',
    carousel: 'карусел',
    prev: 'Хабари қаблӣ',
    next: 'Хабари навбатӣ',
    pause: 'Таваққуфи гардиш',
    play: 'Оғози гардиш',
    slide: 'Слайд',
    of: 'аз',
    goTo: 'Гузариш ба слайд',
  },
  ru: {
    region: '3D-слайдер главных новостей',
    carousel: 'карусель',
    prev: 'Предыдущая новость',
    next: 'Следующая новость',
    pause: 'Остановить автопрокрутку',
    play: 'Запустить автопрокрутку',
    slide: 'Слайд',
    of: 'из',
    goTo: 'Перейти к слайду',
  },
  en: {
    region: '3D Judicial News Slider',
    carousel: 'carousel',
    prev: 'Previous news',
    next: 'Next news',
    pause: 'Pause autoplay',
    play: 'Start autoplay',
    slide: 'Slide',
    of: 'of',
    goTo: 'Go to slide',
  },
} as const;

type SupportedLanguage = keyof typeof UI_TEXT;

const LETTER_RE = /[^A-Za-zА-Яа-яЁёҶҷӢӣӮӯҒғҲҳҚқ]/g;
const UPPER_RE = /[A-ZА-ЯЁҶӢӮҒҲҚ]/g;
const KEEP_UPPER = new Set([
  'СНГ', 'СССР', 'ООН', 'ОБСЕ', 'СБСЕ', 'ВКД', 'МВД', 'ВС', 'КЧС', 'НАН', 'РФ',
  'ЕАЭС', 'ШОС', 'СУД.ТҶ', 'SUD.TJ', 'WIPO', 'UNHCR', 'IPLP', '3D', 'AI', 'CIS', 'UN', 'EU',
]);

const isRomanNumeral = (word: string) => /^[IVXLCDM]+$/.test(word);

/**
 * ALL-CAPS CMS titles are hard to read in a carousel. Convert them to sentence
 * case while keeping Roman numerals, digits and a small acronym list intact,
 * and capitalising proper names inside «…».
 */
function toReadableTitle(text: string): string {
  if (!text) return '';
  const trimmed = text.trim().replace(/\s+/g, ' ');
  const letters = trimmed.replace(LETTER_RE, '');
  if (letters.length <= 5) return trimmed;
  const uppercase = (letters.match(UPPER_RE) || []).length;
  if (uppercase / letters.length <= 0.6) return trimmed;

  let inQuote = false;
  return trimmed
    .split(' ')
    .map((word, index) => {
      const core = word.replace(LETTER_RE, '');
      const opensQuote = word.includes('«') || word.startsWith('"');
      const closesQuote = word.includes('»') || word.endsWith('"');
      if (opensQuote) inQuote = true;
      const keepUpper =
        KEEP_UPPER.has(core.toUpperCase()) || isRomanNumeral(core) || /\d/.test(core);
      const quoted = inQuote;
      if (closesQuote) inQuote = false;

      if (keepUpper) return word;
      const lower = word.toLowerCase();
      if (index === 0 || quoted) {
        return lower.replace(/[a-zа-яёҷӣӯғҳқ]/, (match) => match.toUpperCase());
      }
      return lower;
    })
    .join(' ');
}

function toNewsSlide(slide: Slider3DSlide): NewsSlideItem {
  return {
    id: String(slide.id),
    titleTj: slide.titleTj,
    titleRu: slide.titleRu,
    titleEn: slide.titleEn || slide.titleRu,
    summaryTj: slide.summaryTj,
    summaryRu: slide.summaryRu,
    summaryEn: slide.summaryEn || slide.summaryRu,
    categoryTj: slide.categoryTj || DEFAULT_CATEGORY.tj,
    categoryRu: slide.categoryRu || DEFAULT_CATEGORY.ru,
    categoryEn: slide.categoryEn || DEFAULT_CATEGORY.en,
    date: slide.dateText || '',
    image: slide.imageUrl,
    url: slide.linkUrl,
  };
}

function handleImageError(event: React.SyntheticEvent<HTMLImageElement>) {
  const image = event.currentTarget;
  if (image.dataset.fallbackApplied === '1') return;
  image.dataset.fallbackApplied = '1';
  image.src = NEWS_SLIDE_FALLBACK_IMAGE;
}

export const Judicial3DNewsSlider: React.FC<Judicial3DNewsSliderProps> = ({
  onOpenNewsItem,
  onOpenAllNews,
  region,
  categoryTj,
  categoryRu,
  categoryEn,
  configOverride,
  slidesOverride,
  previewLanguage,
}) => {
  const { language: ctxLanguage } = useLanguage();
  // Reduced-motion users and low-end devices get no autoplay and no tilt:
  // the tilt writes CSS variables on pointermove, which those devices skip.
  const { isReducedMotion, tier } = useDeviceCapability();
  const motionOff = isReducedMotion || tier === 'low-end';

  const language: SupportedLanguage =
    previewLanguage || ((ctxLanguage as SupportedLanguage) ?? 'tj');
  const ui = UI_TEXT[language] || UI_TEXT.tj;

  const [config, setConfig] = useState<Slider3DConfig>({
    ...DEFAULT_SLIDER_3D_CONFIG,
    ...configOverride,
  });

  // No placeholder news while the API is in flight: the bundled defaults are
  // last-resort content, so they are only used when the request fails or comes
  // back empty. Starting from them made the carousel flash old demo headlines
  // on every cold load.
  const [slides, setSlides] = useState<NewsSlideItem[]>(() => {
    if (slidesOverride) return slidesOverride.map(toNewsSlide);
    // A config-only preview never fetches, so it keeps the bundled slides.
    if (configOverride) return DEFAULT_SLIDER_3D_SLIDES.map(toNewsSlide);
    return [];
  });
  const [isLoadingSlides, setIsLoadingSlides] = useState(!slidesOverride && !configOverride);

  const [currentIndex, setCurrentIndex] = useState(0);
  const [isPlaying, setIsPlaying] = useState(true);
  const [isHovered, setIsHovered] = useState(false);
  const [isFocusWithin, setIsFocusWithin] = useState(false);
  const [isDragging, setIsDragging] = useState(false);
  const [dragStartX, setDragStartX] = useState(0);
  const [dragDistance, setDragDistance] = useState(0);
  const [isNarrow, setIsNarrow] = useState(false);
  const sliderRef = useRef<HTMLDivElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const didDragRef = useRef(false);

  // Sync config override changes
  useEffect(() => {
    if (configOverride) {
      setConfig((prev) => ({ ...prev, ...configOverride }));
    }
  }, [configOverride]);

  // Sync slides override changes
  useEffect(() => {
    if (slidesOverride) {
      setSlides(slidesOverride.map(toNewsSlide));
    }
  }, [slidesOverride]);

  // Fetch dynamic data from API if no overrides provided
  useEffect(() => {
    if (slidesOverride || configOverride) {
      setIsLoadingSlides(false);
      return;
    }

    let isMounted = true;
    setIsLoadingSlides(true);
    const url = region
      ? `/api/slider-3d?region=${encodeURIComponent(region)}`
      : '/api/slider-3d';

    const applyDefaults = () => {
      if (isMounted) setSlides(DEFAULT_SLIDER_3D_SLIDES.map(toNewsSlide));
    };

    (async () => {
      try {
        const res = await fetch(url);
        if (!res.ok) {
          applyDefaults();
          return;
        }
        const data = await res.json();
        if (!isMounted || !data) return;

        if (data.config) {
          setConfig((prev) => ({ ...prev, ...data.config }));
        }

        if (Array.isArray(data.slides) && data.slides.length > 0) {
          const mapped: NewsSlideItem[] = data.slides.map((item: any) => ({
            id: String(item.id),
            titleTj: item.titleTj || item.title_tj || '',
            titleRu: item.titleRu || item.title_ru || '',
            titleEn: item.titleEn || item.title_en || item.titleRu || item.title_ru || '',
            summaryTj: item.summaryTj || item.summary_tj || '',
            summaryRu: item.summaryRu || item.summary_ru || '',
            summaryEn: item.summaryEn || item.summary_en || item.summaryRu || item.summary_ru || '',
            categoryTj: item.categoryTj || item.category_tj || categoryTj || DEFAULT_CATEGORY.tj,
            categoryRu: item.categoryRu || item.category_ru || categoryRu || DEFAULT_CATEGORY.ru,
            categoryEn: item.categoryEn || item.category_en || categoryEn || DEFAULT_CATEGORY.en,
            date: item.dateText || item.date_text || '',
            image: item.imageUrl || item.image_url || NEWS_SLIDE_FALLBACK_IMAGE,
            url: item.linkUrl || item.link_url || undefined,
            slug: item.slug,
          }));
          setSlides(mapped);
        } else {
          applyDefaults();
        }
      } catch {
        applyDefaults();
      } finally {
        if (isMounted) setIsLoadingSlides(false);
      }
    })();

    return () => {
      isMounted = false;
    };
  }, [region, categoryRu, categoryTj, categoryEn, slidesOverride, configOverride]);

  // Responsive side-card offset. A 280px offset pushes both neighbours fully
  // outside a 390px viewport, which left the stage looking like a single card.
  useEffect(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return;
    const query = window.matchMedia('(max-width: 639px)');
    const sync = () => setIsNarrow(query.matches);
    sync();
    query.addEventListener?.('change', sync);
    return () => query.removeEventListener?.('change', sync);
  }, []);

  // A shorter list (source mode switch, admin edit) must not leave the index
  // pointing past the end.
  useEffect(() => {
    setCurrentIndex((index) => (index >= slides.length ? 0 : index));
  }, [slides.length]);

  const total = slides.length;
  const canWrap = config.infiniteLoop;

  const nextSlide = useCallback(() => {
    setCurrentIndex((prev) => {
      if (prev + 1 < total) return prev + 1;
      return canWrap ? 0 : prev;
    });
  }, [total, canWrap]);

  const prevSlide = useCallback(() => {
    setCurrentIndex((prev) => {
      if (prev - 1 >= 0) return prev - 1;
      return canWrap ? Math.max(0, total - 1) : prev;
    });
  }, [total, canWrap]);

  const goToSlide = useCallback(
    (index: number) => {
      if (!Number.isFinite(index)) return;
      setCurrentIndex(Math.max(0, Math.min(total - 1, index)));
    },
    [total]
  );

  const togglePlay = () => {
    if (!isPlaying && !canWrap && currentIndex >= total - 1) {
      setCurrentIndex(0);
    }
    setIsPlaying((playing) => !playing);
  };

  // Autoplay timer. Hover and keyboard focus both pause it, so a reader is
  // never moved away mid-paragraph.
  const paused = !config.autoplay || !isPlaying || isDragging || total <= 1 || (config.pauseOnHover && (isHovered || isFocusWithin));

  useEffect(() => {
    if (motionOff || paused) return;
    const intervalSec = Math.max(2, config.interval || 6);
    const timer = setInterval(nextSlide, intervalSec * 1000);
    return () => clearInterval(timer);
  }, [motionOff, paused, nextSlide, config.interval]);

  // Stop the timer at the last slide when looping is off.
  useEffect(() => {
    if (!canWrap && isPlaying && currentIndex >= total - 1 && total > 0) {
      setIsPlaying(false);
    }
  }, [canWrap, isPlaying, currentIndex, total]);

  const openItem = (item: NewsSlideItem | undefined) => {
    if (!item) return;
    if (onOpenNewsItem) {
      onOpenNewsItem(item);
      return;
    }
    if (item.url) window.location.assign(item.url);
  };

  const resetTilt = () => {
    if (!stageRef.current) return;
    stageRef.current.style.setProperty('--tilt-x', '0');
    stageRef.current.style.setProperty('--tilt-y', '0');
  };

  // Keyboard navigation belongs to the region; keys pressed on one of its
  // buttons or links must stay with that control (Enter used to fire twice).
  const handleKeyDown = (event: React.KeyboardEvent) => {
    const target = event.target as HTMLElement;
    const onControl = target !== event.currentTarget && !!target.closest('button, a, input, select, textarea');
    if (onControl) return;

    switch (event.key) {
      case 'ArrowLeft':
        event.preventDefault();
        prevSlide();
        break;
      case 'ArrowRight':
        event.preventDefault();
        nextSlide();
        break;
      case 'Home':
        event.preventDefault();
        goToSlide(0);
        break;
      case 'End':
        event.preventDefault();
        goToSlide(total - 1);
        break;
      case 'Enter':
      case ' ':
        if (target === event.currentTarget) {
          event.preventDefault();
          openItem(slides[currentIndex]);
        }
        break;
      default:
        break;
    }
  };

  // Mouse drag & touch swipe
  const handlePointerDown = (event: React.PointerEvent) => {
    if (!config.dragEnabled) return;
    if (event.pointerType === 'mouse' && event.button !== 0) return;
    didDragRef.current = false;
    setIsDragging(true);
    setDragStartX(event.clientX);
    setDragDistance(0);
  };

  const handlePointerMove = (event: React.PointerEvent) => {
    if (isDragging && config.dragEnabled) {
      setDragDistance(event.clientX - dragStartX);
    }
    // Parallax tilt is written as CSS variables so a pointermove does not
    // re-render the three cards on every frame.
    if (config.tiltEnabled && !motionOff && stageRef.current) {
      const rect = stageRef.current.getBoundingClientRect();
      const x = (event.clientX - rect.left) / rect.width - 0.5;
      const y = (event.clientY - rect.top) / rect.height - 0.5;
      stageRef.current.style.setProperty('--tilt-x', (x * 6).toFixed(2));
      stageRef.current.style.setProperty('--tilt-y', (y * -6).toFixed(2));
    }
  };

  const handlePointerUp = () => {
    if (!isDragging) return;
    if (Math.abs(dragDistance) > 10) didDragRef.current = true;
    if (dragDistance > 45) {
      prevSlide();
    } else if (dragDistance < -45) {
      nextSlide();
    }
    setIsDragging(false);
    setDragDistance(0);
  };

  const handleCardClick = (index: number, isCenter: boolean) => {
    if (didDragRef.current) {
      didDragRef.current = false;
      return;
    }
    if (isCenter) {
      openItem(slides[index]);
    } else {
      // The neighbour under the cursor may be either side; step towards it.
      const forward = (index - currentIndex + total) % total;
      if (forward === 1) nextSlide();
      else prevSlide();
    }
  };

  // Header badge text
  const badgeText =
    language === 'tj'
      ? config.badgeTextTj || 'Хабарҳои асосӣ // 3D Карусел'
      : language === 'en'
      ? config.badgeTextEn || 'Featured News // 3D Slider'
      : config.badgeTextRu || 'Главные новости // 3D Слайдер';

  const readMoreText =
    language === 'tj'
      ? config.readMoreTextTj || 'Муфассал хондан'
      : language === 'en'
      ? config.readMoreTextEn || 'Read Full Story'
      : config.readMoreTextRu || 'Читать подробнее';

  const allNewsText =
    language === 'tj'
      ? config.allNewsTextTj || 'Ҳамаи хабарҳо'
      : language === 'en'
      ? config.allNewsTextEn || 'All News'
      : config.allNewsTextRu || 'Все новости';

  // Active accent follows the theme tokens; cyber uses the digital accent,
  // everything else stays on judicial gold. No per-slide hex overrides.
  const accentVar = config.cardTheme === 'cyber' ? 'var(--accent-digital)' : 'var(--accent-gold)';
  const activeGlow = (() => {
    const glow = (percent: number) =>
      `color-mix(in srgb, ${accentVar} ${percent}%, transparent)`;
    switch (config.glowIntensity) {
      case 'none':
        return 'var(--card-shadow)';
      case 'soft':
        return `0 12px 30px rgb(0 0 0 / 0.35), 0 0 16px ${glow(45)}`;
      case 'strong':
        return `0 24px 60px rgb(0 0 0 / 0.55), 0 0 40px ${glow(65)}, 0 0 10px ${glow(35)}`;
      case 'medium':
      default:
        return `0 18px 45px rgb(0 0 0 / 0.45), 0 0 28px ${glow(55)}`;
    }
  })();

  const cardThemeClass =
    config.cardTheme === 'gold_bordered'
      ? 'border-theme-gold/60'
      : config.cardTheme === 'cyber'
      ? 'border-theme-digital/60'
      : 'border-theme-border/70';

  const stageHeightPx = config.stageHeight || 400;
  const cardWidthPx = config.cardWidth || 660;
  const cardHeightPx = config.cardHeight || 370;
  const cardRadiusPx = config.cardRadius || 24;
  const perspectivePx = config.perspective || 1200;
  const overlayOpacity = Math.max(0, Math.min(100, Number(config.imageOverlayOpacity ?? 60)));
  const scrimOpacity = 0.45 + (overlayOpacity / 100) * 0.55;

  const currentTitle = (() => {
    const item = slides[currentIndex];
    if (!item) return '';
    const raw = language === 'en' ? item.titleEn || item.titleRu : language === 'tj' ? item.titleTj : item.titleRu;
    return toReadableTitle(raw || '');
  })();

  const sideOffsetX = isNarrow
    ? Math.min(config.sideOffsetX ?? 280, 170)
    : config.sideOffsetX ?? 280;
  const sideOffsetZ = config.sideOffsetZ ?? -120;
  const sideRotateY = config.sideRotateY ?? 18;
  const sideScale = isNarrow ? Math.max(0.8, config.sideScale ?? 0.88) : config.sideScale ?? 0.88;
  const sideOpacity = isNarrow ? Math.max(0.5, config.sideOpacity ?? 0.7) : config.sideOpacity ?? 0.7;
  const disablePrev = !canWrap && currentIndex === 0;
  const disableNext = !canWrap && currentIndex >= total - 1;

  return (
    <div
      ref={sliderRef}
      role="region"
      aria-roledescription={ui.carousel}
      aria-label={ui.region}
      tabIndex={0}
      onKeyDown={handleKeyDown}
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={handlePointerUp}
      onPointerCancel={handlePointerUp}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => {
        setIsHovered(false);
        handlePointerUp();
        resetTilt();
      }}
      onFocusCapture={() => setIsFocusWithin(true)}
      onBlurCapture={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget as Node | null)) {
          setIsFocusWithin(false);
        }
      }}
      className="relative w-full overflow-hidden select-none py-4 outline-none focus-visible:ring-2 focus-visible:ring-theme-gold focus-visible:ring-offset-2 focus-visible:ring-offset-theme-bg rounded-3xl"
      style={{
        perspective: `${perspectivePx}px`,
        ['--slide-stage-h' as string]: `${stageHeightPx}px`,
        ['--slide-card-h' as string]: `${cardHeightPx}px`,
      }}
    >
      {/* Top Header Control Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 mb-4 px-1 sm:px-2">
        {config.showBadge ? (
          <div className="flex items-center gap-2 min-w-0 font-mono text-xs text-theme-goldText">
            <Sparkles size={14} className="shrink-0" aria-hidden="true" />
            <span className="font-bold uppercase tracking-wider truncate">{badgeText}</span>
          </div>
        ) : (
          <div />
        )}

        <div className="flex items-center gap-1.5 sm:gap-2 ml-auto">
          {/* Pagination Counter */}
          {config.showCounter && total > 0 && (
            <span
              className="surface-chip font-mono text-xs text-theme-textMuted px-2.5 py-1 rounded-full mr-0.5 sm:mr-1"
              aria-hidden="true"
            >
              {String(currentIndex + 1).padStart(2, '0')} / {String(total).padStart(2, '0')}
            </span>
          )}

          {/* Autoplay Pause/Play */}
          {config.showPlayPause && total > 1 && (
            <button
              type="button"
              onClick={togglePlay}
              aria-label={isPlaying ? ui.pause : ui.play}
              className="btn-icon tap-target w-11 h-11 rounded-full"
            >
              {isPlaying ? <Pause size={16} aria-hidden="true" /> : <Play size={16} aria-hidden="true" />}
            </button>
          )}

          {/* Prev / Next Buttons */}
          {config.showArrows && total > 1 && (
            <>
              <button
                type="button"
                onClick={prevSlide}
                disabled={disablePrev}
                aria-label={ui.prev}
                className="btn-icon tap-target w-11 h-11 rounded-full disabled:opacity-40 disabled:pointer-events-none"
              >
                <ChevronLeft size={18} aria-hidden="true" />
              </button>
              <button
                type="button"
                onClick={nextSlide}
                disabled={disableNext}
                aria-label={ui.next}
                className="btn-icon tap-target w-11 h-11 rounded-full disabled:opacity-40 disabled:pointer-events-none"
              >
                <ChevronRight size={18} aria-hidden="true" />
              </button>
            </>
          )}
        </div>
      </div>

      {/* 3D Visual Carousel Stage */}
      <div
        ref={stageRef}
        className="slide-3d-stage slide-3d-tilt relative w-full flex items-center justify-center"
      >
        {isLoadingSlides && slides.length === 0 && (
          <div
            className="slide-3d-card absolute w-[92%] overflow-hidden rounded-3xl border border-theme-border/70"
            style={{ maxWidth: `${cardWidthPx}px`, borderRadius: `${cardRadiusPx}px` }}
            aria-hidden="true"
          >
            <div className="absolute inset-0 animate-pulse bg-theme-surface/70 motion-reduce:animate-none" />
          </div>
        )}

        {slides.map((item, idx) => {
          let diff = (idx - currentIndex + total) % total;
          if (diff > total / 2) diff -= total;

          const isCenter = diff === 0;
          const isLeft = diff === -1;
          const isRight = diff === 1;
          const isVisible = isCenter || isLeft || isRight;

          if (!isVisible) return null;

          let translateX = 0;
          let translateZ = 0;
          let rotateY = 0;
          let scale = 1;
          let opacity = 1;
          let zIndex = 20;

          if (isCenter) {
            translateX = dragDistance * 0.4;
            translateZ = 40;
            scale = 1;
            opacity = 1;
            zIndex = 30;
          } else if (isLeft) {
            translateX = -sideOffsetX + dragDistance * 0.2;
            translateZ = sideOffsetZ;
            rotateY = sideRotateY;
            scale = sideScale;
            opacity = sideOpacity;
            zIndex = 10;
          } else if (isRight) {
            translateX = sideOffsetX + dragDistance * 0.2;
            translateZ = sideOffsetZ;
            rotateY = -sideRotateY;
            scale = sideScale;
            opacity = sideOpacity;
            zIndex = 10;
          }

          const rawTitle =
            language === 'en'
              ? item.titleEn || item.titleRu
              : language === 'tj'
              ? item.titleTj
              : item.titleRu;
          const title = toReadableTitle(rawTitle || '');
          const summary =
            language === 'en'
              ? item.summaryEn || item.summaryRu
              : language === 'tj'
              ? item.summaryTj
              : item.summaryRu;
          const category =
            language === 'en'
              ? item.categoryEn || item.categoryRu
              : language === 'tj'
              ? item.categoryTj
              : item.categoryRu;

          return (
            <div
              key={item.id || `slide-${idx}`}
              onClick={() => handleCardClick(idx, isCenter)}
              aria-hidden={isCenter ? undefined : 'true'}
              className={`
                slide-3d-card slide-3d-ink
                absolute w-[92%] overflow-hidden cursor-pointer
                border transition-[transform,opacity] duration-500 ease-out
                will-change-transform group motion-reduce:transition-none
                ${cardThemeClass}
              `}
              style={{
                maxWidth: `${cardWidthPx}px`,
                borderRadius: `${cardRadiusPx}px`,
                transform: `translateX(${translateX}px) translateZ(${translateZ}px) rotateY(${rotateY}deg) scale(${scale})`,
                opacity,
                zIndex,
                transformStyle: 'preserve-3d',
                borderColor: isCenter ? accentVar : undefined,
                boxShadow: isCenter ? activeGlow : undefined,
              }}
            >
              {/* Photo + the single scrim that guarantees readable text */}
              <div className="absolute inset-0 w-full h-full overflow-hidden">
                <img
                  src={item.image}
                  alt=""
                  loading={isCenter ? 'eager' : 'lazy'}
                  decoding="async"
                  draggable={false}
                  onError={handleImageError}
                  className="w-full h-full object-cover object-center transition-transform duration-700 group-hover:scale-[1.03] motion-reduce:transition-none motion-reduce:transform-none"
                />
                <div
                  className="slide-3d-scrim absolute inset-0"
                  style={{ opacity: scrimOpacity }}
                  aria-hidden="true"
                />
              </div>

              {/* Slide Content Layer */}
              <div className="relative z-10 w-full h-full p-4 sm:p-6 lg:p-8 flex flex-col justify-end text-left slide-3d-ink">
                <div className="flex flex-wrap items-center gap-2 mb-2 font-mono text-2xs sm:text-xs">
                  <span className="slide-3d-chip px-2.5 py-0.5 rounded-full font-bold uppercase tracking-wider">
                    {category}
                  </span>
                  {item.date && (
                    <span className="slide-3d-date">
                      <Calendar size={11} aria-hidden="true" /> {item.date}
                    </span>
                  )}
                </div>

                <h2 className="slide-3d-title font-serif font-bold text-base sm:text-lg lg:text-xl text-white line-clamp-3 leading-snug mb-2">
                  {title}
                </h2>

                <p className="slide-3d-summary font-sans text-xs sm:text-sm text-white/90 line-clamp-2 leading-relaxed mb-3 sm:mb-4">
                  {summary}
                </p>

                {isCenter && (
                  <div className="flex flex-wrap items-center gap-2">
                    {config.showReadMore && (
                      <button
                        type="button"
                        onClick={(event) => {
                          event.stopPropagation();
                          openItem(item);
                        }}
                        className="slide-3d-action"
                      >
                        <span>{readMoreText}</span>
                        <ArrowUpRight size={14} aria-hidden="true" />
                      </button>
                    )}
                    {config.showAllNews && onOpenAllNews && (
                      <button
                        type="button"
                        onClick={(event) => {
                          event.stopPropagation();
                          onOpenAllNews();
                        }}
                        className="slide-3d-ghost"
                      >
                        {allNewsText}
                      </button>
                    )}
                  </div>
                )}
              </div>
            </div>
          );
        })}
      </div>

      {/* Announce slide changes without interrupting autoplay readers. */}
      {total > 0 && (
        <p className="sr-only" aria-live={isPlaying && !motionOff ? 'off' : 'polite'} aria-atomic="true">
          {`${ui.slide} ${currentIndex + 1} ${ui.of} ${total}${currentTitle ? `: ${currentTitle}` : ''}`}
        </p>
      )}

      {/* Bottom Dots Indicator — each dot sits inside a 44px-tall hit area. */}
      {config.showDots && total > 1 && (
        <div className="flex items-center justify-center gap-0 mt-2">
          {slides.map((slide, dotIdx) => {
            const dotTitle =
              language === 'en'
                ? slide.titleEn || slide.titleRu
                : language === 'tj'
                ? slide.titleTj
                : slide.titleRu;
            return (
              <button
                key={`dot-${slide.id || dotIdx}`}
                type="button"
                onClick={() => goToSlide(dotIdx)}
                aria-label={`${ui.goTo} ${dotIdx + 1}${dotTitle ? `: ${toReadableTitle(dotTitle)}` : ''}`}
                aria-current={currentIndex === dotIdx ? 'true' : undefined}
                className="group flex h-11 w-11 items-center justify-center rounded-full focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-theme-gold"
              >
                <span
                  className={`block h-1.5 rounded-full transition-all duration-300 motion-reduce:transition-none ${
                    currentIndex === dotIdx
                      ? 'w-7 bg-theme-gold'
                      : 'w-2 bg-theme-border group-hover:bg-theme-gold/50'
                  }`}
                />
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
};

export default Judicial3DNewsSlider;
