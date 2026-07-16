-- Live messaging + activity for all portal roles
-- Enables Realtime and opens RLS so artists/piercers/clients get updates too.

-- Realtime publication (ignore if already added)
do $$
begin
  begin
    alter publication supabase_realtime add table public.messages;
  exception when duplicate_object then null;
  end;
  begin
    alter publication supabase_realtime add table public.shop_activity;
  exception when duplicate_object then null;
  end;
  begin
    alter publication supabase_realtime add table public.shop_notifications;
  exception when duplicate_object then null;
  end;
  begin
    alter publication supabase_realtime add table public.user_presence;
  exception when duplicate_object then null;
  end;
end $$;

-- Any portal member can read the activity feed
drop policy if exists activity_read on public.shop_activity;
create policy activity_read on public.shop_activity
  for select to authenticated
  using (public.is_portal_member() or public.is_founder());

-- Portal members can post activity (messages, appointments, etc.)
drop policy if exists activity_insert_members on public.shop_activity;
create policy activity_insert_members on public.shop_activity
  for insert to authenticated
  with check (public.is_portal_member() or public.is_founder());

-- Presence directory: any active portal member (not founder-only)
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
  where public.is_portal_member()
    and pu.is_active = true
  order by
    case when pr.last_seen_at > now() - interval '90 seconds' then 0 else 1 end,
    pu.name;
$$;

revoke all on function public.live_presence_directory() from public;
grant execute on function public.live_presence_directory() to authenticated;

-- Let portal members read presence rows for the live directory UI
-- (own row already covered by presence_own; this adds team visibility)
drop policy if exists presence_team_read on public.user_presence;
create policy presence_team_read on public.user_presence
  for select to authenticated
  using (public.is_portal_member() or public.is_founder());

-- Broadcast shop notifications: any portal member can insert team-wide (user_id null)
drop policy if exists notifications_broadcast_insert on public.shop_notifications;
create policy notifications_broadcast_insert on public.shop_notifications
  for insert to authenticated
  with check (
    (user_id is null and public.is_portal_member())
    or user_id = auth.uid()
    or public.is_founder()
  );

-- Ensure messages module access stays open for customers OR messages permission
drop policy if exists portal_messages_access on public.messages;
create policy portal_messages_access on public.messages
  for all to authenticated
  using (public.portal_can('messages') or public.portal_can('customers') or public.is_founder())
  with check (public.portal_can('messages') or public.portal_can('customers') or public.is_founder());

-- Notify team when a new inbound/outbound message is logged
create or replace function public.notify_new_message()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  cust_name text;
  actor_name text;
begin
  select coalesce(nullif(trim(name), ''), 'Client') into cust_name
  from public.customers where id = new.customer_id;

  select coalesce(
    (select nullif(trim(full_name), '') from public.profiles where id = auth.uid()),
    (select nullif(trim(name), '') from public.portal_users where auth_user_id = auth.uid() limit 1),
    'Team'
  ) into actor_name;

  insert into public.shop_activity (type, message, actor_id, occurred_at)
  values (
    'message',
    case
      when new.direction = 'inbound' then 'New message from ' || cust_name
      else actor_name || ' messaged ' || cust_name
    end,
    auth.uid(),
    now()
  );

  insert into public.shop_notifications (user_id, title, body, kind, is_read, created_at)
  values (
    null,
    case
      when new.direction = 'inbound' then 'New client message'
      else 'Message sent'
    end,
    left(coalesce(new.body, ''), 140),
    'message',
    false,
    now()
  );

  return new;
end;
$$;

drop trigger if exists on_message_notify on public.messages;
create trigger on_message_notify
  after insert on public.messages
  for each row execute function public.notify_new_message();
