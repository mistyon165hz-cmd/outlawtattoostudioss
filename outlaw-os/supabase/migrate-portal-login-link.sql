-- Self-link portal_users by email at login (bypasses RLS safely).
-- Run after migrate-portal-access.sql. Safe to re-run.

create or replace function public.resolve_portal_access()
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  uid uuid := auth.uid();
  uemail text;
  pu public.portal_users%rowtype;
  profile_role text;
begin
  if uid is null then
    return jsonb_build_object('linked', false, 'reason', 'not_authenticated');
  end if;

  select role into profile_role from public.profiles where id = uid;

  select * into pu from public.portal_users where auth_user_id = uid limit 1;

  if not found then
    select email::text into uemail from auth.users where id = uid;
    if uemail is not null then
      update public.portal_users
      set auth_user_id = uid
      where lower(email) = lower(uemail)
        and (auth_user_id is null or auth_user_id = uid)
      returning * into pu;
    end if;
  end if;

  if found and coalesce(pu.is_active, true) then
    return jsonb_build_object(
      'linked', true,
      'name', pu.name,
      'role', pu.role,
      'roles', case
        when coalesce(cardinality(pu.roles), 0) > 0 then pu.roles
        else array[pu.role]::text[]
      end,
      'permissions', coalesce(pu.permissions, '{}'::jsonb),
      'profile_role', profile_role
    );
  end if;

  if profile_role = 'founder' then
    return jsonb_build_object(
      'linked', true,
      'profile_role', profile_role,
      'roles', array['founder']::text[],
      'permissions', '{}'::jsonb
    );
  end if;

  return jsonb_build_object(
    'linked', false,
    'profile_role', coalesce(profile_role, 'staff')
  );
end;
$$;

revoke all on function public.resolve_portal_access() from public;
grant execute on function public.resolve_portal_access() to authenticated;

-- Allow reading portal_users row by matching session email (for legacy client fallback)
drop policy if exists portal_users_email_self on public.portal_users;
create policy portal_users_email_self on public.portal_users
  for select to authenticated
  using (
    auth_user_id = auth.uid()
    or lower(email) = lower(coalesce(auth.jwt() ->> 'email', ''))
  );

notify pgrst, 'reload schema';
