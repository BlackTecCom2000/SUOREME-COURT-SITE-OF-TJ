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
} from 'lucide-react';
import { useLanguage } from '../../context/LanguageContext';
import { useDeviceCapability } from '../../context/DeviceCapabilityContext';

interface Section07ContactsProps {
  onOpenContacts: () => void;
}

export const Section07Contacts: React.FC<Section07ContactsProps> = ({
  onOpenContacts,
}) => {
  const { language, t } = useLanguage();
  const { tier, isReducedMotion } = useDeviceCapability();
  const motionOff = tier === 'low-end' || isReducedMotion;

  return (
    <section
      id="contacts"
      aria-label={t('nav.contacts')}
      className="relative section-rhythm px-4 sm:px-8 md:px-12 text-theme-text overflow-hidden select-none"
    >

      <div className="site-container relative z-10 space-y-8">
        {/* Section Header with Liquid Glass UI Pod */}
        <Reveal delay={100}>
          <div className="liquid-glass-title-pod p-6 sm:p-8 md:p-10 max-w-4xl mb-12">
            <div className="flex items-center gap-3 font-mono text-xs text-theme-textSec mb-4">
              <span className="tracking-widest text-theme-gold font-semibold">( 01 )</span>
              <span className="text-theme-textMuted">[ 001 / 008 ]</span>
              <span className={`w-1.5 h-1.5 rounded-full bg-emerald-400 ml-1 ${motionOff ? '' : 'animate-pulse'}`} />
              <span className="text-2xs text-theme-textMuted tracking-wider uppercase hidden sm:inline">
                {t('contacts.badge')}
              </span>
            </div>

            <h2 className="public-section-title text-3xl sm:text-5xl md:text-6xl font-medium tracking-tight mb-4 drop-shadow-sm text-theme-text">
              {t('contacts.title1')}{' '}
              <span className="italic font-light text-theme-gold">
                {t('contacts.title1Italic')}
              </span>{' '}
              {t('contacts.title2')}
            </h2>

            <p className="text-sm sm:text-base leading-relaxed text-theme-textSec font-normal max-w-2xl">
              {t('contacts.description')}
            </p>
          </div>
        </Reveal>

        {/* 2-Column Split: Headquarters Contacts & Personal Reception Schedule */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 mb-16">
          
          {/* Left: Official Headquarters Dossier */}
          <div className="lg:col-span-7">
            <Reveal delay={200}>
              <div className="p-6 content-card flex flex-col justify-between h-full">
                <div>
                  {/* Stacked on phones: the title and the city label used to
                      collide on one row at 390px. They sit side by side from sm. */}
                  <div className="flex flex-col gap-1 mb-4 sm:flex-row sm:items-center sm:justify-between sm:gap-4">
                    <span className="font-mono text-xs text-theme-gold uppercase tracking-wider font-semibold flex items-center gap-2">
                      <MapPin size={16} />
                      <span>{t('contacts.headquarterTitle')}</span>
                    </span>
                    <span className="font-mono text-2xs text-theme-textMuted uppercase">
                      {t('contacts.cityCountry')}
                    </span>
                  </div>

                  <div className="space-y-4 font-mono text-xs text-theme-textSec mb-6">
                    <div className="p-4 rounded-xl glass-nest border flex items-start gap-3">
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
                      <div className="p-4 rounded-xl glass-nest border flex items-start gap-3">
                        <Phone size={18} className="text-cyan-600 dark:text-cyan-400 shrink-0 mt-0.5" />
                        <div>
                          <span className="text-2xs text-theme-textMuted uppercase block">
                            {t('contacts.hotlineLabel')}
                          </span>
                          <span className="text-theme-text font-medium mt-0.5 block">
                            +992 (37) 233-14-15
                          </span>
                        </div>
                      </div>

                      <div className="p-4 rounded-xl glass-nest border flex items-start gap-3">
                        <Mail size={18} className="text-emerald-600 dark:text-emerald-400 shrink-0 mt-0.5" />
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
              <div className="p-6 content-card flex flex-col justify-between h-full">
                <div>
                  <div className="flex items-center gap-2 font-mono text-xs text-theme-gold uppercase tracking-wider font-semibold mb-4">
                    <Calendar size={16} />
                    <span>{language === 'en' ? 'Citizens Personal Reception' : language === 'tj' ? 'Ҷадвали қабули шаҳрвандон' : 'График приёма граждан'}</span>
                  </div>

                  <div className="space-y-3 font-mono text-xs text-theme-textSec mb-6">
                    <div className="p-3.5 rounded-xl glass-nest border">
                      <div className="text-2xs text-theme-textMuted uppercase mb-1">
                        {language === 'en' ? 'Chief Justice' : language === 'tj' ? 'Раиси Суди Олии ҶТ' : 'Председатель Верховного суда'}
                      </div>
                      <div className="text-theme-text font-medium flex items-center justify-between">
                        <span>{language === 'en' ? 'Tuesdays' : language === 'tj' ? 'Сешанбе' : 'Вторник'}</span>
                        <span className="text-theme-gold">09:00 – 12:00</span>
                      </div>
                    </div>

                    <div className="p-3.5 rounded-xl glass-nest border">
                      <div className="text-2xs text-theme-textMuted uppercase mb-1">
                        {language === 'en' ? 'Deputy Chairpersons' : language === 'tj' ? 'Муовинони Раиси Суди Олӣ' : 'Заместители Председателя'}
                      </div>
                      <div className="text-theme-text font-medium flex items-center justify-between">
                        <span>{language === 'en' ? 'Thursdays' : language === 'tj' ? 'Панҷшанбе' : 'Четверг'}</span>
                        <span className="text-cyan-400">14:00 – 17:00</span>
                      </div>
                    </div>
                  </div>
                </div>

                <div className="pt-3 border-t border-theme-border flex items-center gap-2 text-xs text-theme-textMuted">
                  <ShieldCheck size={14} className="text-theme-gold shrink-0" />
                  <span>{language === 'en' ? 'Prior appointment via registry required' : language === 'tj' ? 'Бо сабти пешакӣ тавассути котибот' : 'По предварительной записи через канцелярию'}</span>
                </div>
              </div>
            </Reveal>
          </div>

        </div>

        {/* Quick-contact chips — fast paths to the court */}
        <Reveal delay={450}>
          <div className="mt-8 flex flex-wrap gap-3 max-w-full">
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
                className="glass glass-card px-4 py-2.5 rounded-xl border border-theme-gold/30 flex items-center gap-2 font-mono text-2xs text-theme-text group-hover:text-theme-gold transition-colors cursor-pointer shrink-0"
              >
                <c.icon size={14} className="shrink-0 text-theme-gold" />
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
