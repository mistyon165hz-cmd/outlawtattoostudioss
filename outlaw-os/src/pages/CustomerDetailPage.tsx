import { ArrowLeft, FileText, MessageSquare, Sparkles } from 'lucide-react';
import { useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { Badge } from '../components/ui/Badge';
import { Button } from '../components/ui/Button';
import { Card, CardHeader } from '../components/ui/Card';
import { LoadingGrid, Tabs } from '../components/ui/PageHeader';
import { api } from '../lib/api';
import { getCustomerLifetimeSpend, getStaffName } from '../lib/demo-data';
import { usd } from '../lib/format';
import { useAsync } from '../lib/hooks';

export function CustomerDetailPage() {
  const { id } = useParams<{ id: string }>();
  const [tab, setTab] = useState('history');
  const { data: customer, loading } = useAsync(() => api.customer(id!), [id]);
  const { data: records } = useAsync(() => api.serviceRecords(id), [id]);
  const { data: docs } = useAsync(() => api.documents(id), [id]);
  const { data: messages } = useAsync(() => api.messages(id), [id]);

  if (loading || !customer) return <LoadingGrid count={3} />;

  const tattoos = records?.filter((r) => r.kind === 'tattoo') ?? [];
  const piercings = records?.filter((r) => r.kind === 'piercing') ?? [];

  return (
    <div className="animate-rise">
      <Link to="/customers" className="mb-4 inline-flex items-center gap-2 text-sm text-muted hover:text-blood">
        <ArrowLeft size={16} /> Back to customers
      </Link>

      <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <h1 className="font-head text-4xl tracking-wide text-white uppercase">{customer.name}</h1>
          <p className="mt-1 text-sm text-muted">{customer.email} · {customer.phone}</p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Badge tone="info"><Sparkles size={12} className="inline mr-1" />{customer.loyalty_points} loyalty pts</Badge>
          <Badge tone="success">{usd(getCustomerLifetimeSpend(customer.id))} lifetime</Badge>
        </div>
      </div>

      <Tabs
        active={tab}
        onChange={setTab}
        tabs={[
          { id: 'history', label: 'History' },
          { id: 'documents', label: 'Forms & Waivers' },
          { id: 'messages', label: 'Messages' },
          { id: 'notes', label: 'Internal Notes' },
        ]}
      />

      {tab === 'history' && (
        <div className="grid gap-6 lg:grid-cols-2">
          <Card padding="lg">
            <CardHeader title="Tattoo History" />
            {tattoos.length === 0 ? <p className="text-sm text-dim">No tattoo records.</p> : (
              <ul className="space-y-3">
                {tattoos.map((r) => (
                  <li key={r.id} className="border-b border-edge pb-3 last:border-0">
                    <p className="text-sm text-smoke">{r.description}</p>
                    <p className="text-xs text-dim">{r.performed_on} · {getStaffName(r.staff_id)} · {usd(r.price)}</p>
                  </li>
                ))}
              </ul>
            )}
          </Card>
          <Card padding="lg">
            <CardHeader title="Piercing History" />
            {piercings.length === 0 ? <p className="text-sm text-dim">No piercing records.</p> : (
              <ul className="space-y-3">
                {piercings.map((r) => (
                  <li key={r.id} className="border-b border-edge pb-3 last:border-0">
                    <p className="text-sm text-smoke">{r.description}</p>
                    <p className="text-xs text-dim">{r.performed_on} · {getStaffName(r.staff_id)} · {usd(r.price)}</p>
                  </li>
                ))}
              </ul>
            )}
          </Card>
        </div>
      )}

      {tab === 'documents' && (
        <Card padding="lg">
          <CardHeader title="Signed Documents" action={<Button size="sm" variant="secondary">Upload</Button>} />
          <ul className="space-y-3">
            {docs?.map((d) => (
              <li key={d.id} className="flex items-center gap-3 rounded-lg border border-edge p-3">
                <FileText size={18} className="text-blood" />
                <div>
                  <p className="text-sm text-smoke">{d.title}</p>
                  <p className="text-xs text-dim">{d.kind.replace('_', ' ')} · Signed {d.signed_on}</p>
                </div>
              </li>
            ))}
          </ul>
        </Card>
      )}

      {tab === 'messages' && (
        <Card padding="lg">
          <CardHeader title="Messages" action={<Button size="sm">Compose</Button>} />
          <div className="space-y-3">
            {messages?.map((m) => (
              <div key={m.id} className={`rounded-lg border p-3 ${m.direction === 'inbound' ? 'border-edge bg-elevated/50' : 'border-edge-accent/30 bg-blood/5 ml-8'}`}>
                <div className="mb-1 flex items-center gap-2">
                  <MessageSquare size={14} className="text-muted" />
                  <span className="text-[11px] uppercase text-dim">{m.direction}</span>
                  {!m.is_read && <Badge tone="danger">Unread</Badge>}
                </div>
                <p className="text-sm text-smoke">{m.body}</p>
              </div>
            ))}
          </div>
        </Card>
      )}

      {tab === 'notes' && (
        <Card padding="lg">
          <CardHeader title="Internal Notes" />
          <p className="text-sm text-muted leading-relaxed">{customer.internal_notes || 'No internal notes yet.'}</p>
          <Button className="mt-4" variant="secondary" size="sm">Edit Notes</Button>
        </Card>
      )}
    </div>
  );
}