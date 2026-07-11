import { X } from 'lucide-react';
import type { ReactNode } from 'react';
import { cn } from '../../lib/cn';

export function Modal({ open, onClose, title, children, wide }: { open: boolean; onClose: () => void; title: string; children: ReactNode; wide?: boolean }) {
  if (!open) return null;
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 animate-fade">
      <div className="absolute inset-0 bg-ink/80 backdrop-blur-sm" onClick={onClose} />
      <div className={cn('glass relative z-10 max-h-[90vh] w-full overflow-y-auto rounded-2xl p-6 shadow-card animate-rise', wide ? 'max-w-3xl' : 'max-w-lg')}>
        <div className="mb-5 flex items-center justify-between">
          <h2 className="font-head text-2xl tracking-wide text-white uppercase">{title}</h2>
          <button onClick={onClose} className="rounded-lg p-1.5 text-muted transition-colors hover:bg-panel hover:text-white">
            <X size={20} />
          </button>
        </div>
        {children}
      </div>
    </div>
  );
}
