import { useState, Fragment } from 'react';
import { StatusBadge, ConfidenceBar, EdgeDisplay } from '@/components/StatusBadge';
import { TrendingUp, TrendingDown, Minus, ChevronDown, ChevronRight, AlertTriangle, Clock, Zap, Shield, Eye } from 'lucide-react';

/* ─── MOCK DATA ─── */

const nbaGames = [
  { id: '1', away: 'BOS', home: 'MIA', time: '7:30 PM ET', spread: 'BOS -4.5', total: 213.5, injuries: ['Jimmy Butler (GTD — knee)', 'Kristaps Porziņģis (OUT — calf)'], propCount: 42 },
  { id: '2', away: 'DEN', home: 'LAL', time: '10:00 PM ET', spread: 'DEN -2', total: 224.5, injuries: ['Anthony Davis (Probable — back)'], propCount: 38 },
  { id: '3', away: 'MIN', home: 'OKC', time: '8:00 PM ET', spread: 'OKC -3', total: 218, injuries: ['Chet Holmgren (OUT — hip)'], propCount: 35 },
];

const nbaProps = [
  { id: '1', player: 'Jayson Tatum', team: 'BOS', opp: 'MIA', prop: 'Points', line: 27.5, model: 29.8, edge: 5.2, confidence: 72, side: 'over' as const, book: 'DraftKings', bestBook: 'FanDuel', bestLine: 27.0, minutes: 36.2, usage: 31.4, pace: 103.2, oppDefRk: 8, risk: 'medium' as const, recommendation: 'lean' as const, movement: 'up' as const, recentAvg: 28.6, last5: [31, 24, 33, 27, 29], b2b: false, foulRisk: false, blowoutRisk: false },
  { id: '2', player: 'Nikola Jokić', team: 'DEN', opp: 'LAL', prop: 'PRA', line: 42.5, model: 46.1, edge: 6.8, confidence: 78, side: 'over' as const, book: 'FanDuel', bestBook: 'BetMGM', bestLine: 42.0, minutes: 34.8, usage: 29.2, pace: 99.8, oppDefRk: 15, risk: 'low' as const, recommendation: 'strong' as const, movement: 'down' as const, recentAvg: 45.2, last5: [48, 41, 52, 39, 46], b2b: false, foulRisk: false, blowoutRisk: false },
  { id: '3', player: 'Jaylen Brown', team: 'BOS', opp: 'MIA', prop: 'Rebounds', line: 5.5, model: 6.4, edge: 6.1, confidence: 66, side: 'over' as const, book: 'BetMGM', bestBook: 'Caesars', bestLine: 5.5, minutes: 35.1, usage: 27.8, pace: 103.2, oppDefRk: 12, risk: 'medium' as const, recommendation: 'lean' as const, movement: 'stable' as const, recentAvg: 6.0, last5: [7, 5, 8, 4, 6], b2b: false, foulRisk: false, blowoutRisk: false },
  { id: '4', player: 'Bam Adebayo', team: 'MIA', opp: 'BOS', prop: 'Assists', line: 3.5, model: 4.5, edge: 8.3, confidence: 74, side: 'over' as const, book: 'Caesars', bestBook: 'Caesars', bestLine: 3.5, minutes: 34.5, usage: 22.1, pace: 97.4, oppDefRk: 5, risk: 'low' as const, recommendation: 'strong' as const, movement: 'stable' as const, recentAvg: 4.8, last5: [5, 4, 6, 3, 5], b2b: false, foulRisk: false, blowoutRisk: false },
  { id: '5', player: 'LeBron James', team: 'LAL', opp: 'DEN', prop: 'Points', line: 25.5, model: 24.2, edge: -3.1, confidence: 38, side: 'under' as const, book: 'ESPN BET', bestBook: 'ESPN BET', bestLine: 25.5, minutes: 33.0, usage: 28.5, pace: 99.8, oppDefRk: 6, risk: 'high' as const, recommendation: 'pass' as const, movement: 'up' as const, recentAvg: 23.8, last5: [22, 28, 19, 25, 24], b2b: true, foulRisk: false, blowoutRisk: true },
  { id: '6', player: 'Anthony Edwards', team: 'MIN', opp: 'OKC', prop: 'Threes', line: 3.5, model: 3.9, edge: 4.2, confidence: 61, side: 'over' as const, book: 'DraftKings', bestBook: 'FanDuel', bestLine: 3.5, minutes: 36.5, usage: 32.1, pace: 100.4, oppDefRk: 3, risk: 'medium' as const, recommendation: 'lean' as const, movement: 'stable' as const, recentAvg: 3.4, last5: [4, 2, 5, 3, 3], b2b: false, foulRisk: false, blowoutRisk: false },
  { id: '7', player: 'Shai Gilgeous-Alexander', team: 'OKC', opp: 'MIN', prop: 'Points', line: 30.5, model: 32.4, edge: 4.6, confidence: 69, side: 'over' as const, book: 'BetMGM', bestBook: 'DraftKings', bestLine: 30.0, minutes: 35.2, usage: 33.8, pace: 100.4, oppDefRk: 4, risk: 'low' as const, recommendation: 'lean' as const, movement: 'up' as const, recentAvg: 31.8, last5: [34, 29, 36, 28, 31], b2b: false, foulRisk: false, blowoutRisk: false },
  { id: '8', player: 'Karl-Anthony Towns', team: 'MIN', opp: 'OKC', prop: 'Rebounds', line: 9.5, model: 8.2, edge: -5.8, confidence: 34, side: 'under' as const, book: 'Caesars', bestBook: 'Caesars', bestLine: 9.5, minutes: 33.0, usage: 24.5, pace: 100.4, oppDefRk: 3, risk: 'high' as const, recommendation: 'pass' as const, movement: 'stable' as const, recentAvg: 8.4, last5: [7, 10, 8, 9, 8], b2b: false, foulRisk: true, blowoutRisk: false },
];

const bestEdges = nbaProps
  .filter(p => p.edge > 0)
  .sort((a, b) => b.edge * b.confidence - a.edge * a.confidence)
  .slice(0, 5);

const lineDiscrepancies = [
  { id: '1', player: 'Jokić', market: 'PRA', bestOver: { line: 42.0, book: 'BetMGM' }, bestUnder: { line: 43.5, book: 'DraftKings' }, consensus: 42.5, diff: 1.5 },
  { id: '2', player: 'Tatum', market: 'Points', bestOver: { line: 27.0, book: 'FanDuel' }, bestUnder: { line: 28.5, book: 'Caesars' }, consensus: 27.5, diff: 1.5 },
  { id: '3', player: 'SGA', market: 'Points', bestOver: { line: 30.0, book: 'DraftKings' }, bestUnder: { line: 31.5, book: 'BetMGM' }, consensus: 30.5, diff: 1.5 },
];

const simulations = [
  { id: '1', player: 'Jokić', prop: 'PRA', line: 42.5, mean: 45.8, overPct: 68, underPct: 32, floor: 28, ceiling: 62 },
  { id: '2', player: 'Adebayo', prop: 'Assists', line: 3.5, mean: 4.4, overPct: 72, underPct: 28, floor: 1, ceiling: 8 },
  { id: '3', player: 'Edwards', prop: 'Threes', line: 3.5, mean: 3.8, overPct: 58, underPct: 42, floor: 0, ceiling: 7 },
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
      <div className="grid grid-cols-4 gap-4">
        {/* Season Context */}
        <div className="space-y-2">
          <h4 className="text-[10px] uppercase tracking-widest text-muted-foreground font-semibold">Season Context</h4>
          <div className="grid grid-cols-2 gap-2 text-xs">
            <div className="bg-card rounded p-2 border border-border/50">
              <span className="text-muted-foreground block">Min/G</span>
              <span className="font-semibold tabular-nums">{p.minutes}</span>
            </div>
            <div className="bg-card rounded p-2 border border-border/50">
              <span className="text-muted-foreground block">USG%</span>
              <span className="font-semibold tabular-nums">{p.usage}%</span>
            </div>
            <div className="bg-card rounded p-2 border border-border/50">
              <span className="text-muted-foreground block">Pace</span>
              <span className="font-semibold tabular-nums">{p.pace}</span>
            </div>
            <div className="bg-card rounded p-2 border border-border/50">
              <span className="text-muted-foreground block">Opp Def</span>
              <span className="font-semibold tabular-nums">#{p.oppDefRk}</span>
            </div>
          </div>
        </div>

        {/* Recent Form */}
        <div className="space-y-2">
          <h4 className="text-[10px] uppercase tracking-widest text-muted-foreground font-semibold">Last 5 Games — {p.prop}</h4>
          <div className="flex items-end gap-1 h-12">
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
          <div className="text-xs text-muted-foreground">
            Avg: <span className="font-medium text-foreground">{p.recentAvg}</span> · Line: {p.line}
          </div>
        </div>

        {/* Matchup */}
        <div className="space-y-2">
          <h4 className="text-[10px] uppercase tracking-widest text-muted-foreground font-semibold">Matchup Intel</h4>
          <div className="space-y-1.5 text-xs">
            <div className="flex justify-between"><span className="text-muted-foreground">Opp Def Rank</span><span className="font-medium">#{p.oppDefRk}</span></div>
            <div className="flex justify-between"><span className="text-muted-foreground">Pace Match</span><span className="font-medium">{p.pace > 102 ? 'Uptempo' : p.pace > 98 ? 'Average' : 'Slow'}</span></div>
            <div className="flex justify-between"><span className="text-muted-foreground">Role Stability</span><span className="font-medium text-positive">Stable</span></div>
          </div>
        </div>

        {/* Flags */}
        <div className="space-y-2">
          <h4 className="text-[10px] uppercase tracking-widest text-muted-foreground font-semibold">Risk Flags</h4>
          <div className="space-y-1.5 text-xs">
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
            <span className="text-[10px] font-semibold uppercase tracking-widest px-2 py-0.5 rounded bg-caution/15 text-caution">Off-Season</span>
          </div>
          <p className="text-xs text-muted-foreground mt-0.5">{nbaGames.length} games · {nbaProps.length} tracked props · Sample data</p>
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
                <th className="text-left p-3 font-medium">Risk</th>
                <th className="text-left p-3 font-medium">Signal</th>
                <th className="text-left p-3 font-medium">Book</th>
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
            </div>
            {g.injuries.map((inj, i) => (
              <p key={i} className="text-[11px] text-caution mt-1.5 flex items-center gap-1">
                <AlertTriangle className="h-3 w-3 shrink-0" />{inj}
              </p>
            ))}
          </div>
        ))}
      </div>

      {/* Player Prop Board */}
      <div className="bg-card border border-border rounded-lg">
        <div className="flex items-center justify-between px-4 py-3 border-b border-border">
          <h2 className="text-sm font-semibold">Player Prop Board</h2>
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
                <th className="text-center p-3 font-medium">Pace</th>
                <th className="text-center p-3 font-medium">Def Rk</th>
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
                    <td className="p-3 text-center tabular-nums text-muted-foreground text-xs">{p.pace}</td>
                    <td className="p-3 text-center text-xs">#{p.oppDefRk}</td>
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
          </div>
          <div className="p-3 space-y-3">
            {lineDiscrepancies.map(d => (
              <div key={d.id} className="border border-border/50 rounded-md p-3 space-y-1.5">
                <div className="flex items-center justify-between">
                  <span className="text-sm font-medium">{d.player} — {d.market}</span>
                  <span className="text-[10px] text-muted-foreground">Spread: {d.diff}</span>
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
                <div className="grid grid-cols-3 gap-2 text-[10px] text-muted-foreground">
                  <span>Mean: <span className="font-medium text-foreground">{s.mean}</span></span>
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
            <div className="border border-border/50 rounded-md p-3 space-y-1.5">
              <h4 className="font-medium">BOS @ MIA</h4>
              <div className="flex items-center gap-1.5 text-muted-foreground"><Clock className="h-3 w-3" />7:30 PM ET · No B2B</div>
              <div className="text-muted-foreground">MIA missing Butler (GTD) — role shift to Adebayo/Herro. BOS top-5 pace, expect high possessions. MIA 18th in defensive efficiency.</div>
            </div>
            <div className="border border-border/50 rounded-md p-3 space-y-1.5">
              <h4 className="font-medium">DEN @ LAL</h4>
              <div className="flex items-center gap-1.5 text-muted-foreground"><Clock className="h-3 w-3" />10:00 PM ET · LAL B2B</div>
              <div className="text-muted-foreground">LAL on second leg of B2B — blowout risk favors DEN starters. Jokić historically dominant vs LAL frontcourt. Davis probable but limited.</div>
            </div>
            <div className="border border-border/50 rounded-md p-3 space-y-1.5">
              <h4 className="font-medium">MIN @ OKC</h4>
              <div className="flex items-center gap-1.5 text-muted-foreground"><Clock className="h-3 w-3" />8:00 PM ET</div>
              <div className="text-muted-foreground">Elite defensive matchup — both top-5 defenses. Expect lower totals and tighter minutes distribution. No Holmgren for OKC changes rebounding landscape.</div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
