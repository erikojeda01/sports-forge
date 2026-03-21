import { useState, Fragment } from 'react';
import { StatusBadge, ConfidenceBar, EdgeDisplay } from '@/components/StatusBadge';
import { TrendingUp, TrendingDown, Minus, ChevronDown, ChevronRight, Zap, Clock } from 'lucide-react';

const matches = [
  { id: '1', home: 'Manchester City', away: 'Arsenal', time: 'Sat 12:30 PM ET', league: 'EPL', total: 2.5, propCount: 24 },
  { id: '2', home: 'Real Madrid', away: 'Barcelona', time: 'Sat 3:00 PM ET', league: 'La Liga', total: 3.5, propCount: 28 },
  { id: '3', home: 'Liverpool', away: 'Chelsea', time: 'Sun 11:30 AM ET', league: 'EPL', total: 3.0, propCount: 20 },
];

const playerProps = [
  { id: '1', player: 'Erling Haaland', club: 'MCI', opp: 'ARS', prop: 'Shots on Target', line: 1.5, model: 2.2, edge: 8.4, confidence: 73, side: 'over' as const, risk: 'low' as const, recommendation: 'strong' as const, movement: 'stable' as const, book: 'FanDuel', bestBook: 'BetMGM', role: 'ST', expMin: 90, form: 'hot' as const, last5: [2, 3, 1, 2, 3] },
  { id: '2', player: 'Mohamed Salah', club: 'LIV', opp: 'CHE', prop: 'Shots', line: 2.5, model: 3.1, edge: 5.8, confidence: 67, side: 'over' as const, risk: 'medium' as const, recommendation: 'lean' as const, movement: 'up' as const, book: 'DraftKings', bestBook: 'FanDuel', role: 'RW', expMin: 85, form: 'hot' as const, last5: [3, 2, 4, 2, 3] },
  { id: '3', player: 'Vinícius Jr.', club: 'RMA', opp: 'BAR', prop: 'Shots on Target', line: 1.5, model: 1.8, edge: 4.2, confidence: 61, side: 'over' as const, risk: 'medium' as const, recommendation: 'lean' as const, movement: 'stable' as const, book: 'BetMGM', bestBook: 'DraftKings', role: 'LW', expMin: 90, form: 'neutral' as const, last5: [2, 1, 0, 2, 1] },
  { id: '4', player: 'Bukayo Saka', club: 'ARS', opp: 'MCI', prop: 'Shots', line: 2.5, model: 2.8, edge: 3.2, confidence: 58, side: 'over' as const, risk: 'medium' as const, recommendation: 'lean' as const, movement: 'down' as const, book: 'Caesars', bestBook: 'ESPN BET', role: 'RW', expMin: 90, form: 'neutral' as const, last5: [3, 2, 1, 4, 2] },
  { id: '5', player: 'Robert Lewandowski', club: 'BAR', opp: 'RMA', prop: 'Goals', line: 0.5, model: 0.6, edge: 5.1, confidence: 55, side: 'over' as const, risk: 'high' as const, recommendation: 'lean' as const, movement: 'stable' as const, book: 'FanDuel', bestBook: 'FanDuel', role: 'ST', expMin: 85, form: 'hot' as const, last5: [1, 0, 1, 0, 1] },
];

const teamProps = [
  { id: 't1', match: 'MCI vs ARS', market: 'Total Goals', line: 2.5, model: 2.8, edge: 3.4, confidence: 60, side: 'over' as const, recommendation: 'lean' as const, tempo: 'High press', goalExp: 2.9, book: 'DraftKings' },
  { id: 't2', match: 'RMA vs BAR', market: 'Total Goals', line: 3.5, model: 3.2, edge: -2.8, confidence: 42, side: 'under' as const, recommendation: 'pass' as const, tempo: 'Counter-heavy', goalExp: 3.1, book: 'FanDuel' },
  { id: 't3', match: 'LIV vs CHE', market: 'Total Goals', line: 3.0, model: 3.4, edge: 4.6, confidence: 63, side: 'over' as const, recommendation: 'lean' as const, tempo: 'Uptempo', goalExp: 3.3, book: 'BetMGM' },
];

const bestEdges = playerProps.filter(p => p.edge > 0).sort((a, b) => b.edge * b.confidence - a.edge * a.confidence).slice(0, 4);

const MovementIcon = ({ dir }: { dir: string }) => {
  if (dir === 'up') return <TrendingUp className="h-3 w-3 text-positive" />;
  if (dir === 'down') return <TrendingDown className="h-3 w-3 text-negative" />;
  return <Minus className="h-3 w-3 text-muted-foreground" />;
};

function PlayerDetail({ p }: { p: typeof playerProps[0] }) {
  return (
    <div className="bg-muted/20 border-t border-border/30 px-4 py-4">
      <div className="grid grid-cols-4 gap-4">
        <div className="space-y-2">
          <h4 className="text-[10px] uppercase tracking-widest text-muted-foreground font-semibold">Role</h4>
          <div className="grid grid-cols-2 gap-2 text-xs">
            <div className="bg-card rounded p-2 border border-border/50"><span className="text-muted-foreground block">Position</span><span className="font-semibold">{p.role}</span></div>
            <div className="bg-card rounded p-2 border border-border/50"><span className="text-muted-foreground block">Exp Min</span><span className="font-semibold tabular-nums">{p.expMin}'</span></div>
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
          <h4 className="text-[10px] uppercase tracking-widest text-muted-foreground font-semibold">Form</h4>
          <div className="text-xs space-y-1">
            <StatusBadge type={p.form} />
            <p className="text-muted-foreground mt-1">Set-piece: {p.role === 'ST' ? 'Primary' : 'Secondary'}</p>
            <p className="text-muted-foreground">Rotation risk: Low</p>
          </div>
        </div>
        <div className="space-y-2">
          <h4 className="text-[10px] uppercase tracking-widest text-muted-foreground font-semibold">Opponent</h4>
          <div className="text-xs space-y-1 text-muted-foreground">
            <p>vs <span className="text-foreground font-medium">{p.opp}</span></p>
            <p>Defensive strength: Above average</p>
            <p>Recent form: 3W-1D-1L</p>
          </div>
        </div>
      </div>
    </div>
  );
}

export default function SoccerDashboard() {
  const [expandedRow, setExpandedRow] = useState<string | null>(null);

  return (
    <div className="space-y-5 max-w-[1400px]">
      <div>
        <div className="flex items-center gap-2">
          <h1 className="text-xl font-bold tracking-tight">Soccer Research Terminal</h1>
          <span className="text-[10px] font-semibold uppercase tracking-widest px-2 py-0.5 rounded bg-muted text-muted-foreground">Varies</span>
        </div>
        <p className="text-xs text-muted-foreground mt-0.5">{matches.length} matches · EPL / La Liga · Sample data</p>
      </div>

      {/* Best Edges */}
      <div className="bg-card border border-border rounded-lg">
        <div className="px-4 py-3 border-b border-border flex items-center gap-2">
          <Zap className="h-3.5 w-3.5 text-positive" />
          <h2 className="text-sm font-semibold">Best Soccer Edges</h2>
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
      <div className="grid md:grid-cols-3 gap-3">
        {matches.map(m => (
          <div key={m.id} className="bg-card border border-border rounded-lg p-4">
            <div className="flex items-center justify-between mb-2">
              <span className="text-[10px] uppercase tracking-wider text-muted-foreground">{m.league} · {m.time}</span>
              <span className="text-[10px] tabular-nums font-medium text-primary">{m.propCount} props</span>
            </div>
            <p className="font-semibold text-sm">{m.home} vs {m.away}</p>
            <p className="text-xs text-muted-foreground mt-1">Total: {m.total}</p>
          </div>
        ))}
      </div>

      {/* Player Market Board */}
      <div className="bg-card border border-border rounded-lg">
        <div className="px-4 py-3 border-b border-border">
          <h2 className="text-sm font-semibold">Player Market Board</h2>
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
                <th className="text-right p-3 font-medium">Min</th>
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
                    <td className="p-3 text-right tabular-nums text-xs text-muted-foreground">{p.expMin}'</td>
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
        <div className="px-4 py-3 border-b border-border">
          <h2 className="text-sm font-semibold">Team Market Board</h2>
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
                  <td className="p-3 text-right tabular-nums text-xs">{t.goalExp}</td>
                  <td className="p-3"><StatusBadge type={t.recommendation} /></td>
                  <td className="p-3 text-xs text-muted-foreground">{t.book}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Context */}
      <div className="grid lg:grid-cols-3 gap-4">
        {matches.map(m => (
          <div key={m.id} className="bg-card border border-border rounded-lg p-4 space-y-2">
            <h3 className="text-xs font-semibold">{m.home} vs {m.away}</h3>
            <div className="space-y-1.5 text-xs text-muted-foreground">
              <div className="flex items-center gap-1.5"><Clock className="h-3 w-3" />{m.time} · {m.league}</div>
              <div>Tempo: High-intensity expected</div>
              <div>Defensive context: Both teams organized</div>
              <div>xG total: ~{m.total}</div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
