import { useState, useCallback, useRef, useEffect } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { toast } from 'sonner';

/* ─── Types ─── */

export interface CachedOddsRow {
  id: string;
  sport_key: string;
  game_id: string;
  commence_time: string | null;
  home_team: string | null;
  away_team: string | null;
  bookmaker: string;
  market: string;
  outcomes: Array<{ name: string; price: number; point?: number }>;
  last_update: string;
  fetched_at: string;
}

export interface GameOdds {
  game_id: string;
  commence_time: string | null;
  home_team: string;
  away_team: string;
  bookmakers: Array<{
    key: string;
    markets: Array<{
      key: string;
      outcomes: Array<{ name: string; price: number; point?: number }>;
    }>;
  }>;
}

/* ─── Constants ─── */

const COOLDOWN_MS = 30_000; // 30-second refresh cooldown
const STALE_MINUTES = 5;    // Consider data stale after 5 min (triggers auto-refresh)

/* ─── Hook ─── */

/**
 * Reads cached odds from Supabase (populated by backend edge function).
 * Enforces a 30-second cooldown between manual refreshes to prevent abuse.
 * Data is served from the cache — no direct Odds API calls from the frontend.
 */
export function useCachedOdds(sportKey: string) {
  const [games, setGames] = useState<GameOdds[]>([]);
  const [loading, setLoading] = useState(false);
  const [lastRefresh, setLastRefresh] = useState<number | null>(null);
  const [cooldownRemaining, setCooldownRemaining] = useState(0);
  const cooldownTimer = useRef<ReturnType<typeof setInterval> | null>(null);
  const lastFetchRef = useRef<number>(0);

  /* ── Aggregate rows into GameOdds structure ── */
  const aggregateRows = useCallback((rows: CachedOddsRow[]): GameOdds[] => {
    const gameMap = new Map<string, GameOdds>();

    for (const row of rows) {
      if (!gameMap.has(row.game_id)) {
        gameMap.set(row.game_id, {
          game_id: row.game_id,
          commence_time: row.commence_time,
          home_team: row.home_team ?? '',
          away_team: row.away_team ?? '',
          bookmakers: [],
        });
      }

      const game = gameMap.get(row.game_id)!;
      let bookmaker = game.bookmakers.find(b => b.key === row.bookmaker);
      if (!bookmaker) {
        bookmaker = { key: row.bookmaker, markets: [] };
        game.bookmakers.push(bookmaker);
      }

      bookmaker.markets.push({
        key: row.market,
        outcomes: row.outcomes,
      });
    }

    // Sort by commence_time
    return Array.from(gameMap.values()).sort(
      (a, b) => (a.commence_time ?? '').localeCompare(b.commence_time ?? '')
    );
  }, []);

  /* ── Fetch from Supabase cache ── */
  const fetchOdds = useCallback(async (force = false) => {
    const now = Date.now();
    const elapsed = now - lastFetchRef.current;

    // Enforce 30-second cooldown unless forced (initial load)
    if (!force && elapsed < COOLDOWN_MS) {
      const remaining = Math.ceil((COOLDOWN_MS - elapsed) / 1000);
      toast.info(`Refresh available in ${remaining}s`);
      return;
    }

    setLoading(true);
    try {
      const { data, error } = await (supabase
        .from('cached_odds' as any)
        .select('*')
        .eq('sport_key', sportKey)
        .order('commence_time', { ascending: true }) as any);

      if (error) throw error;

      const rows = (data ?? []) as unknown as CachedOddsRow[];
      setGames(aggregateRows(rows));
      setLastRefresh(Date.now());
      lastFetchRef.current = Date.now();

      // Start cooldown countdown
      setCooldownRemaining(30);
      if (cooldownTimer.current) clearInterval(cooldownTimer.current);
      cooldownTimer.current = setInterval(() => {
        setCooldownRemaining(prev => {
          if (prev <= 1) {
            if (cooldownTimer.current) clearInterval(cooldownTimer.current);
            return 0;
          }
          return prev - 1;
        });
      }, 1000);
    } catch (err: any) {
      console.error('Failed to fetch cached odds:', err);
      toast.error('Failed to load odds data');
    } finally {
      setLoading(false);
    }
  }, [sportKey, aggregateRows]);

  /* ── Auto-fetch on mount ── */
  useEffect(() => {
    fetchOdds(true); // force = true bypasses cooldown on initial load
    return () => {
      if (cooldownTimer.current) clearInterval(cooldownTimer.current);
    };
  }, [sportKey]); // eslint-disable-line react-hooks/exhaustive-deps

  /* ── Check if data is stale ── */
  const isStale = lastRefresh
    ? Date.now() - lastRefresh > STALE_MINUTES * 60 * 1000
    : true;

  return {
    games,
    loading,
    lastRefresh,
    cooldownRemaining,
    isStale,
    refresh: () => fetchOdds(false),
    forceRefresh: () => fetchOdds(true),
  };
}
