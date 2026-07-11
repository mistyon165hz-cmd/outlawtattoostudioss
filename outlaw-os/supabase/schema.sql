-- ═══════════════════════════════════════════════════════════════
-- OUTLAW OS — Supabase schema + Row Level Security
-- Run this in the Supabase SQL editor (or `supabase db push`).
-- Only users whose profile role = 'founder' can touch any data.
-- ═══════════════════════════════════════════════════════════════

-- ── Profiles (mirrors auth.users) ──────────────────────────────
create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  full_name text not null default '',
  role text not null default 'staff' check (role in ('founder', 'staff')),
  created_at timestamptz not null default now()
);

-- Auto-create a profile row whenever a user signs up.
create or replace function public.handle_new_user()
returns trigger
language plpgsql security definer set search_path = public as $$
begin
  insert into public.profiles (id, full_name)
  values (new.id, coalesce(new.raw_user_meta_data->>'full_name', ''));
  return new;
end; $$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- Helper used by every policy below.
create or replace function public.is_founder()
returns boolean
language sql stable security definer set search_path = public as $$
  select exists (
    select 1 from public.profiles
    where id = auth.uid() and role = 'founder'
  );
$$;

-- ── Core tables ────────────────────────────────────────────────
create table if not exists public.staff (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  role text not null check (role in ('artist', 'piercer', 'front_desk')),
  email text,
  phone text,
  commission_pct numeric(5,2) not null default 50,
  is_active boolean not null default true,
  availability jsonb not null default '{}'::jsonb,
  permissions jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);

create table if not exists public.customers (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  email text,
  phone text,
  birthday date,
  loyalty_points int not null default 0,
  internal_notes text not null default '',
  created_at timestamptz not null default now()
);

create table if not exists public.appointments (
  id uuid primary key default gen_random_uuid(),
  customer_id uuid references public.customers(id) on delete set null,
  staff_id uuid references public.staff(id) on delete set null,
  service text not null,
  kind text not null check (kind in ('tattoo', 'piercing', 'consultation')),
  starts_at timestamptz not null,
  duration_min int not null default 60,
  status text not null default 'pending'
    check (status in ('pending', 'confirmed', 'completed', 'cancelled', 'walk_in', 'waitlist', 'no_show')),
  price numeric(10,2),
  deposit numeric(10,2) not null default 0,
  notes text not null default '',
  created_at timestamptz not null default now()
);

create table if not exists public.service_records (
  id uuid primary key default gen_random_uuid(),
  customer_id uuid not null references public.customers(id) on delete cascade,
  staff_id uuid references public.staff(id) on delete set null,
  kind text not null check (kind in ('tattoo', 'piercing')),
  description text not null,
  performed_on date not null,
  price numeric(10,2) not null default 0
);

create table if not exists public.documents (
  id uuid primary key default gen_random_uuid(),
  customer_id uuid not null references public.customers(id) on delete cascade,
  kind text not null check (kind in ('waiver', 'medical_form', 'consent')),
  title text not null,
  storage_path text,
  signed_on date,
  created_at timestamptz not null default now()
);

create table if not exists public.messages (
  id uuid primary key default gen_random_uuid(),
  customer_id uuid not null references public.customers(id) on delete cascade,
  direction text not null check (direction in ('inbound', 'outbound')),
  body text not null,
  is_read boolean not null default false,
  created_at timestamptz not null default now()
);

create table if not exists public.suppliers (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  contact_name text,
  email text,
  phone text,
  notes text not null default ''
);

create table if not exists public.inventory_items (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  department text not null check (department in ('tattoo', 'piercing', 'retail')),
  category text not null,
  stock int not null default 0,
  low_threshold int not null default 5,
  unit text not null default 'unit',
  unit_cost numeric(10,2) not null default 0,
  supplier_id uuid references public.suppliers(id) on delete set null
);

create table if not exists public.transactions (
  id uuid primary key default gen_random_uuid(),
  kind text not null check (kind in ('payment', 'deposit', 'refund', 'gift_card', 'expense', 'payroll')),
  amount numeric(10,2) not null,
  method text,
  customer_id uuid references public.customers(id) on delete set null,
  staff_id uuid references public.staff(id) on delete set null,
  appointment_id uuid references public.appointments(id) on delete set null,
  memo text not null default '',
  occurred_at timestamptz not null default now()
);

create table if not exists public.gift_cards (
  id uuid primary key default gen_random_uuid(),
  code text not null unique,
  initial_amount numeric(10,2) not null,
  balance numeric(10,2) not null,
  issued_to uuid references public.customers(id) on delete set null,
  created_at timestamptz not null default now()
);

create table if not exists public.campaigns (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  kind text not null check (kind in ('email', 'announcement', 'promotion', 'referral', 'birthday', 'flash_event', 'loyalty', 'review_request')),
  status text not null default 'draft' check (status in ('draft', 'scheduled', 'sent', 'active', 'ended')),
  subject text,
  body text,
  scheduled_for timestamptz,
  stats jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);

create table if not exists public.site_content (
  id uuid primary key default gen_random_uuid(),
  section text not null unique,
  content jsonb not null default '{}'::jsonb,
  updated_at timestamptz not null default now()
);

create table if not exists public.vacation_requests (
  id uuid primary key default gen_random_uuid(),
  staff_id uuid not null references public.staff(id) on delete cascade,
  starts_on date not null,
  ends_on date not null,
  status text not null default 'pending' check (status in ('pending', 'approved', 'denied')),
  reason text not null default '',
  created_at timestamptz not null default now()
);

create table if not exists public.portal_users (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  email text not null,
  phone text,
  role text not null check (role in ('founder', 'artist', 'piercer', 'client')),
  color text not null default '#94a3b8',
  is_active boolean not null default true,
  permissions jsonb not null default '{}'::jsonb,
  staff_id uuid references public.staff(id) on delete set null,
  customer_id uuid references public.customers(id) on delete set null,
  notes text not null default '',
  created_at timestamptz not null default now()
);

create table if not exists public.stock_adjustments (
  id uuid primary key default gen_random_uuid(),
  item_id uuid,
  item_name text not null default '',
  delta integer not null,
  stock_after integer not null default 0,
  reason text not null default '',
  created_at timestamptz not null default now()
);

-- Allow retail department on inventory (safe re-apply)
alter table public.inventory_items drop constraint if exists inventory_items_department_check;
alter table public.inventory_items add constraint inventory_items_department_check
  check (department in ('tattoo', 'piercing', 'retail'));

-- ── Row Level Security: founder only ───────────────────────────
do $$
declare t text;
begin
  foreach t in array array[
    'profiles', 'staff', 'customers', 'appointments', 'service_records',
    'documents', 'messages', 'inventory_items', 'suppliers', 'transactions',
    'gift_cards', 'campaigns', 'site_content', 'vacation_requests',
    'portal_users', 'stock_adjustments'
  ] loop
    execute format('alter table public.%I enable row level security', t);
    execute format('drop policy if exists founder_all on public.%I', t);
    execute format(
      'create policy founder_all on public.%I for all to authenticated using (public.is_founder()) with check (public.is_founder())', t
    );
  end loop;
end $$;

-- Users may read their own profile (needed for the role check at login).
drop policy if exists read_own_profile on public.profiles;
create policy read_own_profile on public.profiles
  for select to authenticated using (id = auth.uid());

-- Public website can read CMS content (anon + authenticated). Writes stay founder-only.
drop policy if exists public_read_site_content on public.site_content;
create policy public_read_site_content on public.site_content
  for select to anon, authenticated using (true);

-- ── Promote yourself to founder after signing up ───────────────
-- update public.profiles set role = 'founder' where id = 'YOUR-AUTH-USER-UUID';
