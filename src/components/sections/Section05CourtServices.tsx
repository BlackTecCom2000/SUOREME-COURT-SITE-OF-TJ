import React from 'react';
import { Reveal } from '../Reveal';
import {
  Send,
  FileDown,
  ArrowUpRight,
  Clock,
  Calculator,
  ShieldCheck,
  CheckCircle2,
  LibraryBig,
  Sparkles,
} from 'lucide-react';
import { useLanguage } from '../../context/LanguageContext';
import { useDeviceCapability } from '../../context/DeviceCapabilityContext';

interface Section05CourtServicesProps {
  onOpenService: (serviceKey: string) => void;
  onOpenDocs: () => void;
}

export const Section05CourtServices: React.FC<Section05CourtServicesProps> = ({
  onOpenService,
  onOpenDocs,
}) => {
  const { language, t } = useLanguage();
  const { tier, isReducedMotion } = useDeviceCapability();
  const motionOff = tier === 'low-end' || isReducedMotion;

  const services = [
    {
      id: 'esud',
      titleKey: 'eservices.service1Title',
      descKey: 'eservices.service1Desc',
      badgeKey: 'eservices.service1Badge',
      icon: Send,
      colorClass: 'text-cyan-600 dark:text-cyan-400',
    },
    {
      id: 'hearings',
      titleKey: 'eservices.service2Title',
      descKey: 'eservices.service2Desc',
      badgeKey: 'eservices.service2Badge',
      icon: Clock,
      colorClass: 'text-theme-gold',
    },
    {
      id: 'duties',
      titleKey: 'eservices.service3Title',
      descKey: 'eservices.service3Desc',
      badgeKey: 'eservices.service3Badge',
      icon: Calculator,
      colorClass: 'text-emerald-600 dark:text-emerald-400',
    },
    {
      id: 'docs',
      titleKey: 'appeals.docsTitle',
      descKey: 'eservices.service4Desc',
      badgeKey: 'eservices.service4Badge',
      icon: FileDown,
      colorClass: 'text-theme-digital',
    },
    {
      id: 'legislation-library',
      titleKey: 'eservices.service5Title',
      descKey: 'eservices.service5Desc',
      badgeKey: 'eservices.service5Badge',
      icon: LibraryBig,
      colorClass: 'text-theme-gold',
    },
  ];

  return (
    <section
      id="services"
      aria-label={t('nav.eservices')}
      className="relative section-rhythm px-4 md:px-6 text-theme-text overflow-hidden select-none"
    >

      <div className="site-container relative z-10 space-y-6">
        {/* Section Header with Liquid Glass UI Pod */}
        <Reveal delay={100}>
          <div className="title-pod w-full p-5 sm:p-6 md:p-8 mb-8 text-center">
            <div className="flex flex-wrap items-center justify-center gap-3 font-mono text-xs text-theme-textSec mb-4">
              <span className="tracking-widest text-theme-gold font-semibold">( 06 )</span>
              <span className="text-theme-textMuted">[ 006 / 008 ]</span>
              <span className={`w-1.5 h-1.5 rounded-full bg-cyan-400 ml-1 ${motionOff ? '' : 'animate-pulse'}`} />
              <span className="text-2xs text-theme-textMuted tracking-wider uppercase hidden sm:inline">
                {t('eservices.badge')}
              </span>
            </div>

            <h2 className="public-section-title text-3xl sm:text-5xl md:text-6xl font-medium tracking-tight mb-4 drop-shadow-sm text-theme-text">
              {t('eservices.title1')}{' '}
              <span className="italic font-light text-theme-gold">
                {t('eservices.title1Italic')}
              </span>{' '}
              {t('eservices.title2')}
            </h2>

            <p className="w-full text-center text-sm sm:text-base leading-relaxed text-theme-textSec font-normal">
              {t('eservices.description')}
            </p>
          </div>
        </Reveal>

        {/* 5 Primary Interactive Service Portals */}
        <div className="cards-3 auto-rows-fr mb-8">
          {services.map((item, idx) => {
            const Icon = item.icon;
            return (
              <Reveal key={item.id} delay={200 + idx * 60}>
                <div
                  onClick={() => {
                    if (item.id === 'docs') onOpenDocs();
                    else if (item.id === 'legislation-library') {
                      document.getElementById('legislative-library')?.scrollIntoView({ behavior: 'smooth' });
                    } else onOpenService(item.id);
                  }}
                  className="group p-4 surface surface-card sheen press-tactile hover:border-theme-gold transition-[border-color,box-shadow,background-color] duration-300 cursor-pointer flex flex-col justify-between h-full min-h-[160px] relative overflow-hidden text-center"
                >
                  <div className="w-full">
                    <div className="flex items-center justify-center gap-2.5 mb-3">
                      <div className="p-2 rounded-lg surface-nest border">
                        <Icon size={20} className={item.colorClass} />
                      </div>
                      <span className="font-mono text-2xs px-2 py-1 rounded-full border border-theme-border bg-theme-bg/40 text-theme-textMuted uppercase tracking-wider">
                        {t(item.badgeKey)}
                      </span>
                    </div>

                    <h3 className="w-full text-center text-sm font-medium text-theme-text group-hover:text-theme-goldText transition-colors mb-2">
                      {t(item.titleKey)}
                    </h3>

                    <p className="w-full text-center text-xs text-theme-textSec leading-relaxed">
                      {t(item.descKey)}
                    </p>
                  </div>

                  <div className="w-full mt-4 pt-2 border-t border-theme-border flex flex-wrap items-center justify-center gap-3 font-mono text-2xs text-theme-textMuted group-hover:text-theme-text transition-colors">
                    <span className="text-theme-gold flex items-center gap-1">
                      <ShieldCheck size={12} />
                      <span>SUD.TJ</span>
                    </span>
                    <ArrowUpRight size={13} className="text-theme-gold transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
                  </div>
                </div>
              </Reveal>
            );
          })}
        </div>

        {/* Service Guarantees row — trust signals under the service cards */}
        <Reveal delay={520}>
          <div className="mt-6 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 max-w-full">
            {[
              {
                icon: ShieldCheck,
                label: language === 'tj' ? 'Шифрбутӣ' : language === 'en' ? 'Encrypted' : 'Зашифровано',
                detail: '256-bit',
              },
              {
                icon: Clock,
                label: language === 'tj' ? 'Ба ҳама вақт' : language === 'en' ? '24/7 access' : 'Доступ круглосуточно',
                detail: '7/24',
              },
              {
                icon: CheckCircle2,
                label: language === 'tj' ? 'Верифация' : language === 'en' ? 'Verified' : 'Верифицировано',
                detail: 'QR',
              },
              {
                icon: Sparkles,
                label: language === 'tj' ? 'Бинзабат' : language === 'en' ? 'Impartial' : 'Беспристрастно',
                detail: 'AI-free',
              },
            ].map((g) => (
              <div key={g.label} className="surface surface-card p-4 rounded-xl border border-theme-gold/20 flex flex-col items-center justify-center gap-2 text-center">
                <div className="p-2 rounded-lg bg-theme-gold/10 text-theme-gold">
                  <g.icon size={16} />
                </div>
                <span className="font-mono text-xs text-theme-text text-center">{g.label}</span>
                <span className="font-mono text-2xs text-theme-textMuted text-center">{g.detail}</span>
              </div>
            ))}
          </div>
        </Reveal>
      </div>
    </section>
  );
};
