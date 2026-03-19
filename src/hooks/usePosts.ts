import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/lib/supabase';
import type { Post, PostCategory, PaginatedResult } from '@/types';

const PAGE_SIZE = 12;

/* ─── Public queries ─── */

export function usePosts(params: {
  category?: PostCategory;
  page?: number;
  featured?: boolean;
  limit?: number;
} = {}) {
  const { category, page = 1, featured, limit = PAGE_SIZE } = params;

  return useQuery<PaginatedResult<Post>>({
    queryKey: ['posts', { category, page, featured, limit }],
    queryFn: async () => {
      let query = supabase
        .from('posts')
        .select('*, author:profiles(id,full_name,avatar_url)', { count: 'exact' })
        .eq('status', 'published')
        .order('published_at', { ascending: false });

      if (category) query = query.eq('category', category);
      if (featured !== undefined) query = query.eq('is_featured', featured);

      const from = (page - 1) * limit;
      query = query.range(from, from + limit - 1);

      const { data, error, count } = await query;
      if (error) throw error;

      return {
        data: (data as Post[]) ?? [],
        count: count ?? 0,
        page,
        pageSize: limit,
        totalPages: Math.ceil((count ?? 0) / limit),
      };
    },
  });
}

export function usePost(slug: string) {
  return useQuery<Post | null>({
    queryKey: ['post', slug],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('posts')
        .select('*, author:profiles(id,full_name,avatar_url)')
        .eq('slug', slug)
        .eq('status', 'published')
        .single();

      if (error) return null;

      // Increment view count via RPC
      await supabase.rpc('increment_post_view', { post_slug: slug });

      return data as Post;
    },
    enabled: !!slug,
  });
}

/* ─── Dashboard queries ─── */

export function useAllPosts() {
  return useQuery<Post[]>({
    queryKey: ['posts', 'all'],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('posts')
        .select('*')
        .order('created_at', { ascending: false });
      if (error) throw error;
      return (data as Post[]) ?? [];
    },
  });
}

export function usePostById(id: string) {
  return useQuery<Post | null>({
    queryKey: ['post', 'id', id],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('posts')
        .select('*')
        .eq('id', id)
        .single();
      if (error) return null;
      return data as Post;
    },
    enabled: !!id,
  });
}

export function useCreatePost() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (post: Partial<Post>) => {
      const { data, error } = await supabase
        .from('posts')
        .insert(post)
        .select()
        .single();
      if (error) throw error;
      return data as Post;
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ['posts'] }),
  });
}

export function useUpdatePost() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async ({ id, ...updates }: Partial<Post> & { id: string }) => {
      const { data, error } = await supabase
        .from('posts')
        .update({ ...updates, updated_at: new Date().toISOString() })
        .eq('id', id)
        .select()
        .single();
      if (error) throw error;
      return data as Post;
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ['posts'] }),
  });
}

export function useDeletePost() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase.from('posts').delete().eq('id', id);
      if (error) throw error;
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ['posts'] }),
  });
}
