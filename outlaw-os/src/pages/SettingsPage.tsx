import { Save } from 'lucide-react';
import { useEffect, useState } from 'react';
import { Button } from '../components/ui/Button';
import { Card, CardHeader } from '../components/ui/Card';
import { Input, Textarea } from '../components/ui/Input';
import { LoadingGrid, PageHeader } from '../components/ui/PageHeader';
import { api } from '../lib/api';
import { useAuth } from '../lib/auth';
import { useAsync } from '../lib/hooks';

type ShopSettings = {
  shopName: string;
  timezone: string;
  depositPercent: number;
  walkInsEnabled: boolean;
  bookingEmail: string;
  bookingPhone: string;
  cancellationPolicy: string;
  agePolicy: string;
};

const defaults: ShopSettings = {
  shopName: 'Outlaw Tattoo Studios',
  timezone: 'America/Los_Angeles',
  depositPercent: 30,
  walkInsEnabled: true,
  bookingEmail: 'outlawtattootemecula@gmail.com',
  bookingPhone: '(951) 587-9713',
  cancellationPolicy: 'Deposits are non-refundable within 48 hours of your appointment.',
  agePolicy: 'Minors need a parent/guardian present with valid ID and birth certificate.',
};

export function SettingsPage() {
  const { canEdit } = useAuth();
  const editable = canEdit('settings');
  const { data: content, loading, reload } = useAsync(() => api.siteContent());
  const [form, setForm] = useState<ShopSettings>(defaults);
  const [saving, setSaving] = useState(false);
  const [msg, setMsg] = useState('');

  useEffect(() => {
    const row = content?.find((c) => c.section === 'settings')?.content as Partial<ShopSettings> | undefined;
    if (row) setForm({ ...defaults, ...row });
  }, [content]);

  const save = async () => {
    if (!editable) return;
    setSaving(true);
    setMsg('');
    try {
      await api.updateSiteContent('settings', form as unknown as Record<string, unknown>);
      setMsg('Shop settings saved');
      reload();
    } catch (e) {
      setMsg(e instanceof Error ? e.message : 'Save failed');
    } finally {
      setSaving(false);
    }
  };

  if (loading) return <LoadingGrid count={3} />;

  return (
    <div>
      <PageHeader title="Shop Settings" subtitle="Policies, booking defaults, and operational preferences for Outlaw OS." />
      {msg && <p className="mb-4 rounded-lg border border-edge-accent/40 bg-blood/10 px-3 py-2 text-sm text-blood-bright">{msg}</p>}
      <Card padding="lg">
        <CardHeader title="Operations" />
        <div className="grid gap-4 sm:grid-cols-2">
          <Input label="Shop Name" value={form.shopName} onChange={(e) => setForm({ ...form, shopName: e.target.value })} disabled={!editable} />
          <Input label="Timezone" value={form.timezone} onChange={(e) => setForm({ ...form, timezone: e.target.value })} disabled={!editable} />
          <Input label="Default Deposit %" type="number" value={form.depositPercent} onChange={(e) => setForm({ ...form, depositPercent: Number(e.target.value) })} disabled={!editable} />
          <Input label="Booking Phone" value={form.bookingPhone} onChange={(e) => setForm({ ...form, bookingPhone: e.target.value })} disabled={!editable} />
          <Input label="Booking Email" value={form.bookingEmail} onChange={(e) => setForm({ ...form, bookingEmail: e.target.value })} disabled={!editable} />
          <label className="flex items-center gap-2 self-end pb-2 text-sm text-smoke">
            <input type="checkbox" checked={form.walkInsEnabled} onChange={(e) => setForm({ ...form, walkInsEnabled: e.target.checked })} disabled={!editable} />
            Walk-ins enabled
          </label>
          <div className="sm:col-span-2"><Textarea label="Cancellation Policy" value={form.cancellationPolicy} onChange={(e) => setForm({ ...form, cancellationPolicy: e.target.value })} disabled={!editable} /></div>
          <div className="sm:col-span-2"><Textarea label="Age / Minor Policy" value={form.agePolicy} onChange={(e) => setForm({ ...form, agePolicy: e.target.value })} disabled={!editable} /></div>
        </div>
        {editable && <Button className="mt-4" onClick={save} disabled={saving}><Save size={16} /> {saving ? 'Saving…' : 'Save Settings'}</Button>}
      </Card>
    </div>
  );
}
