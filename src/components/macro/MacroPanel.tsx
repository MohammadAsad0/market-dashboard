import type { MacroQuote } from '../../types';
import { Card } from '../common/Card';
import { formatPercent } from '../../utils/format';

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

function formatPrice(price: number, category: MacroQuote['category']): string {
  if (category === 'forex') {
    return price.toFixed(4);
  }
  if (price >= 1000) {
    return price.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  }
  return price.toFixed(2);
}

const CATEGORY_LABELS: Record<MacroQuote['category'], string> = {
  commodity: 'Commodities',
  crypto: 'Crypto',
  forex: 'Currencies (vs USD)',
};

const CATEGORY_ORDER: MacroQuote['category'][] = ['commodity', 'crypto', 'forex'];

// ---------------------------------------------------------------------------
// Single tile
// ---------------------------------------------------------------------------

function MacroTile({ item }: { item: MacroQuote }) {
  const positive = item.changePercent >= 0;
  const neutral = Math.abs(item.changePercent) < 0.01;

  return (
    <div className="flex flex-col gap-0.5 rounded-lg border border-zinc-800 bg-zinc-900 px-3 py-2.5 min-w-[120px]">
      <span className="text-[11px] text-zinc-500 truncate">{item.label}</span>
      <span className="font-mono text-sm font-semibold text-zinc-100">
        {formatPrice(item.price, item.category)}
      </span>
      <span
        className={`text-[11px] font-medium ${
          neutral
            ? 'text-zinc-500'
            : positive
            ? 'text-emerald-400'
            : 'text-red-400'
        }`}
      >
        {positive && !neutral ? '+' : ''}
        {formatPercent(item.changePercent)}
      </span>
    </div>
  );
}

// ---------------------------------------------------------------------------
// Panel
// ---------------------------------------------------------------------------

export function MacroPanel({ macro }: { macro: MacroQuote[] }) {
  if (macro.length === 0) {
    return (
      <Card title="Macro Overview">
        <p className="py-4 text-center text-sm text-zinc-500">
          No macro data yet — click Update now.
        </p>
      </Card>
    );
  }

  const grouped = CATEGORY_ORDER.reduce<Record<string, MacroQuote[]>>((acc, cat) => {
    acc[cat] = macro.filter((m) => m.category === cat);
    return acc;
  }, {});

  return (
    <div className="space-y-4">
      {CATEGORY_ORDER.filter((cat) => grouped[cat].length > 0).map((cat) => (
        <Card key={cat} title={CATEGORY_LABELS[cat]}>
          <div className="flex flex-wrap gap-2">
            {grouped[cat].map((item) => (
              <MacroTile key={item.symbol} item={item} />
            ))}
          </div>
        </Card>
      ))}
    </div>
  );
}
