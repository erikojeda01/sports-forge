import { useState, useMemo } from 'react';
import { useAlerts, usePlayerProps } from '@/hooks/use-supabase-data';
import { useAuth } from '@/hooks/use-auth';
import { SignedOutState, NoDataState } from '@/components/AuthStates';
import { Skeleton } from '@/components/ui/skeleton';
import { Zap, TrendingUp } from 'lucide-react';
import { toast } from 'sonner';

export default function MLBDashboard() {
  const { user } = useAuth();
  const { data: alertsRaw, isLoading: alertsLoading } = useAlerts();
  const { data: propsRaw, isLoading: propsLoading } = usePlayerProps();

  // Filter to MLB only (sport_key contains 'baseball' or 'mlb')
  const mlbAlerts = useMemo(() => {
    return (alertsRaw ?? []).filter((a: any) => {
      const sportKey = a.sport_key ?? '';
      return sportKey.toLowerCase().includes('baseball') || sportKey.toLowerCase().includes('mlb');
    });
  }, [alertsRaw]);

  const mlbProps = useMemo(() => {
    return (propsRaw ?? []).filter((p: any) => {
      const sportKey = p.sport_key ?? '';
      return sportKey.toLowerCase().includes('baseball') || sportKey.toLowerCase().includes('mlb');
    });
  }, [propsRaw]);

  const isLoading = alertsLoading || propsLoading;

  if (!user) return <SignedOutState />;

  // Sort alerts by edge percentage
  const sortedAlerts = [...mlbAlerts].sort((a, b) => (b.edge_pct ?? 0) - (a.edge_pct ?? 0));

  return (
    <div className="space-y-4 sm:space-y-6 max-w-[1200px] mx-auto">
      {/* Header */}
      <div>
        <div className="flex items-center gap-3">
          <h1 className="text-xl sm:text-2xl font-bold tracking-tight">MLB Dashboard</h1>
          <span className="text-xs font-semibold px-2 py-1 rounded-full bg-primary/10 text-primary">Baseball</span>
        </div>
        <p className="text-xs sm:text-sm text-muted-foreground mt-1">
          {sortedAlerts.length} edges detected · {mlbProps.length} player props tracked
        </p>
      </div>

      {/* Today's MLB Edges Section */}
      <section className="bg-card border border-border rounded-lg">
        <div className="flex items-center gap-2 px-4 py-3 border-b border-border">
          <Zap className="h-4 w-4 text-caution" />
          <h2 className="text-sm font-semibold">Today's MLB Edges</h2>
          <span className="ml-auto text-xs text-muted-foreground bg-muted px-2 py-1 rounded">
            {sortedAlerts.length}
          </span>
        </div>

        {isLoading ? (
          <div className="p-4 space-y-3">
            {[1, 2, 3].map(i => <Skeleton key={i} className="h-20 w-full rounded" />)}
          </div>
        ) : sortedAlerts.length === 0 ? (
          <div className="p-8">
            <NoDataState message="No MLB edges detected yet. Check back when games approach start time." />
          </div>
        ) : (
          <div className="divide-y divide-border/40">
            {sortedAlerts.map((alert: any) => (
              <div
                key={alert.id}
                className="p-4 hover:bg-muted/20 transition-colors border-l-2 border-l-primary/0 hover:border-l-primary/40"
              >
                <div className="flex items-start justify-between mb-2">
                  <div className="flex-1 min-w-0">
                    <h3 className="font-semibold text-sm sm:text-base truncate">
                      {alert.away_team ?? 'TBD'} @ {alert.home_team ?? 'TBD'}
                    </h3>
                    <p className="text-xs text-muted-foreground mt-0.5">
                      {alert.market ?? 'Moneyline'} · {alert.recommendation ?? 'Neutral'}
                    </p>
                  </div>
                  <div className="text-right ml-4 shrink-0">
                    <div className={`text-base sm:text-lg font-black tabular-nums ${
                      (alert.edge_pct ?? 0) >= 7 ? 'text-positive' :
                      (alert.edge_pct ?? 0) >= 4 ? 'text-caution' :
                      'text-muted-foreground'
                    }`}>
                      +{Number(alert.edge_pct ?? 0).toFixed(1)}%
                    </div>
                    <p className="text-[10px] text-muted-foreground">Edge</p>
                  </div>
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-xs">
                  <div className="bg-muted/40 rounded p-2">
                    <p className="text-[10px] text-muted-foreground uppercase">Model</p>
                    <p className="font-semibold text-sm">{Number(alert.model_pct ?? 50).toFixed(0)}%</p>
                  </div>
                  <div className="bg-muted/40 rounded p-2">
                    <p className="text-[10px] text-muted-foreground uppercase">Implied</p>
                    <p className="font-semibold text-sm">{Number(alert.implied_pct ?? 50).toFixed(0)}%</p>
                  </div>
                  <div className="bg-muted/40 rounded p-2">
                    <p className="text-[10px] text-muted-foreground uppercase">Confidence</p>
                    <p className={`font-semibold text-sm ${
                      (alert.confidence ?? 50) >= 75 ? 'text-positive' :
                      (alert.confidence ?? 50) >= 60 ? 'text-foreground' :
                      'text-muted-foreground'
                    }`}>
                      {Number(alert.confidence ?? 50).toFixed(0)}
                    </p>
                  </div>
                  <div className="bg-muted/40 rounded p-2">
                    <p className="text-[10px] text-muted-foreground uppercase">Best Book</p>
                    <p className="font-semibold text-sm text-primary truncate">
                      {alert.best_book ?? 'N/A'}
                    </p>
                  </div>
                </div>

                {alert.moneyline && (
                  <div className="mt-2 text-xs text-muted-foreground">
                    Moneyline: {alert.moneyline > 0 ? '+' : ''}{alert.moneyline}
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </section>

      {/* Player Props Section */}
      <section className="bg-card border border-border rounded-lg">
        <div className="flex items-center gap-2 px-4 py-3 border-b border-border">
          <TrendingUp className="h-4 w-4 text-primary" />
          <h2 className="text-sm font-semibold">Player Props</h2>
          <span className="ml-auto text-xs text-muted-foreground bg-muted px-2 py-1 rounded">
            {mlbProps.length}
          </span>
        </div>

        {isLoading ? (
          <div className="p-4 space-y-3">
            {[1, 2, 3].map(i => <Skeleton key={i} className="h-16 w-full rounded" />)}
          </div>
        ) : mlbProps.length === 0 ? (
          <div className="p-8">
            <NoDataState message="No MLB player props available yet." />
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-xs sm:text-sm">
              <thead>
                <tr className="border-b border-border/40 text-[10px] text-muted-foreground uppercase tracking-wider">
                  <th className="text-left p-3 sm:p-4 font-medium">Player</th>
                  <th className="text-left p-3 sm:p-4 font-medium">Market</th>
                  <th className="text-center p-3 sm:p-4 font-medium">Side</th>
                  <th className="text-center p-3 sm:p-4 font-medium">Line</th>
                  <th className="text-center p-3 sm:p-4 font-medium">Odds</th>
                  <th className="text-left p-3 sm:p-4 font-medium">Bookmaker</th>
                </tr>
              </thead>
              <tbody>
                {mlbProps.map((prop: any, idx: number) => (
                  <tr
                    key={`${prop.id}-${idx}`}
                    className="border-b border-border/20 hover:bg-muted/20 transition-colors"
                  >
                    <td className="p-3 sm:p-4 font-semibold">{prop.player ?? 'Unknown'}</td>
                    <td className="p-3 sm:p-4 text-muted-foreground text-xs">
                      {prop.market ?? 'Unknown'}
                    </td>
                    <td className="p-3 sm:p-4 text-center">
                      <span className={`text-xs font-bold ${
                        prop.side === 'OVER' ? 'text-positive' : 'text-negative'
                      }`}>
                        {prop.side === 'OVER' ? 'O' : 'U'}
                      </span>
                    </td>
                    <td className="p-3 sm:p-4 text-center font-mono text-xs">
                      {prop.line ?? '—'}
                    </td>
                    <td className="p-3 sm:p-4 text-center font-mono text-xs">
                      {prop.odds ?? '—'}
                    </td>
                    <td className="p-3 sm:p-4 text-xs text-primary font-medium">
                      {prop.bookmaker ?? 'N/A'}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
}
