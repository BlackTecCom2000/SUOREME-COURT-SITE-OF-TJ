import React, { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { lockBodyScroll } from '../lib/scrollLock';
import { useLocation, useNavigate } from 'react-router-dom';
import { 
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
  Settings,
  Scale,
  Users,
  Handshake,
  Newspaper,
  BarChart3,
  MapPin,
  Send,
  Briefcase
} from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';
import { useA11y } from '../context/A11yContext';
import { useThemeReveal } from '../hooks/useThemeReveal';
import { Language } from '../i18n';
import { motion, useReducedMotion } from 'motion/react';
import NavLinkPreview, { type NavPreviewKind } from './NavLinkPreview';

interface NavItem {
  key: string;
  nameKey: string;
  href: string;
  actionId?: string;
}

/** One link inside a navigation group. Labels are resolved at render time. */
interface NavMenuLink {
  id: string;
  label: string;
  icon: any;
  action: () => void;
  /** Catalogue-like destination whose list preview opens on hover/focus. */
  preview?: NavPreviewKind;
  /** Scroll-spy highlight for homepage anchors. */
  active?: boolean;
}

interface NavMenuGroup {
  id: string;
  label: string;
  links: NavMenuLink[];
}

/**
 * A top-level navigation category. Four categories with named groups replaced
 * the old three-column wall of 18 equal links: the rail is scannable, and the
 * same data feeds the desktop popover and the mobile accordions.
 */
interface NavMenuCategory {
  id: string;
  label: string;
  hint: string;
  icon: any;
  groups: NavMenuGroup[];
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
  /** Citizen appeal centre: hub, or straight to the organisation cooperation form. */
  onOpenAppealCenter?: (view?: 'hub' | 'cooperation') => void;
}

// Measure the dropdown before paint on the client, stay quiet during SSR.
const useIsomorphicLayoutEffect = typeof window !== 'undefined' ? useLayoutEffect : useEffect;

export const Navbar: React.FC<NavbarProps> = ({
  isHighContrast,
  onToggleContrast,
  onOpenSectionModal,
  onOpenSearch,
  onOpenAiAssistant,
  onOpenESud,
  onOpenFiling,
  onOpenAppealCenter,
}) => {
  const { language, setLanguage, t } = useLanguage();
  const { revealToggle, isDark } = useThemeReveal('circle', 'top-right', true);
  const { isBlindMode, toggleBlindMode } = useA11y();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [openNavCategory, setOpenNavCategory] = useState<string | null>(null);
  const [a11yOpen, setA11yOpen] = useState(false);
  const a11yRef = useRef<HTMLDivElement>(null);
  const navShellRef = useRef<HTMLDivElement>(null);
  const navPanelRef = useRef<HTMLDivElement>(null);
  const previewRef = useRef<HTMLDivElement>(null);
  const previewSubRef = useRef<HTMLDivElement>(null);
  // Fixed-position dropdown for the extra (···) button on the collegiums row.
  // Like the link previews, it opens on hover (fine pointers) and hides
  // shortly after the pointer leaves both the row and the menu.
  const [extraMenu, setExtraMenu] = useState<{ top: number; left: number } | null>(null);
  const extraMenuCloseTimer = useRef<number | null>(null);
  const cancelExtraMenuClose = () => {
    if (extraMenuCloseTimer.current) {
      window.clearTimeout(extraMenuCloseTimer.current);
      extraMenuCloseTimer.current = null;
    }
  };
  const scheduleExtraMenuClose = (delay = 180) => {
    cancelExtraMenuClose();
    extraMenuCloseTimer.current = window.setTimeout(() => setExtraMenu(null), delay);
  };
  const openExtraMenu = (anchor: HTMLElement, fromHover: boolean) => {
    if (fromHover && !window.matchMedia('(hover: hover) and (pointer: fine)').matches) return;
    cancelExtraMenuClose();
    const rect = anchor.getBoundingClientRect();
    // Same placement as the link previews: beside the row, flipped to the
    // left when the right side would leave the viewport.
    const width = Math.min(340, Math.max(240, window.innerWidth - 24));
    let left = rect.right + 10;
    if (left + width > window.innerWidth - 12) {
      const leftSide = rect.left - width - 10;
      left = leftSide >= 12 ? leftSide : window.innerWidth - width - 12;
    }
    left = Math.max(12, Math.min(left, window.innerWidth - width - 12));
    const top = Math.max(12, Math.min(rect.top - 6, Math.max(12, window.innerHeight - 340)));
    setExtraMenu({ top, left });
  };
  // How the current category was opened: hover-opened menus are pinned (not
  // toggled shut) by the first click on their tab — hover already opened
  // them, so that click reads as "open", not "close". A second click closes.
  const navOpenModeRef = useRef<'hover' | 'click' | null>(null);
  const navCloseTimer = useRef<number | null>(null);
  const previewCloseTimer = useRef<number | null>(null);
  const [navPreview, setNavPreview] = useState<{
    id: string;
    label: string;
    kind: NavPreviewKind;
    top: number;
    left: number;
    width: number;
    maxHeight: number;
  } | null>(null);
  const reduceMotion = useReducedMotion();
  const [openMobileCategory, setOpenMobileCategory] = useState<string | null>(null);
  const location = useLocation();
  const navigate = useNavigate();
  const isHome = location.pathname === '/';

  /* The mobile menu is a full-screen dialog, so the page behind it must stop
     moving and Escape must close it. Previously neither was true: the overlay
     covered the only close control and the page kept scrolling underneath. */
  useEffect(() => {
    if (!mobileMenuOpen) return;
    const releaseScrollLock = lockBodyScroll();
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setMobileMenuOpen(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => {
      releaseScrollLock();
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [mobileMenuOpen]);

  // A route change from any link must not leave the overlay open.
  useEffect(() => {
    setMobileMenuOpen(false);
    setOpenNavCategory(null);
    setNavPreview(null);
    setExtraMenu(null);
    setA11yOpen(false);
  }, [location.pathname]);

  // Clear pending hover-close timers when the navbar unmounts.
  useEffect(() => {
    return () => {
      if (navCloseTimer.current) window.clearTimeout(navCloseTimer.current);
      if (previewCloseTimer.current) window.clearTimeout(previewCloseTimer.current);
      if (extraMenuCloseTimer.current) window.clearTimeout(extraMenuCloseTimer.current);
    };
  }, []);

  // Closing or switching a category always dismisses the link preview.
  useEffect(() => {
    if (!openNavCategory) {
      setNavPreview(null);
      setExtraMenu(null);
      if (previewCloseTimer.current) {
        window.clearTimeout(previewCloseTimer.current);
        previewCloseTimer.current = null;
      }
    }
  }, [openNavCategory]);

  // A fixed-position preview must follow its row: scrolling or resizing closes
  // it rather than leaving it floating over unrelated content. Scrolling inside
  // the preview itself is exempt: its list is a scroll container, and the old
  // capture-phase listener closed the preview on the first wheel tick over
  // that list, making the panel impossible to scroll.
  useEffect(() => {
    if (!navPreview) return;
    const closeOnResize = () => setNavPreview(null);
    const closeOnScroll = (event: Event) => {
      if (
        previewRef.current?.contains(event.target as Node) ||
        previewSubRef.current?.contains(event.target as Node)
      )
        return;
      setNavPreview(null);
    };
    window.addEventListener('resize', closeOnResize);
    window.addEventListener('scroll', closeOnScroll, true);
    return () => {
      window.removeEventListener('resize', closeOnResize);
      window.removeEventListener('scroll', closeOnScroll, true);
    };
  }, [navPreview]);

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

  // Desktop category panel: Escape and an outside click close it, and Escape
  // returns focus to the category tab that opened the panel.
  useEffect(() => {
    if (!openNavCategory) return;
    const openedId = openNavCategory;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setOpenNavCategory(null);
        document.getElementById(`nav-tab-${openedId}`)?.focus();
      }
    };
    const onPointerDown = (event: MouseEvent) => {
      if (navShellRef.current && !navShellRef.current.contains(event.target as Node)) {
        setOpenNavCategory(null);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    document.addEventListener('mousedown', onPointerDown);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      document.removeEventListener('mousedown', onPointerDown);
    };
  }, [openNavCategory]);

  // The hover-opened menu is sticky: it stays open while the pointer is
  // elsewhere, until the user clicks (tab toggle, a link, or outside — all
  // handled elsewhere) or scrolls the page outside the menu window. Scrolls
  // inside the shell (category panel, link preview, courts sub-panel) do not
  // close it.
  useEffect(() => {
    if (!openNavCategory) return;
    const onScroll = (event: Event) => {
      if (navShellRef.current?.contains(event.target as Node)) return;
      setOpenNavCategory(null);
      setNavPreview(null);
    };
    window.addEventListener('scroll', onScroll, true);
    return () => {
      window.removeEventListener('scroll', onScroll, true);
    };
  }, [openNavCategory]);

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

  const openServiceTab = (tab: string) => {
    setOpenNavCategory(null);
    setMobileMenuOpen(false);
    if (onOpenSectionModal) onOpenSectionModal(tab);
  };

  const tx = (ru: string, tj: string, en: string) =>
    language === 'tj' ? tj : language === 'en' ? en : ru;

  const cancelNavClose = () => {
    if (navCloseTimer.current) {
      window.clearTimeout(navCloseTimer.current);
      navCloseTimer.current = null;
    }
  };

  const cancelPreviewClose = () => {
    if (previewCloseTimer.current) {
      window.clearTimeout(previewCloseTimer.current);
      previewCloseTimer.current = null;
    }
  };

  // Link previews are hover surfaces: they hide shortly after the pointer
  // leaves both the row and the preview itself (the category menu above them
  // stays sticky until click / outside scroll, unlike the previews).
  const schedulePreviewClose = (delay = 140) => {
    cancelPreviewClose();
    previewCloseTimer.current = window.setTimeout(() => {
      previewCloseTimer.current = null;
      setNavPreview(null);
    }, delay);
  };

  /** Open the list preview beside the hovered/focused row, clamped to the viewport. */
  const openNavPreviewFor = (link: NavMenuLink, element: HTMLElement) => {
    if (!link.preview || typeof window === 'undefined') return;
    if (!window.matchMedia('(hover: hover) and (pointer: fine)').matches) return;
    cancelPreviewClose();
    const rect = element.getBoundingClientRect();
    const vw = window.innerWidth;
    const vh = window.innerHeight;
    const width = Math.min(340, Math.max(240, vw - 24));
    const maxHeight = Math.min(460, vh - 24);
    let left = rect.right + 10;
    if (left + width > vw - 12) {
      const leftSide = rect.left - width - 10;
      left = leftSide >= 12 ? leftSide : vw - width - 12;
    }
    left = Math.max(12, Math.min(left, vw - width - 12));
    const top = Math.max(12, Math.min(rect.top - 6, vh - maxHeight - 12));
    setNavPreview({ id: link.id, label: link.label, kind: link.preview, top, left, width, maxHeight });
  };

  const runPreviewFooter = (kind: NavPreviewKind) => {
    switch (kind) {
      case 'acts':
        openServiceTab('acts');
        break;
      case 'docs':
        openServiceTab('docs');
        break;
      case 'legislation':
        go('/court-info/legislation');
        break;
      case 'vacancies':
        go('/vacancies');
        break;
      case 'journal':
        openServiceTab('journal');
        break;
      case 'news':
        goAnchor('#news');
        break;
      case 'hearings':
        openServiceTab('hearings');
        break;
      case 'courts':
        openServiceTab('courts');
        break;
      case 'stats':
        openServiceTab('stats');
        break;
      case 'leadership':
        go('/leadership');
        break;
      case 'heroes':
        go('/heroes');
        break;
      case 'library':
        go('/library');
        break;
      case 'faq':
        go('/faq');
        break;
    }
  };

  /** Hover opens the panel only on real pointer devices: on touch a tap
   *  fires mouseenter before click, which would toggle it straight shut. */
  const openNavOnHover = (id: string) => {
    if (typeof window === 'undefined') return;
    if (!window.matchMedia('(hover: hover) and (pointer: fine)').matches) return;
    cancelNavClose();
    // Switching category dismisses the previous category's link preview.
    if (openNavCategory !== id) {
      setNavPreview(null);
      navOpenModeRef.current = 'hover';
    }
    setOpenNavCategory(id);
  };

  const closeMenus = () => {
    setOpenNavCategory(null);
    setNavPreview(null);
    cancelNavClose();
    cancelPreviewClose();
    setMobileMenuOpen(false);
  };

  const go = (path: string) => {
    closeMenus();
    navigate(path);
  };

  /** Homepage anchors from any route: go home first, then scroll. */
  const goAnchor = (href: string) => {
    closeMenus();
    const target = document.querySelector(href);
    if (target) {
      target.scrollIntoView({ behavior: 'smooth' });
      return;
    }
    navigate('/');
    window.setTimeout(() => {
      const el = document.querySelector(href);
      if (el) el.scrollIntoView({ behavior: 'smooth' });
      else window.scrollTo({ top: 0, behavior: 'smooth' });
    }, 450);
  };

  const openAppealCenter = (view: 'hub' | 'cooperation') => {
    closeMenus();
    if (onOpenAppealCenter) onOpenAppealCenter(view);
    else if (onOpenSectionModal) onOpenSectionModal('appeals');
  };

  const openFilingWizard = () => {
    closeMenus();
    if (onOpenFiling) onOpenFiling();
  };

  const openAiAssistant = () => {
    closeMenus();
    if (onOpenAiAssistant) onOpenAiAssistant();
  };

  const openECourt = () => {
    closeMenus();
    if (onOpenESud) onOpenESud();
  };

  const visitTarget = (href: string) => {
    if (href === '/') {
      closeMenus();
      if (location.pathname !== '/') {
        navigate('/');
        return;
      }
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }
    if (href.startsWith('#')) {
      goAnchor(href);
      return;
    }
    go(href);
  };

  // ─── Navigation categories ─────────────────────────────────────────────────
  // Four scannable categories, each split into named groups. The desktop
  // popover shows the categories as a rail and the groups beside it; the mobile
  // drawer runs the same data as accordions, so a link can never exist in one
  // navigation and be missing from the other.
  const portalIcons: Record<string, any> = {
    home: Compass,
    caseSearch: Search,
    myCases: FileText,
    digitalJustice: Sparkles,
    courts: Building,
    acts: BookOpen,
    contacts: Building,
  };

  const navCategories: NavMenuCategory[] = [
    {
      id: 'court',
      label: tx('Суд', 'Суд', 'Court'),
      hint: tx('Верховный суд и сеть судов', 'Суди Олӣ ва шабакаи судҳо', 'Supreme Court and courts'),
      icon: Landmark,
      groups: [
        {
          id: 'court-supreme',
          label: tx('Верховный суд', 'Суди Олӣ', 'Supreme Court'),
          links: [
            { id: 'leadership', label: tx('Руководство', 'Роҳбарият', 'Leadership'), icon: Users, action: () => go('/leadership'), preview: 'leadership' },
            { id: 'plenum', label: tx('Пленум', 'Пленум', 'Plenum'), icon: Gavel, action: () => go('/court-info/plenum') },
            { id: 'structure', label: tx('Структура', 'Сохтор', 'Structure'), icon: Layers, action: () => go('/court-info/structure') },
            { id: 'collegiums', label: tx('Судебные коллегии', 'Коллегияҳои судӣ', 'Judicial collegiums'), icon: Scale, action: () => go('/court-info/collegiums') },
            { id: 'presidium', label: tx('Президиум', 'Раёсат', 'Presidium'), icon: Landmark, action: () => go('/court-info/presidium') },
          ],
        },
        {
          id: 'court-history',
          label: tx('История и знания', 'Таърих ва дониш', 'History and learning'),
          links: [
            { id: 'history', label: tx('История суда', 'Таърихи суд', 'Court history'), icon: BookOpen, action: () => go('/court-info/history') },
            { id: 'training', label: tx('Учебный центр судей', 'Маркази таълимии судяҳо', 'Judicial training centre'), icon: Compass, action: () => go('/court-info/training') },
            { id: 'heroes', label: tx('Герои Таджикистана', 'Қаҳрамонони Тоҷикистон', 'Heroes of Tajikistan'), icon: Sparkles, action: () => go('/heroes'), preview: 'heroes' },
            { id: 'journal', label: tx('Журнал Верховного суда', 'Нашрияи Суди Олӣ', 'Supreme Court journal'), icon: Newspaper, action: () => openServiceTab('journal'), preview: 'journal' },
            { id: 'stats', label: tx('Судебная статистика', 'Омори судӣ', 'Judicial statistics'), icon: BarChart3, action: () => openServiceTab('stats'), preview: 'stats' },
          ],
        },
        {
          id: 'court-network',
          label: tx('Сеть и приём', 'Шабака ва қабул', 'Network and reception'),
          links: [
            { id: 'courts', label: tx('Сеть судов', 'Шабакаи судҳо', 'Court network'), icon: Building, action: () => visitTarget('#courts'), preview: 'courts', active: activeSection === '#courts' },
            { id: 'network-map', label: tx('Карта судов', 'Харитаи судҳо', 'Court map'), icon: MapPin, action: () => openServiceTab('courts'), preview: 'courts' },
            { id: 'reception', label: tx('График приёма граждан', 'Ҷадвали қабули шаҳрвандон', 'Citizen reception'), icon: Calendar, action: () => go('/court-info/reception') },
            { id: 'network-reception', label: tx('Электронная приёмная', 'Қабулгоҳи электронӣ', 'Electronic reception'), icon: Send, action: () => openServiceTab('appeals') },
            { id: 'contacts', label: tx('Контакты', 'Тамос', 'Contacts'), icon: Building, action: () => visitTarget('#contacts'), active: activeSection === '#contacts' },
          ],
        },
      ],
    },
    {
      id: 'services',
      label: tx('Услуги', 'Хизматрасониҳо', 'Services'),
      hint: tx('Обращения, заявления, сервисы', 'Муроҷиатҳо, аризаҳо, хизматҳо', 'Appeals, filings, e-services'),
      icon: Gavel,
      groups: [
        {
          id: 'services-appeals',
          label: tx('Обращения и заявления', 'Муроҷиат ва аризаҳо', 'Appeals and filings'),
          links: [
            { id: 'appeal-center', label: tx('Обращение в суд', 'Муроҷиат ба суд', 'Appeal to court'), icon: FileText, action: () => openAppealCenter('hub') },
            { id: 'filing', label: tx('Подать заявление', 'Пешниҳоди ариза', 'File a claim'), icon: Scale, action: openFilingWizard },
            { id: 'cooperation', label: tx('Сотрудничество с судом', 'Ҳамкорӣ бо суд', 'Cooperation with the court'), icon: Handshake, action: () => openAppealCenter('cooperation') },
            { id: 'reception-online', label: tx('Электронная приёмная', 'Қабулгоҳи электронӣ', 'Electronic reception'), icon: HelpCircle, action: () => openServiceTab('appeals') },
          ],
        },
        {
          id: 'services-digital',
          label: tx('Электронные сервисы', 'Хизматҳои электронӣ', 'E-services'),
          links: [
            { id: 'hearings', label: tx('График заседаний', 'Рӯйхати мурофиаҳо', 'Hearings schedule'), icon: Calendar, action: () => openServiceTab('hearings'), preview: 'hearings' },
            { id: 'acts', label: tx('Банк судебных актов', 'Бонки санадҳои судӣ', 'Judicial acts'), icon: BookOpen, action: () => openServiceTab('acts'), preview: 'acts' },
            { id: 'duties', label: tx('Калькулятор госпошлины', 'Ҳисобкунаки боҷи давлатӣ', 'State duty calculator'), icon: Calculator, action: () => openServiceTab('duties') },
            { id: 'templates', label: tx('Образцы заявлений', 'Ҳуҷҷатҳои намунавӣ', 'Document templates'), icon: FileText, action: () => openServiceTab('docs'), preview: 'docs' },
          ],
        },
        {
          id: 'services-access',
          label: tx('Доступ', 'Дастрасӣ', 'Access'),
          links: [
            { id: 'esud', label: tx('Электронный суд', 'Суди электронӣ', 'E-Court'), icon: Lock, action: openECourt },
            { id: 'ai', label: tx('AI-помощник', 'Ёвари ҳуқуқӣ', 'AI assistant'), icon: Sparkles, action: openAiAssistant },
            { id: 'court-map', label: tx('Карта судов', 'Харитаи судҳо', 'Court map'), icon: MapPin, action: () => openServiceTab('courts'), preview: 'courts' },
            { id: 'accessibility', label: tx('Доступность сайта', 'Дастрасии сомона', 'Website accessibility'), icon: Eye, action: () => go('/accessibility') },
          ],
        },
      ],
    },
    {
      id: 'law',
      label: tx('Право и знания', 'Ҳуқуқ ва дониш', 'Law and learning'),
      hint: tx('Акты, кодексы, библиотека', 'Санадҳо, кодексҳо, китобхона', 'Acts, codes, library'),
      icon: BookOpen,
      groups: [
        {
          id: 'law-base',
          label: tx('Нормативная база', 'Пойгоҳи меъёрӣ', 'Legal base'),
          links: [
            { id: 'legislation', label: tx('Законодательные акты', 'Санадҳои қонунгузорӣ', 'Legislative acts'), icon: BookOpen, action: () => go('/court-info/legislation'), preview: 'legislation' },
            { id: 'acts-bank', label: tx('Судебные акты', 'Санадҳои судӣ', 'Judicial acts'), icon: Gavel, action: () => openServiceTab('acts'), preview: 'acts' },
            { id: 'doc-templates', label: tx('Образцы документов', 'Ҳуҷҷатҳои намунавӣ', 'Document templates'), icon: FileText, action: () => openServiceTab('docs'), preview: 'docs' },
          ],
        },
        {
          id: 'law-library',
          label: tx('Библиотека', 'Китобхона', 'Library'),
          links: [
            { id: 'library', label: tx('Правовая библиотека', 'Китобхонаи ҳуқуқӣ', 'Legal library'), icon: BookOpen, action: () => go('/library'), preview: 'library' },
            { id: 'heroes-law', label: tx('Герои Таджикистана', 'Қаҳрамонони Тоҷикистон', 'Heroes of Tajikistan'), icon: Sparkles, action: () => go('/heroes'), preview: 'heroes' },
            { id: 'faq', label: tx('Частые вопросы', 'Саволҳои маъмул', 'FAQ'), icon: HelpCircle, action: () => go('/faq'), preview: 'faq' },
          ],
        },
        {
          id: 'law-help',
          label: tx('Помощь', 'Кӯмак', 'Assistance'),
          links: [
            { id: 'coop-law', label: tx('Сотрудничество с судом', 'Ҳамкорӣ бо суд', 'Cooperation with the court'), icon: Handshake, action: () => openAppealCenter('cooperation') },
            { id: 'duty-law', label: tx('Калькулятор госпошлины', 'Ҳисобкунаки боҷи давлатӣ', 'State duty calculator'), icon: Calculator, action: () => openServiceTab('duties') },
            { id: 'training-law', label: tx('Учебный центр судей', 'Маркази таълимии судяҳо', 'Judicial training centre'), icon: Compass, action: () => go('/court-info/training') },
          ],
        },
      ],
    },
    {
      id: 'portal',
      label: tx('Портал', 'Портал', 'Portal'),
      hint: tx('Разделы и страницы сайта', 'Бахшҳо ва саҳифаҳо', 'Sections and pages'),
      icon: Compass,
      groups: [
        {
          id: 'portal-sections',
          label: tx('Разделы портала', 'Бахшҳои портал', 'Portal sections'),
          links: navLinks.map((item) => ({
            id: `portal-${item.key}`,
            label: t(item.nameKey),
            icon: portalIcons[item.key] || ChevronRight,
            action: () => visitTarget(item.href),
            active: activeSection === item.href,
          })),
        },
        {
          id: 'portal-pages',
          label: tx('Страницы', 'Саҳифаҳо', 'Pages'),
          links: [
            { id: 'news', label: tx('Новости и пресс-центр', 'Хабарҳо ва маркази матбуот', 'News and press centre'), icon: FileText, action: () => goAnchor('#news'), preview: 'news' },
            { id: 'vacancies', label: tx('Вакансии', 'Ҷойҳои корӣ', 'Vacancies'), icon: Briefcase, action: () => go('/vacancies'), preview: 'vacancies' },
            { id: 'about', label: tx('О суде', 'Дар бораи суд', 'About the court'), icon: Landmark, action: () => go('/about') },
            { id: 'sitemap', label: tx('Карта сайта', 'Харитаи сомона', 'Site map'), icon: Compass, action: () => go('/sitemap') },
            { id: 'admin', label: tx('Админ-панель', 'Панели идоракунӣ', 'Admin panel'), icon: Settings, action: () => go('/admin') },
          ],
        },
      ],
    },
  ];

  const activeNavCategory = openNavCategory
    ? navCategories.find((category) => category.id === openNavCategory) ?? null
    : null;

  // Extra (···) menu on the collegiums row: jump straight into one collegium.
  const collegiumMenuItems = [
    { code: 'COL-CIVIL', name: t('mission.civilName') },
    { code: 'COL-FAMILY', name: t('mission.familyName') },
    { code: 'COL-CRIMINAL', name: t('mission.criminalName') },
    { code: 'COL-ADMIN', name: t('mission.adminName') },
    { code: 'COL-MILITARY', name: t('mission.militaryName') },
  ];

  // The extra menu is fixed-positioned from its button: any scroll or resize
  // detaches it from the anchor, and a click outside closes just the menu
  // (the category panel itself stays sticky-open until its own triggers).
  useEffect(() => {
    if (!extraMenu) return;
    const close = () => setExtraMenu(null);
    const onPointerDown = (event: MouseEvent) => {
      if (!(event.target as Element).closest?.('[data-collegium-extra]')) close();
    };
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') close();
    };
    document.addEventListener('mousedown', onPointerDown);
    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('scroll', close, true);
    window.addEventListener('resize', close);
    return () => {
      document.removeEventListener('mousedown', onPointerDown);
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('scroll', close, true);
      window.removeEventListener('resize', close);
    };
  }, [extraMenu]);

  // The dropdown is width/height fit-content and floats under its own trigger,
  // clamped inside the viewport. It sits just below the header shell so it is
  // never clipped or covered; measure after every language change or resize,
  // and let ResizeObserver catch late font swaps or content growth.
  useIsomorphicLayoutEffect(() => {
    const panel = navPanelRef.current;
    if (!openNavCategory || !panel) return;
    const place = () => {
      const trigger = document.getElementById(`nav-tab-${openNavCategory}`);
      if (!trigger) return;
      const tr = trigger.getBoundingClientRect();
      const pr = panel.getBoundingClientRect();
      const shell = navShellRef.current?.getBoundingClientRect();
      const vw = window.innerWidth;
      const vh = window.innerHeight;
      const margin = 12;
      const panelW = Math.min(pr.width, vw - margin * 2);
      const centered = tr.left + tr.width / 2 - panelW / 2;
      const left = Math.max(margin, Math.min(centered, vw - panelW - margin));
      const top = Math.max(tr.bottom, shell?.bottom ?? tr.bottom) + 8;
      panel.style.left = `${Math.round(left)}px`;
      panel.style.top = `${Math.round(top)}px`;
      panel.style.maxHeight = `${Math.max(160, Math.round(vh - top - margin))}px`;
    };
    place();
    const observer =
      typeof ResizeObserver !== 'undefined' ? new ResizeObserver(place) : null;
    observer?.observe(panel);
    window.addEventListener('resize', place);
    return () => {
      observer?.disconnect();
      window.removeEventListener('resize', place);
    };
  }, [openNavCategory, language]);

  return (
    <header className="fixed top-0 left-0 right-0 z-50 pointer-events-none select-none">
      {/* Floating public navigation: one merged, lightly translucent shell
          wraps the identity row and the category rail, so the rail reads as
          part of the top navigation. Row one is a three-column grid —
          identity on the left, language/accessibility capsule in the centre,
          citizen actions on the right; row two is a compact centred category
          rail inside the same shell. The open category renders as a
          content-sized popover with its own surface. */}
      <div className="site-container px-3 pt-2 md:px-4 md:pt-3">
        <div
          ref={navShellRef}
          className="pointer-events-auto relative z-[60]"
          onBlur={(event) => {
            if (!event.currentTarget.contains(event.relatedTarget as Node | null)) {
              setOpenNavCategory(null);
            }
          }}
        >
        <div className="public-header-shell px-3 py-2 md:px-5 md:py-2.5">
          <div className="flex min-h-[56px] items-center justify-between gap-2 md:grid md:h-14 md:min-h-0 md:grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)] md:gap-2 lg:gap-3">
            {/* Left: identity — emblem, court name, republic */}
            <div className="flex min-w-0 items-center justify-self-start">
              <a
                href="/"
                aria-label={t('nav.title')}
                onClick={(e) => {
                  e.preventDefault();
                  closeMenus();
                  if (location.pathname !== '/') {
                    navigate('/');
                    return;
                  }
                  window.scrollTo({ top: 0, behavior: 'smooth' });
                }}
                className="group flex min-h-[44px] min-w-0 items-center gap-1.5 rounded-xl px-0.5 py-1 focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-theme-gold md:gap-2"
              >
                <div className="relative w-8 h-8 md:w-10 md:h-10 rounded-full p-0.5 border border-theme-border bg-theme-bg/80 shadow-md group-hover:scale-105 group-hover:border-theme-borderHover transition duration-300 flex items-center justify-center shrink-0">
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
                {/* Identity stays on one line: the court name never wraps, and
                    the republic line sits beside it on wide screens instead of
                    stacking into a second row. Only this text block carries
                    the surface fill; the emblem stays on the page field. */}
                <div className="nav-logo-text flex min-w-0 items-center gap-1.5 overflow-hidden">
                  <div className="min-w-0 truncate font-display text-xs font-semibold leading-none text-theme-text transition-colors group-hover:text-theme-textSec md:text-sm lg:text-base">
                    {t('nav.title')}
                  </div>
                  <span
                    aria-hidden="true"
                    className="hidden h-1 w-1 shrink-0 rounded-full bg-theme-gold xl:block"
                  />
                  <div className="u-meta hidden shrink-0 whitespace-nowrap leading-none xl:block">
                    {t('nav.subtitle')}
                  </div>
                </div>
              </a>
            </div>

            {/* Center: language and accessibility share one quiet bordered
                capsule, so the header reads as identity | settings | actions.
                Controls are 36px tall inside a 44px capsule. Below 380px the
                capsule moves into the mobile menu so the court name stays on
                one line. */}
            <div className="relative hidden h-11 shrink-0 items-center justify-self-center rounded-xl border border-theme-border bg-theme-bg/60 p-1 shadow-inner min-[380px]:flex">
                <span className="pointer-events-none hidden select-none pl-2 pr-1 text-theme-textMuted xl:inline">
                  <Globe2 size={12} />
                </span>
                {(['ru', 'tj', 'en'] as Language[]).map((l) => {
                  const isActive = language === l;
                  const label = l === 'ru' ? 'RU' : l === 'tj' ? 'TJ' : 'EN';
                  const name = l === 'ru' ? 'Русский' : l === 'tj' ? 'Тоҷикӣ' : 'English';
                  return (
                    <button
                      key={l}
                      type="button"
                      onClick={() => setLanguage(l)}
                      aria-pressed={isActive}
                      aria-label={`${label} — ${name}`}
                      title={name}
                      lang={l === 'tj' ? 'tg' : l}
                      className={`tap-target relative z-10 flex h-9 min-w-[32px] items-center justify-center rounded-lg px-2 font-mono text-[11px] font-semibold tracking-[0.08em] transition-colors lg:min-w-[34px] lg:px-2.5 ${
                        isActive
                          ? 'text-theme-onGold'
                          : 'text-theme-textMuted hover:text-theme-text'
                      }`}
                    >
                      {isActive && (
                        <motion.div
                          layoutId="activeLanguagePill"
                          className="absolute inset-0 -z-10 rounded-lg bg-theme-gold shadow-xs"
                          transition={
                            reduceMotion
                              ? { duration: 0 }
                              : { type: 'spring', stiffness: 420, damping: 32 }
                          }
                        />
                      )}
                      <span>{label}</span>
                    </button>
                  );
                })}

                <span
                  aria-hidden="true"
                  className="mx-1 hidden h-6 w-px bg-theme-border/60 sm:block"
                />

                {/* One accessibility control instead of three competing icons:
                    theme, high contrast and blind mode live inside. */}
                <div className="relative" ref={a11yRef}>
                  <button
                    type="button"
                    onClick={() => setA11yOpen((open) => !open)}
                    aria-expanded={a11yOpen}
                    aria-controls="a11y-popover"
                    aria-label={t('nav.a11yMenu')}
                    className={`tap-target hidden h-9 items-center justify-center gap-1.5 rounded-lg px-2.5 transition-colors sm:flex ${
                      a11yOpen
                        ? 'bg-theme-surface/70 text-theme-text'
                        : 'text-theme-textSec hover:bg-theme-surface/60 hover:text-theme-text'
                    }`}
                    title={t('nav.a11yMenu')}
                  >
                    <Eye size={14} aria-hidden="true" />
                    <span className="hidden font-mono text-[11px] tracking-[0.06em] lg:inline">
                      {t('nav.a11yMenu')}
                    </span>
                    <ChevronDown
                      size={12}
                      aria-hidden="true"
                      className={`hidden transition-transform lg:block ${a11yOpen ? 'rotate-180' : ''}`}
                    />
                  </button>

                  {a11yOpen && (
                    <div
                      id="a11y-popover"
                      role="group"
                      aria-label={t('nav.a11yMenu')}
                      className="absolute right-0 top-12 z-[70] w-64 content-card p-2"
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

            {/* Right: citizen actions and the mobile menu trigger */}
            <div className="relative flex shrink-0 items-center justify-self-end gap-1.5 xl:gap-2">
              {onOpenSearch && (
                <button
                  type="button"
                  onClick={() => {
                    closeMenus();
                    onOpenSearch();
                  }}
                  title={language === 'tj' ? 'Ҷустуҷӯ' : language === 'en' ? 'Search' : 'Поиск'}
                  aria-label={language === 'tj' ? 'Ҷустуҷӯ' : language === 'en' ? 'Search' : 'Поиск'}
                  className="btn-ghost tap-target hidden shrink-0 items-center justify-center px-2.5 text-xs font-mono sm:px-3 md:flex"
                >
                  <Search size={14} />
                  <span className="hidden xl:inline">{language === 'tj' ? 'Ҷустуҷӯ' : language === 'en' ? 'Search' : 'Поиск'}</span>
                </button>
              )}

              {(onOpenAppealCenter || onOpenSectionModal) && (
                <button
                  type="button"
                  onClick={() => {
                    closeMenus();
                    if (onOpenAppealCenter) onOpenAppealCenter('hub');
                    else onOpenSectionModal?.('appeals');
                  }}
                  title={tx('Обращение в суд', 'Муроҷиат ба суд', 'Appeal to Court')}
                  aria-label={tx('Обращение в суд', 'Муроҷиат ба суд', 'Appeal to Court')}
                  className="btn-primary tap-target hidden shrink-0 items-center justify-center text-xs md:inline-flex md:w-11 md:px-0 lg:w-auto lg:px-3 xl:px-4"
                >
                  <FileText size={13} aria-hidden="true" />
                  <span className="hidden whitespace-nowrap lg:inline">
                    {tx('Обращение в суд', 'Муроҷиат ба суд', 'Appeal to Court')}
                  </span>
                </button>
              )}

              {/* Direct E-Court Sign In CTA */}
              {onOpenESud && (
                <button
                  type="button"
                  onClick={() => {
                    closeMenus();
                    onOpenESud();
                  }}
                  title={language === 'tj' ? 'Воридшавӣ' : language === 'en' ? 'Sign In' : 'Войти'}
                  aria-label={language === 'tj' ? 'Воридшавӣ' : language === 'en' ? 'Sign In' : 'Войти'}
                  className="btn-secondary tap-target hidden shrink-0 text-xs md:inline-flex md:px-3 xl:px-4"
                >
                  <Lock size={12} aria-hidden="true" />
                  <span>
                    {language === 'tj' ? 'Воридшавӣ' : language === 'en' ? 'Sign In' : 'Войти'}
                  </span>
                </button>
              )}

              {/* Mobile Hamburger Button — stays above the overlay (z-40) so it is
                  always the visible close control when the menu is open. */}
              <div className="pointer-events-auto relative z-[60] md:hidden">
                <button
                  type="button"
                  onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
                  aria-label={mobileMenuOpen ? t('nav.close') : 'Menu'}
                  aria-expanded={mobileMenuOpen}
                  aria-controls="mobile-nav"
                  className="tap-target press-tactile flex h-11 w-11 items-center justify-center surface surface-chip text-theme-text transition-colors"
                >
                  {mobileMenuOpen ? <X size={18} /> : <Menu size={18} />}
                </button>
              </div>
            </div>
          </div>

          {/* Category rail — four surface-filled pills centred inside the
              merged header shell, under a hairline divider, so the rail and
              the row above it read as one navigation bar. */}
          <nav
            id="public-nav-menu"
            aria-label={tx('Разделы портала', 'Бахшҳои портал', 'Portal sections')}
            onMouseEnter={cancelNavClose}
            className="mx-auto mt-2 hidden w-fit max-w-full flex-wrap items-center justify-center gap-2.5 border-t border-theme-border/40 pt-2.5 md:flex lg:gap-4"
          >
            {navCategories.map((category) => {
              const Icon = category.icon;
              const open = openNavCategory === category.id;
              return (
                <button
                  key={category.id}
                  id={`nav-tab-${category.id}`}
                  type="button"
                  onClick={() => {
                    if (openNavCategory === category.id) {
                      if (navOpenModeRef.current === 'hover') {
                        // First click on a hover-opened tab pins it open.
                        navOpenModeRef.current = 'click';
                        return;
                      }
                      navOpenModeRef.current = null;
                      setOpenNavCategory(null);
                      return;
                    }
                    setNavPreview(null);
                    navOpenModeRef.current = 'click';
                    setOpenNavCategory(category.id);
                  }}
                  onMouseEnter={() => openNavOnHover(category.id)}
                  aria-expanded={open}
                  aria-haspopup="true"
                  aria-controls={`public-nav-panel-${category.id}`}
                  className="nav-category-button tap-target"
                >
                  <Icon size={18} aria-hidden="true" className="nav-category-icon" />
                  <span className="whitespace-nowrap">{category.label}</span>
                  <ChevronDown size={14} aria-hidden="true" className="nav-category-chevron" />
                </button>
              );
            })}
          </nav>
        </div>

        {/* Category links: a content-sized fixed popover anchored under its
            trigger. Width and height stay fit-content (never full-width), the
            links flow in a compact multi-column grid, and all actions remain
            available in the header strip. */}
        {activeNavCategory && (
          <div
            id={`public-nav-panel-${activeNavCategory.id}`}
            ref={navPanelRef}
            role="region"
            aria-label={activeNavCategory.label}
            onMouseEnter={cancelNavClose}
            className="surface-navigation fixed z-[70] w-fit max-w-[calc(100vw-24px)] overflow-y-auto overscroll-contain animate-in fade-in duration-150 !shadow-2xl motion-reduce:animate-none"
          >
            <div className="p-3">
              <div className="mb-3 flex flex-wrap items-center justify-between gap-x-4 gap-y-2">
                <div className="flex min-w-0 items-center gap-2.5">
                  <span className="grid h-8 w-8 shrink-0 place-items-center rounded-lg border border-theme-gold/30 bg-theme-gold/10 text-theme-goldText">
                    {React.createElement(activeNavCategory.icon, {
                      size: 16,
                      'aria-hidden': true,
                    })}
                  </span>
                  <div className="min-w-0">
                    <div className="font-display text-sm font-semibold leading-tight text-theme-text">
                      {activeNavCategory.label}
                    </div>
                    <p className="mt-0.5 text-[11px] leading-snug text-theme-textMuted">
                      {activeNavCategory.hint}
                    </p>
                  </div>
                </div>
                <div className="flex shrink-0 items-center gap-1.5">
                  <a
                    href="/admin"
                    className="flex min-h-[44px] items-center gap-1.5 rounded-xl border border-theme-border px-2.5 font-mono text-[11px] text-theme-textSec transition-colors duration-200 hover:border-theme-borderHover hover:bg-theme-surface/50 hover:text-theme-text focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-theme-gold"
                  >
                    <Settings size={13} aria-hidden="true" />
                    <span className="whitespace-nowrap">
                      {tx('Админ-панель', 'Панели идоракунӣ', 'Admin panel')}
                    </span>
                  </a>
                  <button
                    type="button"
                    onClick={openECourt}
                    className="flex min-h-[44px] items-center gap-1.5 rounded-xl border border-theme-gold/30 bg-theme-gold/10 px-2.5 font-mono text-[11px] font-semibold text-theme-goldText transition-colors duration-200 hover:border-theme-gold/50 hover:bg-theme-gold/15 focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-theme-gold"
                  >
                    <Lock size={13} aria-hidden="true" />
                    <span className="whitespace-nowrap">
                      {tx('Электронный суд', 'Суди электронӣ', 'E-Court')}
                    </span>
                  </button>
                </div>
              </div>

              <div className="grid grid-cols-[repeat(2,max-content)] gap-x-5 gap-y-3 lg:grid-cols-[repeat(3,max-content)] lg:gap-x-6">
                {activeNavCategory.groups.map((group, groupIndex) => {
                  const isPortal = activeNavCategory.id === 'portal';
                  const isPortalSections = isPortal && group.id === 'portal-sections';
                  const isPortalPages = isPortal && group.id === 'portal-pages';
                  const isTrailingTriple =
                    !isPortal && groupIndex === activeNavCategory.groups.length - 1;
                  const groupClass = isPortalSections
                    ? 'col-span-2 min-w-0'
                    : isPortalPages || isTrailingTriple
                      ? 'col-span-2 min-w-0 lg:col-span-1'
                      : 'min-w-0';
                  const listClass = isPortalSections
                    ? 'grid grid-cols-[repeat(2,max-content)] gap-x-4 gap-y-0.5'
                    : isPortalPages || isTrailingTriple
                      ? 'grid grid-cols-[repeat(2,max-content)] gap-x-4 gap-y-0.5 lg:flex lg:flex-col lg:gap-0.5'
                      : 'flex flex-col gap-0.5';
                  return (
                    <div key={group.id} className={groupClass}>
                      <div className="mb-1.5 flex items-center gap-2 px-2">
                        <span aria-hidden="true" className="h-1 w-1 rounded-full bg-theme-gold" />
                        <span className="font-mono text-2xs uppercase tracking-[0.14em] text-theme-textMuted">
                          {group.label}
                        </span>
                      </div>
                      <ul className={`m-0 list-none p-0 ${listClass}`}>
                        {group.links.map((link) => {
                          const LinkIcon = link.icon;
                          const previewActive = !!link.preview && navPreview?.id === link.id;
                          return (
                            <li
                              key={link.id}
                              className={link.id === 'collegiums' ? 'relative' : undefined}
                            >
                              <button
                                type="button"
                                onClick={link.action}
                                onMouseEnter={
                                  link.id === 'collegiums'
                                    ? (event) => openExtraMenu(event.currentTarget, true)
                                    : link.preview
                                      ? (event) => openNavPreviewFor(link, event.currentTarget)
                                      : undefined
                                }
                                onMouseLeave={
                                  link.id === 'collegiums'
                                    ? () => scheduleExtraMenuClose(180)
                                    : link.preview
                                      ? () => schedulePreviewClose(180)
                                      : undefined
                                }
                                onFocus={
                                  link.preview
                                    ? (event) => {
                                        if (event.currentTarget.matches(':focus-visible')) {
                                          openNavPreviewFor(link, event.currentTarget);
                                        }
                                      }
                                    : undefined
                                }
                                aria-haspopup={link.preview ? 'true' : undefined}
                                aria-expanded={link.preview ? (previewActive ? 'true' : 'false') : undefined}
                                aria-controls={link.preview ? `nav-preview-${link.id}` : undefined}
                                aria-current={link.active ? 'true' : undefined}
                                className={`group/link flex min-h-[44px] ${link.id === 'collegiums' ? 'w-full pr-12' : 'w-full'} items-center gap-2.5 rounded-xl border px-2 py-1 text-left text-xs transition-colors duration-200 focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-theme-gold ${
                                  link.active || previewActive
                                    ? 'border-theme-gold/30 bg-theme-gold/10 text-theme-goldText'
                                    : 'border-transparent text-theme-textSec hover:border-theme-border/70 hover:bg-theme-bg/40 hover:text-theme-text'
                                }`}
                              >
                                <span
                                  className={`grid h-7 w-7 shrink-0 place-items-center rounded-lg border transition-colors duration-200 ${
                                    link.active || previewActive
                                      ? 'border-theme-gold/30 bg-theme-gold/10 text-theme-goldText'
                                      : 'border-theme-border/60 bg-theme-surface/40 text-theme-textMuted group-hover/link:border-theme-gold/40 group-hover/link:text-theme-goldText'
                                  }`}
                                >
                                  <LinkIcon size={13} aria-hidden="true" />
                                </span>
                                <span className="truncate">{link.label}</span>
                                {link.preview && (
                                  <ChevronRight
                                    size={12}
                                    aria-hidden="true"
                                    className={`ml-auto shrink-0 transition-colors ${
                                      previewActive ? 'text-theme-goldText' : 'text-theme-textMuted'
                                    }`}
                                  />
                                )}
                              </button>
                              {link.id === 'collegiums' && (
                                <>
                                  <button
                                    type="button"
                                    data-collegium-extra=""
                                    aria-label={tx(
                                      'Дополнительное меню: Судебные коллегии',
                                      'Менюи иловагӣ: Коллегияҳои судӣ',
                                      'Additional menu: Judicial collegiums',
                                    )}
                                    aria-haspopup="menu"
                                    aria-expanded={!!extraMenu}
                                    onMouseEnter={(event) => openExtraMenu(event.currentTarget, true)}
                                    onMouseLeave={() => scheduleExtraMenuClose(180)}
                                    onClick={(event) => {
                                      // Touch/keyboard path: tap opens. On hover
                                      // devices the menu is already open by the
                                      // time of the click, so it must not toggle shut.
                                      if (!extraMenu) openExtraMenu(event.currentTarget, false);
                                    }}
                                    className={`absolute right-0 top-0 flex h-full w-11 items-center justify-end pr-[9px] transition-colors focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-theme-gold ${
                                      extraMenu
                                        ? 'text-theme-goldText'
                                        : 'text-theme-textMuted hover:text-theme-goldText'
                                    }`}
                                  >
                                    <ChevronRight size={12} aria-hidden="true" className="shrink-0" />
                                  </button>
                                  {extraMenu && (
                                    <div
                                      data-collegium-extra=""
                                      role="menu"
                                      aria-label={link.label}
                                      onMouseEnter={cancelExtraMenuClose}
                                      onMouseLeave={() => scheduleExtraMenuClose(180)}
                                      style={{ position: 'fixed', top: extraMenu.top, left: extraMenu.left }}
                                      className="content-card !p-0 fixed z-[80] w-[340px] max-w-[calc(100vw-24px)] overflow-y-auto overscroll-contain rounded-2xl shadow-2xl"
                                    >
                                      <div className="flex items-start gap-2.5 px-3.5 pb-2 pt-3">
                                        <span
                                          className="grid h-8 w-8 shrink-0 place-items-center rounded-lg border border-theme-gold/30 bg-theme-gold/10 text-theme-goldText"
                                          aria-hidden="true"
                                        >
                                          <Scale size={15} />
                                        </span>
                                        <div className="min-w-0 flex-1">
                                          <div className="truncate text-xs font-semibold leading-snug text-theme-text">
                                            {link.label}
                                          </div>
                                          <div className="mt-0.5 truncate font-mono text-2xs uppercase tracking-[0.12em] text-theme-textMuted">
                                            {tx('Судебная сеть', 'Шабакаи судҳо', 'Judicial network')}
                                          </div>
                                        </div>
                                        <span className="shrink-0 rounded-full border border-theme-border px-1.5 py-0.5 font-mono text-2xs text-theme-textMuted">
                                          {collegiumMenuItems.length}
                                        </span>
                                      </div>
                                      <ul className="m-0 list-none px-1.5 pb-1.5">
                                        {collegiumMenuItems.map((item) => (
                                          <li key={item.code}>
                                            <button
                                              type="button"
                                              role="menuitem"
                                              onClick={() => {
                                                setExtraMenu(null);
                                                go(`/court-info/collegiums?collegium=${item.code}`);
                                              }}
                                              className="group/preview flex min-h-[44px] w-full items-start gap-2 rounded-lg px-2 py-1.5 text-left transition-colors hover:bg-theme-bg/60 focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-theme-gold"
                                            >
                                              <span className="min-w-0 flex-1">
                                                <span className="block text-xs leading-snug text-theme-text group-hover/preview:text-theme-goldText">
                                                  {item.name}
                                                </span>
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
                                    </div>
                                  )}
                                </>
                              )}
                            </li>
                          );
                        })}
                      </ul>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        )}
        {activeNavCategory && navPreview && (
          <NavLinkPreview
            id={`nav-preview-${navPreview.id}`}
            kind={navPreview.kind}
            linkLabel={navPreview.label}
            previewRef={previewRef}
            subPreviewRef={previewSubRef}
            style={{
              position: 'fixed',
              top: navPreview.top,
              left: navPreview.left,
              width: navPreview.width,
              maxHeight: navPreview.maxHeight,
            }}
            onEnter={() => {
              cancelPreviewClose();
              cancelNavClose();
            }}
            onLeave={() => {
              // Leaving the preview (or the courts sub-panel) hides the
              // preview after a short grace period; the category menu itself
              // stays sticky until click / outside scroll.
              schedulePreviewClose(160);
            }}
            onGo={(path) => go(path)}
            onOpenTab={(tab) => openServiceTab(tab)}
            onGoAnchor={(href) => goAnchor(href)}
            onFooterAction={() => runPreviewFooter(navPreview.kind)}
          />
        )}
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
          <div className="space-y-2.5">
            {/* Mobile Language Switcher */}
            <div className="flex items-center justify-between p-2.5 surface surface-card">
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
                      aria-pressed={isActive}
                      className={`tap-target relative z-10 rounded-lg px-3 py-2 text-xs font-mono font-medium transition-colors ${
                        isActive
                          ? 'text-theme-onGold font-bold'
                          : 'text-theme-textMuted hover:text-theme-text'
                      }`}
                    >
                      {isActive && (
                        <motion.div
                          layoutId="activeMobileLanguagePill"
                          className="absolute inset-0 bg-theme-gold rounded-lg shadow-xs -z-10"
                          transition={
                            reduceMotion
                              ? { duration: 0 }
                              : { type: 'spring', stiffness: 420, damping: 32 }
                          }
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
            <div className="grid grid-cols-2 gap-1.5">
              <button
                type="button"
                onClick={() => revealToggle()}
                className="flex min-h-[44px] items-center justify-center gap-2 rounded-xl border border-theme-border bg-theme-surface/60 px-3 py-2 text-xs font-mono text-theme-textSec"
              >
                {isDark ? (
                  <Sun size={15} className="text-theme-goldText" aria-hidden="true" />
                ) : (
                  <Moon size={15} className="text-theme-textSec" aria-hidden="true" />
                )}
                <span>{isDark ? t('nav.themeLight') : t('nav.themeDark')}</span>
              </button>
              <button
                type="button"
                onClick={onToggleContrast}
                aria-pressed={isHighContrast}
                className={`flex min-h-[44px] items-center justify-center gap-2 rounded-xl border px-3 py-2 text-xs font-mono ${
                  isHighContrast
                    ? 'border-theme-gold bg-theme-gold/10 text-theme-goldText'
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

            {/* Mobile quick actions: the two citizen entry points. The AI
                assistant stays available as a secondary row below. */}
            <div className="grid grid-cols-2 gap-1.5">
              {onOpenSearch && (
                <button
                  type="button"
                  onClick={() => {
                    setMobileMenuOpen(false);
                    onOpenSearch();
                  }}
                  className="flex min-h-[44px] items-center justify-center gap-1.5 py-2.5 px-2 rounded-xl bg-theme-surface/60 border border-theme-border text-xs font-mono text-theme-textSec"
                >
                  <Search size={14} className="text-theme-textMuted" aria-hidden="true" />
                  <span>{tx('Поиск', 'Ҷустуҷӯ', 'Search')}</span>
                </button>
              )}
              {(onOpenAppealCenter || onOpenSectionModal) && (
                <button
                  type="button"
                  onClick={() => openAppealCenter('hub')}
                  className="flex min-h-[44px] items-center justify-center gap-1.5 py-2.5 px-1.5 rounded-xl bg-theme-gold/15 border border-theme-gold/40 text-xs font-mono text-theme-goldText font-bold"
                >
                  <FileText size={14} className="shrink-0" aria-hidden="true" />
                  <span className="truncate">{tx('Обращение в суд', 'Муроҷиат ба суд', 'Appeal to Court')}</span>
                </button>
              )}
            </div>
            {onOpenAiAssistant && (
              <button
                type="button"
                onClick={openAiAssistant}
                className="flex min-h-[44px] w-full items-center justify-center gap-2 rounded-xl border border-theme-border bg-theme-surface/60 px-3 text-xs font-mono text-theme-textSec"
              >
                <Sparkles size={14} className="text-theme-textMuted" aria-hidden="true" />
                <span>{tx('AI-помощник', 'Ёвари ҳуқуқӣ', 'AI assistant')}</span>
              </button>
            )}

            {/* The same four categories as the desktop popover, as accordions:
                one navigation source, so a link can never be missing on a phone. */}
            {navCategories.map((category) => {
              const Icon = category.icon;
              const open = openMobileCategory === category.id;
              return (
                <div key={category.id} className="rounded-2xl border border-theme-border bg-theme-surface/60">
                  <button
                    type="button"
                    onClick={() => setOpenMobileCategory(open ? null : category.id)}
                    aria-expanded={open}
                    aria-controls={`mobile-nav-${category.id}`}
                    className="flex min-h-[44px] w-full items-center justify-between gap-2 px-3 py-2 text-left"
                  >
                    <span className="flex min-w-0 items-center gap-2">
                      <Icon size={15} className="shrink-0 text-theme-textMuted" aria-hidden="true" />
                      <span className="min-w-0">
                        <span className="block text-xs font-mono font-bold uppercase tracking-wider text-theme-textSec">
                          {category.label}
                        </span>
                        <span className="mt-0.5 block truncate font-mono text-2xs text-theme-textMuted">
                          {category.hint}
                        </span>
                      </span>
                    </span>
                    <ChevronDown
                      size={15}
                      aria-hidden="true"
                      className={`shrink-0 text-theme-textMuted transition-transform duration-200 ${open ? 'rotate-180' : ''}`}
                    />
                  </button>
                  {open && (
                    <div id={`mobile-nav-${category.id}`} className="border-t border-theme-border/60 px-3 pb-3 pt-2">
                      {category.groups.map((group) => (
                        <div key={group.id} className="mb-2 last:mb-0">
                          <div className="px-2 pb-1 pt-1 font-mono text-2xs uppercase tracking-wider text-theme-textMuted">
                            {group.label}
                          </div>
                          <ul className="m-0 flex list-none flex-col gap-0.5 p-0">
                            {group.links.map((link) => {
                              const LinkIcon = link.icon;
                              return (
                                <li key={link.id}>
                                  <button
                                    type="button"
                                    onClick={link.action}
                                    className="flex min-h-[44px] w-full items-center gap-2 rounded-lg px-2 text-left text-xs text-theme-textSec transition-colors hover:bg-theme-bg/80 hover:text-theme-text"
                                  >
                                    <LinkIcon size={13} className="shrink-0 text-theme-textMuted" aria-hidden="true" />
                                    <span className="truncate">{link.label}</span>
                                  </button>
                                </li>
                              );
                            })}
                          </ul>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              );
            })}
          </div>

          <div className="mt-3 flex flex-col gap-2 border-t border-theme-border pt-3">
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
