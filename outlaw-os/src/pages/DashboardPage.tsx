import {
  AlertTriangle,
  Calendar,
  DollarSign,
  MessageSquare,
  TrendingUp,
  UserPlus,
  Users,
  Wallet,
} from 'lucide-react';
import { useCallback, useState } from 'react';
import {
  DashboardEntrance,
  shouldPlayDashboardEntrance,
} from '../components/DashboardEntrance';
import { LiveActivityFeed } from '../components/LiveActivityFeed';
import { LiveStatusPanel } from '../components/LiveStatusPanel';
import { RevenueChart } from '../components/charts/Charts';
import { Card } from '../components/ui/Card';
import { LoadingGrid } from '../components/ui/PageHeader';
import { StatCard } from '../components/ui/StatCard';
import { portalDashboardTitle } from '../lib/access';
import { api } from '../lib/api';
import { useAuth } from '../lib/auth';
import { usd } from '../lib/format';
import { useAsync } from '../lib/hooks';

export function DashboardPage() {
  const { roles, isFounder, canView, portalTitle } = useAuth();
  const { data: metrics, loading: mLoading } = useAsync(() => api.metrics());
  const { data: chart } = useAsync(() => api.revenueChart());
  const { data: analytics } = useAsync(() => api.analytics());
  const [entranceDone, setEntranceDone] = useState(() => !shouldPlayDashboardEntrance());
  const onEntranceDone = useCallback(() => setEntranceDone(true), []);

  const dataReady = !mLoading && !!metrics;

  if (!entranceDone) {
    return (
      <DashboardEntrance
        ready={dataReady}
        portalTitle={portalTitle}
        onDone={onEntranceDone}
      />
    );
  }

  if (!metrics) return <LoadingGrid count={8} />;

  const showLive = canView('dashboard');
  const showFinance = isFounder || canView('finance');

  return (
    <div className="animate-rise">
      <div className="mb-6">
        <p className="text-[10px] font-semibold uppercase tracking-[0.25em] text-blood">{portalTitle}</p>
        <h1 className="mt-1 font-head text-4xl tracking-wide text-white uppercase md:text-5xl">
          {portalDashboardTitle(roles)}
        </h1>
        <p className="mt-2 max-w-2xl text-sm leading-relaxed text-muted">
          Live shop intelligence for Outlaw Tattoo Studios.
        </p>
      </div>

      {showLive && (
        <div className="mb-8 grid gap-6 lg:grid-cols-2">
          <LiveActivityFeed />
          <LiveStatusPanel />
        </div>
      )}

      {showFinance && (
        <div className="stagger mb-8 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          <StatCard label="Revenue Today" value={metrics.revenueToday} icon={DollarSign} prefix="$" />
          <StatCard label="Revenue This Week" value={metrics.revenueWeek} icon={TrendingUp} prefix="$" />
          <StatCard label="Revenue This Month" value={metrics.revenueMonth} icon={Wallet} prefix="$" />
          <StatCard label="Revenue This Year" value={metrics.revenueYear} icon={TrendingUp} prefix="$" />
        </div>
      )}

      <div className="stagger mb-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {showFinance && <StatCard label="Deposits" value={metrics.deposits} icon={Wallet} prefix="$" />}
        {showFinance && <StatCard label="Outstanding" value={metrics.outstanding} icon={AlertTriangle} prefix="$" />}
        <StatCard label="Total Appointments" value={metrics.totalAppointments} icon={Calendar} />
        <StatCard label="Walk-ins" value={metrics.walkIns} icon={Users} />
      </div>

      <div className="stagger mb-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard label="Pending Consultations" value={metrics.pendingConsultations} icon={Calendar} />
        <StatCard label="Unread Messages" value={metrics.unreadMessages} icon={MessageSquare} />
        <StatCard label="New Clients" value={metrics.newCustomers} icon={UserPlus} />
        <StatCard label="Staff Online" value={metrics.staffOnline} icon={Users} />
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        <div className="lg:col-span-2">
          {showFinance && chart && <RevenueChart data={chart} />}
        </div>
        <Card glow={metrics.inventoryAlerts > 0}>
          <p className="text-[11px] uppercase tracking-widest text-muted">Inventory Alerts</p>
          <p className="mt-1 font-head text-3xl text-blood-bright">{metrics.inventoryAlerts}</p>
          <p className="mt-1 text-xs text-dim">Items below threshold</p>
        </Card>
      </div>

      {showFinance && (
        <div className="mt-6 grid gap-4 animate-rise sm:grid-cols-2">
          <Card>
            <p className="text-[11px] uppercase tracking-widest text-muted">Avg Ticket</p>
            <p className="mt-1 font-head text-3xl text-white">{usd(analytics?.averageTicket ?? 0)}</p>
            <p className="mt-1 text-xs text-dim">From recorded payments</p>
          </Card>
          <Card>
            <p className="text-[11px] uppercase tracking-widest text-muted">Repeat Rate</p>
            <p className="mt-1 font-head text-3xl text-white">{analytics?.repeatRate ?? 0}%</p>
            <p className="mt-1 text-xs text-dim">Clients with 2+ completed visits</p>
          </Card>
        </div>
      )}
    </div>
  );
}
