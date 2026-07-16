-- Multi-role support on portal_users
alter table public.portal_users
  add column if not exists roles text[] not null default '{}';

update public.portal_users
set roles = array[role]::text[]
where coalesce(cardinality(roles), 0) = 0
  and role is not null;

update public.portal_users
set roles = array['client']::text[]
where coalesce(cardinality(roles), 0) = 0;

-- Keep primary role column aligned with highest-priority assigned role
update public.portal_users
set role = case
  when 'founder' = any(roles) then 'founder'
  when 'artist' = any(roles) then 'artist'
  when 'piercer' = any(roles) then 'piercer'
  else 'client'
end;

alter table public.portal_users drop constraint if exists portal_users_roles_check;
alter table public.portal_users
  add constraint portal_users_roles_check
  check (
    cardinality(roles) >= 1
    and roles <@ array['founder', 'artist', 'piercer', 'client']::text[]
  );

-- Must drop before changing return type
drop function if exists public.live_presence_directory();

create function public.live_presence_directory()
returns table (
  portal_user_id uuid,
  auth_user_id uuid,
  name text,
  email text,
  role text,
  roles text[],
  status text,
  status_message text,
  last_seen_at timestamptz,
  is_online boolean
)
language sql
security definer
set search_path = public
as $$
  select
    pu.id,
    pu.auth_user_id,
    pu.name,
    pu.email,
    pu.role,
    case
      when coalesce(cardinality(pu.roles), 0) > 0 then pu.roles
      else array[pu.role]::text[]
    end as roles,
    coalesce(pr.status, 'offline'),
    coalesce(pr.status_message, ''),
    pr.last_seen_at,
    case
      when pr.status = 'offline' then false
      when pr.last_seen_at is null then false
      when pr.last_seen_at > now() - interval '90 seconds'
        and pr.status in ('online', 'away', 'busy') then true
      else false
    end as is_online
  from public.portal_users pu
  left join public.user_presence pr on pr.user_id = pu.auth_user_id
  where public.is_founder()
    and pu.is_active = true;
$$;

revoke all on function public.live_presence_directory() from public;
grant execute on function public.live_presence_directory() to authenticated;
