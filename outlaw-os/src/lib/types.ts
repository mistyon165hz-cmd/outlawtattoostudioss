export type StaffRole = 'artist' | 'piercer' | 'front_desk';
export type AppointmentKind = 'tattoo' | 'piercing' | 'consultation';
export type AppointmentStatus = 'pending' | 'confirmed' | 'completed' | 'cancelled' | 'walk_in' | 'waitlist' | 'no_show';
export type TransactionKind = 'payment' | 'deposit' | 'refund' | 'gift_card' | 'expense' | 'payroll';
export type CampaignKind = 'email' | 'announcement' | 'promotion' | 'referral' | 'birthday' | 'flash_event' | 'loyalty' | 'review_request';
export type Department = 'tattoo' | 'piercing' | 'retail';

export type { PortalModuleKey, PortalUserRole, PermissionMap, ModuleAccess, PortalRoleDef } from './permissions';

export interface PortalUser {
  id: string;
  name: string;
  email: string;
  phone?: string;
  /** Primary role slug (kept in sync with roles priority). */
  role: import('./permissions').PortalUserRole;
  /** All assigned role slugs. */
  roles: import('./permissions').PortalUserRole[];
  color: string;
  is_active: boolean;
  permissions: import('./permissions').PermissionMap;
  staff_id?: string;
  customer_id?: string;
  auth_user_id?: string;
  notes: string;
  created_at: string;
}

export interface StockAdjustment {
  id: string;
  item_id: string;
  item_name: string;
  delta: number;
  stock_after: number;
  reason: string;
  created_at: string;
}

export interface Staff {
  id: string;
  name: string;
  role: StaffRole;
  email?: string;
  phone?: string;
  commission_pct: number;
  is_active: boolean;
  availability: Record<string, unknown>;
  permissions: Record<string, unknown>;
  color?: string;
  created_at: string;
}

export interface Customer {
  id: string;
  name: string;
  email?: string;
  phone?: string;
  birthday?: string;
  loyalty_points: number;
  internal_notes: string;
  created_at: string;
  /** True when a portal user with the Client role is linked to this profile. */
  has_portal_login?: boolean;
}

export interface Appointment {
  id: string;
  customer_id?: string;
  staff_id?: string;
  service: string;
  kind: AppointmentKind;
  starts_at: string;
  duration_min: number;
  status: AppointmentStatus;
  price?: number;
  deposit: number;
  notes: string;
  created_at: string;
}

export interface ServiceRecord {
  id: string;
  customer_id: string;
  staff_id?: string;
  kind: 'tattoo' | 'piercing';
  description: string;
  performed_on: string;
  price: number;
}

export interface Document {
  id: string;
  customer_id: string;
  kind: 'waiver' | 'medical_form' | 'consent';
  title: string;
  storage_path?: string;
  signed_on?: string;
  created_at: string;
}

export interface Message {
  id: string;
  customer_id: string;
  direction: 'inbound' | 'outbound';
  body: string;
  is_read: boolean;
  created_at: string;
}

export interface Supplier {
  id: string;
  name: string;
  contact_name?: string;
  email?: string;
  phone?: string;
  notes: string;
}

export interface InventoryItem {
  id: string;
  name: string;
  department: Department;
  category: string;
  stock: number;
  low_threshold: number;
  unit: string;
  unit_cost: number;
  supplier_id?: string;
}

export interface Transaction {
  id: string;
  kind: TransactionKind;
  amount: number;
  method?: string;
  customer_id?: string;
  staff_id?: string;
  appointment_id?: string;
  memo: string;
  occurred_at: string;
}

export interface GiftCard {
  id: string;
  code: string;
  initial_amount: number;
  balance: number;
  issued_to?: string;
  created_at: string;
}

export interface Campaign {
  id: string;
  name: string;
  kind: CampaignKind;
  status: 'draft' | 'scheduled' | 'sent' | 'active' | 'ended';
  subject?: string;
  body?: string;
  scheduled_for?: string;
  stats: Record<string, number>;
  created_at: string;
}

export interface SiteContent {
  id: string;
  section: string;
  content: Record<string, unknown>;
  updated_at: string;
}

export interface VacationRequest {
  id: string;
  staff_id: string;
  starts_on: string;
  ends_on: string;
  status: 'pending' | 'approved' | 'denied';
  reason: string;
  created_at: string;
}

export interface ActivityItem {
  id: string;
  type: string;
  message: string;
  occurred_at: string;
}

export interface DashboardMetrics {
  revenueToday: number;
  revenueWeek: number;
  revenueMonth: number;
  revenueYear: number;
  deposits: number;
  outstanding: number;
  totalAppointments: number;
  walkIns: number;
  pendingConsultations: number;
  unreadMessages: number;
  newCustomers: number;
  inventoryAlerts: number;
  staffOnline: number;
}

export interface LivePresence {
  founder: { online: boolean; name: string; status?: string };
  artists: { online: number; total: number; activeNames: string[] };
  piercers: { online: number; total: number; activeNames: string[] };
  clients: { inShop: number; online: number; total: number };
  people: PresencePerson[];
  updatedAt: string;
}

export type PresenceStatus = 'online' | 'away' | 'busy' | 'offline';

export interface UserPresence {
  user_id: string;
  status: PresenceStatus;
  status_message: string;
  last_seen_at: string;
  updated_at: string;
}

export interface PresencePerson {
  portal_user_id: string;
  auth_user_id?: string;
  name: string;
  email: string;
  role: import('./permissions').PortalUserRole;
  roles: import('./permissions').PortalUserRole[];
  status: PresenceStatus;
  status_message: string;
  last_seen_at?: string;
  is_online: boolean;
}

export interface ShopNotification {
  id: string;
  user_id?: string;
  title: string;
  body: string;
  kind: string;
  is_read: boolean;
  created_at: string;
}

export interface RevenuePoint {
  label: string;
  revenue: number;
  appointments: number;
}

export interface AnalyticsSnapshot {
  revenueByMonth: RevenuePoint[];
  customerGrowth: { month: string; new: number; returning: number }[];
  topArtists: { name: string; revenue: number; sessions: number }[];
  topPiercers: { name: string; revenue: number; sessions: number }[];
  popularTattoos: { name: string; count: number }[];
  popularPiercings: { name: string; count: number }[];
  repeatRate: number;
  cancellationRate: number;
  averageTicket: number;
  /** Completed sessions this month (falls back to all-time if none). */
  completedSessions: number;
  /** Walk-ins this month (or all-time fallback). */
  walkIns: number;
  newCustomersMonth: number;
  depositsHeld: number;
}
