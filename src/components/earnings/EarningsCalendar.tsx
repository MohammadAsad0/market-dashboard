import { useMemo, useState } from 'react';
import type { EarningsEvent } from '../../types';
import { Card } from '../common/Card';
import { Badge } from '../common/Badge';
import { formatDate, isToday, isTomorrow } from '../../utils/format';

export function EarningsCalendar({ earnings }: { earnings: EarningsEvent[] }) {
  const [search, setSearch] = useState('');
  const [dayFilter, setDayFilter] = useState<'all' | 'today' | 'tomorrow'>('all');

  const filtered = useMemo(() => {
    return earnings
      .filter((e) => e.symbol.toLowerCase().includes(search.toLowerCase()))
      .filter((e) => {
        if (dayFilter === 'today') return isToday(e.date);
        if (dayFilter === 'tomorrow') return isTomorrow(e.date);
        return true;
      })
      .sort((a, b) => a.date.localeCompare(b.date));
  }, [earnings, search, dayFilter]);

  return (
    <Card title="Earnings Calendar (next 9 days)">
      <div className="mb-3 flex flex-wrap items-center gap-2">
        <input
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search ticker…"
          className="w-40 rounded-lg border border-zinc-700 bg-zinc-900 px-2.5 py-1.5 text-xs text-zinc-200 placeholder:text-zinc-600 focus:border-zinc-500 focus:outline-none"
        />
        {(['all', 'today', 'tomorrow'] as const).map((f) => (
          <button
            key={f}
            onClick={() => setDayFilter(f)}
            className={`rounded-md px-2.5 py-1 text-xs font-medium capitalize transition ${
              dayFilter === f ? 'bg-zinc-100 text-zinc-900' : 'text-zinc-400 hover:text-zinc-200'
            }`}
          >
            {f}
          </button>
        ))}
      </div>

      {filtered.length === 0 ? (
        <p className="py-6 text-center text-sm text-zinc-500">
          No earnings events found. Finnhub's free tier covers primarily US-listed names — click Update now to fetch the latest calendar.
        </p>
      ) : (
        <div className="max-h-80 overflow-y-auto">
          <table className="w-full text-left text-xs">
            <thead className="sticky top-0 bg-zinc-900 text-zinc-500">
              <tr>
                <th className="py-1.5 pr-2 font-normal">Symbol</th>
                <th className="py-1.5 pr-2 font-normal">Date</th>
                <th className="py-1.5 pr-2 font-normal">When</th>
                <th className="py-1.5 pr-2 font-normal">EPS Est.</th>
                <th className="py-1.5 font-normal">EPS Actual</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((e, i) => (
                <tr key={`${e.symbol}-${e.date}-${i}`} className="border-t border-zinc-800">
                  <td className="py-1.5 pr-2 font-mono font-medium text-zinc-200">{e.symbol}</td>
                  <td className="py-1.5 pr-2 text-zinc-400">
                    {formatDate(e.date)}
                    {isToday(e.date) && <Badge color="amber">Today</Badge>}
                    {isTomorrow(e.date) && <Badge color="blue">Tomorrow</Badge>}
                  </td>
                  <td className="py-1.5 pr-2 text-zinc-400">{e.when.toUpperCase()}</td>
                  <td className="py-1.5 pr-2 text-zinc-400">{e.epsEstimate ?? '—'}</td>
                  <td className="py-1.5 text-zinc-400">{e.epsActual ?? '—'}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </Card>
  );
}
