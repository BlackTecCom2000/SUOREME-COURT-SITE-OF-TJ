import React from 'react';
import { Reveal } from '../Reveal';
import {
  MapPin,
  Phone,
  Mail,
  ArrowUpRight,
  Calendar,
  ShieldCheck,
  Clock,
  FileText,
  Search,
  Gavel,
} from 'lucide-react';
import { useLanguage } from '../../context/LanguageContext';
import { useDeviceCapability } from '../../context/DeviceCapabilityContext';
import { PRESIDENT_MESSAGE } from '../../data/portalLinks';

interface Section07ContactsProps {
  onOpenContacts: () => void;
  onOpenAppeal: () => void;
  onFindCase: () => void;
  onOpenActs: () => void;
}

export const Section07Contacts: React.FC<Section07ContactsProps> = ({
  onOpenContacts,
  onOpenAppeal,
  onFindCase,
  onOpenActs,
}) => {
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
      className="relative section-rhythm px-4 sm:px-8 md:px-12 text-theme-text overflow-hidden select-none"
    >

      <div className="site-container relative z-10 space-y-6">
        {/* Section header and the President share one row: the head of state
            sits beside the contacts card here, not two sections further down. */}
        <Reveal delay={100}>
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-stretch mb-8">
            <div className="lg:col-span-8 min-[1440px]:col-span-9 title-pod p-5 sm:p-6 md:p-8">
              <div className="flex items-center gap-3 font-mono text-xs text-theme-textSec mb-4">
                <span className="tracking-widest text-theme-textSec font-semibold">( 01 )</span>
                <span className="text-theme-textMuted">[ 001 / 008 ]</span>
                <span className={`w-1.5 h-1.5 rounded-full bg-status-success ml-1 ${motionOff ? '' : 'animate-pulse'}`} />
                <span className="text-2xs text-theme-textMuted tracking-wider uppercase hidden sm:inline">
                  {t('contacts.badge')}
                </span>
              </div>

              <h1 className="public-section-title text-3xl sm:text-5xl md:text-6xl font-medium tracking-tight mb-4 drop-shadow-sm text-theme-text">
                {t('contacts.title1')}{' '}
                <span className="italic font-light text-theme-textSec">
                  {t('contacts.title1Italic')}
                </span>{' '}
                {t('contacts.title2')}
              </h1>

              <p className="text-sm sm:text-base leading-relaxed text-theme-textSec font-normal max-w-2xl">
                {t('contacts.description')}
              </p>

              {/* The first screen is the citizen's entry point: the three
                  actions below remove the hunt through menus for the cases
                  people actually come for. Appeal is the only gold CTA. */}
              <div className="mt-5 flex flex-wrap gap-2.5">
                <button
                  type="button"
                  onClick={onOpenAppeal}
                  className="btn-primary min-h-[44px] text-sm"
                >
                  <FileText size={15} aria-hidden="true" />
                  <span>{t('contacts.ctaAppeal')}</span>
                </button>
                <button
                  type="button"
                  onClick={onFindCase}
                  className="btn-secondary min-h-[44px] text-sm"
                >
                  <Search size={15} aria-hidden="true" />
                  <span>{t('contacts.ctaFindCase')}</span>
                </button>
                <button
                  type="button"
                  onClick={onOpenActs}
                  className="btn-secondary min-h-[44px] text-sm"
                >
                  <Gavel size={15} aria-hidden="true" />
                  <span>{t('contacts.ctaActs')}</span>
                </button>
              </div>
            </div>

            {/* Presidential card — separate glass card, equal height with the header pod.
                The 5:6 portrait needs 4/12 until 1440: at 3/12 (288px) the
                head was cropped by the short landscape window. */}
            <div className="lg:col-span-4 min-[1440px]:col-span-3 flex">
              <div className="flex w-full flex-col overflow-hidden rounded-2xl surface">
                <a
                  href={PRESIDENT_MESSAGE.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={`${leaderLabel}: ${presidentLabel}`}
                  className="group relative block aspect-[5/6] w-full overflow-hidden outline-none focus-visible:ring-2 focus-visible:ring-theme-gold/70 sm:aspect-[16/10] lg:aspect-auto lg:min-h-[11rem] lg:flex-1"
                >
                  {/* The official portrait is 5:6. Cropped into a short landscape
                      strip it lost the subject at the chest, so a phone gets the
                      portrait almost whole; the wide window keeps the head
                      centred instead of slicing it. */}
                  <img
                    src="/images/heroes/rahmon-official.jpg"
                    alt={presidentAlt}
                    width={1712}
                    height={2048}
                    loading="lazy"
                    decoding="async"
                    className="absolute inset-0 h-full w-full object-cover object-[50%_16%] transition-transform duration-500 ease-out group-hover:scale-[1.03] lg:object-[50%_12%]"
                  />
                  <span className="absolute left-2 top-2 inline-flex items-center gap-1.5 rounded-md bg-black/80 px-2 py-1 font-mono text-2xs font-semibold uppercase tracking-[0.14em] text-white/85 ring-1 ring-white/20">
                    <span className="h-1 w-1 rounded-full bg-white/70" aria-hidden="true" />
                    {leaderLabel}
                  </span>
                </a>
                <div className="px-3 py-2.5">
                  <p className="truncate text-xs font-semibold text-theme-text sm:text-sm">
                    {presidentLabel}
                  </p>
                  <div className="mt-2 grid grid-cols-3 gap-1.5">
                    {presidentLinks.map((link) => (
                      <a
                        key={link.url}
                        href={link.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="group/link flex min-h-[44px] flex-col items-center justify-center gap-0.5 rounded-lg border border-theme-border px-1 py-1 text-center font-mono text-2xs uppercase tracking-wider text-theme-textSec outline-none transition-colors hover:border-theme-borderHover hover:text-theme-text focus-visible:ring-2 focus-visible:ring-theme-gold/70"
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
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 mb-10">
          
          {/* Left: Official Headquarters Dossier */}
          <div className="lg:col-span-7">
            <Reveal delay={200}>
              <div className="p-5 content-card flex flex-col justify-between h-full">
                <div>
                  {/* Stacked on phones: the title and the city label used to
                      collide on one row at 390px. They sit side by side from sm. */}
                  <div className="flex flex-col gap-1 mb-4 sm:flex-row sm:items-center sm:justify-between sm:gap-4">
                    <span className="font-mono text-xs text-theme-textSec uppercase tracking-wider font-semibold flex items-center gap-2">
                      <MapPin size={16} />
                      <span>{t('contacts.headquarterTitle')}</span>
                    </span>
                    <span className="font-mono text-2xs text-theme-textMuted uppercase">
                      {t('contacts.cityCountry')}
                    </span>
                  </div>

                  <div className="space-y-4 font-mono text-xs text-theme-textSec mb-6">
                    <div className="p-4 rounded-xl surface-nest border flex items-start gap-3">
                      <MapPin size={18} className="text-theme-textMuted shrink-0 mt-0.5" />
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
                        <Phone size={18} className="text-theme-textMuted shrink-0 mt-0.5" />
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
                        <Mail size={18} className="text-theme-textMuted shrink-0 mt-0.5" />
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

                <button
                  type="button"
                  onClick={onOpenContacts}
                  className="btn-secondary w-full"
                >
                  <span>{t('contacts.ctaAllContacts')}</span>
                  <ArrowUpRight size={14} />
                </button>
              </div>
            </Reveal>
          </div>

          {/* Right: Citizens Personal Reception Schedule */}
          <div className="lg:col-span-5">
            <Reveal delay={250}>
              <div className="p-5 content-card flex flex-col justify-between h-full">
                <div>
                  <div className="flex items-center gap-2 font-mono text-xs text-theme-textSec uppercase tracking-wider font-semibold mb-4">
                    <Calendar size={16} />
                    <span>{language === 'en' ? 'Citizens Personal Reception' : language === 'tj' ? 'Ҷадвали қабули шаҳрвандон' : 'График приёма граждан'}</span>
                  </div>

                  <div className="space-y-3 font-mono text-xs text-theme-textSec mb-6">
                    <div className="p-3.5 rounded-xl surface-nest border">
                      <div className="text-2xs text-theme-textSec uppercase mb-1">
                        {language === 'en' ? 'Chief Justice' : language === 'tj' ? 'Раиси Суди Олии ҶТ' : 'Председатель Верховного суда'}
                      </div>
                      <div className="text-theme-text font-medium flex items-center justify-between">
                        <span>{language === 'en' ? 'Tuesdays' : language === 'tj' ? 'Сешанбе' : 'Вторник'}</span>
                        <span className="text-theme-text">09:00 – 12:00</span>
                      </div>
                    </div>

                    <div className="p-3.5 rounded-xl surface-nest border">
                      <div className="text-2xs text-theme-textSec uppercase mb-1">
                        {language === 'en' ? 'Deputy Chairpersons' : language === 'tj' ? 'Муовинони Раиси Суди Олӣ' : 'Заместители Председателя'}
                      </div>
                      <div className="text-theme-text font-medium flex items-center justify-between">
                        <span>{language === 'en' ? 'Thursdays' : language === 'tj' ? 'Панҷшанбе' : 'Четверг'}</span>
                        <span className="text-theme-text">14:00 – 17:00</span>
                      </div>
                    </div>
                  </div>
                </div>

                <div className="pt-3 border-t border-theme-border flex items-center gap-2 text-xs text-theme-textMuted">
                  <ShieldCheck size={14} className="text-theme-textMuted shrink-0" />
                  <span>{language === 'en' ? 'Prior appointment via registry required' : language === 'tj' ? 'Бо сабти пешакӣ тавассути котибот' : 'По предварительной записи через канцелярию'}</span>
                </div>
              </div>
            </Reveal>
          </div>

        </div>

        {/* Quick-contact chips — fast paths to the court */}
        <Reveal delay={450}>
          <div className="mt-6 flex flex-wrap gap-2 max-w-full">
            {[
              {
                icon: MapPin,
                label: language === 'tj' ? 'Манзили рӋсмӣ' : language === 'en' ? 'Official address' : 'Официальный адрес',
                value: t('contacts.cityCountry'),
              },
              {
                icon: Phone,
                label: language === 'tj' ? 'Гуруҳӣ' : language === 'en' ? 'Hotline' : 'Горячая линия',
                value: '+992 (37) 233-14-15',
              },
              {
                icon: Mail,
                label: language === 'tj' ? 'Почта' : language === 'en' ? 'E-mail' : 'Электронная почта',
                value: 'info@sud.tj',
              },
              {
                icon: Clock,
                label: language === 'tj' ? 'Иловати офис' : language === 'en' ? 'Office hours' : 'Часы работы офиса',
                value: '09:00 – 18:00',
              },
            ].map((c) => (
              <a
                key={c.label}
                href={c.icon === Mail ? 'mailto:info@sud.tj' : c.icon === Phone ? 'tel:+992372331415' : '#'}
                target={c.icon === Mail || c.icon === Phone ? '_self' : '_blank'}
                rel={c.icon === Mail || c.icon === Phone ? undefined : 'noopener noreferrer'}
                className="surface surface-card px-4 py-2.5 rounded-xl border border-theme-border flex items-center gap-2 font-mono text-2xs text-theme-text hover:border-theme-borderHover transition-colors cursor-pointer shrink-0"
              >
                <c.icon size={14} className="shrink-0 text-theme-textMuted" />
                <span className="font-medium">{c.label}</span>
                <span className="text-theme-textMuted">{c.value}</span>
              </a>
            ))}
          </div>
        </Reveal>
      </div>
    </section>
  );
};
