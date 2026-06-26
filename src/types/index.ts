// ============================================================================
// Core domain types for the Market Command Centre dashboard
// ============================================================================

export type Signal = 'STRONG_BUY' | 'BUY' | 'HOLD' | 'WATCH' | 'SELL' | 'STRONG_SELL';

export type Country = 'US' | 'CA';

export interface Quote {
  symbol: string;
  price: number;
  change: number;
  changePercent: number;
  high: number;
  low: number;
  open: number;
  previousClose: number;
  timestamp: number;
}

export interface CandlePoint {
  time: number; // unix seconds
  open: number;
  high: number;
  low: number;
  close: number;
  volume: number;
}

export interface CandleSeries {
  symbol: string;
  points: CandlePoint[];
}

export interface SectorDef {
  id: string;
  name: string;
  etfSymbol: string; // proxy ETF used to gauge sector performance
  country: Country;
}

export interface SectorSignal extends SectorDef {
  quote: Quote | null;
  signal: Signal;
  score: number; // 0-100 conviction/momentum score
  note: string;
}

export interface WatchlistItem {
  symbol: string;
  name: string;
  country: Country;
  addedAt: number;
}

export interface EarningsEvent {
  symbol: string;
  name: string;
  date: string; // YYYY-MM-DD
  when: 'bmo' | 'amc' | 'unknown'; // before market open / after market close
  epsEstimate: number | null;
  epsActual: number | null;
  revenueEstimate: number | null;
  revenueActual: number | null;
  country: Country;
}

export interface NewsItem {
  id: number | string;
  headline: string;
  summary: string;
  source: string;
  url: string;
  datetime: number; // unix seconds
  symbol?: string;
  sentiment?: 'bullish' | 'bearish' | 'neutral';
  thumbnail?: string;
}

export interface NewsSourceStatus {
  sourceId: string;
  label: string;
  ok: boolean;
  count: number;
  error?: string;
}

/** Commodity or major index macro quote */
export interface MacroQuote {
  symbol: string;
  label: string;
  price: number;
  change: number;
  changePercent: number;
  category: 'commodity' | 'crypto' | 'forex';
}

export interface MoodReading {
  score: number; // 0-100, 0 = extreme fear, 100 = extreme greed
  label: string;
  description: string;
  asOf: number;
}

export interface RecommendationFactor {
  label: string;
  weight: number; // 0-1
  value: number; // 0-100, contribution score
  detail: string;
}

export interface Recommendation {
  symbol: string;
  name: string;
  country: Country;
  conviction: number; // 0-100 composite score
  signal: Signal;
  buyRangeLow: number | null;
  buyRangeHigh: number | null;
  targetLow: number | null;
  targetHigh: number | null;
  factors: RecommendationFactor[];
  generatedAt: number;
  source: 'heuristic' | 'ai';
  aiNarrative?: string; // populated when AI analyst is enabled
}

export interface AIAnalystConfig {
  apiKey: string;
  enabled: boolean;
  model: string;
}

export interface RefreshState {
  lastUpdated: number | null;
  isRefreshing: boolean;
  error: string | null;
  autoRefreshEnabled: boolean;
  autoRefreshIntervalMs: number;
}
