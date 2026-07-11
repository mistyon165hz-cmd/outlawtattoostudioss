import { CalendarCheck, Footprints, Repeat, Ticket, UserMinus, UserPlus, Wallet } from 'lucide-react';
import { HorizontalBarChart, RevenueChart } from '../components/charts/Charts';
import { Card } from '../components/ui/Card';
import { LoadingGrid, PageHeader } from '../components/ui/PageHeader';
import { StatCard } from '../components/ui/StatCard';
import { api } from '../lib/api';
import { usd } from '../lib/format';
import { useAsync } from '../lib/hooks';

export function AnalyticsPage() {
  const { data: analytics, loading } = useAsync(() => api.analytics());

  if (loading || !analytics) return <LoadingGrid count={6} />;

  const emptyLeaders = !analytics.topArtists.length && !analytics.topPiercers.length;
  const emptyPopular = !analytics.popularTattoos.length && !analytics.popularPiercings.length;

  return (
    <div>
      <PageHeader
        title="Analytics"
        subtitle="Live shop performance from appointments, payments, and customers — not estimates."
      />

      <div className="stagger mb-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard label="Completed Sessions" value={analytics.completedSessions} icon={CalendarCheck} />
        <StatCard label="Repeat Rate" value={`${analytics.repeatRate}%`} icon={Repeat} />
        <StatCard label="Avg Ticket" value={analytics.averageTicket} icon={Ticket} prefix="$" />
        <StatCard label="Cancellation Rate" value={`${analytics.cancellationRate}%`} icon={UserMinus} />
      </div>

      <div className="stagger mb-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        <StatCard label="Walk-ins" value={analytics.walkIns} icon={Footprints} />
        <StatCard label="New Clients (Month)" value={analytics.newCustomersMonth} icon={UserPlus} />
        <StatCard label="Deposits Held" value={analytics.depositsHeld} icon={Wallet} prefix="$" />
      </div>

      <div className="mb-8">
        <RevenueChart data={analytics.revenueByMonth} />
        {!analytics.revenueByMonth.some((p) => p.revenue > 0) && (
          <p className="mt-2 text-center text-xs text-dim">No payment/deposit revenue recorded this year yet.</p>
        )}
      </div>

      <div className="mb-8 grid gap-6 lg:grid-cols-2">
        <HorizontalBarChart data={analytics.topArtists} dataKey="revenue" nameKey="name" title="Top Artists" />
        <HorizontalBarChart data={analytics.topPiercers} dataKey="revenue" nameKey="name" title="Top Piercers" />
      </div>
      {emptyLeaders && (
        <p className="mb-8 text-center text-xs text-dim">
          Artist/piercer rankings appear after completed appointments have a staff member and price.
        </p>
      )}

      <div className="mb-8 grid gap-6 lg:grid-cols-2">
        <Card padding="lg">
          <h3 className="mb-4 font-head text-lg uppercase text-white">Most Popular Tattoos</h3>
          {analytics.popularTattoos.length ? (
            <ul className="space-y-3">
              {analytics.popularTattoos.map((t, i) => (
                <li key={t.name} className="flex items-center justify-between border-b border-edge pb-2 last:border-0">
                  <span className="text-sm text-smoke"><span className="mr-2 text-dim">#{i + 1}</span>{t.name}</span>
                  <span className="text-sm font-medium text-blood">{t.count}</span>
                </li>
              ))}
            </ul>
          ) : (
            <p className="text-sm text-dim">No completed tattoo services yet.</p>
          )}
        </Card>
        <Card padding="lg">
          <h3 className="mb-4 font-head text-lg uppercase text-white">Most Popular Piercings</h3>
          {analytics.popularPiercings.length ? (
            <ul className="space-y-3">
              {analytics.popularPiercings.map((t, i) => (
                <li key={t.name} className="flex items-center justify-between border-b border-edge pb-2 last:border-0">
                  <span className="text-sm text-smoke"><span className="mr-2 text-dim">#{i + 1}</span>{t.name}</span>
                  <span className="text-sm font-medium text-blood">{t.count}</span>
                </li>
              ))}
            </ul>
          ) : (
            <p className="text-sm text-dim">No completed piercing services yet.</p>
          )}
        </Card>
      </div>
      {emptyPopular && null}

      <Card padding="lg">
        <div className="mb-4 flex items-center gap-2">
          <UserPlus size={18} className="text-blood" />
          <h3 className="font-head text-lg uppercase text-white">Client Growth</h3>
        </div>
        <div className="grid gap-4 sm:grid-cols-3 lg:grid-cols-6">
          {analytics.customerGrowth.map((g) => (
            <div key={g.month} className="rounded-lg border border-edge p-3 text-center">
              <p className="text-[11px] uppercase text-dim">{g.month}</p>
              <p className="mt-1 font-head text-2xl text-white">{g.new}</p>
              <p className="text-[10px] text-muted">new · {g.returning} returning</p>
            </div>
          ))}
        </div>
        {!analytics.customerGrowth.some((g) => g.new || g.returning) && (
          <p className="mt-3 text-center text-xs text-dim">Growth fills in as customers and completed visits are recorded.</p>
        )}
      </Card>

      <p className="mt-6 text-center text-xs text-dim">
        Avg ticket from recorded payments · Repeat rate = clients with 2+ completed visits · Deposits held = {usd(analytics.depositsHeld)}
      </p>
    </div>
  );
}
