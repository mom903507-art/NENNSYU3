import React from 'react';
import { WallStatus, formatYen } from './taxCalculator';

interface WallStatusGridProps {
  walls: WallStatus[];
}

export const WallStatusGrid: React.FC<WallStatusGridProps> = ({ walls }) => {
  return (
    <section
      id="wall-status"
      aria-label="4つの年収の壁までの残り金額・時間"
      className="scroll-mt-20"
    >
      <div className="flex flex-wrap items-baseline justify-between gap-2 mb-3">
        <h2 className="text-lg font-bold text-slate-900">
          2. 各「年収の壁」まであとどれくらい？
        </h2>
        <span className="text-xs text-slate-500">
          103万 · 106万 · 130万 · 150万円の判定
        </span>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        {walls.map((wall) => {
          const isAlert = wall.applies && wall.isExceeded;
          const isNear = wall.applies && !wall.isExceeded && wall.remainingYen <= 100000;

          return (
            <article
              key={wall.id}
              className={`rounded-2xl p-5 border transition-colors ${
                !wall.applies
                  ? 'bg-slate-50 border-slate-200/80'
                  : isAlert
                  ? 'bg-white border-rose-300'
                  : isNear
                  ? 'bg-white border-amber-300'
                  : 'bg-white border-slate-200'
              }`}
            >
              {/* Header line */}
              <div className="flex items-baseline justify-between gap-2">
                <h3 className="text-base font-bold text-slate-900">{wall.label}</h3>
                <span
                  className={`text-xs font-semibold whitespace-nowrap ${
                    !wall.applies
                      ? 'text-slate-500'
                      : isAlert
                      ? 'text-rose-700'
                      : isNear
                      ? 'text-amber-700'
                      : 'text-emerald-700'
                  }`}
                >
                  {!wall.applies
                    ? '条件対象外'
                    : isAlert
                    ? '壁を超過'
                    : isNear
                    ? 'あと少し'
                    : '余裕あり'}
                </span>
              </div>

              {/* Big numeric figure */}
              <div className="mt-3">
                {wall.isExceeded ? (
                  <div className="flex items-baseline gap-2 flex-wrap">
                    <span className="text-xs font-medium text-slate-500">超過額</span>
                    <span
                      className={`font-num text-2xl sm:text-3xl font-bold tracking-tight ${
                        wall.applies ? 'text-rose-600' : 'text-slate-500'
                      }`}
                    >
                      +{formatYen(Math.abs(wall.remainingYen))}
                    </span>
                  </div>
                ) : (
                  <div className="flex items-baseline gap-2 flex-wrap">
                    <span className="text-xs font-medium text-slate-500">あと</span>
                    <span
                      className={`font-num text-2xl sm:text-3xl font-bold tracking-tight ${
                        wall.applies ? 'text-slate-900' : 'text-slate-500'
                      }`}
                    >
                      {formatYen(wall.remainingYen)}
                    </span>
                  </div>
                )}

                <p className="text-xs text-slate-600 mt-1 font-num">
                  {wall.isExceeded
                    ? `（時給換算：約 ${Math.abs(wall.remainingHours).toLocaleString('ja-JP')} 時間分 超過）`
                    : `（あと約 ${wall.remainingHours.toLocaleString('ja-JP')} 時間 働けます）`}
                </p>
              </div>

              {/* Progress Bar */}
              <div className="mt-3.5">
                <div className="h-2 w-full bg-slate-100 rounded-full overflow-hidden">
                  <div
                    className={`h-full rounded-full transition-all duration-200 ${
                      !wall.applies
                        ? 'bg-slate-300'
                        : isAlert
                        ? 'bg-rose-500'
                        : isNear
                        ? 'bg-amber-500'
                        : 'bg-emerald-600'
                    }`}
                    style={{ width: `${wall.progressPercent}%` }}
                  />
                </div>
              </div>

              {/* Beginner explanation */}
              <div className="mt-3 pt-3 border-t border-slate-100 space-y-1">
                <p className="text-xs font-medium text-slate-700">{wall.applyReason}</p>
                <p className="text-[11px] text-slate-500 leading-relaxed">
                  {wall.description}
                </p>
              </div>
            </article>
          );
        })}
      </div>
    </section>
  );
};
