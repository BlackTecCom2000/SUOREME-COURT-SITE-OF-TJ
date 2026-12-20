import { useCallback, useEffect, useId, useState } from 'react';
import { Calculator, RotateCcw } from 'lucide-react';
import { DutyCalculationEngine, DutyRule, DutyExemption, CalculationResult } from './DutyCalculationEngine';

interface Category {
  id: number;
  name_ru: string;
  name_tj: string;
  name_en: string;
  requires_amount: number;
}

export function StateDutyCalculator({ language }: { language: 'ru' | 'tj' | 'en' }) {
  const [categories, setCategories] = useState<Category[]>([]);
  const [rules, setRules] = useState<DutyRule[]>([]);
  const [exemptions, setExemptions] = useState<DutyExemption[]>([]);
  const [loading, setLoading] = useState(true);
  const [configError, setConfigError] = useState(false);

  const [selectedCategory, setSelectedCategory] = useState<number | null>(null);
  const [amount, setAmount] = useState<number | ''>('');
  const [selectedExemption, setSelectedExemption] = useState<number | null>(null);

  const [result, setResult] = useState<CalculationResult | null>(null);
  const [error, setError] = useState<string | null>(null);

  const uid = useId();
  const actionId = `${uid}-action`;
  const amountId = `${uid}-amount`;
  const exemptionId = `${uid}-exemption`;

  const loadConfig = useCallback(() => {
    setLoading(true);
    setConfigError(false);
    fetch('/api/duty/config')
      .then((r) => {
        if (!r.ok) throw new Error(String(r.status));
        return r.json();
      })
      .then((data) => {
        setCategories(data.categories || []);
        setRules(data.rules || []);
        setExemptions(data.exemptions || []);
      })
      .catch(() => setConfigError(true))
      .finally(() => setLoading(false));
  }, []);

  useEffect(() => {
    loadConfig();
  }, [loadConfig]);

  const t = {
    title: { ru: 'Государственная пошлина', tj: 'Боҷи давлатӣ', en: 'State Duty' },
    selectAction: { ru: 'Выберите вид обращения', tj: 'Намуди муроҷиатро интихоб кунед', en: 'Select action type' },
    amountLabel: { ru: 'Цена иска (сомонӣ)', tj: 'Арзиши даъво (сомонӣ)', en: 'Claim amount (TJS)' },
    exemptionLabel: { ru: 'Льготы и освобождения', tj: 'Имтиёзҳо ва озодкунӣ', en: 'Exemptions' },
    calculate: { ru: 'Рассчитать', tj: 'Ҳисоб кардан', en: 'Calculate' },
    reset: { ru: 'Сбросить', tj: 'Тоза кардан', en: 'Reset' },
    resultTitle: { ru: 'ИТОГОВАЯ СУММА', tj: 'МАБЛАҒИ НИҲОӢ', en: 'TOTAL AMOUNT' },
    formulaTitle: { ru: 'Детали расчёта', tj: 'Тафсилоти ҳисоб', en: 'Calculation details' },
    legalBasisTitle: { ru: 'Правовое основание', tj: 'Асоси ҳуқуқӣ', en: 'Legal basis' },
    actionRow: { ru: 'Вид обращения', tj: 'Намуди муроҷиат', en: 'Action type' },
    exemptionRow: { ru: 'Льгота', tj: 'Имтиёз', en: 'Exemption' },
    quickAmounts: { ru: 'Быстрые суммы, сомони', tj: 'Маблағҳои зуд, сомонӣ', en: 'Quick amounts, TJS' },
    loading: { ru: 'Загрузка ставок…', tj: 'Боргирии тарифҳо…', en: 'Loading rates…' },
    loadError: { ru: 'Не удалось загрузить ставки. Проверьте соединение.', tj: 'Боргирии тарифҳо ноком шуд. Пайвастагиро санҷед.', en: 'Failed to load rates. Check your connection.' },
    retry: { ru: 'Повторить', tj: 'Такрор кардан', en: 'Retry' },
    amountRequired: { ru: 'Укажите цену иска — от неё зависит размер пошлины.', tj: 'Арзиши даъворо нишон диҳед — андозаи боҷ аз он вобаста аст.', en: 'Enter the claim amount — the duty depends on it.' },
    progressiveNote: { ru: 'Этот вид обращения рассчитывается по прогрессивной шкале. Уточните размер в канцелярии суда.', tj: 'Ин намуди муроҷиат бо шкалаи прогрессивӣ ҳисоб карда мешавад. Андозаро дар котиботи суд аниқ кунед.', en: 'This action type uses a progressive scale. Please confirm the amount with the court registry.' },
    noData: { ru: 'Недостаточно данных для расчёта', tj: 'Маълумот барои ҳисоб кофӣ нест', en: 'Insufficient data for calculation' },
    disclaimer: {
      ru: 'Расчёт носит информационный характер. Окончательный размер государственной пошлины определяется в соответствии с действующим законодательством.',
      tj: 'Ҳисоб хусусияти иттилоотӣ дорад. Андозаи ниҳоии боҷи давлатӣ тибқи қонунгузории амалкунанда муайян карда мешавад.',
      en: 'This calculation is for informational purposes. The final amount is determined in accordance with applicable legislation.'
    }
  };

  const activeCategory = categories.find((c) => c.id === selectedCategory);
  const activeRule = rules.find((r) => r.category_id === selectedCategory);
  const activeExemption = exemptions.find((e) => e.id === selectedExemption);

  const fmt = (n: number) =>
    n.toLocaleString(language === 'tj' ? 'tj-TJ' : language === 'en' ? 'en-US' : 'ru-RU', {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    });

  const handleCalculate = () => {
    setError(null);
    setResult(null);

    if (!activeCategory || !activeRule) {
      setError(t.noData[language]);
      return;
    }

    try {
      const res = DutyCalculationEngine.calculate({
        rule: activeRule,
        amount: amount === '' ? undefined : Number(amount),
        exemption: activeExemption,
      });
      setResult(res);
    } catch (e) {
      const message = e instanceof Error ? e.message : '';
      if (message.includes('Недостаточно')) setError(t.amountRequired[language]);
      else if (message.includes('Неизвестный')) setError(t.progressiveNote[language]);
      else setError(message || t.noData[language]);
    }
  };

  const handleReset = () => {
    setSelectedCategory(null);
    setAmount('');
    setSelectedExemption(null);
    setResult(null);
    setError(null);
  };

  const getName = (obj: any) => obj[`name_${language}`] || obj[`title_${language}`];
  const quickSums = [10000, 50000, 100000, 250000];

  return (
    <div className="surface surface-panel p-5 font-sans text-theme-text sm:p-6">
      {/* Header */}
      <div className="flex items-center gap-3">
        <span className="grid h-11 w-11 shrink-0 place-items-center rounded-xl border border-theme-gold/30 bg-theme-gold/10 text-theme-goldText">
          <Calculator size={20} aria-hidden="true" />
        </span>
        <h2 className="font-serif text-2xl font-semibold tracking-tight text-theme-text">
          {t.title[language]}
        </h2>
      </div>

      {configError ? (
        <div role="alert" className="mt-5 flex flex-col items-start gap-3 rounded-xl border border-status-danger/40 bg-status-danger/10 p-4 sm:flex-row sm:items-center sm:justify-between">
          <p className="text-sm text-status-danger">{t.loadError[language]}</p>
          <button type="button" onClick={loadConfig} className="btn-secondary min-h-[44px] shrink-0 text-xs">
            {t.retry[language]}
          </button>
        </div>
      ) : loading ? (
        <p className="mt-5 font-mono text-xs text-theme-textMuted" aria-live="polite">
          {t.loading[language]}
        </p>
      ) : (
        <form
          className="mt-6 space-y-5"
          onSubmit={(e) => {
            e.preventDefault();
            handleCalculate();
          }}
        >
          <div>
            <label htmlFor={actionId} className="mb-2 block text-sm font-semibold text-theme-text">
              {t.selectAction[language]}
            </label>
            <select
              id={actionId}
              className="surface-input min-h-[44px] font-sans"
              value={selectedCategory || ''}
              onChange={(e) => {
                setSelectedCategory(Number(e.target.value) || null);
                setResult(null);
                setError(null);
              }}
            >
              <option value="">--</option>
              {categories.map((c) => (
                <option key={c.id} value={c.id}>{getName(c)}</option>
              ))}
            </select>
          </div>

          {activeCategory?.requires_amount === 1 && (
            <div>
              <label htmlFor={amountId} className="mb-2 block text-sm font-semibold text-theme-text">
                {t.amountLabel[language]}
              </label>
              <input
                id={amountId}
                type="number"
                inputMode="decimal"
                min="0"
                step="0.01"
                placeholder="100 000"
                className="surface-input min-h-[44px] font-mono tabular-nums"
                value={amount}
                onChange={(e) => {
                  setAmount(e.target.value === '' ? '' : Number(e.target.value));
                  setResult(null);
                }}
              />
              {typeof amount === 'number' && amount > 0 && (
                <p className="mt-1.5 font-mono text-[11px] tabular-nums text-theme-textMuted">
                  ≈ {fmt(amount)} TJS
                </p>
              )}
              <div className="mt-3">
                <p className="mb-2 font-mono text-[10px] uppercase tracking-wider text-theme-textMuted">
                  {t.quickAmounts[language]}
                </p>
                <div className="flex flex-wrap gap-2">
                  {quickSums.map((sum) => (
                    <button
                      key={sum}
                      type="button"
                      onClick={() => {
                        setAmount(sum);
                        setResult(null);
                      }}
                      aria-pressed={amount === sum}
                      className={
                        'min-h-[44px] rounded-full border px-3.5 font-mono text-xs tabular-nums transition-colors focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-theme-gold ' +
                        (amount === sum
                          ? 'border-theme-gold bg-theme-gold text-theme-onGold'
                          : 'border-theme-border text-theme-textSec hover:border-theme-gold/50 hover:text-theme-goldText')
                      }
                    >
                      {fmt(sum)}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          )}

          {exemptions.length > 0 && (
            <div>
              <label htmlFor={exemptionId} className="mb-2 block text-sm font-semibold text-theme-text">
                {t.exemptionLabel[language]}
              </label>
              <select
                id={exemptionId}
                className="surface-input min-h-[44px] font-sans"
                value={selectedExemption || ''}
                onChange={(e) => {
                  setSelectedExemption(Number(e.target.value) || null);
                  setResult(null);
                }}
              >
                <option value="">--</option>
                {exemptions.map((e) => (
                  <option key={e.id} value={e.id}>{getName(e)}</option>
                ))}
              </select>
            </div>
          )}

          <div className="flex flex-wrap items-center gap-3 pt-1">
            <button type="submit" className="btn-primary min-h-[44px] text-sm">
              {t.calculate[language]}
            </button>
            <button type="button" onClick={handleReset} className="btn-secondary min-h-[44px] text-sm">
              <RotateCcw size={14} aria-hidden="true" />
              {t.reset[language]}
            </button>
          </div>

          {error && (
            <div role="alert" className="rounded-xl border border-status-danger/40 bg-status-danger/10 p-4 text-sm text-status-danger">
              {error}
            </div>
          )}
        </form>
      )}

      {/* Result — same panel, directly under the form */}
      <div className="mt-6 border-t border-theme-border pt-5" aria-live="polite">
        <h3 className="font-mono text-xs uppercase tracking-widest text-theme-goldText">
          {t.resultTitle[language]}
        </h3>

        {result ? (
          <div className="mt-3">
            <div className="font-sans text-4xl font-bold tabular-nums text-theme-text sm:text-5xl">
              {fmt(result.amount)} <span className="text-2xl text-theme-goldText">{result.currency}</span>
            </div>

            <dl className="mt-5 divide-y divide-theme-border/60">
              <div className="flex items-baseline justify-between gap-4 py-2">
                <dt className="shrink-0 text-xs text-theme-textSec">{t.actionRow[language]}</dt>
                <dd className="min-w-0 text-right text-sm font-medium text-theme-text">{activeCategory ? getName(activeCategory) : '—'}</dd>
              </div>
              {typeof amount === 'number' && amount > 0 && (
                <div className="flex items-baseline justify-between gap-4 py-2">
                  <dt className="shrink-0 text-xs text-theme-textSec">{t.amountLabel[language]}</dt>
                  <dd className="text-sm font-medium tabular-nums text-theme-text">{fmt(amount)} TJS</dd>
                </div>
              )}
              {result.exemption && (
                <div className="flex items-baseline justify-between gap-4 py-2">
                  <dt className="shrink-0 text-xs text-theme-textSec">{t.exemptionRow[language]}</dt>
                  <dd className="min-w-0 text-right text-sm font-medium text-theme-text">{getName(result.exemption)}</dd>
                </div>
              )}
            </dl>

            <div className="mt-4">
              <h4 className="mb-1.5 text-sm font-semibold text-theme-text">{t.formulaTitle[language]}</h4>
              <pre className="surface-nest whitespace-pre-wrap rounded-xl p-3 font-mono text-sm text-theme-textSec">{result.formula}</pre>
            </div>

            <div className="mt-4">
              <h4 className="mb-1.5 text-sm font-semibold text-theme-text">{t.legalBasisTitle[language]}</h4>
              <p className="surface-nest rounded-xl p-3 text-sm leading-relaxed text-theme-textSec">
                {result.exemption ? result.exemption.legal_basis : result.rule.legal_basis}
              </p>
            </div>
          </div>
        ) : (
          <div className="surface-nest mt-3 flex min-h-[96px] items-center justify-center rounded-xl border border-theme-border p-4 text-center text-sm italic text-theme-textMuted">
            {t.selectAction[language]}
          </div>
        )}

        <p className="mt-5 border-t border-theme-border pt-4 text-xs leading-relaxed text-theme-textMuted">
          * {t.disclaimer[language]}
        </p>
      </div>
    </div>
  );
}
