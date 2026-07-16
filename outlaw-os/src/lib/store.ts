import {
  demoActivity,
  demoAnalytics,
  demoAppointments,
  demoCampaigns,
  demoCustomers,
  demoDocuments,
  demoGiftCards,
  demoInventory,
  demoMessages,
  demoPortalUsers,
  demoPortalRoles,
  demoRevenueChart,
  demoServiceRecords,
  demoSiteContent,
  demoStaff,
  demoStockAdjustments,
  demoSuppliers,
  demoTransactions,
  demoVacations,
} from './demo-data';
import type {
  ActivityItem,
  AnalyticsSnapshot,
  Appointment,
  Campaign,
  Customer,
  Document,
  GiftCard,
  InventoryItem,
  LivePresence,
  Message,
  PortalUser,
  PresencePerson,
  RevenuePoint,
  ServiceRecord,
  SiteContent,
  Staff,
  StockAdjustment,
  Supplier,
  Transaction,
  VacationRequest,
} from './types';
import type { PortalRoleDef } from './permissions';
import { normalizePortalRoles, primaryRole, userHasRole } from './permissions';

const STORAGE_KEY = 'outlaw-os-demo-store-v2';

export interface DemoStore {
  staff: Staff[];
  customers: Customer[];
  appointments: Appointment[];
  serviceRecords: ServiceRecord[];
  documents: Document[];
  messages: Message[];
  inventory: InventoryItem[];
  suppliers: Supplier[];
  transactions: Transaction[];
  giftCards: GiftCard[];
  campaigns: Campaign[];
  siteContent: SiteContent[];
  vacations: VacationRequest[];
  portalUsers: PortalUser[];
  portalRoles: PortalRoleDef[];
  stockAdjustments: StockAdjustment[];
  activity: ActivityItem[];
  revenueChart: RevenuePoint[];
  analytics: AnalyticsSnapshot;
}

function seed(): DemoStore {
  return {
    staff: structuredClone(demoStaff),
    customers: structuredClone(demoCustomers),
    appointments: structuredClone(demoAppointments),
    serviceRecords: structuredClone(demoServiceRecords),
    documents: structuredClone(demoDocuments),
    messages: structuredClone(demoMessages),
    inventory: structuredClone(demoInventory),
    suppliers: structuredClone(demoSuppliers),
    transactions: structuredClone(demoTransactions),
    giftCards: structuredClone(demoGiftCards),
    campaigns: structuredClone(demoCampaigns),
    siteContent: structuredClone(demoSiteContent),
    vacations: structuredClone(demoVacations),
    portalUsers: structuredClone(demoPortalUsers),
    portalRoles: structuredClone(demoPortalRoles),
    stockAdjustments: structuredClone(demoStockAdjustments),
    activity: structuredClone(demoActivity),
    revenueChart: structuredClone(demoRevenueChart),
    analytics: structuredClone(demoAnalytics),
  };
}

function load(): DemoStore {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return seed();
    const parsed = JSON.parse(raw) as DemoStore;
    return { ...seed(), ...parsed };
  } catch {
    return seed();
  }
}

let store = typeof window !== 'undefined' ? load() : seed();
const listeners = new Set<() => void>();

function persist() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(store));
  } catch {
    /* quota */
  }
  listeners.forEach((l) => l());
}

export function getStore(): DemoStore {
  return store;
}

export function subscribeStore(listener: () => void) {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

export function resetStore() {
  store = seed();
  persist();
}

export function uid(prefix = 'id') {
  return `${prefix}_${Math.random().toString(36).slice(2, 10)}${Date.now().toString(36).slice(-4)}`;
}

export function pushActivity(message: string, type = 'system') {
  store.activity.unshift({
    id: uid('act'),
    type,
    message,
    occurred_at: new Date().toISOString(),
  });
  store.activity = store.activity.slice(0, 40);
}

type Collection =
  | 'staff'
  | 'customers'
  | 'appointments'
  | 'serviceRecords'
  | 'documents'
  | 'messages'
  | 'inventory'
  | 'suppliers'
  | 'transactions'
  | 'giftCards'
  | 'campaigns'
  | 'siteContent'
  | 'vacations'
  | 'portalUsers'
  | 'portalRoles'
  | 'stockAdjustments';

export function demoList<K extends Collection>(key: K): DemoStore[K] {
  return store[key];
}

export function demoInsert<K extends Collection>(key: K, row: DemoStore[K][number]) {
  (store[key] as unknown[]).unshift(row);
  persist();
  return row;
}

export function demoUpdate<K extends Collection>(key: K, id: string, patch: Partial<DemoStore[K][number]>) {
  const list = store[key] as { id: string }[];
  const idx = list.findIndex((r) => r.id === id);
  if (idx < 0) return null;
  list[idx] = { ...list[idx], ...patch };
  persist();
  return list[idx];
}

export function demoRemove<K extends Collection>(key: K, id: string) {
  const list = store[key] as { id: string }[];
  (store as unknown as Record<string, unknown>)[key] = list.filter((r) => r.id !== id);
  persist();
}

export function computeMetrics() {
  const now = new Date();
  const startOfDay = new Date(now.getFullYear(), now.getMonth(), now.getDate()).getTime();
  const startOfWeek = startOfDay - now.getDay() * 86400000;
  const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1).getTime();
  const startOfYear = new Date(now.getFullYear(), 0, 1).getTime();

  const money = (kinds: string[], since: number) =>
    store.transactions
      .filter((t) => kinds.includes(t.kind) && new Date(t.occurred_at).getTime() >= since)
      .reduce((s, t) => s + t.amount, 0);

  const revenueKinds = ['payment', 'deposit', 'gift_card'];
  return {
    revenueToday: Math.max(0, money(revenueKinds, startOfDay)),
    revenueWeek: Math.max(0, money(revenueKinds, startOfWeek)),
    revenueMonth: Math.max(0, money(revenueKinds, startOfMonth)),
    revenueYear: Math.max(0, money(revenueKinds, startOfYear)),
    deposits: store.transactions.filter((t) => t.kind === 'deposit').reduce((s, t) => s + t.amount, 0),
    outstanding: store.appointments
      .filter((a) => ['pending', 'confirmed', 'waitlist'].includes(a.status))
      .reduce((s, a) => s + Math.max(0, (a.price ?? 0) - a.deposit), 0),
    totalAppointments: store.appointments.filter((a) => a.status !== 'cancelled').length,
    walkIns: store.appointments.filter((a) => a.status === 'walk_in').length,
    pendingConsultations: store.appointments.filter((a) => a.kind === 'consultation' && a.status === 'pending').length,
    unreadMessages: store.messages.filter((m) => !m.is_read && m.direction === 'inbound').length,
    newCustomers: store.customers.filter((c) => Date.now() - new Date(c.created_at).getTime() < 30 * 86400000).length,
    inventoryAlerts: store.inventory.filter((i) => i.stock <= i.low_threshold).length,
    staffOnline: store.staff.filter((s) => s.is_active).length,
  };
}

export function computeLivePresence(): LivePresence {
  const store = getStore();
  const localDay = (value: string | Date) => {
    const d = typeof value === 'string' ? new Date(value) : value;
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
  };
  const today = localDay(new Date());
  const liveStatuses = new Set(['pending', 'confirmed', 'walk_in', 'waitlist']);

  const todaysAppts = store.appointments.filter(
    (a) => localDay(a.starts_at) === today && liveStatuses.has(a.status),
  );

  const artists = store.staff.filter((s) => s.role === 'artist' && s.is_active);
  const piercers = store.staff.filter((s) => s.role === 'piercer' && s.is_active);

  const artistIds = new Set(
    todaysAppts.filter((a) => a.kind === 'tattoo' || a.kind === 'consultation').map((a) => a.staff_id),
  );
  const piercerIds = new Set(todaysAppts.filter((a) => a.kind === 'piercing').map((a) => a.staff_id));

  const activeArtists = artists.filter((s) => artistIds.has(s.id));
  const activePiercers = piercers.filter((s) => piercerIds.has(s.id));

  let founderOnline = true;
  let founderName = 'Founder';
  try {
    const raw = localStorage.getItem('outlaw-os-founder-heartbeat');
    founderOnline = raw ? Date.now() - Number(raw) < 90_000 : true;
    const profile = localStorage.getItem('outlaw-os-account-profile-v1');
    if (profile) founderName = (JSON.parse(profile) as { name?: string }).name || founderName;
  } catch {
    /* ignore */
  }

  const clientIds = new Set(todaysAppts.map((a) => a.customer_id).filter(Boolean));

  let demoStatus: PresencePerson['status'] = 'online';
  try {
    const raw = localStorage.getItem('outlaw-os-demo-presence');
    if (raw) demoStatus = (JSON.parse(raw) as { status?: PresencePerson['status'] }).status ?? 'online';
  } catch {
    /* ignore */
  }

  const people: PresencePerson[] = store.portalUsers
    .filter((u) => u.is_active)
    .map((u) => {
      const roles = normalizePortalRoles(u.roles?.length ? u.roles : u.role);
      const isSelf = userHasRole({ roles, role: primaryRole(roles) }, 'founder');
      const isOnline = isSelf ? founderOnline && demoStatus !== 'offline' : false;
      return {
        portal_user_id: u.id,
        auth_user_id: u.auth_user_id,
        name: u.name,
        email: u.email,
        role: primaryRole(roles),
        roles,
        status: isSelf ? demoStatus : 'offline',
        status_message: '',
        last_seen_at: isSelf ? new Date().toISOString() : undefined,
        is_online: isOnline,
      };
    });

  return {
    founder: { online: founderOnline && demoStatus !== 'offline', name: founderName, status: demoStatus },
    artists: {
      online: people.filter((p) => userHasRole(p, 'artist') && p.is_online).length || activeArtists.length,
      total: people.filter((p) => userHasRole(p, 'artist')).length || artists.length,
      activeNames: people.filter((p) => userHasRole(p, 'artist') && p.is_online).map((p) => p.name),
    },
    piercers: {
      online: people.filter((p) => userHasRole(p, 'piercer') && p.is_online).length || activePiercers.length,
      total: people.filter((p) => userHasRole(p, 'piercer')).length || piercers.length,
      activeNames: people.filter((p) => userHasRole(p, 'piercer') && p.is_online).map((p) => p.name),
    },
    clients: {
      inShop: clientIds.size,
      online: people.filter((p) => userHasRole(p, 'client') && p.is_online).length,
      total: people.filter((p) => userHasRole(p, 'client')).length,
    },
    people,
    updatedAt: new Date().toISOString(),
  };
}
