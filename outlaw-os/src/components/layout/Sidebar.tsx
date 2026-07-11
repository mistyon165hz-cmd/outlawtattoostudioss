import {
  BarChart3,
  Calendar,
  CalendarClock,
  ChevronDown,
  ClipboardCheck,
  DollarSign,
  Gift,
  HeartPulse,
  LayoutDashboard,
  Megaphone,
  MessageSquare,
  Package,
  PenSquare,
  Settings,
  Shield,
  Star,
  Users,
  UsersRound,
} from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import { NavLink } from 'react-router-dom';
import { useAuth } from '../../lib/auth';
import { cn } from '../../lib/cn';
import { useLiveFeed } from '../../lib/live';
import type { PortalModuleKey } from '../../lib/permissions';
import { ProfileCard } from './ProfileCard';

type NavItem = {
  to: string;
  label: string;
  icon: typeof LayoutDashboard;
  module: PortalModuleKey;
  end?: boolean;
};

type NavGroup = {
  id: string;
  label: string;
  items: NavItem[];
};

const NAV_GROUPS: NavGroup[] = [
  {
    id: 'overview',
    label: 'Overview',
    items: [
      { to: '/', label: 'Dashboard', icon: LayoutDashboard, module: 'dashboard', end: true },
      { to: '/analytics', label: 'Analytics', icon: BarChart3, module: 'analytics' },
    ],
  },
  {
    id: 'bookings',
    label: 'Bookings',
    items: [
      { to: '/appointments', label: 'Appointments', icon: Calendar, module: 'appointments' },
      { to: '/consultations', label: 'Consultations', icon: CalendarClock, module: 'consultations' },
    ],
  },
  {
    id: 'people',
    label: 'People',
    items: [
      { to: '/customers', label: 'Clients', icon: Users, module: 'customers' },
      { to: '/messages', label: 'Messages', icon: MessageSquare, module: 'messages' },
      { to: '/users', label: 'Users & Roles', icon: Shield, module: 'users' },
      { to: '/staff', label: 'Staff', icon: UsersRound, module: 'staff' },
    ],
  },
  {
    id: 'client-care',
    label: 'Client Care',
    items: [
      { to: '/waivers', label: 'Waivers & Forms', icon: ClipboardCheck, module: 'waivers' },
      { to: '/gift-cards', label: 'Gift Cards', icon: Gift, module: 'giftcards' },
      { to: '/aftercare', label: 'Aftercare', icon: HeartPulse, module: 'aftercare' },
      { to: '/reviews', label: 'Reviews', icon: Star, module: 'reviews' },
    ],
  },
  {
    id: 'operations',
    label: 'Operations',
    items: [
      { to: '/inventory', label: 'Shop Inventory', icon: Package, module: 'inventory' },
      { to: '/finance', label: 'Finance', icon: DollarSign, module: 'finance' },
      { to: '/marketing', label: 'Marketing', icon: Megaphone, module: 'marketing' },
    ],
  },
  {
    id: 'studio',
    label: 'Studio',
    items: [
      { to: '/content', label: 'Site Content', icon: PenSquare, module: 'content' },
      { to: '/settings', label: 'Shop Settings', icon: Settings, module: 'settings' },
    ],
  },
];

const NAV_STATE_KEY = 'outlaw-os-nav-groups-v2';

function loadOpenGroups(): Record<string, boolean> {
  try {
    const raw = localStorage.getItem(NAV_STATE_KEY);
    if (raw) {
      const saved = JSON.parse(raw) as Record<string, boolean>;
      // New groups default open; keep any saved collapse choices
      return Object.fromEntries(
        NAV_GROUPS.map((g) => [g.id, saved[g.id] !== undefined ? saved[g.id] : true]),
      );
    }
  } catch {
    /* ignore */
  }
  return Object.fromEntries(NAV_GROUPS.map((g) => [g.id, true]));
}

export function Sidebar({ open, onClose }: { open: boolean; onClose: () => void }) {
  const { portalTitle, canView } = useAuth();
  const { unreadMessages } = useLiveFeed();
  const [openGroups, setOpenGroups] = useState<Record<string, boolean>>(loadOpenGroups);

  useEffect(() => {
    localStorage.setItem(NAV_STATE_KEY, JSON.stringify(openGroups));
  }, [openGroups]);

  const groups = useMemo(
    () =>
      NAV_GROUPS.map((group) => ({
        ...group,
        items: group.items.filter((item) => canView(item.module)),
      })).filter((group) => group.items.length > 0),
    [canView],
  );

  const toggleGroup = (id: string) => {
    setOpenGroups((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  return (
    <>
      {open && <div className="fixed inset-0 z-40 bg-ink/60 backdrop-blur-sm lg:hidden" onClick={onClose} />}
      <aside
        className={cn(
          'glass fixed inset-y-0 left-0 z-50 flex w-64 flex-col border-r border-white/10 shadow-[inset_-1px_0_0_rgba(255,255,255,0.04)] transition-transform duration-300 lg:static lg:translate-x-0',
          open ? 'translate-x-0' : '-translate-x-full',
        )}
      >
        <div className="border-b border-edge px-5 py-5">
          <p className="font-tattoo text-2xl leading-none text-white">Outlaw OS</p>
          <p className="mt-1 text-[10px] font-semibold uppercase tracking-[0.25em] text-blood">{portalTitle}</p>
        </div>

        <nav className="flex-1 space-y-3 overflow-y-auto px-3 py-4">
          {groups.map((group) => {
            const expanded = openGroups[group.id] !== false;
            return (
              <div key={group.id}>
                <button
                  type="button"
                  onClick={() => toggleGroup(group.id)}
                  className="mb-1 flex w-full items-center justify-between px-3 py-1 text-[10px] font-semibold uppercase tracking-[0.18em] text-blood-dark transition-colors hover:text-blood"
                >
                  <span className="text-glow-subtle">{group.label}</span>
                  <ChevronDown
                    size={14}
                    className={cn('transition-transform duration-200', expanded ? 'rotate-0' : '-rotate-90')}
                  />
                </button>
                {expanded && (
                  <div className="space-y-0.5">
                    {group.items.map(({ to, label, icon: Icon, end, module }) => (
                      <NavLink
                        key={to}
                        to={to}
                        end={end}
                        onClick={onClose}
                        className={({ isActive }) =>
                          cn(
                            'flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-all',
                            isActive
                              ? 'border border-edge-accent bg-blood/15 text-blood-bright shadow-glow-sm'
                              : 'text-muted hover:bg-panel hover:text-smoke',
                          )
                        }
                      >
                        <Icon size={18} />
                        <span className="flex-1">{label}</span>
                        {module === 'messages' && unreadMessages > 0 && (
                          <span className="rounded-full bg-blood px-1.5 py-0.5 text-[10px] font-bold text-white">
                            {unreadMessages > 9 ? '9+' : unreadMessages}
                          </span>
                        )}
                      </NavLink>
                    ))}
                  </div>
                )}
              </div>
            );
          })}
          {!groups.length && (
            <p className="px-3 py-2 text-xs text-dim">No modules assigned to your role. Contact a founder.</p>
          )}
        </nav>

        <ProfileCard onNavigate={onClose} />
      </aside>
    </>
  );
}
