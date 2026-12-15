import test from 'node:test';
import assert from 'node:assert/strict';
import {
  computeEmaSeries,
  computeRiskReward,
  computeSupportResistance,
  generateDeterministicCandles,
  TRADING_PAIRS,
} from './tradingChart';

test('generateDeterministicCandles generates valid OHLC bounds for every pair', () => {
  for (const pair of TRADING_PAIRS) {
    const candles = generateDeterministicCandles(pair, '1h', 40);
    assert.equal(candles.length, 40);
    for (const c of candles) {
      assert.ok(c.high >= Math.max(c.open, c.close));
      assert.ok(c.low <= Math.min(c.open, c.close));
      assert.ok(c.volume > 0);
    }
  }
});

test('computeEmaSeries and computeSupportResistance produce aligned indicators', () => {
  const pair = TRADING_PAIRS[0];
  const candles = generateDeterministicCandles(pair, '4h', 30);
  const ema9 = computeEmaSeries(candles.map((c) => c.close), 9);
  assert.equal(ema9.length, 30);

  const sr = computeSupportResistance(candles);
  assert.ok(sr.resistance > sr.support);
});

test('computeRiskReward computes valid R:R ratio and rejects inverted levels', () => {
  const longValid = computeRiskReward({
    direction: 'buy',
    entry: 100,
    stopLoss: 95,
    takeProfit: 115,
    capitalUsd: 500,
    riskPct: 2,
  });
  assert.equal(longValid.valid, true);
  assert.equal(longValid.rrRatio, 3);
  assert.equal(longValid.riskUsd, 10);
  assert.equal(longValid.potentialProfitUsd, 30);

  const inverted = computeRiskReward({
    direction: 'buy',
    entry: 100,
    stopLoss: 105,
    takeProfit: 115,
    capitalUsd: 500,
    riskPct: 2,
  });
  assert.equal(inverted.valid, false);
});
