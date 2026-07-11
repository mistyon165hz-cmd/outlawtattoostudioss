import { supabase, usingDemoData } from './supabase';
import {
  computeMetrics,
  demoInsert,
  demoList,
  demoRemove,
  demoUpdate,
  getStore,
  pushActivity,
  uid,
} from './store';
import type {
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

async function fromTable<T>(table: string): Promise<T[]> {
  const { data, error } = await supabase!.from(table).select('*').order('created_at', { ascending: false });
  if (error) {
    const { data: fallback, error: err2 } = await supabase!.from(table).select('*');
    if (err2) throw err2;
    return (fallback ?? []) as T[];
  }
  return (data ?? []) as T[];
}

async function insertRow<T>(table: string, row: T): Promise<T> {
  const { data, error } = await supabase!.from(table).insert(row as never).select().single();
  if (error) throw error;
  return data as T;
}

async function updateRow<T>(table: string, id: string, patch: Partial<T>): Promise<void> {
  const { error } = await supabase!.from(table).update(patch as never).eq('id', id);
  if (error) throw error;
}

async function deleteRow(table: string, id: string): Promise<void> {
  const { error } = await supabase!.from(table).delete().eq('id', id);
  if (error) throw error;
}

function customerName(id?: string) {
  if (!id) return 'Walk-in';
  return (usingDemoData() ? demoList('customers') : []).find?.((c) => c.id === id)?.name
    ?? getStore().customers.find((c) => c.id === id)?.name
    ?? 'Customer';
}

function staffName(id?: string) {
  if (!id) return 'Unassigned';
  return getStore().staff.find((s) => s.id === id)?.name ?? 'Staff';
}

export const api = {
  metrics: async (): Promise<DashboardMetrics> => {
    if (usingDemoData()) return computeMetrics();
    return computeMetrics();
  },

  revenueChart: async (): Promise<RevenuePoint[]> =>
    usingDemoData() ? getStore().revenueChart : getStore().revenueChart,

  activity: async () => (usingDemoData() ? getStore().activity : getStore().activity),

  staff: async (): Promise<Staff[]> =>
    usingDemoData() ? demoList('staff') : fromTable<Staff>('staff'),

  createStaff: async (input: Omit<Staff, 'id' | 'created_at' | 'availability' | 'permissions'> & Partial<Pick<Staff, 'availability' | 'permissions'>>): Promise<Staff> => {
    const row: Staff = {
      id: uid('s'),
      created_at: new Date().toISOString(),
      availability: input.availability ?? {},
      permissions: input.permissions ?? {},
      ...input,
    };
    if (usingDemoData()) {
      demoInsert('staff', row);
      pushActivity(`Added staff member ${row.name}`, 'staff');
      return row;
    }
    return insertRow('staff', row);
  },

  updateStaff: async (id: string, patch: Partial<Staff>): Promise<void> => {
    if (usingDemoData()) {
      demoUpdate('staff', id, patch);
      return;
    }
    await updateRow('staff', id, patch);
  },

  deleteStaff: async (id: string): Promise<void> => {
    if (usingDemoData()) {
      demoRemove('staff', id);
      return;
    }
    await deleteRow('staff', id);
  },

  customers: async (): Promise<Customer[]> =>
    usingDemoData() ? demoList('customers') : fromTable<Customer>('customers'),

  customer: async (id: string): Promise<Customer | null> => {
    if (usingDemoData()) return demoList('customers').find((c) => c.id === id) ?? null;
    const { data } = await supabase!.from('customers').select('*').eq('id', id).maybeSingle();
    return data as Customer | null;
  },

  createCustomer: async (input: Omit<Customer, 'id' | 'created_at' | 'loyalty_points' | 'internal_notes'> & Partial<Pick<Customer, 'loyalty_points' | 'internal_notes'>>): Promise<Customer> => {
    const row: Customer = {
      id: uid('c'),
      created_at: new Date().toISOString(),
      loyalty_points: input.loyalty_points ?? 0,
      internal_notes: input.internal_notes ?? '',
      ...input,
    };
    if (usingDemoData()) {
      demoInsert('customers', row);
      pushActivity(`New customer: ${row.name}`, 'customer');
      return row;
    }
    return insertRow('customers', row);
  },

  updateCustomer: async (id: string, patch: Partial<Customer>): Promise<void> => {
    if (usingDemoData()) {
      demoUpdate('customers', id, patch);
      return;
    }
    await updateRow('customers', id, patch);
  },

  deleteCustomer: async (id: string): Promise<void> => {
    if (usingDemoData()) {
      demoRemove('customers', id);
      return;
    }
    await deleteRow('customers', id);
  },

  appointments: async (): Promise<Appointment[]> =>
    usingDemoData() ? demoList('appointments') : fromTable<Appointment>('appointments'),

  createAppointment: async (input: Omit<Appointment, 'id' | 'created_at'>): Promise<Appointment> => {
    const row: Appointment = { id: uid('a'), created_at: new Date().toISOString(), ...input };
    if (usingDemoData()) {
      demoInsert('appointments', row);
      pushActivity(`Booked ${row.service} for ${customerName(row.customer_id)}`, 'appointment');
      return row;
    }
    return insertRow('appointments', row);
  },

  updateAppointment: async (id: string, patch: Partial<Appointment>): Promise<void> => {
    if (usingDemoData()) {
      demoUpdate('appointments', id, patch);
      return;
    }
    await updateRow('appointments', id, patch);
  },

  deleteAppointment: async (id: string): Promise<void> => {
    if (usingDemoData()) {
      demoRemove('appointments', id);
      return;
    }
    await deleteRow('appointments', id);
  },

  serviceRecords: async (customerId?: string): Promise<ServiceRecord[]> => {
    const rows = usingDemoData() ? demoList('serviceRecords') : await fromTable<ServiceRecord>('service_records');
    return customerId ? rows.filter((r) => r.customer_id === customerId) : rows;
  },

  createServiceRecord: async (input: Omit<ServiceRecord, 'id'>): Promise<ServiceRecord> => {
    const row: ServiceRecord = { id: uid('sr'), ...input };
    if (usingDemoData()) {
      demoInsert('serviceRecords', row);
      return row;
    }
    return insertRow('service_records', row);
  },

  documents: async (customerId?: string): Promise<Document[]> => {
    const rows = usingDemoData() ? demoList('documents') : await fromTable<Document>('documents');
    return customerId ? rows.filter((d) => d.customer_id === customerId) : rows;
  },

  createDocument: async (input: Omit<Document, 'id' | 'created_at'>): Promise<Document> => {
    const row: Document = { id: uid('d'), created_at: new Date().toISOString(), ...input };
    if (usingDemoData()) {
      demoInsert('documents', row);
      return row;
    }
    return insertRow('documents', row);
  },

  messages: async (customerId?: string): Promise<Message[]> => {
    const rows = usingDemoData() ? demoList('messages') : await fromTable<Message>('messages');
    return customerId ? rows.filter((m) => m.customer_id === customerId) : rows;
  },

  createMessage: async (input: Omit<Message, 'id' | 'created_at' | 'is_read'> & Partial<Pick<Message, 'is_read'>>): Promise<Message> => {
    const row: Message = {
      id: uid('m'),
      created_at: new Date().toISOString(),
      is_read: input.is_read ?? input.direction === 'outbound',
      ...input,
    };
    if (usingDemoData()) {
      demoInsert('messages', row);
      if (row.direction === 'inbound') pushActivity(`New message from ${customerName(row.customer_id)}`, 'message');
      return row;
    }
    return insertRow('messages', row);
  },

  markMessageRead: async (id: string): Promise<void> => {
    if (usingDemoData()) {
      demoUpdate('messages', id, { is_read: true });
      return;
    }
    await updateRow('messages', id, { is_read: true });
  },

  inventory: async (): Promise<InventoryItem[]> =>
    usingDemoData() ? demoList('inventory') : fromTable<InventoryItem>('inventory_items'),

  createInventoryItem: async (input: Omit<InventoryItem, 'id'>): Promise<InventoryItem> => {
    const row: InventoryItem = { id: uid('i'), ...input };
    if (usingDemoData()) {
      demoInsert('inventory', row);
      pushActivity(`Added inventory item ${row.name}`, 'inventory');
      return row;
    }
    return insertRow('inventory_items', row);
  },

  updateInventoryItem: async (id: string, patch: Partial<InventoryItem>): Promise<void> => {
    if (usingDemoData()) {
      demoUpdate('inventory', id, patch);
      const item = demoList('inventory').find((i) => i.id === id);
      if (item && item.stock <= item.low_threshold) {
        pushActivity(`Low stock alert: ${item.name} (${item.stock} remaining)`, 'inventory');
      }
      return;
    }
    await updateRow('inventory_items', id, patch);
  },

  deleteInventoryItem: async (id: string): Promise<void> => {
    if (usingDemoData()) {
      demoRemove('inventory', id);
      return;
    }
    await deleteRow('inventory_items', id);
  },

  suppliers: async (): Promise<Supplier[]> =>
    usingDemoData() ? demoList('suppliers') : fromTable<Supplier>('suppliers'),

  createSupplier: async (input: Omit<Supplier, 'id' | 'notes'> & Partial<Pick<Supplier, 'notes'>>): Promise<Supplier> => {
    const row: Supplier = { id: uid('sup'), notes: input.notes ?? '', ...input };
    if (usingDemoData()) {
      demoInsert('suppliers', row);
      return row;
    }
    return insertRow('suppliers', row);
  },

  transactions: async (): Promise<Transaction[]> =>
    usingDemoData() ? demoList('transactions') : fromTable<Transaction>('transactions'),

  createTransaction: async (input: Omit<Transaction, 'id' | 'occurred_at' | 'memo'> & Partial<Pick<Transaction, 'occurred_at' | 'memo'>>): Promise<Transaction> => {
    const row: Transaction = {
      id: uid('t'),
      occurred_at: input.occurred_at ?? new Date().toISOString(),
      memo: input.memo ?? '',
      ...input,
    };
    if (usingDemoData()) {
      demoInsert('transactions', row);
      pushActivity(`${row.kind} ${row.amount < 0 ? '-' : ''}$${Math.abs(row.amount).toFixed(0)} — ${row.memo || row.kind}`, 'payment');
      return row;
    }
    return insertRow('transactions', row);
  },

  giftCards: async (): Promise<GiftCard[]> =>
    usingDemoData() ? demoList('giftCards') : fromTable<GiftCard>('gift_cards'),

  createGiftCard: async (input: Omit<GiftCard, 'id' | 'created_at' | 'balance'> & Partial<Pick<GiftCard, 'balance'>>): Promise<GiftCard> => {
    const row: GiftCard = {
      id: uid('g'),
      created_at: new Date().toISOString(),
      balance: input.balance ?? input.initial_amount,
      ...input,
    };
    if (usingDemoData()) {
      demoInsert('giftCards', row);
      return row;
    }
    return insertRow('gift_cards', row);
  },

  updateGiftCard: async (id: string, patch: Partial<GiftCard>): Promise<void> => {
    if (usingDemoData()) {
      demoUpdate('giftCards', id, patch);
      return;
    }
    await updateRow('gift_cards', id, patch);
  },

  campaigns: async (): Promise<Campaign[]> =>
    usingDemoData() ? demoList('campaigns') : fromTable<Campaign>('campaigns'),

  createCampaign: async (input: Omit<Campaign, 'id' | 'created_at' | 'stats'> & Partial<Pick<Campaign, 'stats'>>): Promise<Campaign> => {
    const row: Campaign = {
      id: uid('cp'),
      created_at: new Date().toISOString(),
      stats: input.stats ?? {},
      ...input,
    };
    if (usingDemoData()) {
      demoInsert('campaigns', row);
      pushActivity(`Created campaign: ${row.name}`, 'marketing');
      return row;
    }
    return insertRow('campaigns', row);
  },

  updateCampaign: async (id: string, patch: Partial<Campaign>): Promise<void> => {
    if (usingDemoData()) {
      demoUpdate('campaigns', id, patch);
      return;
    }
    await updateRow('campaigns', id, patch);
  },

  deleteCampaign: async (id: string): Promise<void> => {
    if (usingDemoData()) {
      demoRemove('campaigns', id);
      return;
    }
    await deleteRow('campaigns', id);
  },

  siteContent: async (): Promise<SiteContent[]> =>
    usingDemoData() ? demoList('siteContent') : fromTable<SiteContent>('site_content'),

  updateSiteContent: async (section: string, content: Record<string, unknown>): Promise<SiteContent> => {
    const updated_at = new Date().toISOString();
    if (usingDemoData()) {
      const existing = demoList('siteContent').find((s) => s.section === section);
      if (existing) {
        demoUpdate('siteContent', existing.id, { content, updated_at });
        pushActivity(`Updated website content: ${section}`, 'content');
        return { ...existing, content, updated_at };
      }
      const row: SiteContent = { id: uid('sc'), section, content, updated_at };
      demoInsert('siteContent', row);
      return row;
    }
    const { data: existing } = await supabase!.from('site_content').select('*').eq('section', section).maybeSingle();
    if (existing) {
      await supabase!.from('site_content').update({ content, updated_at }).eq('id', existing.id);
      return { ...(existing as SiteContent), content, updated_at };
    }
    return insertRow('site_content', { id: uid('sc'), section, content, updated_at });
  },

  vacations: async (): Promise<VacationRequest[]> =>
    usingDemoData() ? demoList('vacations') : fromTable<VacationRequest>('vacation_requests'),

  createVacation: async (input: Omit<VacationRequest, 'id' | 'created_at' | 'status'> & Partial<Pick<VacationRequest, 'status'>>): Promise<VacationRequest> => {
    const row: VacationRequest = {
      id: uid('v'),
      created_at: new Date().toISOString(),
      status: input.status ?? 'pending',
      ...input,
    };
    if (usingDemoData()) {
      demoInsert('vacations', row);
      return row;
    }
    return insertRow('vacation_requests', row);
  },

  updateVacation: async (id: string, patch: Partial<VacationRequest>): Promise<void> => {
    if (usingDemoData()) {
      demoUpdate('vacations', id, patch);
      pushActivity(`Vacation request ${patch.status ?? 'updated'}`, 'staff');
      return;
    }
    await updateRow('vacation_requests', id, patch);
  },

  analytics: async (): Promise<AnalyticsSnapshot> => {
    if (!usingDemoData()) return getStore().analytics;
    const s = getStore();
    const completed = s.appointments.filter((a) => a.status === 'completed');
    const cancelled = s.appointments.filter((a) => a.status === 'cancelled' || a.status === 'no_show');
    const total = s.appointments.length || 1;
    const payments = s.transactions.filter((t) => t.kind === 'payment');
    const avgTicket = payments.length
      ? payments.reduce((sum, t) => sum + t.amount, 0) / payments.length
      : s.analytics.averageTicket;

    const artistMap = new Map<string, { name: string; revenue: number; sessions: number }>();
    for (const a of completed) {
      if (!a.staff_id) continue;
      const name = staffName(a.staff_id);
      const cur = artistMap.get(a.staff_id) ?? { name, revenue: 0, sessions: 0 };
      cur.revenue += a.price ?? 0;
      cur.sessions += 1;
      artistMap.set(a.staff_id, cur);
    }

    return {
      ...s.analytics,
      averageTicket: Math.round(avgTicket),
      cancellationRate: Number(((cancelled.length / total) * 100).toFixed(1)),
      topArtists: [...artistMap.values()]
        .filter((x) => s.staff.find((st) => st.name === x.name)?.role === 'artist')
        .sort((a, b) => b.revenue - a.revenue)
        .slice(0, 6),
      topPiercers: [...artistMap.values()]
        .filter((x) => s.staff.find((st) => st.name === x.name)?.role === 'piercer')
        .sort((a, b) => b.revenue - a.revenue)
        .slice(0, 6),
    };
  },

  lifetimeSpend: async (customerId: string): Promise<number> => {
    const records = await api.serviceRecords(customerId);
    const txs = (await api.transactions()).filter((t) => t.customer_id === customerId && t.kind === 'payment');
    return records.reduce((s, r) => s + r.price, 0) + txs.reduce((s, t) => s + t.amount, 0);
  },

  search: async (query: string) => {
    const q = query.trim().toLowerCase();
    if (!q) return { customers: [] as Customer[], appointments: [] as Appointment[] };
    const customers = (await api.customers()).filter(
      (c) => c.name.toLowerCase().includes(q) || c.email?.toLowerCase().includes(q) || c.phone?.includes(q),
    );
    const appointments = (await api.appointments()).filter(
      (a) => a.service.toLowerCase().includes(q) || a.notes.toLowerCase().includes(q),
    );
    return { customers: customers.slice(0, 8), appointments: appointments.slice(0, 8) };
  },
};
