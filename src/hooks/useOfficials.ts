import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/lib/supabase';
import type { Official } from '@/types';

export function useOfficials() {
  return useQuery<Official[]>({
    queryKey: ['officials'],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('officials')
        .select('*')
        .eq('is_visible', true)
        .order('sort_order', { ascending: true });
      if (error) throw error;
      return (data as Official[]) ?? [];
    },
  });
}

export function useAllOfficials() {
  return useQuery<Official[]>({
    queryKey: ['officials', 'all'],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('officials')
        .select('*')
        .order('sort_order', { ascending: true });
      if (error) throw error;
      return (data as Official[]) ?? [];
    },
  });
}

export function useCreateOfficial() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (official: Partial<Official>) => {
      const { data, error } = await supabase
        .from('officials')
        .insert(official)
        .select()
        .single();
      if (error) throw error;
      return data as Official;
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ['officials'] }),
  });
}

export function useUpdateOfficial() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async ({ id, ...updates }: Partial<Official> & { id: string }) => {
      const { data, error } = await supabase
        .from('officials')
        .update(updates)
        .eq('id', id)
        .select()
        .single();
      if (error) throw error;
      return data as Official;
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ['officials'] }),
  });
}

export function useDeleteOfficial() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase.from('officials').delete().eq('id', id);
      if (error) throw error;
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ['officials'] }),
  });
}
