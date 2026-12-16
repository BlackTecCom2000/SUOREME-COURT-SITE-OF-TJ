import React, { useState, useEffect, useMemo } from 'react';
import { useLanguage } from '../../context/LanguageContext';
import { useGlobalSync } from '../../hooks/useGlobalSync';
import { Reveal } from '../Reveal';
import {
  REGIONAL_CLUSTERS,
  SUPREME_COURT_NODE,
  CourtNodeData,
} from '../../data/sudTjData';
import { JudicialSystemDashboard } from '../judicial-map/JudicialSystemDashboard';
import { SelectedCourtContextHub } from '../judicial-ecosystem/SelectedCourtContextHub';
import { RegionSummaryContextHub } from '../judicial-ecosystem/RegionSummaryContextHub';
import { SupremeCourtContextHub } from '../judicial-ecosystem/SupremeCourtContextHub';
import { ImmersivePresentationModal } from '../judicial-ecosystem/ImmersivePresentationModal';

interface Section04JudicialSystemProps {
  onOpenService?: (serviceKey: string, courtContext?: CourtNodeData) => void;
}

export const Section04JudicialSystem: React.FC<Section04JudicialSystemProps> = ({
  onOpenService,
}) => {
  const { language, t } = useLanguage();
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCourt, setSelectedCourt] = useState<CourtNodeData | null>(null);
  const [selectedRegion, setSelectedRegion] = useState<string>('all');
  const [activeCourtTypeFilter, setActiveCourtTypeFilter] = useState<'all' | 'city' | 'district' | 'military'>('all');
  const [isSupremeCourtSelected, setIsSupremeCourtSelected] = useState<boolean>(false);
  const [isImmersiveOpen, setIsImmersiveOpen] = useState(false);
  const [courtsData, setCourtsData] = useState<CourtNodeData[]>([]);

  // 1. Fetch CMS Court Data
  const refetchCourts = async () => {
    let isMounted = true;
    try {
      const response = await fetch('/api/courts');
      if (response.ok) {
        const data = await response.json();
        if (isMounted && Array.isArray(data) && data.length > 0) {
          const mappedCourts = data.map((c: any) => {
            const website = String(c.website || '').trim();
            return {
              id: c.id.toString(),
              nameRu: c.name_ru || '',
              nameTj: c.name_tj || c.name_ru || '',
              nameEn: c.name_en || '',
              shortNameRu: c.short_name_ru,
              shortNameTj: c.short_name_tj,
              shortNameEn: c.short_name_en,
              regionId: c.region,
              type: c.type,
              domain: website,
              url: website ? (/^https?:\/\//i.test(website) ? website : `https://${website}`) : '#',
              addressRu: c.address_ru || c.address || '',
              addressTj: c.address_tj || c.address_ru || c.address || '',
              addressEn: c.address_en || c.address_ru || c.address || '',
              phone: c.phone || '',
              email: c.email || '',
              status: (c.status || 'online') as CourtNodeData['status'],
            };
          });
          setCourtsData(mappedCourts);
        }
      }
    } catch {
      // use local
    }
  };
  useEffect(() => { refetchCourts(); }, []);
  useGlobalSync(refetchCourts, 5000);

  // 2. All Courts dataset (CMS or fallback local)
  const allCourtsList = useMemo(() => {
    if (courtsData.length > 0) return courtsData;
    return REGIONAL_CLUSTERS.flatMap((c) => c.courts);
  }, [courtsData]);

  // 3. Region Scoped Courts
  const scopedCourtsList = useMemo(() => {
    if (selectedRegion === 'all') return allCourtsList;
    return allCourtsList.filter((c) => c.regionId === selectedRegion);
  }, [allCourtsList, selectedRegion]);

  // Handler: Selecting a court node
  const handleSelectCourt = (court: CourtNodeData) => {
    if (court.id === SUPREME_COURT_NODE.id) {
      setIsSupremeCourtSelected(true);
      setSelectedCourt(null);
    } else {
      setSelectedCourt(court);
      setIsSupremeCourtSelected(false);
    }
  };

  // Handler: Selecting a region
  const handleSelectRegion = (regionId: string) => {
    setSelectedRegion(regionId);
    setSelectedCourt(null);
    setIsSupremeCourtSelected(false);
  };

  // Reset all filters
  const handleResetFilters = () => {
    setSelectedRegion('all');
    setActiveCourtTypeFilter('all');
    setSearchQuery('');
    setSelectedCourt(null);
    setIsSupremeCourtSelected(false);
  };

  // Active Region cluster object for Region Context Hub
  const activeCluster = useMemo(() => {
    if (selectedRegion === 'all') return null;
    const found = REGIONAL_CLUSTERS.find((r) => r.id === selectedRegion);
    if (!found) return null;
    return {
      ...found,
      courts: scopedCourtsList,
    };
  }, [selectedRegion, scopedCourtsList]);

  return (
    <section
      id="courts"
      aria-label={t('network.title1') + ' ' + t('network.title2')}
      className="relative section-rhythm px-4 md:px-6 text-theme-text overflow-hidden select-none"
    >

      <div className="site-container relative z-10 space-y-6">
        <JudicialSystemDashboard
          courts={allCourtsList}
          searchQuery={searchQuery}
          onSearchChange={(v) => {
            setSearchQuery(v);
            if (v.trim()) {
              setSelectedCourt(null);
              setIsSupremeCourtSelected(false);
            }
          }}
          selectedRegion={selectedRegion}
          onSelectRegion={handleSelectRegion}
          activeCourtTypeFilter={activeCourtTypeFilter}
          onToggleTypeFilter={setActiveCourtTypeFilter}
          selectedCourtId={selectedCourt?.id}
          onSelectCourt={handleSelectCourt}
          onSelectSupreme={() => handleSelectCourt(SUPREME_COURT_NODE)}
          supremeSelected={isSupremeCourtSelected}
          onResetFilters={handleResetFilters}
          onOpenImmersive={() => setIsImmersiveOpen(true)}
        />

        {/* Courts network stats — trust signals */}
        <Reveal delay={300}>
          <div className="mt-6 cards-3 max-w-full">
            {[
              {
                label: language === 'tj' ? 'Судҳо' : language === 'en' ? 'Courts' : 'Суды',
                value: String(allCourtsList.length),
                accent: 'text-theme-gold',
              },
              {
                label: language === 'tj' ? 'Вилоятҳо' : language === 'en' ? 'Regions' : 'Регионы',
                value: '5',
                accent: 'text-cyan-600 dark:text-cyan-400',
              },
              {
                label: language === 'tj' ? 'Онлайн' : language === 'en' ? 'Online' : 'Онлайн',
                value: '24/7',
                accent: 'text-emerald-600 dark:text-emerald-400',
              },
            ].map((s) => (
              <div key={s.label} className="surface surface-card p-4 rounded-xl border border-theme-gold/20 flex flex-col items-center justify-center gap-1 text-center">
                <span className={`font-mono text-3xl font-bold ${s.accent}`}>{s.value}</span>
                <span className="font-mono text-2xs text-theme-textMuted uppercase tracking-wider text-center">{s.label}</span>
              </div>
            ))}
          </div>
        </Reveal>

        {/* 6. CONTEXT HUBS AREA: INTEGRATED COURT / REGION / SUPREME COURT PANEL */}
        {isSupremeCourtSelected && (
          <div className="mt-4 animate-fadeIn">
            <SupremeCourtContextHub
              onClose={() => setIsSupremeCourtSelected(false)}
              onOpenService={onOpenService}
            />
          </div>
        )}

        {selectedCourt && !isSupremeCourtSelected && (
          <div className="mt-4 animate-fadeIn">
            <SelectedCourtContextHub
              court={selectedCourt}
              onClose={() => setSelectedCourt(null)}
              onOpenService={onOpenService}
            />
          </div>
        )}

        {selectedRegion !== 'all' && !selectedCourt && !isSupremeCourtSelected && activeCluster && (
          <div className="mt-4 animate-fadeIn">
            <RegionSummaryContextHub
              cluster={activeCluster}
              onClose={() => setSelectedRegion('all')}
              onSelectCourt={handleSelectCourt}
            />
          </div>
        )}
      </div>

      {/* 7. FULLSCREEN 4K PRESENTATION MODAL */}
      <ImmersivePresentationModal
        isOpen={isImmersiveOpen}
        onClose={() => setIsImmersiveOpen(false)}
        onSelectCourt={handleSelectCourt}
        selectedCourt={selectedCourt}
      />
    </section>
  );
};
export default Section04JudicialSystem;
