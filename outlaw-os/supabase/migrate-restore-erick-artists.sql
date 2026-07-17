-- Restore Erick Flores to the public artists roster and remove Chris if present.
-- Run in Supabase SQL Editor after Chris was removed from static HTML but CMS roster drifted.

update public.site_content
set content = jsonb_set(
  jsonb_set(
    content,
    '{intro}',
    to_jsonb('Six talented artists, each with their own style. Click any card to learn more and book.'::text)
  ),
  '{featured}',
  '["Brandon", "Erick", "Chuck", "Brooklyn", "Danie", "Joss"]'::jsonb
),
updated_at = now()
where section = 'artists';

-- Drop Chris from roster array (keep all other artists)
update public.site_content
set content = jsonb_set(
  content,
  '{roster}',
  coalesce(
    (
      select jsonb_agg(elem)
      from jsonb_array_elements(coalesce(content->'roster', '[]'::jsonb)) as elem
      where lower(coalesce(elem->>'name', '')) not like '%chris%'
        and lower(coalesce(elem->>'href', '')) not like '%chris.html%'
        and coalesce(elem->>'id', '') <> 'artist-chris'
    ),
    '[]'::jsonb
  )
),
updated_at = now()
where section = 'artists'
  and content ? 'roster';

-- Insert Erick after Brandon when missing from roster
update public.site_content
set content = jsonb_set(
  content,
  '{roster}',
  (
    select jsonb_agg(elem order by ord)
    from (
      select elem, ord
      from jsonb_array_elements(coalesce(content->'roster', '[]'::jsonb)) with ordinality as t(elem, ord)
      union all
      select
        '{
          "id": "artist-erick",
          "name": "Erick Flores",
          "role": "Tattoo Artist",
          "phone": "(714) 600-7934",
          "bio": "Erick brings a fresh, creative energy to every piece he tattoos. Known for clean linework and bold custom designs, he works closely with clients to turn their ideas into tattoos they''ll be proud to wear. Follow his Instagram for the latest work and flash availability.",
          "image": "images/Erick.jpeg",
          "photos": ["images/erick1.jpeg", "images/erick2.jpeg", "images/erick3.jpeg"],
          "href": "artisthtml/erick.html",
          "showOnHome": true
        }'::jsonb as elem,
        2 as ord
      where not exists (
        select 1
        from jsonb_array_elements(coalesce(content->'roster', '[]'::jsonb)) as r(elem)
        where coalesce(r.elem->>'id', '') = 'artist-erick'
           or lower(coalesce(r.elem->>'name', '')) like '%erick%'
           or lower(coalesce(r.elem->>'href', '')) like '%erick.html%'
      )
    ) merged
  )
),
updated_at = now()
where section = 'artists'
  and content ? 'roster';
