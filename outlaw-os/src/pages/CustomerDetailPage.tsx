import { ArrowLeft, FileText, MessageSquare, Sparkles, Trash2 } from 'lucide-react';
import { useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { Badge } from '../components/ui/Badge';
import { Button } from '../components/ui/Button';
import { Card, CardHeader } from '../components/ui/Card';
import { Input, Select, Textarea } from '../components/ui/Input';
import { Modal } from '../components/ui/Modal';
import { LoadingGrid, Tabs } from '../components/ui/PageHeader';
import { api } from '../lib/api';
import { usd } from '../lib/format';
import { useAsync } from '../lib/hooks';
import { getCustomerLifetimeSpend, getStaffName } from '../lib/names';

export function CustomerDetailPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [tab, setTab] = useState('history');
  const { data: customer, loading, reload } = useAsync(() => api.customer(id!), [id]);
  const { data: records, reload: reloadRecords } = useAsync(() => api.serviceRecords(id), [id]);
  const { data: docs, reload: reloadDocs } = useAsync(() => api.documents(id), [id]);
  const { data: messages, reload: reloadMessages } = useAsync(() => api.messages(id), [id]);

  const [notesOpen, setNotesOpen] = useState(false);
  const [notes, setNotes] = useState('');
  const [loyalty, setLoyalty] = useState(0);
  const [msgOpen, setMsgOpen] = useState(false);
  const [msgBody, setMsgBody] = useState('');
  const [docOpen, setDocOpen] = useState(false);
  const [docForm, setDocForm] = useState({ title: '', kind: 'waiver' as 'waiver' | 'medical_form' | 'consent' });

  if (loading || !customer) return <LoadingGrid count={3} />;

  const tattoos = records?.filter((r) => r.kind === 'tattoo') ?? [];
  const piercings = records?.filter((r) => r.kind === 'piercing') ?? [];

  const openNotes = () => {
    setNotes(customer.internal_notes);
    setLoyalty(customer.loyalty_points);
    setNotesOpen(true);
  };

  const saveNotes = async () => {
    await api.updateCustomer(customer.id, { internal_notes: notes, loyalty_points: Number(loyalty) || 0 });
    setNotesOpen(false);
    reload();
  };

  const sendMessage = async () => {
    if (!msgBody.trim()) return;
    await api.createMessage({ customer_id: customer.id, direction: 'outbound', body: msgBody.trim() });
    setMsgBody('');
    setMsgOpen(false);
    reloadMessages();
  };

  const addDocument = async () => {
    if (!docForm.title.trim()) return;
    await api.createDocument({
      customer_id: customer.id,
      kind: docForm.kind,
      title: docForm.title.trim(),
      signed_on: new Date().toISOString().slice(0, 10),
    });
    setDocOpen(false);
    setDocForm({ title: '', kind: 'waiver' });
    reloadDocs();
  };

  const removeCustomer = async () => {
    if (!confirm(`Delete ${customer.name}? This cannot be undone.`)) return;
    await api.deleteCustomer(customer.id);
    navigate('/customers');
  };

  return (
    <div className="animate-rise">
      <Link to="/customers" className="mb-4 inline-flex items-center gap-2 text-sm text-muted hover:text-blood">
        <ArrowLeft size={16} /> Back to clients
      </Link>

      <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <h1 className="font-head text-4xl uppercase tracking-wide text-white">{customer.name}</h1>
          <p className="mt-1 text-sm text-muted">{customer.email} · {customer.phone}</p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Badge tone="info"><Sparkles size={12} className="mr-1 inline" />{customer.loyalty_points} loyalty pts</Badge>
          <Badge tone="success">{usd(getCustomerLifetimeSpend(customer.id))} lifetime</Badge>
          {customer.has_portal_login && <Badge>Portal login</Badge>}
          <Button size="sm" variant="danger" onClick={removeCustomer}><Trash2 size={14} /></Button>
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
          <CardHeader title="Signed Documents" action={<Button size="sm" variant="secondary" onClick={() => setDocOpen(true)}>Upload</Button>} />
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
            {!docs?.length && <p className="text-sm text-dim">No documents yet.</p>}
          </ul>
        </Card>
      )}

      {tab === 'messages' && (
        <Card padding="lg">
          <CardHeader title="Messages" action={<Button size="sm" onClick={() => setMsgOpen(true)}>Compose</Button>} />
          <div className="space-y-3">
            {messages?.map((m) => (
              <div
                key={m.id}
                className={`rounded-lg border p-3 ${m.direction === 'inbound' ? 'border-edge bg-elevated/50' : 'ml-8 border-edge-accent/30 bg-blood/5'}`}
                onClick={() => { if (!m.is_read) api.markMessageRead(m.id).then(reloadMessages); }}
              >
                <div className="mb-1 flex items-center gap-2">
                  <MessageSquare size={14} className="text-muted" />
                  <span className="text-[11px] uppercase text-dim">{m.direction}</span>
                  {!m.is_read && <Badge tone="danger">Unread</Badge>}
                </div>
                <p className="text-sm text-smoke">{m.body}</p>
              </div>
            ))}
            {!messages?.length && <p className="text-sm text-dim">No messages yet.</p>}
          </div>
        </Card>
      )}

      {tab === 'notes' && (
        <Card padding="lg">
          <CardHeader title="Internal Notes" />
          <p className="text-sm leading-relaxed text-muted">{customer.internal_notes || 'No internal notes yet.'}</p>
          <Button className="mt-4" variant="secondary" size="sm" onClick={openNotes}>Edit Notes & Loyalty</Button>
        </Card>
      )}

      <Modal open={notesOpen} onClose={() => setNotesOpen(false)} title="Edit Notes">
        <div className="space-y-4">
          <Textarea label="Internal Notes" value={notes} onChange={(e) => setNotes(e.target.value)} />
          <Input label="Loyalty Points" type="number" value={loyalty} onChange={(e) => setLoyalty(Number(e.target.value))} />
          <div className="flex justify-end gap-2">
            <Button variant="secondary" onClick={() => setNotesOpen(false)}>Cancel</Button>
            <Button onClick={saveNotes}>Save</Button>
          </div>
        </div>
      </Modal>

      <Modal open={msgOpen} onClose={() => setMsgOpen(false)} title="Compose Message">
        <div className="space-y-4">
          <Textarea label="Message" value={msgBody} onChange={(e) => setMsgBody(e.target.value)} placeholder="Type your message…" />
          <div className="flex justify-end gap-2">
            <Button variant="secondary" onClick={() => setMsgOpen(false)}>Cancel</Button>
            <Button onClick={sendMessage} disabled={!msgBody.trim()}>Send</Button>
          </div>
        </div>
      </Modal>

      <Modal open={docOpen} onClose={() => setDocOpen(false)} title="Add Document">
        <div className="space-y-4">
          <Input label="Title" value={docForm.title} onChange={(e) => setDocForm({ ...docForm, title: e.target.value })} />
          <Select label="Type" value={docForm.kind} onChange={(e) => setDocForm({ ...docForm, kind: e.target.value as typeof docForm.kind })}>
            <option value="waiver">Waiver</option>
            <option value="medical_form">Medical Form</option>
            <option value="consent">Consent</option>
          </Select>
          <div className="flex justify-end gap-2">
            <Button variant="secondary" onClick={() => setDocOpen(false)}>Cancel</Button>
            <Button onClick={addDocument} disabled={!docForm.title.trim()}>Save</Button>
          </div>
        </div>
      </Modal>
    </div>
  );
}
