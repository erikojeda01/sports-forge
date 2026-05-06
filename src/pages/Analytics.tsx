import { useState, useMemo } from 'react';
import { AreaChart, Area, BarChart, Bar, XAxis, YAxis, ResponsiveContainer, Tooltip, CartesianGrid } from 'recharts';
import { useTrackedBets } from '@/hooks/use-tracked-bets';
import { useBankroll } from '@/hooks/use-bankroll';
import { useAuth } from '@/hooks/use-auth';
import { StatusBadge } from '@/components/StatusBadge';
import { HelpTip } from '@/components/HelpTip';
import { TrendingUp, TrendingDown, AlertTriangle, Target, CheckCircle, Zap, RefreshCw } from 'lucide-react';
import { Button } from '@/components/ui/button';

const tooltipStyle = { background: 'hsl(222,22%,11%)', border: '1px solid hsl(220,14%,18%)', borderRadius: '6px', fontSize: 12 };
const tickStyle = { fontSize: 10, fill: 'hsl(215,12%,50%)' };

type ActiveTab = 'overview' | 'breakdowns';

export default function Analytics() {
  const { user } = useAuth();
  const { bets, loading, fetchBets } = useTrackedBets();
  const { settings } = useBankroll();
  const [activeTab, setActiveTab] = useState<ActiveTab>('overview');

  const metrics = useMemo(() => {
    const totalBets = bets.length;
    const graded = bets.filter(b => b.result && b.result !== 'open');
    const wins = graded.filter(b => b.result === 'win');
    const losses = graded.filter(b => b.result === 'loss');
    const pushes = graded.filter(b => b.result === 'push');
    const openBets = bets.filter(b => !b.result || b.result === 'open');

    const winRate = graded.length > 0 ? (wins.length / graded.length) * 100 : 0;
    const totalProfit = graded.reduce((sum, b) => sum + Number(b.profit ?? 0), 0);
    const totalStaked = graded.reduce((sum, b) => sum + Number(b.dollar_amount ?? 0), 0);
    const roi = totalStaked > 0 ? (totalProfit / totalStaked) * 100 : 0;

    const avgEdge = bets.length > 0
      ? bets.reduce((sum, b) => sum + Number(b.edge_pct ?? 0), 0) / bets.length
      : 0;

    const clvBets = graded.filter(b => b.clv != null);
    const avgCLV = clvBets.length > 0
      ? clvBets.reduce((sum, b) => sum + Number(b.clv ?? 0), 0) / clvBets.length
      : 0;
    const positiveCLVRate = clvBets.length > 0
      ? (clvBets.filter(b => Number(b.clv ?? 0) > 0).length / clvBets.length) * 100
      : 0;

    const bankroll = Number(settings?.current_bankroll ?? 0);
    const startingBankroll = Number(settings?.starting_bankroll ?? 0);
    const bankrollChange = startingBankroll > 0
      ? ((bankroll - startingBankroll) / startingBankroll) * 100
      : 0;

    // By tier
    const byTier = ['A', 'B', 'C'].map(tier => {
      const tierBets = bets.filter(b => b.tier?.toUpperCase().startsWith(tier));
      const tierGraded = tierBets.filter(b => b.result && b.result !== 'open');
      const tierWins = tierGraded.filter(b => b.result === 'win');
      const tierProfit = tierGraded.reduce((s, b) => s + Number(b.profit ?? 0), 0);
      const tierStaked = tierGraded.reduce((s, b) => s + Number(b.dollar_amount ?? 0), 0);
      return {
        tier: `Tier ${tier}`,
        bets: tierBets.length,
        graded: tierGraded.length,
        winRate: tierGraded.length > 0 ? (tierWins.length / tierGraded.length) * 100 : 0,
        roi: tierStaked > 0 ? (tierProfit / tierStaked) * 100 : 0,
        pnl: tierProfit,
      };
    }).filter(t => t.bets > 0);

    // By market
    const marketMap = new Map<string, typeof bets>();
    bets.forEach(b => {
      const m = b.market || 'Unknown';
      if (!marketMap.has(m)) marketMap.set(m, []);
      marketMap.get(m)!.push(b);
    });
    const byMarket = Array.from(marketMap.entries()).map(([market, mBets]) => {
      const mGraded = mBets.filter(b => b.result && b.result !== 'open');
      const mWins = mGraded.filter(b => b.result === 'win');
      const mProfit = mGraded.reduce((s, b) => s + Number(b.profit ?? 0), 0);
      const mStaked = mGraded.reduce((s, b) => s + Number(b.dollar_amount ?? 0), 0);
      return {
        market,
        bets: mBets.length,
        winRate: mGraded.length > 0 ? (mWins.length / mGraded.length) * 100 : 0,
        roi: mStaked > 0 ? (mProfit / mStaked) * 100 : 0,
        pnl: mProfit,
      };
    });

    // By side
    const sideMap = new Map<string, typeof bets>();
    bets.forEach(b => {
      const s = b.side || 'Unknown';
      if (!sideMap.has(s)) sideMap.set(s, []);
      sideMap.get(s)!.push(b);
    });
    const bySide = Array.from(sideMap.entries()).map(([side, sBets]) => {
      const sGraded = sBets.filter(b => b.result && b.result !== 'open');
      const sWins = sGraded.filter(b => b.result === 'win');
      const sProfit = sGraded.reduce((s, b) => s + Number(b.profit ?? 0), 0);
      const sStaked = sGraded.reduce((s, b) => s + Number(b.dollar_amount ?? 0), 0);
      return {
        side,
        bets: sBets.length,
        winRate: sGraded.length > 0 ? (sWins.length / sGraded.length) * 100 : 0,
        roi: sStaked > 0 ? (sProfit / sStaked) * 100 : 0,
        pnl: sProfit,
      };
    });

    // Bankroll curve (cumulative profit over time)
    const sortedGraded = [...graded].sort((a, b) =>
      new Date(a.created_at ?? 0).getTime() - new Date(b.created_at ?? 0).getTime()
    );
    let cumProfit = startingBankroll;
    const bankrollCurve = sortedGraded.map((b, i) => {
      cumProfit += Number(b.profit ?? 0);
      return {
        bet: i + 1,
        date: b.created_at ? new Date(b.created_at).toLocaleDateString([], { month: 'short', day: 'numeric' }) : `#${i + 1}`,
        value: Math.round(cumProfit * 100) / 100,
      };
    });
    // Prepend starting point
    if (startingBankroll > 0) {
      bankrollCurve.unshift({ bet: 0, date: 'Start', value: startingBankroll });
    }

    return {
      totalBets, graded: graded.length, wins: wins.length, losses: losses.length,
      pushes: pushes.length, openBets: openBets.length,
      winRate, totalProfit, totalStaked, roi, avgEdge, avgCLV, positiveCLVRate,
      bankroll, startingBankroll, bankrollChange,
      byTier, byMarket, bySide, bankrollCurve,
    };
  }, [bets, settings]);

  if (!user) {
    return (
      <div className="flex items-center justify-center h-64">
        <p className="text-muted-foreground text-sm">Sign in to view analytics.</p>
      </div>
    );
  }

  const tabs: { key: ActiveTab; label: string; icon: any }[] = [
    { key: 'overview', label: 'Overview', icon: Target },
    { key: 'breakdowns', label: 'Breakdowns', icon: Zap },
  ];

  const formatPnl = (v: number) => {
    const prefix = v >= 0 ? '+$' : '-$';
    return `${prefix}${Math.abs(v).toFixed(0)}`;
  };

  return (
    <div className="space-y-3 sm:space-y-5 max-w-[1800px]">
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
        <div>
          <h1 className="text-lg sm:text-2xl font-bold tracking-tight">Analytics</h1>
          <p className="text-xs sm:text-sm text-muted-foreground mt-1">Live performance metrics from your bet history</p>
        </div>
        <Button size="sm" variant="ghost" onClick={() => fetchBets()} disabled={loading}
          className="h-7 text-xs gap-1 text-muted-foreground shrink-0">
          <RefreshCw className={`h-3 w-3 ${loading ? 'animate-spin' : ''}`} />
          Refresh
        </Button>
      </div>

      {/* Top Stats - 2 cols on mobile, more on desktop */}
      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-8 gap-2 sm:gap-3">
        {[
          { label: 'Total Bets', value: metrics.totalBets.toString() },
          { label: 'Open', value: metrics.openBets.toString() },
          { label: 'Win Rate', value: metrics.graded > 0 ? `${metrics.winRate.toFixed(1)}%` : '—', positive: metrics.winRate > 50 },
          { label: 'ROI', value: metrics.graded > 0 ? `${metrics.roi.toFixed(1)}%` : '—', positive: metrics.roi > 0, help: 'roi' as const },
          { label: 'Total P&L', value: metrics.graded > 0 ? formatPnl(metrics.totalProfit) : '—', positive: metrics.totalProfit >= 0 },
          { label: 'Bankroll', value: `$${metrics.bankroll.toFixed(0)}`, positive: metrics.bankrollChange >= 0 },
          { label: 'Avg Edge', value: metrics.totalBets > 0 ? `+${metrics.avgEdge.toFixed(1)}%` : '—', help: 'edge' as const },
          { label: 'Record', value: `${metrics.wins}W-${metrics.losses}L-${metrics.pushes}P` },
        ].map(({ label, value, positive, help }) => (
          <div key={label} className="bg-card border border-border rounded-lg p-2 sm:p-3">
            <div className="flex items-center gap-1">
              <p className="text-[10px] uppercase tracking-wider text-muted-foreground">{label}</p>
              {help && <HelpTip term={help} />}
            </div>
            <p className={`text-base sm:text-lg font-semibold tabular-nums mt-1 ${positive ? 'text-positive' : positive === false ? 'text-negative' : ''}`}>{value}</p>
          </div>
        ))}
      </div>

      {/* Tab Navigation - Scrollable on mobile */}
      <div className="flex gap-0.5 border-b border-border pb-0 overflow-x-auto">
        {tabs.map(t => (
          <button key={t.key} onClick={() => setActiveTab(t.key)}
            className={`flex items-center gap-1 px-2 sm:px-4 py-2 text-xs font-medium transition-colors border-b-2 -mb-px whitespace-nowrap ${activeTab === t.key ? 'text-primary border-primary' : 'text-muted-foreground border-transparent hover:text-foreground'}`}>
            <t.icon className="w-3.5 h-3.5 shrink-0" />
            <span className="hidden sm:inline">{t.label}</span>
          </button>
        ))}
      </div>

      {/* OVERVIEW TAB */}
      {activeTab === 'overview' && (
        <div className="space-y-4">
          {/* Bankroll Curve - Smaller height on mobile */}
          {metrics.bankrollCurve.length > 1 && (
            <div className="bg-card border border-border rounded-lg p-3 sm:p-4">
              <h2 className="text-xs sm:text-sm font-semibold mb-3">Bankroll Curve</h2>
              <ResponsiveContainer width="100%" height={180}>
                <AreaChart data={metrics.bankrollCurve}>
                  <defs>
                    <linearGradient id="bankGrad" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="hsl(152,56%,38%)" stopOpacity={0.3} />
                      <stop offset="95%" stopColor="hsl(152,56%,38%)" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="hsl(220,14%,18%)" />
                  <XAxis dataKey="date" tick={tickStyle} axisLine={false} tickLine={false} />
                  <YAxis tick={tickStyle} axisLine={false} tickLine={false} domain={['dataMin - 50', 'dataMax + 50']} />
                  <Tooltip contentStyle={tooltipStyle} formatter={(v: number) => [`$${v.toFixed(0)}`, 'Bankroll']} />
                  <Area type="monotone" dataKey="value" stroke="hsl(152,56%,38%)" fill="url(#bankGrad)" strokeWidth={2} />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          )}

          {/* Tier Performance - Mobile responsive table */}
          {metrics.byTier.length > 0 && (
            <div className="bg-card border border-border rounded-lg overflow-hidden">
              <div className="p-2 sm:p-3 border-b border-border"><h2 className="text-xs sm:text-sm font-semibold">Performance by Tier</h2></div>
              <div className="overflow-x-auto">
                <table className="w-full text-[11px] sm:text-sm whitespace-nowrap">
                  <thead>
                    <tr className="border-b border-border text-[9px] uppercase tracking-wider text-muted-foreground">
                      <th className="text-left p-2 sm:p-3 font-medium">Tier</th>
                      <th className="text-right p-2 sm:p-3 font-medium">Bets</th>
                      <th className="text-right p-2 sm:p-3 font-medium">Graded</th>
                      <th className="text-right p-2 sm:p-3 font-medium">Win%</th>
                      <th className="text-right p-2 sm:p-3 font-medium">ROI</th>
                      <th className="text-right p-2 sm:p-3 font-medium">P&L</th>
                    </tr>
                  </thead>
                  <tbody>
                    {metrics.byTier.map(t => (
                      <tr key={t.tier} className="border-b border-border/50">
                        <td className="p-2 sm:p-3 font-medium">{t.tier}</td>
                        <td className="p-2 sm:p-3 text-right tabular-nums text-muted-foreground">{t.bets}</td>
                        <td className="p-2 sm:p-3 text-right tabular-nums text-muted-foreground">{t.graded}</td>
                        <td className="p-2 sm:p-3 text-right tabular-nums">{t.graded > 0 ? `${t.winRate.toFixed(1)}%` : '—'}</td>
                        <td className={`p-2 sm:p-3 text-right tabular-nums font-medium ${t.roi > 0 ? 'text-positive' : t.roi < 0 ? 'text-negative' : ''}`}>
                          {t.graded > 0 ? `${t.roi.toFixed(1)}%` : '—'}
                        </td>
                        <td className={`p-2 sm:p-3 text-right tabular-nums ${t.pnl > 0 ? 'text-positive' : t.pnl < 0 ? 'text-negative' : ''}`}>
                          {t.graded > 0 ? formatPnl(t.pnl) : '—'}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* Recent Bets Summary - Mobile responsive */}
          <div className="bg-card border border-border rounded-lg">
            <div className="p-2 sm:p-3 border-b border-border"><h2 className="text-xs sm:text-sm font-semibold">Recent Bets</h2></div>
            {bets.length === 0 ? (
              <p className="text-xs text-muted-foreground text-center py-6">No bets tracked yet.</p>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-[11px] sm:text-sm whitespace-nowrap">
                  <thead>
                    <tr className="border-b border-border text-[9px] uppercase tracking-wider text-muted-foreground">
                      <th className="text-left p-2 sm:p-3 font-medium">Game / Team</th>
                      <th className="text-left p-2 sm:p-3 font-medium">Market</th>
                      <th className="text-right p-2 sm:p-3 font-medium">Odds</th>
                      <th className="text-right p-2 sm:p-3 font-medium">Stake</th>
                      <th className="text-right p-2 sm:p-3 font-medium">Edge</th>
                      <th className="text-center p-2 sm:p-3 font-medium">Result</th>
                      <th className="text-right p-2 sm:p-3 font-medium">Profit</th>
                    </tr>
                  </thead>
                  <tbody>
                    {bets.slice(0, 10).map(b => (
                      <tr key={b.id} className="border-b border-border/50">
                        <td className="p-2 sm:p-3 font-medium">{b.game || b.team || '—'}</td>
                        <td className="p-2 sm:p-3 text-muted-foreground">{b.market || '—'}</td>
                        <td className="p-2 sm:p-3 text-right tabular-nums">{b.odds != null ? (b.odds > 0 ? `+${b.odds}` : b.odds) : '—'}</td>
                        <td className="p-2 sm:p-3 text-right tabular-nums">{b.dollar_amount != null ? `$${b.dollar_amount}` : '—'}</td>
                        <td className="p-2 sm:p-3 text-right tabular-nums">{b.edge_pct != null ? `+${Number(b.edge_pct).toFixed(1)}%` : '—'}</td>
                        <td className="p-2 sm:p-3 text-center">
                          {b.result === 'win' && <span className="text-[9px] font-semibold text-positive bg-positive/10 px-2 py-0.5 rounded">WIN</span>}
                          {b.result === 'loss' && <span className="text-[9px] font-semibold text-negative bg-negative/10 px-2 py-0.5 rounded">LOSS</span>}
                          {b.result === 'push' && <span className="text-[9px] font-semibold text-muted-foreground bg-muted px-2 py-0.5 rounded">PUSH</span>}
                          {(!b.result || b.result === 'open') && <span className="text-[9px] font-semibold text-muted-foreground bg-muted px-2 py-0.5 rounded">OPEN</span>}
                        </td>
                        <td className={`p-2 sm:p-3 text-right tabular-nums font-medium ${(b.profit ?? 0) > 0 ? 'text-positive' : (b.profit ?? 0) < 0 ? 'text-negative' : ''}`}>
                          {b.profit != null ? formatPnl(b.profit) : '—'}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>
      )}

      {/* BREAKDOWNS TAB */}
      {activeTab === 'breakdowns' && (
        <div className="space-y-3 sm:space-y-4">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-3 sm:gap-4">
            {/* By Market - Mobile responsive */}
            <div className="bg-card border border-border rounded-lg overflow-hidden">
              <div className="p-2 sm:p-3 border-b border-border"><h2 className="text-xs sm:text-sm font-semibold">By Market</h2></div>
              {metrics.byMarket.length === 0 ? (
                <p className="text-xs text-muted-foreground text-center py-6">No data yet.</p>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-[11px] sm:text-sm whitespace-nowrap">
                    <thead>
                      <tr className="border-b border-border text-[9px] uppercase tracking-wider text-muted-foreground">
                        <th className="text-left p-2 sm:p-3 font-medium">Market</th>
                        <th className="text-right p-2 sm:p-3 font-medium">Bets</th>
                        <th className="text-right p-2 sm:p-3 font-medium">Win%</th>
                        <th className="text-right p-2 sm:p-3 font-medium">ROI</th>
                        <th className="text-right p-2 sm:p-3 font-medium">P&L</th>
                      </tr>
                    </thead>
                    <tbody>
                      {metrics.byMarket.map(m => (
                        <tr key={m.market} className="border-b border-border/50">
                          <td className="p-2 sm:p-3 font-medium capitalize">{m.market}</td>
                          <td className="p-2 sm:p-3 text-right tabular-nums text-muted-foreground">{m.bets}</td>
                          <td className="p-2 sm:p-3 text-right tabular-nums">{m.winRate > 0 ? `${m.winRate.toFixed(1)}%` : '—'}</td>
                          <td className={`p-2 sm:p-3 text-right tabular-nums font-medium ${m.roi > 0 ? 'text-positive' : m.roi < 0 ? 'text-negative' : ''}`}>
                            {m.roi !== 0 ? `${m.roi.toFixed(1)}%` : '—'}
                          </td>
                          <td className={`p-2 sm:p-3 text-right tabular-nums ${m.pnl > 0 ? 'text-positive' : m.pnl < 0 ? 'text-negative' : ''}`}>
                            {m.pnl !== 0 ? formatPnl(m.pnl) : '—'}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>

            {/* By Side - Mobile responsive */}
            <div className="bg-card border border-border rounded-lg overflow-hidden">
              <div className="p-2 sm:p-3 border-b border-border"><h2 className="text-xs sm:text-sm font-semibold">By Side</h2></div>
              {metrics.bySide.length === 0 ? (
                <p className="text-xs text-muted-foreground text-center py-6">No data yet.</p>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-[11px] sm:text-sm whitespace-nowrap">
                    <thead>
                      <tr className="border-b border-border text-[9px] uppercase tracking-wider text-muted-foreground">
                        <th className="text-left p-2 sm:p-3 font-medium">Side</th>
                        <th className="text-right p-2 sm:p-3 font-medium">Bets</th>
                        <th className="text-right p-2 sm:p-3 font-medium">Win%</th>
                        <th className="text-right p-2 sm:p-3 font-medium">ROI</th>
                        <th className="text-right p-2 sm:p-3 font-medium">P&L</th>
                      </tr>
                    </thead>
                    <tbody>
                      {metrics.bySide.map(s => (
                        <tr key={s.side} className="border-b border-border/50">
                          <td className="p-2 sm:p-3 font-medium capitalize">{s.side}</td>
                          <td className="p-2 sm:p-3 text-right tabular-nums text-muted-foreground">{s.bets}</td>
                          <td className="p-2 sm:p-3 text-right tabular-nums">{s.winRate > 0 ? `${s.winRate.toFixed(1)}%` : '—'}</td>
                          <td className={`p-2 sm:p-3 text-right tabular-nums font-medium ${s.roi > 0 ? 'text-positive' : s.roi < 0 ? 'text-negative' : ''}`}>
                            {s.roi !== 0 ? `${s.roi.toFixed(1)}%` : '—'}
                          </td>
                          <td className={`p-2 sm:p-3 text-right tabular-nums ${s.pnl > 0 ? 'text-positive' : s.pnl < 0 ? 'text-negative' : ''}`}>
                            {s.pnl !== 0 ? formatPnl(s.pnl) : '—'}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          </div>

          {/* Tier ROI chart - Responsive height */}
          {metrics.byTier.length > 0 && metrics.byTier.some(t => t.graded > 0) && (
            <div className="bg-card border border-border rounded-lg p-3 sm:p-4">
              <h2 className="text-xs sm:text-sm font-semibold mb-3">ROI by Tier</h2>
              <ResponsiveContainer width="100%" height={180}>
                <BarChart data={metrics.byTier.filter(t => t.graded > 0)}>
                  <CartesianGrid strokeDasharray="3 3" stroke="hsl(220,14%,18%)" />
                  <XAxis dataKey="tier" tick={tickStyle} axisLine={false} tickLine={false} />
                  <YAxis tick={tickStyle} axisLine={false} tickLine={false} />
                  <Tooltip contentStyle={tooltipStyle} formatter={(v: number) => [`${v.toFixed(1)}%`, 'ROI']} />
                  <Bar dataKey="roi" fill="hsl(152,56%,38%)" radius={[3, 3, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
