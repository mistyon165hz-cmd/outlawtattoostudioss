import { buildAnalyticsSnapshot, emptyAnalytics } from './analytics';
import { CATALOG_ITEMS, CATALOG_SUPPLIERS } from './inventory-catalog';
import { nextId } from './ids';
import {
  colorForRole,
  colorForRoles,
  normalizePermissions,
  normalizePortalRole,
  normalizePortalRoles,
  permissionsForRole,
  permissionsForRoles,
  primaryRole,
  slugifyRole,
  SYSTEM_ROLE_SEED,
  userHasRole,
  type PortalRoleDef,
} from './permissions';
import { defaultContentForSection, mergeSiteContentRows } from './site-defaults';
import { getCustomerName as resolveCustomerName, getStaffName as resolveStaffName, hydrateNameCaches } from './names';
import { supabase, usingDemoData } from './supabase';
import {
  computeLivePresence,
  computeMetrics,
  demoInsert,
  demoList,
  demoRemove,
  demoUpdate,
  getStore,
  pushActivity,
} from './store';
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
  LivePresence,
  Message,
  PortalUser,
  PresencePerson,
  PresenceStatus,
  RevenuePoint,
  ServiceRecord,
  ShopNotification,
  SiteContent,
  Staff,
  StockAdjustment,
  Supplier,
  Transaction,
  UserPresence,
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
  if (error) throw new Error(error.message || 'Insert failed');
  return data as T;
}

async function updateRow<T>(table: string, id: string, patch: Partial<T>): Promise<void> {
  const { error } = await supabase!.from(table).update(patch as never).eq('id', id);
  if (error) throw new Error(error.message || 'Update failed');
}

async function deleteRow(table: string, id: string): Promise<void> {
  const { error } = await supabase!.from(table).delete().eq('id', id);
  if (error) throw new Error(error.message || 'Delete failed');
}

function customerName(id?: string) {
  return resolveCustomerName(id);
}

function staffName(id?: string) {
  return resolveStaffName(id);
}

const LOCAL_USERS_MIGRATED = 'outlaw-os-portal-users-migrated-v1';

async function migrateLocalPortalUsers(existing: PortalUser[]): Promise<PortalUser[]> {
  try {
    if (localStorage.getItem(LOCAL_USERS_MIGRATED) === '1') return existing;
    const raw = localStorage.getItem('outlaw-os-demo-store-v2');
    if (!raw) {
      localStorage.setItem(LOCAL_USERS_MIGRATED, '1');
      return existing;
    }
    const parsed = JSON.parse(raw) as { portalUsers?: PortalUser[] };
    const local = parsed.portalUsers ?? [];
    if (!local.length) {
      localStorage.setItem(LOCAL_USERS_MIGRATED, '1');
      return existing;
    }
    const emails = new Set(existing.map((u) => u.email.toLowerCase()));
    let next = [...existing];
    for (const u of local) {
      const email = (u.email || '').toLowerCase();
      if (!email || emails.has(email)) continue;
      const role = normalizePortalRole(u.role);
      try {
        const roles = normalizePortalRoles(u.roles?.length ? u.roles : role);
        const row = {
          name: u.name,
          email,
          phone: u.phone,
          role: primaryRole(roles),
          roles,
          color: u.color || colorForRoles(roles),
          is_active: u.is_active !== false,
          permissions: u.permissions?.dashboard !== undefined ? u.permissions : permissionsForRoles(roles),
          staff_id: u.staff_id,
          customer_id: u.customer_id,
          notes: u.notes ?? '',
          id: nextId('pu'),
          created_at: u.created_at || new Date().toISOString(),
        };
        const inserted = await insertRow<PortalUser>('portal_users', row);
        next = [inserted, ...next];
        emails.add(email);
      } catch {
        /* skip bad rows */
      }
    }
    localStorage.setItem(LOCAL_USERS_MIGRATED, '1');
    return next;
  } catch {
    return existing;
  }
}

type AuthDirectoryRow = {
  id: string;
  email: string;
  full_name: string;
  profile_role: string;
  created_at: string;
};

/** Create or reset a Supabase Auth login via the server API (service role). */
async function ensurePortalAuthLogin(input: {
  email: string;
  password: string;
  name?: string;
  portal_user_id?: string;
}): Promise<{ auth_user_id: string; created: boolean; message: string }> {
  if (usingDemoData()) {
    return {
      auth_user_id: `demo-auth-${input.email}`,
      created: true,
      message: 'Demo mode — login is simulated only.',
    };
  }
  if (!supabase) throw new Error('Supabase is not configured');

  const { data: sessionData } = await supabase.auth.getSession();
  const token = sessionData.session?.access_token;
  if (!token) throw new Error('Sign in again to create portal logins');

  const res = await fetch('/api/portal-auth', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify({
      email: input.email.trim().toLowerCase(),
      password: input.password,
      name: input.name || '',
      portal_user_id: input.portal_user_id || '',
    }),
  });

  const payload = (await res.json().catch(() => ({}))) as {
    error?: string;
    auth_user_id?: string;
    created?: boolean;
    message?: string;
  };

  if (!res.ok || !payload.auth_user_id) {
    throw new Error(payload.error || `Login setup failed (${res.status})`);
  }

  return {
    auth_user_id: payload.auth_user_id,
    created: Boolean(payload.created),
    message: payload.message || 'Portal login ready',
  };
}

/** Pull Supabase Auth users into portal_users so Users & Roles stays in sync. */
async function syncAuthUsersIntoPortal(existing: PortalUser[]): Promise<PortalUser[]> {
  if (!supabase) return existing;
  const { data, error } = await supabase.rpc('list_auth_directory');
  if (error || !data) {
    console.warn('[Outlaw OS] Auth directory sync skipped:', error?.message);
    return existing;
  }

  const rows = data as AuthDirectoryRow[];
  let next = [...existing];
  const byAuth = new Set(next.map((u) => u.auth_user_id).filter(Boolean) as string[]);
  const byEmail = new Map(next.map((u) => [u.email.toLowerCase(), u]));

  for (const auth of rows) {
    const email = (auth.email || '').toLowerCase();
    if (!email) continue;

    const matched = byEmail.get(email);
    if (matched) {
      if (!matched.auth_user_id) {
        try {
          await updateRow<PortalUser>('portal_users', matched.id, { auth_user_id: auth.id });
          matched.auth_user_id = auth.id;
          byAuth.add(auth.id);
        } catch {
          /* ignore link failures */
        }
      }
      continue;
    }
    if (byAuth.has(auth.id)) continue;

    const role = auth.profile_role === 'founder' ? 'founder' : 'artist';
    try {
      const roles = normalizePortalRoles([role]);
      const row: PortalUser = {
        id: nextId('pu'),
        created_at: auth.created_at || new Date().toISOString(),
        name: (auth.full_name || '').trim() || email.split('@')[0] || 'User',
        email,
        role: primaryRole(roles),
        roles,
        color: colorForRoles(roles),
        is_active: true,
        permissions: permissionsForRoles(roles),
        auth_user_id: auth.id,
        notes: 'Synced from Supabase Auth',
      };
      const inserted = await insertRow<PortalUser>('portal_users', row);
      next = [inserted, ...next];
      byAuth.add(auth.id);
      byEmail.set(email, inserted);
    } catch (e) {
      console.warn('[Outlaw OS] Could not sync auth user', email, e);
    }
  }

  return next;
}

async function logShopActivity(message: string, type = 'general') {
  if (usingDemoData()) {
    pushActivity(message, type);
    return;
  }
  if (!supabase) return;
  const { data: session } = await supabase.auth.getSession();
  await supabase.from('shop_activity').insert({
    type,
    message,
    actor_id: session.session?.user?.id ?? null,
    occurred_at: new Date().toISOString(),
  });
}

function buildPresenceSummary(people: PresencePerson[]): LivePresence {
  const founders = people.filter((p) => userHasRole(p, 'founder'));
  const artists = people.filter((p) => userHasRole(p, 'artist'));
  const piercers = people.filter((p) => userHasRole(p, 'piercer'));
  const clients = people.filter((p) => userHasRole(p, 'client'));
  const onlineFounder = founders.find((p) => p.is_online) ?? founders[0];

  return {
    founder: {
      online: !!onlineFounder?.is_online,
      name: onlineFounder?.name ?? 'Founder',
      status: onlineFounder?.status,
    },
    artists: {
      online: artists.filter((p) => p.is_online).length,
      total: artists.length,
      activeNames: artists.filter((p) => p.is_online).map((p) => p.name),
    },
    piercers: {
      online: piercers.filter((p) => p.is_online).length,
      total: piercers.length,
      activeNames: piercers.filter((p) => p.is_online).map((p) => p.name),
    },
    clients: {
      inShop: clients.filter((p) => p.is_online).length,
      online: clients.filter((p) => p.is_online).length,
      total: clients.length,
    },
    people,
    updatedAt: new Date().toISOString(),
  };
}

function normalizePortalUserRow(u: PortalUser, catalog?: PortalRoleDef[]): PortalUser {
  const roles = normalizePortalRoles(
    (u as PortalUser & { roles?: string[] }).roles?.length
      ? (u as PortalUser).roles
      : u.role,
  );
  const role = primaryRole(roles);
  return {
    ...u,
    roles,
    role,
    permissions:
      u.permissions && Object.keys(u.permissions).length
        ? normalizePermissions(u.permissions)
        : permissionsForRoles(roles, catalog),
    color: u.color || colorForRoles(roles, catalog),
  };
}

function portalUserWritePayload(
  input: Partial<PortalUser> & { name?: string; email?: string },
  catalog?: PortalRoleDef[],
) {
  const roles = normalizePortalRoles(
    input.roles?.length ? input.roles : input.role,
    'artist',
  );
  const role = primaryRole(roles);
  return {
    ...input,
    roles,
    role,
    color: input.color || colorForRoles(roles, catalog),
    permissions:
      input.permissions && Object.keys(input.permissions).length
        ? normalizePermissions(input.permissions)
        : permissionsForRoles(roles, catalog),
  };
}

/** Ensure a Client-role portal user has a matching CRM client profile. */
async function ensureCustomerForClientPortalUser(
  user: Pick<PortalUser, 'id' | 'name' | 'email' | 'phone' | 'role' | 'roles' | 'customer_id'>,
): Promise<string | undefined> {
  if (!userHasRole(user, 'client')) return user.customer_id;

  const email = String(user.email || '').trim().toLowerCase();
  if (!email) return user.customer_id;

  if (user.customer_id) {
    if (usingDemoData()) {
      if (demoList('customers').some((c) => c.id === user.customer_id)) return user.customer_id;
    } else {
      const { data } = await supabase!
        .from('customers')
        .select('id')
        .eq('id', user.customer_id)
        .maybeSingle();
      if (data) return user.customer_id;
    }
  }

  const all = usingDemoData() ? demoList('customers') : await fromTable<Customer>('customers');
  const byEmail = all.find((c) => c.email?.toLowerCase() === email);

  let customerId = byEmail?.id;
  if (!customerId) {
    const row: Customer = {
      id: nextId('c'),
      created_at: new Date().toISOString(),
      name: user.name,
      email,
      phone: user.phone,
      loyalty_points: 0,
      internal_notes: 'Linked from portal client login',
    };
    if (usingDemoData()) {
      demoInsert('customers', row);
      pushActivity(`New client from portal user: ${row.name}`, 'customer');
    } else {
      await insertRow('customers', row);
    }
    customerId = row.id;
  }

  if (user.customer_id !== customerId) {
    if (usingDemoData()) demoUpdate('portalUsers', user.id, { customer_id: customerId });
    else await updateRow('portal_users', user.id, { customer_id: customerId });
  }

  return customerId;
}

async function syncClientPortalUsersIntoCustomers(): Promise<void> {
  const users = usingDemoData()
    ? demoList('portalUsers')
    : await fromTable<PortalUser>('portal_users');
  for (const u of users) {
    if (!u.is_active || !userHasRole(u, 'client')) continue;
    await ensureCustomerForClientPortalUser(u);
  }
}

async function annotateCustomersWithPortalLogins(customers: Customer[]): Promise<Customer[]> {
  let users: PortalUser[] = [];
  try {
    users = usingDemoData()
      ? demoList('portalUsers')
      : await fromTable<PortalUser>('portal_users');
  } catch {
    return customers;
  }
  const linked = new Set(
    users
      .filter((u) => userHasRole(u, 'client') && u.customer_id)
      .map((u) => u.customer_id as string),
  );
  const byEmail = new Set(
    users
      .filter((u) => userHasRole(u, 'client') && u.email)
      .map((u) => u.email.toLowerCase()),
  );
  return customers.map((c) => ({
    ...c,
    has_portal_login:
      linked.has(c.id) || (!!c.email && byEmail.has(c.email.toLowerCase())),
  }));
}

async function linkPortalClientToCustomer(customer: Customer): Promise<void> {
  const email = customer.email?.trim().toLowerCase();
  if (!email) return;
  try {
    const users = usingDemoData()
      ? demoList('portalUsers')
      : await fromTable<PortalUser>('portal_users');
    const match = users.find(
      (u) => userHasRole(u, 'client') && u.email.toLowerCase() === email && u.customer_id !== customer.id,
    );
    if (!match) return;
    if (usingDemoData()) demoUpdate('portalUsers', match.id, { customer_id: customer.id });
    else await updateRow('portal_users', match.id, { customer_id: customer.id });
  } catch {
    /* portal_users may be restricted for some roles */
  }
}

/** Ensure Artist/Piercer portal users have a staff row for scheduling + Live Activity. */
async function ensureStaffForPortalUser(
  user: Pick<PortalUser, 'id' | 'name' | 'email' | 'phone' | 'role' | 'roles' | 'staff_id' | 'color'>,
): Promise<string | undefined> {
  const isArtist = userHasRole(user, 'artist');
  const isPiercer = userHasRole(user, 'piercer');
  if (!isArtist && !isPiercer) return user.staff_id;

  if (user.staff_id) {
    const staff = usingDemoData()
      ? demoList('staff').find((s) => s.id === user.staff_id)
      : (
          await supabase!.from('staff').select('id').eq('id', user.staff_id).maybeSingle()
        ).data;
    if (staff) return user.staff_id;
  }

  const all = usingDemoData() ? demoList('staff') : await fromTable<Staff>('staff');
  const email = user.email.toLowerCase();
  const byEmail = all.find((s) => s.email?.toLowerCase() === email);
  const byName = all.find((s) => s.name.toLowerCase() === user.name.toLowerCase());
  let staffId = byEmail?.id || byName?.id;

  if (!staffId) {
    const row: Staff = {
      id: nextId('s'),
      created_at: new Date().toISOString(),
      name: user.name,
      role: isPiercer && !isArtist ? 'piercer' : 'artist',
      email: user.email,
      phone: user.phone,
      commission_pct: 50,
      is_active: true,
      availability: {},
      permissions: {},
      color: user.color,
    };
    if (usingDemoData()) {
      demoInsert('staff', row);
      pushActivity(`Added staff member ${row.name}`, 'staff');
    } else {
      // Live `staff` table has no `color` column — strip before insert
      const { color: _color, ...dbRow } = row;
      await insertRow('staff', dbRow as Staff);
    }
    staffId = row.id;
  }

  if (user.staff_id !== staffId) {
    if (usingDemoData()) demoUpdate('portalUsers', user.id, { staff_id: staffId });
    else await updateRow('portal_users', user.id, { staff_id: staffId });
  }
  return staffId;
}

function mapPortalRoleRow(row: Record<string, unknown>): PortalRoleDef {
  return {
    id: String(row.id),
    slug: normalizePortalRole(String(row.slug ?? '')),
    label: String(row.label ?? row.slug ?? 'Role'),
    description: String(row.description ?? ''),
    color: String(row.color ?? '#94a3b8'),
    permissions: normalizePermissions(row.permissions as Record<string, unknown>),
    is_system: Boolean(row.is_system),
    sort_order: Number(row.sort_order ?? 100),
    created_at: row.created_at ? String(row.created_at) : undefined,
  };
}

async function ensurePortalRolesSeeded(): Promise<PortalRoleDef[]> {
  if (usingDemoData()) {
    const list = demoList('portalRoles');
    if (!list.length) {
      for (const seed of SYSTEM_ROLE_SEED) {
        demoInsert('portalRoles', {
          ...seed,
          id: nextId('role'),
          created_at: new Date().toISOString(),
        });
      }
    }
    return demoList('portalRoles').slice().sort((a, b) => a.sort_order - b.sort_order);
  }

  let rows = await fromTable<Record<string, unknown>>('portal_roles');
  if (!rows.length) {
    for (const seed of SYSTEM_ROLE_SEED) {
      try {
        await insertRow('portal_roles', {
          id: nextId('role'),
          ...seed,
          created_at: new Date().toISOString(),
        });
      } catch {
        /* ignore race */
      }
    }
    rows = await fromTable<Record<string, unknown>>('portal_roles');
  }
  return rows.map(mapPortalRoleRow).sort((a, b) => a.sort_order - b.sort_order);
}

export const api = {
  metrics: async (): Promise<DashboardMetrics> => {
    if (usingDemoData()) return computeMetrics();

    const now = new Date();
    const startOfDay = new Date(now.getFullYear(), now.getMonth(), now.getDate()).getTime();
    const startOfWeek = startOfDay - now.getDay() * 86400000;
    const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1).getTime();
    const startOfYear = new Date(now.getFullYear(), 0, 1).getTime();

    const [transactions, appointments, messages, customers, inventory] = await Promise.all([
      fromTable<Transaction>('transactions'),
      fromTable<Appointment>('appointments'),
      fromTable<Message>('messages'),
      fromTable<Customer>('customers'),
      fromTable<InventoryItem>('inventory_items'),
    ]);

    const money = (kinds: string[], since: number) =>
      transactions
        .filter((t) => kinds.includes(t.kind) && new Date(t.occurred_at).getTime() >= since)
        .reduce((s, t) => s + t.amount, 0);
    const revenueKinds = ['payment', 'deposit', 'gift_card'];

    let staffOnline = 0;
    try {
      const presence = await api.livePresence();
      staffOnline =
        (presence.founder.online ? 1 : 0) + presence.artists.online + presence.piercers.online;
    } catch {
      staffOnline = 0;
    }

    return {
      revenueToday: Math.max(0, money(revenueKinds, startOfDay)),
      revenueWeek: Math.max(0, money(revenueKinds, startOfWeek)),
      revenueMonth: Math.max(0, money(revenueKinds, startOfMonth)),
      revenueYear: Math.max(0, money(revenueKinds, startOfYear)),
      deposits: transactions.filter((t) => t.kind === 'deposit').reduce((s, t) => s + t.amount, 0),
      outstanding: appointments
        .filter((a) => ['pending', 'confirmed', 'waitlist'].includes(a.status))
        .reduce((s, a) => s + Math.max(0, (a.price ?? 0) - a.deposit), 0),
      totalAppointments: appointments.filter((a) => a.status !== 'cancelled').length,
      walkIns: appointments.filter((a) => a.status === 'walk_in').length,
      pendingConsultations: appointments.filter((a) => a.kind === 'consultation' && a.status === 'pending').length,
      unreadMessages: messages.filter((m) => !m.is_read && m.direction === 'inbound').length,
      newCustomers: customers.filter((c) => Date.now() - new Date(c.created_at).getTime() < 30 * 86400000).length,
      inventoryAlerts: inventory.filter((i) => i.stock <= i.low_threshold).length,
      staffOnline,
    };
  },

  heartbeat: async (status?: PresenceStatus, statusMessage?: string): Promise<UserPresence> => {
    if (usingDemoData()) {
      const now = new Date().toISOString();
      return {
        user_id: 'demo-founder',
        status: status ?? 'online',
        status_message: statusMessage ?? '',
        last_seen_at: now,
        updated_at: now,
      };
    }
    const { data, error } = await supabase!.rpc('heartbeat_presence', {
      p_status: status ?? null,
      p_status_message: statusMessage ?? null,
    });
    if (error) throw error;
    return data as UserPresence;
  },

  setPresenceStatus: async (status: PresenceStatus, statusMessage?: string): Promise<UserPresence> => {
    if (usingDemoData()) {
      const now = new Date().toISOString();
      const row: UserPresence = {
        user_id: 'demo-founder',
        status,
        status_message: statusMessage ?? '',
        last_seen_at: status === 'offline' ? now : now,
        updated_at: now,
      };
      pushActivity(`You are now ${status}`, 'presence');
      return row;
    }
    return api.heartbeat(status, statusMessage);
  },

  livePresence: async (): Promise<LivePresence> => {
    if (usingDemoData()) return computeLivePresence();
    const { data, error } = await supabase!.rpc('live_presence_directory');
    if (error) throw error;
    const people: PresencePerson[] = ((data ?? []) as Array<Record<string, unknown>>).map((row) => {
      const roles = normalizePortalRoles(
        Array.isArray(row.roles) ? (row.roles as string[]) : String(row.role ?? 'client'),
      );
      return {
        portal_user_id: String(row.portal_user_id),
        auth_user_id: row.auth_user_id ? String(row.auth_user_id) : undefined,
        name: String(row.name ?? ''),
        email: String(row.email ?? ''),
        role: primaryRole(roles),
        roles,
        status: (String(row.status ?? 'offline') as PresenceStatus),
        status_message: String(row.status_message ?? ''),
        last_seen_at: row.last_seen_at ? String(row.last_seen_at) : undefined,
        is_online: Boolean(row.is_online),
      };
    });
    return buildPresenceSummary(people);
  },

  revenueChart: async (): Promise<RevenuePoint[]> => {
    const snap = await api.analytics();
    return snap.revenueByMonth;
  },

  activity: async (): Promise<ActivityItem[]> => {
    if (usingDemoData()) return getStore().activity;
    const { data, error } = await supabase!
      .from('shop_activity')
      .select('*')
      .order('occurred_at', { ascending: false })
      .limit(40);
    if (error) throw error;
    const rows = (data ?? []) as ActivityItem[];
    if (rows.length) return rows;

    // Seed feed from recent appointments / customers so the board isn't empty
    const [appointments, customers] = await Promise.all([
      fromTable<Appointment>('appointments'),
      fromTable<Customer>('customers'),
    ]);
    const seeded: ActivityItem[] = [];
    for (const a of appointments.slice(0, 8)) {
      seeded.push({
        id: `appt-${a.id}`,
        type: 'appointment',
        message: `${a.service} — ${a.status.replace('_', ' ')}`,
        occurred_at: a.created_at || a.starts_at,
      });
    }
    for (const c of customers.slice(0, 5)) {
      seeded.push({
        id: `cust-${c.id}`,
        type: 'customer',
        message: `Client on file: ${c.name}`,
        occurred_at: c.created_at,
      });
    }
    return seeded.sort((a, b) => +new Date(b.occurred_at) - +new Date(a.occurred_at)).slice(0, 20);
  },

  notifications: async (): Promise<ShopNotification[]> => {
    if (usingDemoData()) {
      const m = computeMetrics();
      const list: ShopNotification[] = [];
      if (m.unreadMessages) {
        list.push({
          id: 'demo-msg',
          title: `${m.unreadMessages} unread messages`,
          body: 'Check customer messages',
          kind: 'message',
          is_read: false,
          created_at: new Date().toISOString(),
        });
      }
      if (m.inventoryAlerts) {
        list.push({
          id: 'demo-inv',
          title: `${m.inventoryAlerts} low-stock items`,
          body: 'Review shop inventory',
          kind: 'inventory',
          is_read: false,
          created_at: new Date().toISOString(),
        });
      }
      getStore().activity.slice(0, 5).forEach((a) => {
        list.push({
          id: a.id,
          title: a.message,
          body: '',
          kind: a.type,
          is_read: false,
          created_at: a.occurred_at,
        });
      });
      return list;
    }

    const { data: session } = await supabase!.auth.getSession();
    const uid = session.session?.user?.id;
    const { data, error } = await supabase!
      .from('shop_notifications')
      .select('*')
      .or(uid ? `user_id.eq.${uid},user_id.is.null` : 'user_id.is.null')
      .order('created_at', { ascending: false })
      .limit(30);
    if (error) throw error;

    const stored = (data ?? []) as ShopNotification[];
    const metrics = await api.metrics();
    const live: ShopNotification[] = [];
    if (metrics.pendingConsultations) {
      live.push({
        id: 'live-consult',
        title: `${metrics.pendingConsultations} pending consultation${metrics.pendingConsultations === 1 ? '' : 's'}`,
        body: 'Open Appointments to review',
        kind: 'appointment',
        is_read: false,
        created_at: new Date().toISOString(),
      });
    }
    if (metrics.inventoryAlerts) {
      live.push({
        id: 'live-inv',
        title: `${metrics.inventoryAlerts} inventory alert${metrics.inventoryAlerts === 1 ? '' : 's'}`,
        body: 'Items are below threshold',
        kind: 'inventory',
        is_read: false,
        created_at: new Date().toISOString(),
      });
    }
    if (metrics.unreadMessages) {
      live.push({
        id: 'live-msg',
        title: `${metrics.unreadMessages} unread message${metrics.unreadMessages === 1 ? '' : 's'}`,
        body: 'Client inbox needs attention',
        kind: 'message',
        is_read: false,
        created_at: new Date().toISOString(),
      });
    }
    return [...live, ...stored];
  },

  markNotificationsRead: async (): Promise<void> => {
    if (usingDemoData()) return;
    const { data: session } = await supabase!.auth.getSession();
    const uid = session.session?.user?.id;
    if (!uid) return;
    await supabase!
      .from('shop_notifications')
      .update({ is_read: true })
      .eq('user_id', uid)
      .eq('is_read', false);
  },

  createNotification: async (title: string, body = '', kind = 'info'): Promise<void> => {
    if (usingDemoData()) return;
    await supabase!.from('shop_notifications').insert({
      title,
      body,
      kind,
      is_read: false,
      user_id: null,
    });
  },

  staff: async (): Promise<Staff[]> => {
    const rows = usingDemoData() ? demoList('staff') : await fromTable<Staff>('staff');
    hydrateNameCaches({ staff: rows });
    return rows;
  },

  createStaff: async (input: Omit<Staff, 'id' | 'created_at' | 'availability' | 'permissions'> & Partial<Pick<Staff, 'availability' | 'permissions'>>): Promise<Staff> => {
    const row: Staff = {
      id: nextId('s'),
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
    const { color: _color, ...dbRow } = row;
    return insertRow('staff', dbRow as Staff);
  },

  updateStaff: async (id: string, patch: Partial<Staff>): Promise<void> => {
    if (usingDemoData()) {
      demoUpdate('staff', id, patch);
      return;
    }
    const { color: _color, ...dbPatch } = patch;
    await updateRow('staff', id, dbPatch);
  },

  deleteStaff: async (id: string): Promise<void> => {
    if (usingDemoData()) {
      demoRemove('staff', id);
      return;
    }
    await deleteRow('staff', id);
  },

  customers: async (): Promise<Customer[]> => {
    try {
      await syncClientPortalUsersIntoCustomers();
    } catch {
      /* non-founders may lack portal_users write access */
    }
    const rows = usingDemoData()
      ? demoList('customers')
      : await fromTable<Customer>('customers');
    const annotated = await annotateCustomersWithPortalLogins(rows);
    hydrateNameCaches({ customers: annotated });
    return annotated;
  },

  customer: async (id: string): Promise<Customer | null> => {
    if (usingDemoData()) {
      const row = demoList('customers').find((c) => c.id === id) ?? null;
      if (!row) return null;
      return (await annotateCustomersWithPortalLogins([row]))[0] ?? row;
    }
    const { data } = await supabase!.from('customers').select('*').eq('id', id).maybeSingle();
    if (!data) return null;
    return (await annotateCustomersWithPortalLogins([data as Customer]))[0] ?? (data as Customer);
  },

  createCustomer: async (input: Omit<Customer, 'id' | 'created_at' | 'loyalty_points' | 'internal_notes'> & Partial<Pick<Customer, 'loyalty_points' | 'internal_notes'>>): Promise<Customer> => {
    const row: Customer = {
      id: nextId('c'),
      created_at: new Date().toISOString(),
      loyalty_points: input.loyalty_points ?? 0,
      internal_notes: input.internal_notes ?? '',
      ...input,
    };
    if (usingDemoData()) {
      demoInsert('customers', row);
      pushActivity(`New client: ${row.name}`, 'customer');
      await linkPortalClientToCustomer(row);
      const [annotated] = await annotateCustomersWithPortalLogins([row]);
      return annotated ?? row;
    }
    const created = await insertRow('customers', row);
    await linkPortalClientToCustomer(created);
    const [annotated] = await annotateCustomersWithPortalLogins([created]);
    return annotated ?? created;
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

  appointments: async (): Promise<Appointment[]> => {
    if (usingDemoData()) return demoList('appointments');
    const [rows, customers, staff] = await Promise.all([
      fromTable<Appointment>('appointments'),
      fromTable<Customer>('customers'),
      fromTable<Staff>('staff'),
    ]);
    hydrateNameCaches({ customers, staff });
    return rows;
  },

  createAppointment: async (input: Omit<Appointment, 'id' | 'created_at'>): Promise<Appointment> => {
    const row: Appointment = { id: nextId('a'), created_at: new Date().toISOString(), ...input };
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
    const row: ServiceRecord = { id: nextId('sr'), ...input };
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
    const row: Document = { id: nextId('d'), created_at: new Date().toISOString(), ...input };
    if (usingDemoData()) {
      demoInsert('documents', row);
      return row;
    }
    return insertRow('documents', row);
  },

  deleteDocument: async (id: string): Promise<void> => {
    if (usingDemoData()) {
      demoRemove('documents', id);
      return;
    }
    await deleteRow('documents', id);
  },

  messages: async (customerId?: string): Promise<Message[]> => {
    const rows = usingDemoData() ? demoList('messages') : await fromTable<Message>('messages');
    return customerId ? rows.filter((m) => m.customer_id === customerId) : rows;
  },

  createMessage: async (input: Omit<Message, 'id' | 'created_at' | 'is_read'> & Partial<Pick<Message, 'is_read'>>): Promise<Message> => {
    const row: Message = {
      id: nextId('m'),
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
    const row: InventoryItem = { id: nextId('i'), ...input };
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

  /** Insert missing suppliers + catalog items (skips names that already exist). */
  seedInventoryCatalog: async (): Promise<{ suppliersAdded: number; itemsAdded: number }> => {
    let suppliersAdded = 0;
    let itemsAdded = 0;

    const existingSuppliers = await api.suppliers();
    const supplierIdByKey = new Map<string, string>();
    const supplierIdByName = new Map(existingSuppliers.map((s) => [s.name.toLowerCase(), s.id]));

    for (const s of CATALOG_SUPPLIERS) {
      const existingId = supplierIdByName.get(s.name.toLowerCase());
      if (existingId) {
        supplierIdByKey.set(s.key, existingId);
        continue;
      }
      const row = await api.createSupplier({
        name: s.name,
        contact_name: s.contact_name,
        email: s.email || undefined,
        phone: s.phone || undefined,
        notes: s.notes,
      });
      supplierIdByKey.set(s.key, row.id);
      supplierIdByName.set(s.name.toLowerCase(), row.id);
      suppliersAdded += 1;
    }

    const existingItems = await api.inventory();
    const existingNames = new Set(existingItems.map((i) => i.name.toLowerCase()));

    for (const item of CATALOG_ITEMS) {
      if (existingNames.has(item.name.toLowerCase())) continue;
      const { supplier_key, ...rest } = item;
      await api.createInventoryItem({
        ...rest,
        supplier_id: supplier_key ? supplierIdByKey.get(supplier_key) : undefined,
      });
      existingNames.add(item.name.toLowerCase());
      itemsAdded += 1;
    }

    if (itemsAdded || suppliersAdded) {
      await logShopActivity(
        `Seeded shop catalog (+${itemsAdded} items, +${suppliersAdded} suppliers)`,
        'inventory',
      );
    }
    return { suppliersAdded, itemsAdded };
  },

  suppliers: async (): Promise<Supplier[]> =>
    usingDemoData() ? demoList('suppliers') : fromTable<Supplier>('suppliers'),

  createSupplier: async (input: Omit<Supplier, 'id' | 'notes'> & Partial<Pick<Supplier, 'notes'>>): Promise<Supplier> => {
    const row: Supplier = { id: nextId('sup'), notes: input.notes ?? '', ...input };
    if (usingDemoData()) {
      demoInsert('suppliers', row);
      return row;
    }
    return insertRow('suppliers', row);
  },

  updateSupplier: async (id: string, patch: Partial<Supplier>): Promise<void> => {
    if (usingDemoData()) {
      demoUpdate('suppliers', id, patch);
      return;
    }
    await updateRow('suppliers', id, patch);
  },

  deleteSupplier: async (id: string): Promise<void> => {
    if (usingDemoData()) {
      demoRemove('suppliers', id);
      return;
    }
    await deleteRow('suppliers', id);
  },

  stockAdjustments: async (): Promise<StockAdjustment[]> =>
    usingDemoData() ? demoList('stockAdjustments') : fromTable<StockAdjustment>('stock_adjustments'),

  adjustInventoryStock: async (id: string, delta: number, reason = 'Manual adjust'): Promise<void> => {
    const items = usingDemoData() ? demoList('inventory') : await fromTable<InventoryItem>('inventory_items');
    const item = items.find((i) => i.id === id);
    if (!item) throw new Error('Item not found');
    const stock = Math.max(0, item.stock + delta);
    await api.updateInventoryItem(id, { stock });
    const row: StockAdjustment = {
      id: nextId('sa'),
      item_id: id,
      item_name: item.name,
      delta,
      stock_after: stock,
      reason,
      created_at: new Date().toISOString(),
    };
    if (usingDemoData()) {
      demoInsert('stockAdjustments', row);
      return;
    }
    await insertRow('stock_adjustments', row);
  },

  portalRoles: async (): Promise<PortalRoleDef[]> => ensurePortalRolesSeeded(),

  createPortalRole: async (input: {
    label: string;
    description?: string;
    color?: string;
    permissions?: PortalRoleDef['permissions'];
    slug?: string;
  }): Promise<PortalRoleDef> => {
    const label = input.label.trim();
    if (!label) throw new Error('Role name is required');
    const existing = await ensurePortalRolesSeeded();
    let slug = normalizePortalRole(input.slug || slugifyRole(label));
    if (existing.some((r) => r.slug === slug)) {
      slug = `${slug}_${Math.floor(Math.random() * 900 + 100)}`;
    }
    const row: PortalRoleDef = {
      id: nextId('role'),
      slug,
      label,
      description: input.description?.trim() || '',
      color: input.color || '#94a3b8',
      permissions: normalizePermissions(input.permissions),
      is_system: false,
      sort_order: 100 + existing.length * 10,
      created_at: new Date().toISOString(),
    };
    if (usingDemoData()) {
      demoInsert('portalRoles', row);
      pushActivity(`Created role ${row.label}`, 'users');
      return row;
    }
    return mapPortalRoleRow((await insertRow('portal_roles', row)) as unknown as Record<string, unknown>);
  },

  updatePortalRole: async (
    id: string,
    patch: Partial<Pick<PortalRoleDef, 'label' | 'description' | 'color' | 'permissions' | 'sort_order'>>,
  ): Promise<void> => {
    const next: Record<string, unknown> = { ...patch };
    if (patch.permissions) next.permissions = normalizePermissions(patch.permissions);
    if (patch.label) next.label = patch.label.trim();
    if (usingDemoData()) {
      demoUpdate('portalRoles', id, next);
      pushActivity('Updated role', 'users');
      return;
    }
    await updateRow('portal_roles', id, next);
  },

  deletePortalRole: async (id: string): Promise<void> => {
    const roles = await ensurePortalRolesSeeded();
    const role = roles.find((r) => r.id === id);
    if (!role) throw new Error('Role not found');
    if (role.slug === 'founder') throw new Error('The Founder role cannot be deleted');

    const users = usingDemoData() ? demoList('portalUsers') : await fromTable<PortalUser>('portal_users');
    for (const u of users) {
      const current = normalizePortalRoles(u.roles?.length ? u.roles : u.role);
      if (!current.includes(role.slug)) continue;
      const nextRoles = normalizePortalRoles(
        current.filter((s) => s !== role.slug),
        role.slug === 'client' ? 'artist' : 'client',
      );
      if (usingDemoData()) {
        demoUpdate('portalUsers', u.id, { roles: nextRoles, role: primaryRole(nextRoles) });
      } else {
        await updateRow('portal_users', u.id, { roles: nextRoles, role: primaryRole(nextRoles) });
      }
    }

    if (usingDemoData()) {
      demoRemove('portalRoles', id);
      pushActivity(`Deleted role ${role.label}`, 'users');
      return;
    }
    await deleteRow('portal_roles', id);
  },

  portalUsers: async (): Promise<PortalUser[]> => {
    const catalog = await ensurePortalRolesSeeded();
    if (usingDemoData()) {
      return demoList('portalUsers').map((u) => normalizePortalUserRow(u, catalog));
    }
    const rows = await fromTable<PortalUser>('portal_users');
    const migrated = await migrateLocalPortalUsers(rows);
    const synced = await syncAuthUsersIntoPortal(migrated);
    return synced.map((u) => normalizePortalUserRow(u, catalog));
  },

  createPortalUser: async (
    input: Omit<PortalUser, 'id' | 'created_at'> & { password?: string },
  ): Promise<PortalUser> => {
    const catalog = await ensurePortalRolesSeeded();
    const { password, ...rest } = input;
    const payload = portalUserWritePayload(rest, catalog);
    const roles = normalizePortalRoles(payload.roles?.length ? payload.roles : payload.role, 'artist');
    if (!roles.length) throw new Error('Select at least one role.');
    const row: PortalUser = {
      id: nextId('pu'),
      created_at: new Date().toISOString(),
      name: String(payload.name ?? '').trim(),
      email: String(payload.email ?? '').trim().toLowerCase(),
      phone: payload.phone ? String(payload.phone) : undefined,
      role: primaryRole(roles),
      roles,
      color: String(payload.color || colorForRoles(roles, catalog)),
      is_active: payload.is_active !== false,
      permissions: normalizePermissions(payload.permissions) || permissionsForRoles(roles, catalog),
      staff_id: payload.staff_id,
      customer_id: payload.customer_id,
      notes: String(payload.notes ?? ''),
    };
    if (!row.name || !row.email) throw new Error('Name and email are required.');

    const safeRoles = (Array.isArray(roles) ? roles : [])
      .map((r) => String(r).trim().toLowerCase())
      .filter(Boolean);
    const finalRoles = safeRoles.length
      ? safeRoles
      : [String(row.role || 'artist').trim().toLowerCase() || 'artist'];
    row.role = String(row.role || finalRoles[0]).trim().toLowerCase();
    row.roles = finalRoles;

    if (usingDemoData()) {
      demoInsert('portalUsers', row);
      const customerId = await ensureCustomerForClientPortalUser(row);
      if (customerId) {
        row.customer_id = customerId;
        demoUpdate('portalUsers', row.id, { customer_id: customerId });
      }
      const staffId = await ensureStaffForPortalUser(row);
      if (staffId) {
        row.staff_id = staffId;
        demoUpdate('portalUsers', row.id, { staff_id: staffId });
      }
      pushActivity(`Added portal user ${row.name} (${row.roles.join(', ')})`, 'users');
      return row;
    }

    // Reuse existing row for the same email instead of creating a duplicate
    const { data: existingByEmail } = await supabase!
      .from('portal_users')
      .select('*')
      .ilike('email', row.email)
      .maybeSingle();
    if (existingByEmail) {
      const existing = existingByEmail as PortalUser;
      await updateRow('portal_users', existing.id, {
        name: row.name,
        phone: row.phone ?? null,
        role: row.role,
        roles: finalRoles,
        color: row.color,
        is_active: row.is_active,
        permissions: row.permissions,
        notes: row.notes,
        staff_id: row.staff_id ?? existing.staff_id ?? null,
      });
      let updated: PortalUser = {
        ...existing,
        ...row,
        id: existing.id,
        roles: finalRoles,
        role: primaryRole(finalRoles),
      };
      const linkedId = await ensureCustomerForClientPortalUser(updated);
      if (linkedId) updated = { ...updated, customer_id: linkedId };
      const staffId = await ensureStaffForPortalUser(updated);
      if (staffId) updated = { ...updated, staff_id: staffId };
      if (password?.trim()) {
        const auth = await ensurePortalAuthLogin({
          email: updated.email,
          password: password.trim(),
          name: updated.name,
          portal_user_id: updated.id,
        });
        updated = { ...updated, auth_user_id: auth.auth_user_id };
      }
      return updated;
    }

    // Only columns that exist on portal_users — avoids constraint / schema surprises
    const dbRow = {
      id: row.id,
      created_at: row.created_at,
      name: row.name,
      email: row.email,
      phone: row.phone ?? null,
      role: row.role,
      roles: finalRoles,
      color: row.color,
      is_active: row.is_active,
      permissions: row.permissions,
      staff_id: row.staff_id ?? null,
      customer_id: row.customer_id ?? null,
      notes: row.notes,
    };
    let created = await insertRow<PortalUser>('portal_users', dbRow as PortalUser);
    created = { ...created, roles: finalRoles, role: primaryRole(finalRoles) };
    const linkedId = await ensureCustomerForClientPortalUser(created);
    if (linkedId) created = { ...created, customer_id: linkedId };
    const staffId = await ensureStaffForPortalUser(created);
    if (staffId) created = { ...created, staff_id: staffId };
    if (password?.trim()) {
      const auth = await ensurePortalAuthLogin({
        email: created.email,
        password: password.trim(),
        name: created.name,
        portal_user_id: created.id,
      });
      return { ...created, auth_user_id: auth.auth_user_id };
    }
    return created;
  },

  updatePortalUser: async (
    id: string,
    patch: Partial<PortalUser> & { password?: string },
  ): Promise<void> => {
    const catalog = await ensurePortalRolesSeeded();
    const { password, ...rest } = patch;
    const next =
      rest.roles || rest.role
        ? portalUserWritePayload(rest, catalog)
        : rest;

    const roles = normalizePortalRoles(
      next.roles?.length ? next.roles : next.role,
      'artist',
    );
    if (userHasRole({ roles, role: primaryRole(roles) }, 'client')) {
      const customerId = await ensureCustomerForClientPortalUser({
        id,
        name: String(next.name || ''),
        email: String(next.email || ''),
        phone: next.phone,
        role: primaryRole(roles),
        roles,
        customer_id: next.customer_id,
      });
      if (customerId) next.customer_id = customerId;
    }

    if (userHasRole({ roles, role: primaryRole(roles) }, 'artist') || userHasRole({ roles, role: primaryRole(roles) }, 'piercer')) {
      const staffId = await ensureStaffForPortalUser({
        id,
        name: String(next.name || ''),
        email: String(next.email || ''),
        phone: next.phone,
        role: primaryRole(roles),
        roles,
        staff_id: next.staff_id,
        color: String(next.color || '#3b82f6'),
      });
      if (staffId) next.staff_id = staffId;
    }

    if (usingDemoData()) {
      demoUpdate('portalUsers', id, next);
      pushActivity(`Updated portal user`, 'users');
      return;
    }
    const dbPatch: Record<string, unknown> = {};
    const allow = [
      'name',
      'email',
      'phone',
      'role',
      'roles',
      'color',
      'is_active',
      'permissions',
      'staff_id',
      'customer_id',
      'notes',
      'auth_user_id',
      'show_on_site',
    ] as const;
    for (const key of allow) {
      if (key in next && (next as Record<string, unknown>)[key] !== undefined) {
        let val = (next as Record<string, unknown>)[key];
        if ((key === 'staff_id' || key === 'customer_id' || key === 'auth_user_id') && val === '') val = null;
        dbPatch[key] = val;
      }
    }
    if (Array.isArray(next.roles) && next.roles.length) {
      dbPatch.roles = next.roles;
      dbPatch.role = primaryRole(normalizePortalRoles(next.roles));
    }
    await updateRow('portal_users', id, dbPatch);
    if (password?.trim()) {
      const email = String(next.email || '').trim().toLowerCase();
      if (!email) throw new Error('Email is required to set a portal password');
      await ensurePortalAuthLogin({
        email,
        password: password.trim(),
        name: String(next.name || ''),
        portal_user_id: id,
      });
    }
  },

  /** Create or reset Supabase Auth login for a portal user (founder API). */
  ensurePortalAuthLogin,

  deletePortalUser: async (id: string): Promise<void> => {
    if (usingDemoData()) {
      demoRemove('portalUsers', id);
      pushActivity('Removed portal user', 'users');
      return;
    }
    await deleteRow('portal_users', id);
  },

  transactions: async (): Promise<Transaction[]> => {
    const rows = usingDemoData() ? demoList('transactions') : await fromTable<Transaction>('transactions');
    hydrateNameCaches({ transactions: rows });
    return rows;
  },

  createTransaction: async (input: Omit<Transaction, 'id' | 'occurred_at' | 'memo'> & Partial<Pick<Transaction, 'occurred_at' | 'memo'>>): Promise<Transaction> => {
    const row: Transaction = {
      id: nextId('t'),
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
      id: nextId('g'),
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
      id: nextId('cp'),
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

  siteContent: async (): Promise<SiteContent[]> => {
    const rows = usingDemoData()
      ? demoList('siteContent')
      : await fromTable<SiteContent>('site_content');
    return mergeSiteContentRows(rows) as SiteContent[];
  },

  uploadSiteImage: async (file: File, folder = 'general'): Promise<string> => {
    if (!file.type.startsWith('image/')) throw new Error('Only image files are allowed');
    if (file.size > 5 * 1024 * 1024) throw new Error('Image must be under 5MB');
    if (usingDemoData()) throw new Error('Sign in with your founder account (not Demo Mode) to upload images.');
    if (!supabase) throw new Error('Supabase is not configured');

    const { data: sessionData } = await supabase.auth.getSession();
    const token = sessionData.session?.access_token;
    if (!token) throw new Error('Sign in again to upload images');

    const dataUrl = await new Promise<string>((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => resolve(String(reader.result || ''));
      reader.onerror = () => reject(new Error('Could not read image file'));
      reader.readAsDataURL(file);
    });

    // Prefer direct Storage upload when the bucket/policies exist
    try {
      const ext = (file.name.split('.').pop() || 'jpg').toLowerCase().replace(/[^a-z0-9]/g, '') || 'jpg';
      const safe = file.name
        .toLowerCase()
        .replace(/[^a-z0-9._-]+/g, '-')
        .replace(/-+/g, '-')
        .slice(0, 60) || `image.${ext}`;
      const path = `${folder.replace(/[^a-z0-9_-]/gi, '-') || 'general'}/${Date.now()}-${safe}`;
      const { error } = await supabase.storage.from('site-media').upload(path, file, {
        contentType: file.type,
        upsert: false,
      });
      if (!error) {
        const { data } = supabase.storage.from('site-media').getPublicUrl(path);
        if (data?.publicUrl) return data.publicUrl;
      }
    } catch {
      /* fall through to API upload */
    }

    const res = await fetch('/api/site-upload', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({
        folder,
        fileName: file.name,
        contentType: file.type,
        data: dataUrl,
      }),
    });
    const payload = (await res.json().catch(() => ({}))) as { url?: string; error?: string };
    if (!res.ok || !payload.url) throw new Error(payload.error || `Upload failed (${res.status})`);
    return payload.url;
  },

  seedSiteContentDefaults: async (): Promise<void> => {
    for (const section of [
      'branding', 'homepage', 'navigation', 'about', 'specials', 'artists',
      'piercing', 'services', 'faq', 'events', 'gallery', 'seo',
    ] as const) {
      const defaults = defaultContentForSection(section);
      const rows = usingDemoData()
        ? demoList('siteContent')
        : await fromTable<SiteContent>('site_content');
      const existing = rows.find((r) => r.section === section);
      if (!existing || !existing.content || Object.keys(existing.content).length === 0) {
        await api.updateSiteContent(section, defaults);
      }
    }
  },

  updateSiteContent: async (section: string, content: Record<string, unknown>): Promise<SiteContent> => {
    const updated_at = new Date().toISOString();
    if (usingDemoData()) {
      const existing = demoList('siteContent').find((s) => s.section === section);
      if (existing) {
        demoUpdate('siteContent', existing.id, { content, updated_at });
        pushActivity(`Updated website content: ${section}`, 'content');
        return { ...existing, content, updated_at };
      }
      const row: SiteContent = { id: nextId('sc'), section, content, updated_at };
      demoInsert('siteContent', row);
      return row;
    }
    const { data: existing, error: readError } = await supabase!
      .from('site_content')
      .select('*')
      .eq('section', section)
      .maybeSingle();
    if (readError) throw new Error(readError.message || 'Could not load site content');
    if (existing) {
      const { data: updated, error } = await supabase!
        .from('site_content')
        .update({ content, updated_at })
        .eq('id', existing.id)
        .select()
        .single();
      if (error) throw new Error(error.message || `Could not save ${section}`);
      pushActivity(`Updated website content: ${section}`, 'content');
      return updated as SiteContent;
    }
    const inserted = await insertRow('site_content', { id: nextId('sc'), section, content, updated_at });
    pushActivity(`Updated website content: ${section}`, 'content');
    return inserted;
  },

  vacations: async (): Promise<VacationRequest[]> =>
    usingDemoData() ? demoList('vacations') : fromTable<VacationRequest>('vacation_requests'),

  createVacation: async (input: Omit<VacationRequest, 'id' | 'created_at' | 'status'> & Partial<Pick<VacationRequest, 'status'>>): Promise<VacationRequest> => {
    const row: VacationRequest = {
      id: nextId('v'),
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
    if (usingDemoData()) {
      const s = getStore();
      return buildAnalyticsSnapshot({
        appointments: s.appointments,
        transactions: s.transactions,
        customers: s.customers,
        staff: s.staff,
        serviceRecords: s.serviceRecords,
      });
    }
    try {
      const [appointments, transactions, staff, customers, serviceRecords] = await Promise.all([
        fromTable<Appointment>('appointments'),
        fromTable<Transaction>('transactions'),
        fromTable<Staff>('staff'),
        fromTable<Customer>('customers'),
        fromTable<ServiceRecord>('service_records').catch(() => [] as ServiceRecord[]),
      ]);
      return buildAnalyticsSnapshot({
        appointments,
        transactions,
        customers,
        staff,
        serviceRecords,
      });
    } catch (e) {
      console.warn('[Outlaw OS] Analytics failed', e);
      return emptyAnalytics();
    }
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
