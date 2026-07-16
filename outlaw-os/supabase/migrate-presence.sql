-- Live presence, activity feed, and notifications (founder portal)
-- Safe to re-run.

create table if not exists public.user_presence (
  user_id uuid primary key references auth.users(id) on delete cascade,
  status text not null default 'online'
    check (status in ('online', 'away', 'busy', 'offline')),
  status_message text not null default '',
  last_seen_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.shop_activity (
  id uuid primary key default gen_random_uuid(),
  type text not null default 'general',
  message text not null,
  actor_id uuid references auth.users(id) on delete set null,
  occurred_at timestamptz not null default now()
);

create index if not exists shop_activity_occurred_idx on public.shop_activity (occurred_at desc);

create table if not exists public.shop_notifications (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references auth.users(id) on delete cascade,
  title text not null,
  body text not null default '',
  kind text not null default 'info',
  is_read boolean not null default false,
  created_at timestamptz not null default now()
);

create index if not exists shop_notifications_user_idx
  on public.shop_notifications (user_id, is_read, created_at desc);

alter table public.user_presence enable row level security;
alter table public.shop_activity enable row level security;
alter table public.shop_notifications enable row level security;

drop policy if exists founder_all on public.user_presence;
create policy founder_all on public.user_presence for all to authenticated
  using (public.is_founder()) with check (public.is_founder());

drop policy if exists presence_own on public.user_presence;
create policy presence_own on public.user_presence for all to authenticated
  using (user_id = auth.uid()) with check (user_id = auth.uid());

drop policy if exists founder_all on public.shop_activity;
create policy founder_all on public.shop_activity for all to authenticated
  using (public.is_founder()) with check (public.is_founder());

drop policy if exists activity_read on public.shop_activity;
create policy activity_read on public.shop_activity for select to authenticated
  using (true);

drop policy if exists founder_all on public.shop_notifications;
create policy founder_all on public.shop_notifications for all to authenticated
  using (public.is_founder()) with check (public.is_founder());

drop policy if exists notifications_own on public.shop_notifications;
create policy notifications_own on public.shop_notifications for all to authenticated
  using (user_id = auth.uid() or user_id is null)
  with check (user_id = auth.uid() or user_id is null);

-- Heartbeat / status update for the signed-in user
create or replace function public.heartbeat_presence(
  p_status text default null,
  p_status_message text default null
)
returns public.user_presence
language plpgsql
security definer
set search_path = public
as $$
declare
  uid uuid := auth.uid();
  row public.user_presence;
  next_status text;
  next_message text;
  prev_status text;
begin
  if uid is null then
    raise exception 'Not authenticated';
  end if;

  select status into prev_status from public.user_presence where user_id = uid;

  next_status := coalesce(
    nullif(p_status, ''),
    prev_status,
    'online'
  );
  if next_status not in ('online', 'away', 'busy', 'offline') then
    next_status := 'online';
  end if;

  next_message := coalesce(p_status_message, (
    select status_message from public.user_presence where user_id = uid
  ), '');

  insert into public.user_presence (user_id, status, status_message, last_seen_at, updated_at)
  values (uid, next_status, next_message, now(), now())
  on conflict (user_id) do update
    set status = excluded.status,
        status_message = excluded.status_message,
        last_seen_at = case
          when excluded.status = 'offline' then public.user_presence.last_seen_at
          else now()
        end,
        updated_at = now()
  returning * into row;

  -- Log status changes into the live activity feed
  if prev_status is distinct from row.status then
    insert into public.shop_activity (type, message, actor_id, occurred_at)
    values (
      'presence',
      coalesce(
        (select nullif(trim(full_name), '') from public.profiles where id = uid),
        (select split_part(email::text, '@', 1) from auth.users where id = uid),
        'Someone'
      ) || ' is now ' || row.status,
      uid,
      now()
    );
  end if;

  return row;
end;
$$;

revoke all on function public.heartbeat_presence(text, text) from public;
grant execute on function public.heartbeat_presence(text, text) to authenticated;

-- Directory of portal people + live presence (founder)
create or replace function public.live_presence_directory()
returns table (
  portal_user_id uuid,
  auth_user_id uuid,
  name text,
  email text,
  role text,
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
