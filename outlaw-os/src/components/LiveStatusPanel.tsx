import { useEffect, useMemo, useState } from 'react';
import { api } from '../lib/api';
import { useLiveFeed } from '../lib/live';
import { usePresence } from '../lib/presence';
import { userHasRole } from '../lib/permissions';
import type { LivePresence, PresencePerson, PresenceStatus } from '../lib/types';
import { Card, CardHeader } from './ui/Card';

const STATUS_OPTIONS: { id: PresenceStatus; label: string; color: string }[] = [
  { id: 'online', label: 'Online', color: 'bg-emerald-400' },
  { id: 'away', label: 'Away', color: 'bg-amber-400' },
  { id: 'busy', label: 'Busy', color: 'bg-blood' },
  { id: 'offline', label: 'Offline', color: 'bg-zinc-500' },
];

function statusDot(status: PresenceStatus, online: boolean) {
  if (!online && status === 'offline') return 'bg-zinc-600';
  if (status === 'away') return 'bg-amber-400';
  if (status === 'busy') return 'bg-blood';
  if (online || status === 'online') return 'bg-emerald-400';
  return 'bg-zinc-600';
}

function PersonRow({ person }: { person: PresencePerson }) {
  return (
    <div className="flex items-center justify-between gap-3 border-b border-edge/60 py-2.5 last:border-0">
      <div className="flex min-w-0 items-center gap-3">
        <span className="relative flex h-2.5 w-2.5 shrink-0">
          {person.is_online && person.status === 'online' && (
            <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-50" />
          )}
          <span className={`relative inline-flex h-2.5 w-2.5 rounded-full ${statusDot(person.status, person.is_online)}`} />
        </span>
        <div className="min-w-0">
          <p className="truncate text-sm font-medium text-smoke">{person.name}</p>
          <p className="truncate text-[11px] text-dim">{person.email}</p>
        </div>
      </div>
      <div className="text-right">
        <p className="text-[10px] uppercase tracking-wider text-muted">
          {(person.roles?.length ? person.roles : [person.role]).join(' · ')}
        </p>
        <p className="text-xs capitalize text-smoke">
          {person.is_online ? person.status : 'offline'}
        </p>
      </div>
    </div>
  );
}

export function LiveStatusPanel() {
  const { presence, setStatus } = usePresence();
  const { presenceTick } = useLiveFeed();
  const [directory, setDirectory] = useState<LivePresence | null>(null);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    let cancelled = false;
    const load = async () => {
      try {
        const data = await api.livePresence();
        if (!cancelled) setDirectory(data);
      } catch {
        /* ignore */
      }
    };
    void load();
    return () => {
      cancelled = true;
    };
  }, [presence?.status, presence?.updated_at, presenceTick]);

  const grouped = useMemo(() => {
    const people = directory?.people ?? [];
    return {
      founder: people.filter((p) => userHasRole(p, 'founder')),
      artist: people.filter((p) => userHasRole(p, 'artist')),
      piercer: people.filter((p) => userHasRole(p, 'piercer')),
      client: people.filter((p) => userHasRole(p, 'client')),
    };
  }, [directory]);

  const changeStatus = async (status: PresenceStatus) => {
    setSaving(true);
    try {
      await setStatus(status);
      const data = await api.livePresence();
      setDirectory(data);
    } finally {
      setSaving(false);
    }
  };

  return (
    <Card padding="lg" className="animate-rise">
      <CardHeader
        title="Live Status"
        subtitle="Who’s on the portal right now — change your own status anytime"
      />

      <div className="mb-5">
        <p className="mb-2 text-[11px] uppercase tracking-wider text-muted">Your status</p>
        <div className="flex flex-wrap gap-2">
          {STATUS_OPTIONS.map((opt) => {
            const active = (presence?.status ?? 'online') === opt.id;
            return (
              <button
                key={opt.id}
                type="button"
                disabled={saving}
                onClick={() => changeStatus(opt.id)}
                className={`inline-flex items-center gap-2 rounded-lg border px-3 py-2 text-xs font-medium transition-colors ${
                  active
                    ? 'border-edge-accent bg-blood/15 text-white'
                    : 'border-edge bg-elevated/60 text-muted hover:border-edge-accent hover:text-smoke'
                }`}
              >
                <span className={`h-2 w-2 rounded-full ${opt.color}`} />
                {opt.label}
              </button>
            );
          })}
        </div>
      </div>

      <div className="mb-4 flex flex-wrap gap-2">
        <SummaryChip label="Founders" online={directory?.founder.online ? 1 : 0} total={grouped.founder.length} />
        <SummaryChip label="Artists" online={directory?.artists.online ?? 0} total={directory?.artists.total ?? 0} />
        <SummaryChip label="Piercers" online={directory?.piercers.online ?? 0} total={directory?.piercers.total ?? 0} />
        <SummaryChip label="Clients" online={directory?.clients.online ?? 0} total={directory?.clients.total ?? 0} />
      </div>

      <div className="max-h-72 overflow-y-auto">
        {(directory?.people ?? []).length === 0 && (
          <p className="text-sm text-dim">No portal users yet. Add people under Users & Roles.</p>
        )}
        {(directory?.people ?? []).map((p) => (
          <PersonRow key={p.portal_user_id} person={p} />
        ))}
      </div>
    </Card>
  );
}

function SummaryChip({ label, online, total }: { label: string; online: number; total: number }) {
  return (
    <div className="rounded-lg border border-edge bg-elevated/70 px-3 py-2">
      <p className="text-[10px] uppercase tracking-wider text-muted">{label}</p>
      <p className="text-sm font-medium text-smoke">
        {online}/{total} <span className="text-dim">live</span>
      </p>
    </div>
  );
}
