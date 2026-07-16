/**
 * Shared Supabase public credentials for Outlaw Tattoo Studios.
 * Used by the static site (cms-config.js), Vercel build, and the portal when Vite env vars are absent.
 *
 * Override at build time with VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY (or VITE_SUPABASE_PUBLISHABLE_KEY).
 */

export const SUPABASE_PUBLIC_URL = 'https://pijqxvgzfmgzttxywcle.supabase.co';

export const SUPABASE_PUBLIC_ANON_KEY =
  'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InBpanF4dmd6Zm1nenR0eHl3Y2xlIiwicm9sZSI6ImFub24iLCJpYXQiOjE3ODM2NTU5NzUsImV4cCI6MjA5OTIzMTk3NX0.fqGuTqhEZZ2qzDFS1OihFU26hENynMWYViK4HVgYJ7A';

function isPlaceholder(value) {
  if (!value || typeof value !== 'string') return true;
  const v = value.trim();
  if (!v) return true;
  return (
    v.includes('your-project') ||
    v.includes('your-anon') ||
    v.includes('your-key') ||
    v.startsWith('sb_publishable_your')
  );
}

/** Resolve URL + anon key from env, falling back to project defaults. */
export function resolveSupabasePublic(env = process.env) {
  const urlRaw = env.VITE_SUPABASE_URL || env.SUPABASE_URL;
  const keyRaw =
    env.VITE_SUPABASE_ANON_KEY ||
    env.VITE_SUPABASE_PUBLISHABLE_KEY ||
    env.SUPABASE_ANON_KEY;

  return {
    url: isPlaceholder(urlRaw) ? SUPABASE_PUBLIC_URL : urlRaw.trim().replace(/\/$/, ''),
    anonKey: isPlaceholder(keyRaw) ? SUPABASE_PUBLIC_ANON_KEY : keyRaw.trim(),
    fromEnv: !isPlaceholder(urlRaw) && !isPlaceholder(keyRaw),
  };
}

/** Emit browser cms-config.js contents. */
export function formatCmsConfigJs({ url, anonKey }) {
  return `/* Public Supabase config for Site Content hydration (anon key is safe for browsers). */
window.OUTLAW_CMS = {
  url: ${JSON.stringify(url)},
  anonKey: ${JSON.stringify(anonKey)},
};
`;
}
