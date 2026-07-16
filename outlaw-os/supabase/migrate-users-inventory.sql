-- Portal users + stock adjustments + retail inventory (safe to re-run)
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

alter table public.inventory_items drop constraint if exists inventory_items_department_check;
alter table public.inventory_items add constraint inventory_items_department_check
  check (department in ('tattoo', 'piercing', 'retail'));

alter table public.portal_users enable row level security;
alter table public.stock_adjustments enable row level security;

drop policy if exists founder_all on public.portal_users;
create policy founder_all on public.portal_users for all to authenticated
  using (public.is_founder()) with check (public.is_founder());

drop policy if exists founder_all on public.stock_adjustments;
create policy founder_all on public.stock_adjustments for all to authenticated
  using (public.is_founder()) with check (public.is_founder());
