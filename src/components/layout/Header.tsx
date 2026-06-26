import { Settings, LineChart } from 'lucide-react';
import { UpdateButton } from '../common/UpdateButton';

export function Header({
  isRefreshing,
  lastUpdated,
  onRefresh,
  autoRefresh,
  onToggleAutoRefresh,
  intervalMs,
  onChangeInterval,
  onOpenSettings,
}: {
  isRefreshing: boolean;
  lastUpdated: number | null;
  onRefresh: () => void;
  autoRefresh: boolean;
  onToggleAutoRefresh: (v: boolean) => void;
  intervalMs: number;
  onChangeInterval: (v: number) => void;
  onOpenSettings: () => void;
}) {
  return (
    <header className="flex flex-wrap items-center justify-between gap-3 border-b border-zinc-800 px-4 py-3 sm:px-6">
      <div className="flex items-center gap-2">
        <LineChart size={20} className="text-zinc-300" />
        <h1 className="text-base font-semibold text-zinc-100">Market Command Centre</h1>
      </div>
      <div className="flex items-center gap-2">
        <UpdateButton
          isRefreshing={isRefreshing}
          lastUpdated={lastUpdated}
          onRefresh={onRefresh}
          autoRefresh={autoRefresh}
          onToggleAutoRefresh={onToggleAutoRefresh}
          intervalMs={intervalMs}
          onChangeInterval={onChangeInterval}
        />
        <button
          onClick={onOpenSettings}
          className="rounded-lg border border-zinc-700 p-2 text-zinc-400 hover:text-zinc-200"
          aria-label="Settings"
        >
          <Settings size={15} />
        </button>
      </div>
    </header>
  );
}
