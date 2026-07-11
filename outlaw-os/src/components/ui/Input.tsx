import { cn } from '../../lib/cn';

interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  label?: string;
}

export function Input({ label, className, ...props }: InputProps) {
  return (
    <label className="block">
      {label && <span className="mb-1.5 block text-xs font-medium uppercase tracking-wider text-muted">{label}</span>}
      <input
        className={cn(
          'w-full rounded-lg border border-edge bg-elevated px-3.5 py-2.5 text-sm text-smoke placeholder:text-dim',
          'transition-colors focus:border-edge-accent focus:outline-none focus:ring-2 focus:ring-blood/20',
          className,
        )}
        {...props}
      />
    </label>
  );
}

export function Select({ label, className, children, ...props }: React.SelectHTMLAttributes<HTMLSelectElement> & { label?: string }) {
  return (
    <label className="block">
      {label && <span className="mb-1.5 block text-xs font-medium uppercase tracking-wider text-muted">{label}</span>}
      <select
        className={cn(
          'w-full rounded-lg border border-edge bg-elevated px-3.5 py-2.5 text-sm text-smoke',
          'transition-colors focus:border-edge-accent focus:outline-none focus:ring-2 focus:ring-blood/20',
          className,
        )}
        {...props}
      >
        {children}
      </select>
    </label>
  );
}

export function Textarea({ label, className, ...props }: React.TextareaHTMLAttributes<HTMLTextAreaElement> & { label?: string }) {
  return (
    <label className="block">
      {label && <span className="mb-1.5 block text-xs font-medium uppercase tracking-wider text-muted">{label}</span>}
      <textarea
        className={cn(
          'w-full rounded-lg border border-edge bg-elevated px-3.5 py-2.5 text-sm text-smoke placeholder:text-dim min-h-[100px] resize-y',
          'transition-colors focus:border-edge-accent focus:outline-none focus:ring-2 focus:ring-blood/20',
          className,
        )}
        {...props}
      />
    </label>
  );
}
