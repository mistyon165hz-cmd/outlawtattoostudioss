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
  RevenuePoint,
  ServiceRecord,
  SiteContent,
  Staff,
  Supplier,
  Transaction,
  VacationRequest,
} from './types';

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
  { id: 'sup1', name: 'Kingpin Tattoo Supply', contact_name: 'Mike', email: 'orders@kingpin.com', phone: '(800) 555-1001', notes: 'Needles, ink, gloves.' },
  { id: 'sup2', name: 'Anatometal', contact_name: 'Sales', email: 'wholesale@anatometal.com', notes: 'Premium piercing jewelry.' },
  { id: 'sup3', name: 'Eternal Ink', email: 'orders@eternalink.com', notes: 'Primary ink supplier.' },
];

export const demoInventory: InventoryItem[] = [
  { id: 'i1', name: 'Cheyenne Hawk Pen', department: 'tattoo', category: 'Machines', stock: 8, low_threshold: 3, unit: 'unit', unit_cost: 450, supplier_id: 'sup1' },
  { id: 'i2', name: 'Round Liner 7RL', department: 'tattoo', category: 'Needles', stock: 4, low_threshold: 10, unit: 'box', unit_cost: 18, supplier_id: 'sup1' },
  { id: 'i3', name: 'Dynamic Black Ink', department: 'tattoo', category: 'Ink', stock: 22, low_threshold: 8, unit: 'bottle', unit_cost: 12, supplier_id: 'sup3' },
  { id: 'i4', name: 'Nitrile Gloves (M)', department: 'tattoo', category: 'Gloves', stock: 6, low_threshold: 5, unit: 'box', unit_cost: 14, supplier_id: 'sup1' },
  { id: 'i5', name: 'Stencil Transfer Paper', department: 'tattoo', category: 'Stencil Supplies', stock: 15, low_threshold: 5, unit: 'pack', unit_cost: 22, supplier_id: 'sup1' },
  { id: 'i6', name: 'Titanium Flat Back Stud', department: 'piercing', category: 'Titanium', stock: 48, low_threshold: 15, unit: 'piece', unit_cost: 8, supplier_id: 'sup2' },
  { id: 'i7', name: '14k Gold Hoop', department: 'piercing', category: 'Gold', stock: 12, low_threshold: 5, unit: 'piece', unit_cost: 65, supplier_id: 'sup2' },
  { id: 'i8', name: 'Surgical Steel Captive Ring', department: 'piercing', category: 'Surgical Steel', stock: 3, low_threshold: 8, unit: 'piece', unit_cost: 6, supplier_id: 'sup2' },
  { id: 'i9', name: 'Piercing Needle 14g', department: 'piercing', category: 'Needles', stock: 30, low_threshold: 10, unit: 'box', unit_cost: 15, supplier_id: 'sup1' },
  { id: 'i10', name: 'Hemostat Forceps', department: 'piercing', category: 'Tools', stock: 6, low_threshold: 2, unit: 'unit', unit_cost: 28, supplier_id: 'sup1' },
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
  { id: 'sc1', section: 'homepage', content: { hero: 'Ink Without Rules', tagline: 'Temecula\'s destination for custom tattoos and professional body piercing.' }, updated_at: daysAgo(7) },
  { id: 'sc2', section: 'artists', content: { count: 6, featured: ['Brandon', 'Erick', 'Charlie'] }, updated_at: daysAgo(14) },
  { id: 'sc3', section: 'piercing', content: { piercer: 'Devyn', phone: '(951) 605-3523' }, updated_at: daysAgo(30) },
  { id: 'sc4', section: 'services', content: { tattoo: true, piercing: true, consultations: true }, updated_at: daysAgo(60) },
  { id: 'sc5', section: 'faq', content: { items: 12 }, updated_at: daysAgo(45) },
  { id: 'sc6', section: 'events', content: { upcoming: 1 }, updated_at: daysAgo(3) },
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
  websiteVisits: 8420,
};

export function getCustomerLifetimeSpend(customerId: string): number {
  return demoServiceRecords
    .filter((r) => r.customer_id === customerId)
    .reduce((sum, r) => sum + r.price, 0)
    + demoTransactions
      .filter((t) => t.customer_id === customerId && t.kind === 'payment')
      .reduce((sum, t) => sum + t.amount, 0);
}

export function getStaffName(id?: string): string {
  if (!id) return 'Unassigned';
  return demoStaff.find((s) => s.id === id)?.name ?? 'Unknown';
}

export function getCustomerName(id?: string): string {
  if (!id) return 'Walk-in';
  return demoCustomers.find((c) => c.id === id)?.name ?? 'Unknown';
}
