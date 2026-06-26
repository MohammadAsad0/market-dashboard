// ============================================================================
// Finnhub market data client.
//
// Finnhub has a free tier (60 calls/minute) that's more than enough for a
// personal dashboard, and supports CORS so it can be called directly from
// the browser — no backend server required.
//
// Get a free key at: https://finnhub.io/register
// ============================================================================

import type { Quote, CandleSeries, EarningsEvent, NewsItem, Country } from '../types';

const BASE_URL = 'https://finnhub.io/api/v1';

export class FinnhubError extends Error {
  status?: number;
  constructor(message: string, status?: number) {
    super(message);
    this.name = 'FinnhubError';
    this.status = status;
  }
}

function buildUrl(path: string, apiKey: string, params: Record<string, string> = {}): string {
  const url = new URL(`${BASE_URL}${path}`);
  url.searchParams.set('token', apiKey);
  Object.entries(params).forEach(([k, v]) => url.searchParams.set(k, v));
  return url.toString();
}

async function fetchJson<T>(url: string): Promise<T> {
  const res = await fetch(url);
  if (!res.ok) {
    if (res.status === 401 || res.status === 403) {
      throw new FinnhubError('Invalid or missing Finnhub API key. Add one in Settings.', res.status);
    }
    if (res.status === 429) {
      throw new FinnhubError('Finnhub rate limit hit — wait a moment and try again.', res.status);
    }
    throw new FinnhubError(`Finnhub request failed (${res.status})`, res.status);
  }
  return res.json() as Promise<T>;
}

/** Get a real-time quote for a single symbol. */
export async function getQuote(symbol: string, apiKey: string): Promise<Quote> {
  type RawQuote = { c: number; d: number; dp: number; h: number; l: number; o: number; pc: number; t: number };
  const raw = await fetchJson<RawQuote>(buildUrl('/quote', apiKey, { symbol }));
  return {
    symbol,
    price: raw.c,
    change: raw.d,
    changePercent: raw.dp,
    high: raw.h,
    low: raw.l,
    open: raw.o,
    previousClose: raw.pc,
    timestamp: raw.t,
  };
}

/** Get quotes for many symbols in parallel. Failures for individual symbols are swallowed (return null). */
export async function getQuotes(symbols: string[], apiKey: string): Promise<Record<string, Quote | null>> {
  const results = await Promise.all(
    symbols.map(async (symbol) => {
      try {
        const q = await getQuote(symbol, apiKey);
        return [symbol, q] as const;
      } catch {
        return [symbol, null] as const;
      }
    })
  );
  return Object.fromEntries(results);
}

/** Get daily candles for the trailing N days for a symbol. */
export async function getDailyCandles(symbol: string, apiKey: string, days = 90): Promise<CandleSeries> {
  type RawCandles = { c: number[]; h: number[]; l: number[]; o: number[]; s: string; t: number[]; v: number[] };
  const to = Math.floor(Date.now() / 1000);
  const from = to - days * 24 * 60 * 60;
  const raw = await fetchJson<RawCandles>(
    buildUrl('/stock/candle', apiKey, { symbol, resolution: 'D', from: String(from), to: String(to) })
  );
  if (raw.s !== 'ok' || !raw.t) {
    return { symbol, points: [] };
  }
  const points = raw.t.map((time, i) => ({
    time,
    open: raw.o[i],
    high: raw.h[i],
    low: raw.l[i],
    close: raw.c[i],
    volume: raw.v[i],
  }));
  return { symbol, points };
}

/** Get the earnings calendar between two dates (YYYY-MM-DD). Finnhub covers US-listed names well; CA coverage is thinner. */
export async function getEarningsCalendar(
  apiKey: string,
  from: string,
  to: string
): Promise<EarningsEvent[]> {
  type RawEvent = {
    symbol: string;
    date: string;
    hour: string; // 'bmo' | 'amc' | 'dmh' | ''
    epsEstimate: number | null;
    epsActual: number | null;
    revenueEstimate: number | null;
    revenueActual: number | null;
  };
  type RawResponse = { earningsCalendar: RawEvent[] };
  const raw = await fetchJson<RawResponse>(buildUrl('/calendar/earnings', apiKey, { from, to }));
  return (raw.earningsCalendar ?? []).map((e) => ({
    symbol: e.symbol,
    name: e.symbol,
    date: e.date,
    when: e.hour === 'bmo' ? 'bmo' : e.hour === 'amc' ? 'amc' : 'unknown',
    epsEstimate: e.epsEstimate,
    epsActual: e.epsActual,
    revenueEstimate: e.revenueEstimate,
    revenueActual: e.revenueActual,
    country: 'US' as Country,
  }));
}

/** Get recent company news for a symbol. */
export async function getCompanyNews(
  symbol: string,
  apiKey: string,
  daysBack = 5
): Promise<NewsItem[]> {
  type RawNews = {
    id: number;
    headline: string;
    summary: string;
    source: string;
    url: string;
    datetime: number;
  };
  const to = new Date();
  const from = new Date(Date.now() - daysBack * 24 * 60 * 60 * 1000);
  const fmt = (d: Date) => d.toISOString().slice(0, 10);
  const raw = await fetchJson<RawNews[]>(
    buildUrl('/company-news', apiKey, { symbol, from: fmt(from), to: fmt(to) })
  );
  return raw.slice(0, 20).map((n) => ({
    id: n.id,
    headline: n.headline,
    summary: n.summary,
    source: n.source,
    url: n.url,
    datetime: n.datetime,
    symbol,
  }));
}

/** Get general market news (not symbol-specific). */
export async function getGeneralNews(apiKey: string): Promise<NewsItem[]> {
  type RawNews = {
    id: number;
    headline: string;
    summary: string;
    source: string;
    url: string;
    datetime: number;
  };
  const raw = await fetchJson<RawNews[]>(buildUrl('/news', apiKey, { category: 'general' }));
  return raw.slice(0, 25).map((n) => ({
    id: n.id,
    headline: n.headline,
    summary: n.summary,
    source: n.source,
    url: n.url,
    datetime: n.datetime,
  }));
}

/** Quick validation call used by the Settings panel to confirm a key works. */
export async function validateApiKey(apiKey: string): Promise<boolean> {
  try {
    await getQuote('AAPL', apiKey);
    return true;
  } catch {
    return false;
  }
}
