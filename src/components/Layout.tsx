import React, { useState } from 'react';
import { Outlet, useLocation, useNavigate } from 'react-router-dom';
import { Navbar } from './Navbar';
import { Footer } from './Footer';
import { BlindModeBar } from './BlindModeBar';
import { useA11y } from '../context/A11yContext';
import { JudicialModal, ModalTab } from './JudicialModal';
const NotificationCenterModal = React.lazy(() => import('./digital-court/NotificationCenterModal').then(m => ({ default: m.NotificationCenterModal })));
const AILiveChat = React.lazy(() => import('./digital-court/AILiveChat').then(m => ({ default: m.AILiveChat })));
const NewFilingModal = React.lazy(() => import('./digital-court/NewFilingModal').then(m => ({ default: m.NewFilingModal })));
const GlobalSearchModal = React.lazy(() => import('./GlobalSearchModal').then(m => ({ default: m.GlobalSearchModal })));
const AppealCenterModal = React.lazy(() => import('./appeal-center/AppealCenterModal').then(m => ({ default: m.AppealCenterModal })));
import { CourtNodeData } from '../data/sudTjData';
import { GlobalBackground } from './GlobalBackground';
import { useCinematicScroll } from '../hooks/useCinematicScroll';

export const Layout: React.FC = () => {
  const location = useLocation();
  // Native CSS smooth scrolling (html { scroll-behavior: smooth }) — no JS
  // inertia, no jelly. The cinematic camera stays untouched.
  useCinematicScroll(location.pathname);
  const navigate = useNavigate();
  // Court sub-sites (/courts/:courtId) and the standalone e-library (/library)
  // render their own attached navigation — the main portal navigation
  // must not appear there.
  const isCourtSite = location.pathname.startsWith('/courts/');
  const isStandalone = isCourtSite || location.pathname.startsWith('/library');
  const { isHighContrast, toggleContrast, announcement } = useA11y();
  const [modalOpen, setModalOpen] = useState(false);
  const [activeTab, setActiveTab] = useState<ModalTab>('about');
  const [courtContext, setCourtContext] = useState<CourtNodeData | null>(null);

  // Global modals
  const [notificationsOpen, setNotificationsOpen] = useState(false);
  const [aiAssistantOpen, setAiAssistantOpen] = useState(false);
  const [globalFilingOpen, setGlobalFilingOpen] = useState(false);
  const [globalSearchOpen, setGlobalSearchOpen] = useState(false);
  // One citizen entry point: citizen appeal, claim filing, partner contacts.
  const [appealCenterOpen, setAppealCenterOpen] = useState(false);
  const [appealCenterView, setAppealCenterView] = useState<'hub' | 'cooperation'>('hub');

  const openAppealCenter = (view: 'hub' | 'cooperation' = 'hub') => {
    setAppealCenterView(view);
    setAppealCenterOpen(true);
  };



  const handleOpenSectionModal = (tab: ModalTab, court?: CourtNodeData) => {
    setActiveTab(tab);
    setCourtContext(court || null);
    setModalOpen(true);
  };

  const handleOpenSection = (sectionId: string) => {
    if (window.location.pathname === '/') {
      const el = document.getElementById(sectionId);
      if (el) el.scrollIntoView({ behavior: 'smooth' });
    } else {
      navigate('/');
      setTimeout(() => {
        const el = document.getElementById(sectionId);
        if (el) el.scrollIntoView({ behavior: 'smooth' });
      }, 100);
    }
  };

  // Universal search: global portal search modal (content + acts + library).
  const handleSearchTrigger = () => {
    setGlobalSearchOpen(true);
  };

  return (
    <div
      className={`relative min-h-screen selection:bg-theme-gold/30 selection:text-theme-text transition-colors duration-400 bg-theme-bg text-theme-text ${
        isHighContrast ? 'contrast-125 brightness-110' : ''
      }`}
    >
      <GlobalBackground />
      {!isStandalone && (
        <Navbar
          isHighContrast={isHighContrast}
          onToggleContrast={toggleContrast}
          onOpenSection={handleOpenSection}
          onOpenSectionModal={(tab) => handleOpenSectionModal(tab as ModalTab)}
          onOpenSearch={handleSearchTrigger}
          onOpenNotifications={() => setNotificationsOpen(true)}
          onOpenAiAssistant={() => setAiAssistantOpen(true)}
          onOpenESud={() => handleOpenSectionModal('esud')}
          onOpenFiling={() => setGlobalFilingOpen(true)}
          onOpenAppealCenter={openAppealCenter}
        />
      )}

      {/* Keyboard users land here first and can jump past the long nav and the
          hero. Styles live in index.css as .skip-link because the utility
          combination was being purged from the build. The link is wrapped in a
          nav landmark so no content sits outside a landmark (axe: region). */}
      <nav aria-label="Быстрый переход к содержимому">
        <a href="#main-content" className="skip-link">
          Перейти к содержанию
        </a>
      </nav>

      <main
        id="main-content"
        tabIndex={-1}
        className={`public-readable relative z-10 flex flex-col space-y-0 min-h-screen focus:outline-none ${
          isStandalone ? '' : 'public-nav-offset'
        }`}
      >
        {/* Blind mode announcements for screen readers. The text is injected by
            BlindModeBar (chapter jumps, speech start/stop). It lives inside the
            main landmark so no readable text sits outside a landmark. */}
        <div className="sr-only" role="status" aria-live="polite" aria-atomic="true">
          {announcement}
        </div>
        <Outlet 
          context={{ 
            handleOpenSectionModal,
            handleOpenAiAssistant: () => setAiAssistantOpen(true),
            handleOpenNotifications: () => setNotificationsOpen(true),
          }} 
        />
        
        {!isStandalone && <Footer onOpenSectionModal={handleOpenSectionModal} />}

      </main>

      <BlindModeBar />

      {/* Standard Section Modals */}
      <JudicialModal
        isOpen={modalOpen}
        activeTab={activeTab}
        courtContext={courtContext}
        onClose={() => {
          setModalOpen(false);
          setCourtContext(null);
        }}
        onSelectTab={(tab) => setActiveTab(tab)}
      />

      <React.Suspense fallback={null}>
        {/* Notification Center */}
        {notificationsOpen && (
          <NotificationCenterModal
            isOpen={notificationsOpen}
            onClose={() => setNotificationsOpen(false)}
          />
        )}

        {/* Global Filing Modal */}
        {globalFilingOpen && (
          <NewFilingModal
            isOpen={globalFilingOpen}
            onClose={() => setGlobalFilingOpen(false)}
          />
        )}

        {/* Citizen appeal centre: appeals, claims and partner organisations */}
        {appealCenterOpen && (
          <AppealCenterModal
            isOpen={appealCenterOpen}
            initialView={appealCenterView}
            onClose={() => setAppealCenterOpen(false)}
            onOpenAppeals={() => handleOpenSectionModal('appeals')}
            onOpenFiling={() => setGlobalFilingOpen(true)}
          />
        )}

        {/* Universal Search */}
        {globalSearchOpen && (
          <GlobalSearchModal
            isOpen={globalSearchOpen}
            onClose={() => setGlobalSearchOpen(false)}
          />
        )}
      </React.Suspense>

      {/* The assistant keeps its launcher in the corner on every public page;
          the panel opens above it and the conversation survives closing. */}
      <React.Suspense fallback={null}>
        <AILiveChat
          isOpen={aiAssistantOpen}
          onOpen={() => setAiAssistantOpen(true)}
          onClose={() => setAiAssistantOpen(false)}
        />
      </React.Suspense>
    </div>
  );
};
