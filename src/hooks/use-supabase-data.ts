import { useQuery } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/hooks/use-auth';

// Public tables — no auth required
export function useGames() {
  return useQuery({
    queryKey: ['games'],
    queryFn: async () => {
      const { data, error } = await supabase.from('games').select('*');
      if (error) throw error;
      return data ?? [];
    },
  });
}

export function usePlays() {
  return useQuery({
    queryKey: ['plays'],
    queryFn: async () => {
      const { data, error } = await supabase.from('plays').select('*');
      if (error) throw error;
      return data ?? [];
    },
  });
}

export function useLineDiscrepancies() {
  return useQuery({
    queryKey: ['line_discrepancies'],
    queryFn: async () => {
      const { data, error } = await supabase.from('line_discrepancies').select('*');
      if (error) throw error;
      return data ?? [];
    },
  });
}

// Private tables — require authenticated user
export function useUserBets() {
  const { user } = useAuth();
  return useQuery({
    queryKey: ['user_bets', user?.id],
    enabled: !!user,
    queryFn: async () => {
      const { data, error } = await supabase
        .from('user_bets')
        .select('*')
        .eq('user_id', user!.id);
      if (error) throw error;
      return data ?? [];
    },
  });
}

export function usePerformanceSnapshots() {
  const { user } = useAuth();
  return useQuery({
    queryKey: ['performance_snapshots', user?.id],
    enabled: !!user,
    queryFn: async () => {
      const { data, error } = await supabase
        .from('performance_snapshots')
        .select('*')
        .eq('user_id', user!.id);
      if (error) throw error;
      return data ?? [];
    },
  });
}
