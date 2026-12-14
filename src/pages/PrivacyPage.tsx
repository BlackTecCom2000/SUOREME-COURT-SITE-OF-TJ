import React from 'react';
import { Link } from 'react-router-dom';
import { useLanguage } from '../context/LanguageContext';
import { usePageMeta } from '../hooks/usePageMeta';
import { Breadcrumbs } from '../components/Breadcrumbs';
import { Reveal } from '../components/Reveal';

const L = (language: string, tj: string, ru: string, en: string) =>
  language === 'tj' ? tj : language === 'en' ? en : ru;

const UPDATED = '13.12.2026';

// P1 (audit 6.9): the legacy policy was a single paragraph. A form that asks
// for a name, phone and message needs to say what is stored, why, for how long
// and how to withdraw consent — otherwise the consent checkbox is meaningless.
export const PrivacyPage: React.FC = () => {
  const { language } = useLanguage();
  usePageMeta(
    L(language, 'Махфият', 'Конфиденциальность', 'Privacy'),
    L(language, 'Сиёсати махфият', 'Политика конфиденциальности', 'Privacy policy'),
    { modified: '2026-12-13' }
  );

  const sections = [
    {
      title: L(language, 'Кадом маълумот ҷамъ оварда мешавад', 'Какие данные собираются', 'What data is collected'),
      body: L(
        language,
        'Танҳо маълумоте, ки шумо ихтиёран пешниҳод мекунед: ном, телефон, почтаи электронӣ ва матни муроҷиат. Барои нигоҳ доштани забон ва мавзӯи сайт браузер маълумоти хурди техникӣ (localStorage) нигоҳ медорад.',
        'Только сведения, которые вы предоставляете добровольно: имя, телефон, электронная почта и текст обращения. Для запоминания языка и темы сайт хранит небольшие технические данные в localStorage браузера.',
        'Only the information you provide voluntarily: name, phone, email and the message text. To remember language and theme, the site stores small technical values in browser localStorage.'
      ),
    },
    {
      title: L(language, 'Барои чӣ истифода мешавад', 'Для чего используются', 'How the data is used'),
      body: L(
        language,
        'Маълумот барои сабт ва баррасии муроҷиат, инчунин барои фиристодани хабарҳо дар сурати розигии алоҳида (обуна) истифода мешавад. Маълумот барои таблиғ истифода намешавад.',
        'Данные используются для регистрации и рассмотрения обращения, а также для отправки новостей при отдельном согласии (подписка). Данные не используются для рекламы.',
        'Data is used to register and review an appeal, and to send news only with a separate consent (subscription). The data is not used for advertising.'
      ),
    },
    {
      title: L(language, 'Дастрасӣ ва нигоҳдорӣ', 'Доступ и хранение', 'Access and storage'),
      body: L(
        language,
        'Дастрасӣ ба маълумот танҳо кормандони ваколатдори суд доранд. Маълумот дар серверҳои портал нигоҳ дошта мешавад ва ба шахсони сеюм дода намешавад, ба ғайр аз ҳолатҳое, ки қонун пешбинӣ кардааст.',
        'Доступ к данным имеют только уполномоченные сотрудники суда. Данные хранятся на серверах портала и не передаются третьим лицам, кроме случаев, предусмотренных законом.',
        'Only authorised court staff can access the data. It is stored on the portal servers and is not shared with third parties except as required by law.'
      ),
    },
    {
      title: L(language, 'Ҳуқуқҳои шумо', 'Ваши права', 'Your rights'),
      body: L(
        language,
        'Шумо метавонед маълумоти худро аниқ кунед, ислоҳ кунед ё розигии худро бозпас гиред. Барои ин ба info@sud.tj нависед ё тавассути саҳифаи «Тамос» муроҷиат кунед.',
        'Вы можете уточнить свои данные, исправить их или отозвать согласие. Для этого напишите на info@sud.tj или обратитесь через страницу «Контакты».',
        'You can request clarification, correction or withdrawal of consent. Write to info@sud.tj or use the Contact page.'
      ),
    },
    {
      title: L(language, 'Кукиҳо', 'Cookies', 'Cookies'),
      body: L(
        language,
        'Сомона кукиҳои таблиғотӣ истифода намекунад. Браузер танҳо танзимоти забон ва мавзӯъро дар localStorage нигоҳ медорад; ин маълумот ба сервер фиристода намешавад.',
        'Сайт не использует рекламные cookies. Браузер хранит только настройки языка и темы в localStorage; эти данные не отправляются на сервер.',
        'The site does not use advertising cookies. The browser stores only language and theme preferences in localStorage; this data is not sent to the server.'
      ),
    },
  ];

  return (
    <div className="site-container px-4 sm:px-8 md:px-12 py-8 sm:py-10 max-w-3xl text-theme-text">
      <Breadcrumbs items={[{ label: L(language,'Асосӣ','Главная','Home'), to: '/' }, { label: L(language,'Махфият','Конфиденциальность','Privacy') }]} />
      <Reveal delay={100}>
        <h1 className="text-2xl sm:text-3xl font-bold mb-2">{L(language,'Сиёсати махфият','Политика конфиденциальности','Privacy policy')}</h1>
      </Reveal>
      <Reveal delay={150}>
        <p className="text-sm text-theme-textSec mb-6 max-w-2xl">
          {L(
            language,
            'Ин сиёсат шарҳ медиҳад, ки сомонаи Суди Олии Ҷумҳурии Тоҷикистон кадом маълумотро ҷамъ меорад ва чӣ гуна онро истифода мебарад.',
            'Настоящая политика объясняет, какие данные собирает сайт Верховного суда Республики Таджикистан и как они используются.',
            'This policy explains what data the Supreme Court of Tajikistan website collects and how it is used.'
          )}
        </p>
      </Reveal>

      <div className="space-y-4">
        {sections.map((s, i) => (
          <Reveal key={i} delay={200 + i * 40}>
            <section className="content-card">
              <h2 className="text-base font-semibold mb-2">{s.title}</h2>
              <p className="text-sm leading-relaxed text-theme-textSec">{s.body}</p>
            </section>
          </Reveal>
        ))}
      </div>

      <Reveal delay={450}>
        <div className="mt-6 flex flex-wrap items-center gap-x-5 gap-y-2">
          <Link to="/faq" className="inline-flex min-h-[44px] items-center text-sm text-theme-goldText hover:underline underline-offset-4">
            {L(language, 'Саволҳои зуд-зуд додашаванда', 'Частые вопросы', 'Frequently asked questions')}
          </Link>
          <Link to="/contact" className="inline-flex min-h-[44px] items-center text-sm text-theme-textSec hover:text-theme-goldText">
            {L(language, 'Тамос бо мо', 'Связаться с нами', 'Contact us')}
          </Link>
        </div>
        <p className="mt-4 font-mono text-[10px] text-theme-textMuted uppercase tracking-widest">
          {L(language, 'Навсозӣ', 'Обновлено', 'Updated')}: {UPDATED}
        </p>
      </Reveal>
    </div>
  );
};
