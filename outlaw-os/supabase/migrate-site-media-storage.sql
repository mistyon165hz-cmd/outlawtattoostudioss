-- Public media bucket for Site Content image uploads
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'site-media',
  'site-media',
  true,
  5242880,
  array['image/jpeg', 'image/png', 'image/webp', 'image/gif', 'image/svg+xml']
)
on conflict (id) do update set
  public = excluded.public,
  file_size_limit = excluded.file_size_limit,
  allowed_mime_types = excluded.allowed_mime_types;

drop policy if exists "Public read site-media" on storage.objects;
create policy "Public read site-media"
  on storage.objects for select
  using (bucket_id = 'site-media');

drop policy if exists "Portal upload site-media" on storage.objects;
create policy "Portal upload site-media"
  on storage.objects for insert to authenticated
  with check (
    bucket_id = 'site-media'
    and (public.is_founder() or public.portal_can('content'))
  );

drop policy if exists "Portal update site-media" on storage.objects;
create policy "Portal update site-media"
  on storage.objects for update to authenticated
  using (
    bucket_id = 'site-media'
    and (public.is_founder() or public.portal_can('content'))
  )
  with check (
    bucket_id = 'site-media'
    and (public.is_founder() or public.portal_can('content'))
  );

drop policy if exists "Portal delete site-media" on storage.objects;
create policy "Portal delete site-media"
  on storage.objects for delete to authenticated
  using (
    bucket_id = 'site-media'
    and (public.is_founder() or public.portal_can('content'))
  );
