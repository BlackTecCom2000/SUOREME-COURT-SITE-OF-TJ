import React, { useEffect, useRef, useState } from 'react';
import { lockBodyScroll } from '../../lib/scrollLock';
import {
  ArrowLeft,
  ArrowRight,
  Check,
  CheckCircle2,
  FileText,
  Handshake,
  Mail,
  Phone,
  Scale,
  Send,
  X,
} from 'lucide-react';
import { useLanguage } from '../../context/LanguageContext';
import {
  COOPERATION_FORMATS,
  COOPERATION_SPHERES,
  CooperationFormatId,
  CooperationSphereId,
  ORGANIZATION_TYPES,
  OrganizationTypeId,
  SUPPORT_DESK,
  cooperationSphere,
} from '../../data/courtSupport';

export type AppealCenterEntryView = 'hub' | 'cooperation';

interface AppealCenterModalProps {
  isOpen: boolean;
  /** Which screen the entry point opens: the hub or the cooperation form. */
  initialView?: AppealCenterEntryView;
  onClose: () => void;
  /** Existing citizen reception (JudicialModal → appeals tab). */
  onOpenAppeals: () => void;
  /** Existing multi-step claim filing wizard. */
  onOpenFiling: () => void;
}

type View = AppealCenterEntryView | 'appeal' | 'success';
type CooperationStep = 1 | 2;

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const FOCUSABLE =
  'a[href], button:not([disabled]), input:not([disabled]), textarea:not([disabled]), select:not([disabled]), [tabindex]:not([tabindex="-1"])';

/**
 * One entry point for everything addressed to the court:
 * a citizen appeal, a claim, or an offer of support from an organisation that
 * wants to help the court — equipment, digitalisation, training, expertise.
 *
 * The cooperation form is deliberately not a list of vendors. An organisation
 * picks its spheres, describes the proposal, and the reception registers it.
 */
export const AppealCenterModal: React.FC<AppealCenterModalProps> = ({
  isOpen,
  initialView = 'hub',
  onClose,
  onOpenFiling,
}) => {
  const { language, t } = useLanguage();
  const pick = (ru: string, tj: string, en: string) =>
    language === 'tj' ? tj : language === 'en' ? en : ru;

  const [view, setView] = useState<View>(initialView);
  const [step, setStep] = useState<CooperationStep>(1);
  const [spheres, setSpheres] = useState<CooperationSphereId[]>([]);
  const [formats, setFormats] = useState<CooperationFormatId[]>([]);
  const [organization, setOrganization] = useState('');
  const [orgType, setOrgType] = useState<OrganizationTypeId>('international');
  const [country, setCountry] = useState('');
  const [website, setWebsite] = useState('');
  const [contactName, setContactName] = useState('');
  const [position, setPosition] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [message, setMessage] = useState('');
  const [sending, setSending] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [resultId, setResultId] = useState<number | string | null>(null);
  const [appealSubject, setAppealSubject] = useState('');
  const [appealResultId, setAppealResultId] = useState<number | string | null>(null);

  const dialogRef = useRef<HTMLDivElement>(null);
  const closeRef = useRef<HTMLButtonElement>(null);
  const spheresRef = useRef<HTMLDivElement>(null);
  const organizationRef = useRef<HTMLInputElement>(null);
  const contactNameRef = useRef<HTMLInputElement>(null);
  const emailRef = useRef<HTMLInputElement>(null);
  const phoneRef = useRef<HTMLInputElement>(null);
  const messageRef = useRef<HTMLTextAreaElement>(null);

  const isSphereSelected = (id: CooperationSphereId) => spheres.includes(id);
  const isFormatSelected = (id: CooperationFormatId) => formats.includes(id);

  const selectedSphereTitles = spheres.map((id) => {
    const sphere = cooperationSphere(id);
    return pick(sphere.titleRu, sphere.titleTj, sphere.titleEn);
  });

  // Reopening always starts from the entry screen the caller asked for.
  useEffect(() => {
    if (!isOpen) return;
    setView(initialView);
    setStep(1);
    setSpheres([]);
    setFormats([]);
    setOrganization('');
    setOrgType('international');
    setCountry('');
    setWebsite('');
    setContactName('');
    setPosition('');
    setEmail('');
    setPhone('');
    setMessage('');
    setSending(false);
    setError(null);
    setResultId(null);
    setAppealSubject('');
    setAppealResultId(null);
    const frame = window.requestAnimationFrame(() => closeRef.current?.focus());
    return () => window.cancelAnimationFrame(frame);
  }, [isOpen, initialView]);

  // The page behind a modal must not scroll, and Escape must close it.
  useEffect(() => {
    if (!isOpen) return;
    const releaseScrollLock = lockBodyScroll();
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => {
      releaseScrollLock();
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const toggleSphere = (id: CooperationSphereId) => {
    setError(null);
    setSpheres((current) =>
      current.includes(id) ? current.filter((item) => item !== id) : [...current, id]
    );
  };

  const toggleFormat = (id: CooperationFormatId) => {
    setFormats((current) =>
      current.includes(id) ? current.filter((item) => item !== id) : [...current, id]
    );
  };

  const goBack = () => {
    setError(null);
    if (view === 'cooperation' && step === 2) {
      setStep(1);
      return;
    }
    setView('hub');
  };

  // Keyboard users stay inside the dialog while it is open.
  const onDialogKeyDown = (event: React.KeyboardEvent<HTMLDivElement>) => {
    if (event.key !== 'Tab') return;
    const root = dialogRef.current;
    if (!root) return;
    const nodes = Array.from(root.querySelectorAll<HTMLElement>(FOCUSABLE)).filter(
      (node) => node.offsetParent !== null
    );
    if (nodes.length === 0) return;
    const first = nodes[0];
    const last = nodes[nodes.length - 1];
    if (!event.shiftKey && document.activeElement === last) {
      event.preventDefault();
      first.focus();
    } else if (event.shiftKey && document.activeElement === first) {
      event.preventDefault();
      last.focus();
    }
  };

  const goToDetails = () => {
    if (spheres.length === 0) {
      setError(t('appealCenter.selectSphereError'));
      spheresRef.current?.focus();
      return;
    }
    setError(null);
    setStep(2);
    window.requestAnimationFrame(() => organizationRef.current?.focus());
  };

  const submitOffer = async (event: React.FormEvent) => {
    event.preventDefault();
    const cleanOrganization = organization.trim();
    const cleanContact = contactName.trim();
    const cleanEmail = email.trim();
    const cleanMessage = message.trim();
    const phoneDigits = phone.replace(/\D/g, '');

    if (cleanOrganization.length < 2) {
      setError(t('appealCenter.invalidOrganization'));
      organizationRef.current?.focus();
      return;
    }
    if (cleanContact.length < 2) {
      setError(t('appealCenter.invalidContact'));
      contactNameRef.current?.focus();
      return;
    }
    if (!EMAIL_RE.test(cleanEmail)) {
      setError(t('appealCenter.invalidEmail'));
      emailRef.current?.focus();
      return;
    }
    if (phoneDigits.length < 7 || phoneDigits.length > 15) {
      setError(t('appealCenter.invalidPhone'));
      phoneRef.current?.focus();
      return;
    }
    if (cleanMessage.length < 10) {
      setError(t('appealCenter.invalidMessage'));
      messageRef.current?.focus();
      return;
    }

    setSending(true);
    setError(null);
    try {
      const res = await fetch('/api/cooperation', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          organization: cleanOrganization,
          orgType,
          country: country.trim() || undefined,
          website: website.trim() || undefined,
          contactName: cleanContact,
          position: position.trim() || undefined,
          email: cleanEmail,
          phone: phone.trim(),
          spheres,
          formats,
          message: cleanMessage,
        }),
      });
      const data = await res.json().catch(() => null);
      if (!res.ok) {
        throw new Error(
          res.status === 429
            ? t('appealCenter.rateLimited')
            : (data && typeof data.error === 'string' && data.error) || t('appealCenter.error')
        );
      }
      setResultId(data && data.id != null ? (data.id as number | string) : null);
      setSending(false);
      setView('success');
    } catch (err) {
      setSending(false);
      setError(err instanceof Error ? err.message : t('appealCenter.error'));
    }
  };

  // Citizen appeal: submitted right here in the same window (no separate
  // modal), through the same POST /api/appeals the appeals tab already uses.
  const submitAppeal = async (event: React.FormEvent) => {
    event.preventDefault();
    const cleanName = contactName.trim();
    const cleanEmail = email.trim();
    const cleanMessage = message.trim();
    const digits = phone.replace(/\D/g, '');
    if (cleanName.length < 2) {
      setError(pick('Укажите ваше имя и фамилию', 'Ному насаби худро нишон диҳед', 'Please enter your full name'));
      contactNameRef.current?.focus();
      return;
    }
    if (digits.length < 7 || digits.length > 15) {
      setError(pick('Укажите корректный телефон', 'Рақами телефони дурустро нишон диҳед', 'Please enter a valid phone number'));
      phoneRef.current?.focus();
      return;
    }
    if (cleanEmail && !EMAIL_RE.test(cleanEmail)) {
      setError(pick('Некорректный адрес электронной почты', 'Нишонаи почтаи электронӣ нодуруст', 'Invalid email address'));
      emailRef.current?.focus();
      return;
    }
    if (cleanMessage.length < 10) {
      setError(pick('Текст обращения должен быть не короче 10 символов', 'Матни муроҷиат на камтар аз 10 аломат бошад', 'The appeal text must be at least 10 characters'));
      messageRef.current?.focus();
      return;
    }
    setSending(true);
    setError(null);
    try {
      const res = await fetch('/api/appeals', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          fullName: cleanName,
          phone: phone.trim(),
          email: cleanEmail || undefined,
          subject: appealSubject.trim() || undefined,
          message: cleanMessage,
        }),
      });
      const data = await res.json().catch(() => null);
      if (!res.ok) {
        throw new Error(
          res.status === 429
            ? t('appealCenter.rateLimited')
            : (data && typeof data.error === 'string' && data.error) || t('appealCenter.error'),
        );
      }
      setAppealResultId(data && data.id != null ? (data.id as number | string) : null);
      setSending(false);
    } catch (err) {
      setSending(false);
      setError(err instanceof Error ? err.message : t('appealCenter.error'));
    }
  };

  const header = (() => {
    if (view === 'cooperation') {
      return {
        badge: t('appealCenter.coopBadge'),
        title: t('appealCenter.coopTitle'),
        description: t('appealCenter.coopDescription'),
      };
    }
    if (view === 'appeal') {
      return {
        badge: t('appealCenter.badge'),
        title: t('appealCenter.optionAppealTitle'),
        description: t('appealCenter.optionAppealDesc'),
      };
    }
    if (view === 'success') {
      return { badge: t('appealCenter.badge'), title: t('appealCenter.successCoopTitle'), description: '' };
    }
    return {
      badge: t('appealCenter.badge'),
      title: `${t('appealCenter.title1')} ${t('appealCenter.title1Italic')}`,
      description: t('appealCenter.description'),
    };
  })();

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="appeal-center-title"
      className="fixed inset-0 z-[85] flex items-start justify-center overflow-y-auto bg-ink-950/70 p-3 sm:items-center sm:p-6"
      onClick={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <div
        ref={dialogRef}
        onKeyDown={onDialogKeyDown}
        className="appeal-center-panel my-auto flex max-h-[92dvh] w-full max-w-4xl flex-col overflow-hidden surface surface-premium"
      >
        <div className="flex items-center justify-between gap-3 border-b border-theme-border px-4 py-3 sm:px-6 sm:py-4">
          <div className="flex min-w-0 flex-1 items-center justify-center gap-3">
            {(view === 'cooperation' || view === 'appeal') && (
              <button
                type="button"
                onClick={goBack}
                className="tap-target mt-0.5 flex shrink-0 items-center justify-center gap-1 rounded-lg border border-theme-border px-2 py-1.5 font-mono text-2xs text-theme-textSec transition-colors hover:border-theme-borderHover hover:text-theme-text"
                aria-label={t('appealCenter.back')}
              >
                <ArrowLeft size={13} aria-hidden="true" />
                <span className="hidden sm:inline">{t('appealCenter.back')}</span>
              </button>
            )}
            <div className="min-w-0 flex-1 text-center">
              <div
                className={`font-mono text-2xs uppercase tracking-widest text-theme-goldText text-center ${
                  view === 'cooperation' ? 'hidden sm:block' : ''
                }`}
              >
                {header.badge}
              </div>
              <h2
                id="appeal-center-title"
                className="mt-1 w-full text-center font-display text-xl leading-tight text-theme-text sm:text-2xl"
              >
                {header.title}
              </h2>
              {header.description && (
                <p
                  className={`mx-auto mt-1.5 w-full text-center text-xs leading-relaxed text-theme-textSec ${
                    view === 'cooperation' ? 'hidden sm:block' : ''
                  }`}
                >
                  {header.description}
                </p>
              )}
            </div>
          </div>
          <button
            ref={closeRef}
            type="button"
            onClick={onClose}
            aria-label={t('appealCenter.close')}
            className="tap-target flex shrink-0 items-center justify-center rounded-lg border border-theme-border p-2 text-theme-textMuted transition-colors hover:border-theme-borderHover hover:text-theme-text"
          >
            <X size={16} aria-hidden="true" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto px-4 py-4 sm:px-6 sm:py-5">
          {view === 'hub' && (
            <div className="space-y-4 text-center">
              <div className="grid gap-3 md:grid-cols-3">
                <button
                  type="button"
                  onClick={() => {
                    setError(null);
                    setAppealResultId(null);
                    setView('appeal');
                  }}
                  className="group flex h-full flex-col items-center rounded-2xl surface surface-card p-4 text-center transition-colors hover:border-theme-gold/60"
                >
                  <span className="flex h-9 w-9 items-center justify-center rounded-xl border border-theme-gold/40 bg-theme-gold/15 text-theme-goldText">
                    <Send size={16} aria-hidden="true" />
                  </span>
                  <span className="mt-3 w-full text-center text-sm font-semibold text-theme-text">
                    {t('appealCenter.optionAppealTitle')}
                  </span>
                  <span className="mt-1 w-full text-center text-xs leading-relaxed text-theme-textSec">
                    {t('appealCenter.optionAppealDesc')}
                  </span>
                  <span className="mt-auto flex items-center justify-center gap-1.5 pt-4 font-mono text-2xs uppercase tracking-wider text-theme-goldText text-center">
                    {t('appealCenter.optionAppealAction')}
                    <ArrowRight
                      size={12}
                      aria-hidden="true"
                      className="transition-transform group-hover:translate-x-0.5 motion-reduce:transition-none"
                    />
                  </span>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    onClose();
                    onOpenFiling();
                  }}
                  className="group flex h-full flex-col items-center rounded-2xl surface surface-card p-4 text-center transition-colors hover:border-theme-gold/60"
                >
                  <span className="flex h-9 w-9 items-center justify-center rounded-xl border border-theme-gold/40 bg-theme-gold/15 text-theme-goldText">
                    <Scale size={16} aria-hidden="true" />
                  </span>
                  <span className="mt-3 w-full text-center text-sm font-semibold text-theme-text">
                    {t('appealCenter.optionFilingTitle')}
                  </span>
                  <span className="mt-1 w-full text-center text-xs leading-relaxed text-theme-textSec">
                    {t('appealCenter.optionFilingDesc')}
                  </span>
                  <span className="mt-auto flex items-center justify-center gap-1.5 pt-4 font-mono text-2xs uppercase tracking-wider text-theme-goldText text-center">
                    {t('appealCenter.optionFilingAction')}
                    <ArrowRight
                      size={12}
                      aria-hidden="true"
                      className="transition-transform group-hover:translate-x-0.5 motion-reduce:transition-none"
                    />
                  </span>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    setView('cooperation');
                    setStep(1);
                  }}
                  className="group flex h-full flex-col items-center rounded-2xl surface surface-card p-4 text-center transition-colors hover:border-theme-digital/60"
                >
                  <span className="flex h-9 w-9 items-center justify-center rounded-xl border border-theme-digital/40 bg-theme-digital/15 text-theme-digital">
                    <Handshake size={16} aria-hidden="true" />
                  </span>
                  <span className="mt-3 w-full text-center text-sm font-semibold text-theme-text">
                    {t('appealCenter.optionCoopTitle')}
                  </span>
                  <span className="mt-1 w-full text-center text-xs leading-relaxed text-theme-textSec">
                    {t('appealCenter.optionCoopDesc')}
                  </span>
                  <span className="mt-auto flex items-center justify-center gap-1.5 pt-4 font-mono text-2xs uppercase tracking-wider text-theme-digital text-center">
                    {t('appealCenter.optionCoopAction')}
                    <ArrowRight
                      size={12}
                      aria-hidden="true"
                      className="transition-transform group-hover:translate-x-0.5 motion-reduce:transition-none"
                    />
                  </span>
                </button>
              </div>

              <p className="w-full text-center font-mono text-2xs leading-relaxed text-theme-textMuted">
                {t('appealCenter.hubNote')}
              </p>

              <div className="surface surface-nest rounded-xl border border-theme-border p-4 text-center">
                <div className="flex flex-wrap items-center justify-center gap-2 font-mono text-2xs uppercase tracking-widest text-theme-goldText text-center">
                  <Phone size={12} aria-hidden="true" />
                  {t('appealCenter.courtContacts')}
                </div>
                <div className="mt-3 grid gap-2 sm:grid-cols-2">
                  <a
                    href={SUPPORT_DESK.phoneHref}
                    className="flex min-h-[44px] items-center justify-center gap-2 rounded-lg border border-theme-border px-3 text-xs text-theme-text transition-colors hover:border-theme-borderHover text-center"
                  >
                    <Phone size={13} className="shrink-0 text-theme-textMuted" aria-hidden="true" />
                    <span className="font-mono">{SUPPORT_DESK.phone}</span>
                  </a>
                  <a
                    href={SUPPORT_DESK.emailHref}
                    className="flex min-h-[44px] items-center justify-center gap-2 rounded-lg border border-theme-border px-3 text-xs text-theme-text transition-colors hover:border-theme-borderHover text-center break-all sm:break-words"
                  >
                    <Mail size={13} className="shrink-0 text-theme-textMuted" aria-hidden="true" />
                    <span className="font-mono">{SUPPORT_DESK.email}</span>
                  </a>
                </div>
                <p className="mt-2 w-full text-center font-mono text-2xs text-theme-textMuted">
                  {t('appealCenter.courtSchedule')}
                </p>
              </div>
            </div>
          )}

          {view === 'appeal' &&
            (appealResultId != null ? (
              <div className="space-y-4 py-2 text-center">
                <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full border-2 border-status-success bg-status-success/15 text-status-success">
                  <CheckCircle2 size={32} aria-hidden="true" />
                </div>
                <h3 className="font-serif text-lg font-bold text-theme-text">
                  {pick('Обращение отправлено', 'Муроҷиат фиристода шуд', 'Appeal sent')}
                </h3>
                <p className="mx-auto max-w-md text-xs leading-relaxed text-theme-textSec">
                  {pick(
                    'Ваше обращение зарегистрировано в электронной приёмной. Номер обращения указан ниже.',
                    'Муроҷиати шумо дар қабулгоҳи электронӣ сабт шуд. Рақами муроҷиат дар поён нишон дода шудааст.',
                    'Your appeal has been registered with the electronic reception. Its number is below.',
                  )}
                </p>
                <div className="inline-flex flex-col items-center gap-1 rounded-xl border border-theme-border bg-theme-surface/40 px-4 py-2">
                  <span className="font-mono text-2xs uppercase tracking-widest text-theme-textMuted">
                    {t('appealCenter.successNumber')}
                  </span>
                  <span className="font-mono text-sm font-bold text-theme-goldText">№ {appealResultId}</span>
                </div>
                <div className="flex flex-wrap items-center justify-center gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      setAppealResultId(null);
                      setContactName('');
                      setPhone('');
                      setEmail('');
                      setAppealSubject('');
                      setMessage('');
                    }}
                    className="btn-outline min-h-[44px] text-xs"
                  >
                    {pick('Новое обращение', 'Муроҷиати нав', 'New appeal')}
                  </button>
                  <button type="button" onClick={onClose} className="btn-primary min-h-[44px] text-xs">
                    {t('appealCenter.close')}
                  </button>
                </div>
              </div>
            ) : (
              <form id="citizen-appeal-form" onSubmit={submitAppeal} className="space-y-3" noValidate>
                <div className="grid gap-3 sm:grid-cols-2">
                  <label className="block sm:col-span-2">
                    <span className="mb-1 block font-mono text-2xs uppercase tracking-wider text-theme-textMuted">
                      {t('appealCenter.contactName')} *
                    </span>
                    <input
                      ref={contactNameRef}
                      type="text"
                      value={contactName}
                      onChange={(event) => setContactName(event.target.value)}
                      className="surface-input"
                      autoComplete="name"
                      maxLength={160}
                      required
                    />
                  </label>
                  <label className="block">
                    <span className="mb-1 block font-mono text-2xs uppercase tracking-wider text-theme-textMuted">
                      {t('appealCenter.phone')} *
                    </span>
                    <input
                      ref={phoneRef}
                      type="tel"
                      inputMode="tel"
                      value={phone}
                      onChange={(event) => setPhone(event.target.value)}
                      placeholder="+992 (__) ___-__-__"
                      className="surface-input font-mono"
                      autoComplete="tel"
                      maxLength={40}
                      required
                    />
                  </label>
                  <label className="block">
                    <span className="mb-1 block font-mono text-2xs uppercase tracking-wider text-theme-textMuted">
                      {t('appealCenter.email')}
                    </span>
                    <input
                      ref={emailRef}
                      type="email"
                      value={email}
                      onChange={(event) => setEmail(event.target.value)}
                      className="surface-input"
                      autoComplete="email"
                      maxLength={200}
                    />
                  </label>
                  <label className="block sm:col-span-2">
                    <span className="mb-1 block font-mono text-2xs uppercase tracking-wider text-theme-textMuted">
                      {pick('Тема обращения', 'Мавзӯи муроҷиат', 'Appeal subject')}
                    </span>
                    <input
                      type="text"
                      value={appealSubject}
                      onChange={(event) => setAppealSubject(event.target.value)}
                      className="surface-input"
                      maxLength={200}
                    />
                  </label>
                </div>
                <label className="block">
                  <span className="mb-1 block font-mono text-2xs uppercase tracking-wider text-theme-textMuted">
                    {pick('Текст обращения', 'Матни муроҷиат', 'Appeal text')} *
                  </span>
                  <textarea
                    ref={messageRef}
                    value={message}
                    onChange={(event) => setMessage(event.target.value)}
                    rows={5}
                    maxLength={5000}
                    placeholder={pick(
                      'Опишите вашу проблему или вопрос…',
                      'Проблема ё саволатонро тасвир намоед…',
                      'Describe your issue or question…',
                    )}
                    className="surface-input resize-y"
                    required
                  />
                </label>
                <p className="w-full text-center font-mono text-2xs leading-relaxed text-theme-textMuted">
                  {pick(
                    'Обращение будет зарегистрировано в электронной приёмной Верховного суда.',
                    'Муроҷиат дар қабулгоҳи электронии Суди Олӣ сабт карда мешавад.',
                    'The appeal will be registered with the Supreme Court electronic reception.',
                  )}
                </p>
              </form>
            ))}

          {view === 'cooperation' && (
            <div className="space-y-4 text-center">
              <ol className="grid grid-cols-2 gap-2 text-center" aria-label={t('appealCenter.coopSteps')}>
                {(
                  [
                    { id: 1 as const, label: t('appealCenter.coopStep1') },
                    { id: 2 as const, label: t('appealCenter.coopStep2') },
                  ]
                ).map((item) => {
                  const active = step === item.id;
                  const done = step > item.id;
                  return (
                    <li
                      key={item.id}
                      aria-current={active ? 'step' : undefined}
                      className={`flex items-center justify-center gap-2 rounded-xl border px-3 py-2 text-center ${
                        active
                          ? 'border-theme-gold/60 bg-theme-gold/15'
                          : 'border-theme-border bg-theme-surface/40'
                      }`}
                    >
                      <span
                        className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-full border font-mono text-2xs ${
                          active || done
                            ? 'border-theme-gold/60 bg-theme-gold/20 text-theme-goldText'
                            : 'border-theme-border text-theme-textMuted'
                        }`}
                      >
                        {done ? <Check size={12} aria-hidden="true" /> : item.id}
                      </span>
                      <span
                        className={`text-2xs leading-tight ${
                          active ? 'text-theme-text' : 'text-theme-textMuted'
                        }`}
                      >
                        {item.label}
                      </span>
                    </li>
                  );
                })}
              </ol>

              {step === 1 && (
                <div className="space-y-4">
                  <div
                    ref={spheresRef}
                    tabIndex={-1}
                    className="space-y-2 outline-none focus-visible:ring-2 focus-visible:ring-theme-gold/60"
                  >
                    <div>
                      <h3 className="w-full text-center text-sm font-semibold text-theme-text">
                        {t('appealCenter.spheresLabel')}
                      </h3>
                      <p className="mt-0.5 w-full text-center text-xs leading-relaxed text-theme-textSec">
                        {t('appealCenter.spheresHint')}
                      </p>
                    </div>
                    <div className="grid gap-2 sm:grid-cols-2">
                      {COOPERATION_SPHERES.map((sphere) => {
                        const active = isSphereSelected(sphere.id);
                        return (
                          <button
                            key={sphere.id}
                            type="button"
                            onClick={() => toggleSphere(sphere.id)}
                            aria-pressed={active}
                            className={`flex h-full flex-col items-center gap-2 rounded-xl border p-3 text-center transition-colors ${
                              active
                                ? 'border-theme-gold/60 bg-theme-gold/10'
                                : 'border-theme-border bg-theme-surface/40 hover:border-theme-borderHover'
                            }`}
                          >
                            <span
                              className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-md border ${
                                active
                                  ? 'border-theme-gold bg-theme-gold/20 text-theme-goldText'
                                  : 'border-theme-border text-transparent'
                              }`}
                            >
                              <Check size={12} aria-hidden="true" />
                            </span>
                            <span className="min-w-0 w-full text-center">
                              <span className="block w-full text-center text-xs font-semibold leading-snug text-theme-text">
                                {pick(sphere.titleRu, sphere.titleTj, sphere.titleEn)}
                              </span>
                              <span className="mt-1 block w-full text-center text-2xs leading-relaxed text-theme-textSec">
                                {pick(sphere.noteRu, sphere.noteTj, sphere.noteEn)}
                              </span>
                            </span>
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  <div className="space-y-2 text-center">
                    <h3 className="w-full text-center text-sm font-semibold text-theme-text">
                      {t('appealCenter.formatsLabel')}
                    </h3>
                    <p className="w-full text-center text-xs leading-relaxed text-theme-textSec">
                      {t('appealCenter.formatsHint')}
                    </p>
                    <div className="flex flex-wrap justify-center gap-2">
                      {COOPERATION_FORMATS.map((format) => {
                        const active = isFormatSelected(format.id);
                        return (
                          <button
                            key={format.id}
                            type="button"
                            onClick={() => toggleFormat(format.id)}
                            aria-pressed={active}
                            className={`min-h-[44px] rounded-full border px-3 py-1.5 font-mono text-2xs transition-colors ${
                              active
                                ? 'border-theme-gold/60 bg-theme-gold/15 text-theme-goldText'
                                : 'border-theme-border bg-theme-surface/40 text-theme-textSec hover:border-theme-borderHover hover:text-theme-text'
                            }`}
                          >
                            {pick(format.titleRu, format.titleTj, format.titleEn)}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                </div>
              )}

              {step === 2 && (
                <form id="cooperation-form" onSubmit={submitOffer} className="space-y-3" noValidate>
                  <div className="grid gap-3 sm:grid-cols-2">
                    <label className="block sm:col-span-2">
                      <span className="mb-1 block font-mono text-2xs uppercase tracking-wider text-theme-textMuted">
                        {t('appealCenter.organization')} *
                      </span>
                      <input
                        ref={organizationRef}
                        type="text"
                        value={organization}
                        onChange={(event) => setOrganization(event.target.value)}
                        className="surface-input"
                        autoComplete="organization"
                        maxLength={200}
                        required
                      />
                    </label>
                    <label className="block">
                      <span className="mb-1 block font-mono text-2xs uppercase tracking-wider text-theme-textMuted">
                        {t('appealCenter.orgType')} *
                      </span>
                      <select
                        value={orgType}
                        onChange={(event) => setOrgType(event.target.value as OrganizationTypeId)}
                        className="surface-input"
                        required
                      >
                        {ORGANIZATION_TYPES.map((type) => (
                          <option key={type.id} value={type.id}>
                            {pick(type.titleRu, type.titleTj, type.titleEn)}
                          </option>
                        ))}
                      </select>
                    </label>
                    <label className="block">
                      <span className="mb-1 block font-mono text-2xs uppercase tracking-wider text-theme-textMuted">
                        {t('appealCenter.country')}
                      </span>
                      <input
                        type="text"
                        value={country}
                        onChange={(event) => setCountry(event.target.value)}
                        className="surface-input"
                        autoComplete="country-name"
                        maxLength={120}
                      />
                    </label>
                    <label className="block sm:col-span-2">
                      <span className="mb-1 block font-mono text-2xs uppercase tracking-wider text-theme-textMuted">
                        {t('appealCenter.website')}
                      </span>
                      <input
                        type="url"
                        value={website}
                        onChange={(event) => setWebsite(event.target.value)}
                        className="surface-input"
                        placeholder="https://"
                        autoComplete="url"
                        maxLength={200}
                      />
                    </label>
                  </div>

                  <div className="grid gap-3 sm:grid-cols-2">
                    <label className="block">
                      <span className="mb-1 block font-mono text-2xs uppercase tracking-wider text-theme-textMuted">
                        {t('appealCenter.contactName')} *
                      </span>
                      <input
                        ref={contactNameRef}
                        type="text"
                        value={contactName}
                        onChange={(event) => setContactName(event.target.value)}
                        className="surface-input"
                        autoComplete="name"
                        maxLength={160}
                        required
                      />
                    </label>
                    <label className="block">
                      <span className="mb-1 block font-mono text-2xs uppercase tracking-wider text-theme-textMuted">
                        {t('appealCenter.position')}
                      </span>
                      <input
                        type="text"
                        value={position}
                        onChange={(event) => setPosition(event.target.value)}
                        className="surface-input"
                        autoComplete="organization-title"
                        maxLength={120}
                      />
                    </label>
                    <label className="block">
                      <span className="mb-1 block font-mono text-2xs uppercase tracking-wider text-theme-textMuted">
                        {t('appealCenter.email')} *
                      </span>
                      <input
                        ref={emailRef}
                        type="email"
                        value={email}
                        onChange={(event) => setEmail(event.target.value)}
                        className="surface-input"
                        autoComplete="email"
                        maxLength={200}
                        required
                      />
                    </label>
                    <label className="block">
                      <span className="mb-1 block font-mono text-2xs uppercase tracking-wider text-theme-textMuted">
                        {t('appealCenter.phone')} *
                      </span>
                      <input
                        ref={phoneRef}
                        type="tel"
                        inputMode="tel"
                        value={phone}
                        onChange={(event) => setPhone(event.target.value)}
                        placeholder="+992 (__) ___-__-__"
                        className="surface-input font-mono"
                        autoComplete="tel"
                        maxLength={40}
                        required
                      />
                    </label>
                  </div>

                  <label className="block">
                    <span className="mb-1 block font-mono text-2xs uppercase tracking-wider text-theme-textMuted">
                      {t('appealCenter.offer')} *
                    </span>
                    <textarea
                      ref={messageRef}
                      value={message}
                      onChange={(event) => setMessage(event.target.value)}
                      rows={5}
                      maxLength={5000}
                      placeholder={t('appealCenter.offerPlaceholder')}
                      className="surface-input resize-y"
                      required
                    />
                  </label>

                  <p className="w-full text-center font-mono text-2xs leading-relaxed text-theme-textMuted">
                    {t('appealCenter.coopNotice')}
                  </p>
                </form>
              )}
            </div>
          )}

          {view === 'success' && (
            <div className="space-y-4 py-2 text-center">
              <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full border-2 border-status-success bg-status-success/15 text-status-success">
                <CheckCircle2 size={32} aria-hidden="true" />
              </div>
              <p className="mx-auto mt-2 max-w-md text-xs leading-relaxed text-theme-textSec">
                {t('appealCenter.successCoopBody')}
              </p>
              {resultId != null && (
                <div className="inline-flex flex-col items-center gap-1 rounded-xl border border-theme-border bg-theme-surface/40 px-4 py-2">
                  <span className="font-mono text-2xs uppercase tracking-widest text-theme-textMuted">
                    {t('appealCenter.successNumber')}
                  </span>
                  <span className="font-mono text-sm font-bold text-theme-goldText">№ {resultId}</span>
                </div>
              )}
              <div>
                <button type="button" onClick={onClose} className="btn-primary min-h-[44px] text-xs">
                  {t('appealCenter.close')}
                </button>
              </div>
            </div>
          )}
        </div>

        {view === 'appeal' && appealResultId == null && (
          <div className="border-t border-theme-border bg-theme-surface/60 px-4 py-3 sm:px-6">
            {error && (
              <p
                role="alert"
                className="mb-2 rounded-lg border border-status-danger/40 bg-status-danger/10 px-3 py-2 text-xs text-status-danger"
              >
                {error}
              </p>
            )}
            <div className="flex flex-wrap items-center justify-center gap-3 text-center">
              <button
                type="submit"
                form="citizen-appeal-form"
                disabled={sending}
                className="btn-primary min-h-[44px] justify-center text-xs disabled:opacity-60"
              >
                <Send size={13} aria-hidden="true" />
                <span>
                  {sending
                    ? t('appealCenter.sending')
                    : pick('Отправить обращение', 'Фиристодани муроҷиат', 'Send appeal')}
                </span>
              </button>
            </div>
          </div>
        )}

        {view === 'cooperation' && (
          <div className="border-t border-theme-border bg-theme-surface/60 px-4 py-3 sm:px-6">
            {error && (
              <p
                role="alert"
                className="mb-2 rounded-lg border border-status-danger/40 bg-status-danger/10 px-3 py-2 text-xs text-status-danger"
              >
                {error}
              </p>
            )}
            <div className="flex flex-wrap items-center justify-center gap-3 text-center">
              {step === 1 ? (
                <>
                  <button
                    type="button"
                    onClick={goToDetails}
                    className="btn-primary min-h-[44px] justify-center text-xs"
                  >
                    <span>{t('appealCenter.next')}</span>
                    <ArrowRight size={13} aria-hidden="true" />
                  </button>
                  {selectedSphereTitles.length > 0 && (
                    <span className="min-w-0 font-mono text-2xs text-theme-textMuted break-words text-center">
                      {selectedSphereTitles.join(' · ')}
                    </span>
                  )}
                </>
              ) : (
                <>
                  <button
                    type="button"
                    onClick={() => {
                      setError(null);
                      setStep(1);
                    }}
                    className="btn-outline min-h-[44px] text-xs"
                  >
                    <ArrowLeft size={13} aria-hidden="true" />
                    <span>{t('appealCenter.back')}</span>
                  </button>
                  <button
                    type="submit"
                    form="cooperation-form"
                    disabled={sending}
                    className="btn-primary min-h-[44px] justify-center text-xs disabled:opacity-60"
                  >
                    <Send size={13} aria-hidden="true" />
                    <span>{sending ? t('appealCenter.sending') : t('appealCenter.sendCoop')}</span>
                  </button>
                </>
              )}
            </div>
          </div>
        )}

        <div className="flex flex-wrap items-center gap-x-4 gap-y-1 border-t border-theme-border px-4 py-3 font-mono text-2xs text-theme-textMuted sm:px-6">
          <a
            href={SUPPORT_DESK.phoneHref}
            className="tap-target flex items-center gap-1.5 transition-colors hover:text-theme-text"
          >
            <Phone size={11} aria-hidden="true" />
            {SUPPORT_DESK.phone}
          </a>
          <a
            href={SUPPORT_DESK.emailHref}
            className="tap-target flex items-center gap-1.5 transition-colors hover:text-theme-text"
          >
            <Mail size={11} aria-hidden="true" />
            {SUPPORT_DESK.email}
          </a>
          <span className="flex items-center gap-1.5">
            <FileText size={11} aria-hidden="true" />
            SUD.TJ
          </span>
        </div>
      </div>
    </div>
  );
};

export default AppealCenterModal;
