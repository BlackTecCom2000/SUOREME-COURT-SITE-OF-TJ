import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  ArrowUpRight, 
  BookOpen, 
  ShieldCheck, 
  X,
} from 'lucide-react';
import { Reveal } from '../Reveal';
import { useLanguage } from '../../context/LanguageContext';
import { useDeviceCapability } from '../../context/DeviceCapabilityContext';
import { JusticeStoryNavigator, JusticeStage } from '../symbols/JusticeStoryNavigator';
import { JusticeStoryTimeline } from '../symbols/JusticeStoryTimeline';
import { JudicialActPreview } from '../symbols/JudicialActPreview';
import { JusticeScene3D } from '../symbols/JusticeScene3D';

interface Section03DigitalJusticeProps {
  onOpenActs: () => void;
}

export const Section03DigitalJustice: React.FC<Section03DigitalJusticeProps> = ({
  onOpenActs,
}) => {
  const { language, t } = useLanguage();
  const { tier, isReducedMotion } = useDeviceCapability();
  const motionOff = tier === 'low-end' || isReducedMotion;
  const [activeStage, setActiveStage] = useState<JusticeStage>('themis');
  const [storyModalOpen, setStoryModalOpen] = useState(false);

  return (
    <section
      id="digital-justice"
      aria-label={t('nav.digitalJustice')}
      className="relative section-rhythm px-4 md:px-6 text-theme-text overflow-hidden transition-colors duration-700 select-none"
    >

      <div className="site-container relative z-10 space-y-4">
        
        {/* Section Top Header Indicator & Title with Liquid Glass UI Pod */}
        <Reveal delay={100}>
          <div className="title-pod w-full p-4 sm:p-5 md:p-6 mb-5 text-center">
            <div className="flex flex-col items-center justify-center gap-2 sm:flex-row sm:justify-between font-mono text-xs text-theme-textSec mb-2.5">
              <div className="flex flex-wrap items-center justify-center gap-3">
                <span className="tracking-widest text-theme-gold font-semibold">( 05 )</span>
                <span className="text-theme-textMuted">[ 005 / 008 ]</span>
                <span className={`w-1.5 h-1.5 rounded-full bg-cyan-400 ml-1 ${motionOff ? '' : 'animate-pulse'}`} />
                <span className="text-2xs text-theme-textMuted tracking-wider uppercase">
                  {language === 'tj' ? 'АДОЛАТИ РАҚАМӢ ВА САНАДҲОИ СУДӢ' : language === 'en' ? 'DIGITAL JUSTICE EXPERIENCE' : 'ЦИФРОВОЕ ПРАВОСУДИЕ'}
                </span>
              </div>
              <div className="font-mono text-xs text-theme-goldText hidden sm:flex items-center gap-2">
                <ShieldCheck size={14} />
                <span>SUD.TJ // 3D JUSTICE MATRIX</span>
              </div>
            </div>

            <h2 className="text-2xl sm:text-4xl md:text-5xl font-display font-semibold leading-[1.12] tracking-tight mb-2.5 text-theme-text drop-shadow-sm">
              {language === 'tj' ? 'Адолат аз ' : language === 'en' ? 'Justice begins with ' : 'Правосудие начинается с '}
              <span className="italic font-light text-theme-gold">
                {language === 'tj' ? 'қонун' : language === 'en' ? 'the law' : 'закона'}
              </span>
            </h2>

            <p className="w-full text-center text-xs sm:text-sm leading-relaxed text-theme-textSec">
              {language === 'tj'
                ? 'Се рамзи бунёдии адолати судӣ — беғаразӣ (Фемида), тавозуни манфиатҳо (Тарозу) ва қувваи қатъии санад (Гурзи судӣ) — дар низоми рақамии Тоҷикистон таҷассум ёфтаанд.'
                : language === 'en'
                ? 'Three foundational pillars of justice — impartiality (Themis), balance (Scales), and finality of judgment (Gavel) — form the living interactive architecture of Tajikistan’s legal system.'
                : 'Три фундаментальных символа правосудия — беспристрастность (Фемида), баланс интересов (Весы) и законная сила решения (Молот) — воплощены в цифровой экосистеме судебной власти.'}
            </p>
          </div>
        </Reveal>

        {/* Main 3-Column Unified Composition: LEFT CONTROLS ➔ CENTER 3D VIEWPORT ➔ RIGHT HISTORICAL CONTEXT */}
        <div className="grid-12 items-stretch mb-5">
          
          {/* LEFT: Stage Navigator */}
          <div className="lg:col-span-3 flex flex-col justify-between gap-3">
            <Reveal delay={250}>
              <div className="p-4 surface surface-card text-center">
                <span className="font-mono text-2xs text-theme-goldText uppercase tracking-widest block font-bold mb-1 text-center">
                  [ 01 / 03 SYMBOLS ]
                </span>
                <p className="w-full text-center text-xs text-theme-textSec leading-relaxed">
                  {language === 'tj'
                    ? 'Барои омӯхтани ҳар як рамзи мустақили судӣ объекти заруриро интихоб кунед.'
                    : language === 'en'
                    ? 'Select an artifact to examine its role in the judicial decision-making process.'
                    : 'Выберите артефакт для изучения этапов отправления правосудия.'}
                </p>
              </div>
            </Reveal>

            <Reveal delay={300}>
              <JusticeStoryNavigator
                activeStage={activeStage}
                onSelectStage={setActiveStage}
              />
            </Reveal>

            <div className="hidden lg:block p-3 surface surface-chip text-2xs font-mono text-theme-textMuted text-center">
              <span className="text-theme-gold font-semibold">↻ ПОВЕРНИТЕ ОБЪЕКТ</span>
            </div>
          </div>

          {/* CENTER: Dedicated 3D Viewport (60-75% visual prominence) */}
          <div className="lg:col-span-6 flex flex-col items-center justify-center min-h-[260px] sm:min-h-[340px] lg:min-h-[380px] relative surface surface-panel justice-viewport overflow-hidden group">
            
            {/* Ambient Background Glow Spot */}
            <div className="absolute inset-0 flex items-center justify-center pointer-events-none -z-10">
              <div className="w-[85%] h-[85%] rounded-full bg-theme-gold/10 blur-3xl" />
            </div>

            {/* Visual Canvas: Majestic Pure 3D Display (Purely Visual, No Buttons) */}
            <JusticeScene3D 
              activeSymbol={activeStage}
              isInsightMode={false}
              balanceState="neutral"
              triggerStrike={false}
            />
          </div>

          {/* RIGHT: Historical & Constitutional Context Panel */}
          <div className="lg:col-span-3 flex flex-col justify-between gap-3">
            <Reveal delay={250}>
              <div className="p-4 sm:p-5 surface surface-panel flex flex-col justify-between h-full text-center">
                <div className="w-full">
                  <div className="flex flex-wrap items-center justify-center gap-2 mb-2">
                    <span className="font-mono text-2xs text-theme-goldText uppercase tracking-widest font-bold text-center">
                      {activeStage === 'themis'
                        ? language === 'tj' ? 'ПРИНСИПИ БЕҒАРАЗӢ' : language === 'en' ? 'IMPARTIALITY' : 'БЕСПРИСТРАСТНОСТЬ'
                        : activeStage === 'scales'
                        ? language === 'tj' ? 'МУВОЗИНАТИ ҚОНУН' : language === 'en' ? 'EQUILIBRIUM' : 'РАВНОВЕСИЕ'
                        : language === 'tj' ? 'ҚУВВАИ ҚОНУНИИ САНАД' : language === 'en' ? 'LEGAL FORCE' : 'СИЛА РЕШЕНИЯ'}
                    </span>
                    <BookOpen size={14} className="text-theme-gold" />
                  </div>

                  <h3 className="w-full text-center font-sans font-semibold text-base sm:text-lg text-theme-text leading-snug mb-2">
                    {activeStage === 'themis'
                      ? language === 'tj' ? 'Баробарии ҳама дар назди қонун ва суд' : language === 'en' ? 'Equality of all before the law and court' : 'Равенство всех перед законом и судом'
                      : activeStage === 'scales'
                      ? language === 'tj' ? 'Мувозинати дақиқи далелҳо ва манфиатҳо' : language === 'en' ? 'Exact balance of evidence and statutory law' : 'Взвешенная оценка доказательств сторон'
                      : language === 'tj' ? 'Қабули қарори қатъӣ ва сабти он дар реестр' : language === 'en' ? 'Final verdict enforced & ledger recorded' : 'Окончательность судебного акта'}
                  </h3>

                  {/* Curated Historical Information */}
                  <div className="space-y-2 text-center text-xs text-theme-textSec leading-relaxed mb-3">
                    {activeStage === 'themis' && (
                      <>
                        <p>
                          {language === 'tj'
                            ? 'Фемида дар фарҳанги ҳуқуқӣ рамзи адолат ва тафтиши беғаразона мебошад. Чашмбанди ӯ таҷассумгари баробарии комили шаҳрвандон, новобаста аз мавқеи иҷтимоӣ мебошад.'
                            : language === 'en'
                            ? 'The blindfold of Lady Justice embodies strict judicial impartiality, ensuring decisions rest solely on evidence without bias or prejudice.'
                            : 'Повязка на глазах Фемиды символизирует беспристрастность: перед лицом правосудия все равны, независимо от социального статуса и положения.'}
                        </p>
                        <p className="font-mono text-2xs text-theme-goldText">
                          Конститутсияи ҶТ // Моддаи 84
                        </p>
                      </>
                    )}

                    {activeStage === 'scales' && (
                      <>
                        <p>
                          {language === 'tj'
                            ? 'Тарозу рамзи баробарвазнии даъвоҳо ва муқоисаи ҳуҷҷатҳост. Ҳар як далели мурофиавӣ дар тарозуи адолат дақиқ ва қонунӣ баҳогузорӣ мешавад.'
                            : language === 'en'
                            ? 'The dual pans measure the statutory weight of claims versus defenses, illustrating equitable judicial scrutiny.'
                            : 'Чаши весов олицетворяют состязательность сторон и взвешенную правовую оценку каждого процессуального аргумента.'}
                        </p>
                        <p className="font-mono text-2xs text-theme-goldText">
                          Кодекси мурофиавии граждании ҶТ
                        </p>
                      </>
                    )}

                    {activeStage === 'hammer' && (
                      <>
                        <p>
                          {language === 'tj'
                            ? 'Гурзи судӣ рамзи эътибори қонунӣ пайдо кардани санад ва қатъияти қарори баровардашудаи суд мебошад, ки иҷрои он барои ҳама ҳатмист.'
                            : language === 'en'
                            ? 'The judicial gavel signals the authoritative finality of judgment, which is cryptographically sealed in the public acts registry.'
                            : 'Судейский молот символизирует законную силу вступившего в действие постановления, обязательного к исполнению на всей территории страны.'}
                        </p>
                        <p className="font-mono text-2xs text-theme-goldText">
                          Электронный реестр sud.tj/acts
                        </p>
                      </>
                    )}
                  </div>

                  {/* Button to Open Detailed Storytelling Panel */}
                  <button
                    type="button"
                    onClick={() => setStoryModalOpen(true)}
                    className="w-full min-h-[44px] py-2 px-3 rounded-xl border border-theme-gold/40 bg-theme-gold/10 hover:bg-theme-gold/20 text-theme-goldText font-mono text-2xs font-bold uppercase tracking-wider flex items-center justify-center gap-2 transition-colors mb-2"
                  >
                    <BookOpen size={13} />
                    <span>{language === 'tj' ? 'ТАЪРИХИ СИМВОЛ' : language === 'en' ? 'EXPLORE HISTORY' : 'УЗНАТЬ ИСТОРИЮ'}</span>
                  </button>
                </div>

                <button
                  type="button"
                  onClick={onOpenActs}
                  className="btn-outline w-full justify-center gap-2 text-xs hover:border-theme-gold hover:text-theme-goldText"
                >
                  <span>{t('digitalJustice.ctaActs')}</span>
                  <ArrowUpRight size={13} />
                </button>
              </div>
            </Reveal>

          </div>

        </div>

        {/* Sample act — one compact horizontal strip under the composition */}
        <Reveal delay={120}>
          <JudicialActPreview onOpenActs={onOpenActs} />
        </Reveal>

        {/* Three justice pillars — quick insight chips */}
        <Reveal delay={300}>
          <div className="cards-3 max-w-full">
            {[
              {
                title: language === 'tj' ? 'БеғаразӢ' : language === 'en' ? 'Impartiality' : 'Беспристрастность',
                desc: language === 'tj' ? 'Баробари ҳама дар назди қонун' : language === 'en' ? 'Equality before the law' : 'Равенство перед законом',
                symbol: 'Themis',
              },
              {
                title: language === 'tj' ? 'МувазоНАТ' : language === 'en' ? 'Equilibrium' : 'Равновесие',
                desc: language === 'tj' ? 'Дақиқи баҳои далелҳо ва ҳуқуқ' : language === 'en' ? 'Exact weighing of evidence' : 'Точная оценка доказательств',
                symbol: 'Scales',
              },
              {
                title: language === 'tj' ? 'Қувваи санад' : language === 'en' ? 'Legal force' : 'Законная сила',
                desc: language === 'tj' ? 'Қатъияти қарори баровардашуда' : language === 'en' ? 'Finality of judgment' : 'Окончательность решения',
                symbol: 'Gavel',
              },
            ].map((p) => (
              <div key={p.title} className="surface surface-card p-3 rounded-xl border border-theme-gold/20 flex flex-col items-center gap-1.5 text-center">
                <div className="w-full text-center font-mono text-2xs text-theme-goldText uppercase tracking-wider font-bold">
                  {p.symbol}
                </div>
                <h4 className="w-full text-center text-sm font-semibold text-theme-text">{p.title}</h4>
                <p className="w-full text-center text-xs text-theme-textSec leading-relaxed">{p.desc}</p>
              </div>
            ))}
          </div>
        </Reveal>

        {/* Bottom Interactive Story Path Timeline */}
        <Reveal delay={350}>
          <JusticeStoryTimeline
            activeStage={activeStage}
            onSelectStage={(st) => setActiveStage(st)}
            onOpenActs={onOpenActs}
          />
        </Reveal>

      </div>

      {/* Detailed Storytelling Modal for Artifact History */}
      <AnimatePresence>
        {storyModalOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md">
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="w-full max-w-2xl surface surface-premium p-5 sm:p-6 text-theme-text flex flex-col max-h-[85vh] overflow-hidden text-center"
            >
              <div className="flex flex-wrap items-center justify-center gap-3 pb-4 border-b border-theme-border">
                <div className="flex items-center justify-center gap-3">
                  <BookOpen size={20} className="text-theme-gold" />
                  <h3 className="text-base sm:text-lg font-bold text-theme-text">
                    {activeStage === 'themis'
                      ? language === 'tj' ? 'Таърих ва фалсафаи Фемида' : language === 'en' ? 'History of Lady Justice (Themis)' : 'История и символика Фемиды'
                      : activeStage === 'scales'
                      ? language === 'tj' ? 'Таърихи Тарозуи Адолат' : language === 'en' ? 'History of the Scales of Justice' : 'История Весов правосудия'
                      : language === 'tj' ? 'Таърихи Гурзи судӣ' : language === 'en' ? 'History of the Judicial Gavel' : 'История судейского молота'}
                  </h3>
                </div>
                <button
                  type="button"
                  onClick={() => setStoryModalOpen(false)}
                  className="tap-target flex min-h-[44px] min-w-[44px] items-center justify-center p-2 surface surface-chip text-theme-textMuted hover:text-theme-text"
                >
                  <X size={18} />
                </button>
              </div>

              <div className="flex-1 overflow-y-auto py-4 space-y-3 text-center text-xs sm:text-sm text-theme-textSec leading-relaxed">
                {activeStage === 'themis' && (
                  <>
                    <div className="p-4 surface surface-card space-y-2">
                      <h4 className="font-bold text-theme-text text-sm">1. Происхождение и развитие образа</h4>
                      <p>
                        Фемида (Темис) — древнегреческая богиня права и законного порядка. В античной традиции она олицетворяет не карательную силу, а божественный порядок, мудрость и беспристрастный суд.
                      </p>
                    </div>
                    <div className="p-4 surface surface-card space-y-2">
                      <h4 className="font-bold text-theme-text text-sm">2. Значение повязки, весов и меча</h4>
                      <p>
                        <strong>Повязка на глазах</strong> появилась в XVI веке как символ беспристрастия — судья не должен взирать на богатство, статус или влияние сторон. <strong>Весы</strong> в правой руке символизируют точное взвешивание доказательств. <strong>Меч</strong> олицетворяет силу закона и неотвратимость защиты прав человека.
                      </p>
                    </div>
                    <div className="p-4 surface surface-card space-y-2">
                      <h4 className="font-bold text-theme-text text-sm">3. Цифровая трансформация</h4>
                      <p>
                        В современной судебной системе Республики Таджикистан принципы Фемиды реализуются через объективное автоматическое распределение дел между судьями без человеческого фактора.
                      </p>
                    </div>
                  </>
                )}

                {activeStage === 'scales' && (
                  <>
                    <div className="p-4 surface surface-card space-y-2">
                      <h4 className="font-bold text-theme-text text-sm">1. Древнейший символ равновесия</h4>
                      <p>
                        Весы как символ правосудия восходят к Древнему Египту (суд Осириса) и символизируют баланс между добром и злом, виной и невиновностью, правами и обязанностями.
                      </p>
                    </div>
                    <div className="p-4 surface surface-card space-y-2">
                      <h4 className="font-bold text-theme-text text-sm">2. Состязательность и равенство сторон</h4>
                      <p>
                        В судопроизводстве две чаши весов символизируют сторону истца и сторону ответчика (обвинения и защиты). Суд взвешивает юридическую силу доводов с абсолютной математической точностью.
                      </p>
                    </div>
                  </>
                )}

                {activeStage === 'hammer' && (
                  <>
                    <div className="p-4 surface surface-card space-y-2">
                      <h4 className="font-bold text-theme-text text-sm">1. Традиция и власть судебного вердикта</h4>
                      <p>
                        Судейский молот (гавел) происходит из старинных традиций средневековых судов и собраний. Удар молота символизирует тишину в зале суда, переход от прений сторон к вынесению решения и вступление акта в законную силу.
                      </p>
                    </div>
                    <div className="p-4 surface surface-card space-y-2">
                      <h4 className="font-bold text-theme-text text-sm">2. Цифровая фиксация решения</h4>
                      <p>
                        В платформе «Электронный суд» момент вынесения решения заверяется судейской усиленной квалифицированной ЭЦП с криптографической временной меткой (TSA).
                      </p>
                    </div>
                  </>
                )}
              </div>

              <div className="pt-4 border-t border-theme-border flex justify-center">
                <button
                  type="button"
                  onClick={() => setStoryModalOpen(false)}
                  className="btn-primary text-xs"
                >
                  {language === 'tj' ? 'Фаҳмо' : language === 'en' ? 'Understood' : 'Закрыть'}
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </section>
  );
};
