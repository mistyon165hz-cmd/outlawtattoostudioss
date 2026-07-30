import { DndContext, type DragEndEvent, PointerSensor, useDraggable, useDroppable, useSensor, useSensors } from '@dnd-kit/core';
import { CSS } from '@dnd-kit/utilities';
import { Calendar, GripVertical, Plus, Trash2 } from 'lucide-react';
import { useMemo, useState } from 'react';
import { Badge } from '../components/ui/Badge';
import { Button } from '../components/ui/Button';
import { Card } from '../components/ui/Card';
import { Input, Select, Textarea } from '../components/ui/Input';
import { Modal } from '../components/ui/Modal';
import { LoadingGrid, PageHeader, Tabs } from '../components/ui/PageHeader';
import { api } from '../lib/api';
import { useAuth } from '../lib/auth';
import { usd } from '../lib/format';
import { useAsync } from '../lib/hooks';
import { getCustomerName, getStaffName } from '../lib/names';
import type { Appointment, AppointmentStatus } from '../lib/types';

const statusTone: Record<AppointmentStatus, 'default' | 'success' | 'warning' | 'danger' | 'info'> = {
  pending: 'warning',
  confirmed: 'info',
  completed: 'success',
  cancelled: 'danger',
  walk_in: 'default',
  waitlist: 'warning',
  no_show: 'danger',
};

const HOURS = Array.from({ length: 11 }, (_, i) => i + 10);

function AppointmentCard({
  appt,
  draggable,
  onEdit,
}: {
  appt: Appointment;
  draggable?: boolean;
  onEdit: (a: Appointment) => void;
}) {
  const { attributes, listeners, setNodeRef, transform, isDragging } = useDraggable({ id: appt.id, disabled: !draggable });
  const style = transform ? { transform: CSS.Translate.toString(transform), opacity: isDragging ? 0.5 : 1 } : undefined;

  return (
    <div
      ref={setNodeRef}
      style={style}
      className="card-gradient cursor-pointer rounded-lg border border-edge p-3 text-xs transition-all hover:border-edge-accent"
      onClick={() => onEdit(appt)}
    >
      <div className="flex items-start gap-2">
        {draggable && (
          <button
            {...listeners}
            {...attributes}
            onClick={(e) => e.stopPropagation()}
            className="mt-0.5 cursor-grab text-dim hover:text-muted"
          >
            <GripVertical size={14} />
          </button>
        )}
        <div className="min-w-0 flex-1">
          <p className="truncate font-medium text-smoke">{appt.service}</p>
          <p className="text-dim">{getCustomerName(appt.customer_id)}</p>
          <p className="text-dim">{getStaffName(appt.staff_id)}</p>
          <div className="mt-2 flex flex-wrap items-center gap-2">
            <Badge tone={statusTone[appt.status]}>{appt.status.replace('_', ' ')}</Badge>
            {appt.price ? <span className="text-muted">{usd(appt.price)}</span> : null}
          </div>
        </div>
      </div>
    </div>
  );
}

function TimeSlot({
  hour,
  date,
  appointments,
  onEdit,
}: {
  hour: number;
  date: string;
  appointments: Appointment[];
  onEdit: (a: Appointment) => void;
}) {
  const slotId = `${date}-${hour}`;
  const { setNodeRef, isOver } = useDroppable({ id: slotId });
  const slotAppts = appointments.filter((a) => {
    const d = new Date(a.starts_at);
    return d.toISOString().slice(0, 10) === date && d.getHours() === hour;
  });

  return (
    <div
      ref={setNodeRef}
      className={`min-h-[80px] rounded-lg border p-2 transition-colors ${isOver ? 'border-blood bg-blood/10' : 'border-edge/50 bg-elevated/30'}`}
    >
      <p className="mb-1 text-[10px] font-semibold text-dim">{hour > 12 ? `${hour - 12} PM` : hour === 12 ? '12 PM' : `${hour} AM`}</p>
      <div className="space-y-2">
        {slotAppts.map((a) => (
          <AppointmentCard key={a.id} appt={a} draggable onEdit={onEdit} />
        ))}
      </div>
    </div>
  );
}

const emptyForm = {
  customer_id: '',
  staff_id: '',
  service: '',
  kind: 'tattoo' as Appointment['kind'],
  starts_at: '',
  duration_min: 60,
  status: 'confirmed' as AppointmentStatus,
  price: 0,
  deposit: 0,
  notes: '',
};

export function AppointmentsPage() {
  const { canEdit, canAdd } = useAuth();
  const editable = canEdit('appointments');
  const canCreate = canAdd('appointments');
  const [view, setView] = useState('day');
  const { data: appointments, loading, reload } = useAsync(() => api.appointments());
  const { data: customers } = useAsync(() => api.customers());
  const { data: staff } = useAsync(() => api.staff());
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<Appointment | null>(null);
  const [form, setForm] = useState(emptyForm);
  const [saving, setSaving] = useState(false);

  const appts = appointments ?? [];
  const today = new Date().toISOString().slice(0, 10);
  const weekDays = useMemo(() => {
    const d = new Date();
    const day = d.getDay();
    return Array.from({ length: 7 }, (_, i) => {
      const nd = new Date(d);
      nd.setDate(d.getDate() - day + i);
      return nd.toISOString().slice(0, 10);
    });
  }, []);

  const sensors = useSensors(useSensor(PointerSensor, { activationConstraint: { distance: 8 } }));

  const openCreate = () => {
    setEditing(null);
    const start = new Date();
    start.setMinutes(0, 0, 0);
    start.setHours(Math.max(10, start.getHours() + 1));
    setForm({ ...emptyForm, starts_at: start.toISOString().slice(0, 16) });
    setModalOpen(true);
  };

  const openEdit = (a: Appointment) => {
    setEditing(a);
    setForm({
      customer_id: a.customer_id ?? '',
      staff_id: a.staff_id ?? '',
      service: a.service,
      kind: a.kind,
      starts_at: a.starts_at.slice(0, 16),
      duration_min: a.duration_min,
      status: a.status,
      price: a.price ?? 0,
      deposit: a.deposit,
      notes: a.notes,
    });
    setModalOpen(true);
  };

  const save = async () => {
    if (!form.service || !form.starts_at) return;
    setSaving(true);
    const payload = {
      customer_id: form.customer_id || undefined,
      staff_id: form.staff_id || undefined,
      service: form.service,
      kind: form.kind,
      starts_at: new Date(form.starts_at).toISOString(),
      duration_min: Number(form.duration_min) || 60,
      status: form.status,
      price: Number(form.price) || 0,
      deposit: Number(form.deposit) || 0,
      notes: form.notes,
    };
    if (editing) await api.updateAppointment(editing.id, payload);
    else await api.createAppointment(payload);
    setSaving(false);
    setModalOpen(false);
    reload();
  };

  const remove = async () => {
    if (!editing || !confirm('Delete this appointment?')) return;
    await api.deleteAppointment(editing.id);
    setModalOpen(false);
    reload();
  };

  const onDragEnd = async (event: DragEndEvent) => {
    if (!editable) return;
    const { active, over } = event;
    if (!over) return;
    const [date, hourStr] = String(over.id).split('-');
    const hour = parseInt(hourStr, 10);
    const appt = appts.find((a) => a.id === active.id);
    if (!appt) return;
    const newStart = new Date(`${date}T${String(hour).padStart(2, '0')}:00:00`);
    await api.updateAppointment(appt.id, { starts_at: newStart.toISOString() });
    reload();
  };

  if (loading) return <LoadingGrid count={6} />;

  const waitlist = appts.filter((a) => a.status === 'waitlist');
  const walkIns = appts.filter((a) => a.status === 'walk_in');

  return (
    <div>
      <PageHeader
        title="Appointments"
        subtitle="Book, reschedule, assign artists, manage waitlist and walk-ins."
        action={
          canCreate ? (
            <Button onClick={openCreate}>
              <Plus size={16} /> New Appointment
            </Button>
          ) : undefined
        }
      />

      <Tabs
        active={view}
        onChange={setView}
        tabs={[
          { id: 'day', label: 'Daily' },
          { id: 'week', label: 'Weekly' },
          { id: 'month', label: 'Monthly' },
          { id: 'waitlist', label: 'Waitlist' },
        ]}
      />

      {view === 'day' && (
        <DndContext sensors={sensors} onDragEnd={onDragEnd}>
          <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {HOURS.map((h) => (
              <TimeSlot key={h} hour={h} date={today} appointments={appts} onEdit={openEdit} />
            ))}
          </div>
        </DndContext>
      )}

      {view === 'week' && (
        <div className="grid gap-3 lg:grid-cols-7">
          {weekDays.map((day) => (
            <Card key={day} padding="sm">
              <p className="mb-2 text-center text-[11px] font-semibold uppercase text-muted">
                {new Date(day + 'T12:00:00').toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' })}
              </p>
              <div className="space-y-2">
                {appts.filter((a) => a.starts_at.startsWith(day)).map((a) => (
                  <AppointmentCard key={a.id} appt={a} onEdit={openEdit} />
                ))}
              </div>
            </Card>
          ))}
        </div>
      )}

      {view === 'month' && (
        <Card>
          <div className="mb-4 flex items-center gap-3 text-muted">
            <Calendar size={20} />
            <p className="text-sm">{appts.length} appointments — click any card to edit status, notes, or assignment.</p>
          </div>
          <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
            {appts.map((a) => (
              <AppointmentCard key={a.id} appt={a} onEdit={openEdit} />
            ))}
          </div>
        </Card>
      )}

      {view === 'waitlist' && (
        <div className="grid gap-4 lg:grid-cols-2">
          <Card padding="lg">
            <h3 className="mb-4 font-head text-lg uppercase text-white">Waitlist ({waitlist.length})</h3>
            <div className="space-y-3">
              {waitlist.map((a) => (
                <AppointmentCard key={a.id} appt={a} onEdit={openEdit} />
              ))}
            </div>
          </Card>
          <Card padding="lg">
            <h3 className="mb-4 font-head text-lg uppercase text-white">Walk-ins ({walkIns.length})</h3>
            <div className="space-y-3">
              {walkIns.map((a) => (
                <AppointmentCard key={a.id} appt={a} onEdit={openEdit} />
              ))}
            </div>
          </Card>
        </div>
      )}

      <Modal open={modalOpen} onClose={() => setModalOpen(false)} title={editing ? 'Edit Appointment' : 'New Appointment'} wide>
        <div className="grid gap-4 sm:grid-cols-2">
          <Input label="Service" value={form.service} onChange={(e) => setForm({ ...form, service: e.target.value })} placeholder="Sleeve session, Helix…" />
          <Select label="Kind" value={form.kind} onChange={(e) => setForm({ ...form, kind: e.target.value as Appointment['kind'] })}>
            <option value="tattoo">Tattoo</option>
            <option value="piercing">Piercing</option>
            <option value="consultation">Consultation</option>
          </Select>
          <Select label="Client" value={form.customer_id} onChange={(e) => setForm({ ...form, customer_id: e.target.value })}>
            <option value="">Walk-in / Unassigned</option>
            {customers?.map((c) => (
              <option key={c.id} value={c.id}>{c.name}</option>
            ))}
          </Select>
          <Select label="Artist / Piercer" value={form.staff_id} onChange={(e) => setForm({ ...form, staff_id: e.target.value })}>
            <option value="">Unassigned</option>
            {staff?.filter((s) => s.is_active).map((s) => (
              <option key={s.id} value={s.id}>{s.name} ({s.role})</option>
            ))}
          </Select>
          <Input label="Starts" type="datetime-local" value={form.starts_at} onChange={(e) => setForm({ ...form, starts_at: e.target.value })} />
          <Input label="Duration (min)" type="number" value={form.duration_min} onChange={(e) => setForm({ ...form, duration_min: Number(e.target.value) })} />
          <Select label="Status" value={form.status} onChange={(e) => setForm({ ...form, status: e.target.value as AppointmentStatus })}>
            {Object.keys(statusTone).map((s) => (
              <option key={s} value={s}>{s.replace('_', ' ')}</option>
            ))}
          </Select>
          <Input label="Price" type="number" value={form.price} onChange={(e) => setForm({ ...form, price: Number(e.target.value) })} />
          <Input label="Deposit" type="number" value={form.deposit} onChange={(e) => setForm({ ...form, deposit: Number(e.target.value) })} />
          <div className="sm:col-span-2">
            <Textarea label="Notes" value={form.notes} onChange={(e) => setForm({ ...form, notes: e.target.value })} />
          </div>
        </div>
        <div className="mt-6 flex flex-wrap justify-between gap-2">
          {editing && editable ? (
            <Button variant="danger" onClick={remove}><Trash2 size={16} /> Delete</Button>
          ) : <span />}
          <div className="flex gap-2">
            <Button variant="secondary" onClick={() => setModalOpen(false)}>{editable ? 'Cancel' : 'Close'}</Button>
            {editable && <Button onClick={save} disabled={saving || !form.service}>{saving ? 'Saving…' : 'Save'}</Button>}
          </div>
        </div>
      </Modal>
    </div>
  );
}
