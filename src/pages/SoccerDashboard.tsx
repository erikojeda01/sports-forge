import { useState, Fragment } from 'react';
import { StatusBadge, ConfidenceBar, EdgeDisplay } from '@/components/StatusBadge';
import { SeasonBadge } from '@/components/SeasonBadge';
import { LiveOddsPanel } from '@/components/nba/LiveOddsPanel';
import { DbAlertsPanel } from '@/components/nba/DbAlertsPanel';
import { EdgeAlertsPanel } from '@/components/nba/EdgeAlertsPanel';
import { AutomationOverview } from '@/components/nba/AutomationOverview';
import { WhyThisBet, WhyButton, type WhyBetData } from '@/components/WhyThisBet';
import { useEdgeAlerts } from '@/hooks/use-edge-alerts';
import { TrendingUp, TrendingDown, Minus, ChevronDown, ChevronRight, Zap, Clock, BarChart3 } from 'lucide-react';

const matches = [
  { id: '1', home: 'Manchester City', away: 'Arsenal', time: 'Sat 12:30 PM ET', league: 'EPL', total: 2.5, spread: 'City -0.5', propCount: 24, xG: { home: 1.6, away: 1.2 }, form: { home: 'W-W-D-W-L', away: 'W-W-W-D-W' }, note: 'Title race — high intensity, tactical discipline expected' },
  { id: '2', home: 'Real Madrid', away: 'Barcelona', time: 'Sat 3:00 PM ET', league: 'La Liga', total: 3.5, spread: 'PK', propCount: 28, xG: { home: 1.8, away: 1.9 }, form: { home: 'W-D-W-W-L', away: 'W-W-W-W-D' }, note: 'El Clásico — open, high-tempo game expected' },
  { id: '3', home: 'Liverpool', away: 'Chelsea', time: 'Sun 11:30 AM ET', league: 'EPL', total: 3.0, spread: 'LIV -0.75', propCount: 20, xG: { home: 1.9, away: 1.1 }, form: { home: 'W-W-W-D-W', away: 'D-L-W-D-W' }, note: 'Liverpool dominant at Anfield — Chelsea inconsistent away' },
];

const playerProps = [
  { id: '1', player: 'Erling Haaland', club: 'MCI', opp: 'ARS', prop: 'Shots on Target', line: 1.5, model: 2.2, edge: 8.4, confidence: 73, side: 'over' as const, risk: 'low' as const, recommendation: 'strong' as const, movement: 'stable' as const, book: 'FanDuel', bestBook: 'BetMGM', bestLine: 1.5, role: 'ST', expMin: 90, form: 'hot' as const, last5: [2, 3, 1, 2, 3], seasonAvg: 2.1, setPiece: 'None', overHit: 74, seasonGoals: 22, xGPer90: 0.82 },
  { id: '2', player: 'Mohamed Salah', club: 'LIV', opp: 'CHE', prop: 'Shots', line: 2.5, model: 3.1, edge: 5.8, confidence: 67, side: 'over' as const, risk: 'medium' as const, recommendation: 'lean' as const, movement: 'up' as const, book: 'DraftKings', bestBook: 'FanDuel', bestLine: 2.5, role: 'RW', expMin: 85, form: 'hot' as const, last5: [3, 2, 4, 2, 3], seasonAvg: 2.8, setPiece: 'Penalties', overHit: 66, seasonGoals: 18, xGPer90: 0.61 },
  { id: '3', player: 'Vinícius Jr.', club: 'RMA', opp: 'BAR', prop: 'Shots on Target', line: 1.5, model: 1.8, edge: 4.2, confidence: 61, side: 'over' as const, risk: 'medium' as const, recommendation: 'lean' as const, movement: 'stable' as const, book: 'BetMGM', bestBook: 'DraftKings', bestLine: 1.5, role: 'LW', expMin: 90, form: 'neutral' as const, last5: [2, 1, 0, 2, 1], seasonAvg: 1.4, setPiece: 'None', overHit: 58, seasonGoals: 14, xGPer90: 0.54 },
  { id: '4', player: 'Bukayo Saka', club: 'ARS', opp: 'MCI', prop: 'Shots', line: 2.5, model: 2.8, edge: 3.2, confidence: 58, side: 'over' as const, risk: 'medium' as const, recommendation: 'lean' as const, movement: 'down' as const, book: 'Caesars', bestBook: 'ESPN BET', bestLine: 2.5, role: 'RW', expMin: 90, form: 'neutral' as const, last5: [3, 2, 1, 4, 2], seasonAvg: 2.6, setPiece: 'Corners', overHit: 56, seasonGoals: 12, xGPer90: 0.42 },
  { id: '5', player: 'Robert Lewandowski', club: 'BAR', opp: 'RMA', prop: 'Goals', line: 0.5, model: 0.6, edge: 5.1, confidence: 55, side: 'over' as const, risk: 'high' as const, recommendation: 'lean' as const, movement: 'stable' as const, book: 'FanDuel', bestBook: 'FanDuel', bestLine: 0.5, role: 'ST', expMin: 85, form: 'hot' as const, last5: [1, 0, 1, 0, 1], seasonAvg: 0.6, setPiece: 'Penalties', overHit: 52, seasonGoals: 20, xGPer90: 0.74 },
  { id: '6', player: 'Cole Palmer', club: 'CHE', opp: 'LIV', prop: 'Shots', line: 2.5, model: 2.4, edge: -1.8, confidence: 44, side: 'under' as const, risk: 'high' as const, recommendation: 'pass' as const, movement: 'down' as const, book: 'DraftKings', bestBook: 'DraftKings', bestLine: 2.5, role: 'AM', expMin: 90, form: 'neutral' as const, last5: [2, 3, 1, 2, 2], seasonAvg: 2.4, setPiece: 'FK/Pens', overHit: 46, seasonGoals: 16, xGPer90: 0.48 },
];

const teamProps = [
  { id: 't1', match: 'MCI vs ARS', market: 'Total Goals', line: 2.5, model: 2.8, edge: 3.4, confidence: 60, side: 'over' as const, recommendation: 'lean' as const, tempo: 'High press', goalExp: 2.9, book: 'DraftKings', xGTotal: 2.8 },
  { id: 't2', match: 'RMA vs BAR', market: 'Total Goals', line: 3.5, model: 3.2, edge: -2.8, confidence: 42, side: 'under' as const, recommendation: 'pass' as const, tempo: 'Counter-heavy', goalExp: 3.1, book: 'FanDuel', xGTotal: 3.7 },
  { id: 't3', match: 'LIV vs CHE', market: 'Total Goals', line: 3.0, model: 3.4, edge: 4.6, confidence: 63, side: 'over' as const, recommendation: 'lean' as const, tempo: 'Uptempo press', goalExp: 3.3, book: 'BetMGM', xGTotal: 3.0 },
  { id: 't4', match: 'MCI vs ARS', market: 'BTTS', line: 1.5, model: 1.7, edge: 4.8, confidence: 64, side: 'over' as const, recommendation: 'lean' as const, tempo: 'Balanced', goalExp: 2.9, book: 'BetMGM', xGTotal: 2.8 },
];

const bestEdges = playerProps.filter(p => p.edge > 0).sort((a, b) => b.edge * b.confidence - a.edge * a.confidence).slice(0, 4);

const lineDiscrepancies = [
  { id: '1', player: 'Haaland', market: 'SOT', bestOver: { line: 1.5, book: 'BetMGM' }, bestUnder: { line: 2.5, book: 'FanDuel' }, consensus: 1.5, diff: 1.0 },
  { id: '2', player: 'Salah', market: 'Shots', bestOver: { line: 2.5, book: 'FanDuel' }, bestUnder: { line: 3.5, book: 'Caesars' }, consensus: 2.5, diff: 1.0 },
];

const simulations = [
  { id: '1', player: 'Haaland', prop: 'SOT', line: 1.5, mean: 2.1, median: 2, overPct: 74, underPct: 26, floor: 0, ceiling: 5 },
  { id: '2', player: 'Salah', prop: 'Shots', line: 2.5, mean: 3.0, median: 3, overPct: 66, underPct: 34, floor: 0, ceiling: 7 },
  { id: '3', player: 'Lewandowski', prop: 'Goals', line: 0.5, mean: 0.58, median: 0, overPct: 52, underPct: 48, floor: 0, ceiling: 3 },
];

const MovementIcon = ({ dir }: { dir: string }) => {
  if (dir === 'up') return <TrendingUp className="h-3 w-3 text-positive" />;
  if (dir === 'down') return <TrendingDown className="h-3 w-3 text-negative" />;
  return <Minus className="h-3 w-3 text-muted-foreground" />;
};

function PlayerDetail({ p }: { p: typeof playerProps[0] }) {
  return (
    <div className="bg-muted/20 border-t border-border/30 px-4 py-4">
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3 sm:gap-4 sm:gap-2 lg:gap-3 sm:gap-4">
        <div className="space-y-2">
          <h4 className="text-[10px] uppercase tracking-widest text-muted-foreground font-semibold">Role & Minutes</h4>
          <div className="grid grid-cols-2 gap-1.5 text-xs">
            <div className="bg-card rounded p-2 border border-border/50"><span className="text-muted-foreground block text-[10px]">Position</span><span className="font-semibold">{p.role}</span></div>
            <div className="bg-card rounded p-2 border border-border/50"><span className="text-muted-foreground block text-[10px]">Exp Min</span><span className="font-semibold tabular-nums">{p.expMin}'</span></div>
            <div className="bg-card rounded p-2 border border-border/50"><span className="text-muted-foreground block text-[10px]">Set Piece</span><span className="font-semibold">{p.setPiece}</span></div>
            <div className="bg-card rounded p-2 border border-border/50"><span className="text-muted-foreground block text-[10px]">xG/90</span><span className="font-semibold tabular-nums">{p.xGPer90}</span></div>
          </div>
        </div>
        <div className="space-y-2">
          <h4 className="text-[10px] uppercase tracking-widest text-muted-foreground font-semibold">Season Stats</h4>
          <div className="grid grid-cols-2 gap-1.5 text-xs">
            <div className="bg-card rounded p-2 border border-border/50"><span className="text-muted-foreground block text-[10px]">Goals</span><span className="font-semibold tabular-nums">{p.seasonGoals}</span></div>
            <div className="bg-card rounded p-2 border border-border/50"><span className="text-muted-foreground block text-[10px]">Szn Avg</span><span className="font-semibold tabular-nums">{p.seasonAvg}</span></div>
          </div>
        </div>
        <div className="space-y-2">
          <h4 className="text-[10px] uppercase tracking-widest text-muted-foreground font-semibold">Last 5 — {p.prop}</h4>
          <div className="flex items-end gap-1 h-14">
            {p.last5.map((val, i) => {
              const max = Math.max(...p.last5, 1);
              const hit = val > p.line;
              return (
                <div key={i} className="flex-1 flex flex-col items-center gap-0.5">
                  <div className={`w-full rounded-sm ${hit ? 'bg-positive/60' : 'bg-negative/40'}`} style={{ height: `${(val / max) * 100}%`, minHeight: 4 }} />
                  <span className="text-[9px] tabular-nums text-muted-foreground">{val}</span>
                </div>
              );
            })}
          </div>
          <div className="text-[10px] text-muted-foreground">Hit rate: <span className="font-medium text-foreground">{p.last5.filter(v => v > p.line).length}/5</span></div>
        </div>
        <div className="space-y-2">
          <h4 className="text-[10px] uppercase tracking-widest text-muted-foreground font-semibold">Simulation</h4>
          <div className="flex gap-1 h-4">
            <div className="bg-positive/30 rounded-l flex items-center justify-center text-[9px] font-semibold tabular-nums text-positive" style={{ width: `${p.overHit}%` }}>O {p.overHit}%</div>
            <div className="bg-negative/30 rounded-r flex items-center justify-center text-[9px] font-semibold tabular-nums text-negative" style={{ width: `${100 - p.overHit}%` }}>U {100 - p.overHit}%</div>
          </div>
        </div>
        <div className="space-y-2">
          <h4 className="text-[10px] uppercase tracking-widest text-muted-foreground font-semibold">Match Context</h4>
          <div className="text-xs space-y-1 text-muted-foreground">
            <p>vs <span className="text-foreground font-medium">{p.opp}</span></p>
            <p>Rotation risk: <span className="text-positive">Low</span></p>
            <StatusBadge type={p.form} />
          </div>
        </div>
      </div>
    </div>
  );
}

export default function SoccerDashboard() {
  const [expandedRow, setExpandedRow] = useState<string | null>(null);
  const [leagueFilter, setLeagueFilter] = useState('All');
  const [whyData, setWhyData] = useState<WhyBetData | null>(null);
  const filteredMatches = leagueFilter === 'All' ? matches : matches.filter(m => m.league === leagueFilter);
  const { alerts, processGames, clearAlerts, lastRefresh, gameCount, officialPlaysToday, aPlays, bPlays } = useEdgeAlerts();

  // Data now flows from Supabase odds_snapshots (populated by pull-odds edge function)

  const openWhySoccer = (p: { player: string; club: string; prop: string; side: 'over' | 'under'; line: number; bestBook: string; model: number; edge: number; confidence: number; risk: 'low' | 'medium' | 'high'; recommendation: 'strong' | 'lean' | 'pass'; overHit: number }) => {
    setWhyData({
      player: p.player, team: p.club, prop: p.prop, side: p.side, line: p.line,
      book: p.bestBook, modelProjection: p.model, edge: p.edge,
      confidence: p.confidence, risk: p.risk, recommendation: p.recommendation,
      simHitRate: p.overHit,
      reasonsFor: [`${p.player} model projects ${p.model} vs line ${p.line}`],
      reasonsAgainst: ['Sample data — verify with live odds'],
    });
  };

  return (
    <div className="space-y-5 max-w-[1400px]">
      {whyData && <WhyThisBet data={whyData} onClose={() => setWhyData(null)} />}
      <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-3 sm:gap-0">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-lg sm:text-xl font-bold tracking-tight">Soccer Research Terminal</h1>
            <SeasonBadge sport="soccer" />
          </div>
          <p className="text-xs text-muted-foreground mt-0.5">{matches.length} matches · EPL / La Liga · {playerProps.length} player props</p>
        </div>
        <div className="flex gap-1.5">
          {['All', 'EPL', 'La Liga'].map(f => (
            <button key={f} onClick={() => setLeagueFilter(f)} className={`px-2.5 py-1 text-[10px] rounded-md font-medium transition-colors ${leagueFilter === f ? 'bg-primary text-primary-foreground' : 'bg-secondary text-secondary-foreground hover:bg-muted'}`}>{f}</button>
          ))}
        </div>
      </div>

      {/* ─── LIVE SYSTEM ─── */}
      <AutomationOverview lastRefresh={lastRefresh} gameCount={gameCount} alertCount={alerts.length} officialPlays={officialPlaysToday} aPlays={aPlays} bPlays={bPlays} />
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-3 sm:gap-4">
        <div className="space-y-2 sm:space-y-3 md:space-y-4">
          <DbAlertsPanel sportKey="soccer" />
          <EdgeAlertsPanel alerts={alerts} onClear={clearAlerts} />
        </div>
        <LiveOddsPanel onGamesLoaded={processGames} sportKey="soccer_epl" />
      </div>

      {/* Best Edges */}
      <div className="bg-card border border-border rounded-lg">
        <div className="px-4 py-3 border-b border-border flex items-center gap-2">
          <Zap className="h-3.5 w-3.5 text-positive" />
          <h2 className="text-xs sm:text-sm font-semibold">Best Soccer Edges</h2>
          <span className="text-[10px] tabular-nums text-muted-foreground ml-auto">{bestEdges.length} plays</span>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-border text-[10px] uppercase tracking-wider text-muted-foreground">
                <th className="text-left p-3 font-medium">Player</th>
                <th className="text-left p-3 font-medium">Prop</th>
                <th className="text-left p-3 font-medium">Side</th>
                <th className="text-right p-3 font-medium">Line</th>
                <th className="text-right p-3 font-medium">Model</th>
                <th className="text-right p-3 font-medium">Edge</th>
                <th className="text-left p-3 font-medium">Conf</th>
                <th className="text-right p-3 font-medium">Sim O%</th>
                <th className="text-left p-3 font-medium">Form</th>
                <th className="text-left p-3 font-medium">Risk</th>
                <th className="text-left p-3 font-medium">Signal</th>
                <th className="text-left p-3 font-medium">Book</th>
              </tr>
            </thead>
            <tbody>
              {bestEdges.map(p => (
                <tr key={p.id} className="border-b border-border/50 hover:bg-muted/30 transition-colors">
                  <td className="p-3"><span className="font-medium">{p.player}</span> <span className="text-[10px] text-muted-foreground">{p.club}</span></td>
                  <td className="p-3 text-muted-foreground">{p.prop}</td>
                  <td className="p-3"><span className="text-positive font-medium">{p.side.toUpperCase()}</span></td>
                  <td className="p-3 text-right tabular-nums">{p.line}</td>
                  <td className="p-3 text-right tabular-nums font-semibold">{p.model.toFixed(1)}</td>
                  <td className="p-3 text-right"><EdgeDisplay value={p.edge} /></td>
                  <td className="p-3"><ConfidenceBar value={p.confidence} /></td>
                  <td className="p-3 text-right tabular-nums text-xs font-medium text-positive">{p.overHit}%</td>
                  <td className="p-3"><StatusBadge type={p.form} /></td>
                  <td className="p-3"><StatusBadge type={p.risk} /></td>
                  <td className="p-3"><StatusBadge type={p.recommendation} /></td>
                  <td className="p-3 text-xs text-muted-foreground">{p.bestBook}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Match Slate */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
        {filteredMatches.map(m => (
          <div key={m.id} className="bg-card border border-border rounded-lg p-3 sm:p-4">
            <div className="flex items-center justify-between mb-2">
              <span className="text-[10px] uppercase tracking-wider text-muted-foreground">{m.league} · {m.time}</span>
              <span className="text-[10px] tabular-nums font-medium text-primary">{m.propCount} props</span>
            </div>
            <p className="font-semibold text-sm">{m.home} vs {m.away}</p>
            <div className="flex gap-3 mt-1.5 text-xs text-muted-foreground">
              <span>Total: {m.total}</span>
              <span>Spread: {m.spread}</span>
            </div>
            <div className="flex gap-3 mt-1 text-[10px] text-muted-foreground">
              <span>xG: {m.xG.home} / {m.xG.away}</span>
            </div>
            <div className="mt-1.5 text-[10px] text-muted-foreground">
              <div>Home form: <span className="font-medium text-foreground">{m.form.home}</span></div>
              <div>Away form: <span className="font-medium text-foreground">{m.form.away}</span></div>
            </div>
            <p className="text-[10px] sm:text-[11px] text-muted-foreground mt-1.5 italic">{m.note}</p>
          </div>
        ))}
      </div>

      {/* Player Market Board */}
      <div className="bg-card border border-border rounded-lg">
        <div className="flex items-center gap-2 px-4 py-3 border-b border-border">
          <BarChart3 className="h-3.5 w-3.5 text-muted-foreground" />
          <h2 className="text-xs sm:text-sm font-semibold">Player Market Board</h2>
          <span className="text-[10px] tabular-nums text-muted-foreground">{playerProps.length} props</span>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-border text-[10px] uppercase tracking-wider text-muted-foreground">
                <th className="w-6 p-3"></th>
                <th className="text-left p-3 font-medium">Player</th>
                <th className="text-left p-3 font-medium">Opp</th>
                <th className="text-left p-3 font-medium">Prop</th>
                <th className="text-left p-3 font-medium">Side</th>
                <th className="text-right p-3 font-medium">Line</th>
                <th className="text-right p-3 font-medium">Model</th>
                <th className="text-right p-3 font-medium">Edge</th>
                <th className="text-left p-3 font-medium">Conf</th>
                <th className="text-left p-3 font-medium">Role</th>
                <th className="text-right p-3 font-medium">xG/90</th>
                <th className="text-left p-3 font-medium">Form</th>
                <th className="text-center p-3 font-medium">Move</th>
                <th className="text-left p-3 font-medium">Risk</th>
                <th className="text-left p-3 font-medium">Signal</th>
                <th className="text-left p-3 font-medium">Book</th>
              </tr>
            </thead>
            <tbody>
              {playerProps.map(p => (
                <Fragment key={p.id}>
                  <tr className="border-b border-border/50 hover:bg-muted/30 transition-colors cursor-pointer" onClick={() => setExpandedRow(expandedRow === p.id ? null : p.id)}>
                    <td className="p-3 text-muted-foreground">{expandedRow === p.id ? <ChevronDown className="h-3 w-3" /> : <ChevronRight className="h-3 w-3" />}</td>
                    <td className="p-3"><span className="font-medium">{p.player}</span> <span className="text-[10px] text-muted-foreground">{p.club}</span></td>
                    <td className="p-3 text-xs text-muted-foreground">{p.opp}</td>
                    <td className="p-3 text-muted-foreground">{p.prop}</td>
                    <td className="p-3"><span className={p.side === 'over' ? 'text-positive font-medium' : 'text-negative font-medium'}>{p.side.toUpperCase()}</span></td>
                    <td className="p-3 text-right tabular-nums">{p.line}</td>
                    <td className="p-3 text-right tabular-nums font-semibold">{p.model.toFixed(1)}</td>
                    <td className="p-3 text-right"><EdgeDisplay value={p.edge} /></td>
                    <td className="p-3"><ConfidenceBar value={p.confidence} /></td>
                    <td className="p-3 text-xs text-muted-foreground">{p.role}</td>
                    <td className="p-3 text-right tabular-nums text-xs text-muted-foreground">{p.xGPer90}</td>
                    <td className="p-3"><StatusBadge type={p.form} /></td>
                    <td className="p-3 text-center"><MovementIcon dir={p.movement} /></td>
                    <td className="p-3"><StatusBadge type={p.risk} /></td>
                    <td className="p-3"><StatusBadge type={p.recommendation} /></td>
                    <td className="p-3 text-xs text-muted-foreground">{p.bestBook}</td>
                  </tr>
                  {expandedRow === p.id && <tr><td colSpan={16}><PlayerDetail p={p} /></td></tr>}
                </Fragment>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Team Market Board */}
      <div className="bg-card border border-border rounded-lg">
        <div className="px-4 py-3 border-b border-border flex items-center gap-2">
          <BarChart3 className="h-3.5 w-3.5 text-muted-foreground" />
          <h2 className="text-xs sm:text-sm font-semibold">Team Market Board</h2>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-border text-[10px] uppercase tracking-wider text-muted-foreground">
                <th className="text-left p-3 font-medium">Match</th>
                <th className="text-left p-3 font-medium">Market</th>
                <th className="text-left p-3 font-medium">Side</th>
                <th className="text-right p-3 font-medium">Line</th>
                <th className="text-right p-3 font-medium">Model</th>
                <th className="text-right p-3 font-medium">Edge</th>
                <th className="text-left p-3 font-medium">Conf</th>
                <th className="text-left p-3 font-medium">Tempo</th>
                <th className="text-right p-3 font-medium">xG</th>
                <th className="text-left p-3 font-medium">Signal</th>
                <th className="text-left p-3 font-medium">Book</th>
              </tr>
            </thead>
            <tbody>
              {teamProps.map(t => (
                <tr key={t.id} className="border-b border-border/50 hover:bg-muted/30 transition-colors">
                  <td className="p-3 font-medium">{t.match}</td>
                  <td className="p-3 text-muted-foreground">{t.market}</td>
                  <td className="p-3"><span className={t.side === 'over' ? 'text-positive font-medium' : 'text-negative font-medium'}>{t.side.toUpperCase()}</span></td>
                  <td className="p-3 text-right tabular-nums">{t.line}</td>
                  <td className="p-3 text-right tabular-nums font-semibold">{t.model.toFixed(1)}</td>
                  <td className="p-3 text-right"><EdgeDisplay value={t.edge} /></td>
                  <td className="p-3"><ConfidenceBar value={t.confidence} /></td>
                  <td className="p-3 text-xs text-muted-foreground">{t.tempo}</td>
                  <td className="p-3 text-right tabular-nums text-xs">{t.xGTotal}</td>
                  <td className="p-3"><StatusBadge type={t.recommendation} /></td>
                  <td className="p-3 text-xs text-muted-foreground">{t.book}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Bottom Triple */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-3 sm:gap-4">
        <div className="bg-card border border-border rounded-lg">
          <div className="px-3 sm:px-4 py-3 border-b border-border">
            <h3 className="text-xs font-semibold">Line Shopping</h3>
          </div>
          <div className="p-3 space-y-3">
            {lineDiscrepancies.map(d => (
              <div key={d.id} className="border border-border/50 rounded-md p-3 space-y-1.5">
                <div className="flex items-center justify-between">
                  <span className="text-sm font-medium">{d.player} — {d.market}</span>
                  <span className="text-[10px] tabular-nums font-medium text-caution">Δ {d.diff}</span>
                </div>
                <div className="grid grid-cols-3 gap-1 sm:gap-2 text-xs">
                  <div className="text-center bg-positive/5 rounded p-1.5">
                    <span className="text-[9px] text-muted-foreground block">Best Over</span>
                    <span className="font-semibold tabular-nums text-positive">{d.bestOver.line}</span>
                    <span className="text-[9px] text-muted-foreground block">{d.bestOver.book}</span>
                  </div>
                  <div className="text-center bg-muted/50 rounded p-1.5">
                    <span className="text-[9px] text-muted-foreground block">Consensus</span>
                    <span className="font-semibold tabular-nums">{d.consensus}</span>
                  </div>
                  <div className="text-center bg-negative/5 rounded p-1.5">
                    <span className="text-[9px] text-muted-foreground block">Best Under</span>
                    <span className="font-semibold tabular-nums text-negative">{d.bestUnder.line}</span>
                    <span className="text-[9px] text-muted-foreground block">{d.bestUnder.book}</span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="bg-card border border-border rounded-lg">
          <div className="px-3 sm:px-4 py-3 border-b border-border">
            <h3 className="text-xs font-semibold">Simulation Snapshots</h3>
            <p className="text-[10px] text-muted-foreground">1,000 runs per prop</p>
          </div>
          <div className="p-3 space-y-3">
            {simulations.map(s => (
              <div key={s.id} className="border border-border/50 rounded-md p-3 space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-sm font-medium">{s.player} — {s.prop}</span>
                  <span className="text-xs tabular-nums text-muted-foreground">Line: {s.line}</span>
                </div>
                <div className="flex gap-1 h-5">
                  <div className="bg-positive/30 rounded-l flex items-center justify-center text-[10px] font-semibold tabular-nums text-positive" style={{ width: `${s.overPct}%` }}>O {s.overPct}%</div>
                  <div className="bg-negative/30 rounded-r flex items-center justify-center text-[10px] font-semibold tabular-nums text-negative" style={{ width: `${s.underPct}%` }}>U {s.underPct}%</div>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2 text-[10px] text-muted-foreground">
                  <span>Mean: <span className="font-medium text-foreground">{s.mean}</span></span>
                  <span>Med: <span className="font-medium text-foreground">{s.median}</span></span>
                  <span>Floor: <span className="font-medium text-foreground">{s.floor}</span></span>
                  <span>Ceil: <span className="font-medium text-foreground">{s.ceiling}</span></span>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="bg-card border border-border rounded-lg">
          <div className="px-3 sm:px-4 py-3 border-b border-border">
            <h3 className="text-xs font-semibold">Match Context</h3>
          </div>
          <div className="p-3 space-y-3 text-xs">
            {matches.map(m => (
              <div key={m.id} className="border border-border/50 rounded-md p-3 space-y-1.5">
                <h4 className="font-medium">{m.home} vs {m.away}</h4>
                <div className="flex items-center gap-1.5 text-muted-foreground"><Clock className="h-3 w-3" />{m.time} · {m.league}</div>
                <div className="text-muted-foreground">xG: {m.xG.home} (H) / {m.xG.away} (A)</div>
                <div className="text-muted-foreground">{m.note}</div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
