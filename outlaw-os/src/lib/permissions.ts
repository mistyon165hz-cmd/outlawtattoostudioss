/** Portal modules, role helpers, and system role defaults. */

export const PORTAL_MODULES = [
  { key: 'dashboard', label: 'Dashboard' },
  { key: 'appointments', label: 'Appointments' },
  { key: 'consultations', label: 'Consultations' },
  { key: 'customers', label: 'Clients' },
  { key: 'messages', label: 'Messages' },
  { key: 'waivers', label: 'Waivers & Forms' },
  { key: 'staff', label: 'Staff' },
  { key: 'users', label: 'Users & Roles' },
  { key: 'inventory', label: 'Shop Inventory' },
  { key: 'giftcards', label: 'Gift Cards' },
  { key: 'finance', label: 'Finance' },
  { key: 'marketing', label: 'Marketing' },
  { key: 'reviews', label: 'Reviews' },
  { key: 'aftercare', label: 'Aftercare' },
  { key: 'content', label: 'Site Content' },
  { key: 'analytics', label: 'Analytics' },
  { key: 'settings', label: 'Shop Settings' },
] as const;

export type PortalModuleKey = (typeof PORTAL_MODULES)[number]['key'];

/** Role slug — system roles plus any custom roles the founder creates. */
export type PortalUserRole = string;

export type PermissionMap = Record<PortalModuleKey, boolean>;

export interface PortalRoleDef {
  id: string;
  slug: string;
  label: string;
  description: string;
  color: string;
  permissions: PermissionMap;
  is_system: boolean;
  sort_order: number;
  created_at?: string;
}

export function emptyPermissions(value = false): PermissionMap {
  return Object.fromEntries(PORTAL_MODULES.map((m) => [m.key, value])) as PermissionMap;
}

export function normalizePermissions(raw?: Partial<PermissionMap> | Record<string, unknown> | null): PermissionMap {
  const base = emptyPermissions(false);
  if (!raw) return base;
  for (const m of PORTAL_MODULES) {
    if (typeof raw[m.key] === 'boolean') base[m.key] = raw[m.key] as boolean;
  }
  return base;
}

/** Built-in roles seeded into the DB / demo store. */
export const SYSTEM_ROLE_SEED: Omit<PortalRoleDef, 'id' | 'created_at'>[] = [
  {
    slug: 'founder',
    label: 'Founder',
    description: 'Full shop ownership and every portal module.',
    color: '#e63946',
    permissions: emptyPermissions(true),
    is_system: true,
    sort_order: 10,
  },
  {
    slug: 'artist',
    label: 'Artist',
    description: 'Tattoo artists — schedule, clients, own portfolio.',
    color: '#3b82f6',
    permissions: {
      ...emptyPermissions(false),
      dashboard: true,
      appointments: true,
      consultations: true,
      customers: true,
      messages: true,
      waivers: true,
      analytics: true,
    },
    is_system: true,
    sort_order: 20,
  },
  {
    slug: 'piercer',
    label: 'Piercer',
    description: 'Piercing specialists — schedule, jewelry, aftercare.',
    color: '#a855f7',
    permissions: {
      ...emptyPermissions(false),
      dashboard: true,
      appointments: true,
      consultations: true,
      customers: true,
      messages: true,
      waivers: true,
      inventory: true,
      aftercare: true,
      analytics: true,
    },
    is_system: true,
    sort_order: 30,
  },
  {
    slug: 'client',
    label: 'Client',
    description: 'Client account — limited self-service; also appears in Clients CRM.',
    color: '#94a3b8',
    permissions: {
      ...emptyPermissions(false),
      dashboard: true,
      appointments: true,
      aftercare: true,
    },
    is_system: true,
    sort_order: 40,
  },
];

/** @deprecated use SYSTEM_ROLE_SEED — kept for older imports */
export const PORTAL_ROLES = SYSTEM_ROLE_SEED.map((r) => ({
  id: r.slug as 'founder' | 'artist' | 'piercer' | 'client',
  label: r.label,
  description: r.description,
}));

/** @deprecated use SYSTEM_ROLE_SEED */
export const ROLE_DEFAULTS = Object.fromEntries(
  SYSTEM_ROLE_SEED.map((r) => [r.slug, { color: r.color, permissions: r.permissions }]),
) as Record<string, { color: string; permissions: PermissionMap }>;

export function slugifyRole(label: string): string {
  const slug = label
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '_')
    .replace(/^_+|_+$/g, '')
    .slice(0, 40);
  return slug || 'role';
}

export function normalizePortalRole(role: string): PortalUserRole {
  const r = String(role || '').trim().toLowerCase();
  if (!r) return 'client';
  if (r === 'manager' || r === 'front_desk') return 'artist';
  return r.replace(/[^a-z0-9_]+/g, '_');
}

const SYSTEM_PRIORITY = ['founder', 'artist', 'piercer', 'client'];

export function normalizePortalRoles(
  input?: PortalUserRole | PortalUserRole[] | string | string[] | null,
  fallback: PortalUserRole = 'client',
): PortalUserRole[] {
  const raw = Array.isArray(input) ? input : input ? [input] : [];
  const set = new Set<PortalUserRole>();
  for (const r of raw) {
    const n = normalizePortalRole(String(r));
    if (n) set.add(n);
  }
  const system = SYSTEM_PRIORITY.filter((r) => set.has(r));
  const custom = [...set].filter((r) => !SYSTEM_PRIORITY.includes(r)).sort();
  const ordered = [...system, ...custom];
  return ordered.length ? ordered : [fallback];
}

export function primaryRole(roles: PortalUserRole[]): PortalUserRole {
  return normalizePortalRoles(roles)[0] ?? 'client';
}

export function userHasRole(
  user: { role?: PortalUserRole | string; roles?: PortalUserRole[] | string[] },
  role: PortalUserRole,
): boolean {
  return normalizePortalRoles(user.roles?.length ? user.roles : user.role).includes(normalizePortalRole(role));
}

function findInCatalog(catalog: PortalRoleDef[] | undefined, slug: string): PortalRoleDef | undefined {
  return catalog?.find((r) => r.slug === slug);
}

export function permissionsForRole(role: PortalUserRole, catalog?: PortalRoleDef[]): PermissionMap {
  const slug = normalizePortalRole(role);
  const fromCat = findInCatalog(catalog, slug);
  if (fromCat) return normalizePermissions(fromCat.permissions);
  const seed = SYSTEM_ROLE_SEED.find((r) => r.slug === slug);
  return seed ? { ...seed.permissions } : emptyPermissions(false);
}

export function permissionsForRoles(roles: PortalUserRole[], catalog?: PortalRoleDef[]): PermissionMap {
  const list = normalizePortalRoles(roles);
  const merged = emptyPermissions(false);
  for (const role of list) {
    const perms = permissionsForRole(role, catalog);
    for (const key of PORTAL_MODULES) {
      if (perms[key.key]) merged[key.key] = true;
    }
  }
  return merged;
}

export function colorForRole(role: PortalUserRole, catalog?: PortalRoleDef[]): string {
  const slug = normalizePortalRole(role);
  const fromCat = findInCatalog(catalog, slug);
  if (fromCat?.color) return fromCat.color;
  const seed = SYSTEM_ROLE_SEED.find((r) => r.slug === slug);
  return seed?.color ?? '#94a3b8';
}

export function colorForRoles(roles: PortalUserRole[], catalog?: PortalRoleDef[]): string {
  return colorForRole(primaryRole(roles), catalog);
}

export function labelForRole(role: PortalUserRole, catalog?: PortalRoleDef[]): string {
  const slug = normalizePortalRole(role);
  const fromCat = findInCatalog(catalog, slug);
  if (fromCat?.label) return fromCat.label;
  const seed = SYSTEM_ROLE_SEED.find((r) => r.slug === slug);
  return seed?.label ?? slug.replace(/_/g, ' ');
}
