import React from 'react';
import { ArrowUpRight, BookOpen, Shield, Users, Gavel, Scale } from 'lucide-react';
import { Reveal } from '../Reveal';
import { useLanguage } from '../../context/LanguageContext';
import { useDeviceCapability } from '../../context/DeviceCapabilityContext';

interface Section02MissionProps {
  onOpenAbout: () => void;
  onOpenCollegium: (collegiumKey: string) => void;
}

export const Section02Mission: React.FC<Section02MissionProps> = ({
  onOpenAbout,
  onOpenCollegium,
}) => {
  const { t } = useLanguage();
  const { tier, isReducedMotion } = useDeviceCapability();
  const motionOff = tier === 'low-end' || isReducedMotion;

  const collegiums = [
    {
      id: 'civil',
      titleKey: 'mission.civilName',
      descKey: 'mission.civilDesc',
      icon: Scale,
      colorClass: 'text-cyan-600 dark:text-cyan-400',
    },
    {
      id: 'family',
      titleKey: 'mission.familyName',
      descKey: 'mission.familyDesc',
      icon: Users,
      colorClass: 'text-amber-600 dark:text-amber-400',
    },
    {
      id: 'criminal',
      titleKey: 'mission.criminalName',
      descKey: 'mission.criminalDesc',
      icon: Gavel,
      colorClass: 'text-red-600 dark:text-red-400',
    },
    {
      id: 'admin',
      titleKey: 'mission.adminName',
      descKey: 'mission.adminDesc',
      icon: BookOpen,
      colorClass: 'text-emerald-600 dark:text-emerald-400',
    },
    {
      id: 'military',
      titleKey: 'mission.militaryName',
      descKey: 'mission.militaryDesc',
      icon: Shield,
      colorClass: 'text-theme-gold',
    },
  ];

  return (
    <section
      id="mission"
      aria-label={t('nav.mission')}
      className="relative section-rhythm px-4 md:px-6 text-theme-text overflow-hidden"
    >
      <div className="site-container relative z-10">
        {/* Section Header with Liquid Glass UI Pod */}
        <Reveal delay={100}>
          <div className="title-pod w-full p-5 sm:p-6 md:p-8 mb-10 text-center">
            <div className="flex flex-wrap items-center justify-center gap-3 font-mono text-xs text-theme-textSec mb-4">
              <span className="tracking-widest text-theme-gold font-semibold">( 04 )</span>
              <span className="text-theme-textMuted">[ 004 / 008 ]</span>
              <span className={`w-1.5 h-1.5 rounded-full bg-theme-gold ml-1 ${motionOff ? '' : 'animate-pulse'}`} />
              <span className="text-2xs text-theme-textMuted tracking-wider uppercase">
                {t('mission.badge')}
              </span>
            </div>

            <h2 className="public-section-title text-3xl sm:text-5xl md:text-6xl font-medium tracking-tight mb-2 text-theme-text drop-shadow-sm">
              {t('mission.title1')}{' '}
              <span className="italic font-light text-theme-gold">
                {t('mission.title1Italic')}
              </span>{' '}
              {t('mission.title2')}
            </h2>
          </div>
        </Reveal>

        {/* Constitutional Quote Banner */}
        <Reveal delay={250}>
          <div
            onClick={onOpenAbout}
            className="mb-8 p-5 sm:p-6 surface surface-card sheen press-tactile relative overflow-hidden cursor-pointer hover:border-theme-gold/60 transition-[border-color] text-center"
          >
            <div className="absolute -right-10 -bottom-10 w-48 h-48 bg-theme-gold/5 rounded-full blur-2xl pointer-events-none" />
            <div className="w-full text-center font-mono text-xs text-theme-goldText uppercase tracking-wider mb-2">
              {t('mission.constArticle')}
            </div>
            <p className="w-full text-center text-base sm:text-xl font-serif italic text-theme-textSec leading-relaxed">
              {t('mission.constQuote')}
            </p>
          </div>
        </Reveal>

        {/* Collegium purpose stats row */}
        <Reveal delay={340}>
          <div className="mt-6 grid grid-cols-1 sm:grid-cols-3 gap-3 max-w-full">
            {[
              {
                label: t('mission.statAccess'),
                value: '100%',
                accent: 'text-theme-gold',
              },
              {
                label: t('mission.statCourts'),
                value: '75',
                accent: 'text-cyan-600 dark:text-cyan-400',
              },
              {
                label: t('mission.statDays'),
                value: '3',
                accent: 'text-emerald-600 dark:text-emerald-400',
              },
            ].map((s) => (
              <div
                key={s.label}
                className="surface surface-card p-4 rounded-xl border border-theme-gold/20 flex flex-col items-center justify-center gap-1 text-center"
              >
                <span className={`font-mono text-3xl font-bold ${s.accent}`}>{s.value}</span>
                <span className="font-mono text-2xs text-theme-textMuted uppercase tracking-wider text-center">
                  {s.label}
                </span>
              </div>
            ))}
          </div>
        </Reveal>

        {/* 5 Judicial Collegiums Grid */}
        <Reveal delay={400}>
          <div className="surface surface-card w-full text-center font-mono text-xs text-theme-textMuted uppercase tracking-wider mb-4 mt-6 rounded-xl px-4 py-3">
            {t('mission.collegiumsTitle')}
          </div>
        </Reveal>

        <div className="cards-3 auto-rows-fr">
          {collegiums.map((item, idx) => {
            const Icon = item.icon;
            return (
              <Reveal key={item.id} delay={350 + idx * 60}>
                <div
                  onClick={() => onOpenCollegium(item.id)}
                  className="group p-4 surface surface-card sheen press-tactile hover:border-theme-borderHover transition-[border-color] cursor-pointer relative overflow-hidden flex flex-col justify-between h-full min-h-[140px] text-center"
                >
                  <div className="w-full">
                    <div className="flex items-center justify-center gap-2.5 mb-3">
                      <div className="p-2 rounded-lg surface">
                        <Icon size={18} className={item.colorClass} />
                      </div>
                      <ArrowUpRight
                        size={14}
                        className="text-theme-textMuted group-hover:text-theme-gold group-hover:-translate-y-0.5 group-hover:translate-x-0.5 transition-[transform,color]"
                      />
                    </div>
                    <h3 className="w-full text-center font-medium text-sm sm:text-base text-theme-text mb-2">
                      {t(item.titleKey)}
                    </h3>
                    <p className="w-full text-center text-xs text-theme-textSec leading-relaxed">
                      {t(item.descKey)}
                    </p>
                  </div>

                  <div className="w-full mt-4 pt-2 border-t border-theme-border flex flex-wrap items-center justify-center gap-2 font-mono text-2xs text-theme-textMuted">
                    <span>SUD.TJ // COLLEGIUM</span>
                    <span className="text-theme-gold">{t('nav.openPortal')}</span>
                  </div>
                </div>
              </Reveal>
            );
          })}
        </div>
      </div>
    </section>
  );
};
