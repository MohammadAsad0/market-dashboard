import { useMemo, useState } from 'react';
import { ChevronDown, ChevronUp, TrendingUp, TrendingDown, Minus } from 'lucide-react';
import type { Quote, CandleSeries, WatchlistItem, NewsItem } from '../../types';
import { Card } from '../common/Card';
import { SignalBadge } from '../common/Badge';
import { formatCurrency, formatPercent, formatRelativeTime } from '../../utils/format';
import { scoreInstrument } from '../../utils/scoring';
import { newsScoreForSymbol, scoreSentiment } from '../../utils/sentiment';

// ---------------------------------------------------------------------------
// Source colour map (same as NewsFeed)
// ---------------------------------------------------------------------------
const SOURCE_COLORS: Record<string, string> = {
  'Yahoo Finance':   'text-purple-400',
  'Bloomberg':       'text-blue-400',
  'WSJ':             'text-red-400',
  'Financial Times': 'text-pink-400',
  'Financial Post':  'text-orange-400',
  'Reuters':         'text-amber-400',
  'CNBC':            'text-yellow-400',
  'MarketWatch':     'text-green-400',
};

function sourceColor(source: string): string {
  return SOURCE_COLORS[source] ?? 'text-zinc-500';
}

function SentimentIcon({ headline, summary }: { headline: string; summary: string }) {
  const s = scoreSentiment(headline + ' ' + summary);
  if (s === 'bullish') return <TrendingUp size={11} className="text-emerald-400 shrink-0" />;
  if (s === 'bearish') return <TrendingDown size={11} className="text-red-400 shrink-0" />;
  return <Minus size={11} className="text-zinc-500 shrink-0" />;
}

// ---------------------------------------------------------------------------
// Expand/collapse card for a single stock
// ---------------------------------------------------------------------------

function RecommendationCard({
  item,
  quote,
  score,
  signal,
  rationale,
  newsScore,
  relatedNews,
}: {
  item: WatchlistItem;
  quote: Quote | null;
  score: number;
  signal: ReturnType<typeof scoreInstrument>['signal'];
  rationale: string;
  newsScore: number;
  relatedNews: NewsItem[];
}) {
  const [expanded, setExpanded] = useState(false);
  const positive = (quote?.changePercent ?? 0) >= 0;

  // Score bar colour
  const barColor =
    score >= 70 ? 'bg-emerald-500' :
    score >= 55 ? 'bg-green-500' :
    score >= 40 ? 'bg-zinc-500' :
    score >= 25 ? 'bg-amber-500' :
    'bg-red-500';

  return (
    <div className="rounded-lg border border-zinc-800 overflow-hidden">
      {/* Header row */}
      <button
        onClick={() => setExpanded((v) => !v)}
        className="w-full text-left px-3 py-2.5 hover:bg-zinc-800/40 transition"
      >
        <div className="flex items-center gap-3">
          {/* Symbol + name */}
          <div className="min-w-0 flex-1">
            <div className="flex items-center gap-2 flex-wrap">
              <span className="font-mono text-sm font-semibold text-zinc-100">{item.symbol}</span>
              <span className="text-[11px] text-zinc-500 truncate max-w-[140px] sm:max-w-xs">{item.name}</span>
            </div>
            <div className="mt-0.5 text-[11px] text-zinc-500 truncate">{rationale}</div>
          </div>

          {/* Price + change */}
          <div className="flex items-center gap-2 shrink-0">
            <span className="text-sm font-mono text-zinc-200">{quote ? formatCurrency(quote.price) : '—'}</span>
            <span className={`text-xs font-medium ${positive ? 'text-emerald-400' : 'text-red-400'}`}>
              {quote ? formatPercent(quote.changePercent) : '—'}
            </span>
          </div>

          {/* Score bar */}
          <div className="hidden sm:flex flex-col items-end gap-1 w-16 shrink-0">
            <div className="w-full h-1 rounded-full bg-zinc-700">
              <div className={`h-full rounded-full ${barColor}`} style={{ width: `${score}%` }} />
            </div>
            <span className="text-[10px] text-zinc-500 font-mono">{score}/100</span>
          </div>

          {/* News sentiment nudge */}
          {newsScore !== 0 && (
            <span className={`text-[10px] font-medium shrink-0 ${newsScore > 0 ? 'text-emerald-400' : 'text-red-400'}`}>
              news {newsScore > 0 ? '+' : ''}{newsScore}
            </span>
          )}

          <SignalBadge signal={signal} />
          {expanded ? <ChevronUp size={13} className="text-zinc-500 shrink-0" /> : <ChevronDown size={13} className="text-zinc-500 shrink-0" />}
        </div>
      </button>

      {/* Expanded: detailed quote stats + related news */}
      {expanded && (
        <div className="border-t border-zinc-800 px-3 py-3 space-y-3 bg-zinc-900/40">
          {/* Quote detail grid */}
          {quote && (
            <div className="grid grid-cols-3 sm:grid-cols-6 gap-2">
              {[
                ['Open',   formatCurrency(quote.open)],
                ['High',   formatCurrency(quote.high)],
                ['Low',    formatCurrency(quote.low)],
                ['Prev Close', formatCurrency(quote.previousClose)],
                ['Change', `${quote.change >= 0 ? '+' : ''}${formatCurrency(quote.change)}`],
                ['Score',  `${score}/100`],
              ].map(([label, value]) => (
                <div key={label} className="flex flex-col gap-0.5">
                  <span className="text-[10px] text-zinc-500">{label}</span>
                  <span className="text-xs font-mono text-zinc-200">{value}</span>
                </div>
              ))}
            </div>
          )}

          {/* Related news */}
          {relatedNews.length > 0 ? (
            <div>
              <p className="mb-1.5 text-[10px] font-semibold uppercase tracking-wider text-zinc-500">Related news</p>
              <div className="space-y-1.5">
                {relatedNews.map((n) => (
                  <a
                    key={n.id}
                    href={n.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-start gap-1.5 rounded-md border border-zinc-800 p-2 hover:border-zinc-700 hover:bg-zinc-800/40 transition"
                  >
                    <SentimentIcon headline={n.headline} summary={n.summary} />
                    <div className="min-w-0 flex-1">
                      <p className="text-[12px] leading-snug text-zinc-200 line-clamp-2">{n.headline}</p>
                      <p className="mt-0.5 text-[10px] text-zinc-500">
                        <span className={sourceColor(n.source)}>{n.source}</span>
                        {' · '}
                        {formatRelativeTime(n.datetime * 1000)}
                      </p>
                    </div>
                  </a>
                ))}
              </div>
            </div>
          ) : (
            <p className="text-[11px] text-zinc-600 italic">No related news found in current feed.</p>
          )}
        </div>
      )}
    </div>
  );
}

// ---------------------------------------------------------------------------
// Panel
// ---------------------------------------------------------------------------

export function RecommendationsPanel({
  items,
  quotes,
  candles,
  news,
}: {
  items: WatchlistItem[];
  quotes: Record<string, Quote | null>;
  candles: Record<string, CandleSeries>;
  news: NewsItem[];
}) {
  const ranked = useMemo(() => {
    return items
      .map((item) => {
        const quote = quotes[item.symbol] ?? null;
        const series = candles[item.symbol]?.points ?? [];
        const { score, signal, rationale } = scoreInstrument(quote, series);
        const newsScore = newsScoreForSymbol(item.symbol, news);

        // Find related news (headline or summary mentions the symbol)
        const symLower = item.symbol.replace('.TO', '').toLowerCase();
        const nameLower = item.name.toLowerCase().split(' ')[0]; // first word of company name
        const relatedNews = news
          .filter((n) => {
            const text = (n.headline + ' ' + n.summary).toLowerCase();
            return text.includes(symLower) || (nameLower.length > 3 && text.includes(nameLower));
          })
          .slice(0, 4);

        return { item, quote, score, signal, rationale, newsScore, relatedNews };
      })
      .sort((a, b) => b.score - a.score);
  }, [items, quotes, candles, news]);

  return (
    <Card title="Watchlist Recommendations">
      <p className="mb-3 text-[11px] leading-relaxed text-zinc-500">
        Ranked by momentum score (today's move · range position · MAs · RSI) plus a news sentiment
        nudge from the current feed. Click any row to expand details and related articles. Not financial advice.
      </p>
      {ranked.length === 0 ? (
        <p className="py-6 text-center text-sm text-zinc-500">Add tickers to your watchlist to see recommendations.</p>
      ) : (
        <div className="space-y-2">
          {ranked.map(({ item, quote, score, signal, rationale, newsScore, relatedNews }) => (
            <RecommendationCard
              key={item.symbol}
              item={item}
              quote={quote}
              score={score}
              signal={signal}
              rationale={rationale}
              newsScore={newsScore}
              relatedNews={relatedNews}
            />
          ))}
        </div>
      )}
    </Card>
  );
}
