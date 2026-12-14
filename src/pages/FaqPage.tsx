import React from 'react';
import { Link } from 'react-router-dom';
import { ChevronDown, HelpCircle, Mail, Phone } from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';
import { usePageMeta } from '../hooks/usePageMeta';
import { Breadcrumbs } from '../components/Breadcrumbs';
import { Reveal } from '../components/Reveal';

const L = (language: string, tj: string, ru: string, en: string) =>
  language === 'tj' ? tj : language === 'en' ? en : ru;

const UPDATED = '13.12.2026';

// P1 (audit 6.7): FAQ was missing on the legacy site. Answers below only
// restate what the portal itself can verify (forms, library, services); they
// do not invent statutory deadlines or hotline numbers.
export const FaqPage: React.FC = () => {
  const { language } = useLanguage();
  usePageMeta(
    L(language, 'Саволҳои зуд-зуд додашаванда', 'Частые вопросы', 'Frequently asked questions'),
    L(
      language,
      'Ҷавобҳо ба саволҳои маъмултарин дар бораи муроҷиат, парвандаҳо ва хизматрасониҳои Суди Олии ҶТ',
      'Ответы на частые вопросы об обращениях, делах и сервисах Верховного суда РТ',
      'Answers to common questions about appeals, cases and services of the Supreme Court of Tajikistan'
    ),
    { modified: '2026-12-13' }
  );

  type FaqItem = { q: string; a: string; to?: string; linkLabel?: string };
  const items: FaqItem[] = [
    {
      q: L(language, 'Чӣ тавр ба Суди Олӣ муроҷиат фиристодан мумкин аст?', 'Как подать обращение в Верховный суд?', 'How can I submit an appeal to the Supreme Court?'),
      a: L(
        language,
        'Муроҷиатро тавассути шакли электронӣ дар саҳифаи «Тамос», тавассути почтаи оддӣ ё шахсан дар қабулгоҳ фиристодан мумкин аст. Дар шакли электронӣ ному насаб, телефон ва матни муроҷиат ҳатмист.',
        'Обращение можно подать через электронную форму на странице «Контакты», по обычной почте или лично в приёмной. В электронной форме обязательны имя, телефон и текст обращения.',
        'You can submit an appeal through the electronic form on the Contact page, by post, or in person at the reception. The electronic form requires a name, phone number and message.'
      ),
      to: '/contact',
      linkLabel: L(language, 'Кушодани шакл', 'Открыть форму', 'Open the form'),
    },
    {
      q: L(language, 'Чӣ гуна аз рафти муроҷиат хабардор шудан мумкин аст?', 'Как узнать о ходе рассмотрения обращения?', 'How do I check the status of my appeal?'),
      a: L(
        language,
        'Ҳангоми сабти муроҷиат ба он рақами тартибӣ дода мешавад — онро нигоҳ доред. Маълумоти бештарро дар қабулгоҳи суд ё тавассути телефон ва почтаи электронӣ, ки дар саҳифаи «Тамос» нишон дода шудаанд, гирифтан мумкин аст.',
        'При регистрации обращению присваивается номер — сохраните его. Уточнить информацию можно в приёмной суда или по телефону и электронной почте, указанным на странице «Контакты».',
        'Each appeal receives a reference number on registration — keep it. You can follow up at the court reception or via the phone and email listed on the Contact page.'
      ),
    },
    {
      q: L(language, 'Кадом маълумотро дар муроҷиат нишон додан лозим аст?', 'Какие сведения указать в обращении?', 'What information should an appeal include?'),
      a: L(
        language,
        'Ному насаб, суроғаи почтаи электронӣ ё телефон, мавзӯъ ва матни муроҷиат. Агар муроҷиат ба парвандаи мушаххас дахл дошта бошад, рақами парванда ва номи судро низ зикр кунед.',
        'Имя, адрес электронной почты или телефон, тему и текст обращения. Если обращение касается конкретного дела, укажите номер дела и наименование суда.',
        'Your name, email or phone, a subject and the message. If the appeal concerns a specific case, include the case number and the court name.'
      ),
    },
    {
      q: L(language, 'Дар кадом муҳлат муроҷиат баррасӣ мешавад?', 'В какой срок рассматривается обращение?', 'How long does an appeal take?'),
      a: L(
        language,
        'Муҳлати баррасӣ тибқи қонунгузории Ҷумҳурии Тоҷикистон муайян карда мешавад ва аз рӯзи сабти муроҷиат ҳисоб мешавад. Муҳлати дақиқро дар қабулгоҳи суд аниқ кардан мумкин аст.',
        'Срок рассмотрения определяется законодательством Республики Таджикистан и исчисляется со дня регистрации обращения. Точный срок можно уточнить в приёмной суда.',
        'The review period is set by the legislation of Tajikistan and counts from the day the appeal is registered. The exact period can be confirmed at the court reception.'
      ),
    },
    {
      q: L(language, 'Чӣ тавр нусхаи санади судӣ гирифтан мумкин аст?', 'Как получить копию судебного акта?', 'How can I get a copy of a court act?'),
      a: L(
        language,
        'Ба суде, ки парвандаро баррасӣ кардааст, муроҷиат кунед. Тартиби додан ва пардохти боҷро дар суди дахлдор аниқ кардан мумкин аст.',
        'Обратитесь в суд, рассмотревший дело. Порядок выдачи и размер платежа уточняются в соответствующем суде.',
        'Contact the court that heard the case. The issuing procedure and any fee are confirmed by that court.'
      ),
    },
    {
      q: L(language, 'Чӣ тавр андозаи боҷи давлатиро ҳисоб кардан мумкин аст?', 'Как рассчитать размер государственной пошлины?', 'How is the state duty calculated?'),
      a: L(
        language,
        'Андозаи боҷ ба навъи парванда вобаста аст. Дар саҳифаи асосӣ дар бахши хизматрасониҳои электронӣ ҳисобкунаки боҷи давлатӣ мавҷуд аст; маълумоти дақиқро дар суди дахлдор гиред.',
        'Размер пошлины зависит от категории дела. На главной странице в разделе электронных сервисов есть калькулятор государственной пошлины; точные данные уточняйте в соответствующем суде.',
        'The duty depends on the case category. The homepage electronic services section includes a state duty calculator; confirm the exact amount with the relevant court.'
      ),
      to: '/#quick-actions',
      linkLabel: L(language, 'Хизматрасониҳо', 'Сервисы', 'Services'),
    },
    {
      q: L(language, 'Намунаи ҳуҷҷатҳоро аз куҷо ёфтан мумкин аст?', 'Где найти образцы документов?', 'Where can I find document templates?'),
      a: L(
        language,
        'Дар китобхонаи электронӣ намунаҳои ариза, шикоят ва дигар ҳуҷҷатҳо ҷамъ оварда шудаанд. Ҷустуҷӯ ва филтрҳо имкон медиҳанд ҳуҷҷати лозимиро зуд ёбанд.',
        'В электронной библиотеке собраны образцы заявлений, жалоб и других документов. Поиск и фильтры помогают быстро найти нужный документ.',
        'The electronic library contains templates for statements, complaints and other documents. Search and filters help you find the right one quickly.'
      ),
      to: '/library',
      linkLabel: L(language, 'Китобхона', 'Библиотека', 'Library'),
    },
    {
      q: L(language, 'Дар кадом забонҳо сомона дастрас аст?', 'На каких языках доступен сайт?', 'Which languages does the site support?'),
      a: L(
        language,
        'Сомона ба забонҳои тоҷикӣ, русӣ ва англисӣ дастрас аст. Забонро дар болои саҳифа иваз кардан мумкин аст; интихоб дар браузер нигоҳ дошта мешавад.',
        'Сайт доступен на таджикском, русском и английском языках. Язык переключается в верхней части страницы, выбор сохраняется в браузере.',
        'The site is available in Tajik, Russian and English. Switch the language at the top of the page; your choice is remembered in the browser.'
      ),
    },
    {
      q: L(language, 'Чӣ тавр дар бораи хатои техникӣ хабар додан мумкин аст?', 'Как сообщить о технической ошибке?', 'How do I report a technical error?'),
      a: L(
        language,
        'Тавассути шакли муроҷиат дар саҳифаи «Тамос» нависед, ки хато ба кадом саҳифа дахл дорад. Агар имкон бошад, нусхаи экранро замима кунед.',
        'Напишите через форму обращений на странице «Контакты», указав страницу с ошибкой. По возможности приложите снимок экрана.',
        'Use the appeal form on the Contact page and mention the page where the error occurred. Attach a screenshot if possible.'
      ),
      to: '/contact',
      linkLabel: L(language, 'Тамос', 'Контакты', 'Contact'),
    },
  ];

  const ld = {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    inLanguage: language === 'tj' ? 'tg' : language === 'en' ? 'en' : 'ru',
    mainEntity: items.map((i) => ({
      '@type': 'Question',
      name: i.q,
      acceptedAnswer: {
        '@type': 'Answer',
        text: i.a,
      },
    })),
  };

  return (
    <div className="site-container px-4 sm:px-8 md:px-12 py-8 sm:py-10 text-theme-text">
      <Breadcrumbs items={[{ label: L(language, 'Асосӣ', 'Главная', 'Home'), to: '/' }, { label: L(language, 'Саволҳо', 'Вопросы', 'FAQ') }]} />
      <Reveal delay={100}>
        <header data-cinematic-stage="page" className="mb-6">
          <div className="flex items-center gap-3 mb-2">
            <span className="p-2 rounded-xl bg-theme-gold/15 border border-theme-gold/30 text-theme-gold">
              <HelpCircle size={20} />
            </span>
            <h1 className="text-2xl sm:text-3xl font-medium tracking-tight">
              {L(language, 'Саволҳои зуд-зуд додашаванда', 'Частые вопросы', 'Frequently asked questions')}
            </h1>
          </div>
          <p className="text-sm text-theme-textSec max-w-3xl">
            {L(
              language,
              'Ҷавобҳо ба саволҳои маъмултарин дар бораи муроҷиатҳо, парвандаҳо ва хизматрасониҳои электронӣ.',
              'Ответы на самые частые вопросы об обращениях, делах и электронных сервисах.',
              'Answers to the most common questions about appeals, cases and electronic services.'
            )}
          </p>
        </header>
      </Reveal>

      <div className="space-y-3 max-w-4xl">
        {items.map((item, idx) => (
          <Reveal key={idx} delay={120 + idx * 30}>
            <details className="faq-item surface surface-card rounded-xl border border-theme-border overflow-hidden">
              <summary className="flex min-h-[52px] cursor-pointer list-none items-center justify-between gap-4 px-4 sm:px-5 py-3.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-theme-gold/70 [&::-webkit-details-marker]:hidden">
                <h2 className="text-sm sm:text-base font-medium leading-snug">{item.q}</h2>
                <ChevronDown size={18} className="faq-chevron shrink-0 text-theme-gold" aria-hidden="true" />
              </summary>
              <div className="px-4 sm:px-5 pb-4 -mt-1 text-sm leading-relaxed text-theme-textSec">
                {item.a}{' '}
                {item.to && item.linkLabel && (
                  <Link to={item.to} className="text-theme-gold underline underline-offset-2">
                    {item.linkLabel}
                  </Link>
                )}
              </div>
            </details>
          </Reveal>
        ))}
      </div>

      <Reveal delay={400}>
        <div className="mt-8 surface surface-card rounded-xl border border-theme-border p-5 max-w-4xl">
          <h2 className="text-sm font-semibold mb-2">{L(language, 'Ҷавоб наёфтед?', 'Не нашли ответ?', 'Still have questions?')}</h2>
          <p className="text-xs text-theme-textSec mb-3">
            {L(
              language,
              'Ба мо нависед — муроҷиататон ба суди дахлдор равон карда мешавад.',
              'Напишите нам — обращение будет направлено в соответствующий суд.',
              'Write to us — your appeal will be forwarded to the relevant court.'
            )}
          </p>
          <div className="flex flex-wrap gap-3">
            <Link to="/contact" className="inline-flex min-h-[44px] items-center gap-2 text-sm font-medium text-theme-goldText hover:underline underline-offset-4">
              <Mail size={16} /> {L(language, 'Шакли муроҷиат', 'Форма обращения', 'Appeal form')}
            </Link>
            <a href="tel:+992372331415" className="inline-flex min-h-[44px] items-center gap-2 text-sm text-theme-textSec hover:text-theme-goldText">
              <Phone size={16} /> +992 (37) 233-14-15
            </a>
          </div>
        </div>
      </Reveal>

      <p className="mt-6 font-mono text-[10px] text-theme-textMuted uppercase tracking-widest">
        {L(language, 'Навсозӣ', 'Обновлено', 'Updated')}: {UPDATED}
      </p>

      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(ld) }} />
    </div>
  );
};

export default FaqPage;
