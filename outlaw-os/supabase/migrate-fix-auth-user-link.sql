-- Fix auth → portal_users sync so creating a login for an existing
-- Users & Roles row does not insert a duplicate and blow the unique auth_user_id.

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
  linked_count int;
begin
  display_name := coalesce(
    nullif(trim(new.raw_user_meta_data->>'full_name'), ''),
    split_part(new.email, '@', 1)
  );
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

  -- Link existing portal user by email first (founder-created rows)
  update public.portal_users
  set
    auth_user_id = new.id,
    name = case
      when nullif(trim(name), '') is null then display_name
      else name
    end
  where lower(email) = lower(new.email)
    and (auth_user_id is null or auth_user_id = new.id);

  get diagnostics linked_count = row_count;

  -- Only create a portal row when none exists for this auth user or email
  if linked_count = 0 then
    insert into public.portal_users (
      id, name, email, role, roles, color, is_active, permissions, notes, auth_user_id, created_at
    )
    select
      gen_random_uuid(),
      display_name,
      lower(new.email),
      portal_role,
      array[portal_role]::text[],
      portal_color,
      true,
      '{}'::jsonb,
      'Synced from Supabase Auth',
      new.id,
      now()
    where not exists (
      select 1
      from public.portal_users pu
      where pu.auth_user_id = new.id
         or lower(pu.email) = lower(new.email)
    );
  end if;

  return new;
end;
$$;

-- Clean duplicate portal rows created by the old trigger
-- (same auth_user_id, or synced clone sharing an email with a real row)
delete from public.portal_users a
using public.portal_users b
where a.id <> b.id
  and a.auth_user_id is not null
  and a.auth_user_id = b.auth_user_id
  and (
    a.notes = 'Synced from Supabase Auth'
    or a.created_at > b.created_at
  );

delete from public.portal_users a
using public.portal_users b
where a.id <> b.id
  and lower(a.email) = lower(b.email)
  and a.notes = 'Synced from Supabase Auth'
  and (b.notes is distinct from 'Synced from Supabase Auth' or b.created_at < a.created_at);
