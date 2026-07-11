import type { LucideIcon } from 'lucide-react';
import { cn } from '../../lib/cn';
import { compactUsd, pct } from '../../lib/format';

interface StatCardProps {
  label: string;
  value: string | number;
  icon: LucideIcon;
  change?: number;
  prefix?: string;
  className?: string;
}

export function StatCard({ label, value, icon: Icon, change, prefix, className }: StatCardProps) {
  const display = typeof value === 'number'
    ? prefix === '$' ? compactUsd(value) : value.toLocaleString()
    : value;

  return (
    <div className={cn('card-gradient group rounded-xl border border-edge p-5 shadow-card transition-all duration-300 hover:border-edge-accent hover:-translate-y-0.5', className)}>
      <div className="mb-3 flex items-center justify-between">
        <span className="text-[11px] font-semibold uppercase tracking-widest text-muted">{label}</span>
        <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-blood/10 text-blood transition-colors group-hover:bg-blood/20">
          <Icon size={18} />
        </div>
      </div>
      <p className="font-head text-3xl tracking-wide text-white">{display}</p>
      {change !== undefined && (
        <p className={cn('mt-1.5 text-xs font-medium', change >= 0 ? 'text-emerald-400' : 'text-blood-bright')}>
          {pct(change)} vs last period
        </p>
      )}
    </div>
  );
}
