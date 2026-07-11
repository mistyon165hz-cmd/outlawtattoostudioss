import { Plus, UserCog } from 'lucide-react';
import { useState } from 'react';
import { Badge } from '../components/ui/Badge';
import { Button } from '../components/ui/Button';
import { Card, CardHeader } from '../components/ui/Card';
import { Input, Select } from '../components/ui/Input';
import { Modal } from '../components/ui/Modal';
import { LoadingGrid, PageHeader, Tabs } from '../components/ui/PageHeader';
import { api } from '../lib/api';
import { useAsync } from '../lib/hooks';
import type { Staff, StaffRole } from '../lib/types';

export function StaffPage() {
  const [tab, setTab] = useState('team');
  const { data: staff, loading, reload } = useAsync(() => api.staff());
  const { data: vacations, reload: reloadVacations } = useAsync(() => api.vacations());
  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState<Staff | null>(null);
  const [form, setForm] = useState({ name: '', role: 'artist' as StaffRole, email: '', phone: '', commission_pct: 50, is_active: true });

  if (loading || !staff) return <LoadingGrid count={4} />;

  const artists = staff.filter((s) => s.role === 'artist');
  const piercers = staff.filter((s) => s.role === 'piercer');

  const openCreate = (role: StaffRole = 'artist') => {
    setEditing(null);
    setForm({ name: '', role, email: '', phone: '', commission_pct: role === 'piercer' ? 45 : 50, is_active: true });
    setOpen(true);
  };

  const openEdit = (s: Staff) => {
    setEditing(s);
    setForm({
      name: s.name,
      role: s.role,
      email: s.email ?? '',
      phone: s.phone ?? '',
      commission_pct: s.commission_pct,
      is_active: s.is_active,
    });
    setOpen(true);
  };

  const save = async () => {
    if (!form.name.trim()) return;
    const payload = {
      name: form.name.trim(),
      role: form.role,
      email: form.email || undefined,
      phone: form.phone || undefined,
      commission_pct: Number(form.commission_pct) || 50,
      is_active: form.is_active,
    };
    if (editing) await api.updateStaff(editing.id, payload);
    else await api.createStaff(payload);
    setOpen(false);
    reload();
  };

  return (
    <div>
      <PageHeader
        title="Staff Management"
        subtitle="Artists, piercers, commissions, availability, and payroll."
        action={<Button onClick={() => openCreate()}><Plus size={16} /> Add Staff</Button>}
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
        <div className="stagger grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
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
                <Button size="sm" variant="secondary" onClick={() => openEdit(s)}>Edit</Button>
                <Button size="sm" variant="ghost" onClick={() => openEdit(s)}>Permissions</Button>
              </div>
            </Card>
          ))}
        </div>
      )}

      {tab === 'artists' && (
        <Card padding="lg">
          <CardHeader title={`Artists (${artists.length})`} action={<Button size="sm" onClick={() => openCreate('artist')}>Add Artist</Button>} />
          <div className="divide-y divide-edge">
            {artists.map((a) => (
              <div key={a.id} className="flex items-center justify-between py-3">
                <button className="text-left" onClick={() => openEdit(a)}>
                  <p className="font-medium text-smoke">{a.name}</p>
                  <p className="text-xs text-dim">{a.commission_pct}% commission</p>
                </button>
                <Badge tone={a.is_active ? 'success' : 'default'}>{a.is_active ? 'Active' : 'Inactive'}</Badge>
              </div>
            ))}
          </div>
        </Card>
      )}

      {tab === 'piercers' && (
        <Card padding="lg">
          <CardHeader title={`Piercers (${piercers.length})`} action={<Button size="sm" onClick={() => openCreate('piercer')}>Add Piercer</Button>} />
          <div className="divide-y divide-edge">
            {piercers.map((p) => (
              <div key={p.id} className="flex items-center justify-between py-3">
                <button className="text-left" onClick={() => openEdit(p)}>
                  <p className="font-medium text-smoke">{p.name}</p>
                  <p className="text-xs text-dim">{p.phone ?? p.email}</p>
                </button>
                <Badge tone={p.is_active ? 'success' : 'default'}>{p.is_active ? 'Active' : 'Inactive'}</Badge>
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
              <div key={v.id} className="mb-3 flex flex-col gap-3 rounded-lg border border-edge p-4 sm:flex-row sm:items-center sm:justify-between">
                <div>
                  <p className="text-sm text-smoke">{member?.name}</p>
                  <p className="text-xs text-dim">{v.starts_on} → {v.ends_on} — {v.reason}</p>
                </div>
                <div className="flex flex-wrap gap-2">
                  <Badge tone={v.status === 'pending' ? 'warning' : v.status === 'approved' ? 'success' : 'danger'}>{v.status}</Badge>
                  {v.status === 'pending' && (
                    <>
                      <Button size="sm" variant="secondary" onClick={async () => { await api.updateVacation(v.id, { status: 'approved' }); reloadVacations(); }}>Approve</Button>
                      <Button size="sm" variant="danger" onClick={async () => { await api.updateVacation(v.id, { status: 'denied' }); reloadVacations(); }}>Deny</Button>
                    </>
                  )}
                </div>
              </div>
            );
          })}
          {!vacations?.length && <p className="text-sm text-dim">No vacation requests.</p>}
        </Card>
      )}

      {tab === 'payroll' && (
        <Card padding="lg">
          <CardHeader title="Payroll Reports" subtitle="Commission estimates from completed sessions" />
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
                    <td className="py-3 pr-4 capitalize text-muted">{s.role}</td>
                    <td className="py-3 pr-4 text-smoke">{s.commission_pct}%</td>
                    <td className="py-3"><Badge tone="info">Ready</Badge></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>
      )}

      <Modal open={open} onClose={() => setOpen(false)} title={editing ? 'Edit Staff' : 'Add Staff'}>
        <div className="space-y-4">
          <Input label="Name" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
          <Select label="Role" value={form.role} onChange={(e) => setForm({ ...form, role: e.target.value as StaffRole })}>
            <option value="artist">Artist</option>
            <option value="piercer">Piercer</option>
            <option value="front_desk">Front Desk</option>
          </Select>
          <Input label="Email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} />
          <Input label="Phone" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} />
          <Input label="Commission %" type="number" value={form.commission_pct} onChange={(e) => setForm({ ...form, commission_pct: Number(e.target.value) })} />
          <Select label="Status" value={form.is_active ? 'active' : 'inactive'} onChange={(e) => setForm({ ...form, is_active: e.target.value === 'active' })}>
            <option value="active">Active</option>
            <option value="inactive">Inactive</option>
          </Select>
          <div className="flex justify-between gap-2">
            {editing ? (
              <Button variant="danger" onClick={async () => { if (confirm('Remove this staff member?')) { await api.deleteStaff(editing.id); setOpen(false); reload(); } }}>Delete</Button>
            ) : <span />}
            <div className="flex gap-2">
              <Button variant="secondary" onClick={() => setOpen(false)}>Cancel</Button>
              <Button onClick={save} disabled={!form.name.trim()}>Save</Button>
            </div>
          </div>
        </div>
      </Modal>
    </div>
  );
}
