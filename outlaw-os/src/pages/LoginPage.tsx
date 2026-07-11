import { useState } from 'react';
import { Navigate } from 'react-router-dom';
import { useAuth } from '../lib/auth';
import { isDemoMode } from '../lib/supabase';
import { Button } from '../components/ui/Button';
import { Input } from '../components/ui/Input';

export function LoginPage() {
  const { user, isFounder, loading, signIn, signInDemo } = useAuth();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-ink">
        <div className="h-10 w-10 animate-pulse rounded-full bg-blood/30" />
      </div>
    );
  }

  if (user && isFounder) return <Navigate to="/" replace />;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    setError(null);
    const err = await signIn(email, password);
    if (err) setError(err);
    setSubmitting(false);
  };

  return (
    <div className="relative flex min-h-screen items-center justify-center overflow-hidden bg-ink p-4">
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_top,rgba(230,57,70,0.12),transparent_55%)]" />
      <div className="glass relative w-full max-w-md rounded-2xl p-8 shadow-card animate-rise">
        <div className="mb-8 text-center">
          <p className="font-tattoo text-4xl text-white">Outlaw OS</p>
          <p className="mt-1 text-[10px] font-semibold uppercase tracking-[0.3em] text-blood">Founder Portal</p>
          <p className="mt-4 text-sm text-muted">Outlaw Tattoo Studios — Temecula</p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <Input label="Email" type="email" value={email} onChange={(e) => setEmail(e.target.value)} required autoComplete="email" />
          <Input label="Password" type="password" value={password} onChange={(e) => setPassword(e.target.value)} required autoComplete="current-password" />
          {error && <p className="rounded-lg border border-blood/30 bg-blood/10 px-3 py-2 text-sm text-blood-bright">{error}</p>}
          <Button type="submit" className="w-full" disabled={submitting}>
            {submitting ? 'Signing in…' : 'Sign In'}
          </Button>
        </form>

        <div className="mt-6 border-t border-edge pt-6 text-center">
          <p className="mb-3 text-xs text-muted">
            {isDemoMode ? 'No Supabase credentials detected' : 'Preview the portal without signing in'}
          </p>
          <Button variant="secondary" className="w-full" onClick={signInDemo}>
            Enter Demo Mode
          </Button>
        </div>

        {user && !isFounder && (
          <p className="mt-4 text-center text-sm text-blood-bright">Access denied — founder role required.</p>
        )}
      </div>
    </div>
  );
}
