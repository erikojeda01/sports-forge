import { useState, useMemo } from 'react';
import { useAlerts, usePlayerProps } from '@/hooks/use-supabase-data';
import { useAuth } from '@/hooks/use-auth';
import { SignedOutState, NoDataState } from '@/components/AuthStates';
import { Skeleton } from '@/components/ui/skeleton';
import { Zap, TrendingUp, ChevronDown, ChevronUp, Info } from 'lucide-react';

export default function NFLDashboard() {
  const { user } = useAuth();
  const { data: alertsRaw, isLoading: alertsLoading } = useAlerts();
  const { data: propsRaw, isLoading: propsLoading } = usePlayerProps();
  const [expandedId, setExpandedId] = useState<string | null>(null);

  const edges = useMemo(() => {
    return (alertsRaw ?? [])
      .filter((a: any) => {
        const k = (a.sport_key ?? '').toLowerCase();
        return k.includes('football') || k.includes('nfl');
      })
      .sort((a: any, b: any) => (b.edge_pct ?? 0) - (a.edge_pct ?? 0));
  }, [alertsRaw]);

  const props = useMemo(() => {
    return (propsRaw ?? []).filter((p: any) => {
      const k = (p.sport_key ?? '').toLowerCase();
      return k.includes('football') || k.includes('nfl');
    });
  }, [propsRaw]);

  const isLoading = alertsLoading || propsLoading;

  if (!user) return <SignedOutState />;

  function getSignal(edge: number, model: number, implied: number) {
    const gap = model - implied;
    if (edge >= 10 && gap >= 10) return { label: 'Strong', color: 'text-positive', bg: 'bg-positive/10 border-positive/20' };
    if (edge >= 5) return { label: 'Medium', color: 'text-caution', bg: 'bg-caution/10 border-caution/20' };
    return { label: 'Monitor', color: 'text-muted-foreground', bg: 'bg-muted border-border' };
  }

  function getRisk(edge: number) {
    if (edge >= 10) return { label: 'Low', color: 'text-positive' };
    if (edge >= 5) return { label: 'Medium', color: 'text-caution' };
    return { label: 'High', color: 'text-negative' };
  }

  function generateReason(a: any) {
    const edge = Number(a.edge_pct ?? 0);
    const model = Number(a.model_pct ?? 50);
    const implied = Number(a.implied_pct ?? 50);
    const gap = model - implied;

    const reasons: string[] = [];
    if (gap >= 15) reasons.push(`Model sees ${gap.toFixed(0)}pp higher probability than the market — significant disagreement.`);
    else if (gap >= 8) reasons.push(`Model projects ${gap.toFixed(0)}pp above implied odds — meaningful edge.`);
    else reasons.push(`Model finds a ${gap.toFixed(0)}pp gap vs market pricing.`);

    if (edge >= 15) reasons.push(`At +${edge.toFixed(1)}% edge, this is among the strongest signals today.`);
    else if (edge >= 8) reasons.push(`+${edge.toFixed(1)}% edge represents solid value if the model is calibrated correctly.`);

    if (a.best_book) reasons.push(`Best available line found at ${a.best_book}.`);
    if (a.recommendation) reasons.push(`System recommendation: ${a.recommendation}.`);

    return reasons.join(' ');
  }

  return (
    <div className="space-y-4 sm:space-y-6 max-w-[1200px] mx-auto">
      {/* Header */}
      <div>
        <div className="flex items-center gap-3">
          <h1 className="text-xl sm:text-2xl font-bold tracking-tight">NFL Dashboard</h1>
          <span className="text-xs font-semibold px-2 py-1 rounded-full bg-primary/10 text-primary">Football</span>
        </div>
        <p className="text-xs sm:text-sm text-muted-foreground mt-1">
          {edges.length} edges detected · {props.length} player props tracked
        </p>
      </div>

      {/* Today's Edges */}
      <section className="bg-card border border-border rounded-lg">
        <div className="flex items-center gap-2 px-4 py-3 border-b border-border">
          <Zap className="h-4 w-4 text-caution" />
          <h2 className="text-sm font-semibold">Today's NFL Edges</h2>
          <span className="ml-auto text-xs text-muted-foreground bg-muted px-2 py-1 rounded">{edges.length}</span>
        </div>

        {isLoading ? (
          <div className="p-4 space-y-3">
            {[1, 2, 3].map(i => <Skeleton key={i} className="h-24 w-full rounded" />)}
          </div>
        ) : edges.length === 0 ? (
          <div className="p-8"><NoDataState message="No NFL edges detected yet. Check back when games approach start time." /></div>
        ) : (
          <div className="divide-y divide-border/40">
            {edges.map((alert: any) => {
              const edge = Number(alert.edge_pct ?? 0);
              const model = Number(alert.model_pct ?? 50);
              const implied = Number(alert.implied_pct ?? 50);
              const signal = getSignal(edge, model, implied);
              const risk = getRisk(edge);
              const isExpanded = expandedId === (alert.id ?? alert.alert_key);

              return (
                <div key={alert.id ?? alert.alert_key} className="hover:bg-muted/10 transition-colors">
                  {/* Main row */}
                  <div
                    className="p-4 cursor-pointer"
                    onClick={() => setExpandedId(isExpanded ? null : (alert.id ?? alert.alert_key))}
                  >
                    <div className="flex items-start justify-between mb-2">
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2 mb-1">
                          <span className={`text-[9px] font-bold uppercase tracking-wider px-2 py-0.5 rounded border ${signal.bg}`}>
                            {signal.label}
                          </span>
                          <span className={`text-[9px] font-bold uppercase tracking-wider px-2 py-0.5 rounded border ${risk.color === 'text-positive' ? 'bg-positive/10 border-positive/20 text-positive' : risk.color === 'text-caution' ? 'bg-caution/10 border-caution/20 text-caution' : 'bg-negative/10 border-negative/20 text-negative'}`}>
                            {risk.label} Risk
                          </span>
                        </div>
                        <h3 className="font-semibold text-sm sm:text-base truncate">
                          {alert.away_team ?? 'TBD'} @ {alert.home_team ?? 'TBD'}
                        </h3>
                        <p className="text-xs text-muted-foreground mt-0.5">
                          {alert.market === 'h2h' ? 'Moneyline' : alert.market ?? 'Spread'} · {alert.recommendation ?? 'Monitor'}
                        </p>
                      </div>
                      <div className="text-right ml-4 shrink-0 flex items-start gap-3">
                        <div>
                          <div className={`text-base sm:text-lg font-black tabular-nums ${
                            edge >= 10 ? 'text-positive' : edge >= 5 ? 'text-caution' : 'text-muted-foreground'
                          }`}>
                            +{edge.toFixed(1)}%
                          </div>
                          <p className="text-[10px] text-muted-foreground">Edge</p>
                        </div>
                        {isExpanded ? <ChevronUp className="h-4 w-4 text-muted-foreground mt-1" /> : <ChevronDown className="h-4 w-4 text-muted-foreground mt-1" />}
                      </div>
                    </div>

                    {/* Stats grid */}
                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-xs">
                      <div className="bg-muted/40 rounded p-2">
                        <p className="text-[10px] text-muted-foreground uppercase">Model</p>
                        <p className="font-semibold text-sm">{model.toFixed(0)}%</p>
                      </div>
                      <div className="bg-muted/40 rounded p-2">
                        <p className="text-[10px] text-muted-foreground uppercase">Implied</p>
                        <p className="font-semibold text-sm">{implied.toFixed(0)}%</p>
                      </div>
                      <div className="bg-muted/40 rounded p-2">
                        <p className="text-[10px] text-muted-foreground uppercase">Line</p>
                        <p className="font-semibold text-sm tabular-nums">
                          {alert.moneyline ? (alert.moneyline > 0 ? `+${alert.moneyline}` : alert.moneyline) : '—'}
                        </p>
                      </div>
                      <div className="bg-muted/40 rounded p-2">
                        <p className="text-[10px] text-muted-foreground uppercase">Best Book</p>
                        <p className="font-semibold text-sm text-primary truncate">{alert.best_book ?? 'N/A'}</p>
                      </div>
                    </div>
                  </div>

                  {/* Expanded "Why this edge?" section */}
                  {isExpanded && (
                    <div className="px-4 pb-4 pt-0">
                      <div className="bg-primary/5 border border-primary/20 rounded-lg p-3">
                        <div className="flex items-center gap-2 mb-2">
                          <Info className="h-3.5 w-3.5 text-primary" />
                          <span className="text-xs font-semibold text-primary">Why This Edge?</span>
                        </div>
                        <p className="text-xs text-muted-foreground leading-relaxed">{generateReason(alert)}</p>

                        <div className="grid grid-cols-3 gap-2 mt-3">
                          <div className="text-center">
                            <p className="text-[9px] text-muted-foreground uppercase">Model vs Market</p>
                            <p className={`text-sm font-bold tabular-nums ${(model - implied) >= 8 ? 'text-positive' : 'text-caution'}`}>
                              +{(model - implied).toFixed(0)}pp
                            </p>
                          </div>
                          <div className="text-center">
                            <p className="text-[9px] text-muted-foreground uppercase">Value Rating</p>
                            <div className="flex items-center justify-center gap-0.5 mt-0.5">
                              {[1, 2, 3, 4, 5].map(i => (
                                <div key={i} className={`h-1.5 w-3 rounded-full ${i <= Math.min(5, Math.ceil(edge / 4)) ? 'bg-primary' : 'bg-muted'}`} />
                              ))}
                            </div>
                          </div>
                          <div className="text-center">
                            <p className="text-[9px] text-muted-foreground uppercase">Confidence</p>
                            <p className={`text-sm font-bold ${edge >= 10 ? 'text-positive' : edge >= 5 ? 'text-foreground' : 'text-muted-foreground'}`}>
                              {edge >= 10 ? 'High' : edge >= 5 ? 'Moderate' : 'Low'}
                            </p>
                          </div>
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </section>

      {/* Player Props */}
      <section className="bg-card border border-border rounded-lg">
        <div className="flex items-center gap-2 px-4 py-3 border-b border-border">
          <TrendingUp className="h-4 w-4 text-primary" />
          <h2 className="text-sm font-semibold">Player Props</h2>
          <span className="ml-auto text-xs text-muted-foreground bg-muted px-2 py-1 rounded">{props.length}</span>
        </div>

        {isLoading ? (
          <div className="p-4 space-y-3">
            {[1, 2, 3].map(i => <Skeleton key={i} className="h-16 w-full rounded" />)}
          </div>
        ) : props.length === 0 ? (
          <div className="p-8"><NoDataState message="No NFL player props available yet." /></div>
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
                {props.map((prop: any, idx: number) => (
                  <tr key={`${prop.id}-${idx}`} className="border-b border-border/20 hover:bg-muted/20 transition-colors">
                    <td className="p-3 sm:p-4 font-semibold">{prop.player ?? 'Unknown'}</td>
                    <td className="p-3 sm:p-4 text-muted-foreground text-xs">{prop.market ?? 'Unknown'}</td>
                    <td className="p-3 sm:p-4 text-center">
                      <span className={`text-xs font-bold ${(prop.side ?? '').toUpperCase() === 'OVER' ? 'text-positive' : 'text-negative'}`}>
                        {(prop.side ?? '').toUpperCase() === 'OVER' ? 'O' : 'U'}
                      </span>
                    </td>
                    <td className="p-3 sm:p-4 text-center font-mono text-xs">{prop.line ?? '—'}</td>
                    <td className="p-3 sm:p-4 text-center font-mono text-xs">{prop.odds ?? '—'}</td>
                    <td className="p-3 sm:p-4 text-xs text-primary font-medium">{prop.bookmaker ?? 'N/A'}</td>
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
