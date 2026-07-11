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
import { RevenueChart } from '../components/charts/Charts';
import { Card, CardHeader } from '../components/ui/Card';
import { LoadingGrid, PageHeader } from '../components/ui/PageHeader';
import { StatCard } from '../components/ui/StatCard';
import { api } from '../lib/api';
import { timeAgo, usd } from '../lib/format';
import { useAsync } from '../lib/hooks';

export function DashboardPage() {
  const { data: metrics, loading: mLoading } = useAsync(() => api.metrics());
  const { data: chart } = useAsync(() => api.revenueChart());
  const { data: activity } = useAsync(() => api.activity());
  const { data: analytics } = useAsync(() => api.analytics());

  if (mLoading || !metrics) return <LoadingGrid count={8} />;

  return (
    <div>
      <PageHeader
        title="Executive Dashboard"
        subtitle="Real-time business intelligence for Outlaw Tattoo Studios."
      />

      <div className="stagger mb-8 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard label="Revenue Today" value={metrics.revenueToday} icon={DollarSign} prefix="$" />
        <StatCard label="Revenue This Week" value={metrics.revenueWeek} icon={TrendingUp} prefix="$" />
        <StatCard label="Revenue This Month" value={metrics.revenueMonth} icon={Wallet} prefix="$" />
        <StatCard label="Revenue This Year" value={metrics.revenueYear} icon={TrendingUp} prefix="$" />
      </div>

      <div className="stagger mb-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard label="Deposits" value={metrics.deposits} icon={Wallet} prefix="$" />
        <StatCard label="Outstanding" value={metrics.outstanding} icon={AlertTriangle} prefix="$" />
        <StatCard label="Total Appointments" value={metrics.totalAppointments} icon={Calendar} />
        <StatCard label="Walk-ins" value={metrics.walkIns} icon={Users} />
      </div>

      <div className="stagger mb-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard label="Pending Consultations" value={metrics.pendingConsultations} icon={Calendar} />
        <StatCard label="Unread Messages" value={metrics.unreadMessages} icon={MessageSquare} />
        <StatCard label="New Customers" value={metrics.newCustomers} icon={UserPlus} />
        <StatCard label="Staff Online" value={metrics.staffOnline} icon={Users} />
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        <div className="lg:col-span-2">
          {chart && <RevenueChart data={chart} />}
        </div>
        <Card padding="lg" className="animate-rise">
          <CardHeader title="Shop Activity" subtitle="Live feed" />
          <ul className="space-y-3">
            {activity?.map((item) => (
              <li key={item.id} className="flex gap-3 border-b border-edge pb-3 last:border-0 last:pb-0">
                <span className="mt-1 h-2 w-2 shrink-0 rounded-full bg-blood" />
                <div>
                  <p className="text-sm leading-snug text-smoke">{item.message}</p>
                  <p className="mt-0.5 text-[11px] text-dim">{timeAgo(item.occurred_at)}</p>
                </div>
              </li>
            ))}
          </ul>
        </Card>
      </div>

      <div className="mt-6 grid gap-4 animate-rise sm:grid-cols-3">
        <Card glow={metrics.inventoryAlerts > 0}>
          <p className="text-[11px] uppercase tracking-widest text-muted">Inventory Alerts</p>
          <p className="mt-1 font-head text-3xl text-blood-bright">{metrics.inventoryAlerts}</p>
          <p className="mt-1 text-xs text-dim">Items below threshold</p>
        </Card>
        <Card>
          <p className="text-[11px] uppercase tracking-widest text-muted">Avg Ticket</p>
          <p className="mt-1 font-head text-3xl text-white">{usd(analytics?.averageTicket ?? 0)}</p>
          <p className="mt-1 text-xs text-dim">From recorded payments</p>
        </Card>
        <Card>
          <p className="text-[11px] uppercase tracking-widest text-muted">Repeat Rate</p>
          <p className="mt-1 font-head text-3xl text-white">{analytics?.repeatRate ?? 0}%</p>
          <p className="mt-1 text-xs text-dim">Customer retention</p>
        </Card>
      </div>
    </div>
  );
}
