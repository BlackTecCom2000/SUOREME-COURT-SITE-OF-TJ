import React, { useState } from "react";
import { Link } from "react-router-dom";
import { motion } from "motion/react";
import { ArrowLeft, Building2, Calendar, ChevronRight, Clock, Compass, ExternalLink, Eye, Gavel, Globe2, Landmark, Lock, Mail, Moon, Newspaper, Phone, Scale, Search, Send, Settings, ShieldCheck, Sparkles, Sun, Target, Users } from "lucide-react";
import { useLanguage } from "../context/LanguageContext";
import { useThemeReveal } from "../hooks/useThemeReveal";
import { useA11y } from "../context/A11yContext";
import { CourtSiteConfig } from "./types";
import { pickTri } from "./types";
import { Language } from "../i18n";

interface CourtSiteNavbarProps {
  config: CourtSiteConfig;
  hasLeadership: boolean;
  onOpenSearch: () => void;
  onOpenAiAssistant: () => void;
  onOpenEsud: () => void;
  onOpenAppeals: () => void;
}

export const CourtSiteNavbar: React.FC<CourtSiteNavbarProps> = ({
  config,
  hasLeadership,
  onOpenSearch,
  onOpenAiAssistant,
  onOpenEsud,
  onOpenAppeals,
}) => {
  const { language, setLanguage } = useLanguage();
  // Same reveal wipe as the public navbar, driven by the CMS setting.
const { isDark, revealToggle } = useThemeReveal();
  const { isHighContrast, toggleContrast } = useA11y();
  const [menuPopoverOpen, setMenuPopoverOpen] = useState(false);

  const scrollTo = (id: string) => {
    setMenuPopoverOpen(false);
    document.getElementById(id)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  const sectionItems = [
    ...(hasLeadership
      ? [{
          id: 'court-leadership',
          icon: Users,
          titleTj: 'Роҳбарияти суд', titleRu: 'Руководство суда', titleEn: 'Court leadership',
          descTj: 'Раис, муовинон ва судяҳо', descRu: 'Председатель и судьи', descEn: 'Chair and judges',
        }]
      : []),
    ...(config.receptionSchedule.length > 0
      ? [{
          id: 'court-reception',
          icon: Clock,
          titleTj: 'Ҷадвали қабул', titleRu: 'График приёма', titleEn: 'Reception schedule',
          descTj: 'Рӯзҳо ва соатҳои қабул', descRu: 'Дни и часы приёма', descEn: 'Reception days and hours',
        }]
      : []),
    {
      id: 'court-hearings',
      icon: Calendar,
      titleTj: 'Рӯйхати мурофиаҳо', titleRu: 'График заседаний', titleEn: 'Hearing lists',
      descTj: 'Маҷлисҳои таъиншуда', descRu: 'Назначенные заседания', descEn: 'Scheduled hearings',
    },
    {
      id: 'court-press',
      icon: Newspaper,
      titleTj: 'Маркази матбуот', titleRu: 'Пресс-центр', titleEn: 'Press center',
      descTj: 'Хабарҳо ва эълонҳо', descRu: 'Новости и объявления', descEn: 'News and notices',
    },
    {
      id: 'court-legislation',
      icon: Scale,
      titleTj: 'Қонунгузорӣ', titleRu: 'Законодательство', titleEn: 'Legislation',
      descTj: 'Кодексҳо ва қонунҳо', descRu: 'Кодексы и законы', descEn: 'Codes and laws',
    },
    {
      id: 'court-contacts',
      icon: Phone,
      titleTj: 'Тамос', titleRu: 'Контакты', titleEn: 'Contacts',
      descTj: 'Суроға ва телефонҳо', descRu: 'Адрес и телефоны', descEn: 'Address and phones',
    },
  ];

  // National strategy documents (same PDFs as the tiles on the court page):
  // icon buttons in the header, full links in the mega-menu on small widths.
  const docLinks = [
    {
      href: 'http://sud.tj/upload/documents/strategiya_tj_2030.pdf',
      icon: Landmark,
      titleTj: 'Стратегияи миллии рушди ҶТ 2030', titleRu: 'Национальная стратегия развития РТ 2030', titleEn: 'National Development Strategy 2030',
      shortTj: 'Стратегия 2030', shortRu: 'Стратегия 2030', shortEn: 'Strategy 2030',
    },
    {
      href: 'https://sud.tj/upload/documents/BMR_2021_2025.pdf',
      icon: Target,
      titleTj: 'Барномаи миёнамуҳлати рушди ҶТ', titleRu: 'Среднесрочная программа развития РТ', titleEn: 'Mid-term Development Programme',
      shortTj: 'Барномаи рушд', shortRu: 'Программа развития', shortEn: 'Development programme',
    },
    {
      href: 'https://sud.tj/upload/medialibrary/241/2416429f1c2c5124e5d5af5ffb8da83f.pdf',
      icon: ShieldCheck,
      titleTj: 'Муқовимат ба коррупсия 2030', titleRu: 'Противодействие коррупции 2030', titleEn: 'Anti-corruption Strategy 2030',
      shortTj: 'Муқовимат ба коррупсия', shortRu: 'Противодействие коррупции', shortEn: 'Anti-corruption',
    },
  ];
  const docTitle = (d: (typeof docLinks)[number]) =>
    language === 'en' ? d.titleEn : language === 'tj' ? d.titleTj : d.titleRu;
  const docShort = (d: (typeof docLinks)[number]) =>
    language === 'en' ? d.shortEn : language === 'tj' ? d.shortTj : d.shortRu;

  return (
    <header className="fixed top-0 left-0 right-0 z-50 pointer-events-none select-none">
      <div className="site-container px-4 md:px-6 pt-3 sm:pt-4 flex items-center justify-between gap-2">

        {/* Left: back + emblem + title + controls */}
        <div className="pointer-events-auto flex items-center gap-2 sm:gap-3 surface surface-card p-1.5 sm:p-2 min-w-0">
          <Link
            to="/"
            aria-label="SUD.TJ"
            title="SUD.TJ"
            className="tap-target p-1.5 rounded-xl text-theme-textMuted hover:text-theme-gold hover:bg-white/10 transition-colors shrink-0"
          >
            <ArrowLeft size={15} />
          </Link>
          <div className="flex items-center gap-2.5 sm:gap-3 px-1 py-0.5 min-w-0">
            <div className="relative w-9 h-9 sm:w-10 sm:h-10 rounded-full p-0.5 border border-theme-gold/40 bg-theme-bg/80 shadow-md shadow-theme-gold/15 shrink-0 flex items-center justify-center">
              <img
                src={'/emblems/emblem-' + language + '.png'}
                alt={pickTri(config.name, language)}
                className="w-full h-full object-contain rounded-full drop-shadow-sm"
                loading="lazy"
              />
            </div>
            <div className="w-[132px] sm:w-[200px] md:w-[220px] flex flex-col justify-center overflow-hidden">
              <div className="font-serif text-xs sm:text-sm font-bold text-theme-text leading-tight truncate">
                {pickTri(config.shortName, language)}
              </div>
              <div className="font-mono text-2xs text-theme-textMuted leading-none mt-0.5 truncate">
                {language === 'en' ? 'COURTS OF THE REPUBLIC OF TAJIKISTAN' : language === 'tj' ? 'СУДҲОИ ҶУМҲУРИИ ТОҶИКИСТОН' : 'СУДЫ РЕСПУБЛИКИ ТАДЖИКИСТАН'}
              </div>
            </div>
          </div>

          <div className="h-6 w-px bg-theme-border mx-0.5 hidden sm:block" />

          {/* Language selector */}
          <div className="relative hidden sm:flex items-center rounded-xl border border-theme-border bg-theme-bg/60 p-0.5 shadow-inner">
            <span className="pl-1.5 pr-1 text-theme-textMuted select-none pointer-events-none">
              <Globe2 size={11} />
            </span>
            {(['ru', 'tj', 'en'] as Language[]).map((l) => {
              const isActive = language === l;
              return (
                <button
                  key={l}
                  type="button"
                  onClick={() => setLanguage(l)}
                  className={'relative px-2 py-0.5 rounded-lg text-2xs font-mono font-medium transition-colors z-10 ' + (isActive ? 'text-black font-bold' : 'text-theme-textMuted hover:text-theme-text')}
                >
                  {isActive && (
                    <motion.div
                      layoutId="courtActiveLanguagePill"
                      className="absolute inset-0 bg-theme-gold rounded-lg shadow-xs -z-10"
                      transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                    />
                  )}
                  <span>{l.toUpperCase()}</span>
                </button>
              );
            })}
          </div>

          {/* Theme */}
          <button
            type="button"
            onClick={() => revealToggle()}
            className="tap-target p-1.5 surface surface-chip hover:text-theme-text transition-colors hidden sm:flex items-center justify-center"
            aria-label="theme"
          >
            {isDark ? <Sun size={13} className="text-amber-400" /> : <Moon size={13} className="text-indigo-600" />}
          </button>

          {/* Accessibility */}
          <button
            type="button"
            onClick={toggleContrast}
            className={'tap-target p-1.5 surface surface-chip transition-colors hidden sm:flex items-center ' + (isHighContrast ? 'border-yellow-400 text-yellow-400' : 'hover:text-theme-text')}
            aria-label="accessibility"
          >
            <Eye size={13} />
          </button>
        </div>

        {/* Right: actions */}
        <div className="pointer-events-auto flex items-center gap-2 relative">
          {/* Strategy documents: icon-only until 2xl, where the short label joins */}
          <div className="hidden lg:flex items-center gap-2">
            {docLinks.map((d) => {
              const Icon = d.icon;
              return (
                <a
                  key={d.href}
                  href={d.href}
                  target="_blank"
                  rel="noreferrer"
                  title={docTitle(d)}
                  aria-label={docTitle(d)}
                  className="tap-target h-11 min-w-11 p-2 surface surface-chip text-theme-text hover:border-theme-gold hover:text-theme-goldText transition-colors flex items-center justify-center gap-1.5 text-xs font-mono"
                >
                  <Icon size={14} className="shrink-0" />
                  <span className="hidden 2xl:inline whitespace-nowrap">{docShort(d)}</span>
                </a>
              );
            })}
          </div>

          <button
            type="button"
            onClick={onOpenSearch}
            title={language === 'tj' ? 'Ҷустуҷӯ' : language === 'en' ? 'Search' : 'Поиск'}
            aria-label={language === 'tj' ? 'Ҷустуҷӯ' : language === 'en' ? 'Search' : 'Поиск'}
            className="tap-target p-2 sm:px-3 sm:py-2 surface surface-chip text-theme-text hover:border-theme-gold hover:text-theme-goldText transition-colors flex items-center gap-1.5 text-xs font-mono"
          >
            <Search size={14} />
            <span className="hidden xl:inline">{language === 'tj' ? 'Ҷустуҷӯ' : language === 'en' ? 'Search' : 'Поиск'}</span>
          </button>

          <button
            type="button"
            onClick={onOpenAiAssistant}
            title={language === 'tj' ? 'Ёвари ҳуқуқии AI' : language === 'en' ? 'AI Legal Assistant' : 'Юридический AI-помощник'}
            aria-label={language === 'tj' ? 'Ёвари ҳуқуқии AI' : language === 'en' ? 'AI Legal Assistant' : 'Юридический AI-помощник'}
            className="tap-target p-2 sm:px-3 sm:py-2 rounded-2xl bg-theme-gold/15 backdrop-blur-xl border border-theme-gold/40 text-theme-goldText hover:bg-theme-gold/25 transition-colors flex items-center gap-1.5 text-xs font-mono font-bold shadow-md"
          >
            <Sparkles size={14} />
            <span className="hidden xl:inline">{language === 'tj' ? 'Ёвари AI' : language === 'en' ? 'AI Assistant' : 'AI-помощник'}</span>
          </button>

          <button
            type="button"
            onClick={onOpenEsud}
            title={language === 'tj' ? 'Воридшавӣ' : language === 'en' ? 'Sign In' : 'Войти'}
            aria-label={language === 'tj' ? 'Воридшавӣ' : language === 'en' ? 'Sign In' : 'Войти'}
            className="btn-primary text-xs h-9 px-3 sm:px-4 hidden sm:inline-flex items-center gap-1.5"
          >
            <Lock size={12} />
            <span className="hidden xl:inline">{language === 'tj' ? 'Воридшавӣ' : language === 'en' ? 'Sign In' : 'Войти'}</span>
          </button>

          {/* Navigation mega-menu */}
          <div className="relative">
            <button
              type="button"
              onClick={() => setMenuPopoverOpen(!menuPopoverOpen)}
              aria-expanded={menuPopoverOpen}
              aria-controls="court-nav-menu"
              aria-label={language === 'tj' ? 'Мундариҷа' : language === 'en' ? 'Explore' : 'Навигация'}
              title={language === 'tj' ? 'Мундариҷа' : language === 'en' ? 'Explore' : 'Навигация'}
              className={'tap-target p-2.5 surface surface-chip transition-colors flex items-center gap-1.5 text-xs font-mono ' + (menuPopoverOpen ? 'border-theme-gold text-theme-gold' : 'border-theme-border text-theme-text hover:border-theme-gold')}
            >
              <Compass size={16} />
              <span className="hidden xl:inline">{language === 'tj' ? 'Мундариҷа' : language === 'en' ? 'Explore' : 'Навигация'}</span>
            </button>

            {menuPopoverOpen && (
              <div id="court-nav-menu" className="absolute right-0 top-12 w-[92vw] sm:w-[640px] content-card z-50">
                <div className="grid grid-cols-1 sm:grid-cols-12 gap-5">
                  <div className="sm:col-span-7 sm:border-r sm:border-theme-border/60 sm:pr-4">
                    <div className="flex items-center gap-2 pb-2 mb-2.5 border-b border-theme-border/60 text-2xs font-mono text-theme-goldText font-bold uppercase tracking-wider">
                      <Landmark size={14} />
                      <span>{pickTri(config.shortName, language)}</span>
                    </div>
                    <ul className="flex flex-col gap-1 list-none p-0 m-0">
                      {sectionItems.map((item) => {
                        const Icon = item.icon;
                        return (
                          <li key={item.id}>
                            <button
                              type="button"
                              onClick={() => scrollTo(item.id)}
                              className="w-full text-left p-1.5 px-2 rounded-xl hover:bg-theme-bg/80 border border-transparent hover:border-theme-gold/30 transition-[background-color,border-color] group flex items-center justify-between"
                            >
                              <div className="min-w-0 pr-1 flex items-center gap-2">
                                <Icon size={13} className="text-theme-gold shrink-0" />
                                <div className="min-w-0">
                                  <div className="text-xs font-serif font-bold text-theme-text group-hover:text-theme-goldText transition-colors truncate">
                                    {language === 'en' ? item.titleEn : language === 'tj' ? item.titleTj : item.titleRu}
                                  </div>
                                  <div className="text-2xs font-mono text-theme-textMuted leading-tight truncate">
                                    {language === 'en' ? item.descEn : language === 'tj' ? item.descTj : item.descRu}
                                  </div>
                                </div>
                              </div>
                              <ChevronRight size={12} className="text-theme-textMuted group-hover:text-theme-gold group-hover:translate-x-0.5 transition shrink-0" />
                            </button>
                          </li>
                        );
                      })}
                    </ul>
                  </div>
                  <div className="sm:col-span-5">
                    <div className="flex items-center gap-2 pb-2 mb-2.5 border-b border-theme-border/60 text-2xs font-mono text-emerald-400 font-bold uppercase tracking-wider">
                      <Gavel size={14} />
                      <span>SUD.TJ</span>
                    </div>
                    <ul className="flex flex-col gap-1 list-none p-0 m-0">
                      <li>
                        <Link
                          to="/"
                          onClick={() => setMenuPopoverOpen(false)}
                          className="w-full text-left p-1.5 px-2 rounded-xl hover:bg-theme-bg/80 border border-transparent hover:border-emerald-500/30 transition group flex items-center gap-2"
                        >
                          <Building2 size={13} className="text-theme-textSec group-hover:text-emerald-400 shrink-0" />
                          <span className="text-xs font-medium text-theme-text">
                            {language === 'en' ? 'Main portal' : language === 'tj' ? 'Портали асосӣ' : 'Главный портал'}
                          </span>
                        </Link>
                      </li>
                      {config.externalUrl && (
                        <li>
                          <a
                            href={config.externalUrl}
                            target="_blank"
                            rel="noreferrer"
                            onClick={() => setMenuPopoverOpen(false)}
                            className="w-full text-left p-1.5 px-2 rounded-xl hover:bg-theme-bg/80 border border-transparent hover:border-emerald-500/30 transition group flex items-center gap-2"
                          >
                            <ExternalLink size={13} className="text-theme-textSec group-hover:text-emerald-400 shrink-0" />
                            <span className="text-xs font-medium text-theme-text">
                              {language === 'en' ? 'Old website' : language === 'tj' ? 'Сайти кӯҳна' : 'Старый сайт'}
                            </span>
                          </a>
                        </li>
                      )}
                      <li>
                        <button
                          type="button"
                          onClick={() => { setMenuPopoverOpen(false); onOpenAppeals(); }}
                          className="w-full text-left p-1.5 px-2 rounded-xl hover:bg-theme-bg/80 border border-transparent hover:border-emerald-500/30 transition group flex items-center gap-2"
                        >
                          <Send size={13} className="text-theme-textSec group-hover:text-emerald-400 shrink-0" />
                          <span className="text-xs font-medium text-theme-text">
                            {language === 'en' ? 'Online reception' : language === 'tj' ? 'Қабулгоҳи электронӣ' : 'Интернет-приёмная'}
                          </span>
                        </button>
                      </li>
                      <li aria-hidden="true" className="px-2 pt-2 pb-0.5 text-2xs font-mono text-theme-textMuted uppercase tracking-wider">
                        {language === 'en' ? 'Strategies & programmes' : language === 'tj' ? 'Стратегия ва барномаҳо' : 'Стратегии и программы'}
                      </li>
                      {docLinks.map((d) => {
                        const Icon = d.icon;
                        return (
                          <li key={d.href}>
                            <a
                              href={d.href}
                              target="_blank"
                              rel="noreferrer"
                              onClick={() => setMenuPopoverOpen(false)}
                              className="w-full text-left p-1.5 px-2 rounded-xl hover:bg-theme-bg/80 border border-transparent hover:border-theme-borderHover transition group flex items-center gap-2"
                            >
                              <Icon size={13} className="text-theme-textSec group-hover:text-theme-goldText shrink-0" />
                              <span className="text-xs font-medium text-theme-text truncate">{docTitle(d)}</span>
                            </a>
                          </li>
                        );
                      })}
                      {/* Admin used to sit in the fixed action row, where it
                          squeezed the court name at 1024. It belongs with the
                          secondary links: court staff know where to find it. */}
                      <li>
                        <a
                          href={'/courts/' + config.id + '/admin'}
                          onClick={() => setMenuPopoverOpen(false)}
                          className="w-full text-left p-1.5 px-2 rounded-xl hover:bg-theme-bg/80 border border-transparent hover:border-theme-borderHover transition group flex items-center gap-2"
                        >
                          <Settings size={13} className="text-theme-textSec group-hover:text-theme-goldText shrink-0" />
                          <span className="text-xs font-medium text-theme-text">
                            {language === 'en' ? 'Court admin' : language === 'tj' ? 'Панели суд' : 'Панель суда'}
                          </span>
                        </a>
                      </li>
                      {config.contacts.email && (
                        <li>
                          <a
                            href={'mailto:' + config.contacts.email}
                            className="w-full text-left p-1.5 px-2 rounded-xl hover:bg-theme-bg/80 border border-transparent hover:border-emerald-500/30 transition group flex items-center gap-2"
                          >
                            <Mail size={13} className="text-theme-textSec group-hover:text-emerald-400 shrink-0" />
                            <span className="text-xs font-medium text-theme-text truncate">{config.contacts.email}</span>
                          </a>
                        </li>
                      )}
                    </ul>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </header>
  );
};

export default CourtSiteNavbar;

