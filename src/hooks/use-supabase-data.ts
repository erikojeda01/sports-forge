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

/** Live edge alerts from the pull-odds pipeline (has real team names) */
export function useAlerts() {
  return useQuery({
    queryKey: ['alerts'],
    queryFn: async () => {
      // 18h rolling window: catches US evening games whose UTC `created_at`
      // already rolled past local midnight, without leaking 2-day-old rows.
      const cutoff = new Date(Date.now() - 18 * 60 * 60 * 1000).toISOString();
      const { data, error } = await supabase
        .from('alerts')
        .select('*')
        .gte('created_at', cutoff)
        .order('edge_pct', { ascending: false });
      if (error) throw error;
      console.log('[DEBUG useAlerts]', data?.length ?? 0, 'alerts found, cutoff:', cutoff);
      if (data && data.length > 0) {
        const keyCounts: Record<string, number> = {};
        for (const row of data) keyCounts[row.sport_key ?? 'unknown'] = (keyCounts[row.sport_key ?? 'unknown'] ?? 0) + 1;
        console.log('[DEBUG useAlerts] sport_key breakdown:', keyCounts);
      }
      return data ?? [];
    },
    refetchInterval: 5 * 60 * 1000, // Refresh every 5 min
  });
}

/** Player props from the pull-odds pipeline */
export function usePlayerProps() {
  return useQuery({
    queryKey: ['player_props'],
    queryFn: async () => {
      // Same 18h rolling cutoff as alerts — keeps tonight's lines, drops yesterday's.
      const cutoff = new Date(Date.now() - 18 * 60 * 60 * 1000).toISOString();
      const { data, error } = await supabase
        .from('player_props')
        .select('*')
        .gte('captured_at', cutoff)
        .order('captured_at', { ascending: false });
      if (error) throw error;
      console.log('[DEBUG usePlayerProps]', data?.length ?? 0, 'props found, cutoff:', cutoff);
      if (data && data.length > 0) {
        const keyCounts: Record<string, number> = {};
        for (const row of data) keyCounts[row.sport_key ?? 'unknown'] = (keyCounts[row.sport_key ?? 'unknown'] ?? 0) + 1;
        console.log('[DEBUG usePlayerProps] sport_key breakdown:', keyCounts);
      }
      return data ?? [];
    },
    refetchInterval: 5 * 60 * 1000,
  });
}

/** Daily pick records (graded by nightly pipeline) */
export function useDailyRecords() {
  return useQuery({
    queryKey: ['daily_records'],
    queryFn: async () => {
      // Get last 7 days of records
      const weekAgo = new Date();
      weekAgo.setDate(weekAgo.getDate() - 7);
      const { data, error } = await supabase
        .from('daily_records')
        .select('*')
        .gte('record_date', weekAgo.toISOString().slice(0, 10))
        .order('record_date', { ascending: false });
      if (error) throw error;
      return data ?? [];
    },
    refetchInterval: 10 * 60 * 1000, // Refresh every 10 min
  });
}

/** Yesterday's graded alerts (completed picks with W/L results) */
export function useYesterdayResults() {
  return useQuery({
    queryKey: ['yesterday_results'],
    queryFn: async () => {
      const yesterday = new Date();
      yesterday.setDate(yesterday.getDate() - 1);
      const yStr = yesterday.toISOString().slice(0, 10);
      const { data, error } = await supabase
        .from('alerts')
        .select('*')
        .not('result', 'is', null)
        .gte('created_at', `${yStr}T00:00:00Z`)
        .lt('created_at', `${yStr}T23:59:59Z`)
        .order('edge_pct', { ascending: false });
      if (error) throw error;
      return data ?? [];
    },
    refetchInterval: 10 * 60 * 1000,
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
    refetchInterval: 5 * 60 * 1000,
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
    refetchInterval: 5 * 60 * 1000,
  });
}
