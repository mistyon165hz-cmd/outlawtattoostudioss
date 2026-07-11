/** Map portal modules to routes and role-based portal branding. */

import type { PortalModuleKey, PortalUserRole, PermissionMap } from './permissions';
import { emptyPermissions, labelForRole, normalizePermissions, normalizePortalRoles, primaryRole } from './permissions';
import type { PortalRoleDef } from './permissions';

export const MODULE_ROUTES: { module: PortalModuleKey; path: string; end?: boolean }[] = [
  { module: 'dashboard', path: '/', end: true },
  { module: 'appointments', path: '/appointments' },
  { module: 'consultations', path: '/consultations' },
  { module: 'customers', path: '/customers' },
  { module: 'messages', path: '/messages' },
  { module: 'waivers', path: '/waivers' },
  { module: 'users', path: '/users' },
  { module: 'staff', path: '/staff' },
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
} {
  const roles = normalizePortalRoles(input.roles?.length ? input.roles : input.role, 'client');
  const primary = primaryRole(roles);
  const isFounder = Boolean(input.profileIsFounder) || roles.includes('founder');
  const permissions = isFounder
    ? emptyPermissions(true)
    : normalizePermissions(input.permissions);

  const canView = (module: PortalModuleKey) => isFounder || !!permissions[module];
  // Clients are view-oriented; other roles with module access can add/edit in that module
  const canEdit = (module: PortalModuleKey) => {
    if (isFounder) return true;
    if (!permissions[module]) return false;
    if (primary === 'client' && roles.length === 1) return false;
    return true;
  };

  return { roles, primaryRole: primary, permissions, isFounder, canView, canEdit };
}

export function firstAllowedPath(canView: (m: PortalModuleKey) => boolean): string {
  for (const route of MODULE_ROUTES) {
    if (canView(route.module)) return route.path;
  }
  return '/account';
}
