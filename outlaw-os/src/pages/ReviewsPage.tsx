import { Plus, Star, Trash2 } from 'lucide-react';
import { useEffect, useState } from 'react';
import { Badge } from '../components/ui/Badge';
import { Button } from '../components/ui/Button';
import { Card, CardHeader } from '../components/ui/Card';
import { Input, Select, Textarea } from '../components/ui/Input';
import { Modal } from '../components/ui/Modal';
import { LoadingGrid, PageHeader } from '../components/ui/PageHeader';
import { api } from '../lib/api';
import { useAuth } from '../lib/auth';
import { useAsync } from '../lib/hooks';

type Review = {
  id: string;
  client: string;
  platform: string;
  rating: number;
  body: string;
  date: string;
  featured: boolean;
};

type ReviewsContent = { items: Review[]; requestNote: string };

const empty: ReviewsContent = {
  items: [],
  requestNote: 'Ask happy clients for a Google or Instagram review before they leave the shop.',
};

export function ReviewsPage() {
  const { canEdit, canAdd } = useAuth();
  const editable = canEdit('reviews');
  const canCreate = canAdd('reviews');
  const { data: content, loading, reload } = useAsync(() => api.siteContent());
  const [data, setData] = useState<ReviewsContent>(empty);
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState({ client: '', platform: 'Google', rating: 5, body: '', date: new Date().toISOString().slice(0, 10), featured: false });
  const [saving, setSaving] = useState(false);
  const [msg, setMsg] = useState('');

  useEffect(() => {
    const row = content?.find((c) => c.section === 'reviews')?.content as Partial<ReviewsContent> | undefined;
    if (row) setData({ items: Array.isArray(row.items) ? row.items : [], requestNote: row.requestNote || empty.requestNote });
  }, [content]);

  const persist = async (next: ReviewsContent) => {
    setSaving(true);
    setMsg('');
    try {
      await api.updateSiteContent('reviews', next as unknown as Record<string, unknown>);
      setData(next);
      setMsg('Reviews saved.');
      reload();
    } catch (e) {
      setMsg(e instanceof Error ? e.message : 'Save failed');
    } finally {
      setSaving(false);
    }
  };

  const add = async () => {
    if (!form.client.trim()) return;
    const item: Review = {
      id: crypto.randomUUID(),
      client: form.client.trim(),
      platform: form.platform,
      rating: Number(form.rating) || 5,
      body: form.body.trim(),
      date: form.date,
      featured: form.featured,
    };
    await persist({ ...data, items: [item, ...data.items] });
    setOpen(false);
    setForm({ client: '', platform: 'Google', rating: 5, body: '', date: new Date().toISOString().slice(0, 10), featured: false });
  };

  const remove = async (id: string) => {
    if (!confirm('Remove this review?')) return;
    await persist({ ...data, items: data.items.filter((r) => r.id !== id) });
  };

  if (loading) return <LoadingGrid count={4} />;

  const avg = data.items.length
    ? Math.round((data.items.reduce((s, r) => s + r.rating, 0) / data.items.length) * 10) / 10
    : 0;

  return (
    <div>
      <PageHeader
        title="Reviews"
        subtitle={data.items.length ? `${avg}★ average across ${data.items.length} logged reviews.` : 'Track Google, Yelp, and Instagram shout-outs.'}
        action={canCreate ? <Button onClick={() => setOpen(true)}><Plus size={16} /> Log Review</Button> : undefined}
      />
      {msg && <p className="mb-4 rounded-lg border border-edge-accent/40 bg-blood/10 px-3 py-2 text-sm text-blood-bright">{msg}</p>}

      <Card padding="lg" className="mb-6">
        <CardHeader title="Review Request Script" />
        <Textarea
          value={data.requestNote}
          disabled={!editable}
          onChange={(e) => setData({ ...data, requestNote: e.target.value })}
        />
        {editable && (
          <Button className="mt-3" size="sm" variant="secondary" disabled={saving} onClick={() => persist(data)}>
            Save Script
          </Button>
        )}
      </Card>

      <div className="space-y-3">
        {data.items.map((r) => (
          <Card key={r.id} className="p-4">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <p className="font-medium text-smoke">{r.client}</p>
                  <Badge>{r.platform}</Badge>
                  {r.featured && <Badge tone="success">Featured</Badge>}
                  <span className="inline-flex items-center gap-1 text-sm text-blood-bright">
                    <Star size={14} /> {r.rating}
                  </span>
                </div>
                <p className="mt-2 text-sm text-muted">{r.body || 'No written review logged.'}</p>
                <p className="mt-2 text-[11px] text-dim">{r.date}</p>
              </div>
              {editable && (
                <Button size="sm" variant="ghost" onClick={() => remove(r.id)}><Trash2 size={14} /></Button>
              )}
            </div>
          </Card>
        ))}
        {!data.items.length && (
          <Card padding="lg" className="text-center text-sm text-muted">No reviews logged yet.</Card>
        )}
      </div>

      <Modal open={open} onClose={() => setOpen(false)} title="Log Review">
        <div className="space-y-4">
          <Input label="Client Name" value={form.client} onChange={(e) => setForm({ ...form, client: e.target.value })} />
          <Select label="Platform" value={form.platform} onChange={(e) => setForm({ ...form, platform: e.target.value })}>
            <option>Google</option>
            <option>Yelp</option>
            <option>Instagram</option>
            <option>Facebook</option>
            <option>Other</option>
          </Select>
          <Input label="Rating (1–5)" type="number" min={1} max={5} value={form.rating} onChange={(e) => setForm({ ...form, rating: Number(e.target.value) })} />
          <Input label="Date" type="date" value={form.date} onChange={(e) => setForm({ ...form, date: e.target.value })} />
          <Textarea label="Review Text" value={form.body} onChange={(e) => setForm({ ...form, body: e.target.value })} />
          <label className="flex items-center gap-2 text-sm text-smoke">
            <input type="checkbox" checked={form.featured} onChange={(e) => setForm({ ...form, featured: e.target.checked })} />
            Feature on shop wall / social
          </label>
          <div className="flex justify-end gap-2">
            <Button variant="secondary" onClick={() => setOpen(false)}>Cancel</Button>
            <Button onClick={add} disabled={saving || !form.client.trim()}>{saving ? 'Saving…' : 'Save Review'}</Button>
          </div>
        </div>
      </Modal>
    </div>
  );
}
