import { useState, Fragment } from 'react';
import { StatusBadge, ConfidenceBar, EdgeDisplay } from '@/components/StatusBadge';
import { TrendingUp, TrendingDown, Minus, ChevronDown, ChevronRight, AlertTriangle, Clock, Zap, Shield, Eye, BarChart3 } from 'lucide-react';

/* ─── MOCK DATA ─── */

const nbaGames = [
  { id: '1', away: 'BOS', home: 'MIA', time: '7:30 PM ET', spread: 'BOS -4.5', total: 213.5, pace: 101.2, injuries: ['Jimmy Butler (GTD — knee)', 'Kristaps Porziņģis (OUT — calf)'], propCount: 42, note: 'MIA shorthanded — usage shifts to Bam/Herro' },
  { id: '2', away: 'DEN', home: 'LAL', time: '10:00 PM ET', spread: 'DEN -2', total: 224.5, pace: 99.8, injuries: ['Anthony Davis (Probable — back)'], propCount: 38, note: 'LAL on B2B — blowout risk favors DEN starters' },
  { id: '3', away: 'MIN', home: 'OKC', time: '8:00 PM ET', spread: 'OKC -3', total: 218, pace: 100.4, injuries: ['Chet Holmgren (OUT — hip)'], propCount: 35, note: 'Elite defensive matchup — expect lower totals' },
];

const nbaProps = [
  { id: '1', player: 'Jayson Tatum', team: 'BOS', opp: 'MIA', prop: 'Points', line: 27.5, model: 29.8, edge: 5.2, confidence: 72, side: 'over' as const, book: 'DraftKings', bestBook: 'FanDuel', bestLine: 27.0, minutes: 36.2, usage: 31.4, pace: 103.2, oppDefRk: 8, risk: 'medium' as const, recommendation: 'lean' as const, movement: 'up' as const, recentAvg: 28.6, last5: [31, 24, 33, 27, 29], last10: [31,24,33,27,29,26,32,28,30,25], seasonAvg: 27.8, b2b: false, foulRisk: false, blowoutRisk: false, defMatchup: 'Caleb Martin', overHit: 64, underHit: 36 },
  { id: '2', player: 'Nikola Jokić', team: 'DEN', opp: 'LAL', prop: 'PRA', line: 42.5, model: 46.1, edge: 6.8, confidence: 78, side: 'over' as const, book: 'FanDuel', bestBook: 'BetMGM', bestLine: 42.0, minutes: 34.8, usage: 29.2, pace: 99.8, oppDefRk: 15, risk: 'low' as const, recommendation: 'strong' as const, movement: 'down' as const, recentAvg: 45.2, last5: [48, 41, 52, 39, 46], last10: [48,41,52,39,46,44,50,38,47,43], seasonAvg: 44.6, b2b: false, foulRisk: false, blowoutRisk: false, defMatchup: 'AD/Vanderbilt', overHit: 68, underHit: 32 },
  { id: '3', player: 'Jaylen Brown', team: 'BOS', opp: 'MIA', prop: 'Rebounds', line: 5.5, model: 6.4, edge: 6.1, confidence: 66, side: 'over' as const, book: 'BetMGM', bestBook: 'Caesars', bestLine: 5.5, minutes: 35.1, usage: 27.8, pace: 103.2, oppDefRk: 12, risk: 'medium' as const, recommendation: 'lean' as const, movement: 'stable' as const, recentAvg: 6.0, last5: [7, 5, 8, 4, 6], last10: [7,5,8,4,6,7,5,6,8,5], seasonAvg: 5.9, b2b: false, foulRisk: false, blowoutRisk: false, defMatchup: 'Haywood Highsmith', overHit: 62, underHit: 38 },
  { id: '4', player: 'Bam Adebayo', team: 'MIA', opp: 'BOS', prop: 'Assists', line: 3.5, model: 4.5, edge: 8.3, confidence: 74, side: 'over' as const, book: 'Caesars', bestBook: 'Caesars', bestLine: 3.5, minutes: 34.5, usage: 22.1, pace: 97.4, oppDefRk: 5, risk: 'low' as const, recommendation: 'strong' as const, movement: 'stable' as const, recentAvg: 4.8, last5: [5, 4, 6, 3, 5], last10: [5,4,6,3,5,4,5,6,3,4], seasonAvg: 4.2, b2b: false, foulRisk: false, blowoutRisk: false, defMatchup: 'Al Horford', overHit: 72, underHit: 28 },
  { id: '5', player: 'LeBron James', team: 'LAL', opp: 'DEN', prop: 'Points', line: 25.5, model: 24.2, edge: -3.1, confidence: 38, side: 'under' as const, book: 'ESPN BET', bestBook: 'ESPN BET', bestLine: 25.5, minutes: 33.0, usage: 28.5, pace: 99.8, oppDefRk: 6, risk: 'high' as const, recommendation: 'pass' as const, movement: 'up' as const, recentAvg: 23.8, last5: [22, 28, 19, 25, 24], last10: [22,28,19,25,24,21,26,23,20,27], seasonAvg: 25.1, b2b: true, foulRisk: false, blowoutRisk: true, defMatchup: 'Aaron Gordon', overHit: 42, underHit: 58 },
  { id: '6', player: 'Anthony Edwards', team: 'MIN', opp: 'OKC', prop: 'Threes', line: 3.5, model: 3.9, edge: 4.2, confidence: 61, side: 'over' as const, book: 'DraftKings', bestBook: 'FanDuel', bestLine: 3.5, minutes: 36.5, usage: 32.1, pace: 100.4, oppDefRk: 3, risk: 'medium' as const, recommendation: 'lean' as const, movement: 'stable' as const, recentAvg: 3.4, last5: [4, 2, 5, 3, 3], last10: [4,2,5,3,3,4,2,3,5,3], seasonAvg: 3.2, b2b: false, foulRisk: false, blowoutRisk: false, defMatchup: 'Lu Dort', overHit: 58, underHit: 42 },
  { id: '7', player: 'Shai Gilgeous-Alexander', team: 'OKC', opp: 'MIN', prop: 'Points', line: 30.5, model: 32.4, edge: 4.6, confidence: 69, side: 'over' as const, book: 'BetMGM', bestBook: 'DraftKings', bestLine: 30.0, minutes: 35.2, usage: 33.8, pace: 100.4, oppDefRk: 4, risk: 'low' as const, recommendation: 'lean' as const, movement: 'up' as const, recentAvg: 31.8, last5: [34, 29, 36, 28, 31], last10: [34,29,36,28,31,33,27,35,30,32], seasonAvg: 31.2, b2b: false, foulRisk: false, blowoutRisk: false, defMatchup: 'Jaden McDaniels', overHit: 63, underHit: 37 },
  { id: '8', player: 'Karl-Anthony Towns', team: 'MIN', opp: 'OKC', prop: 'Rebounds', line: 9.5, model: 8.2, edge: -5.8, confidence: 34, side: 'under' as const, book: 'Caesars', bestBook: 'Caesars', bestLine: 9.5, minutes: 33.0, usage: 24.5, pace: 100.4, oppDefRk: 3, risk: 'high' as const, recommendation: 'pass' as const, movement: 'stable' as const, recentAvg: 8.4, last5: [7, 10, 8, 9, 8], last10: [7,10,8,9,8,7,11,8,9,7], seasonAvg: 8.8, b2b: false, foulRisk: true, blowoutRisk: false, defMatchup: 'Isaiah Hartenstein', overHit: 38, underHit: 62 },
  { id: '9', player: 'Tyler Herro', team: 'MIA', opp: 'BOS', prop: 'Points', line: 22.5, model: 24.8, edge: 5.9, confidence: 67, side: 'over' as const, book: 'FanDuel', bestBook: 'BetMGM', bestLine: 22.0, minutes: 35.8, usage: 29.4, pace: 97.4, oppDefRk: 5, risk: 'medium' as const, recommendation: 'lean' as const, movement: 'up' as const, recentAvg: 24.2, last5: [26, 22, 28, 20, 25], last10: [26,22,28,20,25,24,27,21,23,26], seasonAvg: 23.4, b2b: false, foulRisk: false, blowoutRisk: false, defMatchup: 'Derrick White', overHit: 64, underHit: 36 },
  { id: '10', player: 'Jamal Murray', team: 'DEN', opp: 'LAL', prop: 'Assists', line: 6.5, model: 7.4, edge: 5.1, confidence: 64, side: 'over' as const, book: 'DraftKings', bestBook: 'Caesars', bestLine: 6.5, minutes: 33.4, usage: 24.8, pace: 99.8, oppDefRk: 15, risk: 'low' as const, recommendation: 'lean' as const, movement: 'stable' as const, recentAvg: 7.0, last5: [8, 6, 9, 5, 7], last10: [8,6,9,5,7,7,8,5,6,8], seasonAvg: 6.8, b2b: false, foulRisk: false, blowoutRisk: false, defMatchup: "D'Angelo Russell", overHit: 62, underHit: 38 },
];

const bestEdges = nbaProps
  .filter(p => p.edge > 0)
  .sort((a, b) => b.edge * b.confidence - a.edge * a.confidence)
  .slice(0, 5);

const lineDiscrepancies = [
  { id: '1', player: 'Jokić', market: 'PRA', bestOver: { line: 42.0, book: 'BetMGM' }, bestUnder: { line: 43.5, book: 'DraftKings' }, consensus: 42.5, diff: 1.5 },
  { id: '2', player: 'Tatum', market: 'Points', bestOver: { line: 27.0, book: 'FanDuel' }, bestUnder: { line: 28.5, book: 'Caesars' }, consensus: 27.5, diff: 1.5 },
  { id: '3', player: 'SGA', market: 'Points', bestOver: { line: 30.0, book: 'DraftKings' }, bestUnder: { line: 31.5, book: 'BetMGM' }, consensus: 30.5, diff: 1.5 },
  { id: '4', player: 'Herro', market: 'Points', bestOver: { line: 22.0, book: 'BetMGM' }, bestUnder: { line: 23.5, book: 'FanDuel' }, consensus: 22.5, diff: 1.5 },
];

const simulations = [
  { id: '1', player: 'Jokić', prop: 'PRA', line: 42.5, mean: 45.8, median: 45, overPct: 68, underPct: 32, floor: 28, ceiling: 62 },
  { id: '2', player: 'Adebayo', prop: 'Assists', line: 3.5, mean: 4.4, median: 4, overPct: 72, underPct: 28, floor: 1, ceiling: 8 },
  { id: '3', player: 'Edwards', prop: 'Threes', line: 3.5, mean: 3.8, median: 4, overPct: 58, underPct: 42, floor: 0, ceiling: 7 },
  { id: '4', player: 'Herro', prop: 'Points', line: 22.5, mean: 24.6, median: 24, overPct: 66, underPct: 34, floor: 10, ceiling: 38 },
];

const MovementIcon = ({ dir }: { dir: string }) => {
  if (dir === 'up') return <TrendingUp className="h-3 w-3 text-positive" />;
  if (dir === 'down') return <TrendingDown className="h-3 w-3 text-negative" />;
  return <Minus className="h-3 w-3 text-muted-foreground" />;
};

/* ─── PLAYER DETAIL PANEL ─── */
function NBAPlayerDetail({ p }: { p: typeof nbaProps[0] }) {
  return (
    <div className="bg-muted/20 border-t border-border/30 px-4 py-4">
      <div className="grid grid-cols-5 gap-4">
        {/* Season & Game Context */}
        <div className="space-y-2">
          <h4 className="text-[10px] uppercase tracking-widest text-muted-foreground font-semibold">Season Context</h4>
          <div className="grid grid-cols-2 gap-1.5 text-xs">
            <div className="bg-card rounded p-2 border border-border/50">
              <span className="text-muted-foreground block text-[10px]">Min/G</span>
              <span className="font-semibold tabular-nums">{p.minutes}</span>
            </div>
            <div className="bg-card rounded p-2 border border-border/50">
              <span className="text-muted-foreground block text-[10px]">USG%</span>
              <span className="font-semibold tabular-nums">{p.usage}%</span>
            </div>
            <div className="bg-card rounded p-2 border border-border/50">
              <span className="text-muted-foreground block text-[10px]">Pace</span>
              <span className="font-semibold tabular-nums">{p.pace}</span>
            </div>
            <div className="bg-card rounded p-2 border border-border/50">
              <span className="text-muted-foreground block text-[10px]">Opp Def</span>
              <span className="font-semibold tabular-nums">#{p.oppDefRk}</span>
            </div>
            <div className="bg-card rounded p-2 border border-border/50">
              <span className="text-muted-foreground block text-[10px]">Szn Avg</span>
              <span className="font-semibold tabular-nums">{p.seasonAvg}</span>
            </div>
            <div className="bg-card rounded p-2 border border-border/50">
              <span className="text-muted-foreground block text-[10px]">L5 Avg</span>
              <span className="font-semibold tabular-nums">{p.recentAvg}</span>
            </div>
          </div>
        </div>

        {/* Last 5 */}
        <div className="space-y-2">
          <h4 className="text-[10px] uppercase tracking-widest text-muted-foreground font-semibold">Last 5 — {p.prop}</h4>
          <div className="flex items-end gap-1 h-16">
            {p.last5.map((val, i) => {
              const max = Math.max(...p.last5);
              const hit = val > p.line;
              return (
                <div key={i} className="flex-1 flex flex-col items-center gap-0.5">
                  <div
                    className={`w-full rounded-sm ${hit ? 'bg-positive/60' : 'bg-negative/40'}`}
                    style={{ height: `${(val / max) * 100}%`, minHeight: 4 }}
                  />
                  <span className="text-[9px] tabular-nums text-muted-foreground">{val}</span>
                </div>
              );
            })}
          </div>
          <div className="text-[10px] text-muted-foreground">
            Hit rate: <span className="font-medium text-foreground">{p.last5.filter(v => v > p.line).length}/5</span> · Line: {p.line}
          </div>
        </div>

        {/* Last 10 */}
        <div className="space-y-2">
          <h4 className="text-[10px] uppercase tracking-widest text-muted-foreground font-semibold">Last 10 — {p.prop}</h4>
          <div className="flex items-end gap-0.5 h-16">
            {p.last10.map((val, i) => {
              const max = Math.max(...p.last10);
              const hit = val > p.line;
              return (
                <div key={i} className="flex-1 flex flex-col items-center gap-0.5">
                  <div
                    className={`w-full rounded-sm ${hit ? 'bg-positive/50' : 'bg-negative/30'}`}
                    style={{ height: `${(val / max) * 100}%`, minHeight: 3 }}
                  />
                  <span className="text-[8px] tabular-nums text-muted-foreground">{val}</span>
                </div>
              );
            })}
          </div>
          <div className="text-[10px] text-muted-foreground">
            Hit rate: <span className="font-medium text-foreground">{p.last10.filter(v => v > p.line).length}/10</span>
          </div>
        </div>

        {/* Matchup */}
        <div className="space-y-2">
          <h4 className="text-[10px] uppercase tracking-widest text-muted-foreground font-semibold">Matchup Intel</h4>
          <div className="space-y-1.5 text-xs">
            <div className="flex justify-between"><span className="text-muted-foreground">Defender</span><span className="font-medium">{p.defMatchup}</span></div>
            <div className="flex justify-between"><span className="text-muted-foreground">Opp Def Rank</span><span className="font-medium">#{p.oppDefRk}</span></div>
            <div className="flex justify-between"><span className="text-muted-foreground">Pace Match</span><span className="font-medium">{p.pace > 102 ? 'Uptempo' : p.pace > 98 ? 'Average' : 'Slow'}</span></div>
            <div className="flex justify-between"><span className="text-muted-foreground">Role Stability</span><span className="font-medium text-positive">Stable</span></div>
          </div>
        </div>

        {/* Simulation + Flags */}
        <div className="space-y-2">
          <h4 className="text-[10px] uppercase tracking-widest text-muted-foreground font-semibold">Sim & Flags</h4>
          <div className="flex gap-1 h-4 mb-2">
            <div className="bg-positive/30 rounded-l flex items-center justify-center text-[9px] font-semibold tabular-nums text-positive" style={{ width: `${p.overHit}%` }}>O {p.overHit}%</div>
            <div className="bg-negative/30 rounded-r flex items-center justify-center text-[9px] font-semibold tabular-nums text-negative" style={{ width: `${p.underHit}%` }}>U {p.underHit}%</div>
          </div>
          <div className="space-y-1 text-xs">
            {p.b2b && <div className="flex items-center gap-1.5 text-caution"><AlertTriangle className="h-3 w-3" />Back-to-Back</div>}
            {p.blowoutRisk && <div className="flex items-center gap-1.5 text-caution"><AlertTriangle className="h-3 w-3" />Blowout Risk</div>}
            {p.foulRisk && <div className="flex items-center gap-1.5 text-caution"><AlertTriangle className="h-3 w-3" />Foul Trouble</div>}
            {!p.b2b && !p.blowoutRisk && !p.foulRisk && <div className="flex items-center gap-1.5 text-positive"><Shield className="h-3 w-3" />No flags detected</div>}
          </div>
        </div>
      </div>
    </div>
  );
}

/* ─── MAIN PAGE ─── */

export default function NBADashboard() {
  const [expandedRow, setExpandedRow] = useState<string | null>(null);
  const [propFilter, setPropFilter] = useState('All');

  const filteredProps = propFilter === 'All' ? nbaProps : nbaProps.filter(p => p.prop === propFilter);

  return (
    <div className="space-y-5 max-w-[1400px]">
      {/* Header */}
      <div className="flex items-end justify-between">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-xl font-bold tracking-tight">NBA Research Terminal</h1>
            <span className="text-[10px] font-semibold uppercase tracking-widest px-2 py-0.5 rounded bg-positive/15 text-positive">Active Season</span>
          </div>
          <p className="text-xs text-muted-foreground mt-0.5">{nbaGames.length} games · {nbaProps.length} tracked props · Playoffs through June</p>
        </div>
        <div className="flex gap-2">
          <button className="px-3 py-1.5 text-xs rounded bg-secondary text-secondary-foreground hover:bg-muted transition-colors">
            <Eye className="h-3 w-3 inline mr-1" />Watchlist
          </button>
        </div>
      </div>

      {/* Best Edges */}
      <div className="bg-card border border-border rounded-lg">
        <div className="px-4 py-3 border-b border-border flex items-center gap-2">
          <Zap className="h-3.5 w-3.5 text-positive" />
          <h2 className="text-sm font-semibold">Best NBA Edges Today</h2>
          <span className="text-[10px] tabular-nums text-muted-foreground ml-auto">{bestEdges.length} opportunities</span>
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
                <th className="text-left p-3 font-medium">Risk</th>
                <th className="text-left p-3 font-medium">Signal</th>
                <th className="text-left p-3 font-medium">Best Book</th>
              </tr>
            </thead>
            <tbody>
              {bestEdges.map((p) => (
                <tr key={p.id} className="border-b border-border/50 hover:bg-muted/30 transition-colors">
                  <td className="p-3"><span className="font-medium">{p.player}</span> <span className="text-[10px] text-muted-foreground">{p.team}</span></td>
                  <td className="p-3 text-muted-foreground">{p.prop}</td>
                  <td className="p-3"><span className={p.side === 'over' ? 'text-positive font-medium' : 'text-negative font-medium'}>{p.side.toUpperCase()}</span></td>
                  <td className="p-3 text-right tabular-nums">{p.line}</td>
                  <td className="p-3 text-right tabular-nums font-semibold">{p.model.toFixed(1)}</td>
                  <td className="p-3 text-right"><EdgeDisplay value={p.edge} /></td>
                  <td className="p-3"><ConfidenceBar value={p.confidence} /></td>
                  <td className="p-3 text-right tabular-nums text-xs font-medium text-positive">{p.overHit}%</td>
                  <td className="p-3"><StatusBadge type={p.risk} /></td>
                  <td className="p-3"><StatusBadge type={p.recommendation} /></td>
                  <td className="p-3 text-xs text-muted-foreground">{p.bestBook}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Today's Games */}
      <div className="grid md:grid-cols-3 gap-3">
        {nbaGames.map((g) => (
          <div key={g.id} className="bg-card border border-border rounded-lg p-4">
            <div className="flex items-center justify-between mb-2">
              <span className="text-[10px] uppercase tracking-wider text-muted-foreground">{g.time}</span>
              <span className="text-[10px] tabular-nums font-medium text-primary">{g.propCount} props</span>
            </div>
            <p className="font-semibold text-sm">{g.away} @ {g.home}</p>
            <div className="flex gap-3 mt-1.5 text-xs text-muted-foreground">
              <span>Spread: {g.spread}</span>
              <span>O/U: {g.total}</span>
              <span>Pace: {g.pace}</span>
            </div>
            <p className="text-[11px] text-muted-foreground mt-1.5 italic">{g.note}</p>
            {g.injuries.map((inj, i) => (
              <p key={i} className="text-[11px] text-caution mt-1 flex items-center gap-1">
                <AlertTriangle className="h-3 w-3 shrink-0" />{inj}
              </p>
            ))}
          </div>
        ))}
      </div>

      {/* Player Prop Board */}
      <div className="bg-card border border-border rounded-lg">
        <div className="flex items-center justify-between px-4 py-3 border-b border-border">
          <div className="flex items-center gap-2">
            <BarChart3 className="h-3.5 w-3.5 text-muted-foreground" />
            <h2 className="text-sm font-semibold">Player Prop Board</h2>
            <span className="text-[10px] tabular-nums text-muted-foreground">{filteredProps.length} props</span>
          </div>
          <div className="flex gap-1.5">
            {['All', 'Points', 'Rebounds', 'Assists', 'PRA', 'Threes'].map(f => (
              <button
                key={f}
                onClick={() => setPropFilter(f)}
                className={`px-2.5 py-1 text-[10px] rounded-md font-medium transition-colors ${propFilter === f ? 'bg-primary text-primary-foreground' : 'bg-secondary text-secondary-foreground hover:bg-muted'}`}
              >
                {f}
              </button>
            ))}
          </div>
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
                <th className="text-right p-3 font-medium">Min</th>
                <th className="text-right p-3 font-medium">USG%</th>
                <th className="text-center p-3 font-medium">Def Rk</th>
                <th className="text-right p-3 font-medium">L5 Avg</th>
                <th className="text-center p-3 font-medium">Move</th>
                <th className="text-left p-3 font-medium">Risk</th>
                <th className="text-left p-3 font-medium">Signal</th>
                <th className="text-left p-3 font-medium">Best Book</th>
              </tr>
            </thead>
            <tbody>
              {filteredProps.map((p) => (
                <Fragment key={p.id}>
                  <tr
                    className="border-b border-border/50 hover:bg-muted/30 transition-colors cursor-pointer"
                    onClick={() => setExpandedRow(expandedRow === p.id ? null : p.id)}
                  >
                    <td className="p-3 text-muted-foreground">
                      {expandedRow === p.id ? <ChevronDown className="h-3 w-3" /> : <ChevronRight className="h-3 w-3" />}
                    </td>
                    <td className="p-3"><span className="font-medium">{p.player}</span> <span className="text-[10px] text-muted-foreground">{p.team}</span></td>
                    <td className="p-3 text-xs text-muted-foreground">{p.opp}</td>
                    <td className="p-3 text-muted-foreground">{p.prop}</td>
                    <td className="p-3"><span className={p.side === 'over' ? 'text-positive font-medium' : 'text-negative font-medium'}>{p.side.toUpperCase()}</span></td>
                    <td className="p-3 text-right tabular-nums">{p.line}</td>
                    <td className="p-3 text-right tabular-nums font-semibold">{p.model.toFixed(1)}</td>
                    <td className="p-3 text-right"><EdgeDisplay value={p.edge} /></td>
                    <td className="p-3"><ConfidenceBar value={p.confidence} /></td>
                    <td className="p-3 text-right tabular-nums text-muted-foreground text-xs">{p.minutes}</td>
                    <td className="p-3 text-right tabular-nums text-muted-foreground text-xs">{p.usage}%</td>
                    <td className="p-3 text-center text-xs">#{p.oppDefRk}</td>
                    <td className="p-3 text-right tabular-nums text-xs font-medium">{p.recentAvg}</td>
                    <td className="p-3 text-center"><MovementIcon dir={p.movement} /></td>
                    <td className="p-3"><StatusBadge type={p.risk} /></td>
                    <td className="p-3"><StatusBadge type={p.recommendation} /></td>
                    <td className="p-3 text-xs text-muted-foreground">{p.bestBook}</td>
                  </tr>
                  {expandedRow === p.id && (
                    <tr>
                      <td colSpan={17}><NBAPlayerDetail p={p} /></td>
                    </tr>
                  )}
                </Fragment>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Bottom Triple: Line Shopping · Simulations · Context */}
      <div className="grid lg:grid-cols-3 gap-4">
        {/* Line Discrepancies */}
        <div className="bg-card border border-border rounded-lg">
          <div className="px-4 py-3 border-b border-border">
            <h3 className="text-xs font-semibold">Line Shopping</h3>
            <p className="text-[10px] text-muted-foreground">{lineDiscrepancies.length} market discrepancies</p>
          </div>
          <div className="p-3 space-y-3">
            {lineDiscrepancies.map(d => (
              <div key={d.id} className="border border-border/50 rounded-md p-3 space-y-1.5">
                <div className="flex items-center justify-between">
                  <span className="text-sm font-medium">{d.player} — {d.market}</span>
                  <span className="text-[10px] tabular-nums font-medium text-caution">Δ {d.diff}</span>
                </div>
                <div className="grid grid-cols-3 gap-2 text-xs">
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

        {/* Simulations */}
        <div className="bg-card border border-border rounded-lg">
          <div className="px-4 py-3 border-b border-border">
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
                  <div className="bg-positive/30 rounded-l flex items-center justify-center text-[10px] font-semibold tabular-nums text-positive" style={{ width: `${s.overPct}%` }}>
                    O {s.overPct}%
                  </div>
                  <div className="bg-negative/30 rounded-r flex items-center justify-center text-[10px] font-semibold tabular-nums text-negative" style={{ width: `${s.underPct}%` }}>
                    U {s.underPct}%
                  </div>
                </div>
                <div className="grid grid-cols-4 gap-2 text-[10px] text-muted-foreground">
                  <span>Mean: <span className="font-medium text-foreground">{s.mean}</span></span>
                  <span>Med: <span className="font-medium text-foreground">{s.median}</span></span>
                  <span>Floor: <span className="font-medium text-foreground">{s.floor}</span></span>
                  <span>Ceil: <span className="font-medium text-foreground">{s.ceiling}</span></span>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Context */}
        <div className="bg-card border border-border rounded-lg">
          <div className="px-4 py-3 border-b border-border">
            <h3 className="text-xs font-semibold">Matchup Context</h3>
          </div>
          <div className="p-3 space-y-3 text-xs">
            {nbaGames.map(g => (
              <div key={g.id} className="border border-border/50 rounded-md p-3 space-y-1.5">
                <h4 className="font-medium">{g.away} @ {g.home}</h4>
                <div className="flex items-center gap-1.5 text-muted-foreground"><Clock className="h-3 w-3" />{g.time}</div>
                <div className="text-muted-foreground">{g.note}</div>
                <div className="flex gap-3 text-muted-foreground">
                  <span>Pace: {g.pace}</span>
                  <span>Total: {g.total}</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
