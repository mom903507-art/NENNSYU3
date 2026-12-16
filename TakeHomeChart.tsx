import React, { useState } from 'react';
import {
  ChartPoint,
  WorkLossAnalysis,
  formatManYen,
  formatYen,
} from './taxCalculator';

interface TakeHomeChartProps {
  series: ChartPoint[];
  workLoss: WorkLossAnalysis;
}

export const TakeHomeChart: React.FC<TakeHomeChartProps> = ({
  series,
  workLoss,
}) => {
  const [selectedIndex, setSelectedIndex] = useState<number | null>(null);

  const activeIndex =
    selectedIndex !== null
      ? selectedIndex
      : Math.max(
          0,
          series.findIndex((p) => p.isCurrentClosest)
        );
  const activePoint = series[activeIndex] ?? series[0];

  const svgWidth = 760;
  const svgHeight = 300;
  const padLeft = 56;
  const padRight = 20;
  const padTop = 28;
  const padBottom = 42;
  const plotWidth = svgWidth - padLeft - padRight;
  const plotHeight = svgHeight - padTop - padBottom;

  const maxY = 1800000;
  const yTicks = [0, 500000, 1000000, 1500000];

  const barSlotWidth = plotWidth / series.length;
  const barWidth = Math.min(38, barSlotWidth * 0.62);

  const getY = (val: number) =>
    padTop + plotHeight - Math.min(1, Math.max(0, val / maxY)) * plotHeight;

  const peakLineY = getY(workLoss.peakNetBeforeWall);

  return (
    <section
      id="net-chart"
      aria-label="年収と手取り額の推移グラフ"
      className="scroll-mt-20 bg-white border border-slate-200 rounded-2xl p-5 sm:p-7"
    >
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 pb-4 border-b border-slate-100">
        <div>
          <h2 className="text-lg font-bold text-slate-900">
            3. 年収100万〜200万円「手取り額」の変化グラフ
          </h2>
          <p className="text-xs sm:text-sm text-slate-500 mt-1">
            棒グラフをタップ・ホバーすると、その年収での実質手取りと税金・社会保険料が確認できます。
          </p>
        </div>

        {/* Selected / Hovered Readout */}
        {activePoint && (
          <div className="px-4 py-2.5 bg-slate-900 text-white rounded-xl flex flex-wrap items-center gap-x-4 gap-y-1 text-xs shrink-0">
            <span className="font-semibold text-slate-300">
              年収 {formatManYen(activePoint.annualIncome)}
            </span>
            <span className="font-num text-sm font-bold text-emerald-400">
              手取り {formatYen(activePoint.netIncome)}
            </span>
            <span className="font-num text-slate-300">
              （控除計 -{formatYen(activePoint.deductions)}）
            </span>
          </div>
        )}
      </div>

      {/* Legend */}
      <div className="flex flex-wrap items-center gap-x-5 gap-y-2 mt-4 text-xs text-slate-600">
        <div className="flex items-center gap-2">
          <span className="w-3 h-3 rounded-xs bg-emerald-600 inline-block" />
          <span>手取り額（通常）</span>
        </div>
        <div className="flex items-center gap-2">
          <span className="w-3 h-3 rounded-xs bg-rose-500 inline-block" />
          <span>働き損ゾーン（壁前より手取り減）</span>
        </div>
        <div className="flex items-center gap-2">
          <span className="w-3 h-3 rounded-xs border-2 border-slate-900 bg-emerald-100 inline-block" />
          <span>現在の年収に近いライン</span>
        </div>
        <div className="flex items-center gap-2">
          <span className="w-5 border-t-2 border-dashed border-amber-600 inline-block" />
          <span>
            壁直前の最大手取り（約{formatManYen(workLoss.peakNetBeforeWall)}）
          </span>
        </div>
      </div>

      {/* Responsive SVG Bar Chart */}
      <div className="mt-4 w-full overflow-x-auto">
        <div className="min-w-[540px]">
          <svg
            viewBox={`0 0 ${svgWidth} ${svgHeight}`}
            className="w-full h-auto select-none"
            role="img"
            aria-label="年収100万円から200万円の手取り額推移棒グラフ"
          >
            {/* Horizontal grid lines */}
            {yTicks.map((tick) => {
              const y = getY(tick);
              return (
                <g key={tick}>
                  <line
                    x1={padLeft}
                    y1={y}
                    x2={svgWidth - padRight}
                    y2={y}
                    stroke="#e2e8f0"
                    strokeWidth="1"
                  />
                  <text
                    x={padLeft - 8}
                    y={y + 4}
                    textAnchor="end"
                    className="fill-slate-500 text-[11px] font-num"
                  >
                    {tick === 0 ? '0' : `${Math.round(tick / 10000)}万`}
                  </text>
                </g>
              );
            })}

            {/* Peak net before wall reference line */}
            <line
              x1={padLeft}
              y1={peakLineY}
              x2={svgWidth - padRight}
              y2={peakLineY}
              stroke="#d97706"
              strokeWidth="1.75"
              strokeDasharray="5 4"
            />
            <text
              x={svgWidth - padRight}
              y={peakLineY - 6}
              textAnchor="end"
              className="fill-amber-700 text-[10px] font-semibold"
            >
              壁直前の手取りライン ({Math.round(workLoss.peakNetBeforeWall / 10000)}万円)
            </text>

            {/* Bars */}
            {series.map((point, idx) => {
              const xCenter = padLeft + barSlotWidth * idx + barSlotWidth / 2;
              const x = xCenter - barWidth / 2;
              const barY = getY(point.netIncome);
              const barH = Math.max(0, padTop + plotHeight - barY);
              const isSelected = activeIndex === idx;

              const fillColor = point.inWorkLossZone
                ? isSelected
                  ? '#be123c'
                  : '#f43f5e'
                : isSelected
                ? '#047857'
                : '#059669';

              return (
                <g
                  key={point.annualIncome}
                  className="cursor-pointer"
                  onMouseEnter={() => setSelectedIndex(idx)}
                  onClick={() => setSelectedIndex(idx)}
                >
                  <rect
                    x={padLeft + barSlotWidth * idx}
                    y={padTop}
                    width={barSlotWidth}
                    height={plotHeight + padBottom}
                    fill="transparent"
                  />

                  {isSelected && (
                    <rect
                      x={x - 4}
                      y={padTop}
                      width={barWidth + 8}
                      height={plotHeight}
                      rx={6}
                      fill="#f1f5f9"
                    />
                  )}

                  <rect
                    x={x}
                    y={barY}
                    width={barWidth}
                    height={barH}
                    rx={5}
                    fill={fillColor}
                    stroke={point.isCurrentClosest ? '#0f172a' : 'none'}
                    strokeWidth={point.isCurrentClosest ? 2.5 : 0}
                  />

                  <text
                    x={xCenter}
                    y={barY - 6}
                    textAnchor="middle"
                    className={`text-[10px] font-num font-semibold ${
                      point.inWorkLossZone ? 'fill-rose-700' : 'fill-slate-700'
                    }`}
                  >
                    {Math.round(point.netIncome / 10000)}万
                  </text>

                  {point.isCurrentClosest && (
                    <text
                      x={xCenter}
                      y={padTop + 10}
                      textAnchor="middle"
                      className="fill-slate-900 text-[9px] font-bold"
                    >
                      現在位置
                    </text>
                  )}

                  <text
                    x={xCenter}
                    y={svgHeight - 16}
                    textAnchor="middle"
                    className={`text-[11px] font-num ${
                      point.isCurrentClosest || isSelected
                        ? 'fill-slate-900 font-bold'
                        : 'fill-slate-500'
                    }`}
                  >
                    {point.label}
                  </text>
                </g>
              );
            })}
          </svg>
        </div>
      </div>
    </section>
  );
};
