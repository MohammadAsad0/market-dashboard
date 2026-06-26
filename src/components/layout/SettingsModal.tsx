import { useState } from 'react';
import { X, ExternalLink, CheckCircle2, XCircle, Loader2 } from 'lucide-react';
import { STORAGE_KEYS } from '../../config/constants';
import { readRawStorage, writeRawStorage } from '../../services/storage';
import { validateApiKey } from '../../services/finnhub';

export function SettingsModal({ onClose }: { onClose: () => void }) {
  const [finnhubKey, setFinnhubKey] = useState(() => readRawStorage(STORAGE_KEYS.finnhubKey, ''));
  const [anthropicKey, setAnthropicKey] = useState(() => readRawStorage(STORAGE_KEYS.anthropicKey, ''));
  const [newsApiKey, setNewsApiKey] = useState(() => readRawStorage(STORAGE_KEYS.newsApiKey, ''));
  const [validating, setValidating] = useState(false);
  const [valid, setValid] = useState<boolean | null>(null);

  const save = () => {
    writeRawStorage(STORAGE_KEYS.finnhubKey, finnhubKey.trim());
    writeRawStorage(STORAGE_KEYS.anthropicKey, anthropicKey.trim());
    writeRawStorage(STORAGE_KEYS.newsApiKey, newsApiKey.trim());
    onClose();
  };

  const testFinnhub = async () => {
    setValidating(true);
    setValid(null);
    const ok = await validateApiKey(finnhubKey.trim());
    setValid(ok);
    setValidating(false);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4">
      <div className="w-full max-w-lg rounded-xl border border-zinc-800 bg-zinc-900 p-5 max-h-[90vh] overflow-y-auto">
        <div className="mb-4 flex items-center justify-between">
          <h2 className="text-base font-medium text-zinc-100">Settings</h2>
          <button onClick={onClose} className="text-zinc-500 hover:text-zinc-200">
            <X size={18} />
          </button>
        </div>

        <div className="space-y-5">
          {/* ── Finnhub ── */}
          <div>
            <label className="mb-1 block text-xs font-medium text-zinc-300">
              Finnhub API key <span className="text-red-400">*required</span>
            </label>
            <p className="mb-2 text-[11px] text-zinc-500">
              Free tier · 60 calls/min · live quotes, sectors, earnings, news.{' '}
              <a
                href="https://finnhub.io/register"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-0.5 text-blue-400 hover:underline"
              >
                Get a free key <ExternalLink size={10} />
              </a>
            </p>
            <div className="flex gap-2">
              <input
                type="password"
                value={finnhubKey}
                onChange={(e) => setFinnhubKey(e.target.value)}
                placeholder="Paste your Finnhub API key"
                className="flex-1 rounded-lg border border-zinc-700 bg-zinc-950 px-3 py-2 text-sm text-zinc-200 placeholder:text-zinc-600 focus:border-zinc-500 focus:outline-none"
              />
              <button
                onClick={testFinnhub}
                disabled={!finnhubKey || validating}
                className="flex items-center gap-1 rounded-lg border border-zinc-700 px-3 py-2 text-xs text-zinc-300 hover:bg-zinc-800 disabled:opacity-50"
              >
                {validating ? <Loader2 size={13} className="animate-spin" /> : 'Test'}
              </button>
            </div>
            {valid === true && (
              <p className="mt-1 flex items-center gap-1 text-xs text-emerald-400">
                <CheckCircle2 size={13} /> Key works
              </p>
            )}
            {valid === false && (
              <p className="mt-1 flex items-center gap-1 text-xs text-red-400">
                <XCircle size={13} /> Key didn't validate — double check it
              </p>
            )}
          </div>

          {/* ── NewsAPI.org ── */}
          <div>
            <label className="mb-1 block text-xs font-medium text-zinc-300">
              NewsAPI.org key <span className="text-zinc-500">(optional)</span>
            </label>
            <p className="mb-2 text-[11px] text-zinc-500">
              Free developer tier · 100 req/day · unlocks{' '}
              <span className="text-zinc-300">Bloomberg, WSJ, Financial Times</span>{' '}
              headlines (RSS feeds for these are dead or paywalled).{' '}
              <a
                href="https://newsapi.org/register"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-0.5 text-blue-400 hover:underline"
              >
                Get a free key <ExternalLink size={10} />
              </a>
            </p>
            <input
              type="password"
              value={newsApiKey}
              onChange={(e) => setNewsApiKey(e.target.value)}
              placeholder="Paste your NewsAPI key"
              className="w-full rounded-lg border border-zinc-700 bg-zinc-950 px-3 py-2 text-sm text-zinc-200 placeholder:text-zinc-600 focus:border-zinc-500 focus:outline-none"
            />
          </div>

          {/* ── Anthropic ── */}
          <div>
            <label className="mb-1 block text-xs font-medium text-zinc-300">
              Anthropic API key <span className="text-zinc-500">(optional — AI Analyst)</span>
            </label>
            <p className="mb-2 text-[11px] text-zinc-500">
              Powers the AI Analyst panel. Billed to your own account — a Haiku call costs a fraction of a cent.{' '}
              <a
                href="https://console.anthropic.com/settings/keys"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-0.5 text-blue-400 hover:underline"
              >
                Get a key <ExternalLink size={10} />
              </a>
            </p>
            <input
              type="password"
              value={anthropicKey}
              onChange={(e) => setAnthropicKey(e.target.value)}
              placeholder="sk-ant-…"
              className="w-full rounded-lg border border-zinc-700 bg-zinc-950 px-3 py-2 text-sm text-zinc-200 placeholder:text-zinc-600 focus:border-zinc-500 focus:outline-none"
            />
          </div>

          <p className="rounded-lg bg-zinc-800/60 p-2.5 text-[11px] leading-relaxed text-zinc-500">
            All keys are stored only in this browser's localStorage — never sent anywhere except
            directly to the respective API. Don't deploy a public copy of this app with your keys saved.
          </p>
        </div>

        <div className="mt-5 flex justify-end gap-2">
          <button onClick={onClose} className="rounded-lg px-3 py-1.5 text-xs text-zinc-400 hover:text-zinc-200">
            Cancel
          </button>
          <button onClick={save} className="rounded-lg bg-zinc-100 px-4 py-1.5 text-xs font-medium text-zinc-900 hover:bg-white">
            Save
          </button>
        </div>
      </div>
    </div>
  );
}
