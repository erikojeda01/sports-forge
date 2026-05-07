import { useState, Fragment, useMemo } from 'react';
import { StatusBadge, ConfidenceBar, EdgeDisplay } from '@/components/StatusBadge';
import { HelpTip } from '@/components/HelpTip';
import { WhyThisBet, WhyButton, type WhyBetData } from '@/components/WhyThisBet';
import { LiveOddsPanel } from '@/components/nba/LiveOddsPanel';
import { EdgeAlertsPanel } from '@/components/nba/EdgeAlertsPanel';
import { AutomationOverview } from '@/components/nba/AutomationOverview';
import { DbAlertsPanel } from '@/components/nba/DbAlertsPanel';
import { SeasonBadge } from '@/components/SeasonBadge';
import { PropDetailDrawer } from '@/components/mlb/PropDetailDrawer';
import { useEdgeAlerts } from '@/hooks/use-edge-alerts';
import { useTrackedBets } from '@/hooks/use-tracked-bets';
import { useAuth } from '@/hooks/use-auth';
import { useAlerts, usePlayerProps } from '@/hooks/use-supabase-data';
import { SignedOutState, NoDataState } from '@/components/AuthStates';
import { Skeleton } from '@/components/ui/skeleton';
import { toast } from 'sonner';
import { TrendingUp, TrendingDown, Minus, ChevronDown, ChevronRight, AlertTriangle, Clock, Zap, Shield, Eye, BarChart3, Target, CheckCircle, XCircle, Search, ExternalLink, Plus } from 'lucide-react';

const MovementIcon = ({ dir }: { dir: string }) => {
  if (dir === 'up') return <TrendingUp className="h-3 w-3 text-positive" />;
  if (dir === 'down') return <TrendingDown className="h-3 w-3 text-negative" />;
  return <Minus className="h-3 w-3 text-muted-foreground" />;
};

function confToNum(c: any): number {
  if (typeof c === 'number') return c > 0 ? c : 50;
  if (typeof c === 'string') {
    const n = parseFloat(c);
    if (!isNaN(n) && n > 0) return n;
    const map: Record<string, number> = {
      'high': 85,
      'medium-high': 78,
      'medium': 65,
      'low-medium': 52,
      'low': 40,
    };
    return map[c.toLowerCase()] ?? 50;
  }
  return 50;
}

function formatMarketName(m: string): string {
  const map: Record<string, string> = {
    'h2h': 'Moneyline',
    'spreads': 'Spread',
    'totals': 'Totals',
    'draw_no_bet': 'Draw No Bet',
    'btts': 'Both Teams to Score',
    'double_chance': 'Double Chance',
  };
  return map[m?.toLowerCase()] ?? m?.replace(/_/g, ' ').replace(/\b\w/g, c => c.toUpperCase()) ?? '—';
}

/* ─── MAIN PAGE ─── */

export default function NFLDashboard() {
  const [expandedRow, setExpandedRow] = useState<string | null>(null);
  const [propFilter, setPropFilter] = useState('All');
  const [searchQuery, setSearchQuery] = useState('');
  const [showWatchlist, setShowWatchlist] = useState(false);
  const [watchedPlayers, setWatchedPlayers] = useState<string[]>([]);
  const [activeDrawer, setActiveDrawer] = useState<{ player: string; propType: string; data?: any } | null>(null);
  const [whyData, setWhyData] = useState<WhyBetData | null>(null);

  const { user } = useAuth();
  const { addBet } = useTrackedBets();
  const { alerts, processGames, clearAlerts, lastRefresh, gameCount, officialPlaysToday, aPlays, bPlays } = useEdgeAlerts();

  // Real data from Supabase
  const { data: allAlerts = [], isLoading: alertsLoading } = useAlerts();
  const { data: allPlayerProps = [], isLoading: propsLoading } = usePlayerProps();

  // Filter for NFL data (sport_key contains 'football' or 'nfl')
  const nflAlerts = useMemo(
    () => allAlerts.filter(a => {
      const k = a.sport_key?.toLowerCase() ?? '';
      // `football` alone matches americanfootball_ncaaf too — exclude college.
      return (k.includes('nfl') || k.includes('football')) && !k.includes('ncaaf') && !k.includes('college');
    }),
    [allAlerts]
  );

  const nflProps = useMemo(
    () => allPlayerProps.filter(p => {
      const k = p.sport_key?.toLowerCase() ?? '';
      return (k.includes('nfl') || k.includes('football')) && !k.includes('ncaaf') && !k.includes('college');
    }),
    [allPlayerProps]
  );

  const bestEdges = useMemo(
    () => nflAlerts
      .filter(a => a.edge_pct && a.edge_pct > 0)
      .sort((a, b) => Number(b.edge_pct || 0) * confToNum(b.confidence) - Number(a.edge_pct || 0) * confToNum(a.confidence))
      .filter((a, _i, arr) => arr.findIndex(x => x.home_team === a.home_team && x.away_team === a.away_team && x.market === a.market) === _i)
      .slice(0, 6),
    [nflAlerts]
  );

  const filteredProps = useMemo(
    () => nflProps
      .filter(p => !searchQuery || p.player?.toLowerCase().includes(searchQuery.toLowerCase()) || p.home_team?.toLowerCase().includes(searchQuery.toLowerCase()) || p.away_team?.toLowerCase().includes(searchQuery.toLowerCase()))
      .slice(0, 50), // Limit to 50 for performance
    [nflProps, searchQuery]
  );

  const toggleWatch = (propId: string) => {
    setWatchedPlayers(prev =>
      prev.includes(propId) ? prev.filter(id => id !== propId) : [...prev, propId]
    );
  };

  const handleAddBetFromProp = async (prop: any) => {
    if (!user) {
      toast.error('Sign in to place bets');
      return;
    }
    const result = await addBet({
      game: `${prop.home_team} vs ${prop.away_team}`,
      team: prop.player,
      odds: prop.odds || -110,
      implied_pct: prop.implied_pct || 50,
      model_pct: prop.model_pct || 50,
      edge_pct: prop.edge_pct || 0,
      tier: (prop.confidence || 0) >= 75 ? 'A' : (prop.confidence || 0) >= 60 ? 'B' : 'C',
      side: prop.side || 'over',
      sportsbook: prop.bookmaker || 'FanDuel',
      market: prop.market || 'Points',
      player_name: prop.player || 'Unknown',
      line: prop.line || 0,
    });
    if (result) {
      toast.success(`Bet added: ${prop.player} ${prop.market}`);
    } else {
      toast.error('Failed to add bet');
    }
  };

  // Show loading skeletons
  if (alertsLoading || propsLoading) {
    return (
      <div className="space-y-4 max-w-[1600px]">
        <div className="h-12 bg-muted rounded-lg animate-pulse" />
        <div className="grid grid-cols-4 gap-4">
          {[...Array(4)].map((_, i) => (
            <Skeleton key={i} className="h-24" />
          ))}
        </div>
        <Skeleton className="h-96" />
      </div>
    );
  }

  return (
    <div className="space-y-2 sm:space-y-3 md:space-y-4 max-w-[1600px]">
      {/* Drawer */}
      {activeDrawer && (
        <PropDetailDrawer
          player={activeDrawer.player}
          propType={activeDrawer.propType}
          data={activeDrawer.data}
          onClose={() => setActiveDrawer(null)}
          onAddBet={() => {}}
          onWatch={() => {}}
        />
      )}
      {whyData && <WhyThisBet data={whyData} onClose={() => setWhyData(null)} />}

      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-3 sm:gap-0">
        <div>
          <div className="flex items-center gap-3">
            <h1 className="text-lg sm:text-xl font-bold tracking-tight">NFL Dashboard</h1>
            <SeasonBadge sport="nfl" />
          </div>
          <p className="text-[10px] sm:text-[11px] text-muted-foreground mt-1 tabular-nums">
            {nflProps.length} props · {bestEdges.length} edges · {watchedPlayers.length} watched
          </p>
        </div>
        <div className="flex items-center gap-2 w-full sm:w-auto">
          <div className="relative flex-1 sm:flex-initial">
            <Search className="h-3.5 w-3.5 absolute left-2.5 top-1/2 -translate-y-1/2 text-muted-foreground" />
            <input
              type="text"
              placeholder="Search players, teams..."
              value={searchQuery}
              onChange={e => setSearchQuery(e.target.value)}
              className="h-8 pl-8 pr-3 text-xs bg-secondary border border-border rounded-md focus:outline-none focus:ring-1 focus:ring-primary/50 w-full sm:w-56"
            />
          </div>
          <button
            onClick={() => setShowWatchlist(!showWatchlist)}
            className={`px-3 py-1.5 text-xs rounded transition-colors ${showWatchlist ? 'bg-primary text-primary-foreground' : 'bg-secondary text-secondary-foreground hover:bg-muted'}`}
          >
            <Eye className="h-3 w-3 inline mr-1" />Watchlist{watchedPlayers.length > 0 && ` (${watchedPlayers.length})`}
          </button>
        </div>
      </div>

      {/* ─── LIVE SYSTEM: Automation + Alerts + Odds ─── */}
      <AutomationOverview
        lastRefresh={lastRefresh}
        gameCount={gameCount}
        alertCount={nflAlerts.length}
        officialPlays={officialPlaysToday}
        aPlays={aPlays}
        bPlays={bPlays}
      />
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-3 sm:gap-4">
        <div className="space-y-2 sm:space-y-3 md:space-y-4">
          <DbAlertsPanel sportKey="americanfootball_nfl" />
          <EdgeAlertsPanel alerts={alerts} onClear={clearAlerts} />
        </div>
        <LiveOddsPanel onGamesLoaded={processGames} sportKey="americanfootball_nfl" />
      </div>

      {/* ─── Top Edge Hero Card ─── */}
      <div className="bg-card border border-primary/30 rounded-lg overflow-hidden">
        <div className="px-4 py-3 border-b border-border bg-primary/5 flex items-center gap-2">
          <Zap className="h-4 w-4 text-primary" />
          <h2 className="text-sm font-bold">Top Edge</h2>
          <span className="text-[10px] text-muted-foreground ml-auto">Best opportunity right now</span>
        </div>
        {bestEdges.length > 0 ? (() => {
          const top = bestEdges[0];
          const opponent = top.team === top.home_team ? top.away_team : top.home_team;
          const marketName = top.market === 'h2h' ? 'Moneyline' : top.market === 'spreads' ? 'Spread' : top.market;
          return (
            <div className="p-4">
              {/* System badges */}
              {top.systems && top.systems.length > 0 && (
                <div className="flex items-center gap-1.5 mb-3 flex-wrap">
                  {top.systems.map((s: string) => {
                    const colors: Record<string, string> = {
                      'SE24': 'bg-blue-500/10 text-blue-400 border-blue-500/30',
                      'The King': 'bg-amber-500/10 text-amber-400 border-amber-500/30',
                      'The Magic': 'bg-purple-500/10 text-purple-400 border-purple-500/30',
                      'The Chef': 'bg-emerald-500/10 text-emerald-400 border-emerald-500/30',
                    };
                    return (
                      <span key={s} className={`text-[8px] font-bold uppercase tracking-wider px-1.5 py-0.5 rounded border ${colors[s] ?? 'bg-muted/20 text-muted-foreground border-border'}`}>
                        {s}
                      </span>
                    );
                  })}
                  {top.best_system_score && (
                    <span className="text-[10px] font-bold text-muted-foreground tabular-nums">{Math.round(Number(top.best_system_score))}/100</span>
                  )}
                </div>
              )}
              {/* Main row */}
              <div className="flex items-start justify-between mb-3">
                <div>
                  <h3 className="text-xl font-black tracking-tight">{top.team}</h3>
                  <span className="text-sm text-muted-foreground">vs {opponent}</span>
                </div>
                <div className="text-right">
                  <span className="text-2xl font-black text-primary tabular-nums">+{Number(top.edge_pct || 0).toFixed(1)}%</span>
                  <span className="text-[10px] text-muted-foreground block">EV%</span>
                </div>
              </div>
              {/* Stats grid — same layout as Alerts Center cards */}
              <div className="grid grid-cols-4 gap-3 mb-3">
                <div>
                  <span className="text-[9px] text-muted-foreground/60 uppercase block">ML</span>
                  <span className="text-sm font-bold tabular-nums">
                    {top.moneyline ? `${Number(top.moneyline) > 0 ? '+' : ''}${top.moneyline}` : '—'}
                  </span>
                </div>
                <div>
                  <span className="text-[9px] text-muted-foreground/60 uppercase block">Model</span>
                  <span className="text-sm font-bold tabular-nums">{Number(top.model_pct || 0).toFixed(1)}%</span>
                </div>
                <div>
                  <span className="text-[9px] text-muted-foreground/60 uppercase block">Implied</span>
                  <span className="text-sm font-bold tabular-nums">{Number(top.implied_pct || 0).toFixed(1)}%</span>
                </div>
                <div>
                  <span className="text-[9px] text-muted-foreground/60 uppercase block">Confidence</span>
                  <span className="text-sm font-bold">{top.confidence ?? '—'}</span>
                </div>
              </div>
              {/* Recommendation + book */}
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <span className="text-[10px] font-bold uppercase text-primary">{top.recommendation ?? 'Strong Play'}</span>
                  <span className="text-[10px] text-muted-foreground">·</span>
                  <span className="text-[10px] text-muted-foreground">{marketName} · {top.best_book || 'Best Book'}</span>
                </div>
                <div className="flex items-center gap-1.5">
                  <button className="text-[10px] font-medium text-muted-foreground hover:text-foreground flex items-center gap-1 px-2 py-1 rounded bg-muted/30 hover:bg-muted/50 transition-colors">
                    <Eye className="h-3 w-3" /> Why?
                  </button>
                  <button className="text-[10px] font-medium text-primary flex items-center gap-1 px-2 py-1 rounded bg-primary/10 hover:bg-primary/20 transition-colors">
                    <Plus className="h-3 w-3" /> Track Bet
                  </button>
                </div>
              </div>
            </div>
          );
        })() : (
          <div className="p-6 text-center">
            <Zap className="h-5 w-5 text-muted-foreground/30 mx-auto mb-2" />
            <p className="text-xs text-muted-foreground">No edges yet — click "Get Odds" to scan</p>
          </div>
        )}
      </div>

      {/* ─── Today's Edges ─── */}
      <div className="bg-card border border-border rounded-lg">
        <div className="px-4 py-3 border-b border-border flex items-center gap-2">
          <Zap className="h-3.5 w-3.5 text-positive" />
          <h2 className="text-xs sm:text-sm font-semibold">Today's NFL Edges</h2>
          <HelpTip term="edge" />
          <span className="text-[10px] tabular-nums text-muted-foreground ml-auto">{bestEdges.length} opportunities</span>
        </div>
        {bestEdges.length > 0 ? (
          <div className="divide-y divide-border/50">
            {bestEdges.map((a) => {
              const opponent = a.team === a.home_team ? a.away_team : a.home_team;
              const marketName = a.market === 'h2h' ? 'Moneyline' : a.market === 'spreads' ? 'Spread' : a.market;
              return (
                <div key={a.id} className="px-4 py-3 hover:bg-muted/20 transition-colors">
                  {/* Top: team + edge */}
                  <div className="flex items-center justify-between mb-1.5">
                    <div className="flex items-center gap-2">
                      <span className="text-sm font-bold">{a.team}</span>
                      <span className="text-xs text-muted-foreground">vs {opponent}</span>
                    </div>
                    <span className="text-sm font-bold text-primary tabular-nums">+{Number(a.edge_pct || 0).toFixed(1)}%</span>
                  </div>
                  {/* Stats row */}
                  <div className="grid grid-cols-4 gap-4 mb-1.5">
                    <div>
                      <span className="text-[9px] text-muted-foreground/60 block">ML</span>
                      <span className="text-xs font-semibold tabular-nums">
                        {a.moneyline ? `${Number(a.moneyline) > 0 ? '+' : ''}${a.moneyline}` : '—'}
                      </span>
                    </div>
                    <div>
                      <span className="text-[9px] text-muted-foreground/60 block">Model</span>
                      <span className="text-xs font-semibold tabular-nums">{Number(a.model_pct || 0).toFixed(1)}%</span>
                    </div>
                    <div>
                      <span className="text-[9px] text-muted-foreground/60 block">Implied</span>
                      <span className="text-xs font-semibold tabular-nums">{Number(a.implied_pct || 0).toFixed(1)}%</span>
                    </div>
                    <div>
                      <span className="text-[9px] text-muted-foreground/60 block">Confidence</span>
                      <span className="text-xs font-semibold">{a.confidence ?? '—'}</span>
                    </div>
                  </div>
                  {/* Bottom: recommendation + systems + actions */}
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className={`text-[9px] font-bold uppercase tracking-wider ${
                        a.recommendation?.includes('Strong') ? 'text-primary' :
                        a.recommendation?.includes('Lean') ? 'text-caution' : 'text-muted-foreground'
                      }`}>
                        {a.recommendation ?? 'Edge'}
                      </span>
                      <span className="text-[9px] text-muted-foreground">{marketName} · {a.best_book || '—'}</span>
                      {a.systems && a.systems.length > 0 && (
                        <div className="flex gap-1">
                          {a.systems.map((s: string) => {
                            const colors: Record<string, string> = {
                              'SE24': 'bg-blue-500/10 text-blue-400 border-blue-500/30',
                              'The King': 'bg-amber-500/10 text-amber-400 border-amber-500/30',
                              'The Magic': 'bg-purple-500/10 text-purple-400 border-purple-500/30',
                              'The Chef': 'bg-emerald-500/10 text-emerald-400 border-emerald-500/30',
                            };
                            return (
                              <span key={s} className={`text-[7px] font-bold uppercase px-1 py-0.5 rounded border ${colors[s] ?? 'bg-muted/20 text-muted-foreground border-border'}`}>{s}</span>
                            );
                          })}
                        </div>
                      )}
                    </div>
                    <div className="flex items-center gap-1.5">
                      <button className="text-[9px] text-muted-foreground hover:text-foreground flex items-center gap-0.5 px-1.5 py-0.5 rounded bg-muted/30 hover:bg-muted/50 transition-colors">
                        <Eye className="h-2.5 w-2.5" /> Why?
                      </button>
                      <button className="text-[9px] text-primary flex items-center gap-0.5 px-1.5 py-0.5 rounded bg-primary/10 hover:bg-primary/20 transition-colors">
                        <Plus className="h-2.5 w-2.5" /> Track
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        ) : (
          <div className="p-8 text-center">
            <Target className="h-5 w-5 text-muted-foreground/30 mx-auto mb-2" />
            <p className="text-xs text-muted-foreground">No edges detected — click "Get Odds" to fetch live lines</p>
          </div>
        )}
      </div>

      {/* ─── Player Props Table ─── */}
      <div className="bg-card border border-border rounded-lg">
        <div className="flex items-center justify-between px-3 sm:px-4 py-3 border-b border-border flex-wrap gap-2">
          <div className="flex items-center gap-2">
            <BarChart3 className="h-3.5 w-3.5 text-muted-foreground" />
            <h2 className="text-xs sm:text-sm font-semibold">Player Props</h2>
            <span className="text-[10px] tabular-nums text-muted-foreground">{filteredProps.length} props</span>
          </div>
        </div>
        {filteredProps.length > 0 ? (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-border text-[10px] uppercase tracking-wider text-muted-foreground">
                  <th className="text-left p-3 font-medium">Player</th>
                  <th className="text-left p-3 font-medium">Market</th>
                  <th className="text-left p-3 font-medium">Side</th>
                  <th className="text-right p-3 font-medium">Line</th>
                  <th className="text-right p-3 font-medium">Odds</th>
                  <th className="text-left p-3 font-medium">Bookmaker</th>
                </tr>
              </thead>
              <tbody>
                {filteredProps.map((p) => (
                  <tr key={p.id} className="border-b border-border/50 hover:bg-muted/30 transition-colors">
                    <td className="p-3"><span className="font-medium">{p.player}</span></td>
                    <td className="p-3 text-muted-foreground">{p.market}</td>
                    <td className="p-3"><span className={p.side?.toLowerCase() === 'over' ? 'text-primary font-medium' : 'text-negative font-medium'}>{p.side?.toUpperCase()}</span></td>
                    <td className="p-3 text-right tabular-nums">{Number(p.line || 0).toFixed(1)}</td>
                    <td className="p-3 text-right tabular-nums">{Number(p.odds || 0).toFixed(0)}</td>
                    <td className="p-3 text-xs text-muted-foreground">{p.bookmaker}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="p-8 text-center">
            <BarChart3 className="h-5 w-5 text-muted-foreground/30 mx-auto mb-2" />
            <p className="text-xs text-muted-foreground">No props available — data refreshes hourly when games are scheduled</p>
          </div>
        )}
      </div>
    </div>
  );
}
