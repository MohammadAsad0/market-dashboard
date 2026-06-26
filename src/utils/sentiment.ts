// ============================================================================
// Lightweight keyword-based sentiment scorer for financial news headlines.
// Returns 'bullish', 'bearish', or 'neutral'.
// Not ML — intentionally simple and transparent.
// ============================================================================

const BULLISH_TERMS = [
  'surge', 'surges', 'surged', 'rally', 'rallies', 'rallied',
  'jump', 'jumps', 'jumped', 'rise', 'rises', 'rose', 'soar', 'soars', 'soared',
  'gain', 'gains', 'gained', 'beat', 'beats', 'upgrade', 'upgrades', 'upgraded',
  'outperform', 'buy', 'strong buy', 'record high', 'all-time high', 'ath',
  'breakout', 'bull', 'bullish', 'optimistic', 'recovery', 'rebound', 'rebounds',
  'profit', 'profits', 'revenue beat', 'earnings beat', 'exceeds', 'boosts',
  'grows', 'growth', 'expansion', 'acquisition', 'dividend', 'buyback', 'positive',
  'upbeat', 'momentum', 'wins', 'partnership', 'launch', 'launches', 'launched',
];

const BEARISH_TERMS = [
  'crash', 'crashes', 'collapsed', 'collapse', 'fall', 'falls', 'fell',
  'drop', 'drops', 'dropped', 'plunge', 'plunges', 'plunged', 'slump', 'slumps',
  'slumped', 'decline', 'declines', 'declined', 'sell', 'sell-off', 'selloff',
  'downgrade', 'downgrades', 'downgraded', 'underperform', 'miss', 'misses', 'missed',
  'loss', 'losses', 'deficit', 'layoff', 'layoffs', 'cut', 'cuts', 'fear',
  'recession', 'slowdown', 'contraction', 'bearish', 'bear', 'risk', 'warning',
  'concern', 'concerns', 'weak', 'disappoints', 'disappointing', 'disappointing',
  'inflation', 'tariff', 'tariffs', 'debt', 'default', 'bankruptcy', 'bankrupt',
  'investigation', 'fraud', 'lawsuit', 'fine', 'penalty', 'halt', 'suspended',
  'bubble', 'overvalued', 'overbought', 'volatility', 'uncertainty', 'headwinds',
];

export type Sentiment = 'bullish' | 'bearish' | 'neutral';

export function scoreSentiment(text: string): Sentiment {
  const lower = text.toLowerCase();
  let bullScore = 0;
  let bearScore = 0;

  for (const term of BULLISH_TERMS) {
    if (lower.includes(term)) bullScore++;
  }
  for (const term of BEARISH_TERMS) {
    if (lower.includes(term)) bearScore++;
  }

  if (bullScore === bearScore) return 'neutral';
  return bullScore > bearScore ? 'bullish' : 'bearish';
}

/** Score a list of news items for a specific symbol and return a net sentiment value.
 *  Returns a number in [-10, +10] for use in the scoring engine. */
export function newsScoreForSymbol(
  symbol: string,
  news: { headline: string; summary: string; sentiment?: Sentiment }[]
): number {
  const sym = symbol.replace('.TO', '').toLowerCase();

  // Find items mentioning this symbol or its base ticker
  const relevant = news.filter((n) =>
    n.headline.toLowerCase().includes(sym) ||
    n.summary.toLowerCase().includes(sym)
  );

  if (relevant.length === 0) return 0;

  let score = 0;
  for (const item of relevant.slice(0, 5)) {
    const s = item.sentiment ?? scoreSentiment(item.headline + ' ' + item.summary);
    if (s === 'bullish') score += 2;
    else if (s === 'bearish') score -= 2;
  }

  return Math.max(-10, Math.min(10, score));
}
