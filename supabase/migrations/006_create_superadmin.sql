-- ============================================================
-- MIGRATION 006: Create First Superadmin
-- ============================================================

insert into public.profiles (id, full_name, role, is_active)
values (
  '7981e927-b352-44cb-bf77-3b6b991d2884',
  'Administrator',
  'superadmin',
  true
)
on conflict (id) do update
  set role      = 'superadmin',
      is_active = true,
      full_name = coalesce(profiles.full_name, 'Administrator');

