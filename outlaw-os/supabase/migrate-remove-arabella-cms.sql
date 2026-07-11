-- Remove Arabella / Bella from CMS featured artists list
update public.site_content
set content = jsonb_set(
  content,
  '{featured}',
  coalesce(
    (
      select jsonb_agg(to_jsonb(x))
      from jsonb_array_elements_text(coalesce(content->'featured', '[]'::jsonb)) as x
      where lower(x) not like '%arabella%'
        and lower(x) not like '%bella%'
    ),
    '[]'::jsonb
  )
),
updated_at = now()
where section = 'artists'
  and content ? 'featured';

update public.site_content
set content = jsonb_set(
  content,
  '{intro}',
  to_jsonb('Seven talented artists, each with their own style. Click any card to view their portfolio and book.'::text)
),
updated_at = now()
where section = 'artists';
