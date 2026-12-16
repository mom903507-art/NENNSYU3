import React from 'react';
import { CalendarClock, TrendingUp, AlertCircle } from 'lucide-react';
import {
  ShiftAdvice,
  SimulatorInput,
  WallAmount,
  formatManYen,
  formatYen,
} from './taxCalculator';

interface ShiftAdvisorProps {
  input: SimulatorInput;
  advice: ShiftAdvice;
  projectedMonthly: number;
  onChange: (updater: (prev: SimulatorInput) => SimulatorInput) => void;
}

export const ShiftAdvisor: React.FC<ShiftAdvisorProps> = ({
  input,
  advice,
  projectedMonthly,
  onChange,
}) => {
  const wallOptions: { value: WallAmount; label: string }[] = [
    { value: 1030000, label: '103万円の壁' },
    { value: 1060000, label: '106万円の壁' },
    { value: 1300000, label: '130万円の壁' },
    { value: 1500000, label: '150万円の壁' },
  ];

  const elapsedMonths = 12 - advice.remainingMonths;

  return (
    <section
      id="shift-advisor"
      aria-label="年末までのシフト上限逆算アドバイス"
      className="scroll-mt-20 bg-white border border-slate-200 rounded-2xl p-5 sm:p-7"
    >
      <div className="flex items-start gap-3 pb-4 border-b border-slate-100">
        <div className="w-10 h-10 rounded-xl bg-emerald-50 text-emerald-700 flex items-center justify-center shrink-0">
          <CalendarClock className="w-5 h-5" aria-hidden="true" />
        </div>
        <div>
          <h2 className="text-lg font-bold text-slate-900">
            4. 「あと月いくらシフトを増やせるか」逆算アドバイス
          </h2>
          <p className="text-xs sm:text-sm text-slate-500 mt-0.5">
            年末（12月）までの残り月数と目標の壁を選ぶと、残りの期間で毎月働ける上限がわかります。
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 mt-6 items-start">
        {/* Controls (Left 6 cols) */}
        <div className="lg:col-span-6 space-y-5">
          {/* 目標の壁を選択 */}
          <div>
            <span className="block text-xs font-semibold text-slate-700 mb-2">
              超えたくない目標の壁
            </span>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
              {wallOptions.map((opt) => (
                <button
                  key={opt.value}
                  type="button"
                  onClick={() =>
                    onChange((prev) => ({ ...prev, targetWall: opt.value }))
                  }
                  className={`min-h-[42px] px-2.5 py-2 text-xs font-semibold rounded-xl border transition-colors whitespace-nowrap ${
                    input.targetWall === opt.value
                      ? 'bg-slate-900 text-white border-slate-900'
                      : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50'
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          </div>

          {/* 年末までの残り月数 */}
          <div>
            <div className="flex items-baseline justify-between gap-2 mb-2">
              <label
                htmlFor="remaining-months-select"
                className="text-xs font-semibold text-slate-700"
              >
                今月から年末（12月）までの残り月数
              </label>
              <span className="font-num text-sm font-bold text-emerald-700">
                残り {advice.remainingMonths} ヶ月
              </span>
            </div>
            <input
              id="remaining-months-select"
              type="range"
              min={1}
              max={12}
              step={1}
              value={input.remainingMonths}
              onChange={(e) =>
                onChange((prev) => ({
                  ...prev,
                  remainingMonths: Number(e.target.value),
                }))
              }
              className="sim-slider w-full cursor-pointer"
            />
            <div className="flex justify-between text-[11px] font-num text-slate-400 mt-1">
              <span>1ヶ月 (12月のみ)</span>
              <span>6ヶ月</span>
              <span>12ヶ月 (1月から)</span>
            </div>
          </div>

          {/* 今年のこれまでの収入設定 */}
          <div className="pt-4 border-t border-slate-100">
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-semibold text-slate-700">
                今年1月〜これまでの累計収入（{elapsedMonths}ヶ月分）
              </span>
              <button
                type="button"
                onClick={() =>
                  onChange((prev) => ({
                    ...prev,
                    useCustomEarnedSoFar: !prev.useCustomEarnedSoFar,
                    customEarnedSoFar: !prev.useCustomEarnedSoFar
                      ? projectedMonthly * elapsedMonths
                      : prev.customEarnedSoFar,
                  }))
                }
                className="text-xs font-semibold text-emerald-700 hover:text-emerald-800 underline whitespace-nowrap"
              >
                {input.useCustomEarnedSoFar
                  ? '現在の月収から自動試算に戻す'
                  : '実際の累計額を手入力する'}
              </button>
            </div>

            {input.useCustomEarnedSoFar ? (
              <div className="mt-2.5 flex items-center gap-2">
                <input
                  type="number"
                  aria-label="今年これまでの累計収入"
                  min={0}
                  max={3000000}
                  step={1000}
                  value={input.customEarnedSoFar}
                  onChange={(e) => {
                    const val = Math.max(0, Number(e.target.value) || 0);
                    onChange((prev) => ({ ...prev, customEarnedSoFar: val }));
                  }}
                  className="w-40 px-3 py-2 text-right font-num text-sm font-semibold text-slate-900 bg-slate-50 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-600"
                />
                <span className="text-xs text-slate-600">円（累計済み）</span>
              </div>
            ) : (
              <p className="mt-1.5 text-xs text-slate-500">
                現在の月収（{formatYen(projectedMonthly)}）× {elapsedMonths}ヶ月 ＝{' '}
                <span className="font-num font-semibold text-slate-800">
                  {formatYen(advice.earnedSoFar)}
                </span>{' '}
                で自動試算中
              </p>
            )}
          </div>
        </div>

        {/* Result Box (Right 6 cols) */}
        <div className="lg:col-span-6 bg-slate-50 border border-slate-200 rounded-2xl p-5 sm:p-6">
          <p className="text-xs font-semibold text-slate-600">
            {formatManYen(advice.targetWall)}を超えないための残り{advice.remainingMonths}
            ヶ月間の上限目安
          </p>

          {advice.isAlreadyOverTarget ? (
            <div className="mt-4 flex items-start gap-3 text-rose-800">
              <AlertCircle className="w-5 h-5 text-rose-600 shrink-0 mt-0.5" aria-hidden="true" />
              <div className="text-sm leading-relaxed">
                <p className="font-bold">すでに目標の壁に到達しています</p>
                <p className="text-xs text-rose-700 mt-1">
                  これまでの累計収入（{formatYen(advice.earnedSoFar)}）だけで{' '}
                  {formatManYen(advice.targetWall)}を超えています。目標の壁を130万円や150万円に変更して手取りを比較してみてください。
                </p>
              </div>
            </div>
          ) : (
            <>
              <div className="mt-3 grid grid-cols-2 gap-4 pb-4 border-b border-slate-200/80">
                <div>
                  <span className="text-xs text-slate-500">1ヶ月あたりの上限金額</span>
                  <p className="font-num text-2xl sm:text-3xl font-bold text-slate-900 mt-1">
                    {formatYen(advice.maxMonthlyIncome)}
                  </p>
                </div>
                <div>
                  <span className="text-xs text-slate-500">1ヶ月あたりの上限時間</span>
                  <p className="font-num text-2xl sm:text-3xl font-bold text-emerald-700 mt-1">
                    約 {advice.maxMonthlyHours.toLocaleString('ja-JP')} 時間
                  </p>
                </div>
              </div>

              {/* Delta vs current monthly pace */}
              <div className="mt-4 flex items-start gap-2.5">
                <TrendingUp
                  className={`w-5 h-5 shrink-0 mt-0.5 ${
                    advice.monthlyDeltaYen >= 0 ? 'text-emerald-600' : 'text-amber-600'
                  }`}
                  aria-hidden="true"
                />
                <div className="text-xs sm:text-sm leading-relaxed text-slate-700">
                  {advice.monthlyDeltaYen >= 0 ? (
                    <p>
                      現在のペース（月{formatYen(projectedMonthly)}）から、あと毎月{' '}
                      <span className="font-num font-bold text-emerald-700">
                        +{formatYen(advice.monthlyDeltaYen)}（約 +{advice.monthlyDeltaHours}時間）
                      </span>{' '}
                      までシフトを増やせます。
                    </p>
                  ) : (
                    <p>
                      現在のペースだと壁を超えるため、残り期間は毎月{' '}
                      <span className="font-num font-bold text-amber-700">
                        {formatYen(Math.abs(advice.monthlyDeltaYen))}（約{' '}
                        {Math.abs(advice.monthlyDeltaHours)}時間）
                      </span>{' '}
                      シフトを抑える必要があります。
                    </p>
                  )}
                  <p className="text-[11px] text-slate-500 mt-1.5 font-num">
                    今年の残り枠：{formatYen(advice.remainingBudget)} ÷ {advice.remainingMonths}ヶ月
                  </p>
                </div>
              </div>
            </>
          )}
        </div>
      </div>
    </section>
  );
};
