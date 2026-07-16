-- Role-based portal access (beyond founder-only)

create or replace function public.is_portal_member()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select
    public.is_founder()
    or exists (
      select 1
      from public.portal_users pu
      where pu.auth_user_id = auth.uid()
        and pu.is_active = true
    );
$$;

create or replace function public.portal_can(module text)
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select
    public.is_founder()
    or exists (
      select 1
      from public.portal_users pu
      where pu.auth_user_id = auth.uid()
        and pu.is_active = true
        and coalesce((pu.permissions ->> module)::boolean, false) = true
    );
$$;

revoke all on function public.is_portal_member() from public;
revoke all on function public.portal_can(text) from public;
grant execute on function public.is_portal_member() to authenticated;
grant execute on function public.portal_can(text) to authenticated;

-- Self-read portal_users (needed at login to load roles/permissions)
drop policy if exists portal_users_self_select on public.portal_users;
create policy portal_users_self_select on public.portal_users
  for select to authenticated
  using (auth_user_id = auth.uid() or public.is_founder());

-- Module-scoped access for non-founders
do $$
declare
  rec record;
begin
  for rec in
    select * from (values
      ('appointments', 'appointments'),
      ('customers', 'customers'),
      ('service_records', 'customers'),
      ('documents', 'customers'),
      ('messages', 'customers'),
      ('staff', 'staff'),
      ('vacation_requests', 'staff'),
      ('portal_users', 'users'),
      ('portal_roles', 'users'),
      ('inventory_items', 'inventory'),
      ('suppliers', 'inventory'),
      ('stock_adjustments', 'inventory'),
      ('transactions', 'finance'),
      ('gift_cards', 'finance'),
      ('campaigns', 'marketing'),
      ('site_content', 'content'),
      ('user_presence', 'dashboard'),
      ('shop_activity', 'dashboard'),
      ('shop_notifications', 'dashboard')
    ) as t(table_name, module)
  loop
    execute format('drop policy if exists portal_module_access on public.%I', rec.table_name);
    begin
      if rec.table_name = 'site_content' then
        execute format(
          'create policy portal_module_access on public.%I for all to authenticated using (public.portal_can(%L) or public.portal_can(%L)) with check (public.portal_can(%L) or public.portal_can(%L))',
          rec.table_name, 'content', 'settings', 'content', 'settings'
        );
      else
        execute format(
          'create policy portal_module_access on public.%I for all to authenticated using (public.portal_can(%L)) with check (public.portal_can(%L))',
          rec.table_name, rec.module, rec.module
        );
      end if;
    exception when undefined_table then
      null;
    end;
  end loop;
end $$;

-- Dashboard readers can also pull analytics source tables lightly
drop policy if exists portal_dashboard_appointments on public.appointments;
create policy portal_dashboard_appointments on public.appointments
  for select to authenticated
  using (public.portal_can('dashboard') or public.portal_can('appointments'));

drop policy if exists portal_dashboard_transactions on public.transactions;
create policy portal_dashboard_transactions on public.transactions
  for select to authenticated
  using (public.portal_can('dashboard') or public.portal_can('finance'));

drop policy if exists portal_dashboard_customers on public.customers;
create policy portal_dashboard_customers on public.customers
  for select to authenticated
  using (public.portal_can('dashboard') or public.portal_can('customers'));

drop policy if exists portal_dashboard_inventory on public.inventory_items;
create policy portal_dashboard_inventory on public.inventory_items
  for select to authenticated
  using (public.portal_can('dashboard') or public.portal_can('inventory'));

drop policy if exists portal_dashboard_messages on public.messages;
create policy portal_dashboard_messages on public.messages
  for select to authenticated
  using (public.portal_can('dashboard') or public.portal_can('customers'));

-- Presence directory for anyone with dashboard access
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
  where public.portal_can('dashboard')
    and pu.is_active = true;
$$;

revoke all on function public.live_presence_directory() from public;
grant execute on function public.live_presence_directory() to authenticated;

-- Keep system role defaults in sync for Client Portal (view dashboard + appointments)
update public.portal_roles
set permissions = jsonb_build_object(
  'dashboard', true,
  'appointments', true,
  'customers', false,
  'users', false,
  'staff', false,
  'inventory', false,
  'finance', false,
  'marketing', false,
  'content', false,
  'analytics', false,
  'settings', false
)
where slug = 'client';
