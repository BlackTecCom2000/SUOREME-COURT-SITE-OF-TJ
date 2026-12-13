import React, { useEffect, useMemo, useRef, useState } from 'react';
import type { CourtNodeData, RegionCluster } from '../../data/sudTjData';
import { REGIONAL_CLUSTERS } from '../../data/sudTjData';
import { useLanguage } from '../../context/LanguageContext';
import { regionAccent } from './regionAccent';
import { JudiciaryHeader } from './JudiciaryHeader';
import { TopCourtNavigation } from './TopCourtNavigation';
import { DigitalConnectorNetwork } from './DigitalConnectorNetwork';
import { RegionalCourtPanel } from './RegionalCourtPanel';
import { JudiciaryFooter } from './JudiciaryFooter';
import { Reveal } from '../Reveal';
import './judicial-map.css';

export interface JudicialSystemDashboardProps {
  courts: CourtNodeData[];
  searchQuery: string;
  onSearchChange: (value: string) => void;
  selectedRegion: string;
  onSelectRegion: (id: string) => void;
  activeCourtTypeFilter: 'all' | 'city' | 'district' | 'military';
  onToggleTypeFilter: (t: 'all' | 'city' | 'district' | 'military') => void;
  selectedCourtId?: string;
  onSelectCourt: (court: CourtNodeData) => void;
  onSelectSupreme: () => void;
  supremeSelected: boolean;
  onResetFilters: () => void;
  onOpenImmersive: () => void;
}

export const JudicialSystemDashboard: React.FC<JudicialSystemDashboardProps> = ({
  courts,
  searchQuery,
  onSearchChange,
  selectedRegion,
  onSelectRegion,
  activeCourtTypeFilter,
  onToggleTypeFilter,
  selectedCourtId,
  onSelectCourt,
  onSelectSupreme,
  supremeSelected,
  onResetFilters,
  onOpenImmersive,
}) => {
  const { language } = useLanguage();
  const [hoveredRegionId, setHoveredRegionId] = useState<string | null>(null);
  const [expandedRegionId, setExpandedRegionId] = useState<string | null>(null);
  const mapRef = useRef<HTMLDivElement>(null);

  /* The connector dashes and node pulses animate forever. Pause them while
     the whole map is outside the viewport — no visual change when it is in
     view (which is the only time anyone can see them). */
  useEffect(() => {
    const root = mapRef.current;
    if (!root || typeof IntersectionObserver === 'undefined') return;
    const observer = new IntersectionObserver(
      ([entry]) => { if (entry.isIntersecting) root.removeAttribute('data-paused'); else root.setAttribute('data-paused', ''); },
      { threshold: 0 }
    );
    observer.observe(root);
    return () => observer.disconnect();
  }, []);

  const handleResetFilters = () => {
    setExpandedRegionId(null);
    setHoveredRegionId(null);
    onResetFilters();
  };

  // Hydrate static clusters with live CMS courts (fallback to bundled data per cluster)
  const hydratedClusters = useMemo(
    () =>
      REGIONAL_CLUSTERS.map((cluster) => {
        const live = courts.filter((c) => c.regionId === cluster.id);
        return { ...cluster, courts: live.length > 0 ? live : cluster.courts };
      }),
    [courts]
  );

  useEffect(() => {
    const query = searchQuery.trim().toLocaleLowerCase();
    if (!query) return;
    const match = hydratedClusters.find((cluster) =>
      cluster.courts.some((court) =>
        [court.nameRu, court.nameTj, court.nameEn, court.domain]
          .filter((value): value is string => Boolean(value))
          .some((value) => value.toLocaleLowerCase().includes(query)),
      ),
    );
    if (match) setExpandedRegionId(match.id);
    else setExpandedRegionId(null);
  }, [searchQuery, hydratedClusters]);
  // Auto-focus region matching search (visual highlight only)
  const effectiveActiveRegion =
    selectedRegion !== 'all'
      ? selectedRegion
      : searchQuery.trim()
      ? (() => {
          const q = searchQuery.toLowerCase();
          const match = (hydratedClusters as Array<RegionCluster & { courts: CourtNodeData[] }>).find(
            (cl) =>
              cl.courts.some(
                (c) =>
                  c.nameRu.toLowerCase().includes(q) ||
                  c.nameTj.toLowerCase().includes(q) ||
                  (c.nameEn || '').toLowerCase().includes(q) ||
                   (c.domain || '').toLowerCase().includes(q)
              )
          );
          return match ? match.id : hoveredRegionId;
        })()
      : hoveredRegionId;



  return (
    <div ref={mapRef} className="judmap relative w-full overflow-hidden rounded-[18px] border border-[var(--surface-border)]">
      {/* Background: base + soft radial glow + faint grid */}
      <div className="absolute inset-0 pointer-events-none" aria-hidden="true" style={{ backgroundColor: 'transparent' }} />
      <div
        className="absolute inset-0 pointer-events-none"
        aria-hidden="true"
        style={{
          background:
            'radial-gradient(ellipse 70% 34% at 50% 0%, rgba(232,199,106,0.07), transparent 70%)',
        }}
      />
      <div
        className="absolute inset-0 pointer-events-none opacity-[0.05]"
        aria-hidden="true"
        style={{
          backgroundImage:
            'linear-gradient(var(--jm-border) 1px, transparent 1px), linear-gradient(90deg, var(--jm-border) 1px, transparent 1px)',
          backgroundSize: '44px 44px',
          maskImage: 'linear-gradient(to bottom, black 0%, transparent 55%)',
          WebkitMaskImage: 'linear-gradient(to bottom, black 0%, transparent 55%)',
        }}
      />

      <div className="relative w-full max-w-[1500px] mx-auto px-4 sm:px-8 py-4 sm:py-5 flex flex-col gap-4 sm:gap-5">
        <Reveal priority delay={50}>
          <JudiciaryHeader
            searchQuery={searchQuery}
            onSearchChange={onSearchChange}
            onResetFilters={handleResetFilters}
            onOpenImmersive={onOpenImmersive}
          />
        </Reveal>

        <TopCourtNavigation onSelectSupreme={onSelectSupreme} supremeSelected={supremeSelected} />

        {/* Connector band: own scrim zone so circuit lines never collide with the photo behind */}
        <Reveal delay={200}>
          <div className="judmap-panel rounded-2xl px-2 sm:px-3 pt-1 pb-1">
            <DigitalConnectorNetwork activeRegionId={effectiveActiveRegion} language={language} />
          </div>
        </Reveal>

        <div className="w-full grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-3 sm:gap-4 items-start">
          {hydratedClusters.map((cluster, idx) => (
            <RegionalCourtPanel
              key={cluster.id}
              cluster={cluster}
              index={idx}
              expanded={expandedRegionId === cluster.id}
              onToggleExpanded={() => {
                const willExpand = expandedRegionId !== cluster.id;
                setExpandedRegionId(willExpand ? cluster.id : null);
                if (willExpand) onSelectRegion(cluster.id);
                else if (selectedRegion === cluster.id) onSelectRegion('all');
              }}
              accent={regionAccent(cluster.id, cluster.colorHex)}
              selected={selectedRegion === cluster.id}
              muted={selectedRegion !== 'all' && selectedRegion !== cluster.id}
              focused={effectiveActiveRegion === cluster.id || selectedRegion === cluster.id}
              selectedCourtId={selectedCourtId}
              searchQuery={searchQuery}
              typeFilter={activeCourtTypeFilter}
              onSelectCourt={onSelectCourt}
              onToggleTypeFilter={(t) => onToggleTypeFilter(activeCourtTypeFilter === t ? 'all' : t)}
              onHover={setHoveredRegionId}
            />
          ))}
        </div>

        <JudiciaryFooter />
      </div>
    </div>
  );
};
