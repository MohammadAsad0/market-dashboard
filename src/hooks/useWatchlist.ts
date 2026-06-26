import { useCallback, useState } from 'react';
import type { WatchlistItem } from '../types';
import { DEFAULT_WATCHLIST, STORAGE_KEYS } from '../config/constants';
import { readStorage, writeStorage } from '../services/storage';

function seedWatchlist(): WatchlistItem[] {
  return DEFAULT_WATCHLIST.map((d) => ({ ...d, addedAt: Date.now() }));
}

export function useWatchlist() {
  const [items, setItems] = useState<WatchlistItem[]>(() =>
    readStorage<WatchlistItem[]>(STORAGE_KEYS.watchlist, seedWatchlist())
  );

  const persist = useCallback((next: WatchlistItem[]) => {
    setItems(next);
    writeStorage(STORAGE_KEYS.watchlist, next);
  }, []);

  const addSymbol = useCallback(
    (symbol: string, name: string, country: 'US' | 'CA') => {
      const upper = symbol.trim().toUpperCase();
      if (!upper) return;
      if (items.some((i) => i.symbol === upper)) return;
      persist([...items, { symbol: upper, name: name || upper, country, addedAt: Date.now() }]);
    },
    [items, persist]
  );

  const removeSymbol = useCallback(
    (symbol: string) => {
      persist(items.filter((i) => i.symbol !== symbol));
    },
    [items, persist]
  );

  const isWatched = useCallback((symbol: string) => items.some((i) => i.symbol === symbol), [items]);

  return {
    items,
    symbols: items.map((i) => i.symbol),
    addSymbol,
    removeSymbol,
    isWatched,
  };
}
