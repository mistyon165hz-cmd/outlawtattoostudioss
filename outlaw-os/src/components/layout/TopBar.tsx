import { Bell, LogOut, Menu, MessageSquare, Search } from 'lucide-react';
import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../lib/auth';
import { initials } from '../../lib/account';
import { api } from '../../lib/api';
import { timeAgo } from '../../lib/format';
import { useLiveFeed } from '../../lib/live';
import { usePresence } from '../../lib/presence';
import type { PresenceStatus, ShopNotification } from '../../lib/types';
import { Button } from '../ui/Button';

function statusColor(status?: PresenceStatus) {
  if (status === 'away') return 'bg-amber-400';
  if (status === 'busy') return 'bg-blood';
  if (status === 'offline') return 'bg-zinc-500';
  return 'bg-emerald-400';
}

export function TopBar({ onMenuClick }: { onMenuClick: () => void }) {
  const { user, signOut, canView } = useAuth();
  const { presence } = usePresence();
  const { unreadMessages, notificationsTick, refreshNotifications } = useLiveFeed();
  const navigate = useNavigate();
  const [query, setQuery] = useState('');
  const [results, setResults] = useState<{ customers: { id: string; name: string }[]; appointments: { id: string; service: string }[] } | null>(null);
  const [unread, setUnread] = useState(0);
  const [alertsOpen, setAlertsOpen] = useState(false);
  const [alerts, setAlerts] = useState<ShopNotification[]>([]);
  const [liveSeen, setLiveSeen] = useState(false);

  const refreshAlerts = async () => {
    try {
      const list = await api.notifications();
      setAlerts(list);
      const storedUnread = list.filter((n) => !n.is_read && !n.id.startsWith('live-')).length;
      const liveCount = list.filter((n) => n.id.startsWith('live-')).length;
      setUnread(storedUnread + (liveSeen ? 0 : liveCount));
    } catch {
      /* ignore */
    }
  };

  useEffect(() => {
    void refreshAlerts();
  }, [notificationsTick, liveSeen]);

  useEffect(() => {
    void refreshNotifications();
  }, [refreshNotifications]);

  useEffect(() => {
    if (!query.trim()) {
      setResults(null);
      return;
    }
    const t = setTimeout(() => {
      api.search(query).then(setResults);
    }, 200);
    return () => clearTimeout(t);
  }, [query]);

  const openAlerts = async () => {
    const next = !alertsOpen;
    setAlertsOpen(next);
    if (next) {
      setLiveSeen(true);
      await refreshAlerts();
      await api.markNotificationsRead();
      setUnread(0);
      setAlerts((prev) => prev.map((n) => ({ ...n, is_read: true })));
    }
  };

  return (
    <header className="glass sticky top-0 z-30 flex h-16 items-center justify-between gap-4 border-b border-white/10 px-4 lg:px-6">
      <div className="flex items-center gap-3">
        <button onClick={onMenuClick} className="rounded-lg p-2 text-muted transition-colors hover:bg-panel hover:text-white lg:hidden">
          <Menu size={20} />
        </button>
        <div className="relative hidden sm:block">
          <div className="flex items-center gap-2 rounded-lg border border-edge bg-elevated px-3 py-2">
            <Search size={16} className="text-dim" />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search clients, appointments…"
              className="w-48 bg-transparent text-sm text-smoke placeholder:text-dim focus:outline-none md:w-64"
            />
          </div>
          {results && (
            <div className="absolute left-0 top-full z-50 mt-2 w-80 rounded-xl border border-edge bg-panel p-2 shadow-card">
              <p className="px-2 py-1 text-[10px] uppercase tracking-wider text-dim">Clients</p>
              {results.customers.map((c) => (
                <button
                  key={c.id}
                  className="block w-full rounded-lg px-2 py-2 text-left text-sm text-smoke hover:bg-elevated"
                  onClick={() => { navigate(`/customers/${c.id}`); setQuery(''); setResults(null); }}
                >
                  {c.name}
                </button>
              ))}
              {!results.customers.length && <p className="px-2 py-1 text-xs text-dim">No clients</p>}
              <p className="mt-2 px-2 py-1 text-[10px] uppercase tracking-wider text-dim">Appointments</p>
              {results.appointments.map((a) => (
                <button
                  key={a.id}
                  className="block w-full rounded-lg px-2 py-2 text-left text-sm text-smoke hover:bg-elevated"
                  onClick={() => { navigate('/appointments'); setQuery(''); setResults(null); }}
                >
                  {a.service}
                </button>
              ))}
            </div>
          )}
        </div>
      </div>

      <div className="relative flex items-center gap-3">
        {canView('messages') && (
          <button
            type="button"
            onClick={() => navigate('/messages')}
            className="relative rounded-lg p-2 text-muted transition-colors hover:bg-panel hover:text-white"
            aria-label="Messages"
            title="Messages"
          >
            <MessageSquare size={20} />
            {unreadMessages > 0 && (
              <span className="absolute -right-0.5 -top-0.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-blood px-1 text-[10px] font-bold text-white">
                {unreadMessages > 9 ? '9+' : unreadMessages}
              </span>
            )}
          </button>
        )}
        <button onClick={openAlerts} className="relative rounded-lg p-2 text-muted transition-colors hover:bg-panel hover:text-white" aria-label="Notifications">
          <Bell size={20} />
          {unread > 0 && <span className="absolute right-1.5 top-1.5 h-2 w-2 rounded-full bg-blood animate-pulse-glow" />}
        </button>
        {alertsOpen && (
          <div className="absolute right-0 top-full z-50 mt-2 w-80 rounded-xl border border-edge bg-panel p-3 shadow-card">
            <p className="mb-2 text-[10px] uppercase tracking-wider text-dim">Live notifications</p>
            <ul className="max-h-72 space-y-2 overflow-y-auto">
              {alerts.map((a) => (
                <li key={a.id} className="border-b border-edge pb-2 last:border-0">
                  <p className="text-xs font-medium text-smoke">{a.title}</p>
                  {a.body && <p className="mt-0.5 text-[11px] text-muted">{a.body}</p>}
                  <p className="mt-1 text-[10px] text-dim">{timeAgo(a.created_at)}</p>
                </li>
              ))}
              {!alerts.length && <li className="text-xs text-dim">All clear</li>}
            </ul>
          </div>
        )}

        <button
          type="button"
          onClick={() => navigate('/account')}
          className="flex items-center gap-2 rounded-xl border border-transparent px-1.5 py-1 transition-colors hover:border-edge hover:bg-panel"
          title={`My Account · ${presence?.status ?? 'online'}`}
        >
          <div className="relative flex h-9 w-9 items-center justify-center overflow-hidden rounded-lg border border-edge bg-elevated">
            {user?.avatarUrl ? (
              <img src={user.avatarUrl} alt="" className="h-full w-full object-cover" />
            ) : (
              <span className="text-[11px] font-bold text-blood-bright">{initials(user?.name || 'F')}</span>
            )}
            <span className={`absolute bottom-0.5 right-0.5 h-2.5 w-2.5 rounded-full border border-panel ${statusColor(presence?.status)}`} />
          </div>
          <div className="hidden text-left sm:block">
            <p className="max-w-[140px] truncate text-sm font-medium text-smoke">{user?.name}</p>
            <p className="text-[11px] capitalize text-muted">{presence?.status ?? 'online'}</p>
          </div>
        </button>

        <Button variant="ghost" size="sm" onClick={() => signOut()} aria-label="Sign out">
          <LogOut size={16} />
        </Button>
      </div>
    </header>
  );
}
