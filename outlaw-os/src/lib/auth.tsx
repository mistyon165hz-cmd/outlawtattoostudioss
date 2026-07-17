import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';
import { resetDashboardEntrance } from '../components/DashboardEntrance';
import { firstAllowedPath, portalBrandTitle, resolveAccess } from './access';
import { loadAccountProfile, saveAccountProfile } from './account';
import {
  emptyPermissions,
  normalizePermissions,
  normalizePortalRoles,
  type PermissionMap,
  type PortalModuleKey,
  type PortalUserRole,
} from './permissions';
import { supabase, isDemoMode, usingDemoData } from './supabase';

interface AuthUser {
  id: string;
  email: string;
  name: string;
  roleLabel: string;
  avatarUrl: string;
  title: string;
  phone: string;
}

interface AuthState {
  loading: boolean;
  user: AuthUser | null;
  isFounder: boolean;
  hasPortalAccess: boolean;
  roles: PortalUserRole[];
  primaryRole: PortalUserRole;
  permissions: PermissionMap;
  portalTitle: string;
  canView: (module: PortalModuleKey) => boolean;
  canEdit: (module: PortalModuleKey) => boolean;
  homePath: string;
  signIn: (email: string, password: string) => Promise<string | null>;
  signInDemo: () => void;
  signOut: () => Promise<void>;
  refreshProfile: () => Promise<void>;
  sendPasswordReset: (email?: string) => Promise<string | null>;
  updatePassword: (password: string) => Promise<string | null>;
}

const AuthContext = createContext<AuthState | null>(null);

const DEMO_KEY = 'outlaw-os-demo-session';

function clearDemoSession() {
  try {
    localStorage.removeItem(DEMO_KEY);
  } catch {
    /* ignore */
  }
}

function buildUser(id: string, email: string, fullName?: string, roleLabel?: string): AuthUser {
  const account = loadAccountProfile(email);
  return {
    id,
    email: account.email || email,
    name: account.name || fullName || email.split('@')[0] || 'User',
    roleLabel: roleLabel || account.roleLabel || 'Team',
    avatarUrl: account.avatarUrl,
    title: account.title,
    phone: account.phone,
  };
}

function passwordRedirectUrl() {
  if (typeof window === 'undefined') return undefined;
  const base = window.location.origin;
  const path = import.meta.env.PROD ? '/portal/account' : '/account';
  return `${base}${path}`;
}

type PortalAccessResult = {
  linked: boolean;
  access: ReturnType<typeof resolveAccess>;
  displayName?: string;
};

async function loadPortalAccess(userId: string, email: string, profileRole?: string | null): Promise<PortalAccessResult> {
  if (!supabase) {
    return {
      linked: true,
      access: resolveAccess({
        roles: ['founder'],
        permissions: emptyPermissions(true),
        profileIsFounder: true,
      }),
    };
  }

  const { data: rpcData, error: rpcError } = await supabase.rpc('resolve_portal_access');
  if (!rpcError && rpcData && typeof rpcData === 'object') {
    const payload = rpcData as {
      linked?: boolean;
      name?: string;
      role?: string;
      roles?: string[];
      permissions?: PermissionMap;
      profile_role?: string;
    };
    const effectiveProfileRole = payload.profile_role ?? profileRole;
    if (payload.linked) {
      return {
        linked: true,
        access: resolveAccess({
          roles: normalizePortalRoles(payload.roles?.length ? payload.roles : payload.role),
          permissions: normalizePermissions(payload.permissions),
          profileIsFounder: effectiveProfileRole === 'founder',
        }),
        displayName: payload.name,
      };
    }
    if (effectiveProfileRole === 'founder') {
      return {
        linked: true,
        access: resolveAccess({
          roles: ['founder'],
          permissions: emptyPermissions(true),
          profileIsFounder: true,
        }),
      };
    }
    return {
      linked: false,
      access: resolveAccess({
        roles: ['client'],
        permissions: emptyPermissions(false),
        profileIsFounder: false,
      }),
    };
  }

  const { data: byAuth } = await supabase
    .from('portal_users')
    .select('id, name, role, roles, permissions, is_active, email')
    .eq('auth_user_id', userId)
    .maybeSingle();

  let row = byAuth;
  if (!row && email) {
    const { data: byEmail } = await supabase
      .from('portal_users')
      .select('id, name, role, roles, permissions, is_active, email')
      .eq('email', email.toLowerCase())
      .maybeSingle();
    row = byEmail;
  }

  if (row && row.is_active !== false) {
    return {
      linked: true,
      access: resolveAccess({
        roles: normalizePortalRoles(row.roles?.length ? row.roles : row.role),
        permissions: normalizePermissions(row.permissions as PermissionMap),
        profileIsFounder: profileRole === 'founder',
      }),
      displayName: row.name as string | undefined,
    };
  }

  if (profileRole === 'founder') {
    return {
      linked: true,
      access: resolveAccess({
        roles: ['founder'],
        permissions: emptyPermissions(true),
        profileIsFounder: true,
      }),
    };
  }

  return {
    linked: false,
    access: resolveAccess({
      roles: ['client'],
      permissions: emptyPermissions(false),
      profileIsFounder: false,
    }),
  };
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [loading, setLoading] = useState(true);
  const [user, setUser] = useState<AuthState['user']>(null);
  const [roles, setRoles] = useState<PortalUserRole[]>(['client']);
  const [permissions, setPermissions] = useState<PermissionMap>(emptyPermissions(false));
  const [profileIsFounder, setProfileIsFounder] = useState(false);
  const [linked, setLinked] = useState(false);

  const access = useMemo(
    () =>
      resolveAccess({
        roles,
        permissions,
        profileIsFounder,
      }),
    [roles, permissions, profileIsFounder],
  );

  const applyAccess = useCallback(
    (nextUser: AuthUser, next: ReturnType<typeof resolveAccess>, isLinked: boolean) => {
      setUser({
        ...nextUser,
        roleLabel: nextUser.roleLabel || portalBrandTitle(next.roles).replace(/ Portal$/i, ''),
      });
      setRoles(next.roles);
      setPermissions(next.permissions);
      setProfileIsFounder(next.isFounder);
      setLinked(isLinked);
    },
    [],
  );

  const refreshProfile = useCallback(async () => {
    if (localStorage.getItem(DEMO_KEY) || isDemoMode || usingDemoData()) {
      const email = user?.email || 'founder@outlawtattoo.com';
      const next = resolveAccess({
        roles: ['founder'],
        permissions: emptyPermissions(true),
        profileIsFounder: true,
      });
      applyAccess(buildUser(user?.id || 'demo-founder', email, undefined, 'Founder'), next, true);
      return;
    }
    if (!user?.id || !supabase) return;
    const { data } = await supabase.from('profiles').select('full_name, role').eq('id', user.id).single();
    const loaded = await loadPortalAccess(user.id, user.email, data?.role);
    applyAccess(
      buildUser(
        user.id,
        user.email,
        loaded.displayName || data?.full_name || undefined,
        portalBrandTitle(loaded.access.roles).replace(/ Portal$/i, ''),
      ),
      loaded.access,
      loaded.linked,
    );
    try {
      const account = loadAccountProfile(user.email);
      await supabase.from('profiles').update({ full_name: account.name }).eq('id', user.id);
    } catch {
      /* optional */
    }
  }, [applyAccess, user?.email, user?.id]);

  useEffect(() => {
    if (localStorage.getItem(DEMO_KEY)) {
      const account = loadAccountProfile('founder@outlawtattoo.com');
      if (!localStorage.getItem('outlaw-os-account-profile-v1')) {
        saveAccountProfile(account);
      }
      const next = resolveAccess({
        roles: ['founder'],
        permissions: emptyPermissions(true),
        profileIsFounder: true,
      });
      applyAccess(buildUser('demo-founder', 'founder@outlawtattoo.com', undefined, 'Founder'), next, true);
      setLoading(false);
      return;
    }

    if (isDemoMode) {
      setLoading(false);
      return;
    }

    const loadProfile = async (id: string, email: string) => {
      clearDemoSession();
      const { data } = await supabase!.from('profiles').select('full_name, role').eq('id', id).single();
      const account = loadAccountProfile(email);
      if (!account.name || account.name === 'Brandon Fuller') {
        if (data?.full_name) {
          saveAccountProfile({ ...account, name: data.full_name, email });
        }
      }
      const loaded = await loadPortalAccess(id, email, data?.role);
      const brand = portalBrandTitle(loaded.access.roles).replace(/ Portal$/i, '');
      applyAccess(
        buildUser(id, email, loaded.displayName || data?.full_name || undefined, brand),
        loaded.access,
        loaded.linked,
      );
    };

    supabase!.auth.getSession().then(async ({ data: { session } }) => {
      if (session?.user) await loadProfile(session.user.id, session.user.email ?? '');
      setLoading(false);
    });

    const { data: sub } = supabase!.auth.onAuthStateChange(async (_event, session) => {
      if (session?.user) {
        await loadProfile(session.user.id, session.user.email ?? '');
      } else if (!localStorage.getItem(DEMO_KEY)) {
        setUser(null);
        setRoles(['client']);
        setPermissions(emptyPermissions(false));
        setProfileIsFounder(false);
        setLinked(false);
      }
    });

    const onAccount = () => {
      setUser((u) => (u ? buildUser(u.id, u.email, undefined, u.roleLabel) : u));
    };
    window.addEventListener('outlaw-account-updated', onAccount);

    return () => {
      sub.subscription.unsubscribe();
      window.removeEventListener('outlaw-account-updated', onAccount);
    };
  }, [applyAccess]);

  const signIn = async (email: string, password: string): Promise<string | null> => {
    if (isDemoMode) return 'Supabase is not configured. Use demo mode or add credentials to .env.';
    clearDemoSession();
    try {
      const { data, error } = await supabase!.auth.signInWithPassword({ email, password });
      if (error) {
        if (/failed to fetch|networkerror|fetch/i.test(error.message)) {
          return 'Cannot reach Supabase. Check VITE_SUPABASE_URL and that your project is online.';
        }
        if (/invalid login credentials|invalid email or password/i.test(error.message)) {
          return 'Invalid email or password. If this is your first login, ask a founder to create your portal login under Users & Roles.';
        }
        return error.message;
      }

      const sessionUser = data.session?.user ?? data.user;
      if (!sessionUser) return 'Sign-in succeeded but no session was returned. Try again.';

      const { data: profileRow } = await supabase!
        .from('profiles')
        .select('full_name, role')
        .eq('id', sessionUser.id)
        .maybeSingle();

      const loaded = await loadPortalAccess(
        sessionUser.id,
        sessionUser.email ?? email,
        profileRow?.role,
      );

      if (!loaded.linked) {
        await supabase!.auth.signOut();
        return 'Access denied — your account is not linked to a portal role yet. Ask a founder to add you under Users & Roles, or run migrate-portal-login-link.sql in Supabase.';
      }

      const account = loadAccountProfile(sessionUser.email ?? email);
      if (!account.name || account.name === 'Brandon Fuller') {
        if (profileRow?.full_name) {
          saveAccountProfile({ ...account, name: profileRow.full_name, email: sessionUser.email ?? email });
        }
      }

      applyAccess(
        buildUser(
          sessionUser.id,
          sessionUser.email ?? email,
          loaded.displayName || profileRow?.full_name || undefined,
          portalBrandTitle(loaded.access.roles).replace(/ Portal$/i, ''),
        ),
        loaded.access,
        loaded.linked,
      );
      resetDashboardEntrance();
      return null;
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Unknown error';
      if (/failed to fetch|networkerror|fetch/i.test(msg)) {
        return 'Cannot reach Supabase. Check VITE_SUPABASE_URL and that your project is online.';
      }
      return msg;
    }
  };

  const signInDemo = () => {
    resetDashboardEntrance();
    localStorage.setItem(DEMO_KEY, '1');
    const account = loadAccountProfile('founder@outlawtattoo.com');
    if (!localStorage.getItem('outlaw-os-account-profile-v1')) {
      saveAccountProfile(account);
    }
    const next = resolveAccess({
      roles: ['founder'],
      permissions: emptyPermissions(true),
      profileIsFounder: true,
    });
    applyAccess(buildUser('demo-founder', 'founder@outlawtattoo.com', undefined, 'Founder'), next, true);
  };

  const signOut = async () => {
    resetDashboardEntrance();
    if (isDemoMode || localStorage.getItem(DEMO_KEY)) {
      clearDemoSession();
    } else if (supabase) {
      await supabase.auth.signOut();
    }
    setUser(null);
    setRoles(['client']);
    setPermissions(emptyPermissions(false));
    setProfileIsFounder(false);
    setLinked(false);
  };

  const sendPasswordReset = async (email?: string): Promise<string | null> => {
    if (isDemoMode || localStorage.getItem(DEMO_KEY)) {
      return 'Password reset requires a real login (not Demo Mode).';
    }
    if (!supabase) return 'Supabase is not configured.';
    const target = (email || user?.email || '').trim();
    if (!target) return 'Enter an email address first.';
    const { error } = await supabase.auth.resetPasswordForEmail(target, {
      redirectTo: passwordRedirectUrl(),
    });
    return error ? error.message : null;
  };

  const updatePassword = async (password: string): Promise<string | null> => {
    if (isDemoMode || localStorage.getItem(DEMO_KEY)) {
      return 'Password changes require a real login (not Demo Mode).';
    }
    if (!supabase) return 'Supabase is not configured.';
    if (password.length < 8) return 'Password must be at least 8 characters.';
    const { error } = await supabase.auth.updateUser({ password });
    return error ? error.message : null;
  };

  const hasPortalAccess = Boolean(user) && linked;

  return (
    <AuthContext.Provider
      value={{
        loading,
        user,
        isFounder: access.isFounder,
        hasPortalAccess,
        roles: access.roles,
        primaryRole: access.primaryRole,
        permissions: access.permissions,
        portalTitle: portalBrandTitle(access.roles),
        canView: access.canView,
        canEdit: access.canEdit,
        homePath: firstAllowedPath(access.canView),
        signIn,
        signInDemo,
        signOut,
        refreshProfile,
        sendPasswordReset,
        updatePassword,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth(): AuthState {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
}
