import { DndContext, type DragEndEvent, PointerSensor, useSensor, useSensors } from '@dnd-kit/core';
import { useDraggable, useDroppable } from '@dnd-kit/core';
import { CSS } from '@dnd-kit/utilities';
import { Calendar, GripVertical, Plus } from 'lucide-react';
import { useMemo, useState } from 'react';
import { Badge } from '../components/ui/Badge';
import { Button } from '../components/ui/Button';
import { Card } from '../components/ui/Card';
import { LoadingGrid, PageHeader, Tabs } from '../components/ui/PageHeader';
import { api } from '../lib/api';
import { getCustomerName, getStaffName } from '../lib/demo-data';
import { usd } from '../lib/format';
import { useAsync } from '../lib/hooks';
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

function AppointmentCard({ appt, draggable }: { appt: Appointment; draggable?: boolean }) {
  const { attributes, listeners, setNodeRef, transform, isDragging } = useDraggable({ id: appt.id, disabled: !draggable });
  const style = transform ? { transform: CSS.Translate.toString(transform), opacity: isDragging ? 0.5 : 1 } : undefined;

  return (
    <div ref={setNodeRef} style={style} className="card-gradient rounded-lg border border-edge p-3 text-xs transition-all hover:border-edge-accent">
      <div className="flex items-start gap-2">
        {draggable && (
          <button {...listeners} {...attributes} className="mt-0.5 cursor-grab text-dim hover:text-muted">
            <GripVertical size={14} />
          </button>
        )}
        <div className="min-w-0 flex-1">
          <p className="font-medium text-smoke truncate">{appt.service}</p>
          <p className="text-dim">{getCustomerName(appt.customer_id)}</p>
          <p className="text-dim">{getStaffName(appt.staff_id)}</p>
          <div className="mt-2 flex items-center gap-2">
            <Badge tone={statusTone[appt.status]}>{appt.status.replace('_', ' ')}</Badge>
            {appt.price ? <span className="text-muted">{usd(appt.price)}</span> : null}
          </div>
        </div>
      </div>
    </div>
  );
}

function TimeSlot({ hour, date, appointments }: { hour: number; date: string; appointments: Appointment[] }) {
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
      <p className="mb-1 text-[10px] font-semibold text-dim">{hour > 12 ? `${hour - 12} PM` : `${hour} AM`}</p>
      <div className="space-y-2">
        {slotAppts.map((a) => (
          <AppointmentCard key={a.id} appt={a} draggable />
        ))}
      </div>
    </div>
  );
}

export function AppointmentsPage() {
  const [view, setView] = useState('day');
  const { data: appointments, loading } = useAsync(() => api.appointments());
  const [local, setLocal] = useState<Appointment[] | null>(null);
  const appts = local ?? appointments ?? [];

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

  const onDragEnd = async (event: DragEndEvent) => {
    const { active, over } = event;
    if (!over || !appointments) return;
    const [date, hourStr] = String(over.id).split('-');
    const hour = parseInt(hourStr, 10);
    const appt = appts.find((a) => a.id === active.id);
    if (!appt) return;

    const newStart = new Date(`${date}T${String(hour).padStart(2, '0')}:00:00`);
    const updated = { ...appt, starts_at: newStart.toISOString() };
    setLocal(appts.map((a) => (a.id === appt.id ? updated : a)));
    await api.updateAppointment(appt.id, { starts_at: updated.starts_at });
  };

  if (loading) return <LoadingGrid count={6} />;

  const waitlist = appts.filter((a) => a.status === 'waitlist');
  const walkIns = appts.filter((a) => a.status === 'walk_in');

  return (
    <div>
      <PageHeader
        title="Appointments"
        subtitle="Daily, weekly, and monthly scheduling with drag-and-drop."
        action={<Button><Plus size={16} /> New Appointment</Button>}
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
              <TimeSlot key={h} hour={h} date={today} appointments={appts} />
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
                  <AppointmentCard key={a.id} appt={a} />
                ))}
              </div>
            </Card>
          ))}
        </div>
      )}

      {view === 'month' && (
        <Card>
          <div className="flex items-center gap-3 text-muted">
            <Calendar size={20} />
            <p className="text-sm">Monthly calendar view — {appts.length} appointments this month. Switch to daily view for drag-and-drop scheduling.</p>
          </div>
          <div className="mt-4 grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
            {appts.map((a) => (
              <AppointmentCard key={a.id} appt={a} />
            ))}
          </div>
        </Card>
      )}

      {view === 'waitlist' && (
        <div className="grid gap-4 lg:grid-cols-2">
          <Card padding="lg">
            <h3 className="mb-4 font-head text-lg uppercase text-white">Waitlist ({waitlist.length})</h3>
            <div className="space-y-3">
              {waitlist.map((a) => <AppointmentCard key={a.id} appt={a} />)}
            </div>
          </Card>
          <Card padding="lg">
            <h3 className="mb-4 font-head text-lg uppercase text-white">Walk-ins ({walkIns.length})</h3>
            <div className="space-y-3">
              {walkIns.map((a) => <AppointmentCard key={a.id} appt={a} />)}
            </div>
          </Card>
        </div>
      )}
    </div>
  );
}
