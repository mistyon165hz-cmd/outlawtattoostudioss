-- Narrow portal_users roles to founder / artist / piercer / client
update public.portal_users
set role = case
  when role in ('manager', 'front_desk') then 'artist'
  else role
end
where role not in ('founder', 'artist', 'piercer', 'client');

alter table public.portal_users drop constraint if exists portal_users_role_check;

alter table public.portal_users
  add constraint portal_users_role_check
  check (role in ('founder', 'artist', 'piercer', 'client'));
