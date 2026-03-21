import { useState, Fragment } from 'react';
import { StatusBadge, ConfidenceBar, EdgeDisplay } from '@/components/StatusBadge';
import { TrendingUp, TrendingDown, Minus, ChevronDown, ChevronRight, Zap, Shield } from 'lucide-react';

const nhlGames = [
  { id: '1', away: 'EDM', home: 'COL', time: '9:00 PM ET', line: 'COL -130', total: 6.5, propCount: 32 },
  { id: '2', away: 'TOR', home: 'BOS', time: '7:00 PM ET', line: 'BOS -145', total: 6.0, propCount: 28 },
  { id: '3', away: 'NYR', home: 'CAR', time: '7:30 PM ET', line: 'CAR -120', total: 5.5, propCount: 24 },
];

const skaterProps = [
  { id: '1', player: 'Connor McDavid', team: 'EDM', opp: 'COL', prop: 'Points', line: 1.5, model: 1.9, edge: 6.2, confidence: 71, side: 'over' as const, risk: 'medium' as const, recommendation: 'lean' as const, movement: 'stable' as const, book: 'FanDuel', bestBook: 'DraftKings', toi: '21:30', ppRole: 'PP1 QB', linePair: 'Draisaitl/Hyman', last5: [2, 1, 3, 0, 2] },
  { id: '2', player: 'Auston Matthews', team: 'TOR', opp: 'BOS', prop: 'Shots', line: 3.5, model: 4.2, edge: 7.4, confidence: 74, side: 'over' as const, risk: 'low' as const, recommendation: 'strong' as const, movement: 'up' as const, book: 'DraftKings', bestBook: 'BetMGM', toi: '19:45', ppRole: 'PP1', linePair: 'Marner/Nylander', last5: [5, 3, 6, 4, 4] },
  { id: '3', player: 'Nathan MacKinnon', team: 'COL', opp: 'EDM', prop: 'Points', line: 1.5, model: 1.7, edge: 3.8, confidence: 62, side: 'over' as const, risk: 'medium' as const, recommendation: 'lean' as const, movement: 'stable' as const, book: 'BetMGM', bestBook: 'FanDuel', toi: '20:15', ppRole: 'PP1 QB', linePair: 'Rantanen/Lehkonen', last5: [2, 0, 3, 1, 1] },
  { id: '4', player: 'Artemi Panarin', team: 'NYR', opp: 'CAR', prop: 'Shots', line: 3.5, model: 3.0, edge: -4.2, confidence: 36, side: 'under' as const, risk: 'high' as const, recommendation: 'pass' as const, movement: 'down' as const, book: 'Caesars', bestBook: 'Caesars', toi: '19:00', ppRole: 'PP1', linePair: 'Zibanejad/Kreider', last5: [2, 4, 1, 3, 3] },
  { id: '5', player: 'Leon Draisaitl', team: 'EDM', opp: 'COL', prop: 'Assists', line: 0.5, model: 0.9, edge: 8.1, confidence: 68, side: 'over' as const, risk: 'low' as const, recommendation: 'strong' as const, movement: 'stable' as const, book: 'FanDuel', bestBook: 'FanDuel', toi: '21:00', ppRole: 'PP1', linePair: 'McDavid/Hyman', last5: [1, 0, 2, 1, 1] },
  { id: '6', player: 'Mitch Marner', team: 'TOR', opp: 'BOS', prop: 'Points', line: 0.5, model: 0.8, edge: 5.6, confidence: 65, side: 'over' as const, risk: 'medium' as const, recommendation: 'lean' as const, movement: 'up' as const, book: 'BetMGM', bestBook: 'DraftKings', toi: '20:30', ppRole: 'PP1', linePair: 'Matthews/Nylander', last5: [1, 0, 2, 1, 0] },
];

const goalieProps = [
  { id: 'g1', goalie: 'Igor Shesterkin', team: 'NYR', opp: 'CAR', prop: 'Saves', line: 27.5, model: 29.4, edge: 4.8, confidence: 65, side: 'over' as const, risk: 'medium' as const, recommendation: 'lean' as const, book: 'BetMGM', expShots: 31.2, oppOff: '12th', record: '18-8-2' },
  { id: 'g2', goalie: 'Stuart Skinner', team: 'EDM', opp: 'COL', prop: 'Saves', line: 28.5, model: 30.1, edge: 3.6, confidence: 58, side: 'over' as const, risk: 'medium' as const, recommendation: 'lean' as const, book: 'FanDuel', expShots: 32.8, oppOff: '4th', record: '14-10-3' },
  { id: 'g3', goalie: 'Joseph Woll', team: 'TOR', opp: 'BOS', prop: 'Saves', line: 25.5, model: 24.8, edge: -2.1, confidence: 42, side: 'under' as const, risk: 'high' as const, recommendation: 'pass' as const, book: 'DraftKings', expShots: 27.4, oppOff: '8th', record: '12-5-1' },
];

const bestEdges = skaterProps.filter(p => p.edge > 0).sort((a, b) => b.edge * b.confidence - a.edge * a.confidence).slice(0, 4);

const MovementIcon = ({ dir }: { dir: string }) => {
  if (dir === 'up') return <TrendingUp className="h-3 w-3 text-positive" />;
  if (dir === 'down') return <TrendingDown className="h-3 w-3 text-negative" />;
  return <Minus className="h-3 w-3 text-muted-foreground" />;
};

function SkaterDetail({ p }: { p: typeof skaterProps[0] }) {
  return (
    <div className="bg-muted/20 border-t border-border/30 px-4 py-4">
      <div className="grid grid-cols-4 gap-4">
        <div className="space-y-2">
          <h4 className="text-[10px] uppercase tracking-widest text-muted-foreground font-semibold">Ice Time</h4>
          <div className="grid grid-cols-2 gap-2 text-xs">
            <div className="bg-card rounded p-2 border border-border/50"><span className="text-muted-foreground block">TOI</span><span className="font-semibold">{p.toi}</span></div>
            <div className="bg-card rounded p-2 border border-border/50"><span className="text-muted-foreground block">PP Role</span><span className="font-semibold">{p.ppRole}</span></div>
          </div>
        </div>
        <div className="space-y-2">
          <h4 className="text-[10px] uppercase tracking-widest text-muted-foreground font-semibold">Line Combo</h4>
          <div className="text-xs bg-card rounded p-2 border border-border/50">
            <span className="text-muted-foreground block">Linemates</span>
            <span className="font-semibold">{p.linePair}</span>
          </div>
        </div>
        <div className="space-y-2">
          <h4 className="text-[10px] uppercase tracking-widest text-muted-foreground font-semibold">Last 5 — {p.prop}</h4>
          <div className="flex items-end gap-1 h-10">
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
        </div>
        <div className="space-y-2">
          <h4 className="text-[10px] uppercase tracking-widest text-muted-foreground font-semibold">Matchup</h4>
          <div className="space-y-1 text-xs text-muted-foreground">
            <p>vs <span className="text-foreground font-medium">{p.opp}</span></p>
            <p>B2B: <span className="text-positive">No</span></p>
            <p>Home/Away split: Neutral</p>
          </div>
        </div>
      </div>
    </div>
  );
}

export default function NHLDashboard() {
  const [expandedRow, setExpandedRow] = useState<string | null>(null);

  return (
    <div className="space-y-5 max-w-[1400px]">
      <div className="flex items-end justify-between">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-xl font-bold tracking-tight">NHL Research Terminal</h1>
            <span className="text-[10px] font-semibold uppercase tracking-widest px-2 py-0.5 rounded bg-muted text-muted-foreground">Oct Start</span>
          </div>
          <p className="text-xs text-muted-foreground mt-0.5">{nhlGames.length} games · {skaterProps.length + goalieProps.length} tracked props · Sample data</p>
        </div>
      </div>

      {/* Best Edges */}
      <div className="bg-card border border-border rounded-lg">
        <div className="px-4 py-3 border-b border-border flex items-center gap-2">
          <Zap className="h-3.5 w-3.5 text-positive" />
          <h2 className="text-sm font-semibold">Best NHL Edges Today</h2>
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
                <th className="text-left p-3 font-medium">TOI</th>
                <th className="text-left p-3 font-medium">PP</th>
                <th className="text-left p-3 font-medium">Risk</th>
                <th className="text-left p-3 font-medium">Signal</th>
                <th className="text-left p-3 font-medium">Book</th>
              </tr>
            </thead>
            <tbody>
              {bestEdges.map(p => (
                <tr key={p.id} className="border-b border-border/50 hover:bg-muted/30 transition-colors">
                  <td className="p-3"><span className="font-medium">{p.player}</span> <span className="text-[10px] text-muted-foreground">{p.team}</span></td>
                  <td className="p-3 text-muted-foreground">{p.prop}</td>
                  <td className="p-3"><span className={p.side === 'over' ? 'text-positive font-medium' : 'text-negative font-medium'}>{p.side.toUpperCase()}</span></td>
                  <td className="p-3 text-right tabular-nums">{p.line}</td>
                  <td className="p-3 text-right tabular-nums font-semibold">{p.model.toFixed(1)}</td>
                  <td className="p-3 text-right"><EdgeDisplay value={p.edge} /></td>
                  <td className="p-3"><ConfidenceBar value={p.confidence} /></td>
                  <td className="p-3 text-xs text-muted-foreground">{p.toi}</td>
                  <td className="p-3 text-xs text-muted-foreground">{p.ppRole}</td>
                  <td className="p-3"><StatusBadge type={p.risk} /></td>
                  <td className="p-3"><StatusBadge type={p.recommendation} /></td>
                  <td className="p-3 text-xs text-muted-foreground">{p.bestBook}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Games */}
      <div className="grid md:grid-cols-3 gap-3">
        {nhlGames.map(g => (
          <div key={g.id} className="bg-card border border-border rounded-lg p-4">
            <div className="flex items-center justify-between mb-2">
              <span className="text-[10px] uppercase tracking-wider text-muted-foreground">{g.time}</span>
              <span className="text-[10px] tabular-nums font-medium text-primary">{g.propCount} props</span>
            </div>
            <p className="font-semibold text-sm">{g.away} @ {g.home}</p>
            <div className="flex gap-3 mt-1.5 text-xs text-muted-foreground">
              <span>ML: {g.line}</span><span>O/U: {g.total}</span>
            </div>
          </div>
        ))}
      </div>

      {/* Skater Prop Board */}
      <div className="bg-card border border-border rounded-lg">
        <div className="px-4 py-3 border-b border-border">
          <h2 className="text-sm font-semibold">Skater Prop Board</h2>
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
                <th className="text-left p-3 font-medium">TOI</th>
                <th className="text-left p-3 font-medium">PP</th>
                <th className="text-left p-3 font-medium">Line Combo</th>
                <th className="text-center p-3 font-medium">Move</th>
                <th className="text-left p-3 font-medium">Risk</th>
                <th className="text-left p-3 font-medium">Signal</th>
                <th className="text-left p-3 font-medium">Book</th>
              </tr>
            </thead>
            <tbody>
              {skaterProps.map(p => (
                <Fragment key={p.id}>
                  <tr className="border-b border-border/50 hover:bg-muted/30 transition-colors cursor-pointer" onClick={() => setExpandedRow(expandedRow === p.id ? null : p.id)}>
                    <td className="p-3 text-muted-foreground">{expandedRow === p.id ? <ChevronDown className="h-3 w-3" /> : <ChevronRight className="h-3 w-3" />}</td>
                    <td className="p-3"><span className="font-medium">{p.player}</span> <span className="text-[10px] text-muted-foreground">{p.team}</span></td>
                    <td className="p-3 text-xs text-muted-foreground">{p.opp}</td>
                    <td className="p-3 text-muted-foreground">{p.prop}</td>
                    <td className="p-3"><span className={p.side === 'over' ? 'text-positive font-medium' : 'text-negative font-medium'}>{p.side.toUpperCase()}</span></td>
                    <td className="p-3 text-right tabular-nums">{p.line}</td>
                    <td className="p-3 text-right tabular-nums font-semibold">{p.model.toFixed(1)}</td>
                    <td className="p-3 text-right"><EdgeDisplay value={p.edge} /></td>
                    <td className="p-3"><ConfidenceBar value={p.confidence} /></td>
                    <td className="p-3 text-xs text-muted-foreground">{p.toi}</td>
                    <td className="p-3 text-xs text-muted-foreground">{p.ppRole}</td>
                    <td className="p-3 text-xs text-muted-foreground">{p.linePair}</td>
                    <td className="p-3 text-center"><MovementIcon dir={p.movement} /></td>
                    <td className="p-3"><StatusBadge type={p.risk} /></td>
                    <td className="p-3"><StatusBadge type={p.recommendation} /></td>
                    <td className="p-3 text-xs text-muted-foreground">{p.bestBook}</td>
                  </tr>
                  {expandedRow === p.id && <tr><td colSpan={16}><SkaterDetail p={p} /></td></tr>}
                </Fragment>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Goalie Board */}
      <div className="bg-card border border-border rounded-lg">
        <div className="px-4 py-3 border-b border-border">
          <h2 className="text-sm font-semibold">Goalie Prop Board</h2>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-border text-[10px] uppercase tracking-wider text-muted-foreground">
                <th className="text-left p-3 font-medium">Goalie</th>
                <th className="text-left p-3 font-medium">Matchup</th>
                <th className="text-left p-3 font-medium">Prop</th>
                <th className="text-left p-3 font-medium">Side</th>
                <th className="text-right p-3 font-medium">Line</th>
                <th className="text-right p-3 font-medium">Model</th>
                <th className="text-right p-3 font-medium">Edge</th>
                <th className="text-left p-3 font-medium">Conf</th>
                <th className="text-right p-3 font-medium">Exp Shots</th>
                <th className="text-left p-3 font-medium">Opp Off</th>
                <th className="text-left p-3 font-medium">Record</th>
                <th className="text-left p-3 font-medium">Risk</th>
                <th className="text-left p-3 font-medium">Signal</th>
                <th className="text-left p-3 font-medium">Book</th>
              </tr>
            </thead>
            <tbody>
              {goalieProps.map(g => (
                <tr key={g.id} className="border-b border-border/50 hover:bg-muted/30 transition-colors">
                  <td className="p-3 font-medium">{g.goalie} <span className="text-[10px] text-muted-foreground">{g.team}</span></td>
                  <td className="p-3 text-xs text-muted-foreground">vs {g.opp}</td>
                  <td className="p-3 text-muted-foreground">{g.prop}</td>
                  <td className="p-3"><span className={g.side === 'over' ? 'text-positive font-medium' : 'text-negative font-medium'}>{g.side.toUpperCase()}</span></td>
                  <td className="p-3 text-right tabular-nums">{g.line}</td>
                  <td className="p-3 text-right tabular-nums font-semibold">{g.model.toFixed(1)}</td>
                  <td className="p-3 text-right"><EdgeDisplay value={g.edge} /></td>
                  <td className="p-3"><ConfidenceBar value={g.confidence} /></td>
                  <td className="p-3 text-right tabular-nums text-xs">{g.expShots}</td>
                  <td className="p-3 text-xs text-muted-foreground">{g.oppOff}</td>
                  <td className="p-3 text-xs text-muted-foreground">{g.record}</td>
                  <td className="p-3"><StatusBadge type={g.risk} /></td>
                  <td className="p-3"><StatusBadge type={g.recommendation} /></td>
                  <td className="p-3 text-xs text-muted-foreground">{g.book}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Context */}
      <div className="grid lg:grid-cols-3 gap-4">
        <div className="bg-card border border-border rounded-lg p-4 space-y-2">
          <h3 className="text-xs font-semibold">Line Combinations</h3>
          <div className="space-y-2 text-xs text-muted-foreground">
            <div><span className="text-foreground font-medium">EDM L1:</span> Hyman–McDavid–Draisaitl</div>
            <div><span className="text-foreground font-medium">TOR L1:</span> Nylander–Matthews–Marner</div>
            <div><span className="text-foreground font-medium">NYR L1:</span> Kreider–Zibanejad–Panarin</div>
          </div>
        </div>
        <div className="bg-card border border-border rounded-lg p-4 space-y-2">
          <h3 className="text-xs font-semibold">Power Play Units</h3>
          <div className="space-y-2 text-xs text-muted-foreground">
            <div><span className="text-foreground font-medium">EDM PP1:</span> McDavid QB · 28.4% conversion</div>
            <div><span className="text-foreground font-medium">TOR PP1:</span> Matthews net-front · 24.1%</div>
            <div><span className="text-foreground font-medium">COL PP1:</span> MacKinnon QB · 25.8%</div>
          </div>
        </div>
        <div className="bg-card border border-border rounded-lg p-4 space-y-2">
          <h3 className="text-xs font-semibold">Pace & Shot Tendencies</h3>
          <div className="space-y-2 text-xs text-muted-foreground">
            <div><span className="text-foreground font-medium">EDM:</span> 33.2 shots/game (5th)</div>
            <div><span className="text-foreground font-medium">COL:</span> 32.8 shots/game (7th)</div>
            <div><span className="text-foreground font-medium">CAR:</span> 34.1 shots/game (2nd)</div>
          </div>
        </div>
      </div>
    </div>
  );
}
