import { RefreshCw, Zap, ZapOff } from 'lucide-react';
import { formatRelativeTime } from '../../utils/format';

const INTERVAL_OPTIONS = [
  { label: '1 min', value: 60 * 1000 },
  { label: '5 min', value: 5 * 60 * 1000 },
  { label: '15 min', value: 15 * 60 * 1000 },
  { label: '30 min', value: 30 * 60 * 1000 },
];

export function UpdateButton({
  isRefreshing,
  lastUpdated,
  onRefresh,
  autoRefresh,
  onToggleAutoRefresh,
  intervalMs,
  onChangeInterval,
}: {
  isRefreshing: boolean;
  lastUpdated: number | null;
  onRefresh: () => void;
  autoRefresh: boolean;
  onToggleAutoRefresh: (v: boolean) => void;
  intervalMs: number;
  onChangeInterval: (v: number) => void;
}) {
  return (
    <div className="flex flex-wrap items-center gap-2">
      <button
        onClick={onRefresh}
        disabled={isRefreshing}
        className="flex items-center gap-1.5 rounded-lg bg-zinc-100 px-3 py-1.5 text-xs font-medium text-zinc-900 transition hover:bg-white disabled:opacity-60"
      >
        <RefreshCw size={13} className={isRefreshing ? 'animate-spin' : ''} />
        {isRefreshing ? 'Updating…' : 'Update now'}
      </button>

      <button
        onClick={() => onToggleAutoRefresh(!autoRefresh)}
        className={`flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-medium transition ${
          autoRefresh
            ? 'border-emerald-700 bg-emerald-500/10 text-emerald-300'
            : 'border-zinc-700 text-zinc-400 hover:text-zinc-200'
        }`}
      >
        {autoRefresh ? <Zap size={13} /> : <ZapOff size={13} />}
        Auto-refresh {autoRefresh ? 'on' : 'off'}
      </button>

      {autoRefresh && (
        <select
          value={intervalMs}
          onChange={(e) => onChangeInterval(Number(e.target.value))}
          className="rounded-lg border border-zinc-700 bg-zinc-900 px-2 py-1.5 text-xs text-zinc-300"
        >
          {INTERVAL_OPTIONS.map((opt) => (
            <option key={opt.value} value={opt.value}>
              every {opt.label}
            </option>
          ))}
        </select>
      )}

      <span className="text-[11px] text-zinc-500">Updated {formatRelativeTime(lastUpdated)}</span>
    </div>
  );
}
