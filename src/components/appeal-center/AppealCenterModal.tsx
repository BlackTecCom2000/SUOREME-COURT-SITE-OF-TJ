import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Building2,
  CheckCircle2,
  ExternalLink,
  FileText,
  Globe2,
  Mail,
  MapPin,
  Phone,
  Scale,
  Send,
  X,
} from 'lucide-react';
import { useLanguage } from '../../context/LanguageContext';
import {
  SUPPORT_DESK,
  SUPPORT_ORGANIZATIONS,
  SUPPORT_SPHERES,
  SupportOrganization,
  SupportSphereId,
  supportSphere,
} from '../../data/courtSupport';
import { formatTjPhone, isTjPhoneComplete } from '../../lib/phone';

export type AppealCenterEntryView = 'hub' | 'organizations';

interface AppealCenterModalProps {
  isOpen: boolean;
  /** Which screen the entry point opens: the hub or the organisation list. */
  initialView?: AppealCenterEntryView;
  onClose: () => void;
  /** Existing citizen reception (JudicialModal → appeals tab). */
  onOpenAppeals: () => void;
  /** Existing multi-step claim filing wizard. */
  onOpenFiling: () => void;
}

type View = AppealCenterEntryView | 'request' | 'success';

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const FOCUSABLE =
  'a[href], button:not([disabled]), input:not([disabled]), textarea:not([disabled]), select:not([disabled]), [tabindex]:not([tabindex="-1"])';

/**
 * One entry point for everything a citizen can send to the court:
 * a citizen appeal, a claim, or a request to an organisation that assists
 * the court. Organisation cards never invent a phone line — they link to a
 * verified website or route the request through the court reception.
 */
export const AppealCenterModal: React.FC<AppealCenterModalProps> = ({
  isOpen,
  initialView = 'hub',
  onClose,
  onOpenAppeals,
  onOpenFiling,
}) => {
  const { language, t } = useLanguage();
  const pick = (ru: string, tj: string, en: string) =>
    language === 'tj' ? tj : language === 'en' ? en : ru;

  const [view, setView] = useState<View>(initialView);
  const [sphere, setSphere] = useState<SupportSphereId | 'all'>('all');
  const [orgId, setOrgId] = useState<string | null>(null);
  const [fullName, setFullName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [message, setMessage] = useState('');
  const [sending, setSending] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [resultId, setResultId] = useState<number | string | null>(null);

  const dialogRef = useRef<HTMLDivElement>(null);
  const closeRef = useRef<HTMLButtonElement>(null);
  const nameRef = useRef<HTMLInputElement>(null);
  const phoneRef = useRef<HTMLInputElement>(null);
  const emailRef = useRef<HTMLInputElement>(null);
  const messageRef = useRef<HTMLTextAreaElement>(null);

  const selectedOrg = useMemo(
    () => SUPPORT_ORGANIZATIONS.find((org) => org.id === orgId) || null,
    [orgId]
  );

  const visibleOrganizations = useMemo(
    () =>
      sphere === 'all'
        ? SUPPORT_ORGANIZATIONS
        : SUPPORT_ORGANIZATIONS.filter((org) => org.sphere === sphere),
    [sphere]
  );

  const orgName = (org: SupportOrganization) => pick(org.nameRu, org.nameTj, org.nameEn);
  const orgRole = (org: SupportOrganization) => pick(org.roleRu, org.roleTj, org.roleEn);
  const orgDescription = (org: SupportOrganization) =>
    pick(org.descriptionRu, org.descriptionTj, org.descriptionEn);
  const orgLocation = (org: SupportOrganization) =>
    org.locationRu ? pick(org.locationRu, org.locationTj || org.locationRu, org.locationEn || org.locationRu) : '';

  // Reopening always starts from the entry screen the caller asked for.
  useEffect(() => {
    if (!isOpen) return;
    setView(initialView);
    setSphere('all');
    setOrgId(null);
    setFullName('');
    setPhone('');
    setEmail('');
    setMessage('');
    setSending(false);
    setError(null);
    setResultId(null);
    const frame = window.requestAnimationFrame(() => closeRef.current?.focus());
    return () => window.cancelAnimationFrame(frame);
  }, [isOpen, initialView]);

  // The page behind a modal must not scroll, and Escape must close it.
  useEffect(() => {
    if (!isOpen) return;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const startRequest = (org: SupportOrganization) => {
    setOrgId(org.id);
    setError(null);
    setView('request');
    window.requestAnimationFrame(() => nameRef.current?.focus());
  };

  const goBack = () => {
    setError(null);
    if (view === 'request') setView('organizations');
    else setView('hub');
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

  const submitRequest = async (event: React.FormEvent) => {
    event.preventDefault();
    if (!selectedOrg) {
      setView('organizations');
      return;
    }
    const cleanName = fullName.trim();
    const cleanEmail = email.trim();
    const cleanMessage = message.trim();

    if (cleanName.length < 2) {
      setError(t('appealCenter.error'));
      nameRef.current?.focus();
      return;
    }
    if (!isTjPhoneComplete(phone)) {
      setError(t('appealCenter.invalidPhone'));
      phoneRef.current?.focus();
      return;
    }
    if (cleanEmail && !EMAIL_RE.test(cleanEmail)) {
      setError(t('appealCenter.error'));
      emailRef.current?.focus();
      return;
    }
    if (cleanMessage.length < 10) {
      setError(t('appealCenter.error'));
      messageRef.current?.focus();
      return;
    }

    const sphereTitle = pick(
      supportSphere(selectedOrg.sphere).titleRu,
      supportSphere(selectedOrg.sphere).titleTj,
      supportSphere(selectedOrg.sphere).titleEn
    );
    const subject = `${orgName(selectedOrg)} — ${sphereTitle}`.slice(0, 200);

    setSending(true);
    setError(null);
    try {
      const res = await fetch('/api/appeals', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          fullName: cleanName,
          phone,
          email: cleanEmail || undefined,
          subject,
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

  const header = (() => {
    if (view === 'organizations') {
      return {
        badge: t('appealCenter.orgsBadge'),
        title: t('appealCenter.orgsTitle'),
        description: t('appealCenter.orgsDescription'),
      };
    }
    if (view === 'request') {
      return {
        badge: t('appealCenter.formBadge'),
        title: t('appealCenter.formTitle'),
        description: t('appealCenter.formDescription'),
      };
    }
    if (view === 'success') {
      return { badge: t('appealCenter.badge'), title: t('appealCenter.successTitle'), description: '' };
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
        className="my-auto flex max-h-[92dvh] w-full max-w-4xl flex-col overflow-hidden surface surface-premium"
      >
        <div className="flex items-start justify-between gap-3 border-b border-theme-border px-4 py-4 sm:px-6">
          <div className="flex min-w-0 items-start gap-3">
            {view !== 'hub' && (
              <button
                type="button"
                onClick={goBack}
                className="tap-target mt-0.5 flex shrink-0 items-center gap-1 rounded-lg border border-theme-border px-2 py-1.5 font-mono text-2xs text-theme-textSec transition-colors hover:border-theme-borderHover hover:text-theme-text"
                aria-label={t('appealCenter.back')}
              >
                <ArrowLeft size={13} aria-hidden="true" />
                <span className="hidden sm:inline">{t('appealCenter.back')}</span>
              </button>
            )}
            <div className="min-w-0">
              <div className="font-mono text-2xs uppercase tracking-widest text-theme-goldText">
                {header.badge}
              </div>
              <h2
                id="appeal-center-title"
                className="mt-1 font-display text-xl leading-tight text-theme-text sm:text-2xl"
              >
                {header.title}
              </h2>
              {header.description && (
                <p className="mt-1.5 max-w-2xl text-xs leading-relaxed text-theme-textSec">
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
            <div className="space-y-4">
              <div className="grid gap-3 md:grid-cols-3">
                <button
                  type="button"
                  onClick={() => {
                    onClose();
                    onOpenAppeals();
                  }}
                  className="group flex h-full flex-col rounded-2xl surface surface-card p-4 text-left transition-colors hover:border-theme-gold/60"
                >
                  <span className="flex h-9 w-9 items-center justify-center rounded-xl border border-theme-gold/40 bg-theme-gold/15 text-theme-goldText">
                    <Send size={16} aria-hidden="true" />
                  </span>
                  <span className="mt-3 text-sm font-semibold text-theme-text">
                    {t('appealCenter.optionAppealTitle')}
                  </span>
                  <span className="mt-1 text-xs leading-relaxed text-theme-textSec">
                    {t('appealCenter.optionAppealDesc')}
                  </span>
                  <span className="mt-auto flex items-center gap-1.5 pt-4 font-mono text-2xs uppercase tracking-wider text-theme-goldText">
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
                  className="group flex h-full flex-col rounded-2xl surface surface-card p-4 text-left transition-colors hover:border-theme-gold/60"
                >
                  <span className="flex h-9 w-9 items-center justify-center rounded-xl border border-theme-gold/40 bg-theme-gold/15 text-theme-goldText">
                    <Scale size={16} aria-hidden="true" />
                  </span>
                  <span className="mt-3 text-sm font-semibold text-theme-text">
                    {t('appealCenter.optionFilingTitle')}
                  </span>
                  <span className="mt-1 text-xs leading-relaxed text-theme-textSec">
                    {t('appealCenter.optionFilingDesc')}
                  </span>
                  <span className="mt-auto flex items-center gap-1.5 pt-4 font-mono text-2xs uppercase tracking-wider text-theme-goldText">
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
                  onClick={() => setView('organizations')}
                  className="group flex h-full flex-col rounded-2xl surface surface-card p-4 text-left transition-colors hover:border-theme-gold/60"
                >
                  <span className="flex h-9 w-9 items-center justify-center rounded-xl border border-theme-digital/40 bg-theme-digital/15 text-theme-digital">
                    <Building2 size={16} aria-hidden="true" />
                  </span>
                  <span className="mt-3 text-sm font-semibold text-theme-text">
                    {t('appealCenter.optionOrgsTitle')}
                  </span>
                  <span className="mt-1 text-xs leading-relaxed text-theme-textSec">
                    {t('appealCenter.optionOrgsDesc')}
                  </span>
                  <span className="mt-auto flex items-center gap-1.5 pt-4 font-mono text-2xs uppercase tracking-wider text-theme-digital">
                    {t('appealCenter.optionOrgsAction')}
                    <ArrowRight
                      size={12}
                      aria-hidden="true"
                      className="transition-transform group-hover:translate-x-0.5 motion-reduce:transition-none"
                    />
                  </span>
                </button>
              </div>

              <p className="font-mono text-2xs leading-relaxed text-theme-textMuted">
                {t('appealCenter.hubNote')}
              </p>

              <div className="surface surface-nest rounded-xl border border-theme-border p-4">
                <div className="flex items-center gap-2 font-mono text-2xs uppercase tracking-widest text-theme-goldText">
                  <Phone size={12} aria-hidden="true" />
                  {t('appealCenter.courtContacts')}
                </div>
                <div className="mt-3 grid gap-2 sm:grid-cols-2">
                  <a
                    href={SUPPORT_DESK.phoneHref}
                    className="flex min-h-[44px] items-center gap-2 rounded-lg border border-theme-border px-3 text-xs text-theme-text transition-colors hover:border-theme-borderHover"
                  >
                    <Phone size={13} className="shrink-0 text-theme-textMuted" aria-hidden="true" />
                    <span className="font-mono">{SUPPORT_DESK.phone}</span>
                  </a>
                  <a
                    href={SUPPORT_DESK.emailHref}
                    className="flex min-h-[44px] items-center gap-2 rounded-lg border border-theme-border px-3 text-xs text-theme-text transition-colors hover:border-theme-borderHover"
                  >
                    <Mail size={13} className="shrink-0 text-theme-textMuted" aria-hidden="true" />
                    <span className="font-mono">{SUPPORT_DESK.email}</span>
                  </a>
                </div>
                <p className="mt-2 font-mono text-2xs text-theme-textMuted">
                  {t('appealCenter.courtSchedule')}
                </p>
              </div>
            </div>
          )}

          {view === 'organizations' && (
            <div className="space-y-4">
              <div
                className="flex flex-wrap gap-2"
                role="group"
                aria-label={t('appealCenter.sphereFilter')}
              >
                {(
                  [
                    { id: 'all' as const, label: t('appealCenter.allSpheres') },
                    ...SUPPORT_SPHERES.map((item) => ({
                      id: item.id,
                      label: pick(item.titleRu, item.titleTj, item.titleEn),
                    })),
                  ] as Array<{ id: SupportSphereId | 'all'; label: string }>
                ).map((item) => {
                  const active = sphere === item.id;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => setSphere(item.id)}
                      aria-pressed={active}
                      className={`min-h-[44px] rounded-full border px-3 py-1.5 font-mono text-2xs transition-colors ${
                        active
                          ? 'border-theme-gold/60 bg-theme-gold/15 text-theme-goldText'
                          : 'border-theme-border bg-theme-surface/40 text-theme-textSec hover:border-theme-borderHover hover:text-theme-text'
                      }`}
                    >
                      {item.label}
                    </button>
                  );
                })}
              </div>

              <div className="grid gap-3 sm:grid-cols-2">
                {visibleOrganizations.map((org) => {
                  const orgSphere = supportSphere(org.sphere);
                  return (
                    <article
                      key={org.id}
                      className="flex h-full flex-col rounded-2xl surface surface-card p-4"
                    >
                      <div className="font-mono text-2xs uppercase tracking-wider text-theme-goldText">
                        {pick(orgSphere.titleRu, orgSphere.titleTj, orgSphere.titleEn)}
                      </div>
                      <h3 className="mt-1.5 text-sm font-semibold leading-snug text-theme-text">
                        {orgName(org)}
                      </h3>
                      <p className="mt-1 font-mono text-2xs text-theme-textMuted">{orgRole(org)}</p>
                      <p className="mt-2 text-xs leading-relaxed text-theme-textSec">
                        {orgDescription(org)}
                      </p>
                      {orgLocation(org) && (
                        <p className="mt-2 flex items-center gap-1.5 font-mono text-2xs text-theme-textMuted">
                          <MapPin size={11} aria-hidden="true" />
                          {orgLocation(org)}
                        </p>
                      )}

                      <div className="mt-auto flex flex-wrap gap-2 pt-4">
                        <button
                          type="button"
                          onClick={() => startRequest(org)}
                          className="btn-primary min-h-[44px] flex-1 justify-center text-xs"
                        >
                          <Send size={12} aria-hidden="true" />
                          <span>{t('appealCenter.requestCta')}</span>
                        </button>
                        {org.website && (
                          <a
                            href={org.website}
                            target="_blank"
                            rel="noopener noreferrer"
                            title={t('appealCenter.website')}
                            className="btn-outline min-h-[44px] text-xs"
                          >
                            <Globe2 size={12} aria-hidden="true" />
                            <span>{t('appealCenter.website')}</span>
                            <ExternalLink size={11} aria-hidden="true" />
                          </a>
                        )}
                      </div>

                      {org.viaPortal && (
                        <p className="mt-2 font-mono text-2xs leading-relaxed text-theme-textMuted">
                          {t('appealCenter.viaPortalNote')}
                        </p>
                      )}
                    </article>
                  );
                })}
              </div>
            </div>
          )}

          {view === 'request' && selectedOrg && (
            <div className="space-y-4">
              <div className="surface surface-nest rounded-xl border border-theme-border p-3">
                <div className="font-mono text-2xs uppercase tracking-wider text-theme-goldText">
                  {pick(
                    supportSphere(selectedOrg.sphere).titleRu,
                    supportSphere(selectedOrg.sphere).titleTj,
                    supportSphere(selectedOrg.sphere).titleEn
                  )}
                </div>
                <div className="mt-1 text-sm font-semibold text-theme-text">{orgName(selectedOrg)}</div>
                <p className="mt-1 font-mono text-2xs leading-relaxed text-theme-textMuted">
                  {selectedOrg.website
                    ? selectedOrg.website.replace(/^https?:\/\//, '')
                    : t('appealCenter.viaPortal')}
                </p>
              </div>

              <form onSubmit={submitRequest} className="space-y-3" noValidate>
                <label className="block">
                  <span className="mb-1 block font-mono text-2xs uppercase tracking-wider text-theme-textMuted">
                    {t('appealCenter.name')} *
                  </span>
                  <input
                    ref={nameRef}
                    type="text"
                    value={fullName}
                    onChange={(event) => setFullName(event.target.value)}
                    className="surface-input"
                    autoComplete="name"
                    maxLength={160}
                    required
                  />
                </label>

                <div className="grid gap-3 sm:grid-cols-2">
                  <label className="block">
                    <span className="mb-1 block font-mono text-2xs uppercase tracking-wider text-theme-textMuted">
                      {t('appealCenter.phone')} *
                    </span>
                    <input
                      ref={phoneRef}
                      type="tel"
                      inputMode="tel"
                      value={phone}
                      onChange={(event) => setPhone(formatTjPhone(event.target.value))}
                      placeholder="+992 (__) ___-__-__"
                      className="surface-input font-mono"
                      autoComplete="tel"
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
                    />
                  </label>
                </div>

                <label className="block">
                  <span className="mb-1 block font-mono text-2xs uppercase tracking-wider text-theme-textMuted">
                    {t('appealCenter.message')} *
                  </span>
                  <textarea
                    ref={messageRef}
                    value={message}
                    onChange={(event) => setMessage(event.target.value)}
                    rows={5}
                    maxLength={5000}
                    placeholder={t('appealCenter.messagePlaceholder')}
                    className="surface-input resize-y"
                    required
                  />
                </label>

                {error && (
                  <p
                    role="alert"
                    className="rounded-xl border border-status-danger/40 bg-status-danger/10 px-3 py-2 text-xs text-status-danger"
                  >
                    {error}
                  </p>
                )}

                <div className="flex flex-wrap items-center gap-3 pt-1">
                  <button
                    type="submit"
                    disabled={sending}
                    className="btn-primary min-h-[44px] justify-center text-xs disabled:opacity-60"
                  >
                    <Send size={13} aria-hidden="true" />
                    <span>{sending ? t('appealCenter.sending') : t('appealCenter.send')}</span>
                  </button>
                  <span className="font-mono text-2xs text-theme-textMuted">
                    {t('appealCenter.selectOrg')}: {orgRole(selectedOrg)}
                  </span>
                </div>
              </form>
            </div>
          )}

          {view === 'success' && (
            <div className="space-y-4 py-2 text-center">
              <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full border-2 border-status-success bg-status-success/15 text-status-success">
                <CheckCircle2 size={32} aria-hidden="true" />
              </div>
              <div>
                <p className="mx-auto mt-2 max-w-md text-xs leading-relaxed text-theme-textSec">
                  {t('appealCenter.successBody')}
                </p>
              </div>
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
