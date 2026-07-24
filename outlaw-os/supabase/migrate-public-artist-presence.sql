-- Include piercers in public live status (marketing site)

create or replace function public.public_artist_presence()
returns table (
  name text,
  status text,
  is_online boolean
)
language sql
security definer
stable
set search_path = public
as $$
  select
    pu.name,
    coalesce(pr.status, 'offline')::text as status,
    case
      when pr.status = 'offline' then false
      when pr.last_seen_at is null then false
      when pr.last_seen_at > now() - interval '90 seconds'
        and pr.status in ('online', 'away', 'busy') then true
      else false
    end as is_online
  from public.portal_users pu
  left join public.user_presence pr on pr.user_id = pu.auth_user_id
  where pu.is_active = true
    and (
      pu.role in ('artist', 'founder', 'piercer')
      or coalesce(pu.roles, '{}'::text[]) && array['artist', 'founder', 'piercer']::text[]
    );
$$;

revoke all on function public.public_artist_presence() from public;
grant execute on function public.public_artist_presence() to anon, authenticated;
