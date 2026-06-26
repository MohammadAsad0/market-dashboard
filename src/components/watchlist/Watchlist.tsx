import { useState } from 'react';
import { Star, Trash2, Plus } from 'lucide-react';
import type { Quote, CandleSeries, WatchlistItem } from '../../types';
import { Card } from '../common/Card';
import { SignalBadge } from '../common/Badge';
import { PriceChart } from '../charts/PriceChart';
import { formatCurrency, formatPercent } from '../../utils/format';
import { scoreInstrument } from '../../utils/scoring';

export function Watchlist({
  items,
  quotes,
  candles,
  onAdd,
  onRemove,
}: {
  items: WatchlistItem[];
  quotes: Record<string, Quote | null>;
  candles: Record<string, CandleSeries>;
  onAdd: (symbol: string, name: string, country: 'US' | 'CA') => void;
  onRemove: (symbol: string) => void;
}) {
  const [newSymbol, setNewSymbol] = useState('');
  const [expanded, setExpanded] = useState<string | null>(null);

  const handleAdd = () => {
    if (!newSymbol.trim()) return;
    const country = newSymbol.toUpperCase().endsWith('.TO') ? 'CA' : 'US';
    onAdd(newSymbol, newSymbol.toUpperCase(), country);
    setNewSymbol('');
  };

  return (
    <Card
      title="Watchlist"
      action={
        <div className="flex items-center gap-1.5">
          <input
            value={newSymbol}
            onChange={(e) => setNewSymbol(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && handleAdd()}
            placeholder="Add ticker (e.g. AAPL, SHOP.TO)"
            className="w-44 rounded-lg border border-zinc-700 bg-zinc-900 px-2.5 py-1.5 text-xs text-zinc-200 placeholder:text-zinc-600 focus:border-zinc-500 focus:outline-none"
          />
          <button onClick={handleAdd} className="rounded-lg bg-zinc-100 p-1.5 text-zinc-900 hover:bg-white">
            <Plus size={13} />
          </button>
        </div>
      }
    >
      {items.length === 0 ? (
        <p className="py-6 text-center text-sm text-zinc-500">Your watchlist is empty. Add a ticker above.</p>
      ) : (
        <div className="space-y-1.5">
          {items.map((item) => {
            const quote = quotes[item.symbol] ?? null;
            const series = candles[item.symbol];
            const { signal } = scoreInstrument(quote, series?.points ?? []);
            const positive = (quote?.changePercent ?? 0) >= 0;
            const isOpen = expanded === item.symbol;

            return (
              <div key={item.symbol} className="rounded-lg border border-zinc-800">
                <button
                  onClick={() => setExpanded(isOpen ? null : item.symbol)}
                  className="flex w-full items-center justify-between px-3 py-2 text-left"
                >
                  <div className="flex items-center gap-2">
                    <Star size={13} className="text-amber-400" fill="currentColor" />
                    <span className="font-mono text-sm font-medium text-zinc-100">{item.symbol}</span>
                    <span className="hidden text-xs text-zinc-500 sm:inline">{item.country === 'CA' ? '🇨🇦' : '🇺🇸'}</span>
                  </div>
                  <div className="flex items-center gap-3">
                    <span className="text-sm text-zinc-200">{quote ? formatCurrency(quote.price) : '—'}</span>
                    <span className={`text-xs ${positive ? 'text-emerald-400' : 'text-red-400'}`}>
                      {quote ? formatPercent(quote.changePercent) : '—'}
                    </span>
                    <SignalBadge signal={signal} />
                    <span
                      onClick={(e) => {
                        e.stopPropagation();
                        onRemove(item.symbol);
                      }}
                      className="text-zinc-600 hover:text-red-400"
                    >
                      <Trash2 size={13} />
                    </span>
                  </div>
                </button>
                {isOpen && (
                  <div className="border-t border-zinc-800 p-2">
                    {series ? <PriceChart series={series} height={140} /> : <p className="text-xs text-zinc-500">No chart data.</p>}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </Card>
  );
}
