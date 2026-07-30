import { Mail, Megaphone, Plus, Star, Trash2 } from 'lucide-react';
import { useState } from 'react';
import { Badge } from '../components/ui/Badge';
import { Button } from '../components/ui/Button';
import { Card, CardHeader } from '../components/ui/Card';
import { Input, Select, Textarea } from '../components/ui/Input';
import { Modal } from '../components/ui/Modal';
import { LoadingGrid, PageHeader } from '../components/ui/PageHeader';
import { api } from '../lib/api';
import { useAuth } from '../lib/auth';
import { useAsync } from '../lib/hooks';
import type { Campaign, CampaignKind } from '../lib/types';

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
  const { canEdit, canAdd } = useAuth();
  const editable = canEdit('marketing');
  const canCreate = canAdd('marketing');
  const { data: campaigns, loading, reload } = useAsync(() => api.campaigns());
  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState<Campaign | null>(null);
  const [form, setForm] = useState({
    name: '',
    kind: 'email' as CampaignKind,
    status: 'draft' as Campaign['status'],
    subject: '',
    body: '',
  });

  if (loading) return <LoadingGrid count={4} />;

  const openCreate = () => {
    setEditing(null);
    setForm({ name: '', kind: 'email', status: 'draft', subject: '', body: '' });
    setOpen(true);
  };

  const openEdit = (c: Campaign) => {
    setEditing(c);
    setForm({
      name: c.name,
      kind: c.kind,
      status: c.status,
      subject: c.subject ?? '',
      body: c.body ?? '',
    });
    setOpen(true);
  };

  const save = async () => {
    if (!form.name.trim()) return;
    const payload = {
      name: form.name.trim(),
      kind: form.kind,
      status: form.status,
      subject: form.subject || undefined,
      body: form.body || undefined,
    };
    if (editing) await api.updateCampaign(editing.id, payload);
    else await api.createCampaign(payload);
    setOpen(false);
    reload();
  };

  return (
    <div>
      <PageHeader
        title="Marketing"
        subtitle="Email campaigns, promotions, referrals, loyalty, and review requests."
        action={canCreate ? <Button onClick={openCreate}><Megaphone size={16} /> New Campaign</Button> : undefined}
      />

      <div className="stagger mb-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {[
          { label: 'Active Campaigns', value: campaigns?.filter((c) => c.status === 'active').length ?? 0, icon: Megaphone },
          { label: 'Scheduled', value: campaigns?.filter((c) => c.status === 'scheduled').length ?? 0, icon: Mail },
          { label: 'Referrals', value: campaigns?.find((c) => c.kind === 'referral')?.stats?.referrals ?? 0, icon: Star },
          { label: 'Reviews Generated', value: campaigns?.find((c) => c.kind === 'review_request')?.stats?.reviews ?? 0, icon: Star },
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
        <CardHeader title="Campaigns" action={canCreate ? <Button size="sm" onClick={openCreate}><Plus size={14} /> New</Button> : undefined} />
        <div className="space-y-3">
          {campaigns?.map((c) => (
            <div key={c.id} className="flex flex-col gap-3 rounded-xl border border-edge p-4 transition-all hover:border-edge-accent sm:flex-row sm:items-center sm:justify-between">
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <p className="font-medium text-smoke">{c.name}</p>
                  <Badge tone={c.status === 'active' ? 'success' : c.status === 'scheduled' ? 'info' : 'default'}>{c.status}</Badge>
                </div>
                <p className="mt-1 text-xs text-dim">{kindLabels[c.kind] ?? c.kind}</p>
                {c.subject && <p className="mt-1 text-sm text-muted">{c.subject}</p>}
              </div>
              {editable && (
                <div className="flex gap-2">
                  <Button size="sm" variant="secondary" onClick={() => openEdit(c)}>Manage</Button>
                  <Button size="sm" variant="ghost" onClick={async () => { if (confirm('Delete campaign?')) { await api.deleteCampaign(c.id); reload(); } }}><Trash2 size={14} /></Button>
                </div>
              )}
            </div>
          ))}
        </div>
      </Card>

      <Modal open={open} onClose={() => setOpen(false)} title={editing ? 'Manage Campaign' : 'New Campaign'} wide>
        <div className="grid gap-4 sm:grid-cols-2">
          <Input label="Name" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
          <Select label="Type" value={form.kind} onChange={(e) => setForm({ ...form, kind: e.target.value as CampaignKind })}>
            {Object.entries(kindLabels).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
          </Select>
          <Select label="Status" value={form.status} onChange={(e) => setForm({ ...form, status: e.target.value as Campaign['status'] })}>
            <option value="draft">Draft</option>
            <option value="scheduled">Scheduled</option>
            <option value="active">Active</option>
            <option value="sent">Sent</option>
            <option value="ended">Ended</option>
          </Select>
          <Input label="Subject" value={form.subject} onChange={(e) => setForm({ ...form, subject: e.target.value })} />
          <div className="sm:col-span-2">
            <Textarea label="Body" value={form.body} onChange={(e) => setForm({ ...form, body: e.target.value })} />
          </div>
        </div>
        <div className="mt-6 flex justify-end gap-2">
          <Button variant="secondary" onClick={() => setOpen(false)}>Cancel</Button>
          <Button onClick={save} disabled={!form.name.trim()}>Save</Button>
        </div>
      </Modal>
    </div>
  );
}
