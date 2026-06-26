export type TabId = 'mood' | 'sectors' | 'macro' | 'earnings' | 'watchlist' | 'recommendations' | 'news';

const TABS: { id: TabId; label: string }[] = [
  { id: 'mood',            label: '📊 Market Mood'    },
  { id: 'sectors',         label: '🧭 Sectors'         },
  { id: 'macro',           label: '🌐 Macro'           },
  { id: 'earnings',        label: '📅 Earnings'        },
  { id: 'recommendations', label: '🎯 Recommendations' },
  { id: 'watchlist',       label: '⭐ Watchlist'       },
  { id: 'news',            label: '📰 News'            },
];

export function Tabs({ active, onChange }: { active: TabId; onChange: (id: TabId) => void }) {
  return (
    <nav className="flex gap-1 overflow-x-auto border-b border-zinc-800 px-4 sm:px-6">
      {TABS.map((tab) => (
        <button
          key={tab.id}
          onClick={() => onChange(tab.id)}
          className={`whitespace-nowrap border-b-2 px-3 py-2.5 text-sm font-medium transition ${
            active === tab.id
              ? 'border-zinc-100 text-zinc-100'
              : 'border-transparent text-zinc-500 hover:text-zinc-300'
          }`}
        >
          {tab.label}
        </button>
      ))}
    </nav>
  );
}
