import { useQuery } from '@tanstack/react-query';
import { supabase } from '@/lib/supabase';

export interface SearchResult {
  type: 'post' | 'tourism' | 'event';
  id: string;
  slug: string;
  title_uz: string;
  title_ru: string | null;
  title_en: string | null;
  excerpt: string | null;
  cover_url: string | null;
  rank: number;
}

export interface SearchResults {
  posts: SearchResult[];
  tourism: SearchResult[];
  events: SearchResult[];
  all: SearchResult[];
}

export function useSearch(query: string) {
  return useQuery<SearchResults>({
    queryKey: ['search', query],
    queryFn: async () => {
      if (!query.trim()) return { posts: [], tourism: [], events: [], all: [] };

      const { data, error } = await supabase
        .rpc('search_content', { search_query: query.trim(), result_limit: 30 });

      if (error) throw error;

      const rows = (data as SearchResult[]) ?? [];
      return {
        all:     rows,
        posts:   rows.filter(r => r.type === 'post'),
        tourism: rows.filter(r => r.type === 'tourism'),
        events:  rows.filter(r => r.type === 'event'),
      };
    },
    enabled: query.trim().length > 1,
  });
}
