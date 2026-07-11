import { Globe, Repeat, Ticket, UserMinus, Users } from 'lucide-react';
import { HorizontalBarChart, RevenueChart } from '../components/charts/Charts';
import { Card } from '../components/ui/Card';
import { LoadingGrid, PageHeader } from '../components/ui/PageHeader';
import { StatCard } from '../components/ui/StatCard';
import { api } from '../lib/api';
import { useAsync } from '../lib/hooks';

export function AnalyticsPage() {
  const { data: analytics, loading } = useAsync(() => api.analytics());

  if (loading || !analytics) return <LoadingGrid count={6} />;

  return (
    <div>
      <PageHeader title="Analytics" subtitle="Revenue, growth, traffic, and performance insights." />

      <div className="stagger mb-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard label="Website Visits" value={analytics.websiteVisits} icon={Globe} change={14.2} />
        <StatCard label="Repeat Customers" value={`${analytics.repeatRate}%`} icon={Repeat} />
        <StatCard label="Avg Ticket" value={analytics.averageTicket} icon={Ticket} prefix="$" />
        <StatCard label="Cancellation Rate" value={`${analytics.cancellationRate}%`} icon={UserMinus} />
      </div>

      <div className="mb-8">
        <RevenueChart data={analytics.revenueByMonth} />
      </div>

      <div className="grid gap-6 lg:grid-cols-2 mb-8">
        <HorizontalBarChart data={analytics.topArtists} dataKey="revenue" nameKey="name" title="Top Artists" />
        <HorizontalBarChart data={analytics.topPiercers} dataKey="revenue" nameKey="name" title="Top Piercers" />
      </div>

      <div className="grid gap-6 lg:grid-cols-2 mb-8">
        <Card padding="lg">
          <h3 className="mb-4 font-head text-lg uppercase text-white">Most Popular Tattoos</h3>
          <ul className="space-y-3">
            {analytics.popularTattoos.map((t, i) => (
              <li key={t.name} className="flex items-center justify-between border-b border-edge pb-2 last:border-0">
                <span className="text-sm text-smoke"><span className="mr-2 text-dim">#{i + 1}</span>{t.name}</span>
                <span className="text-sm font-medium text-blood">{t.count}</span>
              </li>
            ))}
          </ul>
        </Card>
        <Card padding="lg">
          <h3 className="mb-4 font-head text-lg uppercase text-white">Most Popular Piercings</h3>
          <ul className="space-y-3">
            {analytics.popularPiercings.map((t, i) => (
              <li key={t.name} className="flex items-center justify-between border-b border-edge pb-2 last:border-0">
                <span className="text-sm text-smoke"><span className="mr-2 text-dim">#{i + 1}</span>{t.name}</span>
                <span className="text-sm font-medium text-blood">{t.count}</span>
              </li>
            ))}
          </ul>
        </Card>
      </div>

      <Card padding="lg">
        <div className="mb-4 flex items-center gap-2">
          <Users size={18} className="text-blood" />
          <h3 className="font-head text-lg uppercase text-white">Customer Growth</h3>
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
      </Card>
    </div>
  );
}
