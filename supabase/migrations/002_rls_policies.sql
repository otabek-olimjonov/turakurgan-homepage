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
