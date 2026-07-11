import { ExternalLink, Plus, Save, Trash2 } from 'lucide-react';
import { useEffect, useState } from 'react';
import { Button } from '../components/ui/Button';
import { Card, CardHeader } from '../components/ui/Card';
import { Input, Textarea } from '../components/ui/Input';
import { LoadingGrid, PageHeader, Tabs } from '../components/ui/PageHeader';
import { api } from '../lib/api';
import { useAsync } from '../lib/hooks';
import { usingDemoData } from '../lib/supabase';
import {
  defaultBranding,
  defaultHomepage,
  normalizeBranding,
  normalizeHomepage,
  type BrandingContent,
  type HomepageContent,
} from '../lib/site-defaults';

type FaqItem = { q: string; a: string };
type ServiceItem = { name: string; price: string };
type EventPost = { title: string; date: string; body: string };
type GalleryImage = { label: string; url: string };
type FlashItem = { title: string; price: number };

const FONT_PRESETS = [
  'Pirata One',
  'Bebas Neue',
  'Inter',
  'Oswald',
  'Anton',
  'Playfair Display',
  'Roboto Condensed',
  'Montserrat',
  'Raleway',
  'Cinzel',
  'Black Ops One',
  'Creepster',
];

export function ContentPage() {
  const { data: content, loading, reload } = useAsync(() => api.siteContent());
  const [tab, setTab] = useState('branding');
  const [saving, setSaving] = useState(false);
  const [msg, setMsg] = useState('');

  const get = (section: string) => (content?.find((c) => c.section === section)?.content ?? {}) as Record<string, unknown>;

  const [branding, setBranding] = useState<BrandingContent>(defaultBranding);
  const [homepage, setHomepage] = useState<HomepageContent>(defaultHomepage);
  const [artists, setArtists] = useState({ intro: '', featured: '' });
  const [piercing, setPiercing] = useState({ piercer: '', phone: '', intro: '', aftercare: '' });
  const [services, setServices] = useState({ tattoo_hourly: 150, tattoo_minimum: 80, piercing_note: '', list: [] as ServiceItem[] });
  const [faq, setFaq] = useState<FaqItem[]>([]);
  const [events, setEvents] = useState<EventPost[]>([]);
  const [gallery, setGallery] = useState<{ images: GalleryImage[]; flash: FlashItem[] }>({ images: [], flash: [] });

  useEffect(() => {
    if (!content) return;
    setBranding(normalizeBranding(get('branding')));
    setHomepage(normalizeHomepage(get('homepage')));
    const a = get('artists');
    setArtists({
      intro: String(a.intro ?? ''),
      featured: Array.isArray(a.featured) ? (a.featured as string[]).join(', ') : '',
    });
    const p = get('piercing');
    setPiercing({
      piercer: String(p.piercer ?? ''),
      phone: String(p.phone ?? ''),
      intro: String(p.intro ?? ''),
      aftercare: String(p.aftercare ?? ''),
    });
    const s = get('services');
    setServices({
      tattoo_hourly: Number(s.tattoo_hourly ?? 150),
      tattoo_minimum: Number(s.tattoo_minimum ?? 80),
      piercing_note: String(s.piercing_note ?? ''),
      list: Array.isArray(s.services) ? (s.services as ServiceItem[]) : [],
    });
    const f = get('faq');
    setFaq(Array.isArray(f.items) ? (f.items as FaqItem[]) : []);
    const e = get('events');
    setEvents(Array.isArray(e.posts) ? (e.posts as EventPost[]) : []);
    const g = get('gallery');
    setGallery({
      images: Array.isArray(g.images) ? (g.images as GalleryImage[]) : [],
      flash: Array.isArray(g.flash) ? (g.flash as FlashItem[]) : [],
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [content]);

  const saveSection = async (section: string, payload: Record<string, unknown>) => {
    setSaving(true);
    setMsg('');
    try {
      await api.updateSiteContent(section, payload);
      setMsg(`${section === 'branding' ? 'Branding' : section === 'homepage' ? 'Homepage' : section} saved — live site updates within a few seconds.`);
      reload();
    } catch (e) {
      setMsg(e instanceof Error ? e.message : 'Save failed');
    } finally {
      setSaving(false);
    }
  };

  if (loading) return <LoadingGrid count={3} />;

  const liveHref = typeof window !== 'undefined' && window.location.pathname.startsWith('/portal')
    ? '/'
    : '/';

  return (
    <div>
      <PageHeader
        title="Site Content"
        subtitle="Fully customize your public website — logo, fonts, colors, and every section on the main page."
        action={
          <a href={liveHref} target="_blank" rel="noopener">
            <Button variant="secondary"><ExternalLink size={16} /> View Live Site</Button>
          </a>
        }
      />

      {msg && <p className="mb-4 rounded-lg border border-edge-accent/40 bg-blood/10 px-3 py-2 text-sm text-blood-bright">{msg}</p>}

      {usingDemoData() && (
        <p className="mb-4 rounded-lg border border-amber-800/40 bg-amber-950/40 px-3 py-2 text-sm text-amber-300">
          Demo mode is on — edits stay in this browser only. Sign in with your founder account (not Demo Mode) so saves update the live website.
        </p>
      )}

      <Tabs
        active={tab}
        onChange={setTab}
        tabs={[
          { id: 'branding', label: 'Branding' },
          { id: 'homepage', label: 'Main Page' },
          { id: 'artists', label: 'Artists' },
          { id: 'piercing', label: 'Piercing' },
          { id: 'services', label: 'Services & Pricing' },
          { id: 'faq', label: 'FAQ' },
          { id: 'events', label: 'Events & Blog' },
          { id: 'gallery', label: 'Gallery & Flash' },
        ]}
      />

      {tab === 'branding' && (
        <div className="space-y-6">
          <Card padding="lg">
            <CardHeader title="Identity" subtitle="Logo, shop name, and tagline shown in the header and footer" />
            <div className="grid gap-4 sm:grid-cols-2">
              <Input label="Site Name" value={branding.siteName} onChange={(e) => setBranding({ ...branding, siteName: e.target.value })} />
              <Input label="Tagline" value={branding.tagline} onChange={(e) => setBranding({ ...branding, tagline: e.target.value })} />
              <Input label="Logo URL" value={branding.logoUrl} onChange={(e) => setBranding({ ...branding, logoUrl: e.target.value })} placeholder="images/Outlawtattoo-PR.png or https://..." />
              <Input label="Favicon URL" value={branding.faviconUrl} onChange={(e) => setBranding({ ...branding, faviconUrl: e.target.value })} />
            </div>
            {branding.logoUrl && (
              <div className="mt-4 flex items-center gap-4 rounded-lg border border-edge bg-ink/40 p-4">
                <img src={branding.logoUrl.startsWith('http') || branding.logoUrl.startsWith('/') ? branding.logoUrl : `/${branding.logoUrl}`} alt="Logo preview" className="h-16 w-16 object-contain" onError={(e) => { (e.target as HTMLImageElement).style.display = 'none'; }} />
                <div>
                  <p className="font-tattoo text-xl text-white">{branding.siteName}</p>
                  <p className="text-sm text-muted">{branding.tagline}</p>
                </div>
              </div>
            )}
          </Card>

          <Card padding="lg">
            <CardHeader title="Colors" subtitle="Applied across the public website" />
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {(
                [
                  ['bg', 'Background'],
                  ['bgElevated', 'Elevated BG'],
                  ['bgCard', 'Card BG'],
                  ['accent', 'Accent (red)'],
                  ['accentBright', 'Accent Bright'],
                  ['text', 'Text'],
                  ['muted', 'Muted Text'],
                ] as const
              ).map(([key, label]) => (
                <div key={key} className="flex items-end gap-2">
                  <Input
                    label={label}
                    value={branding.colors[key]}
                    onChange={(e) => setBranding({ ...branding, colors: { ...branding.colors, [key]: e.target.value } })}
                  />
                  <input
                    type="color"
                    aria-label={label}
                    className="mb-1 h-10 w-12 cursor-pointer rounded border border-edge bg-transparent"
                    value={branding.colors[key].startsWith('#') && branding.colors[key].length === 7 ? branding.colors[key] : '#080808'}
                    onChange={(e) => setBranding({ ...branding, colors: { ...branding.colors, [key]: e.target.value } })}
                  />
                </div>
              ))}
            </div>
          </Card>

          <Card padding="lg">
            <CardHeader title="Fonts" subtitle="Google Font family names — display, headings, and body" />
            <div className="grid gap-4 sm:grid-cols-3">
              {(
                [
                  ['display', 'Display (logo / tattoo)'],
                  ['heading', 'Headings'],
                  ['body', 'Body'],
                ] as const
              ).map(([key, label]) => (
                <div key={key}>
                  <Input
                    label={label}
                    list={`font-${key}`}
                    value={branding.fonts[key]}
                    onChange={(e) => setBranding({ ...branding, fonts: { ...branding.fonts, [key]: e.target.value } })}
                  />
                  <datalist id={`font-${key}`}>
                    {FONT_PRESETS.map((f) => (
                      <option key={f} value={f} />
                    ))}
                  </datalist>
                </div>
              ))}
            </div>
            <p className="mt-3 text-xs text-dim">Tip: use any Google Fonts family name (e.g. Oswald, Cinzel, Black Ops One).</p>
          </Card>

          <Button onClick={() => saveSection('branding', branding as unknown as Record<string, unknown>)} disabled={saving}>
            <Save size={16} /> {saving ? 'Saving…' : 'Save Branding'}
          </Button>
        </div>
      )}

      {tab === 'homepage' && (
        <div className="space-y-6">
          <Card padding="lg">
            <CardHeader title="Announcement Bar" />
            <label className="mb-3 flex items-center gap-2 text-sm text-smoke">
              <input
                type="checkbox"
                checked={homepage.announce.enabled}
                onChange={(e) => setHomepage({ ...homepage, announce: { ...homepage.announce, enabled: e.target.checked } })}
              />
              Show announcement bar
            </label>
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="sm:col-span-2">
                <Input label="Announcement Text" value={homepage.announce.text} onChange={(e) => setHomepage({ ...homepage, announce: { ...homepage.announce, text: e.target.value } })} />
              </div>
              <Input label="Link Text" value={homepage.announce.linkText} onChange={(e) => setHomepage({ ...homepage, announce: { ...homepage.announce, linkText: e.target.value } })} />
              <Input label="Link URL" value={homepage.announce.linkHref} onChange={(e) => setHomepage({ ...homepage, announce: { ...homepage.announce, linkHref: e.target.value } })} />
            </div>
          </Card>

          <Card padding="lg">
            <CardHeader title="Hero" subtitle="First viewport — title, body, tags, and CTAs" />
            <div className="grid gap-4 sm:grid-cols-2">
              <Input label="Title (before highlight)" value={homepage.hero.title} onChange={(e) => setHomepage({ ...homepage, hero: { ...homepage.hero, title: e.target.value } })} />
              <Input label="Highlight Word(s)" value={homepage.hero.highlight} onChange={(e) => setHomepage({ ...homepage, hero: { ...homepage.hero, highlight: e.target.value } })} />
              <div className="sm:col-span-2">
                <Textarea label="Hero Body" value={homepage.hero.body} onChange={(e) => setHomepage({ ...homepage, hero: { ...homepage.hero, body: e.target.value } })} />
              </div>
              <div className="sm:col-span-2">
                <Input
                  label="Style Tags (comma-separated)"
                  value={homepage.hero.tags.join(', ')}
                  onChange={(e) => setHomepage({
                    ...homepage,
                    hero: { ...homepage.hero, tags: e.target.value.split(',').map((t) => t.trim()).filter(Boolean) },
                  })}
                />
              </div>
              <Input label="Primary CTA Label" value={homepage.hero.ctaPrimaryLabel} onChange={(e) => setHomepage({ ...homepage, hero: { ...homepage.hero, ctaPrimaryLabel: e.target.value } })} />
              <Input label="Primary CTA Link" value={homepage.hero.ctaPrimaryHref} onChange={(e) => setHomepage({ ...homepage, hero: { ...homepage.hero, ctaPrimaryHref: e.target.value } })} />
              <Input label="Secondary CTA Label" value={homepage.hero.ctaSecondaryLabel} onChange={(e) => setHomepage({ ...homepage, hero: { ...homepage.hero, ctaSecondaryLabel: e.target.value } })} />
              <Input label="Secondary CTA Link" value={homepage.hero.ctaSecondaryHref} onChange={(e) => setHomepage({ ...homepage, hero: { ...homepage.hero, ctaSecondaryHref: e.target.value } })} />
              <div className="sm:col-span-2">
                <Input label="Hero Background Image URL (optional)" value={homepage.hero.backgroundImage} onChange={(e) => setHomepage({ ...homepage, hero: { ...homepage.hero, backgroundImage: e.target.value } })} placeholder="Leave blank for default" />
              </div>
            </div>
          </Card>

          <Card padding="lg">
            <CardHeader
              title="Stats Bar"
              action={<Button size="sm" variant="secondary" onClick={() => setHomepage({ ...homepage, stats: [...homepage.stats, { value: '', label: '' }] })}><Plus size={14} /> Add Stat</Button>}
            />
            <div className="space-y-3">
              {homepage.stats.map((stat, idx) => (
                <div key={idx} className="flex gap-2">
                  <Input value={stat.value} onChange={(e) => {
                    const stats = [...homepage.stats];
                    stats[idx] = { ...stats[idx], value: e.target.value };
                    setHomepage({ ...homepage, stats });
                  }} placeholder="8" />
                  <Input value={stat.label} onChange={(e) => {
                    const stats = [...homepage.stats];
                    stats[idx] = { ...stats[idx], label: e.target.value };
                    setHomepage({ ...homepage, stats });
                  }} placeholder="Pro Artists" />
                  <Button variant="ghost" onClick={() => setHomepage({ ...homepage, stats: homepage.stats.filter((_, i) => i !== idx) })}><Trash2 size={16} /></Button>
                </div>
              ))}
            </div>
          </Card>

          <Card padding="lg">
            <CardHeader
              title="Services Section"
              action={<Button size="sm" variant="secondary" onClick={() => setHomepage({ ...homepage, services: [...homepage.services, { icon: 'fa-star', title: '', body: '', linkLabel: 'Learn more →', linkHref: '#' }] })}><Plus size={14} /> Add Card</Button>}
            />
            <div className="mb-4 grid gap-4 sm:grid-cols-2">
              <Input label="Eyebrow" value={homepage.servicesSection.eyebrow} onChange={(e) => setHomepage({ ...homepage, servicesSection: { ...homepage.servicesSection, eyebrow: e.target.value } })} />
              <Input label="Title" value={homepage.servicesSection.title} onChange={(e) => setHomepage({ ...homepage, servicesSection: { ...homepage.servicesSection, title: e.target.value } })} />
              <div className="sm:col-span-2">
                <Textarea label="Subtitle" value={homepage.servicesSection.subtitle} onChange={(e) => setHomepage({ ...homepage, servicesSection: { ...homepage.servicesSection, subtitle: e.target.value } })} />
              </div>
            </div>
            <div className="space-y-4">
              {homepage.services.map((svc, idx) => (
                <div key={idx} className="rounded-lg border border-edge p-4">
                  <div className="grid gap-3 sm:grid-cols-2">
                    <Input label="Icon (Font Awesome class)" value={svc.icon} onChange={(e) => {
                      const services = [...homepage.services];
                      services[idx] = { ...services[idx], icon: e.target.value };
                      setHomepage({ ...homepage, services });
                    }} placeholder="fa-pen-nib" />
                    <Input label="Title" value={svc.title} onChange={(e) => {
                      const services = [...homepage.services];
                      services[idx] = { ...services[idx], title: e.target.value };
                      setHomepage({ ...homepage, services });
                    }} />
                    <div className="sm:col-span-2">
                      <Textarea label="Body" value={svc.body} onChange={(e) => {
                        const services = [...homepage.services];
                        services[idx] = { ...services[idx], body: e.target.value };
                        setHomepage({ ...homepage, services });
                      }} />
                    </div>
                    <Input label="Link Label" value={svc.linkLabel} onChange={(e) => {
                      const services = [...homepage.services];
                      services[idx] = { ...services[idx], linkLabel: e.target.value };
                      setHomepage({ ...homepage, services });
                    }} />
                    <Input label="Link URL" value={svc.linkHref} onChange={(e) => {
                      const services = [...homepage.services];
                      services[idx] = { ...services[idx], linkHref: e.target.value };
                      setHomepage({ ...homepage, services });
                    }} />
                  </div>
                  <Button className="mt-2" size="sm" variant="ghost" onClick={() => setHomepage({ ...homepage, services: homepage.services.filter((_, i) => i !== idx) })}><Trash2 size={14} /> Remove</Button>
                </div>
              ))}
            </div>
          </Card>

          <Card padding="lg">
            <CardHeader
              title="Portfolio Strip Images"
              action={<Button size="sm" variant="secondary" onClick={() => setHomepage({ ...homepage, portfolioImages: [...homepage.portfolioImages, ''] })}><Plus size={14} /> Add Image</Button>}
            />
            <div className="space-y-3">
              {homepage.portfolioImages.map((url, idx) => (
                <div key={idx} className="flex gap-2">
                  <Input value={url} onChange={(e) => {
                    const portfolioImages = [...homepage.portfolioImages];
                    portfolioImages[idx] = e.target.value;
                    setHomepage({ ...homepage, portfolioImages });
                  }} placeholder="images/brandon1.jpeg" />
                  <Button variant="ghost" onClick={() => setHomepage({ ...homepage, portfolioImages: homepage.portfolioImages.filter((_, i) => i !== idx) })}><Trash2 size={16} /></Button>
                </div>
              ))}
            </div>
          </Card>

          <Card padding="lg">
            <CardHeader title="Artists Section Copy" />
            <div className="grid gap-4 sm:grid-cols-2">
              <Input label="Eyebrow" value={homepage.artistsSection.eyebrow} onChange={(e) => setHomepage({ ...homepage, artistsSection: { ...homepage.artistsSection, eyebrow: e.target.value } })} />
              <Input label="Title" value={homepage.artistsSection.title} onChange={(e) => setHomepage({ ...homepage, artistsSection: { ...homepage.artistsSection, title: e.target.value } })} />
              <div className="sm:col-span-2">
                <Textarea label="Subtitle" value={homepage.artistsSection.subtitle} onChange={(e) => setHomepage({ ...homepage, artistsSection: { ...homepage.artistsSection, subtitle: e.target.value } })} />
              </div>
              <Input label="CTA Label" value={homepage.artistsSection.ctaLabel} onChange={(e) => setHomepage({ ...homepage, artistsSection: { ...homepage.artistsSection, ctaLabel: e.target.value } })} />
              <Input label="CTA Link" value={homepage.artistsSection.ctaHref} onChange={(e) => setHomepage({ ...homepage, artistsSection: { ...homepage.artistsSection, ctaHref: e.target.value } })} />
            </div>
          </Card>

          <Card padding="lg">
            <CardHeader
              title="Hours & Location"
              action={<Button size="sm" variant="secondary" onClick={() => setHomepage({ ...homepage, hours: [...homepage.hours, { day: '', time: '' }] })}><Plus size={14} /> Add Row</Button>}
            />
            <div className="mb-4 grid gap-4 sm:grid-cols-2">
              <Input label="Eyebrow" value={homepage.hoursSection.eyebrow} onChange={(e) => setHomepage({ ...homepage, hoursSection: { ...homepage.hoursSection, eyebrow: e.target.value } })} />
              <Input label="Title" value={homepage.hoursSection.title} onChange={(e) => setHomepage({ ...homepage, hoursSection: { ...homepage.hoursSection, title: e.target.value } })} />
              <div className="sm:col-span-2">
                <Textarea label="Subtitle" value={homepage.hoursSection.subtitle} onChange={(e) => setHomepage({ ...homepage, hoursSection: { ...homepage.hoursSection, subtitle: e.target.value } })} />
              </div>
            </div>
            <div className="space-y-3">
              {homepage.hours.map((row, idx) => (
                <div key={idx} className="flex gap-2">
                  <Input value={row.day} onChange={(e) => {
                    const hours = [...homepage.hours];
                    hours[idx] = { ...hours[idx], day: e.target.value };
                    setHomepage({ ...homepage, hours });
                  }} placeholder="Friday" />
                  <Input value={row.time} onChange={(e) => {
                    const hours = [...homepage.hours];
                    hours[idx] = { ...hours[idx], time: e.target.value };
                    setHomepage({ ...homepage, hours });
                  }} placeholder="12pm – 11pm" />
                  <Button variant="ghost" onClick={() => setHomepage({ ...homepage, hours: homepage.hours.filter((_, i) => i !== idx) })}><Trash2 size={16} /></Button>
                </div>
              ))}
            </div>
          </Card>

          <Card padding="lg">
            <CardHeader title="Contact & Social" />
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="sm:col-span-2"><Input label="Address" value={homepage.contact.address} onChange={(e) => setHomepage({ ...homepage, contact: { ...homepage.contact, address: e.target.value } })} /></div>
              <Input label="Phone" value={homepage.contact.phone} onChange={(e) => setHomepage({ ...homepage, contact: { ...homepage.contact, phone: e.target.value } })} />
              <Input label="Email" value={homepage.contact.email} onChange={(e) => setHomepage({ ...homepage, contact: { ...homepage.contact, email: e.target.value } })} />
              <Input label="Instagram Handle" value={homepage.contact.instagram} onChange={(e) => setHomepage({ ...homepage, contact: { ...homepage.contact, instagram: e.target.value } })} />
              <Input label="Instagram URL" value={homepage.contact.instagramUrl} onChange={(e) => setHomepage({ ...homepage, contact: { ...homepage.contact, instagramUrl: e.target.value } })} />
              <Input label="Facebook URL" value={homepage.contact.facebookUrl} onChange={(e) => setHomepage({ ...homepage, contact: { ...homepage.contact, facebookUrl: e.target.value } })} />
              <Input label="Map Search Query" value={homepage.contact.mapQuery} onChange={(e) => setHomepage({ ...homepage, contact: { ...homepage.contact, mapQuery: e.target.value } })} />
              <div className="sm:col-span-2"><Textarea label="Booking Form Intro" value={homepage.contact.formIntro} onChange={(e) => setHomepage({ ...homepage, contact: { ...homepage.contact, formIntro: e.target.value } })} /></div>
            </div>
          </Card>

          <Card padding="lg">
            <CardHeader title="Instagram CTA + Footer" />
            <div className="grid gap-4 sm:grid-cols-2">
              <Input label="CTA Title" value={homepage.instagramCta.title} onChange={(e) => setHomepage({ ...homepage, instagramCta: { ...homepage.instagramCta, title: e.target.value } })} />
              <Input label="CTA Handle" value={homepage.instagramCta.handle} onChange={(e) => setHomepage({ ...homepage, instagramCta: { ...homepage.instagramCta, handle: e.target.value } })} />
              <div className="sm:col-span-2"><Textarea label="CTA Body" value={homepage.instagramCta.body} onChange={(e) => setHomepage({ ...homepage, instagramCta: { ...homepage.instagramCta, body: e.target.value } })} /></div>
              <Input label="CTA URL" value={homepage.instagramCta.url} onChange={(e) => setHomepage({ ...homepage, instagramCta: { ...homepage.instagramCta, url: e.target.value } })} />
              <div className="sm:col-span-2"><Textarea label="Footer Blurb" value={homepage.footerBlurb} onChange={(e) => setHomepage({ ...homepage, footerBlurb: e.target.value })} /></div>
            </div>
          </Card>

          <Button onClick={() => saveSection('homepage', homepage as unknown as Record<string, unknown>)} disabled={saving}>
            <Save size={16} /> {saving ? 'Saving…' : 'Save Main Page'}
          </Button>
        </div>
      )}

      {tab === 'artists' && (
        <Card padding="lg">
          <CardHeader title="Artists Directory" />
          <div className="space-y-4">
            <Textarea label="Intro" value={artists.intro} onChange={(e) => setArtists({ ...artists, intro: e.target.value })} />
            <Input label="Featured Artists (comma-separated)" value={artists.featured} onChange={(e) => setArtists({ ...artists, featured: e.target.value })} />
          </div>
          <Button className="mt-4" onClick={() => saveSection('artists', { intro: artists.intro, featured: artists.featured.split(',').map((s) => s.trim()).filter(Boolean) })} disabled={saving}>
            <Save size={16} /> Save Artists
          </Button>
        </Card>
      )}

      {tab === 'piercing' && (
        <Card padding="lg">
          <CardHeader title="Piercing Page" />
          <div className="grid gap-4 sm:grid-cols-2">
            <Input label="Piercer Name" value={piercing.piercer} onChange={(e) => setPiercing({ ...piercing, piercer: e.target.value })} />
            <Input label="Booking Phone" value={piercing.phone} onChange={(e) => setPiercing({ ...piercing, phone: e.target.value })} />
            <div className="sm:col-span-2"><Textarea label="Intro" value={piercing.intro} onChange={(e) => setPiercing({ ...piercing, intro: e.target.value })} /></div>
            <div className="sm:col-span-2"><Textarea label="Aftercare" value={piercing.aftercare} onChange={(e) => setPiercing({ ...piercing, aftercare: e.target.value })} /></div>
          </div>
          <Button className="mt-4" onClick={() => saveSection('piercing', piercing)} disabled={saving}><Save size={16} /> Save Piercing</Button>
        </Card>
      )}

      {tab === 'services' && (
        <Card padding="lg">
          <CardHeader title="Services & Pricing" action={<Button size="sm" variant="secondary" onClick={() => setServices({ ...services, list: [...services.list, { name: '', price: '' }] })}><Plus size={14} /> Add Service</Button>} />
          <div className="mb-4 grid gap-4 sm:grid-cols-2">
            <Input label="Tattoo Hourly Rate" type="number" value={services.tattoo_hourly} onChange={(e) => setServices({ ...services, tattoo_hourly: Number(e.target.value) })} />
            <Input label="Tattoo Minimum" type="number" value={services.tattoo_minimum} onChange={(e) => setServices({ ...services, tattoo_minimum: Number(e.target.value) })} />
            <div className="sm:col-span-2"><Input label="Piercing Note" value={services.piercing_note} onChange={(e) => setServices({ ...services, piercing_note: e.target.value })} /></div>
          </div>
          <div className="space-y-3">
            {services.list.map((item, idx) => (
              <div key={idx} className="flex gap-2">
                <Input value={item.name} onChange={(e) => {
                  const list = [...services.list];
                  list[idx] = { ...list[idx], name: e.target.value };
                  setServices({ ...services, list });
                }} placeholder="Service name" />
                <Input value={item.price} onChange={(e) => {
                  const list = [...services.list];
                  list[idx] = { ...list[idx], price: e.target.value };
                  setServices({ ...services, list });
                }} placeholder="Price" />
                <Button variant="ghost" onClick={() => setServices({ ...services, list: services.list.filter((_, i) => i !== idx) })}><Trash2 size={16} /></Button>
              </div>
            ))}
          </div>
          <Button className="mt-4" onClick={() => saveSection('services', { tattoo_hourly: services.tattoo_hourly, tattoo_minimum: services.tattoo_minimum, piercing_note: services.piercing_note, services: services.list })} disabled={saving}>
            <Save size={16} /> Save Pricing
          </Button>
        </Card>
      )}

      {tab === 'faq' && (
        <Card padding="lg">
          <CardHeader title="FAQ" action={<Button size="sm" variant="secondary" onClick={() => setFaq([...faq, { q: '', a: '' }])}><Plus size={14} /> Add Question</Button>} />
          <div className="space-y-4">
            {faq.map((item, idx) => (
              <div key={idx} className="rounded-lg border border-edge p-4">
                <Input label="Question" value={item.q} onChange={(e) => {
                  const next = [...faq];
                  next[idx] = { ...next[idx], q: e.target.value };
                  setFaq(next);
                }} />
                <div className="mt-3"><Textarea label="Answer" value={item.a} onChange={(e) => {
                  const next = [...faq];
                  next[idx] = { ...next[idx], a: e.target.value };
                  setFaq(next);
                }} /></div>
                <Button className="mt-2" size="sm" variant="ghost" onClick={() => setFaq(faq.filter((_, i) => i !== idx))}><Trash2 size={14} /> Remove</Button>
              </div>
            ))}
          </div>
          <Button className="mt-4" onClick={() => saveSection('faq', { items: faq })} disabled={saving}><Save size={16} /> Save FAQ</Button>
        </Card>
      )}

      {tab === 'events' && (
        <Card padding="lg">
          <CardHeader title="Events & Blog" action={<Button size="sm" variant="secondary" onClick={() => setEvents([...events, { title: '', date: new Date().toISOString().slice(0, 10), body: '' }])}><Plus size={14} /> Add Post</Button>} />
          <div className="space-y-4">
            {events.map((post, idx) => (
              <div key={idx} className="rounded-lg border border-edge p-4">
                <div className="grid gap-3 sm:grid-cols-2">
                  <Input label="Title" value={post.title} onChange={(e) => {
                    const next = [...events];
                    next[idx] = { ...next[idx], title: e.target.value };
                    setEvents(next);
                  }} />
                  <Input label="Date" type="date" value={post.date} onChange={(e) => {
                    const next = [...events];
                    next[idx] = { ...next[idx], date: e.target.value };
                    setEvents(next);
                  }} />
                </div>
                <div className="mt-3"><Textarea label="Body" value={post.body} onChange={(e) => {
                  const next = [...events];
                  next[idx] = { ...next[idx], body: e.target.value };
                  setEvents(next);
                }} /></div>
                <Button className="mt-2" size="sm" variant="ghost" onClick={() => setEvents(events.filter((_, i) => i !== idx))}><Trash2 size={14} /> Remove</Button>
              </div>
            ))}
          </div>
          <Button className="mt-4" onClick={() => saveSection('events', { posts: events, upcoming: events.length })} disabled={saving}><Save size={16} /> Save Events</Button>
        </Card>
      )}

      {tab === 'gallery' && (
        <div className="grid gap-6 lg:grid-cols-2">
          <Card padding="lg">
            <CardHeader title="Gallery Images" action={<Button size="sm" variant="secondary" onClick={() => setGallery({ ...gallery, images: [...gallery.images, { label: '', url: '' }] })}><Plus size={14} /> Add</Button>} />
            <div className="space-y-3">
              {gallery.images.map((img, idx) => (
                <div key={idx} className="flex gap-2">
                  <Input value={img.label} onChange={(e) => {
                    const images = [...gallery.images];
                    images[idx] = { ...images[idx], label: e.target.value };
                    setGallery({ ...gallery, images });
                  }} placeholder="Label" />
                  <Input value={img.url} onChange={(e) => {
                    const images = [...gallery.images];
                    images[idx] = { ...images[idx], url: e.target.value };
                    setGallery({ ...gallery, images });
                  }} placeholder="/images/..." />
                  <Button variant="ghost" onClick={() => setGallery({ ...gallery, images: gallery.images.filter((_, i) => i !== idx) })}><Trash2 size={16} /></Button>
                </div>
              ))}
            </div>
          </Card>
          <Card padding="lg">
            <CardHeader title="Flash Tattoos" action={<Button size="sm" variant="secondary" onClick={() => setGallery({ ...gallery, flash: [...gallery.flash, { title: '', price: 100 }] })}><Plus size={14} /> Add</Button>} />
            <div className="space-y-3">
              {gallery.flash.map((f, idx) => (
                <div key={idx} className="flex gap-2">
                  <Input value={f.title} onChange={(e) => {
                    const flash = [...gallery.flash];
                    flash[idx] = { ...flash[idx], title: e.target.value };
                    setGallery({ ...gallery, flash });
                  }} placeholder="Design name" />
                  <Input type="number" value={f.price} onChange={(e) => {
                    const flash = [...gallery.flash];
                    flash[idx] = { ...flash[idx], price: Number(e.target.value) };
                    setGallery({ ...gallery, flash });
                  }} placeholder="Price" />
                  <Button variant="ghost" onClick={() => setGallery({ ...gallery, flash: gallery.flash.filter((_, i) => i !== idx) })}><Trash2 size={16} /></Button>
                </div>
              ))}
            </div>
          </Card>
          <Button onClick={() => saveSection('gallery', gallery)} disabled={saving}><Save size={16} /> Save Gallery & Flash</Button>
        </div>
      )}
    </div>
  );
}
