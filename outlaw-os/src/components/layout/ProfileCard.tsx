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
    <div ref={ref} className="relative border-t border-edge px-2 py-2">
      {isDemoMode && (
        <p className="mb-1.5 rounded-lg border border-amber-800/30 bg-amber-950/30 px-2 py-1.5 text-[10px] text-amber-400">
          Demo mode — connect Supabase in <code className="text-amber-300">.env</code>
        </p>
      )}

      {open && (
        <div className="absolute bottom-[calc(100%-4px)] left-2 right-2 z-50 overflow-hidden rounded-xl border border-edge bg-panel shadow-card animate-rise">
          <Link
            to="/account"
            onClick={() => { setOpen(false); onNavigate?.(); }}
            className="flex items-center gap-2 px-3 py-2 text-sm text-smoke hover:bg-elevated"
          >
            <UserRound size={16} className="text-muted" /> My Account
          </Link>
          <Link
            to="/settings"
            onClick={() => { setOpen(false); onNavigate?.(); }}
            className="flex items-center gap-2 px-3 py-2 text-sm text-smoke hover:bg-elevated"
          >
            <Settings size={16} className="text-muted" /> Settings
          </Link>
          <a
            href={liveHref}
            target="_blank"
            rel="noopener noreferrer"
            onClick={() => setOpen(false)}
            className="flex items-center gap-2 border-t border-edge px-3 py-2 text-sm text-smoke hover:bg-elevated"
          >
            <ExternalLink size={16} className="text-muted" /> Back to Website
          </a>
        </div>
      )}

      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        className={cn(
          'flex w-full items-center gap-2.5 rounded-xl border border-edge bg-elevated/60 px-2.5 py-2 text-left transition-all hover:border-edge-accent hover:bg-panel',
          open && 'border-edge-accent bg-panel',
        )}
      >
        <div className="flex h-8 w-8 shrink-0 items-center justify-center overflow-hidden rounded-lg border border-edge bg-ink">
          {profile.avatarUrl ? (
            <img src={profile.avatarUrl} alt="" className="h-full w-full object-cover" />
          ) : (
            <span className="text-[10px] font-bold text-blood-bright">{initials(profile.name)}</span>
          )}
        </div>
        <div className="min-w-0 flex-1">
          <p className="truncate text-sm font-medium text-smoke">{profile.name}</p>
          <p className="truncate text-[10px] text-muted">{profile.roleLabel}</p>
        </div>
        <ChevronUp size={14} className={cn('shrink-0 text-dim transition-transform', open ? 'rotate-0' : 'rotate-180')} />
      </button>
    </div>
  );
}
