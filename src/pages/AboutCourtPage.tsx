import React, { useEffect, useState } from 'react';
import { useLanguage } from '../context/LanguageContext';
import { usePageMeta } from '../hooks/usePageMeta';
import { useDeviceCapability } from '../context/DeviceCapabilityContext';
import { Breadcrumbs } from '../components/Breadcrumbs';
import { Reveal } from '../components/Reveal';

export const AboutCourtPage: React.FC = () => {
  const { t, language } = useLanguage();
  const { tier, isReducedMotion } = useDeviceCapability();
  const motionOff = tier === 'low-end' || isReducedMotion;
  usePageMeta(
    language === 'en' ? 'About the Supreme Court' : language === 'tj' ? 'Дар бораи Суди Олӣ' : 'О Верховном суде',
    undefined,
    { modified: '2026-12-13' }
  );
  // P1 (audit 4.6): the two structural figures come from the court directory
  // (76 courts in 4 regional clusters), the publication count from the live
  // news API. No case-load numbers are shown because the portal has no
  // official source for them.
  const [newsCount, setNewsCount] = useState<number | null>(null);
  useEffect(() => {
    let alive = true;
    fetch('/api/news')
      .then((r) => (r.ok ? r.json() : null))
      .then((rows) => { if (alive && Array.isArray(rows)) setNewsCount(rows.length); })
      .catch(() => {});
    return () => { alive = false; };
  }, []);

  return (
    <div className="min-h-screen pt-24 pb-16 px-6 sm:px-12 lg:px-24">
      <div className="max-w-5xl mx-auto space-y-12">
        <Breadcrumbs
          items={[{ label: language === 'en' ? 'About' : language === 'tj' ? 'Маълумот' : 'О суде' }]}
        />
        <header data-cinematic-stage="page" className="border-b border-theme-border pb-8">
          <Reveal delay={100}>
            <div className="flex items-center gap-3 mb-4">
              <div className={`w-2.5 h-2.5 rounded-full bg-theme-gold ${motionOff ? '' : 'animate-pulse'}`} />
              <span className="font-mono text-xs text-theme-goldText tracking-widest uppercase">
                {language === 'en' ? 'About' : language === 'tj' ? 'Маълумот' : 'О суде'}
              </span>
            </div>
            <h1 className="text-4xl sm:text-5xl font-serif text-theme-text font-medium tracking-tight hero-blur-in" style={{ animationDelay: '0.15s' }}>
              {language === 'en' ? 'Constitutional Status & History' : language === 'tj' ? 'Мақоми конститутсионӣ ва таърих' : 'Конституционный статус и история'}
            </h1>
          </Reveal>
        </header>

        <section className="prose prose-sm sm:prose-base dark:prose-invert prose-theme max-w-none">
          <Reveal delay={200}>
            <p className="text-lg text-theme-textSec leading-relaxed">
              {t('hero.description')}
            </p>
          </Reveal>
          <div className="mt-8 grid grid-cols-1 md:grid-cols-2 gap-8">
            <Reveal delay={300} className="flex-1">
              <div className="p-6 surface surface-chip">
                <h3 className="text-xl font-medium text-theme-text mb-4">
                  {language === 'en' ? 'Powers' : language === 'tj' ? 'Ваколатҳо' : 'Полномочия'}
                </h3>
                <ul className="space-y-2 text-theme-textSec text-sm">
                  <li>• {language === 'en' ? 'Highest judicial instance' : language === 'tj' ? 'Инстансияи олии судӣ' : 'Высшая судебная инстанция'}</li>
                  <li>• {language === 'en' ? 'Supervisory review' : language === 'tj' ? 'Назорати судӣ' : 'Судебный надзор'}</li>
                  <li>• {language === 'en' ? 'Uniform interpretation of laws' : language === 'tj' ? 'Тафсири ягонаи қонунҳо' : 'Единое толкование законов'}</li>
                </ul>
              </div>
            </Reveal>
            <Reveal delay={350} className="flex-1">
              <div className="p-6 surface surface-chip">
                <h3 className="text-xl font-medium text-theme-text mb-4">
                  {language === 'en' ? 'Jurisdiction' : language === 'tj' ? 'Тобият' : 'Юрисдикция'}
                </h3>
                <ul className="space-y-2 text-theme-textSec text-sm">
                  <li>• {language === 'en' ? 'Civil cases' : language === 'tj' ? 'Парвандаҳои маданӣ' : 'Гражданские дела'}</li>
                  <li>• {language === 'en' ? 'Criminal cases' : language === 'tj' ? 'Парвандаҳои ҷиноятӣ' : 'Уголовные дела'}</li>
                  <li>• {language === 'en' ? 'Administrative cases' : language === 'tj' ? 'Парвандаҳои маъмурӣ' : 'Административные дела'}</li>
                </ul>
              </div>
            </Reveal>
          </div>
        </section>

        {/* Court stats — trust signals, sourced from the directory and news API */}
        <Reveal delay={450}>
          <div className="mt-12 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 max-w-full">
            {[
              {
                label: language === 'tj' ? 'Судҳо' : language === 'en' ? 'Courts' : 'Суды',
                value: '76',
                accent: 'text-theme-gold',
              },
              {
                label: language === 'tj' ? 'Вилоятҳо' : language === 'en' ? 'Regions' : 'Регионы',
                value: '4',
                accent: 'text-cyan-600 dark:text-cyan-400',
              },
              {
                label: language === 'tj' ? 'Нашрияҳо' : language === 'en' ? 'Publications' : 'Публикации',
                value: newsCount === null ? '—' : String(newsCount),
                accent: 'text-emerald-600 dark:text-emerald-400',
              },
              {
                label: language === 'tj' ? 'Забонҳо' : language === 'en' ? 'Languages' : 'Языки',
                value: '3',
                accent: 'text-amber-600 dark:text-amber-400',
              },
            ].map((s) => (
              <div key={s.label} className="surface surface-card p-5 rounded-xl border border-theme-gold/20 flex flex-col gap-2">
                <span className={`font-mono text-3xl font-bold ${s.accent}`}>{s.value}</span>
                <span className="font-mono text-2xs text-theme-textMuted uppercase tracking-wider">{s.label}</span>
              </div>
            ))}
          </div>
          <p className="mt-3 font-mono text-[10px] text-theme-textMuted uppercase tracking-widest">
            {language === 'en' ? 'Directory data as of 13.12.2026' : language === 'tj' ? 'Маълумот аз 13.12.2026' : 'Данные на 13.12.2026'}
          </p>
        </Reveal>
      </div>
    </div>
  );
};
