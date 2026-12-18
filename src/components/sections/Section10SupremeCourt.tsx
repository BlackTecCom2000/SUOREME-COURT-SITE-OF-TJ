import React, { useState, useEffect } from 'react';
import { Reveal } from '../Reveal';
import { MapPin, Phone, Mail, ArrowUpRight, BookOpen } from 'lucide-react';
import { useLanguage } from '../../context/LanguageContext';
import { useGlobalSync } from '../../hooks/useGlobalSync';
import { useDeviceCapability } from '../../context/DeviceCapabilityContext';

interface Section10SupremeCourtProps {
  onOpenNews: () => void;
  onOpenContacts: () => void;
}

interface NewsItem {
  id: number;
  slug: string;
  title_ru: string;
  title_tj: string;
  title_en: string;
  published_at: string;
}

export const Section10SupremeCourt: React.FC<Section10SupremeCourtProps> = ({
  onOpenNews,
  onOpenContacts,
}) => {
  const { language, t } = useLanguage();
  const { tier, isReducedMotion } = useDeviceCapability();
  const motionOff = tier === 'low-end' || isReducedMotion;
  const [news, setNews] = useState<NewsItem[]>([]);
  const [loading, setLoading] = useState(true);

  const refetchNews10 = () => {
    fetch('/api/news')
      .then(res => res.json())
      .then(data => {
        setNews(data);
        setLoading(false);
      })
      .catch(err => {
        console.error('Failed to load news', err);
        setLoading(false);
      });
  };
  useEffect(() => { refetchNews10(); }, []);
  useGlobalSync(refetchNews10, 5000);

  return (
    <section
      id="contacts"
      aria-label={t('nav.contacts')}
      className="relative section-rhythm px-4 md:px-6 text-theme-text overflow-hidden select-none"
    >

      {/* Section Header with Liquid Glass UI Pod */}
      <Reveal delay={100}>
        <div className="title-pod p-6 sm:p-8 md:p-10 max-w-4xl mb-12">
          <div className="flex items-center gap-3 font-mono text-theme-textSec text-xs mb-4">
            <span className="tracking-widest text-theme-gold font-semibold">( J )</span>
            <span className="text-theme-textMuted">[ 010 / 010 ]</span>
            <span className={`w-1.5 h-1.5 rounded-full bg-emerald-400 ml-2 ${motionOff ? '' : 'animate-pulse'}`} />
            <span className="text-2xs text-theme-textMuted tracking-wider uppercase hidden sm:inline">
              {t('contacts.badge')}
            </span>
          </div>

          <div className="public-section-title text-4xl sm:text-5xl md:text-6xl font-medium leading-[1.12] tracking-tight text-theme-text drop-shadow-sm mb-4">
            <div>
              {t('contacts.title1')}{' '}
              <span className="italic font-light text-theme-gold">
                {t('contacts.title1Italic')}
              </span>
            </div>
            <div className="text-theme-text">
              {t('contacts.title2')}
            </div>
          </div>

          <p className="text-sm text-theme-textSec leading-relaxed max-w-2xl">
            {t('contacts.description')}
          </p>
        </div>
      </Reveal>

      {/* 2-Column Split: Central Apparatus Contacts & Press News */}
      <div className="grid-12 mb-12">
        
        {/* Left Column: Official Headquarters Dossier */}
        <div className="lg:col-span-6">
          <Reveal delay={200}>
            <div className="content-card flex flex-col justify-between h-full">
              <div>
                <div className="flex items-center justify-between mb-4">
                  <span className="font-mono text-xs text-theme-goldText uppercase tracking-wider">
                    {t('contacts.headquarterTitle')}
                  </span>
                  <span className="font-mono text-2xs text-theme-textMuted uppercase">
                    {t('contacts.cityCountry')}
                  </span>
                </div>

                <div className="space-y-4 font-mono text-xs text-theme-textSec mb-6">
                  <div className="p-4 rounded-xl surface-nest border flex items-start gap-3">
                    <MapPin size={18} className="text-theme-gold shrink-0 mt-0.5" />
                    <div>
                      <span className="text-2xs text-theme-textMuted uppercase block">
                        {t('contacts.legalAddressLabel')}
                      </span>
                      <span className="text-theme-text font-sans text-sm font-medium mt-0.5 block">
                        {t('contacts.legalAddressValue')}
                      </span>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div className="p-4 rounded-xl surface-nest border flex items-start gap-3">
                      <Phone size={18} className="text-cyan-400 shrink-0 mt-0.5" />
                      <div>
                        <span className="text-2xs text-theme-textMuted uppercase block">
                          {t('contacts.hotlineLabel')}
                        </span>
                        <span className="text-theme-text font-medium mt-0.5 block">
                          +992 (37) 233-14-15
                        </span>
                      </div>
                    </div>

                    <div className="p-4 rounded-xl surface-nest border flex items-start gap-3">
                      <Mail size={18} className="text-emerald-400 shrink-0 mt-0.5" />
                      <div>
                        <span className="text-2xs text-theme-textMuted uppercase block">
                          {t('contacts.emailLabel')}
                        </span>
                        <span className="text-theme-text font-medium mt-0.5 block">
                          info@sud.tj
                        </span>
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              <div className="pt-4 border-t border-theme-border">
                <button
                  type="button"
                  onClick={onOpenContacts}
                  className="w-full py-4 rounded-full surface border-theme-border hover:border-theme-gold hover:text-theme-text font-mono text-xs uppercase tracking-wider text-theme-textSec flex items-center justify-center gap-2 transition-[border-color,color]"
                >
                  <span>{t('contacts.ctaAllContacts')}</span>
                  <ArrowUpRight size={14} />
                </button>
              </div>
            </div>
          </Reveal>
        </div>

        {/* Right Column: Press Center & Publications */}
        <div className="lg:col-span-6">
          <Reveal delay={300}>
            <div className="content-card flex flex-col justify-between h-full">
              <div>
                <div className="flex items-center justify-between mb-4">
                  <span className="font-mono text-xs text-theme-goldText uppercase tracking-wider">
                    {t('contacts.pressTitle')}
                  </span>
                  <button
                    type="button"
                    onClick={onOpenNews}
                    className="font-mono text-2xs text-theme-textMuted hover:text-theme-text flex items-center gap-1 transition-colors"
                  >
                    <span>{t('contacts.pressAll')}</span>
                    <ArrowUpRight size={12} />
                  </button>
                </div>

                <div className="space-y-3">
                  {loading ? (
                    <div className="text-center py-4 text-theme-textSec font-mono text-xs">{language === 'en' ? 'Loading…' : language === 'tj' ? 'Боргирӣ…' : 'Загрузка…'}</div>
                  ) : news.length === 0 ? (
                    <div className="text-center py-4 text-theme-textSec font-mono text-xs">{language === 'en' ? 'No news found' : language === 'tj' ? 'Хабарҳо нест' : 'Новостей нет'}</div>
                  ) : (
                    news.slice(0, 3).map((item) => (
                      <div
                        key={item.id}
                        onClick={onOpenNews}
                        className="group p-4 rounded-xl surface-nest border hover:border-theme-gold transition-[border-color,box-shadow] cursor-pointer shadow-xs"
                      >
                        <div className="flex items-center justify-between text-2xs font-mono text-theme-textMuted mb-1">
                          <span>{new Date(item.published_at).toLocaleDateString()}</span>
                          <span className="text-theme-gold">МАТБУОТ</span>
                        </div>
                        <h4 className="text-xs font-medium text-theme-text group-hover:text-theme-goldText transition-colors leading-snug line-clamp-2">
                          {language === 'en' ? (item.title_en || item.title_ru) : language === 'tj' ? item.title_tj : item.title_ru}
                        </h4>
                      </div>
                    ))
                  )}
                </div>
              </div>

              <div className="mt-6 pt-4 border-t border-theme-border flex items-center justify-between font-mono text-xs text-theme-textMuted">
                <span className="flex items-center gap-2 text-theme-gold">
                  <BookOpen size={14} />
                  <span>{t('contacts.magazineBtn')}</span>
                </span>
                <span className="text-emerald-400">PDF ONLINE</span>
              </div>
            </div>
          </Reveal>
        </div>

        {/* Court statistics — trust signals */}
        <Reveal delay={450}>
          <div className="mt-8 cards-3 max-w-full">
            {[
              {
                label: language === 'tj' ? 'Хизматрасони' : language === 'en' ? 'Services' : 'Услуги',
                value: '12',
                accent: 'text-theme-gold',
              },
              {
                label: language === 'tj' ? 'Баро сохт' : language === 'en' ? 'Available' : 'Доступно',
                value: '24/7',
                accent: 'text-emerald-600 dark:text-emerald-400',
              },
              {
                label: language === 'tj' ? 'Вилоятҳо' : language === 'en' ? 'Regions' : 'Регионы',
                value: '5',
                accent: 'text-cyan-600 dark:text-cyan-400',
              },
            ].map((s) => (
              <div key={s.label} className="surface surface-card p-4 rounded-xl border border-theme-gold/20 flex flex-col gap-1">
                <span className={`font-mono text-3xl font-bold ${s.accent}`}>{s.value}</span>
                <span className="font-mono text-2xs text-theme-textMuted uppercase tracking-wider">{s.label}</span>
              </div>
            ))}
          </div>
        </Reveal>
      </div>

      {/* Final Institutional Statement */}
      <Reveal delay={400}>
        <div className="p-8 surface surface-panel text-center relative overflow-hidden">
          <div className="max-w-2xl mx-auto">
            <h3 className="text-xl sm:text-2xl font-serif tracking-tight text-theme-text mb-2">
              {t('contacts.title1')} {t('contacts.title2')}
            </h3>
            <p className="font-mono text-xs sm:text-sm text-theme-goldText tracking-widest uppercase">
              {t('contacts.finalMotto')}
            </p>
          </div>
        </div>
      </Reveal>
    </section>
  );
};
