import { ExternalLink, Plus, Save, Trash2 } from 'lucide-react';
import { useEffect, useState } from 'react';
import { Button } from '../components/ui/Button';
import { Card, CardHeader } from '../components/ui/Card';
import { Input, Textarea } from '../components/ui/Input';
import { LoadingGrid, PageHeader, Tabs } from '../components/ui/PageHeader';
import { ReorderButtons, moveItem } from '../components/ui/ReorderButtons';
import { api } from '../lib/api';
import { useAuth } from '../lib/auth';
import { useAsync } from '../lib/hooks';
import { usingDemoData } from '../lib/supabase';
import {
  defaultAbout,
  defaultArtists,
  defaultBranding,
  defaultEvents,
  defaultFaq,
  defaultHomepage,
  defaultNavigation,
  defaultPiercing,
  defaultSeo,
  defaultSpecials,
  HOME_SECTION_LABELS,
  normalizeArtistsContent,
  normalizeBranding,
  normalizeHomepage,
  type ArtistRosterItem,
  type BrandingContent,
  type HomepageContent,
} from '../lib/site-defaults';

type FaqItem = { q: string; a: string };
type EventPost = { title: string; date: string; body: string };

function newArtistId() {
  return `artist-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 7)}`;
}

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
  const { canEdit } = useAuth();
  const editable = canEdit('content');
  const { data: content, loading, reload } = useAsync(() => api.siteContent());
  const [tab, setTab] = useState('branding');
  const [saving, setSaving] = useState(false);
  const [msg, setMsg] = useState('');

  const get = (section: string) => (content?.find((c) => c.section === section)?.content ?? {}) as Record<string, unknown>;

  const [branding, setBranding] = useState<BrandingContent>(defaultBranding);
  const [homepage, setHomepage] = useState<HomepageContent>(defaultHomepage);
  const [artists, setArtists] = useState<{ intro: string; roster: ArtistRosterItem[] }>({
    intro: defaultArtists.intro,
    roster: defaultArtists.roster,
  });
  const [piercing, setPiercing] = useState({ ...defaultPiercing });
  const [faq, setFaq] = useState<FaqItem[]>(defaultFaq);
  const [events, setEvents] = useState<EventPost[]>(defaultEvents);
  const [navigation, setNavigation] = useState({ ...defaultNavigation });
  const [about, setAbout] = useState({ ...defaultAbout });
  const [specials, setSpecials] = useState({ ...defaultSpecials });
  const [seo, setSeo] = useState({ ...defaultSeo });

  useEffect(() => {
    if (!content) return;
    setBranding(normalizeBranding(get('branding')));
    setHomepage(normalizeHomepage(get('homepage')));
    setArtists(normalizeArtistsContent(get('artists')));
    const p = get('piercing');
    setPiercing({
      piercer: String(p.piercer ?? defaultPiercing.piercer),
      phone: String(p.phone ?? defaultPiercing.phone),
      intro: String(p.intro ?? defaultPiercing.intro),
      aftercare: String(p.aftercare ?? defaultPiercing.aftercare),
    });
    const f = get('faq');
    setFaq(Array.isArray(f.items) && (f.items as FaqItem[]).length ? (f.items as FaqItem[]) : defaultFaq);
    const e = get('events');
    setEvents(Array.isArray(e.posts) && (e.posts as EventPost[]).length ? (e.posts as EventPost[]) : defaultEvents);
    const n = get('navigation');
    setNavigation({
      links: Array.isArray(n.links) && (n.links as { label: string; href: string }[]).length
        ? (n.links as { label: string; href: string }[])
        : defaultNavigation.links,
    });
    const ab = get('about');
    setAbout({
      title: String(ab.title ?? defaultAbout.title),
      eyebrow: String(ab.eyebrow ?? defaultAbout.eyebrow),
      body: String(ab.body || defaultAbout.body),
      philosophy: String(ab.philosophy || defaultAbout.philosophy),
    });
    const sp = get('specials');
    setSpecials({
      title: String(sp.title ?? defaultSpecials.title),
      intro: String(sp.intro || defaultSpecials.intro),
      deals: Array.isArray(sp.deals) && (sp.deals as { title: string; detail: string; price: string }[]).length
        ? (sp.deals as { title: string; detail: string; price: string }[])
        : defaultSpecials.deals,
    });
    const se = get('seo');
    setSeo({
      title: String(se.title || defaultSeo.title),
      description: String(se.description || defaultSeo.description),
      keywords: String(se.keywords || defaultSeo.keywords),
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [content]);

  const saveSection = async (section: string, payload: Record<string, unknown>) => {
    if (!editable) return;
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

  const loadWebsiteDefaults = async () => {
    if (!editable) return;
    setSaving(true);
    setMsg('');
    try {
      await api.seedSiteContentDefaults();
      setMsg('Website defaults loaded into Site Content. Review each tab and Save to publish any missing sections.');
      reload();
    } catch (e) {
      setMsg(e instanceof Error ? e.message : 'Could not load defaults');
    } finally {
      setSaving(false);
    }
  };

  if (loading && !content) return <LoadingGrid count={3} />;

  const liveHref = typeof window !== 'undefined' && window.location.pathname.startsWith('/portal')
    ? '/'
    : '/';

  return (
    <div>
      <PageHeader
        title="Site Content"
        subtitle="Edit the live website — Main Page mirrors index.html top to bottom. Other tabs edit their matching pages."
        action={
          <div className="flex flex-wrap gap-2">
            {editable && (
              <Button variant="secondary" onClick={loadWebsiteDefaults} disabled={saving}>
                Load Website Defaults
              </Button>
            )}
            <a href={liveHref} target="_blank" rel="noopener">
              <Button variant="secondary"><ExternalLink size={16} /> View Live Site</Button>
            </a>
          </div>
        }
      />

      {!editable && (
        <p className="mb-4 rounded-lg border border-edge px-3 py-2 text-sm text-muted">
          View only — your role can browse site content but cannot publish changes.
        </p>
      )}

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
          { id: 'navigation', label: 'Navigation' },
          { id: 'artists', label: 'Artists' },
          { id: 'about', label: 'About' },
          { id: 'specials', label: 'Specials & Events' },
          { id: 'piercing', label: 'Piercing' },
          { id: 'faq', label: 'FAQ' },
          { id: 'seo', label: 'SEO' },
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
            <CardHeader title="Main Page Section Order" subtitle="Rearrange where sections appear on the homepage" />
            <div className="space-y-2">
              {homepage.sectionOrder.map((id, idx) => (
                <div key={id} className="flex items-center gap-2 rounded-lg border border-edge px-3 py-2">
                  <ReorderButtons
                    index={idx}
                    total={homepage.sectionOrder.length}
                    disabled={!editable}
                    onMove={(from, to) => setHomepage({ ...homepage, sectionOrder: moveItem(homepage.sectionOrder, from, to) })}
                  />
                  <span className="text-sm text-smoke">{HOME_SECTION_LABELS[id] || id}</span>
                </div>
              ))}
            </div>
          </Card>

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
                  <ReorderButtons
                    index={idx}
                    total={homepage.stats.length}
                    disabled={!editable}
                    onMove={(from, to) => setHomepage({ ...homepage, stats: moveItem(homepage.stats, from, to) })}
                  />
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
                  <div className="mb-3 flex items-center justify-between gap-2">
                    <ReorderButtons
                      index={idx}
                      total={homepage.services.length}
                      disabled={!editable}
                      onMove={(from, to) => setHomepage({ ...homepage, services: moveItem(homepage.services, from, to) })}
                    />
                    <span className="text-xs text-dim">Service {idx + 1}</span>
                  </div>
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
                  <ReorderButtons
                    index={idx}
                    total={homepage.portfolioImages.length}
                    disabled={!editable}
                    onMove={(from, to) => setHomepage({ ...homepage, portfolioImages: moveItem(homepage.portfolioImages, from, to) })}
                  />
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
              <Input label="Hours Card Title" value={homepage.hoursCardTitle} onChange={(e) => setHomepage({ ...homepage, hoursCardTitle: e.target.value })} />
            </div>
            <div className="space-y-3">
              {homepage.hours.map((row, idx) => (
                <div key={idx} className="flex gap-2">
                  <ReorderButtons
                    index={idx}
                    total={homepage.hours.length}
                    disabled={!editable}
                    onMove={(from, to) => setHomepage({ ...homepage, hours: moveItem(homepage.hours, from, to) })}
                  />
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
            <CardHeader title="Contact / Booking Section" subtitle="Left column copy + booking form settings on the main page" />
            <div className="mb-4 grid gap-4 sm:grid-cols-2">
              <Input label="Eyebrow" value={homepage.contactSection.eyebrow} onChange={(e) => setHomepage({ ...homepage, contactSection: { ...homepage.contactSection, eyebrow: e.target.value } })} />
              <Input label="Title" value={homepage.contactSection.title} onChange={(e) => setHomepage({ ...homepage, contactSection: { ...homepage.contactSection, title: e.target.value } })} />
              <Input label="Phone Label" value={homepage.contactSection.phoneLabel} onChange={(e) => setHomepage({ ...homepage, contactSection: { ...homepage.contactSection, phoneLabel: e.target.value } })} />
              <Input label="Email Label" value={homepage.contactSection.emailLabel} onChange={(e) => setHomepage({ ...homepage, contactSection: { ...homepage.contactSection, emailLabel: e.target.value } })} />
              <Input label="Instagram Label" value={homepage.contactSection.instagramLabel} onChange={(e) => setHomepage({ ...homepage, contactSection: { ...homepage.contactSection, instagramLabel: e.target.value } })} />
              <Input label="Submit Button Text" value={homepage.contactSection.submitLabel} onChange={(e) => setHomepage({ ...homepage, contactSection: { ...homepage.contactSection, submitLabel: e.target.value } })} />
              <div className="sm:col-span-2">
                <Textarea label="Portal note (under contact details)" value={homepage.contactSection.portalNote} onChange={(e) => setHomepage({ ...homepage, contactSection: { ...homepage.contactSection, portalNote: e.target.value } })} />
              </div>
              <Input label="Portal Button Label" value={homepage.contactSection.portalCtaLabel} onChange={(e) => setHomepage({ ...homepage, contactSection: { ...homepage.contactSection, portalCtaLabel: e.target.value } })} />
              <Input label="Portal Link" value={homepage.contactSection.portalHref} onChange={(e) => setHomepage({ ...homepage, contactSection: { ...homepage.contactSection, portalHref: e.target.value } })} placeholder="/portal/" />
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="sm:col-span-2"><Input label="Address" value={homepage.contact.address} onChange={(e) => setHomepage({ ...homepage, contact: { ...homepage.contact, address: e.target.value } })} /></div>
              <Input label="Phone" value={homepage.contact.phone} onChange={(e) => setHomepage({ ...homepage, contact: { ...homepage.contact, phone: e.target.value } })} />
              <Input label="Email" value={homepage.contact.email} onChange={(e) => setHomepage({ ...homepage, contact: { ...homepage.contact, email: e.target.value } })} />
              <Input label="Instagram Handle" value={homepage.contact.instagram} onChange={(e) => setHomepage({ ...homepage, contact: { ...homepage.contact, instagram: e.target.value } })} />
              <Input label="Instagram URL" value={homepage.contact.instagramUrl} onChange={(e) => setHomepage({ ...homepage, contact: { ...homepage.contact, instagramUrl: e.target.value } })} />
              <Input label="Facebook URL" value={homepage.contact.facebookUrl} onChange={(e) => setHomepage({ ...homepage, contact: { ...homepage.contact, facebookUrl: e.target.value } })} />
              <Input label="Map Search Query" value={homepage.contact.mapQuery} onChange={(e) => setHomepage({ ...homepage, contact: { ...homepage.contact, mapQuery: e.target.value } })} />
              <div className="sm:col-span-2"><Textarea label="Booking Intro" value={homepage.contact.formIntro} onChange={(e) => setHomepage({ ...homepage, contact: { ...homepage.contact, formIntro: e.target.value } })} /></div>
            </div>
          </Card>

          <Card padding="lg">
            <CardHeader title="Instagram CTA" />
            <div className="grid gap-4 sm:grid-cols-2">
              <Input label="CTA Title" value={homepage.instagramCta.title} onChange={(e) => setHomepage({ ...homepage, instagramCta: { ...homepage.instagramCta, title: e.target.value } })} />
              <Input label="CTA Handle" value={homepage.instagramCta.handle} onChange={(e) => setHomepage({ ...homepage, instagramCta: { ...homepage.instagramCta, handle: e.target.value } })} />
              <div className="sm:col-span-2"><Textarea label="CTA Body" value={homepage.instagramCta.body} onChange={(e) => setHomepage({ ...homepage, instagramCta: { ...homepage.instagramCta, body: e.target.value } })} /></div>
              <Input label="CTA URL" value={homepage.instagramCta.url} onChange={(e) => setHomepage({ ...homepage, instagramCta: { ...homepage.instagramCta, url: e.target.value } })} />
            </div>
          </Card>

          <Card padding="lg">
            <CardHeader title="Footer" subtitle="Footer brand blurb, copyright, and floating promo badge" />
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="sm:col-span-2"><Textarea label="Footer Blurb" value={homepage.footerBlurb} onChange={(e) => setHomepage({ ...homepage, footerBlurb: e.target.value })} /></div>
              <div className="sm:col-span-2"><Input label="Copyright Line" value={homepage.footerCopyright} onChange={(e) => setHomepage({ ...homepage, footerCopyright: e.target.value })} /></div>
            </div>
            <div className="mt-4 space-y-3 rounded-lg border border-edge p-4">
              <label className="flex items-center gap-2 text-sm text-smoke">
                <input
                  type="checkbox"
                  checked={homepage.floatingPromo.enabled}
                  onChange={(e) => setHomepage({ ...homepage, floatingPromo: { ...homepage.floatingPromo, enabled: e.target.checked } })}
                />
                Show floating promo badge
              </label>
              <div className="grid gap-4 sm:grid-cols-2">
                <Input label="Promo Image URL" value={homepage.floatingPromo.imageUrl} onChange={(e) => setHomepage({ ...homepage, floatingPromo: { ...homepage.floatingPromo, imageUrl: e.target.value } })} />
                <Input label="Promo Link" value={homepage.floatingPromo.href} onChange={(e) => setHomepage({ ...homepage, floatingPromo: { ...homepage.floatingPromo, href: e.target.value } })} />
                <div className="sm:col-span-2">
                  <Input label="Promo Label (accessibility)" value={homepage.floatingPromo.label} onChange={(e) => setHomepage({ ...homepage, floatingPromo: { ...homepage.floatingPromo, label: e.target.value } })} />
                </div>
              </div>
            </div>
          </Card>

          <Button onClick={() => saveSection('homepage', homepage as unknown as Record<string, unknown>)} disabled={saving}>
            <Save size={16} /> {saving ? 'Saving…' : 'Save Main Page'}
          </Button>
        </div>
      )}

      {tab === 'navigation' && (
        <Card padding="lg">
          <CardHeader title="Site Navigation" subtitle="Header + footer navigate links across the public website" action={<Button size="sm" variant="secondary" onClick={() => setNavigation({ links: [...navigation.links, { label: '', href: '' }] })}><Plus size={14} /> Add Link</Button>} />
          <div className="space-y-3">
            {navigation.links.map((link, idx) => (
              <div key={idx} className="flex gap-2">
                <ReorderButtons
                  index={idx}
                  total={navigation.links.length}
                  disabled={!editable}
                  onMove={(from, to) => setNavigation({ links: moveItem(navigation.links, from, to) })}
                />
                <Input value={link.label} onChange={(e) => {
                  const links = [...navigation.links];
                  links[idx] = { ...links[idx], label: e.target.value };
                  setNavigation({ links });
                }} placeholder="Label" />
                <Input value={link.href} onChange={(e) => {
                  const links = [...navigation.links];
                  links[idx] = { ...links[idx], href: e.target.value };
                  setNavigation({ links });
                }} placeholder="href" />
                <Button variant="ghost" onClick={() => setNavigation({ links: navigation.links.filter((_, i) => i !== idx) })}><Trash2 size={16} /></Button>
              </div>
            ))}
          </div>
          <Button className="mt-4" onClick={() => saveSection('navigation', navigation)} disabled={saving}><Save size={16} /> Save Navigation</Button>
        </Card>
      )}

      {tab === 'about' && (
        <Card padding="lg">
          <CardHeader title="About Page" />
          <div className="grid gap-4 sm:grid-cols-2">
            <Input label="Eyebrow" value={about.eyebrow} onChange={(e) => setAbout({ ...about, eyebrow: e.target.value })} />
            <Input label="Title" value={about.title} onChange={(e) => setAbout({ ...about, title: e.target.value })} />
            <div className="sm:col-span-2"><Textarea label="Story / Body" value={about.body} onChange={(e) => setAbout({ ...about, body: e.target.value })} /></div>
            <div className="sm:col-span-2"><Textarea label="Philosophy" value={about.philosophy} onChange={(e) => setAbout({ ...about, philosophy: e.target.value })} /></div>
          </div>
          <Button className="mt-4" onClick={() => saveSection('about', about)} disabled={saving}><Save size={16} /> Save About</Button>
        </Card>
      )}

      {tab === 'specials' && (
        <div className="space-y-6">
          <Card padding="lg">
            <CardHeader title="Specials Page" action={<Button size="sm" variant="secondary" onClick={() => setSpecials({ ...specials, deals: [...specials.deals, { title: '', detail: '', price: '' }] })}><Plus size={14} /> Add Deal</Button>} />
            <div className="mb-4 grid gap-4 sm:grid-cols-2">
              <Input label="Page Title" value={specials.title} onChange={(e) => setSpecials({ ...specials, title: e.target.value })} />
              <div className="sm:col-span-2"><Textarea label="Intro" value={specials.intro} onChange={(e) => setSpecials({ ...specials, intro: e.target.value })} /></div>
            </div>
            <div className="space-y-4">
              {specials.deals.map((deal, idx) => (
                <div key={idx} className="rounded-lg border border-edge p-4">
                  <div className="mb-3 flex items-center justify-between gap-2">
                    <ReorderButtons
                      index={idx}
                      total={specials.deals.length}
                      disabled={!editable}
                      onMove={(from, to) => setSpecials({ ...specials, deals: moveItem(specials.deals, from, to) })}
                    />
                    <span className="text-xs text-dim">Deal {idx + 1}</span>
                  </div>
                  <div className="grid gap-3 sm:grid-cols-2">
                    <Input label="Title" value={deal.title} onChange={(e) => {
                      const deals = [...specials.deals];
                      deals[idx] = { ...deals[idx], title: e.target.value };
                      setSpecials({ ...specials, deals });
                    }} />
                    <Input label="Price / Tag" value={deal.price} onChange={(e) => {
                      const deals = [...specials.deals];
                      deals[idx] = { ...deals[idx], price: e.target.value };
                      setSpecials({ ...specials, deals });
                    }} />
                    <div className="sm:col-span-2"><Textarea label="Details" value={deal.detail} onChange={(e) => {
                      const deals = [...specials.deals];
                      deals[idx] = { ...deals[idx], detail: e.target.value };
                      setSpecials({ ...specials, deals });
                    }} /></div>
                  </div>
                  <Button className="mt-2" size="sm" variant="ghost" onClick={() => setSpecials({ ...specials, deals: specials.deals.filter((_, i) => i !== idx) })}><Trash2 size={14} /> Remove</Button>
                </div>
              ))}
            </div>
          </Card>

          <Card padding="lg">
            <CardHeader title="Upcoming Events" subtitle="Shown on the Specials page under Upcoming Events" action={<Button size="sm" variant="secondary" onClick={() => setEvents([...events, { title: '', date: new Date().toISOString().slice(0, 10), body: '' }])}><Plus size={14} /> Add Event</Button>} />
            <div className="space-y-4">
              {events.map((post, idx) => (
                <div key={idx} className="rounded-lg border border-edge p-4">
                  <div className="mb-3 flex items-center justify-between gap-2">
                    <ReorderButtons
                      index={idx}
                      total={events.length}
                      disabled={!editable}
                      onMove={(from, to) => setEvents(moveItem(events, from, to))}
                    />
                    <span className="text-xs text-dim">Event {idx + 1}</span>
                  </div>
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
          </Card>

          <Button
            onClick={async () => {
              if (!editable) return;
              setSaving(true);
              setMsg('');
              try {
                await api.updateSiteContent('specials', specials);
                await api.updateSiteContent('events', { posts: events, upcoming: events.length });
                setMsg('Specials & Events saved — live site updates within a few seconds.');
                reload();
              } catch (e) {
                setMsg(e instanceof Error ? e.message : 'Save failed');
              } finally {
                setSaving(false);
              }
            }}
            disabled={saving || !editable}
          >
            <Save size={16} /> {saving ? 'Saving…' : 'Save Specials & Events'}
          </Button>
        </div>
      )}

      {tab === 'seo' && (
        <Card padding="lg">
          <CardHeader title="SEO & Meta" subtitle="Search and social sharing defaults for the public site" />
          <div className="space-y-4">
            <Input label="Page Title" value={seo.title} onChange={(e) => setSeo({ ...seo, title: e.target.value })} />
            <Textarea label="Meta Description" value={seo.description} onChange={(e) => setSeo({ ...seo, description: e.target.value })} />
            <Input label="Keywords" value={seo.keywords} onChange={(e) => setSeo({ ...seo, keywords: e.target.value })} />
          </div>
          <Button className="mt-4" onClick={() => saveSection('seo', seo)} disabled={saving}><Save size={16} /> Save SEO</Button>
        </Card>
      )}

      {tab === 'artists' && (
        <div className="space-y-6">
          <Card padding="lg">
            <CardHeader title="Artists Page Intro" />
            <Textarea label="Intro" value={artists.intro} onChange={(e) => setArtists({ ...artists, intro: e.target.value })} />
          </Card>

          <Card padding="lg">
            <CardHeader
              title="Artist Roster"
              subtitle="Edit each artist’s info, bio, and portfolio photos. Order controls the Artists page."
              action={
                <Button
                  size="sm"
                  variant="secondary"
                  disabled={!editable}
                  onClick={() =>
                    setArtists({
                      ...artists,
                      roster: [
                        ...artists.roster,
                        {
                          id: newArtistId(),
                          name: '',
                          role: 'Tattoo Artist',
                          phone: '',
                          bio: '',
                          image: 'images/Brandon.png',
                          photos: [],
                          href: 'index.html#contact',
                          showOnHome: false,
                        },
                      ],
                    })
                  }
                >
                  <Plus size={14} /> Add Artist
                </Button>
              }
            />
            <div className="space-y-4">
              {artists.roster.map((artist, idx) => (
                <div key={artist.id} className="rounded-lg border border-edge p-4">
                  <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <ReorderButtons
                        index={idx}
                        total={artists.roster.length}
                        disabled={!editable}
                        onMove={(from, to) => setArtists({ ...artists, roster: moveItem(artists.roster, from, to) })}
                      />
                      <span className="text-sm font-medium text-smoke">{artist.name || `Artist ${idx + 1}`}</span>
                    </div>
                  </div>
                  <div className="mb-4 flex flex-wrap gap-4">
                    {artist.image ? (
                      <img
                        src={artist.image.startsWith('http') || artist.image.startsWith('/') ? artist.image : `/${artist.image}`}
                        alt=""
                        className="h-24 w-24 rounded-lg object-cover border border-edge"
                        onError={(e) => {
                          (e.target as HTMLImageElement).style.display = 'none';
                        }}
                      />
                    ) : null}
                    <div className="min-w-0 flex-1 grid gap-3 sm:grid-cols-2">
                      <Input
                        label="Name"
                        value={artist.name}
                        onChange={(e) => {
                          const roster = [...artists.roster];
                          roster[idx] = { ...roster[idx], name: e.target.value };
                          setArtists({ ...artists, roster });
                        }}
                      />
                      <Input
                        label="Role"
                        value={artist.role}
                        onChange={(e) => {
                          const roster = [...artists.roster];
                          roster[idx] = { ...roster[idx], role: e.target.value };
                          setArtists({ ...artists, roster });
                        }}
                      />
                      <Input
                        label="Phone"
                        value={artist.phone}
                        onChange={(e) => {
                          const roster = [...artists.roster];
                          roster[idx] = { ...roster[idx], phone: e.target.value };
                          setArtists({ ...artists, roster });
                        }}
                      />
                      <Input
                        label="Profile page URL"
                        value={artist.href}
                        onChange={(e) => {
                          const roster = [...artists.roster];
                          roster[idx] = { ...roster[idx], href: e.target.value };
                          setArtists({ ...artists, roster });
                        }}
                        placeholder="artisthtml/name.html"
                      />
                      <div className="sm:col-span-2">
                        <Input
                          label="Card photo URL"
                          value={artist.image}
                          onChange={(e) => {
                            const roster = [...artists.roster];
                            roster[idx] = { ...roster[idx], image: e.target.value };
                            setArtists({ ...artists, roster });
                          }}
                          placeholder="images/Artist.jpeg"
                        />
                      </div>
                      <div className="sm:col-span-2">
                        <Textarea
                          label="Bio (shown on artist profile page — blank line = new paragraph)"
                          rows={5}
                          value={artist.bio}
                          onChange={(e) => {
                            const roster = [...artists.roster];
                            roster[idx] = { ...roster[idx], bio: e.target.value };
                            setArtists({ ...artists, roster });
                          }}
                        />
                      </div>
                    </div>
                  </div>
                  <div className="space-y-2">
                    <div className="flex items-center justify-between gap-2">
                      <div>
                        <p className="text-sm font-medium text-smoke">Portfolio</p>
                        <p className="text-xs text-dim">Gallery images on this artist’s profile page</p>
                      </div>
                      <Button
                        size="sm"
                        variant="secondary"
                        disabled={!editable}
                        onClick={() => {
                          const roster = [...artists.roster];
                          roster[idx] = { ...roster[idx], photos: [...(roster[idx].photos || []), ''] };
                          setArtists({ ...artists, roster });
                        }}
                      >
                        <Plus size={14} /> Add Portfolio Photo
                      </Button>
                    </div>
                    {(artist.photos || []).length === 0 && (
                      <p className="rounded-lg border border-dashed border-edge px-3 py-4 text-sm text-muted">
                        No portfolio photos yet — add image URLs (e.g. images/erick1.jpeg).
                      </p>
                    )}
                    {(artist.photos || []).map((photo, pIdx) => (
                      <div key={pIdx} className="flex gap-2 items-center">
                        <ReorderButtons
                          index={pIdx}
                          total={(artist.photos || []).length}
                          disabled={!editable}
                          onMove={(from, to) => {
                            const roster = [...artists.roster];
                            roster[idx] = { ...roster[idx], photos: moveItem(roster[idx].photos || [], from, to) };
                            setArtists({ ...artists, roster });
                          }}
                        />
                        {photo ? (
                          <img
                            src={photo.startsWith('http') || photo.startsWith('/') ? photo : `/${photo}`}
                            alt=""
                            className="h-14 w-14 rounded object-cover border border-edge shrink-0"
                            onError={(e) => {
                              (e.target as HTMLImageElement).style.opacity = '0.3';
                            }}
                          />
                        ) : (
                          <div className="h-14 w-14 rounded border border-dashed border-edge shrink-0" />
                        )}
                        <Input
                          value={photo}
                          onChange={(e) => {
                            const roster = [...artists.roster];
                            const photos = [...(roster[idx].photos || [])];
                            photos[pIdx] = e.target.value;
                            roster[idx] = { ...roster[idx], photos };
                            setArtists({ ...artists, roster });
                          }}
                          placeholder="images/work1.jpeg"
                        />
                        <Button
                          variant="ghost"
                          onClick={() => {
                            const roster = [...artists.roster];
                            roster[idx] = {
                              ...roster[idx],
                              photos: (roster[idx].photos || []).filter((_, i) => i !== pIdx),
                            };
                            setArtists({ ...artists, roster });
                          }}
                        >
                          <Trash2 size={16} />
                        </Button>
                      </div>
                    ))}
                  </div>
                  <Button
                    className="mt-3"
                    size="sm"
                    variant="ghost"
                    disabled={!editable}
                    onClick={() => setArtists({ ...artists, roster: artists.roster.filter((_, i) => i !== idx) })}
                  >
                    <Trash2 size={14} /> Remove Artist
                  </Button>
                </div>
              ))}
            </div>
          </Card>

          <Button
            onClick={() =>
              saveSection('artists', {
                intro: artists.intro,
                roster: artists.roster,
                featured: artists.roster.filter((a) => a.showOnHome).map((a) => a.name.split(' ')[0]),
              })
            }
            disabled={saving || !editable}
          >
            <Save size={16} /> {saving ? 'Saving…' : 'Save Artists'}
          </Button>
        </div>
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

      {tab === 'faq' && (
        <Card padding="lg">
          <CardHeader title="FAQ" action={<Button size="sm" variant="secondary" onClick={() => setFaq([...faq, { q: '', a: '' }])}><Plus size={14} /> Add Question</Button>} />
          <div className="space-y-4">
            {faq.map((item, idx) => (
              <div key={idx} className="rounded-lg border border-edge p-4">
                <div className="mb-3 flex items-center justify-between gap-2">
                  <ReorderButtons
                    index={idx}
                    total={faq.length}
                    disabled={!editable}
                    onMove={(from, to) => setFaq(moveItem(faq, from, to))}
                  />
                  <span className="text-xs text-dim">Question {idx + 1}</span>
                </div>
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
    </div>
  );
}
