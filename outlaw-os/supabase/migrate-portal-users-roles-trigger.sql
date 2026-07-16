-- Ensure portal_users.roles is never empty on insert/update.
-- Empty roles usually happens when the API omits the column and the default '{}' applies.

create or replace function public.portal_users_normalize_roles()
returns trigger
language plpgsql
as $$
begin
  -- Prefer explicit roles; otherwise derive from primary role
  if new.roles is null or cardinality(new.roles) < 1 then
    if new.role is not null and length(trim(new.role)) > 0 then
      new.roles := array[lower(trim(new.role))];
    else
      new.roles := array['client'];
    end if;
  else
    -- Drop null/blank entries
    new.roles := array(
      select lower(trim(r))
      from unnest(new.roles) as r
      where r is not null and length(trim(r)) > 0
    );
    if cardinality(new.roles) < 1 then
      new.roles := array[
        case
          when new.role is not null and length(trim(new.role)) > 0 then lower(trim(new.role))
          else 'client'
        end
      ];
    end if;
  end if;

  if new.role is null or length(trim(new.role)) = 0 then
    new.role := new.roles[1];
  else
    new.role := lower(trim(new.role));
  end if;

  return new;
end;
$$;

drop trigger if exists portal_users_normalize_roles_bi on public.portal_users;
create trigger portal_users_normalize_roles_bi
  before insert or update of role, roles
  on public.portal_users
  for each row
  execute function public.portal_users_normalize_roles();

-- Keep checks permissive (custom roles allowed)
alter table public.portal_users drop constraint if exists portal_users_role_check;
alter table public.portal_users drop constraint if exists portal_users_roles_check;

alter table public.portal_users
  add constraint portal_users_role_check
  check (role is not null and length(trim(role)) > 0);

alter table public.portal_users
  add constraint portal_users_roles_check
  check (cardinality(roles) >= 1);

-- Refresh PostgREST so the roles column is accepted on inserts
notify pgrst, 'reload schema';
