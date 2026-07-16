import { CalendarClock, Check, Plus } from 'lucide-react';
import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { Badge } from '../components/ui/Badge';
import { Button } from '../components/ui/Button';
import { Card } from '../components/ui/Card';
import { Input, Select, Textarea } from '../components/ui/Input';
import { Modal } from '../components/ui/Modal';
import { LoadingGrid, PageHeader, Tabs } from '../components/ui/PageHeader';
import { api } from '../lib/api';
import { useAuth } from '../lib/auth';
import { useAsync } from '../lib/hooks';

export function ConsultationsPage() {
  const { canEdit } = useAuth();
  const editable = canEdit('consultations');
  const { data: appointments, loading, reload } = useAsync(() => api.appointments());
  const { data: customers } = useAsync(() => api.customers());
  const { data: staff } = useAsync(() => api.staff());
  const [tab, setTab] = useState('pending');
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState({
    customer_id: '',
    staff_id: '',
    service: 'Consultation',
    starts_at: '',
    notes: '',
  });

  const customerName = (id?: string) => customers?.find((c) => c.id === id)?.name ?? 'Walk-in';
  const staffName = (id?: string) => staff?.find((s) => s.id === id)?.name ?? 'Unassigned';

  const list = useMemo(() => {
    const all = (appointments ?? []).filter(
      (a) => a.kind === 'consultation' || a.service.toLowerCase().includes('consult'),
    );
    if (tab === 'all') return all;
    if (tab === 'pending') return all.filter((a) => a.status === 'pending' || a.status === 'waitlist');
    if (tab === 'confirmed') return all.filter((a) => a.status === 'confirmed');
    if (tab === 'done') return all.filter((a) => a.status === 'completed' || a.status === 'cancelled' || a.status === 'no_show');
    return all;
  }, [appointments, tab]);

  const save = async () => {
    const start = form.starts_at || new Date(Date.now() + 86400000).toISOString().slice(0, 16);
    await api.createAppointment({
      customer_id: form.customer_id || undefined,
      staff_id: form.staff_id || undefined,
      service: form.service.trim() || 'Consultation',
      kind: 'consultation',
      starts_at: new Date(start).toISOString(),
      duration_min: 30,
      status: 'pending',
      price: 0,
      deposit: 0,
      notes: form.notes,
    });
    setOpen(false);
    reload();
  };

  if (loading) return <LoadingGrid count={4} />;

  return (
    <div>
      <PageHeader
        title="Consultations"
        subtitle="Design consults, cover-up reviews, and first-time client meetings."
        action={
          editable ? (
            <Button onClick={() => {
              const start = new Date();
              start.setDate(start.getDate() + 1);
              start.setMinutes(0, 0, 0);
              setForm({
                customer_id: '',
                staff_id: '',
                service: 'Consultation',
                starts_at: start.toISOString().slice(0, 16),
                notes: '',
              });
              setOpen(true);
            }}
            >
              <Plus size={16} /> New Consultation
            </Button>
          ) : undefined
        }
      />

      <Tabs
        active={tab}
        onChange={setTab}
        tabs={[
          { id: 'pending', label: 'Pending' },
          { id: 'confirmed', label: 'Confirmed' },
          { id: 'done', label: 'Completed / Closed' },
          { id: 'all', label: 'All' },
        ]}
      />

      <div className="space-y-3">
        {list.map((a) => (
          <Card key={a.id} className="flex flex-col gap-3 p-4 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-start gap-3">
              <CalendarClock className="mt-0.5 text-blood" size={20} />
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <p className="font-medium text-smoke">{a.service}</p>
                  <Badge tone={a.status === 'pending' ? 'warning' : a.status === 'confirmed' ? 'info' : 'default'}>
                    {a.status.replace('_', ' ')}
                  </Badge>
                </div>
                <p className="mt-1 text-xs text-muted">
                  {customerName(a.customer_id)} · {staffName(a.staff_id)} · {new Date(a.starts_at).toLocaleString()}
                </p>
                {a.notes && <p className="mt-2 text-sm text-dim">{a.notes}</p>}
              </div>
            </div>
            <div className="flex flex-wrap gap-2">
              {a.customer_id && (
                <Link to={`/customers/${a.customer_id}`}>
                  <Button size="sm" variant="secondary">Client</Button>
                </Link>
              )}
              {editable && a.status === 'pending' && (
                <Button
                  size="sm"
                  onClick={async () => {
                    await api.updateAppointment(a.id, { status: 'confirmed' });
                    reload();
                  }}
                >
                  <Check size={14} /> Confirm
                </Button>
              )}
              {editable && a.status !== 'completed' && (
                <Button
                  size="sm"
                  variant="secondary"
                  onClick={async () => {
                    await api.updateAppointment(a.id, { status: 'completed' });
                    reload();
                  }}
                >
                  Complete
                </Button>
              )}
            </div>
          </Card>
        ))}
        {!list.length && (
          <Card padding="lg" className="text-center text-sm text-muted">No consultations in this view.</Card>
        )}
      </div>

      <Modal open={open} onClose={() => setOpen(false)} title="New Consultation">
        <div className="space-y-4">
          <Input label="Service / Topic" value={form.service} onChange={(e) => setForm({ ...form, service: e.target.value })} />
          <Select label="Client" value={form.customer_id} onChange={(e) => setForm({ ...form, customer_id: e.target.value })}>
            <option value="">Unassigned / Walk-in</option>
            {customers?.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
          </Select>
          <Select label="Artist" value={form.staff_id} onChange={(e) => setForm({ ...form, staff_id: e.target.value })}>
            <option value="">Unassigned</option>
            {staff?.filter((s) => s.is_active).map((s) => (
              <option key={s.id} value={s.id}>{s.name}</option>
            ))}
          </Select>
          <Input label="When" type="datetime-local" value={form.starts_at} onChange={(e) => setForm({ ...form, starts_at: e.target.value })} />
          <Textarea label="Notes / Idea" value={form.notes} onChange={(e) => setForm({ ...form, notes: e.target.value })} />
          <div className="flex justify-end gap-2">
            <Button variant="secondary" onClick={() => setOpen(false)}>Cancel</Button>
            <Button onClick={save}>Create</Button>
          </div>
        </div>
      </Modal>
    </div>
  );
}
