import { useState, Fragment } from 'react';
import { StatusBadge, ConfidenceBar, EdgeDisplay } from '@/components/StatusBadge';
import { TrendingUp, TrendingDown, Minus, ChevronDown, ChevronRight, Zap, Cloud, AlertTriangle, Shield, BarChart3 } from 'lucide-react';

const nflGames = [
  { id: '1', away: 'KC', home: 'BAL', time: 'Sun 1:00 PM ET', spread: 'BAL -1.5', total: 48.5, weather: 'Clear 68°F', injuries: ['Rashod Bateman (Q — knee)', 'Isiah Pacheco (Q — ribs)'], propCount: 56, script: 'Competitive — full usage expected', vegasImplied: { away: 23.5, home: 25 } },
  { id: '2', away: 'SF', home: 'DAL', time: 'Sun 4:25 PM ET', spread: 'SF -3', total: 46.5, weather: 'Dome', injuries: ['Deebo Samuel (Q — shoulder)'], propCount: 52, script: 'SF controls pace — expect ground game focus', vegasImplied: { away: 24.75, home: 21.75 } },
  { id: '3', away: 'MIA', home: 'BUF', time: 'Mon 8:15 PM ET', spread: 'BUF -3.5', total: 51.5, weather: '38°F Wind 18mph', injuries: ['Tua Tagovailoa (Probable)', 'Jaylen Waddle (Q — ankle)'], propCount: 44, script: 'Cold/wind — monitors deep passing', vegasImplied: { away: 24, home: 27.5 } },
];

const qbProps = [
  { id: 'qb1', player: 'Patrick Mahomes', team: 'KC', opp: 'BAL', prop: 'Pass Yards', line: 275.5, model: 292, edge: 4.2, confidence: 66, side: 'over' as const, risk: 'medium' as const, recommendation: 'lean' as const, movement: 'up' as const, book: 'FanDuel', bestBook: 'DraftKings', bestLine: 274.5, compLine: 22.5, tdLine: 2.5, rushLine: 28.5, intLine: 0.5, overHit: 61, last5: [298, 261, 314, 248, 282] },
  { id: 'qb2', player: 'Lamar Jackson', team: 'BAL', opp: 'KC', prop: 'Rush Yards', line: 62.5, model: 71, edge: 7.8, confidence: 73, side: 'over' as const, risk: 'low' as const, recommendation: 'strong' as const, movement: 'stable' as const, book: 'BetMGM', bestBook: 'BetMGM', bestLine: 62.5, compLine: 235.5, tdLine: 2.5, rushLine: 62.5, intLine: 0.5, overHit: 72, last5: [78, 55, 92, 64, 71] },
  { id: 'qb3', player: 'Brock Purdy', team: 'SF', opp: 'DAL', prop: 'Pass Yards', line: 248.5, model: 261, edge: 3.6, confidence: 60, side: 'over' as const, risk: 'medium' as const, recommendation: 'lean' as const, movement: 'down' as const, book: 'Caesars', bestBook: 'ESPN BET', bestLine: 247.5, compLine: 21.5, tdLine: 1.5, rushLine: 18.5, intLine: 0.5, overHit: 58, last5: [272, 234, 288, 221, 256] },
  { id: 'qb4', player: 'Josh Allen', team: 'BUF', opp: 'MIA', prop: 'Pass TDs', line: 2.5, model: 2.1, edge: -4.8, confidence: 35, side: 'under' as const, risk: 'high' as const, recommendation: 'pass' as const, movement: 'stable' as const, book: 'DraftKings', bestBook: 'DraftKings', bestLine: 2.5, compLine: 265.5, tdLine: 2.5, rushLine: 42.5, intLine: 0.5, overHit: 38, last5: [3, 1, 2, 3, 2] },
];

const skillProps = [
  { id: 's1', player: 'Tyreek Hill', team: 'MIA', pos: 'WR', opp: 'BUF', prop: 'Rec Yards', line: 72.5, model: 64, edge: -5.1, confidence: 37, side: 'under' as const, risk: 'high' as const, recommendation: 'pass' as const, movement: 'down' as const, book: 'DraftKings', bestBook: 'DraftKings', snapShare: 94, targetShare: 28, routePart: 92, rzRole: 'Primary', last5: [88, 42, 104, 55, 71], seasonAvg: 74.2, overHit: 42 },
  { id: 's2', player: "Ja'Marr Chase", team: 'CIN', pos: 'WR', opp: '-', prop: 'Receptions', line: 5.5, model: 6.4, edge: 5.1, confidence: 63, side: 'over' as const, risk: 'low' as const, recommendation: 'lean' as const, movement: 'stable' as const, book: 'BetMGM', bestBook: 'BetMGM', snapShare: 95, targetShare: 31, routePart: 96, rzRole: 'Primary', last5: [7, 4, 8, 5, 6], seasonAvg: 6.1, overHit: 64 },
  { id: 's3', player: 'Derrick Henry', team: 'BAL', pos: 'RB', opp: 'KC', prop: 'Rush Yards', line: 82.5, model: 91, edge: 6.5, confidence: 70, side: 'over' as const, risk: 'low' as const, recommendation: 'lean' as const, movement: 'up' as const, book: 'Caesars', bestBook: 'FanDuel', snapShare: 68, targetShare: 4, routePart: 22, rzRole: 'Primary', last5: [102, 78, 95, 64, 88], seasonAvg: 86.4, overHit: 66 },
  { id: 's4', player: 'Travis Kelce', team: 'KC', pos: 'TE', opp: 'BAL', prop: 'Rec Yards', line: 52.5, model: 58, edge: 5.8, confidence: 64, side: 'over' as const, risk: 'medium' as const, recommendation: 'lean' as const, movement: 'stable' as const, book: 'FanDuel', bestBook: 'BetMGM', snapShare: 82, targetShare: 22, routePart: 78, rzRole: 'Secondary', last5: [64, 42, 71, 38, 55], seasonAvg: 54.8, overHit: 60 },
  { id: 's5', player: 'Christian McCaffrey', team: 'SF', pos: 'RB', opp: 'DAL', prop: 'Rush+Rec Yds', line: 108.5, model: 118, edge: 5.4, confidence: 68, side: 'over' as const, risk: 'low' as const, recommendation: 'lean' as const, movement: 'up' as const, book: 'DraftKings', bestBook: 'DraftKings', snapShare: 72, targetShare: 14, routePart: 58, rzRole: 'Primary', last5: [124, 98, 132, 88, 115], seasonAvg: 112.6, overHit: 64 },
  { id: 's6', player: 'CeeDee Lamb', team: 'DAL', pos: 'WR', opp: 'SF', prop: 'Receptions', line: 6.5, model: 7.2, edge: 4.8, confidence: 62, side: 'over' as const, risk: 'medium' as const, recommendation: 'lean' as const, movement: 'stable' as const, book: 'Caesars', bestBook: 'Caesars', snapShare: 96, targetShare: 30, routePart: 94, rzRole: 'Primary', last5: [8, 5, 9, 6, 7], seasonAvg: 7.0, overHit: 61 },
  { id: 's7', player: 'Stefon Diggs', team: 'BUF', pos: 'WR', opp: 'MIA', prop: 'Rec Yards', line: 68.5, model: 74, edge: 4.8, confidence: 63, side: 'over' as const, risk: 'medium' as const, recommendation: 'lean' as const, movement: 'up' as const, book: 'FanDuel', bestBook: 'ESPN BET', snapShare: 90, targetShare: 26, routePart: 88, rzRole: 'Primary', last5: [82, 58, 91, 64, 75], seasonAvg: 72.4, overHit: 59 },
];

const bestEdges = [...qbProps, ...skillProps].filter(p => p.edge > 0).sort((a, b) => b.edge * b.confidence - a.edge * a.confidence).slice(0, 6);

const lineDiscrepancies = [
  { id: '1', player: 'Lamar Jackson', market: 'Rush Yds', bestOver: { line: 62.5, book: 'BetMGM' }, bestUnder: { line: 64.5, book: 'FanDuel' }, consensus: 63.5, diff: 2.0 },
  { id: '2', player: 'D. Henry', market: 'Rush Yds', bestOver: { line: 81.5, book: 'FanDuel' }, bestUnder: { line: 84.5, book: 'DraftKings' }, consensus: 82.5, diff: 3.0 },
  { id: '3', player: 'Kelce', market: 'Rec Yds', bestOver: { line: 51.5, book: 'BetMGM' }, bestUnder: { line: 54.5, book: 'FanDuel' }, consensus: 52.5, diff: 3.0 },
];

const simulations = [
  { id: '1', player: 'L. Jackson', prop: 'Rush Yds', line: 62.5, mean: 70.2, median: 68, overPct: 72, underPct: 28, floor: 22, ceiling: 128 },
  { id: '2', player: 'D. Henry', prop: 'Rush Yds', line: 82.5, mean: 89.4, median: 86, overPct: 66, underPct: 34, floor: 28, ceiling: 158 },
  { id: '3', player: 'CMC', prop: 'Rush+Rec', line: 108.5, mean: 116.8, median: 114, overPct: 64, underPct: 36, floor: 52, ceiling: 184 },
  { id: '4', player: 'Mahomes', prop: 'Pass Yds', line: 275.5, mean: 290.6, median: 288, overPct: 61, underPct: 39, floor: 188, ceiling: 402 },
];

const MovementIcon = ({ dir }: { dir: string }) => {
  if (dir === 'up') return <TrendingUp className="h-3 w-3 text-positive" />;
  if (dir === 'down') return <TrendingDown className="h-3 w-3 text-negative" />;
  return <Minus className="h-3 w-3 text-muted-foreground" />;
};

function SkillDetail({ p }: { p: typeof skillProps[0] }) {
  return (
    <div className="bg-muted/20 border-t border-border/30 px-4 py-4">
      <div className="grid grid-cols-5 gap-4">
        <div className="space-y-2">
          <h4 className="text-[10px] uppercase tracking-widest text-muted-foreground font-semibold">Usage Profile</h4>
          <div className="grid grid-cols-2 gap-1.5 text-xs">
            <div className="bg-card rounded p-2 border border-border/50"><span className="text-muted-foreground block text-[10px]">Snap%</span><span className="font-semibold tabular-nums">{p.snapShare}%</span></div>
            <div className="bg-card rounded p-2 border border-border/50"><span className="text-muted-foreground block text-[10px]">Tgt Share</span><span className="font-semibold tabular-nums">{p.targetShare}%</span></div>
            <div className="bg-card rounded p-2 border border-border/50"><span className="text-muted-foreground block text-[10px]">Route%</span><span className="font-semibold tabular-nums">{p.routePart}%</span></div>
            <div className="bg-card rounded p-2 border border-border/50"><span className="text-muted-foreground block text-[10px]">RZ Role</span><span className="font-semibold">{p.rzRole}</span></div>
          </div>
        </div>
        <div className="space-y-2">
          <h4 className="text-[10px] uppercase tracking-widest text-muted-foreground font-semibold">Last 5 — {p.prop}</h4>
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
          <div className="text-[10px] text-muted-foreground">Szn avg: <span className="font-medium text-foreground">{p.seasonAvg}</span> · Hit rate: {p.last5.filter(v => v > p.line).length}/5</div>
        </div>
        <div className="space-y-2">
          <h4 className="text-[10px] uppercase tracking-widest text-muted-foreground font-semibold">Matchup Context</h4>
          <div className="space-y-1 text-xs text-muted-foreground">
            <p>Opponent: <span className="text-foreground font-medium">{p.opp}</span></p>
            <p>Script: {p.pos === 'RB' ? 'Ground-heavy if leading' : 'Pass-heavy in negative script'}</p>
            <p>Def tendency: Average vs {p.pos}</p>
          </div>
        </div>
        <div className="space-y-2">
          <h4 className="text-[10px] uppercase tracking-widest text-muted-foreground font-semibold">Simulation</h4>
          <div className="flex gap-1 h-4">
            <div className="bg-positive/30 rounded-l flex items-center justify-center text-[9px] font-semibold tabular-nums text-positive" style={{ width: `${p.overHit}%` }}>O {p.overHit}%</div>
            <div className="bg-negative/30 rounded-r flex items-center justify-center text-[9px] font-semibold tabular-nums text-negative" style={{ width: `${100 - p.overHit}%` }}>U {100 - p.overHit}%</div>
          </div>
        </div>
        <div className="space-y-2">
          <h4 className="text-[10px] uppercase tracking-widest text-muted-foreground font-semibold">Flags</h4>
          <div className="space-y-1.5 text-xs">
            <div className="flex items-center gap-1.5 text-positive"><Shield className="h-3 w-3" />Starter — no rotation risk</div>
            {p.opp === 'BUF' && <div className="flex items-center gap-1.5 text-caution"><Cloud className="h-3 w-3" />Cold weather concern</div>}
          </div>
        </div>
      </div>
    </div>
  );
}

export default function NFLDashboard() {
  const [expandedSkill, setExpandedSkill] = useState<string | null>(null);
  const [tab, setTab] = useState<'skill' | 'qb'>('skill');

  return (
    <div className="space-y-5 max-w-[1400px]">
      <div className="flex items-end justify-between">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-xl font-bold tracking-tight">NFL Research Terminal</h1>
            <span className="text-[10px] font-semibold uppercase tracking-widest px-2 py-0.5 rounded bg-muted text-muted-foreground">Starts Aug</span>
          </div>
          <p className="text-xs text-muted-foreground mt-0.5">{nflGames.length} games · Week 14 sample data · {qbProps.length + skillProps.length} tracked props</p>
        </div>
      </div>

      {/* Best Edges */}
      <div className="bg-card border border-border rounded-lg">
        <div className="px-4 py-3 border-b border-border flex items-center gap-2">
          <Zap className="h-3.5 w-3.5 text-positive" />
          <h2 className="text-sm font-semibold">Best NFL Edges This Week</h2>
          <span className="text-[10px] tabular-nums text-muted-foreground ml-auto">{bestEdges.length} plays</span>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-border text-[10px] uppercase tracking-wider text-muted-foreground">
                <th className="text-left p-3 font-medium">Player</th>
                <th className="text-left p-3 font-medium">Pos</th>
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
              {bestEdges.map(p => (
                <tr key={p.id} className="border-b border-border/50 hover:bg-muted/30 transition-colors">
                  <td className="p-3"><span className="font-medium">{p.player}</span> <span className="text-[10px] text-muted-foreground">{p.team}</span></td>
                  <td className="p-3 text-xs text-muted-foreground">{'pos' in p ? (p as any).pos : 'QB'}</td>
                  <td className="p-3 text-muted-foreground">{p.prop}</td>
                  <td className="p-3"><span className={p.side === 'over' ? 'text-positive font-medium' : 'text-negative font-medium'}>{p.side.toUpperCase()}</span></td>
                  <td className="p-3 text-right tabular-nums">{p.line}</td>
                  <td className="p-3 text-right tabular-nums font-semibold">{p.model}</td>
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

      {/* Weekly Slate */}
      <div className="grid md:grid-cols-3 gap-3">
        {nflGames.map(g => (
          <div key={g.id} className="bg-card border border-border rounded-lg p-4">
            <div className="flex items-center justify-between mb-2">
              <span className="text-[10px] uppercase tracking-wider text-muted-foreground">{g.time}</span>
              <span className="text-[10px] tabular-nums font-medium text-primary">{g.propCount} props</span>
            </div>
            <p className="font-semibold text-sm">{g.away} @ {g.home}</p>
            <div className="flex gap-3 mt-1.5 text-xs text-muted-foreground">
              <span>Spread: {g.spread}</span><span>O/U: {g.total}</span>
            </div>
            <div className="flex items-center gap-1.5 text-xs text-muted-foreground mt-1.5">
              <Cloud className="h-3 w-3" />{g.weather}
            </div>
            <div className="flex gap-3 text-[10px] text-muted-foreground mt-1">
              <span>Implied: {g.away} {g.vegasImplied.away} · {g.home} {g.vegasImplied.home}</span>
            </div>
            <p className="text-[11px] text-muted-foreground mt-1 italic">{g.script}</p>
            {g.injuries.map((inj, i) => (
              <p key={i} className="text-[11px] text-caution mt-1 flex items-center gap-1"><AlertTriangle className="h-3 w-3 shrink-0" />{inj}</p>
            ))}
          </div>
        ))}
      </div>

      {/* Prop Board Tabs */}
      <div className="bg-card border border-border rounded-lg">
        <div className="flex items-center justify-between px-4 py-3 border-b border-border">
          <div className="flex items-center gap-2">
            <BarChart3 className="h-3.5 w-3.5 text-muted-foreground" />
            <div className="flex gap-2">
              <button onClick={() => setTab('skill')} className={`px-3 py-1 text-xs rounded-md font-medium transition-colors ${tab === 'skill' ? 'bg-primary text-primary-foreground' : 'bg-secondary text-secondary-foreground hover:bg-muted'}`}>Skill Positions</button>
              <button onClick={() => setTab('qb')} className={`px-3 py-1 text-xs rounded-md font-medium transition-colors ${tab === 'qb' ? 'bg-primary text-primary-foreground' : 'bg-secondary text-secondary-foreground hover:bg-muted'}`}>Quarterbacks</button>
            </div>
          </div>
          <span className="text-[10px] tabular-nums text-muted-foreground">{tab === 'skill' ? skillProps.length : qbProps.length} props</span>
        </div>
        <div className="overflow-x-auto">
          {tab === 'skill' ? (
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-border text-[10px] uppercase tracking-wider text-muted-foreground">
                  <th className="w-6 p-3"></th>
                  <th className="text-left p-3 font-medium">Player</th>
                  <th className="text-left p-3 font-medium">Pos</th>
                  <th className="text-left p-3 font-medium">Opp</th>
                  <th className="text-left p-3 font-medium">Prop</th>
                  <th className="text-left p-3 font-medium">Side</th>
                  <th className="text-right p-3 font-medium">Line</th>
                  <th className="text-right p-3 font-medium">Model</th>
                  <th className="text-right p-3 font-medium">Edge</th>
                  <th className="text-left p-3 font-medium">Conf</th>
                  <th className="text-right p-3 font-medium">Snap%</th>
                  <th className="text-right p-3 font-medium">Tgt%</th>
                  <th className="text-right p-3 font-medium">L5 Avg</th>
                  <th className="text-center p-3 font-medium">Move</th>
                  <th className="text-left p-3 font-medium">Risk</th>
                  <th className="text-left p-3 font-medium">Signal</th>
                  <th className="text-left p-3 font-medium">Book</th>
                </tr>
              </thead>
              <tbody>
                {skillProps.map(p => (
                  <Fragment key={p.id}>
                    <tr className="border-b border-border/50 hover:bg-muted/30 transition-colors cursor-pointer" onClick={() => setExpandedSkill(expandedSkill === p.id ? null : p.id)}>
                      <td className="p-3 text-muted-foreground">{expandedSkill === p.id ? <ChevronDown className="h-3 w-3" /> : <ChevronRight className="h-3 w-3" />}</td>
                      <td className="p-3"><span className="font-medium">{p.player}</span> <span className="text-[10px] text-muted-foreground">{p.team}</span></td>
                      <td className="p-3 text-xs text-muted-foreground">{p.pos}</td>
                      <td className="p-3 text-xs text-muted-foreground">{p.opp}</td>
                      <td className="p-3 text-muted-foreground">{p.prop}</td>
                      <td className="p-3"><span className={p.side === 'over' ? 'text-positive font-medium' : 'text-negative font-medium'}>{p.side.toUpperCase()}</span></td>
                      <td className="p-3 text-right tabular-nums">{p.line}</td>
                      <td className="p-3 text-right tabular-nums font-semibold">{p.model}</td>
                      <td className="p-3 text-right"><EdgeDisplay value={p.edge} /></td>
                      <td className="p-3"><ConfidenceBar value={p.confidence} /></td>
                      <td className="p-3 text-right tabular-nums text-xs text-muted-foreground">{p.snapShare}%</td>
                      <td className="p-3 text-right tabular-nums text-xs text-muted-foreground">{p.targetShare}%</td>
                      <td className="p-3 text-right tabular-nums text-xs font-medium">{p.seasonAvg}</td>
                      <td className="p-3 text-center"><MovementIcon dir={p.movement} /></td>
                      <td className="p-3"><StatusBadge type={p.risk} /></td>
                      <td className="p-3"><StatusBadge type={p.recommendation} /></td>
                      <td className="p-3 text-xs text-muted-foreground">{p.bestBook}</td>
                    </tr>
                    {expandedSkill === p.id && <tr><td colSpan={17}><SkillDetail p={p} /></td></tr>}
                  </Fragment>
                ))}
              </tbody>
            </table>
          ) : (
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-border text-[10px] uppercase tracking-wider text-muted-foreground">
                  <th className="text-left p-3 font-medium">Player</th>
                  <th className="text-left p-3 font-medium">Opp</th>
                  <th className="text-left p-3 font-medium">Prop</th>
                  <th className="text-left p-3 font-medium">Side</th>
                  <th className="text-right p-3 font-medium">Line</th>
                  <th className="text-right p-3 font-medium">Model</th>
                  <th className="text-right p-3 font-medium">Edge</th>
                  <th className="text-left p-3 font-medium">Conf</th>
                  <th className="text-right p-3 font-medium">Sim O%</th>
                  <th className="text-left p-3 font-medium">Other Lines</th>
                  <th className="text-center p-3 font-medium">Move</th>
                  <th className="text-left p-3 font-medium">Risk</th>
                  <th className="text-left p-3 font-medium">Signal</th>
                  <th className="text-left p-3 font-medium">Book</th>
                </tr>
              </thead>
              <tbody>
                {qbProps.map(p => (
                  <tr key={p.id} className="border-b border-border/50 hover:bg-muted/30 transition-colors">
                    <td className="p-3"><span className="font-medium">{p.player}</span> <span className="text-[10px] text-muted-foreground">{p.team}</span></td>
                    <td className="p-3 text-xs text-muted-foreground">{p.opp}</td>
                    <td className="p-3 text-muted-foreground">{p.prop}</td>
                    <td className="p-3"><span className={p.side === 'over' ? 'text-positive font-medium' : 'text-negative font-medium'}>{p.side.toUpperCase()}</span></td>
                    <td className="p-3 text-right tabular-nums">{p.line}</td>
                    <td className="p-3 text-right tabular-nums font-semibold">{p.model}</td>
                    <td className="p-3 text-right"><EdgeDisplay value={p.edge} /></td>
                    <td className="p-3"><ConfidenceBar value={p.confidence} /></td>
                    <td className="p-3 text-right tabular-nums text-xs font-medium text-positive">{p.overHit}%</td>
                    <td className="p-3 text-[10px] text-muted-foreground">CMP {p.compLine} · TD {p.tdLine} · Rush {p.rushLine}</td>
                    <td className="p-3 text-center"><MovementIcon dir={p.movement} /></td>
                    <td className="p-3"><StatusBadge type={p.risk} /></td>
                    <td className="p-3"><StatusBadge type={p.recommendation} /></td>
                    <td className="p-3 text-xs text-muted-foreground">{p.bestBook}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </div>

      {/* Bottom Triple */}
      <div className="grid lg:grid-cols-3 gap-4">
        <div className="bg-card border border-border rounded-lg">
          <div className="px-4 py-3 border-b border-border">
            <h3 className="text-xs font-semibold">Line Shopping</h3>
            <p className="text-[10px] text-muted-foreground">{lineDiscrepancies.length} discrepancies</p>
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
                  <div className="bg-positive/30 rounded-l flex items-center justify-center text-[10px] font-semibold tabular-nums text-positive" style={{ width: `${s.overPct}%` }}>O {s.overPct}%</div>
                  <div className="bg-negative/30 rounded-r flex items-center justify-center text-[10px] font-semibold tabular-nums text-negative" style={{ width: `${s.underPct}%` }}>U {s.underPct}%</div>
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

        <div className="bg-card border border-border rounded-lg">
          <div className="px-4 py-3 border-b border-border">
            <h3 className="text-xs font-semibold">Game Context & Weather</h3>
          </div>
          <div className="p-3 space-y-3 text-xs">
            {nflGames.map(g => (
              <div key={g.id} className="border border-border/50 rounded-md p-3 space-y-1.5">
                <h4 className="font-medium">{g.away} @ {g.home}</h4>
                <div className="flex items-center gap-1.5 text-muted-foreground"><Cloud className="h-3 w-3" />{g.weather}</div>
                <div className="text-muted-foreground">Spread: {g.spread} · Total: {g.total}</div>
                <div className="text-muted-foreground">Script: {g.script}</div>
                <div className="text-muted-foreground">Implied: {g.away} {g.vegasImplied.away} / {g.home} {g.vegasImplied.home}</div>
                {g.injuries.map((inj, i) => <div key={i} className="text-caution">{inj}</div>)}
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
