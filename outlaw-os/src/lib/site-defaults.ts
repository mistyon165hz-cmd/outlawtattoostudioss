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
  hoursCardTitle: string;
  hours: { day: string; time: string }[];
  contactSection: {
    eyebrow: string;
    title: string;
    phoneLabel: string;
    emailLabel: string;
    instagramLabel: string;
    submitLabel: string;
    portalNote: string;
    portalCtaLabel: string;
    portalHref: string;
  };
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
  footerCopyright: string;
  floatingPromo: {
    enabled: boolean;
    imageUrl: string;
    href: string;
    label: string;
  };
  /** Order of main-page sections (ids match data-home-section on index.html). */
  sectionOrder: string[];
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
    { value: '7', label: 'Pro Artists' },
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
    subtitle: 'Talented artists, each with their own style and specialty. Click any artist to view their portfolio.',
    ctaLabel: 'View All Artists',
    ctaHref: 'artist.html',
  },
  hoursSection: {
    eyebrow: 'Visit Us',
    title: 'Hours & Location',
    subtitle: 'Walk-ins welcome when artists are available. Jefferson Ave in the heart of Temecula.',
  },
  hoursCardTitle: 'Studio Hours',
  hours: [
    { day: 'Monday & Tuesday', time: 'By Appointment' },
    { day: 'Wednesday', time: '12pm – 9pm' },
    { day: 'Thursday', time: '12pm – 9pm' },
    { day: 'Friday', time: '12pm – 11pm' },
    { day: 'Saturday', time: '12pm – 11pm' },
    { day: 'Sunday', time: '12pm – 9pm' },
  ],
  contactSection: {
    eyebrow: 'Get Inked',
    title: 'Book A Consultation',
    phoneLabel: 'Call the Shop',
    emailLabel: 'Email',
    instagramLabel: 'Instagram',
    submitLabel: 'Submit Booking Request',
    portalNote: 'Already a client? You can also manage bookings in the portal.',
    portalCtaLabel: 'Open Portal',
    portalHref: '/portal/',
  },
  contact: {
    address: '27470 Jefferson Ave Ste. 4, Temecula, CA 92590',
    phone: '(951) 587-9713',
    email: 'outlawtattootemecula@gmail.com',
    instagram: '@outlawtattootemecula',
    instagramUrl: 'https://www.instagram.com/outlawtattootemecula/',
    facebookUrl: 'https://www.facebook.com/outlawtattootemecula',
    mapQuery: '27470 Jefferson Ave Ste 4 Temecula CA 92590',
    formIntro:
      "Tell us about your idea and we'll match you with the right artist. No account needed — requests show up in the studio portal.",
  },
  instagramCta: {
    title: 'Follow Our Work',
    body: 'See fresh tattoos, flash drops, and shop events on Instagram.',
    handle: '@outlawtattootemecula',
    url: 'https://www.instagram.com/outlawtattootemecula/',
  },
  footerBlurb: "Temecula's destination for custom tattoos and professional body piercing. Ink without rules.",
  footerCopyright: '© 2026 Outlaw Tattoo Studios. All rights reserved.',
  floatingPromo: {
    enabled: true,
    imageUrl: 'images/TVTS-PR.png',
    href: 'https://www.instagram.com/temeculavalleytattoosupply/',
    label: 'Temecula Valley Tattoo Supply',
  },
  sectionOrder: ['hero', 'stats', 'services', 'portfolio', 'hours', 'contact', 'instagram'],
};

export const HOME_SECTION_LABELS: Record<string, string> = {
  hero: 'Hero',
  stats: 'Stats Bar',
  services: 'Services',
  portfolio: 'Portfolio Strip',
  hours: 'Hours & Location',
  contact: 'Contact / Booking',
  instagram: 'Instagram CTA',
};

export const PIERCING_SECTION_ORDER = ['hero', 'piercer', 'gallery', 'jewelry', 'pricing', 'minors', 'aftercare'] as const;
export const PIERCING_SECTION_LABELS: Record<string, string> = {
  hero: 'Hero',
  piercer: 'Piercer Profile',
  gallery: 'Gallery',
  jewelry: 'Jewelry Types',
  pricing: 'Pricing',
  minors: 'Minors Policy',
  aftercare: 'Aftercare',
};

export const SPECIALS_SECTION_ORDER = ['hero', 'deals', 'events', 'cta'] as const;
export const SPECIALS_SECTION_LABELS: Record<string, string> = {
  hero: 'Page Hero',
  deals: 'Active Specials',
  events: 'Upcoming Events',
  cta: 'Instagram CTA',
};

export const FAQ_SECTION_ORDER = ['hero', 'list', 'cta'] as const;
export const FAQ_SECTION_LABELS: Record<string, string> = {
  hero: 'Page Hero',
  list: 'Questions & Answers',
  cta: 'Bottom CTA',
};

export const ARTISTS_SECTION_ORDER = ['hero', 'grid'] as const;
export const ARTISTS_SECTION_LABELS: Record<string, string> = {
  hero: 'Page Hero',
  grid: 'Artist Roster Grid',
};

export const ABOUT_SECTION_ORDER = ['hero', 'story', 'philosophy', 'cta'] as const;
export const ABOUT_SECTION_LABELS: Record<string, string> = {
  hero: 'Page Hero',
  story: 'Our Story',
  philosophy: 'Philosophy',
  cta: 'Visit CTA',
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
    hoursCardTitle: String(raw?.hoursCardTitle ?? defaultHomepage.hoursCardTitle),
    hours: Array.isArray(raw?.hours) ? (raw!.hours as HomepageContent['hours']) : defaultHomepage.hours,
    contactSection: {
      ...defaultHomepage.contactSection,
      ...(raw?.contactSection as object | undefined),
      submitLabel: String(
        (raw?.contactSection as Record<string, string> | undefined)?.submitLabel ??
          defaultHomepage.contactSection.submitLabel,
      ),
      portalNote: String(
        (raw?.contactSection as Record<string, string> | undefined)?.portalNote ??
          defaultHomepage.contactSection.portalNote,
      ),
      portalCtaLabel: String(
        (raw?.contactSection as Record<string, string> | undefined)?.portalCtaLabel ??
          defaultHomepage.contactSection.portalCtaLabel,
      ),
      portalHref: String(
        (raw?.contactSection as Record<string, string> | undefined)?.portalHref ??
          defaultHomepage.contactSection.portalHref,
      ),
    } as HomepageContent['contactSection'],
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
    footerCopyright: String(raw?.footerCopyright ?? defaultHomepage.footerCopyright),
    floatingPromo: {
      ...defaultHomepage.floatingPromo,
      ...(raw?.floatingPromo as object | undefined),
    } as HomepageContent['floatingPromo'],
    sectionOrder: mergeSectionOrder(
      Array.isArray(raw?.sectionOrder) ? (raw!.sectionOrder as string[]) : undefined,
      defaultHomepage.sectionOrder,
    ),
  };
}

function mergeSectionOrder(saved: string[] | undefined, defaults: string[]): string[] {
  const known = new Set(defaults);
  // No saved order yet — use full default page layout
  if (!saved) return [...defaults];
  const next: string[] = [];
  for (const id of saved) {
    if (known.has(id) && !next.includes(id)) next.push(id);
  }
  // Empty array means "intentionally hide all reorderable sections" — keep empty.
  // Partial lists keep only the chosen sections (allows remove/hide).
  return next;
}

export const defaultNavigation = {
  links: [
    { label: 'Home', href: 'index.html' },
    { label: 'Artists', href: 'artist.html' },
    { label: 'Piercing', href: 'bpiercing.html' },
    { label: 'Hours', href: '#hours' },
    { label: 'Specials', href: 'specials.html' },
    { label: 'FAQ', href: 'faq.html' },
    { label: 'About', href: 'about.html' },
    { label: 'Book Now', href: '#contact' },
  ],
};

export const defaultAbout = {
  title: 'About Outlaw Tattoo Studios',
  eyebrow: 'About',
  body:
    'Outlaw Tattoo Studios was built around a simple idea — tattoos and piercings are more than just body art. They are personal statements, memories, milestones, and expressions of identity.\n\nOur studio focuses on creating a comfortable and professional environment where clients can feel confident bringing their ideas to life. Whether it\'s your first tattoo or your tenth, every piece deserves the same level of care and attention.\n\nWe believe great work comes from passion, creativity, and respect for the craft. Our artists take pride in producing tattoos that are bold, clean, and built to last.',
  philosophy:
    'Where creativity meets precision and every piece of ink tells a story. At Outlaw Tattoo Studios, we believe tattoos should reflect who you are — not trends or limitations. Every design is approached with creativity and respect for your vision.',
  sectionOrder: [...ABOUT_SECTION_ORDER] as string[],
};

export const defaultSpecials = {
  title: 'Specials & Events',
  intro: 'Shop deals, flash events, and limited offers. Follow us on Instagram for the latest drops.',
  dealsEyebrow: 'Current Deals',
  dealsTitle: 'Active Specials',
  eventsEyebrow: 'Coming Up',
  eventsTitle: 'Upcoming Events',
  ctaTitle: 'Never Miss a Deal',
  ctaBody: 'Flash drops, event announcements, and giveaways are posted on Instagram first.',
  ctaLabel: 'Follow @outlawtattootemecula',
  ctaHref: 'https://www.instagram.com/outlawtattootemecula/',
  deals: [
    { title: 'Friday the 13th Flash', detail: 'Limited flash tattoos starting at $31. Walk-ins welcome while sheets last.', price: 'From $31' },
    { title: 'Walk-in Wednesdays', detail: 'Come by for available flash and smaller pieces when artists are free.', price: 'Varies' },
  ],
  sectionOrder: [...SPECIALS_SECTION_ORDER] as string[],
};

export const defaultFaqPage = {
  title: 'Frequently Asked Questions',
  subtitle: 'Quick answers to the questions we get the most. Tap a question to open it.',
  ctaTitle: 'Still Have Questions?',
  ctaBody: "Give us a call or send us a message — we're happy to help.",
  ctaLabel: 'Contact Us',
  ctaHref: 'index.html#contact',
  sectionOrder: [...FAQ_SECTION_ORDER] as string[],
};

export type ArtistRosterItem = {
  id: string;
  name: string;
  role: string;
  phone: string;
  bio: string;
  image: string;
  /** Portfolio / gallery image URLs for this artist's profile page. */
  photos: string[];
  href: string;
  showOnHome: boolean;
};

export const defaultArtistRoster: ArtistRosterItem[] = [
  {
    id: 'artist-brandon',
    name: 'Brandon Fuller',
    role: 'Owner • Tattoo Artist',
    phone: '(951) 412-8517',
    bio: 'Brandon has been tattooing professionally for more than 16 years, starting young, learning through a dedicated apprenticeship, and going on to build and lead respected shops of his own. His path blends years of hands-on experience, shop ownership, and a love for creating tattoos that feel custom, bold, and built to last.\n\nHe is known for being a well-rounded artist with a strong eye for black and gray realism, cover-ups, lettering, custom color work, comic-inspired designs, horror pieces, and larger concepts that need thoughtful planning.',
    image: 'images/Brandon.png',
    photos: [
      'images/brandon0.jpeg',
      'images/brandon1.jpeg',
      'images/brandon2.png',
      'images/brandon3.jpeg',
      'images/brandon4.jpeg',
      'images/brandon5.jpeg',
      'images/brandon6.jpeg',
    ],
    href: 'artisthtml/brandon.html',
    showOnHome: true,
  },
  {
    id: 'artist-erick',
    name: 'Erick Flores',
    role: 'Tattoo Artist',
    phone: '(714) 600-7934',
    bio: "Erick brings a fresh, creative energy to every piece he tattoos. Known for clean linework and bold custom designs, he works closely with clients to turn their ideas into tattoos they'll be proud to wear. Follow his Instagram for the latest work and flash availability.",
    image: 'images/Erick.jpeg',
    photos: ['images/erick1.jpeg', 'images/erick2.jpeg', 'images/erick3.jpeg'],
    href: 'artisthtml/erick.html',
    showOnHome: true,
  },
  {
    id: 'artist-charlie',
    name: 'Charlie Edwards',
    role: 'Tattoo Artist',
    phone: '(619) 587-1750',
    bio: 'Charlie is a versatile tattoo artist with a passion for creating unique, custom pieces. From detailed linework to bold traditional styles, he brings creativity and precision to every session. Check out his Instagram for recent work and booking availability.',
    image: 'images/Charlie.png',
    photos: [
      'images/charlie1.jpeg',
      'images/charlie2.jpeg',
      'images/charlie3.jpeg',
      'images/charlie4.jpeg',
      'images/charlie5.jpeg',
      'images/charlie6.jpeg',
    ],
    href: 'artisthtml/charlie.html',
    showOnHome: true,
  },
  {
    id: 'artist-kyus',
    name: 'Kyus',
    role: 'Tattoo Artist',
    phone: '(619) 909-3884',
    bio: 'Kyus is a tattoo artist at Outlaw Tattoo Studios, focused on custom work and clean execution in a professional studio environment. Follow @kyus.tattoos for recent pieces, or call / text to schedule a consultation and talk through your next tattoo.',
    image: '',
    photos: [],
    href: 'artisthtml/kyus.html',
    showOnHome: true,
  },
  {
    id: 'artist-danie',
    name: 'Danie',
    role: 'Tattoo Artist',
    phone: '(951) 291-1811',
    bio: "Danie specializes in creative custom tattoo work with a focus on clean execution and client collaboration. Whether you're looking for something small and delicate or a larger custom piece, Danie takes the time to make sure every tattoo is personal and well-crafted.",
    image: 'images/danie.png',
    photos: [
      'images/danie1.jpeg',
      'images/danie2.jpeg',
      'images/danie3.jpeg',
      'images/danie4.jpeg',
      'images/danie5.jpeg',
      'images/danie6.jpeg',
    ],
    href: 'artisthtml/danie.html',
    showOnHome: false,
  },
  {
    id: 'artist-brooklyn',
    name: 'Brooklyn',
    role: 'Tattoo Artist',
    phone: '(951) 837-3530',
    bio: 'Brooklyn brings an artistic eye and attention to detail to every tattoo. With a style that blends creativity and technical skill, she works with clients to create pieces that are both beautiful and meaningful. Follow her on Instagram for the latest work.',
    image: 'images/brooklyn.jpeg',
    photos: [
      'images/brook1.jpeg',
      'images/brook2.jpeg',
      'images/brook3.jpeg',
      'images/brook4.jpeg',
    ],
    href: 'artisthtml/brooklyn.html',
    showOnHome: false,
  },
  {
    id: 'artist-joss',
    name: 'Joss Miller',
    role: 'Tattoo Artist',
    phone: '(951) 497-1065',
    bio: "Joss is a talented tattoo artist known for thoughtful custom designs and a relaxed, professional approach. From first tattoos to larger projects, Joss makes sure every client feels comfortable and leaves with work they're excited about.",
    image: 'images/joss.jpeg',
    photos: [
      'images/joss1.jpeg',
      'images/joss2.jpeg',
      'images/joss3.jpeg',
      'images/joss4.jpeg',
      'images/joss5.jpeg',
    ],
    href: 'artisthtml/joss.html',
    showOnHome: false,
  },
];

export const defaultArtists = {
  pageTitle: 'Meet The Artists',
  intro: 'Seven talented artists, each with their own style. Click any card to view their portfolio and book.',
  featured: 'Brandon, Erick, Charlie, Brooklyn, Danie, Joss, Kyus',
  roster: defaultArtistRoster,
  sectionOrder: [...ARTISTS_SECTION_ORDER] as string[],
};

export function normalizeArtistsContent(raw?: Record<string, unknown> | null): {
  pageTitle: string;
  intro: string;
  roster: ArtistRosterItem[];
  sectionOrder: string[];
} {
  const pageTitle = String(raw?.pageTitle ?? defaultArtists.pageTitle);
  const intro = String(raw?.intro ?? defaultArtists.intro);
  const sectionOrder = mergeSectionOrder(
    Array.isArray(raw?.sectionOrder) ? (raw!.sectionOrder as string[]) : undefined,
    defaultArtists.sectionOrder,
  );
  const legacyFeatured = Array.isArray(raw?.featured)
    ? (raw!.featured as string[]).map((s) => String(s).toLowerCase())
    : String(raw?.featured ?? '')
        .split(',')
        .map((s) => s.trim().toLowerCase())
        .filter(Boolean);

  if (Array.isArray(raw?.roster) && (raw!.roster as unknown[]).length) {
    return {
      pageTitle,
      intro,
      sectionOrder,
      roster: (raw!.roster as Record<string, unknown>[]).map((r, idx) => {
        const mapped: ArtistRosterItem = {
          id: String(r.id || `artist-${idx}`),
          name: String(r.name || ''),
          role: String(r.role || 'Tattoo Artist'),
          phone: String(r.phone || ''),
          bio: String(r.bio || ''),
          // Keep blank images blank — do not invent a default headshot
          image: r.image == null ? '' : String(r.image),
          photos: Array.isArray(r.photos)
            ? (r.photos as unknown[]).map((p) => String(p)).filter(Boolean)
            : [],
          href: String(r.href || 'index.html#contact'),
          showOnHome: r.showOnHome !== false && r.showOnHome !== 'false',
        };
        const def =
          defaultArtistRoster.find((d) => d.id === mapped.id) ||
          defaultArtistRoster.find((d) => d.name.toLowerCase() === mapped.name.toLowerCase()) ||
          defaultArtistRoster.find((d) => d.href === mapped.href);
        if (!def) return mapped;
        return {
          ...mapped,
          // Only fill missing bio from defaults; never invent photos/images
          bio: mapped.bio.trim() ? mapped.bio : def.bio,
        };
      }),
    };
  }

  // Migrate legacy featured names onto default roster
  const roster = defaultArtistRoster.map((a) => ({
    ...a,
    showOnHome:
      legacyFeatured.length === 0
        ? a.showOnHome
        : legacyFeatured.some((f) => a.name.toLowerCase().includes(f) || f.includes(a.name.split(' ')[0].toLowerCase())),
  }));
  return { pageTitle, intro, roster, sectionOrder };
}

export type PiercingPriceItem = { name: string; price: string };
export type PiercingPriceCategory = { title: string; items: PiercingPriceItem[] };
export type PiercingJewelryItem = { title: string; detail: string };
export type PiercingAftercareItem = { title: string; body: string };

export type PiercingContent = {
  heroTitle: string;
  heroSubtitle: string;
  heroCtaLabel: string;
  heroCtaHref: string;
  piercer: string;
  role: string;
  phone: string;
  photo: string;
  intro: string;
  bio: string;
  contactNote: string;
  sterileNote: string;
  instagramUrl: string;
  tiktokUrl: string;
  galleryTitle: string;
  photos: string[];
  jewelryEyebrow: string;
  jewelryTitle: string;
  jewelry: PiercingJewelryItem[];
  pricingEyebrow: string;
  pricingTitle: string;
  pricingNote: string;
  pricing: PiercingPriceCategory[];
  minorsTitle: string;
  minorsBody: string;
  aftercareEyebrow: string;
  aftercareTitle: string;
  aftercareItems: PiercingAftercareItem[];
  /** Legacy single-block aftercare (kept for older rows). */
  aftercare: string;
  sectionOrder: string[];
};

export const defaultPiercing: PiercingContent = {
  heroTitle: 'Professional Body Piercing',
  heroSubtitle: 'Safe • Sterile • Professional — implant-grade jewelry and expert technique.',
  heroCtaLabel: 'View Pricing',
  heroCtaHref: '#pricing',
  piercer: 'Devyn',
  role: 'Professional Body Piercer',
  phone: '(951) 605-3523',
  photo: 'images/Dev.png',
  intro:
    'After stretching his earlobes for the first time at age 12, Devyn was hooked on the art of body piercing. He found body piercing a way of self-expression and went on to have fun with dying his hair crazy colors. Devyn was so pleased with his new self-image and how he felt about himself that he wanted to help others love themselves as well.',
  bio:
    'In 2019, Devyn began working at his first studio. He has worked at several well-known shops before coming to Outlaw Tattoo Studios. He continues perfecting his craft while providing a clean and relaxing experience for every client.\n\nWhether you want a simple piercing, a complex project, or something exotic — come get your project done by a skilled professional.',
  contactNote: 'To set up an appointment, text:',
  sterileNote: 'Single-use needles • Autoclave sterilization • Implant grade jewelry',
  instagramUrl: 'https://www.instagram.com/devdoespiercings/?hl=en',
  tiktokUrl: 'https://www.tiktok.com/@_devdoespiercings_?_t=ZT-90TG531luub&_r=1',
  galleryTitle: 'Recent Piercing Work',
  photos: ['images/dev1.jpeg', 'images/dev2.jpeg', 'images/dev3.jpeg', 'images/dev4.jpeg'],
  jewelryEyebrow: 'Jewelry',
  jewelryTitle: 'Piercing Jewelry',
  jewelry: [
    { title: 'Studs', detail: 'Perfect for ears, nose, and cartilage piercings.' },
    { title: 'Hoops', detail: 'Classic rings for ears, septum, and lip piercings.' },
    { title: 'Barbells', detail: 'Used for tongue, eyebrow, and industrial piercings.' },
    { title: 'Captive Rings', detail: 'Popular jewelry for septum and cartilage piercings.' },
  ],
  pricingEyebrow: 'Transparent Pricing',
  pricingTitle: 'Piercing Prices',
  pricingNote:
    'All prices include basic titanium jewelry for the initial piercing. Upgraded jewelry and custom pieces can be ordered through the piercer. Prices subject to change without notice. "Double" = two piercings on the same side • "Paired" = one piercing on each side',
  pricing: [
    {
      title: 'Ear Piercings',
      items: [
        { name: 'Earlobes (8+ y/o)', price: '$80' },
        { name: 'Helix / Flat (13+ y/o)', price: '$60' },
        { name: 'Double Helix (13+ y/o)', price: '$110' },
        { name: 'Triple Helix (13+ y/o)', price: '$150' },
        { name: 'Forward Helix (13+ y/o)', price: '$60' },
        { name: 'Double Forward Helix (13+ y/o)', price: '$110' },
        { name: 'Triple Forward Helix (16+ y/o)', price: '$150' },
        { name: 'Vertical Helix (13+ y/o)', price: '$60' },
        { name: 'Tragus (13+ y/o)', price: '$65' },
        { name: 'Conch (13+ y/o)', price: '$60' },
        { name: 'Double Conch (13+ y/o)', price: '$120' },
        { name: 'Daith (16+ y/o)', price: '$70' },
        { name: 'Industrial (14+ y/o)', price: '$80' },
        { name: 'Rook (13+ y/o)', price: '$65' },
      ],
    },
    {
      title: 'Nose Piercings',
      items: [
        { name: 'Nostril (13+ y/o)', price: '$65' },
        { name: 'Double Nostril (13+ y/o)', price: '$120' },
        { name: 'Paired Nostrils (13+ y/o)', price: '$130' },
        { name: 'High Nostril (16+ y/o)', price: '$65' },
        { name: 'Paired High Nostrils (16+ y/o)', price: '$130' },
        { name: 'Septum (14+ y/o)', price: '$70' },
        { name: 'Bridge (18+ y/o)', price: '$80' },
      ],
    },
    {
      title: 'Facial Piercings',
      items: [
        { name: 'Eyebrow (14+ y/o)', price: '$65' },
        { name: 'Double Eyebrow (16+ y/o)', price: '$120' },
        { name: 'Paired Eyebrows (16+ y/o)', price: '$130' },
      ],
    },
    {
      title: 'Lip & Oral Piercings',
      items: [
        { name: 'Standard Lip (18+ y/o)', price: '$65' },
        { name: 'Medusa / Philtrum (18+ y/o)', price: '$65' },
        { name: 'Vertical Labret (16+ y/o)', price: '$70' },
        { name: 'Vertical Philtrum (16+ y/o)', price: '$70' },
        { name: 'Snakebites (18+ y/o)', price: '$120' },
        { name: 'Spiderbite (18+ y/o)', price: '$120' },
        { name: 'Traditional Tongue (18+ y/o)', price: '$80' },
      ],
    },
    {
      title: 'Body Piercings',
      items: [
        { name: 'Navel (16+ y/o)', price: '$70' },
        { name: 'Inverse Navel (16+ y/o)', price: '$70' },
        { name: 'Floating Navel (16+ y/o)', price: '$70' },
        { name: 'Dermal (18+ y/o)', price: '$80' },
        { name: 'Nipples (18+ y/o)', price: '$65 / $130 both' },
      ],
    },
    {
      title: 'Additional Services',
      items: [
        { name: 'Downsizes (at 4–6 weeks)', price: 'From $10+' },
        { name: 'Piercing Removal', price: 'From $20+' },
        { name: 'Saline Aftercare (8oz)', price: '$15' },
      ],
    },
  ],
  minorsTitle: 'Minors Getting Pierced',
  minorsBody:
    'Must have a birth certificate and valid photo ID (school ID, driver\'s license, state ID, passport, tribal ID, military dependent ID).\n\nA parent or legal guardian must be present with valid photo ID.\n\nIf a legal guardian is present, legal guardianship paperwork is required.\n\nThere are NO exceptions.',
  aftercareEyebrow: 'Healing',
  aftercareTitle: 'Piercing Aftercare',
  aftercareItems: [
    { title: 'Clean Daily', body: 'Use sterile saline solution twice a day.' },
    { title: 'Do Not Twist', body: 'Touching jewelry can cause irritation.' },
    { title: 'Avoid Pools', body: 'Avoid pools, lakes, and hot tubs during healing.' },
    { title: 'Healing Time', body: 'Most piercings heal in 6–12 weeks.' },
  ],
  aftercare: 'Clean twice daily with sterile saline. Do not twist jewelry. Avoid pools and submersion until healed.',
  sectionOrder: [...PIERCING_SECTION_ORDER] as string[],
};

export function normalizePiercing(raw?: Record<string, unknown> | null): PiercingContent {
  const src = raw && typeof raw === 'object' ? raw : {};
  const jewelry = Array.isArray(src.jewelry)
    ? (src.jewelry as PiercingJewelryItem[]).map((j) => ({
        title: String(j?.title ?? ''),
        detail: String(j?.detail ?? ''),
      }))
    : defaultPiercing.jewelry;
  const pricing = Array.isArray(src.pricing)
    ? (src.pricing as PiercingPriceCategory[]).map((cat) => ({
        title: String(cat?.title ?? ''),
        items: Array.isArray(cat?.items)
          ? cat.items.map((it) => ({ name: String(it?.name ?? ''), price: String(it?.price ?? '') }))
          : [],
      }))
    : defaultPiercing.pricing;
  const aftercareItems = Array.isArray(src.aftercareItems)
    ? (src.aftercareItems as PiercingAftercareItem[]).map((a) => ({
        title: String(a?.title ?? ''),
        body: String(a?.body ?? ''),
      }))
    : defaultPiercing.aftercareItems;
  const photos = Array.isArray(src.photos)
    ? (src.photos as unknown[]).map((p) => String(p ?? '')).filter(Boolean)
    : defaultPiercing.photos;
  return {
    ...defaultPiercing,
    heroTitle: String(src.heroTitle ?? defaultPiercing.heroTitle),
    heroSubtitle: String(src.heroSubtitle ?? defaultPiercing.heroSubtitle),
    heroCtaLabel: String(src.heroCtaLabel ?? defaultPiercing.heroCtaLabel),
    heroCtaHref: String(src.heroCtaHref ?? defaultPiercing.heroCtaHref),
    piercer: String(src.piercer ?? defaultPiercing.piercer),
    role: String(src.role ?? defaultPiercing.role),
    phone: String(src.phone ?? defaultPiercing.phone),
    photo: String(src.photo ?? defaultPiercing.photo),
    intro: String(src.intro ?? defaultPiercing.intro),
    bio: String(src.bio ?? defaultPiercing.bio),
    contactNote: String(src.contactNote ?? defaultPiercing.contactNote),
    sterileNote: String(src.sterileNote ?? defaultPiercing.sterileNote),
    instagramUrl: String(src.instagramUrl ?? defaultPiercing.instagramUrl),
    tiktokUrl: String(src.tiktokUrl ?? defaultPiercing.tiktokUrl),
    galleryTitle: String(src.galleryTitle ?? defaultPiercing.galleryTitle),
    photos: photos.length ? photos : defaultPiercing.photos,
    jewelryEyebrow: String(src.jewelryEyebrow ?? defaultPiercing.jewelryEyebrow),
    jewelryTitle: String(src.jewelryTitle ?? defaultPiercing.jewelryTitle),
    jewelry: jewelry.length ? jewelry : defaultPiercing.jewelry,
    pricingEyebrow: String(src.pricingEyebrow ?? defaultPiercing.pricingEyebrow),
    pricingTitle: String(src.pricingTitle ?? defaultPiercing.pricingTitle),
    pricingNote: String(src.pricingNote ?? defaultPiercing.pricingNote),
    pricing: pricing.length ? pricing : defaultPiercing.pricing,
    minorsTitle: String(src.minorsTitle ?? defaultPiercing.minorsTitle),
    minorsBody: String(src.minorsBody ?? defaultPiercing.minorsBody),
    aftercareEyebrow: String(src.aftercareEyebrow ?? defaultPiercing.aftercareEyebrow),
    aftercareTitle: String(src.aftercareTitle ?? defaultPiercing.aftercareTitle),
    aftercareItems: aftercareItems.length ? aftercareItems : defaultPiercing.aftercareItems,
    aftercare: String(src.aftercare ?? defaultPiercing.aftercare),
    sectionOrder: mergeSectionOrder(
      Array.isArray(src.sectionOrder) ? (src.sectionOrder as string[]) : undefined,
      defaultPiercing.sectionOrder,
    ),
  };
}

export const defaultServices = {
  tattoo_hourly: 150,
  tattoo_minimum: 80,
  piercing_note: 'All prices include basic titanium jewelry unless noted.',
  list: [
    { name: 'Custom Tattoo', price: 'From $150/hr' },
    { name: 'Flash Tattoo', price: 'From $80' },
    { name: 'Consultation', price: 'Free' },
    { name: 'Ear Lobe Piercing', price: '$80' },
    { name: 'Helix / Flat', price: '$60' },
    { name: 'Septum', price: '$70' },
  ],
};

export const defaultFaq = [
  { q: 'Do I need to make an appointment?', a: 'Appointments are recommended, especially for custom work — but walk-ins are always welcome when an artist is available.' },
  { q: 'Do you take walk-ins?', a: 'Yes. Walk-ins are welcome based on artist availability. For bigger pieces or a specific artist, booking ahead is the move.' },
  { q: 'Is a deposit required?', a: 'Yes — deposits are required for all appointments. The amount depends on the artist and the piece. Deposits go toward your session.' },
  { q: 'Is there an age requirement?', a: 'You must be 18+ with a valid ID to get tattooed. We do not tattoo minors — no exceptions, even with a parent present.' },
  { q: 'How do I book a consultation?', a: 'Fill out the Book a Consultation form on our home page — no account needed. You can also call (951) 587-9713 or message your artist on Instagram.' },
  { q: 'What should I bring to my appointment?', a: 'Bring a valid ID, any reference photos, and wear clothes that give easy access to the area being tattooed. Eat beforehand and show up hydrated.' },
  { q: 'How should I prepare for my tattoo?', a: 'Skip alcohol and blood thinners for 24 hours before your appointment, get solid sleep, and don’t arrive sunburned on the spot you want inked.' },
  { q: 'How do I take care of my new tattoo?', a: 'Your artist will walk you through aftercare before you leave. Keep it clean, lightly moisturized, and away from soaking, scratching, and sun while it heals.' },
  { q: 'What forms of payment do you accept?', a: 'We accept Visa, Mastercard, Discover, Apple Pay, Google Pay, and cash. Cash is always welcome — ATM on site.' },
  { q: 'Are children allowed in the shop?', a: 'Kids are welcome, and we have a small play area — just keep them supervised and distractions to a minimum while artists are working.' },
  { q: 'How much will my tattoo cost?', a: 'Every artist sets their own rates based on size, placement, and detail. Ask your artist or book a consultation for an estimate — we don’t publish studio-wide pricing.' },
];

export const defaultEvents = [
  { title: 'Friday the 13th Flash', date: '2026-03-13', body: 'Flash tattoos starting at $31. Walk-ins welcome while sheets last.' },
];

export const defaultGallery = {
  images: [
    { label: 'Sleeve work — Brandon', url: 'images/brandon1.jpeg' },
    { label: 'Fine line — Charlie', url: 'images/charlie1.jpeg' },
    { label: 'Piercing — Devyn', url: 'images/dev1.jpeg' },
  ],
  flash: [
    { title: 'Traditional Rose', price: 120 },
    { title: 'Script Flash', price: 90 },
  ],
};

export const defaultSeo = {
  title: "Outlaw Tattoo Studios | Temecula's Premier Tattoo & Piercing Shop",
  description: 'Custom tattoos, body piercing, and cover-ups in Temecula, CA. Ink without rules.',
  keywords: 'tattoo shop Temecula, Outlaw Tattoo Studios, body piercing Temecula',
};

/** Full website defaults keyed by site_content.section — used when DB rows are missing. */
export function defaultContentForSection(section: string): Record<string, unknown> {
  switch (section) {
    case 'branding':
      return { ...defaultBranding };
    case 'homepage':
      return { ...defaultHomepage };
    case 'navigation':
      return { ...defaultNavigation };
    case 'about':
      return { ...defaultAbout };
    case 'specials':
      return { ...defaultSpecials };
    case 'artists': {
      const artists = normalizeArtistsContent(null);
      return {
        pageTitle: artists.pageTitle,
        intro: artists.intro,
        sectionOrder: artists.sectionOrder,
        featured: defaultArtists.featured.split(',').map((s) => s.trim()),
        roster: artists.roster,
      };
    }
    case 'piercing':
      return { ...defaultPiercing };
    case 'services':
      return {
        tattoo_hourly: defaultServices.tattoo_hourly,
        tattoo_minimum: defaultServices.tattoo_minimum,
        piercing_note: defaultServices.piercing_note,
        services: defaultServices.list,
      };
    case 'faq':
      return { ...defaultFaqPage, items: defaultFaq };
    case 'events':
      return { posts: defaultEvents };
    case 'gallery':
      return { ...defaultGallery };
    case 'seo':
      return { ...defaultSeo };
    default:
      return {};
  }
}

export const SITE_CONTENT_SECTIONS = [
  'branding',
  'homepage',
  'navigation',
  'about',
  'specials',
  'artists',
  'piercing',
  'services',
  'faq',
  'events',
  'gallery',
  'seo',
] as const;

/** Merge DB rows with website defaults so the portal always shows the live site content. */
export function mergeSiteContentRows(
  rows: { id: string; section: string; content: Record<string, unknown>; updated_at: string }[],
): { id: string; section: string; content: Record<string, unknown>; updated_at: string }[] {
  const bySection = new Map(rows.map((r) => [r.section, r]));
  const now = new Date().toISOString();
  return SITE_CONTENT_SECTIONS.map((section) => {
    const existing = bySection.get(section);
    const defaults = defaultContentForSection(section);
    if (!existing) {
      return { id: `default-${section}`, section, content: defaults, updated_at: now };
    }
    let content = existing.content && Object.keys(existing.content).length > 0
      ? { ...defaults, ...existing.content }
      : defaults;
    if (section === 'branding') content = normalizeBranding(content);
    if (section === 'homepage') content = normalizeHomepage(content);
    if (section === 'artists') content = normalizeArtistsContent(content) as unknown as Record<string, unknown>;
    if (section === 'piercing') content = normalizePiercing(content) as unknown as Record<string, unknown>;
    return { ...existing, content };
  });
}
