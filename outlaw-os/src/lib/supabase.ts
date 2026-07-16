import { createClient, type SupabaseClient } from '@supabase/supabase-js';
import { resolveSupabaseCredentials } from './supabasePublicDefaults';

const { url, anonKey } = resolveSupabaseCredentials(import.meta.env);

/** Null only when credentials cannot be resolved — otherwise connects to Supabase. */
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
