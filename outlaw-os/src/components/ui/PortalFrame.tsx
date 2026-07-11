import type { ReactNode } from 'react';
import { cn } from '../../lib/cn';

/** Shared premium corner accents for framed surfaces. */
export function FrameCorners({ className }: { className?: string }) {
  return (
    <>
      <span className={cn('portal-frame-corner portal-frame-corner--tl', className)} aria-hidden />
      <span className={cn('portal-frame-corner portal-frame-corner--tr', className)} aria-hidden />
      <span className={cn('portal-frame-corner portal-frame-corner--bl', className)} aria-hidden />
      <span className={cn('portal-frame-corner portal-frame-corner--br', className)} aria-hidden />
    </>
  );
}

export function PortalFrame({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <div className={cn('portal-frame', className)}>
      <FrameCorners />
      {children}
    </div>
  );
}
