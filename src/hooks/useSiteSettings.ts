import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/lib/supabase';
import type { SiteSettings } from '@/types';

export function useSiteSettings() {
  return useQuery<SiteSettings>({
    queryKey: ['site_settings'],
    queryFn: async () => {
      const { data, error } = await supabase.from('site_settings').select('*');
      if (error) throw error;

      const settings: SiteSettings = {};
      for (const row of data ?? []) {
        (settings as Record<string, unknown>)[row.key] = row.value;
      }
      return settings;
    },
    staleTime: 1000 * 60 * 10, // 10 minutes
  });
}

export function useUpdateSiteSetting() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async ({ key, value }: { key: string; value: unknown }) => {
      const { error } = await supabase
        .from('site_settings')
        .upsert({ key, value, updated_at: new Date().toISOString() });
      if (error) throw error;
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ['site_settings'] }),
  });
}
