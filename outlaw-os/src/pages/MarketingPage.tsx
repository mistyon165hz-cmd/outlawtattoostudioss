import { Mail, Megaphone, Star } from 'lucide-react';
import { Badge } from '../components/ui/Badge';
import { Button } from '../components/ui/Button';
import { Card, CardHeader } from '../components/ui/Card';
import { LoadingGrid, PageHeader } from '../components/ui/PageHeader';
import { api } from '../lib/api';
import { useAsync } from '../lib/hooks';

const kindLabels: Record<string, string> = {
  email: 'Email Campaign',
  announcement: 'Announcement',
  promotion: 'Promotion',
  referral: 'Referral Program',
  birthday: 'Birthday Discount',
  flash_event: 'Flash Event',
  loyalty: 'Loyalty',
  review_request: 'Review Request',
};

export function MarketingPage() {
  const { data: campaigns, loading } = useAsync(() => api.campaigns());

  if (loading) return <LoadingGrid count={4} />;

  return (
    <div>
      <PageHeader
        title="Marketing"
        subtitle="Email campaigns, promotions, referrals, loyalty, and review requests."
        action={<Button><Megaphone size={16} /> New Campaign</Button>}
      />

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4 mb-8 stagger">
        {[
          { label: 'Active Campaigns', value: campaigns?.filter((c) => c.status === 'active').length ?? 0, icon: Megaphone },
          { label: 'Scheduled', value: campaigns?.filter((c) => c.status === 'scheduled').length ?? 0, icon: Mail },
          { label: 'Referrals', value: 12, icon: Star },
          { label: 'Reviews Generated', value: 8, icon: Star },
        ].map((s) => (
          <Card key={s.label}>
            <div className="flex items-center justify-between">
              <p className="text-[11px] uppercase tracking-widest text-muted">{s.label}</p>
              <s.icon size={18} className="text-blood" />
            </div>
            <p className="mt-2 font-head text-3xl text-white">{s.value}</p>
          </Card>
        ))}
      </div>

      <Card padding="lg">
        <CardHeader title="Campaigns" />
        <div className="space-y-3">
          {campaigns?.map((c) => (
            <div key={c.id} className="flex flex-col gap-3 rounded-xl border border-edge p-4 sm:flex-row sm:items-center sm:justify-between transition-all hover:border-edge-accent">
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <p className="font-medium text-smoke">{c.name}</p>
                  <Badge tone={c.status === 'active' ? 'success' : c.status === 'scheduled' ? 'info' : 'default'}>{c.status}</Badge>
                </div>
                <p className="mt-1 text-xs text-dim">{kindLabels[c.kind] ?? c.kind}</p>
                {c.subject && <p className="mt-1 text-sm text-muted">{c.subject}</p>}
              </div>
              <Button size="sm" variant="secondary">Manage</Button>
            </div>
          ))}
        </div>
      </Card>
    </div>
  );
}
