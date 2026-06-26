// ============================================================================
// NewsAPI.org integration
//
// Provides headlines from Bloomberg, Wall Street Journal, and Financial Times
// — sources whose RSS feeds are dead or paywalled.
//
// Free developer tier: 100 requests/day, headlines only (no full article text).
// Register for a free key at: https://newsapi.org/register
//
// The key is optional — the dashboard works fully without it (falls back to
// the RSS feeds in rssNews.ts).  Add yours in Settings → NewsAPI key.
// ============================================================================

import type { NewsItem } from '../types';
import { scoreSentiment } from '../utils/sentiment';

const BASE = 'https://newsapi.org/v2';

// NewsAPI source IDs we want to pull from
const FINANCIAL_SOURCES = [
  'bloomberg',
  'the-wall-street-journal',
  'financial-times',
  'reuters',
  'cnbc',
  'the-economist',
  'business-insider',
  'fortune',
].join(',');

interface NewsApiArticle {
  source: { id: string | null; name: string };
  author: string | null;
  title: string;
  description: string | null;
  url: string;
  urlToImage: string | null;
  publishedAt: string;
  content: string | null;
}

interface NewsApiResponse {
  status: string;
  totalResults: number;
  articles: NewsApiArticle[];
  code?: string;
  message?: string;
}

function articleToNewsItem(article: NewsApiArticle, idx: number): NewsItem {
  const headline = article.title?.replace(/\s*-\s*[^-]+$/, '') ?? 'Untitled'; // strip " - Source Name" suffix
  const summary = article.description ?? article.content ?? '';
  const sourceId = article.source.name || article.source.id || 'NewsAPI';

  return {
    id: `newsapi-${article.url || idx}`,
    headline,
    summary: summary.slice(0, 240),
    source: sourceId,
    url: article.url ?? '',
    datetime: Math.floor(new Date(article.publishedAt).getTime() / 1000),
    thumbnail: article.urlToImage ?? undefined,
    sentiment: scoreSentiment(headline + ' ' + summary),
  };
}

export async function fetchNewsApiHeadlines(apiKey: string): Promise<NewsItem[]> {
  if (!apiKey) return [];

  try {
    const url = new URL(`${BASE}/top-headlines`);
    url.searchParams.set('sources', FINANCIAL_SOURCES);
    url.searchParams.set('pageSize', '40');
    url.searchParams.set('apiKey', apiKey);

    const res = await fetch(url.toString(), { signal: AbortSignal.timeout(10_000) });
    const json = (await res.json()) as NewsApiResponse;

    if (json.status !== 'ok') {
      console.warn('NewsAPI error:', json.message);
      return [];
    }

    return json.articles.map(articleToNewsItem);
  } catch (e) {
    console.warn('NewsAPI fetch failed:', e);
    return [];
  }
}

/** Also lets you search business news by keyword (useful for watchlist enrichment). */
export async function searchNewsApi(apiKey: string, query: string): Promise<NewsItem[]> {
  if (!apiKey || !query) return [];

  try {
    const url = new URL(`${BASE}/everything`);
    url.searchParams.set('q', query);
    url.searchParams.set('language', 'en');
    url.searchParams.set('sortBy', 'publishedAt');
    url.searchParams.set('pageSize', '10');
    url.searchParams.set('apiKey', apiKey);

    const res = await fetch(url.toString(), { signal: AbortSignal.timeout(8_000) });
    const json = (await res.json()) as NewsApiResponse;

    if (json.status !== 'ok') return [];
    return json.articles.map(articleToNewsItem);
  } catch {
    return [];
  }
}
