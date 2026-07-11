import { ChevronUp, ExternalLink, Settings, UserRound } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../../lib/auth';
import { initials, loadAccountProfile, type AccountProfile } from '../../lib/account';
import { cn } from '../../lib/cn';
import { isDemoMode } from '../../lib/supabase';

export function ProfileCard({ onNavigate }: { onNavigate?: () => void }) {
  const { user } = useAuth();
  const [profile, setProfile] = useState<AccountProfile>(() => loadAccountProfile(user?.email));
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    setProfile(loadAccountProfile(user?.email));
    const onUpdate = () => setProfile(loadAccountProfile(user?.email));
    window.addEventListener('outlaw-account-updated', onUpdate);
    return () => window.removeEventListener('outlaw-account-updated', onUpdate);
  }, [user?.email, user?.name]);

  useEffect(() => {
    if (!open) return;
    const onDoc = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener('mousedown', onDoc);
    return () => document.removeEventListener('mousedown', onDoc);
  }, [open]);

  const liveHref = typeof window !== 'undefined' && window.location.pathname.includes('/portal')
    ? '/'
    : '/';

  return (
    <div ref={ref} className="relative border-t border-edge px-3 py-3">
      {isDemoMode && (
        <p className="mb-2 rounded-lg border border-amber-800/30 bg-amber-950/30 px-3 py-2 text-[11px] text-amber-400">
          Demo mode — connect Supabase in <code className="text-amber-300">.env</code>
        </p>
      )}

      {open && (
        <div className="absolute bottom-[calc(100%-4px)] left-3 right-3 z-50 overflow-hidden rounded-xl border border-edge bg-panel shadow-card animate-rise">
          <Link
            to="/account"
            onClick={() => { setOpen(false); onNavigate?.(); }}
            className="flex items-center gap-2 px-3 py-2.5 text-sm text-smoke hover:bg-elevated"
          >
            <UserRound size={16} className="text-muted" /> My Account
          </Link>
          <Link
            to="/settings"
            onClick={() => { setOpen(false); onNavigate?.(); }}
            className="flex items-center gap-2 px-3 py-2.5 text-sm text-smoke hover:bg-elevated"
          >
            <Settings size={16} className="text-muted" /> Settings
          </Link>
          <a
            href={liveHref}
            target="_blank"
            rel="noopener noreferrer"
            onClick={() => setOpen(false)}
            className="flex items-center gap-2 border-t border-edge px-3 py-2.5 text-sm text-smoke hover:bg-elevated"
          >
            <ExternalLink size={16} className="text-muted" /> Back to Website
          </a>
        </div>
      )}

      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        className={cn(
          'flex w-full items-center gap-3 rounded-xl border border-edge bg-elevated/60 px-3 py-2.5 text-left transition-all hover:border-edge-accent hover:bg-panel',
          open && 'border-edge-accent bg-panel',
        )}
      >
        <div className="flex h-10 w-10 shrink-0 items-center justify-center overflow-hidden rounded-lg border border-edge bg-ink">
          {profile.avatarUrl ? (
            <img src={profile.avatarUrl} alt="" className="h-full w-full object-cover" />
          ) : (
            <span className="text-xs font-bold text-blood-bright">{initials(profile.name)}</span>
          )}
        </div>
        <div className="min-w-0 flex-1">
          <p className="truncate text-sm font-medium text-smoke">{profile.name}</p>
          <p className="truncate text-[11px] text-muted">{profile.roleLabel}</p>
        </div>
        <ChevronUp size={16} className={cn('shrink-0 text-dim transition-transform', open ? 'rotate-0' : 'rotate-180')} />
      </button>
    </div>
  );
}
