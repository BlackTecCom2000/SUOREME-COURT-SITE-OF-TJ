import React, { createContext, useContext, useEffect, useState, useTransition } from 'react';
import { Language, getTranslation } from '../i18n';

interface LanguageContextType {
  language: Language;
  setLanguage: (lang: Language) => void;
  t: (key: string) => string;
  isMorphing: boolean;
}

const LanguageContext = createContext<LanguageContextType | undefined>(undefined);

const LANGUAGE_STORAGE_KEY = 'supreme-court-language';

export const LanguageProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [, startReactTransition] = useTransition();
  const [isMorphing, setIsMorphing] = useState(false);
  // Deterministic first render: SSR has no window, so the stored/URL
  // language must not influence the initial markup or hydration mismatches.
  // The saved choice is applied in the effect below, right after hydration.
  const [language, setLanguageState] = useState<Language>('ru');

  useEffect(() => {
    // 1. Check URL param ?lang=ru|tj|en
    const params = new URLSearchParams(window.location.search);
    const urlLang = params.get('lang');
    if (urlLang === 'ru' || urlLang === 'tj' || urlLang === 'en') {
      setLanguageState((current) => (current === urlLang ? current : urlLang));
      return;
    }
    // 2. Check local storage
    const stored = localStorage.getItem(LANGUAGE_STORAGE_KEY);
    if (stored === 'ru' || stored === 'tj' || stored === 'en') {
      setLanguageState((current) => (current === stored ? current : stored));
      return;
    }
    // 3. Browser language detection
    const navLang = navigator.language?.toLowerCase() || '';
    const detected: Language | null =
      navLang.startsWith('tg') || navLang.startsWith('tj')
        ? 'tj'
        : navLang.startsWith('en')
          ? 'en'
          : navLang.startsWith('ru')
            ? 'ru'
            : null;
    if (detected) setLanguageState((current) => (current === detected ? current : detected));
  }, []);

  const setLanguage = (newLang: Language) => {
    if (newLang === language) return;

    try {
      localStorage.setItem(LANGUAGE_STORAGE_KEY, newLang);
      // Update URL search query cleanly without full page refresh
      const url = new URL(window.location.href);
      url.searchParams.set('lang', newLang);
      window.history.replaceState({}, '', url.toString());
    } catch {
      // ignore
    }

    const prefersReducedMotion =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    // View Transitions API check
    if (
      !prefersReducedMotion &&
      typeof document !== 'undefined' &&
      'startViewTransition' in document &&
      typeof (document as any).startViewTransition === 'function'
    ) {
      document.documentElement.classList.add('is-morphing-lang');
      setIsMorphing(true);

      const transition = (document as any).startViewTransition(() => {
        startReactTransition(() => {
          setLanguageState(newLang);
        });
      });

      transition.finished
        .catch(() => {})
        .finally(() => {
          document.documentElement.classList.remove('is-morphing-lang');
          setIsMorphing(false);
        });
    } else {
      // Graceful CSS Morph Fallback for unsupported browsers
      if (!prefersReducedMotion && typeof document !== 'undefined') {
        document.documentElement.classList.add('is-morphing-lang-fallback');
        setIsMorphing(true);

        setTimeout(() => {
          startReactTransition(() => {
            setLanguageState(newLang);
          });
          setTimeout(() => {
            document.documentElement.classList.remove('is-morphing-lang-fallback');
            setIsMorphing(false);
          }, 260);
        }, 180);
      } else {
        setLanguageState(newLang);
      }
    }
  };

  const t = (key: string): string => {
    return getTranslation(language, key);
  };

  useEffect(() => {
    document.documentElement.lang = language;
  }, [language]);

  return (
    <LanguageContext.Provider
      value={{
        language,
        setLanguage,
        t,
        isMorphing,
      }}
    >
      {children}
    </LanguageContext.Provider>
  );
};

export const useLanguage = (): LanguageContextType => {
  const context = useContext(LanguageContext);
  if (!context) {
    throw new Error('useLanguage must be used within a LanguageProvider');
  }
  return context;
};

