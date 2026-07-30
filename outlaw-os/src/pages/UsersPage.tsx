import { Pencil, Plus, Shield, Trash2, UserPlus } from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import { Badge } from '../components/ui/Badge';
import { Button } from '../components/ui/Button';
import { Card, CardHeader } from '../components/ui/Card';
import { Input, Select, Textarea } from '../components/ui/Input';
import { Modal } from '../components/ui/Modal';
import { LoadingGrid, PageHeader, SearchInput, Tabs } from '../components/ui/PageHeader';
import { PermissionMatrix } from '../components/ui/PermissionMatrix';
import { api } from '../lib/api';
import { useAuth } from '../lib/auth';
import { useAsync } from '../lib/hooks';
import {
  PORTAL_MODULES,
  colorForRoles,
  emptyPermissions,
  labelForRole,
  moduleHasAccess,
  normalizePermissions,
  normalizePortalRoles,
  permissionsForRoles,
  primaryRole,
  userHasRole,
  type PermissionMap,
  type PortalRoleDef,
  type PortalUserRole,
} from '../lib/permissions';
import type { PortalUser } from '../lib/types';

const emptyUserForm = (roleSlug: PortalUserRole = 'artist', catalog?: PortalRoleDef[]): Omit<PortalUser, 'id' | 'created_at'> => {
  const roles = normalizePortalRoles([roleSlug]);
  return {
    name: '',
    email: '',
    phone: '',
    role: primaryRole(roles),
    roles,
    color: colorForRoles(roles, catalog),
    is_active: true,
    permissions: permissionsForRoles(roles, catalog),
    staff_id: undefined,
    notes: '',
  };
};

const emptyRoleForm = (): {
  label: string;
  description: string;
  color: string;
  permissions: PermissionMap;
} => ({
  label: '',
  description: '',
  color: '#94a3b8',
  permissions: emptyPermissions(false),
});

export function UsersPage() {
  const { canEdit, canAdd } = useAuth();
  const editable = canEdit('users');
  const canCreate = canAdd('users');
  const { data: users, loading, error, reload } = useAsync(() => api.portalUsers());
  const { data: roleCatalog, loading: rolesLoading, reload: reloadRoles } = useAsync(() => api.portalRoles());
  const { data: staffList } = useAsync(() => api.staff());
  const catalog = roleCatalog ?? [];
  const artistStaff = (staffList ?? []).filter((s) => s.role === 'artist' && s.is_active);
  const teamStaff = staffList ?? [];

  const [tab, setTab] = useState<string>('founder');
  const [q, setQ] = useState('');
  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState<PortalUser | null>(null);
  const [form, setForm] = useState(emptyUserForm('artist'));
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [createLogin, setCreateLogin] = useState(true);
  const [saving, setSaving] = useState(false);
  const [saveError, setSaveError] = useState('');
  const [saveInfo, setSaveInfo] = useState('');

  const [roleOpen, setRoleOpen] = useState(false);
  const [editingRole, setEditingRole] = useState<PortalRoleDef | null>(null);
  const [roleForm, setRoleForm] = useState(emptyRoleForm());
  const [roleError, setRoleError] = useState('');

  const { data: vacations, reload: reloadVacations } = useAsync(() => api.vacations());

  useEffect(() => {
    if (!catalog.length) return;
    if (tab === 'manage-roles' || tab === 'all' || tab === 'time-off') return;
    if (!catalog.some((r) => r.slug === tab)) {
      setTab(catalog[0]?.slug ?? 'all');
    }
  }, [catalog, tab]);

  const filtered = useMemo(() => {
    if (tab === 'time-off' || tab === 'manage-roles') return [];
    const list = users ?? [];
    return list.filter((u) => {
      if (tab !== 'all' && !userHasRole(u, tab)) return false;
      if (!q.trim()) return true;
      const s = q.toLowerCase();
      return u.name.toLowerCase().includes(s) || u.email.toLowerCase().includes(s);
    });
  }, [users, tab, q]);

  const openCreate = () => {
    setEditing(null);
    const start = tab !== 'all' && tab !== 'manage-roles' ? tab : 'artist';
    setForm(emptyUserForm(start, catalog));
    setPassword('');
    setConfirmPassword('');
    setCreateLogin(true);
    setSaveError('');
    setSaveInfo('');
    setOpen(true);
  };

  const openEdit = (u: PortalUser) => {
    const roles = normalizePortalRoles(u.roles?.length ? u.roles : u.role);
    setEditing(u);
    setForm({
      name: u.name,
      email: u.email,
      phone: u.phone ?? '',
      role: primaryRole(roles),
      roles,
      color: u.color,
      is_active: u.is_active,
      permissions: normalizePermissions(u.permissions),
      staff_id: u.staff_id,
      customer_id: u.customer_id,
      notes: u.notes ?? '',
    });
    setPassword('');
    setConfirmPassword('');
    setCreateLogin(!u.auth_user_id);
    setSaveError('');
    setSaveInfo('');
    setOpen(true);
  };

  const toggleRole = (role: PortalUserRole) => {
    setForm((f) => {
      const current = new Set(normalizePortalRoles(f.roles));
      if (current.has(role)) {
        if (current.size === 1) return f;
        current.delete(role);
      } else {
        current.add(role);
      }
      const roles = normalizePortalRoles([...current]);
      return {
        ...f,
        roles,
        role: primaryRole(roles),
        color: colorForRoles(roles, catalog),
        permissions: permissionsForRoles(roles, catalog),
      };
    });
  };

  const saveUser = async () => {
    if (!form.name.trim() || !form.email.trim()) return;
    if (!form.roles.length) {
      setSaveError('Select at least one role.');
      return;
    }

    const wantsLogin = editing
      ? Boolean(password.trim()) || (createLogin && !editing.auth_user_id)
      : createLogin;

    if (wantsLogin) {
      if (password.length < 8) {
        setSaveError('Portal password must be at least 8 characters.');
        return;
      }
      if (password !== confirmPassword) {
        setSaveError('Passwords do not match.');
        return;
      }
    }

    setSaving(true);
    setSaveError('');
    setSaveInfo('');
    try {
      const roles = normalizePortalRoles(form.roles);
      const payload = {
        ...form,
        name: form.name.trim(),
        email: form.email.trim().toLowerCase(),
        phone: form.phone || undefined,
        roles,
        role: primaryRole(roles),
        ...(wantsLogin ? { password } : {}),
      };
      if (editing) await api.updatePortalUser(editing.id, payload);
      else await api.createPortalUser(payload);
      setOpen(false);
      reload();
    } catch (e) {
      const msg =
        e instanceof Error
          ? e.message
          : typeof e === 'object' && e && 'message' in e
            ? String((e as { message: unknown }).message)
            : 'Save failed';
      setSaveError(msg || 'Save failed');
    } finally {
      setSaving(false);
    }
  };

  const removeUser = async (u: PortalUser) => {
    if (!confirm(`Remove ${u.name}?`)) return;
    try {
      await api.deletePortalUser(u.id);
      reload();
    } catch (e) {
      alert(e instanceof Error ? e.message : 'Delete failed');
    }
  };

  const openCreateRole = () => {
    setEditingRole(null);
    setRoleForm(emptyRoleForm());
    setRoleError('');
    setRoleOpen(true);
  };

  const openEditRole = (role: PortalRoleDef) => {
    setEditingRole(role);
    setRoleForm({
      label: role.label,
      description: role.description,
      color: role.color,
      permissions: normalizePermissions(role.permissions),
    });
    setRoleError('');
    setRoleOpen(true);
  };

  const saveRole = async () => {
    if (!roleForm.label.trim()) {
      setRoleError('Role name is required');
      return;
    }
    setRoleError('');
    try {
      if (editingRole) {
        await api.updatePortalRole(editingRole.id, {
          label: roleForm.label.trim(),
          description: roleForm.description.trim(),
          color: roleForm.color,
          permissions: roleForm.permissions,
        });
      } else {
        await api.createPortalRole({
          label: roleForm.label.trim(),
          description: roleForm.description.trim(),
          color: roleForm.color,
          permissions: roleForm.permissions,
        });
      }
      setRoleOpen(false);
      reloadRoles();
      reload();
    } catch (e) {
      setRoleError(e instanceof Error ? e.message : typeof e === 'object' && e && 'message' in e ? String((e as { message: unknown }).message) : 'Could not save role');
    }
  };

  const removeRole = async (role: PortalRoleDef) => {
    if (role.slug === 'founder') {
      alert('The Founder role cannot be deleted.');
      return;
    }
    if (!confirm(`Delete role “${role.label}”? It will be removed from any users who have it.`)) return;
    try {
      await api.deletePortalRole(role.id);
      if (tab === role.slug) setTab('all');
      reloadRoles();
      reload();
    } catch (e) {
      alert(e instanceof Error ? e.message : 'Delete failed');
    }
  };

  if ((loading && !users) || (rolesLoading && !roleCatalog)) return <LoadingGrid count={6} />;

  const tabs = [
    { id: 'all', label: 'All Users' },
    ...catalog.map((r) => ({ id: r.slug, label: r.label })),
    { id: 'time-off', label: 'Time Off' },
  ];

  return (
    <div>
      <PageHeader
        title="Users & Roles"
        subtitle="Manage portal logins, roles, artist/piercer staff links, and time-off — all in one place."
        action={
          <div className="flex flex-wrap gap-2">
            <Button
              onClick={() => setTab(tab === 'manage-roles' ? 'all' : 'manage-roles')}
            >
              <Shield size={16} /> {tab === 'manage-roles' ? 'Back to Users' : 'Manage Roles'}
            </Button>
            {canCreate && tab === 'manage-roles' && (
              <Button onClick={openCreateRole}><Plus size={16} /> Add Role</Button>
            )}
            {canCreate && tab !== 'manage-roles' && tab !== 'time-off' && (
              <Button onClick={openCreate}><UserPlus size={16} /> Add User</Button>
            )}
          </div>
        }
      />

      {error && (
        <p className="mb-4 rounded-lg border border-blood/30 bg-blood/10 px-3 py-2 text-sm text-blood-bright">
          Could not load users: {error}
        </p>
      )}

      {tab !== 'manage-roles' && tab !== 'time-off' && (
        <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <SearchInput value={q} onChange={setQ} placeholder="Search users…" />
          <p className="text-xs text-dim">
            {tab === 'all'
              ? `${(users ?? []).filter((u) => u.is_active).length} active · ${(users ?? []).length} total`
              : `${(users ?? []).filter((u) => userHasRole(u, tab) && u.is_active).length} active · ${(users ?? []).filter((u) => userHasRole(u, tab)).length} with this role`}
          </p>
        </div>
      )}

      <Tabs active={tab} onChange={setTab} tabs={tabs} />

      {tab === 'time-off' ? (
        <Card padding="lg">
          <CardHeader title="Time Off / Vacation" subtitle="Approve or deny team time-off requests" />
          {(vacations ?? []).map((v) => {
            const member = teamStaff.find((s) => s.id === v.staff_id)
              || (users ?? []).find((u) => u.staff_id === v.staff_id);
            return (
              <div key={v.id} className="mb-3 flex flex-col gap-3 rounded-lg border border-edge p-4 sm:flex-row sm:items-center sm:justify-between">
                <div>
                  <p className="text-sm text-smoke">{member?.name ?? 'Team member'}</p>
                  <p className="text-xs text-dim">{v.starts_on} → {v.ends_on} — {v.reason}</p>
                </div>
                <div className="flex flex-wrap gap-2">
                  <Badge tone={v.status === 'pending' ? 'warning' : v.status === 'approved' ? 'success' : 'danger'}>{v.status}</Badge>
                  {v.status === 'pending' && editable && (
                    <>
                      <Button size="sm" variant="secondary" onClick={async () => { await api.updateVacation(v.id, { status: 'approved' }); reloadVacations(); }}>Approve</Button>
                      <Button size="sm" variant="danger" onClick={async () => { await api.updateVacation(v.id, { status: 'denied' }); reloadVacations(); }}>Deny</Button>
                    </>
                  )}
                </div>
              </div>
            );
          })}
          {!vacations?.length && <p className="text-sm text-dim">No time-off requests.</p>}
        </Card>
      ) : tab === 'manage-roles' ? (
        <div className="grid gap-4 lg:grid-cols-2">
          {catalog.map((role) => (
            <Card key={role.id} padding="lg">
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-start gap-3">
                  <span className="mt-1 h-4 w-4 rounded-full" style={{ background: role.color }} />
                  <div>
                    <CardHeader title={role.label} subtitle={role.description || 'No description'} />
                    <div className="mb-2 flex flex-wrap gap-1.5">
                      {role.is_system && <Badge tone="info">System</Badge>}
                      <Badge>{role.slug}</Badge>
                    </div>
                    <p className="text-[11px] uppercase tracking-wider text-dim">Default access</p>
                    <div className="mt-1 flex flex-wrap gap-1.5">
                      {PORTAL_MODULES.filter((m) => moduleHasAccess(role.permissions[m.key])).map((m) => {
                        const a = role.permissions[m.key];
                        const caps = [
                          a?.view ? 'V' : '',
                          a?.edit ? 'E' : '',
                          a?.add ? 'A' : '',
                        ]
                          .filter(Boolean)
                          .join('');
                        return (
                          <Badge key={m.key}>
                            {m.label}
                            {caps ? ` · ${caps}` : ''}
                          </Badge>
                        );
                      })}
                      {!PORTAL_MODULES.some((m) => moduleHasAccess(role.permissions[m.key])) && (
                        <span className="text-xs text-muted">No portal modules</span>
                      )}
                    </div>
                  </div>
                </div>
                <div className="flex shrink-0 gap-2">
                  {editable && (
                    <Button size="sm" variant="secondary" onClick={() => openEditRole(role)}>
                      <Pencil size={14} /> Edit
                    </Button>
                  )}
                  {editable && (
                    <Button
                      size="sm"
                      variant="ghost"
                      disabled={role.slug === 'founder'}
                      onClick={() => removeRole(role)}
                      title={role.slug === 'founder' ? 'Founder cannot be deleted' : 'Delete role'}
                    >
                      <Trash2 size={14} />
                    </Button>
                  )}
                </div>
              </div>
            </Card>
          ))}
          {!catalog.length && (
            <Card padding="lg" className="text-center text-sm text-muted lg:col-span-2">
              No roles yet. Click Add Role to create one.
            </Card>
          )}
        </div>
      ) : (
        <div className="grid gap-3">
          {filtered.map((u) => {
            const roles = normalizePortalRoles(u.roles?.length ? u.roles : u.role);
            return (
              <Card key={u.id} className="flex flex-col gap-3 p-4 sm:flex-row sm:items-center sm:justify-between">
                <div className="flex items-center gap-3">
                  <div
                    className="flex h-11 w-11 items-center justify-center rounded-full text-sm font-bold text-white"
                    style={{ background: u.color || colorForRoles(roles, catalog) }}
                  >
                    {u.name.slice(0, 1).toUpperCase()}
                  </div>
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <p className="font-medium text-smoke">{u.name}</p>
                      <Badge tone={u.is_active ? 'success' : 'default'}>{u.is_active ? 'Active' : 'Inactive'}</Badge>
                      {u.auth_user_id ? (
                        <Badge tone="info">Portal login</Badge>
                      ) : (
                        <Badge tone="warning">No login</Badge>
                      )}
                      {roles.map((r) => (
                        <span
                          key={r}
                          className="rounded-full px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-white"
                          style={{ background: colorForRoles([r], catalog) }}
                        >
                          {labelForRole(r, catalog)}
                        </span>
                      ))}
                    </div>
                    <p className="text-xs text-muted">{u.email}{u.phone ? ` · ${u.phone}` : ''}</p>
                    <p className="mt-1 text-[11px] text-dim">
                      {PORTAL_MODULES.filter((m) => u.permissions?.[m.key]).map((m) => m.label).join(' · ') || 'No modules'}
                    </p>
                  </div>
                </div>
                <div className="flex gap-2">
                  {editable && <Button size="sm" variant="secondary" onClick={() => openEdit(u)}><Pencil size={14} /> Edit</Button>}
                  {editable && <Button size="sm" variant="ghost" onClick={() => removeUser(u)}><Trash2 size={14} /></Button>}
                </div>
              </Card>
            );
          })}
          {filtered.length === 0 && (
            <Card padding="lg" className="text-center text-sm text-muted">
              No users match this filter.
            </Card>
          )}
        </div>
      )}

      <Modal open={open} onClose={() => setOpen(false)} title={editing ? 'Edit User' : 'Add User'} wide>
        <div className="space-y-4">
          {saveError && (
            <p className="rounded-lg border border-blood/30 bg-blood/10 px-3 py-2 text-sm text-blood-bright">{saveError}</p>
          )}
          <div className="grid gap-3 sm:grid-cols-2">
            <Input label="Full Name" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
            <Input label="Email" type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} />
            <Input label="Phone" value={form.phone ?? ''} onChange={(e) => setForm({ ...form, phone: e.target.value })} />
            <div className="flex items-end gap-2">
              <Input label="Badge Color" value={form.color} onChange={(e) => setForm({ ...form, color: e.target.value })} />
              <input
                type="color"
                className="mb-1 h-10 w-12 cursor-pointer rounded border border-edge bg-transparent"
                value={form.color.startsWith('#') && form.color.length === 7 ? form.color : '#e63946'}
                onChange={(e) => setForm({ ...form, color: e.target.value })}
              />
            </div>
            <label className="flex items-center gap-2 self-end pb-2 text-sm text-smoke sm:col-span-2">
              <input type="checkbox" checked={form.is_active} onChange={(e) => setForm({ ...form, is_active: e.target.checked })} />
              Active account
            </label>
          </div>

          <div className="rounded-xl border border-edge p-4">
            <div className="mb-3 flex items-start justify-between gap-3">
              <div>
                <p className="text-sm font-semibold text-smoke">Portal Login</p>
                <p className="mt-1 text-xs text-dim">
                  {editing?.auth_user_id
                    ? 'This person already has a Supabase login. Enter a new password below to reset it.'
                    : 'Creates a Supabase Auth account so they can sign in at /portal with this email and password.'}
                </p>
              </div>
              {!editing?.auth_user_id && (
                <label className="flex shrink-0 items-center gap-2 text-xs text-smoke">
                  <input type="checkbox" checked={createLogin} onChange={(e) => setCreateLogin(e.target.checked)} />
                  Create login
                </label>
              )}
            </div>
            {(editing?.auth_user_id || createLogin) && (
              <div className="grid gap-3 sm:grid-cols-2">
                <Input
                  label={editing?.auth_user_id ? 'New Password (optional)' : 'Password'}
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  autoComplete="new-password"
                  placeholder={editing?.auth_user_id ? 'Leave blank to keep current' : 'At least 8 characters'}
                />
                <Input
                  label="Confirm Password"
                  type="password"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  autoComplete="new-password"
                  placeholder="Repeat password"
                />
              </div>
            )}
            {saveInfo && <p className="mt-3 text-xs text-emerald-300">{saveInfo}</p>}
          </div>

          <div className="rounded-xl border border-edge p-4">
            <p className="mb-1 text-sm font-semibold text-smoke">Roles</p>
            <p className="mb-3 text-xs text-dim">Select every role this person holds. Create more under Manage Roles.</p>
            <div className="grid gap-2 sm:grid-cols-2">
              {catalog.map((r) => {
                const checked = form.roles.includes(r.slug);
                return (
                  <label
                    key={r.id}
                    className={`flex cursor-pointer items-start gap-3 rounded-lg border px-3 py-3 text-sm transition-colors ${
                      checked ? 'border-edge-accent bg-blood/10 text-smoke' : 'border-edge bg-ink/30 text-muted'
                    }`}
                  >
                    <input type="checkbox" className="mt-1" checked={checked} onChange={() => toggleRole(r.slug)} />
                    <span>
                      <span className="block font-medium text-smoke">{r.label}</span>
                      <span className="block text-[11px] text-dim">{r.description || r.slug}</span>
                    </span>
                  </label>
                );
              })}
            </div>
          </div>

          {form.roles.includes('artist') && (
            <div className="rounded-xl border border-edge p-4">
              <p className="mb-1 text-sm font-semibold text-smoke">Artist Profile</p>
              <p className="mb-3 text-xs text-dim">
                Link them to a staff artist so Live Activity and scheduling know who they are. Their live status will show on the public Artists cards when they are online in the portal.
              </p>
              <Select
                label="Staff / Artist Profile"
                value={form.staff_id ?? ''}
                onChange={(e) => setForm({ ...form, staff_id: e.target.value || undefined })}
              >
                <option value="">Create new staff profile from this user</option>
                {artistStaff.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.name}{s.email ? ` · ${s.email}` : ''}
                  </option>
                ))}
              </Select>
            </div>
          )}

          <PermissionMatrix
            value={form.permissions}
            onChange={(permissions) => setForm({ ...form, permissions })}
            title="Portal Permissions"
            hint="Customize exactly what this user can see, edit, and add. Role defaults apply when you change roles above — then tweak per person."
          />

          <Textarea label="Internal Notes" value={form.notes} onChange={(e) => setForm({ ...form, notes: e.target.value })} />

          <div className="flex justify-end gap-2">
            <Button variant="secondary" onClick={() => setOpen(false)}>Cancel</Button>
            <Button onClick={saveUser} disabled={saving || !form.name.trim() || !form.email.trim() || !form.roles.length}>
              {saving ? 'Saving…' : editing ? 'Save Changes' : 'Create User'}
            </Button>
          </div>
        </div>
      </Modal>

      <Modal open={roleOpen} onClose={() => setRoleOpen(false)} title={editingRole ? 'Edit Role' : 'Add Role'} wide>
        <div className="space-y-4">
          {roleError && (
            <p className="rounded-lg border border-blood/30 bg-blood/10 px-3 py-2 text-sm text-blood-bright">{roleError}</p>
          )}
          <div className="grid gap-3 sm:grid-cols-2">
            <Input label="Role Name" value={roleForm.label} onChange={(e) => setRoleForm({ ...roleForm, label: e.target.value })} placeholder="Manager" />
            <div className="flex items-end gap-2">
              <Input label="Color" value={roleForm.color} onChange={(e) => setRoleForm({ ...roleForm, color: e.target.value })} />
              <input
                type="color"
                className="mb-1 h-10 w-12 cursor-pointer rounded border border-edge bg-transparent"
                value={roleForm.color.startsWith('#') && roleForm.color.length === 7 ? roleForm.color : '#94a3b8'}
                onChange={(e) => setRoleForm({ ...roleForm, color: e.target.value })}
              />
            </div>
            <div className="sm:col-span-2">
              <Textarea
                label="Description"
                value={roleForm.description}
                onChange={(e) => setRoleForm({ ...roleForm, description: e.target.value })}
                placeholder="What this role can do in the shop"
              />
            </div>
          </div>

          <PermissionMatrix
            value={roleForm.permissions}
            onChange={(permissions) => setRoleForm({ ...roleForm, permissions })}
            title="Default Permissions"
            hint="Applied when this role is assigned (combined with the user’s other roles). Use View / Edit / Add for full control."
          />

          <div className="flex justify-end gap-2">
            <Button variant="secondary" onClick={() => setRoleOpen(false)}>Cancel</Button>
            <Button onClick={saveRole} disabled={!roleForm.label.trim()}>
              {editingRole ? 'Save Role' : 'Create Role'}
            </Button>
          </div>
        </div>
      </Modal>
    </div>
  );
}
