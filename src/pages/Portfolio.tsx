import { useState } from 'react';
import {
  PieChart, Pie, Cell, BarChart, Bar, XAxis, YAxis, Tooltip as RTooltip,
  ResponsiveContainer, Legend,
} from 'recharts';
import {
  Briefcase, AlertTriangle, Shield, TrendingUp, ChevronRight,
  Layers, Users, Target, Zap, CircleDot, Info, ArrowUpRight, ArrowDownRight, Loader,
} from 'lucide-react';
import { HelpTip } from '@/components/HelpTip';
import { cn } from '@/lib/utils';
import { useTrackedBets } from '@/hooks/use-tracked-bets';
import { useBankroll } from '@/hooks/use-bankroll';
import { useAuth } from '@/hooks/use-auth';

/* ── transformed bet interface for display ── */

interface OpenBet {
  id: string;
  player: string;
  team: string;
  game: string;
  sport: string;
  propType: string;
  side: 'over' | 'under' | string;
  line: number;
  currentLine: number;
  odds: number;
  stake: number;
  units: number;
  sportsbook: string;
  edge: number;
  confidence: number;
  potentialPayout: number;
}

/* ── helpers ── */

function groupBy<T>(arr: T[], key: (item: T) => string) {
  return arr.reduce((acc, item) => {
    const k = key(item);
    (acc[k] = acc[k] || []).push(item);
    return acc;
  }, {} as Record<string, T[]>);
}

function sumStake(bets: OpenBet[]) {
  return bets.reduce((s, b) => s + b.stake, 0);
}

const COLORS = [
  'hsl(var(--primary))',
  'hsl(var(--positive))',
  'hsl(var(--caution))',
  'hsl(var(--negative))',
  'hsl(var(--muted-foreground))',
  'hsl(210 60% 50%)',
];

type GroupMode = 'sport' | 'game' | 'player' | 'team' | 'market';

const GROUP_CONFIG: Record<GroupMode, { label: string; key: (b: OpenBet) => string; icon: React.ElementType }> = {
  sport: { label: 'Sport', key: b => b.sport, icon: Layers },
  game: { label: 'Game', key: b => b.game, icon: Target },
  player: { label: 'Player', key: b => b.player, icon: Users },
  team: { label: 'Team', key: b => b.team, icon: Shield },
  market: { label: 'Market', key: b => b.propType, icon: CircleDot },
};

/* ── correlation detector ── */

interface Correlation {
  label: string;
  bets: OpenBet[];
  severity: 'low' | 'medium' | 'high';
  reason: string;
}

function detectCorrelations(bets: OpenBet[]): Correlation[] {
  const out: Correlation[] = [];
  const byPlayer = groupBy(bets, b => b.player);
  for (const [player, pBets] of Object.entries(byPlayer)) {
    if (pBets.length >= 2) {
      out.push({
        label: `${player} — ${pBets.length} bets`,
        bets: pBets,
        severity: pBets.length >= 3 ? 'high' : 'medium',
        reason: `Multiple props on the same player are correlated. If ${player} has a bad game, all bets lose together.`,
      });
    }
  }
  const byGame = groupBy(bets, b => b.game);
  for (const [game, gBets] of Object.entries(byGame)) {
    if (gBets.length >= 3) {
      out.push({
        label: `${game} — ${gBets.length} bets`,
        bets: gBets,
        severity: 'high',
        reason: `Heavy concentration on one game. A blowout, rain delay, or unexpected outcome affects all positions.`,
      });
    } else if (gBets.length === 2) {
      const stake = sumStake(gBets);
      const pct = (stake / sumStake(bets)) * 100;
      if (pct > 30) {
        out.push({
          label: `${game} — ${pct.toFixed(0)}% of exposure`,
          bets: gBets,
          severity: 'medium',
          reason: `Significant portion of total exposure tied to one game outcome.`,
        });
      }
    }
  }
  return out;
}

/* ── risk level for a group ── */
function groupRisk(groupStake: number, total: number): 'green' | 'yellow' | 'red' {
  const pct = (groupStake / total) * 100;
  if (pct >= 35) return 'red';
  if (pct >= 20) return 'yellow';
  return 'green';
}

const riskColors = { green: 'text-positive', yellow: 'text-caution', red: 'text-negative' };
const riskBg = { green: 'bg-positive/10', yellow: 'bg-caution/10', red: 'bg-negative/10' };

/* ── component ── */

export default function Portfolio() {
  const { user, loading: authLoading } = useAuth();
  const { bets: allBets, loading: betsLoading } = useTrackedBets();
  const { settings } = useBankroll();
  const [groupMode, setGroupMode] = useState<GroupMode>('sport');
  const [expandedGroup, setExpandedGroup] = useState<string | null>(null);

  // Filter to open bets only
  const trackedOpenBets = allBets.filter(b => b.result === 'open');

  // Transform TrackedBet to OpenBet for display
  const openBets: OpenBet[] = trackedOpenBets.map(b => {
    const stake = b.dollar_amount ?? 0;
    const units = b.unit_amount ?? (stake > 0 ? stake / 10 : 0); // default unit size = 10
    const odds = b.odds ?? 0;
    let potentialPayout = 0;
    if (odds > 0 && stake > 0) {
      potentialPayout = stake + (stake * (odds / 100));
    } else if (odds < 0 && stake > 0) {
      potentialPayout = stake + (stake * (100 / Math.abs(odds)));
    }

    // Extract sport from game string if possible (e.g., "NYY @ BOS" -> "MLB")
    // For now, we'll use a simple heuristic based on team
    const sport = 'N/A'; // Will be inferred or use market type

    return {
      id: String(b.id ?? ''),
      player: b.player_name ?? 'Unknown',
      team: b.team ?? 'N/A',
      game: b.game ?? 'N/A',
      sport,
      propType: b.market ?? 'N/A',
      side: (b.side ?? 'N/A') as any,
      line: b.line ?? 0,
      currentLine: b.line ?? 0, // We don't track line movement in live data
      odds,
      stake,
      units,
      sportsbook: b.sportsbook ?? 'Unknown',
      edge: b.edge_pct ?? 0,
      confidence: Math.round((b.edge_pct ?? 0) + 50), // Simple confidence estimate
      potentialPayout: Math.round(potentialPayout * 100) / 100,
    };
  });

  // Bankroll calculation
  const currentBankroll = settings?.current_bankroll ?? 5000;
  const sessionMaxExposure = currentBankroll * 0.15; // 15% of bankroll

  const totalStake = sumStake(openBets);
  const totalPayout = openBets.reduce((s, b) => s + b.potentialPayout, 0);
  const bankrollPct = (totalStake / currentBankroll) * 100;
  const sessionRemaining = sessionMaxExposure - totalStake;
  const correlations = detectCorrelations(openBets);

  const grouped = groupBy(openBets, GROUP_CONFIG[groupMode].key);
  const chartData = Object.entries(grouped).map(([name, bets]) => ({
    name,
    value: sumStake(bets),
    count: bets.length,
  }));

  const barData = Object.entries(grouped)
    .map(([name, bets]) => ({ name, units: bets.reduce((s, b) => s + b.units, 0), dollars: sumStake(bets) }))
    .sort((a, b) => b.dollars - a.dollars);

  // Loading and auth states
  if (authLoading) {
    return (
      <div className="flex items-center justify-center py-12">
        <Loader className="h-6 w-6 text-muted-foreground animate-spin" />
        <p className="ml-2 text-muted-foreground">Loading...</p>
      </div>
    );
  }

  if (!user) {
    return (
      <div className="bg-card border border-border rounded-lg p-6 text-center">
        <p className="text-muted-foreground">Please sign in to view your portfolio.</p>
      </div>
    );
  }

  if (betsLoading) {
    return (
      <div className="flex items-center justify-center py-12">
        <Loader className="h-6 w-6 text-muted-foreground animate-spin" />
        <p className="ml-2 text-muted-foreground">Loading bets...</p>
      </div>
    );
  }

  if (openBets.length === 0) {
    return (
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-xl font-bold tracking-tight">Portfolio & Exposure</h1>
            <p className="text-xs text-muted-foreground mt-0.5">Real-time view of active risk allocation</p>
          </div>
          <HelpTip term="portfolioExposure" />
        </div>
        <div className="bg-card border border-border rounded-lg p-6 text-center">
          <p className="text-muted-foreground">No open bets yet. Start tracking your positions.</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-3 sm:space-y-6">
      {/* Header - Stack on mobile */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
        <div>
          <h1 className="text-lg sm:text-xl font-bold tracking-tight">Portfolio & Exposure</h1>
          <p className="text-[11px] sm:text-xs text-muted-foreground mt-0.5">Real-time view of active risk allocation</p>
        </div>
        <div className="shrink-0">
          <HelpTip term="portfolioExposure" />
        </div>
      </div>

      {/* ── Summary Cards - 2 cols on mobile ── */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-2 sm:gap-3">
        {[
          { label: 'Total Exposure', value: `$${totalStake.toFixed(0)}`, sub: `${bankrollPct.toFixed(1)}% of bankroll`, icon: Briefcase, color: bankrollPct > 15 ? 'text-caution' : 'text-primary' },
          { label: 'Open Bets', value: String(openBets.length), sub: `${openBets.length > 0 ? (totalStake / openBets.length).toFixed(0) : '0'} avg stake`, icon: Layers, color: 'text-foreground' },
          { label: 'Potential Payout', value: `$${totalPayout.toFixed(0)}`, sub: totalStake > 0 ? `${((totalPayout / totalStake - 1) * 100).toFixed(0)}% return` : '0%', icon: TrendingUp, color: 'text-positive' },
          { label: 'Session Remaining', value: sessionRemaining > 0 ? `$${sessionRemaining.toFixed(0)}` : '$0', sub: sessionRemaining > 0 ? `${((sessionRemaining / sessionMaxExposure) * 100).toFixed(0)}% capacity` : 'Limit reached', icon: Shield, color: sessionRemaining <= 0 ? 'text-negative' : sessionRemaining < 200 ? 'text-caution' : 'text-positive' },
          { label: 'Correlations', value: String(correlations.length), sub: correlations.filter(c => c.severity === 'high').length > 0 ? 'High risk detected' : 'Manageable', icon: AlertTriangle, color: correlations.filter(c => c.severity === 'high').length > 0 ? 'text-negative' : 'text-muted-foreground' },
        ].map(card => (
          <div key={card.label} className="bg-card border border-border rounded-lg p-2 sm:p-3">
            <div className="flex items-center gap-2 mb-2">
              <card.icon className={cn('h-3.5 w-3.5 shrink-0', card.color)} />
              <span className="text-[9px] sm:text-[10px] text-muted-foreground uppercase tracking-wider truncate">{card.label}</span>
            </div>
            <p className={cn('text-base sm:text-lg font-bold tabular-nums', card.color)}>{card.value}</p>
            <p className="text-[9px] sm:text-[10px] text-muted-foreground mt-0.5">{card.sub}</p>
          </div>
        ))}
      </div>

      {/* ── Correlation Warnings ── */}
      {correlations.length > 0 && (
        <div className="bg-card border border-border rounded-lg p-3 sm:p-4">
          <div className="flex items-center gap-2 mb-3">
            <AlertTriangle className="h-4 w-4 text-caution shrink-0" />
            <p className="text-[11px] sm:text-xs font-semibold">Correlation & Concentration Alerts</p>
          </div>
          <div className="space-y-2">
            {correlations.map((c, i) => (
              <div key={i} className={cn('flex flex-col sm:flex-row items-start gap-2 sm:gap-3 rounded-md p-2 sm:p-2.5 border', c.severity === 'high' ? 'bg-negative/5 border-negative/20' : 'bg-caution/5 border-caution/20')}>
                <div className={cn('mt-0.5 h-2 w-2 rounded-full shrink-0', c.severity === 'high' ? 'bg-negative' : 'bg-caution')} />
                <div className="flex-1 min-w-0">
                  <p className="text-[11px] sm:text-xs font-semibold">{c.label}</p>
                  <p className="text-[10px] text-muted-foreground leading-relaxed mt-0.5">{c.reason}</p>
                  <div className="flex gap-1 mt-1.5 flex-wrap">
                    {c.bets.map(b => (
                      <span key={b.id} className="text-[9px] bg-muted px-1.5 py-0.5 rounded whitespace-nowrap">{b.propType} {b.side} {b.line}</span>
                    ))}
                  </div>
                </div>
                <span className={cn('text-[9px] font-bold uppercase px-1.5 py-0.5 rounded shrink-0', c.severity === 'high' ? 'bg-negative/15 text-negative' : 'bg-caution/15 text-caution')}>
                  {c.severity}
                </span>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* ── Exposure Breakdown + Charts ── */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-3 sm:gap-4">
        {/* Category Breakdown - Mobile responsive */}
        <div className="lg:col-span-2 bg-card border border-border rounded-lg p-3 sm:p-4">
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2 sm:gap-4 mb-4">
            <p className="text-xs sm:text-sm font-semibold">Exposure by Category</p>
            <div className="flex gap-1 overflow-x-auto">
              {(Object.keys(GROUP_CONFIG) as GroupMode[]).map(m => (
                <button
                  key={m}
                  onClick={() => { setGroupMode(m); setExpandedGroup(null); }}
                  className={cn(
                    'text-[10px] px-2 py-1 rounded transition-colors whitespace-nowrap shrink-0',
                    groupMode === m ? 'bg-primary text-primary-foreground font-semibold' : 'text-muted-foreground hover:text-foreground hover:bg-muted'
                  )}
                >
                  {GROUP_CONFIG[m].label}
                </button>
              ))}
            </div>
          </div>

          <div className="space-y-1.5">
            {Object.entries(grouped)
              .sort((a, b) => sumStake(b[1]) - sumStake(a[1]))
              .map(([name, bets]) => {
                const stake = sumStake(bets);
                const pct = (stake / totalStake) * 100;
                const risk = groupRisk(stake, totalStake);
                const expanded = expandedGroup === name;
                return (
                  <div key={name}>
                    <button
                      onClick={() => setExpandedGroup(expanded ? null : name)}
                      className="w-full flex items-center gap-3 px-3 py-2.5 rounded-md hover:bg-muted/50 transition-colors text-left"
                    >
                      <div className={cn('h-2 w-2 rounded-full shrink-0', risk === 'red' ? 'bg-negative' : risk === 'yellow' ? 'bg-caution' : 'bg-positive')} />
                      <span className="text-xs font-medium flex-1">{name}</span>
                      <span className="text-[10px] text-muted-foreground tabular-nums">{bets.length} bet{bets.length > 1 ? 's' : ''}</span>
                      <span className={cn('text-xs font-bold tabular-nums', riskColors[risk])}>${stake}</span>
                      <div className="w-16">
                        <div className="h-1.5 rounded-full bg-muted overflow-hidden">
                          <div
                            className={cn('h-full rounded-full transition-all', risk === 'red' ? 'bg-negative' : risk === 'yellow' ? 'bg-caution' : 'bg-positive')}
                            style={{ width: `${pct}%` }}
                          />
                        </div>
                      </div>
                      <span className="text-[10px] text-muted-foreground tabular-nums w-10 text-right">{pct.toFixed(0)}%</span>
                      <ChevronRight className={cn('h-3 w-3 text-muted-foreground transition-transform', expanded && 'rotate-90')} />
                    </button>
                    {expanded && (
                      <div className="ml-8 mr-3 mb-2 space-y-1">
                        {bets.map(b => (
                          <div key={b.id} className="flex items-center gap-3 px-3 py-2 rounded bg-muted/30 text-[11px]">
                            <span className="flex-1 font-medium">{b.player}</span>
                            <span className="text-muted-foreground">{b.propType} {b.side} {b.line}</span>
                            <span className="tabular-nums">{b.units}u</span>
                            <span className="tabular-nums text-muted-foreground">${b.stake}</span>
                            <span className={cn('text-[9px] font-bold', b.currentLine !== b.line ? (b.side === 'over' && b.currentLine > b.line ? 'text-negative' : 'text-positive') : 'text-muted-foreground')}>
                              {b.currentLine !== b.line ? (
                                <>{b.currentLine > b.line ? <ArrowUpRight className="h-3 w-3 inline" /> : <ArrowDownRight className="h-3 w-3 inline" />}{b.currentLine}</>
                              ) : '—'}
                            </span>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                );
              })}
          </div>
        </div>

        {/* Charts - Responsive height on mobile */}
        <div className="space-y-3 sm:space-y-4">
          <div className="bg-card border border-border rounded-lg p-3 sm:p-4">
            <p className="text-[9px] sm:text-[10px] text-muted-foreground uppercase tracking-wider mb-3">Distribution</p>
            <ResponsiveContainer width="100%" height={160}>
              <PieChart>
                <Pie data={chartData} dataKey="value" nameKey="name" cx="50%" cy="50%" outerRadius={70} innerRadius={40} strokeWidth={1} stroke="hsl(var(--border))">
                  {chartData.map((_, i) => (
                    <Cell key={i} fill={COLORS[i % COLORS.length]} />
                  ))}
                </Pie>
                <RTooltip
                  contentStyle={{ background: 'hsl(var(--popover))', border: '1px solid hsl(var(--border))', borderRadius: 8, fontSize: 11 }}
                  formatter={(value: number) => [`$${value}`, 'Stake']}
                />
                <Legend
                  wrapperStyle={{ fontSize: 10 }}
                  formatter={(value: string) => <span className="text-[10px] text-muted-foreground">{value}</span>}
                />
              </PieChart>
            </ResponsiveContainer>
          </div>

          <div className="bg-card border border-border rounded-lg p-3 sm:p-4">
            <p className="text-[9px] sm:text-[10px] text-muted-foreground uppercase tracking-wider mb-3">Stake by {GROUP_CONFIG[groupMode].label}</p>
            <ResponsiveContainer width="100%" height={160}>
              <BarChart data={barData} layout="vertical" margin={{ left: 0, right: 8 }}>
                <XAxis type="number" tick={{ fontSize: 10, fill: 'hsl(var(--muted-foreground))' }} tickFormatter={v => `$${v}`} />
                <YAxis type="category" dataKey="name" tick={{ fontSize: 10, fill: 'hsl(var(--muted-foreground))' }} width={70} />
                <Bar dataKey="dollars" fill="hsl(var(--primary))" radius={[0, 4, 4, 0]} barSize={16} />
                <RTooltip
                  contentStyle={{ background: 'hsl(var(--popover))', border: '1px solid hsl(var(--border))', borderRadius: 8, fontSize: 11 }}
                  formatter={(value: number) => [`$${value}`, 'Stake']}
                />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* ── Open Positions Table - Mobile responsive ── */}
      <div className="bg-card border border-border rounded-lg overflow-hidden">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2 px-3 sm:px-4 py-2 sm:py-3 border-b border-border">
          <p className="text-[11px] sm:text-xs font-semibold">All Open Positions</p>
          <span className="text-[9px] sm:text-[10px] text-muted-foreground whitespace-nowrap">{openBets.length} positions · ${totalStake} at risk</span>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-[10px] sm:text-[11px] whitespace-nowrap">
            <thead>
              <tr className="border-b border-border bg-muted/30">
                {['Player', 'Game', 'Sport', 'Prop', 'Line', 'Curr.', 'Book', 'Stake', 'Edge', 'Conf', 'Payout'].map(h => (
                  <th key={h} className="px-2 sm:px-3 py-2 text-left text-[9px] uppercase tracking-wider text-muted-foreground font-semibold">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {openBets.map(b => {
                const lineMoved = b.currentLine !== b.line;
                const lineGood = b.side === 'over' ? b.currentLine > b.line : b.currentLine < b.line;
                return (
                  <tr key={b.id} className="border-b border-border/40 hover:bg-muted/20 transition-colors">
                    <td className="px-2 sm:px-3 py-2 sm:py-2.5 font-medium text-[10px] sm:text-[11px]">{b.player}</td>
                    <td className="px-2 sm:px-3 py-2 sm:py-2.5 text-muted-foreground text-[10px] sm:text-[11px]">{b.game}</td>
                    <td className="px-2 sm:px-3 py-2 sm:py-2.5"><span className="text-[9px] font-bold bg-muted px-1.5 py-0.5 rounded">{b.sport}</span></td>
                    <td className="px-2 sm:px-3 py-2 sm:py-2.5 text-[10px] sm:text-[11px]">{b.propType} <span className="text-muted-foreground">{b.side}</span></td>
                    <td className="px-2 sm:px-3 py-2 sm:py-2.5 tabular-nums text-[10px] sm:text-[11px]">{b.line}</td>
                    <td className={cn('px-2 sm:px-3 py-2 sm:py-2.5 tabular-nums font-medium text-[10px] sm:text-[11px]', lineMoved ? (lineGood ? 'text-negative' : 'text-positive') : 'text-muted-foreground')}>
                      {b.currentLine}
                      {lineMoved && (lineGood ? <ArrowUpRight className="h-3 w-3 inline ml-0.5" /> : <ArrowDownRight className="h-3 w-3 inline ml-0.5" />)}
                    </td>
                    <td className="px-2 sm:px-3 py-2 sm:py-2.5 text-muted-foreground text-[10px] sm:text-[11px]">{b.sportsbook}</td>
                    <td className="px-2 sm:px-3 py-2 sm:py-2.5 tabular-nums font-semibold text-[10px] sm:text-[11px]">${b.stake}</td>
                    <td className="px-2 sm:px-3 py-2 sm:py-2.5 tabular-nums text-positive text-[10px] sm:text-[11px]">+{b.edge}%</td>
                    <td className="px-2 sm:px-3 py-2 sm:py-2.5 tabular-nums text-[10px] sm:text-[11px]">{b.confidence}</td>
                    <td className="px-2 sm:px-3 py-2 sm:py-2.5 tabular-nums text-positive text-[10px] sm:text-[11px]">${b.potentialPayout}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* ── Risk Assessment ── */}
      <div className="bg-card border border-border rounded-lg p-3 sm:p-4">
        <div className="flex items-center gap-2 mb-3">
          <Info className="h-4 w-4 text-muted-foreground shrink-0" />
          <p className="text-[11px] sm:text-xs font-semibold">Risk Assessment</p>
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-2 lg:grid-cols-4 gap-2 sm:gap-3">
          {[
            { label: 'Bankroll Risk', value: `${bankrollPct.toFixed(1)}%`, desc: bankrollPct > 15 ? 'Above recommended 15% limit' : 'Within safe range', risk: bankrollPct > 15 ? 'red' as const : bankrollPct > 10 ? 'yellow' as const : 'green' as const },
            { label: 'Max Single Game', value: (() => { const byGame = groupBy(openBets, b => b.game); const max = totalStake > 0 ? Math.max(...Object.values(byGame).map(g => sumStake(g))) : 0; return totalStake > 0 ? `${((max / totalStake) * 100).toFixed(0)}%` : '0%'; })(), desc: 'Concentration in highest game', risk: (() => { const byGame = groupBy(openBets, b => b.game); const max = totalStake > 0 ? Math.max(...Object.values(byGame).map(g => sumStake(g))) : 0; return totalStake > 0 ? ((max / totalStake) > 0.4 ? 'red' as const : (max / totalStake) > 0.25 ? 'yellow' as const : 'green' as const) : 'green' as const; })() },
            { label: 'Max Single Player', value: (() => { const byPlayer = groupBy(openBets, b => b.player); const max = totalStake > 0 ? Math.max(...Object.values(byPlayer).map(g => sumStake(g))) : 0; return totalStake > 0 ? `${((max / totalStake) * 100).toFixed(0)}%` : '0%'; })(), desc: 'Concentration in highest player', risk: (() => { const byPlayer = groupBy(openBets, b => b.player); const max = totalStake > 0 ? Math.max(...Object.values(byPlayer).map(g => sumStake(g))) : 0; return totalStake > 0 ? ((max / totalStake) > 0.35 ? 'red' as const : (max / totalStake) > 0.2 ? 'yellow' as const : 'green' as const) : 'green' as const; })() },
            { label: 'Avg Confidence', value: `${openBets.length > 0 ? (openBets.reduce((s, b) => s + b.confidence, 0) / openBets.length).toFixed(0) : '0'}`, desc: 'Weighted avg across positions', risk: openBets.length > 0 && (openBets.reduce((s, b) => s + b.confidence, 0) / openBets.length) >= 70 ? 'green' as const : 'yellow' as const },
          ].map(item => (
            <div key={item.label} className={cn('rounded-md p-2 sm:p-3 border', riskBg[item.risk], item.risk === 'red' ? 'border-negative/20' : item.risk === 'yellow' ? 'border-caution/20' : 'border-positive/20')}>
              <p className="text-[10px] text-muted-foreground">{item.label}</p>
              <p className={cn('text-base sm:text-lg font-bold tabular-nums mt-1', riskColors[item.risk])}>{item.value}</p>
              <p className="text-[9px] text-muted-foreground mt-0.5">{item.desc}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
