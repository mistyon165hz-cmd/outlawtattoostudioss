import { ChevronRight, Mail, Phone, Plus, Shield } from 'lucide-react';
import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { Badge } from '../components/ui/Badge';
import { Button } from '../components/ui/Button';
import { Card } from '../components/ui/Card';
import { Input, Textarea } from '../components/ui/Input';
import { Modal } from '../components/ui/Modal';
import { LoadingGrid, PageHeader, SearchInput } from '../components/ui/PageHeader';
import { api } from '../lib/api';
import { useAuth } from '../lib/auth';
import { usd } from '../lib/format';
import { useAsync } from '../lib/hooks';
import { getCustomerLifetimeSpend } from '../lib/names';

export function CustomersPage() {
  const { canEdit, canAdd } = useAuth();
  const editable = canEdit('customers');
  const canCreate = canAdd('customers');
  const [query, setQuery] = useState('');
  const { data: customers, loading, reload } = useAsync(() => api.customers());
  useAsync(() => api.transactions());
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState({ name: '', email: '', phone: '', birthday: '', internal_notes: '' });
  const [saving, setSaving] = useState(false);

  const filtered = useMemo(() => {
    if (!customers) return [];
    const q = query.toLowerCase();
    return customers.filter(
      (c) => c.name.toLowerCase().includes(q) || c.email?.toLowerCase().includes(q) || c.phone?.includes(q),
    );
  }, [customers, query]);

  const save = async () => {
    if (!form.name.trim()) return;
    setSaving(true);
    await api.createCustomer({
      name: form.name.trim(),
      email: form.email || undefined,
      phone: form.phone || undefined,
      birthday: form.birthday || undefined,
      internal_notes: form.internal_notes,
    });
    setSaving(false);
    setOpen(false);
    setForm({ name: '', email: '', phone: '', birthday: '', internal_notes: '' });
    reload();
  };

  if (loading) return <LoadingGrid count={4} />;

  return (
    <div>
      <PageHeader
        title="Clients"
        subtitle="CRM profiles linked with Users & Roles — portal Client logins show up here automatically."
        action={canCreate ? <Button onClick={() => setOpen(true)}><Plus size={16} /> Add Client</Button> : undefined}
      />
      <div className="mb-6">
        <SearchInput value={query} onChange={setQuery} placeholder="Search by name, email, or phone…" />
      </div>
      <div className="stagger grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {filtered.map((c) => (
          <Link key={c.id} to={`/customers/${c.id}`}>
            <Card className="group h-full transition-all hover:-translate-y-0.5 hover:border-edge-accent">
              <div className="flex items-start justify-between">
                <div>
                  <h3 className="font-head text-xl uppercase tracking-wide text-white transition-colors group-hover:text-blood-bright">{c.name}</h3>
                  <div className="mt-2 space-y-1 text-xs text-muted">
                    {c.email && <p className="flex items-center gap-1.5"><Mail size={12} />{c.email}</p>}
                    {c.phone && <p className="flex items-center gap-1.5"><Phone size={12} />{c.phone}</p>}
                  </div>
                </div>
                <ChevronRight size={18} className="text-dim group-hover:text-blood" />
              </div>
              <div className="mt-4 flex flex-wrap gap-2">
                {c.has_portal_login && (
                  <Badge tone="success"><span className="inline-flex items-center gap-1"><Shield size={10} /> Portal</span></Badge>
                )}
                <Badge tone="info">{c.loyalty_points} pts</Badge>
                <Badge>{usd(getCustomerLifetimeSpend(c.id))} lifetime</Badge>
              </div>
            </Card>
          </Link>
        ))}
      </div>

      <Modal open={open} onClose={() => setOpen(false)} title="Add Client">
        <div className="space-y-4">
          <Input label="Full Name" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} required />
          <Input label="Email" type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} />
          <Input label="Phone" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} />
          <Input label="Birthday" type="date" value={form.birthday} onChange={(e) => setForm({ ...form, birthday: e.target.value })} />
          <Textarea label="Internal Notes" value={form.internal_notes} onChange={(e) => setForm({ ...form, internal_notes: e.target.value })} />
          <p className="text-xs text-dim">
            To give them a portal login, add the same person under Users & Roles with the Client role.
          </p>
          <div className="flex justify-end gap-2">
            <Button variant="secondary" onClick={() => setOpen(false)}>Cancel</Button>
            <Button onClick={save} disabled={saving || !form.name.trim()}>{saving ? 'Saving…' : 'Create'}</Button>
          </div>
        </div>
      </Modal>
    </div>
  );
}
