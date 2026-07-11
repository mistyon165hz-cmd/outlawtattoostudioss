import { useState } from 'react';
import { Outlet } from 'react-router-dom';
import { LiveFeedProvider } from '../../lib/live';
import { PresenceProvider } from '../../lib/presence';
import { PortalFrame } from '../ui/PortalFrame';
import { Sidebar } from './Sidebar';
import { TopBar } from './TopBar';

export function AppShell() {
  const [sidebarOpen, setSidebarOpen] = useState(false);

  return (
    <PresenceProvider>
      <LiveFeedProvider>
        <div className="portal-shell">
          <PortalFrame>
            <Sidebar open={sidebarOpen} onClose={() => setSidebarOpen(false)} />
            <div className="relative z-10 flex min-w-0 flex-1 flex-col">
              <TopBar onMenuClick={() => setSidebarOpen(true)} />
              <main className="flex-1 overflow-y-auto p-4 lg:p-8">
                <Outlet />
              </main>
            </div>
          </PortalFrame>
        </div>
      </LiveFeedProvider>
    </PresenceProvider>
  );
}
