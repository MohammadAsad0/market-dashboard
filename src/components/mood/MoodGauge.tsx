import { moodLabel } from '../../utils/scoring';

function colorForScore(score: number): string {
  if (score >= 80) return '#10b981'; // emerald
  if (score >= 60) return '#84cc16'; // lime/green
  if (score >= 40) return '#a1a1aa'; // zinc/neutral
  if (score >= 20) return '#f59e0b'; // amber
  return '#ef4444'; // red
}

// Pre-computed arc coordinates for a 5-segment semicircle gauge, radius 100, center (140,128)
const ARC_SEGMENTS = [
  { d: 'M20,128 A120,120 0 0,1 42.9,69.5', color: '#ef4444' },
  { d: 'M42.9,69.5 A120,120 0 0,1 102.9,25.9', color: '#f59e0b' },
  { d: 'M102.9,25.9 A120,120 0 0,1 177.1,25.9', color: '#a1a1aa' },
  { d: 'M177.1,25.9 A120,120 0 0,1 237.1,69.5', color: '#84cc16' },
  { d: 'M237.1,69.5 A120,120 0 0,1 260,128', color: '#10b981' },
];

export function MoodGauge({ score, size = 220 }: { score: number; size?: number }) {
  const angle = (score / 100) * 180 - 90;
  const needleColor = colorForScore(score);
  const label = moodLabel(score);

  return (
    <div className="flex flex-col items-center">
      <svg viewBox="0 0 280 148" width={size} className="block">
        {ARC_SEGMENTS.map((seg) => (
          <path key={seg.d} d={seg.d} fill="none" stroke={seg.color} strokeWidth={16} strokeLinecap="round" opacity={0.85} />
        ))}
        <line
          x1={140}
          y1={128}
          x2={140}
          y2={22}
          stroke={needleColor}
          strokeWidth={2.5}
          strokeLinecap="round"
          style={{ transformOrigin: '140px 128px', transform: `rotate(${angle}deg)`, transition: 'transform 1s cubic-bezier(.4,0,.2,1)' }}
        />
        <circle cx={140} cy={128} r={6} fill={needleColor} />
        <text x={10} y={144} fontSize={10} fill="#ef4444">
          Fear
        </text>
        <text x={232} y={144} fontSize={10} fill="#10b981">
          Greed
        </text>
      </svg>
      <div className="mt-1 text-lg font-semibold" style={{ color: needleColor }}>
        {label} · {score}/100
      </div>
    </div>
  );
}
