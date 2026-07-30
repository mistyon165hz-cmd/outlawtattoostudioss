/** Portal modules, granular access (view / edit / add), and role helpers. */

export const PORTAL_MODULES = [
  { key: 'dashboard', label: 'Dashboard' },
  { key: 'appointments', label: 'Appointments' },
  { key: 'consultations', label: 'Consultations' },
  { key: 'customers', label: 'Clients' },
  { key: 'messages', label: 'Messages' },
  { key: 'waivers', label: 'Waivers & Forms' },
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

export type ModuleAccess = {
  view: boolean;
  edit: boolean;
  add: boolean;
};

export type PermissionMap = Record<PortalModuleKey, ModuleAccess>;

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

export function emptyAccess(on = false): ModuleAccess {
  return { view: on, edit: on, add: on };
}

export function accessFull(): ModuleAccess {
  return emptyAccess(true);
}

export function accessViewOnly(): ModuleAccess {
  return { view: true, edit: false, add: false };
}

export function emptyPermissions(value = false): PermissionMap {
  return Object.fromEntries(PORTAL_MODULES.map((m) => [m.key, emptyAccess(value)])) as PermissionMap;
}

/** Normalize legacy boolean or partial objects into ModuleAccess. */
export function normalizeAccess(raw: unknown): ModuleAccess {
  if (raw === true || raw === 1 || raw === 'true') return accessFull();
  if (raw === false || raw == null || raw === 0 || raw === 'false') return emptyAccess(false);
  if (typeof raw === 'object') {
    const o = raw as Record<string, unknown>;
    const edit = Boolean(o.edit ?? o.write ?? o.canEdit ?? o.update);
    const add = Boolean(o.add ?? o.create ?? o.canAdd);
    let view = Boolean(o.view ?? o.read ?? o.canView ?? o.see);
    if (edit || add) view = true;
    return { view, edit, add };
  }
  return emptyAccess(false);
}

export function normalizePermissions(raw?: Partial<PermissionMap> | Record<string, unknown> | null): PermissionMap {
  const base = emptyPermissions(false);
  if (!raw) return base;
  for (const m of PORTAL_MODULES) {
    if (m.key in raw) base[m.key] = normalizeAccess(raw[m.key]);
  }
  // Legacy keys
  if ('staff' in raw && !('users' in raw && normalizeAccess(raw.users).view)) {
    base.users = orAccess(base.users, normalizeAccess(raw.staff));
  }
  if ('clients' in raw && !normalizeAccess(raw.customers).view) {
    base.customers = orAccess(base.customers, normalizeAccess(raw.clients));
  }
  return base;
}

export function orAccess(a: ModuleAccess, b: ModuleAccess): ModuleAccess {
  return {
    view: a.view || b.view,
    edit: a.edit || b.edit,
    add: a.add || b.add,
  };
}

export function setModuleAccess(
  map: PermissionMap,
  key: PortalModuleKey,
  next: Partial<ModuleAccess>,
): PermissionMap {
  const cur = map[key] ?? emptyAccess(false);
  let view = next.view ?? cur.view;
  let edit = next.edit ?? cur.edit;
  let add = next.add ?? cur.add;
  if (edit || add) view = true;
  if (!view) {
    edit = false;
    add = false;
  }
  return { ...map, [key]: { view, edit, add } };
}

export function moduleHasAccess(a: ModuleAccess | boolean | undefined | null): boolean {
  if (typeof a === 'boolean') return a;
  if (!a) return false;
  return Boolean(a.view || a.edit || a.add);
}

export function countAccess(map: PermissionMap): { view: number; edit: number; add: number } {
  let view = 0;
  let edit = 0;
  let add = 0;
  for (const m of PORTAL_MODULES) {
    const a = map[m.key];
    if (a?.view) view += 1;
    if (a?.edit) edit += 1;
    if (a?.add) add += 1;
  }
  return { view, edit, add };
}

function pick(keys: PortalModuleKey[], level: ModuleAccess): PermissionMap {
  const map = emptyPermissions(false);
  for (const k of keys) map[k] = { ...level };
  return map;
}

function mergePermissionMaps(...maps: PermissionMap[]): PermissionMap {
  const out = emptyPermissions(false);
  for (const map of maps) {
    for (const m of PORTAL_MODULES) {
      out[m.key] = orAccess(out[m.key], map[m.key] ?? emptyAccess(false));
    }
  }
  return out;
}

/** Built-in roles seeded into the DB / demo store. */
export const SYSTEM_ROLE_SEED: Omit<PortalRoleDef, 'id' | 'created_at'>[] = [
  {
    slug: 'founder',
    label: 'Founder',
    description: 'Full shop ownership — every module with view, edit, and add.',
    color: '#e63946',
    permissions: emptyPermissions(true),
    is_system: true,
    sort_order: 10,
  },
  {
    slug: 'artist',
    label: 'Artist',
    description: 'Schedule, clients, consultations, messages. Customize view / edit / add per person.',
    color: '#3b82f6',
    permissions: mergePermissionMaps(
      pick(
        ['dashboard', 'appointments', 'consultations', 'customers', 'messages', 'waivers', 'analytics'],
        accessFull(),
      ),
      pick(['aftercare', 'reviews'], accessViewOnly()),
    ),
    is_system: true,
    sort_order: 20,
  },
  {
    slug: 'piercer',
    label: 'Piercer',
    description: 'Appointments, clients, inventory, aftercare. Customize view / edit / add per person.',
    color: '#a855f7',
    permissions: mergePermissionMaps(
      pick(
        ['dashboard', 'appointments', 'consultations', 'customers', 'messages', 'waivers', 'inventory', 'aftercare', 'analytics'],
        accessFull(),
      ),
    ),
    is_system: true,
    sort_order: 30,
  },
  {
    slug: 'client',
    label: 'Client',
    description: 'View-only self-service: dashboard, appointments, aftercare. No edit or add by default.',
    color: '#94a3b8',
    permissions: pick(['dashboard', 'appointments', 'aftercare'], accessViewOnly()),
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
  if (r === 'admin' || r === 'owner') return 'founder';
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
  return seed ? normalizePermissions(seed.permissions) : emptyPermissions(false);
}

export function permissionsForRoles(roles: PortalUserRole[], catalog?: PortalRoleDef[]): PermissionMap {
  const list = normalizePortalRoles(roles);
  const maps = list.map((role) => permissionsForRole(role, catalog));
  return maps.length ? mergePermissionMaps(...maps) : emptyPermissions(false);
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
