/** Default branding + homepage shapes used by Site Content CMS and public hydration. */

export type BrandingContent = {
  logoUrl: string;
  faviconUrl: string;
  siteName: string;
  tagline: string;
  colors: {
    bg: string;
    bgElevated: string;
    bgCard: string;
    accent: string;
    accentBright: string;
    text: string;
    muted: string;
  };
  fonts: {
    display: string;
    heading: string;
    body: string;
  };
};

export type HomepageContent = {
  announce: { enabled: boolean; text: string; linkText: string; linkHref: string };
  hero: {
    title: string;
    highlight: string;
    body: string;
    tags: string[];
    ctaPrimaryLabel: string;
    ctaPrimaryHref: string;
    ctaSecondaryLabel: string;
    ctaSecondaryHref: string;
    backgroundImage: string;
  };
  stats: { value: string; label: string }[];
  servicesSection: { eyebrow: string; title: string; subtitle: string };
  services: { icon: string; title: string; body: string; linkLabel: string; linkHref: string }[];
  portfolioImages: string[];
  artistsSection: { eyebrow: string; title: string; subtitle: string; ctaLabel: string; ctaHref: string };
  hoursSection: { eyebrow: string; title: string; subtitle: string };
  hours: { day: string; time: string }[];
  contact: {
    address: string;
    phone: string;
    email: string;
    instagram: string;
    instagramUrl: string;
    facebookUrl: string;
    mapQuery: string;
    formIntro: string;
  };
  instagramCta: { title: string; body: string; handle: string; url: string };
  footerBlurb: string;
};

export const defaultBranding: BrandingContent = {
  logoUrl: 'images/Outlawtattoo-PR.png',
  faviconUrl: 'images/Outlawtattoo-PR.png',
  siteName: 'OUTLAW TATTOO STUDIOS',
  tagline: 'Ink Without Rules',
  colors: {
    bg: '#080808',
    bgElevated: '#0e0e0e',
    bgCard: '#131313',
    accent: '#e63946',
    accentBright: '#ff4d5a',
    text: '#f2f2f2',
    muted: '#9a9a9a',
  },
  fonts: {
    display: 'Pirata One',
    heading: 'Bebas Neue',
    body: 'Inter',
  },
};

export const defaultHomepage: HomepageContent = {
  announce: {
    enabled: true,
    text: 'Friday the 13th Flash Specials — Tattoos starting at $31!',
    linkText: 'See all deals',
    linkHref: 'specials.html',
  },
  hero: {
    title: "Temecula's",
    highlight: 'Top Artists',
    body: 'Custom tattoos, professional piercing, and bold artwork built to last — in a studio where creativity has no rules.',
    tags: ['Traditional', 'Blackwork', 'Fine Line', 'Realism', 'Cover-Ups'],
    ctaPrimaryLabel: 'Book Consultation',
    ctaPrimaryHref: '#contact',
    ctaSecondaryLabel: 'Meet Our Artists',
    ctaSecondaryHref: 'artist.html',
    backgroundImage: '',
  },
  stats: [
    { value: '8', label: 'Pro Artists' },
    { value: '16+', label: 'Years Experience' },
    { value: '7', label: 'Days a Week' },
    { value: '100%', label: 'Custom Work' },
  ],
  servicesSection: {
    eyebrow: 'What We Do',
    title: 'Studio Services',
    subtitle: 'From your first tattoo to your tenth piercing — every piece gets the same level of care and craft.',
  },
  services: [
    {
      icon: 'fa-pen-nib',
      title: 'Custom Tattoos',
      body: 'Original designs tailored to your vision, placement, and style. Every piece is one of a kind.',
      linkLabel: 'Book a consult →',
      linkHref: '#contact',
    },
    {
      icon: 'fa-gem',
      title: 'Body Piercing',
      body: 'Professional piercing with implant-grade jewelry, sterile technique, and expert aftercare guidance.',
      linkLabel: 'View piercing →',
      linkHref: 'bpiercing.html',
    },
    {
      icon: 'fa-fire',
      title: 'Cover-Ups & Reworks',
      body: "Transform old ink into something you'll be proud to wear. Strategic design for lasting results.",
      linkLabel: 'Find an artist →',
      linkHref: 'artist.html',
    },
  ],
  portfolioImages: [
    'images/brandon0.jpeg',
    'images/brandon1.jpeg',
    'images/erick1.jpeg',
    'images/charlie1.jpeg',
    'images/danie1.jpeg',
    'images/brook1.jpeg',
    'images/joss1.jpeg',
    'images/bella1.jpeg',
  ],
  artistsSection: {
    eyebrow: 'The Team',
    title: 'Meet Our Artists',
    subtitle: 'Eight talented artists, each with their own style and specialty. Click any artist to view their portfolio.',
    ctaLabel: 'View All 8 Artists',
    ctaHref: 'artist.html',
  },
  hoursSection: {
    eyebrow: 'Visit Us',
    title: 'Hours & Location',
    subtitle: 'Walk-ins welcome when artists are available. Jefferson Ave in the heart of Temecula.',
  },
  hours: [
    { day: 'Monday & Tuesday', time: 'By Appointment' },
    { day: 'Wednesday', time: '12pm – 9pm' },
    { day: 'Thursday', time: '12pm – 9pm' },
    { day: 'Friday', time: '12pm – 11pm' },
    { day: 'Saturday', time: '12pm – 11pm' },
    { day: 'Sunday', time: '12pm – 9pm' },
  ],
  contact: {
    address: '27470 Jefferson Ave Ste. 4, Temecula, CA 92590',
    phone: '(951) 587-9713',
    email: 'outlawtattootemecula@gmail.com',
    instagram: '@outlawtattootemecula',
    instagramUrl: 'https://www.instagram.com/outlawtattootemecula/',
    facebookUrl: 'https://www.facebook.com/outlawtattootemecula',
    mapQuery: '27470 Jefferson Ave Ste 4 Temecula CA 92590',
    formIntro: "Tell us about your idea and we'll match you with the right artist. Reference photos welcome — upload them below.",
  },
  instagramCta: {
    title: 'Follow Our Work',
    body: 'See fresh tattoos, flash drops, and shop events on Instagram.',
    handle: '@outlawtattootemecula',
    url: 'https://www.instagram.com/outlawtattootemecula/',
  },
  footerBlurb: "Temecula's destination for custom tattoos and professional body piercing. Ink without rules.",
};

export function normalizeBranding(raw: Record<string, unknown> | undefined): BrandingContent {
  const c = (raw?.colors as Record<string, string> | undefined) ?? {};
  const f = (raw?.fonts as Record<string, string> | undefined) ?? {};
  return {
    logoUrl: String(raw?.logoUrl ?? defaultBranding.logoUrl),
    faviconUrl: String(raw?.faviconUrl ?? defaultBranding.faviconUrl),
    siteName: String(raw?.siteName ?? defaultBranding.siteName),
    tagline: String(raw?.tagline ?? defaultBranding.tagline),
    colors: {
      bg: String(c.bg ?? defaultBranding.colors.bg),
      bgElevated: String(c.bgElevated ?? defaultBranding.colors.bgElevated),
      bgCard: String(c.bgCard ?? defaultBranding.colors.bgCard),
      accent: String(c.accent ?? defaultBranding.colors.accent),
      accentBright: String(c.accentBright ?? defaultBranding.colors.accentBright),
      text: String(c.text ?? defaultBranding.colors.text),
      muted: String(c.muted ?? defaultBranding.colors.muted),
    },
    fonts: {
      display: String(f.display ?? defaultBranding.fonts.display),
      heading: String(f.heading ?? defaultBranding.fonts.heading),
      body: String(f.body ?? defaultBranding.fonts.body),
    },
  };
}

export function normalizeHomepage(raw: Record<string, unknown> | undefined): HomepageContent {
  // Migrate legacy flat homepage fields if present
  const legacyHero = typeof raw?.hero === 'string' ? raw.hero : null;
  const base = { ...defaultHomepage, ...(raw as Partial<HomepageContent>) };

  const announce = { ...defaultHomepage.announce, ...(raw?.announce as object | undefined) };
  const heroObj = (raw?.hero && typeof raw.hero === 'object' ? raw.hero : {}) as Record<string, unknown>;
  const hero = {
    ...defaultHomepage.hero,
    ...heroObj,
    title: String(heroObj.title ?? (legacyHero ? "Temecula's" : defaultHomepage.hero.title)),
    highlight: String(heroObj.highlight ?? (legacyHero ?? defaultHomepage.hero.highlight)),
    body: String(heroObj.body ?? raw?.tagline ?? defaultHomepage.hero.body),
    tags: Array.isArray(heroObj.tags)
      ? (heroObj.tags as string[])
      : defaultHomepage.hero.tags,
    ctaPrimaryLabel: String(heroObj.ctaPrimaryLabel ?? raw?.cta ?? defaultHomepage.hero.ctaPrimaryLabel),
  };

  return {
    ...defaultHomepage,
    ...base,
    announce: announce as HomepageContent['announce'],
    hero: hero as HomepageContent['hero'],
    stats: Array.isArray(raw?.stats) ? (raw!.stats as HomepageContent['stats']) : defaultHomepage.stats,
    servicesSection: {
      ...defaultHomepage.servicesSection,
      ...(raw?.servicesSection as object | undefined),
    } as HomepageContent['servicesSection'],
    services: Array.isArray(raw?.services) ? (raw!.services as HomepageContent['services']) : defaultHomepage.services,
    portfolioImages: Array.isArray(raw?.portfolioImages)
      ? (raw!.portfolioImages as string[])
      : defaultHomepage.portfolioImages,
    artistsSection: {
      ...defaultHomepage.artistsSection,
      ...(raw?.artistsSection as object | undefined),
    } as HomepageContent['artistsSection'],
    hoursSection: {
      ...defaultHomepage.hoursSection,
      ...(raw?.hoursSection as object | undefined),
    } as HomepageContent['hoursSection'],
    hours: Array.isArray(raw?.hours) ? (raw!.hours as HomepageContent['hours']) : defaultHomepage.hours,
    contact: {
      ...defaultHomepage.contact,
      ...(raw?.contact as object | undefined),
      address: String((raw?.contact as Record<string, string> | undefined)?.address ?? raw?.address ?? defaultHomepage.contact.address),
      phone: String((raw?.contact as Record<string, string> | undefined)?.phone ?? raw?.phone ?? defaultHomepage.contact.phone),
    },
    instagramCta: {
      ...defaultHomepage.instagramCta,
      ...(raw?.instagramCta as object | undefined),
    } as HomepageContent['instagramCta'],
    footerBlurb: String(raw?.footerBlurb ?? defaultHomepage.footerBlurb),
  };
}
