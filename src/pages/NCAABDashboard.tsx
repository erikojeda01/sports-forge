import { useState, Fragment } from 'react';
import { StatusBadge, ConfidenceBar, EdgeDisplay } from '@/components/StatusBadge';
import { SeasonBadge } from '@/components/SeasonBadge';
import { LiveOddsPanel } from '@/components/nba/LiveOddsPanel';
import { DbAlertsPanel } from '@/components/nba/DbAlertsPanel';
import { EdgeAlertsPanel } from '@/components/nba/EdgeAlertsPanel';
import { AutomationOverview } from '@/components/nba/AutomationOverview';
import { WhyThisBet, WhyButton, type WhyBetData } from '@/components/WhyThisBet';
import { useEdgeAlerts } from '@/hooks/use-edge-alerts';
import { TrendingUp, TrendingDown, Minus, ChevronDown, ChevronRight, Zap, AlertTriangle } from 'lucide-react';

const ncaabGames = [
  { id: '1', away: '#2 Duke', home: '#8 North Carolina', time: 'Sat 6:00 PM ET', spread: 'DUKE -2.5', total: 152.5, awayOrtg: 118.4, awayDrtg: 94.2, homeOrtg: 114.8, homeDrtg: 96.1, tempo: 72.4, injuries: ['Kyle Filipowski (Probable — ankle)'], propCount: 16 },
  { id: '2', away: '#1 Houston', home: '#15 Kansas', time: 'Sat 4:00 PM ET', spread: 'HOU -3', total: 138.5, awayOrtg: 112.6, awayDrtg: 88.4, homeOrtg: 110.2, homeDrtg: 92.8, tempo: 64.8, injuries: [], propCount: 14 },
  { id: '3', away: '#5 Purdue', home: '#11 Illinois', time: 'Sat 2:00 PM ET', spread: 'PUR -1.5', total: 146.5, awayOrtg: 116.2, awayDrtg: 96.8, homeOrtg: 112.4, homeDrtg: 94.6, tempo: 68.2, injuries: ['Zach Edey (Probable — knee)'], propCount: 12 },
  { id: '4', away: '#10 Marquette', home: '#18 Creighton', time: 'Sat 12:00 PM ET', spread: 'PK', total: 144.5, awayOrtg: 114.8, awayDrtg: 98.4, homeOrtg: 113.2, homeDrtg: 97.2, tempo: 70.1, injuries: [], propCount: 10 },
];

const teamBoard = [
  { id: '1', matchup: 'Duke @ North Carolina', spread: -2.5, model: -3.8, edge: 3.2, total: 152.5, totalModel: 155.2, totalEdge: 1.4, confidence: 68, signal: 'lean' as const, risk: 'medium' as const, book: 'FanDuel', bestBook: 'DraftKings', bestSpread: -2, movement: 'up' as const, volatility: 'high' as const, tempoNote: 'Both teams pace 70+ — high-scoring rivalry', ortgDiff: 3.6 },
  { id: '2', matchup: 'Houston @ Kansas', spread: -3, model: -4.2, edge: 2.8, total: 138.5, totalModel: 136.2, totalEdge: -1.2, confidence: 64, signal: 'lean' as const, risk: 'low' as const, book: 'BetMGM', bestBook: 'Caesars', bestSpread: -2.5, movement: 'stable' as const, volatility: 'medium' as const, tempoNote: 'HOU grinds tempo — expect slow pace', ortgDiff: 2.4 },
  { id: '3', matchup: 'Purdue @ Illinois', spread: -1.5, model: -2.4, edge: 2.2, total: 146.5, totalModel: 148.8, totalEdge: 1.2, confidence: 58, signal: 'lean' as const, risk: 'medium' as const, book: 'Caesars', bestBook: 'ESPN BET', bestSpread: -1, movement: 'down' as const, volatility: 'medium' as const, tempoNote: 'Edey dominates pace — paint touches key', ortgDiff: 3.8 },
  { id: '4', matchup: 'Marquette @ Creighton', spread: 0, model: -1.2, edge: 2.4, total: 144.5, totalModel: 143.8, totalEdge: -0.4, confidence: 56, signal: 'lean' as const, risk: 'high' as const, book: 'DraftKings', bestBook: 'BetMGM', bestSpread: 0.5, movement: 'stable' as const, volatility: 'high' as const, tempoNote: 'Evenly matched — coin flip game', ortgDiff: 1.6 },
  { id: '5', matchup: 'UConn @ Villanova', spread: -8.5, model: -10.8, edge: 4.1, total: 142.5, totalModel: 140.2, totalEdge: -1.2, confidence: 72, signal: 'strong' as const, risk: 'low' as const, book: 'FanDuel', bestBook: 'DraftKings', bestSpread: -8, movement: 'up' as const, volatility: 'low' as const, tempoNote: 'UConn forces tempo — opponent can\'t keep up', ortgDiff: 12.4 },
];

const playerProps = [
  { id: 'p1', player: 'Jared McCain', team: 'Duke', opp: 'UNC', prop: 'Points', line: 18.5, model: 21.2, edge: 6.8, confidence: 68, side: 'over' as const, risk: 'medium' as const, recommendation: 'lean' as const, movement: 'up' as const, book: 'FanDuel', bestBook: 'DraftKings', bestLine: 18, last5: [22, 16, 24, 18, 21], seasonAvg: 20.4, volatility: 'medium' as const, overHit: 64, minutes: 34, usage: 26.8, reasonsFor: ['UNC 42nd in perimeter D', 'McCain 20+ in 3 of last 5', 'Rivalry game — high minutes'], reasonsAgainst: ['UNC physical defense — foul trouble risk', 'Usage may dip if Duke leads big'], flags: [] },
  { id: 'p2', player: 'Zach Edey', team: 'Purdue', opp: 'Illinois', prop: 'Points', line: 22.5, model: 24.8, edge: 5.4, confidence: 72, side: 'over' as const, risk: 'low' as const, recommendation: 'strong' as const, movement: 'stable' as const, book: 'BetMGM', bestBook: 'BetMGM', bestLine: 22.5, last5: [28, 20, 32, 24, 26], seasonAvg: 24.2, volatility: 'medium' as const, overHit: 68, minutes: 32, usage: 32.4, reasonsFor: ['Illinois lacks interior D — 68th paint pts allowed', 'Edey 32% usage — dominant touches', '22+ in 4 of last 5'], reasonsAgainst: ['Probable ankle — could limit mobility', 'Foul trouble risk in physical game'], flags: ['Probable — knee'] },
  { id: 'p3', player: 'RJ Davis', team: 'UNC', opp: 'Duke', prop: 'Assists', line: 5.5, model: 6.2, edge: 4.8, confidence: 62, side: 'over' as const, risk: 'medium' as const, recommendation: 'lean' as const, movement: 'stable' as const, book: 'DraftKings', bestBook: 'Caesars', bestLine: 5, last5: [7, 4, 8, 5, 6], seasonAvg: 5.8, volatility: 'medium' as const, overHit: 60, minutes: 36, usage: 22.4, reasonsFor: ['High-tempo game — more possessions', 'Davis primary ball handler', '5+ in 4 of last 5'], reasonsAgainst: ['Duke forces turnovers — 12th in TO rate', 'Rivalry intensity — tighter play'], flags: [] },
  { id: 'p4', player: 'Jamal Shead', team: 'Houston', opp: 'Kansas', prop: 'Points', line: 12.5, model: 11.2, edge: -4.2, confidence: 38, side: 'under' as const, risk: 'medium' as const, recommendation: 'pass' as const, movement: 'down' as const, book: 'Caesars', bestBook: 'Caesars', bestLine: 12.5, last5: [14, 8, 16, 10, 12], seasonAvg: 12.8, volatility: 'high' as const, overHit: 44, minutes: 34, usage: 18.2, reasonsFor: [], reasonsAgainst: ['Low-tempo game limits possessions', 'Kansas defense elite — 8th overall', 'Shead inconsistent scorer'], flags: [] },
  { id: 'p5', player: 'Donovan Clingan', team: 'UConn', opp: 'Nova', prop: 'Rebounds', line: 8.5, model: 9.8, edge: 5.2, confidence: 66, side: 'over' as const, risk: 'low' as const, recommendation: 'lean' as const, movement: 'up' as const, book: 'FanDuel', bestBook: 'BetMGM', bestLine: 8, last5: [10, 8, 12, 9, 11], seasonAvg: 9.4, volatility: 'low' as const, overHit: 66, minutes: 28, usage: 24.6, reasonsFor: ['Nova undersized — rebounding mismatch', 'Clingan 8+ in 4 of last 5', 'UConn dominates paint'], reasonsAgainst: ['Limited minutes if blowout — 28 avg'], flags: [] },
  { id: 'p6', player: 'Tyler Kolek', team: 'Marquette', opp: 'Creighton', prop: 'PRA', line: 24.5, model: 26.8, edge: 4.6, confidence: 64, side: 'over' as const, risk: 'medium' as const, recommendation: 'lean' as const, movement: 'stable' as const, book: 'DraftKings', bestBook: 'FanDuel', bestLine: 24, last5: [28, 22, 30, 24, 27], seasonAvg: 26.2, volatility: 'medium' as const, overHit: 62, minutes: 36, usage: 24.8, reasonsFor: ['Kolek elite all-around — 24+ in 4 of 5', 'Even game — high minutes expected', 'Creighton 44th defending PG PRA'], reasonsAgainst: ['Coin-flip game — anything can happen'], flags: [] },
];

const bestEdges = [...teamBoard.filter(g => g.edge > 2.5).map(g => ({ id: g.id, player: g.matchup, prop: 'Spread', side: 'away' as const, line: g.spread, model: g.model, edge: g.edge, confidence: g.confidence, risk: g.risk, book: g.bestBook, simHit: Math.round(50 + g.edge * 3.5), signal: g.signal })), ...playerProps.filter(p => p.edge > 3).map(p => ({ id: p.id, player: p.player, prop: p.prop, side: p.side, line: p.line, model: p.model, edge: p.edge, confidence: p.confidence, risk: p.risk, book: p.bestBook, simHit: p.overHit, signal: p.recommendation }))].sort((a, b) => b.edge * b.confidence - a.edge * a.confidence).slice(0, 8);

const lineDiscrepancies = [
  { id: '1', market: 'Duke @ UNC Spread', bestOver: { line: -2, book: 'DraftKings' }, bestUnder: { line: -3, book: 'BetMGM' }, consensus: -2.5, diff: 1.0 },
  { id: '2', market: 'Edey Points', bestOver: { line: 22.5, book: 'BetMGM' }, bestUnder: { line: 24.5, book: 'FanDuel' }, consensus: 23.5, diff: 2.0 },
  { id: '3', market: 'UConn @ Nova Spread', bestOver: { line: -8, book: 'DraftKings' }, bestUnder: { line: -9.5, book: 'Caesars' }, consensus: -8.5, diff: 1.5 },
  { id: '4', market: 'HOU @ KU Total', bestOver: { line: 137.5, book: 'FanDuel' }, bestUnder: { line: 140, book: 'BetMGM' }, consensus: 138.5, diff: 2.5 },
];

const simulations = [
  { id: '1', label: 'UConn Spread -8.5', line: 8.5, mean: 11.2, median: 10, overPct: 68, underPct: 32, floor: -4, ceiling: 28, ev: '+2.2u' },
  { id: '2', label: 'Edey Points', line: 22.5, mean: 24.6, median: 24, overPct: 66, underPct: 34, floor: 8, ceiling: 38, ev: '+1.8u' },
  { id: '3', label: 'McCain Points', line: 18.5, mean: 20.8, median: 20, overPct: 64, underPct: 36, floor: 6, ceiling: 34, ev: '+1.4u' },
  { id: '4', label: 'Duke Spread -2.5', line: 2.5, mean: 4.2, median: 4, overPct: 62, underPct: 38, floor: -12, ceiling: 22, ev: '+1.1u' },
];

const MovementIcon = ({ dir }: { dir: string }) => {
  if (dir === 'up') return <TrendingUp className="h-3 w-3 text-positive" />;
  if (dir === 'down') return <TrendingDown className="h-3 w-3 text-negative" />;
  return <Minus className="h-3 w-3 text-muted-foreground" />;
};

const VolatilityBadge = ({ level }: { level: string }) => (
  <span className={`inline-flex items-center gap-1 text-[10px] font-bold uppercase px-2 py-1 rounded border ${level === 'high' ? 'bg-negative/20 text-negative border-negative/30 animate-pulse' : level === 'medium' ? 'bg-caution/15 text-caution border-caution/25' : 'bg-positive/10 text-positive border-positive/20'}`}>
    {level === 'high' && <AlertTriangle className="h-3 w-3" />}
    {level === 'medium' && <AlertTriangle className="h-2.5 w-2.5" />}
    {level} variance
  </span>
);

function PropDetail({ p }: { p: typeof playerProps[0] }) {
  return (
    <div className="bg-muted/20 border-t border-border/30 px-4 py-4 space-y-4">
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4 sm:gap-2 lg:gap-3 sm:gap-4">
        <div className="space-y-2">
          <h4 className="text-[10px] uppercase tracking-widest text-muted-foreground font-semibold">Context</h4>
          <div className="grid grid-cols-2 gap-1.5 text-xs">
            <div className="bg-card rounded p-2 border border-border/50"><span className="text-muted-foreground block text-[10px]">Szn Avg</span><span className="font-semibold tabular-nums">{p.seasonAvg}</span></div>
            <div className="bg-card rounded p-2 border border-border/50"><span className="text-muted-foreground block text-[10px]">Minutes</span><span className="font-semibold tabular-nums">{p.minutes}</span></div>
            <div className="bg-card rounded p-2 border border-border/50"><span className="text-muted-foreground block text-[10px]">Usage</span><span className="font-semibold tabular-nums">{p.usage}%</span></div>
            <div className="bg-card rounded p-2 border border-border/50"><span className="text-muted-foreground block text-[10px]">Over Hit</span><span className="font-semibold tabular-nums">{p.overHit}%</span></div>
          </div>
        </div>
        <div className="space-y-2">
          <h4 className="text-[10px] uppercase tracking-widest text-muted-foreground font-semibold">Last 5 Games</h4>
          <div className="flex items-end gap-1 h-14">
            {p.last5.map((val, i) => {
              const max = Math.max(...p.last5);
              const hit = val > p.line;
              return (
                <div key={i} className="flex-1 flex flex-col items-center gap-0.5">
                  <div className={`w-full rounded-sm ${hit ? 'bg-positive/60' : 'bg-negative/40'}`} style={{ height: `${(val / max) * 100}%`, minHeight: 4 }} />
                  <span className="text-[9px] tabular-nums text-muted-foreground">{val}</span>
                </div>
              );
            })}
          </div>
        </div>
        <div className="space-y-2">
          <h4 className="text-[10px] uppercase tracking-widest text-muted-foreground font-semibold flex items-center gap-1"><span className="text-positive">✓</span> Reasons For</h4>
          <ul className="text-[11px] space-y-0.5 text-muted-foreground">{p.reasonsFor.map((r, i) => <li key={i} className="flex gap-1"><span className="text-positive shrink-0">+</span>{r}</li>)}</ul>
        </div>
        <div className="space-y-2">
          <h4 className="text-[10px] uppercase tracking-widest text-muted-foreground font-semibold flex items-center gap-1"><span className="text-negative">✗</span> Reasons Against</h4>
          <ul className="text-[11px] space-y-0.5 text-muted-foreground">{p.reasonsAgainst.map((r, i) => <li key={i} className="flex gap-1"><span className="text-negative shrink-0">−</span>{r}</li>)}</ul>
          {p.flags.length > 0 && <div className="mt-2">{p.flags.map((f, i) => <div key={i} className="text-[10px] text-caution flex items-center gap-1"><AlertTriangle className="h-3 w-3" />{f}</div>)}</div>}
        </div>
      </div>
    </div>
  );
}

export default function NCAABDashboard() {
  const [expandedProp, setExpandedProp] = useState<string | null>(null);
  const [expandedGame, setExpandedGame] = useState<string | null>(null);
  const [propFilter, setPropFilter] = useState('All');
  const [whyData, setWhyData] = useState<WhyBetData | null>(null);
  const propTypes = ['All', 'Points', 'Rebounds', 'Assists', 'PRA'];
  const { alerts, processGames, clearAlerts, lastRefresh, gameCount, officialPlaysToday, aPlays, bPlays } = useEdgeAlerts();

  // Data now flows from Supabase odds_snapshots (populated by pull-odds edge function)

  const openWhyNCAAB = (p: { player: string; team?: string; prop: string; side: string; line: number; model: number; edge: number; confidence: number; risk: string; book: string; simHit?: number; reasonsFor?: string[]; reasonsAgainst?: string[] }) => {
    setWhyData({
      player: p.player, team: p.team ?? '', prop: p.prop, side: p.side as 'over' | 'under', line: p.line,
      book: p.book, modelProjection: p.model, edge: p.edge,
      confidence: p.confidence, risk: p.risk as 'low' | 'medium' | 'high',
      recommendation: p.edge > 5 ? 'strong' : p.edge > 2 ? 'lean' : 'pass',
      simHitRate: p.simHit,
      reasonsFor: p.reasonsFor ?? [`Model projects ${p.model} vs line ${p.line}`],
      reasonsAgainst: p.reasonsAgainst ?? ['College markets = higher variance'],
    });
  };

  return (
    <div className="space-y-6">
      {whyData && <WhyThisBet data={whyData} onClose={() => setWhyData(null)} />}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 sm:gap-0">
        <div>
          <div className="flex items-center gap-2 flex-wrap">
            <h1 className="text-lg sm:text-xl font-bold tracking-tight">NCAAB Research Terminal</h1>
            <SeasonBadge sport="ncaab" />
          </div>
          <p className="text-xs text-muted-foreground mt-0.5">College Basketball · Saturday Slate</p>
        </div>
        <div className="flex items-center gap-2">
          <VolatilityBadge level="high" />
          <span className="text-[10px] text-muted-foreground">Tempo + efficiency = edge in college hoops</span>
        </div>
      </div>

      {/* ─── LIVE SYSTEM ─── */}
      <AutomationOverview lastRefresh={lastRefresh} gameCount={gameCount} alertCount={alerts.length} officialPlays={officialPlaysToday} aPlays={aPlays} bPlays={bPlays} />
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-3 sm:gap-4">
        <div className="space-y-2 sm:space-y-3 md:space-y-4">
          <DbAlertsPanel sportKey="basketball_ncaab" />
          <EdgeAlertsPanel alerts={alerts} onClear={clearAlerts} />
        </div>
        <LiveOddsPanel onGamesLoaded={processGames} sportKey="basketball_ncaab" />
      </div>

      {/* Game Slate */}
      <div>
        <h2 className="text-xs font-semibold uppercase tracking-widest text-muted-foreground mb-3">Today's Slate</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-2 lg:gap-3">
          {ncaabGames.map(g => (
            <div key={g.id} className="bg-card border border-border/60 rounded-lg p-3 space-y-2">
              <div className="flex justify-between items-start">
                <div><div className="text-sm font-semibold">{g.away}</div><div className="text-sm text-muted-foreground">@ {g.home}</div></div>
                <span className="text-[10px] text-muted-foreground">{g.time}</span>
              </div>
              <div className="flex gap-2 text-[10px]">
                <span className="bg-muted px-1 py-0.5 sm:px-1.5 rounded text-foreground font-medium tabular-nums">{g.spread}</span>
                <span className="bg-muted px-1 py-0.5 sm:px-1.5 rounded text-muted-foreground tabular-nums">O/U {g.total}</span>
              </div>
              <div className="grid grid-cols-3 gap-1 text-[10px]">
                <div className="bg-muted/50 rounded px-1.5 py-1"><span className="text-muted-foreground">Tempo</span> <span className="text-foreground font-medium tabular-nums">{g.tempo}</span></div>
                <div className="bg-muted/50 rounded px-1.5 py-1"><span className="text-muted-foreground">ORtg</span> <span className="text-foreground font-medium tabular-nums">{g.awayOrtg}</span></div>
                <div className="bg-muted/50 rounded px-1.5 py-1"><span className="text-muted-foreground">DRtg</span> <span className="text-foreground font-medium tabular-nums">{g.homeDrtg}</span></div>
              </div>
              {g.injuries.length > 0 && <div className="text-[10px] text-caution flex items-center gap-1"><AlertTriangle className="h-3 w-3" />{g.injuries[0]}</div>}
              <div className="text-[10px] text-muted-foreground">{g.propCount} props tracked</div>
            </div>
          ))}
        </div>
      </div>

      {/* Best Edges */}
      <div>
        <div className="flex items-center gap-2 mb-3"><Zap className="h-4 w-4 text-caution" /><h2 className="text-xs font-semibold uppercase tracking-widest text-muted-foreground">Best NCAAB Edges Today</h2></div>
        <div className="bg-card border border-border/60 rounded-lg overflow-hidden">
          <table className="w-full text-xs">
            <thead><tr className="border-b border-border/40 text-[10px] uppercase tracking-widest text-muted-foreground">
              <th className="text-left py-2 px-3">Play</th><th className="text-left py-2 px-3">Prop</th><th className="text-center py-2 px-3">Side</th><th className="text-center py-2 px-3">Line</th><th className="text-center py-2 px-3">Model</th><th className="text-center py-2 px-3">Edge</th><th className="text-center py-2 px-3">Conf</th><th className="text-center py-2 px-3">Sim</th><th className="text-center py-2 px-3">Signal</th><th className="text-center py-2 px-3">Book</th>
            </tr></thead>
            <tbody>{bestEdges.map(e => (
              <tr key={e.id} className="border-b border-border/20 hover:bg-muted/30">
                <td className="py-2 px-3 font-medium">{e.player}</td><td className="py-2 px-3 text-muted-foreground">{e.prop}</td>
                <td className="py-2 px-3 text-center"><span className={`text-[10px] font-bold uppercase ${e.side === 'over' || e.side === 'away' ? 'text-positive' : 'text-negative'}`}>{e.side}</span></td>
                <td className="py-2 px-3 text-center tabular-nums">{e.line}</td><td className="py-2 px-3 text-center tabular-nums font-semibold">{e.model}</td>
                <td className="py-2 px-3 text-center"><EdgeDisplay value={e.edge} /></td><td className="py-2 px-3 text-center"><ConfidenceBar value={e.confidence} /></td>
                <td className="py-2 px-3 text-center tabular-nums font-medium">{e.simHit}%</td><td className="py-2 px-3 text-center"><StatusBadge type={e.signal} /></td>
                <td className="py-2 px-3 text-center text-muted-foreground">{e.book}</td>
              </tr>
            ))}</tbody>
          </table>
        </div>
      </div>

      {/* Team Board */}
      <div>
        <h2 className="text-xs font-semibold uppercase tracking-widest text-muted-foreground mb-3">Team Betting Board</h2>
        <div className="bg-card border border-border/60 rounded-lg overflow-hidden">
          <table className="w-full text-xs">
            <thead><tr className="border-b border-border/40 text-[10px] uppercase tracking-widest text-muted-foreground">
              <th className="text-left py-2 px-3">Matchup</th><th className="text-center py-2 px-3">Spread</th><th className="text-center py-2 px-3">Model</th><th className="text-center py-2 px-3">Edge</th><th className="text-center py-2 px-3">Total</th><th className="text-center py-2 px-3">Tempo</th><th className="text-center py-2 px-3">Conf</th><th className="text-center py-2 px-3">Vol</th><th className="text-center py-2 px-3">Signal</th><th className="text-center py-2 px-3">Best Book</th><th className="text-center py-2 px-3"><TrendingUp className="h-3 w-3 mx-auto" /></th>
            </tr></thead>
            <tbody>{teamBoard.map(g => (
              <Fragment key={g.id}>
                <tr className="border-b border-border/20 hover:bg-muted/30 cursor-pointer transition-colors" onClick={() => setExpandedGame(expandedGame === g.id ? null : g.id)}>
                  <td className="py-2 px-3 font-medium flex items-center gap-1.5">{expandedGame === g.id ? <ChevronDown className="h-3 w-3" /> : <ChevronRight className="h-3 w-3 text-muted-foreground" />}{g.matchup}</td>
                  <td className="py-2 px-3 text-center tabular-nums font-semibold">{g.spread}</td><td className="py-2 px-3 text-center tabular-nums">{g.model}</td>
                  <td className="py-2 px-3 text-center"><EdgeDisplay value={g.edge} /></td><td className="py-2 px-3 text-center tabular-nums">{g.total}</td>
                  <td className="py-2 px-3 text-center text-muted-foreground">{g.tempoNote.split('—')[0].trim()}</td>
                  <td className="py-2 px-3 text-center"><ConfidenceBar value={g.confidence} /></td><td className="py-2 px-3 text-center"><VolatilityBadge level={g.volatility} /></td>
                  <td className="py-2 px-3 text-center"><StatusBadge type={g.signal} /></td><td className="py-2 px-3 text-center text-muted-foreground text-[10px]">{g.bestBook} ({g.bestSpread})</td>
                  <td className="py-2 px-3 text-center"><MovementIcon dir={g.movement} /></td>
                </tr>
                {expandedGame === g.id && (
                  <tr><td colSpan={11}>
                    <div className="bg-muted/20 border-t border-border/30 px-4 py-3 grid grid-cols-2 sm:grid-cols-4 gap-3 text-[10px] sm:text-[11px]">
                      <div className="bg-card rounded p-2 border border-border/50"><span className="text-[10px] text-muted-foreground block">Tempo Note</span><span className="text-foreground">{g.tempoNote}</span></div>
                      <div className="bg-card rounded p-2 border border-border/50"><span className="text-[10px] text-muted-foreground block">ORtg Diff</span><span className="text-foreground font-medium tabular-nums">+{g.ortgDiff}</span></div>
                      <div className="bg-card rounded p-2 border border-border/50"><span className="text-[10px] text-muted-foreground block">Rotation Depth</span><span className="text-foreground">8-man rotation typical</span></div>
                      <div className="bg-card rounded p-2 border border-border/50"><span className="text-[10px] text-muted-foreground block">Coaching Style</span><span className="text-foreground">Aggressive on-ball pressure</span></div>
                    </div>
                  </td></tr>
                )}
              </Fragment>
            ))}</tbody>
          </table>
        </div>
      </div>

      {/* Player Props */}
      <div>
        <div className="flex items-center justify-between mb-3">
          <h2 className="text-xs font-semibold uppercase tracking-widest text-muted-foreground">Player Prop Board</h2>
          <div className="flex gap-1">{propTypes.map(t => (<button key={t} onClick={() => setPropFilter(t)} className={`text-[10px] px-2 py-1 rounded transition-colors ${propFilter === t ? 'bg-primary/20 text-primary font-semibold' : 'text-muted-foreground hover:text-foreground'}`}>{t}</button>))}</div>
        </div>
        <div className="bg-card border border-border/60 rounded-lg overflow-hidden">
          <table className="w-full text-xs">
            <thead><tr className="border-b border-border/40 text-[10px] uppercase tracking-widest text-muted-foreground">
              <th className="text-left py-2 px-3">Player</th><th className="text-left py-2 px-3">Team</th><th className="text-left py-2 px-3">Opp</th><th className="text-left py-2 px-3">Prop</th><th className="text-center py-2 px-3">Side</th><th className="text-center py-2 px-3">Line</th><th className="text-center py-2 px-3">Model</th><th className="text-center py-2 px-3">Edge</th><th className="text-center py-2 px-3">Conf</th><th className="text-center py-2 px-3">Min</th><th className="text-center py-2 px-3">Usg</th><th className="text-center py-2 px-3">Signal</th><th className="text-center py-2 px-3"><TrendingUp className="h-3 w-3 mx-auto" /></th>
            </tr></thead>
            <tbody>{playerProps.filter(p => propFilter === 'All' || p.prop === propFilter).map(p => (
              <Fragment key={p.id}>
                <tr className="border-b border-border/20 hover:bg-muted/30 cursor-pointer transition-colors" onClick={() => setExpandedProp(expandedProp === p.id ? null : p.id)}>
                  <td className="py-2 px-3 font-medium flex items-center gap-1.5">{expandedProp === p.id ? <ChevronDown className="h-3 w-3" /> : <ChevronRight className="h-3 w-3 text-muted-foreground" />}{p.player}</td>
                  <td className="py-2 px-3 text-muted-foreground">{p.team}</td><td className="py-2 px-3 text-muted-foreground">{p.opp}</td><td className="py-2 px-3">{p.prop}</td>
                  <td className="py-2 px-3 text-center"><span className={`text-[10px] font-bold uppercase ${p.side === 'over' ? 'text-positive' : 'text-negative'}`}>{p.side}</span></td>
                  <td className="py-2 px-3 text-center tabular-nums font-semibold">{p.line}</td><td className="py-2 px-3 text-center tabular-nums font-semibold">{p.model}</td>
                  <td className="py-2 px-3 text-center"><EdgeDisplay value={p.edge} /></td><td className="py-2 px-3 text-center"><ConfidenceBar value={p.confidence} /></td>
                  <td className="py-2 px-3 text-center tabular-nums text-muted-foreground">{p.minutes}</td><td className="py-2 px-3 text-center tabular-nums text-muted-foreground">{p.usage}%</td>
                  <td className="py-2 px-3 text-center"><StatusBadge type={p.recommendation} /></td><td className="py-2 px-3 text-center"><MovementIcon dir={p.movement} /></td>
                </tr>
                {expandedProp === p.id && <tr><td colSpan={13}><PropDetail p={p} /></td></tr>}
              </Fragment>
            ))}</tbody>
          </table>
        </div>
      </div>

      {/* Line Shopping + Simulations */}
      <div className="grid grid-cols-2 gap-3 sm:gap-4">
        <div>
          <h2 className="text-xs font-semibold uppercase tracking-widest text-muted-foreground mb-3">Line Shopping</h2>
          <div className="bg-card border border-border/60 rounded-lg overflow-hidden">
            <table className="w-full text-xs">
              <thead><tr className="border-b border-border/40 text-[10px] uppercase tracking-widest text-muted-foreground">
                <th className="text-left py-2 px-3">Market</th><th className="text-center py-2 px-3">Best Over</th><th className="text-center py-2 px-3">Consensus</th><th className="text-center py-2 px-3">Best Under</th><th className="text-center py-2 px-3">Diff</th>
              </tr></thead>
              <tbody>{lineDiscrepancies.map(l => (
                <tr key={l.id} className="border-b border-border/20 hover:bg-muted/30">
                  <td className="py-2 px-3 font-medium">{l.market}</td>
                  <td className="py-2 px-3 text-center"><span className="text-positive font-semibold tabular-nums">{l.bestOver.line}</span><span className="text-muted-foreground text-[10px] ml-1">{l.bestOver.book}</span></td>
                  <td className="py-2 px-3 text-center tabular-nums">{l.consensus}</td>
                  <td className="py-2 px-3 text-center"><span className="text-negative font-semibold tabular-nums">{l.bestUnder.line}</span><span className="text-muted-foreground text-[10px] ml-1">{l.bestUnder.book}</span></td>
                  <td className="py-2 px-3 text-center"><span className={`font-bold tabular-nums ${l.diff >= 2 ? 'text-caution' : 'text-muted-foreground'}`}>{l.diff.toFixed(1)}</span></td>
                </tr>
              ))}</tbody>
            </table>
          </div>
        </div>
        <div>
          <h2 className="text-xs font-semibold uppercase tracking-widest text-muted-foreground mb-3">Simulation Snapshots</h2>
          <div className="bg-card border border-border/60 rounded-lg overflow-hidden">
            <table className="w-full text-xs">
              <thead><tr className="border-b border-border/40 text-[10px] uppercase tracking-widest text-muted-foreground">
                <th className="text-left py-2 px-3">Prop</th><th className="text-center py-2 px-3">Line</th><th className="text-center py-2 px-3">Mean</th><th className="text-center py-2 px-3">Over%</th><th className="text-center py-2 px-3">Range</th><th className="text-center py-2 px-3">EV</th>
              </tr></thead>
              <tbody>{simulations.map(s => (
                <tr key={s.id} className="border-b border-border/20 hover:bg-muted/30">
                  <td className="py-2 px-3 font-medium">{s.label}</td><td className="py-2 px-3 text-center tabular-nums">{s.line}</td><td className="py-2 px-3 text-center tabular-nums font-semibold">{s.mean}</td>
                  <td className="py-2 px-3 text-center"><span className={`font-bold tabular-nums ${s.overPct >= 60 ? 'text-positive' : s.overPct <= 40 ? 'text-negative' : 'text-foreground'}`}>{s.overPct}%</span></td>
                  <td className="py-2 px-3 text-center tabular-nums text-muted-foreground">{s.floor}–{s.ceiling}</td>
                  <td className="py-2 px-3 text-center"><span className={`font-bold tabular-nums ${s.ev.startsWith('+') ? 'text-positive' : 'text-negative'}`}>{s.ev}</span></td>
                </tr>
              ))}</tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
}
