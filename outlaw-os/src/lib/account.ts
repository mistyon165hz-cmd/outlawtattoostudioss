/** Local account profile overlay (works in demo + Supabase). */

export interface AccountProfile {
  name: string;
  email: string;
  roleLabel: string;
  avatarUrl: string;
  phone: string;
  title: string;
}

const KEY = 'outlaw-os-account-profile-v1';

export const defaultAccountProfile = (email = 'founder@outlawtattoo.com'): AccountProfile => ({
  name: 'Brandon Fuller',
  email,
  roleLabel: 'Founder',
  avatarUrl: '/images/Outlawtattoo-PR.png',
  phone: '(951) 412-8517',
  title: 'Owner · Outlaw Tattoo Studios',
});

export function loadAccountProfile(fallbackEmail?: string): AccountProfile {
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return defaultAccountProfile(fallbackEmail);
    return { ...defaultAccountProfile(fallbackEmail), ...JSON.parse(raw) };
  } catch {
    return defaultAccountProfile(fallbackEmail);
  }
}

export function saveAccountProfile(profile: AccountProfile) {
  localStorage.setItem(KEY, JSON.stringify(profile));
  window.dispatchEvent(new CustomEvent('outlaw-account-updated', { detail: profile }));
}

export function initials(name: string) {
  return name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((p) => p[0]?.toUpperCase() ?? '')
    .join('') || '?';
}
