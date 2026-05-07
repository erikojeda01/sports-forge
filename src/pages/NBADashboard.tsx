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
    'h2h': 'Moneyline', 'spreads': 'Spread', 'totals': 'Totals',
    'draw_no_bet': 'Draw No Bet', 'btts': 'Both Teams to Score', 'double_chance': 'Double Chance',
    'player_points': 'Points', 'player_rebounds': 'Rebounds', 'player_assists': 'Assists',
    'player_threes': 'Three Pointers', 'player_blocks': 'Blocks', 'player_steals': 'Steals',
    'player_turnovers': 'Turnovers', 'player_points_rebounds_assists': 'PRA',
    'player_points_rebounds': 'Pts+Reb', 'player_points_assists': 'Pts+Ast',
    'player_rebounds_assists': 'Reb+Ast', 'player_double_double': 'Double-Double',
    'player_triple_double': 'Triple-Double',
    'batter_hits': 'Hits', 'batter_home_runs': 'Home Runs', 'batter_rbis': 'RBIs',
    'batter_runs_scored': 'Runs', 'batter_stolen_bases': 'Stolen Bases',
    'batter_total_bases': 'Total Bases', 'batter_walks': 'Walks',
    'batter_strikeouts': 'Batter Ks', 'pitcher_strikeouts': 'Strikeouts',
    'pitcher_hits_allowed': 'Hits Allowed', 'pitcher_earned_runs': 'Earned Runs',
    'pitcher_outs': 'Outs', 'pitcher_walks': 'Walks Allowed',
    'player_shots_on_goal': 'Shots on Goal', 'player_goals': 'Goals',
    'player_power_play_points': 'PP Points',
    'player_pass_tds': 'Pass TDs', 'player_pass_yds': 'Pass Yards',
    'player_rush_yds': 'Rush Yards', 'player_reception_yds': 'Rec Yards',
    'player_receptions': 'Receptions', 'player_anytime_td': 'Anytime TD',
  };
  return map[m?.toLowerCase()] ?? m?.replace(/_/g, ' ').replace(/\b\w/g, c => c.toUpperCase()).replace(/^Player /, '').replace(/^Batter /, '').replace(/^Pitcher /, '') ?? '—';
}

/* ─── MAIN PAGE ─── */

export default function NBADashboard() {
  const [expandedRow, setExpandedRow] = useState<string | null>(null);
  const [propFilter, setPropFilter] = useState('All');
  const [searchQuery, setSearchQuery] = useState('');
  const [showWatchlist, setShowWatchlist] = useState(false);
  const [watchedPlayers, setWatchedPlayers] = useState<string[]>([]);
  const [activeDrawer, setActiveDrawer] = useState<{ player: string; propType: string; data?: any } | null>(null);
  const [whyData, setWhyData] = useState<WhyBetData | null>(null);
  const [selectedProps, setSelectedProps] = useState<Set<string>>(new Set());

  const { user } = useAuth();
  const { addBet } = useTrackedBets();
  const { alerts, processGames, clearAlerts, lastRefresh, gameCount, officialPlaysToday, aPlays, bPlays } = useEdgeAlerts();

  // Real data from Supabase
  const { data: allAlerts = [], isLoading: alertsLoading, dataUpdatedAt: alertsUpdatedAt } = useAlerts();
  const { data: allPlayerProps = [], isLoading: propsLoading, dataUpdatedAt: propsUpdatedAt } = usePlayerProps();

  // "Last updated" display
  const lastUpdated = Math.max(alertsUpdatedAt || 0, propsUpdatedAt || 0);
  const minutesAgo = lastUpdated ? Math.round((Date.now() - lastUpdated) / 60000) : null;

  // Filter for NBA data (sport_key contains 'basketball' or 'nba')
  const nbaAlerts = useMemo(
    () => allAlerts.filter(a => {
      const k = a.sport_key?.toLowerCase() ?? '';
      // `basketball` alone matches basketball_ncaab too — exclude college.
      return (k.includes('nba') || k.includes('basketball')) && !k.includes('ncaab') && !k.includes('college');
    }),
    [allAlerts]
  );

  const nbaProps = useMemo(
    () => allPlayerProps.filter(p => {
      const k = p.sport_key?.toLowerCase() ?? '';
      return (k.includes('nba') || k.includes('basketball')) && !k.includes('ncaab') && !k.includes('college');
    }),
    [allPlayerProps]
  );

  const bestEdges = useMemo(
    () => nbaAlerts
      .filter(a => a.edge_pct && a.edge_pct > 0)
      .sort((a, b) => Number(b.edge_pct || 0) * confToNum(b.confidence) - Number(a.edge_pct || 0) * confToNum(a.confidence))
      .filter((a, _i, arr) => arr.findIndex(x => x.home_team === a.home_team && x.away_team === a.away_team && x.market === a.market) === _i)
      .slice(0, 6),
    [nbaAlerts]
  );

  const filteredProps = useMemo(
    () => nbaProps
      .filter(p => !searchQuery || p.player?.toLowerCase().includes(searchQuery.toLowerCase()) || p.home_team?.toLowerCase().includes(searchQuery.toLowerCase()) || p.away_team?.toLowerCase().includes(searchQuery.toLowerCase()))
      .reduce((acc: any[], p: any) => {
        // Dedup: keep best-odds row per player+market
        const key = `${p.player}|${p.market}`;
        const existing = acc.find(x => `${x.player}|${x.market}` === key);
        if (!existing) acc.push(p);
        else if (Number(p.odds || 0) > Number(existing.odds || 0)) {
          const idx = acc.indexOf(existing);
          acc[idx] = p;
        }
        return acc;
      }, [])
      .slice(0, 50), // Limit to 50 for performance
    [nbaProps, searchQuery]
  );

  const toggleWatch = (propId: string) => {
    setWatchedPlayers(prev =>
      prev.includes(propId) ? prev.filter(id => id !== propId) : [...prev, propId]
    );
  };

  
  const togglePropSelection = (propId: string) => {
    setSelectedProps(prev => {
      const next = new Set(prev);
      if (next.has(propId)) next.delete(propId);
      else next.add(propId);
      return next;
    });
  };

  const toggleSelectAll = () => {
    if (selectedProps.size === filteredProps.length) {
      setSelectedProps(new Set());
    } else {
      setSelectedProps(new Set(filteredProps.map((p: any) => p.id)));
    }
  };

  const handleBulkAddToTracker = async () => {
    if (!user) { toast.error('Sign in to track bets'); return; }
    if (selectedProps.size === 0) { toast.error('Select props first'); return; }
    let added = 0;
    for (const propId of selectedProps) {
      const prop = filteredProps.find((p: any) => p.id === propId);
      if (prop) {
        await handleAddBetFromProp(prop);
        added++;
      }
    }
    toast.success(`${added} prop${added !== 1 ? 's' : ''} added to tracker`);
    setSelectedProps(new Set());
  };

  const openWhyForEdge = (a: any) => {
    const edge = Number(a.edge_pct || 0);
    const conf = confToNum(a.confidence);
    const rec: 'strong' | 'lean' | 'pass' = edge >= 5 ? 'strong' : edge >= 3 ? 'lean' : 'pass';
    const risk: 'low' | 'medium' | 'high' = edge >= 5 ? 'low' : edge >= 3 ? 'medium' : 'high';
    setWhyData({
      player: a.team ?? 'TBD',
      team: a.team ?? '',
      prop: formatMarketName(a.market),
      side: 'over',
      line: Number(a.moneyline ?? 0),
      book: a.best_book ?? '—',
      odds: Number(a.moneyline ?? 0),
      modelProjection: Number(a.model_pct ?? 0),
      edge,
      confidence: conf,
      risk,
      recommendation: rec,
      simHitRate: Math.round(Number(a.model_pct ?? 50)),
      reasonsFor: [a.recommendation ?? 'Edge detected by model'],
      reasonsAgainst: ['Line may move before game time'],
      uncertaintyFlags: a.systems && a.systems.length < 2 ? ['Only 1 system flagged this'] : [],
    });
  };

  const openWhyForProp = (p: any) => {
    const odds = Number(p.odds || 0);
    const sideLabel = (p.side ?? '').toString();
    const market = formatMarketName(p.market);
    const line = Number(p.line || 0);
    const summary = `Based on line shopping across books, ${p.player} ${sideLabel.toUpperCase()} ${line} ${market} at ${odds > 0 ? '+' : ''}${odds} on ${p.bookmaker} offers the best available line.`;
    setWhyData({
      player: p.player ?? 'Player',
      team: p.home_team ?? '',
      prop: market,
      side: (sideLabel.toLowerCase() === 'under' ? 'under' : 'over'),
      line,
      book: p.bookmaker ?? '—',
      odds,
      modelProjection: line,
      edge: 0,
      confidence: 50,
      risk: 'medium',
      recommendation: 'lean',
      reasonsFor: [summary],
      reasonsAgainst: ['Line may move before game time'],
      uncertaintyFlags: [],
    });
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
            <h1 className="text-lg sm:text-xl font-bold tracking-tight">NBA Dashboard</h1>
            <SeasonBadge sport="nba" />
          </div>
          <p className="text-[10px] sm:text-[11px] text-muted-foreground mt-1 tabular-nums">
            {nbaProps.length} props · {bestEdges.length} edges · {watchedPlayers.length} watched
            {minutesAgo !== null && (
              <span className="ml-2 text-primary/60">
                <Clock className="h-2.5 w-2.5 inline mr-0.5" />
                {minutesAgo < 1 ? 'Just now' : `${minutesAgo}m ago`}
              </span>
            )}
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
        alertCount={nbaAlerts.length}
        officialPlays={officialPlaysToday}
        aPlays={aPlays}
        bPlays={bPlays}
      />
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-3 sm:gap-4">
        <div className="space-y-2 sm:space-y-3 md:space-y-4">
          <DbAlertsPanel sportKey="basketball_nba" />
          <EdgeAlertsPanel alerts={alerts} onClear={clearAlerts} />
        </div>
        <LiveOddsPanel onGamesLoaded={processGames} sportKey="basketball_nba" />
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
      <div className="bg-card border border-border rounded-lg overflow-hidden">
        <div className="flex items-center gap-2 p-3 sm:p-4 border-b border-border overflow-x-auto">
          <Zap className="h-3.5 sm:h-4 w-3.5 sm:w-4 text-primary shrink-0" />
          <h2 className="text-xs sm:text-sm font-semibold whitespace-nowrap">Today's NBA Edges</h2>
          <span className="text-[9px] sm:text-[10px] text-muted-foreground tabular-nums bg-muted px-1.5 py-0.5 rounded whitespace-nowrap">{bestEdges.length}</span>
          <HelpTip term="edge" />
        </div>
        {bestEdges.length === 0 ? (
          <div className="p-8 text-center">
            <Target className="h-5 w-5 text-muted-foreground/30 mx-auto mb-2" />
            <p className="text-xs text-muted-foreground">No edges detected — click "Get Odds" to fetch live lines</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-[12px] sm:text-[13px]">
              <thead>
                <tr className="border-b border-border text-[9px] sm:text-[10px] text-muted-foreground uppercase tracking-wider whitespace-nowrap">
                  <th className="text-left p-2 sm:p-2.5 font-medium"><span className="flex items-center gap-1">Signal <HelpTip term="signal" /></span></th>
                  <th className="text-left p-2 sm:p-2.5 font-medium">Sport</th>
                  <th className="text-left p-2 sm:p-2.5 font-medium">Pick</th>
                  <th className="text-left p-2 sm:p-2.5 font-medium">Prop</th>
                  <th className="text-center p-2 sm:p-2.5 font-medium">Side</th>
                  <th className="text-center p-2 sm:p-2.5 font-medium border-l border-border/40">Line</th>
                  <th className="text-center p-2 sm:p-2.5 font-medium"><span className="flex items-center justify-center gap-1">Model <HelpTip term="projection" /></span></th>
                  <th className="text-center p-2 sm:p-2.5 font-medium"><span className="flex items-center justify-center gap-1">Edge <HelpTip term="edge" /></span></th>
                  <th className="text-center p-2 sm:p-2.5 font-medium border-l border-border/40"><span className="flex items-center justify-center gap-1">Conf <HelpTip term="confidence" /></span></th>
                  <th className="text-center p-2 sm:p-2.5 font-medium"><span className="flex items-center justify-center gap-1">Risk <HelpTip term="risk" /></span></th>
                  <th className="text-left p-2 sm:p-2.5 font-medium border-l border-border/40">Book</th>
                  <th className="text-left p-2 sm:p-2.5 font-medium">Reason</th>
                  <th className="text-center p-2 sm:p-2.5 font-medium">Why</th>
                </tr>
              </thead>
              <tbody>
                {bestEdges.map((a) => {
                  const edge = Number(a.edge_pct || 0);
                  const conf = confToNum(a.confidence);
                  const rec: 'strong' | 'lean' | 'pass' = edge >= 5 ? 'strong' : edge >= 3 ? 'lean' : 'pass';
                  const risk: 'low' | 'medium' | 'high' = edge >= 5 ? 'low' : edge >= 3 ? 'medium' : 'high';
                  const opponent = a.team === a.home_team ? a.away_team : a.home_team;
                  const isH2H = a.market === 'h2h';
                  const sideLabel = isH2H ? a.team : (a.side ?? '').toUpperCase();
                  const sideClass = isH2H
                    ? 'text-foreground'
                    : (String(a.side).toLowerCase() === 'over' ? 'text-positive' : 'text-negative');
                  const reason = (a.recommendation ?? '').split('—')[0].trim() || 'Edge detected';
                  return (
                    <tr key={a.id ?? a.alert_key} className="border-b border-border/40 hover:bg-muted/30 transition-colors whitespace-nowrap">
                      <td className="p-2 sm:p-2.5"><StatusBadge type={rec} /></td>
                      <td className="p-2 sm:p-2.5"><span className="text-[9px] sm:text-[10px] font-semibold uppercase text-muted-foreground">NBA</span></td>
                      <td className="p-2 sm:p-2.5">
                        <div>
                          <span className="font-semibold text-[12px] sm:text-[13px]">{a.team}</span>
                          <p className="text-[9px] sm:text-[10px] text-muted-foreground">{a.away_team} @ {a.home_team}</p>
                        </div>
                      </td>
                      <td className="p-2 sm:p-2.5 text-muted-foreground">{formatMarketName(a.market)}</td>
                      <td className="p-2 sm:p-2.5 text-center">
                        <span className={`text-[11px] sm:text-xs font-bold ${sideClass}`}>{sideLabel}</span>
                      </td>
                      <td className="p-2 sm:p-2.5 text-center tabular-nums border-l border-border/40">
                        {a.moneyline ? `${Number(a.moneyline) > 0 ? '+' : ''}${a.moneyline}` : '—'}
                      </td>
                      <td className="p-2 sm:p-2.5 text-center tabular-nums font-bold">{Number(a.model_pct || 0).toFixed(1)}</td>
                      <td className="p-2 sm:p-2.5 text-center">
                        <span className={`tabular-nums text-xs sm:text-sm font-black ${edge >= 7 ? 'text-positive' : edge >= 4 ? 'text-caution' : 'text-muted-foreground'}`}>
                          +{edge.toFixed(1)}%
                        </span>
                      </td>
                      <td className="p-2 sm:p-2.5 text-center border-l border-border/40">
                        <div className="flex items-center justify-center gap-1">
                          <div className="h-1 w-6 sm:w-8 rounded-full bg-muted overflow-hidden">
                            <div
                              className={`h-full rounded-full ${conf >= 75 ? 'bg-positive' : conf >= 60 ? 'bg-caution' : 'bg-muted-foreground'}`}
                              style={{ width: `${conf}%` }}
                            />
                          </div>
                          <span className={`tabular-nums text-[10px] sm:text-xs font-bold ${conf >= 75 ? 'text-positive' : conf >= 60 ? 'text-foreground' : 'text-muted-foreground'}`}>
                            {Math.round(conf)}
                          </span>
                        </div>
                      </td>
                      <td className="p-2 sm:p-2.5 text-center"><StatusBadge type={risk} className="text-[8px] sm:text-[9px]" /></td>
                      <td className="p-2 sm:p-2.5 text-[11px] sm:text-xs border-l border-border/40"><span className="text-primary font-medium">{a.best_book ?? '—'}</span></td>
                      <td className="p-2 sm:p-2.5 text-[10px] sm:text-[11px] text-muted-foreground max-w-xs sm:max-w-[160px] truncate">{reason}</td>
                      <td className="p-2 sm:p-2.5">
                        <WhyButton onClick={() => openWhyForEdge(a)} quickReason={reason} />
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* ─── Player Props Table ─── */}
      <div className="bg-card border border-border rounded-lg overflow-hidden">
        <div className="flex items-center justify-between p-3 sm:p-4 border-b border-border">
          <div className="flex items-center gap-2">
            <BarChart3 className="h-3.5 sm:h-4 w-3.5 sm:w-4 text-muted-foreground shrink-0" />
            <h2 className="text-xs sm:text-sm font-semibold whitespace-nowrap">Player Props</h2>
            <span className="text-[9px] sm:text-[10px] text-muted-foreground tabular-nums bg-muted px-1.5 py-0.5 rounded whitespace-nowrap">{filteredProps.length}</span>
          </div>
          {selectedProps.size > 0 && (
            <button
              onClick={handleBulkAddToTracker}
              className="flex items-center gap-1.5 px-3 py-1.5 text-[10px] sm:text-xs font-bold rounded-lg bg-primary text-primary-foreground hover:bg-primary/90 transition-colors"
            >
              <Plus className="h-3 w-3" />
              Add {selectedProps.size} to Tracker
            </button>
          )}
        </div>
        {filteredProps.length === 0 ? (
          <div className="p-8 text-center">
            <BarChart3 className="h-5 w-5 text-muted-foreground/30 mx-auto mb-2" />
            <p className="text-xs text-muted-foreground">No props available — data refreshes hourly when games are scheduled</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-[12px] sm:text-[13px]">
              <thead>
                <tr className="border-b border-border text-[9px] sm:text-[10px] text-muted-foreground uppercase tracking-wider whitespace-nowrap">
                  <th className="text-center p-2 sm:p-2.5 font-medium w-8">
                    <input
                      type="checkbox"
                      checked={selectedProps.size === filteredProps.length && filteredProps.length > 0}
                      onChange={toggleSelectAll}
                      className="h-3.5 w-3.5 rounded border-border accent-primary cursor-pointer"
                    />
                  </th>
                  <th className="text-left p-2 sm:p-2.5 font-medium">Value</th>
                  <th className="text-left p-2 sm:p-2.5 font-medium">Sport</th>
                  <th className="text-left p-2 sm:p-2.5 font-medium">Player</th>
                  <th className="text-left p-2 sm:p-2.5 font-medium">Prop</th>
                  <th className="text-center p-2 sm:p-2.5 font-medium">Side</th>
                  <th className="text-center p-2 sm:p-2.5 font-medium border-l border-border/40">Line</th>
                  <th className="text-center p-2 sm:p-2.5 font-medium">Odds</th>
                  <th className="text-left p-2 sm:p-2.5 font-medium border-l border-border/40">Book</th>
                  <th className="text-center p-2 sm:p-2.5 font-medium">Why</th>
                </tr>
              </thead>
              <tbody>
                {filteredProps.map((p) => {
                  const odds = Number(p.odds || 0);
                  const isOver = (p.side ?? '').toLowerCase() === 'over';
                  // Value tier from odds: plus money = Value, mild juice = Fair, heavy juice = Pricey
                  const tier: 'value' | 'fair' | 'pricey' = odds > 0 ? 'value' : odds >= -130 ? 'fair' : 'pricey';
                  const tierStyles: Record<string, string> = {
                    value: 'bg-positive/10 text-positive border-positive/20',
                    fair: 'bg-caution/10 text-caution border-caution/20',
                    pricey: 'bg-muted text-muted-foreground border-border',
                  };
                  const tierLabel = tier === 'value' ? 'Value' : tier === 'fair' ? 'Fair' : 'Pricey';
                  const matchup = p.away_team && p.home_team ? `${p.away_team} @ ${p.home_team}` : '';
                  return (
                    <tr key={p.id} className={`border-b border-border/40 hover:bg-muted/30 transition-colors whitespace-nowrap ${selectedProps.has(p.id) ? 'bg-primary/5 border-l-2 border-l-primary' : ''}`}>
                      <td className="p-2 sm:p-2.5 text-center">
                        <input
                          type="checkbox"
                          checked={selectedProps.has(p.id)}
                          onChange={() => togglePropSelection(p.id)}
                          className="h-3.5 w-3.5 rounded border-border accent-primary cursor-pointer"
                        />
                      </td>
                      <td className="p-2 sm:p-2.5">
                        <span className={`inline-flex items-center px-2 py-0.5 text-xs font-medium rounded border ${tierStyles[tier]}`}>{tierLabel}</span>
                      </td>
                      <td className="p-2 sm:p-2.5"><span className="text-[9px] sm:text-[10px] font-semibold uppercase text-muted-foreground">NBA</span></td>
                      <td className="p-2 sm:p-2.5">
                        <div>
                          <span className="font-semibold text-[12px] sm:text-[13px]">{p.player}</span>
                          {matchup && <p className="text-[9px] sm:text-[10px] text-muted-foreground">{matchup}</p>}
                        </div>
                      </td>
                      <td className="p-2 sm:p-2.5 text-muted-foreground">{formatMarketName(p.market)}</td>
                      <td className="p-2 sm:p-2.5 text-center">
                        <span className={`text-[11px] sm:text-xs font-bold ${isOver ? 'text-positive' : 'text-negative'}`}>{(p.side ?? '').toString().toUpperCase()}</span>
                      </td>
                      <td className="p-2 sm:p-2.5 text-center tabular-nums border-l border-border/40 font-bold">{Number(p.line || 0).toFixed(1)}</td>
                      <td className="p-2 sm:p-2.5 text-center tabular-nums">{odds > 0 ? '+' : ''}{odds}</td>
                      <td className="p-2 sm:p-2.5 text-[11px] sm:text-xs border-l border-border/40"><span className="text-primary font-medium">{p.bookmaker ?? '—'}</span></td>
                      <td className="p-2 sm:p-2.5">
                        <WhyButton onClick={() => openWhyForProp(p)} quickReason={`Best ${(p.side ?? '').toUpperCase()} line at ${p.bookmaker}`} />
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
