import { useQuery } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';

/* ─── Types ─── */

export interface ScoredEdgeRow {
  id: string;
  sport_key: string;
  game_id: string;
  commence_time: string | null;
  home_team: string | null;
  away_team: string | null;
  edge_type: string;
  player_name: string | null;
  market: string;
  side: string;
  line: number | null;
  best_odds: number | null;
  best_book: string | null;
  implied_prob: number;
  layer1_model_edge: number;
  layer2_market: number;
  layer3_bvp: number;
  layer4_sequencing: number;
  layer5_power: number;
  layer6_lineup: number;
  layer7_history: number;
  raw_edge_pct: number;
  confidence: number;
  final_score: number;
  tier: string;
  is_silent_lock: boolean;
  trap_flags: string[];
  is_trapped: boolean;
  rationale: string | null;
  scored_at: string;
  expires_at: string | null;
}

/* ─── Hook ─── */

/**
 * Fetches scored edges from Supabase.
 * Can filter by sport, tier, and/or silent lock status.
 */
export function useScoredEdges(opts: {
  sport?: string;
  tier?: 'A' | 'B' | 'C';
  silentLocksOnly?: boolean;
  enabled?: boolean;
} = {}) {
  const { sport, tier, silentLocksOnly, enabled = true } = opts;

  return useQuery({
    queryKey: ['scored-edges', sport, tier, silentLocksOnly],
    queryFn: async (): Promise<ScoredEdgeRow[]> => {
      let query = supabase
        .from('scored_edges' as any)
        .select('*')
        .eq('is_trapped', false)       // never show trapped edges
        .neq('tier', 'PASS')           // only show actionable edges
        .order('final_score', { ascending: false });

      if (sport) {
        query = query.eq('sport_key', sport);
      }
      if (tier) {
        query = query.eq('tier', tier);
      }
      if (silentLocksOnly) {
        query = query.eq('is_silent_lock', true);
      }

      const { data, error } = await (query as any);
      if (error) throw error;
      return (data ?? []) as unknown as ScoredEdgeRow[];
    },
    enabled,
    refetchInterval: 60_000, // auto-refresh every 60 seconds
    staleTime: 30_000,       // consider fresh for 30 seconds
  });
}

/**
 * Fetches all edges for a specific game.
 */
export function useGameEdges(gameId: string) {
  return useQuery({
    queryKey: ['game-edges', gameId],
    queryFn: async (): Promise<ScoredEdgeRow[]> => {
      const { data, error } = await (supabase
        .from('scored_edges' as any)
        .select('*')
        .eq('game_id', gameId)
        .order('final_score', { ascending: false }) as any);

      if (error) throw error;
      return (data ?? []) as unknown as ScoredEdgeRow[];
    },
    enabled: !!gameId,
  });
}

/**
 * Quick summary stats for the dashboard header.
 */
export function useEdgeSummary() {
  const { data: edges, isLoading } = useScoredEdges();

  const summary = {
    totalEdges: edges?.length ?? 0,
    tierA: edges?.filter(e => e.tier === 'A').length ?? 0,
    tierB: edges?.filter(e => e.tier === 'B').length ?? 0,
    silentLocks: edges?.filter(e => e.is_silent_lock).length ?? 0,
    avgEdge: edges?.length
      ? Math.round((edges.reduce((s, e) => s + e.raw_edge_pct, 0) / edges.length) * 10) / 10
      : 0,
    avgConfidence: edges?.length
      ? Math.round(edges.reduce((s, e) => s + e.confidence, 0) / edges.length)
      : 0,
    topEdge: edges?.[0] ?? null,
  };

  return { summary, isLoading };
}
