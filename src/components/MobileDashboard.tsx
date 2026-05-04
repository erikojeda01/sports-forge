/**
 * Mobile-optimized Dashboard matching the Silent Edge mockup design.
 * Shows: Bankroll card → Stat grid → Recent activity → Discipline score
 */
import { useMemo } from 'react';
import { ArrowUpRight, ArrowDownRight, TrendingUp, CheckCircle2, XCircle, ChevronRight, Zap } from 'lucide-react';
import { AreaChart, Area, ResponsiveContainer } from 'recharts';
import { Link } from 'react-router-dom';
import { EVGauge } from '@/components/EVGauge';
import { useUserBets, usePerformanceSnapshots, useAlerts, usePlayerProps } from '@/hooks/use-supabase-data';
import { Skeleton } from '@/components/ui/skeleton';

/* ─── Sparkline chart (mini bankroll curve) ─── */
function Sparkline({ data }: { data: { value: number }[] }) {
  if (data.length < 2) return null;
  return (
    <ResponsiveContainer width="100%" height={60}>
      <AreaChart data={data} margin={{ top: 0, right: 0, bottom: 0, left: 0 }}>
        <defs>
          <linearGradient id="sparkGrad" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="hsl(160, 50%, 42%)" stopOpacity={0.3} />
            <stop offset="100%" stopColor="hsl(160, 50%, 42%)" stopOpacity={0} />
          </linearGradient>
        </defs>
        <Area
          type="monotone"
          dataKey="value"
          stroke="hsl(160, 50%, 42%)"
          strokeWidth={2}
          fill="url(#sparkGrad)"
          dot={false}
        />
      </AreaChart>
    </ResponsiveContainer>
  );
}

/* ─── Discipline gauge (like mockup — big circular score) ─── */
function DisciplineGauge({ score }: { score: number }) {
  const size = 96;
  const strokeWidth = 6;
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  const pct = Math.min(score, 100) / 100;
  const offset = circumference * (1 - pct);
  const color = score >= 70 ? 'hsl(160, 50%, 42%)' : score >= 40 ? 'hsl(38, 70%, 48%)' : 'hsl(0, 62%, 48%)';
  const label = score >= 80 ? 'Excellent' : score >= 60 ? 'Good' : score >= 40 ? 'Fair' : 'Needs Work';

  return (
    <div className="flex items-center gap-4">
      <div className="relative shrink-0" style={{ width: size, height: size }}>
        <svg width={size} height={size} className="-rotate-90">
          <circle cx={size/2} cy={size/2} r={radius} fill="none" stroke="hsl(220, 14%, 10%)" strokeWidth={strokeWidth} />
          <circle cx={size/2} cy={size/2} r={radius} fill="none" stroke={color} strokeWidth={strokeWidth}
            strokeLinecap="round" strokeDasharray={circumference} strokeDashoffset={offset}
            className="transition-all duration-1000 ease-out" />
        </svg>
        <div className="absolute inset-0 flex flex-col items-center justify-center">
          <span className="text-2xl font-black tabular-nums" style={{ color }}>{score}</span>
          <span className="text-[9px] text-muted-foreground font-medium">/100</span>
        </div>
      </div>
      <div>
        <span className="text-sm font-bold" style={{ color }}>{label}</span>
        <p className="text-[10px] text-muted-foreground/60 mt-0.5 leading-tight">
          {score >= 70 ? "You're operating with discipline. Keep building." : "Stay consistent. Control what you can control."}
        </p>
      </div>
    </div>
  );
}

export function MobileDashboard() {
  const { data: betsRaw, isLoading: betsLoading } = useUserBets();
  const { data: perfRaw, isLoading: perfLoading } = usePerformanceSnapshots();
  const { data: alertsRaw } = useAlerts();
  const { data: propsRaw } = usePlayerProps();

  // Compute stats from bets + alerts
  const stats = useMemo(() => {
    const settled = (betsRaw ?? []).filter((b: any) => b.result && b.result !== 'pending');
    const wins = settled.filter((b: any) => b.result === 'win');
    const totalProfit = settled.reduce((s: number, b: any) => s + (b.profit ?? 0), 0);
    const totalStaked = settled.reduce((s: number, b: any) => s + (b.stake ?? 0), 0);
    // Avg edge from live alerts
    const avgEdge = (alertsRaw && alertsRaw.length > 0)
      ? alertsRaw.reduce((s: number, a: any) => s + (a.edge_pct ?? 0), 0) / alertsRaw.length
      : 0;
    // Bankroll from performance snapshots or sum of stakes
    const latestPerf = perfRaw && perfRaw.length > 0 ? perfRaw[perfRaw.length - 1] : null;
    const bankroll = (latestPerf as any)?.bankroll ?? totalStaked + totalProfit;
    return {
      totalProfit,
      roi: totalStaked > 0 ? (totalProfit / totalStaked) * 100 : 0,
      winRate: settled.length > 0 ? (wins.length / settled.length) * 100 : 0,
      totalBets: (betsRaw ?? []).length,
      avgEdge,
      unitsWon: totalProfit / 10,
      bankroll,
    };
  }, [betsRaw, alertsRaw, perfRaw]);

  // Bankroll history for sparkline (real data only)
  const bankrollHistory = useMemo(() => {
    if (!perfRaw || perfRaw.length === 0) return [];
    return perfRaw.map((p: any) => ({ value: p.bankroll ?? p.cumulative_profit ?? 0 }));
  }, [perfRaw]);

  // Recent bets for activity feed
  const recentBets = useMemo(() => {
    if (!betsRaw) return [];
    return betsRaw
      .slice()
      .sort((a: any, b: any) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime())
      .slice(0, 5)
      .map((b: any) => ({
        id: b.id,
        matchup: b.matchup ?? `${b.away_team ?? '???'} @ ${b.home_team ?? '???'}`,
        sport: (b.sport ?? 'MLB').toUpperCase(),
        date: b.created_at ? new Date(b.created_at).toLocaleDateString('en-US', { month: 'numeric', day: 'numeric' }) : '',
        line: b.pick_label ?? b.line ?? '—',
        profit: b.profit ?? 0,
        result: b.result,
        units: b.units ?? (b.profit ? (b.profit / 10).toFixed(2) : '0'),
      }));
  }, [betsRaw]);

  // Top edges count
  const edgeCount = alertsRaw?.length ?? 0;

  // Today's top props (group by player, pick best line)
  const topProps = useMemo(() => {
    if (!propsRaw || propsRaw.length === 0) return [];
    const today = new Date().toISOString().slice(0, 10);
    const todayProps = propsRaw.filter((p: any) => {
      if (!p.captured_at) return true; // include if no timestamp
      return p.captured_at.slice(0, 10) === today;
    });
    // Deduplicate: keep one entry per player+market (best odds)
    const seen = new Map<string, any>();
    for (const p of todayProps) {
      const key = `${p.player}-${p.market}`;
      if (!seen.has(key) || (p.odds && p.odds > (seen.get(key).odds ?? -999))) {
        seen.set(key, p);
      }
    }
    return Array.from(seen.values()).slice(0, 8);
  }, [propsRaw]);

  // Discipline score from real data
  const disciplineScore = useMemo(() => {
    const allBets = betsRaw ?? [];
    if (allBets.length === 0) return 0;
    const settled = allBets.filter((b: any) => b.result === 'win' || b.result === 'loss' || b.result === 'push');
    const today = new Date().toISOString().slice(0, 10);
    const betsToday = allBets.filter((b: any) => (b.created_at ?? '').startsWith(today)).length;
    const systemFollowed = allBets.filter((b: any) => b.followed_system === true).length;
    const systemRate = allBets.length > 0 ? Math.round((systemFollowed / allBets.length) * 100) : 100;
    const freqPenalty = betsToday > 5 ? 15 : betsToday > 3 ? 5 : 0;
    let lossStreak = 0;
    for (let i = settled.length - 1; i >= 0; i--) {
      if ((settled[i] as any).result === 'loss') lossStreak++;
      else break;
    }
    const streakPenalty = lossStreak >= 4 ? 20 : lossStreak >= 3 ? 10 : lossStreak >= 2 ? 5 : 0;
    return Math.max(0, Math.min(100, systemRate - freqPenalty - streakPenalty));
  }, [betsRaw]);

  // Format market names for display
  const formatMarket = (m: string) => {
    return m.replace(/_/g, ' ').replace(/\b\w/g, c => c.toUpperCase()).replace(/^Batter /, '').replace(/^Pitcher /, '').replace(/^Player /, '');
  };

  const isLoading = betsLoading || perfLoading;

  return (
    <div className="space-y-4 max-w-lg mx-auto">

      {/* ─── Bankroll Hero Card ─── */}
      <section className="bg-card border border-border/60 rounded-xl p-4">
        <div className="flex items-center justify-between mb-1">
          <span className="text-[10px] font-semibold text-muted-foreground/60 uppercase tracking-wider">Bankroll</span>
          {stats.roi > 0 && (
            <span className="text-[10px] font-bold text-primary flex items-center gap-0.5">
              <ArrowUpRight className="h-3 w-3" />
              +{stats.roi.toFixed(1)}%
            </span>
          )}
        </div>
        {isLoading ? (
          <Skeleton className="h-20 w-full rounded-lg" />
        ) : (
          <>
            <div className="text-3xl font-black tabular-nums tracking-tight">
              {stats.bankroll > 0 ? `$${stats.bankroll.toLocaleString()}` : '—'}
            </div>
            {bankrollHistory.length > 1 && (
              <div className="mt-2 -mx-1">
                <Sparkline data={bankrollHistory} />
              </div>
            )}
          </>
        )}
      </section>

      {/* ─── Stat Grid (2x2) ─── */}
      <div className="grid grid-cols-2 gap-2.5">
        {[
          { label: 'ROI (30D)', value: `+${stats.roi.toFixed(1)}%`, positive: stats.roi > 0 },
          { label: 'Win Rate', value: `${stats.winRate.toFixed(1)}%`, positive: stats.winRate > 50 },
          { label: 'Avg Edge', value: `+${stats.avgEdge.toFixed(1)}%`, positive: true },
          { label: 'Units Won', value: `+${stats.unitsWon.toFixed(1)}`, positive: stats.unitsWon > 0 },
        ].map((stat, i) => (
          <div key={i} className="bg-card border border-border/60 rounded-xl p-3.5">
            <span className="text-[9px] font-semibold text-muted-foreground/50 uppercase tracking-wider block mb-1">
              {stat.label}
            </span>
            {isLoading ? (
              <Skeleton className="h-7 w-20" />
            ) : (
              <span className={`text-xl font-black tabular-nums ${stat.positive ? 'text-primary' : 'text-foreground'}`}>
                {stat.value}
              </span>
            )}
          </div>
        ))}
      </div>

      {/* ─── Edges Alert ─── */}
      {edgeCount > 0 && (
        <Link to="/edges" className="flex items-center justify-between bg-primary/8 border border-primary/20 rounded-xl p-3.5 hover:bg-primary/12 transition-colors">
          <div className="flex items-center gap-2.5">
            <div className="h-8 w-8 rounded-lg bg-primary/15 flex items-center justify-center">
              <TrendingUp className="h-4 w-4 text-primary" />
            </div>
            <div>
              <span className="text-xs font-bold">{edgeCount} edges detected today</span>
              <span className="text-[10px] text-muted-foreground/60 block">Tap to view all plays</span>
            </div>
          </div>
          <ChevronRight className="h-4 w-4 text-muted-foreground/40" />
        </Link>
      )}

      {/* ─── Recent Activity ─── */}
      <section className="bg-card border border-border/60 rounded-xl overflow-hidden">
        <div className="flex items-center justify-between px-4 py-3 border-b border-border/40">
          <span className="text-[10px] font-semibold text-muted-foreground/60 uppercase tracking-wider">Recent Activity</span>
          <Link to="/tracker" className="text-[10px] text-primary font-medium">View All</Link>
        </div>

        {isLoading ? (
          <div className="p-4 space-y-3">
            {[1,2,3].map(i => <Skeleton key={i} className="h-12 w-full" />)}
          </div>
        ) : recentBets.length === 0 ? (
          <div className="px-4 py-8 text-center">
            <p className="text-[11px] text-muted-foreground/50">No bets tracked yet</p>
            <Link to="/tracker" className="text-[10px] text-primary font-medium mt-1 inline-block">Log your first bet</Link>
          </div>
        ) : (
          <div className="divide-y divide-border/30">
            {recentBets.map((bet: any) => (
              <div key={bet.id} className="flex items-center justify-between px-4 py-3">
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-2">
                    <span className="text-sm font-bold truncate">{bet.matchup}</span>
                  </div>
                  <div className="flex items-center gap-2 mt-0.5">
                    <span className="text-[10px] text-muted-foreground/50">{bet.sport}</span>
                    <span className="text-[10px] text-muted-foreground/30">{bet.date}</span>
                  </div>
                </div>
                <div className="flex items-center gap-3 shrink-0">
                  <span className="text-xs font-medium text-muted-foreground">{bet.line}</span>
                  <span className={`text-xs font-bold tabular-nums ${bet.profit >= 0 ? 'text-primary' : 'text-negative'}`}>
                    {bet.profit >= 0 ? '+' : ''}{bet.units}U
                  </span>
                  {bet.result === 'win' ? (
                    <CheckCircle2 className="h-4 w-4 text-primary" />
                  ) : bet.result === 'loss' ? (
                    <XCircle className="h-4 w-4 text-negative" />
                  ) : (
                    <div className="h-4 w-4 rounded-full border border-muted-foreground/30" />
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* ─── Today's Props ─── */}
      {topProps.length > 0 && (
        <section className="bg-card border border-border/60 rounded-xl overflow-hidden">
          <div className="flex items-center justify-between px-4 py-3 border-b border-border/40">
            <div className="flex items-center gap-2">
              <Zap className="h-3.5 w-3.5 text-primary" />
              <span className="text-[10px] font-semibold text-muted-foreground/60 uppercase tracking-wider">Today's Props</span>
            </div>
            <span className="text-[10px] text-muted-foreground/40 tabular-nums">{topProps.length} lines</span>
          </div>
          <div className="divide-y divide-border/30">
            {topProps.map((prop: any, i: number) => (
              <div key={i} className="flex items-center justify-between px-4 py-3">
                <div className="min-w-0 flex-1">
                  <span className="text-sm font-bold truncate block">{prop.player}</span>
                  <div className="flex items-center gap-2 mt-0.5">
                    <span className="text-[10px] text-muted-foreground/50">{formatMarket(prop.market)}</span>
                    <span className="text-[10px] text-muted-foreground/30">{prop.bookmaker}</span>
                  </div>
                </div>
                <div className="flex items-center gap-3 shrink-0">
                  <span className={`text-[10px] font-bold ${prop.side === 'Over' ? 'text-primary' : 'text-negative'}`}>
                    {prop.side}
                  </span>
                  <span className="text-xs font-bold tabular-nums">{prop.line}</span>
                  <span className="text-[10px] text-muted-foreground tabular-nums">{prop.odds > 0 ? '+' : ''}{prop.odds}</span>
                </div>
              </div>
            ))}
          </div>
          <Link to="/edges" className="block px-4 py-2.5 text-center text-[10px] text-primary font-medium border-t border-border/40 hover:bg-primary/5 transition-colors">
            View All Edges
          </Link>
        </section>
      )}

      {/* ─── Discipline Score ─── */}
      <section className="bg-card border border-border/60 rounded-xl p-4">
        <span className="text-[10px] font-semibold text-muted-foreground/60 uppercase tracking-wider block mb-3">
          Discipline Score
        </span>
        <DisciplineGauge score={disciplineScore} />
      </section>
    </div>
  );
}
