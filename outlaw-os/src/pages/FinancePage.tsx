import { CreditCard, Gift, Plus, Receipt, TrendingDown, TrendingUp } from 'lucide-react';
import { useMemo, useState } from 'react';
import { Badge } from '../components/ui/Badge';
import { Button } from '../components/ui/Button';
import { Card, CardHeader } from '../components/ui/Card';
import { Input, Select } from '../components/ui/Input';
import { Modal } from '../components/ui/Modal';
import { LoadingGrid, PageHeader, Tabs } from '../components/ui/PageHeader';
import { StatCard } from '../components/ui/StatCard';
import { api } from '../lib/api';
import { useAuth } from '../lib/auth';
import { usd } from '../lib/format';
import { useAsync } from '../lib/hooks';
import type { TransactionKind } from '../lib/types';

export function FinancePage() {
  const { canEdit, canAdd } = useAuth();
  const editable = canEdit('finance');
  const canCreate = canAdd('finance');
  const [tab, setTab] = useState('overview');
  const { data: transactions, loading, reload } = useAsync(() => api.transactions());
  const { data: giftCards, reload: reloadCards } = useAsync(() => api.giftCards());
  const { data: customers } = useAsync(() => api.customers());
  const [txOpen, setTxOpen] = useState(false);
  const [gcOpen, setGcOpen] = useState(false);
  const [txForm, setTxForm] = useState({ kind: 'payment' as TransactionKind, amount: 0, method: 'stripe', memo: '', customer_id: '' });
  const [gcForm, setGcForm] = useState({ code: '', amount: 100, issued_to: '' });

  const txs = transactions ?? [];

  const totals = useMemo(() => {
    const payments = txs.filter((t) => t.kind === 'payment').reduce((s, t) => s + t.amount, 0);
    const deposits = txs.filter((t) => t.kind === 'deposit').reduce((s, t) => s + t.amount, 0);
    const refunds = txs.filter((t) => t.kind === 'refund').reduce((s, t) => s + Math.abs(t.amount), 0);
    const expenses = txs.filter((t) => t.kind === 'expense').reduce((s, t) => s + Math.abs(t.amount), 0);
    const payroll = txs.filter((t) => t.kind === 'payroll').reduce((s, t) => s + Math.abs(t.amount), 0);
    return { payments, deposits, refunds, expenses, payroll, profit: payments + deposits - expenses - payroll - refunds };
  }, [txs]);

  if (loading) return <LoadingGrid count={4} />;

  const filtered =
    tab === 'deposits' ? txs.filter((t) => t.kind === 'deposit')
      : tab === 'refunds' ? txs.filter((t) => t.kind === 'refund')
        : tab === 'invoices' ? txs.filter((t) => t.kind === 'payment')
          : txs;

  const saveTx = async () => {
    const signed = ['refund', 'expense', 'payroll'].includes(txForm.kind)
      ? -Math.abs(Number(txForm.amount) || 0)
      : Math.abs(Number(txForm.amount) || 0);
    await api.createTransaction({
      kind: txForm.kind,
      amount: signed,
      method: txForm.method,
      memo: txForm.memo,
      customer_id: txForm.customer_id || undefined,
    });
    setTxOpen(false);
    setTxForm({ kind: 'payment', amount: 0, method: 'stripe', memo: '', customer_id: '' });
    reload();
  };

  const saveGiftCard = async () => {
    const code = txForm.memo; // unused
    void code;
    const cardCode = gcForm.code.trim() || `GC-OUTLAW-${Math.floor(1000 + Math.random() * 9000)}`;
    await api.createGiftCard({
      code: cardCode,
      initial_amount: Number(gcForm.amount) || 0,
      issued_to: gcForm.issued_to || undefined,
    });
    await api.createTransaction({
      kind: 'gift_card',
      amount: Number(gcForm.amount) || 0,
      method: 'stripe',
      memo: `Gift card ${cardCode}`,
      customer_id: gcForm.issued_to || undefined,
    });
    setGcOpen(false);
    setGcForm({ code: '', amount: 100, issued_to: '' });
    reloadCards();
    reload();
  };

  return (
    <div>
      <PageHeader
        title="Financial Center"
        subtitle="Payments, deposits, refunds, gift cards, payroll, and profit."
        action={
          canCreate ? (
            <div className="flex gap-2">
              <Button variant="secondary" onClick={() => setGcOpen(true)}><Gift size={16} /> Gift Card</Button>
              <Button onClick={() => setTxOpen(true)}><Plus size={16} /> Record Transaction</Button>
            </div>
          ) : undefined
        }
      />

      <div className="stagger mb-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard label="Revenue" value={totals.payments + totals.deposits} icon={TrendingUp} prefix="$" />
        <StatCard label="Expenses" value={totals.expenses} icon={TrendingDown} prefix="$" />
        <StatCard label="Payroll" value={totals.payroll} icon={Receipt} prefix="$" />
        <StatCard label="Net Profit" value={totals.profit} icon={CreditCard} prefix="$" />
      </div>

      <Tabs
        active={tab}
        onChange={setTab}
        tabs={[
          { id: 'overview', label: 'Transactions' },
          { id: 'invoices', label: 'Invoices' },
          { id: 'deposits', label: 'Deposits' },
          { id: 'refunds', label: 'Refunds' },
          { id: 'giftcards', label: 'Gift Cards' },
          { id: 'reports', label: 'Reports' },
        ]}
      />

      {(tab === 'overview' || tab === 'invoices' || tab === 'deposits' || tab === 'refunds') && (
        <Card padding="lg">
          <CardHeader title={tab === 'overview' ? 'Recent Transactions' : tab.charAt(0).toUpperCase() + tab.slice(1)} />
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-edge text-left text-[11px] uppercase tracking-wider text-muted">
                  <th className="pb-3 pr-4">Type</th>
                  <th className="pb-3 pr-4">Amount</th>
                  <th className="pb-3 pr-4">Method</th>
                  <th className="pb-3 pr-4">Memo</th>
                  <th className="pb-3">Date</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((t) => (
                  <tr key={t.id} className="border-b border-edge/50">
                    <td className="py-3 pr-4"><Badge tone={t.amount < 0 ? 'danger' : 'success'}>{t.kind}</Badge></td>
                    <td className={`py-3 pr-4 font-medium ${t.amount < 0 ? 'text-blood-bright' : 'text-smoke'}`}>{usd(Math.abs(t.amount))}</td>
                    <td className="py-3 pr-4 capitalize text-muted">{t.method ?? '—'}</td>
                    <td className="py-3 pr-4 text-muted">{t.memo}</td>
                    <td className="py-3 text-xs text-dim">{new Date(t.occurred_at).toLocaleDateString()}</td>
                  </tr>
                ))}
                {!filtered.length && (
                  <tr><td colSpan={5} className="py-8 text-center text-sm text-dim">No records yet.</td></tr>
                )}
              </tbody>
            </table>
          </div>
        </Card>
      )}

      {tab === 'giftcards' && (
        <div className="grid gap-4 sm:grid-cols-2">
          {giftCards?.map((g) => (
            <Card key={g.id}>
              <div className="flex items-center justify-between gap-3">
                <div className="flex items-center gap-3">
                  <Gift size={20} className="text-blood" />
                  <div>
                    <p className="font-mono text-sm text-smoke">{g.code}</p>
                    <p className="text-xs text-dim">Balance: {usd(g.balance)} / {usd(g.initial_amount)}</p>
                  </div>
                </div>
                <Button
                  size="sm"
                  variant="secondary"
                  disabled={g.balance <= 0}
                  onClick={async () => {
                    const redeem = Math.min(25, g.balance);
                    await api.updateGiftCard(g.id, { balance: g.balance - redeem });
                    await api.createTransaction({ kind: 'payment', amount: redeem, method: 'gift_card', memo: `Redeemed ${g.code}`, customer_id: g.issued_to });
                    reloadCards();
                    reload();
                  }}
                >
                  Redeem $25
                </Button>
              </div>
            </Card>
          ))}
        </div>
      )}

      {tab === 'reports' && (
        <Card padding="lg">
          <CardHeader title="P&L Snapshot" subtitle="Computed from recorded transactions" />
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            <div className="rounded-lg border border-edge p-4"><p className="text-xs uppercase text-dim">Payments</p><p className="font-head text-2xl text-white">{usd(totals.payments)}</p></div>
            <div className="rounded-lg border border-edge p-4"><p className="text-xs uppercase text-dim">Deposits</p><p className="font-head text-2xl text-white">{usd(totals.deposits)}</p></div>
            <div className="rounded-lg border border-edge p-4"><p className="text-xs uppercase text-dim">Refunds</p><p className="font-head text-2xl text-blood-bright">{usd(totals.refunds)}</p></div>
            <div className="rounded-lg border border-edge p-4"><p className="text-xs uppercase text-dim">Expenses</p><p className="font-head text-2xl text-blood-bright">{usd(totals.expenses)}</p></div>
            <div className="rounded-lg border border-edge p-4"><p className="text-xs uppercase text-dim">Payroll</p><p className="font-head text-2xl text-blood-bright">{usd(totals.payroll)}</p></div>
            <div className="rounded-lg border border-edge-accent p-4"><p className="text-xs uppercase text-dim">Net Profit</p><p className="font-head text-2xl text-white">{usd(totals.profit)}</p></div>
          </div>
        </Card>
      )}

      <Modal open={txOpen} onClose={() => setTxOpen(false)} title="Record Transaction">
        <div className="space-y-4">
          <Select label="Type" value={txForm.kind} onChange={(e) => setTxForm({ ...txForm, kind: e.target.value as TransactionKind })}>
            <option value="payment">Payment</option>
            <option value="deposit">Deposit</option>
            <option value="refund">Refund</option>
            <option value="expense">Expense</option>
            <option value="payroll">Payroll</option>
            <option value="gift_card">Gift Card Sale</option>
          </Select>
          <Input label="Amount" type="number" value={txForm.amount} onChange={(e) => setTxForm({ ...txForm, amount: Number(e.target.value) })} />
          <Select label="Method" value={txForm.method} onChange={(e) => setTxForm({ ...txForm, method: e.target.value })}>
            <option value="stripe">Stripe</option>
            <option value="card">Card</option>
            <option value="cash">Cash</option>
            <option value="ach">ACH</option>
            <option value="gift_card">Gift Card</option>
          </Select>
          <Select label="Client (optional)" value={txForm.customer_id} onChange={(e) => setTxForm({ ...txForm, customer_id: e.target.value })}>
            <option value="">None</option>
            {customers?.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
          </Select>
          <Input label="Memo" value={txForm.memo} onChange={(e) => setTxForm({ ...txForm, memo: e.target.value })} />
          <div className="flex justify-end gap-2">
            <Button variant="secondary" onClick={() => setTxOpen(false)}>Cancel</Button>
            <Button onClick={saveTx} disabled={!txForm.amount}>Save</Button>
          </div>
        </div>
      </Modal>

      <Modal open={gcOpen} onClose={() => setGcOpen(false)} title="Issue Gift Card">
        <div className="space-y-4">
          <Input label="Code (optional)" value={gcForm.code} onChange={(e) => setGcForm({ ...gcForm, code: e.target.value })} placeholder="Auto-generated if blank" />
          <Input label="Amount" type="number" value={gcForm.amount} onChange={(e) => setGcForm({ ...gcForm, amount: Number(e.target.value) })} />
          <Select label="Issued To" value={gcForm.issued_to} onChange={(e) => setGcForm({ ...gcForm, issued_to: e.target.value })}>
            <option value="">Unassigned</option>
            {customers?.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
          </Select>
          <div className="flex justify-end gap-2">
            <Button variant="secondary" onClick={() => setGcOpen(false)}>Cancel</Button>
            <Button onClick={saveGiftCard} disabled={!gcForm.amount}>Issue</Button>
          </div>
        </div>
      </Modal>
    </div>
  );
}
