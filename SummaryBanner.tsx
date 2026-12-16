import React from 'react';
import { AlertTriangle, CheckCircle2, Info, Copy, Check } from 'lucide-react';
import {
  IncomeBreakdown,
  WorkLossAnalysis,
  formatYen,
  formatManYen,
} from './taxCalculator';

interface SummaryBannerProps {
  projectedMonthly: number;
  breakdown: IncomeBreakdown;
  workLoss: WorkLossAnalysis;
  copied: boolean;
  onCopyShare: () => void;
}

export const SummaryBanner: React.FC<SummaryBannerProps> = ({
  projectedMonthly,
  breakdown,
  workLoss,
  copied,
  onCopyShare,
}) => {
  const { annualIncome, netIncome, socialInsurance, incomeTax, residentTax } = breakdown;

  return (
    <section
      aria-label="試算結果サマリー"
      className="bg-slate-900 text-white rounded-2xl p-5 sm:p-7 shadow-sm"
    >
      {/* Top header & Share button */}
      <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-slate-800">
        <div className="text-xs text-slate-300 flex items-center gap-2">
          <span>見込み月収 {formatYen(projectedMonthly)}</span>
          <span aria-hidden="true">·</span>
          <span>12ヶ月換算</span>
        </div>
        <button
          type="button"
          onClick={onCopyShare}
          className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white transition-colors whitespace-nowrap shrink-0 min-h-[40px]"
        >
          {copied ? (
            <>
              <Check className="w-3.5 h-3.5" aria-hidden="true" />
              <span>コピーしました</span>
            </>
          ) : (
            <>
              <Copy className="w-3.5 h-3.5" aria-hidden="true" />
              <span>結果をコピーしてシェア</span>
            </>
          )}
        </button>
      </div>

      {/* Primary KPI numbers */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 py-5">
        <div>
          <p className="text-xs font-medium text-slate-300 tracking-wide">
            今年の年収見込み（額面）
          </p>
          <p className="font-num text-3xl sm:text-4xl font-bold tracking-tight text-white mt-1.5">
            {formatYen(annualIncome)}
          </p>
          <p className="text-xs text-slate-400 mt-1">
            （約 <span className="font-num text-slate-200">{formatManYen(annualIncome)}</span>）
          </p>
        </div>

        <div className="sm:border-l sm:border-slate-800 sm:pl-6">
          <p className="text-xs font-medium text-emerald-300 tracking-wide">
            実質の手取り見込み（年間）
          </p>
          <p className="font-num text-3xl sm:text-4xl font-bold tracking-tight text-emerald-400 mt-1.5">
            {formatYen(netIncome)}
          </p>
          <p className="text-xs text-slate-300 mt-1 font-num">
            月平均 約 {formatYen(Math.round(netIncome / 12))}
          </p>
        </div>
      </div>

      {/* Deduction Breakdown Row */}
      <div className="grid grid-cols-3 gap-3 py-3.5 px-4 bg-slate-800/70 rounded-xl text-xs">
        <div>
          <span className="block text-slate-400">社会保険料</span>
          <span className="block font-num text-sm font-semibold text-white mt-0.5">
            -{formatYen(socialInsurance)}
          </span>
        </div>
        <div>
          <span className="block text-slate-400">所得税</span>
          <span className="block font-num text-sm font-semibold text-white mt-0.5">
            -{formatYen(incomeTax)}
          </span>
        </div>
        <div>
          <span className="block text-slate-400">住民税</span>
          <span className="block font-num text-sm font-semibold text-white mt-0.5">
            -{formatYen(residentTax)}
          </span>
        </div>
      </div>

      {/* Work-Loss Zone Warning Badge / Status */}
      <div className="mt-5">
        {workLoss.inWorkLossZone ? (
          <div
            role="alert"
            className="flex items-start gap-3 p-4 rounded-xl bg-rose-950/80 border border-rose-500/60 text-rose-50"
          >
            <AlertTriangle
              className="w-5 h-5 text-rose-400 shrink-0 mt-0.5"
              aria-hidden="true"
            />
            <div className="text-xs sm:text-sm leading-relaxed">
              <p className="font-bold text-rose-200">
                警告：現在「働き損ゾーン」に入っています
              </p>
              <p className="mt-1 text-rose-100/90">
                {formatManYen(workLoss.activeSocialWall)}の壁を超えて社会保険料の負担が発生しているため、壁の直前（手取り約
                <span className="font-num font-semibold">
                  {formatYen(workLoss.peakNetBeforeWall)}
                </span>
                ）と比べて手取りが{' '}
                <span className="font-num font-bold text-rose-300">
                  約{formatYen(Math.abs(workLoss.netDifferenceFromPeak))}減少
                </span>
                しています。
              </p>
              <p className="mt-1.5 text-xs text-rose-200/90">
                ※壁の手前に抑えるか、年収{' '}
                <span className="font-num font-bold underline">
                  {formatManYen(workLoss.recoveryIncome)}以上
                </span>
                までしっかり稼ぐと手取りが回復します。
              </p>
            </div>
          </div>
        ) : workLoss.isApproachingWall ? (
          <div className="flex items-start gap-3 p-4 rounded-xl bg-amber-950/70 border border-amber-500/50 text-amber-50">
            <Info
              className="w-5 h-5 text-amber-400 shrink-0 mt-0.5"
              aria-hidden="true"
            />
            <div className="text-xs sm:text-sm leading-relaxed">
              <p className="font-bold text-amber-200">
                注意：{formatManYen(workLoss.activeSocialWall)}の壁が目前です
              </p>
              <p className="mt-1 text-amber-100/90">
                あと少し収入が増えると社会保険料が発生し、手取りが逆転する「働き損ゾーン」に入ります。シフト調整をおすすめします。
              </p>
            </div>
          </div>
        ) : (
          <div className="flex items-start gap-3 p-3.5 rounded-xl bg-emerald-950/60 border border-emerald-500/40 text-emerald-50">
            <CheckCircle2
              className="w-5 h-5 text-emerald-400 shrink-0 mt-0.5"
              aria-hidden="true"
            />
            <div className="text-xs sm:text-sm leading-relaxed">
              <p className="font-bold text-emerald-200">
                手取り逆転なし（働き損ゾーン外）
              </p>
              <p className="mt-0.5 text-emerald-100/85 text-xs">
                {annualIncome >= workLoss.activeSocialWall
                  ? `壁を超えた分の社会保険料を差し引いても、壁手前以上の手取り（+${formatYen(
                      workLoss.netDifferenceFromPeak
                    )}）を確保できています。`
                  : `社会保険の壁（${formatManYen(
                      workLoss.activeSocialWall
                    )}）の手前に収まっているため、働いた分だけ着実に手取りが増える状態です。`}
              </p>
            </div>
          </div>
        )}
      </div>
    </section>
  );
};
