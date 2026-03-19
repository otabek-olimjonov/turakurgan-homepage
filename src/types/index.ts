/* ─────────────────────── Auth & Profiles ─────────────────────── */

export type UserRole = 'superadmin' | 'moderator';

export interface Profile {
  id: string;
  full_name: string | null;
  avatar_url: string | null;
  role: UserRole;
  is_active: boolean;
  created_at: string;
}

/* ─────────────────────── Posts ─────────────────────── */

export type PostCategory = 'news' | 'announcement' | 'press_release' | 'article';
export type PostStatus = 'draft' | 'published' | 'archived';

export interface Post {
  id: string;
  slug: string;
  title_uz: string;
  title_ru: string | null;
  title_en: string | null;
  excerpt_uz: string | null;
  excerpt_ru: string | null;
  excerpt_en: string | null;
  content_uz: string | null;
  content_ru: string | null;
  content_en: string | null;
  cover_url: string | null;
  cover_alt_uz: string | null;
  cover_alt_ru: string | null;
  cover_alt_en: string | null;
  category: PostCategory;
  status: PostStatus;
  is_featured: boolean;
  seo_title_uz: string | null;
  seo_title_ru: string | null;
  seo_title_en: string | null;
  seo_desc_uz: string | null;
  seo_desc_ru: string | null;
  seo_desc_en: string | null;
  view_count: number;
  author_id: string | null;
  published_at: string | null;
  created_at: string;
  updated_at: string;
  author?: Profile;
}

/* ─────────────────────── Tourism ─────────────────────── */

export type TourismCategory = 'nature' | 'historical' | 'cultural' | 'religious' | 'recreational';
export type TourismStatus = 'draft' | 'published';

export interface TourismPlace {
  id: string;
  slug: string;
  name_uz: string;
  name_ru: string | null;
  name_en: string | null;
  description_uz: string | null;
  description_ru: string | null;
  description_en: string | null;
  content_uz: string | null;
  content_ru: string | null;
  content_en: string | null;
  cover_url: string | null;
  gallery: string[] | null;
  category: TourismCategory;
  location_lat: number | null;
  location_lng: number | null;
  address: string | null;
  status: TourismStatus;
  author_id: string | null;
  created_at: string;
  updated_at: string;
}

/* ─────────────────────── Events ─────────────────────── */

export type EventStatus = 'upcoming' | 'ongoing' | 'past' | 'draft';

export interface Event {
  id: string;
  slug: string;
  title_uz: string;
  title_ru: string | null;
  title_en: string | null;
  description_uz: string | null;
  description_ru: string | null;
  description_en: string | null;
  content_uz: string | null;
  content_ru: string | null;
  content_en: string | null;
  cover_url: string | null;
  event_date: string;
  location: string | null;
  status: EventStatus;
  author_id: string | null;
  created_at: string;
}

/* ─────────────────────── Officials ─────────────────────── */

export interface Official {
  id: string;
  full_name_uz: string;
  full_name_ru: string | null;
  full_name_en: string | null;
  position_uz: string;
  position_ru: string | null;
  position_en: string | null;
  bio_uz: string | null;
  bio_ru: string | null;
  bio_en: string | null;
  photo_url: string | null;
  email: string | null;
  phone: string | null;
  sort_order: number;
  is_visible: boolean;
  created_at: string;
}

/* ─────────────────────── Site Settings ─────────────────────── */

export interface SiteSettings {
  district_name?: { uz: string; ru: string; en: string };
  about_content?: { uz: string; ru: string; en: string };
  contact_info?: {
    address: string;
    phone: string;
    email: string;
    workingHours: string;
  };
  social_links?: {
    telegram?: string;
    facebook?: string;
    instagram?: string;
    youtube?: string;
  };
  hero_banner?: Array<{
    imageUrl: string;
    titleUz: string;
    titleRu?: string;
    titleEn?: string;
    subtitleUz?: string;
    subtitleRu?: string;
    subtitleEn?: string;
    linkUrl?: string;
  }>;
  district_stats?: {
    population: string;
    area: string;
    founded: string;
    villages: string;
  };
  seo_defaults?: { titleUz: string; descriptionUz: string; ogImage: string };
  google_maps_embed?: { embedUrl: string };
}

/* ─────────────────────── Invitations ─────────────────────── */

export interface Invitation {
  id: string;
  email: string;
  token: string;
  invited_by: string | null;
  accepted: boolean;
  expires_at: string;
  created_at: string;
}

/* ─────────────────────── Contact Messages ─────────────────────── */

export interface ContactMessage {
  id: string;
  full_name: string;
  email: string | null;
  phone: string | null;
  subject: string;
  message: string;
  is_read: boolean;
  created_at: string;
}

/* ─────────────────────── Pagination ─────────────────────── */

export interface PaginatedResult<T> {
  data: T[];
  count: number;
  page: number;
  pageSize: number;
  totalPages: number;
}
