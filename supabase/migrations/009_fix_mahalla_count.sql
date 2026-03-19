-- ============================================================
-- MIGRATION 009: Fix mahalla count to 64
-- Source: Official district data — 2026 "Year of Mahalla"
-- ============================================================

update public.site_settings
set value = jsonb_set(value, '{villages}', '"64"'),
    updated_at = now()
where key = 'district_stats';
