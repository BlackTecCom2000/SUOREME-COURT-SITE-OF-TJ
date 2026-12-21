/// <reference types="vite/client" />
import React, { useEffect } from 'react';
import { startGlobalSync } from './hooks/useGlobalSync';
import { Routes, Route, Navigate } from 'react-router-dom';
import { ThemeProvider } from './context/ThemeContext';
import { LanguageProvider } from './context/LanguageContext';
import { A11yProvider } from './context/A11yContext';
import { Layout } from './components/Layout';
import { IntroSplash } from './components/IntroSplash';
import { HomePage } from './pages/HomePage';
import { AboutCourtPage } from './pages/AboutCourtPage';
import { LeadershipPage } from './pages/LeadershipPage';
import { ContentDetailPage } from './pages/ContentDetailPage';
import { VacanciesPage } from './pages/VacanciesPage';
import { CourtSitePage } from './sites/CourtSitePage';
import { CourtSiteAdmin } from './sites/CourtSiteAdmin';
import { LibraryPage } from './pages/LibraryPage';
import { SitemapPage } from './pages/SitemapPage';
import { ArchivePage } from './pages/ArchivePage';
import { SearchPage } from './pages/SearchPage';
import { ContactPage } from './pages/ContactPage';
import { FaqPage } from './pages/FaqPage';
import { PrivacyPage } from './pages/PrivacyPage';
import { AccessibilityPage } from './pages/AccessibilityPage';
import { HeroesPage } from './pages/HeroesPage';
import { HeroProfilePage } from './pages/HeroProfilePage';
import { JudicialSectionPage } from './pages/JudicialSectionPage';
import { NotFoundPage } from './pages/NotFoundPage';

export const App: React.FC = () => {
  useEffect(() => { startGlobalSync(); }, []);
  return (
    <ThemeProvider>
      <LanguageProvider>
        <A11yProvider>
        {/* Glass edge refraction: SVG displacement filter applied to the
            masked rim pseudo-elements of floating panels (index.css). */}
        <svg width="0" height="0" aria-hidden="true" focusable="false" style={{ position: 'absolute' }}>
          <defs>
            <filter id="glass-edge-distort" x="-25%" y="-25%" width="150%" height="150%">
              <feTurbulence type="fractalNoise" baseFrequency="0.012 0.02" numOctaves="2" seed="11" result="noise" />
              <feDisplacementMap in="SourceGraphic" in2="noise" scale="14" xChannelSelector="R" yChannelSelector="G" />
            </filter>
          </defs>
        </svg>
        {/* Intro splash: one short local clip per tab session, over the page. */}
        <IntroSplash />
        <Routes>
          <Route path="/" element={<Layout />}>
            <Route index element={<HomePage />} />
            <Route path="about" element={<AboutCourtPage />} />
            <Route path="leadership" element={<LeadershipPage />} />
            <Route path="court-info/:tab" element={<JudicialSectionPage />} />
            <Route path="news" element={<Navigate to="/" replace />} />
            <Route path="news/:slug" element={<ContentDetailPage />} />
            <Route path="announcements/:slug" element={<ContentDetailPage />} />
            <Route path="vacancies" element={<VacanciesPage />} />
            <Route path="vacancies/:slug" element={<ContentDetailPage />} />
            <Route path="journal/:slug" element={<ContentDetailPage />} />
            <Route path="courts/:courtId" element={<CourtSitePage />} />
            <Route path="courts/:courtId/admin" element={<CourtSiteAdmin />} />
            <Route path="library" element={<LibraryPage />} />
            <Route path="heroes" element={<HeroesPage />} />
            <Route path="heroes/:slug" element={<HeroProfilePage />} />
            <Route path="archive" element={<ArchivePage />} />
            <Route path="search" element={<SearchPage />} />
            <Route path="contact" element={<ContactPage />} />
          <Route path="faq" element={<FaqPage />} />
            <Route path="privacy" element={<PrivacyPage />} />
            <Route path="accessibility" element={<AccessibilityPage />} />
            <Route path="sitemap" element={<SitemapPage />} />
            <Route path="*" element={<NotFoundPage />} />
          </Route>
        </Routes>
        </A11yProvider>
      </LanguageProvider>
    </ThemeProvider>
  );
};

export default App;
