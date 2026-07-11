import { useEffect, useState } from 'react';
import { cn } from '../lib/cn';

const MIN_MS = 1200;

/** Survives SPA navigation; resets on full page reload or explicit logout/login. */
let entrancePlayedThisLoad = false;

/** Show once per app load / login — not when switching pages. */
export function shouldPlayDashboardEntrance(): boolean {
  return !entrancePlayedThisLoad;
}

export function markDashboardEntrancePlayed(): void {
  entrancePlayedThisLoad = true;
}

/** Call on sign-out / sign-in so the next session gets the entrance again. */
export function resetDashboardEntrance(): void {
  entrancePlayedThisLoad = false;
}

export function DashboardEntrance({
  ready,
  portalTitle,
  onDone,
}: {
  ready: boolean;
  portalTitle: string;
  onDone: () => void;
}) {
  const [progress, setProgress] = useState(0);
  const [exiting, setExiting] = useState(false);

  useEffect(() => {
    const started = performance.now();
    let raf = 0;
    let finished = false;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const tick = (now: number) => {
      const elapsed = now - started;
      const target = ready ? 100 : Math.min(88, (elapsed / MIN_MS) * 90);
      setProgress((p) => Math.max(p, target));

      if (ready && elapsed >= MIN_MS && !finished) {
        finished = true;
        setProgress(100);
        setExiting(true);
        window.setTimeout(() => {
          markDashboardEntrancePlayed();
          onDone();
        }, 480);
        return;
      }
      raf = requestAnimationFrame(tick);
    };

    raf = requestAnimationFrame(tick);
    return () => {
      cancelAnimationFrame(raf);
      document.body.style.overflow = prevOverflow;
    };
  }, [ready, onDone]);

  return (
    <div
      className={cn(
        'fixed inset-0 z-[100] flex items-center justify-center overflow-hidden',
        'bg-[radial-gradient(ellipse_at_center,_rgba(139,0,0,0.22)_0%,_#080808_52%,_#030303_100%)]',
        exiting && 'animate-dash-exit',
      )}
      role="status"
      aria-live="polite"
      aria-label="Loading dashboard"
    >
      <div
        className="pointer-events-none absolute inset-0 opacity-50"
        style={{
          backgroundImage:
            'radial-gradient(circle at 18% 28%, rgba(230,57,70,0.16), transparent 42%), radial-gradient(circle at 82% 72%, rgba(230,57,70,0.1), transparent 38%)',
        }}
      />
      <div className="pointer-events-none absolute inset-0 opacity-[0.08] mix-blend-overlay dash-noise" />
      <div className="pointer-events-none absolute inset-0 shadow-[inset_0_0_120px_rgba(0,0,0,0.85)]" />

      <div className="relative z-10 flex flex-col items-center px-6 text-center">
        <div className="relative mb-8 flex h-40 w-40 items-center justify-center md:h-44 md:w-44">
          <svg className="absolute inset-0 h-full w-full -rotate-90" viewBox="0 0 120 120" aria-hidden>
            <circle cx="60" cy="60" r="52" fill="none" stroke="rgba(255,255,255,0.06)" strokeWidth="1.5" />
            <circle
              cx="60"
              cy="60"
              r="52"
              fill="none"
              stroke="url(#dashInk)"
              strokeWidth="2.25"
              strokeLinecap="round"
              strokeDasharray={`${(progress / 100) * 327} 327`}
              className="drop-shadow-[0_0_12px_rgba(230,57,70,0.6)] transition-[stroke-dasharray] duration-150 ease-out"
            />
            <defs>
              <linearGradient id="dashInk" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor="#8b0000" />
                <stop offset="55%" stopColor="#e63946" />
                <stop offset="100%" stopColor="#ff4d5a" />
              </linearGradient>
            </defs>
          </svg>
          <div className="absolute inset-5 rounded-full border border-blood/25 animate-pulse-glow" />
          <div className="relative">
            <p className="font-tattoo text-5xl leading-none text-white text-glow">OS</p>
            <span className="mt-1 block text-[9px] font-semibold uppercase tracking-[0.35em] text-blood-bright">
              Live
            </span>
          </div>
        </div>

        <p className="font-tattoo text-6xl leading-none text-white text-glow md:text-7xl">Outlaw</p>
        <p className="mt-3 font-head text-2xl uppercase tracking-[0.35em] text-smoke/90">Tattoo Studios</p>
        <p className="mt-4 text-[10px] font-semibold uppercase tracking-[0.28em] text-blood text-glow-subtle">
          {portalTitle}
        </p>

        <div className="mt-10 h-[2px] w-56 overflow-hidden rounded-full bg-white/10 md:w-64">
          <div
            className="h-full rounded-full bg-gradient-to-r from-blood-dark via-blood to-blood-bright shadow-[0_0_14px_rgba(230,57,70,0.6)] transition-[width] duration-150 ease-out"
            style={{ width: `${progress}%` }}
          />
        </div>
        <p className="mt-4 text-[11px] uppercase tracking-[0.22em] text-dim">
          {ready ? 'Opening your board…' : 'Pulling live shop data…'}
        </p>
      </div>
    </div>
  );
}
