import { CreditCard, Gift, Receipt, TrendingDown, TrendingUp } from 'lucide-react';
import { useState } from 'react';
import { Badge } from '../components/ui/Badge';
import { Card, CardHeader } from '../components/ui/Card';
import { LoadingGrid, PageHeader, Tabs } from '../components/ui/PageHeader';
import { StatCard } from '../components/ui/StatCard';
import { api } from '../lib/api';
import { usd } from '../lib/format';
import { useAsync } from '../lib/hooks';

export function FinancePage() {
  const [tab, setTab] = useState('overview');
  const { data: transactions, loading } = useAsync(() => api.transactions());
  const { data: giftCards } = useAsync(() => api.giftCards());

  if (loading || !transactions) return <LoadingGrid count={4} />;

  const payments = transactions.filter((t) => t.kind === 'payment').reduce((s, t) => s + t.amount, 0);
  const deposits = transactions.filter((t) => t.kind === 'deposit').reduce((s, t) => s + t.amount, 0);
  const refunds = transactions.filter((t) => t.kind === 'refund').reduce((s, t) => s + Math.abs(t.amount), 0);
  const expenses = transactions.filter((t) => t.kind === 'expense').reduce((s, t) => s + Math.abs(t.amount), 0);
  const payroll = transactions.filter((t) => t.kind === 'payroll').reduce((s, t) => s + Math.abs(t.amount), 0);
  const profit = payments + deposits - expenses - payroll - refunds;

  return (
    <div>
      <PageHeader title="Financial Center" subtitle="Stripe payments, invoices, deposits, payroll, and reports." />

      <div className="stagger mb-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard label="Revenue" value={payments + deposits} icon={TrendingUp} prefix="$" />
        <StatCard label="Expenses" value={expenses} icon={TrendingDown} prefix="$" />
        <StatCard label="Payroll" value={payroll} icon={Receipt} prefix="$" />
        <StatCard label="Net Profit" value={profit} icon={CreditCard} prefix="$" change={profit > 0 ? 8 : -4} />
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

      {tab === 'overview' && (
        <Card padding="lg">
          <CardHeader title="Recent Transactions" subtitle="Stripe & in-shop payments" />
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
                {transactions.map((t) => (
                  <tr key={t.id} className="border-b border-edge/50">
                    <td className="py-3 pr-4"><Badge tone={t.amount < 0 ? 'danger' : 'success'}>{t.kind}</Badge></td>
                    <td className={`py-3 pr-4 font-medium ${t.amount < 0 ? 'text-blood-bright' : 'text-smoke'}`}>{usd(Math.abs(t.amount))}</td>
                    <td className="py-3 pr-4 text-muted capitalize">{t.method ?? '—'}</td>
                    <td className="py-3 pr-4 text-muted">{t.memo}</td>
                    <td className="py-3 text-dim text-xs">{new Date(t.occurred_at).toLocaleDateString()}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>
      )}

      {tab === 'giftcards' && (
        <div className="grid gap-4 sm:grid-cols-2">
          {giftCards?.map((g) => (
            <Card key={g.id}>
              <div className="flex items-center gap-3">
                <Gift size={20} className="text-blood" />
                <div>
                  <p className="font-mono text-sm text-smoke">{g.code}</p>
                  <p className="text-xs text-dim">Balance: {usd(g.balance)} / {usd(g.initial_amount)}</p>
                </div>
              </div>
            </Card>
          ))}
        </div>
      )}

      {(tab === 'invoices' || tab === 'deposits' || tab === 'refunds' || tab === 'reports') && (
        <Card padding="lg">
          <CardHeader title={tab.charAt(0).toUpperCase() + tab.slice(1)} subtitle="Connect Stripe to sync live data." />
          <p className="text-sm text-muted">Demo data shown. Add <code className="text-blood">VITE_STRIPE_PUBLISHABLE_KEY</code> for live Stripe integration.</p>
        </Card>
      )}
    </div>
  );
}
