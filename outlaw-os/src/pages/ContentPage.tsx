import { ExternalLink, PenSquare } from 'lucide-react';
import { Button } from '../components/ui/Button';
import { Card, CardHeader } from '../components/ui/Card';
import { Input, Textarea } from '../components/ui/Input';
import { LoadingGrid, PageHeader } from '../components/ui/PageHeader';
import { api } from '../lib/api';
import { useAsync } from '../lib/hooks';

const sections = [
  { key: 'homepage', label: 'Homepage', fields: ['hero', 'tagline'] },
  { key: 'artists', label: 'Artists', fields: ['count', 'featured'] },
  { key: 'piercing', label: 'Piercers', fields: ['piercer', 'phone'] },
  { key: 'services', label: 'Services & Pricing', fields: ['tattoo', 'piercing', 'consultations'] },
  { key: 'faq', label: 'FAQ', fields: ['items'] },
  { key: 'events', label: 'Events & Blog', fields: ['upcoming'] },
];

export function ContentPage() {
  const { data: content, loading } = useAsync(() => api.siteContent());

  if (loading) return <LoadingGrid count={3} />;

  return (
    <div>
      <PageHeader
        title="Content Manager"
        subtitle="Edit your public website without touching code. Changes sync to outlawtattoo.com."
        action={
          <a href="/../index.html" target="_blank" rel="noopener">
            <Button variant="secondary"><ExternalLink size={16} /> View Live Site</Button>
          </a>
        }
      />

      <div className="grid gap-6 lg:grid-cols-2">
        {sections.map((sec) => {
          const row = content?.find((c) => c.section === sec.key);
          const data = (row?.content ?? {}) as Record<string, unknown>;
          return (
            <Card key={sec.key} padding="lg" className="transition-all hover:border-edge-accent">
              <CardHeader
                title={sec.label}
                action={<Button size="sm" variant="ghost"><PenSquare size={14} /> Edit</Button>}
              />
              <div className="space-y-3">
                {sec.key === 'homepage' && (
                  <>
                    <Input label="Hero Title" defaultValue={String(data.hero ?? '')} />
                    <Textarea label="Tagline" defaultValue={String(data.tagline ?? '')} />
                  </>
                )}
                {sec.key === 'piercing' && (
                  <>
                    <Input label="Piercer Name" defaultValue={String(data.piercer ?? '')} />
                    <Input label="Booking Phone" defaultValue={String(data.phone ?? '')} />
                  </>
                )}
                {sec.key === 'artists' && (
                  <Input label="Featured Artists" defaultValue={Array.isArray(data.featured) ? (data.featured as string[]).join(', ') : ''} />
                )}
                {['services', 'faq', 'events'].includes(sec.key) && (
                  <p className="text-sm text-muted">
                    {sec.label} section — {Object.keys(data).length} fields configured.
                    Last updated {row ? new Date(row.updated_at).toLocaleDateString() : 'never'}.
                  </p>
                )}
              </div>
              <Button className="mt-4" size="sm">Save Changes</Button>
            </Card>
          );
        })}
      </div>

      <Card className="mt-6" padding="lg">
        <CardHeader title="Gallery & Flash Tattoos" subtitle="Manage portfolio images and flash sheets" />
        <p className="text-sm text-muted mb-4">Upload new gallery images and flash designs. They appear on artist pages and the homepage portfolio.</p>
        <Button variant="secondary">Manage Media</Button>
      </Card>
    </div>
  );
}
