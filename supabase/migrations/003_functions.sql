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
