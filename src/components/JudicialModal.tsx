import React, { useEffect, useRef, useState } from 'react';
import { lockBodyScroll } from '../lib/scrollLock';
import {
  X,
  FileText,
  Search,
  Building2,
  Users,
  Send,
  Calendar,
  Shield,
  Phone,
  MapPin,
  Mail,
  CheckCircle2,
  ExternalLink,
  Newspaper,
  FileDown,
  Clock,
  GraduationCap,
  Scale,
  BookOpen,
  Award,
  ArrowLeft,
  ArrowUpRight,
  ChevronDown,
  Megaphone,
  Briefcase,
  BarChart3,
  Library,
  Star,
  Gavel
} from 'lucide-react';
import {
  REGIONAL_COURTS,
  REGIONS,
  HEARINGS_SCHEDULE,
  LEGISLATIVE_ACTS,
} from '../data/sudTjData';
import { NEWS_REGIONS } from '../data/portalLinks';
import { courtSiteIdForCourt } from '../sites/registry';
import { SlidingNumber } from './animate-ui/primitives/texts/sliding-number';
import { useLanguage } from '../context/LanguageContext';
import { StateDutyCalculator } from './calculator/StateDutyCalculator';
import { SupremeCourtStructureHub } from './judicial-ecosystem/SupremeCourtStructureHub';
import { formatTjPhone, maskTjPhoneInput } from '../lib/phone';
import { CourtNodeData } from '../data/sudTjData';

export type ModalTab =
  | 'about'
  | 'leadership'
  | 'plenum'
  | 'structure'
  | 'collegiums'
  | 'presidium'
  | 'history'
  | 'training'
  | 'reception'
  | 'legislation'
  | 'acts'
  | 'courts'
  | 'hearings'
  | 'news'
  | 'announcements'
  | 'vacancies'
  | 'stats'
  | 'questionnaire'
  | 'journal'
  | 'docs'
  | 'esud'
  | 'appeals'
  | 'duties'
  | 'contacts';

interface JudicialModalProps {
  isOpen: boolean;
  activeTab: ModalTab;
  courtContext?: CourtNodeData | null;
  displayMode?: 'modal' | 'page';
  initialOpenedCollegium?: string | null;
  onClose: () => void;
  onSelectTab: (tab: ModalTab) => void;
}

export const JudicialModal: React.FC<JudicialModalProps> = ({
  isOpen,
  activeTab,
  courtContext,
  displayMode = 'modal',
  initialOpenedCollegium,
  onClose,
  onSelectTab,
}) => {
  const { language, t } = useLanguage();
  const loadingText = language === 'en' ? 'Loading…' : language === 'tj' ? 'Боргирӣ…' : 'Загрузка…';
  const emptyNewsText = language === 'en' ? '{emptyNewsText}' : language === 'tj' ? 'Хабарҳо нест' : 'Новостей нет';
  const emptyAnnouncementsText = language === 'en' ? '{emptyAnnouncementsText}' : language === 'tj' ? 'Эълонҳо нест' : 'Объявлений нет';
  const [searchQuery, setSearchQuery] = useState(courtContext?.shortNameRu || '');
  const [selectedCollegium, setSelectedCollegium] = useState<string>('all');
  const COLLEGIUMS = [
    { name: t('mission.civilName'), desc: t('mission.civilDesc'), code: 'COL-CIVIL', chair: 'Ҳаким Р.А.' },
    { name: t('mission.familyName'), desc: t('mission.familyDesc'), code: 'COL-FAMILY', chair: 'Ҳаким Р.А.' },
    { name: t('mission.criminalName'), desc: t('mission.criminalDesc'), code: 'COL-CRIMINAL', chair: 'Ҳафиззода Т.Ҷ.' },
    { name: t('mission.adminName'), desc: t('mission.adminDesc'), code: 'COL-ADMIN', chair: 'Ҳафиззода Т.Ҷ.' },
    { name: t('mission.militaryName'), desc: t('mission.militaryDesc'), code: 'COL-MILITARY', chair: 'Раҷабзода Ҳ.Н.' },
  ];
  // Collegiums tab navigation: null = overview with collegium names only;
  // a code = inside that collegium, showing its people. A deep link lands
  // directly inside via initialOpenedCollegium (?collegium=COL-CIVIL).
  const [openedCollegium, setOpenedCollegium] = useState<string | null>(() =>
    initialOpenedCollegium && COLLEGIUMS.some((c) => c.code === initialOpenedCollegium)
      ? initialOpenedCollegium
      : null,
  );
  const [expandedPerson, setExpandedPerson] = useState<string | null>(null);
  const prevTabRef = useRef(activeTab);
  useEffect(() => {
    if (prevTabRef.current !== activeTab) {
      prevTabRef.current = activeTab;
      setOpenedCollegium(null);
    }
  }, [activeTab]);
  // Deep link while already on the page (extra-menu navigation changes only
  // the query string, so the mount-time initializer does not rerun).
  useEffect(() => {
    if (
      initialOpenedCollegium &&
      COLLEGIUMS.some((c) => c.code === initialOpenedCollegium)
    ) {
      setOpenedCollegium(initialOpenedCollegium);
    }
  }, [initialOpenedCollegium]);
  useEffect(() => {
    setExpandedPerson(null);
  }, [openedCollegium]);
  const initialsForPerson = (name: string) =>
    name
      .trim()
      .split(/\s+/)
      .slice(0, 2)
      .map((part) => (part.replace(/[^A-Za-zА-Яа-яЁёҲҳҶҷҒғҚқЎў]/g, '')[0] || ''))
      .join('')
      .toUpperCase();
  // Collegium compositions as supplied by the court (names in Tajik, as on
  // the official roster). The chair of the civil collegium is the same person
  // as the family collegium chair; the military chair is the Deputy Chairman
  // of the Supreme Court who heads that collegium.
  type CollegiumPerson = { name: string; role: 'chair' | 'deputy' | 'judge'; note?: string; bio?: string };
  const COLLEGIUM_PEOPLE: Record<string, CollegiumPerson[]> = {
    'COL-CIVIL': [
      { name: 'Ҳаким Рухшона Аскар', role: 'chair' },
      { name: 'Аланазарзода Шароф', role: 'judge' },
      { name: 'Курбониён Сафаралӣ Алихон', role: 'judge' },
      { name: 'Солеҳзода Зарина Тағойназар', role: 'judge' },
      { name: 'Бобозода Матин Давлат', role: 'judge' },
      { name: 'Азизӣ Ҷалолиддин Азизхоҷа', role: 'judge' },
      { name: 'Саидзода Марзия Файзалӣ', role: 'judge' },
      { name: 'Шухратзода Улуғбек', role: 'judge' },
      { name: 'Мирзозода Мавлудахон Зайнӣ', role: 'judge' },
    ],
    'COL-FAMILY': [
      { name: 'Ҳаким Рухшона Аскар', role: 'chair' },
      { name: 'Шарифзода Иноятулло Шарифҷон', role: 'judge' },
      { name: 'Қамарзода Рошуддин', role: 'judge' },
      {
        name: 'Холиқмуродзода Далер Абдуғаффор',
        role: 'judge',
        note: 'Судя, раиси Кумитаи иттифоқи касаба ва котиби Пленум',
      },
      { name: 'Амонзода Намози Шариф', role: 'judge' },
      { name: 'Шерзода Ҷурабек Сангинмурод', role: 'judge' },
    ],
    'COL-CRIMINAL': [
      { name: 'Ҳафиззода Тимур Ҷамшед', role: 'chair' },
      { name: 'Раҳимзода Хисрав Абдураҳмон', role: 'judge' },
      { name: 'Ёқубзода Абдураҳмон Холдор', role: 'judge' },
      { name: 'Баротзода Ҳусейн Наҷот', role: 'judge' },
      { name: 'Раҳмонзода Маҳмад Шариф', role: 'judge' },
      { name: 'Бобоҷонзода Аъзамҷон Абдуазиз', role: 'judge' },
      { name: 'Шукурзод Назрулло', role: 'judge' },
      { name: 'Назарзода Даврон Қувват', role: 'judge' },
    ],
    'COL-ADMIN': [
      { name: 'Ҳафиззода Тимур Ҷамшед', role: 'chair' },
      { name: 'Давлатзода Исмоил Раҳим', role: 'judge' },
      { name: 'Иброҳимзода Шамсиддин Саймудин', role: 'judge' },
    ],
    'COL-MILITARY': [
      { name: 'Раҷабзода Ҳотам Назар', role: 'chair' },
      { name: 'Ализода Наби Искандар', role: 'deputy' },
      { name: 'Давлатзода Хусрав Лутфулло', role: 'judge' },
      { name: 'Комилзода Илҳом Сайдаҳмад', role: 'judge' },
      { name: 'Усмонзода Тоҷиддин', role: 'judge' },
      { name: 'Маҳмадзода Хуршед Бобохон', role: 'judge' },
      { name: 'Бекзода Абдураҳим Абдулло', role: 'judge' },
      { name: 'Мирзозода Манучер Ҳасан', role: 'judge' },
    ],
  };
  const collegiumRoleLabel = (role: CollegiumPerson['role']) =>
    role === 'chair'
      ? language === 'tj'
        ? 'Раиси коллегия'
        : language === 'en'
          ? 'Chairman of the collegium'
          : 'Председатель коллегии'
      : role === 'deputy'
        ? language === 'tj'
          ? 'Муовини раиси коллегия'
          : language === 'en'
            ? 'Deputy chairman of the collegium'
            : 'Заместитель председателя коллегии'
        : language === 'tj'
          ? 'Судя'
          : language === 'en'
            ? 'Judge'
            : 'Судья';
  const [selectedRegion, setSelectedRegion] = useState<string>('all');
  const [appealSubmitted, setAppealSubmitted] = useState(false);
  const [appealId, setAppealId] = useState<number | null>(null);
  const [appealError, setAppealError] = useState<string | null>(null);
  const [appealSending, setAppealSending] = useState(false);

  // Real submission: POST /api/appeals. Success shows ONLY after 201 + server id.
  const submitAppeal = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setAppealError(null);
    const fd = new FormData(e.currentTarget);
    const fullName = String(fd.get('fullName') || '').trim();
    const phone = String(fd.get('phone') || '').trim();
    const message = String(fd.get('message') || '').trim();
    setAppealSending(true);
    try {
      const res = await fetch('/api/appeals', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ fullName, phone, message }),
      });
      const data = await res.json().catch(() => null);
      if (!res.ok) {
        throw new Error(
          res.status === 429
            ? t('appeals.rateLimited')
            : (data && data.error) || t('appeals.submitError')
        );
      }
      setAppealId(Number(data.id));
      setAppealSubmitted(true);
    } catch (err: any) {
      setAppealError(err?.message || t('appeals.submitError'));
    } finally {
      setAppealSending(false);
    }
  };
  const [downloadedDocId, setDownloadedDocId] = useState<number | null>(null);
  const [news, setNews] = useState<any[]>([]);
  const [acts, setActs] = useState<any[]>([]);
  const [announcements, setAnnouncements] = useState<any[]>([]);
  const [vacancies, setVacancies] = useState<any[]>([]);
  const [journal, setJournal] = useState<any[]>([]);
  const [stats, setStats] = useState<any | null>(null);
  const [loadingNews, setLoadingNews] = useState(false);
  const [loadingActs, setLoadingActs] = useState(false);
  const [loadingExtra, setLoadingExtra] = useState(false);
  const [questionnaireSent, setQuestionnaireSent] = useState(false);
  const [questionnaireForm, setQuestionnaireForm] = useState({ name: '', phone: '', topic: '', rating: 5, message: '' });
  const [newsRegion, setNewsRegion] = useState('all');
  const [apiCourts, setApiCourts] = useState<any[]>([]);
  const [apiHearings, setApiHearings] = useState<any[]>([]);

  const hostOf = (url?: string | null) => {
    try { return url ? new URL(url).hostname : ''; } catch { return ''; }
  };
  const fmtDbDate = (iso?: string | null) => {
    const m = /^(\d{4})-(\d{2})-(\d{2})/.exec(iso || '');
    return m ? `${m[3]}.${m[2]}.${m[1]}` : (iso || '');
  };
  // Live API rows mapped to the static shapes (admin edits appear instantly)
  const liveCourts = apiCourts.map((c: any) => ({
    id: 'db' + c.id,
    domain: hostOf(c.website),
    url: c.website,
    regionId: c.region,
    nameRu: c.name_ru, nameTj: c.name_tj, nameEn: c.name_en,
    shortNameRu: c.short_name_ru || c.name_ru, shortNameTj: c.short_name_tj || c.name_tj, shortNameEn: c.short_name_en || c.name_en,
    type: c.type, addressRu: c.address_ru, phone: c.phone, email: c.email, status: 'online',
  }));
  const liveHearings = apiHearings.map((h: any) => ({
    id: 'h' + h.id,
    courtRu: h.court_ru, courtTj: h.court_tj, courtEn: h.court_en,
    judgeRu: h.judge_ru || '', judgeTj: h.judge_tj || '',
    date: fmtDbDate(h.hearing_date), time: h.hearing_time || '',
    categoryRu: h.category_ru, categoryTj: h.category_tj, categoryEn: h.category_en,
    partiesRu: h.parties_ru, partiesTj: h.parties_tj, partiesEn: h.parties_en,
    room: h.room || '',
  }));
  const courtsSource = (liveCourts.length > 0 ? liveCourts : REGIONAL_COURTS) as any[];
  const hearingsSource = (liveHearings.length > 0 ? liveHearings : HEARINGS_SCHEDULE) as any[];

  // Close on Escape key
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && isOpen) {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  // Lock body scroll when the modal overlay is open (counted lock:
  // overlapping overlays release in any order without leaving the page stuck
  // unscrollable). In page mode the component is inline page content (the
  // /court-info/:tab routes), not an overlay — locking the body there made
  // those pages impossible to scroll.
  useEffect(() => {
    if (!isOpen || displayMode === 'page') return;
    return lockBodyScroll();
  }, [isOpen, displayMode]);

  useEffect(() => {
    if (isOpen && activeTab === 'news') {
      setLoadingNews(true);
      fetch(`/api/news?region=${newsRegion}`).then(r => r.json()).then(d => { setNews(d); setLoadingNews(false); }).catch(() => setLoadingNews(false));
    }
    if (isOpen && (activeTab === 'acts' || activeTab === 'docs') && acts.length === 0) {
      setLoadingActs(true);
      fetch('/api/judicial_acts').then(r => r.json()).then(d => { setActs(d); setLoadingActs(false); }).catch(() => setLoadingActs(false));
    }
    if (isOpen && activeTab === 'announcements' && announcements.length === 0) {
      setLoadingExtra(true);
      fetch('/api/announcements').then(r => r.json()).then(d => { setAnnouncements(d); setLoadingExtra(false); }).catch(() => setLoadingExtra(false));
    }
    if (isOpen && activeTab === 'vacancies' && vacancies.length === 0) {
      setLoadingExtra(true);
      fetch('/api/vacancies').then(r => r.json()).then(d => { setVacancies(d); setLoadingExtra(false); }).catch(() => setLoadingExtra(false));
    }
    if (isOpen && activeTab === 'journal' && journal.length === 0) {
      setLoadingExtra(true);
      fetch('/api/journal').then(r => r.json()).then(d => { setJournal(d); setLoadingExtra(false); }).catch(() => setLoadingExtra(false));
    }
    if (isOpen && activeTab === 'stats' && !stats) {
      setLoadingExtra(true);
      fetch('/api/stats').then(r => r.json()).then(d => { setStats(d); setLoadingExtra(false); }).catch(() => setLoadingExtra(false));
    }
    if (isOpen && activeTab === 'courts' && apiCourts.length === 0) {
      fetch('/api/courts').then(r => r.json()).then(d => { if (Array.isArray(d) && d.length > 0) setApiCourts(d); }).catch(() => undefined);
    }
    if (isOpen && activeTab === 'hearings' && apiHearings.length === 0) {
      fetch('/api/hearings').then(r => r.json()).then(d => { if (Array.isArray(d) && d.length > 0) setApiHearings(d); }).catch(() => undefined);
    }
  }, [isOpen, activeTab, newsRegion, acts.length, announcements.length, vacancies.length, journal.length, stats]);

  const pickTitle = (item: any) => language === 'en' ? (item.title_en || item.title_ru) : language === 'tj' ? (item.title_tj || item.title_ru) : item.title_ru;
  const pickExcerpt = (item: any) => language === 'en' ? (item.excerpt_en || item.excerpt_ru) : language === 'tj' ? (item.excerpt_tj || item.excerpt_ru) : item.excerpt_ru;

  const submitQuestionnaire = () => {
    if (questionnaireForm.name.trim().length < 2) return;
    fetch('/api/questionnaire', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(questionnaireForm),
    }).then(r => { if (r.ok) setQuestionnaireSent(true); }).catch(() => undefined);
  };

  const handleSimulateDownload = (docId: number) => {
    setDownloadedDocId(docId);
    setTimeout(() => setDownloadedDocId(null), 3000);
  };

  const standaloneTabs = ['plenum', 'structure', 'collegiums', 'presidium', 'history', 'training', 'legislation', 'reception'];
  const standaloneTitle: Partial<Record<ModalTab, { ru: string; tj: string; en: string }>> = {
    plenum: { ru: 'Пленум Верховного суда', tj: 'Пленуми Суди Олӣ', en: 'Supreme Court Plenum' },
    structure: { ru: 'Структура Верховного суда', tj: 'Сохтори Суди Олӣ', en: 'Supreme Court structure' },
    collegiums: { ru: 'Судебные коллегии', tj: 'Коллегияҳои судӣ', en: 'Judicial collegiums' },
    presidium: { ru: 'Президиум Верховного суда', tj: 'Раёсати Суди Олӣ', en: 'Supreme Court Presidium' },
    history: { ru: 'История Верховного суда', tj: 'Таърихи Суди Олӣ', en: 'History of the Supreme Court' },
    training: { ru: 'Учебный центр судей', tj: 'Маркази таълимии судяҳо', en: 'Judicial Training Center' },
    legislation: { ru: 'Законодательные акты', tj: 'Санадҳои қонунгузорӣ', en: 'Legislation' },
    reception: { ru: 'Приём граждан', tj: 'Қабули шаҳрвандон', en: 'Citizen reception' },
  };

  if (!isOpen) return null;

  // Filter Judicial Acts
  const filteredActs = acts.filter((act) => {
    const matchesCol = selectedCollegium === 'all' || act.category === selectedCollegium;
    const title = language === 'en' ? (act.title_en || act.title_ru) : language === 'tj' ? act.title_tj : act.title_ru;
    const matchesSearch =
      searchQuery.trim() === '' ||
      title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      String(act.id).includes(searchQuery);
    return matchesCol && matchesSearch;
  });

  // Filter Regional Courts
  const filteredCourts = courtsSource.filter((court) => {
    const matchesRegion = selectedRegion === 'all' || court.regionId === selectedRegion;
    const name = language === 'en' ? (court.nameEn || court.nameRu) : language === 'tj' ? court.nameTj : court.nameRu;
    const matchesSearch =
      searchQuery.trim() === '' ||
      name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      court.domain.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesRegion && matchesSearch;
  });

  // Filter Hearings
  const filteredHearings = hearingsSource.filter((h) => {
    const court = language === 'en' ? (h.courtEn || h.courtRu) : language === 'tj' ? h.courtTj : h.courtRu;
    const cat = language === 'en' ? (h.categoryEn || h.categoryRu) : language === 'tj' ? h.categoryTj : h.categoryRu;
    const parties = language === 'en' ? (h.partiesEn || h.partiesRu) : language === 'tj' ? h.partiesTj : h.partiesRu;
    const matchesSearch =
      searchQuery.trim() === '' ||
      court.toLowerCase().includes(searchQuery.toLowerCase()) ||
      cat.toLowerCase().includes(searchQuery.toLowerCase()) ||
      parties.toLowerCase().includes(searchQuery.toLowerCase()) ||
      h.id.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesSearch;
  });

  return (
    <div
      role={displayMode === 'modal' ? 'dialog' : undefined}
      aria-modal={displayMode === 'modal' ? 'true' : undefined}
      aria-labelledby="modal-title"
      className={displayMode === 'page'
        ? 'relative z-10 w-full transition-opacity duration-300'
        : 'fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6 md:p-10 transition-opacity duration-300 pointer-events-auto'}
      onClick={displayMode === 'modal' ? onClose : undefined}
    >
      {/* The backdrop is a separate layer: it darkens only the site behind the
          dialog. The panel below keeps its Liquid Glass rim/shadow but no longer
          samples the dark overlay through its own translucent background. */}
      {displayMode === 'modal' && <div className="absolute inset-0 bg-black/70 backdrop-blur-md" aria-hidden="true" />}
      <div
        className={`judicial-modal relative z-10 w-full flex flex-col surface surface-premium overflow-hidden text-theme-text ${displayMode === 'page' ? 'min-h-[70vh]' : 'max-w-5xl max-h-[92vh]'}`}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header Bar */}
        <div className="shrink-0 flex items-center justify-between gap-3 px-6 py-4 border-b border-theme-border bg-theme-surface">
          <div className="flex flex-1 items-center justify-center gap-3 text-center">
            <div className="w-2.5 h-2.5 rounded-full bg-theme-gold shrink-0" />
            <div className="min-w-0 text-center">
              <div className="flex flex-wrap items-center justify-center gap-2 text-center">
                <span className="font-mono text-2xs text-theme-textMuted uppercase tracking-widest block text-center">
                  {language === 'en' ? 'SUD.TJ SYSTEM' : language === 'tj' ? 'Низоми иттилоотии sud.tj' : 'Информационная система sud.tj'}
                </span>
                {courtContext && (
                  <span className="font-mono text-2xs text-amber-400 font-bold px-2 py-0.2 rounded bg-amber-500/10 border border-amber-400/30 uppercase break-words text-center">
                    {courtContext.nameRu}
                  </span>
                )}
              </div>
              <h2 id="modal-title" className="w-full text-center font-mono text-sm sm:text-base font-medium tracking-tight text-theme-text break-words">
                {displayMode === 'page'
                  ? (language === 'en' ? standaloneTitle[activeTab]?.en : language === 'tj' ? standaloneTitle[activeTab]?.tj : standaloneTitle[activeTab]?.ru)
                  : <>{t('contacts.title1')} {t('contacts.title2')}</>}
              </h2>
            </div>
          </div>
          {displayMode === 'modal' && (
            <button
              type="button"
              onClick={onClose}
              aria-label={t('nav.close')}
              className="p-1.5 min-w-[44px] min-h-[44px] inline-flex items-center justify-center rounded-lg text-theme-textMuted hover:text-theme-text hover:bg-theme-surface transition-colors duration-200 focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-theme-gold"
            >
              <X size={18} />
            </button>
          )}
        </div>

        {/* Horizontal Navigation Tab Bar */}
        <div className="shrink-0 flex flex-wrap items-center justify-center gap-1 sm:gap-1.5 px-6 py-2.5 border-b border-theme-border/60 text-xs font-mono text-center">
          {[ 
            { id: 'about', labelRu: 'О суде', labelTj: 'Маълумот', labelEn: 'About Court' },
            { id: 'leadership', labelRu: 'Руководство', labelTj: 'Роҳбарият', labelEn: 'Leadership' },
            { id: 'plenum', labelRu: 'Пленум', labelTj: 'Пленум', labelEn: 'Plenum' },
            { id: 'structure', labelRu: 'Структура', labelTj: 'Сохтор', labelEn: 'Structure' },
            { id: 'collegiums', labelRu: 'Коллегии', labelTj: 'Коллегияҳо', labelEn: 'Collegiums' },
            { id: 'presidium', labelRu: 'Президиум', labelTj: 'Раёсат', labelEn: 'Presidium' },
            { id: 'history', labelRu: 'История', labelTj: 'Таърих', labelEn: 'History' },
            { id: 'training', labelRu: 'Учебный центр', labelTj: 'Маркази таълимӣ', labelEn: 'Training' },
            { id: 'reception', labelRu: 'Приём граждан', labelTj: 'Қабули шаҳрвандон', labelEn: 'Reception' },
            { id: 'legislation', labelRu: 'Законодательство', labelTj: 'Санадҳои қонунгузорӣ', labelEn: 'Legislation' },
            { id: 'courts', labelRu: 'Суды РТ', labelTj: 'Судҳои ҷумҳурӣ', labelEn: 'Court Network' },
            { id: 'hearings', labelRu: 'Заседания', labelTj: 'Рӯйхати парвандаҳо', labelEn: 'Hearings' },
            { id: 'acts', labelRu: 'Судебные акты', labelTj: 'Санадҳо', labelEn: 'Judicial Acts' },
            { id: 'duties', labelRu: 'Госпошлина', labelTj: 'Боҷи давлатӣ', labelEn: 'State Duty' },
            { id: 'news', labelRu: 'Пресс-центр', labelTj: 'Матбуот', labelEn: 'Press Center' },
            { id: 'announcements', labelRu: 'Объявления', labelTj: 'Эълонҳо', labelEn: 'Announcements' },
            { id: 'vacancies', labelRu: 'Вакансии', labelTj: 'Ҷойҳои корӣ', labelEn: 'Vacancies' },
            { id: 'stats', labelRu: 'Статистика', labelTj: 'Омор', labelEn: 'Statistics' },
            { id: 'journal', labelRu: 'Журнал', labelTj: 'Нашрия', labelEn: 'Journal' },
            { id: 'questionnaire', labelRu: 'Анкета', labelTj: 'Саволнома', labelEn: 'Survey' },
            { id: 'docs', labelRu: 'Бланки', labelTj: 'Ҳуҷҷатҳои намунавӣ', labelEn: 'Templates' },
            { id: 'esud', labelRu: 'Электронный суд', labelTj: 'Суди электронӣ', labelEn: 'E-Court' },
            { id: 'appeals', labelRu: 'Обращения', labelTj: 'Муроҷиат', labelEn: 'Appeals' },
            { id: 'contacts', labelRu: 'Контакты', labelTj: 'Тамос', labelEn: 'Contacts' },
          ].filter((tab) => displayMode === 'modal' || standaloneTabs.includes(tab.id)).map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => onSelectTab(tab.id as ModalTab)}
              className={`${displayMode === 'page' ? 'min-h-11 px-3 py-2' : 'px-3 py-1.5'} rounded-lg whitespace-nowrap transition-colors ${
                activeTab === tab.id
                  ? 'bg-theme-gold text-black font-bold shadow-sm'
                  : 'text-theme-textSec hover:text-theme-text hover:bg-theme-surface'
              }`}
            >
              {language === 'en' ? tab.labelEn : language === 'tj' ? tab.labelTj : tab.labelRu}
            </button>
          ))}
        </div>

        {/* Modal Content Body */}
        <div className="flex-1 overflow-y-auto p-6 space-y-6 text-sm text-theme-textSec font-sans leading-relaxed scrollbar-thin">
          
          {/* TAB: Duties */}
          {activeTab === 'duties' && (
            <div className="space-y-4">
              <StateDutyCalculator language={language} />
            </div>
          )}
          
          {/* TAB 1: About */}
          {activeTab === 'about' && (
            <div className="space-y-6">
              <div className="border-l-2 border-theme-gold pl-4 py-1">
                <span className="font-mono text-xs text-theme-goldText tracking-widest uppercase">
                  {language === 'en' ? 'Constitutional Status' : language === 'tj' ? 'Мақоми конститутсионӣ' : 'Конституционный статус'}
                </span>
                <h3 className="text-xl font-medium text-theme-text tracking-tight mt-1">
                  {t('mission.title1')} {t('mission.title2')}
                </h3>
              </div>

              <p className="text-theme-text leading-relaxed">
                {t('hero.description')}
              </p>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4 pt-2">
                <div className="p-4 rounded-xl surface-nest border shadow-xs">
                  <div className="flex items-center gap-2 mb-2 text-theme-text font-mono text-xs uppercase tracking-wider">
                    <Building2 size={16} className="text-theme-gold" />
                    <span>{language === 'en' ? 'Plenum & Presidium' : language === 'tj' ? 'Пленум ва Раёсат' : 'Пленум & Президиум'}</span>
                  </div>
                  <p className="text-xs text-theme-textSec">
                    {language === 'en'
                      ? 'Unification of judicial practice, binding interpretations of the law, and supervisory review.'
                      : language === 'tj'
                      ? 'Ҷамъбасти амалияи судӣ, додани тавзеҳот ва баррасии қарорҳо бо тартиби назоратӣ.'
                      : 'Обобщение практики, руководящие разъяснения по применению законов и пересмотр судебных решений.'}
                  </p>
                </div>

                <div className="p-4 rounded-xl surface-nest border shadow-xs">
                  <div className="flex items-center gap-2 mb-2 text-theme-text font-mono text-xs uppercase tracking-wider">
                    <Users size={16} className="text-cyan-400" />
                    <span>{language === 'en' ? '5 Collegiums' : language === 'tj' ? '5 Коллегия' : '5 Коллегий'}</span>
                  </div>
                  <p className="text-xs text-theme-textSec">
                    {language === 'en'
                      ? 'Civil, family, criminal, administrative, and military collegiums.'
                      : language === 'tj'
                      ? 'Коллегияҳои маданӣ, оилавӣ, ҷиноятӣ, маъмурӣ ва Коллегияи ҳарбӣ.'
                      : 'Коллегии по гражданским, семейным, уголовным, административным делам и Военная коллегия.'}
                  </p>
                </div>

                <div className="p-4 rounded-xl surface-nest border shadow-xs">
                  <div className="flex items-center gap-2 mb-2 text-theme-text font-mono text-xs uppercase tracking-wider">
                    <Shield size={16} className="text-emerald-400" />
                    <span>{language === 'en' ? 'Judicial Training Center' : language === 'tj' ? 'Маркази таълимии судяҳо' : 'Учебный центр судей'}</span>
                  </div>
                  <p className="text-xs text-theme-textSec">
                    {language === 'en'
                      ? 'Professional development and training for judges and court administrative personnel.'
                      : language === 'tj'
                      ? 'Баланд бардоштани тахассуси судяҳо ва кормандони дастгоҳи судҳои Ҷумҳурии Тоҷикистон.'
                      : 'Повышение квалификации судей и работников аппаратов судов Республики Таджикистан.'}
                  </p>
                </div>
              </div>
            </div>
          )}

          {/* TAB: Leadership */}
          {activeTab === 'leadership' && (
            <div className="space-y-6">
              <div className="border-l-2 border-theme-gold pl-4 py-1 flex items-center justify-between">
                <div>
                  <span className="font-mono text-xs text-theme-goldText tracking-widest uppercase">
                    {language === 'en' ? 'Judicial Leadership' : language === 'tj' ? 'Ҳайати роҳбарикунанда' : 'Руководство Верховного суда'}
                  </span>
                  <h3 className="text-xl font-medium text-theme-text tracking-tight mt-1">
                    {language === 'en' ? 'Leadership of the Supreme Court' : language === 'tj' ? 'Роҳбарияти Суди Олӣ' : 'Руководство Верховного суда'}
                  </h3>
                </div>
                <a
                  href="/leadership"
                  className="btn-secondary text-xs px-3 py-1.5 hidden sm:inline-flex items-center gap-1.5"
                >
                  <span>{language === 'tj' ? 'Саҳифаи пурра' : language === 'en' ? 'Full Page' : 'Полная страница'}</span>
                  <ExternalLink size={12} />
                </a>
              </div>

              <div className="space-y-3">
                {[
                  {
                    nameTj: 'Мирзозода Рустам Пираҳмад',
                    nameRu: 'Мирзозода Рустам Пирахмад',
                    nameEn: 'Mirzozoda Rustam Pirahmad',
                    roleTj: 'Раиси Суди Олӣ',
                    roleRu: 'Председатель Верховного суда',
                    roleEn: 'Chief Justice of the Supreme Court',
                    avatar: 'https://images.unsplash.com/photo-1560250097-0b93528c311a?auto=format&fit=crop&q=80&w=256',
                    initials: 'МР',
                    isChief: true,
                  },
                  {
                    nameTj: 'Лутфуллозода Шавкат',
                    nameRu: 'Лутфуллозода Шавкат',
                    nameEn: 'Lutfullozoda Shavkat',
                    roleTj: 'Муовини якуми Раис',
                    roleRu: 'Первый заместитель Председателя',
                    roleEn: 'First Deputy Chief Justice',
                    avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&q=80&w=256',
                    initials: 'ЛШ',
                    isChief: false,
                  },
                  {
                    nameTj: 'Тағозода Абдуқаҳҳор Саидмурод',
                    nameRu: 'Тагозода Абдукаххор Саидмурод',
                    nameEn: 'Tagozoda Abdukahhor Saidmurod',
                    roleTj: 'Муовини Раис',
                    roleRu: 'Заместитель Председателя',
                    roleEn: 'Deputy Chief Justice',
                    avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&q=80&w=256',
                    initials: 'ТА',
                    isChief: false,
                  },
                  {
                    nameTj: 'Раҷабзода Ҳотам Назар',
                    nameRu: 'Раджабзода Хотам Назар',
                    nameEn: 'Rajabzoda Hotam Nazar',
                    roleTj: 'Муовини Раис - Раиси коллегияи ҳарбӣ',
                    roleRu: 'Заместитель Председателя - Председатель военной коллегии',
                    roleEn: 'Deputy Chief Justice - Chairman of the Military Collegium',
                    avatar: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&q=80&w=256',
                    initials: 'РҲ',
                    isChief: false,
                  },
                ].map((person, idx) => (
                  <div
                    key={idx}
                    className={`p-4 rounded-2xl border transition-all flex items-center gap-4 ${
                      person.isChief
                        ? 'bg-theme-surface border-theme-gold/40 shadow-sm'
                        : 'bg-theme-surface/70 border-theme-border hover:border-theme-gold/30'
                    }`}
                  >
                    <div className="w-16 h-20 sm:w-20 sm:h-24 rounded-xl bg-gradient-to-br from-slate-800 to-slate-900 border border-theme-border/80 shrink-0 flex items-center justify-center font-serif font-bold text-theme-gold text-lg">
                      {person.initials}
                    </div>
                    <div className="min-w-0 flex-1">
                      <h4 className="font-serif font-bold text-sm sm:text-base text-theme-text mb-1">
                        {language === 'en' ? person.nameEn : language === 'tj' ? person.nameTj : person.nameRu}
                      </h4>
                      <p className="font-mono text-xs text-theme-goldText font-medium">
                        {language === 'en' ? person.roleEn : language === 'tj' ? person.roleTj : person.roleRu}
                      </p>
                    </div>
                  </div>
                ))}
              </div>

              <div className="p-3 surface surface-chip flex items-center gap-2 text-xs text-theme-textSec">
                <FileText size={14} className="text-rose-400 shrink-0" />
                <span className="font-mono text-2xs text-theme-text">
                  Қонуни конститутсионии Ҷумҳурии Тоҷикистон «Дар бораи судҳои Ҷумҳурии Тоҷикистон» аз 26 июли соли 2014, № 1084 (90 Кб PDF)
                </span>
              </div>
            </div>
          )}

          {/* TAB: Plenum */}
          {activeTab === 'plenum' && (
            <div className="space-y-6">
              <div className="border-l-2 border-theme-gold pl-4 py-1">
                <span className="font-mono text-xs text-theme-goldText tracking-widest uppercase">
                  {language === 'en' ? 'Highest Judicial Forum' : language === 'tj' ? 'Мақоми олии дастурии судӣ' : 'Высший руководящий орган'}
                </span>
                <h3 className="text-xl font-medium text-theme-text tracking-tight mt-1">
                  {language === 'en' ? 'Plenum of the Supreme Court' : language === 'tj' ? 'Пленуми Суди Олии Ҷумҳурии Тоҷикистон' : 'Пленум Верховного суда Республики Таджикистан'}
                </h3>
              </div>
              <p className="text-theme-text leading-relaxed">
                {language === 'en'
                  ? 'The Plenum of the Supreme Court functions as part of all judges of the Supreme Court and considers matters of legal interpretation, ensuring uniform application of the law across all judicial instances of the Republic of Tajikistan.'
                  : language === 'tj'
                  ? 'Пленуми Суди Олии Ҷумҳурии Тоҷикистон дар ҳайати ҳамаи судяҳои Суди Олӣ амал намуда, масъалаҳои муҳими татбиқи якхелаи қонунҳоро дар амалияи судӣ баррасӣ менамояд ва қарорҳои дастурӣ қабул мекунад.'
                  : 'Пленум Верховного суда действует в составе всех судей Верховного суда и рассматривает материалы обобщения судебной практики, давая руководящие разъяснения по единообразному применению законодательства.'}
              </p>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="p-4 rounded-2xl surface-nest border">
                  <div className="flex items-center gap-2 mb-2 text-theme-goldText font-bold text-sm">
                    <Scale size={16} />
                    <span>{language === 'tj' ? 'Ваколатҳои асосии Пленум' : language === 'en' ? 'Plenum Authorities' : 'Полномочия Пленума'}</span>
                  </div>
                  <ul className="space-y-2 text-xs text-theme-textSec">
                    <li className="flex items-start gap-1.5">• <span>{language === 'tj' ? 'Қабули қарорҳои тавзеҳотӣ оид ба татбиқи қонунгузорӣ' : language === 'en' ? 'Adoption of binding interpretations on legislation' : 'Принятие разъясняющих постановлений по законам'}</span></li>
                    <li className="flex items-start gap-1.5">• <span>{language === 'tj' ? 'Ҷамъбасти амалияи судии ҳамаи зинаҳои судӣ' : language === 'en' ? 'Generalization of judicial practice across instances' : 'Обобщение судебной практики всех инстанций'}</span></li>
                    <li className="flex items-start gap-1.5">• <span>{language === 'tj' ? 'Тасдиқи ҳайати коллегияҳои судии Суди Олӣ' : language === 'en' ? 'Approval of Judicial Collegiums structure' : 'Утверждение составов судебных коллегий'}</span></li>
                  </ul>
                </div>

                <div className="p-4 rounded-2xl surface-nest border">
                  <div className="flex items-center gap-2 mb-2 text-cyan-400 font-bold text-sm">
                    <BookOpen size={16} />
                    <span>{language === 'tj' ? 'Қарорҳои дастурии охирин' : language === 'en' ? 'Recent Directives' : 'Постановления'}</span>
                  </div>
                  <div className="space-y-2 text-xs">
                    {[
                      { num: '№ 1-2026', date: '02.2026', tj: 'Оид ба мурофиаи рақамӣ', ru: 'О цифровом судопроизводстве', en: 'On digital court proceedings' },
                      { num: '№ 4-2025', date: '12.2025', tj: 'Оид ба баҳсҳои молумулкӣ', ru: 'О спорах о собственности', en: 'On property disputes' },
                    ].map((d) => (
                      <div key={d.num} className="p-2 surface surface-chip flex items-center justify-between gap-2">
                        <span className="font-mono text-theme-text">
                          {d.num} // {language === 'tj' ? d.tj : language === 'en' ? d.en : d.ru}
                        </span>
                        <span className="font-mono text-2xs text-theme-goldText shrink-0">{d.date}</span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              <div className="p-4 rounded-2xl surface-nest border">
                <div className="flex items-center gap-2 mb-2 text-theme-goldText font-bold text-sm">
                  <Users size={16} />
                  <span>{language === 'tj' ? 'Ҳайати Пленум' : language === 'en' ? 'Plenum Composition' : 'Состав Пленума'}</span>
                </div>
                <p className="text-xs text-theme-textSec leading-relaxed">
                  {language === 'tj'
                    ? 'Пленум дар ҳайати ҳамаи судяҳои Суди Олӣ амал мекунад. Маҷлисҳои Пленумро Раиси Суди Олӣ, дар набудани ӯ — муовини якуми Раис мебарад.'
                    : language === 'en'
                    ? 'The Plenum consists of all judges of the Supreme Court. Its sessions are chaired by the Chief Justice, or by the First Deputy Chief Justice in his absence.'
                    : 'В состав Пленума входят все судьи Верховного суда. Заседания Пленума проводит Председатель Верховного суда, а в его отсутствие — первый заместитель Председателя.'}
                </p>
              </div>
            </div>
          )}

          {/* TAB: Structure */}
          {activeTab === 'structure' && (
            <div className="space-y-6">
              <SupremeCourtStructureHub
                onOpenLeadershipModal={() => onSelectTab('leadership')}
                onOpenPlenumModal={() => onSelectTab('plenum')}
                onOpenReceptionModal={() => onSelectTab('reception')}
                onOpenCollegiumsModal={() => onSelectTab('collegiums')}
              />

              {/* Exact Hierarchical Official Blueprint Reference */}
              <div className="p-4 sm:p-6 surface surface-card space-y-6">
                <div className="flex items-center justify-between border-b border-theme-border pb-3">
                  <span className="font-mono text-xs text-theme-goldText uppercase tracking-widest font-bold">
                    [ СХЕМАИ ИЕРАРХИЯИ ДАСТГОҲ ВА ҲАЙАТҲО // BLUEPRINT ]
                  </span>
                  <span className="font-mono text-2xs text-theme-textMuted uppercase">
                    СУДИ ОЛИИ ҶУМҲУРИИ ТОҶИКИСТОН
                  </span>
                </div>

                {/* Level 1: Chief Justice */}
                <div className="flex justify-center">
                  <button
                    type="button"
                    onClick={() => onSelectTab('leadership')}
                    className="px-6 py-2.5 rounded-2xl bg-theme-gold text-black font-serif font-bold text-sm uppercase tracking-wider shadow-md hover:brightness-110 transition-all text-center"
                  >
                    РАИСИ СУДИ ОЛӢ
                  </button>
                </div>

                {/* Level 2: Top Deputies & Central Organs */}
                <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2 text-center text-xs">
                                      <div className="p-2.5 surface surface-chip font-mono font-medium">МУОВИНИ ЯКУМИ РАИС</div>
                                      <div className="p-2.5 surface surface-chip font-mono font-medium">МУОВИНИ РАИС</div>
                                      <div className="p-2.5 surface surface-chip font-mono font-medium">МУОВИНИ РАИС – РАИСИ КОЛЛЕГИЯИ ҲАРБӢ</div>
                  <button
                    type="button"
                    onClick={() => onSelectTab('plenum')}
                    className="p-2.5 surface surface-chip border-theme-gold/40 text-theme-gold font-mono font-bold hover:bg-theme-gold/15 transition-colors"
                  >
                    ПЛЕНУМИ СУДИ ОЛӢ
                  </button>
                  <button
                    type="button"
                    onClick={() => onSelectTab('presidium')}
                    className="p-2.5 surface surface-chip border-theme-gold/40 text-theme-gold font-mono font-bold hover:bg-theme-gold/15 transition-colors"
                  >
                    РАЁСАТИ СУДИ ОЛӢ
                  </button>
                  <button
                    type="button"
                    onClick={() => onSelectTab('training')}
                    className="p-2.5 surface surface-chip border-cyan-500/40 text-cyan-400 font-mono font-medium hover:bg-cyan-500/15 transition-colors"
                  >
                    МАРКАЗИ ТАЪЛИМИИ СУДЯҲО
                  </button>
                </div>

                {/* Level 3: 5 Judicial Collegiums */}
                <div className="pt-2 border-t border-theme-border/60">
                  <span className="font-mono text-2xs text-theme-goldText uppercase tracking-widest block mb-2 text-center">ҲАЙАТҲОИ СУДИИ СУДИ ОЛӢ</span>
                  <div className="grid grid-cols-1 sm:grid-cols-3 lg:grid-cols-5 gap-2 text-center text-xs">
                    <button
                      type="button"
                      onClick={() => onSelectTab('collegiums')}
                      className="p-2 rounded-xl surface-nest border font-mono text-2xs hover:border-theme-gold transition-colors"
                    >
                      КОЛЛЕГИЯИ СУДӢ ОИД БА ПАРВАНДАҲОИ ҶИНОЯТӢ
                    </button>
                    <button
                      type="button"
                      onClick={() => onSelectTab('collegiums')}
                      className="p-2 rounded-xl surface-nest border font-mono text-2xs hover:border-theme-gold transition-colors"
                    >
                      КОЛЛЕГИЯИ СУДӢ ОИД БА ҲУҚУҚВАЙРОНКУНИИ МАЪМУРӢ
                    </button>
                    <button
                      type="button"
                      onClick={() => onSelectTab('collegiums')}
                      className="p-2 rounded-xl surface-nest border font-mono text-2xs hover:border-theme-gold transition-colors"
                    >
                      КОЛЛЕГИЯИ СУДӢ ОИД БА ПАРВАНДАҲОИ МАДАНӢ
                    </button>
                    <button
                      type="button"
                      onClick={() => onSelectTab('collegiums')}
                      className="p-2 rounded-xl surface-nest border font-mono text-2xs hover:border-theme-gold transition-colors"
                    >
                      КОЛЛЕГИЯИ СУДӢ ОИД БА ПАРВАНДАҲОИ ОИЛАВӢ
                    </button>
                    <button
                      type="button"
                      onClick={() => onSelectTab('collegiums')}
                      className="p-2 rounded-xl surface-nest border font-mono text-2xs hover:border-theme-gold transition-colors"
                    >
                      КОЛЛЕГИЯИ ҲАРБӢ
                    </button>
                  </div>
                </div>

                {/* Level 4: Apparatus Head & Directorates */}
                <div className="pt-2 border-t border-theme-border/60">
                  <div className="flex justify-center mb-3">
                    <div className="px-5 py-1.5 rounded-xl surface-nest border font-mono text-xs font-bold uppercase text-theme-text">
                      РОҲБАРИ ДАСТГОҲ
                    </div>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2 text-xs">
                    <div className="p-2 rounded-xl surface-nest border font-mono text-2xs">Раёсати ташкили кори судҳо</div>
                    <div className="p-2 rounded-xl surface-nest border font-mono text-2xs">Раёсати баррасии муроҷиатҳо</div>
                    <div className="p-2 rounded-xl surface-nest border font-mono text-2xs">Раёсати кадрҳо ва корҳои махсус</div>
                    <div className="p-2 rounded-xl surface-nest border font-mono text-2xs">Раёсати коргузорӣ ва назорат</div>
                    <div className="p-2 rounded-xl surface-nest border font-mono text-2xs">Раёсати омор ва ҷамъбасти амалияи судӣ</div>
                    <div className="p-2 rounded-xl surface-nest border font-mono text-2xs">Раёсати марҳилаҳои якум, кассатсионӣ ва назоратӣ</div>
                    <div className="p-2 rounded-xl surface-nest border font-mono text-2xs">Раёсати банақшагирӣ, муҳосибот ва таъминот</div>
                    <div className="p-2 rounded-xl surface-nest border font-mono text-2xs">Раёсати муносибатҳои байналмилалӣ ва меъёрӣ</div>
                  </div>
                </div>

                {/* Level 5: Collegium Secretariats */}
                <div className="pt-2 border-t border-theme-border/60">
                  <span className="font-mono text-2xs text-theme-textMuted uppercase tracking-widest block mb-2 text-center">КОТИБОТҲОИ КОЛЛЕГИЯҲО</span>
                  <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2 text-center text-2xs font-mono text-theme-textMuted">
                    <div className="p-1.5 rounded-lg bg-theme-bg/40 border border-theme-border/40">Котиботи Раиси Суди Олӣ</div>
                    <div className="p-1.5 rounded-lg bg-theme-bg/40 border border-theme-border/40">Котиботи коллегияи ҷиноятӣ</div>
                    <div className="p-1.5 rounded-lg bg-theme-bg/40 border border-theme-border/40">Котиботи коллегияи маъмурӣ</div>
                    <div className="p-1.5 rounded-lg bg-theme-bg/40 border border-theme-border/40">Котиботи коллегияи маданӣ</div>
                    <div className="p-1.5 rounded-lg bg-theme-bg/40 border border-theme-border/40">Котиботи коллегияи оилавӣ</div>
                    <div className="p-1.5 rounded-lg bg-theme-bg/40 border border-theme-border/40">Котиботи коллегияи ҳарбӣ</div>
                  </div>
                </div>

              </div>
            </div>
          )}

          {/* TAB: Collegiums — overview shows collegium names only; clicking
              a name enters that collegium and shows its people. */}
          {activeTab === 'collegiums' && (
            <div className="space-y-6">
              <div className="border-l-2 border-theme-gold pl-4 py-1">
                <span className="font-mono text-xs text-theme-goldText tracking-widest uppercase">
                  {language === 'en' ? 'Specialized Benches' : language === 'tj' ? 'Ҳайатҳои тахассусии судӣ' : 'Специализированные коллегии'}
                </span>
                <h3 className="text-xl font-medium text-theme-text tracking-tight mt-1">
                  {language === 'en' ? 'Judicial Collegiums of the Supreme Court' : language === 'tj' ? 'Коллегияҳои Суди Олии Ҷумҳурии Тоҷикистон' : 'Судебные коллегии Верховного суда Республики Таджикистан'}
                </h3>
              </div>

              {openedCollegium ? (
                (() => {
                  const col = COLLEGIUMS.find((c) => c.code === openedCollegium);
                  const people = col ? COLLEGIUM_PEOPLE[col.code] || [] : [];
                  const chair = people.find((p) => p.role === 'chair');
                  const rest = people.filter((p) => p.role !== 'chair');
                  if (!col) return null;
                  const personDetails = (person: CollegiumPerson) => (
                    <div className="mt-4 border-t border-theme-border/50 pt-3 text-left">
                      <p className="mb-2 font-mono text-2xs uppercase tracking-widest text-theme-goldText">
                        {language === 'tj' ? 'Тарҷумаи ҳол' : language === 'en' ? 'Biography' : 'Биография'}
                      </p>
                      {person.bio ? (
                        <p className="text-sm leading-relaxed text-theme-textSec">{person.bio}</p>
                      ) : (
                        <>
                          <dl className="space-y-1.5 text-sm">
                            <div className="flex items-baseline justify-between gap-3">
                              <dt className="text-theme-textMuted">
                                {language === 'tj' ? 'Нақш' : language === 'en' ? 'Role' : 'Роль'}
                              </dt>
                              <dd className="text-right font-medium text-theme-text">
                                {collegiumRoleLabel(person.role)}
                              </dd>
                            </div>
                            <div className="flex items-baseline justify-between gap-3">
                              <dt className="text-theme-textMuted">
                                {language === 'tj' ? 'Коллегия' : language === 'en' ? 'Collegium' : 'Коллегия'}
                              </dt>
                              <dd className="text-right font-medium text-theme-text">{col.name}</dd>
                            </div>
                          </dl>
                          <p className="mt-2 text-sm leading-relaxed text-theme-textSec">{col.desc}</p>
                        </>
                      )}
                    </div>
                  );
                  return (
                    <div className="space-y-5">
                      <button
                        type="button"
                        onClick={() => setOpenedCollegium(null)}
                        className="inline-flex min-h-[44px] items-center gap-2 rounded-lg px-2 font-mono text-xs uppercase tracking-wider text-theme-goldText transition-colors hover:text-theme-text focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-theme-gold"
                      >
                        <ArrowLeft size={14} aria-hidden="true" />
                        {language === 'tj'
                          ? 'Ҳамаи коллегияҳо'
                          : language === 'en'
                            ? 'All collegiums'
                            : 'Все коллегии'}
                      </button>

                      <div>
                        <span className="font-mono text-2xs text-theme-goldText">{col.code}</span>
                        <h4 className="mt-1 font-serif text-xl font-bold leading-snug text-theme-text sm:text-2xl">
                          {col.name}
                        </h4>
                        <p className="mt-2 max-w-2xl text-sm leading-relaxed text-theme-textSec">{col.desc}</p>
                      </div>

                      {chair && (
                        <div className="rounded-2xl border border-theme-gold/40 bg-theme-surface p-5">
                          <button
                            type="button"
                            onClick={() =>
                              setExpandedPerson((current) =>
                                current === chair.name ? null : chair.name,
                              )
                            }
                            aria-expanded={expandedPerson === chair.name}
                            className="flex w-full items-center gap-5 text-left focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-theme-gold"
                          >
                            <div className="flex h-32 w-24 shrink-0 items-center justify-center rounded-xl border border-theme-border bg-gradient-to-br from-slate-800 to-slate-900 font-serif text-3xl font-bold text-theme-gold">
                              {initialsForPerson(chair.name)}
                            </div>
                            <div className="min-w-0 flex-1">
                              <h5 className="font-serif text-xl font-bold leading-snug text-theme-text sm:text-2xl">
                                {chair.name}
                              </h5>
                              <p className="mt-1 font-mono text-sm font-medium text-theme-goldText">
                                {collegiumRoleLabel(chair.role)}
                              </p>
                            </div>
                            <ChevronDown
                              size={20}
                              aria-hidden="true"
                              className={`shrink-0 text-theme-goldText transition-transform duration-300 ${
                                expandedPerson === chair.name ? 'rotate-180' : ''
                              }`}
                            />
                          </button>
                          {expandedPerson === chair.name && personDetails(chair)}
                        </div>
                      )}

                      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                        {rest.map((person) => (
                          <div key={person.name} className="surface-nest rounded-2xl border p-4">
                            <button
                              type="button"
                              onClick={() =>
                                setExpandedPerson((current) =>
                                  current === person.name ? null : person.name,
                                )
                              }
                              aria-expanded={expandedPerson === person.name}
                              className="flex w-full items-center gap-4 text-left focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-theme-gold"
                            >
                              <div className="flex h-24 w-20 shrink-0 items-center justify-center rounded-xl border border-theme-border bg-gradient-to-br from-slate-800 to-slate-900 font-serif text-2xl font-bold text-theme-gold sm:h-28 sm:w-24 sm:text-3xl">
                                {initialsForPerson(person.name)}
                              </div>
                              <div className="min-w-0 flex-1">
                                <h5 className="font-serif text-base font-bold leading-snug text-theme-text sm:text-lg">
                                  {person.name}
                                </h5>
                                <p className="mt-0.5 font-mono text-xs text-theme-goldText">
                                  {collegiumRoleLabel(person.role)}
                                </p>
                                {person.note && (
                                  <p className="mt-0.5 text-[11px] leading-snug text-theme-textMuted">
                                    {person.note}
                                  </p>
                                )}
                              </div>
                              <ChevronDown
                                size={18}
                                aria-hidden="true"
                                className={`shrink-0 text-theme-goldText transition-transform duration-300 ${
                                  expandedPerson === person.name ? 'rotate-180' : ''
                                }`}
                              />
                            </button>
                            {expandedPerson === person.name && personDetails(person)}
                          </div>
                        ))}
                      </div>
                    </div>
                  );
                })()
              ) : (
                <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                  {COLLEGIUMS.map((col) => (
                    <button
                      key={col.code}
                      type="button"
                      onClick={() => setOpenedCollegium(col.code)}
                      aria-label={col.name}
                      className="surface-nest flex min-h-[88px] w-full items-center justify-center rounded-2xl border p-6 text-center transition-colors hover:border-theme-gold/40 focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-theme-gold"
                    >
                      <span className="font-serif text-lg font-bold leading-snug text-theme-text sm:text-xl">
                        {col.name}
                      </span>
                    </button>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* TAB: Presidium */}
          {activeTab === 'presidium' && (
            <div className="space-y-6">
              <div className="border-l-2 border-theme-gold pl-4 py-1">
                <span className="font-mono text-xs text-theme-goldText tracking-widest uppercase">
                  {language === 'en' ? 'Supervisory & Executive Board' : language === 'tj' ? 'Мақоми назоратӣ ва роҳбарӣ' : 'Президиум'}
                </span>
                <h3 className="text-xl font-medium text-theme-text tracking-tight mt-1">
                  {language === 'en' ? 'Presidium of the Supreme Court' : language === 'tj' ? 'Раёсати Суди Олӣ' : 'Президиум Верховного суда'}
                </h3>
              </div>

              {/* Powers and working procedure — promised by the section intro. */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="p-4 rounded-2xl surface-nest border">
                  <div className="flex items-center gap-2 mb-2 text-theme-goldText font-bold text-sm">
                    <Shield size={16} />
                    <span>{language === 'tj' ? 'Ваколатҳои Раёсат' : language === 'en' ? 'Presidium Powers' : 'Полномочия Президиума'}</span>
                  </div>
                  <ul className="space-y-2 text-xs text-theme-textSec">
                    {(language === 'tj'
                      ? [
                          'Баррасии парвандаҳои судӣ бо тартиби назоратӣ ва санҷиши қарорҳои эътибор пайдокардаи судҳои поёнӣ.',
                          'Ҷамъбасти амалияи судӣ ва омода намудани мавод барои Пленум.',
                          'Баррасии масъалаҳои ташкилии фаъолияти коллегияҳои судӣ ва дастгоҳ.',
                          'Амалӣ намудани ваколатҳои дигари пешбининамудаи Қонуни конститутсионии «Дар бораи судҳои Ҷумҳурии Тоҷикистон».',
                        ]
                      : language === 'en'
                      ? [
                          'Supervisory review of court cases and verification of final decisions of lower courts.',
                          'Generalisation of judicial practice and preparation of materials for the Plenum.',
                          'Consideration of organisational matters of the judicial collegiums and apparatus.',
                          'Exercise of other powers provided by the Constitutional Law “On Courts of the Republic of Tajikistan”.',
                        ]
                      : [
                          'Рассмотрение судебных дел в порядке надзора и проверка вступивших в силу решений нижестоящих судов.',
                          'Обобщение судебной практики и подготовка материалов для Пленума.',
                          'Рассмотрение организационных вопросов деятельности судебных коллегий и аппарата.',
                          'Реализация иных полномочий, предусмотренных Конституционным законом «О судах Республики Таджикистан».',
                        ]
                    ).map((item) => (
                      <li key={item} className="flex items-start gap-1.5">• <span>{item}</span></li>
                    ))}
                  </ul>
                </div>

                <div className="p-4 rounded-2xl surface-nest border">
                  <div className="flex items-center gap-2 mb-2 text-theme-digital font-bold text-sm">
                    <Gavel size={16} />
                    <span>{language === 'tj' ? 'Тартиби кор' : language === 'en' ? 'Working Procedure' : 'Порядок работы'}</span>
                  </div>
                  <ul className="space-y-2 text-xs text-theme-textSec">
                    {(language === 'tj'
                      ? [
                          'Маҷлисҳои Раёсат ҳангоми зарурат даъват карда мешаванд ва дар ҳолати иштироки аксарияти аъзо ваколатдор мебошанд.',
                          'Қарорҳо бо овоздиҳии кушод ва аксарияти овозҳои аъзоёни ҳозир қабул ва бо қарорҳо расмӣ карда мешаванд.',
                          'Раиси Раёсат маҷлисҳоро даъват мекунад ва рафти баррасии масъалаҳоро роҳбарӣ менамояд.',
                        ]
                      : language === 'en'
                      ? [
                          'Presidium sessions are convened as needed and are valid when a majority of members are present.',
                          'Decisions are adopted by an open vote of the majority of members present and are issued as resolutions.',
                          'The Chairman of the Presidium convenes the sessions and directs the consideration of matters.',
                        ]
                      : [
                          'Заседания Президиума созываются по мере необходимости и считаются правомочными при наличии большинства членов.',
                          'Решения принимаются открытым голосованием большинством голосов присутствующих членов и оформляются постановлениями.',
                          'Заседания Президиума созывает и ведёт Председатель Президиума.',
                        ]
                    ).map((item) => (
                      <li key={item} className="flex items-start gap-1.5">• <span>{item}</span></li>
                    ))}
                  </ul>
                </div>
              </div>

              {/* Exact Presidium Members from Image */}
              <div className="space-y-4">
                {(() => {
                  const members: Array<{ tj: string; ru?: string; en?: string; initials: string; chief: boolean }> = [
                    { tj: 'Мирзозода Рустам Пираҳмад', ru: 'Мирзозода Рустам Пирахмад', en: 'Mirzozoda Rustam Pirahmad', initials: 'МР', chief: true },
                    { tj: 'Лутфуллозода Шавкат', ru: 'Лутфуллозода Шавкат', en: 'Lutfullozoda Shavkat', initials: 'ЛШ', chief: false },
                    { tj: 'Тағозода Абдуқаҳҳор Саидмурод', ru: 'Тагозода Абдукаххор Саидмурод', en: 'Tagozoda Abdukahhor Saidmurod', initials: 'ТА', chief: false },
                    { tj: 'Раҷабзода Ҳотам Назар', ru: 'Раджабзода Хотам Назар', en: 'Rajabzoda Hotam Nazar', initials: 'РҲ', chief: false },
                    { tj: 'Солеҳзода Зарина Тағойназар', initials: 'СЗ', chief: false },
                    { tj: 'Ҳафиззода Тимур Ҷамшед', initials: 'ҲТ', chief: false },
                    { tj: 'Шарифзода Иноятулло Шарифҷон', initials: 'ШИ', chief: false },
                  ];
                  const nameOf = (m: typeof members[number]) =>
                    language === 'tj' ? m.tj : language === 'en' ? (m.en || m.tj) : (m.ru || m.tj);
                  const chairman = members[0];
                  return (
                    <>
                      {/* Presidium Chairman */}
                      <div className="p-4 rounded-2xl bg-theme-surface border border-theme-gold/40 flex items-center gap-4">
                        <div className="w-16 h-20 rounded-xl bg-gradient-to-br from-slate-800 to-slate-900 border border-theme-border shrink-0 flex items-center justify-center font-serif font-bold text-theme-gold text-xl">
                          {chairman.initials}
                        </div>
                        <div>
                          <h4 className="font-serif font-bold text-sm sm:text-base text-theme-text">{nameOf(chairman)}</h4>
                          <p className="font-mono text-xs text-theme-goldText font-medium">
                            {language === 'tj' ? 'Раиси Раёсат' : language === 'en' ? 'Chairman of the Presidium' : 'Председатель Президиума'}
                          </p>
                        </div>
                      </div>

                      {/* Presidium Members Grid */}
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        {members.slice(1).map((m) => (
                          <div key={m.tj} className="p-3 rounded-2xl surface-nest border flex items-center gap-3">
                            <div className="w-12 h-16 rounded-xl bg-gradient-to-br from-slate-800 to-slate-900 border border-theme-border shrink-0 flex items-center justify-center font-serif font-bold text-theme-gold text-base">
                              {m.initials}
                            </div>
                            <div>
                              <h5 className="font-serif font-bold text-xs text-theme-text">{nameOf(m)}</h5>
                              <p className="font-mono text-2xs text-theme-goldText">
                                {language === 'tj' ? 'Аъзои Раёсат' : language === 'en' ? 'Member of the Presidium' : 'Член Президиума'}
                              </p>
                            </div>
                          </div>
                        ))}
                      </div>
                    </>
                  );
                })()}
              </div>
            </div>
          )}

          {/* TAB: History */}
          {activeTab === 'history' && (
            <div className="space-y-6">
              <div className="border-l-2 border-theme-gold pl-4 py-1">
                <span className="font-mono text-xs text-theme-goldText tracking-widest uppercase">
                  {language === 'en' ? 'Chronicle of Justice' : language === 'tj' ? 'Таърихи адолати судӣ' : 'Летопись правосудия'}
                </span>
                <h3 className="text-xl font-medium text-theme-text tracking-tight mt-1">
                  {language === 'en' ? 'History of the Supreme Court' : language === 'tj' ? 'Таърихи ташаккули Суди Олии ҶТ' : 'История Верховного суда Республики Таджикистан'}
                </h3>
              </div>

              <div className="space-y-3">
                {[
                  {
                    year: '1924–1929',
                    title: language === 'tj' ? 'Таъсиси аввалин мақомоти судии Тоҷикистон' : language === 'en' ? 'Establishment of Early Judicial Bodies' : 'Формирование первых судебных органов',
                    desc: language === 'tj' ? 'Ташаккули аввалин судҳои халқӣ ва комиссариати адлия дар Ҷумҳурии Мухтори Тоҷикистон.' : language === 'en' ? 'Establishment of regional peoples courts and justice commissariat.' : 'Создание народных судов и комиссариата юстиции.'
                  },
                  {
                    year: '1991–1994',
                    title: language === 'tj' ? 'Даврони Истиқлоли давлатӣ ва Конститутсия' : language === 'en' ? 'State Independence and Constitution' : 'Государственная независимость и Конституция',
                    desc: language === 'tj' ? 'Қабули Конститутсияи соли 1994 ва эътирофи ҳокимияти судӣ ҳамчун шохаи мустақили ҳокимияти давлатӣ.' : language === 'en' ? 'Adoption of the 1994 Constitution recognizing judicial branch independence.' : 'Принятие Конституции 1994 года и признание независимости судебной власти.'
                  },
                  {
                    year: '2010–2026',
                    title: language === 'tj' ? 'Ислоҳоти судӣ-ҳуқуқӣ ва Адолати рақамӣ' : language === 'en' ? 'Judicial Reforms & Digital Justice' : 'Судебно-правовая реформа и цифровизация',
                    desc: language === 'tj' ? 'Татбиқи барномаҳои пайдарпайи ислоҳоти судӣ, ҷорӣ намудани суди электронӣ ва шаффофияти комил.' : language === 'en' ? 'Implementation of electronic filing, digital workflow, and transparency.' : 'Внедрение системы «Электронный суд» и цифровых технологий правосудия.'
                  }
                ].map((item, idx) => (
                  <div key={idx} className="p-4 rounded-2xl surface-nest border flex flex-col sm:flex-row gap-3 items-start">
                    <span className="font-mono text-xs font-bold text-theme-goldText bg-theme-gold/10 px-2.5 py-1 rounded-lg shrink-0">
                      {item.year}
                    </span>
                    <div>
                      <h4 className="font-serif font-bold text-sm text-theme-text">{item.title}</h4>
                      <p className="text-xs text-theme-textSec mt-1 leading-relaxed">{item.desc}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* TAB: Training Center */}
          {activeTab === 'training' && (
            <div className="space-y-6">
              <div className="border-l-2 border-theme-gold pl-4 py-1">
                <span className="font-mono text-xs text-theme-goldText tracking-widest uppercase">
                  {language === 'en' ? 'Judicial Excellence' : language === 'tj' ? 'Такмили касбии судяҳо' : 'Профессиональное обучение'}
                </span>
                <h3 className="text-xl font-medium text-theme-text tracking-tight mt-1">
                  {language === 'en' ? 'Judicial Training Center' : language === 'tj' ? 'Маркази таълимии судяҳои Суди Олии ҶТ' : 'Учебный центр судей при Верховном суде РТ'}
                </h3>
              </div>

              <p className="text-theme-text leading-relaxed">
                {language === 'en'
                  ? 'The Training Center provides specialized academic programs, continuous legal education, and professional qualification training for judges and judicial apparatus personnel.'
                  : language === 'tj'
                  ? 'Маркази таълимии судяҳои назди Суди Олии Ҷумҳурии Тоҷикистон ҷиҳати такмили дониши назариявӣ ва таҷрибавии судяҳо, коромӯзон ва кормандони дастгоҳи суд фаъолият мебарад.'
                  : 'Учебный центр осуществляет подготовку кандидатов на должности судей, повышение квалификации действующих судей и сотрудников аппаратов судов.'}
              </p>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="p-4 rounded-2xl surface-nest border">
                  <GraduationCap size={20} className="text-theme-gold mb-2" />
                  <h4 className="font-serif font-bold text-sm text-theme-text mb-1">{language === 'tj' ? 'Барномаҳои такмили ихтисос' : language === 'en' ? 'Qualification Programs' : 'Программы повышения квалификации'}</h4>
                  <p className="text-xs text-theme-textSec">{language === 'tj' ? 'Курсҳои мунтазам оид ба қонунгузории нави мурофиавӣ ва стандартҳои байналмилалӣ.' : language === 'en' ? 'Regular courses on procedural law updates and international standards.' : 'Регулярные курсы по новеллам законодательства и международным стандартам.'}</p>
                </div>

                <div className="p-4 rounded-2xl surface-nest border">
                  <Award size={20} className="text-cyan-400 mb-2" />
                  <h4 className="font-serif font-bold text-sm text-theme-text mb-1">{language === 'tj' ? 'Технологияҳои муосири судӣ' : language === 'en' ? 'Digital Technologies' : 'Судебные технологии'}</h4>
                  <p className="text-xs text-theme-textSec">{language === 'tj' ? 'Омӯзиши кор бо системаи суди электронӣ, амнияти иттилоотӣ ва мурофиаҳои видеоконфронс.' : language === 'en' ? 'Training in electronic case files, cyber resilience, and video-hearings.' : 'Обучение работе с электронным делопроизводством и видеоконференцсвязью.'}</p>
                </div>
              </div>
            </div>
          )}

          {/* TAB: Reception Schedule (Exact Table from Image) */}
          {activeTab === 'reception' && (
            <div className="space-y-6">
              <div className="border-l-2 border-theme-gold pl-4 py-1">
                <span className="font-mono text-xs text-theme-goldText tracking-widest uppercase">
                  {language === 'en' ? 'Direct Citizen Access' : language === 'tj' ? 'Қабули шахсии шаҳрвандон' : 'Личный приём граждан'}
                </span>
                <h3 className="text-xl font-medium text-theme-text tracking-tight mt-1">
                  {language === 'en' ? 'Citizen Reception Timetable' : language === 'tj' ? 'Ҷадвали қабули шаҳрвандон' : 'График приёма граждан'}
                </h3>
              </div>

              <div className="border border-theme-border rounded-2xl overflow-hidden bg-theme-surface shadow-xs overflow-x-auto">
                <table className="w-full text-left text-xs border-collapse font-sans min-w-[600px]">
                  <thead>
                    <tr className="border-b border-theme-border bg-theme-bg/80 font-mono text-2xs text-theme-textMuted uppercase tracking-wider">
                      <th className="p-3.5">МАНСАБИ ШАХСЕ, КИ ШАҲРВАНДОНРО ҚАБУЛ МЕНАМОЯД</th>
                      <th className="p-3.5">НОМУ НАСАБИ ШАХСИ МАНСАБДОР</th>
                      <th className="p-3.5 text-center">РӮЗҲОИ ҚАБУЛ</th>
                      <th className="p-3.5 text-center">СОАТИ ҚАБУЛ</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-theme-border/60 text-theme-textSec">
                    <tr className="hover:bg-theme-bg/40 transition-colors">
                      <td className="p-3.5 font-medium text-theme-text">Раиси Суди Олӣ</td>
                      <td className="p-3.5 font-mono text-theme-text">Мирзозода Р.П.</td>
                      <td className="p-3.5 text-center font-mono text-theme-gold" rowSpan={4}>Сешанбе / Шанбе</td>
                      <td className="p-3.5 text-center font-mono" rowSpan={4}>08:00 – 12:00</td>
                    </tr>
                    <tr className="hover:bg-theme-bg/40 transition-colors">
                      <td className="p-3.5 font-medium text-theme-text">Муовини якуми Раиси Суди Олӣ</td>
                      <td className="p-3.5 font-mono text-theme-text">Лутфуллозода Ш.</td>
                    </tr>
                    <tr className="hover:bg-theme-bg/40 transition-colors">
                      <td className="p-3.5 font-medium text-theme-text">Муовини Раиси Суди Олӣ</td>
                      <td className="p-3.5 font-mono text-theme-text">Тағозода А.С.</td>
                    </tr>
                    <tr className="hover:bg-theme-bg/40 transition-colors">
                      <td className="p-3.5 font-medium text-theme-text">Муовини Раиси Суди Олӣ - Раиси коллегияи ҳарбӣ</td>
                      <td className="p-3.5 font-mono text-theme-text">Раҷабзода Ҳ.Н.</td>
                    </tr>

                    <tr className="hover:bg-theme-bg/40 transition-colors bg-theme-bg/20">
                      <td className="p-3.5 font-medium text-theme-text">Раисони коллегияҳои судии Суди Олӣ</td>
                      <td className="p-3.5 font-mono text-theme-text">Ҳафиззода Т.Ҷ.<br />Ҳаким Р.А.</td>
                      <td className="p-3.5 text-center font-mono text-theme-gold">Сешанбе<br />Шанбе</td>
                      <td className="p-3.5 text-center font-mono">08:00 – 12:00<br />08:00 – 12:00</td>
                    </tr>

                    <tr className="hover:bg-theme-bg/40 transition-colors">
                      <td className="p-3.5 font-medium text-theme-text">Судяи Суди Олии Ҷумҳурии Тоҷикистон</td>
                      <td className="p-3.5 font-mono text-theme-textMuted">(тибқи рӯйхат)</td>
                      <td className="p-3.5 text-center font-mono text-theme-gold">Ҳар рӯзи корӣ</td>
                      <td className="p-3.5 text-center font-mono">Тибқи навбатдорӣ</td>
                    </tr>

                    <tr className="hover:bg-theme-bg/40 transition-colors bg-theme-bg/20">
                      <td className="p-3.5 font-medium text-theme-text">Раисони коллегияҳои судӣ оид ба парвандаҳои маданӣ ва оилавии Суди Олии ҶТ</td>
                      <td className="p-3.5 font-mono text-theme-text">Ҳаким Р.А.</td>
                      <td className="p-3.5 text-center font-mono text-theme-gold">Панҷшанбе</td>
                      <td className="p-3.5 text-center font-mono">09:00 – 12:00<br />14:00 – 17:00</td>
                    </tr>

                    <tr className="hover:bg-theme-bg/40 transition-colors">
                      <td className="p-3.5 font-medium text-theme-text">Раисони коллегияҳои судӣ оид ба парвандаҳои ҷиноятӣ ва ҳуқуқвайронкунии маъмурии Суди Олии ҶТ</td>
                      <td className="p-3.5 font-mono text-theme-text">Ҳафиззода Т.Ҷ.</td>
                      <td className="p-3.5 text-center font-mono text-theme-gold">Ҷумъа</td>
                      <td className="p-3.5 text-center font-mono">09:00 – 12:00<br />14:00 – 17:00</td>
                    </tr>
                  </tbody>
                </table>
              </div>

              {/* Exact Notes from Image */}
              <div className="p-4 rounded-2xl bg-theme-bg/80 border border-theme-border space-y-2 text-xs text-theme-textSec">
                <p className="font-mono text-2xs leading-relaxed">
                  <strong className="text-theme-gold">Эзоҳ:</strong> Бақайдгирии муроҷиаткунандагон дар рӯзҳои сешанбе ва шанбе аз соати 8:00 то 10:00 бо пешниҳоди ҳуҷҷати тасдиқкунандаи шахсият ба роҳ монда мешавад.
                </p>
                <p className="font-mono text-2xs leading-relaxed">
                  Назорат аз болои иҷрои Нақшаи мазкур ба зиммаи муовини Раиси Суди Олӣ - Раиси коллегияи ҳарбӣ Раҷабзода Ҳ.Н. ва сардори Раёсати баррасии муроҷиатҳои Суди Олӣ Абдуллоева Л. вогузор карда шавад.
                </p>
              </div>

              <div className="p-4 rounded-2xl bg-theme-gold/10 border border-theme-gold/30 text-xs flex items-center justify-between">
                <div>
                  <span className="font-bold text-theme-gold block mb-0.5">{language === 'tj' ? 'Қабули электронии шаҳрвандон' : language === 'en' ? 'Online Electronic Reception' : 'Электронная приёмная'}</span>
                  <span className="text-theme-textSec">{language === 'tj' ? 'Шумо инчунин метавонед ариза ё муроҷиати худро ба таври онлайн фиристед.' : language === 'en' ? 'You can submit electronic applications and appeals online 24/7.' : 'Вы можете направить обращение онлайн в круглосуточном режиме.'}</span>
                </div>
                <button
                  type="button"
                  onClick={() => onSelectTab('appeals')}
                  className="btn-primary text-xs shrink-0 ml-3"
                >
                  <Send size={12} />
                  <span>{language === 'tj' ? 'Муроҷиат' : language === 'en' ? 'Appeal' : 'Подать'}</span>
                </button>
              </div>
            </div>
          )}

          {/* TAB: Legislation Acts (Санадҳои Қонунгузорӣ) */}
          {activeTab === 'legislation' && (
            <div className="space-y-6">
              {/* Breadcrumb Header */}
              <div className="flex items-center gap-2 font-mono text-2xs text-theme-textMuted border-b border-theme-border/60 pb-3">
                <span className="hover:text-theme-gold cursor-pointer" onClick={() => onSelectTab('about')}>
                  {language === 'tj' ? 'Асосӣ' : language === 'en' ? 'Main' : 'Главная'}
                </span>
                <span>/</span>
                <span>{language === 'tj' ? 'Қонунгузорӣ' : language === 'en' ? 'Legislation' : 'Законодательство'}</span>
                <span>/</span>
                <span className="text-theme-gold font-semibold">
                  {language === 'tj' ? 'Санадҳои Қонунгузорӣ' : language === 'en' ? 'Legislative Acts' : 'Законодательные акты'}
                </span>
              </div>

              {/* Title Section */}
              <div className="border-l-2 border-theme-gold pl-4 py-1 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                  <span className="font-mono text-xs text-theme-goldText tracking-widest uppercase">
                    {language === 'en' ? 'Legal Framework' : language === 'tj' ? 'Пояи қонунгузории ҶТ' : 'Законодательная база РТ'}
                  </span>
                  <h3 className="text-2xl font-medium text-theme-text tracking-tight mt-1">
                    {language === 'en' ? 'Legislative Acts of the Republic of Tajikistan' : language === 'tj' ? 'Санадҳои Қонунгузорӣ' : 'Законодательные акты Республики Таджикистан'}
                  </h3>
                </div>
                <div className="font-mono text-xs px-3 py-1.5 rounded-xl bg-theme-gold/10 border border-theme-gold/30 text-theme-goldText shrink-0">
                  {language === 'tj' ? '24 Санади меъёрӣ' : language === 'en' ? '24 Legislative Acts' : '24 Нормативных акта'}
                </div>
              </div>

              {/* Search Bar inside Legislation */}
              <div className="relative">
                <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-theme-textMuted" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder={language === 'tj' ? 'Ҷустуҷӯи кодексҳо ва қонунҳо...' : language === 'en' ? 'Search codes and laws...' : 'Поиск кодексов и законов...'}
                  className="w-full bg-theme-bg border border-theme-border rounded-xl pl-9 pr-4 py-2.5 text-xs text-theme-text placeholder-theme-textMuted focus:outline-none focus:border-theme-gold font-mono transition-colors"
                />
              </div>

              {/* 24 Laws and Codes Grid */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3 pt-2">
                {LEGISLATIVE_ACTS.filter((item) => {
                  if (!searchQuery) return true;
                  const query = searchQuery.toLowerCase();
                  return (
                    item.titleTj.toLowerCase().includes(query) ||
                    item.titleRu.toLowerCase().includes(query) ||
                    item.titleEn.toLowerCase().includes(query)
                  );
                }).map((act) => (
                  <div
                    key={act.id}
                    className="p-4 surface surface-card group flex items-start gap-3.5 cursor-pointer"
                  >
                    <div className="w-8 h-8 rounded-xl bg-theme-gold/15 text-theme-goldText border border-theme-gold/30 flex items-center justify-center font-mono font-bold text-xs shrink-0 group-hover:scale-105 group-hover:bg-theme-gold group-hover:text-black transition-all">
                      {act.id}
                    </div>

                    <div className="flex-1 min-w-0">
                      <div className="flex items-center justify-between gap-2 font-mono text-2xs text-theme-textMuted mb-1">
                        <span className="uppercase tracking-wider text-theme-gold">
                          {language === 'en' ? act.typeEn : language === 'tj' ? act.typeTj : act.typeRu}
                        </span>
                        <span className="inline-flex items-center gap-1 text-emerald-400">
                          <CheckCircle2 size={11} />
                          <span>{language === 'en' ? 'In force' : language === 'tj' ? 'Амалкунанда' : 'Действует'}</span>
                        </span>
                      </div>

                      <h4 className="font-serif font-semibold text-xs sm:text-sm text-theme-text leading-snug group-hover:text-theme-goldText transition-colors">
                        {language === 'en' ? act.titleEn : language === 'tj' ? act.titleTj : act.titleRu}
                      </h4>
                    </div>

                    <ArrowUpRight size={14} className="text-theme-textMuted group-hover:text-theme-gold group-hover:-translate-y-0.5 group-hover:translate-x-0.5 transition-transform shrink-0 mt-1" />
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* TAB 2: Courts */}
          {activeTab === 'courts' && (
            <div className="space-y-5">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div className="relative flex-1">
                  <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-theme-textMuted" />
                  <input
                    type="text"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder={t('network.searchPlaceholder')}
                    className="w-full bg-theme-bg border border-theme-border rounded-xl pl-9 pr-4 py-2.5 text-xs text-theme-text placeholder-theme-textMuted focus:outline-none focus:border-theme-gold font-mono transition-colors"
                  />
                </div>

                <div className="flex items-center gap-1 overflow-x-auto text-2xs font-mono scrollbar-none">
                  <button
                    type="button"
                    onClick={() => setSelectedRegion('all')}
                    className={`px-2.5 py-1.5 rounded-lg border transition-colors ${
                      selectedRegion === 'all'
                        ? 'border-theme-text bg-theme-text text-theme-bg font-semibold'
                        : 'border-theme-border text-theme-textSec hover:text-theme-text'
                    }`}
                  >
                    {t('network.allRegions')}
                  </button>
                  {REGIONS.map((r) => (
                    <button
                      key={r.id}
                      type="button"
                      onClick={() => setSelectedRegion(r.id)}
                      className={`px-2.5 py-1.5 rounded-lg border whitespace-nowrap transition-colors ${
                        selectedRegion === r.id
                          ? 'border-theme-gold bg-theme-gold/20 text-theme-text font-semibold'
                          : 'border-theme-border text-theme-textSec hover:text-theme-text'
                      }`}
                    >
                      {language === 'en' ? (r.nameRu) : language === 'tj' ? r.nameTj : r.nameRu}
                    </button>
                  ))}
                </div>
              </div>

              {/* Courts Grid */}
              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3 pt-2">
                {filteredCourts.map((court) => {
                  const siteId = courtSiteIdForCourt(court);
                  return (
                  <div
                    key={court.id || court.domain}
                    role="link"
                    tabIndex={0}
                    onClick={() => { if (court.url) window.open(court.url, '_blank', 'noreferrer'); }}
                    onKeyDown={(e) => { if (e.key === 'Enter' && court.url) window.open(court.url, '_blank', 'noreferrer'); }}
                    className="p-3 rounded-xl surface-nest border hover:border-theme-gold transition-all flex flex-col justify-between group shadow-xs cursor-pointer"
                  >
                    <div>
                      <div className="flex items-center justify-between text-2xs font-mono text-theme-textMuted mb-1">
                        <span className="uppercase">{court.regionId}</span>
                        <ExternalLink size={12} className="group-hover:text-theme-gold transition-colors" />
                      </div>
                      <h4 className="text-xs font-medium text-theme-text group-hover:text-theme-goldText">
                        {language === 'en' ? (court.nameEn || court.nameRu) : language === 'tj' ? court.nameTj : court.nameRu}
                      </h4>
                    </div>
                    <div className="mt-3 pt-2 border-t border-theme-border font-mono text-2xs text-theme-textMuted group-hover:text-theme-goldText flex items-center justify-between gap-2">
                      <span>{court.domain}</span>
                      {siteId && (
                        <a
                          href={'/courts/' + siteId}
                          onClick={(e) => e.stopPropagation()}
                          className="inline-flex items-center gap-1 px-2 py-1 rounded-lg border border-theme-gold/50 text-theme-gold hover:bg-theme-gold hover:text-black transition-colors"
                        >
                          <span>{language === 'en' ? 'Site' : language === 'tj' ? 'Сомона' : 'Сайт'}</span>
                          <ArrowUpRight size={11} />
                        </a>
                      )}
                    </div>
                  </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* TAB 3: Hearings */}
          {activeTab === 'hearings' && (
            <div className="space-y-5">
              <div className="border-l-2 border-theme-gold pl-4 py-1">
                <span className="font-mono text-xs text-theme-goldText tracking-widest uppercase">
                  {language === 'en' ? 'Open Court Proceedings' : language === 'tj' ? 'Мурофиаи кушодаи судӣ' : 'Открытое судопроизводство'}
                </span>
                <h3 className="text-xl font-medium text-theme-text tracking-tight mt-1">
                  {language === 'en' ? 'Schedule of Scheduled Hearings' : language === 'tj' ? 'Рӯйхати парвандаҳои баррасишаванда' : 'Список дел, назначенных к слушанию'}
                </h3>
              </div>

              <div className="space-y-3 pt-2">
                {filteredHearings.map((h) => (
                  <div
                    key={h.id}
                    className="p-4 rounded-xl surface-nest border hover:border-theme-gold transition-all font-mono text-xs shadow-xs"
                  >
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-theme-border pb-2 mb-2 text-theme-textMuted">
                      <span className="font-semibold text-theme-text">{h.id}</span>
                      <div className="flex items-center gap-3 text-2xs">
                        <span className="flex items-center gap-1">
                          <Calendar size={12} /> {h.date}
                        </span>
                        <span className="flex items-center gap-1">
                          <Clock size={12} /> {h.time}
                        </span>
                        <span className="text-theme-gold">{h.room}</span>
                      </div>
                    </div>

                    <div className="text-theme-text text-sm font-sans font-medium mb-1">
                      {language === 'en' ? (h.categoryEn || h.categoryRu) : language === 'tj' ? h.categoryTj : h.categoryRu}
                    </div>
                    <div className="text-theme-textSec text-xs font-sans mb-2">
                      {language === 'en' ? (h.partiesEn || h.partiesRu) : language === 'tj' ? h.partiesTj : h.partiesRu}
                    </div>
                    <div className="flex items-center justify-between text-2xs text-theme-textMuted">
                      <span>{language === 'en' ? (h.courtEn || h.courtRu) : language === 'tj' ? h.courtTj : h.courtRu}</span>
                      <span className="text-theme-text">{language === 'en' ? `Judge: ${h.judgeRu}` : language === 'tj' ? `Судя: ${h.judgeTj}` : `Судья: ${h.judgeRu}`}</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* TAB 4: Acts */}
          {activeTab === 'acts' && (
            <div className="space-y-5">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div className="relative flex-1">
                  <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-theme-textMuted" />
                  <input
                    type="text"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder={t('acts.searchActs')}
                    className="w-full bg-theme-bg border border-theme-border rounded-xl pl-9 pr-4 py-2.5 text-xs text-theme-text placeholder-theme-textMuted focus:outline-none focus:border-theme-gold font-mono transition-colors"
                  />
                </div>

                <div className="flex items-center gap-1 overflow-x-auto text-2xs font-mono scrollbar-none">
                  {[
                    { id: 'all', ru: 'Все', tj: 'Ҳама', en: 'All' },
                    { id: 'civil', ru: 'Гражданские', tj: 'Маданӣ', en: 'Civil' },
                    { id: 'family', ru: 'Семейные', tj: 'Оилавӣ', en: 'Family' },
                    { id: 'criminal', ru: 'Уголовные', tj: 'Ҷиноятӣ', en: 'Criminal' },
                    { id: 'admin', ru: 'Административные', tj: 'Маъмурӣ', en: 'Admin' },
                    { id: 'military', ru: 'Военные', tj: 'Ҳарбӣ', en: 'Military' },
                  ].map((c) => (
                    <button
                      key={c.id}
                      type="button"
                      onClick={() => setSelectedCollegium(c.id)}
                      className={`px-2.5 py-1.5 rounded-lg border whitespace-nowrap transition-colors ${
                        selectedCollegium === c.id
                          ? 'border-theme-gold bg-theme-gold/20 text-theme-text font-semibold'
                          : 'border-theme-border text-theme-textSec hover:text-theme-text'
                      }`}
                    >
                      {language === 'en' ? c.en : language === 'tj' ? c.tj : c.ru}
                    </button>
                  ))}
                </div>
              </div>

              <div className="space-y-3 pt-2">
                {loadingActs ? (
                  <div className="text-center py-4 text-theme-textSec font-mono text-xs">{loadingText}</div>
                ) : filteredActs.map((act) => (
                  <div
                    key={act.id}
                    className="p-4 rounded-xl surface-nest border hover:border-theme-gold transition-all group cursor-pointer shadow-xs"
                  >
                    <div className="flex items-center justify-between font-mono text-2xs text-theme-textMuted mb-1.5">
                      <span className="text-theme-gold font-semibold">
                        {act.doc_number || `#${act.id}`}
                      </span>
                      <span>{new Date(act.published_at).toLocaleDateString()}</span>
                    </div>
                    <h4 className="text-sm text-theme-text font-medium mb-2 group-hover:text-theme-goldText font-sans">
                      {language === 'en' ? (act.title_en || act.title_ru) : language === 'tj' ? act.title_tj : act.title_ru}
                    </h4>
                    <div className="flex items-center justify-between text-xs text-theme-textSec font-mono">
                      <span className="text-2xs text-theme-textMuted uppercase">
                        {act.category}
                      </span>
                      <span className="inline-flex items-center gap-1 text-2xs text-emerald-400">
                        <CheckCircle2 size={12} />
                        {t('acts.inForce')}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* TAB 5: News */}
          {activeTab === 'news' && (
            <div className="space-y-5">
              <div className="border-l-2 border-theme-gold pl-4 py-1">
                <span className="font-mono text-xs text-theme-goldText tracking-widest uppercase">
                  {t('contacts.pressTitle')}
                </span>
                <h3 className="text-xl font-medium text-theme-text tracking-tight mt-1">
                  {language === 'en' ? 'News & Publications of the Supreme Court' : language === 'tj' ? 'Хабарҳо ва нашрияҳои Суди Олӣ' : 'Новости и публикации Верховного суда'}
                </h3>
              </div>

              <div className="flex items-center gap-1 overflow-x-auto text-2xs font-mono scrollbar-none">
                {NEWS_REGIONS.map((r) => (
                  <button
                    key={r.id}
                    type="button"
                    onClick={() => setNewsRegion(r.id)}
                    className={`px-2.5 py-1.5 rounded-lg border whitespace-nowrap transition-colors ${
                      newsRegion === r.id
                        ? 'border-theme-gold bg-theme-gold/20 text-theme-text font-semibold'
                        : 'border-theme-border text-theme-textSec hover:text-theme-text'
                    }`}
                  >
                    {language === 'en' ? r.labelEn : language === 'tj' ? r.labelTj : r.labelRu}
                  </button>
                ))}
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-2">
                {loadingNews ? (
                  <div className="text-center py-4 text-theme-textSec font-mono text-xs col-span-2">{loadingText}</div>
                ) : news.length === 0 ? (
                  <div className="text-center py-4 text-theme-textSec font-mono text-xs col-span-2">{emptyNewsText}</div>
                ) : news.map((item) => (
                  <div
                    key={item.id}
                    className="p-4 rounded-xl surface-nest border hover:border-theme-gold transition-all flex flex-col justify-between shadow-xs"
                  >
                    <div>
                      <div className="flex items-center justify-between font-mono text-2xs text-theme-textMuted mb-2">
                        <span className="flex items-center gap-1.5 text-theme-gold">
                          <Newspaper size={12} />
                          <span>МАТБУОТ</span>
                        </span>
                        <span>{new Date(item.published_at).toLocaleDateString()}</span>
                      </div>
                      <h4 className="text-sm font-medium text-theme-text mb-2 leading-snug">
                        {language === 'en' ? (item.title_en || item.title_ru) : language === 'tj' ? item.title_tj : item.title_ru}
                      </h4>
                      <p className="text-xs text-theme-textSec leading-relaxed">
                        {language === 'en' ? (item.excerpt_en || item.excerpt_ru) : language === 'tj' ? item.excerpt_tj : item.excerpt_ru}
                      </p>
                    </div>
                    <div className="mt-3 pt-2 border-t border-theme-border flex items-center justify-end">
                      <a
                        href={`/news/${item.slug}`}
                        className="font-mono text-xs px-3 py-1.5 rounded-lg border border-theme-border hover:bg-theme-gold hover:text-black transition-colors inline-flex items-center gap-1.5"
                      >
                        <span>{language === 'en' ? 'Open' : language === 'tj' ? 'Кушодан' : 'Открыть'}</span>
                        <ArrowUpRight size={13} />
                      </a>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* TAB: Announcements */}
          {activeTab === 'announcements' && (
            <div className="space-y-5">
              <div className="border-l-2 border-theme-gold pl-4 py-1">
                <span className="font-mono text-xs text-theme-goldText tracking-widest uppercase">
                  {language === 'en' ? 'Official Notices' : language === 'tj' ? 'Эълонҳои расмӣ' : 'Официальные объявления'}
                </span>
                <h3 className="text-xl font-medium text-theme-text tracking-tight mt-1">
                  {language === 'en' ? 'Announcements of the Supreme Court' : language === 'tj' ? 'Эълонҳои Суди Олӣ' : 'Объявления Верховного суда'}
                </h3>
              </div>

              <div className="space-y-3 pt-2">
                {loadingExtra ? (
                  <div className="text-center py-4 text-theme-textSec font-mono text-xs">{loadingText}</div>
                ) : announcements.length === 0 ? (
                  <div className="text-center py-4 text-theme-textSec font-mono text-xs">{emptyAnnouncementsText}</div>
                ) : announcements.map((item) => (
                  <div
                    key={item.id}
                    className="p-4 rounded-xl surface-nest border hover:border-theme-gold transition-all shadow-xs"
                  >
                    <div className="flex items-center justify-between font-mono text-2xs text-theme-textMuted mb-2">
                      <span className="flex items-center gap-1.5 text-theme-gold">
                        <Megaphone size={12} />
                        <span>{language === 'en' ? 'NOTICE' : language === 'tj' ? 'ЭЪЛОН' : 'ОБЪЯВЛЕНИЕ'}</span>
                      </span>
                      <span>{item.published_at ? new Date(item.published_at).toLocaleDateString() : ''}</span>
                    </div>
                    <h4 className="text-sm font-medium text-theme-text mb-1.5 leading-snug">
                      {pickTitle(item)}
                    </h4>
                    {pickExcerpt(item) && pickExcerpt(item) !== pickTitle(item) && (
                      <p className="text-xs text-theme-textSec leading-relaxed">{pickExcerpt(item)}</p>
                    )}
                    <div className="mt-3 pt-2 border-t border-theme-border flex items-center justify-end">
                      <a
                        href={`/announcements/${item.slug}`}
                        className="font-mono text-xs px-3 py-1.5 rounded-lg border border-theme-border hover:bg-theme-gold hover:text-black transition-colors inline-flex items-center gap-1.5"
                      >
                        <span>{language === 'en' ? 'Open' : language === 'tj' ? 'Кушодан' : 'Открыть'}</span>
                        <ArrowUpRight size={13} />
                      </a>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* TAB: Vacancies */}
          {activeTab === 'vacancies' && (
            <div className="space-y-5">
              <div className="border-l-2 border-theme-gold pl-4 py-1">
                <span className="font-mono text-xs text-theme-goldText tracking-widest uppercase">
                  {language === 'en' ? 'Civil Service Competition' : language === 'tj' ? 'Озмуни хизмати давлатӣ' : 'Конкурс на госслужбу'}
                </span>
                <h3 className="text-xl font-medium text-theme-text tracking-tight mt-1">
                  {language === 'en' ? 'Vacant Positions' : language === 'tj' ? 'Ҷойҳои кори холӣ' : 'Вакантные должности'}
                </h3>
              </div>

              <div className="flex justify-end">
                <a
                  href="/vacancies"
                  className="inline-flex min-h-[44px] items-center gap-1.5 font-mono text-xs text-theme-goldText hover:underline underline-offset-4"
                >
                  <span>{language === 'en' ? 'All vacancies' : language === 'tj' ? 'Ҳамаи ҷойҳои корӣ' : 'Все вакансии'}</span>
                  <ArrowUpRight size={13} aria-hidden="true" />
                </a>
              </div>

              <div className="space-y-3 pt-2">
                {loadingExtra ? (
                  <div className="text-center py-4 text-theme-textSec font-mono text-xs">{loadingText}</div>
                ) : vacancies.length === 0 ? (
                  <div className="text-center py-4 text-theme-textSec font-mono text-xs">No vacancies found</div>
                ) : vacancies.map((item) => (
                  <div
                    key={item.id}
                    className="p-4 rounded-xl surface-nest border hover:border-theme-gold transition-all shadow-xs"
                  >
                    <div className="flex items-center justify-between font-mono text-2xs text-theme-textMuted mb-2">
                      <span className="flex items-center gap-1.5 text-theme-gold">
                        <Briefcase size={12} />
                        <span>{language === 'en' ? 'VACANCY' : language === 'tj' ? 'ҶОЙИ КОРӢ' : 'ВАКАНСИЯ'}</span>
                      </span>
                      <span>{item.published_at ? new Date(item.published_at).toLocaleDateString() : ''}</span>
                    </div>
                    <h4 className="text-sm font-medium text-theme-text mb-1.5 leading-snug">
                      {pickTitle(item)}
                    </h4>
                    {pickExcerpt(item) && pickExcerpt(item) !== pickTitle(item) && (
                      <p className="text-xs text-theme-textSec leading-relaxed">{pickExcerpt(item)}</p>
                    )}
                    <div className="mt-3 pt-2 border-t border-theme-border flex items-center justify-end">
                      <a
                        href={`/vacancies/${item.slug}`}
                        className="font-mono text-xs px-3 py-1.5 rounded-lg border border-theme-gold/30 bg-theme-gold/10 text-theme-goldText hover:bg-theme-gold/20 transition-colors inline-flex min-h-[44px] items-center gap-1.5"
                      >
                        <span>{language === 'en' ? 'Open' : language === 'tj' ? 'Кушодан' : 'Открыть'}</span>
                        <ArrowUpRight size={13} />
                      </a>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* TAB: Statistics */}
          {activeTab === 'stats' && (
            <div className="space-y-5">
              <div className="border-l-2 border-theme-gold pl-4 py-1">
                <span className="font-mono text-xs text-theme-goldText tracking-widest uppercase">
                  {language === 'en' ? 'Judicial Statistics' : language === 'tj' ? 'Омори судӣ' : 'Судебная статистика'}
                </span>
                <h3 className="text-xl font-medium text-theme-text tracking-tight mt-1">
                  {language === 'en' ? 'Courts in Numbers' : language === 'tj' ? 'Суд дар рақамҳо' : 'Суды в цифрах'}
                </h3>
              </div>

              {loadingExtra || !stats ? (
                <div className="text-center py-4 text-theme-textSec font-mono text-xs">{loadingText}</div>
              ) : (
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 pt-2">
                  {[
                    { value: stats.courts, ru: 'Судов', tj: 'Судҳо', en: 'Courts' },
                    { value: stats.hearings, ru: 'Заседаний', tj: 'Маҷлисҳо', en: 'Hearings' },
                    { value: stats.acts, ru: 'Актов', tj: 'Санадаҳо', en: 'Acts' },
                    { value: stats.news, ru: 'Новостей', tj: 'Хабарҳо', en: 'News' },
                    { value: stats.announcements, ru: 'Объявлений', tj: 'Эълонҳо', en: 'Notices' },
                    { value: stats.vacancies, ru: 'Вакансий', tj: 'Ҷойҳои корӣ', en: 'Vacancies' },
                    { value: stats.appeals ?? 0, ru: 'Обращений', tj: 'Муроҷиатҳо', en: 'Appeals' },
                  ].map((s) => (
                    <div
                      key={s.en}
                      className="p-4 rounded-xl surface-nest border hover:border-theme-gold transition-all text-center shadow-xs"
                    >
                      <div className="flex items-center justify-center gap-1.5 text-theme-gold mb-1">
                        <BarChart3 size={14} />
                      </div>
                      <div className="font-mono text-2xl font-bold text-theme-text"><SlidingNumber value={s.value} /></div>
                      <div className="font-mono text-2xs text-theme-textSec uppercase tracking-wider mt-1">
                        {language === 'en' ? s.en : language === 'tj' ? s.tj : s.ru}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* TAB: Journal */}
          {activeTab === 'journal' && (
            <div className="space-y-5">
              <div className="border-l-2 border-theme-gold pl-4 py-1">
                <span className="font-mono text-xs text-theme-goldText tracking-widest uppercase">
                  {language === 'en' ? 'Official Periodical' : language === 'tj' ? 'Нашрияи расмӣ' : 'Официальное издание'}
                </span>
                <h3 className="text-xl font-medium text-theme-text tracking-tight mt-1">
                  {language === 'en' ? 'Supreme Court Journal' : language === 'tj' ? 'Нашрияи Суди Олӣ' : 'Журнал Верховного суда'}
                </h3>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-2">
                {loadingExtra ? (
                  <div className="text-center py-4 text-theme-textSec font-mono text-xs col-span-2">{loadingText}</div>
                ) : journal.length === 0 ? (
                  <div className="text-center py-4 text-theme-textSec font-mono text-xs col-span-2">No issues found</div>
                ) : journal.map((item) => (
                  <div
                    key={item.id}
                    className="p-4 rounded-xl surface-nest border hover:border-theme-gold transition-all flex flex-col justify-between shadow-xs"
                  >
                    <div>
                      <div className="flex items-center justify-between font-mono text-2xs text-theme-textMuted mb-2">
                        <span className="flex items-center gap-1.5 text-theme-gold">
                          <Library size={12} />
                          <span>{language === 'en' ? 'JOURNAL' : language === 'tj' ? 'НАШРИЯ' : 'ЖУРНАЛ'}</span>
                        </span>
                        <span>{item.published_at ? new Date(item.published_at).toLocaleDateString() : ''}</span>
                      </div>
                      <h4 className="text-sm font-medium text-theme-text mb-2 leading-snug">
                        {pickTitle(item)}
                      </h4>
                      <p className="text-xs text-theme-textSec leading-relaxed">
                        {(() => {
                          const ex = pickExcerpt(item);
                          if (ex && ex !== pickTitle(item)) return ex;
                          return language === 'en'
                            ? 'Official periodical of the Supreme Court of the Republic of Tajikistan.'
                            : language === 'tj'
                            ? 'Нашрияи расмии Суди Олии Ҷумҳурии Тоҷикистон.'
                            : 'Официальное периодическое издание Верховного суда Республики Таджикистан.';
                        })()}
                      </p>
                    </div>
                    <div className="mt-3 pt-2 border-t border-theme-border flex items-center justify-end">
                      <a
                        href={`/journal/${item.slug}`}
                        className="font-mono text-xs px-3 py-1.5 rounded-lg border border-theme-border hover:bg-theme-gold hover:text-black transition-colors inline-flex items-center gap-1.5"
                      >
                        <span>{language === 'en' ? 'Open' : language === 'tj' ? 'Кушодан' : 'Открыть'}</span>
                        <ArrowUpRight size={13} />
                      </a>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* TAB: Questionnaire */}
          {activeTab === 'questionnaire' && (
            <div className="space-y-5">
              <div className="border-l-2 border-theme-gold pl-4 py-1">
                <span className="font-mono text-xs text-theme-goldText tracking-widest uppercase">
                  {language === 'en' ? 'Your Opinion Matters' : language === 'tj' ? 'Андешаи шумо муҳим аст' : 'Ваше мнение важно'}
                </span>
                <h3 className="text-xl font-medium text-theme-text tracking-tight mt-1">
                  {language === 'en' ? 'Citizen Survey' : language === 'tj' ? 'Саволномаи шаҳрвандон' : 'Анкета граждан'}
                </h3>
              </div>

              {questionnaireSent ? (
                <div className="p-6 rounded-xl bg-theme-surface border border-emerald-400/40 text-center">
                  <CheckCircle2 size={28} className="text-emerald-400 mx-auto mb-2" />
                  <div className="text-sm font-medium text-theme-text">
                    {language === 'en' ? 'Thank you! Your response has been received.' : language === 'tj' ? 'Ташаккур! Ҷавоби шумо қабул шуд.' : 'Спасибо! Ваш ответ получен.'}
                  </div>
                </div>
              ) : (
                <div className="p-5 rounded-xl surface-nest border space-y-4">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <input
                      type="text"
                      value={questionnaireForm.name}
                      onChange={(e) => setQuestionnaireForm({ ...questionnaireForm, name: e.target.value })}
                      placeholder={language === 'en' ? 'Full name' : language === 'tj' ? 'Ному насаб' : 'ФИО'}
                      className="w-full bg-theme-bg border border-theme-border rounded-xl px-4 py-2.5 text-xs text-theme-text placeholder-theme-textMuted focus:outline-none focus:border-theme-gold font-mono transition-colors"
                    />
                    <input
                      type="tel"
                      inputMode="tel"
                      autoComplete="tel"
                      maxLength={19}
                      value={questionnaireForm.phone}
                      onChange={(e) => setQuestionnaireForm({ ...questionnaireForm, phone: formatTjPhone(e.target.value) })}
                      placeholder={language === 'en' ? 'Phone +992 (XX) XXX-XX-XX' : language === 'tj' ? 'Телефон +992 (XX) XXX-XX-XX' : 'Телефон +992 (XX) XXX-XX-XX'}
                      className="w-full bg-theme-bg border border-theme-border rounded-xl px-4 py-2.5 text-xs text-theme-text placeholder-theme-textMuted focus:outline-none focus:border-theme-gold font-mono transition-colors"
                    />
                  </div>
                  <input
                    type="text"
                    value={questionnaireForm.topic}
                    onChange={(e) => setQuestionnaireForm({ ...questionnaireForm, topic: e.target.value })}
                    placeholder={language === 'en' ? 'Topic (optional)' : language === 'tj' ? 'Мавзӯъ (ихтиёрӣ)' : 'Тема (необязательно)'}
                    className="w-full bg-theme-bg border border-theme-border rounded-xl px-4 py-2.5 text-xs text-theme-text placeholder-theme-textMuted focus:outline-none focus:border-theme-gold font-mono transition-colors"
                  />
                  <div>
                    <div className="font-mono text-2xs text-theme-textSec uppercase tracking-wider mb-2">
                      {language === 'en' ? 'Rate court services (1-5)' : language === 'tj' ? 'Хизматрасонии судҳоро баҳо диҳед (1-5)' : 'Оцените работу судов (1-5)'}
                    </div>
                    <div className="flex items-center gap-1.5">
                      {[1, 2, 3, 4, 5].map((r) => (
                        <button
                          key={r}
                          type="button"
                          onClick={() => setQuestionnaireForm({ ...questionnaireForm, rating: r })}
                          aria-label={`rating ${r}`}
                          className={`p-1.5 rounded-lg border transition-colors ${
                            questionnaireForm.rating >= r
                              ? 'border-theme-gold text-theme-gold'
                              : 'border-theme-border text-theme-textMuted'
                          }`}
                        >
                          <Star size={16} fill={questionnaireForm.rating >= r ? 'currentColor' : 'none'} />
                        </button>
                      ))}
                    </div>
                  </div>
                  <textarea
                    value={questionnaireForm.message}
                    onChange={(e) => setQuestionnaireForm({ ...questionnaireForm, message: e.target.value })}
                    placeholder={language === 'en' ? 'Your message (optional)' : language === 'tj' ? 'Паёми шумо (ихтиёрӣ)' : 'Ваше сообщение (необязательно)'}
                    rows={4}
                    className="w-full bg-theme-bg border border-theme-border rounded-xl px-4 py-2.5 text-xs text-theme-text placeholder-theme-textMuted focus:outline-none focus:border-theme-gold font-sans transition-colors resize-none"
                  />
                  <button
                    type="button"
                    onClick={submitQuestionnaire}
                    disabled={questionnaireForm.name.trim().length < 2}
                    className="inline-flex items-center gap-2 rounded-xl border border-theme-gold bg-theme-gold/15 px-5 py-2.5 font-mono text-xs uppercase tracking-wider text-theme-text transition-all hover:bg-theme-gold hover:text-black disabled:opacity-40 disabled:pointer-events-none"
                  >
                    <Send size={13} />
                    <span>{language === 'en' ? 'Submit' : language === 'tj' ? 'Фиристодан' : 'Отправить'}</span>
                  </button>
                </div>
              )}
            </div>
          )}

          {/* TAB 6: Docs / Templates */}
          {activeTab === 'docs' && (
            <div className="space-y-5">
              <div className="border-l-2 border-theme-gold pl-4 py-1">
                <span className="font-mono text-xs text-theme-goldText tracking-widest uppercase">
                  {t('appeals.docsTitle')}
                </span>
                <h3 className="text-xl font-medium text-theme-text tracking-tight mt-1">
                  {language === 'en' ? 'Procedural Claims & Document Templates' : language === 'tj' ? 'Ҳуҷҷатҳои намунавӣ ва аризаҳо' : 'Образцы процессуальных заявлений и бланков'}
                </h3>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
                {loadingActs ? (
                  <div className="text-center py-4 text-theme-textSec font-mono text-xs col-span-2">{loadingText}</div>
                ) : acts.length === 0 ? (
                  <div className="text-center py-4 text-theme-textSec font-mono text-xs col-span-2">No documents found</div>
                ) : acts.slice(0, 8).map((doc) => (
                  <div
                    key={doc.id}
                    className="p-4 rounded-xl surface-nest border hover:border-theme-gold transition-all flex flex-col justify-between shadow-xs"
                  >
                    <div>
                      <div className="flex items-center justify-between font-mono text-2xs text-theme-textMuted mb-1.5">
                        <span className="text-theme-gold">{doc.category}</span>
                        <span>DOCX</span>
                      </div>
                      <h4 className="text-xs sm:text-sm font-medium text-theme-text mb-2">
                        {language === 'en' ? (doc.title_en || doc.title_ru) : language === 'tj' ? doc.title_tj : doc.title_ru}
                      </h4>
                    </div>

                    <div className="mt-3 pt-2 border-t border-theme-border flex items-center justify-between">
                      <button
                        type="button"
                        onClick={() => handleSimulateDownload(doc.id)}
                        className="font-mono text-xs px-3 py-1.5 rounded-lg border border-theme-border hover:bg-theme-gold hover:text-black transition-colors flex items-center gap-1.5"
                      >
                        {downloadedDocId === doc.id ? (
                          <>
                            <CheckCircle2 size={13} className="text-emerald-400" />
                            <span>{language === 'en' ? 'Downloaded' : language === 'tj' ? 'Боргирӣ шуд' : 'Скачано'}</span>
                          </>
                        ) : (
                          <>
                            <FileDown size={13} />
                            <span>{language === 'en' ? 'Download' : language === 'tj' ? 'Боргирӣ' : 'Скачать бланк'}</span>
                          </>
                        )}
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* TAB 7: E-Sud */}
          {activeTab === 'esud' && (
            <div className="space-y-6">
              <div className="border-l-2 border-theme-gold pl-4 py-1">
                <span className="font-mono text-xs text-theme-goldText tracking-widest uppercase">
                  {t('eservices.badge')}
                </span>
                <h3 className="text-xl font-medium text-theme-text tracking-tight mt-1">
                  {t('eservices.title1')} {t('eservices.title2')}
                </h3>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div className="p-4 rounded-xl surface-nest border shadow-xs">
                  <div className="font-mono text-xs text-theme-text font-medium mb-1.5 flex items-center gap-2">
                    <FileText size={15} className="text-cyan-400" />
                    <span>01. {language === 'en' ? 'Claim Filing' : language === 'tj' ? 'Пешниҳоди даъво' : 'Подача иска'}</span>
                  </div>
                  <p className="text-xs text-theme-textSec">
                    {t('eservices.service1Desc')}
                  </p>
                </div>

                <div className="p-4 rounded-xl surface-nest border shadow-xs">
                  <div className="font-mono text-xs text-theme-text font-medium mb-1.5 flex items-center gap-2">
                    <Search size={15} className="text-theme-gold" />
                    <span>02. {language === 'en' ? 'Case Tracking' : language === 'tj' ? 'Пайгирии парванда' : 'Трекинг дела'}</span>
                  </div>
                  <p className="text-xs text-theme-textSec">
                    {t('eservices.service2Desc')}
                  </p>
                </div>

                <div className="p-4 rounded-xl surface-nest border shadow-xs">
                  <div className="font-mono text-xs text-theme-text font-medium mb-1.5 flex items-center gap-2">
                    <Shield size={15} className="text-emerald-400" />
                    <span>03. {language === 'en' ? 'Personal Cabinet' : language === 'tj' ? 'Утоқи шахсӣ' : 'Личный кабинет'}</span>
                  </div>
                  <p className="text-xs text-theme-textSec">
                    {language === 'en'
                      ? 'Secure digital dashboard for case rulings, transcripts, and notifications.'
                      : language === 'tj'
                      ? 'Дастрасӣ ба нусхаҳои электронии ҳалномаҳо ва санадҳои судӣ.'
                      : 'Доступ к электронным копиям решений, аудиопротоколам и судебным извещениям.'}
                  </p>
                </div>
              </div>
            </div>
          )}

          {/* TAB 8: Appeals & State Duty */}
          {activeTab === 'appeals' && (
            <div className="space-y-6">
              <div className="border-l-2 border-theme-gold pl-4 py-1">
                <span className="font-mono text-xs text-theme-goldText tracking-widest uppercase">
                  {t('appeals.badge')}
                </span>
                <h3 className="text-xl font-medium text-theme-text tracking-tight mt-1">
                  {t('appeals.receptionTitle')}
                </h3>
              </div>

              {/* State duty lives in its own tab (one place, one instance);
                  this card links straight there. */}
              <div className="surface-nest flex flex-col gap-3 rounded-2xl border border-theme-border p-4 sm:flex-row sm:items-center sm:justify-between">
                <div className="min-w-0">
                  <p className="font-mono text-xs uppercase tracking-wider text-theme-goldText">
                    {language === 'tj' ? 'Боҷи давлатӣ' : language === 'en' ? 'State duty' : 'Государственная пошлина'}
                  </p>
                  <p className="mt-1 text-sm text-theme-textSec">
                    {language === 'tj'
                      ? 'Андозаи боҷро барои муроҷиати худ дар ҳисобкунаки махсус ҳисоб кунед.'
                      : language === 'en'
                        ? 'Calculate the duty for your filing in the dedicated calculator.'
                        : 'Рассчитайте размер пошлины для вашего обращения в специальном калькуляторе.'}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => onSelectTab('duties')}
                  className="btn-primary min-h-[44px] shrink-0 justify-center text-xs"
                >
                  {language === 'tj' ? 'Ҳисоб кардани боҷ' : language === 'en' ? 'Calculate duty' : 'Рассчитать пошлину'}
                </button>
              </div>

              {/* Appeal Form */}
              <div className="p-5 rounded-xl surface-nest border space-y-4 shadow-xs">
                <div className="flex items-center gap-2 font-mono text-xs text-theme-text uppercase tracking-wider">
                  <Send size={16} className="text-theme-gold" />
                  <span>{t('appeals.ctaSubmitAppeal')}</span>
                </div>

                {appealSubmitted ? (
                  <div className="p-4 rounded-xl bg-emerald-950/30 border border-emerald-500/30 text-emerald-300 text-xs font-mono space-y-1">
                    <div>{t('appeals.successMessage')}</div>
                    {appealId != null && <div>№ {appealId}</div>}
                  </div>
                ) : (
                  <form onSubmit={submitAppeal} className="space-y-3">
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <input
                        required
                        minLength={2}
                        type="text"
                        name="fullName"
                        placeholder={t('appeals.fullName')}
                        className="bg-theme-bg border border-theme-border rounded-xl px-4 py-2.5 text-xs text-theme-text font-mono placeholder-theme-textMuted focus:outline-none focus:border-theme-gold"
                      />
                      <input
                        required
                        minLength={19}
                        maxLength={19}
                        type="tel"
                        inputMode="tel"
                        autoComplete="tel"
                        name="phone"
                        onInput={maskTjPhoneInput}
                        placeholder={t('appeals.phone')}
                        className="bg-theme-bg border border-theme-border rounded-xl px-4 py-2.5 text-xs text-theme-text font-mono placeholder-theme-textMuted focus:outline-none focus:border-theme-gold"
                      />
                    </div>
                    <textarea
                      required
                      minLength={10}
                      rows={3}
                      name="message"
                      placeholder={t('appeals.appealText')}
                      className="w-full bg-theme-bg border border-theme-border rounded-xl px-4 py-2.5 text-xs text-theme-text font-mono placeholder-theme-textMuted focus:outline-none focus:border-theme-gold"
                    />
                    {appealError && (
                      <div role="alert" className="p-3 rounded-xl border border-red-500/30 bg-red-950/40 text-red-300 text-xs font-mono">
                        {appealError}
                      </div>
                    )}
                    <button
                      type="submit"
                      disabled={appealSending}
                      className="rounded-full bg-theme-gold text-black px-6 py-2.5 font-mono text-xs uppercase tracking-wider font-bold hover:shadow-theme-glow transition-all disabled:opacity-50"
                    >
                      {appealSending ? '…' : t('appeals.send')}
                    </button>
                  </form>
                )}
              </div>
            </div>
          )}

          {/* TAB 9: Contacts */}
          {activeTab === 'contacts' && (
            <div className="space-y-6">
              <div className="border-l-2 border-theme-gold pl-4 py-1">
                <span className="font-mono text-xs text-theme-goldText tracking-widest uppercase">
                  {t('contacts.badge')}
                </span>
                <h3 className="text-xl font-medium text-theme-text tracking-tight mt-1">
                  {t('contacts.title1')} {t('contacts.title2')}
                </h3>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="p-4 rounded-xl surface-nest border space-y-3 shadow-xs">
                  <div className="flex items-center gap-2 font-mono text-xs text-theme-text uppercase tracking-wider">
                    <Calendar size={16} className="text-theme-gold" />
                    <span>{language === 'en' ? 'Reception Schedule' : language === 'tj' ? 'Қабули шахсии шаҳрвандон' : 'Личный приём граждан'}</span>
                  </div>
                  <div className="space-y-2 text-xs text-theme-textSec">
                    <div className="flex justify-between border-b border-theme-border pb-1">
                      <span>{language === 'en' ? 'Chief Justice' : language === 'tj' ? 'Раиси Суди Олӣ' : 'Председатель Верховного суда'}</span>
                      <span className="font-mono text-theme-text">Вторник / Душанбе 09:00–12:00</span>
                    </div>
                  </div>
                </div>

                <div className="p-4 rounded-xl surface-nest border space-y-3 shadow-xs">
                  <div className="flex items-center gap-2 font-mono text-xs text-theme-text uppercase tracking-wider">
                    <MapPin size={16} className="text-cyan-400" />
                    <span>{t('nav.contacts')}</span>
                  </div>
                  <div className="space-y-2 text-xs text-theme-textSec">
                    <div className="flex items-start gap-2">
                      <MapPin size={14} className="text-theme-textMuted shrink-0 mt-0.5" />
                      <span>{t('contacts.legalAddressValue')}</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <Phone size={14} className="text-theme-textMuted shrink-0" />
                      <span className="font-mono">+992 (37) 233-14-15</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <Mail size={14} className="text-theme-textMuted shrink-0" />
                      <span className="font-mono">info@sud.tj</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}

        </div>

        {/* Footer info strip */}
        <div className="px-6 py-3 border-t border-theme-border bg-[var(--bg-primary)] flex flex-col sm:flex-row items-center justify-between text-2xs font-mono text-theme-textSec gap-2">
          <span>{t('contacts.copyright')} • SUD.TJ</span>
          <span>© {new Date().getFullYear()}</span>
        </div>
      </div>
    </div>
  );
};
