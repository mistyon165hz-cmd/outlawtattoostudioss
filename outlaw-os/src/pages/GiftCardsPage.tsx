import { Gift, Plus } from 'lucide-react';
import { useState } from 'react';
import { Badge } from '../components/ui/Badge';
import { Button } from '../components/ui/Button';
import { Card } from '../components/ui/Card';
import { Input, Select } from '../components/ui/Input';
import { Modal } from '../components/ui/Modal';
import { LoadingGrid, PageHeader } from '../components/ui/PageHeader';
import { api } from '../lib/api';
import { useAuth } from '../lib/auth';
import { usd } from '../lib/format';
import { useAsync } from '../lib/hooks';

export function GiftCardsPage() {
  const { canEdit, canAdd } = useAuth();
  const editable = canEdit('giftcards');
  const canCreate = canAdd('giftcards');
  const { data: cards, loading, reload } = useAsync(() => api.giftCards());
  const { data: customers } = useAsync(() => api.customers());
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState({ code: '', amount: 100, issued_to: '' });
  const [saving, setSaving] = useState(false);

  const customerName = (id?: string) => customers?.find((c) => c.id === id)?.name ?? 'Unassigned';

  const save = async () => {
    setSaving(true);
    try {
      const code = form.code.trim() || `GC-OUTLAW-${Math.floor(1000 + Math.random() * 9000)}`;
      await api.createGiftCard({
        code,
        initial_amount: Number(form.amount) || 0,
        issued_to: form.issued_to || undefined,
      });
      await api.createTransaction({
        kind: 'gift_card',
        amount: Number(form.amount) || 0,
        method: 'stripe',
        memo: `Gift card ${code}`,
        customer_id: form.issued_to || undefined,
      });
      setOpen(false);
      setForm({ code: '', amount: 100, issued_to: '' });
      reload();
    } finally {
      setSaving(false);
    }
  };

  if (loading) return <LoadingGrid count={4} />;

  const totalBalance = (cards ?? []).reduce((s, c) => s + (c.balance ?? 0), 0);

  return (
    <div>
      <PageHeader
        title="Gift Cards"
        subtitle={`${usd(totalBalance)} outstanding balance across ${(cards ?? []).length} cards.`}
        action={
          canCreate ? (
            <Button onClick={() => setOpen(true)}><Gift size={16} /> Issue Gift Card</Button>
          ) : undefined
        }
      />

      <div className="stagger grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {(cards ?? []).map((c) => (
          <Card key={c.id}>
            <div className="flex items-start justify-between gap-2">
              <div>
                <p className="font-head text-lg uppercase tracking-wide text-white">{c.code}</p>
                <p className="mt-1 text-xs text-muted">
                  {c.issued_to ? customerName(c.issued_to) : 'Unassigned'}
                </p>
              </div>
              <Badge tone={c.balance > 0 ? 'success' : 'default'}>{usd(c.balance)}</Badge>
            </div>
            <p className="mt-3 text-xs text-dim">
              Issued {new Date(c.created_at).toLocaleDateString()} · Original {usd(c.initial_amount)}
            </p>
          </Card>
        ))}
        {!(cards ?? []).length && (
          <Card padding="lg" className="text-center text-sm text-muted sm:col-span-2 lg:col-span-3">
            No gift cards issued yet.
          </Card>
        )}
      </div>

      <Modal open={open} onClose={() => setOpen(false)} title="Issue Gift Card">
        <div className="space-y-4">
          <Input label="Code (optional)" value={form.code} onChange={(e) => setForm({ ...form, code: e.target.value })} placeholder="Auto-generated if blank" />
          <Input label="Amount" type="number" value={form.amount} onChange={(e) => setForm({ ...form, amount: Number(e.target.value) })} />
          <Select label="Issued To" value={form.issued_to} onChange={(e) => setForm({ ...form, issued_to: e.target.value })}>
            <option value="">Unassigned</option>
            {customers?.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
          </Select>
          <div className="flex justify-end gap-2">
            <Button variant="secondary" onClick={() => setOpen(false)}>Cancel</Button>
            <Button onClick={save} disabled={saving || !form.amount}>{saving ? 'Saving…' : 'Issue Card'}</Button>
          </div>
        </div>
      </Modal>
    </div>
  );
}
