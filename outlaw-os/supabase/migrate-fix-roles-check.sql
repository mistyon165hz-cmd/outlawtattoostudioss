-- Fix portal_users role constraints so Artist / custom roles can be saved.
-- Also drop the old enum-style checks that block inserts.

alter table public.portal_users drop constraint if exists portal_users_role_check;
alter table public.portal_users drop constraint if exists portal_users_roles_check;

-- Primary role: any non-empty slug
alter table public.portal_users
  add constraint portal_users_role_check
  check (role is not null and length(trim(role)) > 0);

-- Roles array: at least one assigned role (custom roles allowed)
alter table public.portal_users
  add constraint portal_users_roles_check
  check (cardinality(roles) >= 1);

-- Show current checks (for verify)
select conname, pg_get_constraintdef(oid) as def
from pg_constraint
where conrelid = 'public.portal_users'::regclass
  and contype = 'c';
