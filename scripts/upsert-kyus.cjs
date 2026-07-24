/**
 * Upsert Kyus into CMS artists roster + portal_users/staff via service role REST.
 * Usage: node scripts/upsert-kyus.cjs
 */
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');

const env = Object.fromEntries(
  fs
    .readFileSync(path.join(__dirname, '..', 'outlaw-os', '.env'), 'utf8')
    .split(/\r?\n/)
    .filter(Boolean)
    .filter((l) => !l.startsWith('#'))
    .map((l) => {
      const i = l.indexOf('=');
      return [l.slice(0, i).trim(), l.slice(i + 1).trim()];
    }),
);

const base = env.VITE_SUPABASE_URL.replace(/\/$/, '');
const key = env.SUPABASE_SERVICE_ROLE_KEY;
if (!base || !key) {
  console.error('Missing VITE_SUPABASE_URL or SUPABASE_SERVICE_ROLE_KEY');
  process.exit(1);
}

const headers = {
  apikey: key,
  Authorization: `Bearer ${key}`,
  'Content-Type': 'application/json',
  Prefer: 'return=representation',
};

async function sb(pathname, opts = {}) {
  const res = await fetch(`${base}/rest/v1/${pathname}`, {
    ...opts,
    headers: { ...headers, ...(opts.headers || {}) },
  });
  const text = await res.text();
  let data = null;
  try {
    data = text ? JSON.parse(text) : null;
  } catch {
    data = text;
  }
  if (!res.ok) {
    const err = new Error(`${opts.method || 'GET'} ${pathname} → ${res.status}`);
    err.body = data;
    throw err;
  }
  return data;
}

const KYUS = {
  id: 'artist-kyus',
  name: 'Kyus',
  role: 'Tattoo Artist',
  phone: '(619) 909-3884',
  bio: 'Kyus is a tattoo artist at Outlaw Tattoo Studios, focused on custom work and clean execution in a professional studio environment. Follow @kyus.tattoos for recent pieces, or call / text to schedule a consultation and talk through your next tattoo.',
  image: '',
  photos: [],
  href: 'artisthtml/kyus.html',
  showOnHome: true,
};

(async () => {
  // --- CMS artists roster ---
  const rows = await sb("site_content?section=eq.artists&select=id,section,content");
  const row = rows?.[0];
  if (!row) throw new Error('No site_content artists row');

  const content = { ...(row.content || {}) };
  let roster = Array.isArray(content.roster) ? [...content.roster] : [];
  const chrisIdx = roster.findIndex((a) => /chris/i.test(a?.name || '') || a?.id === 'artist-chris');
  const kyusIdx = roster.findIndex((a) => /kyus/i.test(a?.name || '') || a?.id === 'artist-kyus');

  if (kyusIdx >= 0) {
    roster[kyusIdx] = { ...roster[kyusIdx], ...KYUS };
  } else if (chrisIdx >= 0) {
    roster[chrisIdx] = KYUS;
  } else {
    roster.push(KYUS);
  }

  // Drop any leftover Chris entries
  roster = roster.filter((a) => !/chris/i.test(a?.name || '') && a?.id !== 'artist-chris');

  content.roster = roster;
  if (typeof content.featured === 'string') {
    content.featured = content.featured.replace(/\bChris\b/gi, 'Kyus');
    if (!/\bKyus\b/i.test(content.featured)) {
      content.featured = content.featured.replace(/\s*,\s*$/, '') + ', Kyus';
    }
  } else if (Array.isArray(content.featured)) {
    content.featured = content.featured.map((n) => (/chris/i.test(n) ? 'Kyus' : n));
    if (!content.featured.some((n) => /kyus/i.test(n))) content.featured.push('Kyus');
  } else {
    content.featured = roster.map((a) => a.name).join(', ');
  }

  await sb(`site_content?id=eq.${encodeURIComponent(row.id)}`, {
    method: 'PATCH',
    body: JSON.stringify({ content, updated_at: new Date().toISOString() }),
  });
  console.log('CMS roster:', roster.map((a) => a.name).join(', '));

  // --- Staff ---
  const staffAll = await sb('staff?select=id,name,role,email,phone,is_active');
  let staff =
    staffAll.find((s) => /kyus/i.test(s.name)) ||
    staffAll.find((s) => /chris/i.test(s.name) && /artist/i.test(s.role || ''));

  if (staff && /chris/i.test(staff.name)) {
    const patched = await sb(`staff?id=eq.${encodeURIComponent(staff.id)}`, {
      method: 'PATCH',
      body: JSON.stringify({
        name: 'Kyus',
        role: 'artist',
        phone: '(619) 909-3884',
        email: staff.email || 'kyus@outlawtattoo.com',
        is_active: true,
      }),
    });
    staff = patched[0] || { ...staff, name: 'Kyus' };
    console.log('Renamed staff Chris → Kyus:', staff.id);
  } else if (!staff) {
    const id = crypto.randomUUID();
    const inserted = await sb('staff', {
      method: 'POST',
      headers: { Prefer: 'return=representation' },
      body: JSON.stringify({
        id,
        name: 'Kyus',
        role: 'artist',
        email: 'kyus@outlawtattoo.com',
        phone: '(619) 909-3884',
        commission_pct: 50,
        is_active: true,
        availability: {},
        permissions: {},
      }),
    });
    staff = inserted[0];
    console.log('Created staff:', staff.id);
  } else {
    await sb(`staff?id=eq.${encodeURIComponent(staff.id)}`, {
      method: 'PATCH',
      body: JSON.stringify({
        name: 'Kyus',
        role: 'artist',
        phone: '(619) 909-3884',
        is_active: true,
      }),
    });
    console.log('Updated staff:', staff.id);
  }

  // --- Portal user ---
  const users = await sb('portal_users?select=id,name,email,role,roles,staff_id,auth_user_id,is_active,phone');
  let user =
    users.find((u) => /kyus/i.test(u.name) || /kyus@/i.test(u.email || '')) ||
    users.find((u) => /chris/i.test(u.name) && (u.role === 'artist' || (u.roles || []).includes('artist')));

  const portalPayload = {
    name: 'Kyus',
    email: (user?.email && !/chris@/i.test(user.email) ? user.email : 'kyus@outlawtattoo.com').toLowerCase(),
    phone: '(619) 909-3884',
    role: 'artist',
    roles: ['artist'],
    is_active: true,
    staff_id: staff.id,
    notes: user?.notes || 'Tattoo artist — public page artisthtml/kyus.html',
  };

  if (user) {
    const patched = await sb(`portal_users?id=eq.${encodeURIComponent(user.id)}`, {
      method: 'PATCH',
      body: JSON.stringify(portalPayload),
    });
    user = patched[0] || user;
    console.log('Updated portal user:', user.id, user.email, 'auth=', !!user.auth_user_id);
  } else {
    const id = crypto.randomUUID();
    const inserted = await sb('portal_users', {
      method: 'POST',
      body: JSON.stringify({
        id,
        ...portalPayload,
        color: '#c4a574',
        permissions: {},
        created_at: new Date().toISOString(),
      }),
    });
    user = inserted[0];
    console.log('Created portal user:', user.id, user.email);
  }

  console.log('\nDone. Kyus is on the artists roster and linked as staff/portal artist.');
  console.log('Login: create Auth user for', portalPayload.email, 'then link in Users & Roles (or set password there).');
})().catch((e) => {
  console.error(e.message);
  if (e.body) console.error(JSON.stringify(e.body, null, 2));
  process.exit(1);
});
