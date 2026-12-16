import React from 'react';
import { BookOpen } from 'lucide-react';

const GLOSSARY_ITEMS = [
  {
    term: '社会保険の扶養（106万円・130万円の壁）',
    summary:
      '配偶者や親の健康保険・年金に入っている状態です。106万円（大企業・週20h以上等）や130万円（全員共通）を超えると自分で保険料を払う必要があり、手取りが一時的に大きく減る原因になります。',
  },
  {
    term: '働き損ゾーンとは？',
    summary:
      '106万円や130万円の壁を少しだけ超えたために社会保険料が引かれ、「たくさん働いたのに壁の手前より手取りが減ってしまう」収入帯のことです。壁の手前に抑えるか、回復ライン（126万〜160万円目安）以上稼ぐのが得策です。',
  },
  {
    term: '住民税（100万円前後が目安）',
    summary:
      '住んでいる自治体へ納める税金です。一般的に年収100万円を超えると数千円〜かかり始めます（地域により93〜100万円）。ただし社会保険のような急激な段差はなく、手取りが逆転することはありません。',
  },
  {
    term: '所得税と103万円の壁',
    summary:
      '国の税金です。基礎控除（48万円）＋給与所得控除（55万円）＝103万円を超えた分に対して約5%かかります。「超えた分だけに5%」なので、103万円を少し超えても手取りはしっかり増えます。',
  },
  {
    term: '配偶者控除・配偶者特別控除（150万円の壁）',
    summary:
      'パート側の年収が150万円以下であれば、配偶者（夫・妻）の税金が安くなる控除を満額（38万円）受けられます。150万円を超えても201.6万円までは段階的に減額されるだけで、世帯全体の手取りは増えます。',
  },
  {
    term: '勤労学生控除（学生の特例）',
    summary:
      '大学や専門学校の学生が確定申告・年末調整で申請すると、年収130万円まで所得税が非課税になる制度です。ただし親の扶養控除（103万円基準）には影響するため、事前に家族と相談するのが安心です。',
  },
];

export const GlossarySection: React.FC = () => {
  return (
    <section
      id="glossary"
      aria-label="初心者向け用語解説"
      className="scroll-mt-20 bg-white border border-slate-200 rounded-2xl p-5 sm:p-7"
    >
      <div className="flex items-center gap-2.5 pb-4 border-b border-slate-100">
        <BookOpen className="w-5 h-5 text-emerald-700 shrink-0" aria-hidden="true" />
        <div>
          <h2 className="text-lg font-bold text-slate-900">
            5. 初心者にもわかる「年収の壁」一言用語ガイド
          </h2>
        </div>
      </div>

      <dl className="grid grid-cols-1 md:grid-cols-2 gap-x-8 gap-y-5 mt-5">
        {GLOSSARY_ITEMS.map((item) => (
          <div key={item.term} className="pb-4 border-b border-slate-100 last:border-b-0 md:last:border-b">
            <dt className="text-sm font-bold text-slate-900">{item.term}</dt>
            <dd className="text-xs sm:text-sm text-slate-600 mt-1.5 leading-relaxed">
              {item.summary}
            </dd>
          </div>
        ))}
      </dl>
    </section>
  );
};
