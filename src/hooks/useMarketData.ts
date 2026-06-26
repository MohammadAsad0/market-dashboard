import { useCallback, useEffect, useRef, useState } from 'react';
import type { Quote, SectorSignal, EarningsEvent, NewsItem, CandleSeries } from '../types';
import { ALL_SECTORS, INDEX_SYMBOLS, DEFAULT_REFRESH_INTERVAL_MS, STORAGE_KEYS } from '../config/constants';
import * as finnhub from '../services/finnhub';
import { scoreInstrument, aggregateMoodScore } from '../utils/scoring';
import { readStorage, writeStorage, readRawStorage } from '../services/storage';

export interface MarketSnapshot {
  indices: Record<string, Quote | null>;
  sectors: SectorSignal[];
  earnings: EarningsEvent[];
  news: NewsItem[];
  watchlistQuotes: Record<string, Quote | null>;
  watchlistCandles: Record<string, CandleSeries>;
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

      const [sectorQuotes, indexQuotes, watchQuotes, earnings, news] = await Promise.all([
        finnhub.getQuotes(sectorSymbols, apiKey),
        finnhub.getQuotes(indexSymbols, apiKey),
        finnhub.getQuotes(watchSymbols, apiKey),
        finnhub
          .getEarningsCalendar(
            apiKey,
            new Date().toISOString().slice(0, 10),
            new Date(Date.now() + 9 * 24 * 60 * 60 * 1000).toISOString().slice(0, 10)
          )
          .catch(() => []),
        finnhub.getGeneralNews(apiKey).catch(() => []),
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

      const sectors: SectorSignal[] = ALL_SECTORS.map((def) => {
        const quote = sectorQuotes[def.etfSymbol] ?? null;
        const { score, signal, rationale } = scoreInstrument(quote, []);
        return { ...def, quote, score, signal, note: rationale };
      });

      const moodScore = aggregateMoodScore(
        sectors.filter((s) => s.country === 'US').map((s) => s.score),
        indexQuotes[INDEX_SYMBOLS.vix] ?? null
      );

      const next: MarketSnapshot = {
        indices: indexQuotes,
        sectors,
        earnings,
        news,
        watchlistQuotes: watchQuotes,
        watchlistCandles,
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
