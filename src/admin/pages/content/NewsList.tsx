import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Plus, Search, Trash2, Edit } from 'lucide-react';
import { AdminButton } from '../../components/ui/AdminButton';
import { AdminBadge } from '../../components/ui/AdminBadge';
import { AdminTable, AdminTableColumn } from '../../components/ui/AdminTable';
import { AdminTabs } from '../../components/ui/AdminTabs';
import { AdminSelect } from '../../components/ui/AdminSelect';
import { apiFetch } from '../../context/adminHttp';

interface ContentItem {
  id: number;
  type: string;
  slug: string;
  title_ru: string;
  title_tj?: string;
  title_en?: string;
  status: 'draft' | 'pending' | 'published' | 'scheduled' | 'archived';
  category?: string;
  published_at?: string;
  author_name?: string;
  updated_at: string;
}

// Content types served by /api/admin/content. The site publishes all four;
// the list used to request type=news only, hiding announcements, vacancies and
// the journal from editors.
const CONTENT_TYPE_OPTIONS = [
  { value: 'all', label: 'Все типы публикаций' },
  { value: 'news', label: 'Новости' },
  { value: 'announcement', label: 'Объявления' },
  { value: 'vacancy', label: 'Вакансии' },
  { value: 'journal', label: 'Журнал' },
];

const TYPE_LABEL: Record<string, string> = {
  news: 'Новость',
  announcement: 'Объявление',
  vacancy: 'Вакансия',
  journal: 'Журнал',
  page: 'Страница',
  act: 'Акт',
};

export const NewsList: React.FC = () => {
  const navigate = useNavigate();
  const [items, setItems] = useState<ContentItem[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('all');
  const [contentType, setContentType] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');

  const fetchNews = async () => {
    setIsLoading(true);
    try {
      const params = new URLSearchParams();
      if (contentType !== 'all') params.set('type', contentType);
      if (activeTab !== 'all') params.set('status', activeTab);
      if (searchQuery.trim()) params.set('search', searchQuery.trim());
      const qs = params.toString();
      const res = await apiFetch(`/api/admin/content${qs ? `?${qs}` : ''}`);
      if (res.ok) {
        const data = await res.json();
        setItems(data.items || []);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchNews();
  }, [activeTab, contentType, searchQuery]);

  const handleDelete = async (id: number, e: React.MouseEvent) => {
    e.stopPropagation();
    if (!confirm('Вы уверены, что хотите переместить публикацию в архив/удаленные?')) return;
    try {
      const res = await apiFetch(`/api/admin/content/${id}`, {
        method: 'DELETE',
      });
      if (res.ok) {
        fetchNews();
      }
    } catch (err) {
      console.error(err);
    }
  };

  const tabs = [
    { id: 'all', label: 'Все публикации', count: items.length },
    { id: 'published', label: 'Опубликовано' },
    { id: 'draft', label: 'Черновики' },
    { id: 'pending', label: 'На проверке' },
    { id: 'scheduled', label: 'Запланировано' },
  ];

  const columns: AdminTableColumn<ContentItem>[] = [
    {
      header: 'Заголовок публикации',
      accessor: (row) => (
        <div className="flex flex-col text-left max-w-md">
          <span className="font-serif font-bold text-sm text-theme-text group-hover:text-theme-goldText transition-colors">
            {row.title_ru}
          </span>
          <span className="font-mono text-2xs text-theme-text mt-0.5">
            /{row.slug} • {TYPE_LABEL[row.type] || row.type}
            {row.category ? ` • ${row.category}` : ''}
          </span>
        </div>
      ),
    },
    {
      header: 'Статус',
      width: '130px',
      accessor: (row) => <AdminBadge variant={row.status} label={row.status.toUpperCase()} />,
    },
    {
      header: 'Автор',
      width: '150px',
      accessor: (row) => (
        <span className="font-mono text-xs text-theme-text">
          {row.author_name || 'Администратор'}
        </span>
      ),
    },
    {
      header: 'Дата публикации',
      width: '140px',
      accessor: (row) => (
        <span className="font-mono text-xs text-theme-text">
          {row.published_at
            ? new Date(row.published_at).toLocaleDateString()
            : 'Не опубликовано'}
        </span>
      ),
    },
    {
      header: 'Действия',
      width: '100px',
      className: 'text-right',
      accessor: (row) => (
        <div className="flex items-center justify-end gap-1.5" onClick={(e) => e.stopPropagation()}>
          <button
            onClick={() => navigate(`/admin/news/${row.id}`)}
            className="p-1.5 rounded-lg text-theme-text hover:text-theme-gold hover:bg-theme-bg/60 transition-colors"
            title="Редактировать"
          >
            <Edit size={15} />
          </button>
          <button
            onClick={(e) => handleDelete(row.id, e)}
            className="p-1.5 rounded-lg text-theme-text hover:text-rose-600 dark:hover:text-rose-400 hover:bg-rose-500/10 transition-colors"
            title="Удалить"
          >
            <Trash2 size={15} />
          </button>
        </div>
      ),
    },
  ];

  return (
    <div className="space-y-6 text-left animate-fadeIn">
      {/* Top Action Bar */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h2 className="font-serif font-bold text-2xl text-theme-text">Публикации и пресс-релизы</h2>
          <p className="font-sans text-xs text-theme-text mt-1">
            Управление новостями, объявлениями, вакансиями и журналом Верховного суда
          </p>
        </div>
        <AdminButton
          variant="primary"
          size="md"
          leftIcon={<Plus size={16} />}
          onClick={() => navigate('/admin/news/new')}
        >
          Создать публикацию
        </AdminButton>
      </div>

      {/* Filter Tabs & Search Filter */}
      <div className="flex flex-col md:flex-row items-stretch md:items-center justify-between gap-4">
        <AdminTabs tabs={tabs} activeTab={activeTab} onChange={setActiveTab} />
        <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 w-full md:w-auto">
          <div className="w-full sm:w-56">
            <AdminSelect
              aria-label="Тип публикации"
              value={contentType}
              onChange={(e) => setContentType(e.target.value)}
              options={CONTENT_TYPE_OPTIONS}
            />
          </div>
          <div className="relative w-full sm:w-72">
            <Search size={15} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-theme-textMuted" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Поиск по публикациям..."
              className="w-full h-11 pl-10 pr-4 rounded-xl bg-theme-bg border border-theme-border text-xs font-sans text-theme-text placeholder-theme-textMuted focus:outline-none focus:border-theme-gold"
            />
          </div>
        </div>
      </div>

      {/* Main Content Table */}
      <AdminTable
        columns={columns}
        data={items}
        keyExtractor={(item) => item.id}
        isLoading={isLoading}
        emptyMessage="Публикаций пока нет"
        onRowClick={(item) => navigate(`/admin/news/${item.id}`)}
      />
    </div>
  );
};
export default NewsList;
