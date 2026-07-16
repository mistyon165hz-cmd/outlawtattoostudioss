import type { ReactNode } from 'react';
import { cn } from '../../lib/cn';

export function PageHeader({ title, subtitle, action }: { title: string; subtitle?: string; action?: ReactNode }) {
  return (
    <div className="mb-8 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between animate-rise">
      <div>
        <h1 className="font-head text-4xl tracking-wide text-white uppercase md:text-5xl">{title}</h1>
        {subtitle && <p className="mt-2 max-w-2xl text-sm text-muted leading-relaxed">{subtitle}</p>}
      </div>
      {action && <div className="flex shrink-0 flex-wrap gap-2">{action}</div>}
    </div>
  );
}

export function Tabs({ tabs, active, onChange }: { tabs: { id: string; label: string }[]; active: string; onChange: (id: string) => void }) {
  return (
    <div className="mb-6 flex flex-wrap gap-1 rounded-xl border border-edge bg-elevated/50 p-1">
      {tabs.map((tab) => (
        <button
          key={tab.id}
          onClick={() => onChange(tab.id)}
          className={cn(
            'rounded-lg px-4 py-2 text-xs font-semibold uppercase tracking-wider transition-all',
            active === tab.id ? 'red-gradient text-white shadow-glow-sm' : 'text-muted hover:text-smoke',
          )}
        >
          {tab.label}
        </button>
      ))}
    </div>
  );
}

export function SearchInput({ value, onChange, placeholder = 'Search…' }: { value: string; onChange: (v: string) => void; placeholder?: string }) {
  return (
    <input
      type="search"
      value={value}
      onChange={(e) => onChange(e.target.value)}
      placeholder={placeholder}
      className="w-full max-w-sm rounded-lg border border-edge bg-elevated px-4 py-2.5 text-sm text-smoke placeholder:text-dim focus:border-edge-accent focus:outline-none focus:ring-2 focus:ring-blood/20"
    />
  );
}

export function EmptyState({ title, description }: { title: string; description?: string }) {
  return (
    <div className="flex flex-col items-center justify-center rounded-xl border border-dashed border-edge py-16 text-center">
      <p className="font-head text-xl tracking-wide text-muted uppercase">{title}</p>
      {description && <p className="mt-2 max-w-sm text-sm text-dim">{description}</p>}
    </div>
  );
}

export function LoadingGrid({ count = 4 }: { count?: number }) {
  return (
    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
      {Array.from({ length: count }).map((_, i) => (
        <div key={i} className="h-28 animate-pulse rounded-xl bg-panel" />
      ))}
    </div>
  );
}
