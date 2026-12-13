import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { Mail } from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';
import { Button } from './ui/Button';
import { Input } from './ui/Input';

const L = (language: string, tj: string, ru: string, en: string) =>
  language === 'tj' ? tj : language === 'en' ? en : ru;

type Status = 'idle' | 'sending' | 'ok' | 'exists' | 'err';

// P1 (audit §13): the legacy site had no verifiable subscription. This form
// stores a consenting address in `subscribers`; no marketing mail is sent from
// the request itself, so the checkbox and the privacy link are real gates, not
// decoration.
export const NewsletterForm: React.FC<{ compact?: boolean }> = ({ compact = false }) => {
  const { language } = useLanguage();
  const [email, setEmail] = useState('');
  const [consent, setConsent] = useState(false);
  const [status, setStatus] = useState<Status>('idle');

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!consent || status === 'sending') return;
    setStatus('sending');
    try {
      const r = await fetch('/api/subscribe', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, consent: true, language }),
      });
      if (r.status === 409) {
        setStatus('exists');
        return;
      }
      if (!r.ok) throw new Error('fail');
      setStatus('ok');
      setEmail('');
      setConsent(false);
    } catch {
      setStatus('err');
    }
  };

  if (status === 'ok' || status === 'exists') {
    return (
      <p role="status" className="text-sm text-emerald-600 dark:text-emerald-400">
        {status === 'ok'
          ? L(language, 'Ташаккур! Суроғаи шумо сабт шуд.', 'Спасибо! Адрес сохранён.', 'Thank you! Your address has been saved.')
          : L(language, 'Ин суроға аллакай обуна шудааст.', 'Этот адрес уже подписан.', 'This address is already subscribed.')}
      </p>
    );
  }

  return (
    <form onSubmit={submit} className={compact ? 'space-y-3' : 'space-y-4'}>
      <Input
        type="email"
        label={L(language, 'Почтаи электронӣ', 'Электронная почта', 'Email')}
        autoComplete="email"
        required
        value={email}
        onChange={(e) => setEmail(e.target.value)}
        placeholder="name@example.com"
        leftIcon={<Mail size={15} />}
      />
      <label className="flex items-start gap-2.5 min-h-[44px] py-1 text-xs text-theme-textSec cursor-pointer">
        <input
          type="checkbox"
          checked={consent}
          onChange={(e) => setConsent(e.target.checked)}
          required
          className="mt-0.5 h-4 w-4 shrink-0 accent-[var(--theme-gold)]"
        />
        <span>
          {L(language, 'Марзи мувофиқам ба коркарди суроғаи почта барои гирифтани хабарҳо.', 'Согласен на обработку адреса почты для получения новостей.', 'I agree to the processing of my email address to receive news.')}{' '}
          <Link to="/privacy" className="underline underline-offset-2 hover:text-theme-gold">
            {L(language, 'Сиёсати махфият', 'Политика конфиденциальности', 'Privacy policy')}
          </Link>
        </span>
      </label>
      {status === 'err' && (
        <p role="alert" className="text-xs text-red-500">
          {L(language, 'Хато. Баъдтар кӯшиш кунед.', 'Ошибка. Попробуйте позже.', 'Error. Please try again later.')}
        </p>
      )}
      <Button type="submit" variant="primary" disabled={status === 'sending' || !consent}>
        {status === 'sending'
          ? L(language, 'Сабт...', 'Сохранение...', 'Saving...')
          : L(language, 'Обуна шудан', 'Подписаться', 'Subscribe')}
      </Button>
    </form>
  );
};
