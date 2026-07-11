import { useState } from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '../lib/auth';
import { isDemoMode } from '../lib/supabase';
import { Button } from '../components/ui/Button';
import { Input } from '../components/ui/Input';
import { FrameCorners } from '../components/ui/PortalFrame';

export function LoginPage() {
  const { user, hasPortalAccess, loading, signIn, signInDemo, sendPasswordReset, homePath } = useAuth();
  const location = useLocation();
  const denied = Boolean((location.state as { denied?: boolean } | null)?.denied);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [info, setInfo] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  if (loading) {
    return (
      <div className="portal-shell flex items-center justify-center">
        <div className="h-10 w-10 animate-pulse rounded-full bg-blood/30" />
      </div>
    );
  }

  if (user && hasPortalAccess) return <Navigate to={homePath} replace />;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    setError(null);
    setInfo(null);
    const err = await signIn(email, password);
    if (err) setError(err);
    setSubmitting(false);
  };

  const handleForgot = async () => {
    setError(null);
    setInfo(null);
    if (!email.trim()) {
      setError('Enter your email above, then click Forgot password.');
      return;
    }
    setSubmitting(true);
    const err = await sendPasswordReset(email.trim());
    setSubmitting(false);
    if (err) setError(err);
    else setInfo(`Password reset email sent to ${email.trim()}`);
  };

  return (
    <div className="portal-shell relative flex items-center justify-center overflow-hidden p-4">
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_top,rgba(230,57,70,0.12),transparent_55%)]" />
      <div className="portal-login-frame glass relative w-full max-w-md p-8 animate-rise">
        <FrameCorners />
        <div className="relative z-10 mb-8 text-center">
          <p className="font-tattoo text-4xl text-white">Outlaw OS</p>
          <p className="mt-1 text-[10px] font-semibold uppercase tracking-[0.3em] text-blood">Team Portal</p>
          <p className="mt-4 text-sm text-muted">Outlaw Tattoo Studios — Temecula</p>
        </div>

        <form onSubmit={handleSubmit} className="relative z-10 space-y-4">
          <Input label="Email" type="email" value={email} onChange={(e) => setEmail(e.target.value)} required autoComplete="email" />
          <Input label="Password" type="password" value={password} onChange={(e) => setPassword(e.target.value)} required autoComplete="current-password" />
          {error && <p className="rounded-lg border border-blood/30 bg-blood/10 px-3 py-2 text-sm text-blood-bright">{error}</p>}
          {info && <p className="rounded-lg border border-emerald-800/40 bg-emerald-950/40 px-3 py-2 text-sm text-emerald-300">{info}</p>}
          {(denied || (user && !hasPortalAccess)) && (
            <p className="rounded-lg border border-blood/30 bg-blood/10 px-3 py-2 text-sm text-blood-bright">
              Access denied — your account is not linked to a portal role yet. Ask a founder to add you under Users & Roles.
            </p>
          )}
          <Button type="submit" className="w-full" disabled={submitting}>
            {submitting ? 'Signing in…' : 'Sign In'}
          </Button>
          <button
            type="button"
            className="w-full text-center text-xs text-muted underline-offset-2 hover:text-smoke hover:underline"
            onClick={handleForgot}
            disabled={submitting}
          >
            Forgot password?
          </button>
        </form>

        <div className="relative z-10 mt-6 border-t border-edge pt-6 text-center">
          <p className="mb-3 text-xs text-muted">
            {isDemoMode ? 'No Supabase credentials detected' : 'Preview as founder without signing in'}
          </p>
          <Button variant="secondary" className="w-full" onClick={signInDemo}>
            Enter Demo Mode
          </Button>
        </div>
      </div>
    </div>
  );
}
