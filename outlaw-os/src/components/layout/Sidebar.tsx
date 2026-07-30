import {
  BarChart3,
  Calendar,
  CalendarClock,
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
} from 'lucide-react';
import { useMemo } from 'react';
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

export function Sidebar({ open, onClose }: { open: boolean; onClose: () => void }) {
  const { portalTitle, canView } = useAuth();
  const { unreadMessages } = useLiveFeed();

  const groups = useMemo(
    () =>
      NAV_GROUPS.map((group) => ({
        ...group,
        items: group.items.filter((item) => canView(item.module)),
      })).filter((group) => group.items.length > 0),
    [canView],
  );

  return (
    <>
      {open && <div className="fixed inset-0 z-40 bg-ink/60 backdrop-blur-sm lg:hidden" onClick={onClose} />}
      <aside
        className={cn(
          'glass fixed inset-y-[10px] left-[10px] z-50 flex w-64 shrink-0 flex-col border-r border-white/10 shadow-[inset_-1px_0_0_rgba(255,255,255,0.04)] transition-transform duration-300',
          'lg:static lg:inset-auto lg:left-auto lg:h-full lg:max-h-full lg:translate-x-0',
          open ? 'translate-x-0' : '-translate-x-full',
        )}
      >
        <div className="shrink-0 border-b border-edge px-4 py-3">
          <p className="font-tattoo text-xl leading-none text-white">Outlaw OS</p>
          <p className="mt-1 text-[10px] font-semibold uppercase tracking-[0.22em] text-blood">{portalTitle}</p>
        </div>

        <nav className="flex min-h-0 flex-1 flex-col gap-2 overflow-y-auto px-2 py-2 lg:overflow-hidden">
          {groups.map((group) => (
            <div key={group.id} className="shrink-0">
              <p className="mb-0.5 px-2.5 text-[9px] font-semibold uppercase tracking-[0.16em] text-blood-dark">
                {group.label}
              </p>
              <div className="space-y-0.5">
                {group.items.map(({ to, label, icon: Icon, end, module }) => (
                  <NavLink
                    key={to}
                    to={to}
                    end={end}
                    onClick={onClose}
                    className={({ isActive }) =>
                      cn(
                        'flex items-center gap-2.5 rounded-md px-2.5 py-1.5 text-[13px] font-medium transition-all',
                        isActive
                          ? 'border border-edge-accent bg-blood/15 text-blood-bright shadow-glow-sm'
                          : 'border border-transparent text-muted hover:bg-panel hover:text-smoke',
                      )
                    }
                  >
                    <Icon size={16} className="shrink-0" />
                    <span className="flex-1 truncate">{label}</span>
                    {module === 'messages' && unreadMessages > 0 && (
                      <span className="rounded-full bg-blood px-1.5 py-0.5 text-[10px] font-bold text-white">
                        {unreadMessages > 9 ? '9+' : unreadMessages}
                      </span>
                    )}
                  </NavLink>
                ))}
              </div>
            </div>
          ))}
          {!groups.length && (
            <p className="px-3 py-2 text-xs text-dim">No modules assigned to your role. Contact a founder.</p>
          )}
        </nav>

        <div className="shrink-0">
          <ProfileCard onNavigate={onClose} />
        </div>
      </aside>
    </>
  );
}
