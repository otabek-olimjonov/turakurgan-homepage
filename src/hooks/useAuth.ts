import { useEffect } from 'react';
import { supabase } from '@/lib/supabase';
import { useAuthStore } from '@/store/authStore';

export function useAuth() {
  const { user, profile, loading, setUser, setLoading, fetchProfile, signOut } =
    useAuthStore();

  useEffect(() => {
    // Get initial session
    supabase.auth.getSession().then(({ data: { session } }) => {
      setUser(session?.user ?? null);
      if (session?.user) {
        fetchProfile(session.user.id).finally(() => setLoading(false));
      } else {
        setLoading(false);
      }
    });

    // Listen for auth changes
    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) => {
      setUser(session?.user ?? null);
      if (session?.user) {
        fetchProfile(session.user.id);
      }
    });

    return () => subscription.unsubscribe();
  }, [setUser, setLoading, fetchProfile]);

  const isSuperadmin = profile?.role === 'superadmin';
  const isModerator = profile?.role === 'moderator';
  const isAuthenticated = !!user && !!profile && profile.is_active;

  return { user, profile, loading, isSuperadmin, isModerator, isAuthenticated, signOut };
}
