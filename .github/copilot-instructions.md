# GitHub Copilot Instructions — To'raqo'rg'on Hokimiyat Website

## Project Overview

Build a modern, bilingual government portal for the **To'raqo'rg'on district hokimiyat** (Namangan region, Uzbekistan). The website serves as an official public-facing portal and an internal content management system.

**Supported Languages:** Uzbek (uz), Russian (ru), English (en)  
**Default Language:** Uzbek

---

## Tech Stack

| Layer        | Technology |
|--------------|------------|
| Frontend     | React 18 + Vite 5 |
| Styling      | Tailwind CSS v3 + shadcn/ui |
| Routing      | React Router v6 |
| State        | Zustand |
| i18n         | i18next + react-i18next |
| Rich Editor  | TipTap v2 |
| Backend/Auth | Supabase (Auth, Postgres, Storage, Realtime) |
| Forms        | React Hook Form + Zod |
| Data Fetching| TanStack Query v5 |
| Date         | date-fns |
| Icons        | Lucide React |
| Deployment   | Vercel or Netlify |

---

## Repository Structure

```
src/
├── assets/                  # Static images, fonts, icons
├── components/
│   ├── ui/                  # shadcn/ui primitives (Button, Card, Badge, etc.)
│   ├── layout/
│   │   ├── Header.tsx
│   │   ├── Footer.tsx
│   │   ├── Sidebar.tsx
│   │   └── DashboardLayout.tsx
│   ├── common/
│   │   ├── LanguageSwitcher.tsx
│   │   ├── SEOHead.tsx           # Full structured-data + meta tags
│   │   ├── Breadcrumb.tsx        # Visual + JSON-LD BreadcrumbList
│   │   ├── ImageUploader.tsx     # Supabase Storage uploader
│   │   ├── RichTextDisplay.tsx   # Render TipTap HTML safely
│   │   └── ShareButtons.tsx      # Social share (Telegram, Facebook, X, copy link)
│   ├── seo/
│   │   ├── JsonLd.tsx            # Generic JSON-LD injector
│   │   ├── OrganizationSchema.tsx
│   │   ├── ArticleSchema.tsx
│   │   ├── EventSchema.tsx
│   │   ├── TourismSchema.tsx     # TouristAttraction schema
│   │   └── BreadcrumbSchema.tsx
│   ├── editor/
│   │   └── TipTapEditor.tsx      # Full-featured article editor
│   ├── tourism/
│   │   ├── TourismCard.tsx
│   │   └── TourismGrid.tsx
│   ├── posts/
│   │   ├── PostCard.tsx
│   │   ├── PostList.tsx
│   │   └── FeaturedPost.tsx      # Hero post card (large format)
│   ├── announcements/
│   │   └── AnnouncementBanner.tsx # Sticky top-of-page alert strip
│   └── officials/
│       └── OfficialCard.tsx
├── pages/
│   ├── public/
│   │   ├── HomePage.tsx
│   │   ├── AboutPage.tsx
│   │   ├── TourismPage.tsx
│   │   ├── TourismDetailPage.tsx
│   │   ├── NewsPage.tsx             # /yangiliklar — news feed
│   │   ├── AnnouncementsPage.tsx    # /elon — announcements
│   │   ├── PressReleasesPage.tsx    # /matbuot — press releases
│   │   ├── PostDetailPage.tsx       # /yangiliklar/:slug — Medium-style reader
│   │   ├── OfficialsPage.tsx
│   │   ├── EventsPage.tsx
│   │   ├── EventDetailPage.tsx      # /tadbirlar/:slug
│   │   ├── ContactPage.tsx
│   │   ├── SearchPage.tsx           # /qidiruv — full-text search results
│   │   └── NotFoundPage.tsx         # Custom 404
│   ├── auth/
│   │   ├── LoginPage.tsx
│   │   └── AcceptInvitePage.tsx     # Moderator invite acceptance
│   └── dashboard/
│       ├── DashboardHomePage.tsx
│       ├── PostsListPage.tsx
│       ├── PostEditorPage.tsx        # Create/edit article
│       ├── TourismListPage.tsx
│       ├── TourismEditorPage.tsx
│       ├── EventsListPage.tsx
│       ├── EventEditorPage.tsx
│       ├── OfficialsListPage.tsx
│       ├── OfficialEditorPage.tsx
│       ├── SiteSettingsPage.tsx      # Superadmin: banners, contact, about content
│       └── admin/
│           ├── UsersPage.tsx         # Superadmin only
│           └── InvitePage.tsx        # Superadmin sends invites
├── hooks/
│   ├── useAuth.ts
│   ├── usePosts.ts
│   ├── useTourism.ts
│   ├── useEvents.ts
│   ├── useOfficials.ts
│   ├── useSearch.ts                  # Full-text search via Supabase
│   └── useContactMessages.ts
├── lib/
│   ├── supabase.ts                   # Supabase client
│   ├── i18n.ts                       # i18next setup
│   ├── utils.ts
│   ├── seo.ts                        # SEO helpers: buildTitle, buildDescription, etc.
│   └── sitemap.ts                    # Sitemap entry builders
├── locales/
│   ├── uz/translation.json
│   ├── ru/translation.json
│   └── en/translation.json
├── store/
│   └── authStore.ts                  # Zustand auth state
├── types/
│   └── index.ts                      # Global TypeScript types
├── router/
│   ├── index.tsx
│   ├── PublicRoutes.tsx
│   ├── ProtectedRoute.tsx            # Auth guard
│   └── AdminRoute.tsx                # Superadmin-only guard
public/
│   ├── robots.txt
│   ├── sitemap.xml                   # Static base; dynamic entries via Edge Function
│   └── rss/
│       ├── news.xml                  # RSS feed for news
│       └── announcements.xml         # RSS feed for announcements
└── main.tsx
```

---

## Supabase Database Schema

### Table: `profiles`
Extends Supabase `auth.users`. Created via trigger on user signup.

```sql
create table profiles (
  id          uuid references auth.users on delete cascade primary key,
  full_name   text,
  avatar_url  text,
  role        text not null default 'moderator' check (role in ('superadmin', 'moderator')),
  is_active   boolean not null default true,
  created_at  timestamptz default now()
);

-- RLS
alter table profiles enable row level security;
create policy "Superadmin full access" on profiles for all using (
  (select role from profiles where id = auth.uid()) = 'superadmin'
);
create policy "Users can read own profile" on profiles for select using (auth.uid() = id);
```

### Table: `posts`
News, announcements, press releases, and general articles. Each category maps to its own public URL:
- `news` → `/yangiliklar/:slug`
- `announcement` → `/elon/:slug`
- `press_release` → `/matbuot/:slug`
- `article` → `/maqola/:slug`

```sql
create table posts (
  id              uuid primary key default gen_random_uuid(),
  slug            text unique not null,
  title_uz        text not null,
  title_ru        text,
  title_en        text,
  excerpt_uz      text,
  excerpt_ru      text,
  excerpt_en      text,
  content_uz      text,           -- TipTap JSON/HTML
  content_ru      text,
  content_en      text,
  cover_url       text,
  cover_alt_uz    text,           -- Alt text for SEO
  cover_alt_ru    text,
  cover_alt_en    text,
  category        text default 'news'
                  check (category in ('news', 'announcement', 'press_release', 'article')),
  status          text default 'draft'
                  check (status in ('draft', 'published', 'archived')),
  is_featured     boolean default false,    -- Pin to homepage hero section
  -- SEO override fields (optional, fall back to title/excerpt if empty)
  seo_title_uz    text,
  seo_title_ru    text,
  seo_title_en    text,
  seo_desc_uz     text,
  seo_desc_ru     text,
  seo_desc_en     text,
  -- Engagement
  view_count      integer default 0,
  author_id       uuid references profiles(id),
  published_at    timestamptz,
  created_at      timestamptz default now(),
  updated_at      timestamptz default now()
);

-- Full-text search index (Uzbek, Russian, English)
create index posts_fts_idx on posts using gin(
  to_tsvector('simple',
    coalesce(title_uz,'') || ' ' ||
    coalesce(title_ru,'') || ' ' ||
    coalesce(title_en,'') || ' ' ||
    coalesce(excerpt_uz,'') || ' ' ||
    coalesce(excerpt_ru,'')
  )
);

alter table posts enable row level security;
create policy "Public read published" on posts for select using (status = 'published');
create policy "Moderators manage own posts" on posts for all using (auth.uid() = author_id);
create policy "Superadmin full access" on posts for all using (
  (select role from profiles where id = auth.uid()) = 'superadmin'
);
```

### Table: `tourism_places`

```sql
create table tourism_places (
  id           uuid primary key default gen_random_uuid(),
  slug         text unique not null,
  name_uz      text not null,
  name_ru      text,
  name_en      text,
  description_uz text,
  description_ru text,
  description_en text,
  content_uz   text,            -- TipTap rich content
  content_ru   text,
  content_en   text,
  cover_url    text,
  gallery      text[],          -- Array of Supabase Storage URLs
  category     text default 'nature' check (category in ('nature', 'historical', 'cultural', 'religious', 'recreational')),
  location_lat numeric,
  location_lng numeric,
  address      text,
  status       text default 'published' check (status in ('draft', 'published')),
  author_id    uuid references profiles(id),
  created_at   timestamptz default now(),
  updated_at   timestamptz default now()
);

alter table tourism_places enable row level security;
create policy "Public read published tourism" on tourism_places for select using (status = 'published');
create policy "Moderators manage tourism" on tourism_places for all using (
  (select role from profiles where id = auth.uid()) in ('moderator', 'superadmin')
);
```

### Table: `events`

```sql
create table events (
  id           uuid primary key default gen_random_uuid(),
  slug         text unique not null,
  title_uz     text not null,
  title_ru     text,
  title_en     text,
  description_uz text,
  description_ru text,
  description_en text,
  content_uz   text,
  content_ru   text,
  content_en   text,
  cover_url    text,
  event_date   timestamptz not null,
  location     text,
  status       text default 'upcoming' check (status in ('upcoming', 'ongoing', 'past', 'draft')),
  author_id    uuid references profiles(id),
  created_at   timestamptz default now()
);

alter table events enable row level security;
create policy "Public read non-draft events" on events for select using (status != 'draft');
create policy "Moderators manage events" on events for all using (
  (select role from profiles where id = auth.uid()) in ('moderator', 'superadmin')
);
```

### Table: `officials`

```sql
create table officials (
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
  sort_order     integer default 0,
  is_visible     boolean default true,
  created_at     timestamptz default now()
);

alter table officials enable row level security;
create policy "Public read visible officials" on officials for select using (is_visible = true);
create policy "Superadmin manages officials" on officials for all using (
  (select role from profiles where id = auth.uid()) = 'superadmin'
);
```

### Table: `invitations`
Superadmin invites moderators by email.

```sql
create table invitations (
  id           uuid primary key default gen_random_uuid(),
  email        text not null,
  token        text unique not null default gen_random_uuid()::text,
  invited_by   uuid references profiles(id),
  accepted     boolean default false,
  expires_at   timestamptz default (now() + interval '3 days'),
  created_at   timestamptz default now()
);

alter table invitations enable row level security;
create policy "Superadmin manages invitations" on invitations for all using (
  (select role from profiles where id = auth.uid()) = 'superadmin'
);
```

### Table: `site_settings`
Key-value store for homepage banners, contact info, social links, etc.

```sql
create table site_settings (
  key   text primary key,
  value jsonb not null,
  updated_at timestamptz default now()
);

alter table site_settings enable row level security;
create policy "Public read settings" on site_settings for select using (true);
create policy "Superadmin update settings" on site_settings for all using (
  (select role from profiles where id = auth.uid()) = 'superadmin'
);
```

**Required `site_settings` keys:**
| Key | Value shape | Purpose |
|-----|-------------|----------|
| `district_name` | `{uz, ru, en}` | Official district name per language |
| `about_content` | `{uz, ru, en}` | Rich HTML for About page |
| `contact_info` | `{address, phone, email, workingHours}` | Contact details |
| `social_links` | `{telegram, facebook, instagram, youtube}` | Official social handles |
| `hero_banner` | `[{imageUrl, titleUz, linkUrl}]` | Homepage hero slides |
| `district_stats` | `{population, area, founded, villages}` | Quick-stat bar on homepage |
| `seo_defaults` | `{titleUz, descriptionUz, ogImage}` | Global fallback SEO meta |
| `google_maps_embed` | `{embedUrl}` | Google Maps iframe for Contact page |

### Table: `contact_messages`
Public appeal / contact form submissions.

```sql
create table contact_messages (
  id          uuid primary key default gen_random_uuid(),
  full_name   text not null,
  email       text,
  phone       text,
  subject     text not null,
  message     text not null,
  is_read     boolean default false,
  created_at  timestamptz default now()
);

alter table contact_messages enable row level security;
create policy "Anyone can insert" on contact_messages for insert with check (true);
create policy "Superadmin reads messages" on contact_messages for select using (
  (select role from profiles where id = auth.uid()) = 'superadmin'
);
```

---

## Supabase Storage Buckets

| Bucket Name      | Access  | Purpose                            |
|------------------|---------|------------------------------------|
| `post-covers`    | public  | Cover images for posts/articles    |
| `tourism-images` | public  | Tourism place galleries            |
| `event-covers`   | public  | Event cover images                 |
| `official-photos`| public  | Photos of government officials     |
| `post-content`   | public  | Inline images inserted via TipTap  |

All buckets use Supabase RLS: public read, authenticated write for moderators/superadmin.

---

## Authentication & Role System

### Roles
- **`superadmin`** — Full access: manage all content, manage moderators, send invites, manage site settings and officials.
- **`moderator`** — Can create, edit, and publish posts, tourism places, and events. Cannot manage users or officials.

### Invite Flow
1. Superadmin visits `/dashboard/admin/invite`, enters a moderator's email and submits.
2. An `invitations` row is inserted and a Supabase Edge Function sends an email with a magic link: `/auth/accept-invite?token=<uuid>`.
3. The invitee opens the link, sets their full name and password via `/auth/accept-invite`.
4. On acceptance: create Supabase auth user, insert `profiles` row with `role = 'moderator'`, mark `invitations.accepted = true`.

### `ProtectedRoute` component
Redirects to `/login` if the user is not authenticated.

### `AdminRoute` component
Redirects to `/dashboard` if the user's role is not `superadmin`.

---

## Internationalization (i18n)

Use `i18next` with `react-i18next`. Language preference is stored in `localStorage`.

### Language Switcher
Place `<LanguageSwitcher />` in the header. It shows flags or abbreviations (UZ / RU / EN).

### Content Fields
All content tables use triple columns per text field (e.g., `title_uz`, `title_ru`, `title_en`). Display the field matching the current `i18next` language. If the localized value is empty, fall back to Uzbek.

Example helper:
```ts
// lib/utils.ts
export function localize(
  item: Record<string, any>,
  field: string,
  lang: string
): string {
  return item[`${field}_${lang}`] || item[`${field}_uz`] || '';
}
```

### Translation files
`locales/uz/translation.json`, `locales/ru/translation.json`, `locales/en/translation.json`

Structure all UI strings under namespaced keys:
```json
{
  "nav": { "home": "Bosh sahifa", "tourism": "Turizm", ... },
  "dashboard": { "posts": "Maqolalar", "newPost": "Yangi maqola", ... },
  "common": { "save": "Saqlash", "cancel": "Bekor qilish", ... }
}
```

---

## Public Pages

### URL Structure (SEO-friendly Uzbek slugs)
| Page | URL | Notes |
|------|-----|-------|
| Home | `/` | |
| News | `/yangiliklar` | Uzbek word for "news" — ranks for local queries |
| Announcements | `/elon` | Uzbek word for "announcement" |
| Press Releases | `/matbuot` | Uzbek for "press/media" |
| Post detail | `/yangiliklar/:slug` | Also resolves `/elon/:slug`, `/matbuot/:slug` |
| Tourism | `/turizm` | |
| Tourism detail | `/turizm/:slug` | |
| Events | `/tadbirlar` | Uzbek for "events" |
| Event detail | `/tadbirlar/:slug` | |
| Officials | `/rahbariyat` | Uzbek for "leadership" |
| About | `/haqida` | |
| Contact | `/aloqa` | |
| Search | `/qidiruv` | |

---

### `HomePage`
- **`<title>`**: `To'raqo'rg'on tumani hokimiyati — Namangan viloyati`
- Hero section: fullscreen banner image/slider (from `site_settings`) with animated text overlay
- Quick-stats bar: population, area (km²), number of mahallas, year founded – structured as `FAQPage` or `Table` schema for featured snippets
- **Breaking announcement strip** at top if any active announcement: pinned sticky banner linking to `/elon`
- Latest 3 published `news` posts with large cover cards
- Featured tourism places grid (max 6 cards with category badge)
- Upcoming events section (max 3), each with structured `Event` schema
- District officials teaser: hokim's photo, name, position
- Contact info strip with address, phone, working hours
- `OrganizationSchema` + `WebSite` with `SearchAction` JSON-LD on every load
- Internal links: every section links to its full listing page (critical for crawlability)

### `NewsPage` (`/yangiliklar`)
- **`<title>`**: `Yangiliklar — To'raqo'rg'on hokimiyati`
- Hero: latest featured post displayed as large banner (full-width card)
- Sticky filter tabs: `Barcha` | `Yangiliklar` | `E'lonlar` | `Matbuot` — each tab changes URL param (`?tur=yangilik`) for deep linking and Google indexing
- Paginated list (12 per page) with `?sahifa=2` query param — add `<link rel="next">` / `<link rel="prev">` for pagination SEO
- Each card: cover image with `alt`, title, excerpt (max 160 chars), author name, published date
- `NewsArticle` JSON-LD on individual cards via `itemScope`
- **RSS feed link** in `<head>`: `<link rel="alternate" type="application/rss+xml" href="/rss/news.xml">`
- Breadcrumb: Home → Yangiliklar

### `AnnouncementsPage` (`/elon`)
- **`<title>`**: `E'lonlar — To'raqo'rg'on hokimiyati`
- Separate from news — announcements are government notices, tenders, deadlines
- Active announcements displayed first with a highlighted card style (yellow/amber accent border)
- Expired announcements shown below in a muted style
- Include `validity` date visually and in `Event`/`Announcement` schema
- RSS feed: `/rss/announcements.xml`
- Breadcrumb: Home → E'lonlar

### `PressReleasesPage` (`/matbuot`)
- **`<title>`**: `Matbuot xizmati — To'raqo'rg'on hokimiyati`
- Official statements, press conferences, and media kit content
- Download links for official PDF press releases (stored in Supabase Storage)
- `PressRelease` schema / `Article` type with `publisher` set to the hokimiyat organization

### `PostDetailPage` (`/yangiliklar/:slug`)
Medium-style article layout — the most SEO-critical page:
- **`<title>`**: `{seo_title or title} — To'raqo'rg'on hokimiyati`
- **`<meta name="description">`**: `{seo_desc or excerpt}` (max 160 chars)
- `<link rel="canonical">` pointing to the correct category URL
- **`hreflang`** tags: `uz`, `ru`, `en` — link to same slug with `?lang=` or language-prefix path
- **JSON-LD `NewsArticle`** schema:
  ```json
  {
    "@type": "NewsArticle",
    "headline": "...",
    "image": ["cover_url"],
    "datePublished": "...",
    "dateModified": "...",
    "author": { "@type": "Person", "name": "..." },
    "publisher": { "@type": "Organization", "name": "To'raqo'rg'on hokimiyati", "logo": "..." },
    "description": "excerpt",
    "articleSection": "Yangiliklar"
  }
  ```
- Large cover photo (lazy-loaded, `width`/`height` set, WebP with JPEG fallback)
- Title `<h1>` — only ONE h1 per page
- Author avatar + name, published date, estimated read time (`Math.ceil(wordCount / 200)` minutes)
- Article body: TipTap HTML rendered via `<RichTextDisplay />` with `@tailwindcss/typography` (`prose prose-lg`)
- **Table of contents** auto-generated from `h2`/`h3` headings in content — sticky sidebar on desktop
- Social share buttons: Telegram, Facebook, X (Twitter), LinkedIn, copy link
- **View counter**: increment `view_count` via Supabase RPC on page load
- Related posts: same category, max 3 cards (boosts internal linking)
- Breadcrumb: Home → Yangiliklar → {title}

### `TourismPage` (`/turizm`)
- **`<title>`**: `To'raqo'rg'on tumani turizmi — Namangan viloyati`
- **`<meta name="description">`**: mention Namangan, Uzbekistan, specific place names for regional ranking
- Filter by category: nature, historical, cultural, religious, recreational
- Each card: cover image (`alt` = place name + "To'raqo'rg'on"), name, short description, category badge
- `TouristAttraction` JSON-LD on listing page (as `ItemList`)
- Internal link to `/turizm/:slug` for every card

### `TourismDetailPage` (`/turizm/:slug`)
- **JSON-LD `TouristAttraction`**:
  ```json
  {
    "@type": "TouristAttraction",
    "name": "...",
    "description": "...",
    "image": [...],
    "address": { "@type": "PostalAddress", "addressLocality": "To'raqo'rg'on", "addressRegion": "Namangan", "addressCountry": "UZ" },
    "geo": { "@type": "GeoCoordinates", "latitude": "...", "longitude": "..." },
    "touristType": "..."
  }
  ```
- Full-width cover image (WebP, lazy-loaded)
- Rich content via `<RichTextDisplay />`
- Image gallery with lightbox (`yet-another-react-lightbox`) — all images have descriptive `alt` text
- Map: Google Maps embed or Leaflet with pin
- Breadcrumb: Home → Turizm → {name}

### `EventsPage` (`/tadbirlar`)
- **`<title>`**: `Tadbirlar — To'raqo'rg'on hokimiyati`
- Upcoming events: large card grid, sorted by `event_date ASC`
- Past events: compact list below
- Each event card: cover, title, date (formatted with `date-fns`), location, short description
- `Event` JSON-LD on each card

### `EventDetailPage` (`/tadbirlar/:slug`)
- Full event detail: title, cover, date/time, location, description, rich content
- **JSON-LD `Event`**:
  ```json
  {
    "@type": "Event",
    "name": "...",
    "startDate": "...",
    "location": { "@type": "Place", "name": "...", "address": { "addressLocality": "To'raqo'rg'on" } },
    "image": "...",
    "organizer": { "@type": "Organization", "name": "To'raqo'rg'on hokimiyati" }
  }
  ```
- Breadcrumb: Home → Tadbirlar → {title}

### `OfficialsPage` (`/rahbariyat`)
- **`<title>`**: `Rahbariyat — To'raqo'rg'on tumani hokimiyati`
- Grid ordered by `sort_order`
- Each card: photo (optimized, `alt` = full name + position), full name, position
- `Person` JSON-LD for the head official (hokim)
- Breadcrumb: Home → Rahbariyat

### `SearchPage` (`/qidiruv`)
- Full-text search via Supabase `to_tsvector` across posts, events, tourism_places
- URL param: `/qidiruv?q=namangan+turizm`
- Results grouped by type (News, Tourism, Events)
- `noindex` meta tag (search results pages should not be indexed)
- Keyboard-accessible search input with debounce (300ms)

### `ContactPage` (`/aloqa`)
- **JSON-LD `GovernmentOffice`**:
  ```json
  {
    "@type": "GovernmentOffice",
    "name": "To'raqo'rg'on tumani hokimiyati",
    "address": { "@type": "PostalAddress", "streetAddress": "...", "addressLocality": "To'raqo'rg'on", "addressRegion": "Namangan", "postalCode": "160600", "addressCountry": "UZ" },
    "telephone": "...",
    "openingHours": "Mo-Fr 09:00-18:00",
    "geo": { "@type": "GeoCoordinates", "latitude": "...", "longitude": "..." }
  }
  ```
- Address, phone, email, working hours from `site_settings`
- Google Maps iframe embed
- Contact/appeal form: full name, phone, subject, message → saves to `contact_messages`

### `AboutPage` (`/haqida`)
- **`<title>`**: `To'raqo'rg'on tumani haqida — Namangan viloyati hokimiyati`
- Rich HTML from `site_settings.about_content` per language
- District history, geography, economy sections with proper `<h2>`/`<h3>` hierarchy
- District statistics table — structured for Google featured snippets
- `AboutPage` JSON-LD type

### `NotFoundPage` (404)
- Friendly 404 with district branding
- Links to homepage, news, tourism (reduce bounce rate)
- `noindex` meta tag

---

## Dashboard Pages

### `DashboardHomePage`
- Stats widgets: total posts, published posts, draft posts, tourism places, upcoming events
- Recent 5 posts table
- Quick actions: "New Post", "New Tourism Place", "New Event"

### `PostEditorPage`
Full Medium-like authoring experience:

**UI Layout:**
- Top bar: Back button | Title input (large, borderless) | Save Draft / Publish / Update buttons | Language tabs (UZ | RU | EN)
- Main canvas: TipTap editor (full width, clean)
- Right sidebar (collapsible): Cover image upload, Category select, Excerpt textarea, Slug (auto-generated from title, editable), SEO meta fields, Publish date picker

**TipTap Extensions to enable:**
- `StarterKit` (headings H1–H3, bold, italic, lists, blockquote, code, horizontal rule)
- `Image` — with Supabase Storage upload on paste/drag-drop and via toolbar button
- `Link`
- `Underline`
- `TextAlign`
- `Highlight`
- `Table` (with `TableRow`, `TableHeader`, `TableCell`)
- `Placeholder`
- `CharacterCount`
- `Typography` (smart quotes, em-dash)
- `Youtube` (embed YouTube videos by URL)

**Inline image upload in editor — full implementation:**

Images can be inserted inside article body content in three ways:
1. **Toolbar button** — click the image icon → file picker opens → file uploaded → URL inserted
2. **Drag & drop** — dragging an image file onto the editor canvas uploads it immediately
3. **Paste from clipboard** — pasting an image (e.g. screenshot) uploads it and inserts inline

All three methods go through the same upload handler:

```ts
// lib/uploadContentImage.ts
export async function uploadContentImage(file: File): Promise<string> {
  const ext = file.name.split('.').pop();
  const fileName = `${crypto.randomUUID()}.${ext}`;
  const { error } = await supabase.storage
    .from('post-content')
    .upload(fileName, file, { contentType: file.type, upsert: false });
  if (error) throw error;
  const { data } = supabase.storage.from('post-content').getPublicUrl(fileName);
  return data.publicUrl;
}
```

Wire this into TipTap using the `Image` extension with a custom upload handler:

```ts
// Inside TipTapEditor.tsx
import { Image } from '@tiptap/extension-image';

const CustomImage = Image.extend({
  addAttributes() {
    return {
      ...this.parent?.(),
      width:  { default: null },
      height: { default: null },
      alt:    { default: '' },
      loading: { default: 'lazy' },
    };
  },
});

// In useEditor extensions array:
CustomImage.configure({
  inline: false,
  allowBase64: false,   // never store base64 — always upload to Supabase
}),
```

Handle drag-and-drop and clipboard paste via TipTap's `handleDrop` / `handlePaste` editor props:

```ts
editorProps: {
  handleDrop(view, event) {
    const files = Array.from(event.dataTransfer?.files ?? []);
    const imageFiles = files.filter(f => f.type.startsWith('image/'));
    if (!imageFiles.length) return false;
    event.preventDefault();
    imageFiles.forEach(async (file) => {
      const url = await uploadContentImage(file);
      const { schema } = view.state;
      const node = schema.nodes.image.create({ src: url, alt: file.name, loading: 'lazy' });
      const transaction = view.state.tr.replaceSelectionWith(node);
      view.dispatch(transaction);
    });
    return true;
  },
  handlePaste(view, event) {
    const items = Array.from(event.clipboardData?.items ?? []);
    const imageItem = items.find(i => i.type.startsWith('image/'));
    if (!imageItem) return false;
    event.preventDefault();
    const file = imageItem.getAsFile();
    if (!file) return false;
    uploadContentImage(file).then(url => {
      const { schema } = view.state;
      const node = schema.nodes.image.create({ src: url, alt: 'image', loading: 'lazy' });
      const transaction = view.state.tr.replaceSelectionWith(node);
      view.dispatch(transaction);
    });
    return true;
  },
},
```

The toolbar "Insert Image" button:
```tsx
<button onClick={() => {
  const input = document.createElement('input');
  input.type = 'file';
  input.accept = 'image/*';
  input.onchange = async () => {
    const file = input.files?.[0];
    if (!file) return;
    const url = await uploadContentImage(file);
    editor.chain().focus().setImage({ src: url, alt: file.name, loading: 'lazy' }).run();
  };
  input.click();
}}>
  <ImageIcon size={16} />
</button>
```

All uploaded images land in the `post-content` Supabase Storage bucket (public read). Never allow `allowBase64: true` — base64 images bloat the DB and break page speed.

**Language tabs:**
Each language tab (UZ / RU / EN) has its own title, excerpt, and TipTap editor instance. Saving stores all three in the database. Images uploaded in one language tab are stored in `post-content` and can be reused across language versions by copying the URL.

### `TourismEditorPage`
Same layout as PostEditorPage plus:
- Category select (nature, historical, cultural, religious, recreational)
- Gallery image uploader (multiple images → `tourism-images` bucket, stored as URL array)
- Optional lat/lng coordinate inputs

### `EventEditorPage`
Same layout plus:
- Event date/time picker
- Location text field

### `OfficialsListPage` & `OfficialEditorPage` (Superadmin only)
- Sortable list of officials (drag-to-reorder via `@dnd-kit/sortable`)
- Editor: photo upload, name fields per language, position per language, bio per language, email, phone

### `SiteSettingsPage` (Superadmin only)
Manage all `site_settings` keys from one page:
- Toggle/edit hero banner slides (image upload + title + link)
- Edit contact info (address, phone, email, workingHours)
- Edit social media links (Telegram, Facebook, Instagram, YouTube)
- Edit district statistics (population, area, villages, founded year) — used on homepage and in `FAQPage` schema
- Edit `about_content` per language (using TipTap editor)
- Edit global SEO defaults (title, description, OG image)
- Edit Google Maps embed URL

### `UsersPage` (Superadmin only)
- Table of all moderators: name, email, role, active status, joined date
- Toggle `is_active` to suspend/restore a moderator
- Delete moderator

### `InvitePage` (Superadmin only)
- Email input + "Send Invite" button
- Table of pending / accepted invitations with expiry dates
- Ability to revoke pending invitations

---

## TipTap Editor Component (`TipTapEditor.tsx`)

```tsx
// Full-featured TipTap editor with toolbar and Supabase image upload

interface TipTapEditorProps {
  content: string;            // HTML string (output from editor)
  onChange: (html: string) => void;
  placeholder?: string;
  bucket?: string;            // Storage bucket for inline images, default 'post-content'
}
```

**Toolbar buttons (icon-based, grouped):**
- Text style: Bold, Italic, Underline, Strikethrough, Highlight
- Headings: H1, H2, H3
- Lists: Bullet list, Ordered list
- Blocks: Blockquote, Code block, Horizontal rule
- Media: **Insert image** (file picker → upload to `post-content` bucket → insert `<img>` with public URL), Insert YouTube embed
- Table: Insert table
- Alignment: Left, Center, Right
- Link: Insert/remove link
- Undo / Redo

**Image behaviour inside content:**
- Images are always uploaded to Supabase Storage — `allowBase64` is `false`
- Inserted as `<img src="{supabase-public-url}" alt="..." loading="lazy" width="..." height="...">`
- Admins can click an inserted image to edit its `alt` text (important for SEO)
- Images are responsive: add `max-w-full h-auto` via the Tailwind Typography `prose` class
- Support 3 insert methods: toolbar button, drag & drop onto canvas, paste from clipboard

---

## Image Upload Component (`ImageUploader.tsx`)

Reusable single-image uploader for **cover images** (not inline body images — those are handled by TipTap directly):

```tsx
interface ImageUploaderProps {
  bucket: string;             // e.g. 'post-covers', 'tourism-images', 'official-photos'
  currentUrl?: string;        // existing image URL to preview
  onUpload: (url: string) => void;
  label?: string;
  accept?: string;            // default 'image/*'
}
```

- Shows current image preview if `currentUrl` is set
- Drag-and-drop zone or click-to-browse (using `<input type="file">`)
- On file select:
  1. Generate a unique filename: `${crypto.randomUUID()}.{ext}`
  2. Upload via `supabase.storage.from(bucket).upload(fileName, file)`
  3. Get public URL via `supabase.storage.from(bucket).getPublicUrl(fileName)`
  4. Call `onUpload(publicUrl)`
- Show upload progress bar (use `XMLHttpRequest` or Supabase's `onUploadProgress`)
- On success: replace preview with uploaded image
- On error: show toast notification

**Used in:** cover photo fields in PostEditorPage, TourismEditorPage, EventEditorPage, OfficialEditorPage, and SiteSettingsPage hero banner slides.

**NOT used for inline body images** — those are handled entirely within TipTap via the `uploadContentImage` helper.

---

## `RichTextDisplay` Component (`components/common/RichTextDisplay.tsx`)

Renders saved TipTap HTML on the public-facing reading pages (PostDetailPage, TourismDetailPage, EventDetailPage). Must handle inline images correctly.

```tsx
interface RichTextDisplayProps {
  html: string;
  className?: string;
}

export function RichTextDisplay({ html, className }: RichTextDisplayProps) {
  return (
    <div
      className={cn(
        // Tailwind Typography — covers headings, paragraphs, lists, blockquotes, tables, code
        'prose prose-lg max-w-none',
        // Inline image rules: responsive, centered, rounded, with caption support
        'prose-img:rounded-xl prose-img:mx-auto prose-img:max-w-full prose-img:h-auto',
        // Ensure images from Supabase Storage render at full column width on mobile
        '[&_img]:w-full [&_img]:object-cover [&_figure]:mx-0',
        className
      )}
      // Use dangerouslySetInnerHTML — content is trusted (written by authenticated admins only)
      dangerouslySetInnerHTML={{ __html: html }}
    />
  );
}
```

**Key requirements for inline images in `RichTextDisplay`:**
- All `<img>` elements must be responsive (`max-w-full`, `height: auto`)
- Images wider than the content column must not overflow — enforce `overflow-x: hidden` on the container
- Lazy-load every image (`loading="lazy"`) — TipTap inserts this attribute automatically
- If an image has a caption (`<figure><img /><figcaption>...</figcaption></figure>`), render the figcaption with muted grey text below the image
- Do NOT strip `alt`, `width`, `height`, or `loading` attributes when sanitizing — they are SEO-critical
- If you add an HTML sanitizer (recommended for extra safety), use `DOMPurify` and allowlist: `img`, `figure`, `figcaption`, `a`, `h2`, `h3`, `p`, `ul`, `ol`, `li`, `blockquote`, `code`, `pre`, `table`, `thead`, `tbody`, `tr`, `th`, `td`, `strong`, `em`, `u`, `s`, `mark`, `br`, `hr`

---

## Supabase Client (`lib/supabase.ts`)

```ts
import { createClient } from '@supabase/supabase-js';

export const supabase = createClient(
  import.meta.env.VITE_SUPABASE_URL,
  import.meta.env.VITE_SUPABASE_ANON_KEY
);
```

Environment variables (`.env`):
```
VITE_SUPABASE_URL=https://your-project.supabase.co
VITE_SUPABASE_ANON_KEY=your-anon-key
```

---

## SEO Strategy (Priority #1)

> **Goal:** Rank #1 in Uzbekistan on Google/Yandex for all queries about To'raqo'rg'on district, Namangan region government services, local tourism, events, and news. Outrank any other website mentioning To'raqo'rg'on.

---

### 1. Technical SEO Foundation

#### `lib/seo.ts` — SEO helper utilities
```ts
export function buildTitle(pageTitle: string, lang: string): string {
  const site = lang === 'ru'
    ? 'Туракурган — Наманганская область'
    : lang === 'en'
    ? "To'raqo'rg'on — Namangan Region"
    : "To'raqo'rg'on hokimiyati";
  return `${pageTitle} | ${site}`;
}

export function buildDescription(text: string): string {
  return text.replace(/<[^>]+>/g, '').slice(0, 160).trim();
}

export function buildCanonical(path: string): string {
  return `https://toraqorgon.uz${path}`;
}
```

#### `<SEOHead />` component — must be on every page
Use `react-helmet-async`. Every page MUST set all of the following:

```tsx
<Helmet>
  {/* Core */}
  <title>{buildTitle(pageTitle, lang)}</title>
  <meta name="description" content={description} />
  <link rel="canonical" href={canonicalUrl} />

  {/* Multilingual hreflang — critical for 3-language support */}
  <link rel="alternate" hrefLang="uz" href={`https://toraqorgon.uz${path}`} />
  <link rel="alternate" hrefLang="ru" href={`https://toraqorgon.uz${path}?lang=ru`} />
  <link rel="alternate" hrefLang="en" href={`https://toraqorgon.uz${path}?lang=en`} />
  <link rel="alternate" hrefLang="x-default" href={`https://toraqorgon.uz${path}`} />

  {/* Open Graph (Facebook, Telegram preview) */}
  <meta property="og:type" content={ogType} />
  <meta property="og:title" content={pageTitle} />
  <meta property="og:description" content={description} />
  <meta property="og:image" content={ogImage || defaultOgImage} />
  <meta property="og:image:width" content="1200" />
  <meta property="og:image:height" content="630" />
  <meta property="og:url" content={canonicalUrl} />
  <meta property="og:locale" content={lang === 'ru' ? 'ru_RU' : lang === 'en' ? 'en_US' : 'uz_UZ'} />
  <meta property="og:site_name" content="To'raqo'rg'on Hokimiyati" />

  {/* Twitter / X Cards */}
  <meta name="twitter:card" content="summary_large_image" />
  <meta name="twitter:title" content={pageTitle} />
  <meta name="twitter:description" content={description} />
  <meta name="twitter:image" content={ogImage || defaultOgImage} />

  {/* Geo meta — local SEO signals */}
  <meta name="geo.region" content="UZ-NA" />
  <meta name="geo.placename" content="To'raqo'rg'on, Namangan" />
  <meta name="geo.position" content="41.0;71.5" />
  <meta name="ICBM" content="41.0, 71.5" />

  {/* Article-specific (posts only) */}
  {publishedAt && <meta property="article:published_time" content={publishedAt} />}
  {updatedAt && <meta property="article:modified_time" content={updatedAt} />}
  {author && <meta property="article:author" content={author} />}

  {/* Robots */}
  <meta name="robots" content={noindex ? 'noindex,nofollow' : 'index,follow,max-image-preview:large'} />
</Helmet>
```

#### `public/robots.txt`
```
User-agent: *
Allow: /
Disallow: /dashboard/
Disallow: /auth/
Disallow: /qidiruv

Sitemap: https://toraqorgon.uz/sitemap.xml
Sitemap: https://toraqorgon.uz/sitemap-news.xml
```

#### `public/sitemap.xml` (static base — dynamic via Supabase Edge Function)
```xml
<?xml version="1.0" encoding="UTF-8"?>
<sitemapindex xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
  <sitemap><loc>https://toraqorgon.uz/sitemap-pages.xml</loc></sitemap>
  <sitemap><loc>https://toraqorgon.uz/sitemap-news.xml</loc></sitemap>
  <sitemap><loc>https://toraqorgon.uz/sitemap-tourism.xml</loc></sitemap>
  <sitemap><loc>https://toraqorgon.uz/sitemap-events.xml</loc></sitemap>
</sitemapindex>
```

A Supabase Edge Function at `/api/sitemap-news` dynamically generates `<url>` entries for all published posts with `lastmod`, `changefreq`, and `priority`.

#### RSS Feeds
Expose at `/rss/news.xml` and `/rss/announcements.xml`:
```xml
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">
  <channel>
    <title>To'raqo'rg'on Yangiliklari</title>
    <link>https://toraqorgon.uz/yangiliklar</link>
    <description>To'raqo'rg'on tumani rasmiy yangiliklari</description>
    <language>uz</language>
    <atom:link href="https://toraqorgon.uz/rss/news.xml" rel="self" type="application/rss+xml" />
    <!-- <item> entries generated from published news posts -->
  </channel>
</rss>
```

---

### 2. JSON-LD Structured Data (Schema.org)

#### Every page: `OrganizationSchema` + `WebSite` + `SearchAction`
```json
{
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "GovernmentOrganization",
      "@id": "https://toraqorgon.uz/#organization",
      "name": "To'raqo'rg'on tumani hokimiyati",
      "alternateName": ["Туракурганский район хокимият", "Toraqo'rg'on District Hokimiyat"],
      "url": "https://toraqorgon.uz",
      "logo": "https://toraqorgon.uz/logo.png",
      "address": {
        "@type": "PostalAddress",
        "streetAddress": "...",
        "addressLocality": "To'raqo'rg'on",
        "addressRegion": "Namangan viloyati",
        "postalCode": "160600",
        "addressCountry": "UZ"
      },
      "telephone": "+998-69-...",
      "sameAs": [
        "https://t.me/toraqorgon_hokimiyat",
        "https://www.facebook.com/toraqorgon",
        "https://www.instagram.com/toraqorgon_hokimiyat"
      ]
    },
    {
      "@type": "WebSite",
      "@id": "https://toraqorgon.uz/#website",
      "url": "https://toraqorgon.uz",
      "name": "To'raqo'rg'on Hokimiyati",
      "publisher": { "@id": "https://toraqorgon.uz/#organization" },
      "potentialAction": {
        "@type": "SearchAction",
        "target": "https://toraqorgon.uz/qidiruv?q={search_term_string}",
        "query-input": "required name=search_term_string"
      }
    }
  ]
}
```

#### `NewsArticle` schema (PostDetailPage)
Use `<ArticleSchema />` component; set `@type` based on category:
- `news` → `NewsArticle`
- `announcement` → `SpecialAnnouncement`
- `press_release` → `Article` with `genre: "PressRelease"`

#### `TouristAttraction` schema (TourismDetailPage)
Include `geo`, `address`, `image`, `touristType`, `aggregateRating` (if reviews added later).

#### `Event` schema (EventDetailPage + EventsPage cards)
Always include `startDate`, `endDate` (if known), `eventStatus`, `organizer`, `location`.

#### `BreadcrumbList` schema — on every page
```json
{
  "@type": "BreadcrumbList",
  "itemListElement": [
    { "@type": "ListItem", "position": 1, "name": "Bosh sahifa", "item": "https://toraqorgon.uz" },
    { "@type": "ListItem", "position": 2, "name": "Yangiliklar", "item": "https://toraqorgon.uz/yangiliklar" },
    { "@type": "ListItem", "position": 3, "name": "{article title}" }
  ]
}
```

#### `FAQPage` schema (HomePage quick-stats + AboutPage)
Wrap district facts (population, area, founded year) as FAQ items for Google featured snippets:
```json
{
  "@type": "FAQPage",
  "mainEntity": [
    { "@type": "Question", "name": "To'raqo'rg'on tumanining aholisi qancha?", "acceptedAnswer": { "@type": "Answer", "text": "..." } },
    { "@type": "Question", "name": "To'raqo'rg'on tumani qachon tashkil etilgan?", "acceptedAnswer": { "@type": "Answer", "text": "..." } }
  ]
}
```

---

### 3. On-Page SEO Rules (enforce in all components)

| Rule | Implementation |
|------|----------------|
| Single `<h1>` per page | Only page title is `<h1>`; section headings start at `<h2>` |
| Descriptive image `alt` | All `<img>` must have `alt` = meaningful text including place name + "To'raqo'rg'on" |
| Cover image dimensions | Always set `width` and `height` attributes; use `loading="lazy"` except hero (eager) |
| Internal linking | Every section card links to its detail page; footer has full site nav |
| Pagination meta | `<link rel="next">` and `<link rel="prev">` on paginated news/events pages |
| Canonical on all pages | Prevent duplicate content from `?lang=` query params |
| No orphan pages | Every page reachable within 2 clicks from homepage |
| `<html lang="">` | Set `lang` attribute dynamically based on current i18n language |

---

### 4. Page Speed & Core Web Vitals

- **Images**: Serve WebP via Supabase `transform` or `imgproxy`. Always set explicit `width`/`height`. Hero image must be `<2KB` for LCP.
- **Fonts**: Use `font-display: swap`. Preload Inter wt 400/600 subset.
- **Code splitting**: Each route is lazy-loaded via `React.lazy()` + `Suspense`.
- **Preconnect**: Add `<link rel="preconnect">` for Supabase domain and fonts.
- **No layout shift**: Skeleton loaders match final layout dimensions exactly (no CLS).
- **Target**: LCP < 2.5s, CLS < 0.1, INP < 200ms on mobile 4G.

---

### 5. Local & Regional SEO

- **Geo targeting**: Use `<meta name="geo.region" content="UZ-NA">` on all pages.
- **NAP consistency**: Name, Address, Phone must be identical across all pages and JSON-LD.
- **Namangan region keywords**: Naturally include "Namangan viloyati", "To'raqo'rg'on tumani" in page titles, h1, and first paragraph of every article.
- **Yandex Webmaster**: Submit sitemap to both Google Search Console **and** Yandex Webmaster (Yandex has strong market share in Uzbekistan).
- **Telegram channel**: Link official Telegram channel prominently; Telegram previews use OG tags.

---

### 6. Multilingual SEO

- `hreflang` on every page linking all 3 language variants (even if content is only in Uzbek, link to the same URL with `?lang=`).
- Uzbek is the canonical language (`x-default`).
- Russian content targets Cyrillic searches (large user base in Uzbekistan/Russia).
- English content targets international queries ("tourism namangan uzbekistan").
- Each language version has its own `<meta name="description">` — never translate literally, write native-quality descriptions.

---

### 7. `<Breadcrumb />` Component
Render visible breadcrumb trail + inject `BreadcrumbList` JSON-LD simultaneously:
```tsx
// Example for PostDetailPage
<Breadcrumb items={[
  { label: t('nav.home'), href: '/' },
  { label: t('nav.news'), href: '/yangiliklar' },
  { label: post.title, href: null }  // current page — no link
]} />
```

---

## Content & Keyword Strategy

> Model this portal on best-in-class city government sites: **gov.uk** (clarity & structure), **amsterdam.nl** (tourism prominence), **nyc.gov** (news + announcements hierarchy), **akimat.kz** (CIS government SEO patterns).

### Primary Keyword Targets (Uzbek)
| Page | Target Keywords |
|------|-----------------|
| Home | `To'raqo'rg'on hokimiyati`, `To'raqo'rg'on tumani`, `Namangan viloyati hokimiyati` |
| News | `To'raqo'rg'on yangiliklari`, `Namangan tumani yangiliklari` |
| Announcements | `To'raqo'rg'on e'lonlar`, `tender e'lonlari Namangan` |
| Tourism | `To'raqo'rg'on turizm`, `Namangan viloyati diqqatga sazovor joylar` |
| Events | `To'raqo'rg'on tadbirlar`, `Namangan viloyati tadbirlar` |
| Officials | `To'raqo'rg'on hokimi`, `rahbariyat Namangan` |
| About | `To'raqo'rg'on tumani tarixi`, `To'raqo'rg'on tumani haqida` |
| Contact | `To'raqo'rg'on hokimiyati manzil`, `hokimiyat telefon raqami` |

### Primary Keyword Targets (Russian)
| Page | Target Keywords |
|------|-----------------|
| Home | `Туракурган хокимият`, `Туракурганский район Наманган` |
| Tourism | `достопримечательности Туракургана`, `туризм Наманганская область` |
| News | `новости Туракурган`, `Наманганская область новости` |

### Primary Keyword Targets (English)
| Page | Target Keywords |
|------|-----------------|
| Tourism | `Toraqo'rg'on tourism`, `Namangan region attractions uzbekistan` |
| About | `Toraqo'rg'on district Namangan Uzbekistan` |

### Content Rules for SEO
1. Every article title must include the district or region name naturally.
2. First 100 words of every article must include the primary keyword once.
3. Use subheadings (`<h2>`, `<h3>`) liberally — Google uses them for featured snippet extraction.
4. Every tourism page must mention nearby Namangan city to capture regional queries.
5. Announcements must include a validity period — use `SpecialAnnouncement` schema for COVID/emergency type notices too.
6. All event pages must have exact dates — Google indexes `Event` schema for the events carousel.

---

## Coding Conventions

- **TypeScript strict mode** — all files `.tsx` / `.ts`, no `any` unless unavoidable.
- **File naming** — PascalCase for components, camelCase for hooks/utilities.
- **API calls** — always via custom hooks wrapping TanStack Query (`useQuery`, `useMutation`).
- **Error handling** — all Supabase calls must handle errors; show `toast` notifications on failure.
- **Loading states** — use skeleton loaders (shadcn/ui `Skeleton`) rather than spinners for content loading.
- **Responsive** — mobile-first Tailwind, all public pages must be fully responsive.
- **Accessibility** — all interactive elements have `aria-label`, keyboard navigable.
- **Slug generation** — auto-generate slugs from Uzbek title using a `slugify` function that handles Uzbek characters (ʻ → u, oʻ → o, gʻ → g, etc.).
- **Date formatting** — use `date-fns` with locale based on current language.
- **No inline styles** — use Tailwind classes exclusively.
- **Environment variables** — never hardcode secrets; use `.env` and reference via `import.meta.env`.

---

## UI Design Guidelines

- **Color palette:**
  - Primary: `#1a5276` (deep government blue)
  - Secondary: `#27ae60` (Uzbek green accent)
  - Background: `#f8f9fa`
  - Text: `#1c1c1c`

- **Font:** `Inter` for UI, `Merriweather` or `Lora` for article body text.

- **Header:** Sticky, white background, district seal/logo on left, navigation links center, language switcher + dashboard login on right.

- **Footer:** Three-column: logo + description | quick links | contact info. Dark background.

- **Cards:** Rounded corners (`rounded-xl`), subtle shadow, hover lift effect.

- **Dashboard sidebar:** Fixed left sidebar with navigation icons + labels, collapsible on mobile.

---

## Key Packages to Install

```bash
# Core
npm install react-router-dom zustand @supabase/supabase-js

# UI
npm install tailwindcss @tailwindcss/typography shadcn-ui lucide-react

# Editor
npm install @tiptap/react @tiptap/starter-kit @tiptap/extension-image \
  @tiptap/extension-link @tiptap/extension-underline @tiptap/extension-text-align \
  @tiptap/extension-highlight @tiptap/extension-table @tiptap/extension-table-row \
  @tiptap/extension-table-header @tiptap/extension-table-cell \
  @tiptap/extension-placeholder @tiptap/extension-character-count \
  @tiptap/extension-youtube @tiptap/extension-typography

# Data & forms
npm install @tanstack/react-query react-hook-form zod @hookform/resolvers

# i18n
npm install i18next react-i18next i18next-browser-languagedetector

# SEO
npm install react-helmet-async

# Utilities
npm install date-fns slugify @dnd-kit/core @dnd-kit/sortable

# Image lightbox
npm install yet-another-react-lightbox
```

---

## Edge Functions (Supabase)

### `send-invite-email`
Triggered when superadmin creates an invitation.  
Sends an email via Resend or Nodemailer with the invite link:
```
https://toraqorgon.uz/auth/accept-invite?token=<invitation.token>
```

### `generate-sitemap` (HTTP Edge Function)
Called by `GET /api/sitemap-news.xml`, `/api/sitemap-tourism.xml`, etc.  
Queries Supabase for all published records and returns a valid XML sitemap:
```xml
<url>
  <loc>https://toraqorgon.uz/yangiliklar/slug</loc>
  <lastmod>2026-03-18</lastmod>
  <changefreq>weekly</changefreq>
  <priority>0.8</priority>
</url>
```

### `generate-rss` (HTTP Edge Function)
Called by `GET /rss/news.xml` and `GET /rss/announcements.xml`.  
Returns valid RSS 2.0 XML with the 20 most recently published posts of the target category.

### `on-user-created` (Database Webhook)
Triggered on `auth.users` INSERT.  
Inserts a default `profiles` row with `role = 'moderator'`.

---

## Example Data Seed (for development)

Seed the following for local development:
- 1 superadmin user (`admin@toraqorgon.uz`)
- 3 moderator users
- 5 published posts (Uzbek content)
- 8 tourism places (mix of nature, historical, cultural)
- 4 upcoming events
- 6 officials

---

## Important Notes for Copilot

1. When generating Supabase queries, always use the typed `supabase` client and check for `error` after every call.
2. All content that can be authored (posts, tourism, events) must support **all three languages** with localized title, description, and rich content body independently.
3. The article reading page (`PostDetailPage`) must feel like **Medium** — clean typography, large cover image, author byline, no clutter.
4. The TipTap editor is the heart of the authoring experience. It must support inline image upload directly to Supabase Storage without leaving the editor.
5. Never expose the dashboard or any moderator/admin functionality to unauthenticated users.
6. Always use `localize()` helper when displaying any multilingual content in components.
7. The invite system must check token expiry and whether it was already accepted before allowing signup.
8. Use TanStack Query for all server state — no direct Supabase calls in components.
9. **SEO is the top priority** — every page must have a unique `<title>`, `<meta name="description">`, canonical URL, and appropriate JSON-LD structured data. Never render a page without these.
10. **Announcements (`/elon`) and Press Releases (`/matbuot`) are distinct pages** — do not merge them with the general news feed. Each has its own route, title, and structured data type.
11. **Posts table `category` must be `'news' | 'announcement' | 'press_release' | 'article'`** — the dashboard editor must show a category selector and the correct public URL is derived from the category.
12. All post cover images must have localized `cover_alt` stored in the DB and rendered in the `<img alt>` attribute — never use empty alt text.
13. Implement view count increment via a Supabase RPC function (not a direct UPDATE) to avoid RLS issues and enable rate-limiting later.
14. The `SearchPage` must use Supabase full-text search (`to_tsvector` / `to_tsquery`) across posts, events, and tourism_places simultaneously; results page must be `noindex`.
15. Submit sitemaps to both **Google Search Console** and **Yandex Webmaster** — Yandex is heavily used in Uzbekistan and Central Asia.
