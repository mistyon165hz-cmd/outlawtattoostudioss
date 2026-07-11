import { Bell, LogOut, Menu, Search } from 'lucide-react';
import { useAuth } from '../../lib/auth';
import { Button } from '../ui/Button';

export function TopBar({ onMenuClick }: { onMenuClick: () => void }) {
  const { user, signOut } = useAuth();

  return (
    <header className="glass sticky top-0 z-30 flex h-16 items-center justify-between gap-4 border-b border-edge px-4 lg:px-6">
      <div className="flex items-center gap-3">
        <button onClick={onMenuClick} className="rounded-lg p-2 text-muted transition-colors hover:bg-panel hover:text-white lg:hidden">
          <Menu size={20} />
        </button>
        <div className="hidden items-center gap-2 rounded-lg border border-edge bg-elevated px-3 py-2 sm:flex">
          <Search size={16} className="text-dim" />
          <input
            type="search"
            placeholder="Search customers, appointments…"
            className="w-48 bg-transparent text-sm text-smoke placeholder:text-dim focus:outline-none md:w-64"
          />
        </div>
      </div>

      <div className="flex items-center gap-3">
        <button className="relative rounded-lg p-2 text-muted transition-colors hover:bg-panel hover:text-white">
          <Bell size={20} />
          <span className="absolute right-1.5 top-1.5 h-2 w-2 rounded-full bg-blood animate-pulse-glow" />
        </button>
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
