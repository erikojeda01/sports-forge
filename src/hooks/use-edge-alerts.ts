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
  timestamp: number;
}

/**
 * Tracks qualifying edge alerts (≥1.5%) across refreshes.
 * Deduplicates by game_id + side so the same opportunity isn't alerted twice.
 */
export function useEdgeAlerts() {
  const [alerts, setAlerts] = useState<EdgeAlert[]>([]);
  const seenRef = useRef<Set<string>>(new Set());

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

      for (const g of games) {
        // Check home side
        if ((g.home_edge_pct ?? 0) >= 1.5) {
          const key = `${g.game_id}::home`;
          if (!seenRef.current.has(key)) {
            seenRef.current.add(key);
            newAlerts.push({
              id: key,
              team: g.home_team,
              opponent: g.away_team,
              side: 'home',
              moneyline: g.best_home_moneyline ?? 0,
              edge: g.home_edge_pct!,
              modelPct: g.model_home_pct ?? 0,
              impliedPct: g.best_home_implied_pct ?? 0,
              isStrong: g.home_edge_pct! >= 3,
              timestamp: Date.now(),
            });
          }
        }

        // Check away side
        if ((g.away_edge_pct ?? 0) >= 1.5) {
          const key = `${g.game_id}::away`;
          if (!seenRef.current.has(key)) {
            seenRef.current.add(key);
            newAlerts.push({
              id: key,
              team: g.away_team,
              opponent: g.home_team,
              side: 'away',
              moneyline: g.best_away_moneyline ?? 0,
              edge: g.away_edge_pct!,
              modelPct: g.model_away_pct ?? 0,
              impliedPct: g.best_away_implied_pct ?? 0,
              isStrong: g.away_edge_pct! >= 3,
              timestamp: Date.now(),
            });
          }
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

  return { alerts, processGames, clearAlerts };
}
