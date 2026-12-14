import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { HelpCircle } from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';
import { usePageMeta } from '../hooks/usePageMeta';
import { Breadcrumbs } from '../components/Breadcrumbs';
import { Button } from '../components/ui/Button';
import { Input } from '../components/ui/Input';
import { Card } from '../components/ui/Card';
import { Reveal } from '../components/Reveal';
import { NewsletterForm } from '../components/NewsletterForm';
import { formatTjPhone, isTjPhoneComplete } from '../lib/phone';

const L = (language: string, tj: string, ru: string, en: string) =>
  language === 'tj' ? tj : language === 'en' ? en : ru;

const UPDATED = '13.12.2026';

export const ContactPage: React.FC = () => {
  const { language } = useLanguage();
  usePageMeta(
    L(language, 'Тамос', 'Контакты', 'Contact'),
    L(language, 'Тамос бо Суди Олӣ', 'Контакты Верховного суда', 'Contact the Supreme Court'),
    { modified: '2026-12-13' }
  );
  const [form, setForm] = useState({ fullName: '', phone: '', email: '', subject: '', message: '' });
  const [status, setStatus] = useState<'idle' | 'sending' | 'ok' | 'err'>('idle');
  const [err, setErr] = useState('');
  const [phoneErr, setPhoneErr] = useState('');

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErr('');
    if (!isTjPhoneComplete(form.phone)) {
      setPhoneErr(L(language, 'Рақами телефонро пурра ворид кунед: +992 (XX) XXX-XX-XX', 'Введите телефон полностью: +992 (XX) XXX-XX-XX', 'Enter the full phone number: +992 (XX) XXX-XX-XX'));
      return;
    }
    setPhoneErr('');
    setStatus('sending');
    try {
      const r = await fetch('/api/appeals', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          fullName: form.fullName, phone: form.phone, email: form.email,
          subject: form.subject, message: form.message,
        }),
      });
      if (!r.ok) throw new Error('fail');
      setStatus('ok');
      setForm({ fullName: '', phone: '', email: '', subject: '', message: '' });
    } catch {
      setStatus('err'); setErr(L(language, 'Хато. Дубора кӯшиш кунед.', 'Ошибка. Попробуйте ещё раз.', 'Error. Please try again.'));
    }
  };

  return (
    <div className="container mx-auto px-4 page-rhythm max-w-3xl">
      <Breadcrumbs items={[{ label: L(language,'Асосӣ','Главная','Home'), to: '/' }, { label: L(language,'Тамос','Контакты','Contact') }]} />
      <Reveal delay={100}>
        <h1 className="text-2xl sm:text-3xl font-bold mb-6 text-theme-text">{L(language,'Тамос','Контакты','Contact')}</h1>
      </Reveal>

      <Reveal delay={200}>
        <Card className="p-6 mb-6">
          <h2 className="text-lg font-semibold mb-3 text-theme-text">{L(language,'Маълумоти тамос','Контактная информация','Contact information')}</h2>
          <ul className="space-y-2 text-sm text-theme-textSec">
            <li><strong>{L(language,'Суроға:','Адрес:','Address:')}</strong> {L(language,'ш. Душанбе, хиёбони Рӯдакӣ 17','г. Душанбе, проспект Рудаки 17','Dushanbe, Rudaki Ave. 17')}</li>
            <li><strong>{L(language,'Телефон:','Телефон:','Phone:')}</strong> +992 (37) 233-14-15</li>
            <li><strong>{L(language,'Почтаи электронӣ:','E-mail:','E-mail:')}</strong> info@sud.tj</li>
            <li><strong>{L(language,'Соатҳои қабул:','Часы приёма:','Reception hours:')}</strong> {L(language,'Душанбе–Ҷумъа, 08:00–17:00','Пн–Пт, 08:00–17:00','Mon–Fri, 08:00–17:00')}</li>
          </ul>
          <Link
            to="/faq"
            className="mt-4 inline-flex min-h-[44px] items-center gap-2 text-sm font-medium text-theme-goldText hover:underline underline-offset-4"
          >
            <HelpCircle size={16} />
            {L(language,'Саволҳои зуд-зуд додашаванда','Частые вопросы','Frequently asked questions')}
          </Link>
        </Card>
      </Reveal>

      <Reveal delay={300}>
        <Card className="p-6 mb-6">
          <h2 className="text-lg font-semibold mb-4 text-theme-text">{L(language,'Фиристодани муроҷиат','Отправить обращение','Send an appeal')}</h2>
          {status === 'ok' ? (
            <p role="status" className="text-green-600">{L(language,'Муроҷиати шумо қабул шуд.','Ваше обращение принято.','Your appeal has been received.')}</p>
          ) : (
            <form onSubmit={submit} className="space-y-4">
              <Input
                value={form.fullName}
                onChange={(e) => setForm({ ...form, fullName: e.target.value })}
                label={L(language,'Номи пурра','Полное имя','Full name')}
                autoComplete="name"
                required
              />
              <Input
                value={form.phone}
                onChange={(e) => setForm({ ...form, phone: formatTjPhone(e.target.value) })}
                label={L(language,'Телефон','Телефон','Phone')}
                type="tel"
                inputMode="tel"
                autoComplete="tel"
                maxLength={19}
                placeholder="+992 (XX) XXX-XX-XX"
                error={phoneErr || undefined}
                required
              />
              <Input
                value={form.email}
                onChange={(e) => setForm({ ...form, email: e.target.value })}
                label={L(language,'Почтаи электронӣ','Электронная почта','Email')}
                placeholder="name@example.com"
                type="email"
                autoComplete="email"
              />
              <Input
                value={form.subject}
                onChange={(e) => setForm({ ...form, subject: e.target.value })}
                label={L(language,'Мавзӯъ','Тема','Subject')}
              />
              <label className="flex flex-col gap-2">
                <span className="u-label">{L(language,'Матни муроҷиат','Текст обращения','Message text')}</span>
                <textarea
                  value={form.message}
                  onChange={(e) => setForm({ ...form, message: e.target.value })}
                  required
                  rows={5}
                  className="w-full rounded-md border border-theme-border bg-theme-bg px-3 py-2 text-sm text-theme-text focus:outline-none focus:ring-2 focus:ring-theme-gold"
                />
              </label>
              {err && <p role="alert" className="text-red-500 text-sm">{err}</p>}
              <Button type="submit" variant="primary" disabled={status === 'sending'} className="transition-[background-color,border-color]">
                {status === 'sending' ? L(language,'Фиристодан...','Отправка...','Sending...') : L(language,'Фиристодан','Отправить','Send')}
              </Button>
            </form>
          )}
        </Card>
      </Reveal>

      <Reveal delay={400}>
        <Card className="p-6">
          <h2 className="text-lg font-semibold mb-2 text-theme-text">{L(language,'Обунаи хабарҳо','Подписка на новости','News subscription')}</h2>
          <p className="text-xs text-theme-textSec mb-4">
            {L(language,'Хабарҳо ва эълонҳои навро тавассути почтаи электронӣ гиред.','Получайте новые новости и объявления по электронной почте.','Receive new publications and announcements by email.')}
          </p>
          <NewsletterForm />
        </Card>
      </Reveal>

      <p className="mt-6 font-mono text-2xs text-theme-textMuted uppercase tracking-widest">
        {L(language, 'Навсозӣ', 'Обновлено', 'Updated')}: {UPDATED}
      </p>
    </div>
  );
};
