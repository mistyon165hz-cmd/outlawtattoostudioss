/** Map portal modules to routes and role-based portal branding. */

import type { PortalModuleKey, PortalRoleDef, PortalUserRole, PermissionMap } from './permissions';
import {
  emptyPermissions,
  labelForRole,
  moduleHasAccess,
  normalizeAccess,
  normalizePermissions,
  normalizePortalRoles,
  primaryRole,
} from './permissions';

export const MODULE_ROUTES: { module: PortalModuleKey; path: string; end?: boolean }[] = [
  { module: 'dashboard', path: '/', end: true },
  { module: 'appointments', path: '/appointments' },
  { module: 'consultations', path: '/consultations' },
  { module: 'customers', path: '/customers' },
  { module: 'messages', path: '/messages' },
  { module: 'waivers', path: '/waivers' },
  { module: 'users', path: '/users' },
  { module: 'inventory', path: '/inventory' },
  { module: 'giftcards', path: '/gift-cards' },
  { module: 'finance', path: '/finance' },
  { module: 'marketing', path: '/marketing' },
  { module: 'reviews', path: '/reviews' },
  { module: 'aftercare', path: '/aftercare' },
  { module: 'content', path: '/content' },
  { module: 'analytics', path: '/analytics' },
  { module: 'settings', path: '/settings' },
];

export function portalBrandTitle(roles: PortalUserRole[], catalog?: PortalRoleDef[]): string {
  const primary = primaryRole(roles);
  if (primary === 'founder') return "Founder's Portal";
  if (primary === 'artist') return 'Artist Portal';
  if (primary === 'piercer') return 'Piercer Portal';
  if (primary === 'client') return 'Client Portal';
  const label = labelForRole(primary, catalog);
  return `${label} Portal`;
}

export function portalDashboardTitle(roles: PortalUserRole[]): string {
  const primary = primaryRole(roles);
  if (primary === 'founder') return 'Executive Dashboard';
  if (primary === 'artist') return 'Artist Dashboard';
  if (primary === 'piercer') return 'Piercer Dashboard';
  if (primary === 'client') return 'Client Dashboard';
  return 'Dashboard';
}

export function resolveAccess(input: {
  roles?: PortalUserRole[] | string[];
  role?: string;
  permissions?: Partial<PermissionMap> | Record<string, unknown> | null;
  profileIsFounder?: boolean;
}): {
  roles: PortalUserRole[];
  primaryRole: PortalUserRole;
  permissions: PermissionMap;
  isFounder: boolean;
  canView: (module: PortalModuleKey) => boolean;
  canEdit: (module: PortalModuleKey) => boolean;
  canAdd: (module: PortalModuleKey) => boolean;
} {
  const roles = normalizePortalRoles(input.roles?.length ? input.roles : input.role, 'client');
  const primary = primaryRole(roles);
  const isFounder = Boolean(input.profileIsFounder) || roles.includes('founder');
  const permissions = isFounder ? emptyPermissions(true) : normalizePermissions(input.permissions);

  const legacyStaff = moduleHasAccess(
    normalizeAccess((input.permissions as Record<string, unknown> | null | undefined)?.staff),
  );

  const canView = (module: PortalModuleKey) => {
    if (isFounder) return true;
    if (permissions[module]?.view) return true;
    if (module === 'users' && legacyStaff) return true;
    return false;
  };

  const canEdit = (module: PortalModuleKey) => {
    if (isFounder) return true;
    if (permissions[module]?.edit) return true;
    if (module === 'users' && legacyStaff) return true;
    return false;
  };

  const canAdd = (module: PortalModuleKey) => {
    if (isFounder) return true;
    if (permissions[module]?.add) return true;
    if (module === 'users' && legacyStaff) return true;
    return false;
  };

  return { roles, primaryRole: primary, permissions, isFounder, canView, canEdit, canAdd };
}

export function firstAllowedPath(canView: (m: PortalModuleKey) => boolean): string {
  for (const route of MODULE_ROUTES) {
    if (canView(route.module)) return route.path;
  }
  return '/account';
}
