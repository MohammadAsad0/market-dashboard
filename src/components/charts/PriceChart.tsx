import { Area, AreaChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import type { CandleSeries } from '../../types';

function toChartData(series: CandleSeries) {
  return series.points.map((p) => ({
    date: new Date(p.time * 1000).toLocaleDateString('en-US', { month: 'short', day: 'numeric' }),
    close: p.close,
  }));
}

export function PriceChart({ series, height = 180 }: { series: CandleSeries; height?: number }) {
  const data = toChartData(series);
  if (data.length === 0) {
    return <div className="flex h-[180px] items-center justify-center text-xs text-zinc-500">No chart data yet</div>;
  }

  const first = data[0].close;
  const last = data[data.length - 1].close;
  const positive = last >= first;
  const color = positive ? '#34d399' : '#f87171';

  return (
    <ResponsiveContainer width="100%" height={height}>
      <AreaChart data={data} margin={{ top: 4, right: 4, left: 0, bottom: 0 }}>
        <defs>
          <linearGradient id={`grad-${series.symbol}`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor={color} stopOpacity={0.35} />
            <stop offset="100%" stopColor={color} stopOpacity={0} />
          </linearGradient>
        </defs>
        <XAxis dataKey="date" hide />
        <YAxis domain={['auto', 'auto']} hide />
        <Tooltip
          contentStyle={{ background: '#18181b', border: '1px solid #3f3f46', borderRadius: 8, fontSize: 12 }}
          labelStyle={{ color: '#a1a1aa' }}
          formatter={(value) => [`$${Number(value ?? 0).toFixed(2)}`, 'Close']}
        />
        <Area type="monotone" dataKey="close" stroke={color} strokeWidth={2} fill={`url(#grad-${series.symbol})`} />
      </AreaChart>
    </ResponsiveContainer>
  );
}
