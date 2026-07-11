-- Website listing flag for portal artists (home / artists page + Live Activity roster)

alter table public.portal_users
  add column if not exists show_on_site boolean not null default false;

-- Artists already linked to staff can default on-site listing
update public.portal_users
set show_on_site = true
where show_on_site = false
  and staff_id is not null
  and (
    role = 'artist'
    or 'artist' = any(roles)
  );

notify pgrst, 'reload schema';
