import { useState } from 'react';
import { Sparkles, Loader2 } from 'lucide-react';
import { Card } from '../common/Card';
import { generateAnalysis, type AIAnalystOutput } from '../../services/aiAnalyst';
import { readRawStorage, readStorage, writeStorage } from '../../services/storage';
import { STORAGE_KEYS } from '../../config/constants';
import type { MarketSnapshot } from '../../hooks/useMarketData';
import { formatRelativeTime } from '../../utils/format';

export function AIAnalyst({ snapshot }: { snapshot: MarketSnapshot | null }) {
  const [enabled, setEnabled] = useState(() => readStorage(STORAGE_KEYS.aiAnalystEnabled, false));
  const [output, setOutput] = useState<AIAnalystOutput | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const toggle = (v: boolean) => {
    setEnabled(v);
    writeStorage(STORAGE_KEYS.aiAnalystEnabled, v);
  };

  const run = async () => {
    const apiKey = readRawStorage(STORAGE_KEYS.anthropicKey, '');
    if (!apiKey) {
      setError('Add your Anthropic API key in Settings to use the AI Analyst.');
      return;
    }
    if (!snapshot) {
      setError('Fetch live data first (click Update now) before running the AI Analyst.');
      return;
    }
    setLoading(true);
    setError(null);
    try {
      const result = await generateAnalysis(apiKey, 'claude-haiku-4-5-20251001', {
        moodScore: snapshot.moodScore,
        indices: snapshot.indices,
        sectors: snapshot.sectors,
        watchlistQuotes: snapshot.watchlistQuotes,
      });
      setOutput(result);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'AI Analyst request failed.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Card
      title="AI Analyst (optional)"
      action={
        <label className="flex items-center gap-2 text-xs text-zinc-400">
          <input type="checkbox" checked={enabled} onChange={(e) => toggle(e.target.checked)} className="accent-zinc-300" />
          Enabled
        </label>
      }
    >
      {!enabled ? (
        <p className="py-4 text-center text-xs text-zinc-500">
          Enable this panel and add your own Anthropic API key in Settings to get automatic AI commentary on live
          data — billed to your own API account (a Haiku call costs a fraction of a cent), with zero claude.ai chat
          tokens used.
        </p>
      ) : (
        <div>
          <div className="mb-3 flex items-center justify-between">
            <button
              onClick={run}
              disabled={loading}
              className="flex items-center gap-1.5 rounded-lg bg-zinc-100 px-3 py-1.5 text-xs font-medium text-zinc-900 hover:bg-white disabled:opacity-60"
            >
              {loading ? <Loader2 size={13} className="animate-spin" /> : <Sparkles size={13} />}
              {loading ? 'Analyzing…' : 'Generate analysis'}
            </button>
            {output && <span className="text-[11px] text-zinc-500">Generated {formatRelativeTime(output.generatedAt)}</span>}
          </div>

          {error && <p className="mb-2 text-xs text-red-400">{error}</p>}

          {output && (
            <div className="space-y-3 text-sm">
              <p className="leading-relaxed text-zinc-200">{output.summary}</p>
              {output.opportunities.length > 0 && (
                <div>
                  <p className="mb-1 text-[11px] font-medium uppercase tracking-wide text-emerald-400">Opportunities</p>
                  <ul className="list-inside list-disc space-y-0.5 text-xs text-zinc-300">
                    {output.opportunities.map((o, i) => (
                      <li key={i}>{o}</li>
                    ))}
                  </ul>
                </div>
              )}
              {output.risks.length > 0 && (
                <div>
                  <p className="mb-1 text-[11px] font-medium uppercase tracking-wide text-red-400">Risks</p>
                  <ul className="list-inside list-disc space-y-0.5 text-xs text-zinc-300">
                    {output.risks.map((r, i) => (
                      <li key={i}>{r}</li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
          )}
        </div>
      )}
    </Card>
  );
}
