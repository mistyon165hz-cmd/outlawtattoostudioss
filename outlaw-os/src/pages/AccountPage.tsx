import { Camera, KeyRound, Mail, Save } from 'lucide-react';
import { useEffect, useState } from 'react';
import { Button } from '../components/ui/Button';
import { Card, CardHeader } from '../components/ui/Card';
import { Input } from '../components/ui/Input';
import { PageHeader } from '../components/ui/PageHeader';
import { useAuth } from '../lib/auth';
import { initials, loadAccountProfile, saveAccountProfile, type AccountProfile } from '../lib/account';

export function AccountPage() {
  const { user, refreshProfile, sendPasswordReset, updatePassword, portalTitle, roles } = useAuth();
  const [form, setForm] = useState<AccountProfile>(() => loadAccountProfile(user?.email));
  const [msg, setMsg] = useState('');
  const [saving, setSaving] = useState(false);
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [pwBusy, setPwBusy] = useState(false);

  useEffect(() => {
    setForm(loadAccountProfile(user?.email));
  }, [user?.email]);

  const roleDisplay = user?.roleLabel || portalTitle.replace(/ Portal$/i, '') || 'Team';

  const save = async () => {
    if (!form.name.trim()) return;
    setSaving(true);
    setMsg('');
    try {
      const next = {
        ...form,
        name: form.name.trim(),
        email: form.email.trim() || user?.email || form.email,
        // Role labels are managed in Users & Roles only
        roleLabel: roleDisplay,
      };
      saveAccountProfile(next);
      await refreshProfile();
      setMsg('Account saved');
    } catch (e) {
      setMsg(e instanceof Error ? e.message : 'Save failed');
    } finally {
      setSaving(false);
    }
  };

  const onFile = (file: File | null) => {
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      setMsg('Please choose an image file');
      return;
    }
    if (file.size > 2_500_000) {
      setMsg('Image must be under 2.5MB');
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      setForm((f) => ({ ...f, avatarUrl: String(reader.result || '') }));
    };
    reader.readAsDataURL(file);
  };

  const changePassword = async () => {
    setMsg('');
    if (newPassword !== confirmPassword) {
      setMsg('Passwords do not match');
      return;
    }
    setPwBusy(true);
    const err = await updatePassword(newPassword);
    setPwBusy(false);
    if (err) {
      setMsg(err);
      return;
    }
    setNewPassword('');
    setConfirmPassword('');
    setMsg('Password updated');
  };

  const emailReset = async () => {
    setPwBusy(true);
    setMsg('');
    const err = await sendPasswordReset(form.email || user?.email);
    setPwBusy(false);
    if (err) {
      setMsg(err);
      return;
    }
    setMsg(`Password reset email sent to ${form.email || user?.email}`);
  };

  return (
    <div>
      <PageHeader title="My Account" subtitle="Your name, profile logo, and password for the portal." />
      {msg && <p className="mb-4 rounded-lg border border-edge-accent/40 bg-blood/10 px-3 py-2 text-sm text-blood-bright">{msg}</p>}

      <div className="grid gap-6 lg:grid-cols-[280px_1fr]">
        <Card padding="lg" className="text-center">
          <CardHeader title="Profile Logo" subtitle="Shown in the sidebar and top bar" />
          <div className="mx-auto mt-2 flex h-28 w-28 items-center justify-center overflow-hidden rounded-2xl border border-edge bg-elevated">
            {form.avatarUrl ? (
              <img src={form.avatarUrl} alt="" className="h-full w-full object-cover" />
            ) : (
              <span className="font-head text-3xl text-blood-bright">{initials(form.name)}</span>
            )}
          </div>
          <label className="mt-4 inline-flex cursor-pointer items-center justify-center gap-2 rounded-lg border border-edge bg-panel px-3 py-2 text-sm text-smoke hover:border-edge-accent">
            <Camera size={16} />
            Upload logo
            <input type="file" accept="image/*" className="hidden" onChange={(e) => onFile(e.target.files?.[0] ?? null)} />
          </label>
          <div className="mt-3">
            <Input
              label="Or image URL"
              value={form.avatarUrl.startsWith('data:') ? '' : form.avatarUrl}
              onChange={(e) => setForm({ ...form, avatarUrl: e.target.value })}
              placeholder="/images/Outlawtattoo-PR.png"
            />
          </div>
        </Card>

        <div className="space-y-6">
          <Card padding="lg">
            <CardHeader title="Account Details" />
            <div className="grid gap-4 sm:grid-cols-2">
              <Input label="Display Name" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
              <div>
                <p className="mb-1.5 text-xs font-medium uppercase tracking-wider text-muted">Role</p>
                <p className="rounded-lg border border-edge bg-ink/40 px-3 py-2.5 text-sm text-smoke">{roleDisplay}</p>
                <p className="mt-1.5 text-[11px] text-dim">
                  Managed in Users & Roles{roles?.length ? ` · ${roles.join(', ')}` : ''}.
                </p>
              </div>
              <Input label="Title / Tagline" value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} />
              <Input label="Phone" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} />
              <div className="sm:col-span-2">
                <Input label="Email" type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} />
              </div>
            </div>
            <Button className="mt-5" onClick={save} disabled={saving || !form.name.trim()}>
              <Save size={16} /> {saving ? 'Saving…' : 'Save Account'}
            </Button>
          </Card>

          <Card padding="lg">
            <CardHeader title="Password" subtitle="Change your founder login password or email a reset link" />
            <div className="grid gap-4 sm:grid-cols-2">
              <Input
                label="New Password"
                type="password"
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                autoComplete="new-password"
                placeholder="At least 8 characters"
              />
              <Input
                label="Confirm Password"
                type="password"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                autoComplete="new-password"
              />
            </div>
            <div className="mt-5 flex flex-wrap gap-2">
              <Button onClick={changePassword} disabled={pwBusy || newPassword.length < 8}>
                <KeyRound size={16} /> {pwBusy ? 'Updating…' : 'Update Password'}
              </Button>
              <Button variant="secondary" onClick={emailReset} disabled={pwBusy}>
                <Mail size={16} /> Email Reset Link
              </Button>
            </div>
          </Card>
        </div>
      </div>
    </div>
  );
}
