import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/lib/supabase';
import type { TourismPlace, TourismCategory } from '@/types';

export function useTourismPlaces(category?: TourismCategory) {
  return useQuery<TourismPlace[]>({
    queryKey: ['tourism', { category }],
    queryFn: async () => {
      let query = supabase
        .from('tourism_places')
        .select('*')
        .eq('status', 'published')
        .order('created_at', { ascending: false });

      if (category) query = query.eq('category', category);

      const { data, error } = await query;
      if (error) throw error;
      return (data as TourismPlace[]) ?? [];
    },
  });
}

export function useTourismPlace(slug: string) {
  return useQuery<TourismPlace | null>({
    queryKey: ['tourism', slug],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('tourism_places')
        .select('*')
        .eq('slug', slug)
        .eq('status', 'published')
        .single();
      if (error) return null;
      return data as TourismPlace;
    },
    enabled: !!slug,
  });
}

export function useAllTourismPlaces() {
  return useQuery<TourismPlace[]>({
    queryKey: ['tourism', 'all'],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('tourism_places')
        .select('*')
        .order('created_at', { ascending: false });
      if (error) throw error;
      return (data as TourismPlace[]) ?? [];
    },
  });
}

export function useCreateTourismPlace() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (place: Partial<TourismPlace>) => {
      const { data, error } = await supabase
        .from('tourism_places')
        .insert(place)
        .select()
        .single();
      if (error) throw error;
      return data as TourismPlace;
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ['tourism'] }),
  });
}

export function useUpdateTourismPlace() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async ({ id, ...updates }: Partial<TourismPlace> & { id: string }) => {
      const { data, error } = await supabase
        .from('tourism_places')
        .update({ ...updates, updated_at: new Date().toISOString() })
        .eq('id', id)
        .select()
        .single();
      if (error) throw error;
      return data as TourismPlace;
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ['tourism'] }),
  });
}

export function useDeleteTourismPlace() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase.from('tourism_places').delete().eq('id', id);
      if (error) throw error;
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ['tourism'] }),
  });
}

export function useTourismById(id?: string) {
  return useQuery<TourismPlace | null>({
    queryKey: ['tourism', 'id', id],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('tourism_places')
        .select('*')
        .eq('id', id!)
        .single();
      if (error) return null;
      return data as TourismPlace;
    },
    enabled: !!id,
  });
}
