/**
 * Custom React hooks for role-based access control
 */
import { useState, useEffect } from 'react';
import { supabase } from '../lib/supabase';

/**
 * Hook to get current user's profile and role
 */
export function useAuth() {
  const [user, setUser] = useState(null);
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Get initial session
    supabase.auth.getSession().then(({ data: { session } }) => {
      setUser(session?.user ?? null);
      if (session?.user) {
        fetchProfile(session.user.id);
      } else {
        setLoading(false);
      }
    });

    // Listen for auth changes
    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      setUser(session?.user ?? null);
      if (session?.user) {
        fetchProfile(session.user.id);
      } else {
        setProfile(null);
        setLoading(false);
      }
    });

    return () => subscription.unsubscribe();
  }, []);

  const fetchProfile = async (userId) => {
    try {
      const { data, error } = await supabase
        .from('profiles')
        .select('*')
        .eq('id', userId)
        .single();

      if (error) throw error;
      setProfile(data);
    } catch (error) {
      console.error('Error fetching profile:', error);
    } finally {
      setLoading(false);
    }
  };

  return { user, profile, loading, role: profile?.role };
}

/**
 * Hook to check if user has a specific role
 */
export function useRole(requiredRole) {
  const { role, loading } = useAuth();

  const roleHierarchy = {
    'admin': 4,
    'editor': 3,
    'author': 2,
    'viewer': 1
  };

  const hasRole = !loading && role && roleHierarchy[role] >= roleHierarchy[requiredRole];

  return { hasRole, role, loading };
}

/**
 * Hook for permission checks
 */
export function usePermissions() {
  const { role, loading } = useAuth();

  const permissions = {
    canCreate: ['admin', 'editor', 'author'].includes(role),
    canEdit: ['admin', 'editor'].includes(role),
    canEditOwn: ['admin', 'editor', 'author'].includes(role),
    canDelete: ['admin'].includes(role),
    canDeleteOwn: ['admin', 'author'].includes(role),
    canPublish: ['admin', 'editor'].includes(role),
    canManageUsers: ['admin'].includes(role),
    canViewAnalytics: ['admin', 'editor', 'author'].includes(role), // Authors can see their own analytics
  };

  return { ...permissions, role, loading };
}
