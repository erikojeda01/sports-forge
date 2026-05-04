import { useState, Fragment } from 'react';
import { LiveOddsPanel } from '@/components/nba/LiveOddsPanel';
import { DbAlertsPanel } from '@/components/nba/DbAlertsPanel';
import { EdgeAlertsPanel } from '@/components/nba/EdgeAlertsPanel';
import { useEdgeAlerts } from '@/hooks/use-edge-alerts';
import { AutomationOverview, SystemStatus } from '@/components/nba/AutomationOverview';
import { SeasonBadge } from '@/components/SeasonBadge';
import {
  Cloud, Wind, Thermometer, ChevronDown, ChevronRight, Search, ArrowUp, ArrowDown,
  Minus, TrendingUp, TrendingDown, BarChart3, Zap, Eye, Plus, ExternalLink, Star,
} from 'lucide-react';
import { StatusBadge, ConfidenceBar, EdgeDisplay } from '@/components/StatusBadge';
import { HelpTip } from '@/components/HelpTip';
import { PlayerDetailPanel } from '@/components/mlb/PlayerDetailPanel';
import { PitcherDetailPanel } from '@/components/mlb/PitcherDetailPanel';
import { BullpenPanel } from '@/components/mlb/BullpenPanel';
import { LineupPanel } from '@/components/mlb/LineupPanel';
import { PropDetailDrawer } from '@/components/mlb/PropDetailDrawer';
import { WhyThisBet, WhyButton, type WhyBetData } from '@/components/WhyThisBet';
import { todaysGames, mlbPitcherMatchups, mlbBatterProps, topProps, lineDiscrepancies } from '@/lib/mock-data';
import { useTrackedBets } from '@/hooks/use-tracked-bets';
import { useAuth } from '@/hooks/use-auth';
import { toast } from 'sonner';

const mlbGames = todaysGames.filter(g => g.sport === 'mlb');
const mlbProps = topProps.filter(p => p.sport === 'mlb');
const mlbLines = lineDiscrepancies.filter(l => l.sport === 'mlb');

const parkFactors: Record<string, { pf: number; wind: string; temp: number; note: string }> = {
  'Fenway Park': { pf: 1.08, wind: '12mph Out RF', temp: 68, note: 'Hitter+' },
  'Oracle Park': { pf: 0.91, wind: '8mph In CF', temp: 61, note: 'Pitcher+' },
  'Globe Life Field': { pf: 1.02, wind: 'Dome', temp: 72, note: 'Neutral' },
  'Citi Field': { pf: 0.96, wind: '6mph Calm', temp: 65, note: 'Slight P+' },
  'American Family Field': { pf: 1.04, wind: 'Dome', temp: 70, note: 'Slight H+' },
};

const batterFilter = ['All', 'Total Bases', 'Hits', 'H+R+RBI', 'Runs', 'RBI', 'HR', 'SB'] as const;

// Watchlist data
const watchlistData = [
  { id: 'w1', player: 'Gerrit Cole', propType: 'Strikeouts', targetLine: 7.5, currentLine: 6.5, currentBook: 'FanDuel', movement: 'down' as const, notes: 2 },
  { id: 'w2', player: 'Mookie Betts', propType: 'Total Bases', targetLine: 2.5, currentLine: 1.5, currentBook: 'DraftKings', movement: 'stable' as const, notes: 1 },
  { id: 'w3', player: 'Yordan Alvarez', propType: 'H+R+RBI', targetLine: 2.5, currentLine: 2.5, currentBook: 'BetMGM', movement: 'up' as const, notes: 0 },
];

// Additional line discrepancies to fill out the section
const extendedLines = [
  ...mlbLines,
  { id: 'ld4', sport: 'mlb' as const, game: 'HOU @ TEX', player: 'Yordan Alvarez', market: 'Total Bases O/U', bestOver: { line: 1.5, book: 'BetMGM' as const }, bestUnder: { line: 2.5, book: 'ESPN BET' as const }, consensus: 1.5, diffFromConsensus: 0.5, movement: 'up' as const },
  { id: 'ld5', sport: 'mlb' as const, game: 'ATL @ NYM', player: 'Chris Sale', market: 'Strikeouts O/U', bestOver: { line: 7.5, book: 'DraftKings' as const }, bestUnder: { line: 8.5, book: 'Caesars' as const }, consensus: 7.5, diffFromConsensus: 0.5, movement: 'stable' as const },
  { id: 'ld6', sport: 'mlb' as const, game: 'CHC @ MIL', player: 'Shota Imanaga', market: 'Strikeouts O/U', bestOver: { line: 6.5, book: 'FanDuel' as const }, bestUnder: { line: 7.5, book: 'BetMGM' as const }, consensus: 6.5, diffFromConsensus: 0.5, movement: 'up' as const },
  { id: 'ld7', sport: 'mlb' as const, game: 'NYY @ BOS', player: 'Juan Soto', market: 'Hits O/U', bestOver: { line: 1.5, book: 'Fanatics' as const }, bestUnder: { line: 1.5, book: 'FanDuel' as const }, consensus: 1.5, diffFromConsensus: 0, movement: 'down' as const },
];

// Enhanced simulation data per prop
const simSnapshotData = [
  { player: 'Shohei Ohtani', prop: 'Total Bases', side: 'OVER', line: 1.5, overPct: 67.4, underPct: 32.6, mean: 2.31, ev: 7.3, rec: 'strong' as const, conf: 82 },
  { player: 'Aaron Judge', prop: 'Total Bases', side: 'OVER', line: 1.5, overPct: 64.7, underPct: 35.3, mean: 2.14, ev: 6.6, rec: 'strong' as const, conf: 78 },
  { player: 'Chris Sale', prop: 'Strikeouts', side: 'OVER', line: 7.5, overPct: 62.1, underPct: 37.9, mean: 8.1, ev: 5.8, rec: 'strong' as const, conf: 79 },
  { player: 'Framber Valdez', prop: 'Strikeouts', side: 'OVER', line: 5.5, overPct: 62.8, underPct: 37.2, mean: 6.28, ev: 5.7, rec: 'strong' as const, conf: 74 },
  { player: 'Shota Imanaga', prop: 'Strikeouts', side: 'OVER', line: 6.5, overPct: 59.2, underPct: 40.8, mean: 7.2, ev: 5.5, rec: 'strong' as const, conf: 72 },
  { player: 'Mookie Betts', prop: 'Hits', side: 'OVER', line: 1.5, overPct: 58.4, underPct: 41.6, mean: 1.78, ev: 5.1, rec: 'lean' as const, conf: 71 },
  { player: 'Ronald Acuña Jr.', prop: 'H+R+RBI', side: 'OVER', line: 2.5, overPct: 57.1, underPct: 42.9, mean: 3.06, ev: 4.6, rec: 'lean' as const, conf: 68 },
  { player: 'Gerrit Cole', prop: 'Outs Recorded', side: 'OVER', line: 17.5, overPct: 56.8, underPct: 43.2, mean: 18.6, ev: 3.8, rec: 'lean' as const, conf: 66 },
];

export default function MLBDashboard() {
  const [expandedPitcher, setExpandedPitcher] = useState<string | null>(null);
  const [expandedBatter, setExpandedBatter] = useState<string | null>(null);
  const [activeBatterFilter, setActiveBatterFilter] = useState<string>('All');
  const [searchQuery, setSearchQuery] = useState('');
  const [activeDrawer, setActiveDrawer] = useState<{ player: string; propType: string; data?: any } | null>(null);
  const [activeTab, setActiveTab] = useState<'boards' | 'lineups' | 'bullpen'>('boards');
  const [whyData, setWhyData] = useState<WhyBetData | null>(null);
  const { alerts, processGames, clearAlerts, lastRefresh, gameCount, officialPlaysToday, aPlays, bPlays } = useEdgeAlerts();
  const { addBet } = useTrackedBets();
  const { user } = useAuth();
  const [watchlist, setWatchlist] = useState<string[]>(watchlistData.map(w => w.id));

  // Data now flows from Supabase odds_snapshots (populated by pull-odds edge function)

  const handleAddBetFromDrawer = async (detail: any) => {
    if (!user) {
      toast.error('Sign in to place bets');
      return;
    }
    const result = await addBet({
      game: detail.game || `${detail.team}`,
      team: detail.team,
      odds: detail.odds ?? -110,
      implied_pct: detail.impliedProb ?? 50,
      model_pct: detail.fairProb ?? 55,
      edge_pct: detail.edge,
      tier: detail.confidence >= 75 ? 'A' : detail.confidence >= 60 ? 'B' : 'C',
      side: detail.side,
      sportsbook: detail.books?.[0]?.name || 'FanDuel',
      market: detail.propType,
      player_name: detail.player,
      line: detail.line,
    });
    if (result) {
      toast.success(`Bet added: ${detail.player} ${detail.propType} ${detail.side} ${detail.line}`);
    } else {
      toast.error('Failed to add bet');
    }
  };

  const handleWatchFromDrawer = (detail: any) => {
    toast.success(`${detail.player} added to watchlist`);
  };

  const handleAddBetFromWatchlist = (w: typeof watchlistData[0]) => {
    if (!user) {
      toast.error('Sign in to place bets');
      return;
    }
    addBet({
      game: w.player,
      team: '',
      odds: -110,
      implied_pct: 50,
      model_pct: 55,
      edge_pct: 5,
      tier: 'B',
      side: 'over',
      market: w.propType,
      player_name: w.player,
      line: w.currentLine,
      sportsbook: w.currentBook,
    }).then(result => {
      if (result) toast.success(`Bet added: ${w.player} ${w.propType}`);
      else toast.error('Failed to add bet');
    });
  };

  const openWhyFromProp = (p: typeof mlbProps[0]) => {
    setWhyData({
      player: p.player, team: p.team, prop: p.propType, side: p.side, line: p.line,
      book: p.sportsbook, odds: p.odds, modelProjection: p.modelProjection, edge: p.edge,
      confidence: p.confidence, risk: p.riskTier, recommendation: p.recommendation,
      simHitRate: simSnapshotData.find(s => s.player === p.player)?.overPct,
      reasonsFor: [p.rationale],
      reasonsAgainst: ['Line may move', 'Sample size uncertainty'],
      uncertaintyFlags: ['Game conditions could shift'],
    });
  };

  const openWhyFromBatter = (bp: typeof mlbBatterProps[0]) => {
    const rec = bp.confidence >= 75 ? 'strong' as const : bp.confidence >= 60 ? 'lean' as const : 'pass' as const;
    setWhyData({
      player: bp.player, team: bp.team, prop: bp.propType, side: 'over', line: bp.line,
      book: bp.sportsbook, modelProjection: bp.modelProjection, edge: bp.edge,
      confidence: bp.confidence, risk: bp.confidence >= 70 ? 'low' : 'medium', recommendation: rec,
      reasonsFor: bp.notes ? [bp.notes] : ['Favorable matchup context'],
      reasonsAgainst: ['Variance in small-sample props'],
    });
  };

  const filteredBatters = mlbBatterProps
    .filter(bp => activeBatterFilter === 'All' || bp.propType === activeBatterFilter)
    .filter(bp => !searchQuery || bp.player.toLowerCase().includes(searchQuery.toLowerCase()) || bp.team.toLowerCase().includes(searchQuery.toLowerCase()));

  const sortedEdges = [...mlbProps].sort((a, b) => b.edge - a.edge);

  return (
    <div className="space-y-2 sm:space-y-3 md:space-y-4 max-w-[1600px]">
      {/* Drawer */}
      {activeDrawer && (
        <PropDetailDrawer
          player={activeDrawer.player}
          propType={activeDrawer.propType}
          data={activeDrawer.data}
          onClose={() => setActiveDrawer(null)}
          onAddBet={handleAddBetFromDrawer}
          onWatch={handleWatchFromDrawer}
        />
      )}
      {whyData && <WhyThisBet data={whyData} onClose={() => setWhyData(null)} />}

      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-3 sm:gap-0">
        <div>
          <div className="flex items-center gap-3">
            <h1 className="text-lg sm:text-xl font-bold tracking-tight">MLB Research Terminal</h1>
            <SeasonBadge sport="mlb" />
          </div>
          <p className="text-[10px] sm:text-[11px] text-muted-foreground mt-1 tabular-nums">
            {mlbGames.length} games · {mlbBatterProps.length + mlbPitcherMatchups.length * 3} props tracked · {sortedEdges.length} edges identified · {watchlistData.length} watched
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
        </div>
      </div>

      {/* ─── LIVE SYSTEM: Automation + Alerts + Odds ─── */}
      <AutomationOverview
        lastRefresh={lastRefresh}
        gameCount={gameCount}
        alertCount={alerts.length}
        officialPlays={officialPlaysToday}
        aPlays={aPlays}
        bPlays={bPlays}
      />
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-3 sm:gap-4">
        <div className="space-y-2 sm:space-y-3 md:space-y-4">
          <DbAlertsPanel sportKey="baseball_mlb" />
          <EdgeAlertsPanel alerts={alerts} onClear={clearAlerts} />
        </div>
        <LiveOddsPanel
          onGamesLoaded={processGames}
          sportKey="baseball_mlb"
          sportLabel="MLB"
        />
      </div>

      <section className="bg-card border border-border rounded-lg">
        <div className="flex items-center gap-2 px-4 py-3 border-b border-border">
          <Zap className="h-4 w-4 text-caution" />
          <h2 className="text-xs sm:text-sm font-semibold">Best MLB Edges Today</h2>
          <span className="text-[10px] text-muted-foreground tabular-nums bg-muted px-1 py-0.5 sm:px-1.5 rounded">{sortedEdges.length}</span>
          <span className="text-[10px] text-muted-foreground">Ranked by edge × confidence</span>
          <HelpTip term="edge" className="ml-auto" />
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-[11px] sm:text-[13px]">
            <thead>
                  <tr className="border-b border-border text-[9px] sm:text-[10px] text-muted-foreground uppercase tracking-wider">
                <th className="text-left p-1.5 sm:p-2.5 pl-4 font-medium"><span className="flex items-center gap-1">Signal <HelpTip term="signal" /></span></th>
                <th className="text-left p-1.5 sm:p-2.5 font-medium">Player</th>
                <th className="text-left p-1.5 sm:p-2.5 font-medium">Prop</th>
                <th className="text-center p-1.5 sm:p-2.5 font-medium">Side</th>
                <th className="text-center p-1.5 sm:p-2.5 font-medium border-l border-border/40">Line</th>
                <th className="text-center p-1.5 sm:p-2.5 font-medium"><span className="flex items-center justify-center gap-1">Model <HelpTip term="projection" /></span></th>
                <th className="text-center p-1.5 sm:p-2.5 font-medium"><span className="flex items-center justify-center gap-1">Edge <HelpTip term="edge" /></span></th>
                <th className="text-center p-1.5 sm:p-2.5 font-medium border-l border-border/40"><span className="flex items-center justify-center gap-1">Conf <HelpTip term="confidence" /></span></th>
                <th className="text-center p-1.5 sm:p-2.5 font-medium"><span className="flex items-center justify-center gap-1">Risk <HelpTip term="risk" /></span></th>
                <th className="text-left p-1.5 sm:p-2.5 font-medium border-l border-border/40">Best Book</th>
                <th className="text-center p-1.5 sm:p-2.5 font-medium">Odds</th>
                <th className="text-center p-1.5 sm:p-2.5 font-medium"><span className="flex items-center justify-center gap-1">Sim O% <HelpTip term="simulation" /></span></th>
                <th className="text-center p-1.5 sm:p-2.5 font-medium">Why</th>
                <th className="text-center p-1.5 sm:p-2.5 font-medium"></th>
              </tr>
            </thead>
            <tbody>
              {sortedEdges.map((p) => {
                const sim = simSnapshotData.find(s => s.player === p.player && s.prop === p.propType);
                return (
                  <tr key={p.id} className="border-b border-border/40 hover:bg-muted/30 transition-colors">
                    <td className="p-2.5 pl-4">
                      <StatusBadge type={p.recommendation} />
                    </td>
                    <td className="p-1.5 sm:p-2.5">
                      <div>
                        <span className="font-semibold">{p.player}</span>
                        <p className="text-[10px] text-muted-foreground">{p.game}</p>
                      </div>
                    </td>
                    <td className="p-2.5 text-muted-foreground">{p.propType}</td>
                    <td className="p-2.5 text-center">
                      <span className={`text-xs font-bold ${p.side === 'over' ? 'text-positive' : 'text-negative'}`}>{p.side.toUpperCase()}</span>
                    </td>
                    <td className="p-2.5 text-center tabular-nums border-l border-border/40">{p.line}</td>
                    <td className="p-2.5 text-center tabular-nums font-bold">{p.modelProjection.toFixed(1)}</td>
                    <td className="p-2.5 text-center">
                      <span className={`tabular-nums text-sm font-black ${p.edge >= 7 ? 'text-positive' : p.edge >= 4 ? 'text-caution' : 'text-muted-foreground'}`}>
                        +{p.edge.toFixed(1)}%
                      </span>
                    </td>
                    <td className="p-2.5 text-center border-l border-border/40">
                      <span className={`tabular-nums text-sm font-bold ${p.confidence >= 75 ? 'text-positive' : p.confidence >= 60 ? 'text-foreground' : 'text-muted-foreground'}`}>
                        {p.confidence}
                      </span>
                    </td>
                    <td className="p-2.5 text-center">
                      <StatusBadge type={p.riskTier} className="text-[9px]" />
                    </td>
                    <td className="p-2.5 text-xs border-l border-border/40">
                      <span className="font-medium text-primary">{p.sportsbook}</span>
                    </td>
                    <td className="p-2.5 text-center tabular-nums text-xs text-muted-foreground">{p.odds > 0 ? '+' : ''}{p.odds}</td>
                    <td className="p-2.5 text-center">
                      {sim && (
                        <div className="flex items-center gap-1">
                          <div className="w-10 sm:w-12 h-1.5 rounded-full bg-muted overflow-hidden flex">
                            <div className="bg-positive/60 h-full" style={{ width: `${sim.overPct}%` }} />
                          </div>
                          <span className="text-[10px] tabular-nums text-positive font-semibold">{sim.overPct.toFixed(0)}%</span>
                        </div>
                      )}
                    </td>
                    <td className="p-1.5 sm:p-2.5">
                      <WhyButton onClick={() => openWhyFromProp(p)} quickReason={p.rationale.split('.')[0]} />
                    </td>
                    <td className="p-2.5 text-center">
                      <button
                        onClick={() => setActiveDrawer({ player: p.player, propType: p.propType, data: p })}
                        className="p-1 rounded hover:bg-primary/10 transition-colors"
                        title="Full Analysis"
                      >
                        <ExternalLink className="h-3.5 w-3.5 text-primary" />
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </section>

      {/* ─── TODAY'S SLATE ─── */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-2 sm:gap-2 lg:gap-2">
        {mlbGames.map((g) => {
          const pf = g.venue ? parkFactors[g.venue] : null;
          return (
            <div key={g.id} className="bg-card border border-border rounded-lg p-2 sm:p-3 hover:border-primary/30 transition-colors group">
              <div className="flex items-center justify-between mb-1.5">
                <span className="text-[10px] text-muted-foreground tabular-nums">{g.time}</span>
                <span className="text-[10px] text-primary font-semibold tabular-nums">{g.propCount} props</span>
              </div>
              <p className="font-semibold text-[13px] leading-tight">{g.awayTeam} <span className="text-muted-foreground/60 font-normal">@</span> {g.homeTeam}</p>
              {g.probablePitchers && (
                <p className="text-[10px] sm:text-[11px] text-muted-foreground mt-1 truncate">
                  {g.probablePitchers.away} <span className="text-border mx-0.5">v</span> {g.probablePitchers.home}
                </p>
              )}
              <div className="flex items-center gap-2 mt-2 text-[10px] text-muted-foreground">
                {pf && (
                  <>
                    <span className={`font-semibold tabular-nums ${pf.pf > 1.03 ? 'text-positive' : pf.pf < 0.97 ? 'text-negative' : 'text-muted-foreground'}`}>
                      PF {pf.pf.toFixed(2)}
                    </span>
                    <span className="text-border">·</span>
                    <span>{pf.temp}°</span>
                    <span className="text-border">·</span>
                    <span className="truncate">{pf.wind}</span>
                  </>
                )}
              </div>
              {g.injuries && g.injuries.length > 0 && (
                <p className="text-[10px] text-negative mt-1.5 truncate">⚠ {g.injuries[0]}</p>
              )}
            </div>
          );
        })}
      </div>

      {/* ─── SUB NAV: Boards / Lineups / Bullpen ─── */}
      <div className="flex gap-1 border-b border-border pb-0.5">
        {(['boards', 'lineups', 'bullpen'] as const).map(tab => (
          <button
            key={tab}
            onClick={() => setActiveTab(tab)}
            className={`px-3 sm:px-4 py-2 text-xs font-medium rounded-t transition-colors ${
              activeTab === tab ? 'bg-card border border-b-0 border-border text-foreground' : 'text-muted-foreground hover:text-foreground'
            }`}
          >
            {tab === 'boards' ? 'Prop Boards' : tab === 'lineups' ? 'Lineups' : 'Bullpen & Park'}
          </button>
        ))}
      </div>

      {activeTab === 'boards' && (
        <>
          {/* ─── PITCHING MATCHUP BOARD ─── */}
          <section className="bg-card border border-border rounded-lg">
            <div className="flex items-center justify-between px-3 sm:px-4 py-3 border-b border-border flex-wrap gap-2">
              <div className="flex items-center gap-2">
                <BarChart3 className="h-4 w-4 text-primary" />
                <h2 className="text-xs sm:text-sm font-semibold">Pitching Matchup Board</h2>
                <span className="text-[10px] text-muted-foreground tabular-nums bg-muted px-1 py-0.5 sm:px-1.5 rounded">{mlbPitcherMatchups.length}</span>
              </div>
              <span className="text-[10px] text-muted-foreground">Click row → detail · Click ⇗ → full analysis</span>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-[11px] sm:text-[13px]">
                <thead>
                  <tr className="border-b border-border text-[9px] sm:text-[10px] text-muted-foreground uppercase tracking-wider">
                    <th className="w-5 p-1.5 sm:p-2.5"></th>
                    <th className="text-left p-1.5 sm:p-2.5 font-medium">Pitcher</th>
                    <th className="text-left p-1.5 sm:p-2.5 font-medium">Matchup</th>
                    <th className="text-center p-1.5 sm:p-2.5 font-medium">H</th>
                    <th className="text-center p-1.5 sm:p-2.5 font-medium">Opp K%</th>
                    <th className="p-2.5 font-medium text-center border-l border-border/40">K Line</th>
                    <th className="p-2.5 font-medium text-center">Model K</th>
                    <th className="p-2.5 font-medium text-center">K Edge</th>
                    <th className="p-2.5 font-medium text-center border-l border-border/40">Outs</th>
                    <th className="p-2.5 font-medium text-center">M.Outs</th>
                    <th className="p-2.5 font-medium text-center border-l border-border/40">ER</th>
                    <th className="p-2.5 font-medium text-center">M.ER</th>
                    <th className="p-2.5 font-medium text-center border-l border-border/40">Conf</th>
                    <th className="p-2.5 font-medium text-center">Signal</th>
                    <th className="text-center p-1.5 sm:p-2.5 font-medium"></th>
                  </tr>
                </thead>
                <tbody>
                  {mlbPitcherMatchups.map((pm) => {
                    const isExpanded = expandedPitcher === pm.id;
                    const kEdge = pm.modelK - pm.kLine;
                    const rec: 'strong' | 'lean' | 'pass' = pm.confidence >= 75 ? 'strong' : pm.confidence >= 60 ? 'lean' : 'pass';
                    return (
                      <Fragment key={pm.id}>
                        <tr
                          onClick={() => setExpandedPitcher(isExpanded ? null : pm.id)}
                          className={`border-b border-border/40 cursor-pointer transition-colors ${isExpanded ? 'bg-primary/5' : 'hover:bg-muted/30'}`}
                        >
                          <td className="p-2.5 text-center">
                            {isExpanded ? <ChevronDown className="h-3 w-3 text-primary" /> : <ChevronRight className="h-3 w-3 text-muted-foreground" />}
                          </td>
                          <td className="p-2.5 font-semibold whitespace-nowrap">{pm.pitcher}</td>
                          <td className="p-2.5 text-muted-foreground whitespace-nowrap">
                            <span className="text-foreground/80">{pm.team}</span>
                            <span className="mx-1 text-border">vs</span>
                            {pm.opponent}
                          </td>
                          <td className="p-2.5 text-center">
                            <span className={`text-[11px] font-bold px-1.5 py-0.5 rounded ${pm.hand === 'L' ? 'bg-caution/10 text-caution' : 'bg-muted text-muted-foreground'}`}>
                              {pm.hand}HP
                            </span>
                          </td>
                          <td className="p-2.5 text-center tabular-nums">
                            <span className={`font-semibold ${pm.oppKRate >= 25 ? 'text-positive' : pm.oppKRate >= 22 ? 'text-foreground' : 'text-caution'}`}>
                              {pm.oppKRate}%
                            </span>
                          </td>
                          <td className="p-2.5 text-center tabular-nums border-l border-border/40">{pm.kLine}</td>
                          <td className="p-2.5 text-center tabular-nums font-bold text-foreground">{pm.modelK.toFixed(1)}</td>
                          <td className="p-2.5 text-center">
                            <span className={`tabular-nums text-xs font-bold px-1.5 py-0.5 rounded ${kEdge >= 0.5 ? 'bg-positive/10 text-positive' : kEdge > 0 ? 'text-foreground' : 'text-negative'}`}>
                              {kEdge > 0 ? '+' : ''}{kEdge.toFixed(1)}
                            </span>
                          </td>
                          <td className="p-2.5 text-center tabular-nums border-l border-border/40">{pm.outsLine}</td>
                          <td className="p-2.5 text-center tabular-nums font-medium">{pm.modelOuts.toFixed(1)}</td>
                          <td className="p-2.5 text-center tabular-nums border-l border-border/40">{pm.erLine}</td>
                          <td className="p-2.5 text-center tabular-nums font-medium">{pm.modelER.toFixed(1)}</td>
                          <td className="p-2.5 text-center border-l border-border/40">
                            <span className={`tabular-nums text-sm font-bold ${pm.confidence >= 75 ? 'text-positive' : pm.confidence >= 60 ? 'text-foreground' : 'text-muted-foreground'}`}>
                              {pm.confidence}
                            </span>
                          </td>
                          <td className="p-2.5 text-center">
                            <StatusBadge type={rec} className="text-[9px]" />
                          </td>
                          <td className="p-2.5 text-center">
                            <div className="flex items-center justify-center gap-1">
                              <WhyButton quickReason={pm.matchupSummary.length > 40 ? pm.matchupSummary.slice(0, 38) + '…' : pm.matchupSummary} onClick={() => setWhyData({
                                player: pm.pitcher, team: pm.team, prop: 'Strikeouts', side: 'over', line: pm.kLine,
                                book: 'FanDuel', modelProjection: pm.modelK, edge: kEdge,
                                confidence: pm.confidence, risk: pm.confidence >= 70 ? 'low' : 'medium', recommendation: rec,
                                reasonsFor: [pm.matchupSummary, `Opp K rate: ${pm.oppKRate}%`],
                                reasonsAgainst: [pm.pitchCountNotes || 'Pitch count could limit upside'],
                              })} />
                              <button
                                onClick={e => { e.stopPropagation(); setActiveDrawer({ player: pm.pitcher, propType: 'Strikeouts', data: { ...pm, edge: kEdge, modelProjection: pm.modelK, line: pm.kLine, recommendation: rec, riskTier: pm.confidence >= 70 ? 'low' : 'medium', side: 'over', sportsbook: 'FanDuel', game: `${pm.team} vs ${pm.opponent}` } }); }}
                                className="p-1 rounded hover:bg-primary/10 transition-colors"
                              >
                                <ExternalLink className="h-3 w-3 text-primary" />
                              </button>
                            </div>
                          </td>
                        </tr>
                        {isExpanded && (
                          <tr><td colSpan={15} className="p-0"><PitcherDetailPanel pitcher={pm.pitcher} /></td></tr>
                        )}
                      </Fragment>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </section>

          {/* ─── BATTER PROP BOARD ─── */}
          <section className="bg-card border border-border rounded-lg">
            <div className="flex items-center justify-between px-3 sm:px-4 py-3 border-b border-border flex-wrap gap-2">
              <div className="flex items-center gap-2">
                <Zap className="h-4 w-4 text-caution" />
                <h2 className="text-xs sm:text-sm font-semibold">Batter Prop Board</h2>
                <span className="text-[10px] text-muted-foreground tabular-nums bg-muted px-1 py-0.5 sm:px-1.5 rounded">{filteredBatters.length}</span>
              </div>
              <div className="flex gap-1">
                {batterFilter.map(f => (
                  <button
                    key={f}
                    onClick={() => setActiveBatterFilter(f)}
                    className={`px-2.5 py-1 text-[10px] rounded transition-colors font-medium ${
                      activeBatterFilter === f
                        ? 'bg-primary/10 text-primary border border-primary/20'
                        : 'text-muted-foreground hover:text-foreground hover:bg-muted border border-transparent'
                    }`}
                  >
                    {f}
                  </button>
                ))}
              </div>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-[11px] sm:text-[13px]">
                <thead>
                  <tr className="border-b border-border text-[9px] sm:text-[10px] text-muted-foreground uppercase tracking-wider">
                    <th className="w-5 p-1.5 sm:p-2.5"></th>
                    <th className="text-left p-1.5 sm:p-2.5 font-medium">Player</th>
                    <th className="text-left p-1.5 sm:p-2.5 font-medium">Team</th>
                    <th className="text-center p-1.5 sm:p-2.5 font-medium">Ord</th>
                    <th className="text-left p-1.5 sm:p-2.5 font-medium">vs Pitcher</th>
                    <th className="text-center p-1.5 sm:p-2.5 font-medium">Split</th>
                    <th className="text-left p-1.5 sm:p-2.5 font-medium">Market</th>
                    <th className="text-center p-1.5 sm:p-2.5 font-medium border-l border-border/40">Line</th>
                    <th className="text-center p-1.5 sm:p-2.5 font-medium">Model</th>
                    <th className="text-center p-1.5 sm:p-2.5 font-medium">Edge</th>
                    <th className="text-center p-1.5 sm:p-2.5 font-medium border-l border-border/40">Conf</th>
                    <th className="text-center p-1.5 sm:p-2.5 font-medium">Trend</th>
                    <th className="text-left p-1.5 sm:p-2.5 font-medium">Book</th>
                    <th className="text-center p-1.5 sm:p-2.5 font-medium">Signal</th>
                    <th className="text-center p-1.5 sm:p-2.5 font-medium">Mvmt</th>
                    <th className="text-center p-1.5 sm:p-2.5 font-medium"></th>
                  </tr>
                </thead>
                <tbody>
                  {filteredBatters.map((bp) => {
                    const isExpanded = expandedBatter === bp.id;
                    const isFavorableSplit = bp.hand !== bp.pitcherHand;
                    const rec: 'strong' | 'lean' | 'pass' = bp.confidence >= 75 ? 'strong' : bp.confidence >= 60 ? 'lean' : 'pass';
                    // Simulated line movement
                    const movements = ['up', 'down', 'stable'] as const;
                    const mvmt = movements[bp.id.charCodeAt(2) % 3];
                    return (
                      <Fragment key={bp.id}>
                        <tr
                          onClick={() => setExpandedBatter(isExpanded ? null : bp.id)}
                          className={`border-b border-border/40 cursor-pointer transition-colors ${isExpanded ? 'bg-primary/5' : 'hover:bg-muted/30'}`}
                        >
                          <td className="p-2.5 text-center">
                            {isExpanded ? <ChevronDown className="h-3 w-3 text-primary" /> : <ChevronRight className="h-3 w-3 text-muted-foreground" />}
                          </td>
                          <td className="p-2.5 font-semibold whitespace-nowrap">{bp.player}</td>
                          <td className="p-2.5 text-muted-foreground">{bp.team}</td>
                          <td className="p-2.5 text-center">
                            <span className={`tabular-nums text-[11px] font-bold px-1.5 py-0.5 rounded ${bp.battingOrder <= 3 ? 'bg-positive/10 text-positive' : bp.battingOrder <= 6 ? 'bg-muted text-foreground' : 'bg-muted text-muted-foreground'}`}>
                              {bp.battingOrder}
                            </span>
                          </td>
                          <td className="p-2.5 text-muted-foreground whitespace-nowrap">{bp.oppPitcher}</td>
                          <td className="p-2.5 text-center">
                            <span className={`text-[11px] font-bold px-1.5 py-0.5 rounded ${isFavorableSplit ? 'bg-positive/10 text-positive' : 'bg-negative/10 text-negative'}`}>
                              {bp.hand}v{bp.pitcherHand}
                            </span>
                          </td>
                          <td className="p-2.5 text-xs">{bp.propType}</td>
                          <td className="p-2.5 text-center tabular-nums font-medium border-l border-border/40">{bp.line}</td>
                          <td className="p-2.5 text-center tabular-nums font-bold text-foreground">{bp.modelProjection.toFixed(1)}</td>
                          <td className="p-2.5 text-center">
                            <span className={`tabular-nums text-sm font-black ${bp.edge >= 6 ? 'text-positive' : bp.edge >= 3 ? 'text-caution' : bp.edge > 0 ? 'text-muted-foreground' : 'text-negative'}`}>
                              {bp.edge > 0 ? '+' : ''}{bp.edge.toFixed(1)}%
                            </span>
                          </td>
                          <td className="p-2.5 text-center border-l border-border/40">
                            <span className={`tabular-nums text-sm font-bold ${bp.confidence >= 75 ? 'text-positive' : bp.confidence >= 60 ? 'text-foreground' : 'text-muted-foreground'}`}>
                              {bp.confidence}
                            </span>
                          </td>
                          <td className="p-2.5 text-center">
                            <StatusBadge type={bp.recentTrend} className="text-[10px]" />
                          </td>
                          <td className="p-2.5 text-[11px] text-muted-foreground">{bp.sportsbook}</td>
                          <td className="p-2.5 text-center">
                            <StatusBadge type={rec} className="text-[10px]" />
                          </td>
                          <td className="p-2.5 text-center">
                            {mvmt === 'up' && <ArrowUp className="h-3 w-3 text-positive mx-auto" />}
                            {mvmt === 'down' && <ArrowDown className="h-3 w-3 text-negative mx-auto" />}
                            {mvmt === 'stable' && <Minus className="h-3 w-3 text-muted-foreground mx-auto" />}
                          </td>
                          <td className="p-2.5 text-center">
                            <div className="flex items-center justify-center gap-1">
                              <WhyButton onClick={() => openWhyFromBatter(bp)} quickReason={`${bp.hand === 'R' ? 'RHB' : 'LHB'} vs ${bp.oppPitcher} · ${bp.recentTrend}`} />
                              <button
                                onClick={e => { e.stopPropagation(); setActiveDrawer({ player: bp.player, propType: bp.propType, data: { ...bp, recommendation: rec, riskTier: bp.confidence >= 70 ? 'low' : bp.confidence >= 55 ? 'medium' : 'high', side: 'over', game: `${bp.team}`, odds: -110 } }); }}
                                className="p-1 rounded hover:bg-primary/10 transition-colors"
                              >
                                <ExternalLink className="h-3 w-3 text-primary" />
                              </button>
                            </div>
                          </td>
                        </tr>
                        {isExpanded && (
                          <tr><td colSpan={16} className="p-0"><PlayerDetailPanel player={bp.player} /></td></tr>
                        )}
                      </Fragment>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </section>
        </>
      )}

      {activeTab === 'lineups' && <LineupPanel />}
      {activeTab === 'bullpen' && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-3 sm:gap-4">
          <BullpenPanel />
          {/* Park & Weather */}
          <div className="bg-card border border-border rounded-lg">
            <div className="p-3 sm:p-4 border-b border-border flex items-center gap-2 flex-wrap">
              <Cloud className="h-4 w-4 text-muted-foreground" />
              <h2 className="text-xs sm:text-sm font-semibold">Park & Weather Context</h2>
            </div>
            <div className="divide-y divide-border/30">
              {mlbGames.map(g => {
                const pf = g.venue ? parkFactors[g.venue] : null;
                if (!pf) return null;
                return (
                  <div key={g.id} className="p-3 flex items-center gap-3 sm:gap-4">
                    <div className="min-w-[100px] sm:min-w-[140px]">
                      <p className="font-semibold text-sm">{g.awayTeam} @ {g.homeTeam}</p>
                      <p className="text-[10px] text-muted-foreground">{g.venue}</p>
                    </div>
                    <div className="flex items-center gap-3 sm:gap-4 text-xs">
                      <div className="text-center">
                        <p className="text-[9px] uppercase text-muted-foreground">PF</p>
                        <p className={`font-bold tabular-nums ${pf.pf > 1.03 ? 'text-positive' : pf.pf < 0.97 ? 'text-negative' : ''}`}>{pf.pf.toFixed(2)}</p>
                      </div>
                      <div className="text-center">
                        <p className="text-[9px] uppercase text-muted-foreground">Temp</p>
                        <p className="tabular-nums">{pf.temp}°</p>
                      </div>
                      <div className="text-center">
                        <p className="text-[9px] uppercase text-muted-foreground">Wind</p>
                        <p className="text-muted-foreground">{pf.wind}</p>
                      </div>
                      <StatusBadge type={pf.pf > 1.03 ? 'hot' : pf.pf < 0.97 ? 'cold' : 'neutral'} label={pf.note} className="text-[9px]" />
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* ─── LOWER GRID: LINE DISCREPANCIES / SIMULATION / WATCHLIST ─── */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-2 sm:gap-3">
        {/* Line Discrepancies */}
        <section className="bg-card border border-border rounded-lg">
          <div className="flex items-center gap-2 px-3 sm:px-4 py-3 border-b border-border">
            <ArrowUp className="h-4 w-4 text-caution" />
            <h2 className="text-xs sm:text-sm font-semibold">Line Shopping</h2>
            <span className="text-[10px] text-muted-foreground tabular-nums bg-muted px-1 py-0.5 sm:px-1.5 rounded">{extendedLines.length}</span>
          </div>
          <div className="divide-y divide-border/40 max-h-[420px] overflow-y-auto">
            {extendedLines.map((ld) => (
              <div key={ld.id} className="px-3 sm:px-4 py-3 hover:bg-muted/20 transition-colors">
                <div className="flex items-center justify-between mb-1.5">
                  <div>
                    <span className="font-semibold text-[13px]">{ld.player}</span>
                    <span className="text-[10px] text-muted-foreground ml-1.5">{ld.game}</span>
                  </div>
                  <div className="flex items-center gap-1">
                    {ld.movement === 'up' && <ArrowUp className="h-3 w-3 text-positive" />}
                    {ld.movement === 'down' && <ArrowDown className="h-3 w-3 text-negative" />}
                    {ld.movement === 'stable' && <Minus className="h-3 w-3 text-muted-foreground" />}
                  </div>
                </div>
                <p className="text-[10px] text-muted-foreground mb-2">{ld.market}</p>
                <div className="grid grid-cols-3 gap-1 sm:gap-2 text-[11px]">
                  <div className="bg-muted/40 rounded p-2 text-center">
                    <p className="text-[9px] text-muted-foreground uppercase tracking-wider mb-0.5">Best Over</p>
                    <p className="tabular-nums font-bold text-positive">{ld.bestOver.line}</p>
                    <p className="text-[9px] text-primary font-medium">{ld.bestOver.book}</p>
                  </div>
                  <div className="bg-muted/40 rounded p-2 text-center">
                    <p className="text-[9px] text-muted-foreground uppercase tracking-wider mb-0.5">Consensus</p>
                    <p className="tabular-nums font-bold">{ld.consensus}</p>
                    <p className={`text-[9px] font-semibold ${ld.diffFromConsensus > 0 ? 'text-positive' : 'text-muted-foreground'}`}>
                      {ld.diffFromConsensus > 0 ? `+${ld.diffFromConsensus}` : '—'} diff
                    </p>
                  </div>
                  <div className="bg-muted/40 rounded p-2 text-center">
                    <p className="text-[9px] text-muted-foreground uppercase tracking-wider mb-0.5">Best Under</p>
                    <p className="tabular-nums font-bold text-negative">{ld.bestUnder.line}</p>
                    <p className="text-[9px] text-primary font-medium">{ld.bestUnder.book}</p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* Simulation Board */}
        <section className="bg-card border border-border rounded-lg">
          <div className="flex items-center gap-2 px-4 py-3 border-b border-border">
            <BarChart3 className="h-4 w-4 text-primary" />
            <h2 className="text-xs sm:text-sm font-semibold">Simulation Board</h2>
            <span className="text-[10px] text-muted-foreground tabular-nums bg-muted px-1 py-0.5 sm:px-1.5 rounded">{simSnapshotData.length}</span>
          </div>
          <div className="divide-y divide-border/40 max-h-[420px] overflow-y-auto">
            {simSnapshotData.map((s, i) => (
              <div key={i} className="px-3 sm:px-4 py-3 hover:bg-muted/20 transition-colors">
                <div className="flex items-center justify-between mb-2">
                  <div className="flex items-center gap-2">
                    <span className="font-semibold text-[13px]">{s.player}</span>
                    <StatusBadge type={s.rec} className="text-[9px]" />
                  </div>
                  <span className={`tabular-nums text-sm font-bold ${s.conf >= 75 ? 'text-positive' : s.conf >= 60 ? 'text-foreground' : 'text-muted-foreground'}`}>{s.conf}</span>
                </div>
                <p className="text-[10px] text-muted-foreground mb-2">{s.prop} {s.side} {s.line}</p>
                {/* Distribution bar */}
                <div className="flex items-center gap-2 mb-1.5">
                  <div className="flex-1 h-2 sm:h-3 rounded-full bg-muted overflow-hidden flex">
                    <div className="bg-positive/60 h-full flex items-center justify-end transition-all" style={{ width: `${s.overPct}%` }}>
                      {s.overPct > 20 && <span className="text-[8px] font-bold text-white pr-1">{s.overPct.toFixed(0)}%</span>}
                    </div>
                    <div className="bg-negative/40 h-full flex items-center pl-1 transition-all" style={{ width: `${s.underPct}%` }}>
                      {s.underPct > 20 && <span className="text-[8px] font-bold text-white">{s.underPct.toFixed(0)}%</span>}
                    </div>
                  </div>
                </div>
                <div className="flex items-center justify-between text-[10px] tabular-nums">
                  <span className="text-muted-foreground">Mean <span className="text-foreground font-semibold">{s.mean.toFixed(2)}</span></span>
                  <span className="text-muted-foreground">EV <span className="text-positive font-semibold">+{s.ev.toFixed(1)}%</span></span>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* Watchlist */}
        <section className="bg-card border border-border rounded-lg">
          <div className="flex items-center gap-2 px-4 py-3 border-b border-border">
            <Eye className="h-4 w-4 text-primary" />
            <h2 className="text-xs sm:text-sm font-semibold">Watchlist</h2>
            <span className="text-[10px] text-muted-foreground tabular-nums bg-muted px-1 py-0.5 sm:px-1.5 rounded">{watchlistData.length}</span>
          </div>
          <div className="divide-y divide-border/40">
            {watchlistData.map(w => (
              <div key={w.id} className="px-3 sm:px-4 py-3 hover:bg-muted/20 transition-colors">
                <div className="flex items-center justify-between mb-1.5">
                  <div>
                    <span className="font-semibold text-[13px]">{w.player}</span>
                    <span className="text-[10px] text-muted-foreground ml-1.5">{w.propType}</span>
                  </div>
                  <div className="flex items-center gap-1.5">
                    {w.movement === 'up' && <ArrowUp className="h-3 w-3 text-positive" />}
                    {w.movement === 'down' && <ArrowDown className="h-3 w-3 text-negative" />}
                    {w.movement === 'stable' && <Minus className="h-3 w-3 text-muted-foreground" />}
                    {w.notes > 0 && <span className="text-[9px] text-muted-foreground">{w.notes} notes</span>}
                  </div>
                </div>
                <div className="grid grid-cols-3 gap-1 sm:gap-2 text-[11px] mt-2">
                  <div className="bg-muted/40 rounded p-2 text-center">
                    <p className="text-[9px] text-muted-foreground uppercase">Target</p>
                    <p className="font-bold tabular-nums">{w.targetLine}</p>
                  </div>
                  <div className="bg-muted/40 rounded p-2 text-center">
                    <p className="text-[9px] text-muted-foreground uppercase">Current</p>
                    <p className={`font-bold tabular-nums ${w.currentLine <= w.targetLine ? 'text-positive' : 'text-caution'}`}>{w.currentLine}</p>
                  </div>
                  <div className="bg-muted/40 rounded p-2 text-center">
                    <p className="text-[9px] text-muted-foreground uppercase">Book</p>
                    <p className="text-primary font-medium">{w.currentBook}</p>
                  </div>
                </div>
                <div className="flex flex-col xs:flex-row gap-2 mt-2">
                  <button
                    onClick={() => setActiveDrawer({ player: w.player, propType: w.propType })}
                    className="flex-1 flex items-center justify-center gap-1 py-1.5 text-[10px] font-medium rounded bg-primary/10 text-primary hover:bg-primary/20 transition-colors"
                  >
                    <BarChart3 className="h-3 w-3" /> Analyze
                  </button>
                  <button
                    onClick={() => handleAddBetFromWatchlist(w)}
                    className="flex-1 flex items-center justify-center gap-1 py-1.5 text-[10px] font-medium rounded bg-secondary hover:bg-secondary/80 transition-colors"
                  >
                    <Plus className="h-3 w-3" /> Add Bet
                  </button>
                </div>
              </div>
            ))}
          </div>
          <div className="p-3 border-t border-border">
            <button
              onClick={() => toast.info('Select a player prop from the boards above to add to your watchlist')}
              className="w-full py-2 text-[11px] font-medium text-muted-foreground rounded border border-dashed border-border hover:border-primary/40 hover:text-primary transition-colors"
            >
              + Add to Watchlist
            </button>
          </div>
        </section>
      </div>
    </div>
  );
}
