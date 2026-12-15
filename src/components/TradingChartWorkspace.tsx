import {
  Activity,
  Calculator,
  Download,
  ExternalLink,
  RefreshCw,
  TrendingDown,
  TrendingUp,
} from 'lucide-react';
import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  computeEmaSeries,
  computeRiskReward,
  computeSupportResistance,
  generateDeterministicCandles,
  TRADING_PAIRS,
  type CandlePoint,
  type TradingPairId,
  type TradingTimeframe,
} from '../utils/tradingChart';

interface TradingChartWorkspaceProps {
  compact?: boolean;
  onOpenTradingSkill?: () => void;
}

export function TradingChartWorkspace({
  compact = false,
  onOpenTradingSkill,
}: TradingChartWorkspaceProps) {
  const [pairId, setPairId] = useState<TradingPairId>('BTCUSDT');
  const [timeframe, setTimeframe] = useState<TradingTimeframe>('1h');
  const [showEma, setShowEma] = useState(true);
  const [showSR, setShowSR] = useState(true);
  const [candles, setCandles] = useState<CandlePoint[]>(() =>
    generateDeterministicCandles(TRADING_PAIRS[0], '1h', 48),
  );
  const [feedSource, setFeedSource] = useState<'live' | 'practice'>('practice');
  const [loadingFeed, setLoadingFeed] = useState(false);
  const [hoverIdx, setHoverIdx] = useState<number | null>(null);

  // Risk-Reward Practice Simulator state
  const [direction, setDirection] = useState<'buy' | 'sell'>('buy');
  const [entryPrice, setEntryPrice] = useState<string>('');
  const [stopLoss, setStopLoss] = useState<string>('');
  const [takeProfit, setTakeProfit] = useState<string>('');
  const [capitalUsd, setCapitalUsd] = useState<string>('200');
  const [riskPct, setRiskPct] = useState<string>('1');

  const activePair = useMemo(
    () => TRADING_PAIRS.find((p) => p.id === pairId) || TRADING_PAIRS[0],
    [pairId],
  );

  const syncDefaultLevels = useCallback(
    (series: CandlePoint[], dir: 'buy' | 'sell', decimals: number) => {
      const last = series[series.length - 1];
      if (!last) return;
      const step = last.close * activePair.volatilityPct * 1.4;
      const e = last.close;
      const sl = dir === 'buy' ? e - step : e + step;
      const tp = dir === 'buy' ? e + step * 2.2 : e - step * 2.2;
      setEntryPrice(e.toFixed(decimals));
      setStopLoss(sl.toFixed(decimals));
      setTakeProfit(tp.toFixed(decimals));
    },
    [activePair.volatilityPct],
  );

  const loadMarketData = useCallback(async () => {
    const pair = TRADING_PAIRS.find((p) => p.id === pairId) || TRADING_PAIRS[0];
    setLoadingFeed(true);
    setHoverIdx(null);

    if (pair.binanceSymbol) {
      try {
        const controller = new AbortController();
        const timer = setTimeout(() => controller.abort(), 3500);
        const url = `https://api.binance.com/api/v3/klines?symbol=${pair.binanceSymbol}&interval=${timeframe}&limit=48`;
        const res = await fetch(url, { signal: controller.signal });
        clearTimeout(timer);
        if (res.ok) {
          const rows = (await res.json()) as unknown[][];
          const parsed: CandlePoint[] = rows.map((r) => ({
            time: Number(r[0]),
            open: Number(r[1]),
            high: Number(r[2]),
            low: Number(r[3]),
            close: Number(r[4]),
            volume: Number(r[5]),
          }));
          if (parsed.length > 10) {
            setCandles(parsed);
            setFeedSource('live');
            syncDefaultLevels(parsed, direction, pair.decimals);
            setLoadingFeed(false);
            return;
          }
        }
      } catch {
        // Offline / blocked fallback below
      }
    }

    const fallback = generateDeterministicCandles(pair, timeframe, 48);
    setCandles(fallback);
    setFeedSource('practice');
    syncDefaultLevels(fallback, direction, pair.decimals);
    setLoadingFeed(false);
  }, [pairId, timeframe, direction, syncDefaultLevels]);

  useEffect(() => {
    void loadMarketData();
  }, [loadMarketData]);

  const latestCandle = candles[candles.length - 1];
  const prevCandle = candles[candles.length - 2] || latestCandle;
  const inspectedCandle =
    hoverIdx !== null && candles[hoverIdx] ? candles[hoverIdx] : latestCandle;

  const priceDelta = latestCandle && prevCandle ? latestCandle.close - prevCandle.close : 0;
  const priceDeltaPct =
    prevCandle && prevCandle.close > 0 ? (priceDelta / prevCandle.close) * 100 : 0;
  const isPositive = priceDelta >= 0;

  const ema9 = useMemo(
    () => computeEmaSeries(candles.map((c) => c.close), 9),
    [candles],
  );
  const ema21 = useMemo(
    () => computeEmaSeries(candles.map((c) => c.close), 21),
    [candles],
  );
  const sr = useMemo(() => computeSupportResistance(candles), [candles]);

  const rrResult = useMemo(
    () =>
      computeRiskReward({
        direction,
        entry: Number(entryPrice) || 0,
        stopLoss: Number(stopLoss) || 0,
        takeProfit: Number(takeProfit) || 0,
        capitalUsd: Number(capitalUsd) || 0,
        riskPct: Number(riskPct) || 0,
      }),
    [direction, entryPrice, stopLoss, takeProfit, capitalUsd, riskPct],
  );

  // SVG Chart Geometry
  const svgW = 760;
  const svgH = compact ? 270 : 320;
  const padL = 16;
  const padR = 72;
  const padT = 18;
  const padB = 46;
  const plotW = svgW - padL - padR;
  const plotH = svgH - padT - padB;

  const minLow = Math.min(...candles.map((c) => c.low));
  const maxHigh = Math.max(...candles.map((c) => c.high));
  const span = Math.max(maxHigh - minLow, activePair.basePrice * 0.001);
  const chartMin = minLow - span * 0.08;
  const chartMax = maxHigh + span * 0.08;
  const maxVol = Math.max(...candles.map((c) => c.volume), 1);

  const yForPrice = (price: number) =>
    padT + ((chartMax - price) / (chartMax - chartMin)) * plotH;

  const stepX = plotW / Math.max(candles.length, 1);
  const bodyW = Math.max(4, Math.min(11, stepX * 0.62));

  const buildPolyline = (series: number[]) =>
    series
      .map((val, idx) => {
        const x = padL + idx * stepX + stepX / 2;
        const y = yForPrice(val);
        return `${x.toFixed(1)},${y.toFixed(1)}`;
      })
      .join(' ');

  return (
    <section
      data-testid="trading-chart-workspace"
      aria-label="রিয়েল ট্রেডিং চার্ট ও অনুশীলন টার্মিনাল"
      className="bg-slate-950 text-white border border-slate-800 rounded-2xl overflow-hidden"
    >
      {/* Top Toolbar */}
      <div className="p-4 sm:p-5 border-b border-slate-800 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div className="space-y-1">
          <div className="flex flex-wrap items-center gap-2 text-xs">
            <span className="inline-flex items-center gap-1.5 font-mono text-emerald-300 font-semibold">
              <Activity className="w-3.5 h-3.5" />
              {feedSource === 'live' ? 'লাইভ মার্কেট ফিড' : 'প্র্যাকটিস ক্যান্ডেলস্টিক সিমুলেশন'}
            </span>
            <span aria-hidden="true" className="text-slate-600">
              ·
            </span>
            <span className="text-slate-300">{activePair.nameBn}</span>
          </div>
          <div className="flex flex-wrap items-baseline gap-3">
            <h2 className="font-display text-lg sm:text-xl font-bold text-white">
              {activePair.label} রিয়েল ট্রেডিং চার্ট ({timeframe.toUpperCase()})
            </h2>
            {latestCandle && (
              <div className="flex items-center gap-2 font-mono tabular-nums">
                <span className="text-lg font-bold text-white">
                  ${latestCandle.close.toFixed(activePair.decimals)}
                </span>
                <span
                  className={`inline-flex items-center gap-0.5 text-xs font-semibold ${
                    isPositive ? 'text-emerald-400' : 'text-rose-400'
                  }`}
                >
                  {isPositive ? (
                    <TrendingUp className="w-3.5 h-3.5" />
                  ) : (
                    <TrendingDown className="w-3.5 h-3.5" />
                  )}
                  {isPositive ? '+' : ''}
                  {priceDeltaPct.toFixed(2)}%
                </span>
              </div>
            )}
          </div>
        </div>

        {/* Controls */}
        <div className="flex flex-wrap items-center gap-2">
          <div className="flex items-center gap-1 p-1 bg-slate-900 border border-slate-800 rounded-lg">
            {TRADING_PAIRS.map((p) => (
              <button
                key={p.id}
                type="button"
                data-testid={`trading-pair-${p.id}`}
                onClick={() => setPairId(p.id)}
                className={`px-2.5 py-1 text-xs font-mono rounded-md transition-colors whitespace-nowrap ${
                  pairId === p.id
                    ? 'bg-emerald-600 text-white font-semibold'
                    : 'text-slate-300 hover:text-white hover:bg-slate-800'
                }`}
              >
                {p.label}
              </button>
            ))}
          </div>

          <div className="flex items-center gap-1 p-1 bg-slate-900 border border-slate-800 rounded-lg">
            {(['15m', '1h', '4h', '1d'] as const).map((tf) => (
              <button
                key={tf}
                type="button"
                data-testid={`trading-tf-${tf}`}
                onClick={() => setTimeframe(tf)}
                className={`px-2 py-1 text-xs font-mono rounded-md transition-colors whitespace-nowrap ${
                  timeframe === tf
                    ? 'bg-white text-slate-950 font-bold'
                    : 'text-slate-300 hover:text-white'
                }`}
              >
                {tf.toUpperCase()}
              </button>
            ))}
          </div>

          <button
            type="button"
            onClick={() => void loadMarketData()}
            disabled={loadingFeed}
            aria-label="চার্ট রিফ্রেশ করুন"
            className="p-2 bg-slate-900 border border-slate-800 hover:bg-slate-800 text-slate-200 rounded-lg transition-colors"
          >
            <RefreshCw className={`w-4 h-4 ${loadingFeed ? 'animate-spin' : ''}`} />
          </button>
        </div>
      </div>

      {/* Main Split: Chart Stage + Risk-Reward Practice Panel */}
      <div className="grid grid-cols-1 lg:grid-cols-12">
        {/* Left: Candlestick Chart Canvas */}
        <div className="lg:col-span-8 p-4 sm:p-5 border-b lg:border-b-0 lg:border-r border-slate-800 space-y-3">
          {/* OHLC Readout & Indicator Toggles */}
          <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
            {inspectedCandle && (
              <div
                data-testid="chart-ohlc-readout"
                className="flex flex-wrap items-center gap-3 font-mono text-[11px] text-slate-300 tabular-nums"
              >
                <span>O: {inspectedCandle.open.toFixed(activePair.decimals)}</span>
                <span>H: {inspectedCandle.high.toFixed(activePair.decimals)}</span>
                <span>L: {inspectedCandle.low.toFixed(activePair.decimals)}</span>
                <span
                  className={
                    inspectedCandle.close >= inspectedCandle.open
                      ? 'text-emerald-400 font-semibold'
                      : 'text-rose-400 font-semibold'
                  }
                >
                  C: {inspectedCandle.close.toFixed(activePair.decimals)}
                </span>
              </div>
            )}

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setShowEma((v) => !v)}
                className={`px-2.5 py-1 rounded text-[11px] font-medium border transition-colors ${
                  showEma
                    ? 'bg-amber-500/15 border-amber-400/50 text-amber-300'
                    : 'bg-slate-900 border-slate-800 text-slate-400'
                }`}
              >
                EMA 9 & 21
              </button>
              <button
                type="button"
                onClick={() => setShowSR((v) => !v)}
                className={`px-2.5 py-1 rounded text-[11px] font-medium border transition-colors ${
                  showSR
                    ? 'bg-sky-500/15 border-sky-400/50 text-sky-300'
                    : 'bg-slate-900 border-slate-800 text-slate-400'
                }`}
              >
                সাপোর্ট / রেজিস্ট্যান্স
              </button>
            </div>
          </div>

          {/* Interactive SVG Candlestick Stage */}
          <div className="w-full bg-slate-900/70 border border-slate-800 rounded-xl overflow-hidden">
            <svg
              viewBox={`0 0 ${svgW} ${svgH}`}
              className="w-full h-auto block select-none"
              role="img"
              aria-label={`${activePair.label} ক্যান্ডেলস্টিক ট্রেডিং চার্ট`}
              onMouseLeave={() => setHoverIdx(null)}
            >
              {/* Horizontal Grid + Price Axis Labels */}
              {[0, 0.25, 0.5, 0.75, 1].map((t) => {
                const price = chartMax - t * (chartMax - chartMin);
                const y = padT + t * plotH;
                return (
                  <g key={t}>
                    <line
                      x1={padL}
                      y1={y}
                      x2={svgW - padR}
                      y2={y}
                      stroke="#1e293b"
                      strokeWidth="1"
                    />
                    <text
                      x={svgW - padR + 8}
                      y={y + 4}
                      fill="#94a3b8"
                      fontSize="10"
                      fontFamily="monospace"
                    >
                      {price.toFixed(activePair.decimals)}
                    </text>
                  </g>
                );
              })}

              {/* Support & Resistance Lines */}
              {showSR && (
                <>
                  <line
                    x1={padL}
                    y1={yForPrice(sr.resistance)}
                    x2={svgW - padR}
                    y2={yForPrice(sr.resistance)}
                    stroke="#38bdf8"
                    strokeDasharray="4 4"
                    strokeWidth="1.2"
                  />
                  <text
                    x={padL + 6}
                    y={yForPrice(sr.resistance) - 5}
                    fill="#7dd3fc"
                    fontSize="10"
                    fontFamily="sans-serif"
                  >
                    Resistance ({sr.resistance.toFixed(activePair.decimals)})
                  </text>

                  <line
                    x1={padL}
                    y1={yForPrice(sr.support)}
                    x2={svgW - padR}
                    y2={yForPrice(sr.support)}
                    stroke="#34d399"
                    strokeDasharray="4 4"
                    strokeWidth="1.2"
                  />
                  <text
                    x={padL + 6}
                    y={yForPrice(sr.support) + 12}
                    fill="#6ee7b7"
                    fontSize="10"
                    fontFamily="sans-serif"
                  >
                    Support ({sr.support.toFixed(activePair.decimals)})
                  </text>
                </>
              )}

              {/* Volume Bars + Candlesticks */}
              {candles.map((c, idx) => {
                const cx = padL + idx * stepX + stepX / 2;
                const isBull = c.close >= c.open;
                const color = isBull ? '#10b981' : '#f43f5e';
                const yHigh = yForPrice(c.high);
                const yLow = yForPrice(c.low);
                const yOpen = yForPrice(c.open);
                const yClose = yForPrice(c.close);
                const bodyTop = Math.min(yOpen, yClose);
                const bodyHeight = Math.max(2, Math.abs(yClose - yOpen));

                const volH = (c.volume / maxVol) * 26;
                const volY = svgH - 12 - volH;
                const isHovered = hoverIdx === idx;

                return (
                  <g key={c.time} onMouseEnter={() => setHoverIdx(idx)}>
                    {isHovered && (
                      <line
                        x1={cx}
                        y1={padT}
                        x2={cx}
                        y2={svgH - 12}
                        stroke="#475569"
                        strokeDasharray="3 3"
                        strokeWidth="1"
                      />
                    )}
                    {/* Volume */}
                    <rect
                      x={cx - bodyW / 2}
                      y={volY}
                      width={bodyW}
                      height={volH}
                      fill={color}
                      opacity={0.22}
                    />
                    {/* Wick */}
                    <line x1={cx} y1={yHigh} x2={cx} y2={yLow} stroke={color} strokeWidth="1.4" />
                    {/* Candle Body */}
                    <rect
                      x={cx - bodyW / 2}
                      y={bodyTop}
                      width={bodyW}
                      height={bodyHeight}
                      rx="1"
                      fill={color}
                      stroke={isHovered ? '#ffffff' : 'none'}
                      strokeWidth={isHovered ? 1 : 0}
                    />
                    {/* Wide invisible hit column */}
                    <rect
                      x={cx - stepX / 2}
                      y={padT}
                      width={stepX}
                      height={plotH}
                      fill="transparent"
                      className="cursor-crosshair"
                    />
                  </g>
                );
              })}

              {/* EMA Lines */}
              {showEma && (
                <>
                  <polyline
                    fill="none"
                    stroke="#f59e0b"
                    strokeWidth="1.6"
                    points={buildPolyline(ema9)}
                  />
                  <polyline
                    fill="none"
                    stroke="#a78bfa"
                    strokeWidth="1.6"
                    points={buildPolyline(ema21)}
                  />
                </>
              )}
            </svg>
          </div>

          {/* Direct External Trading App / Website Links */}
          <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
            <div className="flex flex-wrap items-center gap-2">
              <a
                href="https://www.tradingview.com/chart/"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 px-3.5 py-2 bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-medium rounded-lg transition-colors whitespace-nowrap"
              >
                <ExternalLink className="w-3.5 h-3.5" />
                TradingView-তে লাইভ চার্ট খুলুন
              </a>
              <a
                href="https://www.tradingview.com/desktop/"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 px-3.5 py-2 bg-slate-800 hover:bg-slate-700 text-slate-100 text-xs font-medium rounded-lg transition-colors whitespace-nowrap"
              >
                <Download className="w-3.5 h-3.5" />
                TradingView অ্যাপ ডাউনলোড
              </a>
            </div>

            {onOpenTradingSkill && (
              <button
                type="button"
                onClick={onOpenTradingSkill}
                className="text-xs font-semibold text-emerald-300 hover:text-emerald-200 hover:underline whitespace-nowrap"
              >
                সম্পূর্ণ বাংলা ট্রেডিং ভিডিও ক্লাস (স্কিল #৫০) →
              </button>
            )}
          </div>
        </div>

        {/* Right: Practice Risk-Reward & Trade Setup Calculator */}
        <div className="lg:col-span-4 p-4 sm:p-5 space-y-4 bg-slate-900/40">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-bold text-white flex items-center gap-2">
              <Calculator className="w-4 h-4 text-emerald-400" />
              ডেমো ট্রেড ও রিস্ক-রিওয়ার্ড অনুশীলন
            </h3>
          </div>

          <div className="grid grid-cols-2 gap-1.5 p-1 bg-slate-900 border border-slate-800 rounded-lg">
            <button
              type="button"
              onClick={() => {
                setDirection('buy');
                syncDefaultLevels(candles, 'buy', activePair.decimals);
              }}
              className={`py-1.5 text-xs font-semibold rounded-md transition-colors ${
                direction === 'buy'
                  ? 'bg-emerald-600 text-white'
                  : 'text-slate-300 hover:text-white'
              }`}
            >
              Buy / Long
            </button>
            <button
              type="button"
              onClick={() => {
                setDirection('sell');
                syncDefaultLevels(candles, 'sell', activePair.decimals);
              }}
              className={`py-1.5 text-xs font-semibold rounded-md transition-colors ${
                direction === 'sell' ? 'bg-rose-600 text-white' : 'text-slate-300 hover:text-white'
              }`}
            >
              Sell / Short
            </button>
          </div>

          <div className="grid grid-cols-3 gap-2">
            <div>
              <label htmlFor="trade-entry" className="block text-[11px] text-slate-400 mb-1">
                এন্ট্রি
              </label>
              <input
                id="trade-entry"
                type="number"
                step="any"
                value={entryPrice}
                onChange={(e) => setEntryPrice(e.target.value)}
                className="w-full px-2.5 py-1.5 bg-slate-900 border border-slate-700 rounded-md font-mono text-xs text-white focus:outline-none focus:border-emerald-500"
              />
            </div>
            <div>
              <label htmlFor="trade-sl" className="block text-[11px] text-rose-300 mb-1">
                Stop Loss
              </label>
              <input
                id="trade-sl"
                type="number"
                step="any"
                value={stopLoss}
                onChange={(e) => setStopLoss(e.target.value)}
                className="w-full px-2.5 py-1.5 bg-slate-900 border border-slate-700 rounded-md font-mono text-xs text-white focus:outline-none focus:border-rose-500"
              />
            </div>
            <div>
              <label htmlFor="trade-tp" className="block text-[11px] text-emerald-300 mb-1">
                Take Profit
              </label>
              <input
                id="trade-tp"
                type="number"
                step="any"
                value={takeProfit}
                onChange={(e) => setTakeProfit(e.target.value)}
                className="w-full px-2.5 py-1.5 bg-slate-900 border border-slate-700 rounded-md font-mono text-xs text-white focus:outline-none focus:border-emerald-500"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-2">
            <div>
              <label htmlFor="trade-cap" className="block text-[11px] text-slate-400 mb-1">
                ডেমো ব্যালেন্স ($)
              </label>
              <input
                id="trade-cap"
                type="number"
                min="1"
                value={capitalUsd}
                onChange={(e) => setCapitalUsd(e.target.value)}
                className="w-full px-2.5 py-1.5 bg-slate-900 border border-slate-700 rounded-md font-mono text-xs text-white focus:outline-none focus:border-emerald-500"
              />
            </div>
            <div>
              <label htmlFor="trade-risk" className="block text-[11px] text-slate-400 mb-1">
                ঝুঁকি (%)
              </label>
              <input
                id="trade-risk"
                type="number"
                step="0.5"
                min="0.5"
                max="10"
                value={riskPct}
                onChange={(e) => setRiskPct(e.target.value)}
                className="w-full px-2.5 py-1.5 bg-slate-900 border border-slate-700 rounded-md font-mono text-xs text-white focus:outline-none focus:border-emerald-500"
              />
            </div>
          </div>

          <div
            data-testid="rr-result-box"
            className="bg-slate-900 border border-slate-800 rounded-xl p-3.5 space-y-2 text-xs"
          >
            {rrResult.valid ? (
              <>
                <div className="flex items-center justify-between">
                  <span className="text-slate-400">রিস্ক : রিওয়ার্ড (R:R)</span>
                  <span
                    className={`font-mono font-bold tabular-nums ${
                      rrResult.rrRatio >= 2 ? 'text-emerald-400' : 'text-amber-300'
                    }`}
                  >
                    1 : {rrResult.rrRatio}
                  </span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-slate-400">সর্বোচ্চ ঝুঁকি (SL হিট হলে)</span>
                  <span className="font-mono text-rose-400 tabular-nums">
                    -${rrResult.riskUsd}
                  </span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-slate-400">টার্গেট লাভ (TP হিট হলে)</span>
                  <span className="font-mono text-emerald-400 font-semibold tabular-nums">
                    +${rrResult.potentialProfitUsd}
                  </span>
                </div>
                <p className="text-[11px] text-slate-400 pt-1 border-t border-slate-800 leading-relaxed">
                  নিয়ম: প্রফেশনাল ট্রেডাররা প্রতি ট্রেডে ১–২% এর বেশি ঝুঁকি নেন না এবং কমপক্ষে ১:২ R:R লক্ষ্য রাখেন।
                </p>
              </>
            ) : (
              <p className="text-rose-300 text-[11px]">
                সঠিক {direction === 'buy' ? 'Buy (SL < Entry < TP)' : 'Sell (TP < Entry < SL)'} দাম দিন।
              </p>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
