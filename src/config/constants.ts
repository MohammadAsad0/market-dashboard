import type { SectorDef } from '../types';

// ----------------------------------------------------------------------------
// Sector universe — proxy ETFs used to gauge sector-level momentum.
// Add/remove entries here to change what the Sector Signals tab tracks.
// ----------------------------------------------------------------------------
export const US_SECTORS: SectorDef[] = [
  { id: 'us-tech', name: 'Technology', etfSymbol: 'XLK', country: 'US' },
  { id: 'us-semis', name: 'Semiconductors', etfSymbol: 'SOXX', country: 'US' },
  { id: 'us-financials', name: 'Financials', etfSymbol: 'XLF', country: 'US' },
  { id: 'us-energy', name: 'Energy', etfSymbol: 'XLE', country: 'US' },
  { id: 'us-health', name: 'Healthcare', etfSymbol: 'XLV', country: 'US' },
  { id: 'us-consumer-disc', name: 'Consumer Discretionary', etfSymbol: 'XLY', country: 'US' },
  { id: 'us-consumer-stp', name: 'Consumer Staples', etfSymbol: 'XLP', country: 'US' },
  { id: 'us-industrials', name: 'Industrials', etfSymbol: 'XLI', country: 'US' },
  { id: 'us-materials', name: 'Materials', etfSymbol: 'XLB', country: 'US' },
  { id: 'us-realestate', name: 'Real Estate', etfSymbol: 'VNQ', country: 'US' },
  { id: 'us-utilities', name: 'Utilities', etfSymbol: 'XLU', country: 'US' },
  { id: 'us-bonds', name: 'Short-Term Treasuries', etfSymbol: 'SGOV', country: 'US' },
];

export const CA_SECTORS: SectorDef[] = [
  { id: 'ca-banks', name: 'Big Bank ETF', etfSymbol: 'ZEB.TO', country: 'CA' },
  { id: 'ca-energy', name: 'Energy', etfSymbol: 'XEG.TO', country: 'CA' },
  { id: 'ca-gold', name: 'Gold Miners', etfSymbol: 'XGD.TO', country: 'CA' },
  { id: 'ca-materials', name: 'Materials', etfSymbol: 'XMA.TO', country: 'CA' },
  { id: 'ca-reits', name: 'REITs', etfSymbol: 'XRE.TO', country: 'CA' },
  { id: 'ca-utilities', name: 'Utilities', etfSymbol: 'ZUT.TO', country: 'CA' },
];

export const ALL_SECTORS = [...US_SECTORS, ...CA_SECTORS];

// ----------------------------------------------------------------------------
// Headline indices tracked on the Market Mood tab
// ----------------------------------------------------------------------------
export const INDEX_SYMBOLS = {
  sp500: '^GSPC',
  nasdaq: '^IXIC',
  dow: '^DJI',
  russell: '^RUT',
  vix: '^VIX',
  tsx: '^GSPTSE',
};

// ----------------------------------------------------------------------------
// Default watchlist seed (editable in-app; persisted to localStorage after)
// ----------------------------------------------------------------------------
export const DEFAULT_WATCHLIST: { symbol: string; name: string; country: 'US' | 'CA' }[] = [
  { symbol: 'NVDA', name: 'Nvidia Corp', country: 'US' },
  { symbol: 'AMAT', name: 'Applied Materials', country: 'US' },
  { symbol: 'MRVL', name: 'Marvell Technology', country: 'US' },
  { symbol: 'MU', name: 'Micron Technology', country: 'US' },
  { symbol: 'DELL', name: 'Dell Technologies', country: 'US' },
  { symbol: 'CRM', name: 'Salesforce', country: 'US' },
  { symbol: 'WPM.TO', name: 'Wheaton Precious Metals', country: 'CA' },
  { symbol: 'AEM.TO', name: 'Agnico Eagle Mines', country: 'CA' },
  { symbol: 'CNQ.TO', name: 'Canadian Natural Resources', country: 'CA' },
  { symbol: 'SHOP.TO', name: 'Shopify', country: 'CA' },
];

// ----------------------------------------------------------------------------
// Local storage keys
// ----------------------------------------------------------------------------
export const STORAGE_KEYS = {
  finnhubKey: 'mdc:finnhubKey',
  anthropicKey: 'mdc:anthropicKey',
  aiAnalystEnabled: 'mdc:aiAnalystEnabled',
  watchlist: 'mdc:watchlist',
  autoRefresh: 'mdc:autoRefresh',
  autoRefreshInterval: 'mdc:autoRefreshIntervalMs',
  cachedSnapshot: 'mdc:cachedSnapshot',
};

export const DEFAULT_REFRESH_INTERVAL_MS = 5 * 60 * 1000; // 5 minutes
