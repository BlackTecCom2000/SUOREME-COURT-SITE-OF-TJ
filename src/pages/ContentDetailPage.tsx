import React, { useEffect, useState } from 'react';
import { Link, useLocation, useParams } from 'react-router-dom';
import { ArrowLeft, Briefcase, Calendar, ExternalLink, MapPin, Newspaper, ScrollText } from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';
import { Reveal } from '../components/Reveal';
import { usePageMeta } from '../hooks/usePageMeta';
import { Breadcrumbs } from '../components/Breadcrumbs';
import { parseVacancyBody, vacancyRegionLabel } from '../lib/vacancyMeta';

const ALLOWED: Record<string, { tj: string; ru: string; en: string }> = {
  news: { tj: 'Хабарҳо', ru: 'Новости', en: 'News' },
  announcements: { tj: 'Эълонҳо', ru: 'Объявления', en: 'Announcements' },
  vacancies: { tj: 'Ҷойҳои корӣ', ru: 'Вакансии', en: 'Vacancies' },
  journal: { tj: 'Нашрия', ru: 'Журнал', en: 'Journal' },
};

// The API speaks the singular content type, the routes use the plural one.
const API_TYPE: Record<string, string> = {
  news: 'news',
  announcements: 'announcement',
  vacancies: 'vacancy',
  journal: 'journal',
};

export const ContentDetailPage: React.FC = () => {
  const { slug = '' } = useParams();
  const { pathname } = useLocation();
  const { language } = useLanguage();
  const [item, setItem] = useState<any | null>(null);
  const [notFound, setNotFound] = useState(false);
  const [related, setRelated] = useState<any[]>([]);

  // The route carries the section ("news/:slug"), not a `type` param — the
  // section is derived from the path so the page can actually resolve the
  // publication instead of falling back to 404.
  const section = pathname.split('/').filter(Boolean)[0] || '';
  const type = ALLOWED[section] ? section : '';
  const apiType = API_TYPE[type] || type;

  useEffect(() => {
    if (!type) { setNotFound(true); return; }
    fetch('/api/content/' + apiType + '/' + slug)
      .then((r) => { if (!r.ok) throw new Error('nf'); return r.json(); })
      .then(setItem)
      .catch(() => setNotFound(true));
  }, [type, apiType, slug]);

  // Related publications: same region first.
  useEffect(() => {
    if (!type || !slug) return;
    fetch(`/api/content/${apiType}/${slug}/related`)
      .then((r) => (r.ok ? r.json() : []))
      .then((rows: any[]) => setRelated(Array.isArray(rows) ? rows : []))
      .catch(() => setRelated([]));
  }, [type, apiType, slug]);

  const title = item
    ? language === 'en' ? (item.title_en || item.title_ru) : language === 'tj' ? (item.title_tj || item.title_ru) : item.title_ru
    : '';
  const body = item
    ? language === 'en' ? (item.body_en || item.body_ru) : language === 'tj' ? (item.body_tj || item.body_ru) : item.body_ru
    : '';
  const excerpt = item
    ? language === 'en' ? (item.excerpt_en || item.excerpt_ru) : language === 'tj' ? (item.excerpt_tj || item.excerpt_ru) : item.excerpt_ru
    : '';
  const bodyText = String(body || '').trim();
  // Journal issues seeded before bodies were added would otherwise show an
  // empty article under the title. The fallback only appears while the body is
  // blank, so real CMS content always wins.
  const journalFallback =
    type === 'journal' && item && !bodyText
      ? language === 'en'
        ? [
            'Official periodical of the Supreme Court of the Republic of Tajikistan.',
            'This issue is published as part of the Supreme Court’s official periodical and covers Plenum resolutions, reviews of judicial practice, clarifications on legislation, and court news.',
          ]
        : language === 'tj'
          ? [
              'Нашрияи расмии Суди Олии Ҷумҳурии Тоҷикистон.',
              'Ин шумора дар доираи нашрияи расмии Суди Олӣ нашр шуда, қарорҳои Пленум, шарҳи амалияи судӣ, тавзеҳот оид ба татбиқи қонунгузорӣ ва маводи фаъолияти судҳоро дар бар мегирад.',
            ]
          : [
              'Официальное периодическое издание Верховного суда Республики Таджикистан.',
              'Выпуск издан в рамках официального периодического издания Верховного суда: постановления Пленума, обзоры судебной практики, разъяснения по применению законодательства и материалы о деятельности судов.',
            ]
      : [];
  const vacancyFallback =
    type === 'vacancies' && item && !bodyText
      ? [
          language === 'en'
            ? 'Details of this vacancy are being updated. Please check the Contacts section for application and reception information.'
            : language === 'tj'
              ? 'Маълумоти ин ҷойи корӣ навсозӣ мешавад. Барои маълумоти бештар ба бахши «Тамос» муроҷиат намоед.'
              : 'Информация по вакансии уточняется. Порядок подачи документов и контакты указаны в разделе «Контакты».',
        ]
      : [];
  const vacancyBlocks = type === 'vacancies' && bodyText ? parseVacancyBody(bodyText) : [];
  const backTo = type === 'vacancies' ? '/vacancies' : '/';
  const backLabel =
    type === 'vacancies'
      ? language === 'en'
        ? 'All vacancies'
        : language === 'tj'
          ? 'Ҳамаи ҷойҳои корӣ'
          : 'Все вакансии'
      : 'SUD.TJ';
  const sectionLabel =
    language === 'en' ? ALLOWED[type]?.en || type : language === 'tj' ? ALLOWED[type]?.tj || type : ALLOWED[type]?.ru || type;
  const vacancyRegion = type === 'vacancies' && item?.region ? vacancyRegionLabel(item.region, language) : '';
  const relatedTitle =
    type === 'vacancies'
      ? language === 'en'
        ? 'Other vacancies'
        : language === 'tj'
          ? 'Ҷойҳои кории дигар'
          : 'Другие вакансии'
      : language === 'en'
        ? 'Related publications'
        : language === 'tj'
          ? 'Хабарҳои дигар'
          : 'Другие публикации';
  // P1 (audit 11.4): a publication that was edited after release shows the
  // real revision date, and the same date goes to article:modified_time.
  const publishedDate = item?.published_at ? new Date(item.published_at) : null;
  const updatedDate = item?.updated_at ? new Date(item.updated_at) : null;
  const showUpdated =
    !!publishedDate && !!updatedDate &&
    !Number.isNaN(publishedDate.getTime()) && !Number.isNaN(updatedDate.getTime()) &&
    updatedDate.toDateString() !== publishedDate.toDateString();
  const modified = updatedDate && !Number.isNaN(updatedDate.getTime())
    ? updatedDate.toISOString().slice(0, 10)
    : undefined;
  usePageMeta(title || 'SUD.TJ', excerpt || undefined, modified ? { modified } : undefined);

  return (
    <div className="site-container px-4 md:px-6 pt-8 sm:pt-10 lg:pt-12 pb-10 lg:pb-16 text-theme-text">
      <Breadcrumbs
        items={[
          {
            label: sectionLabel,
            to: type === 'vacancies' ? '/vacancies' : undefined,
          },
          ...(title ? [{ label: title }] : []),
        ]}
      />
      <Reveal>
        <Link
          to={backTo}
          className="inline-flex min-h-[44px] items-center gap-2 font-mono text-xs text-theme-textSec hover:text-theme-goldText transition-[color] mb-4 focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-theme-gold rounded-lg"
        >
          <ArrowLeft size={14} aria-hidden="true" />
          <span>{backLabel}</span>
        </Link>
      </Reveal>
      {notFound ? (
        <div className="content-card text-center py-12 font-mono text-sm text-theme-textSec">
          404
        </div>
      ) : !item ? (
        <div className="content-card text-center py-12 font-mono text-xs text-theme-textSec">
          {language === 'en' ? 'Loading…' : language === 'tj' ? 'Боргирӣ…' : 'Загрузка…'}
        </div>
      ) : (
        <Reveal delay={100}>
          <article className="article-full-width content-card relative overflow-hidden w-full">
            <div data-cinematic-stage="page" className="border-l-2 border-theme-gold pl-4 py-1 mb-5">
              <span className="font-mono text-xs text-theme-goldText tracking-widest uppercase flex items-center gap-1.5">
                {type === 'vacancies' ? <Briefcase size={13} aria-hidden="true" /> : <Newspaper size={13} aria-hidden="true" />}
                <span>{sectionLabel}</span>
              </span>
              <h1 className="text-2xl sm:text-4xl font-medium tracking-tight mt-2 leading-tight break-words">{title}</h1>
              <div className="flex flex-wrap items-center gap-x-3 gap-y-1.5 mt-3">
                <span className="inline-flex items-center gap-1.5 font-mono text-2xs text-theme-textMuted">
                  <Calendar size={12} aria-hidden="true" />
                  <span>{item.published_at ? new Date(item.published_at).toLocaleDateString() : ''}</span>
                </span>
                {vacancyRegion && (
                  <span className="inline-flex items-center gap-1.5 rounded-full border border-theme-border px-2.5 py-1 font-mono text-2xs text-theme-textSec">
                    <MapPin size={12} aria-hidden="true" />
                    <span>{vacancyRegion}</span>
                  </span>
                )}
                {showUpdated && updatedDate && (
                  <span className="inline-flex items-center gap-1.5 font-mono text-2xs text-theme-textMuted">
                    <Calendar size={12} aria-hidden="true" />
                    <span>
                      {language === 'en' ? 'Updated' : language === 'tj' ? 'Навсозӣ' : 'Обновлено'}: {updatedDate.toLocaleDateString()}
                    </span>
                  </span>
                )}
              </div>
            </div>
            {item.cover_image && (
              <img src={`/uploads/${item.cover_image}`} alt="" className="w-full max-h-[420px] object-cover rounded-xl border border-theme-border mb-5" loading="eager" />
            )}
            {type === 'vacancies' && excerpt && excerpt !== title && (
              <p className="mb-5 border-l-2 border-theme-border pl-3 text-sm sm:text-base font-medium leading-relaxed text-theme-text">
                {excerpt}
              </p>
            )}
            {type === 'vacancies' && vacancyBlocks.length > 0 ? (
              <div className="space-y-4">
                {vacancyBlocks.map((block, i) => {
                  if (block.type === 'heading') {
                    return (
                      <h2 key={i} className="pt-2 text-base sm:text-lg font-semibold leading-snug text-theme-text first:pt-0">
                        {block.text}
                      </h2>
                    );
                  }
                  if (block.type === 'list') {
                    return (
                      <ul key={i} className="m-0 list-disc space-y-1.5 pl-5 text-sm sm:text-base leading-relaxed text-theme-textSec">
                        {block.items.map((li, j) => (
                          <li key={j}>{li}</li>
                        ))}
                      </ul>
                    );
                  }
                  return (
                    <p key={i} className="text-sm sm:text-base leading-relaxed text-theme-textSec">
                      {block.text}
                    </p>
                  );
                })}
              </div>
            ) : (
              (bodyText ? bodyText.split(/\n+/) : type === 'vacancies' ? vacancyFallback : journalFallback).map((p: string, i: number) => (
                <p key={i} className="text-sm sm:text-base leading-relaxed text-theme-textSec mb-4 text-justify">{p}</p>
              ))
            )}

            {/* Photo gallery imported from the official source */}
            {(() => {
              let gallery: string[] = [];
              try {
                const parsed = item.gallery ? JSON.parse(item.gallery) : [];
                if (Array.isArray(parsed)) gallery = parsed.filter((g: unknown) => typeof g === 'string');
              } catch { gallery = []; }
              if (!gallery.length) return null;
              return (
                <div className="mt-7">
                  <div className="font-mono text-2xs uppercase tracking-widest text-theme-textMuted mb-3">
                    {language === 'tj' ? 'Суратҳо' : language === 'en' ? 'Photo gallery' : 'Галерея фотографий'}
                  </div>
                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                    {gallery.map((src, i) => (
                      <a
                        key={i}
                        href={src}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="block rounded-xl overflow-hidden border border-theme-border"
                      >
                        <img
                          src={src}
                          alt=""
                          loading="lazy"
                          className="w-full h-auto object-contain"
                          onError={(e) => {
                            (e.currentTarget as HTMLImageElement).style.display = 'none';
                          }}
                        />
                      </a>
                    ))}
                  </div>
                </div>
              );
            })()}

            {/* Attribution to the original publication */}
            {item.source_url && (
              <div className="mt-7 rounded-xl border border-theme-gold/30 bg-theme-gold/10 p-4">
                <div className="font-mono text-2xs uppercase tracking-widest text-theme-goldText mb-1.5">
                  {language === 'tj' ? 'Сарчашма' : language === 'en' ? 'Source' : 'Источник'}
                </div>
                <p className="text-xs sm:text-sm text-theme-textSec mb-2">
                  {item.source_name || 'sud.tj'}
                  {item.original_date ? ` · ${item.original_date}` : ''}
                </p>
                <a
                  href={item.source_url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 text-xs text-theme-goldText hover:underline underline-offset-4 break-all"
                >
                  <ExternalLink size={13} aria-hidden="true" />
                  {item.source_url}
                </a>
              </div>
            )}
          </article>

          {related.length > 0 && (
            <Reveal delay={150}>
              <section className="mt-8" aria-label={relatedTitle}>
                <div className="flex items-center gap-2 mb-3">
                  <ScrollText size={15} className="text-theme-gold" aria-hidden="true" />
                  <h2 className="text-lg font-medium">{relatedTitle}</h2>
                </div>
                <ul className="grid gap-3 sm:grid-cols-2">
                  {related.map((r) => (
                    <li key={r.id}>
                      <Link
                        to={`/${type}/${r.slug}`}
                        className="block h-full content-card p-4 hover:border-theme-gold/40 transition-[border-color]"
                      >
                        <span className="font-mono text-2xs text-theme-textMuted">
                          {r.published_at ? new Date(r.published_at).toLocaleDateString() : ''}
                        </span>
                        <p className="text-sm text-theme-text mt-1 leading-snug">
                          {language === 'en' ? r.title_en || r.title_ru : language === 'tj' ? r.title_tj || r.title_ru : r.title_ru}
                        </p>
                      </Link>
                    </li>
                  ))}
                </ul>
              </section>
            </Reveal>
          )}
        </Reveal>
      )}
    </div>
  );
};

export default ContentDetailPage;
