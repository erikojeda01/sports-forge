import { useCallback, useRef, useState } from 'react';

export interface EdgeAlert {
  id: string;
  team: string;
  opponent: string;
  side: 'home' | 'away';
  moneyline: number;
  edge: number;
  modelPct: number;
  impliedPct: number;
  isStrong: boolean;
  tier: 'SE24 ELITE' | 'STRONG' | 'MEDIUM';
  timestamp: number;
}

function edgeTier(edge: number): 'SE24 ELITE' | 'STRONG' | 'MEDIUM' | null {
  if (edge >= 5) return 'SE24 ELITE';
  if (edge >= 3) return 'STRONG';
  if (edge >= 1.5) return 'MEDIUM';
  return null;
}

/**
 * Tracks qualifying edge alerts (≥1.5%) across refreshes.
 * Deduplicates by game_id + side + tier so the same opportunity isn't alerted twice
 * unless the edge tier changes (e.g. B → A).
 */
export function useEdgeAlerts() {
  const [alerts, setAlerts] = useState<EdgeAlert[]>([]);
  const seenRef = useRef<Map<string, string>>(new Map());
  const [lastRefresh, setLastRefresh] = useState<number | null>(null);
  const [gameCount, setGameCount] = useState(0);

  const processGames = useCallback(
    (
      games: Array<{
        game_id: string;
        home_team: string;
        away_team: string;
        best_home_moneyline?: number;
        best_away_moneyline?: number;
        best_home_implied_pct?: number;
        best_away_implied_pct?: number;
        model_home_pct?: number;
        model_away_pct?: number;
        home_edge_pct?: number;
        away_edge_pct?: number;
      }>
    ) => {
      const newAlerts: EdgeAlert[] = [];
      setLastRefresh(Date.now());
      setGameCount(games.length);

      for (const g of games) {
        const sides: Array<{ side: 'home' | 'away'; edge: number; team: string; opp: string; ml?: number; model?: number; implied?: number }> = [];

        if ((g.home_edge_pct ?? 0) >= 1.5) {
          sides.push({ side: 'home', edge: g.home_edge_pct!, team: g.home_team, opp: g.away_team, ml: g.best_home_moneyline, model: g.model_home_pct, implied: g.best_home_implied_pct });
        }
        if ((g.away_edge_pct ?? 0) >= 1.5) {
          sides.push({ side: 'away', edge: g.away_edge_pct!, team: g.away_team, opp: g.home_team, ml: g.best_away_moneyline, model: g.model_away_pct, implied: g.best_away_implied_pct });
        }

        for (const s of sides) {
          const tier = edgeTier(s.edge)!;
          const baseKey = `${g.game_id}::${s.side}`;
          const prevTier = seenRef.current.get(baseKey);

          // Skip if same tier already alerted
          if (prevTier === tier) continue;

          seenRef.current.set(baseKey, tier);
          newAlerts.push({
            id: `${baseKey}::${tier}::${Date.now()}`,
            team: s.team,
            opponent: s.opp,
            side: s.side,
            moneyline: s.ml ?? 0,
            edge: s.edge,
            modelPct: s.model ?? 0,
            impliedPct: s.implied ?? 0,
            isStrong: tier === 'SE24 ELITE' || tier === 'STRONG',
            tier,
            timestamp: Date.now(),
          });
        }
      }

      if (newAlerts.length > 0) {
        setAlerts((prev) => [...newAlerts, ...prev]);
      }

      return newAlerts.length;
    },
    []
  );

  const clearAlerts = useCallback(() => {
    setAlerts([]);
    seenRef.current.clear();
  }, []);

  const officialPlaysToday = alerts.filter((a) => a.tier === 'SE24 ELITE' || a.tier === 'STRONG').length;
  const aPlays = alerts.filter((a) => a.tier === 'SE24 ELITE').length;
  const bPlays = alerts.filter((a) => a.tier === 'STRONG').length;

  return { alerts, processGames, clearAlerts, lastRefresh, gameCount, officialPlaysToday, aPlays, bPlays };
}
