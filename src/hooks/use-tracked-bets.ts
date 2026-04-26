import { useState, useEffect, useCallback } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/hooks/use-auth';
import { calculateCLV } from '@/lib/rules-engine';
import { toast } from 'sonner';

export interface TrackedBet {
  id: number | null;
  game: string | null;
  team: string | null;
  odds: number | null;
  implied_pct: number | null;
  model_pct: number | null;
  edge_pct: number | null;
  tier: string | null;
  result: string | null;
  closing_line: number | null;
  clv: number | null;
  created_at: string | null;
  side: string | null;
  market: string | null;
  player_name: string | null;
  sportsbook: string | null;
  stake: number | null;
  line: number | null;
  rec_stake: number | null;
  followed_system: boolean | null;
  clv_quality: string | null;
  notes: string | null;
  unit_amount: number | null;
  dollar_amount: number | null;
  profit: number | null;
}

export interface NewBetInput {
  game: string;
  team: string;
  odds: number;
  implied_pct: number;
  model_pct: number;
  edge_pct: number;
  tier: string;
  side: string;
  rec_stake?: number;
  sportsbook?: string;
  unit_amount?: number;
  dollar_amount?: number;
  market?: string;
  player_name?: string;
  line?: number;
  notes?: string;
}

export function useTrackedBets() {
  const { user } = useAuth();
  const [bets, setBets] = useState<TrackedBet[]>([]);
  const [loading, setLoading] = useState(false);

  const fetchBets = useCallback(async () => {
    if (!user) return;
    setLoading(true);
    const { data, error } = await supabase
      .from('user_bets')
      .select('*')
      .eq('user_id', user.id)
      .order('created_at', { ascending: false });

    if (error) {
      console.error('[useTrackedBets] fetch error', error);
      toast.error('Failed to load bets');
    }
    if (!error && data) {
      setBets(data as unknown as TrackedBet[]);
    }
    setLoading(false);
  }, [user]);

  useEffect(() => {
    fetchBets();
  }, [fetchBets]);

  const addBet = async (input: NewBetInput): Promise<number | false> => {
    if (!user) return false;
    const { data, error } = await supabase.from('user_bets').insert({
      user_id: user.id,
      game: input.game,
      team: input.team,
      odds: input.odds,
      implied_pct: input.implied_pct,
      model_pct: input.model_pct,
      edge_pct: input.edge_pct,
      tier: input.tier,
      side: input.side,
      sportsbook: input.sportsbook || null,
      rec_stake: input.rec_stake ?? null,
      unit_amount: input.unit_amount ?? null,
      dollar_amount: input.dollar_amount ?? null,
      market: input.market || null,
      player_name: input.player_name || null,
      line: input.line ?? null,
      notes: input.notes || null,
      followed_system: true,
      result: 'open',
    } as any).select('id').single();
    if (error) {
      console.error('[useTrackedBets] insert error', error);
      // If select failed but insert may have succeeded, still refresh
      if (error.code === 'PGRST116') {
        // No rows returned from select — insert likely worked, just can't get ID
        await fetchBets();
        return -1; // Signal success without known ID
      }
      return false;
    }
    const insertedId = (data as any)?.id;
    await fetchBets();
    // Return ID if available, otherwise return -1 to signal success
    return insertedId != null ? (insertedId as number) : -1;
  };

  const updateResult = async (id: number, result: string) => {
    if (!user) return;
    const { error } = await supabase
      .from('user_bets')
      .update({ result } as any)
      .eq('id', id as any)
      .eq('user_id', user.id);
    if (error) {
      console.error('[useTrackedBets] updateResult error', error);
      toast.error('Failed to update bet result');
    }
    await fetchBets();
  };

  const gradeBet = async (id: number, updates: {
    result?: string;
    closing_line?: number;
    followed_system?: boolean;
    notes?: string;
  }) => {
    if (!user) return;
    const bet = bets.find((b) => b.id === id);
    const payload: Record<string, unknown> = { ...updates };

    if (updates.closing_line != null && bet?.odds != null) {
      const { clv, quality } = calculateCLV(bet.odds, updates.closing_line);
      payload.clv = Math.round(clv * 10) / 10;
      payload.clv_quality = quality;
    }

    // Calculate profit when result is set
    // Use dollar_amount if available, otherwise fall back to unit_amount * 10 (default unit size)
    const stake = bet?.dollar_amount ?? (bet?.unit_amount ? bet.unit_amount * 10 : null);
    if (updates.result && stake && stake > 0) {
      if (updates.result === 'win') {
        const odds = bet?.odds ?? 0;
        const payout = odds > 0
          ? stake * (odds / 100)
          : odds < 0
            ? stake * (100 / Math.abs(odds))
            : 0;
        payload.profit = Math.round(payout * 100) / 100;
      } else if (updates.result === 'loss') {
        payload.profit = -stake;
      } else if (updates.result === 'push') {
        payload.profit = 0;
      }
      // Also persist dollar_amount if it was missing
      if (!bet?.dollar_amount && stake > 0) {
        payload.dollar_amount = stake;
      }
    }

    const { error: gradeError } = await supabase
      .from('user_bets')
      .update(payload as any)
      .eq('id', id as any)
      .eq('user_id', user.id);
    if (gradeError) {
      console.error('[useTrackedBets] gradeBet error', gradeError);
      toast.error('Failed to grade bet');
    }
    await fetchBets();

    // Return profit so caller can adjust bankroll
    return typeof payload.profit === 'number' ? payload.profit : undefined;
  };

  return { bets, loading, fetchBets, addBet, updateResult, gradeBet };
}
