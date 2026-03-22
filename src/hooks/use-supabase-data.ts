import { useQuery } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';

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

export function useUserBets() {
  return useQuery({
    queryKey: ['user_bets'],
    queryFn: async () => {
      const { data, error } = await supabase.from('user_bets').select('*');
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

export function usePerformanceSnapshots() {
  return useQuery({
    queryKey: ['performance_snapshots'],
    queryFn: async () => {
      const { data, error } = await supabase.from('performance_snapshots').select('*');
      if (error) throw error;
      return data ?? [];
    },
  });
}
