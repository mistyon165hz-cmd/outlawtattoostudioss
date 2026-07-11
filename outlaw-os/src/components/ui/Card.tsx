import type { ReactNode } from 'react';
import { cn } from '../../lib/cn';

interface CardProps {
  children: ReactNode;
  className?: string;
  glow?: boolean;
  padding?: 'sm' | 'md' | 'lg';
}

const pad = { sm: 'p-4', md: 'p-5', lg: 'p-6' };

export function Card({ children, className, glow, padding = 'md' }: CardProps) {
  return (
    <div
      className={cn(
        'card-gradient rounded-xl border border-edge shadow-card transition-all duration-300',
        glow && 'animate-pulse-glow border-edge-accent',
        pad[padding],
        className,
      )}
    >
      {children}
    </div>
  );
}

export function CardHeader({ title, subtitle, action }: { title: string; subtitle?: string; action?: ReactNode }) {
  return (
    <div className="mb-4 flex items-start justify-between gap-4">
      <div>
        <h3 className="font-head text-xl tracking-wide text-white uppercase">{title}</h3>
        {subtitle && <p className="mt-1 text-sm text-muted">{subtitle}</p>}
      </div>
      {action}
    </div>
  );
}
