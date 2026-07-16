/** Stable IDs for demo store vs real UUIDs for Supabase. */

import { usingDemoData } from './supabase';
import { uid } from './store';

/** Use prefixed demo ids locally; real UUIDs for Postgres uuid columns. */
export function nextId(prefix = 'id'): string {
  if (usingDemoData()) return uid(prefix);
  if (typeof crypto !== 'undefined' && 'randomUUID' in crypto) {
    return crypto.randomUUID();
  }
  return uid(prefix);
}
