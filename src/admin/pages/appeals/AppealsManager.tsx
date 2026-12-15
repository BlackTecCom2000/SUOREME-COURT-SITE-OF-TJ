import React, { useState, useEffect } from 'react';
import { Search, Phone, Mail, Lock, Handshake, Globe2 } from 'lucide-react';
import { AdminButton } from '../../components/ui/AdminButton';
import { AdminBadge } from '../../components/ui/AdminBadge';
import { AdminTable, AdminTableColumn } from '../../components/ui/AdminTable';
import { AdminDrawer } from '../../components/ui/AdminDrawer';
import { AdminTabs } from '../../components/ui/AdminTabs';
import { AdminSelect } from '../../components/ui/AdminSelect';
import { apiFetch } from '../../context/adminHttp';
import {
  CooperationFormatId,
  CooperationSphereId,
  OrganizationTypeId,
  cooperationFormat,
  cooperationSphere,
  organizationType,
} from '../../../data/courtSupport';

interface Appeal {
  id: number;
  ref_number?: string;
  full_name: string;
  phone: string;
  email?: string;
  subject?: string;
  message: string;
  status: 'new' | 'in_review' | 'assigned' | 'answered' | 'closed';
  assigned_to?: number;
  internal_note?: string;
  created_at: string;
}

interface CooperationOffer {
  id: number;
  organization: string;
  org_type: OrganizationTypeId;
  country?: string;
  website?: string;
  contact_name: string;
  position?: string;
  email: string;
  phone?: string;
  spheres: string;
  formats?: string;
  message: string;
  status: 'new' | 'in_review' | 'assigned' | 'answered' | 'closed';
  internal_note?: string;
  created_at: string;
}

type OfferStatus = 'new' | 'in_review' | 'assigned' | 'answered' | 'closed';

const STATUS_OPTIONS = [
  { value: 'new', label: 'Новое (New)' },
  { value: 'in_review', label: 'В обработке (In Review)' },
  { value: 'assigned', label: 'Назначен исполнитель (Assigned)' },
  { value: 'answered', label: 'Ответ направлен заявителю (Answered)' },
  { value: 'closed', label: 'Дело закрыто в архив (Closed)' },
];

const splitIds = <T extends string>(value?: string): T[] =>
  (value || '')
    .split(',')
    .map((item) => item.trim())
    .filter(Boolean) as T[];

const sphereLabels = (value?: string) =>
  splitIds<CooperationSphereId>(value).map((id) => cooperationSphere(id).titleRu);

const formatLabels = (value?: string) =>
  splitIds<CooperationFormatId>(value).map((id) => cooperationFormat(id).titleRu);

export const AppealsManager: React.FC = () => {
  const [section, setSection] = useState<'appeals' | 'cooperation'>('appeals');

  const [appeals, setAppeals] = useState<Appeal[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedAppeal, setSelectedAppeal] = useState<Appeal | null>(null);
  const [internalNote, setInternalNote] = useState('');
  const [statusUpdate, setStatusUpdate] = useState<OfferStatus>('new');
  const [isSaving, setIsSaving] = useState(false);

  const [offers, setOffers] = useState<CooperationOffer[]>([]);
  const [offersLoading, setOffersLoading] = useState(true);
  const [offerQuery, setOfferQuery] = useState('');
  const [offerTab, setOfferTab] = useState('all');
  const [selectedOffer, setSelectedOffer] = useState<CooperationOffer | null>(null);
  const [offerNote, setOfferNote] = useState('');
  const [offerStatus, setOfferStatus] = useState<OfferStatus>('new');
  const [offerSaving, setOfferSaving] = useState(false);

  const fetchAppeals = async () => {
    setIsLoading(true);
    try {
      const res = await apiFetch('/api/admin/appeals');
      if (res.ok) {
        const data = await res.json();
        setAppeals(data.items || data || []);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setIsLoading(false);
    }
  };

  const fetchOffers = async () => {
    setOffersLoading(true);
    try {
      const res = await apiFetch('/api/admin/cooperation');
      if (res.ok) {
        const data = await res.json();
        setOffers(data.items || data || []);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setOffersLoading(false);
    }
  };

  useEffect(() => {
    fetchAppeals();
    fetchOffers();
  }, []);

  const handleOpenAppeal = (appeal: Appeal) => {
    setSelectedAppeal(appeal);
    setInternalNote(appeal.internal_note || '');
    setStatusUpdate(appeal.status);
  };

  const handleSaveResolution = async () => {
    if (!selectedAppeal) return;
    setIsSaving(true);
    try {
      const res = await apiFetch(`/api/admin/appeals/${selectedAppeal.id}`, {
        method: 'PATCH',
        body: JSON.stringify({
          status: statusUpdate,
          internal_note: internalNote,
        }),
      });

      if (res.ok) {
        setSelectedAppeal(null);
        fetchAppeals();
      }
    } catch (err) {
      console.error(err);
    } finally {
      setIsSaving(false);
    }
  };

  const handleOpenOffer = (offer: CooperationOffer) => {
    setSelectedOffer(offer);
    setOfferNote(offer.internal_note || '');
    setOfferStatus(offer.status);
  };

  const handleSaveOffer = async () => {
    if (!selectedOffer) return;
    setOfferSaving(true);
    try {
      const res = await apiFetch(`/api/admin/cooperation/${selectedOffer.id}`, {
        method: 'PATCH',
        body: JSON.stringify({ status: offerStatus, internal_note: offerNote }),
      });
      if (res.ok) {
        setSelectedOffer(null);
        fetchOffers();
      }
    } catch (err) {
      console.error(err);
    } finally {
      setOfferSaving(false);
    }
  };

  const tabs = [
    { id: 'all', label: 'Все обращения', count: appeals.length },
    { id: 'new', label: 'Новые' },
    { id: 'in_review', label: 'В обработке' },
    { id: 'answered', label: 'Отвечено' },
    { id: 'closed', label: 'Закрыто' },
  ];

  const filteredAppeals = appeals.filter((app) => {
    const matchesSearch =
      app.full_name?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      app.subject?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      app.phone?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      app.ref_number?.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesStatus = activeTab === 'all' || app.status === activeTab;
    return matchesSearch && matchesStatus;
  });

  const filteredOffers = offers.filter((offer) => {
    const haystack = [
      offer.organization,
      offer.contact_name,
      offer.email,
      offer.country,
      sphereLabels(offer.spheres).join(' '),
    ]
      .join(' ')
      .toLowerCase();
    const matchesSearch = haystack.includes(offerQuery.toLowerCase());
    const matchesStatus = offerTab === 'all' || offer.status === offerTab;
    return matchesSearch && matchesStatus;
  });

  const columns: AdminTableColumn<Appeal>[] = [
    {
      header: 'Заявитель / Номер',
      accessor: (row) => (
        <div className="flex flex-col text-left">
          <span className="font-serif font-bold text-sm text-theme-text group-hover:text-theme-goldText transition-colors">
            {row.full_name}
          </span>
          <span className="font-mono text-2xs text-theme-textMuted mt-0.5">
            {row.ref_number || `№ ОБ-${row.id}`} • {row.phone}
          </span>
        </div>
      ),
    },
    {
      header: 'Тема обращения',
      accessor: (row) => (
        <div className="flex flex-col text-left max-w-md">
          <span className="font-sans text-xs font-semibold text-theme-textSec">
            {row.subject || 'Электронное обращение гражданина'}
          </span>
          <p className="font-sans text-2xs text-theme-textMuted truncate mt-0.5">
            {row.message}
          </p>
        </div>
      ),
    },
    {
      header: 'Дата подачи',
      width: '130px',
      accessor: (row) => (
        <span className="font-mono text-xs text-theme-textMuted">
          {new Date(row.created_at).toLocaleDateString()}
        </span>
      ),
    },
    {
      header: 'Статус',
      width: '130px',
      accessor: (row) => {
        const variant =
          row.status === 'new'
            ? 'new'
            : row.status === 'answered'
            ? 'published'
            : row.status === 'closed'
            ? 'archived'
            : 'pending';
        return <AdminBadge variant={variant} label={row.status.toUpperCase()} />;
      },
    },
  ];

  const offerColumns: AdminTableColumn<CooperationOffer>[] = [
    {
      header: 'Организация',
      accessor: (row) => (
        <div className="flex flex-col text-left">
          <span className="font-serif font-bold text-sm text-theme-text group-hover:text-theme-goldText transition-colors">
            {row.organization}
          </span>
          <span className="font-mono text-2xs text-theme-textMuted mt-0.5">
            {organizationType(row.org_type).titleRu}
            {row.country ? ` • ${row.country}` : ''}
          </span>
        </div>
      ),
    },
    {
      header: 'Сферы помощи',
      accessor: (row) => (
        <div className="flex flex-wrap gap-1 max-w-md">
          {sphereLabels(row.spheres).map((label) => (
            <span
              key={label}
              className="rounded-full border border-theme-gold/40 bg-theme-gold/10 px-2 py-0.5 font-mono text-2xs text-theme-goldText"
            >
              {label}
            </span>
          ))}
        </div>
      ),
    },
    {
      header: 'Контакт',
      accessor: (row) => (
        <div className="flex flex-col text-left">
          <span className="font-sans text-xs font-semibold text-theme-textSec">{row.contact_name}</span>
          <span className="font-mono text-2xs text-theme-textMuted mt-0.5">{row.email}</span>
        </div>
      ),
    },
    {
      header: 'Дата',
      width: '110px',
      accessor: (row) => (
        <span className="font-mono text-xs text-theme-textMuted">
          {new Date(row.created_at).toLocaleDateString()}
        </span>
      ),
    },
    {
      header: 'Статус',
      width: '130px',
      accessor: (row) => {
        const variant =
          row.status === 'new'
            ? 'new'
            : row.status === 'answered'
            ? 'published'
            : row.status === 'closed'
            ? 'archived'
            : 'pending';
        return <AdminBadge variant={variant} label={row.status.toUpperCase()} />;
      },
    },
  ];

  const offerTabs = [
    { id: 'all', label: 'Все предложения', count: offers.length },
    { id: 'new', label: 'Новые' },
    { id: 'in_review', label: 'В обработке' },
    { id: 'answered', label: 'Отвечено' },
    { id: 'closed', label: 'Закрыто' },
  ];

  return (
    <div className="space-y-6 text-left animate-fadeIn">
      {/* Top Header */}
      <div>
        <h2 className="font-serif font-bold text-2xl text-theme-text">Обращения граждан</h2>
        <p className="font-sans text-xs text-theme-textMuted mt-1">
          Электронная приёмная, запросы по судебным делам, официальные заявления и предложения организаций
        </p>
      </div>

      <AdminTabs
        tabs={[
          { id: 'appeals', label: 'Обращения граждан', count: appeals.length },
          { id: 'cooperation', label: 'Сотрудничество', count: offers.length },
        ]}
        activeTab={section}
        onChange={(id) => setSection(id as 'appeals' | 'cooperation')}
      />

      {section === 'appeals' && (
        <>
          {/* Tabs & Search */}
          <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-4">
            <AdminTabs tabs={tabs} activeTab={activeTab} onChange={setActiveTab} />
            <div className="relative w-full sm:w-72">
              <Search size={15} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-theme-textMuted" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Поиск по ФИО, номеру, теме..."
                className="w-full h-10 pl-10 pr-4 rounded-xl bg-theme-bg border border-theme-border text-xs font-sans text-theme-text placeholder-theme-textMuted focus:outline-none focus:border-theme-gold"
              />
            </div>
          </div>

          <AdminTable
            columns={columns}
            data={filteredAppeals}
            keyExtractor={(item) => item.id}
            isLoading={isLoading}
            emptyMessage="Обращений в данной категории не найдено"
            onRowClick={handleOpenAppeal}
          />
        </>
      )}

      {section === 'cooperation' && (
        <>
          <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-4">
            <AdminTabs tabs={offerTabs} activeTab={offerTab} onChange={setOfferTab} />
            <div className="relative w-full sm:w-72">
              <Search size={15} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-theme-textMuted" />
              <input
                type="text"
                value={offerQuery}
                onChange={(e) => setOfferQuery(e.target.value)}
                placeholder="Поиск по организации, контакту, сфере..."
                className="w-full h-10 pl-10 pr-4 rounded-xl bg-theme-bg border border-theme-border text-xs font-sans text-theme-text placeholder-theme-textMuted focus:outline-none focus:border-theme-gold"
              />
            </div>
          </div>

          <AdminTable
            columns={offerColumns}
            data={filteredOffers}
            keyExtractor={(item) => item.id}
            isLoading={offersLoading}
            emptyMessage="Предложений о сотрудничестве пока нет"
            onRowClick={handleOpenOffer}
          />
        </>
      )}

      {/* Appeal Details Drawer */}
      <AdminDrawer
        isOpen={Boolean(selectedAppeal)}
        onClose={() => setSelectedAppeal(null)}
        title={selectedAppeal ? `Обращение ${selectedAppeal.ref_number || '№' + selectedAppeal.id}` : ''}
        subtitle="Карточка электронного обращения"
        footer={
          <>
            <AdminButton variant="outline" size="sm" onClick={() => setSelectedAppeal(null)}>
              Закрыть
            </AdminButton>
            <AdminButton
              variant="primary"
              size="sm"
              isLoading={isSaving}
              onClick={handleSaveResolution}
            >
              Сохранить решение
            </AdminButton>
          </>
        }
      >
        {selectedAppeal && (
          <div className="space-y-6">
            {/* Citizen Details Box */}
            <div className="p-4 rounded-xl border border-theme-border bg-theme-surface space-y-2">
              <div className="flex items-center justify-between">
                <span className="font-serif font-bold text-base text-theme-text">
                  {selectedAppeal.full_name}
                </span>
                <AdminBadge
                  variant={selectedAppeal.status === 'new' ? 'new' : 'pending'}
                  label={selectedAppeal.status.toUpperCase()}
                />
              </div>

              <div className="grid grid-cols-2 gap-2 text-xs font-mono text-theme-textMuted pt-2 border-t border-theme-border">
                <div className="flex items-center gap-1.5">
                  <Phone size={13} className="text-theme-gold" />
                  <span>{selectedAppeal.phone}</span>
                </div>
                {selectedAppeal.email && (
                  <div className="flex items-center gap-1.5">
                    <Mail size={13} className="text-theme-digital" />
                    <span>{selectedAppeal.email}</span>
                  </div>
                )}
              </div>
            </div>

            {/* Appeal Message */}
            <div className="space-y-2">
              <span className="font-mono text-xs font-bold uppercase tracking-wider text-theme-textMuted">
                Тема: {selectedAppeal.subject || 'Электронное обращение'}
              </span>
              <div className="p-4 rounded-xl border border-theme-border bg-theme-bg text-theme-textSec text-sm leading-relaxed whitespace-pre-wrap">
                {selectedAppeal.message}
              </div>
            </div>

            {/* Status Control */}
            <AdminSelect
              label="Статус рассмотрения"
              value={statusUpdate}
              onChange={(e) => setStatusUpdate(e.target.value as OfferStatus)}
              options={STATUS_OPTIONS}
            />

            {/* INTERNAL NOTES (STRICTLY PRIVATE VISUAL DISTINCTION) */}
            <div className="p-4 rounded-xl border border-theme-gold/40 bg-theme-gold/10 space-y-2">
              <div className="flex items-center gap-2 text-theme-gold">
                <Lock size={14} />
                <span className="font-mono text-xs font-bold uppercase tracking-wider">
                  Служебные заметки канцелярии (Конфиденциально)
                </span>
              </div>
              <p className="text-2xs font-sans text-theme-textMuted">
                Данные заметки видны только судьям и администраторам аппарата Верховного суда.
              </p>
              <textarea
                rows={4}
                value={internalNote}
                onChange={(e) => setInternalNote(e.target.value)}
                placeholder="Укажите регистрационный входящий номер, судью-докладчика или резолюцию..."
                className="w-full p-3 rounded-lg bg-theme-bg text-theme-text placeholder-theme-textMuted border border-theme-border text-xs font-sans focus:outline-none focus:border-theme-gold"
              />
            </div>
          </div>
        )}
      </AdminDrawer>

      {/* Cooperation Offer Drawer */}
      <AdminDrawer
        isOpen={Boolean(selectedOffer)}
        onClose={() => setSelectedOffer(null)}
        title={selectedOffer ? `Предложение № КС-${selectedOffer.id}` : ''}
        subtitle="Сотрудничество организации с судом"
        footer={
          <>
            <AdminButton variant="outline" size="sm" onClick={() => setSelectedOffer(null)}>
              Закрыть
            </AdminButton>
            <AdminButton
              variant="primary"
              size="sm"
              isLoading={offerSaving}
              onClick={handleSaveOffer}
            >
              Сохранить решение
            </AdminButton>
          </>
        }
      >
        {selectedOffer && (
          <div className="space-y-6">
            <div className="p-4 rounded-xl border border-theme-border bg-theme-surface space-y-2">
              <div className="flex items-center justify-between gap-3">
                <span className="font-serif font-bold text-base text-theme-text">
                  {selectedOffer.organization}
                </span>
                <AdminBadge
                  variant={selectedOffer.status === 'new' ? 'new' : 'pending'}
                  label={selectedOffer.status.toUpperCase()}
                />
              </div>
              <div className="font-mono text-2xs text-theme-textMuted">
                {organizationType(selectedOffer.org_type).titleRu}
                {selectedOffer.country ? ` • ${selectedOffer.country}` : ''}
              </div>

              <div className="space-y-1.5 text-xs text-theme-textSec pt-2 border-t border-theme-border">
                <div className="flex items-center gap-1.5">
                  <Handshake size={13} className="text-theme-gold" />
                  <span>{selectedOffer.contact_name}{selectedOffer.position ? `, ${selectedOffer.position}` : ''}</span>
                </div>
                <div className="flex items-center gap-1.5 font-mono text-theme-textMuted">
                  <Mail size={13} className="text-theme-digital" />
                  <span>{selectedOffer.email}</span>
                </div>
                {selectedOffer.phone && (
                  <div className="flex items-center gap-1.5 font-mono text-theme-textMuted">
                    <Phone size={13} className="text-theme-gold" />
                    <span>{selectedOffer.phone}</span>
                  </div>
                )}
                {selectedOffer.website && (
                  <div className="flex items-center gap-1.5 font-mono text-theme-textMuted">
                    <Globe2 size={13} className="text-theme-digital" />
                    <span>{selectedOffer.website}</span>
                  </div>
                )}
              </div>
            </div>

            <div className="space-y-2">
              <span className="font-mono text-xs font-bold uppercase tracking-wider text-theme-textMuted">
                Сферы помощи
              </span>
              <div className="flex flex-wrap gap-1.5">
                {sphereLabels(selectedOffer.spheres).map((label) => (
                  <span
                    key={label}
                    className="rounded-full border border-theme-gold/40 bg-theme-gold/10 px-2.5 py-1 font-mono text-2xs text-theme-goldText"
                  >
                    {label}
                  </span>
                ))}
              </div>
              {formatLabels(selectedOffer.formats).length > 0 && (
                <div className="flex flex-wrap gap-1.5 pt-1">
                  {formatLabels(selectedOffer.formats).map((label) => (
                    <span
                      key={label}
                      className="rounded-full border border-theme-border bg-theme-surface/60 px-2.5 py-1 font-mono text-2xs text-theme-textSec"
                    >
                      {label}
                    </span>
                  ))}
                </div>
              )}
            </div>

            <div className="space-y-2">
              <span className="font-mono text-xs font-bold uppercase tracking-wider text-theme-textMuted">
                Предложение
              </span>
              <div className="p-4 rounded-xl border border-theme-border bg-theme-bg text-theme-textSec text-sm leading-relaxed whitespace-pre-wrap">
                {selectedOffer.message}
              </div>
            </div>

            <AdminSelect
              label="Статус рассмотрения"
              value={offerStatus}
              onChange={(e) => setOfferStatus(e.target.value as OfferStatus)}
              options={STATUS_OPTIONS}
            />

            <div className="p-4 rounded-xl border border-theme-gold/40 bg-theme-gold/10 space-y-2">
              <div className="flex items-center gap-2 text-theme-gold">
                <Lock size={14} />
                <span className="font-mono text-xs font-bold uppercase tracking-wider">
                  Служебные заметки (Конфиденциально)
                </span>
              </div>
              <textarea
                rows={4}
                value={offerNote}
                onChange={(e) => setOfferNote(e.target.value)}
                placeholder="Резолюция, ответственный исполнитель, договорённости..."
                className="w-full p-3 rounded-lg bg-theme-bg text-theme-text placeholder-theme-textMuted border border-theme-border text-xs font-sans focus:outline-none focus:border-theme-gold"
              />
            </div>
          </div>
        )}
      </AdminDrawer>
    </div>
  );
};
export default AppealsManager;
