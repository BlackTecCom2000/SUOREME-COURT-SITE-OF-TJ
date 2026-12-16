import React, { useEffect, useState } from 'react';
import { motion } from 'motion/react';
import { X, FileText, Download, ShieldCheck } from 'lucide-react';
import { useLanguage } from '../../context/LanguageContext';
import { SAMPLE_DOCUMENTS } from '../../data/sudTjData';

export interface SampleDocumentView {
  id: string;
  titleRu: string;
  titleTj?: string;
  titleEn?: string;
  categoryRu: string;
  categoryTj?: string;
  categoryEn?: string;
  format: string;
  size: string;
  fileUrl?: string | null;
}

const FALLBACK_DOCUMENTS: SampleDocumentView[] = SAMPLE_DOCUMENTS.map((doc) => ({
  id: doc.id,
  titleRu: doc.titleRu,
  titleTj: doc.titleTj,
  titleEn: doc.titleEn,
  categoryRu: doc.categoryRu,
  categoryTj: doc.categoryTj,
  categoryEn: doc.categoryEn,
  format: doc.format,
  size: doc.size,
  fileUrl: null,
}));

interface DocumentCenterProps {
  isOpen: boolean;
  onClose: () => void;
}

/**
 * Read-only showcase of document examples. Administrators add, edit and
 * attach files through /admin/sample-docs; the public modal only renders what
 * the API returns (or the bundled examples when the API is unreachable).
 */
export const DocumentCenter: React.FC<DocumentCenterProps> = ({ isOpen, onClose }) => {
  const { language } = useLanguage();
  const [docs, setDocs] = useState<SampleDocumentView[]>(FALLBACK_DOCUMENTS);
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    if (!isOpen) return;
    let cancelled = false;
    setIsLoading(true);
    fetch('/api/sample_docs')
      .then((res) => (res.ok ? res.json() : Promise.reject(new Error('request failed'))))
      .then((data: any[]) => {
        if (cancelled || !Array.isArray(data)) return;
        setDocs(
          data.map((row) => ({
            id: String(row.id ?? ''),
            titleRu: row.title_ru || row.titleRu || '',
            titleTj: row.title_tj || row.titleTj || '',
            titleEn: row.title_en || row.titleEn || '',
            categoryRu: row.category_ru || row.categoryRu || '',
            categoryTj: row.category_tj || row.categoryTj || '',
            categoryEn: row.category_en || row.categoryEn || '',
            format: row.format || '',
            size: row.file_size || row.size || '',
            fileUrl: row.file_url || null,
          }))
        );
      })
      .catch(() => {
        /* keep bundled examples */
      })
      .finally(() => {
        if (!cancelled) setIsLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [isOpen]);

  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const texts =
    language === 'tj'
      ? {
          title: 'Маркази ҳуҷҷатҳои электронӣ',
          badge: 'Намунаҳо',
          subtitle: 'Намунаҳои аризаҳо ва ҳуҷҷатҳои мурофиавӣ. Рӯйхат аз ҷониби маъмури портал пур карда мешавад.',
          notice: 'Дар ин бахш танҳо намунаҳои ҳуҷҷатҳо нишон дода мешаванд. Илова ва тағйир аз ҷониби маъмур анҷом дода мешавад.',
          listTitle: 'Намунаҳои ҳуҷҷатҳо',
          download: 'Боргирӣ',
          close: 'Пӯшидан',
          done: 'Тайёр',
          loading: 'Боркунӣ...',
          empty: 'Ҳанӯз намунаҳои ҳуҷҷатҳо илова нашудаанд.',
          footer: 'SUD.TJ // НАМУНАҲОИ ҲУҶҶАТҲО',
        }
      : language === 'en'
        ? {
            title: 'Digital Document Center',
            badge: 'Examples',
            subtitle: 'Sample claims and procedural documents. Maintained by the portal administrator.',
            notice: 'Only document examples are shown here. New samples and files are added by the administrator.',
            listTitle: 'Document examples',
            download: 'Download',
            close: 'Close',
            done: 'Done',
            loading: 'Loading...',
            empty: 'No document examples have been added yet.',
            footer: 'SUD.TJ // DOCUMENT SAMPLES',
          }
        : {
            title: 'Центр электронных документов',
            badge: 'Примеры',
            subtitle: 'Образцы заявлений и процессуальных документов. Пополняется администратором портала.',
            notice: 'Здесь показаны только примеры документов. Добавление и обновление образцов выполняет администратор.',
            listTitle: 'Образцы документов',
            download: 'Скачать',
            close: 'Закрыть',
            done: 'Готово',
            loading: 'Загрузка...',
            empty: 'Образцы документов пока не добавлены.',
            footer: 'SUD.TJ // ОБРАЗЦЫ ДОКУМЕНТОВ',
          };

  const titleFor = (doc: SampleDocumentView) =>
    language === 'tj'
      ? doc.titleTj || doc.titleRu
      : language === 'en'
        ? doc.titleEn || doc.titleRu
        : doc.titleRu;

  const categoryFor = (doc: SampleDocumentView) =>
    language === 'tj'
      ? doc.categoryTj || doc.categoryRu
      : language === 'en'
        ? doc.categoryEn || doc.categoryRu
        : doc.categoryRu;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="document-center-title"
      className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6 md:p-10 bg-theme-bg/85 transition-opacity duration-300 pointer-events-auto"
      onClick={onClose}
    >
      <motion.div
        initial={{ opacity: 0, scale: 0.96 }}
        animate={{ opacity: 1, scale: 1 }}
        exit={{ opacity: 0, scale: 0.96 }}
        className="w-full max-w-4xl max-h-[85vh] surface surface-premium flex flex-col overflow-hidden text-theme-text"
        onClick={(event) => event.stopPropagation()}
      >
        {/* Header */}
        <div className="px-4 sm:px-6 py-4 sm:py-5 border-b border-theme-border bg-theme-surface/60 flex items-start sm:items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <div className="p-2.5 rounded-xl bg-theme-gold/15 border border-theme-gold/30 text-theme-gold shrink-0">
              <FileText size={20} aria-hidden="true" />
            </div>
            <div className="min-w-0">
              <h2 id="document-center-title" className="text-base sm:text-lg font-semibold text-theme-text">
                {texts.title}{' '}
                <span className="align-middle ml-1 px-2 py-0.5 rounded-full border border-theme-gold/40 text-theme-goldText font-mono text-2xs uppercase tracking-widest">
                  {texts.badge}
                </span>
              </h2>
              <p className="text-xs text-theme-textMuted font-mono mt-0.5">{texts.subtitle}</p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label={texts.close}
            className="h-11 w-11 shrink-0 flex items-center justify-center rounded-xl bg-theme-bg border border-theme-border text-theme-textMuted hover:text-theme-text transition-colors"
          >
            <X size={18} aria-hidden="true" />
          </button>
        </div>

        {/* Body */}
        <div className="flex-1 p-4 sm:p-6 overflow-y-auto space-y-4">
          <div className="p-3 rounded-xl surface-nest border text-xs text-theme-textSec flex items-start gap-2">
            <ShieldCheck size={15} className="text-theme-gold shrink-0 mt-0.5" aria-hidden="true" />
            <span>{texts.notice}</span>
          </div>

          <div className="flex items-center justify-between gap-2 font-mono text-xs text-theme-textMuted">
            <span>{texts.listTitle}</span>
            <span className="text-theme-gold">{isLoading ? texts.loading : `${docs.length}`}</span>
          </div>

          {!isLoading && docs.length === 0 ? (
            <div className="p-6 rounded-xl surface-nest border text-center text-xs text-theme-textSec">
              {texts.empty}
            </div>
          ) : (
            <div className="space-y-3">
              {docs.map((doc) => (
                <div
                  key={doc.id}
                  className="p-4 surface surface-card flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                >
                  <div className="flex items-start sm:items-center gap-3 min-w-0">
                    <div className="p-2 rounded-xl bg-theme-bg border border-theme-border text-theme-gold shrink-0">
                      <FileText size={18} aria-hidden="true" />
                    </div>
                    <div className="min-w-0">
                      <h3 className="text-xs sm:text-sm font-medium text-theme-text">{titleFor(doc)}</h3>
                      <div className="flex flex-wrap items-center gap-2 font-mono text-2xs text-theme-textMuted mt-1">
                        {categoryFor(doc) && (
                          <span className="px-2 py-0.5 rounded-full border border-theme-border bg-theme-bg/50 text-theme-textSec">
                            {categoryFor(doc)}
                          </span>
                        )}
                        {doc.format && <span>{doc.format}</span>}
                        {doc.format && doc.size && <span aria-hidden="true">•</span>}
                        {doc.size && <span>{doc.size}</span>}
                      </div>
                    </div>
                  </div>

                  {doc.fileUrl && (
                    <a
                      href={doc.fileUrl}
                      download
                      className="btn-primary min-h-[44px] text-xs px-4 shrink-0"
                    >
                      <Download size={14} aria-hidden="true" />
                      <span>{texts.download}</span>
                    </a>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="px-4 sm:px-6 py-3 sm:py-4 border-t border-theme-border bg-theme-surface/60 flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-2 text-xs font-mono">
          <span className="text-theme-textMuted">{texts.footer}</span>
          <button type="button" onClick={onClose} className="btn-primary min-h-[44px] text-xs">
            {texts.done}
          </button>
        </div>
      </motion.div>
    </div>
  );
};
