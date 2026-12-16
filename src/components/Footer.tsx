import React, { useEffect, useRef, useState } from 'react';
import { MapPin, Phone, Mail, FileText, ChevronDown, ChevronLeft, ChevronRight, ArrowUp, Map, Code2, Globe } from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';
import { APP_VERSION, APP_VERSION_LABEL } from '../version';
import { useNavigate } from 'react-router-dom';
import { USEFUL_LINKS } from '../data/portalLinks';
import { REGIONAL_CLUSTERS } from '../data/sudTjData';
import { TajikistanMap } from './map/TajikistanMap';
import type { ModalTab } from './JudicialModal';
import { useGlobalSync } from '../hooks/useGlobalSync';
import { siteIconUrl } from '../utils/siteIcon';

interface FooterProps {
  onOpenSectionModal?: (tab: ModalTab) => void;
}

/** Favicon for a useful-site link: self-hosted icon from /site-icons when the
 *  host is bundled, graceful monogram fallback otherwise (no third-party call). */
const UsefulFavicon: React.FC<{ url: string; label: string }> = ({ url, label }) => {
  const [failed, setFailed] = useState(false);
  const icon = siteIconUrl(url);
  return (
    <span
      className="relative w-8 h-8 shrink-0 rounded-full surface-nest border border-theme-border flex items-center justify-center overflow-hidden"
      aria-hidden="true"
    >
      {failed || !icon ? (
        <span className="text-2xs font-mono font-bold text-theme-goldText">{label.slice(0, 2).toUpperCase()}</span>
      ) : (
        <img
          src={icon}
          alt=""
          width={20}
          height={20}
          loading="lazy"
          decoding="async"
          className="w-5 h-5 object-contain"
          onError={() => setFailed(true)}
        />
      )}
    </span>
  );
};

export const Footer: React.FC<FooterProps> = ({ onOpenSectionModal }) => {
  const { language, t } = useLanguage();
  const navigate = useNavigate();
  const pickLink = (l: { labelRu: string; labelTj: string; labelEn: string }) => language === 'en' ? l.labelEn : language === 'tj' ? l.labelTj : l.labelRu;
  const tickerStageRef = useRef<HTMLDivElement>(null);
  const [showTop, setShowTop] = useState(false);
  const [tickerDir, setTickerDir] = useState<'normal' | 'reverse' | null>(null);
  const [selectedRegion, setSelectedRegion] = useState<string | null>(null);
  // The map is the tallest block in the footer stack. On phones it starts
  // collapsed, so the contact links and the ticker are reachable without
  // scrolling past a 212px map card. From md the body is always visible.
  const [mapOpen, setMapOpen] = useState(false);
  const [marquee, setMarquee] = useState({ speed: 36, direction: 'left' as 'left'|'right', autoplay: true, pause_on_hover: true, pause_on_focus: true, logo_size: 84, gap: 12 });
  const [usefulSites, setUsefulSites] = useState<typeof USEFUL_LINKS>(USEFUL_LINKS);
  // Developer credit is a compact button; its details live in a small popover.
  const [devOpen, setDevOpen] = useState(false);
  const devRef = useRef<HTMLDivElement>(null);
  const devRole = language === 'en' ? 'Platform developer' : language === 'tj' ? 'Таҳиягари платформа' : 'Разработчик платформы';

  useEffect(() => {
    const onScroll = () => setShowTop(window.scrollY > 600);
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    if (!devOpen) return;
    const onDown = (e: MouseEvent) => {
      if (devRef.current && !devRef.current.contains(e.target as Node)) setDevOpen(false);
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setDevOpen(false);
    };
    document.addEventListener('mousedown', onDown);
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('mousedown', onDown);
      document.removeEventListener('keydown', onKey);
    };
  }, [devOpen]);
  const fetchFooterData = () => {
    fetch('/api/useful-sites').then(r=> r.ok? r.json(): USEFUL_LINKS).then((d:any)=> { if(Array.isArray(d) && d.length) setUsefulSites(d.map((x:any)=> ({url:x.url, labelRu:x.label_ru||x.labelRu, labelTj:x.label_tj||x.labelTj, labelEn:x.label_en||x.labelEn}))); }).catch(()=>{});
    fetch('/api/marquee-config').then(r=> r.ok? r.json(): null).then((c:any)=> { if(c) setMarquee({speed:c.speed||36, direction:c.direction||'left', autoplay:!!c.autoplay, pause_on_hover:!!c.pause_on_hover, pause_on_focus:!!c.pause_on_focus, logo_size:c.logo_size||84, gap:c.gap||12}); }).catch(()=>{});
  };
  useEffect(() => { fetchFooterData(); }, []);
  useGlobalSync(fetchFooterData, 5000);

  /* The ticker is the only always-on CSS animation in the footer. Pause it
     while the footer is offscreen: the compositor has nothing to redraw for a
     strip nobody can see. The class wins over the hover inline play-state. */
  useEffect(() => {
    const stage = tickerStageRef.current;
    if (!stage || typeof IntersectionObserver === 'undefined') return;
    const observer = new IntersectionObserver(
      ([entry]) => stage.classList.toggle('ticker-paused', !entry.isIntersecting),
      { threshold: 0 }
    );
    observer.observe(stage);
    return () => observer.disconnect();
  }, []);

  const scrollToTop = () => window.scrollTo({ top: 0, behavior: 'smooth' });

  // Data-driven single source
  const courtNav = [
    { label: language === 'en' ? 'About' : language === 'tj' ? 'Дар бораи суд' : 'О суде', to: '/about' },
    { label: language === 'en' ? 'Leadership' : language === 'tj' ? 'Роҳбарият' : 'Руководство', to: '/leadership' },
    { label: language === 'en' ? 'E-Library' : language === 'tj' ? 'Китобхона' : 'Библиотека', to: '/library' },
    { label: language === 'en' ? 'FAQ' : language === 'tj' ? 'Саволҳо' : 'Вопросы', to: '/faq' },
    { label: language === 'en' ? 'Sitemap' : language === 'tj' ? 'Харитаи сомона' : 'Карта сайта', to: '/sitemap' },
  ];

  const mapToggleLabel = mapOpen
    ? language === 'en' ? 'Hide' : language === 'tj' ? 'Пинҳон кардан' : 'Скрыть'
    : language === 'en' ? 'Show' : language === 'tj' ? 'Нишон додан' : 'Показать';
  const mapToggleAria = mapOpen
    ? language === 'en' ? 'Hide map' : language === 'tj' ? 'Харитаро пинҳон кардан' : 'Скрыть карту'
    : language === 'en' ? 'Show map' : language === 'tj' ? 'Харитаро нишон додан' : 'Показать карту';

  return (
    <>
      <footer className="relative z-20 mt-auto overflow-hidden select-none bg-transparent">
        {/* Background — no white overlay, natural building shows through.
            v2.22.0: local veil so the facade never competes with card text —
            transparent at top (architecture stays crisp), settling into a
            soft theme wash toward the columns. Plain gradient, no blur layer. */}
        <div
          className="absolute inset-0 pointer-events-none opacity-[0.02]"
          style={{
            backgroundImage: `radial-gradient(ellipse at 50% 0%, rgba(223,190,126,0.04) 0%, transparent 60%)`,
          }}
          aria-hidden="true"
        />
        <div
          className="absolute inset-0 pointer-events-none bg-gradient-to-b from-transparent via-theme-bg/20 to-theme-bg/50"
          aria-hidden="true"
        />

        {/* Glass layer — light continuance, not dark */}
        <div className="relative">
          <div className="site-container px-4 md:px-6 pt-2 pb-1.5">
            {/* 4-column compact footer — desktop 4 col, tablet 2 col, mobile stacked */}
            <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-1.5 mb-1.5">
              {/* 1 — СУДИ ОЛИИ — GlassNavigationColumn */}
              <nav aria-label={language === 'en' ? 'Supreme Court' : 'СУДИ ОЛИИ'} className="surface surface-card p-2 flex flex-col text-center">
                <div className="text-2xs uppercase tracking-widest text-theme-goldText mb-0.5 font-mono font-bold text-center">СУДИ ОЛИИ</div>
                <ul className="flex-1 flex flex-col justify-between gap-0 text-center" role="list">
                  {courtNav.map((l) => (
                    <li key={l.to}>
                      <a href={l.to} onClick={(e) => { e.preventDefault(); navigate(l.to); }} className="tap-target flex items-center justify-center gap-1 py-0.5 px-1.5 rounded-lg text-xs text-theme-textSec hover:text-theme-text hover:bg-theme-bg/60 border border-transparent hover:border-theme-border transition-colors text-center">
                        <span className="break-words">{l.label}</span>
                        <ChevronRight size={12} className="opacity-40 shrink-0" />
                      </a>
                    </li>
                  ))}
                  {[
                    { label: language === 'en' ? 'Hearings' : language === 'tj' ? 'Мурофиаҳо' : 'Заседания', tab: 'hearings' as ModalTab },
                    { label: language === 'en' ? 'Acts' : language === 'tj' ? 'Санадаҳо' : 'Акты', tab: 'acts' as ModalTab },
                  ].map((l) => (
                    <li key={l.tab}>
                      <button type="button" onClick={() => onOpenSectionModal?.(l.tab)} className="tap-target w-full flex items-center justify-center gap-1 py-0.5 px-1.5 rounded-lg text-xs text-theme-textSec hover:text-theme-goldText hover:bg-theme-bg/60 border border-transparent hover:border-theme-border transition-colors text-center">
                        <span className="break-words">{l.label}</span>
                        <ChevronRight size={12} className="opacity-40 shrink-0" />
                      </button>
                    </li>
                  ))}
                </ul>
              </nav>

              {/* 2 — СОМОНАҲОИ СУДҲОИ ҶУМҲУРӢ — Courts directory GlassList, single source */}
              <section aria-label="СОМОНАҲОИ СУДҲОИ ҶУМҲУРӢ" className="surface surface-card p-2 flex flex-col text-center">
                <div className="text-2xs uppercase tracking-widest text-theme-goldText mb-0.5 font-mono font-bold text-center">СОМОНАҲОИ СУДҲОИ ҶУМҲУРӢ</div>
                <div className="flex-1 max-h-[100px] overflow-y-auto pr-1 space-y-0 custom-scrollbar text-center">
                  {REGIONAL_CLUSTERS.map((rc) => (
                    <div key={rc.id} className="text-center">
                      <button
                        type="button"
                        onClick={() => setSelectedRegion(selectedRegion === rc.id ? null : rc.id)}
                        className={`tap-target w-full text-center px-1.5 py-0.5 rounded-lg text-2xs font-mono flex items-center justify-center gap-1 border transition-colors ${selectedRegion === rc.id ? 'bg-theme-gold/15 border-theme-gold/40 text-theme-text font-semibold' : 'border-transparent text-theme-textSec hover:text-theme-text hover:bg-theme-bg/60 hover:border-theme-border'}`}
                        aria-expanded={selectedRegion === rc.id}
                      >
                        <span className="break-words">{rc.nameRu} <span className="text-theme-textMuted">({rc.courts.length})</span></span>
                        <ChevronRight size={12} className={`shrink-0 transition-transform ${selectedRegion === rc.id ? 'rotate-90' : ''}`} />
                      </button>
                      {selectedRegion === rc.id && (
                        <ul className="mt-0.5 space-y-0.5 text-center">
                          {rc.courts.slice(0, 8).map((c) => (
                            <li key={c.id}>
                              <a href={`http://${c.domain ?? ''}`} target="_blank" rel="noreferrer" className="tap-target block py-0.5 text-2xs text-theme-textSec hover:text-theme-goldText transition-colors break-words text-center">
                                {c.nameRu}
                              </a>
                            </li>
                          ))}
                          {rc.courts.length > 8 && <li className="text-2xs text-theme-textMuted text-center">+{rc.courts.length - 8} {language === 'en' ? 'more' : 'еще'}</li>}
                        </ul>
                      )}
                    </div>
                  ))}
                </div>
              </section>

              {/* 3 — Interactive Tajikistan map — Liquid Glass map interface.
                  v2.22.0: stronger silhouette + visible markers (was pale). */}
              <section aria-label="Карта" className="surface surface-card p-2 flex flex-col text-center">
                <div className="mb-0.5 flex flex-wrap items-center justify-center gap-2 text-center">
                  <div className="text-2xs uppercase tracking-widest text-theme-goldText font-mono flex items-center justify-center gap-2 font-bold text-center">
                    <Map size={12} /> {language === 'en' ? 'Judicial Map' : language === 'tj' ? 'Харита' : 'Карта'}
                  </div>
                  <button
                    type="button"
                    onClick={() => setMapOpen((value) => !value)}
                    aria-expanded={mapOpen}
                    aria-controls="footer-map-body"
                    aria-label={mapToggleAria}
                    className="tap-target md:hidden -my-2 -mr-1 flex min-h-[44px] min-w-[44px] items-center justify-center gap-1 rounded-lg px-2 font-mono text-2xs uppercase tracking-wider text-theme-textSec transition-colors hover:text-theme-text focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-theme-gold"
                  >
                    <span>{mapToggleLabel}</span>
                    <ChevronDown
                      size={14}
                      aria-hidden="true"
                      className={`transition-transform ${mapOpen ? 'rotate-180' : ''}`}
                    />
                  </button>
                </div>
                <div id="footer-map-body" className={mapOpen ? '' : 'hidden md:block'}>
                  {/* v2.25.1: denser map well — was too transparent with a weak frame.
                      Solid glass surface + visible border so the map reads as a card. */}
                  <div className="relative h-[160px] rounded-lg overflow-hidden border border-theme-borderHover bg-theme-surface shadow-inner flex items-center justify-center p-1">
                    {/* Real Tajikistan: GADM ADM1 polygons, simplified locally.
                        Dushanbe + RRP are separate shapes selecting one cluster. */}
                    <TajikistanMap
                      selected={selectedRegion}
                      onSelect={(id) => setSelectedRegion(selectedRegion === id ? null : id)}
                      clusters={REGIONAL_CLUSTERS.map((rc) => ({ id: rc.id, label: rc.shortNameRu, count: rc.courts.length }))}
                      language={language}
                    />
                    <div className="absolute bottom-1 left-1.5 right-1.5 flex flex-wrap items-center justify-center gap-2 text-2xs font-mono text-theme-textMuted text-center">
                      <span>{language === 'en' ? 'Select region' : language === 'tj' ? 'Минтақаро интихоб кунед' : 'Выберите регион'}</span>
                      <span className="flex items-center gap-1"><span className="w-2 h-2 rounded-full bg-theme-gold animate-pulse" /> LIVE</span>
                    </div>
                  </div>
                  <div className="mt-0.5 text-center font-mono text-2xs text-theme-textSec">
                    {language === 'en' ? 'Boundaries: GADM' : language === 'tj' ? 'Сарҳадҳо: GADM' : 'Границы: GADM'}
                  </div>
                </div>
              </section>

              {/* 4 — ТАМОС — GlassContactPanel, real contacts */}
              <section aria-label="ТАМОС" className="surface surface-card p-2 flex flex-col text-center">
                <div className="text-2xs uppercase tracking-widest text-theme-goldText mb-0.5 font-mono font-bold text-center">ТАМОС</div>
                <address className="not-italic flex-1 flex flex-col justify-between gap-0.5 text-2xs text-center">
                  <div className="flex flex-col items-center justify-center gap-1 px-2 py-1 rounded-lg surface-nest border text-center">
                    <MapPin size={12} className="text-theme-gold shrink-0" />
                    <div className="text-theme-textSec leading-snug text-2xs min-w-0 text-center break-words">
                      <span className="text-2xs uppercase text-theme-textMuted mr-1.5">{t('contacts.legalAddressLabel')}</span>
                      {t('contacts.legalAddressValue')}
                    </div>
                  </div>
                  <a href="mailto:info@sud.tj" className="flex flex-col items-center justify-center gap-1 px-2 py-1 rounded-lg surface-nest border hover:border-theme-gold/40 transition-colors group text-center">
                    <Mail size={12} className="text-status-success shrink-0" />
                    <div className="min-w-0 text-center">
                      <span className="text-2xs uppercase text-theme-textMuted mr-1.5">E-mail</span>
                      <span className="text-theme-text group-hover:text-theme-goldText text-2xs font-medium break-all sm:break-words">info@sud.tj</span>
                    </div>
                  </a>
                  <a href="tel:+992372331415" className="flex flex-col items-center justify-center gap-1 px-2 py-1 rounded-lg surface-nest border hover:border-theme-gold/40 transition-colors group text-center">
                    <Phone size={12} className="text-status-info shrink-0" />
                    <div className="min-w-0 text-center">
                      <span className="text-2xs uppercase text-theme-textMuted mr-1.5">{t('contacts.hotlineLabel')}</span>
                      <span className="text-theme-text group-hover:text-theme-goldText text-2xs font-medium">+992 (37) 233-14-15</span>
                    </div>
                  </a>
                  <div className="flex flex-col items-center justify-center gap-1 px-2 py-1 rounded-lg surface-nest border text-center">
                    <FileText size={12} className="text-theme-textMuted shrink-0" />
                    <div className="min-w-0 text-center">
                      <span className="text-2xs uppercase text-theme-textMuted mr-1.5">Факс</span>
                      <span className="text-theme-textSec text-2xs">+992 (37) 233-14-15</span>
                    </div>
                  </div>
                </address>
              </section>
            </div>

            {/* Useful Links — СОМОНАҲОИ МУФИД — infinite marquee, Liquid Glass, admin configurable */}
            <section aria-label="СОМОНАҲОИ МУФИД" className="surface surface-card p-1.5 mb-1 overflow-hidden">
              <div className="flex flex-wrap items-center justify-center gap-2 mb-1 text-center">
                <h2 className="text-2xs uppercase tracking-widest text-theme-goldText font-mono font-bold text-center">СОМОНАҲОИ МУФИД</h2>
                <div className="hidden sm:flex items-center gap-1.5">
                  <button type="button" aria-label="Prev" onClick={() => setTickerDir('reverse')} className="w-7 h-7 rounded-full surface border border-theme-border hover:border-theme-gold flex items-center justify-center text-theme-textMuted hover:text-theme-text transition-colors">
                    <ChevronLeft size={14} />
                  </button>
                  <button type="button" aria-label="Next" onClick={() => setTickerDir('normal')} className="w-7 h-7 rounded-full surface border border-theme-border hover:border-theme-gold flex items-center justify-center text-theme-textMuted hover:text-theme-text transition-colors">
                    <ChevronRight size={14} />
                  </button>
                </div>
              </div>
              <div
                ref={tickerStageRef}
                className="ticker rounded-lg border border-theme-border overflow-hidden"
                role="marquee"
                aria-label={language === 'en' ? 'Useful links marquee' : 'Бегущая лента полезных сайтов'}
                onMouseEnter={() => { if (marquee.pause_on_hover) { const el = document.querySelector('.ticker-track') as HTMLElement; if (el) el.style.animationPlayState = 'paused'; }}}
                onMouseLeave={() => { if (marquee.pause_on_hover && marquee.autoplay) { const el = document.querySelector('.ticker-track') as HTMLElement; if (el) el.style.animationPlayState = 'running'; }}}
                onFocus={() => { if (marquee.pause_on_focus) { const el = document.querySelector('.ticker-track') as HTMLElement; if (el) el.style.animationPlayState = 'paused'; }}}
                onBlur={() => { if (marquee.pause_on_focus && marquee.autoplay) { const el = document.querySelector('.ticker-track') as HTMLElement; if (el) el.style.animationPlayState = 'running'; }}}
              >
                <div
                  className="ticker-track"
                  style={{ animationDuration: `${marquee.speed}s`, animationDirection: (tickerDir ?? (marquee.direction === 'right' ? 'reverse' : 'normal')) as 'normal' | 'reverse', animationPlayState: marquee.autoplay ? 'running' as const : 'paused' as const, gap: `${marquee.gap}px` } as React.CSSProperties}
                >
                  {[0, 1].map((copy) => (
                    <div key={copy} className="ticker-run" aria-hidden={copy === 1 ? 'true' : undefined} style={{ gap: `${marquee.gap}px` } as React.CSSProperties}>
                      {usefulSites.map((l) => (
                        <a
                          key={`${copy}-${l.url}`}
                          href={l.url}
                          target="_blank"
                          rel="noreferrer"
                          tabIndex={copy === 1 ? -1 : undefined}
                          className="ticker-item surface border border-theme-border hover:border-theme-gold rounded-2xl flex items-center justify-center gap-2.5 pl-2 pr-3.5 shrink-0 text-center transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-theme-gold group"
                          style={{ width: `${Math.max(168, Math.round(marquee.logo_size * 2.1))}px`, height: `${Math.max(48, Math.min(54, marquee.logo_size - 30))}px` } as React.CSSProperties}
                        >
                          <UsefulFavicon url={l.url} label={pickLink(l)} />
                          <span className="flex flex-col justify-center min-w-0 text-center">
                            <span className="text-2xs sm:text-2xs font-semibold text-theme-text group-hover:text-theme-goldText leading-tight break-words text-center transition-colors">{pickLink(l)}</span>
                            <span className="text-2xs font-mono text-theme-textMuted leading-tight break-words text-center">{(() => { try { return new URL(l.url).hostname } catch { return l.url } })()}</span>
                          </span>
                        </a>
                      ))}
                    </div>
                  ))}
                </div>
              </div>
              <div className="flex flex-wrap justify-center items-center gap-2 mt-1 text-2xs font-mono text-theme-textMuted text-center">
                <span className="sm:hidden">← swipe / touch →</span>
                <span className="hidden sm:inline text-center">{marquee.autoplay ? (language === 'en' ? 'Auto • hover to pause' : 'Авто • пауза при наведении') : (language === 'en' ? 'Paused' : 'Пауза')}</span>
                <span className="hidden sm:inline text-center">{marquee.speed}s • {marquee.direction}</span>
              </div>
            </section>

            {/* Bottom bar — GlassBottomBar */}
            <div className="surface surface-card border border-theme-border px-3 sm:px-4 py-1.5 flex flex-col items-center justify-center gap-1 text-2xs font-mono text-center">
              <div className="flex items-center gap-2 flex-wrap justify-center text-center">
                <span className="text-theme-text font-bold">SUD.TJ</span>
                <span className="opacity-60">•</span>
                <span className="text-theme-textSec">{t('contacts.officialPortalNotice')}</span>
                <span className="opacity-60">•</span>
                <a href="/sitemap" className="tap-target text-theme-textSec hover:text-theme-gold transition-colors underline-offset-2 hover:underline">{language === 'en' ? 'Sitemap' : language === 'tj' ? 'Харитаи сомона' : 'Карта сайта'}</a>
                <span className="opacity-60">•</span>
                <span className="text-theme-textMuted">{t('contacts.copyright')}</span>
              </div>
              <div className="flex flex-wrap items-center justify-center gap-2">
                {/* Developer credit — compact button opening a details popover */}
                <div ref={devRef} className="relative">
                  <button
                    type="button"
                    onClick={() => setDevOpen((value) => !value)}
                    aria-expanded={devOpen}
                    aria-controls="footer-developer-popover"
                    aria-label={`BlackTecCom2000 — ${devRole}`}
                    className="tap-target inline-flex items-center gap-1 px-2 py-0.5 rounded-full surface border border-theme-gold/30 text-2xs font-mono text-theme-goldText font-semibold hover:border-theme-gold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-theme-gold"
                  >
                    <Code2 size={12} aria-hidden="true" /> BlackTecCom2000
                  </button>
                  {devOpen && (
                    <div
                      id="footer-developer-popover"
                      className="absolute bottom-full left-1/2 -translate-x-1/2 mb-2 w-max max-w-[calc(100vw-2rem)] rounded-xl surface surface-card border border-theme-gold/30 p-2 text-center shadow-lg z-50"
                    >
                      <div className="flex items-center justify-center gap-1.5 text-2xs font-mono font-semibold text-theme-goldText text-center">
                        <Code2 size={12} aria-hidden="true" /> BlackTecCom2000
                      </div>
                      <div className="text-2xs font-mono text-theme-textMuted mb-1 text-center">{devRole}</div>
                      <a
                        href="mailto:dev@sud.tj"
                        className="tap-target flex items-center justify-center gap-1.5 py-0.5 text-2xs font-mono text-theme-textSec hover:text-theme-gold transition-colors text-center"
                      >
                        <Mail size={12} aria-hidden="true" /> dev@sud.tj
                      </a>
                      <a
                        href="https://github.com/BlackTecCom2000"
                        target="_blank"
                        rel="noopener noreferrer"
                        className="tap-target flex items-center justify-center gap-1.5 py-0.5 text-2xs font-mono text-theme-textSec hover:text-theme-gold transition-colors text-center"
                      >
                        <Globe size={12} aria-hidden="true" /> GitHub
                      </a>
                    </div>
                  )}
                </div>
                <span className="text-theme-textMuted hidden sm:inline" title={`Build ${APP_VERSION}`}>{APP_VERSION_LABEL}</span>
              </div>
            </div>
          </div>
        </div>
      </footer>

      {/* Back-to-top — FloatingGlassButton */}
      <button
        type="button"
        aria-label={language === 'en' ? 'Back to top' : language === 'tj' ? 'Ба боло' : 'Наверх'}
        onClick={scrollToTop}
        className={`fixed right-4 sm:right-6 bottom-4 sm:bottom-6 z-40 w-11 h-11 rounded-full surface border border-theme-border flex items-center justify-center text-theme-textSec hover:text-theme-gold hover:border-theme-gold shadow-[0_12px_40px_rgba(0,0,0,0.12)] transition-[opacity,transform,color,border-color] duration-300 ${showTop ? 'opacity-100 translate-y-0 pointer-events-auto' : 'opacity-0 translate-y-4 pointer-events-none'}`}
      >
        <ArrowUp size={18} />
      </button>
    </>
  );
};

export default Footer;
