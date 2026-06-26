import { useState } from 'react';
import { Header } from './components/layout/Header';
import { Tabs, type TabId } from './components/layout/Tabs';
import { SettingsModal } from './components/layout/SettingsModal';
import { MoodPanel } from './components/mood/MoodPanel';
import { SectorGrid } from './components/sectors/SectorGrid';
import { PerformanceBar } from './components/charts/PerformanceBar';
import { EarningsCalendar } from './components/earnings/EarningsCalendar';
import { NewsFeed } from './components/news/NewsFeed';
import { Watchlist } from './components/watchlist/Watchlist';
import { RecommendationsPanel } from './components/recommendations/RecommendationsPanel';
import { MacroPanel } from './components/macro/MacroPanel';
import { AIAnalyst } from './components/analyst/AIAnalyst';
import { useMarketData } from './hooks/useMarketData';
import { useWatchlist } from './hooks/useWatchlist';
import { readRawStorage } from './services/storage';
import { STORAGE_KEYS } from './config/constants';

function App() {
  const [tab, setTab] = useState<TabId>('mood');
  const [settingsOpen, setSettingsOpen] = useState(false);

  const watchlist = useWatchlist();
  const { snapshot, isRefreshing, error, refresh, autoRefresh, setAutoRefresh, intervalMs, setIntervalMs } =
    useMarketData({ watchlistSymbols: watchlist.symbols });

  const hasFinnhubKey = !!readRawStorage(STORAGE_KEYS.finnhubKey, '');

  return (
    <div className="min-h-screen bg-zinc-950 text-zinc-100">
      <Header
        isRefreshing={isRefreshing}
        lastUpdated={snapshot?.lastUpdated ?? null}
        onRefresh={refresh}
        autoRefresh={autoRefresh}
        onToggleAutoRefresh={setAutoRefresh}
        intervalMs={intervalMs}
        onChangeInterval={setIntervalMs}
        onOpenSettings={() => setSettingsOpen(true)}
      />
      <Tabs active={tab} onChange={setTab} />

      <main className="mx-auto max-w-7xl space-y-4 p-4 sm:p-6">
        {!hasFinnhubKey && (
          <div className="rounded-xl border border-amber-700/50 bg-amber-500/10 p-4 text-sm text-amber-300">
            <strong className="font-medium">Welcome!</strong> Add a free{' '}
            <a href="https://finnhub.io/register" target="_blank" rel="noopener noreferrer" className="underline">
              Finnhub API key
            </a>{' '}
            in Settings (top right) to start pulling live data. For Bloomberg / WSJ / FT headlines also add a free{' '}
            <a href="https://newsapi.org/register" target="_blank" rel="noopener noreferrer" className="underline">
              NewsAPI key
            </a>.
          </div>
        )}

        {error && (
          <div className="rounded-xl border border-red-800/50 bg-red-500/10 p-3 text-sm text-red-300">{error}</div>
        )}

        {/* ── Market Mood ── */}
        {tab === 'mood' && snapshot && (
          <>
            <MoodPanel moodScore={snapshot.moodScore} indices={snapshot.indices} />
            <div className="rounded-xl border border-zinc-800 bg-zinc-900/60 p-4">
              <h3 className="mb-3 text-sm font-medium text-zinc-200">Sector Performance (today)</h3>
              <PerformanceBar sectors={snapshot.sectors.filter((s) => s.country === 'US')} />
            </div>
            <AIAnalyst snapshot={snapshot} />
          </>
        )}
        {tab === 'mood' && !snapshot && <EmptyState />}

        {/* ── Sectors ── */}
        {tab === 'sectors' && snapshot && <SectorGrid sectors={snapshot.sectors} />}
        {tab === 'sectors' && !snapshot && <EmptyState />}

        {/* ── Macro ── */}
        {tab === 'macro' && <MacroPanel macro={snapshot?.macro ?? []} />}

        {/* ── Earnings ── */}
        {tab === 'earnings' && <EarningsCalendar earnings={snapshot?.earnings ?? []} />}

        {/* ── Recommendations ── */}
        {tab === 'recommendations' && (
          <RecommendationsPanel
            items={watchlist.items}
            quotes={snapshot?.watchlistQuotes ?? {}}
            candles={snapshot?.watchlistCandles ?? {}}
            news={snapshot?.news ?? []}
          />
        )}

        {/* ── Watchlist ── */}
        {tab === 'watchlist' && (
          <Watchlist
            items={watchlist.items}
            quotes={snapshot?.watchlistQuotes ?? {}}
            candles={snapshot?.watchlistCandles ?? {}}
            onAdd={watchlist.addSymbol}
            onRemove={watchlist.removeSymbol}
          />
        )}

        {/* ── News ── */}
        {tab === 'news' && (
          <NewsFeed
            news={snapshot?.news ?? []}
            statuses={snapshot?.newsSourceStatuses ?? []}
            isLoading={isRefreshing}
          />
        )}
      </main>

      {settingsOpen && <SettingsModal onClose={() => setSettingsOpen(false)} />}
    </div>
  );
}

function EmptyState() {
  return (
    <div className="rounded-xl border border-zinc-800 bg-zinc-900/60 p-10 text-center text-sm text-zinc-500">
      No data yet. Click "Update now" in the header to fetch live market data.
    </div>
  );
}

export default App;
