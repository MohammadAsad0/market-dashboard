import { useState, useMemo } from 'react';
import { Search, CheckCircle2, XCircle, Loader2 } from 'lucide-react';
import type { NewsItem, NewsSourceStatus } from '../../types';
import { Card } from '../common/Card';
import { formatRelativeTime } from '../../utils/format';
import { RSS_SOURCE_IDS } from '../../services/rssNews';

// ---------------------------------------------------------------------------
// Source colour map
// ---------------------------------------------------------------------------
const SOURCE_COLORS: Record<string, string> = {
  'Yahoo Finance':   'bg-purple-900/60 text-purple-300 border-purple-700/50',
  'Bloomberg':       'bg-blue-900/60 text-blue-300 border-blue-700/50',
  'WSJ':             'bg-red-900/60 text-red-300 border-red-700/50',
  'Financial Times': 'bg-pink-900/60 text-pink-300 border-pink-700/50',
  'Financial Post':  'bg-orange-900/60 text-orange-300 border-orange-700/50',
  'Reuters':         'bg-amber-900/60 text-amber-300 border-amber-700/50',
  'CNBC':            'bg-yellow-900/60 text-yellow-300 border-yellow-700/50',
  'MarketWatch':     'bg-green-900/60 text-green-300 border-green-700/50',
  'Investopedia':    'bg-teal-900/60 text-teal-300 border-teal-700/50',
};

function sourceBadgeClass(source: string): string {
  return SOURCE_COLORS[source] ?? 'bg-zinc-800/60 text-zinc-400 border-zinc-700/50';
}

const SENTIMENT_DOT: Record<string, string> = {
  bullish: 'bg-emerald-400',
  bearish: 'bg-red-400',
  neutral: 'bg-zinc-600',
};

// ---------------------------------------------------------------------------
// Source status bar
// ---------------------------------------------------------------------------

function SourceStatusBar({ statuses }: { statuses: NewsSourceStatus[] }) {
  if (statuses.length === 0) return null;
  return (
    <div className="mb-3 flex flex-wrap gap-1.5">
      {statuses.map((s) => (
        <span
          key={s.sourceId}
          title={s.error ?? `${s.count} articles`}
          className={`flex items-center gap-1 rounded-full border px-2 py-0.5 text-[10px] font-medium ${
            s.ok
              ? 'border-zinc-700 bg-zinc-800/60 text-zinc-400'
              : 'border-red-800/50 bg-red-900/20 text-red-400'
          }`}
        >
          {s.ok ? (
            <CheckCircle2 size={9} className="text-emerald-400" />
          ) : (
            <XCircle size={9} className="text-red-400" />
          )}
          {s.label}
          {s.ok && <span className="opacity-60">({s.count})</span>}
        </span>
      ))}
    </div>
  );
}

// ---------------------------------------------------------------------------
// Filter pills
// ---------------------------------------------------------------------------

const ALL_FILTER = 'All';
const FILTER_OPTIONS = [ALL_FILTER, ...RSS_SOURCE_IDS, 'Finnhub'];

// ---------------------------------------------------------------------------
// Component
// ---------------------------------------------------------------------------

export function NewsFeed({
  news,
  statuses,
  isLoading,
}: {
  news: NewsItem[];
  statuses: NewsSourceStatus[];
  isLoading?: boolean;
}) {
  const [activeFilter, setActiveFilter] = useState<string>(ALL_FILTER);
  const [query, setQuery] = useState('');

  const presentSources = useMemo(() => new Set(news.map((n) => n.source)), [news]);
  const visibleFilters = FILTER_OPTIONS.filter((f) => f === ALL_FILTER || presentSources.has(f));

  const filtered = useMemo(() => {
    let result = activeFilter === ALL_FILTER ? news : news.filter((n) => n.source === activeFilter);
    if (query.trim()) {
      const q = query.toLowerCase();
      result = result.filter(
        (n) =>
          n.headline.toLowerCase().includes(q) ||
          n.summary.toLowerCase().includes(q) ||
          n.source.toLowerCase().includes(q)
      );
    }
    return result;
  }, [news, activeFilter, query]);

  return (
    <Card title="Market News">
      {/* Source health status */}
      {statuses.length > 0 && <SourceStatusBar statuses={statuses} />}

      {/* Search bar */}
      <div className="relative mb-3">
        <Search size={13} className="absolute left-2.5 top-1/2 -translate-y-1/2 text-zinc-500" />
        <input
          type="text"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search headlines…"
          className="w-full rounded-lg border border-zinc-700 bg-zinc-950 py-2 pl-7 pr-3 text-sm text-zinc-200 placeholder:text-zinc-600 focus:border-zinc-500 focus:outline-none"
        />
      </div>

      {/* Source filter pills */}
      {news.length > 0 && (
        <div className="mb-3 flex flex-wrap gap-1.5">
          {visibleFilters.map((f) => {
            const count = f === ALL_FILTER ? news.length : news.filter((n) => n.source === f).length;
            return (
              <button
                key={f}
                onClick={() => setActiveFilter(f)}
                className={`rounded-full border px-2.5 py-0.5 text-[11px] font-medium transition ${
                  activeFilter === f
                    ? f === ALL_FILTER
                      ? 'border-zinc-500 bg-zinc-700 text-zinc-100'
                      : sourceBadgeClass(f)
                    : 'border-zinc-700/50 bg-zinc-800/40 text-zinc-500 hover:border-zinc-600 hover:text-zinc-300'
                }`}
              >
                {f} <span className="opacity-60">({count})</span>
              </button>
            );
          })}
        </div>
      )}

      {/* Loading state */}
      {isLoading && (
        <div className="flex items-center justify-center gap-2 py-4 text-xs text-zinc-500">
          <Loader2 size={13} className="animate-spin" /> Loading news…
        </div>
      )}

      {/* Empty states */}
      {!isLoading && filtered.length === 0 && news.length === 0 && (
        <p className="py-6 text-center text-sm text-zinc-500">No news yet — click Update now.</p>
      )}
      {!isLoading && filtered.length === 0 && news.length > 0 && (
        <p className="py-4 text-center text-sm text-zinc-500">
          No results for "{query || activeFilter}".
        </p>
      )}

      {/* News list */}
      {filtered.length > 0 && (
        <div className="max-h-[42rem] space-y-2 overflow-y-auto pr-1">
          {filtered.map((item) => (
            <a
              key={item.id}
              href={item.url}
              target="_blank"
              rel="noopener noreferrer"
              className="group flex gap-3 rounded-lg border border-zinc-800 p-2.5 transition hover:border-zinc-700 hover:bg-zinc-800/40"
            >
              {/* Thumbnail */}
              {item.thumbnail && (
                <img
                  src={item.thumbnail}
                  alt=""
                  className="h-14 w-20 shrink-0 rounded object-cover opacity-80 group-hover:opacity-100"
                  onError={(e) => { (e.target as HTMLImageElement).style.display = 'none'; }}
                />
              )}

              <div className="min-w-0 flex-1">
                {/* Meta row */}
                <div className="mb-1 flex items-center gap-2 flex-wrap">
                  <span
                    className={`rounded border px-1.5 py-px text-[10px] font-semibold uppercase tracking-wide shrink-0 ${sourceBadgeClass(item.source)}`}
                  >
                    {item.source}
                  </span>
                  {item.sentiment && (
                    <span
                      className={`h-1.5 w-1.5 rounded-full shrink-0 ${SENTIMENT_DOT[item.sentiment] ?? 'bg-zinc-600'}`}
                      title={item.sentiment}
                    />
                  )}
                  <span className="ml-auto text-[11px] text-zinc-500 shrink-0">
                    {formatRelativeTime(item.datetime * 1000)}
                  </span>
                </div>

                {/* Headline */}
                <p className="text-[13px] leading-snug text-zinc-200 line-clamp-2">{item.headline}</p>

                {/* Summary */}
                {item.summary && item.summary.length > 10 && (
                  <p className="mt-1 line-clamp-2 text-[11px] leading-relaxed text-zinc-500">
                    {item.summary}
                  </p>
                )}
              </div>
            </a>
          ))}
        </div>
      )}

      {/* Result count */}
      {filtered.length > 0 && (
        <p className="mt-2 text-right text-[10px] text-zinc-600">
          {filtered.length} article{filtered.length !== 1 ? 's' : ''}
          {query ? ` matching "${query}"` : activeFilter !== ALL_FILTER ? ` from ${activeFilter}` : ''}
        </p>
      )}
    </Card>
  );
}
