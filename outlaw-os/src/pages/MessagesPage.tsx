import { CheckCircle2, MessageSquare, Plus } from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { Badge } from '../components/ui/Badge';
import { Button } from '../components/ui/Button';
import { Card } from '../components/ui/Card';
import { Textarea } from '../components/ui/Input';
import { Modal } from '../components/ui/Modal';
import { LoadingGrid, PageHeader, SearchInput } from '../components/ui/PageHeader';
import { api } from '../lib/api';
import { useAuth } from '../lib/auth';
import { useAsync } from '../lib/hooks';
import { useLiveFeed } from '../lib/live';

export function MessagesPage() {
  const { canEdit, canAdd } = useAuth();
  const editable = canEdit('messages');
  const canCreate = canAdd('messages');
  const { messagesTick, refreshMessages } = useLiveFeed();
  const { data: messages, loading, reload } = useAsync(() => api.messages(), [messagesTick]);
  const { data: customers } = useAsync(() => api.customers());
  const [q, setQ] = useState('');
  const [replyOpen, setReplyOpen] = useState(false);
  const [replyTo, setReplyTo] = useState<{ customer_id: string; name: string } | null>(null);
  const [body, setBody] = useState('');
  const [saving, setSaving] = useState(false);
  const [liveFlash, setLiveFlash] = useState(false);

  const customerName = (id?: string) => customers?.find((c) => c.id === id)?.name ?? 'Walk-in';

  useEffect(() => {
    if (!messagesTick) return;
    setLiveFlash(true);
    const t = window.setTimeout(() => setLiveFlash(false), 1200);
    return () => window.clearTimeout(t);
  }, [messagesTick]);

  const filtered = useMemo(() => {
    const list = messages ?? [];
    if (!q.trim()) return list;
    const s = q.toLowerCase();
    return list.filter(
      (m) => m.body.toLowerCase().includes(s) || customerName(m.customer_id).toLowerCase().includes(s),
    );
  }, [messages, q, customers]);

  const unread = (messages ?? []).filter((m) => m.direction === 'inbound' && !m.is_read).length;

  const openReply = (customerId: string) => {
    setReplyTo({ customer_id: customerId, name: customerName(customerId) });
    setBody('');
    setReplyOpen(true);
  };

  const send = async () => {
    if (!replyTo || !body.trim()) return;
    setSaving(true);
    try {
      await api.createMessage({
        customer_id: replyTo.customer_id,
        direction: 'outbound',
        body: body.trim(),
      });
      setReplyOpen(false);
      reload();
      void refreshMessages();
    } finally {
      setSaving(false);
    }
  };

  if (loading && !messages) return <LoadingGrid count={4} />;

  return (
    <div>
      <PageHeader
        title="Messages"
        subtitle={
          liveFlash
            ? 'Live update received…'
            : `${unread} unread · Inbox updates live for every role with Messages access.`
        }
        action={
          canCreate ? (
            <Button
              onClick={() => {
                const first = customers?.[0];
                if (!first) return alert('Add a client first.');
                openReply(first.id);
              }}
            >
              <Plus size={16} /> New Message
            </Button>
          ) : undefined
        }
      />

      <div className="mb-6 flex flex-wrap items-center gap-3">
        <div className="flex-1">
          <SearchInput value={q} onChange={setQ} placeholder="Search messages or clients…" />
        </div>
        <span className="inline-flex items-center gap-2 rounded-lg border border-edge px-3 py-2 text-[11px] uppercase tracking-wider text-muted">
          <span className={`h-2 w-2 rounded-full ${liveFlash ? 'bg-emerald-400 animate-pulse' : 'bg-emerald-500/70'}`} />
          Live
        </span>
      </div>

      <div className="space-y-3">
        {filtered.map((m) => (
          <Card key={m.id} className="flex flex-col gap-3 p-4 sm:flex-row sm:items-start sm:justify-between">
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <p className="font-medium text-smoke">{customerName(m.customer_id)}</p>
                <Badge tone={m.direction === 'inbound' ? 'info' : 'default'}>{m.direction}</Badge>
                {!m.is_read && m.direction === 'inbound' && <Badge tone="warning">Unread</Badge>}
              </div>
              <p className="mt-2 text-sm text-muted">{m.body}</p>
              <p className="mt-2 text-[11px] text-dim">{new Date(m.created_at).toLocaleString()}</p>
            </div>
            <div className="flex shrink-0 gap-2">
              <Link to={`/customers/${m.customer_id}`}>
                <Button size="sm" variant="secondary">Profile</Button>
              </Link>
              {editable && m.direction === 'inbound' && !m.is_read && (
                <Button
                  size="sm"
                  variant="secondary"
                  onClick={async () => {
                    await api.markMessageRead(m.id);
                    reload();
                    void refreshMessages();
                  }}
                >
                  <CheckCircle2 size={14} /> Read
                </Button>
              )}
              {editable && (
                <Button size="sm" onClick={() => openReply(m.customer_id)}>
                  <MessageSquare size={14} /> Reply
                </Button>
              )}
            </div>
          </Card>
        ))}
        {!filtered.length && (
          <Card padding="lg" className="text-center text-sm text-muted">No messages yet.</Card>
        )}
      </div>

      <Modal open={replyOpen} onClose={() => setReplyOpen(false)} title={`Message ${replyTo?.name ?? ''}`}>
        <div className="space-y-4">
          {customers && (
            <label className="block text-sm text-smoke">
              <span className="mb-1.5 block text-xs uppercase tracking-wider text-muted">Client</span>
              <select
                className="w-full rounded-lg border border-edge bg-elevated px-3 py-2.5 text-sm"
                value={replyTo?.customer_id ?? ''}
                onChange={(e) => openReply(e.target.value)}
              >
                {customers.map((c) => (
                  <option key={c.id} value={c.id}>{c.name}</option>
                ))}
              </select>
            </label>
          )}
          <Textarea label="Message" value={body} onChange={(e) => setBody(e.target.value)} />
          <div className="flex justify-end gap-2">
            <Button variant="secondary" onClick={() => setReplyOpen(false)}>Cancel</Button>
            <Button onClick={send} disabled={saving || !body.trim()}>{saving ? 'Sending…' : 'Send'}</Button>
          </div>
        </div>
      </Modal>
    </div>
  );
}
