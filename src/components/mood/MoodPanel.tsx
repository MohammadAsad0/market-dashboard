import type { Quote } from '../../types';
import { Card } from '../common/Card';
import { MoodGauge } from './MoodGauge';
import { formatCurrency, formatPercent } from '../../utils/format';
import { INDEX_SYMBOLS } from '../../config/constants';

const INDEX_LABELS: Record<string, string> = {
  [INDEX_SYMBOLS.sp500]: 'S&P 500',
  [INDEX_SYMBOLS.nasdaq]: 'Nasdaq',
  [INDEX_SYMBOLS.dow]: 'Dow Jones',
  [INDEX_SYMBOLS.russell]: 'Russell 2000',
  [INDEX_SYMBOLS.vix]: 'VIX',
  [INDEX_SYMBOLS.tsx]: 'S&P/TSX',
};

function IndexTile({ symbol, quote }: { symbol: string; quote: Quote | null | undefined }) {
  const positive = (quote?.changePercent ?? 0) >= 0;
  return (
    <div className="rounded-lg bg-zinc-800/60 px-3 py-2">
      <div className="text-[11px] text-zinc-500">{INDEX_LABELS[symbol] ?? symbol}</div>
      <div className="text-base font-medium text-zinc-100">{quote ? formatCurrency(quote.price) : '—'}</div>
      <div className={`text-[11px] ${positive ? 'text-emerald-400' : 'text-red-400'}`}>
        {quote ? formatPercent(quote.changePercent) : '—'}
      </div>
    </div>
  );
}

export function MoodPanel({ moodScore, indices }: { moodScore: number; indices: Record<string, Quote | null> }) {
  return (
    <Card title="Market Mood">
      <div className="flex flex-col items-center gap-4 sm:flex-row sm:items-start sm:justify-between">
        <MoodGauge score={moodScore} />
        <div className="grid w-full grid-cols-3 gap-2 sm:max-w-md">
          {Object.values(INDEX_SYMBOLS).map((sym) => (
            <IndexTile key={sym} symbol={sym} quote={indices[sym]} />
          ))}
        </div>
      </div>
      <p className="mt-3 text-[11px] leading-relaxed text-zinc-500">
        Mood score is computed from US sector ETF momentum and the VIX — it is a heuristic, not a prediction.
        Calm VIX + broad sector strength pushes the score toward greed; high VIX or broad weakness pushes it toward fear.
      </p>
    </Card>
  );
}
