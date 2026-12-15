import { BarChart3, BookOpen, Play, TrendingDown, TrendingUp } from 'lucide-react';
import { useState } from 'react';
import {
  CANDLESTICK_PATTERNS,
  type CandlestickPatternGuide,
} from '../utils/tradingChart';
import { TradingChartWorkspace } from './TradingChartWorkspace';

interface ChartsViewProps {
  onOpenTradingCourse: () => void;
}

function MiniCandlePreview({ pattern }: { pattern: CandlestickPatternGuide }) {
  const width = 140;
  const height = 84;
  const count = pattern.candles.length;
  const slotW = width / (count + 1);

  return (
    <div className="bg-slate-950 rounded-xl p-3 border border-slate-800 flex items-center justify-center">
      <svg
        viewBox={`0 0 ${width} ${height}`}
        className="w-32 h-20"
        role="img"
        aria-label={pattern.nameBn}
      >
        {[20, 42, 64].map((y) => (
          <line key={y} x1="8" y1={y} x2={width - 8} y2={y} stroke="#1e293b" strokeWidth="1" />
        ))}
        {pattern.candles.map((c, idx) => {
          const cx = slotW * (idx + 1);
          const isBull = c.close >= c.open;
          const color = isBull ? '#10b981' : '#f43f5e';
          const scaleY = (v: number) => height - 8 - (v / 100) * (height - 16);
          const yHigh = scaleY(c.high);
          const yLow = scaleY(c.low);
          const yOpen = scaleY(c.open);
          const yClose = scaleY(c.close);
          const bodyTop = Math.min(yOpen, yClose);
          const bodyH = Math.max(4, Math.abs(yClose - yOpen));
          return (
            <g key={idx}>
              <line x1={cx} y1={yHigh} x2={cx} y2={yLow} stroke={color} strokeWidth="2" />
              <rect x={cx - 8} y={bodyTop} width="16" height={bodyH} rx="2" fill={color} />
            </g>
          );
        })}
      </svg>
    </div>
  );
}

export function ChartsView({ onOpenTradingCourse }: ChartsViewProps) {
  const [signalFilter, setSignalFilter] = useState<'all' | 'bullish' | 'bearish' | 'neutral'>('all');

  const filteredPatterns = CANDLESTICK_PATTERNS.filter((p) =>
    signalFilter === 'all' ? true : p.signal === signalFilter,
  );

  return (
    <main data-testid="charts-view" className="max-w-[1200px] mx-auto px-4 sm:px-6 py-6 space-y-8">
      {/* Emerald Header Card */}
      <section className="bg-gradient-to-br from-emerald-950 via-emerald-900 to-teal-900 text-white rounded-2xl p-6 sm:p-8 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
        <div className="space-y-2 max-w-2xl">
          <p className="text-xs font-mono text-emerald-300 font-semibold">
            রিয়েল ট্রেডিং চার্ট লাইব্রেরি · ২০২৬–২৭ টেকনিক্যাল অ্যানালাইসিস
          </p>
          <h1 className="font-display text-2xl sm:text-3xl font-bold">
            রিয়েল চার্ট, ক্যান্ডেলস্টিক গাইড ও রিস্ক ক্যালকুলেটর
          </h1>
          <p className="text-xs sm:text-sm text-emerald-100/90 leading-relaxed">
            আসল মার্কেট চার্টে প্র্যাকটিস করুন, প্রতিটি ক্যান্ডেলের অর্থ বুঝুন এবং ডেমো ট্রেডিং রিস্ক-রিওয়ার্ড হিসাব করে নিরাপদ ট্রেডিং শিখুন।
          </p>
        </div>

        <button
          type="button"
          onClick={onOpenTradingCourse}
          className="inline-flex items-center gap-2 px-5 py-3 bg-amber-400 hover:bg-amber-300 text-slate-950 text-xs sm:text-sm font-bold rounded-xl transition-colors whitespace-nowrap shrink-0 self-start lg:self-center"
        >
          <Play className="w-4 h-4" />
          বাংলা ট্রেডিং ভিডিও ক্লাস (স্কিল #৫০)
        </button>
      </section>

      {/* Real Interactive Trading Chart & Risk Calculator */}
      <TradingChartWorkspace onOpenTradingSkill={onOpenTradingCourse} />

      {/* Candlestick Pattern Encyclopedia */}
      <section className="space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div className="space-y-1">
            <p className="text-xs font-mono text-emerald-700 font-semibold flex items-center gap-1.5">
              <BookOpen className="w-3.5 h-3.5" />
              ক্যান্ডেলস্টিক এনসাইক্লোপিডিয়া
            </p>
            <h2 className="text-xl font-bold text-slate-900">
              সিঙ্গেল, ডাবল ও ট্রিপল ক্যান্ডেল — কোনটি দিয়ে কী হয়?
            </h2>
          </div>

          <div className="flex items-center gap-1 p-1 bg-slate-200/70 rounded-xl self-start overflow-x-auto">
            {(
              [
                { id: 'all', label: 'সব প্যাটার্ন' },
                { id: 'bullish', label: 'বুলিশ (Buy)' },
                { id: 'bearish', label: 'বেয়ারিশ (Sell)' },
                { id: 'neutral', label: 'নিউট্রাল' },
              ] as const
            ).map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setSignalFilter(tab.id)}
                className={`px-3 py-1.5 text-xs font-medium rounded-lg transition-colors whitespace-nowrap shrink-0 ${
                  signalFilter === tab.id
                    ? 'bg-slate-900 text-white'
                    : 'text-slate-700 hover:text-slate-900'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {filteredPatterns.map((pattern) => (
            <article
              key={pattern.id}
              className="bg-white border border-slate-200 rounded-2xl p-5 flex flex-col justify-between gap-4"
            >
              <div className="space-y-3.5">
                <MiniCandlePreview pattern={pattern} />

                <div className="space-y-1.5">
                  <div className="flex items-center justify-between gap-2 text-xs">
                    <span className="font-mono text-slate-500">{pattern.candleCountLabel}</span>
                    <span
                      className={`inline-flex items-center gap-1 font-semibold ${
                        pattern.signal === 'bullish'
                          ? 'text-emerald-700'
                          : pattern.signal === 'bearish'
                            ? 'text-rose-600'
                            : 'text-amber-700'
                      }`}
                    >
                      {pattern.signal === 'bullish' ? (
                        <TrendingUp className="w-3.5 h-3.5" />
                      ) : pattern.signal === 'bearish' ? (
                        <TrendingDown className="w-3.5 h-3.5" />
                      ) : (
                        <BarChart3 className="w-3.5 h-3.5" />
                      )}
                      {pattern.signal === 'bullish'
                        ? 'আপট্রেন্ড সিগন্যাল'
                        : pattern.signal === 'bearish'
                          ? 'ডাউনট্রেন্ড সিগন্যাল'
                          : 'ব্রেকআউট অপেক্ষা'}
                    </span>
                  </div>

                  <h3 className="text-base font-bold text-slate-900">{pattern.nameBn}</h3>
                  <p className="text-xs text-slate-600 leading-relaxed">{pattern.meaningBn}</p>
                </div>
              </div>

              <div className="bg-emerald-50/70 border border-emerald-200 rounded-xl p-3 text-xs text-emerald-900">
                <span className="font-semibold">প্রয়োগের নিয়ম: </span>
                {pattern.actionTipBn}
              </div>
            </article>
          ))}
        </div>
      </section>
    </main>
  );
}
