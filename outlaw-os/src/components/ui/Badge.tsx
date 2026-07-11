import { cn } from '../../lib/cn';

type Tone = 'default' | 'success' | 'warning' | 'danger' | 'info';

const tones: Record<Tone, string> = {
  default: 'bg-panel border-edge text-muted',
  success: 'bg-emerald-950/40 border-emerald-800/40 text-emerald-400',
  warning: 'bg-amber-950/40 border-amber-800/40 text-amber-400',
  danger: 'bg-blood-dark/30 border-blood/30 text-blood-bright',
  info: 'bg-sky-950/40 border-sky-800/40 text-sky-400',
};

export function Badge({ children, tone = 'default', className }: { children: React.ReactNode; tone?: Tone; className?: string }) {
  return (
    <span className={cn('inline-flex items-center rounded-md border px-2 py-0.5 text-[11px] font-semibold uppercase tracking-wider', tones[tone], className)}>
      {children}
    </span>
  );
}
