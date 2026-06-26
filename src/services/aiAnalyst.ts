// ============================================================================
// Optional "AI Analyst" service.
//
// This calls the Anthropic Messages API DIRECTLY from the browser using the
// user's own API key (from console.anthropic.com). This is what makes
// automatic, scheduled AI commentary possible without ever needing to type
// a prompt in claude.ai — the dashboard talks to the API on its own schedule.
//
// Cost: this is billed to the user's own Anthropic account, separate from
// any claude.ai subscription. A Haiku call with a small prompt costs a
// fraction of a cent. Nothing here uses claude.ai chat tokens.
//
// Security note: storing an API key in localStorage and calling the API
// directly from the browser means the key is visible in devtools on your
// own machine. That's an acceptable tradeoff for a personal dashboard you
// run yourself, but don't deploy this build publicly with your key baked in.
// ============================================================================

import type { Quote, SectorSignal } from '../types';

const ANTHROPIC_URL = 'https://api.anthropic.com/v1/messages';

export interface AIAnalystInput {
  moodScore: number;
  indices: Record<string, Quote | null>;
  sectors: SectorSignal[];
  watchlistQuotes: Record<string, Quote | null>;
}

export interface AIAnalystOutput {
  summary: string;
  risks: string[];
  opportunities: string[];
  generatedAt: number;
}

const SYSTEM_PROMPT = `You are a concise quantitative market analyst writing a short briefing for a retail
investor's personal dashboard. You will be given live price/quote data (no news access). Write:
1. A 2-3 sentence summary of what the numbers suggest about market mood today.
2. Up to 3 short bullet risks.
3. Up to 3 short bullet opportunities, referencing specific sectors/tickers from the data given.
Be measured and avoid hype. Do not claim certainty. Return ONLY valid JSON, no markdown fences, in this shape:
{"summary": "string", "risks": ["string"], "opportunities": ["string"]}`;

export async function generateAnalysis(
  apiKey: string,
  model: string,
  input: AIAnalystInput
): Promise<AIAnalystOutput> {
  const dataDescription = {
    moodScore: input.moodScore,
    indices: Object.fromEntries(
      Object.entries(input.indices).map(([k, v]) => [k, v ? { price: v.price, changePercent: v.changePercent } : null])
    ),
    sectors: input.sectors.map((s) => ({
      name: s.name,
      etf: s.etfSymbol,
      changePercent: s.quote?.changePercent ?? null,
      score: s.score,
    })),
    watchlist: Object.fromEntries(
      Object.entries(input.watchlistQuotes).map(([k, v]) => [k, v ? { price: v.price, changePercent: v.changePercent } : null])
    ),
  };

  const res = await fetch(ANTHROPIC_URL, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'x-api-key': apiKey,
      'anthropic-version': '2023-06-01',
      // Required so api.anthropic.com allows a direct browser call (CORS).
      'anthropic-dangerous-direct-browser-access': 'true',
    },
    body: JSON.stringify({
      model,
      max_tokens: 600,
      system: SYSTEM_PROMPT,
      messages: [
        {
          role: 'user',
          content: `Here is today's live market data snapshot:\n\n${JSON.stringify(dataDescription, null, 2)}`,
        },
      ],
    }),
  });

  if (!res.ok) {
    const body = await res.text().catch(() => '');
    throw new Error(`Anthropic API error (${res.status}): ${body.slice(0, 200)}`);
  }

  const data = await res.json();
  const text = (data.content ?? [])
    .filter((b: { type: string }) => b.type === 'text')
    .map((b: { text: string }) => b.text)
    .join('');

  const clean = text.replace(/```json\s*/g, '').replace(/```\s*/g, '').trim();
  const start = clean.indexOf('{');
  const end = clean.lastIndexOf('}');
  if (start === -1 || end === -1) {
    throw new Error('AI Analyst returned an unparseable response.');
  }
  const parsed = JSON.parse(clean.slice(start, end + 1));

  return {
    summary: parsed.summary ?? '',
    risks: parsed.risks ?? [],
    opportunities: parsed.opportunities ?? [],
    generatedAt: Date.now(),
  };
}
