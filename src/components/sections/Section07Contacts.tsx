import React, { useState } from 'react';
import { Reveal } from '../Reveal';
import { Modal } from '../ui/Modal';
import {
  MapPin,
  Phone,
  Mail,
  Handshake,
  Speech,
  ScrollText,
  Calendar,
  CheckCircle2,
  ShieldCheck,
} from 'lucide-react';
import { useLanguage } from '../../context/LanguageContext';
import { useDeviceCapability } from '../../context/DeviceCapabilityContext';
import { PRESIDENT_MESSAGE } from '../../data/portalLinks';

export const Section07Contacts: React.FC = () => {
  const { language, t } = useLanguage();
  const { tier, isReducedMotion } = useDeviceCapability();
  const motionOff = tier === 'low-end' || isReducedMotion;
  const [receptionOpen, setReceptionOpen] = useState(false);
  const [regFormOpen, setRegFormOpen] = useState(false);
  const [regSending, setRegSending] = useState(false);
  const [regError, setRegError] = useState<string | null>(null);
  const [regResultId, setRegResultId] = useState<number | string | null>(null);

  const closeReceptionModal = () => {
    setReceptionOpen(false);
    setRegFormOpen(false);
    setRegResultId(null);
    setRegError(null);
  };

  // Reception registration goes through the same appeals inbox as citizen
  // appeals (subject/message carry the appointment details).
  const submitRegistration = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const fd = new FormData(event.currentTarget);
    const fullName = String(fd.get('fullName') || '').trim();
    const phone = String(fd.get('phone') || '').trim();
    const email = String(fd.get('email') || '').trim();
    const toWhom = String(fd.get('toWhom') || '').trim();
    const daySlot = String(fd.get('daySlot') || '').trim();
    const topic = String(fd.get('topic') || '').trim();
    const message = String(fd.get('message') || '').trim();
    const consent = fd.get('consent') === 'on';
    const pick = (ru: string, tj: string, en: string) =>
      language === 'tj' ? tj : language === 'en' ? en : ru;
    const fail = (text: string) => setRegError(text);
    if (fullName.length < 2) return fail(pick('Укажите ваше имя и фамилию', 'Ному насаби худро нишон диҳед', 'Please enter your full name'));
    if (phone.replace(/\D/g, '').length < 7) return fail(pick('Укажите корректный телефон', 'Рақами телефони дурустро нишон диҳед', 'Please enter a valid phone number'));
    if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return fail(pick('Некорректный адрес электронной почты', 'Нишонаи почтаи электронӣ нодуруст', 'Invalid email address'));
    if (!toWhom) return fail(pick('Выберите, к кому записываетесь на приём', 'Шахсеро интихоб кунед, ки ба назди ӯ сабт мешавед', 'Select who you are booking with'));
    if (!daySlot) return fail(pick('Выберите день и время приёма', 'Рӯз ва вақти қабулро интихоб кунед', 'Select a reception day and time'));
    if (message.length < 10) return fail(pick('Кратко опишите суть вопроса (минимум 10 символов)', 'Мавзӯи саволро кӯтоҳ тасвир намоед (на камтар аз 10 аломат)', 'Briefly describe your issue (at least 10 characters)'));
    if (!consent) return fail(pick('Необходимо согласие на обработку персональных данных', 'Розигӣ ба коркарди маълумоти шахсӣ лозим аст', 'Consent to personal data processing is required'));
    setRegSending(true);
    setRegError(null);
    try {
      const res = await fetch('/api/appeals', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          fullName,
          phone,
          email: email || undefined,
          subject: `${pick('Запись на приём', 'Сабт ба қабул', 'Reception booking')}: ${toWhom} — ${daySlot}${topic ? ` · ${topic}` : ''}`,
          message: `${message}\n\n${pick('Кому', 'Ба кӣ', 'To')}: ${toWhom}\n${pick('День приёма', 'Рӯзи қабул', 'Reception day')}: ${daySlot}`,
        }),
      });
      const data = await res.json().catch(() => null);
      if (!res.ok) {
        throw new Error(
          res.status === 429
            ? pick('Слишком много попыток. Попробуйте позже.', 'Кӯшишҳои зиёд. Баъдтар бисёр кунед.', 'Too many attempts. Try again later.')
            : (data && typeof data.error === 'string' && data.error) ||
                pick('Не удалось отправить заявку', 'Фиристодани дархост номуваффақ шуд', 'Could not submit the request'),
        );
      }
      setRegResultId(data && data.id != null ? (data.id as number | string) : null);
      setRegSending(false);
    } catch (err) {
      setRegSending(false);
      setRegError(err instanceof Error ? err.message : pick('Не удалось отправить заявку', 'Фиристодани дархост номуваффақ шуд', 'Could not submit the request'));
    }
  };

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
    { url: 'https://president.tj/meetings', Icon: Handshake, label: language === 'tj' ? 'Мулоқотҳо' : language === 'en' ? 'Meetings' : 'Встречи' },
    { url: 'https://president.tj/speeches', Icon: Speech, label: language === 'tj' ? 'Суханрониҳо' : language === 'en' ? 'Speeches' : 'Выступления' },
    { url: 'https://president.tj/missives', Icon: ScrollText, label: language === 'tj' ? 'Паёмҳо' : language === 'en' ? 'Missives' : 'Послания' },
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
          <div className="glass-edge surface surface-card p-3 sm:p-4">
          <div className="grid-12 items-stretch">
            <div className="lg:col-span-9 title-pod contacts-title-pod flex flex-col justify-center p-4 sm:p-6 md:p-7 text-center">
              <div className="mb-4 flex flex-wrap items-center justify-center gap-3 font-mono text-xs text-theme-textSec">
                <span aria-hidden="true" className="h-px w-10 bg-theme-gold/70" />
                <span className="tracking-widest text-theme-textSec font-semibold">( 01 )</span>
                <span className="text-theme-textMuted">[ 001 / 008 ]</span>
                <span className={`w-1.5 h-1.5 rounded-full bg-status-success ml-1 ${motionOff ? '' : 'animate-pulse'}`} />
                <span className="text-2xs text-theme-textMuted tracking-wider uppercase hidden sm:inline">
                  {t('contacts.badge')}
                </span>
              </div>

              <h1 className="public-section-title text-3xl sm:text-4xl lg:text-5xl font-medium tracking-tight mb-4 text-theme-text">
                {t('contacts.title1')}{' '}
                <span className="italic font-light text-theme-goldText">
                  {t('contacts.title1Italic')}
                </span>{' '}
                {t('contacts.title2')}
              </h1>

              <p className="w-full text-center text-sm sm:text-base leading-relaxed text-theme-textSec font-normal">
                {t('contacts.description')}
              </p>

              <div className="surface-nest mt-7 flex items-center justify-center gap-3 rounded-2xl border border-theme-border px-4 py-3 text-center">
                <span className="grid h-11 w-11 shrink-0 place-items-center rounded-xl border border-theme-gold/30 bg-theme-gold/10 text-theme-goldText">
                  <MapPin size={18} aria-hidden="true" />
                </span>
                <span className="min-w-0">
                  <span className="block font-mono text-[10px] uppercase tracking-wider text-theme-textMuted">
                    {t('contacts.legalAddressLabel')}
                  </span>
                  <a
                    href="https://yandex.com/maps/?text=734018%20Dushanbe%20Shevchenko%2055"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="mt-0.5 block font-sans text-sm font-medium text-theme-text underline decoration-dotted underline-offset-4 transition-colors hover:text-theme-goldText focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-theme-gold"
                  >
                    {t('contacts.legalAddressValue')}
                  </a>
                </span>
              </div>

              {/* Quick actions: call, write, or jump straight to the
                  reception schedule — three equal contact tiles. */}
              <div className="mt-3 grid gap-3 sm:grid-cols-3">
                <a
                  href="tel:+992372331415"
                  className="surface-nest group flex min-h-[44px] flex-col items-center gap-2 rounded-2xl border border-theme-border p-4 text-center transition-colors hover:border-theme-gold/50 focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-theme-gold"
                >
                  <span className="grid h-10 w-10 place-items-center rounded-xl border border-theme-gold/30 bg-theme-gold/10 text-theme-goldText">
                    <Phone size={17} aria-hidden="true" />
                  </span>
                  <span className="text-sm font-semibold text-theme-text">{language === 'tj' ? 'Занг занед' : language === 'en' ? 'Call' : 'Позвонить'}</span>
                  <span className="font-mono text-xs tabular-nums text-theme-textMuted">+992 (37) 233-14-15</span>
                </a>
                <a
                  href="mailto:info@sud.tj"
                  className="surface-nest group flex min-h-[44px] flex-col items-center gap-2 rounded-2xl border border-theme-border p-4 text-center transition-colors hover:border-theme-gold/50 focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-theme-gold"
                >
                  <span className="grid h-10 w-10 place-items-center rounded-xl border border-theme-gold/30 bg-theme-gold/10 text-theme-goldText">
                    <Mail size={17} aria-hidden="true" />
                  </span>
                  <span className="text-sm font-semibold text-theme-text">{language === 'tj' ? 'Навиштан' : language === 'en' ? 'Write to us' : 'Написать нам'}</span>
                  <span className="font-mono text-xs tabular-nums text-theme-textMuted">info@sud.tj</span>
                </a>
                <button
                  type="button"
                  onClick={() => setReceptionOpen(true)}
                  aria-haspopup="dialog"
                  className="surface-nest group flex min-h-[44px] flex-col items-center gap-2 rounded-2xl border border-theme-border p-4 text-center transition-colors hover:border-theme-gold/50 focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-theme-gold"
                >
                  <span className="grid h-10 w-10 place-items-center rounded-xl border border-theme-gold/30 bg-theme-gold/10 text-theme-goldText">
                    <Calendar size={17} aria-hidden="true" />
                  </span>
                  <span className="text-sm font-semibold text-theme-text">
                    {language === 'tj' ? 'Ҷадвали қабул' : language === 'en' ? 'Reception hours' : 'График приёма'}
                  </span>
                  <span className="text-xs text-theme-textMuted">
                    {language === 'tj' ? 'Бо сабти пешакӣ' : language === 'en' ? 'By appointment' : 'По предварительной записи'}
                  </span>
                </button>
              </div>

            </div>

            {/* Presidential card — separate glass card beside the header pod.
                The portrait is always shown whole: the frame follows the
                image's own 1712:2048 ratio instead of cropping it. */}
            <div className="mx-auto flex w-full max-w-[320px] lg:col-span-3 lg:mx-0 lg:max-w-none">
              <div className="flex w-full flex-col overflow-hidden rounded-2xl border border-theme-border surface">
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
                <div className="px-4 py-4 text-center">
                  <p className="text-center font-serif text-base font-semibold text-theme-text leading-snug">
                    {presidentLabel}
                  </p>
                  <div className="mt-3 grid grid-cols-3 gap-2">
                    {presidentLinks.map((link) => (
                      <a
                        key={link.url}
                        href={link.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="president-link group/link flex min-h-[52px] flex-col items-center justify-center gap-1.5 rounded-xl border border-theme-border px-1 py-2 text-center text-theme-textSec outline-none transition-colors hover:border-theme-gold/50 hover:text-theme-goldText focus-visible:ring-2 focus-visible:ring-theme-gold/70"
                      >
                        <span className="president-link-icon grid h-9 w-9 place-items-center rounded-full border border-theme-gold/30 bg-theme-gold/10 text-theme-goldText">
                          <link.Icon size={17} aria-hidden="true" />
                        </span>
                        <span className="text-[11px] font-medium leading-tight text-theme-text">{link.label}</span>
                      </a>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </div>
          </div>
        </Reveal>

        {/* Headquarters contacts and the reception schedule live in the
            title pod above (address line + quick actions) and in the
            reception modal below, so the duplicate cards were removed. */}
        <Modal
          isOpen={receptionOpen}
          onClose={closeReceptionModal}
          maxWidth="max-w-lg"
          title={
            language === 'en'
              ? 'Citizens Personal Reception'
              : language === 'tj'
                ? 'Ҷадвали қабули шаҳрвандон'
                : 'График приёма граждан'
          }
        >
          {regResultId != null ? (
            <div className="space-y-4 py-2 text-center">
              <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full border-2 border-status-success bg-status-success/15 text-status-success">
                <CheckCircle2 size={32} aria-hidden="true" />
              </div>
              <h3 className="font-serif text-lg font-bold text-theme-text">
                {language === 'tj' ? 'Дархост фиристода шуд' : language === 'en' ? 'Request sent' : 'Заявка отправлена'}
              </h3>
              <p className="mx-auto max-w-md text-xs leading-relaxed text-theme-textSec">
                {language === 'tj'
                  ? 'Дархости шумо барои сабт ба қабул ба қайд гирифта шуд. Канцелярияи суд барои тасдиқи вақти мулоқот бо шумо тамос мегирад.'
                  : language === 'en'
                    ? 'Your reception request has been registered. The court registry will contact you to confirm the meeting time.'
                    : 'Ваша заявка на приём зарегистрирована. Канцелярия суда свяжется с вами для подтверждения времени приёма.'}
              </p>
              <div className="inline-flex flex-col items-center gap-1 rounded-xl border border-theme-border bg-theme-surface/40 px-4 py-2">
                <span className="font-mono text-2xs uppercase tracking-widest text-theme-textMuted">
                  {language === 'tj' ? 'Рақами дархост' : language === 'en' ? 'Request №' : 'Номер заявки'}
                </span>
                <span className="font-mono text-sm font-bold text-theme-goldText">№ {regResultId}</span>
              </div>
              <div className="flex flex-wrap items-center justify-center gap-2">
                <button
                  type="button"
                  onClick={() => {
                    setRegResultId(null);
                    setRegFormOpen(false);
                  }}
                  className="btn-outline min-h-[44px] text-xs"
                >
                  {language === 'tj' ? 'Дархости нав' : language === 'en' ? 'New request' : 'Новая заявка'}
                </button>
                <button type="button" onClick={closeReceptionModal} className="btn-primary min-h-[44px] text-xs">
                  {language === 'tj' ? 'Пӯшидан' : language === 'en' ? 'Close' : 'Готово'}
                </button>
              </div>
            </div>
          ) : regFormOpen ? (
            <form onSubmit={submitRegistration} className="space-y-3" noValidate>
              <div className="grid gap-3 sm:grid-cols-2">
                <label className="block sm:col-span-2">
                  <span className="mb-1 block font-mono text-2xs uppercase tracking-wider text-theme-textMuted">
                    {language === 'tj' ? 'Ному насаб' : language === 'en' ? 'Full name' : 'ФИО'} *
                  </span>
                  <input name="fullName" type="text" autoComplete="name" maxLength={160} required className="surface-input" />
                </label>
                <label className="block">
                  <span className="mb-1 block font-mono text-2xs uppercase tracking-wider text-theme-textMuted">
                    {language === 'tj' ? 'Телефон' : language === 'en' ? 'Phone' : 'Телефон'} *
                  </span>
                  <input name="phone" type="tel" inputMode="tel" autoComplete="tel" placeholder="+992 (__) ___-__-__" maxLength={40} required className="surface-input font-mono" />
                </label>
                <label className="block">
                  <span className="mb-1 block font-mono text-2xs uppercase tracking-wider text-theme-textMuted">
                    Email
                  </span>
                  <input name="email" type="email" autoComplete="email" maxLength={200} className="surface-input" />
                </label>
                <label className="block">
                  <span className="mb-1 block font-mono text-2xs uppercase tracking-wider text-theme-textMuted">
                    {language === 'tj' ? 'Ба кӣ муроҷиат мекунед' : language === 'en' ? 'Who are you booking with' : 'К кому записываетесь'} *
                  </span>
                  <select name="toWhom" required defaultValue="" className="surface-input">
                    <option value="" disabled>
                      {language === 'tj' ? 'Интихоб кунед' : language === 'en' ? 'Select' : 'Выберите'}
                    </option>
                    <option value={language === 'tj' ? 'Раиси Суди Олӣ' : language === 'en' ? 'Chief Justice' : 'Председатель Верховного суда'}>
                      {language === 'tj' ? 'Раиси Суди Олӣ' : language === 'en' ? 'Chief Justice' : 'Председатель Верховного суда'}
                    </option>
                    <option value={language === 'tj' ? 'Муовини якуми Раис' : language === 'en' ? 'First Deputy Chief Justice' : 'Первый заместитель Председателя'}>
                      {language === 'tj' ? 'Муовини якуми Раис' : language === 'en' ? 'First Deputy Chief Justice' : 'Первый заместитель Председателя'}
                    </option>
                    <option value={language === 'tj' ? 'Муовини Раис' : language === 'en' ? 'Deputy Chief Justice' : 'Заместитель Председателя'}>
                      {language === 'tj' ? 'Муовини Раис' : language === 'en' ? 'Deputy Chief Justice' : 'Заместитель Председателя'}
                    </option>
                    <option value={language === 'tj' ? 'Раиси коллегияи ҳарбӣ' : language === 'en' ? 'Chairman of the Military Collegium' : 'Председатель военной коллегии'}>
                      {language === 'tj' ? 'Раиси коллегияи ҳарбӣ' : language === 'en' ? 'Chairman of the Military Collegium' : 'Председатель военной коллегии'}
                    </option>
                    <option value={language === 'tj' ? 'Раиси коллегияи маданӣ ва оилавӣ' : language === 'en' ? 'Chairman of the Civil and Family Collegiums' : 'Председатель гражданской и семейной коллегий'}>
                      {language === 'tj' ? 'Раиси коллегияи маданӣ ва оилавӣ' : language === 'en' ? 'Chairman of the Civil and Family Collegiums' : 'Председатель гражданской и семейной коллегий'}
                    </option>
                    <option value={language === 'tj' ? 'Раиси коллегияи ҷиноятӣ ва маъмурӣ' : language === 'en' ? 'Chairman of the Criminal and Administrative Collegiums' : 'Председатель уголовной и административной коллегий'}>
                      {language === 'tj' ? 'Раиси коллегияи ҷиноятӣ ва маъмурӣ' : language === 'en' ? 'Chairman of the Criminal and Administrative Collegiums' : 'Председатель уголовной и административной коллегий'}
                    </option>
                    <option value={language === 'tj' ? 'Судяи Суди Олӣ' : language === 'en' ? 'A Supreme Court judge' : 'Судья Верховного суда'}>
                      {language === 'tj' ? 'Судяи Суди Олӣ' : language === 'en' ? 'A Supreme Court judge' : 'Судья Верховного суда'}
                    </option>
                  </select>
                </label>
                <label className="block">
                  <span className="mb-1 block font-mono text-2xs uppercase tracking-wider text-theme-textMuted">
                    {language === 'tj' ? 'Рӯз ва вақти қабул' : language === 'en' ? 'Reception day and time' : 'День и время приёма'} *
                  </span>
                  <select name="daySlot" required defaultValue="" className="surface-input">
                    <option value="" disabled>
                      {language === 'tj' ? 'Интихоб кунед' : language === 'en' ? 'Select' : 'Выберите'}
                    </option>
                    <option value={language === 'tj' ? 'Сешанбе 08:00–12:00' : language === 'en' ? 'Tuesday 08:00–12:00' : 'Вторник 08:00–12:00'}>
                      {language === 'tj' ? 'Сешанбе, 08:00–12:00' : language === 'en' ? 'Tuesday, 08:00–12:00' : 'Вторник, 08:00–12:00'}
                    </option>
                    <option value={language === 'tj' ? 'Шанбе 08:00–12:00' : language === 'en' ? 'Saturday 08:00–12:00' : 'Суббота 08:00–12:00'}>
                      {language === 'tj' ? 'Шанбе, 08:00–12:00' : language === 'en' ? 'Saturday, 08:00–12:00' : 'Суббота, 08:00–12:00'}
                    </option>
                    <option value={language === 'tj' ? 'Панҷшанбе 09:00–12:00' : language === 'en' ? 'Thursday 09:00–12:00' : 'Четверг 09:00–12:00'}>
                      {language === 'tj' ? 'Панҷшанбе, 09:00–12:00' : language === 'en' ? 'Thursday, 09:00–12:00' : 'Четверг, 09:00–12:00'}
                    </option>
                    <option value={language === 'tj' ? 'Панҷшанбе 14:00–17:00' : language === 'en' ? 'Thursday 14:00–17:00' : 'Четверг 14:00–17:00'}>
                      {language === 'tj' ? 'Панҷшанбе, 14:00–17:00' : language === 'en' ? 'Thursday, 14:00–17:00' : 'Четверг, 14:00–17:00'}
                    </option>
                    <option value={language === 'tj' ? 'Ҷумъа 09:00–12:00' : language === 'en' ? 'Friday 09:00–12:00' : 'Пятница 09:00–12:00'}>
                      {language === 'tj' ? 'Ҷумъа, 09:00–12:00' : language === 'en' ? 'Friday, 09:00–12:00' : 'Пятница, 09:00–12:00'}
                    </option>
                    <option value={language === 'tj' ? 'Ҷумъа 14:00–17:00' : language === 'en' ? 'Friday 14:00–17:00' : 'Пятница 14:00–17:00'}>
                      {language === 'tj' ? 'Ҷумъа, 14:00–17:00' : language === 'en' ? 'Friday, 14:00–17:00' : 'Пятница, 14:00–17:00'}
                    </option>
                    <option value={language === 'tj' ? 'Ҳар рӯзи корӣ (по графику)' : language === 'en' ? 'Any working day (by roster)' : 'Любой рабочий день (по графику)'}>
                      {language === 'tj' ? 'Ҳар рӯзи корӣ (по графику)' : language === 'en' ? 'Any working day (by roster)' : 'Любой рабочий день (по графику)'}
                    </option>
                  </select>
                </label>
                <label className="block sm:col-span-2">
                  <span className="mb-1 block font-mono text-2xs uppercase tracking-wider text-theme-textMuted">
                    {language === 'tj' ? 'Мавзӯи савол' : language === 'en' ? 'Topic' : 'Тема вопроса'}
                  </span>
                  <input name="topic" type="text" maxLength={200} className="surface-input" />
                </label>
                <label className="block sm:col-span-2">
                  <span className="mb-1 block font-mono text-2xs uppercase tracking-wider text-theme-textMuted">
                    {language === 'tj' ? 'Сутьи савол' : language === 'en' ? 'Describe your issue' : 'Суть вопроса'} *
                  </span>
                  <textarea name="message" rows={4} maxLength={5000} required className="surface-input resize-y" />
                </label>
                <label className="flex cursor-pointer items-start gap-2.5 text-xs leading-relaxed text-theme-textSec sm:col-span-2">
                  <input name="consent" type="checkbox" required className="mt-0.5 h-5 w-5 shrink-0 accent-theme-gold" />
                  <span>
                    {language === 'tj'
                      ? 'Ба коркарди маълумоти шахсии худ розӣ мебошам'
                      : language === 'en'
                        ? 'I consent to the processing of my personal data'
                        : 'Согласен(на) с обработкой персональных данных'} *
                  </span>
                </label>
              </div>
              {regError && (
                <p role="alert" className="rounded-lg border border-status-danger/40 bg-status-danger/10 px-3 py-2 text-xs text-status-danger">
                  {regError}
                </p>
              )}
              <div className="flex flex-wrap items-center justify-center gap-2">
                <button
                  type="button"
                  onClick={() => {
                    setRegFormOpen(false);
                    setRegError(null);
                  }}
                  className="btn-outline min-h-[44px] text-xs"
                >
                  {language === 'tj' ? 'Бозгашт' : language === 'en' ? 'Back' : 'Назад'}
                </button>
                <button type="submit" disabled={regSending} className="btn-primary min-h-[44px] justify-center text-xs disabled:opacity-60">
                  {regSending
                    ? language === 'tj'
                      ? 'Фиристода мешавад…'
                      : language === 'en'
                        ? 'Sending…'
                        : 'Отправляется…'
                    : language === 'tj'
                      ? 'Сабт шудан ба қабул'
                      : language === 'en'
                        ? 'Book the reception'
                        : 'Записаться на приём'}
                </button>
              </div>
            </form>
          ) : (
            <div className="space-y-3">
              <ul className="divide-y divide-theme-border/50">
                {(
                  [
                    {
                      role: { ru: 'Председатель Верховного суда', tj: 'Раиси Суди Олӣ', en: 'Chief Justice' },
                      name: { ru: 'Мирзозода Рустам Пирахмад', tj: 'Мирзозода Рустам Пираҳмад', en: 'Mirzozoda Rustam Pirahmad' },
                      days: { ru: 'Вторник / Суббота', tj: 'Сешанбе / Шанбе', en: 'Tue / Sat' },
                      time: '08:00 – 12:00',
                    },
                    {
                      role: { ru: 'Первый заместитель Председателя', tj: 'Муовини якуми Раис', en: 'First Deputy Chief Justice' },
                      name: { ru: 'Лутфуллозода Шавкат', tj: 'Лутфуллозода Шавкат', en: 'Lutfullozoda Shavkat' },
                      days: { ru: 'Вторник / Суббота', tj: 'Сешанбе / Шанбе', en: 'Tue / Sat' },
                      time: '08:00 – 12:00',
                    },
                    {
                      role: { ru: 'Заместитель Председателя', tj: 'Муовини Раис', en: 'Deputy Chief Justice' },
                      name: { ru: 'Тагозода Абдукаххор Саидмурод', tj: 'Тағозода Абдуқаҳҳор Саидмурод', en: 'Tagozoda Abdukahhor Saidmurod' },
                      days: { ru: 'Вторник / Суббота', tj: 'Сешанбе / Шанбе', en: 'Tue / Sat' },
                      time: '08:00 – 12:00',
                    },
                    {
                      role: { ru: 'Заместитель — Председатель военной коллегии', tj: 'Муовини Раис — Раиси коллегияи ҳарбӣ', en: 'Deputy — Chairman of the Military Collegium' },
                      name: { ru: 'Раджабзода Хотам Назар', tj: 'Раҷабзода Ҳотам Назар', en: 'Rajabzoda Hotam Nazar' },
                      days: { ru: 'Вторник / Суббота', tj: 'Сешанбе / Шанбе', en: 'Tue / Sat' },
                      time: '08:00 – 12:00',
                    },
                    {
                      role: { ru: 'Председатели коллегий', tj: 'Раисони коллегияҳо', en: 'Collegium chairmen' },
                      name: { ru: 'Ҳафиззода Тимур Ҷамшед, Ҳаким Рухшона Аскар', tj: 'Ҳафиззода Тимур Ҷамшед, Ҳаким Рухшона Аскар', en: 'Hafizzoda Timur Jamshed, Hakim Rukhshona Askar' },
                      days: { ru: 'Вторник / Суббота', tj: 'Сешанбе / Шанбе', en: 'Tue / Sat' },
                      time: '08:00 – 12:00',
                    },
                    {
                      role: { ru: 'Судья Верховного суда', tj: 'Судяи Суди Олӣ', en: 'Supreme Court judge' },
                      name: { ru: 'по списку', tj: 'тибқи рӯйхат', en: 'by roster' },
                      days: { ru: 'Каждый рабочий день', tj: 'Ҳар рӯзи корӣ', en: 'Every working day' },
                      time: { ru: 'по графику дежурств', tj: 'тибқи навбатдорӣ', en: 'by duty roster' },
                    },
                    {
                      role: { ru: 'Председатели гражданской и семейной коллегий', tj: 'Раисони коллегияҳои маданӣ ва оилавӣ', en: 'Chairmen of the Civil and Family Collegiums' },
                      name: { ru: 'Ҳаким Рухшона Аскар', tj: 'Ҳаким Рухшона Аскар', en: 'Hakim Rukhshona Askar' },
                      days: { ru: 'Четверг', tj: 'Панҷшанбе', en: 'Thursday' },
                      time: '09:00 – 12:00 · 14:00 – 17:00',
                    },
                    {
                      role: { ru: 'Председатели уголовной и административной коллегий', tj: 'Раисони коллегияҳои ҷиноятӣ ва маъмурӣ', en: 'Chairmen of the Criminal and Administrative Collegiums' },
                      name: { ru: 'Ҳафиззода Тимур Ҷамшед', tj: 'Ҳафиззода Тимур Ҷамшед', en: 'Hafizzoda Timur Jamshed' },
                      days: { ru: 'Пятница', tj: 'Ҷумъа', en: 'Friday' },
                      time: '09:00 – 12:00 · 14:00 – 17:00',
                    },
                  ] as Array<{
                    role: { ru: string; tj: string; en: string };
                    name: { ru: string; tj: string; en: string };
                    days: { ru: string; tj: string; en: string };
                    time: string | { ru: string; tj: string; en: string };
                  }>
                ).map((row) => (
                  <li key={row.role.ru} className="flex items-start justify-between gap-3 py-2.5">
                    <span className="min-w-0">
                      <span className="block font-mono text-2xs uppercase tracking-wider text-theme-textMuted">
                        {language === 'tj' ? row.role.tj : language === 'en' ? row.role.en : row.role.ru}
                      </span>
                      <span className="mt-0.5 block font-serif text-sm font-bold leading-snug text-theme-text">
                        {language === 'tj' ? row.name.tj : language === 'en' ? row.name.en : row.name.ru}
                      </span>
                    </span>
                    <span className="shrink-0 text-right">
                      <span className="block font-mono text-xs font-semibold text-theme-goldText">
                        {language === 'tj' ? row.days.tj : language === 'en' ? row.days.en : row.days.ru}
                      </span>
                      <span className="mt-0.5 block font-mono text-[11px] text-theme-textSec">
                        {typeof row.time === 'string'
                          ? row.time
                          : language === 'tj'
                            ? row.time.tj
                            : language === 'en'
                              ? row.time.en
                              : row.time.ru}
                      </span>
                    </span>
                  </li>
                ))}
              </ul>
              <p className="text-center font-mono text-2xs leading-relaxed text-theme-textMuted">
                {language === 'tj'
                  ? 'Сабти муроҷиаткунандагон: сешанбе ва шанбе аз 08:00 то 10:00 бо ҳуҷҷати тасдиқкунандаи шахсият.'
                  : language === 'en'
                    ? 'Citizen registration: Tuesdays and Saturdays from 08:00 to 10:00 with an identity document.'
                    : 'Регистрация обращений: вторник и суббота с 08:00 до 10:00 с документом, удостоверяющим личность.'}
              </p>
              <div className="flex items-center justify-center gap-2 border-t border-theme-border pt-3 text-center text-xs text-theme-textMuted">
                <ShieldCheck size={14} className="shrink-0" />
                <span>
                  {language === 'en'
                    ? 'Prior appointment via registry required'
                    : language === 'tj'
                      ? 'Бо сабти пешакӣ тавассути котибот'
                      : 'По предварительной записи через канцелярию'}
                </span>
              </div>
              <button
                type="button"
                onClick={() => {
                  setRegError(null);
                  setRegFormOpen(true);
                }}
                className="btn-primary min-h-[44px] w-full justify-center text-xs"
              >
                {language === 'tj'
                  ? 'Ба қабул сабт шудан'
                  : language === 'en'
                    ? 'Book a reception appointment'
                    : 'Записаться на приём'}
              </button>
            </div>
          )}
        </Modal>
      </div>
    </section>
  );
};
