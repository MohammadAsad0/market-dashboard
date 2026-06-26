import { useState } from 'react';
import type { SectorSignal, Country } from '../../types';
import { Card } from '../common/Card';
import { SignalBadge } from '../common/Badge';
import { formatPercent } from '../../utils/format';
import { SIGNAL_COLORS } from '../../utils/scoring';

function SectorCard({ sector }: { sector: SectorSignal }) {
  const positive = (sector.quote?.changePercent ?? 0) >= 0;
  const barColor = SIGNAL_COLORS[sector.signal].bar;
  return (
    <div className="rounded-lg border border-zinc-800 bg-zinc-900 p-3">
      <div className="mb-1.5 flex items-center justify-between">
        <span className="text-[13px] font-medium text-zinc-200">{sector.name}</span>
        <SignalBadge signal={sector.signal} />
      </div>
      <div className="mb-1 flex items-center justify-between text-[11px] text-zinc-500">
        <span>{sector.etfSymbol}</span>
        <span className={positive ? 'text-emerald-400' : 'text-red-400'}>
          {sector.quote ? formatPercent(sector.quote.changePercent) : '—'}
        </span>
      </div>
      <p className="mb-2 text-[11px] leading-snug text-zinc-500">{sector.note}</p>
      <div className="h-1.5 w-full rounded-full bg-zinc-800">
        <div className={`h-1.5 rounded-full ${barColor}`} style={{ width: `${sector.score}%` }} />
      </div>
    </div>
  );
}

export function SectorGrid({ sectors }: { sectors: SectorSignal[] }) {
  const [country, setCountry] = useState<Country>('US');
  const filtered = sectors.filter((s) => s.country === country);

  return (
    <Card
      title="Sector Signals"
      action={
        <div className="flex gap-1">
          {(['US', 'CA'] as Country[]).map((c) => (
            <button
              key={c}
              onClick={() => setCountry(c)}
              className={`rounded-md px-2.5 py-1 text-xs font-medium transition ${
                country === c ? 'bg-zinc-100 text-zinc-900' : 'text-zinc-400 hover:text-zinc-200'
              }`}
            >
              {c === 'US' ? '🇺🇸 US' : '🇨🇦 Canada'}
            </button>
          ))}
        </div>
      }
    >
      {filtered.length === 0 ? (
        <p className="py-6 text-center text-sm text-zinc-500">No data yet — click Update now.</p>
      ) : (
        <div className="grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-4">
          {filtered.map((s) => (
            <SectorCard key={s.id} sector={s} />
          ))}
        </div>
      )}
    </Card>
  );
}
