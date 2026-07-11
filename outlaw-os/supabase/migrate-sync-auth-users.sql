-- Sync Supabase Auth users into portal Users & Roles
-- Safe to re-run.

alter table public.profiles
  add column if not exists email text;

update public.profiles p
set email = u.email
from auth.users u
where p.id = u.id
  and (p.email is null or p.email = '');

alter table public.portal_users
  add column if not exists auth_user_id uuid unique references auth.users(id) on delete cascade;

-- Link existing portal rows that already share an email with an auth user
update public.portal_users pu
set auth_user_id = u.id
from auth.users u
where pu.auth_user_id is null
  and lower(pu.email) = lower(u.email);

-- Create portal_users rows for every Auth user that is not listed yet
insert into public.portal_users (
  id, name, email, role, color, is_active, permissions, notes, auth_user_id, created_at
)
select
  gen_random_uuid(),
  coalesce(
    nullif(trim(p.full_name), ''),
    split_part(u.email::text, '@', 1)
  ),
  lower(u.email::text),
  case when coalesce(p.role, '') = 'founder' then 'founder' else 'artist' end,
  case when coalesce(p.role, '') = 'founder' then '#e63946' else '#3b82f6' end,
  true,
  '{}'::jsonb,
  'Synced from Supabase Auth',
  u.id,
  coalesce(u.created_at, now())
from auth.users u
left join public.profiles p on p.id = u.id
where not exists (
  select 1
  from public.portal_users pu
  where pu.auth_user_id = u.id
     or lower(pu.email) = lower(u.email::text)
);

-- Keep profiles + portal_users in sync when new Auth users are created
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  display_name text;
  portal_role text;
  portal_color text;
begin
  display_name := coalesce(nullif(trim(new.raw_user_meta_data->>'full_name'), ''), split_part(new.email, '@', 1));
  portal_role := case
    when coalesce(new.raw_user_meta_data->>'role', '') = 'founder' then 'founder'
    else 'artist'
  end;
  portal_color := case when portal_role = 'founder' then '#e63946' else '#3b82f6' end;

  insert into public.profiles (id, full_name, email, role)
  values (
    new.id,
    coalesce(new.raw_user_meta_data->>'full_name', ''),
    new.email,
    case when portal_role = 'founder' then 'founder' else 'staff' end
  )
  on conflict (id) do update
    set email = excluded.email,
        full_name = coalesce(nullif(excluded.full_name, ''), public.profiles.full_name);

  insert into public.portal_users (
    id, name, email, role, color, is_active, permissions, notes, auth_user_id, created_at
  )
  values (
    gen_random_uuid(),
    display_name,
    lower(new.email),
    portal_role,
    portal_color,
    true,
    '{}'::jsonb,
    'Synced from Supabase Auth',
    new.id,
    now()
  )
  on conflict (auth_user_id) do nothing;

  -- If email already existed without auth_user_id, link it
  update public.portal_users
  set auth_user_id = new.id
  where auth_user_id is null
    and lower(email) = lower(new.email);

  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- Founder-only directory of Auth users (email included)
create or replace function public.list_auth_directory()
returns table (
  id uuid,
  email text,
  full_name text,
  profile_role text,
  created_at timestamptz
)
language sql
security definer
set search_path = public
as $$
  select
    u.id,
    u.email::text,
    coalesce(p.full_name, ''),
    coalesce(p.role, 'staff'),
    u.created_at
  from auth.users u
  left join public.profiles p on p.id = u.id
  where public.is_founder();
$$;

revoke all on function public.list_auth_directory() from public;
grant execute on function public.list_auth_directory() to authenticated;
