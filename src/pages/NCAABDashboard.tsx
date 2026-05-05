import { useMemo } from 'react';
import { TrendingUp, Zap } from 'lucide-react';
import { useAlerts, usePlayerProps } from '@/hooks/use-supabase-data';
import { useAuth } from '@/hooks/use-auth';
import { SignedOutState, NoDataState } from '@/components/AuthStates';
import { Skeleton } from '@/components/ui/skeleton';

export default function NCAABDashboard() {
  const { user } = useAuth();
  const { data: alertsRaw, isLoading: alertsLoading } = useAlerts();
  const { data: propsRaw, isLoading: propsLoading } = usePlayerProps();

  const edges = useMemo(() =>
    (alertsRaw ?? []).filter((a: any) => {
      const k = (a.sport_key ?? '').toLowerCase();
      const t = `${a.team ?? ''}${a.home_team ?? ''}${a.away_team ?? ''}`;
      if (t.includes('json') || t.includes('{')) return false;
      return (k.includes('ncaab') || (k.includes('college') && k.includes('basketball')));
    }),
    [alertsRaw]
  );

  const props = useMemo(() =>
    (propsRaw ?? []).filter((p: any) => {
      const k = (p.sport_key ?? '').toLowerCase();
      return (k.includes('ncaab') || (k.includes('college') && k.includes('basketball')));
    }),
    [propsRaw]
  );

  if (!user) return <SignedOutState />;

  const isLoading = alertsLoading && propsLoading;
  const formatMarket = (m: string) => m.replace(/_/g, ' ').replace(/\b\w/g, c => c.toUpperCase());

  return (
    <div className="space-y-4 max-w-[1400px]">
      <div>
        <h1 className="text-lg sm:text-2xl font-bold tracking-tight">College Basketball Dashboard</h1>
        <p className="text-xs sm:text-sm text-muted-foreground mt-1">Real-time edges and player props</p>
      </div>

      {/* Edges */}
      <section className="bg-card border border-border rounded-xl overflow-hidden">
        <div className="flex items-center gap-2 px-4 py-3 border-b border-border/50">
          <TrendingUp className="h-4 w-4 text-primary" />
          <h2 className="text-sm font-bold">Today's Edges</h2>
          <span className="text-xs text-muted-foreground ml-auto">{edges.length} found</span>
        </div>
        {isLoading ? (
          <div className="p-4 space-y-3">{[1,2,3].map(i => <Skeleton key={i} className="h-12 w-full" />)}</div>
        ) : edges.length === 0 ? (
          <div className="p-8 text-center"><NoDataState message="No edges detected — check back closer to game time." /></div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead><tr className="border-b border-border/50 text-[10px] text-muted-foreground uppercase tracking-wider">
                <th className="px-4 py-2 text-left">Matchup</th>
                <th className="px-3 py-2 text-left">Side</th>
                <th className="px-3 py-2 text-left">Market</th>
                <th className="px-3 py-2 text-right">Line</th>
                <th className="px-3 py-2 text-right">Edge</th>
                <th className="px-3 py-2 text-right">Model</th>
                <th className="px-3 py-2 text-left">Book</th>
              </tr></thead>
              <tbody className="divide-y divide-border/30">
                {edges.map((a: any, i: number) => (
                  <tr key={i} className="hover:bg-muted/20">
                    <td className="px-4 py-3 font-medium">{a.away_team ?? 'TBD'} @ {a.home_team ?? 'TBD'}</td>
                    <td className="px-3 py-3 capitalize">{a.side}</td>
                    <td className="px-3 py-3">{a.market === 'h2h' ? 'Moneyline' : a.market ?? 'Spread'}</td>
                    <td className="px-3 py-3 text-right tabular-nums">{a.moneyline ? (a.moneyline > 0 ? `+${a.moneyline}` : a.moneyline) : '—'}</td>
                    <td className="px-3 py-3 text-right font-bold text-primary tabular-nums">+{Number(a.edge_pct ?? 0).toFixed(1)}%</td>
                    <td className="px-3 py-3 text-right tabular-nums text-muted-foreground">{a.model_pct ?? '—'}%</td>
                    <td className="px-3 py-3 text-muted-foreground">{a.best_book ?? '—'}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

      {/* Props */}
      {props.length > 0 && (
        <section className="bg-card border border-border rounded-xl overflow-hidden">
          <div className="flex items-center gap-2 px-4 py-3 border-b border-border/50">
            <Zap className="h-4 w-4 text-primary" />
            <h2 className="text-sm font-bold">Player Props</h2>
            <span className="text-xs text-muted-foreground ml-auto">{props.length} lines</span>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead><tr className="border-b border-border/50 text-[10px] text-muted-foreground uppercase tracking-wider">
                <th className="px-4 py-2 text-left">Player</th>
                <th className="px-3 py-2 text-left">Market</th>
                <th className="px-3 py-2 text-center">Side</th>
                <th className="px-3 py-2 text-right">Line</th>
                <th className="px-3 py-2 text-right">Odds</th>
                <th className="px-3 py-2 text-left">Book</th>
              </tr></thead>
              <tbody className="divide-y divide-border/30">
                {props.map((p: any, i: number) => (
                  <tr key={i} className="hover:bg-muted/20">
                    <td className="px-4 py-3 font-medium">{p.player}</td>
                    <td className="px-3 py-3">{formatMarket(p.market)}</td>
                    <td className={`px-3 py-3 text-center font-bold ${p.side === 'Over' ? 'text-primary' : 'text-negative'}`}>{p.side}</td>
                    <td className="px-3 py-3 text-right tabular-nums">{p.line}</td>
                    <td className="px-3 py-3 text-right tabular-nums">{p.odds > 0 ? `+${p.odds}` : p.odds}</td>
                    <td className="px-3 py-3 text-muted-foreground">{p.bookmaker}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      )}
    </div>
  );
}
