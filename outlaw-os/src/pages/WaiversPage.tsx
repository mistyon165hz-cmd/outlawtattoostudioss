import { FileCheck2, Plus, Trash2 } from 'lucide-react';
import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { Badge } from '../components/ui/Badge';
import { Button } from '../components/ui/Button';
import { Card } from '../components/ui/Card';
import { Input, Select } from '../components/ui/Input';
import { Modal } from '../components/ui/Modal';
import { LoadingGrid, PageHeader, SearchInput, Tabs } from '../components/ui/PageHeader';
import { api } from '../lib/api';
import { useAuth } from '../lib/auth';
import { useAsync } from '../lib/hooks';

export function WaiversPage() {
  const { canEdit, canAdd } = useAuth();
  const editable = canEdit('waivers');
  const canCreate = canAdd('waivers');
  const { data: docs, loading, reload } = useAsync(() => api.documents());
  const { data: customers } = useAsync(() => api.customers());
  const [tab, setTab] = useState('all');
  const [q, setQ] = useState('');
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState({
    customer_id: '',
    title: 'Liability Waiver',
    kind: 'waiver' as 'waiver' | 'medical_form' | 'consent',
    signed_on: new Date().toISOString().slice(0, 10),
  });

  const customerName = (id?: string) => customers?.find((c) => c.id === id)?.name ?? 'Unknown';

  const filtered = useMemo(() => {
    let list = docs ?? [];
    if (tab !== 'all') list = list.filter((d) => d.kind === tab);
    if (q.trim()) {
      const s = q.toLowerCase();
      list = list.filter(
        (d) => d.title.toLowerCase().includes(s) || customerName(d.customer_id).toLowerCase().includes(s),
      );
    }
    return list;
  }, [docs, tab, q, customers]);

  const save = async () => {
    if (!form.customer_id || !form.title.trim()) return;
    await api.createDocument({
      customer_id: form.customer_id,
      kind: form.kind,
      title: form.title.trim(),
      signed_on: form.signed_on || undefined,
    });
    setOpen(false);
    reload();
  };

  if (loading) return <LoadingGrid count={4} />;

  return (
    <div>
      <PageHeader
        title="Waivers & Forms"
        subtitle="Liability waivers, medical forms, and consent paperwork for every client."
        action={
          canCreate ? (
            <Button
              onClick={() => {
                setForm({
                  customer_id: customers?.[0]?.id ?? '',
                  title: 'Liability Waiver',
                  kind: 'waiver',
                  signed_on: new Date().toISOString().slice(0, 10),
                });
                setOpen(true);
              }}
            >
              <Plus size={16} /> Add Form
            </Button>
          ) : undefined
        }
      />

      <Tabs
        active={tab}
        onChange={setTab}
        tabs={[
          { id: 'all', label: 'All' },
          { id: 'waiver', label: 'Waivers' },
          { id: 'medical_form', label: 'Medical' },
          { id: 'consent', label: 'Consent' },
        ]}
      />

      <div className="mb-6">
        <SearchInput value={q} onChange={setQ} placeholder="Search by client or form title…" />
      </div>

      <div className="space-y-3">
        {filtered.map((d) => (
          <Card key={d.id} className="flex flex-col gap-3 p-4 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-start gap-3">
              <FileCheck2 className="mt-0.5 text-blood" size={20} />
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <p className="font-medium text-smoke">{d.title}</p>
                  <Badge>{d.kind.replace('_', ' ')}</Badge>
                </div>
                <p className="mt-1 text-xs text-muted">
                  {customerName(d.customer_id)}
                  {d.signed_on ? ` · signed ${d.signed_on}` : ' · not signed'}
                </p>
              </div>
            </div>
            <div className="flex gap-2">
              <Link to={`/customers/${d.customer_id}`}>
                <Button size="sm" variant="secondary">Client</Button>
              </Link>
              {editable && (
                <Button
                  size="sm"
                  variant="ghost"
                  onClick={async () => {
                    if (!confirm('Delete this form record?')) return;
                    await api.deleteDocument(d.id);
                    reload();
                  }}
                >
                  <Trash2 size={14} />
                </Button>
              )}
            </div>
          </Card>
        ))}
        {!filtered.length && (
          <Card padding="lg" className="text-center text-sm text-muted">No forms on file yet.</Card>
        )}
      </div>

      <Modal open={open} onClose={() => setOpen(false)} title="Add Form">
        <div className="space-y-4">
          <Select label="Client" value={form.customer_id} onChange={(e) => setForm({ ...form, customer_id: e.target.value })}>
            <option value="">Select…</option>
            {customers?.map((c) => (
              <option key={c.id} value={c.id}>{c.name}</option>
            ))}
          </Select>
          <Select label="Type" value={form.kind} onChange={(e) => setForm({ ...form, kind: e.target.value as typeof form.kind })}>
            <option value="waiver">Liability Waiver</option>
            <option value="medical_form">Medical Form</option>
            <option value="consent">Consent</option>
          </Select>
          <Input label="Title" value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} />
          <Input label="Signed On" type="date" value={form.signed_on} onChange={(e) => setForm({ ...form, signed_on: e.target.value })} />
          <div className="flex justify-end gap-2">
            <Button variant="secondary" onClick={() => setOpen(false)}>Cancel</Button>
            <Button onClick={save} disabled={!form.customer_id || !form.title.trim()}>Save</Button>
          </div>
        </div>
      </Modal>
    </div>
  );
}
