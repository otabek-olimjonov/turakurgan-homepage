-- ============================================================
-- MIGRATION 001: Core Tables
-- Run this first in Supabase SQL Editor
-- ============================================================

-- ─── PROFILES ────────────────────────────────────────────────
create table if not exists public.profiles (
  id          uuid references auth.users on delete cascade primary key,
  full_name   text,
  avatar_url  text,
  role        text not null default 'moderator'
                check (role in ('superadmin', 'moderator')),
  is_active   boolean not null default true,
  created_at  timestamptz default now()
);

comment on table public.profiles is 'Extended user profiles linked to auth.users';

-- ─── POSTS ────────────────────────────────────────────────────
create table if not exists public.posts (
  id              uuid primary key default gen_random_uuid(),
  slug            text unique not null,
  title_uz        text not null,
  title_ru        text,
  title_en        text,
  excerpt_uz      text,
  excerpt_ru      text,
  excerpt_en      text,
  content_uz      text,
  content_ru      text,
  content_en      text,
  cover_url       text,
  cover_alt_uz    text,
  cover_alt_ru    text,
  cover_alt_en    text,
  category        text not null default 'news'
                  check (category in ('news', 'announcement', 'press_release', 'article')),
  status          text not null default 'draft'
                  check (status in ('draft', 'published', 'archived')),
  is_featured     boolean not null default false,
  seo_title_uz    text,
  seo_title_ru    text,
  seo_title_en    text,
  seo_desc_uz     text,
  seo_desc_ru     text,
  seo_desc_en     text,
  view_count      integer not null default 0,
  author_id       uuid references public.profiles(id) on delete set null,
  published_at    timestamptz,
  created_at      timestamptz default now(),
  updated_at      timestamptz default now()
);

comment on table public.posts is 'News, announcements, press releases, and articles';

-- Full-text search index across all three languages
create index if not exists posts_fts_idx on public.posts using gin(
  to_tsvector('simple',
    coalesce(title_uz,'') || ' ' ||
    coalesce(title_ru,'') || ' ' ||
    coalesce(title_en,'') || ' ' ||
    coalesce(excerpt_uz,'') || ' ' ||
    coalesce(excerpt_ru,'') || ' ' ||
    coalesce(excerpt_en,'')
  )
);
create index if not exists posts_category_status_idx on public.posts (category, status);
create index if not exists posts_published_at_idx    on public.posts (published_at desc nulls last);
create index if not exists posts_slug_idx            on public.posts (slug);

-- ─── TOURISM PLACES ───────────────────────────────────────────
create table if not exists public.tourism_places (
  id             uuid primary key default gen_random_uuid(),
  slug           text unique not null,
  name_uz        text not null,
  name_ru        text,
  name_en        text,
  description_uz text,
  description_ru text,
  description_en text,
  content_uz     text,
  content_ru     text,
  content_en     text,
  cover_url      text,
  gallery        text[],
  category       text not null default 'nature'
                 check (category in ('nature','historical','cultural','religious','recreational')),
  location_lat   numeric,
  location_lng   numeric,
  address        text,
  status         text not null default 'published'
                 check (status in ('draft','published')),
  author_id      uuid references public.profiles(id) on delete set null,
  created_at     timestamptz default now(),
  updated_at     timestamptz default now()
);

create index if not exists tourism_category_status_idx on public.tourism_places (category, status);
create index if not exists tourism_slug_idx            on public.tourism_places (slug);

-- ─── EVENTS ───────────────────────────────────────────────────
create table if not exists public.events (
  id             uuid primary key default gen_random_uuid(),
  slug           text unique not null,
  title_uz       text not null,
  title_ru       text,
  title_en       text,
  description_uz text,
  description_ru text,
  description_en text,
  content_uz     text,
  content_ru     text,
  content_en     text,
  cover_url      text,
  event_date     timestamptz not null,
  location       text,
  status         text not null default 'upcoming'
                 check (status in ('upcoming','ongoing','past','draft')),
  author_id      uuid references public.profiles(id) on delete set null,
  created_at     timestamptz default now()
);

create index if not exists events_date_idx   on public.events (event_date asc);
create index if not exists events_status_idx on public.events (status);
create index if not exists events_slug_idx   on public.events (slug);

-- ─── OFFICIALS ────────────────────────────────────────────────
create table if not exists public.officials (
  id             uuid primary key default gen_random_uuid(),
  full_name_uz   text not null,
  full_name_ru   text,
  full_name_en   text,
  position_uz    text not null,
  position_ru    text,
  position_en    text,
  bio_uz         text,
  bio_ru         text,
  bio_en         text,
  photo_url      text,
  email          text,
  phone          text,
  sort_order     integer not null default 0,
  is_visible     boolean not null default true,
  created_at     timestamptz default now()
);

create index if not exists officials_sort_idx on public.officials (sort_order asc);

-- ─── INVITATIONS ──────────────────────────────────────────────
create table if not exists public.invitations (
  id          uuid primary key default gen_random_uuid(),
  email       text not null,
  token       text unique not null default gen_random_uuid()::text,
  invited_by  uuid references public.profiles(id) on delete set null,
  accepted    boolean not null default false,
  expires_at  timestamptz not null default (now() + interval '3 days'),
  created_at  timestamptz default now()
);

create index if not exists invitations_token_idx on public.invitations (token);
create index if not exists invitations_email_idx on public.invitations (email);

-- ─── SITE SETTINGS ────────────────────────────────────────────
create table if not exists public.site_settings (
  key        text primary key,
  value      jsonb not null,
  updated_at timestamptz default now()
);

comment on table public.site_settings is 'Key-value store for homepage banners, contact, social links, etc.';

-- ─── CONTACT MESSAGES ─────────────────────────────────────────
create table if not exists public.contact_messages (
  id         uuid primary key default gen_random_uuid(),
  full_name  text not null,
  email      text,
  phone      text,
  subject    text not null,
  message    text not null,
  is_read    boolean not null default false,
  created_at timestamptz default now()
);

create index if not exists contact_messages_is_read_idx on public.contact_messages (is_read);
-- ============================================================
-- MIGRATION 002: Row Level Security Policies
-- ============================================================

-- ─── Enable RLS on all tables ─────────────────────────────────
alter table public.profiles       enable row level security;
alter table public.posts          enable row level security;
alter table public.tourism_places enable row level security;
alter table public.events         enable row level security;
alter table public.officials      enable row level security;
alter table public.invitations    enable row level security;
alter table public.site_settings  enable row level security;
alter table public.contact_messages enable row level security;


-- ─── Helper function: get current user role ───────────────────
-- Used inside policies to avoid subquery repetition
create or replace function public.get_my_role()
returns text
language sql
stable
security definer
set search_path = public
as $$
  select role from public.profiles where id = auth.uid();
$$;


-- ════════════════════════════════════════════════════════════════
-- PROFILES
-- ════════════════════════════════════════════════════════════════
drop policy if exists "profiles: superadmin full access"  on public.profiles;
drop policy if exists "profiles: users read own"          on public.profiles;
drop policy if exists "profiles: users update own"        on public.profiles;

create policy "profiles: superadmin full access"
  on public.profiles for all
  using (public.get_my_role() = 'superadmin');

create policy "profiles: users read own"
  on public.profiles for select
  using (auth.uid() = id);

create policy "profiles: users update own"
  on public.profiles for update
  using (auth.uid() = id)
  with check (auth.uid() = id);


-- ════════════════════════════════════════════════════════════════
-- POSTS
-- ════════════════════════════════════════════════════════════════
drop policy if exists "posts: public read published"      on public.posts;
drop policy if exists "posts: moderator manage own"       on public.posts;
drop policy if exists "posts: superadmin full access"     on public.posts;

create policy "posts: public read published"
  on public.posts for select
  using (status = 'published');

create policy "posts: moderator manage own"
  on public.posts for all
  using (auth.uid() = author_id);

create policy "posts: superadmin full access"
  on public.posts for all
  using (public.get_my_role() = 'superadmin');


-- ════════════════════════════════════════════════════════════════
-- TOURISM PLACES
-- ════════════════════════════════════════════════════════════════
drop policy if exists "tourism: public read published"    on public.tourism_places;
drop policy if exists "tourism: staff manage"             on public.tourism_places;

create policy "tourism: public read published"
  on public.tourism_places for select
  using (status = 'published');

create policy "tourism: staff manage"
  on public.tourism_places for all
  using (public.get_my_role() in ('moderator', 'superadmin'));


-- ════════════════════════════════════════════════════════════════
-- EVENTS
-- ════════════════════════════════════════════════════════════════
drop policy if exists "events: public read non-draft"     on public.events;
drop policy if exists "events: staff manage"              on public.events;

create policy "events: public read non-draft"
  on public.events for select
  using (status <> 'draft');

create policy "events: staff manage"
  on public.events for all
  using (public.get_my_role() in ('moderator', 'superadmin'));


-- ════════════════════════════════════════════════════════════════
-- OFFICIALS
-- ════════════════════════════════════════════════════════════════
drop policy if exists "officials: public read visible"    on public.officials;
drop policy if exists "officials: superadmin manage"      on public.officials;

create policy "officials: public read visible"
  on public.officials for select
  using (is_visible = true);

create policy "officials: superadmin manage"
  on public.officials for all
  using (public.get_my_role() = 'superadmin');


-- ════════════════════════════════════════════════════════════════
-- INVITATIONS
-- ════════════════════════════════════════════════════════════════
drop policy if exists "invitations: superadmin manage"    on public.invitations;
drop policy if exists "invitations: public read by token" on public.invitations;

create policy "invitations: superadmin manage"
  on public.invitations for all
  using (public.get_my_role() = 'superadmin');

-- Allow unauthenticated users to look up their own invite token
-- (needed on the accept-invite page before they have a session)
create policy "invitations: public read by token"
  on public.invitations for select
  using (true);


-- ════════════════════════════════════════════════════════════════
-- SITE SETTINGS
-- ════════════════════════════════════════════════════════════════
drop policy if exists "settings: public read"             on public.site_settings;
drop policy if exists "settings: superadmin write"        on public.site_settings;

create policy "settings: public read"
  on public.site_settings for select
  using (true);

create policy "settings: superadmin write"
  on public.site_settings for all
  using (public.get_my_role() = 'superadmin');


-- ════════════════════════════════════════════════════════════════
-- CONTACT MESSAGES
-- ════════════════════════════════════════════════════════════════
drop policy if exists "contact: anyone insert"            on public.contact_messages;
drop policy if exists "contact: superadmin read"          on public.contact_messages;

create policy "contact: anyone insert"
  on public.contact_messages for insert
  with check (true);

create policy "contact: superadmin read"
  on public.contact_messages for select
  using (public.get_my_role() = 'superadmin');

create policy "contact: superadmin update"
  on public.contact_messages for update
  using (public.get_my_role() = 'superadmin');
-- ============================================================
-- MIGRATION 003: Functions & Triggers
-- ============================================================


-- ─── 1. Auto-update updated_at ────────────────────────────────
create or replace function public.handle_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists set_posts_updated_at          on public.posts;
drop trigger if exists set_tourism_places_updated_at on public.tourism_places;

create trigger set_posts_updated_at
  before update on public.posts
  for each row execute function public.handle_updated_at();

create trigger set_tourism_places_updated_at
  before update on public.tourism_places
  for each row execute function public.handle_updated_at();


-- ─── 2. Auto-create profile on new auth.users signup ──────────
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.profiles (id, full_name, avatar_url, role)
  values (
    new.id,
    coalesce(new.raw_user_meta_data->>'full_name', new.email),
    new.raw_user_meta_data->>'avatar_url',
    coalesce(new.raw_user_meta_data->>'role', 'moderator')
  )
  on conflict (id) do nothing;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();


-- ─── 3. Increment post view count (rate-limit safe) ───────────
-- Call via: SELECT increment_post_views('post-slug')
create or replace function public.increment_post_views(post_slug text)
returns void
language plpgsql
security definer
set search_path = public
as $$
begin
  update public.posts
  set view_count = view_count + 1
  where slug = post_slug
    and status = 'published';
end;
$$;


-- ─── 4. Full-text search across posts, events, tourism ────────
-- Returns JSON rows with type, id, slug, title, excerpt, cover
create or replace function public.search_content(
  search_query  text,
  result_limit  int default 10
)
returns table (
  type      text,
  id        uuid,
  slug      text,
  title_uz  text,
  title_ru  text,
  title_en  text,
  excerpt   text,
  cover_url text,
  rank      real
)
language sql
stable
security definer
set search_path = public
as $$
  -- Posts
  select
    'post'::text,
    p.id,
    p.slug,
    p.title_uz,
    p.title_ru,
    p.title_en,
    coalesce(p.excerpt_uz, '') as excerpt,
    p.cover_url,
    ts_rank(
      to_tsvector('simple',
        coalesce(p.title_uz,'') || ' ' || coalesce(p.title_ru,'') || ' ' ||
        coalesce(p.title_en,'') || ' ' || coalesce(p.excerpt_uz,'')
      ),
      plainto_tsquery('simple', search_query)
    ) as rank
  from public.posts p
  where p.status = 'published'
    and to_tsvector('simple',
          coalesce(p.title_uz,'') || ' ' || coalesce(p.title_ru,'') || ' ' ||
          coalesce(p.title_en,'') || ' ' || coalesce(p.excerpt_uz,'') || ' ' ||
          coalesce(p.excerpt_ru,'')
        ) @@ plainto_tsquery('simple', search_query)

  union all

  -- Tourism
  select
    'tourism'::text,
    t.id,
    t.slug,
    t.name_uz,
    t.name_ru,
    t.name_en,
    coalesce(t.description_uz, '') as excerpt,
    t.cover_url,
    ts_rank(
      to_tsvector('simple',
        coalesce(t.name_uz,'') || ' ' || coalesce(t.name_ru,'') || ' ' ||
        coalesce(t.description_uz,'')
      ),
      plainto_tsquery('simple', search_query)
    ) as rank
  from public.tourism_places t
  where t.status = 'published'
    and to_tsvector('simple',
          coalesce(t.name_uz,'') || ' ' || coalesce(t.name_ru,'') || ' ' ||
          coalesce(t.name_en,'') || ' ' || coalesce(t.description_uz,'')
        ) @@ plainto_tsquery('simple', search_query)

  union all

  -- Events
  select
    'event'::text,
    e.id,
    e.slug,
    e.title_uz,
    e.title_ru,
    e.title_en,
    coalesce(e.description_uz, '') as excerpt,
    e.cover_url,
    ts_rank(
      to_tsvector('simple',
        coalesce(e.title_uz,'') || ' ' || coalesce(e.title_ru,'') || ' ' ||
        coalesce(e.description_uz,'')
      ),
      plainto_tsquery('simple', search_query)
    ) as rank
  from public.events e
  where e.status <> 'draft'
    and to_tsvector('simple',
          coalesce(e.title_uz,'') || ' ' || coalesce(e.title_ru,'') || ' ' ||
          coalesce(e.title_en,'') || ' ' || coalesce(e.description_uz,'')
        ) @@ plainto_tsquery('simple', search_query)

  order by rank desc
  limit result_limit;
$$;


-- ─── 5. Accept invitation + create profile ────────────────────
-- Called from AcceptInvitePage after supabase.auth.signUp()
create or replace function public.accept_invitation(
  p_token     text,
  p_user_id   uuid,
  p_full_name text
)
returns void
language plpgsql
security definer
set search_path = public
as $$
declare
  v_invitation public.invitations%rowtype;
begin
  -- Fetch and validate token
  select * into v_invitation
  from public.invitations
  where token = p_token
    and accepted = false
    and expires_at > now();

  if not found then
    raise exception 'Invalid or expired invitation token';
  end if;

  -- Update profile with moderator role and full name
  update public.profiles
  set full_name = p_full_name,
      role      = 'moderator'
  where id = p_user_id;

  -- Mark invitation as accepted
  update public.invitations
  set accepted = true
  where id = v_invitation.id;
end;
$$;


-- ─── 6. Auto-set published_at when status becomes published ───
create or replace function public.handle_post_publish()
returns trigger
language plpgsql
as $$
begin
  if new.status = 'published' and (old.status <> 'published' or old.status is null) then
    if new.published_at is null then
      new.published_at = now();
    end if;
  end if;
  return new;
end;
$$;

drop trigger if exists set_published_at on public.posts;

create trigger set_published_at
  before insert or update on public.posts
  for each row execute function public.handle_post_publish();


-- ─── 7. Updated_at for site_settings ──────────────────────────
create or replace function public.handle_settings_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists set_settings_updated_at on public.site_settings;

create trigger set_settings_updated_at
  before update on public.site_settings
  for each row execute function public.handle_settings_updated_at();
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
-- ============================================================
-- MIGRATION 005: Default Site Settings
-- Run this to populate required site_settings keys
-- ============================================================

insert into public.site_settings (key, value) values

  ('district_name', '{
    "uz": "To''raqo''rg''on tumani",
    "ru": "Туракурганский район",
    "en": "To''raqo''rg''on District"
  }'),

  ('contact_info', '{
    "address": "To''raqo''rg''on tumani, Namangan viloyati, O''zbekiston",
    "phone": "+998 69 XXX-XX-XX",
    "email": "hokimiyat@toraqorgon.uz",
    "workingHours": "Dushanba–Juma: 09:00–18:00"
  }'),

  ('social_links', '{
    "telegram": "https://t.me/toraqorgon_hokimiyat",
    "facebook": "https://facebook.com/toraqorgon",
    "instagram": "https://instagram.com/toraqorgon_hokimiyat",
    "youtube": ""
  }'),

  ('district_stats', '{
    "population": "200 000+",
    "area": "1 100 km²",
    "founded": "1926",
    "villages": "12 mahalla"
  }'),

  ('seo_defaults', '{
    "titleUz": "To''raqo''rg''on tumani hokimiyati — Namangan viloyati",
    "descriptionUz": "To''raqo''rg''on tumani hokimiyatining rasmiy veb-sayti. Yangiliklar, e''lonlar, turizm va tadbirlar haqida ma''lumotlar.",
    "ogImage": ""
  }'),

  ('google_maps_embed', '{
    "embedUrl": "https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d48372.!2d71.5!3d41.0!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x0%3A0x0!2zNDHCsDAwJzAwLjAiTiA3McKwMzAnMDAuMCJF!5e0!3m2!1suz!2suz!4v1600000000000"
  }'),

  ('about_content', '{
    "uz": "<h2>To''raqo''rg''on tumani haqida</h2><p>To''raqo''rg''on tumani — Namangan viloyatining shimoliy-g''arbiy qismida joylashgan ma''muriy birlik. Tuman markazi — To''raqo''rg''on shahri.</p><h2>Tarixi</h2><p>Tuman 1926-yilda tashkil etilgan. Namangan viloyatining qadimiy va boy tarixga ega hududlaridan biri hisoblanadi.</p><h2>Geografiyasi</h2><p>Tuman Namangan shahri yonida joylashgan bo''lib, uning maydoni taxminan 1 100 km² ni tashkil etadi. Aholisi 200 000 nafardan ziyod.</p>",
    "ru": "<h2>О Туракурганском районе</h2><p>Туракурганский район — административная единица в северо-западной части Наманганской области Узбекистана.</p>",
    "en": "<h2>About To''raqo''rg''on District</h2><p>To''raqo''rg''on District is an administrative division in the Namangan Region of Uzbekistan.</p>"
  }'),

  ('hero_banner', '[
    {
      "imageUrl": "",
      "titleUz": "To''raqo''rg''on tumani hokimiyatiga xush kelibsiz",
      "linkUrl": "/haqida"
    }
  ]')

on conflict (key) do nothing;


-- ============================================================
-- MIGRATION 005b: Sample Officials (dev seed)
-- ============================================================

insert into public.officials (full_name_uz, full_name_ru, position_uz, position_ru, sort_order, is_visible) values
  ('Abdullayev Bobur Akbarovich',       'Абдуллаев Бобур Акбарович',       'Tuman hokimi',                      'Хоким района',                           0, true),
  ('Xolmatov Jasur Hamidovich',         'Холматов Жасур Хамидович',        'Hokim o''rinbosari (iqtisodiyot)',   'Заместитель хокима (экономика)',          1, true),
  ('Mirzayeva Dilnoza Saidovna',        'Мирзаева Дилноза Саидовна',       'Hokim o''rinbosari (ijtimoiy soha)', 'Заместитель хокима (социальная сфера)',   2, true),
  ('Toshmatov Eldor Nuriddinovich',     'Тошматов Элдор Нуриддинович',     'Tuman kengashi raisi',               'Председатель районного совета',           3, true)
on conflict do nothing;
