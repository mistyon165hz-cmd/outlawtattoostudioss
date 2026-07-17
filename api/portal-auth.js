/**
 * Create or update a Supabase Auth login for a portal user.
 * Founder-only. Uses the service role key (server-side only).
 *
 * POST /api/portal-auth
 * Authorization: Bearer <founder access token>
 * Body: { email, password, name?, portal_user_id? }
 */

const SUPABASE_PUBLIC_URL = 'https://pijqxvgzfmgzttxywcle.supabase.co';
const SUPABASE_PUBLIC_ANON_KEY =
  'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InBianF4dmd6Zm1nenR0eHl3Y2xlIiwicm9sZSI6ImFub24iLCJpYXQiOjE3ODM2NTU5NzUsImV4cCI6MjA5OTIzMTk3NX0.fqGuTqhEZZ2qzDFS1OihFU26hENynMWYViK4HVgYJ7A';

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

function resolveSupabasePublic(env = process.env) {
  const urlRaw = env.VITE_SUPABASE_URL || env.SUPABASE_URL;
  const keyRaw =
    env.VITE_SUPABASE_ANON_KEY ||
    env.VITE_SUPABASE_PUBLISHABLE_KEY ||
    env.SUPABASE_ANON_KEY;
  return {
    url: isPlaceholder(urlRaw) ? SUPABASE_PUBLIC_URL : urlRaw.trim().replace(/\/$/, ''),
    anonKey: isPlaceholder(keyRaw) ? SUPABASE_PUBLIC_ANON_KEY : keyRaw.trim(),
  };
}

function json(res, status, body) {
  res.statusCode = status;
  res.setHeader('Content-Type', 'application/json');
  res.setHeader('Cache-Control', 'no-store');
  res.end(JSON.stringify(body));
}

function readBody(req) {
  return new Promise((resolve, reject) => {
    const chunks = [];
    req.on('data', (c) => chunks.push(c));
    req.on('end', () => {
      try {
        const raw = Buffer.concat(chunks).toString('utf8') || '{}';
        resolve(JSON.parse(raw));
      } catch (e) {
        reject(e);
      }
    });
    req.on('error', reject);
  });
}

async function sbFetch(url, { method = 'GET', token, apikey, body, prefer } = {}) {
  const headers = {
    apikey,
    Authorization: `Bearer ${token}`,
  };
  if (body !== undefined) headers['Content-Type'] = 'application/json';
  if (prefer) headers.Prefer = prefer;
  const res = await fetch(url, {
    method,
    headers,
    body: body !== undefined ? JSON.stringify(body) : undefined,
  });
  const text = await res.text();
  let data = null;
  try {
    data = text ? JSON.parse(text) : null;
  } catch {
    data = text;
  }
  return { ok: res.ok, status: res.status, data };
}

async function findAuthUserByEmail(base, serviceKey, email) {
  // Paginate admin users until we find the email (shops are small).
  for (let page = 1; page <= 20; page += 1) {
    const { ok, data } = await sbFetch(
      `${base}/auth/v1/admin/users?page=${page}&per_page=200`,
      { token: serviceKey, apikey: serviceKey },
    );
    if (!ok || !data?.users?.length) return null;
    const hit = data.users.find((u) => (u.email || '').toLowerCase() === email);
    if (hit) return hit;
    if (data.users.length < 200) return null;
  }
  return null;
}

async function callerMayManageUsers(base, serviceKey, userId) {
  const profile = await sbFetch(
    `${base}/rest/v1/profiles?id=eq.${userId}&select=role`,
    { token: serviceKey, apikey: serviceKey },
  );
  if (profile.ok && profile.data?.[0]?.role === 'founder') return true;

  const portal = await sbFetch(
    `${base}/rest/v1/portal_users?auth_user_id=eq.${userId}&select=roles,role,permissions,is_active&limit=1`,
    { token: serviceKey, apikey: serviceKey },
  );
  const row = portal.ok ? portal.data?.[0] : null;
  if (!row || row.is_active === false) return false;
  const roles = Array.isArray(row.roles) && row.roles.length ? row.roles : [row.role];
  if (roles.includes('founder')) return true;
  return Boolean(row.permissions?.users);
}

module.exports = async function handler(req, res) {
  if (req.method === 'OPTIONS') {
    res.statusCode = 204;
    res.setHeader('Access-Control-Allow-Methods', 'POST, OPTIONS');
    res.setHeader('Access-Control-Allow-Headers', 'Authorization, Content-Type');
    res.end();
    return;
  }

  if (req.method !== 'POST') {
    return json(res, 405, { error: 'Method not allowed' });
  }

  const resolved = resolveSupabasePublic(process.env);
  const base = resolved.url;
  const anonKey = resolved.anonKey;
  const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY || '';

  if (!base || !anonKey || !serviceKey) {
    return json(res, 500, {
      error: 'Server login setup is not configured. Add SUPABASE_SERVICE_ROLE_KEY on Vercel.',
    });
  }

  const authHeader = req.headers.authorization || '';
  const accessToken = authHeader.startsWith('Bearer ') ? authHeader.slice(7).trim() : '';
  if (!accessToken) return json(res, 401, { error: 'Sign in required' });

  let body;
  try {
    body = await readBody(req);
  } catch {
    return json(res, 400, { error: 'Invalid JSON body' });
  }

  const email = String(body.email || '').trim().toLowerCase();
  const password = String(body.password || '');
  const name = String(body.name || '').trim();
  const portalUserId = body.portal_user_id ? String(body.portal_user_id) : '';

  if (!email || !email.includes('@')) return json(res, 400, { error: 'Valid email is required' });
  if (password.length < 8) return json(res, 400, { error: 'Password must be at least 8 characters' });

  const me = await sbFetch(`${base}/auth/v1/user`, {
    token: accessToken,
    apikey: anonKey,
  });
  if (!me.ok || !me.data?.id) return json(res, 401, { error: 'Invalid or expired session' });

  const allowed = await callerMayManageUsers(base, serviceKey, me.data.id);
  if (!allowed) return json(res, 403, { error: 'Only founders (or Users managers) can create portal logins' });

  let authUser = await findAuthUserByEmail(base, serviceKey, email);
  let created = false;

  if (!authUser) {
    const createdRes = await sbFetch(`${base}/auth/v1/admin/users`, {
      method: 'POST',
      token: serviceKey,
      apikey: serviceKey,
      body: {
        email,
        password,
        email_confirm: true,
        user_metadata: { full_name: name || email.split('@')[0] },
      },
    });
    if (!createdRes.ok) {
      const msg =
        createdRes.data?.msg ||
        createdRes.data?.error_description ||
        createdRes.data?.message ||
        'Could not create Auth user';
      // Race: user appeared between lookup and create
      if (/already|registered|exists/i.test(String(msg))) {
        authUser = await findAuthUserByEmail(base, serviceKey, email);
      }
      if (!authUser) return json(res, 400, { error: String(msg) });
    } else {
      authUser = createdRes.data;
      created = true;
    }
  }

  if (!authUser?.id) return json(res, 500, { error: 'Auth user missing after create' });

  // Always set/reset password so founder-chosen password is what they use
  const pwdRes = await sbFetch(`${base}/auth/v1/admin/users/${authUser.id}`, {
    method: 'PUT',
    token: serviceKey,
    apikey: serviceKey,
    body: {
      password,
      email_confirm: true,
      user_metadata: {
        ...(authUser.user_metadata || {}),
        full_name: name || authUser.user_metadata?.full_name || email.split('@')[0],
      },
    },
  });
  if (!pwdRes.ok) {
    const msg = pwdRes.data?.msg || pwdRes.data?.message || 'Could not set password';
    return json(res, 400, { error: String(msg) });
  }

  // Upsert profile
  await sbFetch(`${base}/rest/v1/profiles`, {
    method: 'POST',
    token: serviceKey,
    apikey: serviceKey,
    prefer: 'resolution=merge-duplicates,return=minimal',
    body: {
      id: authUser.id,
      full_name: name || email.split('@')[0],
      email,
      role: 'staff',
    },
  });

  // Link portal_users row — remove trigger clones first so unique auth_user_id is free
  if (portalUserId) {
    await sbFetch(
      `${base}/rest/v1/portal_users?auth_user_id=eq.${encodeURIComponent(authUser.id)}&id=neq.${encodeURIComponent(portalUserId)}`,
      {
        method: 'DELETE',
        token: serviceKey,
        apikey: serviceKey,
        prefer: 'return=minimal',
      },
    );

    const link = await sbFetch(`${base}/rest/v1/portal_users?id=eq.${encodeURIComponent(portalUserId)}`, {
      method: 'PATCH',
      token: serviceKey,
      apikey: serviceKey,
      prefer: 'return=representation',
      body: {
        auth_user_id: authUser.id,
        email,
        ...(name ? { name } : {}),
      },
    });
    if (!link.ok) {
      // Last resort: clear auth link on any other row, then retry once
      await sbFetch(
        `${base}/rest/v1/portal_users?auth_user_id=eq.${encodeURIComponent(authUser.id)}&id=neq.${encodeURIComponent(portalUserId)}`,
        {
          method: 'PATCH',
          token: serviceKey,
          apikey: serviceKey,
          prefer: 'return=minimal',
          body: { auth_user_id: null },
        },
      );
      const retry = await sbFetch(`${base}/rest/v1/portal_users?id=eq.${encodeURIComponent(portalUserId)}`, {
        method: 'PATCH',
        token: serviceKey,
        apikey: serviceKey,
        prefer: 'return=representation',
        body: {
          auth_user_id: authUser.id,
          email,
          ...(name ? { name } : {}),
        },
      });
      if (!retry.ok) {
        return json(res, 400, {
          error: retry.data?.message || link.data?.message || 'Auth user created, but linking to portal user failed',
          auth_user_id: authUser.id,
        });
      }
    }
  } else {
    // Link by email if a portal row exists without auth_user_id
    await sbFetch(
      `${base}/rest/v1/portal_users?email=eq.${encodeURIComponent(email)}&auth_user_id=is.null`,
      {
        method: 'PATCH',
        token: serviceKey,
        apikey: serviceKey,
        prefer: 'return=minimal',
        body: { auth_user_id: authUser.id },
      },
    );
  }

  return json(res, 200, {
    ok: true,
    created,
    auth_user_id: authUser.id,
    email,
    message: created
      ? 'Portal login created — they can sign in with this email and password.'
      : 'Portal login updated — password set for this account.',
  });
};
