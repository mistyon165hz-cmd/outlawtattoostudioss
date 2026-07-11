-- Custom / editable portal roles
create table if not exists public.portal_roles (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  label text not null,
  description text not null default '',
  color text not null default '#94a3b8',
  permissions jsonb not null default '{}'::jsonb,
  is_system boolean not null default false,
  sort_order int not null default 100,
  created_at timestamptz not null default now()
);

alter table public.portal_roles enable row level security;

drop policy if exists founder_all on public.portal_roles;
create policy founder_all on public.portal_roles for all to authenticated
  using (public.is_founder()) with check (public.is_founder());

-- Seed system roles (safe upsert by slug)
insert into public.portal_roles (slug, label, description, color, permissions, is_system, sort_order)
values
  ('founder', 'Founder', 'Full shop ownership and every portal module.', '#e63946',
   '{"dashboard":true,"appointments":true,"customers":true,"staff":true,"users":true,"inventory":true,"finance":true,"marketing":true,"content":true,"analytics":true,"settings":true}'::jsonb,
   true, 10),
  ('artist', 'Artist', 'Tattoo artists — schedule, clients, own portfolio.', '#3b82f6',
   '{"dashboard":true,"appointments":true,"customers":true,"staff":false,"users":false,"inventory":false,"finance":false,"marketing":false,"content":false,"analytics":true,"settings":false}'::jsonb,
   true, 20),
  ('piercer', 'Piercer', 'Piercing specialists — schedule, jewelry, aftercare.', '#a855f7',
   '{"dashboard":true,"appointments":true,"customers":true,"staff":false,"users":false,"inventory":true,"finance":false,"marketing":false,"content":false,"analytics":true,"settings":false}'::jsonb,
   true, 30),
  ('client', 'Client', 'Customer account — limited self-service.', '#94a3b8',
   '{"dashboard":false,"appointments":false,"customers":false,"staff":false,"users":false,"inventory":false,"finance":false,"marketing":false,"content":false,"analytics":false,"settings":false}'::jsonb,
   true, 40)
on conflict (slug) do nothing;

-- Allow any role slugs on users (custom roles included)
alter table public.portal_users drop constraint if exists portal_users_role_check;
alter table public.portal_users drop constraint if exists portal_users_roles_check;
alter table public.portal_users
  add constraint portal_users_roles_check check (cardinality(roles) >= 1);
