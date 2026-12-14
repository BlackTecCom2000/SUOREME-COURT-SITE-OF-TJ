import React, { useEffect, useRef, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { 
  ArrowUpRight, 
  Eye, 
  Volume2,
  Moon, 
  Sun, 
  Globe2, 
  Menu, 
  X, 
  Search, 
  Sparkles, 
  Lock, 
  FileText, 
  Compass, 
  ChevronRight, 
  Landmark, 
  Layers, 
  ChevronDown,
  Gavel,
  Calculator,
  HelpCircle,
  Calendar,
  Building,
  BookOpen,
  Settings
} from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';
import { useA11y } from '../context/A11yContext';
import { useThemeReveal } from '../hooks/useThemeReveal';
import { Language } from '../i18n';
import { motion } from 'motion/react';

interface NavItem {
  key: string;
  nameKey: string;
  href: string;
  actionId?: string;
}

interface NavbarProps {
  isHighContrast: boolean;
  onToggleContrast: () => void;
  onOpenSection?: (sectionId: string) => void;
  onOpenSectionModal?: (tab: string) => void;
  onOpenSearch?: () => void;
  onOpenNotifications?: () => void;
  onOpenAiAssistant?: () => void;
  onOpenESud?: () => void;
  onOpenFiling?: () => void;
}

export const Navbar: React.FC<NavbarProps> = ({
  isHighContrast,
  onToggleContrast,
  onOpenSection,
  onOpenSectionModal,
  onOpenSearch,
  onOpenAiAssistant,
  onOpenESud,
  onOpenFiling,
}) => {
  const { language, setLanguage, t } = useLanguage();
  const { revealToggle, isDark } = useThemeReveal('circle', 'top-right', true);
  const { isBlindMode, toggleBlindMode } = useA11y();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [menuPopoverOpen, setMenuPopoverOpen] = useState(false);
  const [a11yOpen, setA11yOpen] = useState(false);
  const a11yRef = useRef<HTMLDivElement>(null);
  const [supremeCourtOpen, setSupremeCourtOpen] = useState(false);
  const [mobileServicesOpen, setMobileServicesOpen] = useState(false);
  const location = useLocation();
  const isHome = location.pathname === '/';

  /* The mobile menu is a full-screen dialog, so the page behind it must stop
     moving and Escape must close it. Previously neither was true: the overlay
     covered the only close control and the page kept scrolling underneath. */
  useEffect(() => {
    if (!mobileMenuOpen) return;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setMobileMenuOpen(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [mobileMenuOpen]);

  // A route change from any link must not leave the overlay open.
  useEffect(() => {
    setMobileMenuOpen(false);
    setMenuPopoverOpen(false);
    setA11yOpen(false);
  }, [location.pathname]);

  // Accessibility popover: Escape and an outside click close it, same as the
  // navigation popover. Without this it would sit over the page after a
  // keyboard user moved on.
  useEffect(() => {
    if (!a11yOpen) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setA11yOpen(false);
    };
    const onPointerDown = (event: MouseEvent) => {
      if (a11yRef.current && !a11yRef.current.contains(event.target as Node)) {
        setA11yOpen(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    document.addEventListener('mousedown', onPointerDown);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      document.removeEventListener('mousedown', onPointerDown);
    };
  }, [a11yOpen]);

  // Scroll-spy: highlight the anchor section currently in view (home only).
  const [activeSection, setActiveSection] = useState<string | null>(null);
  useEffect(() => {
    if (!isHome) {
      setActiveSection(null);
      return;
    }
    const ids = ['hero', 'quick-actions', 'case-search', 'my-cases', 'digital-justice', 'courts', 'information', 'contacts'];
    const observer = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          if (e.isIntersecting) setActiveSection('#' + (e.target as HTMLElement).id);
        }
      },
      { rootMargin: '-40% 0px -55% 0px', threshold: 0 }
    );
    const els = ids.map((id) => document.getElementById(id)).filter((el): el is HTMLElement => !!el);
    els.forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  }, [isHome, location.pathname]);

  const navLinks: NavItem[] = [
    // "Home" is the top of the portal. The #hero section is the narrative
    // hero far down the home page (the first screen is #information), so
    // linking it to #hero dropped the visitor into the middle of the page.
    { key: 'home', nameKey: 'nav.home', href: '/' },
    { key: 'caseSearch', nameKey: 'nav.search', href: '#case-search' },
    { key: 'myCases', nameKey: 'nav.myCases', href: '#my-cases' },
    { key: 'digitalJustice', nameKey: 'nav.digitalJustice', href: '#digital-justice' },
    { key: 'courts', nameKey: 'nav.courts', href: '#courts' },
    { key: 'acts', nameKey: 'nav.acts', href: '#information' },
    { key: 'contacts', nameKey: 'nav.contacts', href: '#contacts' },
  ];

  const eServices: { id: string; titleTj: string; titleRu: string; titleEn: string; tab: string; icon: any }[] = [
    { id: 'hearings', titleTj: 'Рӯйхати мурофиаҳо', titleRu: 'График судебных заседаний', titleEn: 'Hearings Schedule', tab: 'hearings', icon: Calendar },
    { id: 'acts', titleTj: 'Бонки санадҳои судӣ', titleRu: 'Банк судебных актов', titleEn: 'Judicial Acts Database', tab: 'acts', icon: BookOpen },
    { id: 'duties', titleTj: 'Ҳисобкунаки боҷи давлатӣ', titleRu: 'Калькулятор госпошлины', titleEn: 'State Duty Calculator', tab: 'duties', icon: Calculator },
    { id: 'docs', titleTj: 'Ҳуҷҷатҳои намунавӣ', titleRu: 'Образцы заявлений и бланки', titleEn: 'Document Templates', tab: 'docs', icon: FileText },
    { id: 'appeals', titleTj: 'Муроҷиати электронӣ', titleRu: 'Электронные обращения', titleEn: 'Electronic Appeals', tab: 'appeals', icon: HelpCircle },
    { id: 'courts', titleTj: 'Харитаи судҳои ҷумҳурӣ', titleRu: 'Сеть и контакты судов', titleEn: 'Judicial Court Network', tab: 'courts', icon: Building },
  ];

  const openServiceTab = (tab: string) => {
    setMenuPopoverOpen(false);
    setMobileMenuOpen(false);
    if (onOpenSectionModal) onOpenSectionModal(tab);
  };

  const supremeCourtMenu = [
    {
      id: 'leadership',
      titleTj: 'Роҳбарияти Суди Олӣ',
      titleRu: 'Руководство Верховного суда',
      titleEn: 'Leadership of the Supreme Court',
      descTj: 'Раис, муовинон ва судяҳои Суди Олӣ',
      descRu: 'Председатель, заместители и судьи',
      descEn: 'Chief Justice, deputies and judges',
      action: () => {
        setMenuPopoverOpen(false);
        setMobileMenuOpen(false);
        navigate('/leadership');
      },
    },
    {
      id: 'heroes',
      titleTj: 'Қаҳрамонони Тоҷикистон',
      titleRu: 'Герои Таджикистана',
      titleEn: 'Heroes of Tajikistan',
      descTj: 'Биографии шахсониятҳои таърихӣ бо манбаъҳои расмӣ',
      descRu: 'Биографии исторических деятелей с официальными источниками',
      descEn: 'Biographies of historical figures with official sources',
      action: () => {
        setMenuPopoverOpen(false);
        setMobileMenuOpen(false);
        navigate('/heroes');
      },
    },
    {
      id: 'plenum',
      titleTj: 'Пленуми Суди Олӣ',
      titleRu: 'Пленум Верховного суда',
      titleEn: 'Supreme Court Plenum',
      descTj: 'Қарорҳои дастурии Пленум ва ҷамъбасти амалия',
      descRu: 'Постановления Пленума и обобщения',
      descEn: 'Plenum resolutions and practices',
      action: () => {
        setMenuPopoverOpen(false);
        setMobileMenuOpen(false);
        navigate('/court-info/plenum');
      },
    },
    {
      id: 'structure',
      titleTj: 'Сохтори Суди Олӣ',
      titleRu: 'Структура Верховного суда',
      titleEn: 'Court Structure',
      descTj: 'Дастгоҳ ва сохторҳои таркибии судӣ',
      descRu: 'Аппарат и структурные подразделения',
      descEn: 'Apparatus and structural units',
      action: () => {
        setMenuPopoverOpen(false);
        setMobileMenuOpen(false);
        navigate('/court-info/structure');
      },
    },
    {
      id: 'collegiums',
      titleTj: 'Коллегияҳои Суди Олӣ',
      titleRu: 'Судебные коллегии',
      titleEn: 'Judicial Collegiums',
      descTj: 'Маданӣ, оилавӣ, ҷиноятӣ, маъмурӣ ва ҳарбӣ',
      descRu: 'Гражданская, семейная, уголовная, админ, военная',
      descEn: 'Civil, family, criminal, admin, military',
      hasSubmenu: true,
      action: () => {
        setMenuPopoverOpen(false);
        setMobileMenuOpen(false);
        navigate('/court-info/collegiums');
      },
    },
    {
      id: 'presidium',
      titleTj: 'Раёсати Суди Олӣ',
      titleRu: 'Президиум Верховного суда',
      titleEn: 'Supreme Court Presidium',
      descTj: 'Ҳайат ва ваколатҳои Раёсати суд',
      descRu: 'Состав и компетенция Президиума',
      descEn: 'Composition and powers of Presidium',
      action: () => {
        setMenuPopoverOpen(false);
        setMobileMenuOpen(false);
        navigate('/court-info/presidium');
      },
    },
    {
      id: 'history',
      titleTj: 'Таърихи Суди Олӣ',
      titleRu: 'История Верховного суда',
      titleEn: 'History of Supreme Court',
      descTj: 'Марҳилаҳои ташаккули адолати судӣ дар Тоҷикистон',
      descRu: 'Этапы становления правосудия Таджикистана',
      descEn: 'Historical evolution of the judiciary',
      action: () => {
        setMenuPopoverOpen(false);
        setMobileMenuOpen(false);
        navigate('/court-info/history');
      },
    },
    {
      id: 'training',
      titleTj: 'Маркази таълимии судяҳо',
      titleRu: 'Учебный центр судей',
      titleEn: 'Judicial Training Center',
      descTj: 'Такмили ихтисос ва бозомӯзии касбӣ',
      descRu: 'Повышение квалификации и переподготовка',
      descEn: 'Professional training and qualification',
      action: () => {
        setMenuPopoverOpen(false);
        setMobileMenuOpen(false);
        navigate('/court-info/training');
      },
    },
    {
      id: 'legislation',
      titleTj: 'Санадҳои қонунгузорӣ',
      titleRu: 'Законодательные акты',
      titleEn: 'Legislative Acts & Codes',
      descTj: '24 Қонун, Кодекс ва санадҳои асосии ҶТ',
      descRu: '24 Закона, Кодекса и нормативных акта РТ',
      descEn: '24 Major Laws, Codes & Acts of Tajikistan',
      action: () => {
        setMenuPopoverOpen(false);
        setMobileMenuOpen(false);
        navigate('/court-info/legislation');
      },
    },
    {
      id: 'reception',
      titleTj: 'Ҷадвали қабули шаҳрвандон',
      titleRu: 'График приёма граждан',
      titleEn: 'Citizen Reception Schedule',
      descTj: 'Рӯзҳо ва соатҳои қабули шахсӣ',
      descRu: 'Дни и часы личного приёма граждан',
      descEn: 'Days and hours of citizen reception',
      action: () => {
        setMenuPopoverOpen(false);
        setMobileMenuOpen(false);
        navigate('/court-info/reception');
      },
    },
  ];

  const navigate = useNavigate();

  const handleLinkClick = (e: React.MouseEvent<HTMLAnchorElement>, item: NavItem) => {
    setMobileMenuOpen(false);
    setMenuPopoverOpen(false);

    // "Home" always means the top of the portal: from another page it
    // navigates home, on the home page it glides back to the first screen.
    if (item.href === '/') {
      e.preventDefault();
      if (location.pathname !== '/') {
        navigate('/');
        return;
      }
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }

    if (item.href.startsWith('#')) {
      e.preventDefault();
      const targetEl = document.querySelector(item.href);
      if (targetEl) {
        targetEl.scrollIntoView({ behavior: 'smooth' });
        return;
      }
      // Anchor lives on the homepage: go home first, then scroll (fixes dead
      // menu buttons on /about, /leadership, /news/*, /sitemap, …).
      navigate('/');
      window.setTimeout(() => {
        const el = document.querySelector(item.href);
        if (el) el.scrollIntoView({ behavior: 'smooth' });
        else window.scrollTo({ top: 0, behavior: 'smooth' });
      }, 450);
      return;
    }

    if (item.actionId && onOpenSection) {
      e.preventDefault();
      onOpenSection(item.actionId);
    }
  };

  return (
    <header className="fixed top-0 left-0 right-0 z-50 pointer-events-none select-none">
      <div className="site-container relative z-[60] px-4 sm:px-6 md:px-8 pt-3 sm:pt-4 flex flex-wrap items-center justify-between gap-y-2">
        
        {/* Top Left: Emblem, Title & Quick Controls */}
        <div className="navbar-brand-shell pointer-events-auto flex min-w-0 max-w-[calc(100vw-4.25rem)] sm:max-w-[calc(100vw-122px)] items-center gap-1 surface surface-card p-1 sm:gap-3 sm:p-2">
          <a
            href="/"
            onClick={(e) => {
              e.preventDefault();
              setMobileMenuOpen(false);
              setMenuPopoverOpen(false);
              if (location.pathname !== '/') {
                navigate('/');
                return;
              }
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
            className="flex min-w-0 items-center gap-1 px-1 py-1 rounded-xl hover:bg-white/10 transition duration-300 focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-theme-gold group sm:gap-3 sm:px-2"
          >
            <div className="relative w-8 h-8 sm:w-10 sm:h-10 rounded-full p-0.5 border border-theme-border bg-theme-bg/80 shadow-md group-hover:scale-105 group-hover:border-theme-borderHover transition duration-300 flex items-center justify-center shrink-0">
              <img
                src={`/emblems/emblem-${language}.png`}
                alt={
                  language === 'tj'
                    ? 'Нишони Суди Олии Ҷумҳурии Тоҷикистон'
                    : language === 'en'
                      ? 'Emblem of the Supreme Court of the Republic of Tajikistan'
                      : 'Эмблема Верховного Суда Республики Таджикистан'
                }
                className="w-full h-full object-contain rounded-full drop-shadow-sm"
              />
            </div>
            <div className="w-[68px] min-[380px]:w-[92px] sm:w-[210px] md:w-[230px] xl:w-[230px] flex min-w-0 flex-col justify-center overflow-hidden">
              {/* The court name is an identity, not a paragraph. Truncating it
                  to "(ВЕРХОВНЫЙ СУД)" with an ellipsis looked like a bug, so it
                  wraps to a second line instead. */}
              <div className="font-display text-xs sm:text-sm font-semibold text-theme-text leading-tight group-hover:text-theme-textSec transition-colors line-clamp-2">
                {t('nav.title')}
              </div>
              <div className="u-meta leading-none mt-1 line-clamp-1 hidden sm:block">
                {t('nav.subtitle')}
              </div>
            </div>
          </a>

          <div className="h-6 w-px bg-theme-border mx-0.5 hidden sm:block" />

          {/* Multilingual Selector with Smooth Sliding Morph Indicator */}
          <div className="relative flex items-center rounded-xl border border-theme-border bg-theme-bg/60 p-0.5 shadow-inner">
            <span className="hidden sm:inline pl-1.5 pr-1 text-theme-textMuted select-none pointer-events-none">
              <Globe2 size={11} />
            </span>
            {(['ru', 'tj', 'en'] as Language[]).map((l) => {
              const isActive = language === l;
              const label = l === 'ru' ? 'RU' : l === 'tj' ? 'TJ' : 'EN';
              return (
                <button
                  key={l}
                  type="button"
                  onClick={() => setLanguage(l)}
                  // 29x20 visually; tap-target expands the hit area to 44px
                  // without changing the compact look of the switcher.
                  className={`tap-target relative px-1.5 sm:px-2 py-0.5 rounded-lg text-2xs font-mono font-medium transition-colors z-10 ${
                    isActive
                      ? 'text-black font-bold'
                      : 'text-theme-textMuted hover:text-theme-text'
                  }`}
                >
                  {isActive && (
                    <motion.div
                      layoutId="activeLanguagePill"
                      className="absolute inset-0 bg-theme-gold rounded-lg shadow-xs -z-10"
                      transition={{
                        type: 'spring',
                        stiffness: 420,
                        damping: 32,
                      }}
                    />
                  )}
                  <span>{label}</span>
                </button>
              );
            })}
          </div>

          {/* One accessibility control instead of three competing icons:
              theme, high contrast and blind mode live inside. */}
          <div className="relative" ref={a11yRef}>
            <button
              type="button"
              onClick={() => setA11yOpen((open) => !open)}
              aria-expanded={a11yOpen}
              aria-controls="a11y-popover"
              aria-label={t('nav.a11yMenu')}
              className={`hidden sm:flex tap-target items-center justify-center gap-1 rounded-xl border px-2 py-1.5 shadow-xs transition-colors ${
                a11yOpen
                  ? 'border-theme-borderHover bg-theme-surface/60 text-theme-text'
                  : 'border-theme-border bg-theme-bg/60 text-theme-textSec hover:border-theme-borderHover hover:text-theme-text'
              }`}
              title={t('nav.a11yMenu')}
            >
              <Eye size={13} aria-hidden="true" />
              <span className="hidden xl:inline font-mono text-2xs">{t('nav.a11yMenu')}</span>
              <ChevronDown
                size={11}
                aria-hidden="true"
                className={`hidden xl:block transition-transform ${a11yOpen ? 'rotate-180' : ''}`}
              />
            </button>

            {a11yOpen && (
              <div
                id="a11y-popover"
                role="group"
                aria-label={t('nav.a11yMenu')}
                className="absolute left-0 top-11 z-[70] w-64 content-card p-2"
              >
                <p className="px-2 pb-2 pt-1 font-mono text-2xs uppercase tracking-widest text-theme-textMuted">
                  {t('nav.a11yMenu')}
                </p>
                <button
                  type="button"
                  onClick={() => revealToggle()}
                  className="flex min-h-[44px] w-full items-center gap-2 rounded-lg px-2 text-left text-xs text-theme-textSec transition-colors hover:bg-theme-surface/70 hover:text-theme-text"
                >
                  {isDark ? (
                    <Sun size={14} className="shrink-0 text-theme-textMuted" aria-hidden="true" />
                  ) : (
                    <Moon size={14} className="shrink-0 text-theme-textMuted" aria-hidden="true" />
                  )}
                  <span className="flex-1">{isDark ? t('nav.themeLight') : t('nav.themeDark')}</span>
                </button>
                <button
                  type="button"
                  onClick={onToggleContrast}
                  aria-pressed={isHighContrast}
                  className={`flex min-h-[44px] w-full items-center gap-2 rounded-lg px-2 text-left text-xs transition-colors ${
                    isHighContrast
                      ? 'bg-theme-surface/70 text-theme-text'
                      : 'text-theme-textSec hover:bg-theme-surface/70 hover:text-theme-text'
                  }`}
                >
                  <Eye size={14} className="shrink-0 text-theme-textMuted" aria-hidden="true" />
                  <span className="flex-1">{t('nav.contrast')}</span>
                  <span className="font-mono text-2xs text-theme-textMuted">
                    {isHighContrast ? 'ON' : 'OFF'}
                  </span>
                </button>
                <button
                  type="button"
                  onClick={toggleBlindMode}
                  aria-pressed={isBlindMode}
                  className={`flex min-h-[44px] w-full items-center gap-2 rounded-lg px-2 text-left text-xs transition-colors ${
                    isBlindMode
                      ? 'bg-theme-surface/70 text-theme-text'
                      : 'text-theme-textSec hover:bg-theme-surface/70 hover:text-theme-text'
                  }`}
                >
                  <Volume2 size={14} className="shrink-0 text-theme-textMuted" aria-hidden="true" />
                  <span className="flex-1">{t('nav.blindMode')}</span>
                  <span className="font-mono text-2xs text-theme-textMuted">
                    {isBlindMode ? 'ON' : 'OFF'}
                  </span>
                </button>
              </div>
            )}
          </div>
        </div>

        {/* Top Right: Compact Action Buttons & Menu Button */}
        <div className="pointer-events-auto ml-auto sm:ml-0 flex items-center gap-1.5 xl:gap-2 relative">
          
          {/* Citizen actions, in priority order: Search, Appeal, Sign in.
              AI and Admin moved into the navigation popover. */}
          {onOpenSearch && (
            <button
              type="button"
              onClick={onOpenSearch}
              title={language === 'tj' ? 'Ҷустуҷӯ' : language === 'en' ? 'Search' : 'Поиск'}
              aria-label={language === 'tj' ? 'Ҷустуҷӯ' : language === 'en' ? 'Search' : 'Поиск'}
              className="btn-ghost tap-target hidden md:flex px-2.5 sm:px-3 text-xs font-mono"
            >
              <Search size={14} />
              <span className="hidden xl:inline">{language === 'tj' ? 'Ҷустуҷӯ' : language === 'en' ? 'Search' : 'Поиск'}</span>
            </button>
          )}

          {onOpenSectionModal && (
            <button
              type="button"
              onClick={() => onOpenSectionModal('appeals')}
              title={language === 'tj' ? 'Ирсоли муроҷиат' : language === 'en' ? 'Submit an appeal' : 'Подать обращение'}
              className="btn-primary tap-target text-xs px-3 sm:px-4 hidden md:inline-flex"
            >
              <FileText size={13} aria-hidden="true" />
              <span>{language === 'tj' ? 'Муроҷиат' : language === 'en' ? 'Appeal' : 'Обращение'}</span>
            </button>
          )}

          {/* Direct E-Court Sign In CTA */}
          {onOpenESud && (
            <button
              type="button"
              onClick={onOpenESud}
              className="btn-secondary tap-target text-xs px-3 sm:px-4 hidden md:inline-flex"
            >
              <Lock size={12} aria-hidden="true" />
              <span>{language === 'tj' ? 'Воридшавӣ' : language === 'en' ? 'Sign In' : 'Войти'}</span>
            </button>
          )}

          {/* Desktop Navigation Popover Menu Trigger */}
          <div className="relative hidden md:block">
            <button
              type="button"
              onClick={() => setMenuPopoverOpen(!menuPopoverOpen)}
              aria-expanded={menuPopoverOpen}
              aria-controls="public-nav-menu"
              aria-label={language === 'tj' ? 'Мундариҷа' : language === 'en' ? 'Explore' : 'Навигация'}
              title={language === 'tj' ? 'Мундариҷа' : language === 'en' ? 'Explore' : 'Навигация'}
              className={`btn-ghost tap-target px-2.5 sm:px-3 text-xs font-mono flex items-center gap-1.5 ${
                menuPopoverOpen ? 'border-theme-gold text-theme-goldText' : ''
              }`}
            >
              <Compass size={14} />
              <span className="hidden xl:inline">{language === 'tj' ? 'Мундариҷа' : language === 'en' ? 'Explore' : 'Навигация'}</span>
            </button>

            {/* Desktop Popover Mega-Menu Dropdown */}
            {menuPopoverOpen && (
              <div id="public-nav-menu" className="absolute right-0 top-12 w-[760px] content-card animate-in fade-in zoom-in-95 duration-150 z-50">
                <div className="grid grid-cols-12 gap-5">
                  
                  {/* Column 1 (5 cols): Official Supreme Court Institutional Structure (8 Items) */}
                  <div className="col-span-5 border-r border-theme-border/60 pr-4">
                    <div className="flex items-center gap-2 pb-2 mb-2.5 border-b border-theme-border/60 text-2xs font-mono text-theme-textSec font-bold uppercase tracking-wider">
                      <Landmark size={14} />
                      <span>{language === 'tj' ? 'Суди Олии ҶТ (8 Бахш)' : language === 'en' ? 'Supreme Court Structure' : 'Верховный суд РТ'}</span>
                    </div>
                    <ul className="flex flex-col gap-1 list-none p-0 m-0">
                      {supremeCourtMenu.map((item) => {
                        const title = language === 'en' ? item.titleEn : language === 'tj' ? item.titleTj : item.titleRu;
                        const desc = language === 'en' ? item.descEn : language === 'tj' ? item.descTj : item.descRu;
                        return (
                          <li key={item.id}>
                            <button
                              type="button"
                              onClick={item.action}
                              className="w-full text-left p-1.5 px-2 rounded-xl hover:bg-white/10 border border-transparent hover:border-theme-borderHover transition group cursor-pointer flex items-center justify-between"
                            >
                              <div className="min-w-0 pr-1">
                                <div className="text-xs font-serif font-bold text-theme-text group-hover:text-theme-textSec transition-colors truncate">
                                  {title}
                                </div>
                                <div className="text-2xs font-mono text-theme-textMuted leading-tight truncate">
                                  {desc}
                                </div>
                              </div>
                              <ChevronRight size={12} className="text-theme-textMuted group-hover:text-theme-text group-hover:translate-x-0.5 transition shrink-0" />
                            </button>
                          </li>
                        );
                      })}
                    </ul>
                  </div>

                  {/* Column 2 (4 cols): Electronic Judicial Services & Modules */}
                  <div className="col-span-4 border-r border-theme-border/60 pr-3">
                    <div className="flex items-center gap-2 pb-2 mb-2.5 border-b border-theme-border/60 text-2xs font-mono text-emerald-400 font-bold uppercase tracking-wider">
                      <Gavel size={14} />
                      <span>{language === 'tj' ? 'Хизматрасониҳои электронӣ' : language === 'en' ? 'E-Judicial Services' : 'Электронные услуги'}</span>
                    </div>
                    <ul className="flex flex-col gap-1 list-none p-0 m-0">
                      {eServices.map((service) => {
                        const Icon = service.icon;
                        const title = language === 'en' ? service.titleEn : language === 'tj' ? service.titleTj : service.titleRu;
                        return (
                          <li key={service.id}>
                            <button
                              type="button"
                              onClick={() => openServiceTab(service.tab)}
                              className="w-full text-left p-1.5 px-2 rounded-xl hover:bg-white/10 border border-transparent hover:border-emerald-500/30 transition group flex items-center gap-2"
                            >
                              <Icon size={13} className="text-emerald-400 shrink-0 group-hover:scale-110 transition-transform" />
                              <span className="text-xs font-mono text-theme-textSec group-hover:text-theme-text transition-colors truncate">
                                {title}
                              </span>
                            </button>
                          </li>
                        );
                      })}
                    </ul>
                  </div>

                  {/* Column 3 (3 cols): Main Sections & E-Court Trigger */}
                  <div className="col-span-3 flex flex-col justify-between">
                    <div>
                      <div className="flex items-center gap-2 pb-2 mb-2.5 border-b border-theme-border/60 text-2xs font-mono text-cyan-400 font-bold uppercase tracking-wider">
                        <Layers size={14} />
                        <span>{language === 'tj' ? 'Саҳифаҳо' : language === 'en' ? 'Pages' : 'Страницы'}</span>
                      </div>
                      <ul className="flex flex-col gap-1 list-none p-0 m-0">
                        {navLinks.map((item) => {
                          const active = activeSection === item.href;
                          return (
                          <li key={item.key}>
                            <a
                              href={item.href}
                              onClick={(e) => handleLinkClick(e, item)}
                              aria-current={active ? 'true' : undefined}
                              className={`flex items-center justify-between p-1.5 px-2 rounded-xl text-xs font-mono transition-colors ${
                                active
                                  ? 'text-theme-goldText bg-theme-gold/10 border border-theme-gold/30'
                                  : 'text-theme-textSec hover:text-theme-text hover:bg-white/10 border border-transparent'
                              }`}
                            >
                              <span className="capitalize truncate">{t(item.nameKey)}</span>
                              <ArrowUpRight size={12} className="text-theme-textMuted shrink-0" />
                            </a>
                          </li>
                          );
                        })}
                      </ul>
                    </div>

                    <div className="flex flex-col gap-1 pb-2">
                      {onOpenAiAssistant && (
                        <button
                          type="button"
                          onClick={() => {
                            setMenuPopoverOpen(false);
                            onOpenAiAssistant();
                          }}
                          className="flex min-h-[36px] w-full items-center gap-2 rounded-lg px-2 text-left text-xs font-mono text-theme-textSec transition-colors hover:bg-white/10 hover:text-theme-text"
                        >
                          <Sparkles size={12} className="shrink-0 text-theme-textMuted" aria-hidden="true" />
                          <span>{language === 'tj' ? 'Ёвари ҳуқуқӣ' : language === 'en' ? 'AI Assistant' : 'AI-помощник'}</span>
                        </button>
                      )}
                      <a
                        href="/admin"
                        className="flex min-h-[36px] w-full items-center gap-2 rounded-lg px-2 text-xs font-mono text-theme-textSec transition-colors hover:bg-white/10 hover:text-theme-text"
                      >
                        <Settings size={12} className="shrink-0 text-theme-textMuted" aria-hidden="true" />
                        <span>{language === 'tj' ? 'Панели идоракунӣ' : language === 'en' ? 'Admin Panel' : 'Админ-панель'}</span>
                      </a>
                    </div>

                    <div className="pt-3 border-t border-theme-border/60 flex flex-col gap-2">
                      <button
                        type="button"
                        onClick={() => {
                          setMenuPopoverOpen(false);
                          if (onOpenESud) onOpenESud();
                        }}
                        className="w-full py-2.5 px-3 rounded-xl bg-theme-surface/60 border border-theme-border text-theme-text text-xs font-mono font-semibold hover:border-theme-borderHover transition flex items-center justify-center gap-1.5 shadow-sm"
                      >
                        <Lock size={13} />
                        <span>{language === 'tj' ? 'Суди электронӣ' : language === 'en' ? 'E-Court Portal' : 'Электронный суд'}</span>
                      </button>
                    </div>
                  </div>

                </div>
              </div>
            )}
          </div>

          {/* Mobile Hamburger Button — stays above the overlay (z-40) so it is
              always the visible close control when the menu is open. */}
          <div className="pointer-events-auto relative z-[60] md:hidden">
            <button
              type="button"
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              aria-label={mobileMenuOpen ? t('nav.close') : 'Menu'}
              aria-expanded={mobileMenuOpen}
              aria-controls="mobile-nav"
              className="tap-target press-tactile p-2 surface surface-chip text-theme-text transition-colors"
            >
              {mobileMenuOpen ? <X size={18} /> : <Menu size={18} />}
            </button>
          </div>

        </div>

      </div>

      {/* Mobile Slide-down Overlay Navigation */}
      {mobileMenuOpen && (
        <div
          id="mobile-nav"
          role="dialog"
          aria-modal="true"
          aria-label={
            language === 'tj' ? 'Менюи сомона' : language === 'en' ? 'Site menu' : 'Меню сайта'
          }
          className="fixed inset-0 z-40 md:hidden flex flex-col justify-between pointer-events-auto animate-in fade-in duration-200 overflow-y-auto overscroll-contain bg-[var(--bg-primary)] px-5 pt-24 pb-[max(1.25rem,env(safe-area-inset-bottom))]"
        >
          <div className="space-y-4">
            {/* Mobile Language Switcher */}
            <div className="flex items-center justify-between p-3 surface surface-card">
              <div className="flex items-center gap-2 text-xs font-mono text-theme-textMuted">
                <Globe2 size={14} className="text-theme-textMuted" />
                <span>{language === 'tj' ? 'Забони сомона' : language === 'en' ? 'Language' : 'Язык портала'}</span>
              </div>
              <div className="relative flex items-center rounded-xl border border-theme-border bg-theme-bg/80 p-0.5 shadow-inner">
                {(['ru', 'tj', 'en'] as Language[]).map((l) => {
                  const isActive = language === l;
                  const label = l === 'ru' ? 'RU' : l === 'tj' ? 'TJ' : 'EN';
                  return (
                    <button
                      key={l}
                      type="button"
                      onClick={() => setLanguage(l)}
                      className={`relative px-2.5 py-1 rounded-lg text-xs font-mono font-medium transition-colors z-10 ${
                        isActive
                          ? 'text-black font-bold'
                          : 'text-theme-textMuted hover:text-theme-text'
                      }`}
                    >
                      {isActive && (
                        <motion.div
                          layoutId="activeMobileLanguagePill"
                          className="absolute inset-0 bg-theme-gold rounded-lg shadow-xs -z-10"
                          transition={{
                            type: 'spring',
                            stiffness: 420,
                            damping: 32,
                          }}
                        />
                      )}
                      <span>{label}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Display settings. The theme and accessibility switches used to
                be `hidden sm:flex` in the top bar, so phones had no way to
                reach either. Both live here as full-width 44px targets with
                readable labels. */}
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => revealToggle()}
                className="flex min-h-[44px] items-center justify-center gap-2 rounded-xl border border-theme-border bg-theme-surface/60 px-3 py-2 text-xs font-mono text-theme-textSec"
              >
                {isDark ? (
                  <Sun size={15} className="text-amber-400" aria-hidden="true" />
                ) : (
                  <Moon size={15} className="text-indigo-600" aria-hidden="true" />
                )}
                <span>{isDark ? t('nav.themeLight') : t('nav.themeDark')}</span>
              </button>
              <button
                type="button"
                onClick={onToggleContrast}
                aria-pressed={isHighContrast}
                className={`flex min-h-[44px] items-center justify-center gap-2 rounded-xl border px-3 py-2 text-xs font-mono ${
                  isHighContrast
                    ? 'border-yellow-400 bg-black/60 text-yellow-400'
                    : 'border-theme-border bg-theme-surface/60 text-theme-textSec'
                }`}
              >
                <Eye size={15} aria-hidden="true" />
                <span>{t('nav.accessibility')}</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  toggleBlindMode();
                  // The toolbar is fixed to the bottom; leaving the drawer open
                  // would put it on top of the last menu rows.
                  setMobileMenuOpen(false);
                }}
                aria-pressed={isBlindMode}
                className={`col-span-2 flex min-h-[44px] items-center justify-center gap-2 rounded-xl border px-3 py-2 text-xs font-mono ${
                  isBlindMode
                    ? 'border-theme-gold bg-theme-gold/10 text-theme-goldText'
                    : 'border-theme-border bg-theme-surface/60 text-theme-textSec'
                }`}
              >
                <Volume2 size={15} aria-hidden="true" />
                <span>{t('nav.blindMode')}</span>
              </button>
            </div>

            {/* Supreme Court Accordion Section */}
            <div className="p-3 rounded-2xl border border-theme-border bg-theme-surface/60">
              <button
                type="button"
                onClick={() => setSupremeCourtOpen(!supremeCourtOpen)}
                className="w-full flex items-center justify-between text-xs font-mono font-bold text-theme-textSec uppercase tracking-wider"
              >
                <span className="flex items-center gap-1.5">
                  <Landmark size={14} />
                  {language === 'tj' ? 'Суди Олии ҶТ (8 Бахш)' : language === 'en' ? 'Supreme Court Structure' : 'Верховный суд РТ'}
                </span>
                <ChevronDown size={14} className={`transition-transform duration-200 ${supremeCourtOpen ? 'rotate-180' : ''}`} />
              </button>

              {supremeCourtOpen && (
                <ul className="flex flex-col gap-1 list-none p-0 mt-3 pt-2 border-t border-theme-border/60">
                  {supremeCourtMenu.map((item) => {
                    const title = language === 'en' ? item.titleEn : language === 'tj' ? item.titleTj : item.titleRu;
                    return (
                      <li key={item.id}>
                        <button
                          type="button"
                          onClick={item.action}
                          className="w-full text-left py-1.5 px-2 rounded-lg text-xs font-serif text-theme-textSec hover:text-theme-text hover:bg-theme-bg/80 flex items-center justify-between"
                        >
                          <span>{title}</span>
                          <ChevronRight size={12} className="text-theme-textMuted" />
                        </button>
                      </li>
                    );
                  })}
                </ul>
              )}
            </div>

            {/* Mobile quick actions: the two citizen entry points. The AI
                assistant stays available as a secondary row below. */}
            <div className="grid grid-cols-2 gap-2">
              {onOpenSearch && (
                <button
                  type="button"
                  onClick={() => {
                    setMobileMenuOpen(false);
                    onOpenSearch();
                  }}
                  className="flex min-h-[44px] items-center justify-center gap-1.5 py-2.5 px-2 rounded-xl bg-theme-surface/60 border border-theme-border text-xs font-mono text-theme-textSec"
                >
                  <Search size={14} className="text-theme-textMuted" />
                  <span>{language === 'tj' ? 'Ҷустуҷӯ' : language === 'en' ? 'Search' : 'Поиск'}</span>
                </button>
              )}
              {onOpenSectionModal && (
                <button
                  type="button"
                  onClick={() => {
                    setMobileMenuOpen(false);
                    onOpenSectionModal('appeals');
                  }}
                  className="flex min-h-[44px] items-center justify-center gap-1.5 py-2.5 px-2 rounded-xl bg-theme-gold/15 border border-theme-gold/40 text-xs font-mono text-theme-goldText font-bold"
                >
                  <FileText size={14} />
                  <span>{language === 'tj' ? 'Муроҷиат' : language === 'en' ? 'Appeal' : 'Обращение'}</span>
                </button>
              )}
            </div>
            {onOpenAiAssistant && (
              <button
                type="button"
                onClick={() => {
                  setMobileMenuOpen(false);
                  onOpenAiAssistant();
                }}
                className="flex min-h-[44px] w-full items-center justify-center gap-2 rounded-xl border border-theme-border bg-theme-surface/60 px-3 text-xs font-mono text-theme-textSec"
              >
                <Sparkles size={14} className="text-theme-textMuted" aria-hidden="true" />
                <span>{language === 'tj' ? 'Ёвари ҳуқуқӣ' : language === 'en' ? 'AI Assistant' : 'AI-помощник'}</span>
              </button>
            )}

            {/* Mobile e-services accordion parity (same 6 services as desktop) */}
            <div className="p-3 rounded-2xl border border-theme-border bg-theme-surface/60">
              <button
                type="button"
                onClick={() => setMobileServicesOpen(!mobileServicesOpen)}
                className="w-full flex items-center justify-between text-xs font-mono font-bold text-emerald-700 dark:text-emerald-400 uppercase tracking-wider"
              >
                <span className="flex items-center gap-1.5">
                  <Gavel size={14} />
                  {language === 'tj' ? 'Хизматрасониҳои электронӣ' : language === 'en' ? 'E-Services' : 'Э-услуги'}
                </span>
                <ChevronDown size={14} className={`transition-transform duration-200 ${mobileServicesOpen ? 'rotate-180' : ''}`} />
              </button>
              {mobileServicesOpen && (
                <ul className="flex flex-col gap-1 list-none p-0 mt-3 pt-2 border-t border-theme-border/60">
                  {eServices.map((service) => {
                    const Icon = service.icon;
                    const title = language === 'en' ? service.titleEn : language === 'tj' ? service.titleTj : service.titleRu;
                    return (
                      <li key={service.id}>
                        <button
                          type="button"
                          onClick={() => openServiceTab(service.tab)}
                          className="w-full text-left py-1.5 px-2 rounded-lg text-xs font-mono text-theme-textSec hover:text-theme-text hover:bg-theme-bg/80 flex items-center gap-2"
                        >
                          <Icon size={13} className="text-emerald-400 shrink-0" />
                          <span className="truncate">{title}</span>
                        </button>
                      </li>
                    );
                  })}
                </ul>
              )}
            </div>

            {/* Portal Links */}
            <div>
              <span className="font-mono text-2xs text-theme-textMuted uppercase tracking-widest block mb-2 px-1">
                {language === 'tj' ? 'Бахшҳои асосии сомона' : language === 'en' ? 'Portal Navigation' : 'Навигация'}
              </span>
              <ul className="flex flex-col gap-1.5 list-none p-0 m-0">
                {navLinks.map((item) => {
                  const active = activeSection === item.href;
                  return (
                  <li key={item.key}>
                    <a
                      href={item.href}
                      onClick={(e) => handleLinkClick(e, item)}
                      aria-current={active ? 'true' : undefined}
                      className={`flex items-center justify-between font-mono text-xs py-2 px-2.5 rounded-xl border transition-colors ${
                        active
                          ? 'text-theme-goldText bg-theme-gold/10 border-theme-gold/40'
                          : 'text-theme-textSec hover:text-theme-text bg-theme-surface/40 border-theme-border/60'
                      }`}
                    >
                      <span className="capitalize">{t(item.nameKey)}</span>
                      <ArrowUpRight size={13} className="text-theme-textMuted" />
                    </a>
                  </li>
                  );
                })}
              </ul>
            </div>
          </div>

          <div className="pt-4 border-t border-theme-border flex flex-col gap-2.5 mt-4">
            <button
              type="button"
              onClick={() => {
                setMobileMenuOpen(false);
                if (onOpenFiling) onOpenFiling();
              }}
              className="btn-primary w-full justify-center text-xs h-10"
            >
              <FileText size={14} />
              <span>{language === 'tj' ? 'Пешниҳоди ҳуҷҷат' : language === 'en' ? 'File Document' : 'Подать документ'}</span>
            </button>
            <div className="flex items-center justify-between text-2xs font-mono text-theme-textMuted pt-1">
              <span>SUD.TJ // DIGITAL JUSTICE</span>
              <span>© 2026</span>
            </div>
          </div>
        </div>
      )}
    </header>
  );
};
