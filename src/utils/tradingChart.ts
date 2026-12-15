export type TradingPairId = 'BTCUSDT' | 'XAUUSD' | 'EURUSD' | 'ETHUSDT';
export type TradingTimeframe = '15m' | '1h' | '4h' | '1d';

export interface CandlePoint {
  time: number;
  open: number;
  high: number;
  low: number;
  close: number;
  volume: number;
}

export interface TradingPairMeta {
  id: TradingPairId;
  label: string;
  nameBn: string;
  binanceSymbol?: string;
  basePrice: number;
  decimals: number;
  volatilityPct: number;
}

export const TRADING_PAIRS: TradingPairMeta[] = [
  {
    id: 'BTCUSDT',
    label: 'BTC/USDT',
    nameBn: 'বিটকয়েন (ক্রিপ্টো)',
    binanceSymbol: 'BTCUSDT',
    basePrice: 94250,
    decimals: 2,
    volatilityPct: 0.011,
  },
  {
    id: 'XAUUSD',
    label: 'XAU/USD',
    nameBn: 'গোল্ড / সোনা (কমোডিটি)',
    basePrice: 2742.5,
    decimals: 2,
    volatilityPct: 0.0045,
  },
  {
    id: 'EURUSD',
    label: 'EUR/USD',
    nameBn: 'ইউরো / ডলার (ফরেক্স)',
    basePrice: 1.0842,
    decimals: 4,
    volatilityPct: 0.0022,
  },
  {
    id: 'ETHUSDT',
    label: 'ETH/USDT',
    nameBn: 'ইথেরিয়াম (ক্রিপ্টো)',
    binanceSymbol: 'ETHUSDT',
    basePrice: 3340,
    decimals: 2,
    volatilityPct: 0.014,
  },
];

function seededNoise(seed: number): number {
  const x = Math.sin(seed * 12.9898 + 78.233) * 43758.5453;
  return x - Math.floor(x);
}

export function generateDeterministicCandles(
  pair: TradingPairMeta,
  timeframe: TradingTimeframe,
  count = 48,
): CandlePoint[] {
  const tfMinutes = timeframe === '15m' ? 15 : timeframe === '1h' ? 60 : timeframe === '4h' ? 240 : 1440;
  const tfMs = tfMinutes * 60 * 1000;
  const nowAligned = Math.floor(Date.now() / tfMs) * tfMs;
  const tfScale = Math.sqrt(tfMinutes / 60);
  const vol = pair.volatilityPct * tfScale;

  let seedBase =
    pair.id.split('').reduce((acc, ch) => acc + ch.charCodeAt(0) * 17, 0) + tfMinutes;

  let price = pair.basePrice * (0.94 + seededNoise(seedBase) * 0.08);
  const candles: CandlePoint[] = [];

  for (let i = count - 1; i >= 0; i -= 1) {
    seedBase += 1;
    const t = nowAligned - i * tfMs;
    const wave = Math.sin(i * 0.28 + seedBase * 0.05) * 0.35;
    const deltaPct = (seededNoise(seedBase * 3) - 0.48 + wave * 0.25) * vol;
    const open = Number(price.toFixed(pair.decimals));
    const closeRaw = open * (1 + deltaPct);
    const wickUp = open * vol * (0.15 + seededNoise(seedBase * 7) * 0.55);
    const wickDown = open * vol * (0.15 + seededNoise(seedBase * 11) * 0.55);

    const high = Number((Math.max(open, closeRaw) + wickUp).toFixed(pair.decimals));
    const low = Number(Math.max(0.0001, Math.min(open, closeRaw) - wickDown).toFixed(pair.decimals));
    const close = Number(closeRaw.toFixed(pair.decimals));
    const volume = Number((120 + seededNoise(seedBase * 13) * 980).toFixed(1));

    candles.push({ time: t, open, high, low, close, volume });
    price = close;
  }

  return candles;
}

export function computeEmaSeries(values: number[], period: number): number[] {
  if (values.length === 0) return [];
  const k = 2 / (period + 1);
  const result: number[] = [values[0]];
  for (let i = 1; i < values.length; i += 1) {
    const prev = result[i - 1];
    result.push(values[i] * k + prev * (1 - k));
  }
  return result;
}

export function computeSupportResistance(candles: CandlePoint[]): {
  support: number;
  resistance: number;
} {
  if (candles.length === 0) return { support: 0, resistance: 0 };
  const recent = candles.slice(-24);
  const support = Math.min(...recent.map((c) => c.low));
  const resistance = Math.max(...recent.map((c) => c.high));
  return { support, resistance };
}

export function computeRiskReward(params: {
  direction: 'buy' | 'sell';
  entry: number;
  stopLoss: number;
  takeProfit: number;
  capitalUsd: number;
  riskPct: number;
}): {
  valid: boolean;
  riskDistance: number;
  rewardDistance: number;
  rrRatio: number;
  riskUsd: number;
  potentialProfitUsd: number;
} {
  const { direction, entry, stopLoss, takeProfit, capitalUsd, riskPct } = params;
  if (entry <= 0 || capitalUsd <= 0 || riskPct <= 0) {
    return { valid: false, riskDistance: 0, rewardDistance: 0, rrRatio: 0, riskUsd: 0, potentialProfitUsd: 0 };
  }

  const riskDistance = direction === 'buy' ? entry - stopLoss : stopLoss - entry;
  const rewardDistance = direction === 'buy' ? takeProfit - entry : entry - takeProfit;

  if (riskDistance <= 0 || rewardDistance <= 0) {
    return { valid: false, riskDistance: 0, rewardDistance: 0, rrRatio: 0, riskUsd: 0, potentialProfitUsd: 0 };
  }

  const rrRatio = Number((rewardDistance / riskDistance).toFixed(2));
  const riskUsd = Number(((capitalUsd * riskPct) / 100).toFixed(2));
  const potentialProfitUsd = Number((riskUsd * rrRatio).toFixed(2));

  return {
    valid: true,
    riskDistance,
    rewardDistance,
    rrRatio,
    riskUsd,
    potentialProfitUsd,
  };
}

export interface CandlestickPatternGuide {
  id: string;
  nameBn: string;
  nameEn: string;
  signal: 'bullish' | 'bearish' | 'neutral';
  candleCountLabel: string;
  meaningBn: string;
  actionTipBn: string;
  candles: { open: number; high: number; low: number; close: number }[];
}

export const CANDLESTICK_PATTERNS: CandlestickPatternGuide[] = [
  {
    id: 'hammer',
    nameBn: 'হ্যামার (Hammer)',
    nameEn: 'Single Candle · Bullish',
    signal: 'bullish',
    candleCountLabel: 'সিঙ্গেল ক্যান্ডেল',
    meaningBn: 'দাম নিচে নামার পর ক্রেতারা শক্তিশালীভাবে দাম ওপরে টেনে তুলেছে — অর্থাৎ মার্কেট ওপরে ঘুরতে পারে।',
    actionTipBn: 'সাপোর্ট লেভেলে তৈরি হলে পরের সবুজ ক্যান্ডেল কনফার্মেশন দেখে Buy এন্ট্রি ভাবা যায়।',
    candles: [{ open: 64, high: 80, low: 18, close: 76 }],
  },
  {
    id: 'shooting-star',
    nameBn: 'শ্যুটিং স্টার (Shooting Star)',
    nameEn: 'Single Candle · Bearish',
    signal: 'bearish',
    candleCountLabel: 'সিঙ্গেল ক্যান্ডেল',
    meaningBn: 'দাম ওপরে উঠেও ধরে রাখতে পারেনি; বিক্রেতারা ওপর থেকে চাপ দিয়ে দাম নিচে নামিয়েছে।',
    actionTipBn: 'রেজিস্ট্যান্স লেভেলে তৈরি হলে প্রফিট বুক বা Sell সতর্কতা অবলম্বন করুন।',
    candles: [{ open: 32, high: 86, low: 20, close: 24 }],
  },
  {
    id: 'doji',
    nameBn: 'ডোজি (Doji)',
    nameEn: 'Single Candle · Indecision',
    signal: 'neutral',
    candleCountLabel: 'সিঙ্গেল ক্যান্ডেল',
    meaningBn: 'ওপেন ও ক্লোজ প্রায় সমান — ক্রেতা ও বিক্রেতার শক্তি সমান থাকায় মার্কেট এখন সিদ্ধান্তহীন অবস্থায় আছে।',
    actionTipBn: 'ডোজির পরের ক্যান্ডেল যেদিকে ব্রেকআউট দেবে সেই দিক অনুসরণ করুন।',
    candles: [{ open: 50, high: 82, low: 20, close: 51 }],
  },
  {
    id: 'bullish-engulfing',
    nameBn: 'বুলিশ এঙ্গালফিং (Bullish Engulfing)',
    nameEn: 'Double Candle · Bullish',
    signal: 'bullish',
    candleCountLabel: 'ডাবল ক্যান্ডেল',
    meaningBn: 'ছোট লাল ক্যান্ডেলের পরের বড় সবুজ ক্যান্ডেল আগের লাল ক্যান্ডেলকে পুরোপুরি ঢেকে ফেলেছে।',
    actionTipBn: 'ডাউনট্রেন্ড শেষে শক্তিশালী আপট্রেন্ড শুরুর অন্যতম নির্ভরযোগ্য সিগন্যাল।',
    candles: [
      { open: 52, high: 58, low: 34, close: 38 },
      { open: 35, high: 82, low: 30, close: 78 },
    ],
  },
  {
    id: 'bearish-engulfing',
    nameBn: 'বেয়ারিশ এঙ্গালফিং (Bearish Engulfing)',
    nameEn: 'Double Candle · Bearish',
    signal: 'bearish',
    candleCountLabel: 'ডাবল ক্যান্ডেল',
    meaningBn: 'ছোট সবুজ ক্যান্ডেলের পরের বড় লাল ক্যান্ডেল আগের সবুজ বডিকে পুরো ঢেকে নিচে বন্ধ হয়েছে।',
    actionTipBn: 'আপট্রেন্ডের শীর্ষে দেখা গেলে বিক্রেতাদের দখল শুরু হওয়ার ইঙ্গিত দেয়।',
    candles: [
      { open: 46, high: 66, low: 42, close: 62 },
      { open: 66, high: 70, low: 20, close: 24 },
    ],
  },
  {
    id: 'morning-star',
    nameBn: 'মর্নিং স্টার (Morning Star)',
    nameEn: 'Triple Candle · Bullish',
    signal: 'bullish',
    candleCountLabel: 'ট্রিপল ক্যান্ডেল',
    meaningBn: 'বড় লাল ক্যান্ডেল, মাঝে ছোট ডোজি/ইনডিসিশন ক্যান্ডেল এবং শেষে বড় সবুজ ক্যান্ডেল — ট্রেন্ড ঘুরে যাওয়ার শক্ত প্রমাণ।',
    actionTipBn: 'ট্রেডিংয়ে রিভার্সাল এন্ট্রির জন্য সবচেয়ে জনপ্রিয় ৩-ক্যান্ডেল প্যাটার্ন।',
    candles: [
      { open: 78, high: 84, low: 36, close: 40 },
      { open: 34, high: 42, low: 22, close: 32 },
      { open: 38, high: 82, low: 35, close: 76 },
    ],
  },
];

