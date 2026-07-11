import { isDemoMode, supabase } from './supabase';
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
  demoMetrics,
  demoRevenueChart,
  demoServiceRecords,
  demoSiteContent,
  demoStaff,
  demoSuppliers,
  demoTransactions,
  demoVacations,
} from './demo-data';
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
  if (isDemoMode) return [];
  const { data, error } = await supabase!.from(table).select('*');
  if (error) throw error;
  return (data ?? []) as T[];
}

export const api = {
  metrics: async (): Promise<DashboardMetrics> => {
    if (isDemoMode) return demoMetrics;
    return demoMetrics;
  },

  revenueChart: async (): Promise<RevenuePoint[]> => {
    if (isDemoMode) return demoRevenueChart;
    return demoRevenueChart;
  },

  activity: async () => (isDemoMode ? demoActivity : demoActivity),

  staff: async (): Promise<Staff[]> =>
    isDemoMode ? demoStaff : fromTable<Staff>('staff'),

  customers: async (): Promise<Customer[]> =>
    isDemoMode ? demoCustomers : fromTable<Customer>('customers'),

  customer: async (id: string): Promise<Customer | null> => {
    if (isDemoMode) return demoCustomers.find((c) => c.id === id) ?? null;
    const { data } = await supabase!.from('customers').select('*').eq('id', id).single();
    return data as Customer | null;
  },

  appointments: async (): Promise<Appointment[]> =>
    isDemoMode ? demoAppointments : fromTable<Appointment>('appointments'),

  serviceRecords: async (customerId?: string): Promise<ServiceRecord[]> => {
    const rows = isDemoMode ? demoServiceRecords : await fromTable<ServiceRecord>('service_records');
    return customerId ? rows.filter((r) => r.customer_id === customerId) : rows;
  },

  documents: async (customerId?: string): Promise<Document[]> => {
    const rows = isDemoMode ? demoDocuments : await fromTable<Document>('documents');
    return customerId ? rows.filter((d) => d.customer_id === customerId) : rows;
  },

  messages: async (customerId?: string): Promise<Message[]> => {
    const rows = isDemoMode ? demoMessages : await fromTable<Message>('messages');
    return customerId ? rows.filter((m) => m.customer_id === customerId) : rows;
  },

  inventory: async (): Promise<InventoryItem[]> =>
    isDemoMode ? demoInventory : fromTable<InventoryItem>('inventory_items'),

  suppliers: async (): Promise<Supplier[]> =>
    isDemoMode ? demoSuppliers : fromTable<Supplier>('suppliers'),

  transactions: async (): Promise<Transaction[]> =>
    isDemoMode ? demoTransactions : fromTable<Transaction>('transactions'),

  giftCards: async (): Promise<GiftCard[]> =>
    isDemoMode ? demoGiftCards : fromTable<GiftCard>('gift_cards'),

  campaigns: async (): Promise<Campaign[]> =>
    isDemoMode ? demoCampaigns : fromTable<Campaign>('campaigns'),

  siteContent: async (): Promise<SiteContent[]> =>
    isDemoMode ? demoSiteContent : fromTable<SiteContent>('site_content'),

  vacations: async (): Promise<VacationRequest[]> =>
    isDemoMode ? demoVacations : fromTable<VacationRequest>('vacation_requests'),

  analytics: async (): Promise<AnalyticsSnapshot> =>
    isDemoMode ? demoAnalytics : demoAnalytics,

  updateAppointment: async (id: string, patch: Partial<Appointment>): Promise<void> => {
    if (isDemoMode) {
      const idx = demoAppointments.findIndex((a) => a.id === id);
      if (idx >= 0) Object.assign(demoAppointments[idx], patch);
      return;
    }
    await supabase!.from('appointments').update(patch).eq('id', id);
  },
};
