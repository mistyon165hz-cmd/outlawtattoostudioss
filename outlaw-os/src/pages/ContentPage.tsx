import { ExternalLink, Plus, Save, Trash2 } from 'lucide-react';
import { useEffect, useState } from 'react';
import { Button } from '../components/ui/Button';
import { Card, CardHeader } from '../components/ui/Card';
import { ImageUploadField } from '../components/ui/ImageUploadField';
import { Input, Textarea } from '../components/ui/Input';
import { LoadingGrid, PageHeader, Tabs } from '../components/ui/PageHeader';
import { ReorderButtons, moveItem } from '../components/ui/ReorderButtons';
import { SectionOrderEditor } from '../components/ui/SectionOrderEditor';
import { api } from '../lib/api';
import { useAuth } from '../lib/auth';
import { useAsync } from '../lib/hooks';
import { usingDemoData } from '../lib/supabase';
import {
  ABOUT_SECTION_LABELS,
  ABOUT_SECTION_ORDER,
  ARTISTS_SECTION_LABELS,
  ARTISTS_SECTION_ORDER,
  defaultAbout,
  defaultArtists,
  defaultBranding,
  defaultEvents,
  defaultFaq,
  defaultFaqPage,
  defaultHomepage,
  defaultNavigation,
  defaultPiercing,
  defaultSeo,
  defaultSpecials,
  FAQ_SECTION_LABELS,
  FAQ_SECTION_ORDER,
  HOME_SECTION_LABELS,
  normalizeArtistsContent,
  normalizeBranding,
  normalizeHomepage,
  normalizePiercing,
  PIERCING_SECTION_LABELS,
  PIERCING_SECTION_ORDER,
  SPECIALS_SECTION_LABELS,
  SPECIALS_SECTION_ORDER,
  type ArtistRosterItem,
  type BrandingContent,
  type HomepageContent,
  type PiercingContent,
} from '../lib/site-defaults';

type FaqItem = { q: string; a: string };
type EventPost = { title: string; date: string; body: string };
type FaqPage = typeof defaultFaqPage & { items: FaqItem[] };
type SpecialsContent = typeof defaultSpecials;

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
  const { data: content, loading, error: loadError, reload } = useAsync(() => api.siteContent());
  const [tab, setTab] = useState('homepage');
  const [saving, setSaving] = useState(false);
  const [msg, setMsg] = useState('');

  const get = (section: string) => (content?.find((c) => c.section === section)?.content ?? {}) as Record<string, unknown>;

  const [branding, setBranding] = useState<BrandingContent>(defaultBranding);
  const [homepage, setHomepage] = useState<HomepageContent>(defaultHomepage);
  const [artists, setArtists] = useState<{ pageTitle: string; intro: string; roster: ArtistRosterItem[]; sectionOrder: string[] }>({
    pageTitle: defaultArtists.pageTitle,
    intro: defaultArtists.intro,
    roster: defaultArtists.roster,
    sectionOrder: defaultArtists.sectionOrder,
  });
  const [piercing, setPiercing] = useState<PiercingContent>({ ...defaultPiercing });
  const [faq, setFaq] = useState<FaqPage>({ ...defaultFaqPage, items: defaultFaq });
  const [events, setEvents] = useState<EventPost[]>(defaultEvents);
  const [navigation, setNavigation] = useState({ ...defaultNavigation });
  const [about, setAbout] = useState({ ...defaultAbout });
  const [specials, setSpecials] = useState<SpecialsContent>({ ...defaultSpecials });
  const [seo, setSeo] = useState({ ...defaultSeo });

  useEffect(() => {
    if (!content) return;
    setBranding(normalizeBranding(get('branding')));
    setHomepage(normalizeHomepage(get('homepage')));
    setArtists(normalizeArtistsContent(get('artists')));
    setPiercing(normalizePiercing(get('piercing')));
    const f = get('faq');
    setFaq({
      title: String(f.title ?? defaultFaqPage.title),
      subtitle: String(f.subtitle ?? defaultFaqPage.subtitle),
      ctaTitle: String(f.ctaTitle ?? defaultFaqPage.ctaTitle),
      ctaBody: String(f.ctaBody ?? defaultFaqPage.ctaBody),
      ctaLabel: String(f.ctaLabel ?? defaultFaqPage.ctaLabel),
      ctaHref: String(f.ctaHref ?? defaultFaqPage.ctaHref),
      sectionOrder: Array.isArray(f.sectionOrder)
        ? (f.sectionOrder as string[]).filter((id) => (FAQ_SECTION_ORDER as readonly string[]).includes(id))
        : [...defaultFaqPage.sectionOrder],
      items: Array.isArray(f.items) && (f.items as FaqItem[]).length ? (f.items as FaqItem[]) : defaultFaq,
    });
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
      sectionOrder: Array.isArray(ab.sectionOrder)
        ? (ab.sectionOrder as string[]).filter((id) => (ABOUT_SECTION_ORDER as readonly string[]).includes(id))
        : [...defaultAbout.sectionOrder],
    });
    const sp = get('specials');
    setSpecials({
      title: String(sp.title ?? defaultSpecials.title),
      intro: String(sp.intro || defaultSpecials.intro),
      dealsEyebrow: String(sp.dealsEyebrow ?? defaultSpecials.dealsEyebrow),
      dealsTitle: String(sp.dealsTitle ?? defaultSpecials.dealsTitle),
      eventsEyebrow: String(sp.eventsEyebrow ?? defaultSpecials.eventsEyebrow),
      eventsTitle: String(sp.eventsTitle ?? defaultSpecials.eventsTitle),
      ctaTitle: String(sp.ctaTitle ?? defaultSpecials.ctaTitle),
      ctaBody: String(sp.ctaBody ?? defaultSpecials.ctaBody),
      ctaLabel: String(sp.ctaLabel ?? defaultSpecials.ctaLabel),
      ctaHref: String(sp.ctaHref ?? defaultSpecials.ctaHref),
      deals: Array.isArray(sp.deals) && (sp.deals as { title: string; detail: string; price: string }[]).length
        ? (sp.deals as { title: string; detail: string; price: string }[])
        : defaultSpecials.deals,
      sectionOrder: Array.isArray(sp.sectionOrder)
        ? (sp.sectionOrder as string[]).filter((id) => (SPECIALS_SECTION_ORDER as readonly string[]).includes(id))
        : [...defaultSpecials.sectionOrder],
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
        subtitle="Fully customize the live site — Home (Hours + Book Now), Artists, Piercing, Specials, FAQ, About, nav, and SEO."
        action={
          <div className="flex flex-wrap gap-2">
            {editable && (
              <Button variant="secondary" onClick={loadWebsiteDefaults} disabled={saving}>
                Load Website Defaults
              </Button>
            )}
            <Button variant="secondary" onClick={() => reload()} disabled={loading}>
              Refresh Live Data
            </Button>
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

      {loadError && (
        <p className="mb-4 rounded-lg border border-amber-800/40 bg-amber-950/40 px-3 py-2 text-sm text-amber-300">
          Could not load live site content: {loadError}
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
              <ImageUploadField
                label="Logo"
                folder="branding"
                value={branding.logoUrl}
                disabled={!editable}
                onChange={(logoUrl) => setBranding({ ...branding, logoUrl })}
                hint="Upload the shop logo shown in the header"
              />
              <ImageUploadField
                label="Favicon"
                folder="branding"
                value={branding.faviconUrl}
                disabled={!editable}
                onChange={(faviconUrl) => setBranding({ ...branding, faviconUrl })}
                hint="Upload the browser tab icon"
              />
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

          <Button onClick={() => saveSection('branding', branding as unknown as Record<string, unknown>)} disabled={saving || !editable}>
            <Save size={16} /> {saving ? 'Saving…' : 'Save Branding'}
          </Button>
        </div>
      )}

      {tab === 'homepage' && (
        <div className="space-y-6 pb-20">
          <SectionOrderEditor
            title="Main Page Sections"
            subtitle="Add, remove, or reorder whole homepage sections. Save Main Page to publish."
            labels={HOME_SECTION_LABELS}
            order={homepage.sectionOrder}
            allIds={defaultHomepage.sectionOrder}
            disabled={!editable}
            onChange={(sectionOrder) => setHomepage({ ...homepage, sectionOrder })}
          />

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
                <ImageUploadField
                  label="Hero Background Image (optional)"
                  folder="hero"
                  value={homepage.hero.backgroundImage}
                  disabled={!editable}
                  onChange={(backgroundImage) => setHomepage({ ...homepage, hero: { ...homepage.hero, backgroundImage } })}
                  hint="Upload a full-bleed hero photo, or leave empty for the default"
                />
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
                <div key={idx} className="flex gap-2 items-start">
                  <ReorderButtons
                    index={idx}
                    total={homepage.portfolioImages.length}
                    disabled={!editable}
                    onMove={(from, to) => setHomepage({ ...homepage, portfolioImages: moveItem(homepage.portfolioImages, from, to) })}
                  />
                  <div className="min-w-0 flex-1">
                    <ImageUploadField
                      label={`Portfolio image ${idx + 1}`}
                      folder="portfolio"
                      value={url}
                      disabled={!editable}
                      onChange={(nextUrl) => {
                        const portfolioImages = [...homepage.portfolioImages];
                        portfolioImages[idx] = nextUrl;
                        setHomepage({ ...homepage, portfolioImages });
                      }}
                    />
                  </div>
                  <Button variant="ghost" onClick={() => setHomepage({ ...homepage, portfolioImages: homepage.portfolioImages.filter((_, i) => i !== idx) })}><Trash2 size={16} /></Button>
                </div>
              ))}
            </div>
          </Card>

          <Card padding="lg">
            <CardHeader
              title="Hours (Home #hours)"
              subtitle="Edits the Hours section on the main website homepage"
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
            <CardHeader title="Book Now (Home #contact)" subtitle="Contact details + consultation / booking form on the main website homepage" />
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
                <ImageUploadField
                  label="Promo Image"
                  folder="promo"
                  value={homepage.floatingPromo.imageUrl}
                  disabled={!editable}
                  onChange={(imageUrl) => setHomepage({ ...homepage, floatingPromo: { ...homepage.floatingPromo, imageUrl } })}
                />
                <Input label="Promo Link" value={homepage.floatingPromo.href} onChange={(e) => setHomepage({ ...homepage, floatingPromo: { ...homepage.floatingPromo, href: e.target.value } })} />
                <div className="sm:col-span-2">
                  <Input label="Promo Label (accessibility)" value={homepage.floatingPromo.label} onChange={(e) => setHomepage({ ...homepage, floatingPromo: { ...homepage.floatingPromo, label: e.target.value } })} />
                </div>
              </div>
            </div>
          </Card>

          <div className="sticky bottom-4 z-20 flex justify-end">
            <Button
              onClick={() => saveSection('homepage', homepage as unknown as Record<string, unknown>)}
              disabled={saving || !editable}
            >
              <Save size={16} /> {saving ? 'Saving…' : 'Save Main Page'}
            </Button>
          </div>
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
          <Button className="mt-4" onClick={() => saveSection('navigation', navigation)} disabled={saving || !editable}><Save size={16} /> Save Navigation</Button>
        </Card>
      )}

      {tab === 'about' && (
        <div className="space-y-6">
          <SectionOrderEditor
            title="About Page Sections"
            labels={ABOUT_SECTION_LABELS}
            order={about.sectionOrder}
            allIds={[...ABOUT_SECTION_ORDER]}
            disabled={!editable}
            onChange={(sectionOrder) => setAbout({ ...about, sectionOrder })}
          />
          <Card padding="lg">
            <CardHeader title="About Page Content" />
            <div className="grid gap-4 sm:grid-cols-2">
              <Input label="Eyebrow" value={about.eyebrow} onChange={(e) => setAbout({ ...about, eyebrow: e.target.value })} />
              <Input label="Title" value={about.title} onChange={(e) => setAbout({ ...about, title: e.target.value })} />
              <div className="sm:col-span-2"><Textarea label="Story / Body" value={about.body} onChange={(e) => setAbout({ ...about, body: e.target.value })} /></div>
              <div className="sm:col-span-2"><Textarea label="Philosophy" value={about.philosophy} onChange={(e) => setAbout({ ...about, philosophy: e.target.value })} /></div>
            </div>
            <Button className="mt-4" onClick={() => saveSection('about', about)} disabled={saving || !editable}><Save size={16} /> Save About</Button>
          </Card>
        </div>
      )}

      {tab === 'specials' && (
        <div className="space-y-6">
          <SectionOrderEditor
            title="Specials Page Sections"
            labels={SPECIALS_SECTION_LABELS}
            order={specials.sectionOrder}
            allIds={[...SPECIALS_SECTION_ORDER]}
            disabled={!editable}
            onChange={(sectionOrder) => setSpecials({ ...specials, sectionOrder })}
          />
          <Card padding="lg">
            <CardHeader title="Specials Page" action={<Button size="sm" variant="secondary" onClick={() => setSpecials({ ...specials, deals: [...specials.deals, { title: '', detail: '', price: '' }] })}><Plus size={14} /> Add Deal</Button>} />
            <div className="mb-4 grid gap-4 sm:grid-cols-2">
              <Input label="Page Title" value={specials.title} onChange={(e) => setSpecials({ ...specials, title: e.target.value })} />
              <div className="sm:col-span-2"><Textarea label="Intro" value={specials.intro} onChange={(e) => setSpecials({ ...specials, intro: e.target.value })} /></div>
              <Input label="Deals Eyebrow" value={specials.dealsEyebrow} onChange={(e) => setSpecials({ ...specials, dealsEyebrow: e.target.value })} />
              <Input label="Deals Title" value={specials.dealsTitle} onChange={(e) => setSpecials({ ...specials, dealsTitle: e.target.value })} />
              <Input label="Events Eyebrow" value={specials.eventsEyebrow} onChange={(e) => setSpecials({ ...specials, eventsEyebrow: e.target.value })} />
              <Input label="Events Title" value={specials.eventsTitle} onChange={(e) => setSpecials({ ...specials, eventsTitle: e.target.value })} />
              <Input label="CTA Title" value={specials.ctaTitle} onChange={(e) => setSpecials({ ...specials, ctaTitle: e.target.value })} />
              <Input label="CTA Button Label" value={specials.ctaLabel} onChange={(e) => setSpecials({ ...specials, ctaLabel: e.target.value })} />
              <div className="sm:col-span-2"><Textarea label="CTA Body" value={specials.ctaBody} onChange={(e) => setSpecials({ ...specials, ctaBody: e.target.value })} /></div>
              <Input label="CTA Link" value={specials.ctaHref} onChange={(e) => setSpecials({ ...specials, ctaHref: e.target.value })} />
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
          <Button className="mt-4" onClick={() => saveSection('seo', seo)} disabled={saving || !editable}><Save size={16} /> Save SEO</Button>
        </Card>
      )}

      {tab === 'artists' && (
        <div className="space-y-6">
          <SectionOrderEditor
            title="Artists Page Sections"
            labels={ARTISTS_SECTION_LABELS}
            order={artists.sectionOrder}
            allIds={[...ARTISTS_SECTION_ORDER]}
            disabled={!editable}
            onChange={(sectionOrder) => setArtists({ ...artists, sectionOrder })}
          />
          <Card padding="lg">
            <CardHeader title="Artists Page" subtitle="Hero + intro on artist.html" />
            <div className="grid gap-4 sm:grid-cols-2">
              <Input label="Page Title" value={artists.pageTitle} onChange={(e) => setArtists({ ...artists, pageTitle: e.target.value })} />
              <div className="sm:col-span-2"><Textarea label="Intro" value={artists.intro} onChange={(e) => setArtists({ ...artists, intro: e.target.value })} /></div>
            </div>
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
                          image: '',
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
                        <ImageUploadField
                          label="Card photo"
                          folder="artists"
                          value={artist.image}
                          disabled={!editable}
                          onChange={(image) => {
                            const roster = [...artists.roster];
                            roster[idx] = { ...roster[idx], image };
                            setArtists({ ...artists, roster });
                          }}
                          hint="Upload the artist’s card / profile photo"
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
                        No portfolio photos yet — tap Add Portfolio Photo and upload from your device.
                      </p>
                    )}
                    {(artist.photos || []).map((photo, pIdx) => (
                      <div key={pIdx} className="flex gap-2 items-start">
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
                        <div className="min-w-0 flex-1">
                          <ImageUploadField
                            label={`Portfolio photo ${pIdx + 1}`}
                            folder="artists"
                            value={photo}
                            disabled={!editable}
                            onChange={(nextPhoto) => {
                              const roster = [...artists.roster];
                              const photos = [...(roster[idx].photos || [])];
                              photos[pIdx] = nextPhoto;
                              roster[idx] = { ...roster[idx], photos };
                              setArtists({ ...artists, roster });
                            }}
                          />
                        </div>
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
                pageTitle: artists.pageTitle,
                intro: artists.intro,
                sectionOrder: artists.sectionOrder,
                roster: artists.roster.map((a) => ({
                  ...a,
                  image: a.image || '',
                  photos: (a.photos || []).filter(Boolean),
                })),
                featured: artists.roster.map((a) => a.name).filter(Boolean),
              })
            }
            disabled={saving || !editable}
          >
            <Save size={16} /> {saving ? 'Saving…' : 'Save Artists'}
          </Button>
        </div>
      )}

      {tab === 'piercing' && (
        <div className="space-y-6">
          <SectionOrderEditor
            title="Piercing Page Sections"
            labels={PIERCING_SECTION_LABELS}
            order={piercing.sectionOrder}
            allIds={[...PIERCING_SECTION_ORDER]}
            disabled={!editable}
            onChange={(sectionOrder) => setPiercing({ ...piercing, sectionOrder })}
          />
          <Card padding="lg">
            <CardHeader title="Piercing Page Hero" subtitle="bpiercing.html top banner" />
            <div className="grid gap-4 sm:grid-cols-2">
              <Input label="Hero Title" value={piercing.heroTitle} onChange={(e) => setPiercing({ ...piercing, heroTitle: e.target.value })} />
              <Input label="CTA Label" value={piercing.heroCtaLabel} onChange={(e) => setPiercing({ ...piercing, heroCtaLabel: e.target.value })} />
              <div className="sm:col-span-2"><Textarea label="Hero Subtitle" value={piercing.heroSubtitle} onChange={(e) => setPiercing({ ...piercing, heroSubtitle: e.target.value })} /></div>
              <Input label="CTA Link" value={piercing.heroCtaHref} onChange={(e) => setPiercing({ ...piercing, heroCtaHref: e.target.value })} />
            </div>
          </Card>

          <Card padding="lg">
            <CardHeader title="Piercer Profile" />
            <div className="grid gap-4 sm:grid-cols-2">
              <Input label="Piercer Name" value={piercing.piercer} onChange={(e) => setPiercing({ ...piercing, piercer: e.target.value })} />
              <Input label="Role / Subtitle" value={piercing.role} onChange={(e) => setPiercing({ ...piercing, role: e.target.value })} />
              <Input label="Booking Phone" value={piercing.phone} onChange={(e) => setPiercing({ ...piercing, phone: e.target.value })} />
              <Input label="Contact Note" value={piercing.contactNote} onChange={(e) => setPiercing({ ...piercing, contactNote: e.target.value })} />
              <div className="sm:col-span-2">
                <ImageUploadField
                  label="Piercer Photo"
                  folder="piercing"
                  value={piercing.photo}
                  disabled={!editable}
                  onChange={(photo) => setPiercing({ ...piercing, photo })}
                />
              </div>
              <div className="sm:col-span-2"><Textarea label="Intro (first bio paragraph)" value={piercing.intro} onChange={(e) => setPiercing({ ...piercing, intro: e.target.value })} /></div>
              <div className="sm:col-span-2"><Textarea label="Bio (blank line = new paragraph)" value={piercing.bio} onChange={(e) => setPiercing({ ...piercing, bio: e.target.value })} rows={5} /></div>
              <div className="sm:col-span-2"><Input label="Sterile / Jewelry Note" value={piercing.sterileNote} onChange={(e) => setPiercing({ ...piercing, sterileNote: e.target.value })} /></div>
              <Input label="Instagram URL" value={piercing.instagramUrl} onChange={(e) => setPiercing({ ...piercing, instagramUrl: e.target.value })} />
              <Input label="TikTok URL" value={piercing.tiktokUrl} onChange={(e) => setPiercing({ ...piercing, tiktokUrl: e.target.value })} />
            </div>
          </Card>

          <Card padding="lg">
            <CardHeader
              title="Gallery"
              action={<Button size="sm" variant="secondary" disabled={!editable} onClick={() => setPiercing({ ...piercing, photos: [...piercing.photos, ''] })}><Plus size={14} /> Add Photo</Button>}
            />
            <Input className="mb-4" label="Gallery Title" value={piercing.galleryTitle} onChange={(e) => setPiercing({ ...piercing, galleryTitle: e.target.value })} />
            <div className="space-y-3">
              {piercing.photos.map((photo, idx) => (
                <div key={idx} className="flex gap-2 items-start">
                  <ReorderButtons index={idx} total={piercing.photos.length} disabled={!editable} onMove={(from, to) => setPiercing({ ...piercing, photos: moveItem(piercing.photos, from, to) })} />
                  <div className="min-w-0 flex-1">
                    <ImageUploadField label={`Photo ${idx + 1}`} folder="piercing" value={photo} disabled={!editable} onChange={(next) => {
                      const photos = [...piercing.photos];
                      photos[idx] = next;
                      setPiercing({ ...piercing, photos });
                    }} />
                  </div>
                  <Button variant="ghost" onClick={() => setPiercing({ ...piercing, photos: piercing.photos.filter((_, i) => i !== idx) })}><Trash2 size={16} /></Button>
                </div>
              ))}
            </div>
          </Card>

          <Card padding="lg">
            <CardHeader
              title="Jewelry Types"
              action={<Button size="sm" variant="secondary" disabled={!editable} onClick={() => setPiercing({ ...piercing, jewelry: [...piercing.jewelry, { title: '', detail: '' }] })}><Plus size={14} /> Add</Button>}
            />
            <div className="mb-4 grid gap-4 sm:grid-cols-2">
              <Input label="Eyebrow" value={piercing.jewelryEyebrow} onChange={(e) => setPiercing({ ...piercing, jewelryEyebrow: e.target.value })} />
              <Input label="Title" value={piercing.jewelryTitle} onChange={(e) => setPiercing({ ...piercing, jewelryTitle: e.target.value })} />
            </div>
            <div className="space-y-3">
              {piercing.jewelry.map((item, idx) => (
                <div key={idx} className="flex gap-2">
                  <ReorderButtons index={idx} total={piercing.jewelry.length} disabled={!editable} onMove={(from, to) => setPiercing({ ...piercing, jewelry: moveItem(piercing.jewelry, from, to) })} />
                  <Input value={item.title} placeholder="Studs" onChange={(e) => {
                    const jewelry = [...piercing.jewelry];
                    jewelry[idx] = { ...jewelry[idx], title: e.target.value };
                    setPiercing({ ...piercing, jewelry });
                  }} />
                  <Input value={item.detail} placeholder="Description" onChange={(e) => {
                    const jewelry = [...piercing.jewelry];
                    jewelry[idx] = { ...jewelry[idx], detail: e.target.value };
                    setPiercing({ ...piercing, jewelry });
                  }} />
                  <Button variant="ghost" onClick={() => setPiercing({ ...piercing, jewelry: piercing.jewelry.filter((_, i) => i !== idx) })}><Trash2 size={16} /></Button>
                </div>
              ))}
            </div>
          </Card>

          <Card padding="lg">
            <CardHeader
              title="Pricing"
              action={<Button size="sm" variant="secondary" disabled={!editable} onClick={() => setPiercing({ ...piercing, pricing: [...piercing.pricing, { title: 'New Category', items: [{ name: '', price: '' }] }] })}><Plus size={14} /> Add Category</Button>}
            />
            <div className="mb-4 grid gap-4 sm:grid-cols-2">
              <Input label="Eyebrow" value={piercing.pricingEyebrow} onChange={(e) => setPiercing({ ...piercing, pricingEyebrow: e.target.value })} />
              <Input label="Title" value={piercing.pricingTitle} onChange={(e) => setPiercing({ ...piercing, pricingTitle: e.target.value })} />
              <div className="sm:col-span-2"><Textarea label="Pricing Note" value={piercing.pricingNote} onChange={(e) => setPiercing({ ...piercing, pricingNote: e.target.value })} /></div>
            </div>
            <div className="space-y-4">
              {piercing.pricing.map((cat, cIdx) => (
                <div key={cIdx} className="rounded-lg border border-edge p-4">
                  <div className="mb-3 flex flex-wrap items-center gap-2">
                    <ReorderButtons index={cIdx} total={piercing.pricing.length} disabled={!editable} onMove={(from, to) => setPiercing({ ...piercing, pricing: moveItem(piercing.pricing, from, to) })} />
                    <Input label="Category" value={cat.title} onChange={(e) => {
                      const pricing = [...piercing.pricing];
                      pricing[cIdx] = { ...pricing[cIdx], title: e.target.value };
                      setPiercing({ ...piercing, pricing });
                    }} />
                    <Button size="sm" variant="secondary" disabled={!editable} onClick={() => {
                      const pricing = [...piercing.pricing];
                      pricing[cIdx] = { ...pricing[cIdx], items: [...pricing[cIdx].items, { name: '', price: '' }] };
                      setPiercing({ ...piercing, pricing });
                    }}><Plus size={14} /> Add Price</Button>
                    <Button size="sm" variant="ghost" onClick={() => setPiercing({ ...piercing, pricing: piercing.pricing.filter((_, i) => i !== cIdx) })}><Trash2 size={14} /> Remove Category</Button>
                  </div>
                  <div className="space-y-2">
                    {cat.items.map((item, iIdx) => (
                      <div key={iIdx} className="flex gap-2">
                        <Input value={item.name} placeholder="Helix / Flat (13+ y/o)" onChange={(e) => {
                          const pricing = [...piercing.pricing];
                          const items = [...pricing[cIdx].items];
                          items[iIdx] = { ...items[iIdx], name: e.target.value };
                          pricing[cIdx] = { ...pricing[cIdx], items };
                          setPiercing({ ...piercing, pricing });
                        }} />
                        <Input value={item.price} placeholder="$60" onChange={(e) => {
                          const pricing = [...piercing.pricing];
                          const items = [...pricing[cIdx].items];
                          items[iIdx] = { ...items[iIdx], price: e.target.value };
                          pricing[cIdx] = { ...pricing[cIdx], items };
                          setPiercing({ ...piercing, pricing });
                        }} />
                        <Button variant="ghost" onClick={() => {
                          const pricing = [...piercing.pricing];
                          pricing[cIdx] = { ...pricing[cIdx], items: pricing[cIdx].items.filter((_, i) => i !== iIdx) };
                          setPiercing({ ...piercing, pricing });
                        }}><Trash2 size={16} /></Button>
                      </div>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </Card>

          <Card padding="lg">
            <CardHeader title="Minors Policy" />
            <Input label="Title" value={piercing.minorsTitle} onChange={(e) => setPiercing({ ...piercing, minorsTitle: e.target.value })} />
            <div className="mt-3"><Textarea label="Policy (blank line = new paragraph)" value={piercing.minorsBody} onChange={(e) => setPiercing({ ...piercing, minorsBody: e.target.value })} rows={5} /></div>
          </Card>

          <Card padding="lg">
            <CardHeader
              title="Aftercare Cards"
              action={<Button size="sm" variant="secondary" disabled={!editable} onClick={() => setPiercing({ ...piercing, aftercareItems: [...piercing.aftercareItems, { title: '', body: '' }] })}><Plus size={14} /> Add Tip</Button>}
            />
            <div className="mb-4 grid gap-4 sm:grid-cols-2">
              <Input label="Eyebrow" value={piercing.aftercareEyebrow} onChange={(e) => setPiercing({ ...piercing, aftercareEyebrow: e.target.value })} />
              <Input label="Title" value={piercing.aftercareTitle} onChange={(e) => setPiercing({ ...piercing, aftercareTitle: e.target.value })} />
            </div>
            <div className="space-y-3">
              {piercing.aftercareItems.map((item, idx) => (
                <div key={idx} className="flex gap-2">
                  <ReorderButtons index={idx} total={piercing.aftercareItems.length} disabled={!editable} onMove={(from, to) => setPiercing({ ...piercing, aftercareItems: moveItem(piercing.aftercareItems, from, to) })} />
                  <Input value={item.title} placeholder="Clean Daily" onChange={(e) => {
                    const aftercareItems = [...piercing.aftercareItems];
                    aftercareItems[idx] = { ...aftercareItems[idx], title: e.target.value };
                    setPiercing({ ...piercing, aftercareItems });
                  }} />
                  <Input value={item.body} placeholder="Tip details" onChange={(e) => {
                    const aftercareItems = [...piercing.aftercareItems];
                    aftercareItems[idx] = { ...aftercareItems[idx], body: e.target.value };
                    setPiercing({ ...piercing, aftercareItems });
                  }} />
                  <Button variant="ghost" onClick={() => setPiercing({ ...piercing, aftercareItems: piercing.aftercareItems.filter((_, i) => i !== idx) })}><Trash2 size={16} /></Button>
                </div>
              ))}
            </div>
          </Card>

          <Button
            onClick={() => saveSection('piercing', { ...piercing, photos: piercing.photos.filter(Boolean) })}
            disabled={saving || !editable}
          >
            <Save size={16} /> {saving ? 'Saving…' : 'Save Piercing Page'}
          </Button>
        </div>
      )}

      {tab === 'faq' && (
        <div className="space-y-6">
          <SectionOrderEditor
            title="FAQ Page Sections"
            labels={FAQ_SECTION_LABELS}
            order={faq.sectionOrder}
            allIds={[...FAQ_SECTION_ORDER]}
            disabled={!editable}
            onChange={(sectionOrder) => setFaq({ ...faq, sectionOrder })}
          />
          <Card padding="lg">
            <CardHeader title="FAQ Page Hero & CTA" />
            <div className="grid gap-4 sm:grid-cols-2">
              <Input label="Page Title" value={faq.title} onChange={(e) => setFaq({ ...faq, title: e.target.value })} />
              <div className="sm:col-span-2"><Textarea label="Subtitle" value={faq.subtitle} onChange={(e) => setFaq({ ...faq, subtitle: e.target.value })} /></div>
              <Input label="CTA Title" value={faq.ctaTitle} onChange={(e) => setFaq({ ...faq, ctaTitle: e.target.value })} />
              <Input label="CTA Button" value={faq.ctaLabel} onChange={(e) => setFaq({ ...faq, ctaLabel: e.target.value })} />
              <div className="sm:col-span-2"><Textarea label="CTA Body" value={faq.ctaBody} onChange={(e) => setFaq({ ...faq, ctaBody: e.target.value })} /></div>
              <Input label="CTA Link" value={faq.ctaHref} onChange={(e) => setFaq({ ...faq, ctaHref: e.target.value })} />
            </div>
          </Card>
          <Card padding="lg">
            <CardHeader title="Questions & Answers" action={<Button size="sm" variant="secondary" onClick={() => setFaq({ ...faq, items: [...faq.items, { q: '', a: '' }] })}><Plus size={14} /> Add Question</Button>} />
            <div className="space-y-4">
              {faq.items.map((item, idx) => (
                <div key={idx} className="rounded-lg border border-edge p-4">
                  <div className="mb-3 flex items-center justify-between gap-2">
                    <ReorderButtons
                      index={idx}
                      total={faq.items.length}
                      disabled={!editable}
                      onMove={(from, to) => setFaq({ ...faq, items: moveItem(faq.items, from, to) })}
                    />
                    <span className="text-xs text-dim">Question {idx + 1}</span>
                  </div>
                  <Input label="Question" value={item.q} onChange={(e) => {
                    const items = [...faq.items];
                    items[idx] = { ...items[idx], q: e.target.value };
                    setFaq({ ...faq, items });
                  }} />
                  <div className="mt-3"><Textarea label="Answer" value={item.a} onChange={(e) => {
                    const items = [...faq.items];
                    items[idx] = { ...items[idx], a: e.target.value };
                    setFaq({ ...faq, items });
                  }} /></div>
                  <Button className="mt-2" size="sm" variant="ghost" onClick={() => setFaq({ ...faq, items: faq.items.filter((_, i) => i !== idx) })}><Trash2 size={14} /> Remove</Button>
                </div>
              ))}
            </div>
          </Card>
          <Button className="mt-4" onClick={() => saveSection('faq', faq)} disabled={saving || !editable}><Save size={16} /> Save FAQ</Button>
        </div>
      )}
    </div>
  );
}
