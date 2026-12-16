import React, { useEffect, useState } from 'react';
import { Plus, Pencil, Trash2, FileText, Upload, ExternalLink, X } from 'lucide-react';
import { AdminCard } from '../../components/ui/AdminCard';
import { AdminButton } from '../../components/ui/AdminButton';
import { AdminInput } from '../../components/ui/AdminInput';
import { AdminBadge } from '../../components/ui/AdminBadge';
import { AdminModal } from '../../components/ui/AdminModal';
import { apiFetch, apiJson } from '../../context/adminHttp';

interface SampleDoc {
  id: number;
  title_ru: string;
  title_tj: string;
  title_en: string;
  category_ru: string;
  category_tj: string;
  category_en: string;
  format: string;
  file_size: string;
  file_id?: number | null;
  file_url?: string | null;
  file_name?: string | null;
}

interface FormState {
  title_ru: string;
  title_tj: string;
  title_en: string;
  category_ru: string;
  category_tj: string;
  category_en: string;
  format: string;
  file_size: string;
}

const EMPTY_FORM: FormState = {
  title_ru: '',
  title_tj: '',
  title_en: '',
  category_ru: '',
  category_tj: '',
  category_en: '',
  format: '',
  file_size: '',
};

const toForm = (doc: SampleDoc): FormState => ({
  title_ru: doc.title_ru || '',
  title_tj: doc.title_tj || '',
  title_en: doc.title_en || '',
  category_ru: doc.category_ru || '',
  category_tj: doc.category_tj || '',
  category_en: doc.category_en || '',
  format: doc.format || '',
  file_size: doc.file_size || '',
});

export const SampleDocsManager: React.FC = () => {
  const [items, setItems] = useState<SampleDoc[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editing, setEditing] = useState<SampleDoc | null>(null);
  const [form, setForm] = useState<FormState>(EMPTY_FORM);
  const [file, setFile] = useState<File | null>(null);
  const [formError, setFormError] = useState<string | null>(null);
  const [isSaving, setIsSaving] = useState(false);
  const [busyId, setBusyId] = useState<number | null>(null);

  const load = async () => {
    setIsLoading(true);
    try {
      const data = await apiJson<{ items: SampleDoc[] }>('/api/admin/sample-docs');
      setItems(Array.isArray(data.items) ? data.items : []);
      setLoadError(null);
    } catch (err: any) {
      setItems([]);
      setLoadError(err?.message || 'Не удалось загрузить образцы документов.');
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const openCreate = () => {
    setEditing(null);
    setForm(EMPTY_FORM);
    setFile(null);
    setFormError(null);
    setIsModalOpen(true);
  };

  const openEdit = (doc: SampleDoc) => {
    setEditing(doc);
    setForm(toForm(doc));
    setFile(null);
    setFormError(null);
    setIsModalOpen(true);
  };

  const closeModal = () => {
    if (isSaving) return;
    setIsModalOpen(false);
  };

  const handleSave = async () => {
    if (form.title_ru.trim().length < 2) {
      setFormError('Укажите название на русском языке (минимум 2 символа).');
      return;
    }
    setIsSaving(true);
    setFormError(null);
    try {
      const body = new FormData();
      (Object.keys(form) as Array<keyof FormState>).forEach((key) => body.append(key, form[key].trim()));
      if (file) body.append('file', file);
      const url = editing ? `/api/admin/sample-docs/${editing.id}` : '/api/admin/sample-docs';
      const res = await apiFetch(url, { method: editing ? 'PATCH' : 'POST', body });
      if (!res.ok) {
        let detail = '';
        try {
          const data = await res.json();
          detail = data?.error || '';
        } catch {
          /* ignore */
        }
        throw new Error(detail || `Ошибка сохранения (${res.status})`);
      }
      setIsModalOpen(false);
      await load();
    } catch (err: any) {
      setFormError(err?.message || 'Ошибка сохранения.');
    } finally {
      setIsSaving(false);
    }
  };

  const handleDelete = async (doc: SampleDoc) => {
    if (!confirm(`Удалить образец «${doc.title_ru}»? Файл тоже будет удалён.`)) return;
    setBusyId(doc.id);
    try {
      const res = await apiFetch(`/api/admin/sample-docs/${doc.id}`, { method: 'DELETE' });
      if (!res.ok) throw new Error('Не удалось удалить образец.');
      await load();
    } catch (err: any) {
      alert(err?.message || 'Не удалось удалить образец.');
    } finally {
      setBusyId(null);
    }
  };

  return (
    <div className="space-y-6 animate-fadeIn">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h2 className="font-serif text-xl font-bold text-theme-text">Образцы документов</h2>
          <p className="font-mono text-xs text-theme-textMuted mt-1">
            Витрина «Центр электронных документов» на главной странице · RU / TJ / EN
          </p>
        </div>
        <AdminButton onClick={openCreate} leftIcon={<Plus size={14} />}>
          Добавить образец
        </AdminButton>
      </div>

      <AdminCard
        title="Список образцов"
        subtitle="Публичный портал показывает эти документы только для просмотра и скачивания"
      >
        {isLoading ? (
          <div className="py-10 text-center font-mono text-xs text-theme-textMuted">Загрузка...</div>
        ) : loadError ? (
          <div className="py-6 px-4 rounded-xl border border-theme-border surface-nest text-xs text-theme-textSec">
            {loadError}
          </div>
        ) : items.length === 0 ? (
          <div className="py-10 text-center font-mono text-xs text-theme-textMuted">
            Образцов пока нет — добавьте первый.
          </div>
        ) : (
          <div className="space-y-2">
            {items.map((doc) => (
              <div
                key={doc.id}
                className="flex flex-col sm:flex-row sm:items-center gap-3 p-3 rounded-xl border border-theme-border surface"
              >
                <div className="p-2 rounded-xl bg-theme-bg border border-theme-border text-theme-gold shrink-0 self-start">
                  <FileText size={16} aria-hidden="true" />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="text-sm font-semibold text-theme-text">{doc.title_ru}</div>
                  {doc.title_tj && (
                    <div className="text-xs text-theme-textSec truncate">{doc.title_tj}</div>
                  )}
                  {doc.title_en && (
                    <div className="text-2xs text-theme-textMuted truncate">{doc.title_en}</div>
                  )}
                  <div className="flex flex-wrap items-center gap-2 mt-1 font-mono text-2xs text-theme-textMuted">
                    {doc.category_ru && <span>{doc.category_ru}</span>}
                    {doc.format && <span>• {doc.format}</span>}
                    {doc.file_size && <span>• {doc.file_size}</span>}
                  </div>
                </div>
                <div className="flex flex-wrap items-center gap-2 shrink-0">
                  {doc.file_url ? (
                    <a
                      href={doc.file_url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 h-11 px-3 rounded-xl border border-theme-border text-xs text-theme-textSec hover:text-theme-text transition-colors"
                    >
                      <ExternalLink size={13} aria-hidden="true" />
                      Файл
                    </a>
                  ) : (
                    <AdminBadge variant="draft">Без файла</AdminBadge>
                  )}
                  <AdminButton
                    size="sm"
                    variant="secondary"
                    onClick={() => openEdit(doc)}
                    leftIcon={<Pencil size={13} />}
                  >
                    Изменить
                  </AdminButton>
                  <AdminButton
                    size="sm"
                    variant="danger"
                    onClick={() => handleDelete(doc)}
                    isLoading={busyId === doc.id}
                    leftIcon={<Trash2 size={13} />}
                  >
                    Удалить
                  </AdminButton>
                </div>
              </div>
            ))}
          </div>
        )}
      </AdminCard>

      <AdminModal
        isOpen={isModalOpen}
        onClose={closeModal}
        title={editing ? 'Редактировать образец' : 'Новый образец документа'}
        subtitle="Название и категория на трёх языках; файл можно прикрепить ниже"
        maxWidth="max-w-3xl"
        footer={
          <>
            <AdminButton variant="outline" onClick={closeModal} disabled={isSaving}>
              Отмена
            </AdminButton>
            <AdminButton onClick={handleSave} isLoading={isSaving}>
              {editing ? 'Сохранить' : 'Добавить'}
            </AdminButton>
          </>
        }
      >
        <div className="space-y-4">
          {formError && (
            <div className="p-3 rounded-xl border border-theme-border surface-nest text-xs text-status-danger">
              {formError}
            </div>
          )}

          <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
            <AdminInput
              label="Название RU *"
              value={form.title_ru}
              onChange={(e) => setForm({ ...form, title_ru: e.target.value })}
              placeholder="Образец искового заявления"
            />
            <AdminInput
              label="Название TJ"
              value={form.title_tj}
              onChange={(e) => setForm({ ...form, title_tj: e.target.value })}
            />
            <AdminInput
              label="Название EN"
              value={form.title_en}
              onChange={(e) => setForm({ ...form, title_en: e.target.value })}
            />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
            <AdminInput
              label="Категория RU"
              value={form.category_ru}
              onChange={(e) => setForm({ ...form, category_ru: e.target.value })}
              placeholder="Гражданские дела"
            />
            <AdminInput
              label="Категория TJ"
              value={form.category_tj}
              onChange={(e) => setForm({ ...form, category_tj: e.target.value })}
            />
            <AdminInput
              label="Категория EN"
              value={form.category_en}
              onChange={(e) => setForm({ ...form, category_en: e.target.value })}
            />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            <AdminInput
              label="Формат"
              value={form.format}
              onChange={(e) => setForm({ ...form, format: e.target.value })}
              placeholder="PDF / DOCX"
            />
            <AdminInput
              label="Размер файла"
              value={form.file_size}
              onChange={(e) => setForm({ ...form, file_size: e.target.value })}
              placeholder="42 KB"
              helperText="Если прикрепить файл, формат и размер заполнятся автоматически"
            />
          </div>

          <div className="p-4 rounded-xl border border-theme-border surface-nest space-y-2">
            <label className="font-sans text-xs font-bold uppercase tracking-wide text-theme-text flex items-center gap-2">
              <Upload size={14} aria-hidden="true" />
              Файл образца
            </label>
            <input
              type="file"
              accept=".pdf,.doc,.docx,.odt,.rtf,.txt,application/pdf"
              onChange={(e) => setFile(e.target.files?.[0] || null)}
              className="block w-full text-xs text-theme-textSec file:mr-3 file:h-11 file:px-4 file:rounded-xl file:border file:border-theme-border file:bg-theme-surface file:text-theme-text file:text-xs file:font-semibold hover:file:border-theme-gold"
            />
            <p className="font-mono text-2xs text-theme-textMuted">
              PDF, DOCX, DOC, ODT, RTF или TXT · до 10 МБ. Необязательно — можно сохранить образец без файла.
            </p>
            {editing?.file_url && (
              <div className="flex flex-wrap items-center gap-2 text-2xs font-mono text-theme-textMuted">
                <span>Текущий файл: {editing.file_name || editing.file_url}</span>
                <a
                  href={editing.file_url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 text-theme-goldText hover:text-theme-gold underline-offset-2 hover:underline"
                >
                  <ExternalLink size={12} aria-hidden="true" /> открыть
                </a>
                {file && (
                  <button
                    type="button"
                    onClick={() => setFile(null)}
                    className="inline-flex items-center gap-1 text-theme-textSec hover:text-theme-text"
                  >
                    <X size={12} aria-hidden="true" /> отменить замену
                  </button>
                )}
              </div>
            )}
            {file && !editing?.file_url && (
              <div className="flex items-center gap-2 text-2xs font-mono text-theme-textMuted">
                <span>Выбран файл: {file.name}</span>
                <button
                  type="button"
                  onClick={() => setFile(null)}
                  className="inline-flex items-center gap-1 text-theme-textSec hover:text-theme-text"
                >
                  <X size={12} aria-hidden="true" /> убрать
                </button>
              </div>
            )}
          </div>
        </div>
      </AdminModal>
    </div>
  );
};

export default SampleDocsManager;
