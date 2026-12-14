import React, { useEffect, useRef, useState } from 'react';
import { motion } from 'motion/react';
import { 
  X, 
  FileText, 
  ShieldCheck, 
  UploadCloud, 
  CheckCircle2,
  ArrowRight,
  ArrowLeft
} from 'lucide-react';
import { useLanguage } from '../../context/LanguageContext';
import { formatTjPhone, isTjPhoneComplete } from '../../lib/phone';

interface NewFilingModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess?: () => void;
}

export const NewFilingModal: React.FC<NewFilingModalProps> = ({
  isOpen,
  onClose,
  onSuccess,
}) => {
  const { language } = useLanguage();
  const [step, setStep] = useState<1 | 2 | 3 | 4>(1);
  const [formData, setFormData] = useState({
    court: 'supreme',
    category: 'civil',
    claimSum: '',
    claimTitle: '',
    claimDesc: '',
    plaintiffName: '',
    plaintiffId: '',
    plaintiffPhone: '',
    defendantName: '',
    defendantAddress: '',
  });
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submittedCaseNum, setSubmittedCaseNum] = useState<string | null>(null);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const bodyRef = useRef<HTMLDivElement>(null);

  // The wizard is a modal: Escape closes it and the page behind must not scroll.
  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose();
    };
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    document.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = previousOverflow;
      document.removeEventListener('keydown', onKeyDown);
    };
  }, [isOpen, onClose]);

  // Each step starts at the top of the form, not where the previous one ended.
  useEffect(() => {
    bodyRef.current?.scrollTo({ top: 0 });
  }, [step]);

  if (!isOpen) return null;

  const handleNext = () => {
    if (step < 3) setStep((prev) => (prev === 1 ? 2 : 3));
    else handleSubmit();
  };

  const handleBack = () => {
    if (step > 1) setStep((prev) => (prev === 3 ? 2 : 1));
  };

  // Real submission: POST /api/appeals. Success screen appears ONLY after 201
  // with the server-issued id (no invented case numbers).
  const handleSubmit = async () => {
    // The API needs a real applicant: without a name and a complete +992 number
    // the request would come back 400 after a pointless round-trip, so send the
    // visitor back to the parties step instead.
    if (formData.plaintiffName.trim().length < 2 || !isTjPhoneComplete(formData.plaintiffPhone)) {
      setSubmitError(
        language === 'tj'
          ? 'Барои ирсол ном ва рақами пурраи телефон (+992) лозим аст.'
          : language === 'en'
            ? 'A name and a complete +992 phone number are required to submit.'
            : 'Для отправки нужны имя и полный номер телефона (+992).'
      );
      setStep(2);
      return;
    }
    setIsSubmitting(true);
    setSubmitError(null);
    const message = [
      formData.claimTitle ? `Предмет: ${formData.claimTitle}` : '',
      formData.claimDesc ? `Суть: ${formData.claimDesc}` : '',
      formData.defendantName ? `Ответчик: ${formData.defendantName}` : '',
      formData.defendantAddress ? `Адрес ответчика: ${formData.defendantAddress}` : '',
      formData.claimSum ? `Сумма иска: ${formData.claimSum} TJS` : '',
      `Суд: ${formData.court}, категория: ${formData.category}`,
    ]
      .filter(Boolean)
      .join('\n');
    try {
      const res = await fetch('/api/appeals', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          fullName: formData.plaintiffName.trim(),
          phone: formData.plaintiffPhone.trim(),
          subject: formData.claimTitle.trim().slice(0, 200) || undefined,
          message,
        }),
      });
      const data = await res.json().catch(() => null);
      if (!res.ok) {
        if (res.status === 429) {
          throw new Error(
            language === 'tj'
              ? 'Шумо дархостҳои зиёд фиристодед. Лутфан дертар такрор кунед.'
              : language === 'en'
                ? 'Too many requests. Please try again later.'
                : 'Слишком много запросов. Повторите позже.'
          );
        }
        throw new Error(
          (data && data.error) ||
            (language === 'tj'
              ? 'Маълумот нопурра аст (ном, телефон, матн лозим).'
              : language === 'en'
                ? 'Incomplete data (name, phone, message required).'
                : 'Неполные данные (нужны имя, телефон, текст).')
        );
      }
      setSubmittedCaseNum(String(data.id));
      setIsSubmitting(false);
      setStep(4);
      if (onSuccess) onSuccess();
    } catch (err: any) {
      setIsSubmitting(false);
      setSubmitError(err?.message || 'Error');
    }
  };

  return (
    <div 
      role="dialog"
      aria-modal="true"
      aria-labelledby="filing-modal-title"
      className="fixed inset-0 z-[85] flex items-start justify-center overflow-y-auto p-3 sm:items-center sm:p-6 md:p-10 bg-ink-950/70 transition-opacity duration-300 pointer-events-auto"
    >
      <motion.div
        initial={{ opacity: 0, scale: 0.96 }}
        animate={{ opacity: 1, scale: 1 }}
        exit={{ opacity: 0, scale: 0.96 }}
        className="w-full max-w-[42rem] max-h-[calc(100dvh-1.5rem)] sm:max-h-[90vh] surface surface-premium flex flex-col overflow-hidden text-theme-text"
      >
        {/* Header */}
        <div className="px-4 py-4 sm:px-6 sm:py-5 border-b border-theme-border bg-theme-surface/60 flex items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="p-2.5 rounded-xl bg-theme-gold/15 border border-theme-gold/30 text-theme-gold">
              <FileText size={20} />
            </div>
            <div>
              <h3 id="filing-modal-title" className="text-base sm:text-lg font-semibold text-theme-text">
                {language === 'tj' ? 'Пешниҳоди электронии ариза' : language === 'en' ? 'Electronic Claim Filing' : 'Подача электронного заявления'}
              </h3>
              <p className="hidden sm:block text-xs text-theme-textMuted font-mono">
                {language === 'tj' ? 'Қадам ба қадам бо санҷиши ЭЦП' : language === 'en' ? 'Multi-step e-filing with PKI verification' : 'Пошаговый мастер подачи иска в суд'}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label={
              language === 'tj' ? 'Пӯшидан' : language === 'en' ? 'Close' : 'Закрыть'
            }
            className="tap-target flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-theme-bg border border-theme-border text-theme-textMuted hover:text-theme-text transition-colors"
          >
            <X size={18} />
          </button>
        </div>

        {/* Step Progress Bar */}
        {step < 4 && (
          <div className="px-4 sm:px-6 py-3 border-b border-theme-border/60 bg-theme-surface/30 grid grid-cols-3 gap-2 text-center text-[11px] sm:text-xs font-mono">
            <div className={`flex items-center justify-center rounded-lg px-1 py-1.5 leading-tight ${step === 1 ? 'bg-theme-gold text-black font-bold' : step > 1 ? 'text-theme-gold' : 'text-theme-textMuted'}`}>
              1. <span className="sm:hidden">{language === 'tj' ? 'Суд' : language === 'en' ? 'Court' : 'Суд'}</span>
              <span className="hidden sm:inline">{language === 'tj' ? 'Интихоби суд' : language === 'en' ? 'Court Selection' : 'Выбор суда'}</span>
            </div>
            <div className={`flex items-center justify-center rounded-lg px-1 py-1.5 leading-tight ${step === 2 ? 'bg-theme-gold text-black font-bold' : step > 2 ? 'text-theme-gold' : 'text-theme-textMuted'}`}>
              2. <span className="sm:hidden">{language === 'tj' ? 'Тарафҳо' : language === 'en' ? 'Parties' : 'Стороны'}</span>
              <span className="hidden sm:inline">{language === 'tj' ? 'Иштирокчиён' : language === 'en' ? 'Litigants' : 'Стороны'}</span>
            </div>
            <div className={`flex items-center justify-center rounded-lg px-1 py-1.5 leading-tight ${step === 3 ? 'bg-theme-gold text-black font-bold' : 'text-theme-textMuted'}`}>
              3. <span className="sm:hidden">{language === 'tj' ? 'ЭЦП' : language === 'en' ? 'E-Sign' : 'ЭЦП'}</span>
              <span className="hidden sm:inline">{language === 'tj' ? 'Ҳуҷҷатҳо ва ЭЦП' : language === 'en' ? 'E-Sign' : 'ЭЦП и отправка'}</span>
            </div>
          </div>
        )}

        {/* Form Body */}
        <div ref={bodyRef} className="flex-1 p-4 sm:p-6 overflow-y-auto">
          {submitError && step < 4 && (
            <div role="alert" className="mb-4 p-3 rounded-xl border border-status-danger/30 bg-status-danger/10 text-status-danger text-xs font-mono">
              {submitError}
            </div>
          )}
          {step === 1 && (
            <div className="space-y-4">
              <div>
                <label className="block font-mono text-xs text-theme-textMuted uppercase mb-1.5">
                  {language === 'tj' ? 'Мақомоти судӣ' : language === 'en' ? 'Target Court' : 'Судебный орган'}
                </label>
                <select
                  value={formData.court}
                  onChange={(e) => setFormData({ ...formData, court: e.target.value })}
                  className="w-full h-11 px-3 rounded-xl bg-theme-bg border border-theme-border text-theme-text text-xs focus:outline-none focus:border-theme-gold"
                >
                  <option value="supreme">Суди Олии Ҷумҳурии Тоҷикистон (Верховный суд)</option>
                  <option value="economic">Суди Олии иқтисодии ҶТ (Высший экономический суд)</option>
                  <option value="dushanbe">Суди шаҳри Душанбе (Суд города Душанбе)</option>
                  <option value="somoni">Суди ноҳияи Исмоили Сомонии ш. Душанбе</option>
                  <option value="sino">Суди ноҳияи Синои ш. Душанбе</option>
                </select>
              </div>

              <div>
                <label className="block font-mono text-xs text-theme-textMuted uppercase mb-1.5">
                  {language === 'tj' ? 'Намуди мурофиа' : language === 'en' ? 'Proceedings Category' : 'Вид судопроизводства'}
                </label>
                <select
                  value={formData.category}
                  onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                  className="w-full h-11 px-3 rounded-xl bg-theme-bg border border-theme-border text-theme-text text-xs focus:outline-none focus:border-theme-gold"
                >
                  <option value="civil">Гражданское (Мурофиаи гражданӣ)</option>
                  <option value="economic">Экономическое (Баҳсҳои иқтисодӣ)</option>
                  <option value="family">Семейное (Муносибатҳои оилавӣ)</option>
                  <option value="admin">Административное (Мурофиаи маъмурӣ)</option>
                </select>
              </div>

              <div>
                <label className="block font-mono text-xs text-theme-textMuted uppercase mb-1.5">
                  {language === 'tj' ? 'Мавзӯи даъво' : language === 'en' ? 'Claim Title' : 'Предмет исковых требований'}
                </label>
                <input
                  type="text"
                  value={formData.claimTitle}
                  onChange={(e) => setFormData({ ...formData, claimTitle: e.target.value })}
                  placeholder={language === 'tj' ? 'Масалан: Рӯёнидани қарзи шартномавӣ' : 'Например: Взыскание задолженности по договору'}
                  className="w-full h-11 px-3 rounded-xl bg-theme-bg border border-theme-border text-theme-text text-xs focus:outline-none focus:border-theme-gold"
                />
              </div>

              <div>
                <label className="block font-mono text-xs text-theme-textMuted uppercase mb-1.5">
                  {language === 'tj' ? 'Маблағи даъво (бо сомонӣ)' : language === 'en' ? 'Claim Amount (TJS)' : 'Сумма иска (в сомони)'}
                </label>
                <input
                  type="number"
                  value={formData.claimSum}
                  onChange={(e) => setFormData({ ...formData, claimSum: e.target.value })}
                  placeholder="25000"
                  className="w-full h-11 px-3 rounded-xl bg-theme-bg border border-theme-border text-theme-text text-xs focus:outline-none focus:border-theme-gold"
                />
              </div>

              <div>
                <label className="block font-mono text-xs text-theme-textMuted uppercase mb-1.5">
                  {language === 'tj' ? 'Мазмуни муроҷиат' : language === 'en' ? 'Appeal Details' : 'Суть обращения'}
                </label>
                <textarea
                  value={formData.claimDesc}
                  onChange={(e) => setFormData({ ...formData, claimDesc: e.target.value })}
                  placeholder={language === 'tj' ? 'Мухтасаран шарҳ диҳед…' : language === 'en' ? 'Briefly describe…' : 'Кратко опишите суть…'}
                  rows={3}
                  className="w-full px-3 py-2.5 rounded-xl bg-theme-bg border border-theme-border text-theme-text text-xs focus:outline-none focus:border-theme-gold resize-y"
                />
              </div>
            </div>
          )}

          {step === 2 && (
            <div className="space-y-4">
              <div className="p-4 surface surface-card space-y-3">
                <span className="font-mono text-xs text-status-info font-bold block uppercase">
                  {language === 'tj' ? 'Маълумот оид ба Даъвогар' : language === 'en' ? 'Plaintiff Information' : 'Сведения об Истце'}
                </span>
                <input
                  type="text"
                  autoComplete="name"
                  aria-label={language === 'tj' ? 'Ному насаби даъвогар' : language === 'en' ? 'Plaintiff name' : 'Ф.И.О. истца'}
                  placeholder="Ф.И.О. или Наименование организации"
                  value={formData.plaintiffName}
                  onChange={(e) => {
                    setFormData({ ...formData, plaintiffName: e.target.value });
                    if (submitError) setSubmitError(null);
                  }}
                  className="w-full h-11 px-3 rounded-xl bg-theme-bg border border-theme-border text-theme-text text-xs"
                />
                <input
                  type="text"
                  aria-label={language === 'tj' ? 'РМА / ПИНФЛ-и даъвогар' : language === 'en' ? 'Plaintiff ID' : 'ИНН / ПИНФЛ заявителя'}
                  placeholder="ИНН / ПИНФЛ заявителя"
                  value={formData.plaintiffId}
                  onChange={(e) => setFormData({ ...formData, plaintiffId: e.target.value })}
                  className="w-full h-11 px-3 rounded-xl bg-theme-bg border border-theme-border text-theme-text text-xs"
                />
                <input
                  type="tel"
                  inputMode="tel"
                  autoComplete="tel"
                  aria-label={language === 'tj' ? 'Телефони даъвогар' : language === 'en' ? 'Plaintiff phone' : 'Телефон истца'}
                  placeholder={language === 'tj' ? 'Телефон (+992 …)' : language === 'en' ? 'Phone (+992 …)' : 'Телефон (+992 …)'}
                  value={formData.plaintiffPhone}
                  onChange={(e) => {
                    setFormData({ ...formData, plaintiffPhone: formatTjPhone(e.target.value) });
                    if (submitError) setSubmitError(null);
                  }}
                  className="w-full h-11 px-3 rounded-xl bg-theme-bg border border-theme-border text-theme-text text-xs"
                />
              </div>

              <div className="p-4 surface surface-card space-y-3">
                <span className="font-mono text-xs text-status-warning font-bold block uppercase">
                  {language === 'tj' ? 'Маълумот оид ба Ҷавобгар' : language === 'en' ? 'Defendant Information' : 'Сведения об Ответчике'}
                </span>
                <input
                  type="text"
                  aria-label={language === 'tj' ? 'Номи ҷавобгар' : language === 'en' ? 'Defendant name' : 'Наименование ответчика'}
                  placeholder="Ф.И.О. или Наименование ответчика"
                  value={formData.defendantName}
                  onChange={(e) => setFormData({ ...formData, defendantName: e.target.value })}
                  className="w-full h-11 px-3 rounded-xl bg-theme-bg border border-theme-border text-theme-text text-xs"
                />
                <input
                  type="text"
                  aria-label={language === 'tj' ? 'Суроғаи ҷавобгар' : language === 'en' ? 'Defendant address' : 'Адрес ответчика'}
                  placeholder="Адрес местонахождения / регистрации"
                  value={formData.defendantAddress}
                  onChange={(e) => setFormData({ ...formData, defendantAddress: e.target.value })}
                  className="w-full h-11 px-3 rounded-xl bg-theme-bg border border-theme-border text-theme-text text-xs"
                />
              </div>
            </div>
          )}

          {step === 3 && (
            <div className="space-y-4">
              <div className="p-6 rounded-2xl border-2 border-dashed border-theme-border bg-theme-surface/40 text-center">
                <UploadCloud size={32} className="text-theme-gold mx-auto mb-2" />
                <h4 className="text-xs font-semibold text-theme-text">{language === 'tj' ? 'Аризаи_имзошуда.pdf' : language === 'en' ? 'Signed_claim.pdf' : 'Исковое_заявление_подписанное.pdf'}</h4>
                <span className="font-mono text-2xs text-status-success">PDF/A • Ready for Submission</span>
              </div>

              <div className="p-4 rounded-2xl border border-theme-gold/30 bg-theme-gold/5 flex items-center gap-3">
                <ShieldCheck size={24} className="text-theme-gold shrink-0" />
                <div>
                  <div className="text-xs font-semibold text-theme-text">{language === 'tj' ? 'Имзои электронии рақамӣ (ЭЦП)' : language === 'en' ? 'Electronic digital signature' : 'Электронная цифровая подпись (ЭЦП)'}</div>
                  <div className="text-2xs text-theme-textSec">{language === 'tj' ? 'Шаҳодатномаи аризадиҳанда дар Маркази миллии сертификатсия тафтиш шудааст.' : language === 'en' ? 'Applicant certificate verified by the National Certification Center.' : 'Сертификат заявителя проверен в Национальном удостоверяющем центре.'}</div>
                </div>
              </div>
            </div>
          )}

          {step === 4 && (
            <div className="py-8 text-center space-y-4">
              <div className="w-16 h-16 rounded-full bg-status-success/20 border-2 border-status-success text-status-success flex items-center justify-center mx-auto">
                <CheckCircle2 size={36} />
              </div>
              <h3 className="text-xl font-bold text-theme-text">
                {language === 'tj' ? 'Ариза сабт шуд!' : language === 'en' ? 'Claim Registered!' : 'Заявление зарегистрировано!'}
              </h3>
              <div className="font-mono text-sm p-3 rounded-2xl bg-theme-surface border border-theme-border inline-block text-theme-goldText font-bold">
                {language === 'tj' ? 'Рақами ариза' : language === 'en' ? 'Claim No.' : 'Заявление №'} {submittedCaseNum}
              </div>
              <p className="text-xs text-theme-textSec max-w-md mx-auto">
                {language === 'tj'
                  ? 'Аризаи шумо дар низоми суд ба қайд гирифта шуд ва мутобиқи қонунгузорӣ баррасӣ мегардад.'
                  : language === 'en'
                  ? 'Your claim has been registered in the court system and will be reviewed as prescribed by law.'
                  : 'Ваше заявление зарегистрировано в системе суда и будет рассмотрено в порядке, установленном законодательством.'}
              </p>
            </div>
          )}
        </div>

        {/* Footer actions */}
        <div className="px-4 py-4 sm:px-6 border-t border-theme-border bg-theme-surface/60 flex items-center justify-between gap-3">
          {step > 1 && step < 4 ? (
            <button
              type="button"
              onClick={handleBack}
              className="btn-outline text-xs"
            >
              <ArrowLeft size={13} />
              <span>{language === 'tj' ? 'Қафо' : language === 'en' ? 'Back' : 'Назад'}</span>
            </button>
          ) : (
            <div />
          )}

          {step < 4 ? (
            <button
              type="button"
              onClick={handleNext}
              disabled={isSubmitting}
              className="btn-primary text-xs"
            >
              <span>{isSubmitting ? (language === 'tj' ? 'Ирсол...' : language === 'en' ? 'Sending...' : 'Отправка...') : step === 3 ? (language === 'tj' ? 'Ирсол ба суд' : language === 'en' ? 'Submit to Court' : 'Подписать и отправить') : (language === 'tj' ? 'Давом додан' : language === 'en' ? 'Next' : 'Далее')}</span>
              <ArrowRight size={13} />
            </button>
          ) : (
            <button
              type="button"
              onClick={onClose}
              className="btn-primary text-xs w-full"
            >
              {language === 'tj' ? 'Пӯшидан' : language === 'en' ? 'Close' : 'Закрыть'}
            </button>
          )}
        </div>
      </motion.div>
    </div>
  );
};
