import { useMemo } from 'react';
import type { Quote, CandleSeries, WatchlistItem } from '../../types';
import { Card } from '../common/Card';
import { SignalBadge } from '../common/Badge';
import { formatCurrency, formatPercent } from '../../utils/format';
import { scoreInstrument } from '../../utils/scoring';

export function RecommendationsPanel({
  items,
  quotes,
  candles,
}: {
  items: WatchlistItem[];
  quotes: Record<string, Quote | null>;
  candles: Record<string, CandleSeries>;
}) {
  const ranked = useMemo(() => {
    return items
      .map((item) => {
        const quote = quotes[item.symbol] ?? null;
        const series = candles[item.symbol]?.points ?? [];
        const result = scoreInstrument(quote, series);
        return { item, quote, ...result };
      })
      .sort((a, b) => b.score - a.score);
  }, [items, quotes, candles]);

  return (
    <Card title="Watchlist Recommendations (rule-based)">
      <p className="mb-3 text-[11px] leading-relaxed text-zinc-500">
        Ranked by a transparent momentum score (today's move, position in range, trend vs moving averages, RSI).
        This is a heuristic signal, not financial advice — pair it with the AI Analyst panel or your own research
        before acting.
      </p>
      {ranked.length === 0 ? (
        <p className="py-6 text-center text-sm text-zinc-500">Add tickers to your watchlist to see recommendations.</p>
      ) : (
        <div className="space-y-2">
          {ranked.map(({ item, quote, score, signal, rationale }) => {
            const positive = (quote?.changePercent ?? 0) >= 0;
            return (
              <div key={item.symbol} className="flex items-center justify-between rounded-lg border border-zinc-800 px-3 py-2">
                <div className="flex items-center gap-3">
                  <span className="font-mono text-sm font-medium text-zinc-100">{item.symbol}</span>
                  <span className="hidden text-xs text-zinc-500 sm:inline">{rationale}</span>
                </div>
                <div className="flex items-center gap-3">
                  <span className="text-sm text-zinc-200">{quote ? formatCurrency(quote.price) : '—'}</span>
                  <span className={`text-xs ${positive ? 'text-emerald-400' : 'text-red-400'}`}>
                    {quote ? formatPercent(quote.changePercent) : '—'}
                  </span>
                  <span className="w-10 text-right text-xs font-medium text-zinc-400">{score}</span>
                  <SignalBadge signal={signal} />
                </div>
              </div>
            );
          })}
        </div>
      )}
    </Card>
  );
}
