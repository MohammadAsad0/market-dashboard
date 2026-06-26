// ============================================================================
// RSS News Aggregator — v2
//
// Uses rss2json.com as the CORS bridge (purpose-built for RSS, far more
// reliable than generic proxies).  No API key needed for the free tier
// (~10 req/min per IP); the free key at rss2json.com unlocks 10 k/month.
//
// Sources chosen for reliability and free access:
//   Yahoo Finance  — global market news (always works)
//   Reuters        — authoritative, well-indexed
//   CNBC           — fast US market updates
//   MarketWatch    — equities-focused
//   Financial Post — Canadian markets (user requested)
//   WSJ Markets    — US markets (sometimes paywalled headlines but RSS works)
//
// Bloomberg and Financial Times are served via NewsAPI.org (see newsApi.ts)
// because their public RSS feeds are either dead or heavily restricted.
// ============================================================================

import type { NewsItem } from '../types';
import { scoreSentiment } from '../utils/sentiment';

// ---------------------------------------------------------------------------
// Feed definitions
// ---------------------------------------------------------------------------

export interface RssFeed {
  label: string;
  sourceId: string;
  url: string;
}

export const RSS_FEEDS: RssFeed[] = [
  {
    label: 'Yahoo Finance',
    sourceId: 'Yahoo Finance',
    url: 'https://finance.yahoo.com/rss/topstories',
  },
  {
    label: 'Reuters',
    sourceId: 'Reuters',
    url: 'https://feeds.reuters.com/reuters/businessNews',
  },
  {
    label: 'CNBC',
    sourceId: 'CNBC',
    url: 'https://www.cnbc.com/id/100003114/device/rss/rss.html',
  },
  {
    label: 'MarketWatch',
    sourceId: 'MarketWatch',
    url: 'https://feeds.marketwatch.com/marketwatch/topstories/',
  },
  {
    label: 'Financial Post',
    sourceId: 'Financial Post',
    url: 'https://financialpost.com/feed',
  },
  {
    label: 'WSJ',
    sourceId: 'WSJ',
    url: 'https://feeds.wsj.com/wsj/xml/rss/3_7085.xml',
  },
  {
    label: 'Investopedia',
    sourceId: 'Investopedia',
    url: 'https://www.investopedia.com/feedbuilder/feed/getfeed/?feedName=rss_headline',
  },
];

// ---------------------------------------------------------------------------
// Status tracking (exported so the UI can show per-source health)
// ---------------------------------------------------------------------------

export interface FeedStatus {
  sourceId: string;
  label: string;
  ok: boolean;
  count: number;
  error?: string;
}

// ---------------------------------------------------------------------------
// rss2json bridge
// ---------------------------------------------------------------------------

interface Rss2JsonResponse {
  status: string;
  feed: { title: string; link: string; image: string };
  items: {
    title: string;
    pubDate: string;
    link: string;
    description: string;
    content?: string;
    author?: string;
    thumbnail?: string;
    enclosure?: { link?: string; type?: string };
  }[];
}

const RSS2JSON = 'https://api.rss2json.com/v1/api.json';

function rss2jsonUrl(feedUrl: string, count = 20): string {
  const u = new URL(RSS2JSON);
  u.searchParams.set('rss_url', feedUrl);
  u.searchParams.set('count', String(count));
  u.searchParams.set('order_by', 'pubDate');
  return u.toString();
}

function stripHtml(html: string): string {
  return html
    .replace(/<[^>]+>/g, ' ')
    .replace(/\s{2,}/g, ' ')
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&#039;/g, "'")
    .trim();
}

function parseDate(raw: string): number {
  if (!raw) return Math.floor(Date.now() / 1000);
  const d = new Date(raw);
  return isNaN(d.getTime()) ? Math.floor(Date.now() / 1000) : Math.floor(d.getTime() / 1000);
}

async function fetchFeed(feed: RssFeed): Promise<{ items: NewsItem[]; status: FeedStatus }> {
  const failed = (error: string): { items: NewsItem[]; status: FeedStatus } => ({
    items: [],
    status: { sourceId: feed.sourceId, label: feed.label, ok: false, count: 0, error },
  });

  try {
    const res = await fetch(rss2jsonUrl(feed.url), {
      signal: AbortSignal.timeout(10_000),
    });

    if (!res.ok) return failed(`HTTP ${res.status}`);

    const json = (await res.json()) as Rss2JsonResponse;
    if (json.status !== 'ok') return failed(`rss2json: ${json.status}`);

    const items: NewsItem[] = json.items.map((item, i) => {
      const headline = stripHtml(item.title || 'Untitled');
      const summary = stripHtml(item.description || item.content || '').slice(0, 240);
      const datetime = parseDate(item.pubDate);
      const thumbnail =
        item.thumbnail ||
        item.enclosure?.link ||
        null;

      return {
        id: `rss-${feed.sourceId}-${item.link || i}`,
        headline,
        summary,
        source: feed.sourceId,
        url: item.link || '',
        datetime,
        thumbnail: typeof thumbnail === 'string' ? thumbnail : undefined,
        sentiment: scoreSentiment(headline + ' ' + summary),
      } satisfies NewsItem;
    });

    return {
      items,
      status: { sourceId: feed.sourceId, label: feed.label, ok: true, count: items.length },
    };
  } catch (e) {
    return failed(e instanceof Error ? e.message : 'Unknown error');
  }
}

// ---------------------------------------------------------------------------
// Public API
// ---------------------------------------------------------------------------

export interface RssResult {
  items: NewsItem[];
  statuses: FeedStatus[];
}

/** Fetch all configured RSS feeds in parallel. Never throws. */
export async function fetchAllRssNews(): Promise<RssResult> {
  const results = await Promise.all(RSS_FEEDS.map(fetchFeed));

  const statuses = results.map((r) => r.status);
  const flat = results.flatMap((r) => r.items);

  // Deduplicate by URL
  const seen = new Set<string>();
  const deduped = flat.filter((item) => {
    if (!item.url || seen.has(item.url)) return false;
    seen.add(item.url);
    return true;
  });

  return {
    items: deduped.sort((a, b) => b.datetime - a.datetime),
    statuses,
  };
}

export const RSS_SOURCE_IDS = RSS_FEEDS.map((f) => f.sourceId);
