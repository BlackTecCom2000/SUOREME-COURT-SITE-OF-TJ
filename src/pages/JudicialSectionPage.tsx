import React from 'react';
import { Navigate, useNavigate, useParams, useSearchParams } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import { Breadcrumbs } from '../components/Breadcrumbs';
import { JudicialModal, type ModalTab } from '../components/JudicialModal';
import { useLanguage } from '../context/LanguageContext';
import { usePageMeta } from '../hooks/usePageMeta';

const SECTIONS: Record<string, { ru: string; tj: string; en: string; introRu: string; introTj: string; introEn: string }> = {
  plenum: {
    ru: 'Пленум Верховного суда', tj: 'Пленуми Суди Олӣ', en: 'Supreme Court Plenum',
    introRu: 'Постановления Пленума и обобщения судебной практики.', introTj: 'Қарорҳои Пленум ва ҷамъбасти таҷрибаи судӣ.', introEn: 'Plenum resolutions and summaries of judicial practice.',
  },
  structure: {
    ru: 'Структура Верховного суда', tj: 'Сохтори Суди Олӣ', en: 'Supreme Court structure',
    introRu: 'Состав суда, аппарат и основные структурные подразделения.', introTj: 'Ҳайати суд, дастгоҳ ва воҳидҳои асосии сохторӣ.', introEn: 'The Court, its administration and principal departments.',
  },
  collegiums: {
    ru: 'Судебные коллегии', tj: 'Коллегияҳои судӣ', en: 'Judicial collegiums',
    introRu: 'Направления работы коллегий и категории рассматриваемых дел.', introTj: 'Самтҳои кори коллегияҳо ва гурӯҳҳои парвандаҳои баррасишаванда.', introEn: 'The work of the judicial collegiums and the types of cases they hear.',
  },
  presidium: {
    ru: 'Президиум Верховного суда', tj: 'Раёсати Суди Олӣ', en: 'Supreme Court Presidium',
    introRu: 'Полномочия, состав и порядок работы Президиума.', introTj: 'Ваколат, ҳайат ва тартиби кори Раёсат.', introEn: 'The Presidium’s remit, membership and working procedure.',
  },
  history: {
    ru: 'История Верховного суда', tj: 'Таърихи Суди Олӣ', en: 'History of the Supreme Court',
    introRu: 'Ключевые этапы становления судебной системы Таджикистана.', introTj: 'Марҳилаҳои муҳими ташаккули низоми судии Тоҷикистон.', introEn: 'Key milestones in the development of Tajikistan’s judicial system.',
  },
  training: {
    ru: 'Учебный центр судей', tj: 'Маркази таълимии судяҳо', en: 'Judicial Training Center',
    introRu: 'Повышение квалификации и профессиональная подготовка судей.', introTj: 'Баланд бардоштани ихтисос ва омодагии касбии судяҳо.', introEn: 'Continuing education and professional development for judges.',
  },
  legislation: {
    ru: 'Законодательные акты', tj: 'Санадҳои қонунгузорӣ', en: 'Legislation',
    introRu: 'Основные кодексы и нормативные акты Республики Таджикистан.', introTj: 'Кодексҳо ва санадҳои меъёрии асосии Ҷумҳурии Тоҷикистон.', introEn: 'Key codes and regulatory acts of the Republic of Tajikistan.',
  },
  reception: {
    ru: 'Приём граждан', tj: 'Қабули шаҳрвандон', en: 'Citizen reception',
    introRu: 'Порядок личного приёма граждан и график приёма руководства.', introTj: 'Тартиби қабули шахсии шаҳрвандон ва ҷадвали қабули роҳбарият.', introEn: 'How to request an in-person meeting and the leadership reception schedule.',
  },
};

export const JudicialSectionPage: React.FC = () => {
  const { tab = '' } = useParams();
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const { language } = useLanguage();
  const section = SECTIONS[tab];
  const title = section ? (language === 'tj' ? section.tj : language === 'en' ? section.en : section.ru) : '';
  const intro = section ? (language === 'tj' ? section.introTj : language === 'en' ? section.introEn : section.introRu) : '';

  usePageMeta(title, intro);
  if (!section || !title) return <Navigate to="/" replace />;

  return (
    <div className="site-container px-4 md:px-6 page-rhythm text-theme-text">
      <Breadcrumbs items={[
        { label: language === 'en' ? 'About the Court' : language === 'tj' ? 'Дар бораи Суди Олӣ' : 'О Верховном суде', to: '/about' },
        { label: title },
      ]} />
      <div data-cinematic-stage="page" className="mb-6 max-w-3xl">
        <p className="font-mono text-xs text-theme-goldText mb-2">SUD.TJ / {language === 'en' ? 'THE COURT' : language === 'tj' ? 'СУДИ ОЛӢ' : 'ВЕРХОВНЫЙ СУД'}</p>
        <h1 className="public-section-title type-halo text-3xl sm:text-4xl font-medium tracking-tight">{title}</h1>
        <p className="mt-3 max-w-2xl text-sm sm:text-base leading-relaxed text-theme-textSec">{intro}</p>
      </div>
      <JudicialModal
        isOpen
        displayMode="page"
        initialOpenedCollegium={searchParams.get('collegium')}
        activeTab={tab as ModalTab}
        onClose={() => navigate('/')}
        onSelectTab={(next) => navigate(`/court-info/${next}`)}
      />
      <div className="mt-5">
        <button type="button" onClick={() => navigate('/')} className="tap-target inline-flex items-center gap-2 rounded-lg px-3 text-sm text-theme-textSec hover:text-theme-goldText focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-theme-gold">
          <ArrowLeft size={15} aria-hidden="true" />
          {language === 'en' ? 'Back to home' : language === 'tj' ? 'Бозгашт ба саҳифаи асосӣ' : 'На главную'}
        </button>
      </div>
    </div>
  );
};

export default JudicialSectionPage;
