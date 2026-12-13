import { useState, useEffect, useCallback } from 'react';
import { cloudflare } from '@/integrations/cloudflare/client';

export type ScorerRole = 'scorer' | 'primary_scorer' | 'secondary_scorer' | 'admin' | 'user' | null;

export function useScorerRole() {
  const [scorerRole, setScorerRole] = useState<ScorerRole>(null);
  const [isLoading, setIsLoading] = useState(true);

  const checkScorerRole = useCallback(async (userId: string): Promise<ScorerRole> => {
    try {
      const { data, error } = await cloudflare
        .from('user_roles')
        .select('role')
        .eq('user_id', userId);

      if (error) {
        console.error('Error checking scorer role:', error);
        return null;
      }

      // Check for specific roles in priority order
      const roles = data?.map(r => r.role) || [];
      
      if (roles.includes('admin') || roles.includes('co_admin')) return 'admin';
      if (roles.includes('primary_scorer')) return 'primary_scorer';
      if (roles.includes('secondary_scorer')) return 'secondary_scorer';
      if (roles.includes('user')) return 'user';
      
      return null;
    } catch (error) {
      console.error('Error checking scorer role:', error);
      return null;
    }
  }, []);

  useEffect(() => {
    const checkRole = async () => {
      const { data: { session } } = await cloudflare.auth.getSession();
      
      if (session?.user) {
        const role = await checkScorerRole(session.user.id);
        setScorerRole(role);
      }
      setIsLoading(false);
    };

    checkRole();

    const { data: { subscription } } = cloudflare.auth.onAuthStateChange(
      async (event, session) => {
        if (session?.user) {
          const role = await checkScorerRole(session.user.id);
          setScorerRole(role);
        } else {
          setScorerRole(null);
        }
        setIsLoading(false);
      }
    );

    return () => subscription.unsubscribe();
  }, [checkScorerRole]);

  const isPrimaryScorer = scorerRole === 'primary_scorer' || scorerRole === 'admin';
  const isSecondaryScorer = scorerRole === 'secondary_scorer';
  const isScorer = isPrimaryScorer || isSecondaryScorer;
  const canScore = isScorer;

  return {
    scorerRole,
    isLoading,
    isScorer,
    isPrimaryScorer,
    isSecondaryScorer,
    canScore,
  };
}
