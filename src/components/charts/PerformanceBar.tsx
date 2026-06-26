import { Bar, BarChart, CartesianGrid, Cell, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import type { SectorSignal } from '../../types';

export function PerformanceBar({ sectors }: { sectors: SectorSignal[] }) {
  const data = sectors
    .map((s) => ({
      name: s.name,
      changePercent: s.quote?.changePercent ?? 0,
    }))
    .sort((a, b) => b.changePercent - a.changePercent);

  if (data.every((d) => d.changePercent === 0)) {
    return <div className="flex h-[260px] items-center justify-center text-xs text-zinc-500">No data yet — click Update now.</div>;
  }

  return (
    <ResponsiveContainer width="100%" height={Math.max(260, data.length * 28)}>
      <BarChart data={data} layout="vertical" margin={{ top: 4, right: 24, left: 8, bottom: 4 }}>
        <CartesianGrid strokeDasharray="3 3" stroke="#27272a" horizontal={false} />
        <XAxis type="number" tick={{ fill: '#a1a1aa', fontSize: 11 }} />
        <YAxis dataKey="name" type="category" width={140} tick={{ fill: '#d4d4d8', fontSize: 11 }} />
        <Tooltip
          contentStyle={{ background: '#18181b', border: '1px solid #3f3f46', borderRadius: 8, fontSize: 12 }}
          formatter={(value) => [`${Number(value ?? 0).toFixed(2)}%`, 'Change']}
        />
        <Bar dataKey="changePercent" radius={[0, 4, 4, 0]}>
          {data.map((d, i) => (
            <Cell key={i} fill={d.changePercent >= 0 ? '#34d399' : '#f87171'} />
          ))}
        </Bar>
      </BarChart>
    </ResponsiveContainer>
  );
}
