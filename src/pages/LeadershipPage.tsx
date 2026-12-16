import React, { useCallback, useEffect, useState } from 'react';
import { useSiteSync } from '../hooks/useSiteSync';
import { useLanguage } from '../context/LanguageContext';
import { useDeviceCapability } from '../context/DeviceCapabilityContext';
import { usePageMeta } from '../hooks/usePageMeta';
import { Breadcrumbs } from '../components/Breadcrumbs';
import { Reveal } from '../components/Reveal';


export const DEFAULT_LEADERS = [
  {
    id: 1,
    name_tj: 'Мирзозода Рустам Пираҳмад',
    name_ru: 'Мирзозода Рустам Пирахмад',
    name_en: 'Mirzozoda Rustam Pirahmad',
    title_tj: 'Раиси Суди Олӣ',
    title_ru: 'Председатель Верховного суда',
    title_en: 'Chief Justice of the Supreme Court',
    bio_tj: 'Роҳбарии умумии фаъолияти Суди Олӣ, раёсати Пленум ва Раёсати Суди Олии Ҷумҳурии Тоҷикистон, назорати иҷрои қонунҳо ва ташкили фаъолияти ҳокимияти судӣ.',
    bio_ru: 'Общее руководство деятельностью Верховного суда, председательствование на заседаниях Пленума и Президиума Верховного суда Республики Таджикистан.',
    bio_en: 'Overall leadership of the Supreme Court, presiding over Plenum and Presidium sessions, and judicial administration of the Republic of Tajikistan.',
    image_url: '',
    initials: 'МР',
  },
  {
    id: 2,
    name_tj: 'Лутфуллозода Шавкат',
    name_ru: 'Лутфуллозода Шавкат',
    name_en: 'Lutfullozoda Shavkat',
    title_tj: 'Муовини якуми Раис',
    title_ru: 'Первый заместитель Председателя',
    title_en: 'First Deputy Chief Justice',
    bio_tj: 'Ҳамоҳангсозии фаъолияти коллегияҳои судӣ, назорати ташкили мурофиаҳои судӣ ва иҷрои қарорҳои дастурии Пленуми Суди Олӣ.',
    bio_ru: 'Координация работы судебных коллегий и надзор за надлежащим отправлением правосудия.',
    bio_en: 'Coordination of specialized collegiums, supervisory audits, and procedural compliance.',
    image_url: '',
    initials: 'ЛШ',
  },
  {
    id: 3,
    name_tj: 'Тағозода Абдуқаҳҳор Саидмурод',
    name_ru: 'Тагозода Абдукаххор Саидмурод',
    name_en: 'Tagozoda Abdukahhor Saidmurod',
    title_tj: 'Муовини Раис',
    title_ru: 'Заместитель Председателя',
    title_en: 'Deputy Chief Justice',
    bio_tj: 'Роҳбарӣ ва назорат аз болои баррасии парвандаҳои маданӣ ва оилавӣ дар зинаҳои аввал, кассатсионӣ ва назоратӣ.',
    bio_ru: 'Руководство и надзор за рассмотрением гражданских и семейных дел в первой, кассационной и надзорной инстанциях.',
    bio_en: 'Leadership and oversight of civil and family cases across first-instance, cassation, and supervisory reviews.',
    image_url: '',
    initials: 'ТА',
  },
  {
    id: 4,
    name_tj: 'Раҷабзода Ҳотам Назар',
    name_ru: 'Раджабзода Хотам Назар',
    name_en: 'Rajabzoda Hotam Nazar',
    title_tj: 'Муовини Раис - Раиси коллегияи ҳарбӣ',
    title_ru: 'Заместитель Председателя - Председатель военной коллегии',
    title_en: 'Deputy Chief Justice - Chairman of the Military Collegium',
    bio_tj: 'Роҳбарии коллегияи ҳарбӣ, назорати фаъолияти судҳои ҳарбии гарнизонҳо ва ташкили қабули шаҳрвандон.',
    bio_ru: 'Руководство военной коллегией, надзор за деятельностью военных судов гарнизонов и организация приёма граждан.',
    bio_en: 'Leadership of the military collegium, oversight of garrison military courts, and coordination of citizen reception schedule.',
    image_url: '',
    initials: 'РҲ',
  },
];

const initialsFromName = (name?: string) => {
  const parts = String(name || '').trim().split(/\s+/).filter(Boolean);
  if (!parts.length) return 'РО';
  return (parts[0][0] + (parts[1]?.[0] || parts[0][1] || '')).toUpperCase();
};

const pickText = (value: unknown, fallback: string) =>
  typeof value === 'string' && value.trim() ? value : fallback;

/**
 * The database seed originally created the four leaders without biographies.
 * A partial API row must never erase the curated profile (bio, initials) —
 * fill every blank field from the matching default entry instead.
 */
export const mergeLeader = (row: any, index: number) => {
  const base =
    DEFAULT_LEADERS.find(
      (d) =>
        (row?.name_en && d.name_en === row.name_en) ||
        (row?.name_ru && d.name_ru === row.name_ru) ||
        (row?.name_tj && d.name_tj === row.name_tj)
    ) ||
    DEFAULT_LEADERS.find((d) => d.id === row?.id) ||
    DEFAULT_LEADERS[index] ||
    DEFAULT_LEADERS[0];
  const nameRu = pickText(row?.name_ru, base?.name_ru || pickText(row?.name_tj, ''));
  const nameTj = pickText(row?.name_tj, base?.name_tj || nameRu);
  const nameEn = pickText(row?.name_en, base?.name_en || nameRu);
  return {
    ...base,
    ...row,
    name_ru: nameRu,
    name_tj: nameTj,
    name_en: nameEn,
    title_ru: pickText(row?.title_ru, base?.title_ru || ''),
    title_tj: pickText(row?.title_tj, base?.title_tj || ''),
    title_en: pickText(row?.title_en, base?.title_en || ''),
    bio_ru: pickText(row?.bio_ru, base?.bio_ru || ''),
    bio_tj: pickText(row?.bio_tj, base?.bio_tj || ''),
    bio_en: pickText(row?.bio_en, base?.bio_en || ''),
    image_url: pickText(row?.image_url, base?.image_url || ''),
    initials: pickText(row?.initials, base?.initials || initialsFromName(nameRu)),
  };
};

export const LeadershipPage: React.FC = () => {
  const { language } = useLanguage();
  const { tier, isReducedMotion } = useDeviceCapability();
  const motionOff = tier === 'low-end' || isReducedMotion;
  usePageMeta(language === 'en' ? 'Court Leadership' : language === 'tj' ? 'Роҳбарияти суд' : 'Руководство суда');
  const [leaders, setLeaders] = useState<any[]>(DEFAULT_LEADERS);

  const refetchLeaders = useCallback(() => {
    fetch('/api/leadership')
      .then(res => res.json())
      .then(data => {
        if (Array.isArray(data) && data.length > 0) {
          setLeaders(data.map(mergeLeader));
        }
      })
      .catch(() => {
        setLeaders(DEFAULT_LEADERS);
      });
  }, []);
  useSiteSync(refetchLeaders, 5000);

  useEffect(() => {
    refetchLeaders();
  }, []);

  return (
    <div className="min-h-screen pt-8 sm:pt-10 lg:pt-12 pb-16 px-6 sm:px-12 lg:px-24 bg-theme-bg text-theme-text overflow-hidden relative">
      {/* Background glow effects — disabled on low-end */}
      {!motionOff && (
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-full max-w-4xl h-96 bg-theme-gold/10 blur-[120px] rounded-full opacity-50 pointer-events-none" />
      )}
      
      <div className="max-w-6xl mx-auto space-y-16 relative z-10">
        <Breadcrumbs
          items={[{ label: language === 'en' ? 'Leadership' : language === 'tj' ? 'Роҳбарият' : 'Руководство' }]}
        />
        <header data-cinematic-stage="page" className="border-b border-theme-border/30 pb-10">
          <Reveal delay={100}>
            <div className="flex items-center gap-3 mb-6">
              <div className={`w-2.5 h-2.5 rounded-full bg-theme-gold shadow-[0_0_15px_rgba(202,138,4,0.6)] ${motionOff ? '' : 'animate-pulse'}`} />
              <span className="font-mono text-xs text-theme-goldText tracking-widest uppercase">
                {language === 'en' ? 'Leadership' : language === 'tj' ? 'Роҳбарият' : 'Руководство'}
              </span>
            </div>
            <h1 className="text-4xl sm:text-6xl font-serif text-theme-text font-bold tracking-tight hero-blur-in" style={{ animationDelay: '0.15s' }}>
              {language === 'en' ? 'Leadership of the Supreme Court' : language === 'tj' ? 'Роҳбарияти Суди Олӣ' : 'Руководство Верховного суда'}
            </h1>
          </Reveal>
        </header>

        <section className="space-y-12">
          {leaders.map((leader, index) => (
            <Reveal key={leader.id} delay={200 + index * 100} className="flex-1">
              <div className="relative group p-[1px] rounded-3xl bg-gradient-to-br from-theme-gold/30 via-theme-border/20 to-transparent overflow-hidden">
                {/* Spotlight effect */}
                <div className="absolute inset-0 bg-gradient-to-tr from-theme-gold/5 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-[opacity] duration-700" />
                
                <div className="flex flex-col md:flex-row gap-10 p-8 sm:p-10 surface surface-card relative z-10 h-full">
                  
                  <div className="w-56 h-72 sm:w-64 sm:h-80 surface surface-card flex items-center justify-center flex-shrink-0">
                    <div className="flex flex-col items-center gap-3">
                      <span className="font-serif font-bold text-theme-gold text-5xl">{leader.initials || 'РО'}</span>
                      <span className="text-2xs font-mono tracking-widest uppercase text-theme-textMuted">СУДИ ОЛӢ</span>
                    </div>
                  </div>
                  
                  <div className="space-y-6 flex-1 pt-4">
                    <div>
                      <h2 className="text-3xl sm:text-4xl font-medium text-theme-text">
                        {language === 'en' ? leader.name_en : language === 'tj' ? leader.name_tj : leader.name_ru}
                      </h2>
                      <p className="text-theme-goldText font-mono text-sm uppercase mt-3 tracking-wider flex items-center gap-2">
                        <span className="w-8 h-[1px] bg-theme-gold/50" />
                        {language === 'en' ? leader.title_en : language === 'tj' ? leader.title_tj : leader.title_ru}
                      </p>
                    </div>
                    
                    <div className="pt-4 border-t border-theme-border/20">
                      <p className="text-base text-theme-textSec leading-relaxed font-light">
                        {language === 'en' ? leader.bio_en || 'Biography not available.' : language === 'tj' ? leader.bio_tj || 'Маълумотнома дастрас нест.' : leader.bio_ru || 'Биография не указана.'}
                      </p>
                    </div>
                  </div>

                </div>
              </div>
            </Reveal>
          ))}
        </section>

        {/* Leadership stats */}
        <Reveal delay={500}>
          <div className="cards-3 mt-12 max-w-full">
            {[
              {
                label: language === 'tj' ? 'Раҳбарон' : language === 'en' ? 'Leaders' : 'Руководители',
                value: String(leaders.length),
                accent: 'text-theme-gold',
              },
              {
                label: language === 'tj' ? 'Коллегияҳо' : language === 'en' ? 'Collegiums' : 'Коллегии',
                value: '5',
                accent: 'text-cyan-600 dark:text-cyan-400',
              },
              {
                label: language === 'tj' ? 'Онлайн' : language === 'en' ? 'Online' : 'Онлайн',
                value: '24/7',
                accent: 'text-emerald-600 dark:text-emerald-400',
              },
            ].map((s) => (
              <div key={s.label} className="surface surface-card p-6 rounded-xl border border-theme-gold/20 flex flex-col gap-2">
                <span className={`font-mono text-3xl font-bold ${s.accent}`}>{s.value}</span>
                <span className="font-mono text-2xs text-theme-textMuted uppercase tracking-wider">{s.label}</span>
              </div>
            ))}
          </div>
        </Reveal>
      </div>
    </div>
  );
};
