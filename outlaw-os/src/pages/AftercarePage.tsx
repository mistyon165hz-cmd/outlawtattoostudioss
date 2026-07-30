import { HeartPulse, Plus, Save, Trash2 } from 'lucide-react';
import { useEffect, useState } from 'react';
import { Button } from '../components/ui/Button';
import { Card, CardHeader } from '../components/ui/Card';
import { Input, Textarea } from '../components/ui/Input';
import { LoadingGrid, PageHeader, Tabs } from '../components/ui/PageHeader';
import { api } from '../lib/api';
import { useAuth } from '../lib/auth';
import { useAsync } from '../lib/hooks';

type Tip = { title: string; body: string };
type AftercareContent = {
  tattooIntro: string;
  piercingIntro: string;
  tattooTips: Tip[];
  piercingTips: Tip[];
  productsNote: string;
};

const defaults: AftercareContent = {
  tattooIntro: 'Keep it clean, moisturized, and out of the sun while it heals. Your artist will go over specifics before you leave.',
  piercingIntro: 'Clean twice daily with saline, avoid twisting jewelry, and skip pools/lakes until healed.',
  tattooTips: [
    { title: 'Wash gently', body: 'Wash 2–3 times a day with fragrance-free soap. Pat dry — never rub.' },
    { title: 'Moisturize lightly', body: 'Use a thin layer of recommended ointment or lotion. Do not over-moisturize.' },
    { title: 'No soaking', body: 'Avoid baths, pools, oceans, and long showers for at least 2 weeks.' },
    { title: 'Sun protection', body: 'Keep fresh ink covered from direct sun. After healed, use SPF on tattoos.' },
  ],
  piercingTips: [
    { title: 'Saline only', body: 'Use sterile saline spray or wound wash. Avoid alcohol, peroxide, and tea tree oil.' },
    { title: 'Hands off', body: 'Do not twist, flip, or remove jewelry during healing.' },
    { title: 'Bedding & phones', body: 'Keep pillows clean and avoid pressing phone against new piercings.' },
    { title: 'Healing time', body: 'Earlobes ~6–8 weeks; cartilage and body piercings can take months. Be patient.' },
  ],
  productsNote: 'Retail aftercare balms and saline are available at the front desk.',
};

export function AftercarePage() {
  const { canEdit, canAdd } = useAuth();
  const editable = canEdit('aftercare');
  const canCreate = canAdd('aftercare');
  const { data: content, loading, reload } = useAsync(() => api.siteContent());
  const [tab, setTab] = useState('tattoo');
  const [form, setForm] = useState<AftercareContent>(defaults);
  const [saving, setSaving] = useState(false);
  const [msg, setMsg] = useState('');

  useEffect(() => {
    const row = content?.find((c) => c.section === 'aftercare')?.content as Partial<AftercareContent> | undefined;
    if (row) setForm({ ...defaults, ...row, tattooTips: row.tattooTips?.length ? row.tattooTips : defaults.tattooTips, piercingTips: row.piercingTips?.length ? row.piercingTips : defaults.piercingTips });
  }, [content]);

  const save = async () => {
    if (!editable) return;
    setSaving(true);
    setMsg('');
    try {
      await api.updateSiteContent('aftercare', form as unknown as Record<string, unknown>);
      setMsg('Aftercare guides saved.');
      reload();
    } catch (e) {
      setMsg(e instanceof Error ? e.message : 'Save failed');
    } finally {
      setSaving(false);
    }
  };

  if (loading) return <LoadingGrid count={3} />;

  const tips = tab === 'tattoo' ? form.tattooTips : form.piercingTips;
  const setTips = (next: Tip[]) => {
    if (tab === 'tattoo') setForm({ ...form, tattooTips: next });
    else setForm({ ...form, piercingTips: next });
  };

  return (
    <div>
      <PageHeader
        title="Aftercare"
        subtitle="Tattoo and piercing healing guides for the shop floor and client handouts."
        action={
          editable ? (
            <Button onClick={save} disabled={saving}><Save size={16} /> {saving ? 'Saving…' : 'Save Guides'}</Button>
          ) : undefined
        }
      />
      {msg && <p className="mb-4 rounded-lg border border-edge-accent/40 bg-blood/10 px-3 py-2 text-sm text-blood-bright">{msg}</p>}

      <Tabs
        active={tab}
        onChange={setTab}
        tabs={[
          { id: 'tattoo', label: 'Tattoo Aftercare' },
          { id: 'piercing', label: 'Piercing Aftercare' },
          { id: 'products', label: 'Retail Note' },
        ]}
      />

      {(tab === 'tattoo' || tab === 'piercing') && (
        <Card padding="lg">
          <CardHeader
            title={tab === 'tattoo' ? 'Tattoo Healing' : 'Piercing Healing'}
            action={
              canCreate ? (
                <Button size="sm" variant="secondary" onClick={() => setTips([...tips, { title: '', body: '' }])}>
                  <Plus size={14} /> Add Tip
                </Button>
              ) : undefined
            }
          />
          <Textarea
            label="Intro"
            value={tab === 'tattoo' ? form.tattooIntro : form.piercingIntro}
            onChange={(e) =>
              tab === 'tattoo'
                ? setForm({ ...form, tattooIntro: e.target.value })
                : setForm({ ...form, piercingIntro: e.target.value })
            }
            disabled={!editable}
          />
          <div className="mt-4 space-y-4">
            {tips.map((tip, idx) => (
              <div key={idx} className="rounded-lg border border-edge p-4">
                <div className="flex items-start gap-2">
                  <HeartPulse className="mt-2 shrink-0 text-blood" size={16} />
                  <div className="flex-1 space-y-3">
                    <Input
                      label="Tip Title"
                      value={tip.title}
                      disabled={!editable}
                      onChange={(e) => {
                        const next = [...tips];
                        next[idx] = { ...next[idx], title: e.target.value };
                        setTips(next);
                      }}
                    />
                    <Textarea
                      label="Details"
                      value={tip.body}
                      disabled={!editable}
                      onChange={(e) => {
                        const next = [...tips];
                        next[idx] = { ...next[idx], body: e.target.value };
                        setTips(next);
                      }}
                    />
                    {editable && (
                      <Button size="sm" variant="ghost" onClick={() => setTips(tips.filter((_, i) => i !== idx))}>
                        <Trash2 size={14} /> Remove
                      </Button>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </Card>
      )}

      {tab === 'products' && (
        <Card padding="lg">
          <CardHeader title="Front Desk / Retail" />
          <Textarea
            label="Products note"
            value={form.productsNote}
            disabled={!editable}
            onChange={(e) => setForm({ ...form, productsNote: e.target.value })}
          />
        </Card>
      )}
    </div>
  );
}
