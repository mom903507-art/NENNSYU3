import { useEffect, useMemo, useState } from 'react';
import { Copy, Check } from 'lucide-react';
import {
  DEFAULT_INPUT,
  SimulatorInput,
  analyzeWorkLoss,
  calculateBreakdown,
  calculateShiftAdvice,
  calculateWallStatuses,
  formatManYen,
  formatYen,
  generateChartSeries,
  getProjectedMonthlyAndAnnual,
} from './taxCalculator';
import { IncomeInputPanel } from './IncomeInputPanel';
import { SummaryBanner } from './SummaryBanner';
import { WallStatusGrid } from './WallStatusGrid';
import { TakeHomeChart } from './TakeHomeChart';
import { ShiftAdvisor } from './ShiftAdvisor';
import { GlossarySection } from './GlossarySection';

const STORAGE_KEY = 'jp_income_wall_simulator_v1';

function loadSavedInput(): SimulatorInput {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return DEFAULT_INPUT;
    const parsed = JSON.parse(raw) as Partial<SimulatorInput>;
    return {
      ...DEFAULT_INPUT,
      ...parsed,
    };
  } catch {
    return DEFAULT_INPUT;
  }
}

export default function App() {
  const [input, setInput] = useState<SimulatorInput>(() => loadSavedInput());
  const [copied, setCopied] = useState(false);

  // Auto-save to LocalStorage (never sent to any server)
  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(input));
    } catch {
      // Ignore storage quota / private mode errors
    }
  }, [input]);

  const { projectedMonthly, projectedAnnual, effectiveHourlyWage } = useMemo(
    () => getProjectedMonthlyAndAnnual(input),
    [input]
  );

  const conditions = useMemo(
    () => ({
      isStudent: input.isStudent,
      isLargeCompany: input.isLargeCompany,
      works20HoursOrMore: input.works20HoursOrMore,
      isSpouseDependent: input.isSpouseDependent,
    }),
    [
      input.isStudent,
      input.isLargeCompany,
      input.works20HoursOrMore,
      input.isSpouseDependent,
    ]
  );

  const breakdown = useMemo(
    () => calculateBreakdown(projectedAnnual, conditions),
    [projectedAnnual, conditions]
  );

  const workLoss = useMemo(
    () => analyzeWorkLoss(projectedAnnual, conditions),
    [projectedAnnual, conditions]
  );

  const walls = useMemo(
    () => calculateWallStatuses(projectedAnnual, effectiveHourlyWage, conditions),
    [projectedAnnual, effectiveHourlyWage, conditions]
  );

  const chartSeries = useMemo(
    () => generateChartSeries(projectedAnnual, conditions),
    [projectedAnnual, conditions]
  );

  const shiftAdvice = useMemo(
    () => calculateShiftAdvice(input, projectedMonthly, effectiveHourlyWage),
    [input, projectedMonthly, effectiveHourlyWage]
  );

  const handleCopyShare = async () => {
    const targetWallStatus =
      walls.find((w) => w.id === input.targetWall) ?? walls[0];
    const remainingText = targetWallStatus.isExceeded
      ? `${targetWallStatus.label}を${formatYen(
          Math.abs(targetWallStatus.remainingYen)
        )}超過中`
      : `今年の私の${targetWallStatus.label}まで残り${formatYen(
          targetWallStatus.remainingYen
        )}（約${targetWallStatus.remainingHours}時間）！`;

    const text = [
      remainingText,
      `・見込み年収：${formatYen(breakdown.annualIncome)}`,
      `・実質手取り見込み：${formatYen(breakdown.netIncome)}`,
      workLoss.inWorkLossZone
        ? `※現在「働き損ゾーン」に該当（手取り回復は${formatManYen(
            workLoss.recoveryIncome
          )}以上）`
        : '※働き損ゾーン外',
    ].join('\n');

    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2400);
    } catch {
      const textarea = document.createElement('textarea');
      textarea.value = text;
      textarea.style.position = 'fixed';
      textarea.style.opacity = '0';
      document.body.appendChild(textarea);
      textarea.select();
      document.execCommand('copy');
      document.body.removeChild(textarea);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2400);
    }
  };

  const handleReset = () => {
    setInput(DEFAULT_INPUT);
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 flex flex-col">
      {/* Top Bar (3-zone contract) */}
      <header className="sticky top-0 z-30 bg-white/95 backdrop-blur-md border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-14 sm:h-16 flex items-center justify-between gap-8">
          <a
            href="#top"
            className="text-base sm:text-lg font-bold tracking-tight text-slate-900 whitespace-nowrap shrink-0"
          >
            年収の壁ナビ
          </a>

          <nav
            aria-label="ページ内ナビゲーション"
            className="hidden md:flex items-center gap-6 text-sm font-medium text-slate-600"
          >
            <a
              href="#input-form"
              className="hover:text-slate-900 transition-colors whitespace-nowrap shrink-0"
            >
              収入入力
            </a>
            <a
              href="#wall-status"
              className="hover:text-slate-900 transition-colors whitespace-nowrap shrink-0"
            >
              壁の判定
            </a>
            <a
              href="#net-chart"
              className="hover:text-slate-900 transition-colors whitespace-nowrap shrink-0"
            >
              手取りグラフ
            </a>
            <a
              href="#shift-advisor"
              className="hover:text-slate-900 transition-colors whitespace-nowrap shrink-0"
            >
              シフト逆算
            </a>
            <a
              href="#glossary"
              className="hover:text-slate-900 transition-colors whitespace-nowrap shrink-0"
            >
              用語解説
            </a>
          </nav>

          <div className="shrink-0">
            <button
              type="button"
              onClick={handleCopyShare}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-white bg-slate-900 hover:bg-slate-800 rounded-lg transition-colors whitespace-nowrap shrink-0 min-h-[40px]"
            >
              {copied ? (
                <>
                  <Check className="w-3.5 h-3.5 text-emerald-400" aria-hidden="true" />
                  <span>コピー済み</span>
                </>
              ) : (
                <>
                  <Copy className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>結果をコピー</span>
                </>
              )}
            </button>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main id="top" className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-9">
        {/* Hero Intro */}
        <div className="mb-6 sm:mb-8">
          <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500 mb-2">
            <span>パート・アルバイト・副業対応</span>
            <span aria-hidden="true">·</span>
            <span>103万 / 106万 / 130万 / 150万円の壁</span>
            <span aria-hidden="true">·</span>
            <span>登録不要・端末内自動保存</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-bold text-slate-900 tracking-tight text-balance max-w-3xl">
            年収の壁＆実質手取りシミュレーター
          </h1>
          <p className="text-sm sm:text-base text-slate-600 mt-2 max-w-2xl leading-relaxed">
            月収や時給を入力するだけで、各「年収の壁」までの残り金額・労働時間と、社会保険料で手取りが減る「働き損ゾーン」をリアルタイムで判定します。
          </p>
        </div>

        {/* Primary 2-Column Simulator Workspace */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-start">
          {/* Left: Input Form */}
          <div className="lg:col-span-5 lg:sticky lg:top-22">
            <IncomeInputPanel
              input={input}
              projectedMonthly={projectedMonthly}
              onChange={setInput}
              onReset={handleReset}
            />
          </div>

          {/* Right: Summary & 4 Wall Cards */}
          <div className="lg:col-span-7 space-y-6">
            <SummaryBanner
              projectedMonthly={projectedMonthly}
              breakdown={breakdown}
              workLoss={workLoss}
              copied={copied}
              onCopyShare={handleCopyShare}
            />
            <WallStatusGrid walls={walls} />
          </div>
        </div>

        {/* Secondary Full-Width Visualizations & Tools */}
        <div className="mt-8 sm:mt-10 space-y-8">
          <TakeHomeChart series={chartSeries} workLoss={workLoss} />

          <ShiftAdvisor
            input={input}
            advice={shiftAdvice}
            projectedMonthly={projectedMonthly}
            onChange={setInput}
          />

          <GlossarySection />
        </div>
      </main>

      {/* Clean Footer */}
      <footer className="mt-12 border-t border-slate-200 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 text-xs text-slate-500 space-y-2">
          <p>
            ※本シミュレーターの税額・社会保険料（健康保険・厚生年金・国民年金・国民健康保険・住民税・所得税）は一般的な基準に基づく概算値です。お住まいの自治体や勤務先の健康保険組合・扶養手当規定により実際の金額は異なります。
          </p>
          <p className="text-slate-400">
            入力データはすべてお使いのブラウザ内（LocalStorage）にのみ保存され、外部サーバーへ送信・収集されることはありません。
          </p>
        </div>
      </footer>
    </div>
  );
}
