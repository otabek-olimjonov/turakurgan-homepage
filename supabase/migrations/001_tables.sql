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
