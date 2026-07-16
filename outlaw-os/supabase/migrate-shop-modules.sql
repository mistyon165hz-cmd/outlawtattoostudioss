-- Extra shop modules: consultations, messages, waivers, gift cards, aftercare, reviews
-- Keep existing integrations; expand portal_can coverage.

-- Appointments readable/writable for consultations module too
drop policy if exists portal_consultations_appointments on public.appointments;
create policy portal_consultations_appointments on public.appointments
  for all to authenticated
  using (public.portal_can('appointments') or public.portal_can('consultations') or public.portal_can('dashboard'))
  with check (public.portal_can('appointments') or public.portal_can('consultations'));

drop policy if exists portal_messages_access on public.messages;
create policy portal_messages_access on public.messages
  for all to authenticated
  using (public.portal_can('messages') or public.portal_can('customers'))
  with check (public.portal_can('messages') or public.portal_can('customers'));

drop policy if exists portal_waivers_access on public.documents;
create policy portal_waivers_access on public.documents
  for all to authenticated
  using (public.portal_can('waivers') or public.portal_can('customers'))
  with check (public.portal_can('waivers') or public.portal_can('customers'));

drop policy if exists portal_giftcards_access on public.gift_cards;
create policy portal_giftcards_access on public.gift_cards
  for all to authenticated
  using (public.portal_can('giftcards') or public.portal_can('finance'))
  with check (public.portal_can('giftcards') or public.portal_can('finance'));

-- Aftercare + reviews live in site_content
drop policy if exists portal_module_access on public.site_content;
create policy portal_module_access on public.site_content
  for all to authenticated
  using (
    public.portal_can('content')
    or public.portal_can('settings')
    or public.portal_can('aftercare')
    or public.portal_can('reviews')
  )
  with check (
    public.portal_can('content')
    or public.portal_can('settings')
    or public.portal_can('aftercare')
    or public.portal_can('reviews')
  );

-- Expand founder role permissions JSON for new modules (safe merge)
update public.portal_roles
set permissions = permissions || jsonb_build_object(
  'consultations', true,
  'messages', true,
  'waivers', true,
  'giftcards', true,
  'reviews', true,
  'aftercare', true
)
where slug = 'founder';

update public.portal_roles
set permissions = permissions || jsonb_build_object(
  'consultations', true,
  'messages', true,
  'waivers', true,
  'analytics', true
)
where slug = 'artist';

update public.portal_roles
set permissions = permissions || jsonb_build_object(
  'consultations', true,
  'messages', true,
  'waivers', true,
  'aftercare', true,
  'inventory', true,
  'analytics', true
)
where slug = 'piercer';

update public.portal_roles
set permissions = permissions || jsonb_build_object(
  'dashboard', true,
  'appointments', true,
  'aftercare', true
)
where slug = 'client';

-- Founders already have full access via is_founder(); also merge new keys onto founder portal_users
update public.portal_users
set permissions = coalesce(permissions, '{}'::jsonb) || jsonb_build_object(
  'consultations', true,
  'messages', true,
  'waivers', true,
  'giftcards', true,
  'reviews', true,
  'aftercare', true
)
where role = 'founder' or 'founder' = any(roles);
