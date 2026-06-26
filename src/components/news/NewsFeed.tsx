import type { NewsItem } from '../../types';
import { Card } from '../common/Card';
import { formatRelativeTime } from '../../utils/format';

export function NewsFeed({ news }: { news: NewsItem[] }) {
  return (
    <Card title="Market News">
      {news.length === 0 ? (
        <p className="py-6 text-center text-sm text-zinc-500">No news yet — click Update now.</p>
      ) : (
        <div className="max-h-96 space-y-2 overflow-y-auto">
          {news.map((item) => (
            <a
              key={item.id}
              href={item.url}
              target="_blank"
              rel="noopener noreferrer"
              className="block rounded-lg border border-zinc-800 p-2.5 transition hover:border-zinc-700 hover:bg-zinc-800/40"
            >
              <div className="mb-1 flex items-center justify-between text-[11px] text-zinc-500">
                <span>{item.source}</span>
                <span>{formatRelativeTime(item.datetime * 1000)}</span>
              </div>
              <p className="text-[13px] leading-snug text-zinc-200">{item.headline}</p>
            </a>
          ))}
        </div>
      )}
    </Card>
  );
}
