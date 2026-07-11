import {
  BarChart3,
  Calendar,
  DollarSign,
  LayoutDashboard,
  Megaphone,
  Package,
  PenSquare,
  Users,
  UsersRound,
} from 'lucide-react';
import { NavLink } from 'react-router-dom';
import { cn } from '../../lib/cn';
import { isDemoMode } from '../../lib/supabase';

const nav = [
  { to: '/', label: 'Dashboard', icon: LayoutDashboard, end: true },
  { to: '/appointments', label: 'Appointments', icon: Calendar },
  { to: '/customers', label: 'Customers', icon: Users },
  { to: '/staff', label: 'Staff', icon: UsersRound },
  { to: '/inventory', label: 'Inventory', icon: Package },
  { to: '/finance', label: 'Finance', icon: DollarSign },
  { to: '/marketing', label: 'Marketing', icon: Megaphone },
  { to: '/content', label: 'Site Content', icon: PenSquare },
  { to: '/analytics', label: 'Analytics', icon: BarChart3 },
];

export function Sidebar({ open, onClose }: { open: boolean; onClose: () => void }) {
  return (
    <>
      {open && <div className="fixed inset-0 z-40 bg-ink/60 backdrop-blur-sm lg:hidden" onClick={onClose} />}
      <aside
        className={cn(
          'glass fixed inset-y-0 left-0 z-50 flex w-64 flex-col border-r border-edge transition-transform duration-300 lg:static lg:translate-x-0',
          open ? 'translate-x-0' : '-translate-x-full',
        )}
      >
        <div className="border-b border-edge px-5 py-5">
          <p className="font-tattoo text-2xl text-white leading-none">Outlaw OS</p>
          <p className="mt-1 text-[10px] font-semibold uppercase tracking-[0.25em] text-blood">Founder Portal</p>
        </div>

        <nav className="flex-1 space-y-0.5 overflow-y-auto px-3 py-4">
          {nav.map(({ to, label, icon: Icon, end }) => (
            <NavLink
              key={to}
              to={to}
              end={end}
              onClick={onClose}
              className={({ isActive }) =>
                cn(
                  'flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-all',
                  isActive
                    ? 'bg-blood/15 text-blood-bright shadow-glow-sm border border-edge-accent'
                    : 'text-muted hover:bg-panel hover:text-smoke',
                )
              }
            >
              <Icon size={18} />
              {label}
            </NavLink>
          ))}
        </nav>

        <div className="border-t border-edge px-4 py-4">
          {isDemoMode && (
            <p className="mb-2 rounded-lg border border-amber-800/30 bg-amber-950/30 px-3 py-2 text-[11px] text-amber-400">
              Demo mode — connect Supabase in <code className="text-amber-300">.env</code>
            </p>
          )}
          <p className="text-[10px] uppercase tracking-widest text-dim">Outlaw Tattoo Studios</p>
          <p className="text-xs text-muted">Temecula, CA</p>
        </div>
      </aside>
    </>
  );
}
