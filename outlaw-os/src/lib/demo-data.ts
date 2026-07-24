import type {
  ActivityItem,
  AnalyticsSnapshot,
  Appointment,
  Campaign,
  Customer,
  DashboardMetrics,
  Document,
  GiftCard,
  InventoryItem,
  Message,
  PortalUser,
  RevenuePoint,
  ServiceRecord,
  SiteContent,
  Staff,
  StockAdjustment,
  Supplier,
  Transaction,
  VacationRequest,
} from './types';
import { ROLE_DEFAULTS, SYSTEM_ROLE_SEED } from './permissions';
import type { PortalRoleDef } from './permissions';
import { defaultArtistRoster } from './site-defaults';

const now = new Date();
const iso = (d: Date) => d.toISOString();
const daysAgo = (n: number) => {
  const d = new Date(now);
  d.setDate(d.getDate() - n);
  return iso(d);
};
const hoursFromNow = (h: number) => iso(new Date(now.getTime() + h * 3600000));

export const demoStaff: Staff[] = [
  { id: 's1', name: 'Brandon', role: 'artist', email: 'brandon@outlawtattoo.com', phone: '(951) 555-0101', commission_pct: 55, is_active: true, availability: {}, permissions: {}, created_at: daysAgo(400) },
  { id: 's2', name: 'Erick', role: 'artist', email: 'erick@outlawtattoo.com', phone: '(951) 555-0102', commission_pct: 55, is_active: true, availability: {}, permissions: {}, created_at: daysAgo(380) },
  { id: 's3', name: 'Charlie', role: 'artist', email: 'charlie@outlawtattoo.com', commission_pct: 50, is_active: true, availability: {}, permissions: {}, created_at: daysAgo(300) },
  { id: 's4', name: 'Devyn', role: 'piercer', email: 'dev@outlawtattoo.com', phone: '(951) 605-3523', commission_pct: 45, is_active: true, availability: {}, permissions: {}, created_at: daysAgo(250) },
  { id: 's5', name: 'Brooklyn', role: 'artist', email: 'brooklyn@outlawtattoo.com', commission_pct: 50, is_active: true, availability: {}, permissions: {}, created_at: daysAgo(200) },
  { id: 's6', name: 'Danie', role: 'artist', commission_pct: 50, is_active: false, availability: {}, permissions: {}, created_at: daysAgo(180) },
];

export const demoCustomers: Customer[] = [
  { id: 'c1', name: 'Alex Rivera', email: 'alex.r@email.com', phone: '(951) 555-2001', birthday: '1994-03-12', loyalty_points: 420, internal_notes: 'Prefers black & grey realism.', created_at: daysAgo(120) },
  { id: 'c2', name: 'Jordan Kim', email: 'jordan.k@email.com', phone: '(951) 555-2002', loyalty_points: 180, internal_notes: '', created_at: daysAgo(45) },
  { id: 'c3', name: 'Sam Torres', phone: '(951) 555-2003', birthday: '1988-11-02', loyalty_points: 95, internal_notes: 'Sensitive skin — use hypoallergenic aftercare.', created_at: daysAgo(14) },
  { id: 'c4', name: 'Morgan Lee', email: 'morgan@email.com', loyalty_points: 640, internal_notes: 'VIP — sleeve project in progress with Brandon.', created_at: daysAgo(300) },
  { id: 'c5', name: 'Casey Nguyen', email: 'casey@email.com', phone: '(951) 555-2005', loyalty_points: 30, internal_notes: '', created_at: daysAgo(3) },
];

export const demoAppointments: Appointment[] = [
  { id: 'a1', customer_id: 'c4', staff_id: 's1', service: 'Sleeve Session 3', kind: 'tattoo', starts_at: hoursFromNow(2), duration_min: 180, status: 'confirmed', price: 450, deposit: 150, notes: 'Inner forearm continuation.', created_at: daysAgo(10) },
  { id: 'a2', customer_id: 'c2', staff_id: 's4', service: 'Helix + Conch', kind: 'piercing', starts_at: hoursFromNow(4), duration_min: 45, status: 'confirmed', price: 120, deposit: 40, notes: '', created_at: daysAgo(5) },
  { id: 'a3', customer_id: 'c5', staff_id: 's2', service: 'Consultation — Back Piece', kind: 'consultation', starts_at: hoursFromNow(6), duration_min: 30, status: 'pending', price: 0, deposit: 0, notes: 'Large back piece concept.', created_at: daysAgo(2) },
  { id: 'a4', customer_id: 'c1', staff_id: 's3', service: 'Rose Flash', kind: 'tattoo', starts_at: hoursFromNow(-1), duration_min: 90, status: 'walk_in', price: 180, deposit: 0, notes: 'Walk-in from Instagram.', created_at: daysAgo(0) },
  { id: 'a5', customer_id: 'c3', staff_id: 's4', service: 'Septum', kind: 'piercing', starts_at: hoursFromNow(26), duration_min: 30, status: 'waitlist', price: 70, deposit: 25, notes: 'Waiting for Saturday slot.', created_at: daysAgo(1) },
  { id: 'a6', customer_id: 'c2', staff_id: 's5', service: 'Fine Line Script', kind: 'tattoo', starts_at: daysAgo(2), duration_min: 60, status: 'completed', price: 160, deposit: 50, notes: '', created_at: daysAgo(14) },
];

export const demoServiceRecords: ServiceRecord[] = [
  { id: 'sr1', customer_id: 'c4', staff_id: 's1', kind: 'tattoo', description: 'Sleeve Session 1 — outer arm', performed_on: '2025-11-08', price: 400 },
  { id: 'sr2', customer_id: 'c4', staff_id: 's1', kind: 'tattoo', description: 'Sleeve Session 2 — elbow wrap', performed_on: '2026-01-15', price: 450 },
  { id: 'sr3', customer_id: 'c1', staff_id: 's3', kind: 'tattoo', description: 'Skull flash — forearm', performed_on: '2025-09-20', price: 220 },
  { id: 'sr4', customer_id: 'c3', staff_id: 's4', kind: 'piercing', description: 'Double helix — titanium', performed_on: '2026-02-28', price: 110 },
];

export const demoDocuments: Document[] = [
  { id: 'd1', customer_id: 'c4', kind: 'waiver', title: 'Liability Waiver', signed_on: '2025-11-08', created_at: daysAgo(90) },
  { id: 'd2', customer_id: 'c4', kind: 'medical_form', title: 'Health Questionnaire', signed_on: '2025-11-08', created_at: daysAgo(90) },
  { id: 'd3', customer_id: 'c3', kind: 'consent', title: 'Piercing Consent Form', signed_on: '2026-02-28', created_at: daysAgo(14) },
];

export const demoMessages: Message[] = [
  { id: 'm1', customer_id: 'c5', direction: 'inbound', body: 'Hi! Can I book a consultation for a back piece?', is_read: false, created_at: hoursFromNow(-3) },
  { id: 'm2', customer_id: 'c2', direction: 'inbound', body: 'What time works for my helix appointment?', is_read: false, created_at: hoursFromNow(-5) },
  { id: 'm3', customer_id: 'c4', direction: 'outbound', body: 'Reminder: your sleeve session is tomorrow at 2pm.', is_read: true, created_at: daysAgo(1) },
];

export const demoSuppliers: Supplier[] = [
  { id: 'sup1', name: 'Kingpin Tattoo Supply', contact_name: 'Orders', email: 'orders@kingpin.com', phone: '(800) 555-1001', notes: 'Machines, needles, gloves, barriers.' },
  { id: 'sup2', name: 'Anatometal', contact_name: 'Sales', email: 'wholesale@anatometal.com', notes: 'Implant-grade piercing jewelry.' },
  { id: 'sup3', name: 'Eternal Ink', email: 'orders@eternalink.com', notes: 'Primary ink line.' },
  { id: 'sup4', name: 'Industrial Strength', email: 'orders@industrialstrength.com', notes: 'Body jewelry & tools.' },
  { id: 'sup5', name: 'Hustle Butter / Aftercare Co', email: 'wholesale@hustlebutter.com', notes: 'Client aftercare retail.' },
];

// Expanded demo inventory mirrors the live catalog (subset keyed for demo ids)
export const demoInventory: InventoryItem[] = [
  { id: 'i1', name: 'Cheyenne Hawk Pen', department: 'tattoo', category: 'Machines', stock: 4, low_threshold: 2, unit: 'unit', unit_cost: 450, supplier_id: 'sup1' },
  { id: 'i2', name: 'Round Liner 7RL', department: 'tattoo', category: 'Needles', stock: 16, low_threshold: 8, unit: 'box', unit_cost: 18, supplier_id: 'sup1' },
  { id: 'i3', name: 'Cartridge 7RL', department: 'tattoo', category: 'Cartridges', stock: 22, low_threshold: 10, unit: 'box', unit_cost: 30, supplier_id: 'sup1' },
  { id: 'i4', name: 'Eternal Black', department: 'tattoo', category: 'Ink', stock: 30, low_threshold: 10, unit: 'bottle', unit_cost: 14, supplier_id: 'sup3' },
  { id: 'i5', name: 'Nitrile Gloves M', department: 'tattoo', category: 'Gloves', stock: 16, low_threshold: 6, unit: 'box', unit_cost: 12, supplier_id: 'sup1' },
  { id: 'i6', name: 'Stencil Transfer Paper', department: 'tattoo', category: 'Stencil Supplies', stock: 20, low_threshold: 6, unit: 'pack', unit_cost: 22, supplier_id: 'sup1' },
  { id: 'i7', name: 'Barrier Film Roll', department: 'tattoo', category: 'PPE & Barriers', stock: 10, low_threshold: 3, unit: 'roll', unit_cost: 22, supplier_id: 'sup1' },
  { id: 'i8', name: 'Green Soap Concentrate', department: 'tattoo', category: 'Cleaning', stock: 8, low_threshold: 3, unit: 'bottle', unit_cost: 16, supplier_id: 'sup1' },
  { id: 'i9', name: 'Critical Atom Power Supply', department: 'tattoo', category: 'Power & Cables', stock: 5, low_threshold: 2, unit: 'unit', unit_cost: 185, supplier_id: 'sup1' },
  { id: 'i10', name: 'Titanium Flat Back Labret 16g', department: 'piercing', category: 'Titanium', stock: 60, low_threshold: 20, unit: 'piece', unit_cost: 9, supplier_id: 'sup2' },
  { id: 'i11', name: '14k Gold Hoop', department: 'piercing', category: 'Gold', stock: 10, low_threshold: 4, unit: 'piece', unit_cost: 65, supplier_id: 'sup2' },
  { id: 'i12', name: 'Surgical Steel Captive Bead Ring', department: 'piercing', category: 'Surgical Steel', stock: 24, low_threshold: 8, unit: 'piece', unit_cost: 6, supplier_id: 'sup4' },
  { id: 'i13', name: 'Piercing Needle 16g', department: 'piercing', category: 'Needles', stock: 45, low_threshold: 15, unit: 'box', unit_cost: 15, supplier_id: 'sup1' },
  { id: 'i14', name: 'Hemostat Forceps', department: 'piercing', category: 'Tools', stock: 8, low_threshold: 2, unit: 'unit', unit_cost: 28, supplier_id: 'sup1' },
  { id: 'i15', name: 'Piercing Aftercare Spray', department: 'piercing', category: 'Aftercare', stock: 36, low_threshold: 12, unit: 'bottle', unit_cost: 4, supplier_id: 'sup5' },
  { id: 'i16', name: 'Shop Hoodie — Black M', department: 'retail', category: 'Apparel', stock: 12, low_threshold: 3, unit: 'unit', unit_cost: 28 },
  { id: 'i17', name: 'Hustle Butter Deluxe', department: 'retail', category: 'Aftercare', stock: 40, low_threshold: 12, unit: 'jar', unit_cost: 7, supplier_id: 'sup5' },
  { id: 'i18', name: 'Flash Sheet Print Pack', department: 'retail', category: 'Merch', stock: 25, low_threshold: 8, unit: 'pack', unit_cost: 4 },
  { id: 'i19', name: 'Gift Card — $100', department: 'retail', category: 'Gift Cards', stock: 20, low_threshold: 5, unit: 'card', unit_cost: 0 },
  { id: 'i20', name: 'Sticker Pack', department: 'retail', category: 'Merch', stock: 60, low_threshold: 20, unit: 'pack', unit_cost: 1.5 },
];

export const demoStockAdjustments: StockAdjustment[] = [
  { id: 'sa1', item_id: 'i2', item_name: 'Round Liner 7RL', delta: -2, stock_after: 4, reason: 'Session use', created_at: daysAgo(1) },
  { id: 'sa2', item_id: 'i12', item_name: 'Aftercare Balm', delta: 20, stock_after: 40, reason: 'Restock order', created_at: daysAgo(3) },
];

export const demoPortalRoles: PortalRoleDef[] = SYSTEM_ROLE_SEED.map((r, i) => ({
  ...r,
  id: `role-${r.slug}`,
  created_at: daysAgo(400 - i),
}));

export const demoPortalUsers: PortalUser[] = [
  {
    id: 'pu1',
    name: 'Brandon Fuller',
    email: 'brandon@outlawtattoo.com',
    phone: '(951) 412-8517',
    role: 'founder',
    roles: ['founder', 'artist'],
    color: '#e63946',
    is_active: true,
    permissions: { ...ROLE_DEFAULTS.founder.permissions },
    staff_id: 's1',
    notes: 'Owner',
    created_at: daysAgo(400),
  },
  {
    id: 'pu2',
    name: 'Erick Flores',
    email: 'erick@outlawtattoo.com',
    phone: '(714) 600-7934',
    role: 'artist',
    roles: ['artist'],
    color: '#3b82f6',
    is_active: true,
    permissions: { ...ROLE_DEFAULTS.artist.permissions },
    staff_id: 's2',
    notes: '',
    created_at: daysAgo(380),
  },
  {
    id: 'pu3',
    name: 'Devyn',
    email: 'dev@outlawtattoo.com',
    phone: '(951) 605-3523',
    role: 'piercer',
    roles: ['piercer'],
    color: '#a855f7',
    is_active: true,
    permissions: { ...ROLE_DEFAULTS.piercer.permissions },
    staff_id: 's4',
    notes: 'Lead piercer',
    created_at: daysAgo(250),
  },
  {
    id: 'pu4',
    name: 'Charlie',
    email: 'charlie@outlawtattoo.com',
    role: 'artist',
    roles: ['artist'],
    color: '#3b82f6',
    is_active: true,
    permissions: { ...ROLE_DEFAULTS.artist.permissions },
    staff_id: 's3',
    notes: '',
    created_at: daysAgo(100),
  },
  {
    id: 'pu5',
    name: 'Alex Rivera',
    email: 'alex.r@email.com',
    phone: '(951) 555-2001',
    role: 'client',
    roles: ['client'],
    color: '#94a3b8',
    is_active: true,
    permissions: { ...ROLE_DEFAULTS.client.permissions },
    customer_id: 'c1',
    notes: '',
    created_at: daysAgo(120),
  },
];

export const demoTransactions: Transaction[] = [
  { id: 't1', kind: 'payment', amount: 450, method: 'stripe', customer_id: 'c4', staff_id: 's1', memo: 'Sleeve session deposit', occurred_at: daysAgo(0) },
  { id: 't2', kind: 'deposit', amount: 150, method: 'stripe', customer_id: 'c4', appointment_id: 'a1', memo: 'Upcoming session deposit', occurred_at: daysAgo(3) },
  { id: 't3', kind: 'payment', amount: 180, method: 'card', customer_id: 'c1', staff_id: 's3', memo: 'Walk-in flash', occurred_at: hoursFromNow(-1) },
  { id: 't4', kind: 'refund', amount: -50, method: 'stripe', customer_id: 'c2', memo: 'Cancelled appointment refund', occurred_at: daysAgo(7) },
  { id: 't5', kind: 'expense', amount: -320, method: 'ach', memo: 'Ink & needle restock', occurred_at: daysAgo(5) },
  { id: 't6', kind: 'payroll', amount: -2800, method: 'ach', memo: 'Bi-weekly artist payroll', occurred_at: daysAgo(4) },
  { id: 't7', kind: 'gift_card', amount: 100, method: 'stripe', customer_id: 'c5', memo: 'Gift card GC-OUTLAW-1042', occurred_at: daysAgo(2) },
];

export const demoGiftCards: GiftCard[] = [
  { id: 'g1', code: 'GC-OUTLAW-1042', initial_amount: 100, balance: 100, issued_to: 'c5', created_at: daysAgo(2) },
  { id: 'g2', code: 'GC-OUTLAW-0891', initial_amount: 200, balance: 75, created_at: daysAgo(60) },
];

export const demoCampaigns: Campaign[] = [
  { id: 'cp1', name: 'Spring Flash Friday', kind: 'flash_event', status: 'active', subject: 'Flash designs this Friday only', body: 'Walk in or book — limited flash sheets.', stats: { opens: 420, clicks: 89 }, created_at: daysAgo(3) },
  { id: 'cp2', name: 'March Birthday Special', kind: 'birthday', status: 'scheduled', subject: 'Happy Birthday — 15% off', scheduled_for: hoursFromNow(48), stats: {}, created_at: daysAgo(1) },
  { id: 'cp3', name: 'Refer a Friend', kind: 'referral', status: 'active', body: 'Give $25, get $25 on your next session.', stats: { referrals: 12 }, created_at: daysAgo(30) },
  { id: 'cp4', name: 'Google Review Request', kind: 'review_request', status: 'sent', stats: { sent: 34, reviews: 8 }, created_at: daysAgo(14) },
];

export const demoSiteContent: SiteContent[] = [
  {
    id: 'sc0',
    section: 'branding',
    content: {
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
      fonts: { display: 'Pirata One', heading: 'Bebas Neue', body: 'Inter' },
    },
    updated_at: daysAgo(1),
  },
  {
    id: 'sc1',
    section: 'homepage',
    content: {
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
        { icon: 'fa-pen-nib', title: 'Custom Tattoos', body: 'Original designs tailored to your vision, placement, and style. Every piece is one of a kind.', linkLabel: 'Book a consult →', linkHref: '#contact' },
        { icon: 'fa-gem', title: 'Body Piercing', body: 'Professional piercing with implant-grade jewelry, sterile technique, and expert aftercare guidance.', linkLabel: 'View piercing →', linkHref: 'bpiercing.html' },
        { icon: 'fa-fire', title: 'Cover-Ups & Reworks', body: "Transform old ink into something you'll be proud to wear. Strategic design for lasting results.", linkLabel: 'Find an artist →', linkHref: 'artist.html' },
      ],
      portfolioImages: [
        'images/brandon0.jpeg', 'images/brandon1.jpeg', 'images/erick1.jpeg', 'images/charlie1.jpeg',
        'images/danie1.jpeg', 'images/brook1.jpeg', 'images/joss1.jpeg', 'images/bella1.jpeg',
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
    },
    updated_at: daysAgo(7),
  },
  {
    id: 'sc2',
    section: 'artists',
    content: {
      intro: 'Meet our custom tattoo artists.',
      featured: ['Brandon', 'Erick', 'Charlie', 'Brooklyn', 'Danie', 'Joss', 'Chris'],
      roster: defaultArtistRoster,
    },
    updated_at: daysAgo(14),
  },
  {
    id: 'sc3',
    section: 'piercing',
    content: {
      piercer: 'Devyn',
      phone: '(951) 605-3523',
      intro: 'Professional body piercing with implant-grade jewelry.',
      aftercare: 'Clean twice daily with sterile saline. Do not twist jewelry.',
    },
    updated_at: daysAgo(30),
  },
  {
    id: 'sc4',
    section: 'services',
    content: {
      tattoo_hourly: 150,
      tattoo_minimum: 80,
      piercing_note: 'All prices include basic titanium jewelry.',
      services: [
        { name: 'Custom Tattoo', price: 'From $150/hr' },
        { name: 'Flash Tattoo', price: 'From $80' },
        { name: 'Consultation', price: 'Free' },
        { name: 'Ear Lobe Piercing', price: '$80' },
        { name: 'Helix / Flat', price: '$60' },
        { name: 'Septum', price: '$70' },
      ],
    },
    updated_at: daysAgo(60),
  },
  {
    id: 'sc5',
    section: 'faq',
    content: {
      items: [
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
      ],
    },
    updated_at: daysAgo(45),
  },
  {
    id: 'sc6',
    section: 'events',
    content: {
      posts: [
        { title: 'Flash Friday', date: '2026-04-18', body: 'Limited flash sheets all day. Walk-ins welcome.' },
      ],
    },
    updated_at: daysAgo(3),
  },
  {
    id: 'sc7',
    section: 'gallery',
    content: {
      images: [
        { label: 'Sleeve work — Brandon', url: '/images/brandon1.jpeg' },
        { label: 'Fine line — Charlie', url: '/images/charlie1.jpeg' },
        { label: 'Piercing — Devyn', url: '/images/dev1.jpeg' },
      ],
      flash: [
        { title: 'Traditional Rose', price: 120 },
        { title: 'Script Flash', price: 90 },
      ],
    },
    updated_at: daysAgo(5),
  },
];

export const demoVacations: VacationRequest[] = [
  { id: 'v1', staff_id: 's2', starts_on: '2026-04-01', ends_on: '2026-04-07', status: 'pending', reason: 'Family trip', created_at: daysAgo(2) },
];

export const demoActivity: ActivityItem[] = [
  { id: 'act1', type: 'walk_in', message: 'Alex Rivera checked in — walk-in flash with Charlie', occurred_at: hoursFromNow(-1) },
  { id: 'act2', type: 'payment', message: 'Stripe payment $450 — Morgan Lee sleeve deposit', occurred_at: hoursFromNow(-2) },
  { id: 'act3', type: 'message', message: 'New message from Casey Nguyen', occurred_at: hoursFromNow(-3) },
  { id: 'act4', type: 'inventory', message: 'Low stock alert: Round Liner 7RL (4 remaining)', occurred_at: hoursFromNow(-5) },
  { id: 'act5', type: 'appointment', message: 'Jordan Kim confirmed helix + conch with Devyn', occurred_at: daysAgo(1) },
  { id: 'act6', type: 'customer', message: 'New customer: Casey Nguyen', occurred_at: daysAgo(3) },
];

export const demoMetrics: DashboardMetrics = {
  revenueToday: 630,
  revenueWeek: 4280,
  revenueMonth: 18450,
  revenueYear: 142800,
  deposits: 2150,
  outstanding: 890,
  totalAppointments: 47,
  walkIns: 3,
  pendingConsultations: 2,
  unreadMessages: 2,
  newCustomers: 5,
  inventoryAlerts: 3,
  staffOnline: 4,
};

const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
export const demoRevenueChart: RevenuePoint[] = months.map((label, i) => ({
  label,
  revenue: 8200 + Math.round(Math.sin(i * 0.7) * 2400 + i * 380),
  appointments: 28 + Math.round(i * 1.8 + Math.sin(i) * 5),
}));

export const demoAnalytics: AnalyticsSnapshot = {
  revenueByMonth: demoRevenueChart,
  customerGrowth: months.slice(0, 6).map((month, i) => ({
    month,
    new: 12 + i * 3,
    returning: 28 + i * 5,
  })),
  topArtists: [
    { name: 'Brandon', revenue: 48200, sessions: 86 },
    { name: 'Erick', revenue: 36800, sessions: 72 },
    { name: 'Charlie', revenue: 29400, sessions: 58 },
    { name: 'Brooklyn', revenue: 18600, sessions: 41 },
  ],
  topPiercers: [
    { name: 'Devyn', revenue: 22400, sessions: 312 },
  ],
  popularTattoos: [
    { name: 'Fine Line Script', count: 48 },
    { name: 'Traditional Rose', count: 36 },
    { name: 'Black & Grey Portrait', count: 28 },
    { name: 'Geometric Sleeve', count: 22 },
  ],
  popularPiercings: [
    { name: 'Helix', count: 94 },
    { name: 'Septum', count: 67 },
    { name: 'Nostril', count: 58 },
    { name: 'Conch', count: 41 },
  ],
  repeatRate: 62.4,
  cancellationRate: 4.8,
  averageTicket: 218,
  completedSessions: 42,
  walkIns: 11,
  newCustomersMonth: 18,
  depositsHeld: 2400,
};
