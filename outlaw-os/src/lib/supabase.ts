import { createClient, type SupabaseClient } from '@supabase/supabase-js';

const url = import.meta.env.VITE_SUPABASE_URL as string | undefined;
const anonKey = import.meta.env.VITE_SUPABASE_ANON_KEY as string | undefined;

/** Null when env vars are absent — the app then runs in demo mode with sample data. */
export const supabase: SupabaseClient | null =
  url && anonKey ? createClient(url, anonKey) : null;

export const isDemoMode = supabase === null;

const DEMO_KEY = 'outlaw-os-demo-session';

/** True when there are no Supabase credentials OR the user entered Demo Mode. */
export function usingDemoData(): boolean {
  if (isDemoMode) return true;
  try {
    return localStorage.getItem(DEMO_KEY) === '1';
  } catch {
    return false;
  }
}
