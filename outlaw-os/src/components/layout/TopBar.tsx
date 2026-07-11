import { Bell, LogOut, Menu, Search } from 'lucide-react';
import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../lib/auth';
import { api } from '../../lib/api';
import { Button } from '../ui/Button';

export function TopBar({ onMenuClick }: { onMenuClick: () => void }) {
  const { user, signOut } = useAuth();
  const navigate = useNavigate();
  const [query, setQuery] = useState('');
  const [results, setResults] = useState<{ customers: { id: string; name: string }[]; appointments: { id: string; service: string }[] } | null>(null);
  const [unread, setUnread] = useState(0);
  const [alertsOpen, setAlertsOpen] = useState(false);
  const [alerts, setAlerts] = useState<string[]>([]);

  useEffect(() => {
    api.metrics().then((m) => setUnread(m.unreadMessages + m.inventoryAlerts + m.pendingConsultations));
  }, []);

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
    const [metrics, activity] = await Promise.all([api.metrics(), api.activity()]);
    const list: string[] = [];
    if (metrics.unreadMessages) list.push(`${metrics.unreadMessages} unread messages`);
    if (metrics.inventoryAlerts) list.push(`${metrics.inventoryAlerts} low-stock items`);
    if (metrics.pendingConsultations) list.push(`${metrics.pendingConsultations} pending consultations`);
    activity.slice(0, 5).forEach((a) => list.push(a.message));
    setAlerts(list);
    setAlertsOpen((v) => !v);
  };

  return (
    <header className="glass sticky top-0 z-30 flex h-16 items-center justify-between gap-4 border-b border-edge px-4 lg:px-6">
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
              placeholder="Search customers, appointments…"
              className="w-48 bg-transparent text-sm text-smoke placeholder:text-dim focus:outline-none md:w-64"
            />
          </div>
          {results && (
            <div className="absolute left-0 top-full z-50 mt-2 w-80 rounded-xl border border-edge bg-panel p-2 shadow-card">
              <p className="px-2 py-1 text-[10px] uppercase tracking-wider text-dim">Customers</p>
              {results.customers.map((c) => (
                <button
                  key={c.id}
                  className="block w-full rounded-lg px-2 py-2 text-left text-sm text-smoke hover:bg-elevated"
                  onClick={() => { navigate(`/customers/${c.id}`); setQuery(''); setResults(null); }}
                >
                  {c.name}
                </button>
              ))}
              {!results.customers.length && <p className="px-2 py-1 text-xs text-dim">No customers</p>}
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
        <button onClick={openAlerts} className="relative rounded-lg p-2 text-muted transition-colors hover:bg-panel hover:text-white">
          <Bell size={20} />
          {unread > 0 && <span className="absolute right-1.5 top-1.5 h-2 w-2 rounded-full bg-blood animate-pulse-glow" />}
        </button>
        {alertsOpen && (
          <div className="absolute right-0 top-full z-50 mt-2 w-80 rounded-xl border border-edge bg-panel p-3 shadow-card">
            <p className="mb-2 text-[10px] uppercase tracking-wider text-dim">Alerts</p>
            <ul className="max-h-64 space-y-2 overflow-y-auto">
              {alerts.map((a, i) => (
                <li key={i} className="border-b border-edge pb-2 text-xs text-smoke last:border-0">{a}</li>
              ))}
              {!alerts.length && <li className="text-xs text-dim">All clear</li>}
            </ul>
          </div>
        )}
        <div className="hidden text-right sm:block">
          <p className="text-sm font-medium text-smoke">{user?.name}</p>
          <p className="text-[11px] text-muted">Founder</p>
        </div>
        <Button variant="ghost" size="sm" onClick={() => signOut()} aria-label="Sign out">
          <LogOut size={16} />
        </Button>
      </div>
    </header>
  );
}
