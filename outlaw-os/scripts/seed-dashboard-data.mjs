import { createClient } from '@supabase/supabase-js';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';

const envPath = resolve(import.meta.dirname, '../.env');
const envRaw = readFileSync(envPath, 'utf8');
const env = Object.fromEntries(
  envRaw
    .split(/\r?\n/)
    .map((l) => l.match(/^([A-Z0-9_]+)=(.*)$/))
    .filter(Boolean)
    .map((m) => [m[1], m[2].trim().replace(/^['"]|['"]$/g, '')]),
);

const url = env.VITE_SUPABASE_URL || env.SUPABASE_URL;
const key = env.SUPABASE_SERVICE_ROLE_KEY;
if (!url || !key) {
  console.error('Missing Supabase URL or service role key');
  process.exit(1);
}

const sb = createClient(url, key, { auth: { persistSession: false } });

function iso(d) {
  return new Date(d).toISOString();
}

const now = Date.now();

const { data: staff, error: staffErr } = await sb
  .from('staff')
  .select('id,name,role,is_active')
  .eq('is_active', true);
if (staffErr) throw staffErr;

const artists = (staff || []).filter((s) => s.role === 'artist');
const piercers = (staff || []).filter((s) => s.role === 'piercer');
const a1 = artists[0]?.id || staff?.[0]?.id;
const a2 = artists[1]?.id || a1;
const p1 = piercers[0]?.id || a1;
if (!a1) throw new Error('No staff rows to attach appointments to');

const { count: customerCount } = await sb.from('customers').select('id', { count: 'exact', head: true });
if ((customerCount || 0) > 0) {
  console.log(`customers already present (${customerCount}) — skipping full seed`);
} else {
  const { data: customers, error: custErr } = await sb
    .from('customers')
    .insert([
      { name: 'Jordan Miles', email: 'jordan.miles@example.com', phone: '555-0101', loyalty_points: 120, internal_notes: 'Prefers blackwork' },
      { name: 'Sam Rivera', email: 'sam.rivera@example.com', phone: '555-0102', loyalty_points: 40, internal_notes: 'First sleeve in progress' },
      { name: 'Taylor Brooks', email: 'taylor.brooks@example.com', phone: '555-0103', loyalty_points: 80, internal_notes: 'Piercing regular' },
      { name: 'Casey Quinn', email: 'casey.quinn@example.com', phone: '555-0104', loyalty_points: 15, internal_notes: 'Consultation follow-up' },
      { name: 'Alex Morgan', email: 'alex.morgan@example.com', phone: '555-0105', loyalty_points: 200, internal_notes: 'VIP client' },
    ])
    .select();
  if (custErr) throw custErr;
  console.log('customers', customers.length);

  const c = customers;
  const { data: appts, error: apptErr } = await sb
    .from('appointments')
    .insert([
      {
        customer_id: c[0].id,
        staff_id: a1,
        service: 'Full sleeve session',
        kind: 'tattoo',
        starts_at: iso(now + 2 * 3600_000),
        duration_min: 180,
        status: 'confirmed',
        price: 450,
        deposit: 100,
        notes: 'Blackwork sleeve day 3',
      },
      {
        customer_id: c[1].id,
        staff_id: a2,
        service: 'Cover-up consult',
        kind: 'consultation',
        starts_at: iso(now + 26 * 3600_000),
        duration_min: 45,
        status: 'pending',
        price: 0,
        deposit: 0,
        notes: 'Bring reference photos',
      },
      {
        customer_id: c[2].id,
        staff_id: p1,
        service: 'Nostril piercing',
        kind: 'piercing',
        starts_at: iso(now - 3 * 3600_000),
        duration_min: 30,
        status: 'completed',
        price: 80,
        deposit: 0,
        notes: 'Healed well',
      },
      {
        customer_id: c[3].id,
        staff_id: a1,
        service: 'Walk-in flash',
        kind: 'tattoo',
        starts_at: iso(now - 3600_000),
        duration_min: 60,
        status: 'walk_in',
        price: 150,
        deposit: 0,
        notes: 'Flash sheet pick',
      },
      {
        customer_id: c[4].id,
        staff_id: a2,
        service: 'Realism portrait',
        kind: 'tattoo',
        starts_at: iso(now + 3 * 86400_000),
        duration_min: 240,
        status: 'confirmed',
        price: 800,
        deposit: 200,
        notes: 'Deposit paid',
      },
      {
        customer_id: c[0].id,
        staff_id: a1,
        service: 'Touch-up',
        kind: 'tattoo',
        starts_at: iso(now - 10 * 86400_000),
        duration_min: 60,
        status: 'completed',
        price: 100,
        deposit: 0,
        notes: '',
      },
    ])
    .select();
  if (apptErr) throw apptErr;
  console.log('appointments', appts.length);

  const { error: txErr } = await sb.from('transactions').insert([
    { kind: 'payment', amount: 450, method: 'card', customer_id: c[0].id, staff_id: a1, memo: 'Sleeve session', occurred_at: iso(now - 2 * 86400_000) },
    { kind: 'deposit', amount: 200, method: 'card', customer_id: c[4].id, staff_id: a2, memo: 'Portrait deposit', occurred_at: iso(now - 86400_000) },
    { kind: 'payment', amount: 80, method: 'cash', customer_id: c[2].id, staff_id: p1, memo: 'Nostril piercing', occurred_at: iso(now - 3 * 3600_000) },
    { kind: 'payment', amount: 150, method: 'card', customer_id: c[3].id, staff_id: a1, memo: 'Walk-in flash', occurred_at: iso(now - 3600_000) },
    { kind: 'payment', amount: 320, method: 'card', customer_id: c[1].id, staff_id: a2, memo: 'Prior session', occurred_at: iso(now - 20 * 86400_000) },
    { kind: 'expense', amount: 95, method: 'card', memo: 'Ink supply restock', occurred_at: iso(now - 3 * 86400_000) },
    { kind: 'gift_card', amount: 100, method: 'card', customer_id: c[4].id, memo: 'Gift card sale', occurred_at: iso(now - 5 * 86400_000) },
  ]);
  if (txErr) throw txErr;
  console.log('transactions ok');

  const { error: msgErr } = await sb.from('messages').insert([
    { customer_id: c[0].id, direction: 'inbound', body: 'Can we move Thursday to 2pm?', is_read: false },
    { customer_id: c[1].id, direction: 'inbound', body: 'I have the cover-up photos ready.', is_read: false },
    { customer_id: c[4].id, direction: 'outbound', body: 'Deposit received — see you Saturday.', is_read: true },
  ]);
  if (msgErr) throw msgErr;
  console.log('messages ok');

  const { error: gcErr } = await sb.from('gift_cards').insert([
    { code: 'OUTLAW-WELCOME', initial_amount: 100, balance: 100, issued_to: c[4].id },
    { code: 'OUTLAW-FLASH50', initial_amount: 50, balance: 25, issued_to: c[3].id },
  ]);
  if (gcErr) throw gcErr;
  console.log('gift cards ok');

  await sb.from('shop_activity').insert([
    { type: 'appointment', message: 'Confirmed Full sleeve session for Jordan Miles', occurred_at: iso(now - 30 * 60_000) },
    { type: 'customer', message: 'New client on file: Casey Quinn', occurred_at: iso(now - 2 * 3600_000) },
    { type: 'finance', message: 'Payment recorded — $150 walk-in flash', occurred_at: iso(now - 3600_000) },
  ]);
}

const { data: inv } = await sb
  .from('inventory_items')
  .select('id,name,stock,low_threshold')
  .order('stock', { ascending: true })
  .limit(3);
for (const item of inv || []) {
  const stock = Math.max(0, (item.low_threshold ?? 5) - 2);
  await sb.from('inventory_items').update({ stock }).eq('id', item.id);
  console.log('low stock', item.name, '->', stock);
}

const summary = {};
for (const t of ['customers', 'appointments', 'transactions', 'messages', 'inventory_items', 'gift_cards']) {
  const { count } = await sb.from(t).select('id', { count: 'exact', head: true });
  summary[t] = count;
}
console.log('summary', summary);
