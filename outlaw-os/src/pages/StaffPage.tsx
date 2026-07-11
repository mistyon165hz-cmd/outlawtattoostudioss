import { Plus, UserCog } from 'lucide-react';
import { useState } from 'react';
import { Badge } from '../components/ui/Badge';
import { Button } from '../components/ui/Button';
import { Card, CardHeader } from '../components/ui/Card';
import { LoadingGrid, PageHeader, Tabs } from '../components/ui/PageHeader';
import { api } from '../lib/api';
import { useAsync } from '../lib/hooks';

export function StaffPage() {
  const [tab, setTab] = useState('team');
  const { data: staff, loading } = useAsync(() => api.staff());
  const { data: vacations } = useAsync(() => api.vacations());

  if (loading || !staff) return <LoadingGrid count={4} />;

  const artists = staff.filter((s) => s.role === 'artist');
  const piercers = staff.filter((s) => s.role === 'piercer');

  return (
    <div>
      <PageHeader
        title="Staff Management"
        subtitle="Artists, piercers, commissions, availability, and payroll."
        action={<Button><Plus size={16} /> Add Staff</Button>}
      />

      <Tabs
        active={tab}
        onChange={setTab}
        tabs={[
          { id: 'team', label: 'Team' },
          { id: 'artists', label: 'Artists' },
          { id: 'piercers', label: 'Piercers' },
          { id: 'vacation', label: 'Vacation' },
          { id: 'payroll', label: 'Payroll' },
        ]}
      />

      {tab === 'team' && (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 stagger">
          {staff.map((s) => (
            <Card key={s.id} className="transition-all hover:border-edge-accent">
              <div className="flex items-start justify-between">
                <div>
                  <h3 className="font-head text-xl uppercase text-white">{s.name}</h3>
                  <Badge className="mt-2" tone={s.is_active ? 'success' : 'default'}>{s.role}</Badge>
                </div>
                <UserCog size={20} className="text-dim" />
              </div>
              <div className="mt-4 space-y-1 text-xs text-muted">
                <p>Commission: {s.commission_pct}%</p>
                {s.email && <p>{s.email}</p>}
                {s.phone && <p>{s.phone}</p>}
              </div>
              <div className="mt-4 flex gap-2">
                <Button size="sm" variant="secondary">Edit</Button>
                <Button size="sm" variant="ghost">Permissions</Button>
              </div>
            </Card>
          ))}
        </div>
      )}

      {tab === 'artists' && (
        <Card padding="lg">
          <CardHeader title={`Artists (${artists.length})`} action={<Button size="sm">Add Artist</Button>} />
          <div className="divide-y divide-edge">
            {artists.map((a) => (
              <div key={a.id} className="flex items-center justify-between py-3">
                <div>
                  <p className="font-medium text-smoke">{a.name}</p>
                  <p className="text-xs text-dim">{a.commission_pct}% commission</p>
                </div>
                <Badge tone={a.is_active ? 'success' : 'default'}>{a.is_active ? 'Active' : 'Inactive'}</Badge>
              </div>
            ))}
          </div>
        </Card>
      )}

      {tab === 'piercers' && (
        <Card padding="lg">
          <CardHeader title={`Piercers (${piercers.length})`} action={<Button size="sm">Add Piercer</Button>} />
          <div className="divide-y divide-edge">
            {piercers.map((p) => (
              <div key={p.id} className="flex items-center justify-between py-3">
                <div>
                  <p className="font-medium text-smoke">{p.name}</p>
                  <p className="text-xs text-dim">{p.phone ?? p.email}</p>
                </div>
                <Badge tone="success">Active</Badge>
              </div>
            ))}
          </div>
        </Card>
      )}

      {tab === 'vacation' && (
        <Card padding="lg">
          <CardHeader title="Vacation Requests" />
          {vacations?.map((v) => {
            const member = staff.find((s) => s.id === v.staff_id);
            return (
              <div key={v.id} className="mb-3 flex items-center justify-between rounded-lg border border-edge p-4">
                <div>
                  <p className="text-sm text-smoke">{member?.name}</p>
                  <p className="text-xs text-dim">{v.starts_on} → {v.ends_on} — {v.reason}</p>
                </div>
                <div className="flex gap-2">
                  <Badge tone={v.status === 'pending' ? 'warning' : v.status === 'approved' ? 'success' : 'danger'}>{v.status}</Badge>
                  {v.status === 'pending' && (
                    <>
                      <Button size="sm" variant="secondary">Approve</Button>
                      <Button size="sm" variant="danger">Deny</Button>
                    </>
                  )}
                </div>
              </div>
            );
          })}
        </Card>
      )}

      {tab === 'payroll' && (
        <Card padding="lg">
          <CardHeader title="Payroll Reports" subtitle="Bi-weekly commission summaries" />
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-edge text-left text-[11px] uppercase tracking-wider text-muted">
                  <th className="pb-3 pr-4">Staff</th>
                  <th className="pb-3 pr-4">Role</th>
                  <th className="pb-3 pr-4">Commission</th>
                  <th className="pb-3">Status</th>
                </tr>
              </thead>
              <tbody>
                {staff.filter((s) => s.is_active).map((s) => (
                  <tr key={s.id} className="border-b border-edge/50">
                    <td className="py-3 pr-4 text-smoke">{s.name}</td>
                    <td className="py-3 pr-4 text-muted capitalize">{s.role}</td>
                    <td className="py-3 pr-4 text-smoke">{s.commission_pct}%</td>
                    <td className="py-3"><Badge tone="info">Ready</Badge></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>
      )}
    </div>
  );
}
