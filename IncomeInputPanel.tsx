import React from 'react';
import { RotateCcw, ShieldCheck, HelpCircle } from 'lucide-react';
import { InputMode, SimulatorInput, formatYen } from './taxCalculator';

interface IncomeInputPanelProps {
  input: SimulatorInput;
  projectedMonthly: number;
  onChange: (updater: (prev: SimulatorInput) => SimulatorInput) => void;
  onReset: () => void;
}

export const IncomeInputPanel: React.FC<IncomeInputPanelProps> = ({
  input,
  projectedMonthly,
  onChange,
  onReset,
}) => {
  const handleModeChange = (mode: InputMode) => {
    onChange((prev) => ({
      ...prev,
      inputMode: mode,
      works20HoursOrMore:
        mode === 'hourly' ? prev.weeklyHours >= 20 : prev.works20HoursOrMore,
    }));
  };

  const handleNumberChange = (
    field: keyof SimulatorInput,
    raw: string,
    min: number,
    max: number
  ) => {
    const cleaned = raw.replace(/[^0-9.]/g, '');
    const parsed = cleaned === '' ? 0 : Number(cleaned);
    if (Number.isNaN(parsed)) return;
    const clamped = Math.min(max, Math.max(min, parsed));
    onChange((prev) => {
      const next = { ...prev, [field]: clamped };
      if (field === 'weeklyHours') {
        next.works20HoursOrMore = clamped >= 20;
      }
      return next;
    });
  };

  const conditionItems: {
    key: 'isStudent' | 'isLargeCompany' | 'works20HoursOrMore' | 'isSpouseDependent';
    title: string;
    hint: string;
  }[] = [
    {
      key: 'isStudent',
      title: '学生である（大学・専門など）',
      hint: '昼間学生は原則106万円の壁の対象外。勤労学生控除で130万円まで所得税0円になります。',
    },
    {
      key: 'isLargeCompany',
      title: '従業員51人以上の企業で勤務',
      hint: '2024年10月より適用拡大。51人以上の職場では「106万円の壁」が適用されやすくなります。',
    },
    {
      key: 'works20HoursOrMore',
      title: '週20時間以上勤務している',
      hint: '所定労働時間が週20時間以上・月額8.8万円以上だと勤務先の社会保険加入対象になります。',
    },
    {
      key: 'isSpouseDependent',
      title: '配偶者の扶養に入っている',
      hint: '配偶者控除（103万）や配偶者特別控除（150万満額・201万段階終了）の判定に使います。',
    },
  ];

  return (
    <section
      id="input-form"
      aria-label="収入と勤務条件の入力"
      className="scroll-mt-20 bg-white border border-slate-200 rounded-2xl p-5 sm:p-6 shadow-xs"
    >
      <div className="flex items-center justify-between gap-4 pb-4 border-b border-slate-100">
        <div>
          <h2 className="text-lg font-bold text-slate-900">1. 収入と勤務条件を入力</h2>
          <p className="text-xs text-slate-500 mt-0.5">
            スライダーでも直接入力でもすぐ試算できます
          </p>
        </div>
        <button
          type="button"
          onClick={onReset}
          className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium text-slate-600 hover:text-slate-900 bg-slate-100 hover:bg-slate-200/70 rounded-lg transition-colors whitespace-nowrap shrink-0 min-h-[40px]"
          title="入力内容を初期値に戻す"
        >
          <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
          <span>リセット</span>
        </button>
      </div>

      {/* Mode Switcher */}
      <div className="mt-5">
        <span className="block text-xs font-semibold text-slate-600 mb-2">
          入力方法の切り替え
        </span>
        <div
          role="tablist"
          aria-label="収入入力モード"
          className="grid grid-cols-2 gap-1 p-1 bg-slate-100 rounded-xl"
        >
          <button
            type="button"
            role="tab"
            aria-selected={input.inputMode === 'monthly'}
            onClick={() => handleModeChange('monthly')}
            className={`min-h-[42px] px-3 py-2 text-xs sm:text-sm font-semibold rounded-lg transition-all whitespace-nowrap ${
              input.inputMode === 'monthly'
                ? 'bg-slate-900 text-white shadow-xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            月収から入力
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={input.inputMode === 'hourly'}
            onClick={() => handleModeChange('hourly')}
            className={`min-h-[42px] px-3 py-2 text-xs sm:text-sm font-semibold rounded-lg transition-all whitespace-nowrap ${
              input.inputMode === 'hourly'
                ? 'bg-slate-900 text-white shadow-xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            時給×時間で自動計算
          </button>
        </div>
      </div>

      {/* Income Inputs */}
      <div className="mt-6 space-y-5">
        {input.inputMode === 'monthly' ? (
          <div>
            <div className="flex items-baseline justify-between gap-2 mb-2">
              <label
                htmlFor="monthly-income-input"
                className="text-sm font-semibold text-slate-800"
              >
                現在の月収（額面）
              </label>
              <div className="flex items-center gap-1.5">
                <input
                  id="monthly-income-input"
                  type="number"
                  min={0}
                  max={250000}
                  step={1000}
                  value={input.monthlyIncome}
                  onChange={(e) =>
                    handleNumberChange('monthlyIncome', e.target.value, 0, 250000)
                  }
                  className="w-28 px-3 py-1.5 text-right font-num text-base font-semibold text-slate-900 bg-slate-50 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-600 focus:border-emerald-600"
                />
                <span className="text-sm font-medium text-slate-600">円/月</span>
              </div>
            </div>
            <input
              type="range"
              aria-label="現在の月収スライダー"
              min={0}
              max={220000}
              step={1000}
              value={Math.min(220000, input.monthlyIncome)}
              onChange={(e) =>
                handleNumberChange('monthlyIncome', e.target.value, 0, 250000)
              }
              className="sim-slider w-full cursor-pointer"
            />
            <div className="flex justify-between text-[11px] font-num text-slate-400 mt-1">
              <span>0円</span>
              <span>8.8万円</span>
              <span>13万円</span>
              <span>22万円</span>
            </div>

            {/* 残り時間換算用の時給 */}
            <div className="mt-4 pt-4 border-t border-slate-100">
              <div className="flex items-center justify-between gap-2 mb-1.5">
                <label
                  htmlFor="hourly-ref-input"
                  className="text-xs font-semibold text-slate-700 flex items-center gap-1"
                >
                  <span>あなたの時給（残り時間・シフト換算用）</span>
                  <span title="「壁まであと何時間働けるか」を計算するために使います">
                    <HelpCircle className="w-3.5 h-3.5 text-slate-400" aria-hidden="true" />
                  </span>
                </label>
                <div className="flex items-center gap-1.5">
                  <input
                    id="hourly-ref-input"
                    type="number"
                    min={800}
                    max={5000}
                    step={10}
                    value={input.hourlyWage}
                    onChange={(e) =>
                      handleNumberChange('hourlyWage', e.target.value, 500, 10000)
                    }
                    className="w-24 px-2.5 py-1 text-right font-num text-sm font-semibold text-slate-900 bg-slate-50 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-600"
                  />
                  <span className="text-xs text-slate-600">円</span>
                </div>
              </div>
            </div>
          </div>
        ) : (
          <div className="space-y-5">
            {/* 時給 */}
            <div>
              <div className="flex items-baseline justify-between gap-2 mb-2">
                <label
                  htmlFor="hourly-wage-input"
                  className="text-sm font-semibold text-slate-800"
                >
                  時給
                </label>
                <div className="flex items-center gap-1.5">
                  <input
                    id="hourly-wage-input"
                    type="number"
                    min={800}
                    max={5000}
                    step={10}
                    value={input.hourlyWage}
                    onChange={(e) =>
                      handleNumberChange('hourlyWage', e.target.value, 500, 10000)
                    }
                    className="w-24 px-3 py-1.5 text-right font-num text-base font-semibold text-slate-900 bg-slate-50 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-600"
                  />
                  <span className="text-sm font-medium text-slate-600">円</span>
                </div>
              </div>
              <input
                type="range"
                aria-label="時給スライダー"
                min={900}
                max={2500}
                step={10}
                value={Math.min(2500, Math.max(900, input.hourlyWage))}
                onChange={(e) =>
                  handleNumberChange('hourlyWage', e.target.value, 500, 10000)
                }
                className="sim-slider w-full cursor-pointer"
              />
              <div className="flex justify-between text-[11px] font-num text-slate-400 mt-1">
                <span>900円</span>
                <span>1,200円</span>
                <span>1,800円</span>
                <span>2,500円</span>
              </div>
            </div>

            {/* 週の労働時間 */}
            <div>
              <div className="flex items-baseline justify-between gap-2 mb-2">
                <label
                  htmlFor="weekly-hours-input"
                  className="text-sm font-semibold text-slate-800"
                >
                  週の労働時間
                </label>
                <div className="flex items-center gap-1.5">
                  <input
                    id="weekly-hours-input"
                    type="number"
                    min={0}
                    max={45}
                    step={0.5}
                    value={input.weeklyHours}
                    onChange={(e) =>
                      handleNumberChange('weeklyHours', e.target.value, 0, 60)
                    }
                    className="w-24 px-3 py-1.5 text-right font-num text-base font-semibold text-slate-900 bg-slate-50 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-600"
                  />
                  <span className="text-sm font-medium text-slate-600">時間/週</span>
                </div>
              </div>
              <input
                type="range"
                aria-label="週の労働時間スライダー"
                min={0}
                max={40}
                step={1}
                value={Math.min(40, input.weeklyHours)}
                onChange={(e) =>
                  handleNumberChange('weeklyHours', e.target.value, 0, 60)
                }
                className="sim-slider w-full cursor-pointer"
              />
              <div className="flex justify-between text-[11px] font-num text-slate-400 mt-1">
                <span>0h</span>
                <span>15h</span>
                <span className="text-emerald-700 font-semibold">20h(社保境目)</span>
                <span>40h</span>
              </div>
            </div>

            {/* 月の勤務週数 */}
            <div>
              <div className="flex items-baseline justify-between gap-2 mb-2">
                <label
                  htmlFor="weeks-per-month-input"
                  className="text-sm font-semibold text-slate-800"
                >
                  1ヶ月の勤務週数
                </label>
                <div className="flex items-center gap-1.5">
                  <input
                    id="weeks-per-month-input"
                    type="number"
                    min={1}
                    max={5}
                    step={0.01}
                    value={input.weeksPerMonth}
                    onChange={(e) =>
                      handleNumberChange('weeksPerMonth', e.target.value, 1, 5)
                    }
                    className="w-24 px-3 py-1.5 text-right font-num text-base font-semibold text-slate-900 bg-slate-50 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-600"
                  />
                  <span className="text-sm font-medium text-slate-600">週/月</span>
                </div>
              </div>
              <div className="flex gap-2">
                {[
                  { label: '4週 (28日)', value: 4 },
                  { label: '4.33週 (年間平均)', value: 4.33 },
                  { label: '4.5週', value: 4.5 },
                ].map((preset) => (
                  <button
                    key={preset.value}
                    type="button"
                    onClick={() =>
                      onChange((prev) => ({ ...prev, weeksPerMonth: preset.value }))
                    }
                    className={`flex-1 min-h-[38px] px-2 py-1.5 text-xs font-medium rounded-lg border transition-colors whitespace-nowrap ${
                      Math.abs(input.weeksPerMonth - preset.value) < 0.02
                        ? 'bg-emerald-50 border-emerald-600 text-emerald-800 font-semibold'
                        : 'bg-white border-slate-200 text-slate-600 hover:bg-slate-50'
                    }`}
                  >
                    {preset.label}
                  </button>
                ))}
              </div>
              <div className="mt-3 px-3.5 py-2.5 bg-slate-50 rounded-xl flex items-center justify-between text-xs">
                <span className="text-slate-600">自動計算された月収目安</span>
                <span className="font-num text-sm font-bold text-slate-900">
                  {formatYen(projectedMonthly)}/月
                </span>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Employment Conditions */}
      <div className="mt-7 pt-6 border-t border-slate-100">
        <h3 className="text-sm font-bold text-slate-900 mb-3">
          雇用形態・扶養の条件チェック
        </h3>
        <div className="divide-y divide-slate-100">
          {conditionItems.map((item) => {
            const checked = input[item.key];
            return (
              <label
                key={item.key}
                className="flex items-start gap-3 py-3 cursor-pointer group min-h-[44px]"
              >
                <input
                  type="checkbox"
                  checked={checked}
                  onChange={(e) =>
                    onChange((prev) => ({ ...prev, [item.key]: e.target.checked }))
                  }
                  className="mt-0.5 w-5 h-5 rounded border-slate-300 text-emerald-600 focus:ring-emerald-600 cursor-pointer shrink-0"
                />
                <span className="flex-1">
                  <span className="block text-sm font-semibold text-slate-800 group-hover:text-slate-950">
                    {item.title}
                  </span>
                  <span className="block text-xs text-slate-500 mt-0.5 leading-relaxed">
                    {item.hint}
                  </span>
                </span>
              </label>
            );
          })}
        </div>
      </div>

      {/* Privacy & LocalStorage note */}
      <div className="mt-5 pt-4 border-t border-slate-100 flex items-start gap-2.5 text-xs text-slate-500">
        <ShieldCheck className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" aria-hidden="true" />
        <p className="leading-relaxed">
          入力内容はブラウザ（LocalStorage）に自動保存され、次回も続きから確認できます。個人情報がサーバーへ送信されることはありません。
        </p>
      </div>
    </section>
  );
};
