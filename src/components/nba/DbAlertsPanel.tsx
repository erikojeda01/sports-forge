import { useState } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/hooks/use-auth';
import { useTrackedBets } from '@/hooks/use-tracked-bets';
import { useBankroll } from '@/hooks/use-bankroll';
import { tierLabel } from '@/lib/rules-engine';
import { Bell, RefreshCw, Flame, Shield, Eye, X, DollarSign } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { toast } from 'sonner';

interface DbAlert {
  id: string;
  team: string;
  side: string;
  edge_pct: number;
  tier: string;
  moneyline: number | null;
  implied_pct: number | null;
  model_pct: number | null;
  recommendation: string | null;
  confidence: string | null;
  created_at: string | null;
  game_id: string;
  alert_key: string;
  sport_key: string | null;
  status: string | null;
  viewed_at: string | null;
  bet_id: string | null;
  notes: string | null;
}

function formatOdds(v: number | null) {
  if (v == null) return '—';
  return v > 0 ? `+${v}` : `${v}`;
}

function alertTierLabel(tier: string) {
  if (tier === 'A') return 'Strong Play';
  if (tier === 'B') return 'Playable';
  return tier;
}

function statusLabel(status: string | null) {
  switch (status) {
    case 'viewed': return 'Viewed';
    case 'passed': return 'Passed';
    case 'bet_placed': return 'Bet Placed';
    default: return null;
  }
}

interface DbAlertsPanelProps {
  sportKey?: string;
}

export function DbAlertsPanel({ sportKey }: DbAlertsPanelProps = {}) {
  const [refreshKey, setRefreshKey] = useState(0);
  const [acting, setActing] = useState<string | null>(null);
  const queryClient = useQueryClient();
  const { user } = useAuth();
  const { addBet } = useTrackedBets();
  const { settings: bankrollSettings } = useBankroll();

  const { data: alerts = [], isLoading, isFetching } = useQuery({
    queryKey: ['db-alerts', refreshKey, sportKey],
    queryFn: async () => {
      let query = supabase
        .from('alerts')
        .select('*')
        .in('tier', ['A', 'B'])
        .order('created_at', { ascending: false })
        .limit(50);
      if (sportKey) {
        query = query.eq('sport_key', sportKey);
      }
      const { data, error } = await query;
      if (error) throw error;
      const rows = (data ?? []) as DbAlert[];

      const gameIds = [...new Set(rows.map((r) => r.game_id))];
      if (gameIds.length > 0) {
        const { data: snaps } = await supabase
          .from('odds_snapshots')
          .select('game_id, home_team, away_team')
          .in('game_id', gameIds);
        const gameMap = new Map<string, { home: string; away: string }>();
        (snaps ?? []).forEach((s: any) => {
          if (!gameMap.has(s.game_id) && s.home_team && s.away_team) {
            gameMap.set(s.game_id, { home: s.home_team, away: s.away_team });
          }
        });
        return rows.map((r) => {
          const teams = gameMap.get(r.game_id);
          if (teams) {
            const resolvedTeam = r.side === 'home' ? teams.home : teams.away;
            return { ...r, team: resolvedTeam };
          }
          return r;
        });
      }
      return rows;
    },
  });

  const updateAlertStatus = async (id: string, status: string, extra?: Record<string, unknown>) => {
    setActing(id);
    const payload: Record<string, unknown> = { status, ...extra };
    console.log('[updateAlertStatus] id:', id, 'payload:', payload);
    const { error, data } = await supabase
      .from('alerts')
      .update(payload as any)
      .eq('id', id)
      .select();
    console.log('[updateAlertStatus] response:', { error, data });
    if (error) {
      toast.error('Failed to update alert');
      console.error(error);
    }
    setActing(null);
    queryClient.invalidateQueries({ queryKey: ['db-alerts'] });
  };

  const handleMarkViewed = (alert: DbAlert) => {
    updateAlertStatus(alert.id, 'viewed', { viewed_at: new Date().toISOString() });
  };

  const handlePass = (alert: DbAlert) => {
    updateAlertStatus(alert.id, 'passed');
  };

  const handlePlaceBet = async (alert: DbAlert) => {
    if (!user) {
      toast.error('Sign in to place bets');
      return;
    }

    const sourceAlertId = alert.id;
    setActing(sourceAlertId);

    // Compute unit sizing from tier + bankroll
    const tInfo = tierLabel(alert.tier);
    const unitAmount = tInfo.stake; // e.g. 1.0 for A, 0.5 for B
    const unitSize = bankrollSettings?.unit_size ?? 10;
    const dollarAmount = Math.round(unitAmount * unitSize * 100) / 100;

    const betId = await addBet({
      game: `${alert.team} (${alert.side})`,
      team: alert.team,
      odds: alert.moneyline ?? 0,
      implied_pct: Number(alert.implied_pct) || 0,
      model_pct: Number(alert.model_pct) || 0,
      edge_pct: Number(alert.edge_pct),
      tier: alert.tier,
      side: alert.side,
      market: 'moneyline',
      unit_amount: unitAmount,
      dollar_amount: dollarAmount,
      rec_stake: unitAmount,
      notes: alert.notes || `Alert: ${alert.recommendation ?? alert.tier} — edge ${Number(alert.edge_pct).toFixed(1)}%`,
    });

    console.log('[PlaceBet] sourceAlertId:', sourceAlertId);
    console.log('[PlaceBet] betId returned:', betId);

    if (betId !== false) {
      console.log('[PlaceBet] updating alert', sourceAlertId, 'with bet_id:', String(betId));
      await updateAlertStatus(sourceAlertId, 'bet_placed', { bet_id: String(betId) });
      toast.success('Bet added to tracker');
    } else {
      console.error('[PlaceBet] addBet returned false — bet insert failed');
      toast.error('Failed to place bet');
    }
    setActing(null);
  };

  return (
    <div className="bg-card border border-border rounded-lg">
      {/* Header */}
      <div className="px-4 py-3 border-b border-border flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Bell className="h-3.5 w-3.5 text-primary" />
          <h3 className="text-xs font-semibold">Alerts Center</h3>
          {alerts.length > 0 && (
            <span className="text-[10px] font-bold bg-primary/15 text-primary px-1.5 py-0.5 rounded-full">
              {alerts.length}
            </span>
          )}
        </div>
        <Button
          size="sm"
          variant="ghost"
          onClick={() => setRefreshKey((k) => k + 1)}
          disabled={isFetching}
          className="h-6 text-[10px] gap-1 text-muted-foreground hover:text-foreground"
        >
          <RefreshCw className={`h-3 w-3 ${isFetching ? 'animate-spin' : ''}`} />
          Refresh
        </Button>
      </div>

      {/* Body */}
      {isLoading ? (
        <p className="text-xs text-muted-foreground text-center py-6">Loading alerts…</p>
      ) : alerts.length === 0 ? (
        <p className="text-xs text-muted-foreground text-center py-6">
          No qualifying alerts found.
        </p>
      ) : (
        <div className="p-2 space-y-1.5 max-h-[480px] overflow-y-auto">
          {alerts.map((a) => {
            const isA = a.tier === 'A';
            const status = statusLabel(a.status);
            const isActed = a.status && a.status !== 'new';
            const isBusy = acting === a.id;

            return (
              <div
                key={a.id}
                className={`rounded-md px-3 py-2.5 border transition-colors ${
                  isActed
                    ? 'bg-muted/30 border-border/50 opacity-70'
                    : isA
                      ? 'bg-positive/5 border-positive/20'
                      : 'bg-warning/5 border-warning/20'
                }`}
              >
                {/* Row 1: Team + Edge */}
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-1.5">
                    {isA ? (
                      <Flame className="h-3.5 w-3.5 text-positive" />
                    ) : (
                      <Shield className="h-3.5 w-3.5 text-warning" />
                    )}
                    <span className="text-xs font-semibold">{a.team}</span>
                    {a.market !== 'h2h' && a.market !== 'Moneyline' && (
                      <span className="text-[10px] text-muted-foreground capitalize">
                        ({a.side})
                      </span>
                    )}
                  </div>
                  <div className="flex items-center gap-2">
                    {status && (
                      <span className="text-[9px] font-medium text-muted-foreground bg-muted px-1.5 py-0.5 rounded">
                        {status}
                      </span>
                    )}
                    <span
                      className={`text-sm font-bold tabular-nums ${
                        isA ? 'text-positive' : 'text-warning'
                      }`}
                    >
                      +{Number(a.edge_pct).toFixed(1)}%
                    </span>
                  </div>
                </div>

                {/* Row 2: Stats grid */}
                <div className="mt-1.5 grid grid-cols-4 gap-2 text-[10px]">
                  <div>
                    <span className="text-muted-foreground block">ML</span>
                    <span className="font-semibold tabular-nums">
                      {formatOdds(a.moneyline)}
                    </span>
                  </div>
                  <div>
                    <span className="text-muted-foreground block">Model</span>
                    <span className="font-semibold tabular-nums">
                      {a.model_pct != null ? `${Number(a.model_pct).toFixed(1)}%` : '—'}
                    </span>
                  </div>
                  <div>
                    <span className="text-muted-foreground block">Implied</span>
                    <span className="font-semibold tabular-nums">
                      {a.implied_pct != null ? `${Number(a.implied_pct).toFixed(1)}%` : '—'}
                    </span>
                  </div>
                  <div>
                    <span className="text-muted-foreground block">Confidence</span>
                    <span className="font-semibold">{a.confidence ?? '—'}</span>
                  </div>
                </div>

                {/* Row 3: Recommendation + meta */}
                <div className="mt-1.5 flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <span
                      className={`text-[9px] font-bold uppercase tracking-wider ${
                        isA ? 'text-positive' : 'text-warning'
                      }`}
                    >
                      {alertTierLabel(a.tier)}
                    </span>
                    {a.recommendation && (
                      <span className="text-[9px] text-muted-foreground">
                        · {a.recommendation}
                      </span>
                    )}
                  </div>
                  <span className="text-[9px] text-muted-foreground tabular-nums">
                    {a.created_at
                      ? new Date(a.created_at).toLocaleTimeString([], {
                          hour: '2-digit',
                          minute: '2-digit',
                        })
                      : '—'}
                  </span>
                </div>

                {/* Row 4: Actions */}
                {!isActed && (
                  <div className="mt-2 flex items-center gap-1.5 border-t border-border/30 pt-2">
                    <Button
                      size="sm"
                      variant="ghost"
                      disabled={isBusy}
                      onClick={() => handleMarkViewed(a)}
                      className="h-6 text-[10px] gap-1 text-muted-foreground hover:text-foreground"
                    >
                      <Eye className="h-3 w-3" />
                      Viewed
                    </Button>
                    <Button
                      size="sm"
                      variant="ghost"
                      disabled={isBusy}
                      onClick={() => handlePass(a)}
                      className="h-6 text-[10px] gap-1 text-muted-foreground hover:text-destructive"
                    >
                      <X className="h-3 w-3" />
                      Pass
                    </Button>
                    <Button
                      size="sm"
                      variant="ghost"
                      disabled={isBusy}
                      onClick={() => handlePlaceBet(a)}
                      className="h-6 text-[10px] gap-1 text-primary hover:text-primary"
                    >
                      <DollarSign className="h-3 w-3" />
                      Place Bet
                    </Button>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
