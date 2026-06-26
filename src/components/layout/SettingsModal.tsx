import { useState } from 'react';
import { X, ExternalLink, CheckCircle2, XCircle, Loader2 } from 'lucide-react';
import { STORAGE_KEYS } from '../../config/constants';
import { readRawStorage, writeRawStorage } from '../../services/storage';
import { validateApiKey } from '../../services/finnhub';

export function SettingsModal({ onClose }: { onClose: () => void }) {
  const [finnhubKey, setFinnhubKey] = useState(() => readRawStorage(STORAGE_KEYS.finnhubKey, ''));
  const [anthropicKey, setAnthropicKey] = useState(() => readRawStorage(STORAGE_KEYS.anthropicKey, ''));
  const [validating, setValidating] = useState(false);
  const [valid, setValid] = useState<boolean | null>(null);

  const save = () => {
    writeRawStorage(STORAGE_KEYS.finnhubKey, finnhubKey.trim());
    writeRawStorage(STORAGE_KEYS.anthropicKey, anthropicKey.trim());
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
      <div className="w-full max-w-lg rounded-xl border border-zinc-800 bg-zinc-900 p-5">
        <div className="mb-4 flex items-center justify-between">
          <h2 className="text-base font-medium text-zinc-100">Settings</h2>
          <button onClick={onClose} className="text-zinc-500 hover:text-zinc-200">
            <X size={18} />
          </button>
        </div>

        <div className="space-y-5">
          <div>
            <label className="mb-1 block text-xs font-medium text-zinc-300">Finnhub API key (required)</label>
            <p className="mb-2 text-[11px] text-zinc-500">
              Free tier, 60 calls/min — enough for this dashboard.{' '}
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

          <div>
            <label className="mb-1 block text-xs font-medium text-zinc-300">Anthropic API key (optional, for AI Analyst)</label>
            <p className="mb-2 text-[11px] text-zinc-500">
              Only needed if you enable the AI Analyst panel. Billed to your own account — separate from any
              claude.ai subscription.{' '}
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
            Keys are stored only in this browser's localStorage — they are never sent anywhere except directly to
            Finnhub or Anthropic's APIs. Don't deploy a public copy of this app with your own keys saved in it.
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
