// ============================================================================
// Transparent, rule-based scoring engine.
//
// This replaces subjective "conviction scores" with a fully computable
// formula from live price data: momentum, volatility-adjusted change, and
// position within the day's range. It is intentionally simple and
// explainable — every number on screen can be traced back to an input.
//
// This is NOT investment advice and does not replace fundamental research,
// earnings analysis, or news. Pair it with the optional AI Analyst panel
// (or your own judgement) for qualitative context.
// ============================================================================

import type { Quote, Signal, CandlePoint } from '../types';

export interface MomentumScore {
  score: number; // 0-100
  signal: Signal;
  rationale: string;
}

/** Simple moving average over the last n closes. */
function sma(points: CandlePoint[], n: number): number | null {
  if (points.length < n) return null;
  const slice = points.slice(-n);
  return slice.reduce((sum, p) => sum + p.close, 0) / n;
}

/** Basic RSI(14) calculation from daily candles. */
export function calculateRSI(points: CandlePoint[], period = 14): number | null {
  if (points.length < period + 1) return null;
  let gains = 0;
  let losses = 0;
  for (let i = points.length - period; i < points.length; i++) {
    const diff = points[i].close - points[i - 1].close;
    if (diff >= 0) gains += diff;
    else losses += Math.abs(diff);
  }
  if (losses === 0) return 100;
  const rs = gains / losses;
  return 100 - 100 / (1 + rs);
}

/**
 * Score a single quote + its recent candle history into a 0-100 momentum
 * score and a discrete signal. Pure function — same inputs, same output.
 */
export function scoreInstrument(quote: Quote | null, candles: CandlePoint[]): MomentumScore {
  if (!quote) {
    return { score: 50, signal: 'HOLD', rationale: 'No live quote available.' };
  }

  const reasons: string[] = [];
  let score = 50;

  // 1. Today's change, capped contribution
  const changeContribution = Math.max(-15, Math.min(15, quote.changePercent * 1.5));
  score += changeContribution;
  if (Math.abs(quote.changePercent) > 1) {
    reasons.push(`${quote.changePercent > 0 ? '+' : ''}${quote.changePercent.toFixed(2)}% today`);
  }

  // 2. Position within today's range (near high = bullish intraday, near low = bearish)
  const range = quote.high - quote.low;
  if (range > 0) {
    const posInRange = (quote.price - quote.low) / range; // 0 = at low, 1 = at high
    const rangeContribution = (posInRange - 0.5) * 16; // -8..+8
    score += rangeContribution;
    if (posInRange > 0.85) reasons.push('trading near the day\'s high');
    if (posInRange < 0.15) reasons.push('trading near the day\'s low');
  }

  // 3. Trend vs short/long moving averages
  const sma20 = sma(candles, 20);
  const sma50 = sma(candles, 50);
  if (sma20 !== null) {
    const vsSma20 = ((quote.price - sma20) / sma20) * 100;
    score += Math.max(-10, Math.min(10, vsSma20));
    if (vsSma20 > 2) reasons.push('above its 20-day average');
    if (vsSma20 < -2) reasons.push('below its 20-day average');
  }
  if (sma20 !== null && sma50 !== null) {
    if (sma20 > sma50) {
      score += 5;
      reasons.push('short-term trend above long-term trend');
    } else {
      score -= 5;
    }
  }

  // 4. RSI — penalize extreme overbought/oversold (mean-reversion risk flag)
  const rsi = calculateRSI(candles);
  if (rsi !== null) {
    if (rsi > 75) {
      score -= 6;
      reasons.push(`RSI ${rsi.toFixed(0)} — overbought`);
    } else if (rsi < 25) {
      score += 6;
      reasons.push(`RSI ${rsi.toFixed(0)} — oversold, possible bounce`);
    }
  }

  score = Math.max(0, Math.min(100, Math.round(score)));

  let signal: Signal;
  if (score >= 78) signal = 'STRONG_BUY';
  else if (score >= 62) signal = 'BUY';
  else if (score >= 42) signal = 'HOLD';
  else if (score >= 28) signal = 'WATCH';
  else signal = 'SELL';

  const rationale = reasons.length > 0 ? reasons.join('; ') : 'Mixed/neutral signals.';

  return { score, signal, rationale };
}

/** Aggregate a basket of sector scores into a single 0-100 "market mood" score. */
export function aggregateMoodScore(sectorScores: number[], vixQuote: Quote | null): number {
  if (sectorScores.length === 0) return 50;
  const avgSector = sectorScores.reduce((a, b) => a + b, 0) / sectorScores.length;

  // VIX is inverse to greed: high VIX = fear. Typical range ~12 (calm) to ~35+ (panic).
  let vixAdj = 0;
  if (vixQuote) {
    const vix = vixQuote.price;
    if (vix < 15) vixAdj = 8;
    else if (vix < 20) vixAdj = 2;
    else if (vix < 25) vixAdj = -5;
    else if (vix < 30) vixAdj = -12;
    else vixAdj = -20;
  }

  return Math.max(0, Math.min(100, Math.round(avgSector + vixAdj)));
}

export function moodLabel(score: number): string {
  if (score >= 80) return 'Extreme Greed';
  if (score >= 60) return 'Greed';
  if (score >= 40) return 'Neutral';
  if (score >= 20) return 'Fear';
  return 'Extreme Fear';
}

export const SIGNAL_COLORS: Record<Signal, { bg: string; text: string; bar: string }> = {
  STRONG_BUY: { bg: 'bg-emerald-500/15', text: 'text-emerald-400', bar: 'bg-emerald-500' },
  BUY: { bg: 'bg-green-500/15', text: 'text-green-400', bar: 'bg-green-500' },
  HOLD: { bg: 'bg-zinc-500/15', text: 'text-zinc-400', bar: 'bg-zinc-500' },
  WATCH: { bg: 'bg-amber-500/15', text: 'text-amber-400', bar: 'bg-amber-500' },
  SELL: { bg: 'bg-red-500/15', text: 'text-red-400', bar: 'bg-red-500' },
  STRONG_SELL: { bg: 'bg-red-600/20', text: 'text-red-500', bar: 'bg-red-600' },
};
