import React, { useState, useMemo } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Search, 
  SlidersHorizontal, 
  RotateCcw, 
  Building, 
  UserCheck, 
  ArrowRight
} from 'lucide-react';
import { useLanguage } from '../../context/LanguageContext';
import { Reveal } from '../Reveal';
import { CaseDashboard } from './CaseDashboard';
import { MOCK_CASES, type CaseRecord } from './caseData';

export type { CaseRecord } from './caseData';
export { MOCK_CASES } from './caseData';

interface CaseSearchEngineProps {
  onSelectCase: (caseItem: CaseRecord) => void;
  onNewFiling?: () => void;
  showSearch?: boolean;
  showMyCases?: boolean;
}

export const CaseSearchEngine: React.FC<CaseSearchEngineProps> = ({
  onSelectCase,
  onNewFiling,
  showSearch = true,
  showMyCases = true,
}) => {
  const { language } = useLanguage();
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [selectedStatus, setSelectedStatus] = useState<string>('all');
  const [showFilters, setShowFilters] = useState(false);

  const filteredCases = useMemo(() => {
    return MOCK_CASES.filter((c) => {
      const matchCategory = selectedCategory === 'all' || c.category === selectedCategory;
      const matchStatus = selectedStatus === 'all' || c.status === selectedStatus;
      
      const query = searchQuery.trim().toLowerCase();
      if (!query) return matchCategory && matchStatus;

      const matchNum = c.caseNumber.toLowerCase().includes(query);
      const matchParties = 
        c.partiesRu.toLowerCase().includes(query) ||
        c.partiesTj.toLowerCase().includes(query) ||
        c.partiesEn.toLowerCase().includes(query);
      const matchCourt = 
        c.courtRu.toLowerCase().includes(query) ||
        c.courtTj.toLowerCase().includes(query) ||
        c.courtEn.toLowerCase().includes(query);
      const matchJudge = 
        c.judgeRu.toLowerCase().includes(query) ||
        c.judgeTj.toLowerCase().includes(query) ||
        c.judgeEn.toLowerCase().includes(query);

      return matchCategory && matchStatus && (matchNum || matchParties || matchCourt || matchJudge);
    });
  }, [searchQuery, selectedCategory, selectedStatus]);

  const handleReset = () => {
    setSearchQuery('');
    setSelectedCategory('all');
    setSelectedStatus('all');
  };

  const getStatusColor = (status: CaseRecord['status']) => {
    switch (status) {
      case 'registered': return 'bg-status-info/15 text-status-info border-status-info/30 font-semibold';
      case 'assigned': return 'bg-status-warning/15 text-status-warning border-status-warning/30 font-semibold';
      // A scheduled hearing is information, not a fifth colour. This used to be
      // purple, which is not in the brand and read as "error" to half the room.
      case 'hearing_scheduled': return 'bg-status-info/15 text-status-info border-status-info/30 font-semibold';
      case 'decision_rendered': return 'bg-status-success/15 text-status-success border-status-success/30 font-semibold';
      case 'appealed': return 'bg-status-warning/20 text-status-warning border-status-warning/40 font-semibold';
      default: return 'bg-theme-bg text-theme-textMuted border-theme-border';
    }
  };

  return (
    <section id="case-search" className="relative py-9 sm:py-12 px-4 md:px-6 site-container select-none">
      <div className="surface surface-panel p-5 sm:p-6 md:p-7 shadow-2xl relative overflow-hidden">

        {/* Subtle decorative glow */}
        <div className="absolute top-0 right-1/4 w-72 h-72 rounded-full bg-theme-gold/10 blur-3xl pointer-events-none" />

        {/* Unified Section Header — search and personal cases share one pod */}
        <Reveal delay={50}>
          <div className="flex flex-col items-stretch gap-4 mb-6 text-left">
            <div className="title-pod title-pod--left w-full px-4 py-4 sm:px-5 sm:py-5 md:px-6 md:py-6 text-left">
              <div className="flex flex-wrap items-center justify-start gap-2 font-mono text-xs text-theme-goldText mb-2 uppercase tracking-wider text-left">
                <Search size={14} />
                <span>
                  {showSearch
                    ? language === 'tj'
                      ? 'ФЕҲРИСТИ МУТТАТҲИДИ СУДӢ'
                      : language === 'en'
                        ? 'UNIVERSAL SEARCH'
                        : 'ЕДИНЫЙ РЕЕСТР ДЕЛ'
                    : language === 'tj'
                      ? 'КАБИНЕТИ ШАХСӢ'
                      : language === 'en'
                        ? 'CITIZEN WORKSPACE'
                        : 'ЛИЧНЫЙ КАБИНЕТ'}
                </span>
              </div>
              <h2 className="w-full text-left text-2xl sm:text-3xl md:text-4xl font-semibold text-theme-text tracking-tight">
                {showSearch
                  ? language === 'tj'
                    ? 'Ҷустуҷӯи парвандаи судӣ'
                    : language === 'en'
                      ? 'Find Court Case'
                      : 'Найти судебное дело'
                  : language === 'tj'
                    ? 'Парвандаҳои ман'
                    : language === 'en'
                      ? 'My Cases Dashboard'
                      : 'Мои дела в производстве'}
              </h2>
            </div>
            <p className="w-full text-left text-xs sm:text-sm text-theme-textMuted">
              {showSearch
                ? language === 'tj'
                  ? 'Ҷустуҷӯ аз рӯи рақами парванда, иштирокчӣ, номи суд ё судя ва кабинети шахсӣ бо парвандаҳои фаъоли шумо дар як бахш'
                  : language === 'en'
                    ? 'Search by Case ID, litigant name, court or judge and track your active cases in one workspace'
                    : 'Поиск по номеру дела, участнику процесса, суду или судье и личный кабинет с вашими активными делами в одном разделе'
                : language === 'tj'
                  ? 'Парвандаҳои фаъоли шумо ва амалҳои ояндаи мурофиавӣ'
                  : language === 'en'
                    ? 'Your active proceedings and next procedural actions'
                    : 'Ваши активные дела и следующие процессуальные действия'}
            </p>
          </div>
        </Reveal>

        {showSearch && (
          <>
            {/* Main Search Input Bar */}
            <div className="relative mb-4">
              <div className="flex flex-col sm:flex-row items-stretch gap-2.5">
                <div className="relative flex-1">
                  <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-theme-textMuted" size={18} />
                  <input
                    type="text"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    aria-label={
                      language === 'tj'
                        ? 'Ҷустуҷӯи парванда: рақам, иштирокчӣ, суд ё судя'
                        : language === 'en'
                        ? 'Search cases: case ID, party, court or judge'
                        : 'Поиск дел: номер, участник, суд или судья'
                    }
                    placeholder={
                      language === 'tj'
                        ? 'Рақами парванда (01-1234/26) / Иштирокчӣ / Суд / Судя...'
                        : language === 'en'
                        ? 'Case ID (01-1234/26) / Party / Court / Judge...'
                        : 'Номер дела (01-1234/26) / Участник / Суд / Судья...'
                    }
                    className="w-full h-12 sm:h-14 pl-12 pr-4 rounded-2xl bg-theme-bg/80 border border-theme-border text-theme-text placeholder:text-theme-textMuted text-sm font-sans focus:outline-none focus:border-theme-gold focus:ring-2 focus:ring-theme-gold/20 transition-all"
                  />
                  {searchQuery && (
                    <button
                      type="button"
                      onClick={() => setSearchQuery('')}
                      className="absolute right-4 top-1/2 -translate-y-1/2 text-xs font-mono text-theme-textMuted hover:text-theme-text"
                    >
                      {language === 'tj' ? 'Тоза' : language === 'en' ? 'Clear' : 'Очистить'}
                    </button>
                  )}
                </div>

                <div className="flex items-center justify-center gap-2">
                  <button
                    type="button"
                    onClick={() => setShowFilters(!showFilters)}
                    className={`h-12 sm:h-14 px-4 sm:px-5 rounded-2xl border flex items-center gap-2 font-mono text-xs transition-all ${
                      showFilters || selectedCategory !== 'all' || selectedStatus !== 'all'
                        ? 'bg-theme-gold/15 border-theme-gold text-theme-goldText font-bold'
                        : 'bg-theme-bg/80 border-theme-border text-theme-textSec hover:border-theme-borderHover hover:text-theme-text'
                    }`}
                  >
                    <SlidersHorizontal size={16} />
                    <span>{language === 'tj' ? 'Филтрҳо' : language === 'en' ? 'Filters' : 'Фильтры'}</span>
                    {(selectedCategory !== 'all' || selectedStatus !== 'all') && (
                      <span className="w-2 h-2 rounded-full bg-theme-gold" />
                    )}
                  </button>

                  <button
                    type="button"
                    className="btn-primary h-12 sm:h-14 px-6 shrink-0"
                  >
                    <span>{language === 'tj' ? 'Ҷустуҷӯ' : language === 'en' ? 'Search' : 'Найти'}</span>
                    <ArrowRight size={15} />
                  </button>
                </div>
              </div>
            </div>

            {/* Expandable Advanced Filters Drawer */}
            <AnimatePresence>
              {showFilters && (
                <motion.div
                  initial={{ height: 0, opacity: 0 }}
                  animate={{ height: 'auto', opacity: 1 }}
                  exit={{ height: 0, opacity: 0 }}
                  className="overflow-hidden mb-6 pt-2 pb-1 border-b border-theme-border/40"
                >
                  <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3.5 pt-3 pb-4">
                    {/* Category */}
                    <div>
                      <label className="block text-left font-mono text-2xs uppercase text-theme-textMuted mb-1.5">
                        {language === 'tj' ? 'Категорияи парванда' : language === 'en' ? 'Category' : 'Категория дела'}
                      </label>
                      <select
                        value={selectedCategory}
                        onChange={(e) => setSelectedCategory(e.target.value)}
                        className="w-full h-10 px-3 rounded-xl bg-theme-bg border border-theme-border text-theme-text text-xs focus:outline-none focus:border-theme-gold"
                      >
                        <option value="all">{language === 'tj' ? 'Ҳамаи категорияҳо' : language === 'en' ? 'All categories' : 'Все категории'}</option>
                        <option value="civil">{language === 'tj' ? 'Гражданӣ' : language === 'en' ? 'Civil' : 'Гражданское'}</option>
                        <option value="economic">{language === 'tj' ? 'Иқтисодӣ' : language === 'en' ? 'Commercial' : 'Экономическое'}</option>
                        <option value="family">{language === 'tj' ? 'Оилавӣ' : language === 'en' ? 'Family' : 'Семейное'}</option>
                        <option value="admin">{language === 'tj' ? 'Маъмурӣ' : language === 'en' ? 'Administrative' : 'Административное'}</option>
                        <option value="criminal">{language === 'tj' ? 'Ҷиноятӣ' : language === 'en' ? 'Criminal' : 'Уголовное'}</option>
                      </select>
                    </div>

                    {/* Status */}
                    <div>
                      <label className="block text-left font-mono text-2xs uppercase text-theme-textMuted mb-1.5">
                        {language === 'tj' ? 'Ҳолати мурофиа' : language === 'en' ? 'Status' : 'Статус производства'}
                      </label>
                      <select
                        value={selectedStatus}
                        onChange={(e) => setSelectedStatus(e.target.value)}
                        className="w-full h-10 px-3 rounded-xl bg-theme-bg border border-theme-border text-theme-text text-xs focus:outline-none focus:border-theme-gold"
                      >
                        <option value="all">{language === 'tj' ? 'Ҳамаи ҳолатҳо' : language === 'en' ? 'All statuses' : 'Все статусы'}</option>
                        <option value="registered">{language === 'tj' ? 'Бақайдгирифта' : language === 'en' ? 'Registered' : 'Зарегистрировано'}</option>
                        <option value="assigned">{language === 'tj' ? 'Дар баррасӣ' : language === 'en' ? 'Admitted' : 'В производстве'}</option>
                        <option value="hearing_scheduled">{language === 'tj' ? 'Маҷлис таъин шуд' : language === 'en' ? 'Hearing Scheduled' : 'Назначено заседание'}</option>
                        <option value="decision_rendered">{language === 'tj' ? 'Ҳалнома қабул шуд' : language === 'en' ? 'Decision Rendered' : 'Решение вынесено'}</option>
                      </select>
                    </div>

                    {/* Reset Filters */}
                    <div className="flex items-end">
                      <button
                        type="button"
                        onClick={handleReset}
                        className="w-full h-10 px-3 rounded-xl border border-theme-border bg-theme-bg/60 hover:bg-theme-surface text-theme-textSec flex items-center justify-center gap-1.5 font-mono text-xs transition-colors"
                      >
                        <RotateCcw size={13} />
                        <span>{language === 'tj' ? 'Тозакунӣ' : language === 'en' ? 'Reset Filters' : 'Сбросить фильтры'}</span>
                      </button>
                    </div>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>

            {/* Results List */}
            <div className="mt-6 space-y-3.5">
              <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-2 font-mono text-xs text-theme-textMuted px-1 mb-2 text-left">
                <span className="w-full text-left sm:w-auto sm:flex-1">
                  {language === 'tj' ? `Ёфт шуд: ${filteredCases.length}` : language === 'en' ? `Results found: ${filteredCases.length}` : `Найдено записей: ${filteredCases.length}`}
                </span>
                <span
                  className="text-2xs text-theme-goldText"
                  title={
                    language === 'tj'
                      ? 'Маълумоти намоишӣ, на феҳристи воқеӣ'
                      : language === 'en'
                        ? 'Demo dataset, not the live registry'
                        : 'Демо-данные, а не живой реестр'
                  }
                >
                  SUD.TJ // DEMO LEDGER
                </span>
              </div>

              {filteredCases.length === 0 ? (
                <div className="p-8 text-left rounded-2xl border border-dashed border-theme-border bg-theme-bg/40 text-theme-textMuted text-xs font-mono">
                  {language === 'tj'
                    ? 'Парванда бо ин нишондодҳо ёфт нашуд. Лутфан дархостро дақиқ намоед.'
                    : language === 'en'
                    ? 'No cases found matching your criteria. Try adjusting your query or filters.'
                    : 'По вашему запросу судебных дел не найдено. Уточните критерии поиска.'}
                </div>
              ) : (
                filteredCases.map((caseItem) => (
                  <motion.div
                    key={caseItem.id}
                    whileHover={{ scale: 1.006 }}
                    onClick={() => onSelectCase(caseItem)}
                    className="p-4 sm:p-5 rounded-2xl border surface-nest hover:bg-theme-surfaceHover hover:border-theme-borderHover transition-all duration-200 cursor-pointer shadow-sm flex flex-col items-stretch justify-start gap-3 group text-left"
                  >
                    <div className="flex flex-wrap items-center justify-start gap-2">
                      <span className="font-mono text-xs font-bold text-theme-text bg-theme-surface px-2.5 py-0.5 rounded-lg border border-theme-border">
                        {caseItem.caseNumber}
                      </span>
                      <span className={`font-mono text-2xs px-2 py-0.5 rounded-full border ${getStatusColor(caseItem.status)}`}>
                        {language === 'tj' ? caseItem.statusTj : language === 'en' ? caseItem.statusEn : caseItem.statusRu}
                      </span>
                      <span className="font-mono text-2xs text-theme-textMuted">
                        {caseItem.registrationDate}
                      </span>
                    </div>

                    {/* h3, not h4: each result sits directly under the section's
                        h2, so h4 skipped a level and broke the document outline. */}
                    <h3 className="w-full text-left text-sm sm:text-base font-semibold text-theme-text group-hover:text-theme-goldText transition-colors leading-snug">
                      {language === 'tj' ? caseItem.partiesTj : language === 'en' ? caseItem.partiesEn : caseItem.partiesRu}
                    </h3>

                    <div className="flex w-full flex-col sm:flex-row flex-wrap items-start sm:items-center justify-start gap-y-1 gap-x-4 text-xs text-theme-textSec text-left">
                      <span className="flex items-center justify-start gap-1 text-left">
                        <Building size={12} className="text-theme-goldText shrink-0" />
                        <span className="break-words">{language === 'tj' ? caseItem.courtTj : language === 'en' ? caseItem.courtEn : caseItem.courtRu}</span>
                      </span>
                      <span className="flex items-center justify-start gap-1 text-left">
                        <UserCheck size={12} className="text-theme-gold shrink-0" />
                        <span>{language === 'tj' ? caseItem.judgeTj : language === 'en' ? caseItem.judgeEn : caseItem.judgeRu}</span>
                      </span>
                    </div>

                    <div className="w-full flex flex-col items-start justify-start gap-1.5 border-t border-theme-border/40 pt-3 text-left">
                      {caseItem.nextHearingDate && caseItem.nextHearingDate !== '—' && (
                        <div className="text-left">
                          <div className="font-mono text-2xs text-theme-textMuted uppercase">
                            {language === 'tj' ? 'Маҷлиси навбатӣ' : language === 'en' ? 'Next Session' : 'Следующее заседание'}
                          </div>
                          <div className="font-mono text-xs font-semibold text-theme-goldText">
                            {caseItem.nextHearingDate}
                          </div>
                        </div>
                      )}
                      <div className="btn-outline text-xs group-hover:border-theme-gold group-hover:text-theme-goldText">
                        <span>{language === 'tj' ? 'Муфассал' : language === 'en' ? 'View Case' : 'Открыть дело'}</span>
                        <ArrowRight size={12} />
                      </div>
                    </div>
                  </motion.div>
                ))
              )}
            </div>
          </>
        )}

        {/* Personal case workspace — merged into the same panel as the search */}
        {showMyCases && onNewFiling && (
          <div className={showSearch ? 'mt-8 border-t border-theme-border/50 pt-8' : ''}>
            <CaseDashboard onSelectCase={onSelectCase} onNewFiling={onNewFiling} embedded />
          </div>
        )}
      </div>
    </section>
  );
};
