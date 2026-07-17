/**
 * Production Supabase project — keep in sync with config/supabase-public.defaults.js
 * and js/cms-config.js (local dev without a build).
 */
export const SUPABASE_PUBLIC_URL = 'https://pijqxvgzfmgzttxywcle.supabase.co';

export const SUPABASE_PUBLIC_ANON_KEY =
  'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InBpanF4dmd6Zm1nenR0eHl3Y2xlIiwicm9sZSI6ImFub24iLCJpYXQiOjE3ODM2NTU5NzUsImV4cCI6MjA5OTIzMTk3NX0.fqGuTqhEZZ2qzDFS1OihFU26hENynMWYViK4HVgYJ7A';

function isPlaceholder(value: string | undefined): boolean {
  if (!value?.trim()) return true;
  const v = value.trim();
  return (
    v.includes('your-project') ||
    v.includes('your-anon') ||
    v.includes('your-key') ||
    v.startsWith('sb_publishable_your')
  );
}

export function resolveSupabaseCredentials(env: ImportMetaEnv): { url: string; anonKey: string } {
  const urlRaw = env.VITE_SUPABASE_URL;
  const keyRaw = env.VITE_SUPABASE_ANON_KEY || env.VITE_SUPABASE_PUBLISHABLE_KEY;

  const url = isPlaceholder(urlRaw) ? SUPABASE_PUBLIC_URL : urlRaw!.trim().replace(/\/$/, '');
  const anonKey = isPlaceholder(keyRaw) ? SUPABASE_PUBLIC_ANON_KEY : keyRaw!.trim();

  return { url, anonKey };
}
