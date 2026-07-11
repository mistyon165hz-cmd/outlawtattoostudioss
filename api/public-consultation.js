/**
 * Public website consultation booking → portal appointments.
 * POST /api/public-consultation
 * No auth required. Uses service role server-side only.
 *
 * Body: { name, email, phone?, preferred_date?, artist?, placement?, size?, description }
 */

function json(res, status, body) {
  res.statusCode = status;
  res.setHeader('Content-Type', 'application/json');
  res.setHeader('Cache-Control', 'no-store');
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');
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

function clean(s) {
  return String(s || '').trim();
}

function startsAtFromPreferred(preferred) {
  if (preferred) {
    const d = new Date(`${preferred}T12:00:00`);
    if (!Number.isNaN(d.getTime()) && d.getTime() > Date.now() - 86400000) {
      return d.toISOString();
    }
  }
  const fallback = new Date();
  fallback.setDate(fallback.getDate() + 1);
  fallback.setHours(12, 0, 0, 0);
  return fallback.toISOString();
}

module.exports = async function handler(req, res) {
  if (req.method === 'OPTIONS') {
    return json(res, 204, {});
  }
  if (req.method !== 'POST') {
    return json(res, 405, { error: 'Method not allowed' });
  }

  const base = process.env.SUPABASE_URL || process.env.VITE_SUPABASE_URL;
  const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!base || !serviceKey) {
    return json(res, 500, { error: 'Booking is temporarily unavailable. Please call the shop.' });
  }

  let body;
  try {
    body = await readBody(req);
  } catch {
    return json(res, 400, { error: 'Invalid request body' });
  }

  const name = clean(body.name);
  const email = clean(body.email).toLowerCase();
  const phone = clean(body.phone);
  const artist = clean(body.artist);
  const placement = clean(body.placement);
  const size = clean(body.size);
  const description = clean(body.description);
  const preferredDate = clean(body.preferred_date);

  if (!name || name.length < 2) return json(res, 400, { error: 'Please enter your name.' });
  if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return json(res, 400, { error: 'Please enter a valid email.' });
  }
  if (!description || description.length < 5) {
    return json(res, 400, { error: 'Please describe your tattoo idea.' });
  }

  // Find or create customer
  let customerId = null;
  const existing = await sbFetch(
    `${base}/rest/v1/customers?email=eq.${encodeURIComponent(email)}&select=id,name,phone&limit=1`,
    { token: serviceKey, apikey: serviceKey },
  );
  if (existing.ok && existing.data?.[0]?.id) {
    customerId = existing.data[0].id;
    const patch = {};
    if (phone && !existing.data[0].phone) patch.phone = phone;
    if (name && existing.data[0].name !== name) patch.name = name;
    if (Object.keys(patch).length) {
      await sbFetch(`${base}/rest/v1/customers?id=eq.${encodeURIComponent(customerId)}`, {
        method: 'PATCH',
        token: serviceKey,
        apikey: serviceKey,
        prefer: 'return=minimal',
        body: patch,
      });
    }
  } else {
    const created = await sbFetch(`${base}/rest/v1/customers`, {
      method: 'POST',
      token: serviceKey,
      apikey: serviceKey,
      prefer: 'return=representation',
      body: {
        name,
        email,
        phone: phone || null,
        loyalty_points: 0,
        internal_notes: 'Created from public website consultation form.',
      },
    });
    if (!created.ok || !created.data?.[0]?.id) {
      return json(res, 500, {
        error: created.data?.message || 'Could not save your contact info. Please call the shop.',
      });
    }
    customerId = created.data[0].id;
  }

  // Optional artist → staff match
  let staffId = null;
  if (artist) {
    const staffRes = await sbFetch(
      `${base}/rest/v1/staff?is_active=eq.true&select=id,name`,
      { token: serviceKey, apikey: serviceKey },
    );
    if (staffRes.ok && Array.isArray(staffRes.data)) {
      const needle = artist.toLowerCase();
      const hit =
        staffRes.data.find((s) => String(s.name || '').toLowerCase() === needle) ||
        staffRes.data.find((s) => {
          const n = String(s.name || '').toLowerCase();
          return n.includes(needle.split(/\s+/)[0]) || needle.includes(n.split(/\s+/)[0]);
        });
      if (hit) staffId = hit.id;
    }
  }

  const noteParts = [
    'Website consultation request',
    artist ? `Preferred artist: ${artist}` : null,
    phone ? `Phone: ${phone}` : null,
    placement ? `Placement: ${placement}` : null,
    size ? `Size: ${size}` : null,
    preferredDate ? `Preferred date: ${preferredDate}` : null,
    '',
    description,
  ].filter((p) => p !== null);

  const appointment = {
    customer_id: customerId,
    staff_id: staffId,
    service: artist ? `Consultation — ${artist}` : 'Consultation',
    kind: 'consultation',
    starts_at: startsAtFromPreferred(preferredDate),
    duration_min: 30,
    status: 'pending',
    price: 0,
    deposit: 0,
    notes: noteParts.join('\n'),
  };

  const appt = await sbFetch(`${base}/rest/v1/appointments`, {
    method: 'POST',
    token: serviceKey,
    apikey: serviceKey,
    prefer: 'return=representation',
    body: appointment,
  });

  if (!appt.ok || !appt.data?.[0]?.id) {
    return json(res, 500, {
      error: appt.data?.message || 'Could not create consultation. Please call the shop.',
    });
  }

  // Best-effort activity ping for the portal live feed
  await sbFetch(`${base}/rest/v1/shop_activity`, {
    method: 'POST',
    token: serviceKey,
    apikey: serviceKey,
    prefer: 'return=minimal',
    body: {
      type: 'consultation',
      message: `New website consultation from ${name}${artist ? ` · ${artist}` : ''}`,
      occurred_at: new Date().toISOString(),
    },
  }).catch(() => {});

  return json(res, 200, {
    ok: true,
    appointment_id: appt.data[0].id,
    message: 'Consultation request received. The studio will follow up soon.',
  });
};
