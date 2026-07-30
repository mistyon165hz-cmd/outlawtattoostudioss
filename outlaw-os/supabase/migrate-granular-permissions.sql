-- Granular portal permissions: module values may be boolean (legacy)
-- or { "view": bool, "edit": bool, "add": bool }.

create or replace function public.portal_module_access(perms jsonb, module text)
returns boolean
language sql
stable
as $$
  select case
    when perms is null or module is null then false
    when jsonb_typeof(perms -> module) = 'boolean' then (perms -> module)::boolean
    when jsonb_typeof(perms -> module) = 'object' then
      coalesce((perms -> module ->> 'view')::boolean, false)
      or coalesce((perms -> module ->> 'edit')::boolean, false)
      or coalesce((perms -> module ->> 'add')::boolean, false)
    else false
  end;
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
        and (
          public.portal_module_access(pu.permissions, module)
          or (module = 'users' and public.portal_module_access(pu.permissions, 'staff'))
        )
    );
$$;

create or replace function public.portal_can_edit(module text)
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
        and (
          case
            when jsonb_typeof(pu.permissions -> module) = 'boolean'
              then (pu.permissions -> module)::boolean
            when jsonb_typeof(pu.permissions -> module) = 'object'
              then coalesce((pu.permissions -> module ->> 'edit')::boolean, false)
            else false
          end
          or (
            module = 'users'
            and case
              when jsonb_typeof(pu.permissions -> 'staff') = 'boolean'
                then (pu.permissions -> 'staff')::boolean
              when jsonb_typeof(pu.permissions -> 'staff') = 'object'
                then coalesce((pu.permissions -> 'staff' ->> 'edit')::boolean, false)
              else false
            end
          )
        )
    );
$$;

create or replace function public.portal_can_add(module text)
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
        and (
          case
            when jsonb_typeof(pu.permissions -> module) = 'boolean'
              then (pu.permissions -> module)::boolean
            when jsonb_typeof(pu.permissions -> module) = 'object'
              then coalesce((pu.permissions -> module ->> 'add')::boolean, false)
            else false
          end
          or (
            module = 'users'
            and case
              when jsonb_typeof(pu.permissions -> 'staff') = 'boolean'
                then (pu.permissions -> 'staff')::boolean
              when jsonb_typeof(pu.permissions -> 'staff') = 'object'
                then coalesce((pu.permissions -> 'staff' ->> 'add')::boolean, false)
              else false
            end
          )
        )
    );
$$;

revoke all on function public.portal_module_access(jsonb, text) from public;
revoke all on function public.portal_can(text) from public;
revoke all on function public.portal_can_edit(text) from public;
revoke all on function public.portal_can_add(text) from public;
grant execute on function public.portal_module_access(jsonb, text) to authenticated;
grant execute on function public.portal_can(text) to authenticated;
grant execute on function public.portal_can_edit(text) to authenticated;
grant execute on function public.portal_can_add(text) to authenticated;
