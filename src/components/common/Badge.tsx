import type { ReactNode } from 'react';
import type { Signal } from '../../types';
import { SIGNAL_COLORS } from '../../utils/scoring';

const SIGNAL_LABELS: Record<Signal, string> = {
  STRONG_BUY: 'STRONG BUY',
  BUY: 'BUY',
  HOLD: 'HOLD',
  WATCH: 'WATCH',
  SELL: 'SELL',
  STRONG_SELL: 'STRONG SELL',
};

export function SignalBadge({ signal }: { signal: Signal }) {
  const colors = SIGNAL_COLORS[signal];
  return (
    <span className={`inline-block whitespace-nowrap rounded-full px-2.5 py-0.5 text-[11px] font-medium ${colors.bg} ${colors.text}`}>
      {SIGNAL_LABELS[signal]}
    </span>
  );
}

const BADGE_COLOR_MAP: Record<string, string> = {
  zinc: 'bg-zinc-500/15 text-zinc-300',
  blue: 'bg-blue-500/15 text-blue-300',
  amber: 'bg-amber-500/15 text-amber-300',
  red: 'bg-red-500/15 text-red-300',
  green: 'bg-green-500/15 text-green-300',
};

export function Badge({ children, color = 'zinc' }: { children: ReactNode; color?: keyof typeof BADGE_COLOR_MAP }) {
  return (
    <span className={`inline-block whitespace-nowrap rounded-full px-2.5 py-0.5 text-[11px] font-medium ${BADGE_COLOR_MAP[color] ?? BADGE_COLOR_MAP.zinc}`}>
      {children}
    </span>
  );
}
