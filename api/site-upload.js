/**
 * Upload an image for Site Content into the public site-media storage bucket.
 *
 * POST /api/site-upload
 * Authorization: Bearer <portal access token>
 * Body: { folder?, fileName, contentType, data }  // data = base64 (optionally data-URL prefixed)
 */

function json(res, status, body) {
  res.statusCode = status;
  res.setHeader('Content-Type', 'application/json');
  res.setHeader('Cache-Control', 'no-store');
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Headers', 'authorization, content-type');
  res.setHeader('Access-Control-Allow-Methods', 'POST, OPTIONS');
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

async function sbFetch(url, { method = 'GET', token, apikey, body, headers: extra } = {}) {
  const headers = {
    apikey,
    Authorization: `Bearer ${token}`,
    ...(extra || {}),
  };
  if (body !== undefined && !headers['Content-Type'] && !(body instanceof Buffer)) {
    headers['Content-Type'] = 'application/json';
  }
  const res = await fetch(url, {
    method,
    headers,
    body: body instanceof Buffer ? body : body !== undefined ? JSON.stringify(body) : undefined,
  });
  const text = await res.text();
  let data = null;
  try {
    data = text ? JSON.parse(text) : null;
  } catch {
    data = text;
  }
  return { ok: res.ok, status: res.status, data, text };
}

function safeName(name) {
  return String(name || 'image')
    .toLowerCase()
    .replace(/[^a-z0-9._-]+/g, '-')
    .replace(/-+/g, '-')
    .replace(/^-|-$/g, '')
    .slice(0, 80) || 'image';
}

function decodeBase64(data) {
  const raw = String(data || '');
  const comma = raw.indexOf(',');
  const b64 = raw.startsWith('data:') && comma >= 0 ? raw.slice(comma + 1) : raw;
  return Buffer.from(b64, 'base64');
}

async function ensureBucket(base, serviceKey) {
  const listed = await sbFetch(`${base}/storage/v1/bucket/site-media`, {
    token: serviceKey,
    apikey: serviceKey,
  });
  if (listed.ok) return;
  await sbFetch(`${base}/storage/v1/bucket`, {
    method: 'POST',
    token: serviceKey,
    apikey: serviceKey,
    body: {
      id: 'site-media',
      name: 'site-media',
      public: true,
      file_size_limit: 5242880,
      allowed_mime_types: ['image/jpeg', 'image/png', 'image/webp', 'image/gif', 'image/svg+xml'],
    },
  });
}

async function callerCanEditContent(base, serviceKey, userId) {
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
  const roles = Array.isArray(row.roles) ? row.roles : [row.role].filter(Boolean);
  if (roles.includes('founder') || roles.includes('manager')) return true;
  const perms = row.permissions || {};
  return perms.content === true || perms.content?.edit === true || perms.content?.write === true;
}

export default async function handler(req, res) {
  if (req.method === 'OPTIONS') return json(res, 204, {});
  if (req.method !== 'POST') return json(res, 405, { error: 'Method not allowed' });

  const base = (process.env.SUPABASE_URL || process.env.VITE_SUPABASE_URL || '').replace(/\/$/, '');
  const anon = process.env.SUPABASE_ANON_KEY || process.env.VITE_SUPABASE_ANON_KEY || '';
  const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY || '';
  if (!base || !anon || !serviceKey) {
    return json(res, 500, { error: 'Server missing Supabase env vars' });
  }

  const auth = req.headers.authorization || '';
  const token = auth.startsWith('Bearer ') ? auth.slice(7) : '';
  if (!token) return json(res, 401, { error: 'Sign in required' });

  try {
    const userRes = await sbFetch(`${base}/auth/v1/user`, { token, apikey: anon });
    if (!userRes.ok || !userRes.data?.id) return json(res, 401, { error: 'Invalid session' });
    const allowed = await callerCanEditContent(base, serviceKey, userRes.data.id);
    if (!allowed) return json(res, 403, { error: 'You do not have permission to upload site images' });

    const body = await readBody(req);
    const contentType = String(body.contentType || 'image/jpeg');
    if (!contentType.startsWith('image/')) return json(res, 400, { error: 'Only image uploads are allowed' });
    if (!body.data) return json(res, 400, { error: 'Missing image data' });

    const bytes = decodeBase64(body.data);
    if (!bytes.length) return json(res, 400, { error: 'Empty image' });
    if (bytes.length > 5 * 1024 * 1024) return json(res, 400, { error: 'Image must be under 5MB' });

    const folder = String(body.folder || 'general')
      .toLowerCase()
      .replace(/[^a-z0-9_-]+/g, '-')
      .slice(0, 40) || 'general';
    const fileName = safeName(body.fileName || 'image.jpg');
    const path = `${folder}/${Date.now()}-${fileName}`;

    await ensureBucket(base, serviceKey);

    const upload = await sbFetch(`${base}/storage/v1/object/site-media/${path}`, {
      method: 'POST',
      token: serviceKey,
      apikey: serviceKey,
      headers: {
        'Content-Type': contentType,
        'x-upsert': 'true',
      },
      body: bytes,
    });
    if (!upload.ok) {
      return json(res, 500, { error: upload.data?.message || upload.data?.error || 'Upload failed' });
    }

    const publicUrl = `${base}/storage/v1/object/public/site-media/${path}`;
    return json(res, 200, { url: publicUrl, path });
  } catch (e) {
    return json(res, 500, { error: e instanceof Error ? e.message : 'Upload failed' });
  }
}
