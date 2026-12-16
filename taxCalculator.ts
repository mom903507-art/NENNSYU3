export type InputMode = 'monthly' | 'hourly';
export type WallAmount = 1030000 | 1060000 | 1300000 | 1500000;

export interface WorkConditions {
  isStudent: boolean;
  isLargeCompany: boolean; // 従業員51人以上
  works20HoursOrMore: boolean; // 週20時間以上勤務
  isSpouseDependent: boolean; // 配偶者の扶養に入っている
}

export interface SimulatorInput extends WorkConditions {
  inputMode: InputMode;
  monthlyIncome: number; // 円
  hourlyWage: number; // 円
  weeklyHours: number; // 時間
  weeksPerMonth: number; // 週数 (例: 4.33)
  remainingMonths: number; // 年末(12月)までの残り月数 (1〜12)
  targetWall: WallAmount;
  useCustomEarnedSoFar: boolean;
  customEarnedSoFar: number; // 円
}

export interface IncomeBreakdown {
  annualIncome: number;
  salaryDeduction: number;
  socialInsurance: number;
  incomeTax: number;
  residentTax: number;
  totalDeductions: number;
  netIncome: number; // 手取り額
}

export interface WallStatus {
  id: WallAmount;
  label: string;
  shortLabel: string;
  threshold: number;
  applies: boolean;
  applyReason: string;
  description: string;
  remainingYen: number; // 正なら残り、負なら超過
  remainingHours: number; // 換算時間
  isExceeded: boolean;
  progressPercent: number;
}

export interface WorkLossAnalysis {
  inWorkLossZone: boolean;
  isApproachingWall: boolean;
  activeSocialWall: 1060000 | 1300000;
  peakNetBeforeWall: number;
  recoveryIncome: number; // 手取りが壁前水準に回復する年収目安
  netDifferenceFromPeak: number; // 負なら手取り減
}

export interface ChartPoint {
  annualIncome: number;
  label: string;
  netIncome: number;
  deductions: number;
  inWorkLossZone: boolean;
  isCurrentClosest: boolean;
}

export interface ShiftAdvice {
  remainingMonths: number;
  targetWall: WallAmount;
  earnedSoFar: number;
  remainingBudget: number;
  maxMonthlyIncome: number;
  maxMonthlyHours: number;
  monthlyDeltaYen: number; // 現在の月収との差（＋なら増やせる、ーなら減らす必要）
  monthlyDeltaHours: number;
  isAlreadyOverTarget: boolean;
}

export const DEFAULT_INPUT: SimulatorInput = {
  inputMode: 'monthly',
  monthlyIncome: 85000,
  hourlyWage: 1150,
  weeklyHours: 18,
  weeksPerMonth: 4.33,
  isStudent: false,
  isLargeCompany: true,
  works20HoursOrMore: false,
  isSpouseDependent: true,
  remainingMonths: 3,
  targetWall: 1030000,
  useCustomEarnedSoFar: false,
  customEarnedSoFar: 765000,
};

/**
 * 給与所得控除額（2020年〜現行基準）
 */
export function getSalaryDeduction(annualIncome: number): number {
  if (annualIncome <= 0) return 0;
  if (annualIncome <= 550000) return annualIncome;
  if (annualIncome <= 1625000) return 550000;
  if (annualIncome <= 1800000) return Math.floor(annualIncome * 0.4 - 100000);
  if (annualIncome <= 3600000) return Math.floor(annualIncome * 0.3 + 80000);
  return Math.floor(annualIncome * 0.2 + 440000);
}

/**
 * 106万円の壁が適用されるかどうか
 */
export function does106WallApply(conditions: WorkConditions): boolean {
  return !conditions.isStudent && conditions.isLargeCompany && conditions.works20HoursOrMore;
}

/**
 * 指定された年収と条件に対する税金・社会保険料・手取り額を計算
 */
export function calculateBreakdown(
  annualIncome: number,
  conditions: WorkConditions
): IncomeBreakdown {
  const income = Math.max(0, Math.round(annualIncome));
  if (income === 0) {
    return {
      annualIncome: 0,
      salaryDeduction: 0,
      socialInsurance: 0,
      incomeTax: 0,
      residentTax: 0,
      totalDeductions: 0,
      netIncome: 0,
    };
  }

  const salaryDeduction = getSalaryDeduction(income);
  const salaryIncome = Math.max(0, income - salaryDeduction); // 給与所得

  const applies106 = does106WallApply(conditions);

  // 1. 社会保険料の計算
  let socialInsurance = 0;
  if (applies106) {
    if (income >= 1060000) {
      // 勤務先の社会保険（健康保険・厚生年金・雇用保険 合計約15.0%）
      socialInsurance = Math.round(income * 0.15);
    }
  } else {
    if (income >= 1300000) {
      // 130万円以上で扶養外：国民年金（約20.4万円/年）＋国民健康保険（所得割+均等割概算）
      const nationalPension = 204000;
      const nhiBase = 48000;
      const nhiIncomePortion = Math.round(Math.max(0, salaryIncome - 430000) * 0.085);
      socialInsurance = nationalPension + nhiBase + nhiIncomePortion;
    }
  }

  // 2. 所得税の計算（基礎控除48万円 + 社会保険料控除 + 勤労学生控除27万円）
  const kinroGakuseiIncomeTax =
    conditions.isStudent && salaryIncome <= 750000 ? 270000 : 0;
  const taxableIncomeForIT = Math.max(
    0,
    salaryIncome - 480000 - socialInsurance - kinroGakuseiIncomeTax
  );
  // 課税所得195万円以下：税率5.105%（復興特別所得税含む）
  const incomeTax = Math.round(taxableIncomeForIT * 0.05105);

  // 3. 住民税の計算（基礎控除43万円 + 社会保険料控除 + 勤労学生控除26万円）
  const residentTaxThreshold = conditions.isStudent ? 1240000 : 1000000;
  let residentTax = 0;
  if (income > residentTaxThreshold) {
    const kinroGakuseiRT =
      conditions.isStudent && salaryIncome <= 750000 ? 260000 : 0;
    const taxableForRT = Math.max(
      0,
      salaryIncome - 430000 - socialInsurance - kinroGakuseiRT
    );
    if (taxableForRT > 0) {
      residentTax = Math.round(taxableForRT * 0.1 + 5000);
    } else if (income > residentTaxThreshold) {
      residentTax = 5000;
    }
  }

  const totalDeductions = socialInsurance + incomeTax + residentTax;
  const netIncome = Math.max(0, income - totalDeductions);

  return {
    annualIncome: income,
    salaryDeduction,
    socialInsurance,
    incomeTax,
    residentTax,
    totalDeductions,
    netIncome,
  };
}

/**
 * 現在の入力から見込み月収・見込み年収を算出
 */
export function getProjectedMonthlyAndAnnual(input: SimulatorInput): {
  projectedMonthly: number;
  projectedAnnual: number;
  effectiveHourlyWage: number;
} {
  const effectiveHourlyWage = Math.max(1, input.hourlyWage);
  if (input.inputMode === 'hourly') {
    const projectedMonthly = Math.round(
      input.hourlyWage * input.weeklyHours * input.weeksPerMonth
    );
    return {
      projectedMonthly,
      projectedAnnual: projectedMonthly * 12,
      effectiveHourlyWage,
    };
  }
  return {
    projectedMonthly: input.monthlyIncome,
    projectedAnnual: input.monthlyIncome * 12,
    effectiveHourlyWage,
  };
}

/**
 * 働き損ゾーンの解析
 */
export function analyzeWorkLoss(
  annualIncome: number,
  conditions: WorkConditions
): WorkLossAnalysis {
  const applies106 = does106WallApply(conditions);
  const activeSocialWall: 1060000 | 1300000 = applies106 ? 1060000 : 1300000;
  const peakBeforeWallBreakdown = calculateBreakdown(activeSocialWall - 1, conditions);
  const peakNetBeforeWall = peakBeforeWallBreakdown.netIncome;

  // 手取りが壁直前のピークを再び上回る年収（1万円単位で探索）
  let recoveryIncome = activeSocialWall;
  for (let inc = activeSocialWall; inc <= 2500000; inc += 10000) {
    const b = calculateBreakdown(inc, conditions);
    if (b.netIncome >= peakNetBeforeWall) {
      recoveryIncome = inc;
      break;
    }
  }

  const current = calculateBreakdown(annualIncome, conditions);
  const inWorkLossZone =
    annualIncome >= activeSocialWall && current.netIncome < peakNetBeforeWall;
  const isApproachingWall =
    !inWorkLossZone &&
    annualIncome >= activeSocialWall - 80000 &&
    annualIncome < activeSocialWall;

  return {
    inWorkLossZone,
    isApproachingWall,
    activeSocialWall,
    peakNetBeforeWall,
    recoveryIncome,
    netDifferenceFromPeak: current.netIncome - peakNetBeforeWall,
  };
}

/**
 * 4つの年収の壁ステータスを計算
 */
export function calculateWallStatuses(
  annualIncome: number,
  hourlyWage: number,
  conditions: WorkConditions
): WallStatus[] {
  const applies106 = does106WallApply(conditions);
  const safeHourly = Math.max(1, hourlyWage);

  const walls: Omit<WallStatus, 'remainingYen' | 'remainingHours' | 'isExceeded' | 'progressPercent'>[] = [
    {
      id: 1030000,
      label: '103万円の壁',
      shortLabel: '103万',
      threshold: 1030000,
      applies: true,
      applyReason: conditions.isStudent
        ? '※学生は勤労学生控除で130万まで所得税0円（親の扶養控除には影響）'
        : '所得税がかかり始める基本のライン',
      description: '所得税の課税ライン・企業の扶養手当基準になりやすい壁',
    },
    {
      id: 1060000,
      label: '106万円の壁',
      shortLabel: '106万',
      threshold: 1060000,
      applies: applies106,
      applyReason: applies106
        ? '条件に該当：勤務先の社会保険への加入対象'
        : '現在の条件では対象外（学生／50人以下／週20h未満）',
      description: '従業員51人以上・週20時間以上等の条件で社会保険に加入する壁',
    },
    {
      id: 1300000,
      label: '130万円の壁',
      shortLabel: '130万',
      threshold: 1300000,
      applies: true,
      applyReason: applies106
        ? '106万円の壁ですでに社会保険に加入する場合は追加負担なし'
        : '全員共通：社会保険の扶養から外れる最大の壁',
      description: '健康保険・年金の扶養から外れ、保険料負担が発生する壁',
    },
    {
      id: 1500000,
      label: '150万円の壁',
      shortLabel: '150万',
      threshold: 1500000,
      applies: conditions.isSpouseDependent,
      applyReason: conditions.isSpouseDependent
        ? '配偶者特別控除が満額（38万円）受けられる上限'
        : '配偶者の扶養外のため対象外',
      description: '配偶者の税負担が増え始めるライン（本人の手取りは減りません）',
    },
  ];

  return walls.map((w) => {
    const remainingYen = w.threshold - annualIncome;
    const remainingHours = Math.round(remainingYen / safeHourly);
    const isExceeded = remainingYen < 0;
    const progressPercent = Math.min(100, Math.max(0, (annualIncome / w.threshold) * 100));
    return {
      ...w,
      remainingYen,
      remainingHours,
      isExceeded,
      progressPercent,
    };
  });
}

/**
 * 年収100万〜200万円の棒グラフ用データ生成
 */
export function generateChartSeries(
  currentAnnualIncome: number,
  conditions: WorkConditions
): ChartPoint[] {
  const steps = [
    1000000, 1050000, 1100000, 1200000, 1290000, 1350000, 1450000, 1550000, 1650000,
    1800000, 2000000,
  ];

  const applies106 = does106WallApply(conditions);
  const activeWall = applies106 ? 1060000 : 1300000;
  const peakNetBeforeWall = calculateBreakdown(activeWall - 1, conditions).netIncome;

  // 現在年収に最も近いバーを1つ特定
  let closestIdx = 0;
  let minDiff = Infinity;
  steps.forEach((step, idx) => {
    const diff = Math.abs(step - currentAnnualIncome);
    if (diff < minDiff) {
      minDiff = diff;
      closestIdx = idx;
    }
  });

  return steps.map((inc, idx) => {
    const breakdown = calculateBreakdown(inc, conditions);
    const inWorkLossZone = inc >= activeWall && breakdown.netIncome < peakNetBeforeWall;
    return {
      annualIncome: inc,
      label: `${Math.round(inc / 10000)}万`,
      netIncome: breakdown.netIncome,
      deductions: breakdown.totalDeductions,
      inWorkLossZone,
      isCurrentClosest: currentAnnualIncome > 0 && idx === closestIdx,
    };
  });
}

/**
 * 年末（12月）までの残り月数から上限シフトを逆算
 */
export function calculateShiftAdvice(
  input: SimulatorInput,
  projectedMonthly: number,
  hourlyWage: number
): ShiftAdvice {
  const remainingMonths = Math.min(12, Math.max(1, input.remainingMonths));
  const elapsedMonths = 12 - remainingMonths;
  const earnedSoFar = input.useCustomEarnedSoFar
    ? Math.max(0, input.customEarnedSoFar)
    : projectedMonthly * elapsedMonths;

  const remainingBudget = input.targetWall - earnedSoFar;
  const isAlreadyOverTarget = remainingBudget <= 0;
  const maxMonthlyIncome = Math.max(0, Math.floor(remainingBudget / remainingMonths));
  const safeHourly = Math.max(1, hourlyWage);
  const maxMonthlyHours = Math.max(0, Math.floor((maxMonthlyIncome / safeHourly) * 10) / 10);

  const monthlyDeltaYen = maxMonthlyIncome - projectedMonthly;
  const monthlyDeltaHours = Math.round((monthlyDeltaYen / safeHourly) * 10) / 10;

  return {
    remainingMonths,
    targetWall: input.targetWall,
    earnedSoFar,
    remainingBudget,
    maxMonthlyIncome,
    maxMonthlyHours,
    monthlyDeltaYen,
    monthlyDeltaHours,
    isAlreadyOverTarget,
  };
}

export function formatYen(amount: number): string {
  return `${Math.round(amount).toLocaleString('ja-JP')}円`;
}

export function formatManYen(amount: number): string {
  const man = amount / 10000;
  if (Number.isInteger(man)) {
    return `${man.toLocaleString('ja-JP')}万円`;
  }
  return `${(Math.round(man * 10) / 10).toLocaleString('ja-JP')}万円`;
}
