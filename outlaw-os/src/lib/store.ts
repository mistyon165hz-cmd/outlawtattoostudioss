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
  demoRevenueChart,
  demoServiceRecords,
  demoSiteContent,
  demoStaff,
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
  Message,
  RevenuePoint,
  ServiceRecord,
  SiteContent,
  Staff,
  Supplier,
  Transaction,
  VacationRequest,
} from './types';

const STORAGE_KEY = 'outlaw-os-demo-store-v1';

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
  | 'vacations';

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
