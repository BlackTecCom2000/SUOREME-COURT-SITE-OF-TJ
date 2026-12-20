import React from 'react';
import { ShelfBook, DOC_KIND_LABEL, DocKind, BOOK_THEMES, coverFor, coverTitle } from '../digital-court/LawBookshelf';
import { pickTri } from '../../sites/types';
import { useLanguage } from '../../context/LanguageContext';
import './DiamondCatalogCodePen.css';

export const DiamondCatalog: React.FC<{ books: ShelfBook[]; onSelect: (b: ShelfBook) => void; selectedKey: string | null }> = ({ books, onSelect, selectedKey }) => {
  const { language } = useLanguage();
  if (!books.length) {
    return (
      <div className="book-catalog">
        <div className="book-catalog-empty">
          {language === 'tj' ? 'Китобҳо нестанд' : language === 'en' ? 'No books available' : 'Книги отсутствуют'}
        </div>
      </div>
    );
  }
  return (
    <div className="book-catalog">
      <ul className="book-catalog-grid">
        {books.map((b, i) => {
          const title = pickTri(b.title, language);
          const isActive = selectedKey === b.key;
          const coverImg = (b as any).coverImage as string | null | undefined;
          const year = String(b.actDate || b.publishedAt || '').slice(0, 4);
          const meta = [year && /^\d{4}$/.test(year) ? year : '', b.docNumber || '', b.badge || '']
            .filter(Boolean)
            .join(' · ');
          return (
            <li key={b.key}>
              <button
                type="button"
                className={'book-card' + (isActive ? ' is-active' : '')}
                onClick={() => onSelect(b)}
                title={title}
                aria-pressed={isActive}
              >
                <span
                  className="book-card-cover"
                  style={coverImg ? undefined : { background: BOOK_THEMES[coverFor(b, i) % BOOK_THEMES.length] }}
                >
                  {coverImg ? (
                    <img src={coverImg} alt="" loading="lazy" />
                  ) : (
                    <>
                      <span className="book-card-cover-title">{coverTitle(b, language)}</span>
                      <span className="book-card-cover-rule" aria-hidden="true" />
                    </>
                  )}
                </span>
                <span className="book-card-body">
                  <span className="book-card-kind">{pickTri(DOC_KIND_LABEL[(b.kind || 'other') as DocKind], language)}</span>
                  <span className="book-card-title">{title}</span>
                  {meta && <span className="book-card-meta">{meta}</span>}
                </span>
              </button>
            </li>
          );
        })}
      </ul>
    </div>
  );
};
export default DiamondCatalog;
