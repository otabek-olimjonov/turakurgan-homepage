-- ============================================================
-- MIGRATION 004: Storage Buckets & Policies
-- Run in Supabase SQL Editor (or via Supabase Dashboard Storage UI)
-- ============================================================

-- ─── Create buckets ───────────────────────────────────────────
insert into storage.buckets (id, name, public)
values
  ('post-covers',    'post-covers',    true),
  ('post-content',   'post-content',   true),
  ('tourism-images', 'tourism-images', true),
  ('event-covers',   'event-covers',   true),
  ('official-photos','official-photos',true)
on conflict (id) do nothing;


-- ─── Storage RLS: helpers ─────────────────────────────────────
-- Public read on all 5 buckets
create policy "storage: public read post-covers"
  on storage.objects for select
  using (bucket_id = 'post-covers');

create policy "storage: public read post-content"
  on storage.objects for select
  using (bucket_id = 'post-content');

create policy "storage: public read tourism-images"
  on storage.objects for select
  using (bucket_id = 'tourism-images');

create policy "storage: public read event-covers"
  on storage.objects for select
  using (bucket_id = 'event-covers');

create policy "storage: public read official-photos"
  on storage.objects for select
  using (bucket_id = 'official-photos');


-- ─── Authenticated write on all 5 buckets ─────────────────────
create policy "storage: auth upload post-covers"
  on storage.objects for insert
  with check (
    bucket_id = 'post-covers'
    and auth.role() = 'authenticated'
  );

create policy "storage: auth upload post-content"
  on storage.objects for insert
  with check (
    bucket_id = 'post-content'
    and auth.role() = 'authenticated'
  );

create policy "storage: auth upload tourism-images"
  on storage.objects for insert
  with check (
    bucket_id = 'tourism-images'
    and auth.role() = 'authenticated'
  );

create policy "storage: auth upload event-covers"
  on storage.objects for insert
  with check (
    bucket_id = 'event-covers'
    and auth.role() = 'authenticated'
  );

create policy "storage: auth upload official-photos"
  on storage.objects for insert
  with check (
    bucket_id = 'official-photos'
    and auth.role() = 'authenticated'
  );

-- ─── Authenticated update/delete on own files ─────────────────
create policy "storage: auth update own"
  on storage.objects for update
  using (auth.uid() = owner);

create policy "storage: auth delete own"
  on storage.objects for delete
  using (auth.uid() = owner);
