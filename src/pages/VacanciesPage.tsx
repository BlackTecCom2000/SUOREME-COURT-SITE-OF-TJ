import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Briefcase, Calendar, MapPin } from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';
import { usePageMeta } from '../hooks/usePageMeta';
import { Breadcrumbs } from '../components/Breadcrumbs';
import { Reveal } from '../components/Reveal';
import { vacancyRegionLabel } from '../lib/vacancyMeta';

const L = (language: string, tj: string, ru: string, en: string) =>
  language === 'tj' ? tj : language === 'en' ? en : ru;

const pick = (language: string, ru?: string | null, tj?: string | null, en?: string | null) =>
  language === 'en'
    ? en || ru || tj || ''
    : language === 'tj'
      ? tj || ru || en || ''
      : ru || tj || en || '';

export const VacanciesPage: React.FC = () => {
  const { language } = useLanguage();
  const [items, setItems] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [failed, setFailed] = useState(false);

  usePageMeta(
    L(language, 'Ҷойҳои корӣ', 'Вакансии', 'Vacancies'),
    L(
      language,
      'Ҷойҳои кории кушод дар Суди Олии Ҷумҳурии Тоҷикистон ва судҳои тобеъ',
      'Открытые вакансии Верховного суда Республики Таджикистан и подведомственных судов',
      'Open vacancies at the Supreme Court of Tajikistan and subordinate courts'
    )
  );

  useEffect(() => {
    let alive = true;
    setLoading(true);
    setFailed(false);
    fetch('/api/vacancies')
      .then((response) => {
        if (!response.ok) throw new Error('failed');
        return response.json();
      })
      .then((data) => {
        if (!alive) return;
        setItems(Array.isArray(data) ? data : []);
        setLoading(false);
      })
      .catch(() => {
        if (!alive) return;
        setFailed(true);
        setLoading(false);
      });
    return () => {
      alive = false;
    };
  }, []);

  return (
    <div className="site-container px-4 md:px-6 page-rhythm text-theme-text">
      <Breadcrumbs items={[{ label: L(language, 'Ҷойҳои корӣ', 'Вакансии', 'Vacancies') }]} />
      <Reveal delay={100}>
        <div data-cinematic-stage="page" className="flex items-center gap-3 mb-2">
          <span className="grid h-11 w-11 shrink-0 place-items-center rounded-xl border border-theme-gold/30 bg-theme-gold/15 text-theme-goldText">
            <Briefcase size={20} aria-hidden="true" />
          </span>
          <div className="min-w-0">
            <span className="font-mono text-2xs uppercase tracking-widest text-theme-goldText">
              {L(language, 'Хизмати давлатӣ', 'Государственная служба', 'Civil service')}
            </span>
            <h1 className="text-2xl sm:text-3xl font-medium tracking-tight">
              {L(language, 'Ҷойҳои кории Суди Олӣ', 'Вакансии Верховного суда', 'Supreme Court vacancies')}
            </h1>
          </div>
        </div>
      </Reveal>
      <Reveal delay={180}>
        <p className="max-w-3xl font-mono text-xs leading-relaxed text-theme-textMuted mb-8">
          {L(
            language,
            'Ҷойҳои кории кушод дар дастгоҳи Суди Олии Ҷумҳурии Тоҷикистон ва судҳои тобеъ. Барои дидани талабот ва тартиби пешниҳоди ҳуҷҷатҳо ба ҷузъиёти ҷойи корӣ гузаред.',
            'Открытые вакансии в аппарате Верховного суда Республики Таджикистан и подведомственных судах. Требования и порядок подачи документов указаны на странице каждой вакансии.',
            'Open positions at the apparatus of the Supreme Court of Tajikistan and subordinate courts. Requirements and application procedures are listed on each vacancy page.'
          )}
        </p>
      </Reveal>

      {loading ? (
        <div className="content-card py-10 text-center font-mono text-xs text-theme-textSec" role="status">
          {L(language, 'Боргирӣ…', 'Загрузка…', 'Loading…')}
        </div>
      ) : failed ? (
        <div className="content-card py-10 text-center font-mono text-xs text-theme-textSec">
          {L(
            language,
            'Рӯйхати ҷойҳои корӣ боргирӣ нашуд. Баъдтар аз нав кӯшиш кунед.',
            'Не удалось загрузить список вакансий. Попробуйте позже.',
            'Could not load the vacancy list. Please try again later.'
          )}
        </div>
      ) : items.length === 0 ? (
        <div className="content-card py-10 text-center font-mono text-xs text-theme-textSec">
          {L(
            language,
            'Ҳоло ҷойҳои кории кушод нест.',
            'Сейчас открытых вакансий нет.',
            'There are no open vacancies at the moment.'
          )}
        </div>
      ) : (
        <ul className="m-0 grid list-none gap-4 p-0 md:grid-cols-2">
          {items.map((item, index) => {
            const title = pick(language, item.title_ru, item.title_tj, item.title_en);
            const excerpt = pick(language, item.excerpt_ru, item.excerpt_tj, item.excerpt_en);
            const region = vacancyRegionLabel(item.region, language, true);
            const published = item.published_at
              ? new Date(item.published_at).toLocaleDateString()
              : '';
            return (
              <li key={item.id} className="min-w-0">
                <Reveal delay={220 + index * 40}>
                  <article className="content-card flex h-full flex-col p-4 sm:p-5">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="inline-flex items-center gap-1.5 rounded-full border border-theme-gold/30 bg-theme-gold/10 px-2.5 py-1 font-mono text-2xs font-semibold uppercase tracking-wider text-theme-goldText">
                        <Briefcase size={12} aria-hidden="true" />
                        {L(language, 'Ҷойи корӣ', 'Вакансия', 'Vacancy')}
                      </span>
                      {region && (
                        <span className="inline-flex items-center gap-1 rounded-full border border-theme-border px-2.5 py-1 font-mono text-2xs text-theme-textMuted">
                          <MapPin size={12} aria-hidden="true" />
                          {region}
                        </span>
                      )}
                    </div>
                    <h2 className="mt-3 break-words text-base sm:text-lg font-medium leading-snug text-theme-text">
                      {title}
                    </h2>
                    {excerpt && excerpt !== title && (
                      <p className="mt-2 text-sm leading-relaxed text-theme-textSec">{excerpt}</p>
                    )}
                    <div className="mt-auto flex flex-wrap items-center justify-between gap-3 pt-4">
                      {published && (
                        <span className="inline-flex items-center gap-1.5 font-mono text-2xs text-theme-textMuted">
                          <Calendar size={12} aria-hidden="true" />
                          {published}
                        </span>
                      )}
                      <Link
                        to={`/vacancies/${item.slug}`}
                        className="inline-flex min-h-[44px] items-center gap-1.5 rounded-xl border border-theme-gold/30 bg-theme-gold/10 px-3 font-mono text-xs font-semibold text-theme-goldText transition-colors hover:border-theme-gold/50 hover:bg-theme-gold/15 focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-theme-gold"
                      >
                        {L(language, 'Кушодан', 'Подробнее', 'View details')}
                        <ArrowRight size={13} aria-hidden="true" />
                      </Link>
                    </div>
                  </article>
                </Reveal>
              </li>
            );
          })}
        </ul>
      )}

      <Reveal delay={300}>
        <div className="mt-8 rounded-2xl border border-theme-border bg-theme-bg/40 p-4 sm:p-5">
          <div className="font-mono text-2xs uppercase tracking-widest text-theme-goldText">
            {L(language, 'Тартиби пешниҳоди ҳуҷҷатҳо', 'Порядок подачи документов', 'How to apply')}
          </div>
          <p className="mt-2 text-sm leading-relaxed text-theme-textSec">
            {L(
              language,
              'Ҳуҷҷатҳоро тавассути қабулгоҳи электронии портал ё дар қабулгоҳи Суди Олӣ пешниҳод намоед. Маълумоти тамос дар бахши «Тамос» оварда шудааст.',
              'Документы можно подать через электронную приёмную портала или в приёмной Верховного суда. Контактные данные указаны в разделе «Контакты».',
              'Documents can be submitted through the portal’s electronic reception or at the Supreme Court reception. Contact details are listed in the Contacts section.'
            )}
          </p>
          <div className="mt-3 flex flex-wrap gap-2">
            <Link
              to="/contact"
              className="inline-flex min-h-[44px] items-center gap-1.5 rounded-xl border border-theme-border px-3 font-mono text-xs text-theme-textSec transition-colors hover:border-theme-borderHover hover:text-theme-text focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-theme-gold"
            >
              {L(language, 'Тамос', 'Контакты', 'Contacts')}
              <ArrowRight size={13} aria-hidden="true" />
            </Link>
          </div>
        </div>
      </Reveal>
    </div>
  );
};

export default VacanciesPage;
