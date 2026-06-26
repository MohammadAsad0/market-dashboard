import { useCallback, useEffect, useRef, useState } from 'react';
import type { Quote, SectorSignal, EarningsEvent, NewsItem, CandleSeries, MacroQuote, NewsSourceStatus } from '../types';
import { ALL_SECTORS, INDEX_SYMBOLS, DEFAULT_REFRESH_INTERVAL_MS, STORAGE_KEYS, MACRO_ASSETS } from '../config/constants';
import * as finnhub from '../services/finnhub';
import { fetchAllRssNews } from '../services/rssNews';
import { fetchNewsApiHeadlines } from '../services/newsApi';
import { scoreInstrument, aggregateMoodScore } from '../utils/scoring';
import { readStorage, writeStorage, readRawStorage } from '../services/storage';

export interface MarketSnapshot {
  indices: Record<string, Quote | null>;
  sectors: SectorSignal[];
  earnings: EarningsEvent[];
  news: NewsItem[];
  newsSourceStatuses: NewsSourceStatus[];
  watchlistQuotes: Record<string, Quote | null>;
  watchlistCandles: Record<string, CandleSeries>;
  macro: MacroQuote[];
  moodScore: number;
  lastUpdated: number;
}

interface UseMarketDataOptions {
  watchlistSymbols: string[];
}

export function useMarketData({ watchlistSymbols }: UseMarketDataOptions) {
  const [snapshot, setSnapshot] = useState<MarketSnapshot | null>(() =>
    readStorage<MarketSnapshot | null>(STORAGE_KEYS.cachedSnapshot, null)
  );
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [autoRefresh, setAutoRefresh] = useState(() => readStorage(STORAGE_KEYS.autoRefresh, false));
  const [intervalMs, setIntervalMs] = useState(() =>
    readStorage(STORAGE_KEYS.autoRefreshInterval, DEFAULT_REFRESH_INTERVAL_MS)
  );

  const watchlistRef = useRef(watchlistSymbols);
  watchlistRef.current = watchlistSymbols;

  const refresh = useCallback(async () => {
    const apiKey = readRawStorage(STORAGE_KEYS.finnhubKey, '');
    if (!apiKey) {
      setError('Add a free Finnhub API key in Settings to start fetching live data.');
      return;
    }

    setIsRefreshing(true);
    setError(null);

    try {
      const sectorSymbols = ALL_SECTORS.map((s) => s.etfSymbol);
      const indexSymbols = Object.values(INDEX_SYMBOLS);
      const watchSymbols = watchlistRef.current;
      const macroSymbols = MACRO_ASSETS.map((m) => m.symbol);
      const newsApiKey = readRawStorage(STORAGE_KEYS.newsApiKey, '');

      // Fire all fetches in parallel
      const [
        sectorQuotes,
        indexQuotes,
        watchQuotes,
        macroQuotesRaw,
        earnings,
        finnhubNews,
        rssResult,
        newsApiItems,
      ] = await Promise.all([
        finnhub.getQuotes(sectorSymbols, apiKey),
        finnhub.getQuotes(indexSymbols, apiKey),
        finnhub.getQuotes(watchSymbols, apiKey),
        finnhub.getQuotes(macroSymbols, apiKey).catch((): Record<string, Quote | null> => ({})),
        finnhub
          .getEarningsCalendar(
            apiKey,
            new Date().toISOString().slice(0, 10),
            new Date(Date.now() + 9 * 24 * 60 * 60 * 1000).toISOString().slice(0, 10)
          )
          .catch(() => []),
        finnhub.getGeneralNews(apiKey).catch((): NewsItem[] => []),
        fetchAllRssNews().catch(() => ({ items: [] as NewsItem[], statuses: [] as NewsSourceStatus[] })),
        fetchNewsApiHeadlines(newsApiKey).catch((): NewsItem[] => []),
      ]);

      // Candles only for watchlist (keeps call volume sane on the free tier)
      const candleEntries = await Promise.all(
        watchSymbols.map(async (sym) => {
          try {
            const series = await finnhub.getDailyCandles(sym, apiKey, 90);
            return [sym, series] as const;
          } catch {
            return [sym, { symbol: sym, points: [] }] as const;
          }
        })
      );
      const watchlistCandles: Record<string, CandleSeries> = Object.fromEntries(candleEntries);

      // Build macro quotes list
      const macro: MacroQuote[] = MACRO_ASSETS.flatMap((def) => {
        const q = macroQuotesRaw[def.symbol];
        if (!q || q.price === 0) return [];
        return [{
          symbol: def.symbol,
          label: def.label,
          price: q.price,
          change: q.change,
          changePercent: q.changePercent,
          category: def.category,
        }];
      });

      // Sectors
      const sectors: SectorSignal[] = ALL_SECTORS.map((def) => {
        const quote = sectorQuotes[def.etfSymbol] ?? null;
        const { score, signal, rationale } = scoreInstrument(quote, []);
        return { ...def, quote, score, signal, note: rationale };
      });

      const moodScore = aggregateMoodScore(
        sectors.filter((s) => s.country === 'US').map((s) => s.score),
        indexQuotes[INDEX_SYMBOLS.vix] ?? null
      );

      // Merge all news, deduplicate by URL, sort newest-first
      const allNewsRaw: NewsItem[] = [
        ...finnhubNews,
        ...rssResult.items,
        ...newsApiItems,
      ];
      const seenUrls = new Set<string>();
      const news: NewsItem[] = allNewsRaw
        .filter((n) => {
          if (!n.url || seenUrls.has(n.url)) return false;
          seenUrls.add(n.url);
          return true;
        })
        .sort((a, b) => b.datetime - a.datetime)
        .slice(0, 100);

      // Build source statuses
      const newsSourceStatuses: NewsSourceStatus[] = [
        {
          sourceId: 'Finnhub',
          label: 'Finnhub',
          ok: finnhubNews.length > 0,
          count: finnhubNews.length,
        },
        ...rssResult.statuses,
        ...(newsApiKey
          ? [{
              sourceId: 'NewsAPI',
              label: 'NewsAPI (Bloomberg/WSJ/FT)',
              ok: newsApiItems.length > 0,
              count: newsApiItems.length,
            }]
          : []),
      ];

      const next: MarketSnapshot = {
        indices: indexQuotes,
        sectors,
        earnings,
        news,
        newsSourceStatuses,
        watchlistQuotes: watchQuotes,
        watchlistCandles,
        macro,
        moodScore,
        lastUpdated: Date.now(),
      };

      setSnapshot(next);
      writeStorage(STORAGE_KEYS.cachedSnapshot, next);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Unknown error while refreshing data.');
    } finally {
      setIsRefreshing(false);
    }
  }, []);

  // Auto-refresh timer
  useEffect(() => {
    writeStorage(STORAGE_KEYS.autoRefresh, autoRefresh);
    writeStorage(STORAGE_KEYS.autoRefreshInterval, intervalMs);
    if (!autoRefresh) return;
    const id = setInterval(() => {
      refresh();
    }, intervalMs);
    return () => clearInterval(id);
  }, [autoRefresh, intervalMs, refresh]);

  return {
    snapshot,
    isRefreshing,
    error,
    refresh,
    autoRefresh,
    setAutoRefresh,
    intervalMs,
    setIntervalMs,
  };
}
