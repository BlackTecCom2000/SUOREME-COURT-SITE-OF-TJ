import React from 'react';
import { Reveal } from '../Reveal';
import {
  MapPin,
  Phone,
  Mail,
  ArrowUpRight,
  Calendar,
  ShieldCheck,
} from 'lucide-react';
import { useLanguage } from '../../context/LanguageContext';
import { useDeviceCapability } from '../../context/DeviceCapabilityContext';
import { PRESIDENT_MESSAGE } from '../../data/portalLinks';

export const Section07Contacts: React.FC = () => {
  const { language, t } = useLanguage();
  const { tier, isReducedMotion } = useDeviceCapability();
  const motionOff = tier === 'low-end' || isReducedMotion;

  const presidentLabel =
    language === 'tj' ? 'Паёмҳои Президент' : language === 'en' ? 'Messages of the President' : 'Послания Президента';
  const presidentAlt =
    language === 'tj'
      ? 'Эмомалӣ Раҳмон, Президенти Ҷумҳурии Тоҷикистон'
      : language === 'en'
        ? 'Emomali Rahmon, President of the Republic of Tajikistan'
        : 'Эмомали Рахмон, Президент Республики Таджикистан';
  const leaderLabel =
    language === 'tj' ? 'Пешвои миллат' : language === 'en' ? 'Leader of the Nation' : 'Лидер нации';

  const presidentLinks = [
    { url: 'https://president.tj/meetings', label: language === 'tj' ? 'Мулоқотҳо' : language === 'en' ? 'Meetings' : 'Встречи' },
    { url: 'https://president.tj/speeches', label: language === 'tj' ? 'Суханрониҳо' : language === 'en' ? 'Speeches' : 'Выступления' },
    { url: 'https://president.tj/missives', label: language === 'tj' ? 'Паёмҳо' : language === 'en' ? 'Missives' : 'Послания' },
  ];

  return (
    <section
      id="contacts"
      aria-label={t('nav.contacts')}
      className="relative section-rhythm !pt-10 px-4 md:px-6 text-theme-text overflow-hidden select-none"
    >

      <div className="site-container relative z-10 space-y-6">
        {/* Section header and the President share one row: the head of state
            sits beside the contacts card here, not two sections further down. */}
        <Reveal delay={100}>
          <div className="grid-12 items-stretch mb-8">
            <div className="lg:col-span-9 title-pod flex flex-col justify-center p-4 sm:p-6 md:p-7 text-center">
              <div className="flex flex-wrap items-center justify-center gap-3 font-mono text-xs text-theme-textSec mb-3">
                <span className="tracking-widest text-theme-textSec font-semibold">( 01 )</span>
                <span className="text-theme-textMuted">[ 001 / 008 ]</span>
                <span className={`w-1.5 h-1.5 rounded-full bg-status-success ml-1 ${motionOff ? '' : 'animate-pulse'}`} />
                <span className="text-2xs text-theme-textMuted tracking-wider uppercase hidden sm:inline">
                  {t('contacts.badge')}
                </span>
              </div>

              <h1 className="public-section-title text-2xl sm:text-4xl lg:text-5xl font-medium tracking-tight mb-3 drop-shadow-sm text-theme-text">
                {t('contacts.title1')}{' '}
                <span className="italic font-light text-theme-textSec">
                  {t('contacts.title1Italic')}
                </span>{' '}
                {t('contacts.title2')}
              </h1>

              <p className="w-full text-center text-sm sm:text-base leading-relaxed text-theme-textSec font-normal">
                {t('contacts.description')}
              </p>

              {/* Quick actions: the useful part of this pod — call, write,
                  or jump straight to the reception schedule below. */}
              <div className="mt-5 flex flex-wrap items-center justify-center gap-2">
                <a
                  href="tel:+992372331415"
                  className="surface-nest inline-flex min-h-[44px] items-center gap-2 rounded-xl border px-3.5 text-xs font-semibold text-theme-text transition-colors hover:border-theme-gold/50 hover:text-theme-goldText focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-theme-gold"
                >
                  <Phone size={15} className="shrink-0 text-theme-gold" aria-hidden="true" />
                  <span>{language === 'tj' ? 'Занг занед' : language === 'en' ? 'Call' : 'Позвонить'}</span>
                  <span className="font-mono text-theme-textMuted">+992 (37) 233-14-15</span>
                </a>
                <a
                  href="mailto:info@sud.tj"
                  className="surface-nest inline-flex min-h-[44px] items-center gap-2 rounded-xl border px-3.5 text-xs font-semibold text-theme-text transition-colors hover:border-theme-gold/50 hover:text-theme-goldText focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-theme-gold"
                >
                  <Mail size={15} className="shrink-0 text-theme-gold" aria-hidden="true" />
                  <span>{language === 'tj' ? 'Навиштан' : language === 'en' ? 'Write to us' : 'Написать нам'}</span>
                  <span className="font-mono text-theme-textMuted">info@sud.tj</span>
                </a>
                <a
                  href="#reception-schedule"
                  className="surface-nest inline-flex min-h-[44px] items-center gap-2 rounded-xl border px-3.5 text-xs font-semibold text-theme-text transition-colors hover:border-theme-gold/50 hover:text-theme-goldText focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-theme-gold"
                >
                  <Calendar size={15} className="shrink-0 text-theme-gold" aria-hidden="true" />
                  <span>
                    {language === 'tj' ? 'Ҷадвали қабул' : language === 'en' ? 'Reception hours' : 'График приёма'}
                  </span>
                </a>
              </div>

            </div>

            {/* Presidential card — separate glass card beside the header pod.
                The portrait is always shown whole: the frame follows the
                image's own 1712:2048 ratio instead of cropping it. */}
            <div className="mx-auto flex w-full max-w-[320px] lg:col-span-3 lg:mx-0 lg:max-w-none">
              <div className="flex w-full flex-col overflow-hidden rounded-2xl surface">
                <a
                  href={PRESIDENT_MESSAGE.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={`${leaderLabel}: ${presidentLabel}`}
                  className="group relative block aspect-[1712/2048] w-full overflow-hidden outline-none focus-visible:ring-2 focus-visible:ring-theme-gold/70"
                >
                  {/* object-contain at the image's natural ratio: the whole
                      official portrait is always visible, never cropped —
                      the frame grows/shrinks with the column width. */}
                  <img
                    src="/images/heroes/rahmon-official.jpg"
                    alt={presidentAlt}
                    width={1712}
                    height={2048}
                    loading="lazy"
                    decoding="async"
                    className="absolute inset-0 h-full w-full object-contain object-center"
                  />
                  <span className="absolute left-2 top-2 inline-flex items-center gap-2 rounded-md bg-black/80 px-2 py-1 font-mono text-2xs font-semibold uppercase tracking-[0.14em] text-white/85 ring-1 ring-white/20">
                    <span className="h-1 w-1 rounded-full bg-white/70" aria-hidden="true" />
                    {leaderLabel}
                  </span>
                </a>
                <div className="px-3 py-3 text-center">
                  <p className="text-center text-xs font-semibold text-theme-text sm:text-sm leading-snug">
                    {presidentLabel}
                  </p>
                  <div className="mt-2 grid grid-cols-3 gap-2">
                    {presidentLinks.map((link) => (
                      <a
                        key={link.url}
                        href={link.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="group/link flex min-h-[44px] flex-col items-center justify-center gap-1 rounded-lg border border-theme-border px-1 py-1 text-center font-mono text-2xs uppercase tracking-wider text-theme-textSec outline-none transition-colors hover:border-theme-borderHover hover:text-theme-text focus-visible:ring-2 focus-visible:ring-theme-gold/70"
                      >
                        <span className="leading-tight">{link.label}</span>
                        <ArrowUpRight size={10} className="shrink-0 transition-transform group-hover/link:-translate-y-0.5 group-hover/link:translate-x-0.5" />
                      </a>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </Reveal>

        {/* 2-Column Split: Headquarters Contacts & Personal Reception Schedule */}
        <div className="grid-12 mb-10">
          
          {/* Left: Official Headquarters Dossier */}
          <div className="lg:col-span-8">
            <Reveal delay={200}>
              <div className="p-5 content-card flex flex-col justify-between h-full">
                <div>
                  {/* Stacked on phones: the title and the city label used to
                      collide on one row at 390px. They sit side by side from sm. */}
                  <div className="flex flex-col items-center justify-center gap-1 mb-4 sm:flex-row sm:items-center sm:justify-center sm:gap-4 text-center">
                    <span className="font-mono text-xs text-theme-textSec uppercase tracking-wider font-semibold flex items-center justify-center gap-2">
                      <MapPin size={16} className="shrink-0" />
                      <span>{t('contacts.headquarterTitle')}</span>
                    </span>
                    <span className="font-mono text-2xs text-theme-textMuted uppercase text-center">
                      {t('contacts.cityCountry')}
                    </span>
                  </div>

                  <div className="space-y-4 font-mono text-xs text-theme-textSec mb-6">
                    <div className="p-4 rounded-xl surface-nest border flex flex-col items-center justify-center gap-2 text-center">
                      <MapPin size={18} className="text-theme-textMuted shrink-0" />
                      <div className="w-full">
                        <span className="text-2xs text-theme-textMuted uppercase block text-center">
                          {t('contacts.legalAddressLabel')}
                        </span>
                        <span className="text-theme-text font-sans text-sm font-medium mt-0.5 block text-center">
                          {t('contacts.legalAddressValue')}
                        </span>
                      </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <div className="p-4 rounded-xl surface-nest border flex flex-col items-center justify-center gap-2 text-center">
                        <Phone size={18} className="text-theme-textMuted shrink-0" />
                        <div className="w-full">
                          <span className="text-2xs text-theme-textMuted uppercase block text-center">
                            {t('contacts.hotlineLabel')}
                          </span>
                          <span className="text-theme-text font-medium mt-0.5 block text-center break-words">
                            +992 (37) 233-14-15
                          </span>
                        </div>
                      </div>

                      <div className="p-4 rounded-xl surface-nest border flex flex-col items-center justify-center gap-2 text-center">
                        <Mail size={18} className="text-theme-textMuted shrink-0" />
                        <div className="w-full">
                          <span className="text-2xs text-theme-textMuted uppercase block text-center">
                            {t('contacts.emailLabel')}
                          </span>
                          <span className="text-theme-text font-medium mt-0.5 block text-center break-all sm:break-words">
                            info@sud.tj
                          </span>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>

              </div>
            </Reveal>
          </div>

          {/* Right: Citizens Personal Reception Schedule */}
          <div className="lg:col-span-4">
            <Reveal delay={250}>
              <div id="reception-schedule" className="p-5 content-card flex flex-col justify-between h-full scroll-mt-44">
                <div>
                  <div className="flex items-center justify-center gap-2 font-mono text-xs text-theme-textSec uppercase tracking-wider font-semibold mb-4 text-center">
                    <Calendar size={16} className="shrink-0" />
                    <span>{language === 'en' ? 'Citizens Personal Reception' : language === 'tj' ? 'Ҷадвали қабули шаҳрвандон' : 'График приёма граждан'}</span>
                  </div>

                  <div className="space-y-3 font-mono text-xs text-theme-textSec mb-6">
                    <div className="p-4 rounded-xl surface-nest border text-center">
                      <div className="text-2xs text-theme-textSec uppercase mb-1 text-center">
                        {language === 'en' ? 'Chief Justice' : language === 'tj' ? 'Раиси Суди Олии ҶТ' : 'Председатель Верховного суда'}
                      </div>
                      <div className="text-theme-text font-medium flex flex-wrap items-center justify-center gap-x-4 gap-y-1 text-center">
                        <span>{language === 'en' ? 'Tuesdays' : language === 'tj' ? 'Сешанбе' : 'Вторник'}</span>
                        <span className="text-theme-text">09:00 – 12:00</span>
                      </div>
                    </div>

                    <div className="p-4 rounded-xl surface-nest border text-center">
                      <div className="text-2xs text-theme-textSec uppercase mb-1 text-center">
                        {language === 'en' ? 'Deputy Chairpersons' : language === 'tj' ? 'Муовинони Раиси Суди Олӣ' : 'Заместители Председателя'}
                      </div>
                      <div className="text-theme-text font-medium flex flex-wrap items-center justify-center gap-x-4 gap-y-1 text-center">
                        <span>{language === 'en' ? 'Thursdays' : language === 'tj' ? 'Панҷшанбе' : 'Четверг'}</span>
                        <span className="text-theme-text">14:00 – 17:00</span>
                      </div>
                    </div>
                  </div>
                </div>

                <div className="pt-3 border-t border-theme-border flex items-center justify-center gap-2 text-xs text-theme-textMuted text-center">
                  <ShieldCheck size={14} className="text-theme-textMuted shrink-0" />
                  <span>{language === 'en' ? 'Prior appointment via registry required' : language === 'tj' ? 'Бо сабти пешакӣ тавассути котибот' : 'По предварительной записи через канцелярию'}</span>
                </div>
              </div>
            </Reveal>
          </div>

        </div>
      </div>
    </section>
  );
};
