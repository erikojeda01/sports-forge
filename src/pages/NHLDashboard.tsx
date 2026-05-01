import { useState, Fragment } from 'react';
import { StatusBadge, ConfidenceBar, EdgeDisplay } from '@/components/StatusBadge';
import { SeasonBadge } from '@/components/SeasonBadge';
import { LiveOddsPanel } from '@/components/nba/LiveOddsPanel';
import { DbAlertsPanel } from '@/components/nba/DbAlertsPanel';
import { EdgeAlertsPanel } from '@/components/nba/EdgeAlertsPanel';
import { AutomationOverview } from '@/components/nba/AutomationOverview';
import { WhyThisBet, WhyButton, type WhyBetData } from '@/components/WhyThisBet';
import { useEdgeAlerts } from '@/hooks/use-edge-alerts';
import { TrendingUp, TrendingDown, Minus, ChevronDown, ChevronRight, Zap, Shield, BarChart3, AlertTriangle } from 'lucide-react';

const nhlGames = [
  { id: '1', away: 'EDM', home: 'COL', time: '9:00 PM ET', line: 'COL -130', total: 6.5, propCount: 32, note: 'High-event game — top offenses collide', b2b: { away: false, home: false } },
  { id: '2', away: 'TOR', home: 'BOS', time: '7:00 PM ET', line: 'BOS -145', total: 6.0, propCount: 28, note: 'Goalie matchup favors BOS — Swayman elite at home', b2b: { away: false, home: false } },
  { id: '3', away: 'NYR', home: 'CAR', time: '7:30 PM ET', line: 'CAR -120', total: 5.5, propCount: 24, note: 'Low-event — elite goaltending both sides', b2b: { away: false, home: true } },
];

const skaterProps = [
  { id: '1', player: 'Connor McDavid', team: 'EDM', opp: 'COL', prop: 'Points', line: 1.5, model: 1.9, edge: 6.2, confidence: 71, side: 'over' as const, risk: 'medium' as const, recommendation: 'lean' as const, movement: 'stable' as const, book: 'FanDuel', bestBook: 'DraftKings', bestLine: 1.5, toi: '21:30', ppRole: 'PP1 QB', ppPct: '28.4%', linePair: 'Draisaitl/Hyman', last5: [2, 1, 3, 0, 2], seasonAvg: 1.6, overHit: 64, evGoals5: 1, ppGoals5: 1 },
  { id: '2', player: 'Auston Matthews', team: 'TOR', opp: 'BOS', prop: 'Shots', line: 3.5, model: 4.2, edge: 7.4, confidence: 74, side: 'over' as const, risk: 'low' as const, recommendation: 'strong' as const, movement: 'up' as const, book: 'DraftKings', bestBook: 'BetMGM', bestLine: 3.5, toi: '19:45', ppRole: 'PP1', ppPct: '24.1%', linePair: 'Marner/Nylander', last5: [5, 3, 6, 4, 4], seasonAvg: 4.1, overHit: 72, evGoals5: 2, ppGoals5: 0 },
  { id: '3', player: 'Nathan MacKinnon', team: 'COL', opp: 'EDM', prop: 'Points', line: 1.5, model: 1.7, edge: 3.8, confidence: 62, side: 'over' as const, risk: 'medium' as const, recommendation: 'lean' as const, movement: 'stable' as const, book: 'BetMGM', bestBook: 'FanDuel', bestLine: 1.5, toi: '20:15', ppRole: 'PP1 QB', ppPct: '25.8%', linePair: 'Rantanen/Lehkonen', last5: [2, 0, 3, 1, 1], seasonAvg: 1.4, overHit: 58, evGoals5: 1, ppGoals5: 1 },
  { id: '4', player: 'Artemi Panarin', team: 'NYR', opp: 'CAR', prop: 'Shots', line: 3.5, model: 3.0, edge: -4.2, confidence: 36, side: 'under' as const, risk: 'high' as const, recommendation: 'pass' as const, movement: 'down' as const, book: 'Caesars', bestBook: 'Caesars', bestLine: 3.5, toi: '19:00', ppRole: 'PP1', ppPct: '22.6%', linePair: 'Zibanejad/Kreider', last5: [2, 4, 1, 3, 3], seasonAvg: 3.2, overHit: 42, evGoals5: 0, ppGoals5: 1 },
  { id: '5', player: 'Leon Draisaitl', team: 'EDM', opp: 'COL', prop: 'Assists', line: 0.5, model: 0.9, edge: 8.1, confidence: 68, side: 'over' as const, risk: 'low' as const, recommendation: 'strong' as const, movement: 'stable' as const, book: 'FanDuel', bestBook: 'FanDuel', bestLine: 0.5, toi: '21:00', ppRole: 'PP1', ppPct: '28.4%', linePair: 'McDavid/Hyman', last5: [1, 0, 2, 1, 1], seasonAvg: 0.8, overHit: 68, evGoals5: 2, ppGoals5: 1 },
  { id: '6', player: 'Mitch Marner', team: 'TOR', opp: 'BOS', prop: 'Points', line: 0.5, model: 0.8, edge: 5.6, confidence: 65, side: 'over' as const, risk: 'medium' as const, recommendation: 'lean' as const, movement: 'up' as const, book: 'BetMGM', bestBook: 'DraftKings', bestLine: 0.5, toi: '20:30', ppRole: 'PP1', ppPct: '24.1%', linePair: 'Matthews/Nylander', last5: [1, 0, 2, 1, 0], seasonAvg: 0.9, overHit: 62, evGoals5: 0, ppGoals5: 1 },
  { id: '7', player: 'Mikko Rantanen', team: 'COL', opp: 'EDM', prop: 'Shots', line: 3.5, model: 3.8, edge: 3.4, confidence: 59, side: 'over' as const, risk: 'medium' as const, recommendation: 'lean' as const, movement: 'stable' as const, book: 'DraftKings', bestBook: 'FanDuel', bestLine: 3.5, toi: '19:30', ppRole: 'PP1', ppPct: '25.8%', linePair: 'MacKinnon/Lehkonen', last5: [4, 3, 5, 2, 4], seasonAvg: 3.6, overHit: 57, evGoals5: 1, ppGoals5: 0 },
];

const goalieProps = [
  { id: 'g1', goalie: 'Igor Shesterkin', team: 'NYR', opp: 'CAR', prop: 'Saves', line: 27.5, model: 29.4, edge: 4.8, confidence: 65, side: 'over' as const, risk: 'medium' as const, recommendation: 'lean' as const, book: 'BetMGM', bestBook: 'FanDuel', expShots: 31.2, oppOff: '12th', record: '18-8-2', svPct: '.921', gaa: 2.42, last5Saves: [32, 28, 34, 24, 30] },
  { id: 'g2', goalie: 'Stuart Skinner', team: 'EDM', opp: 'COL', prop: 'Saves', line: 28.5, model: 30.1, edge: 3.6, confidence: 58, side: 'over' as const, risk: 'medium' as const, recommendation: 'lean' as const, book: 'FanDuel', bestBook: 'DraftKings', expShots: 32.8, oppOff: '4th', record: '14-10-3', svPct: '.908', gaa: 2.94, last5Saves: [34, 26, 38, 28, 31] },
  { id: 'g3', goalie: 'Joseph Woll', team: 'TOR', opp: 'BOS', prop: 'Saves', line: 25.5, model: 24.8, edge: -2.1, confidence: 42, side: 'under' as const, risk: 'high' as const, recommendation: 'pass' as const, book: 'DraftKings', bestBook: 'DraftKings', expShots: 27.4, oppOff: '8th', record: '12-5-1', svPct: '.914', gaa: 2.58, last5Saves: [24, 28, 22, 26, 25] },
];

const bestEdges = skaterProps.filter(p => p.edge > 0).sort((a, b) => b.edge * b.confidence - a.edge * a.confidence).slice(0, 5);

const lineDiscrepancies = [
  { id: '1', player: 'McDavid', market: 'Points', bestOver: { line: 1.5, book: 'DraftKings' }, bestUnder: { line: 1.5, book: 'FanDuel' }, consensus: 1.5, diff: 0, note: 'Odds differ: DK -125 vs FD -140' },
  { id: '2', player: 'Matthews', market: 'Shots', bestOver: { line: 3.5, book: 'BetMGM' }, bestUnder: { line: 4.5, book: 'Caesars' }, consensus: 3.5, diff: 1.0 },
  { id: '3', player: 'Shesterkin', market: 'Saves', bestOver: { line: 27.5, book: 'FanDuel' }, bestUnder: { line: 29.5, book: 'DraftKings' }, consensus: 28.5, diff: 2.0 },
];

const simulations = [
  { id: '1', player: 'Matthews', prop: 'Shots', line: 3.5, mean: 4.1, median: 4, overPct: 72, underPct: 28, floor: 1, ceiling: 8 },
  { id: '2', player: 'Draisaitl', prop: 'Assists', line: 0.5, mean: 0.88, median: 1, overPct: 68, underPct: 32, floor: 0, ceiling: 3 },
  { id: '3', player: 'Shesterkin', prop: 'Saves', line: 27.5, mean: 29.2, median: 29, overPct: 64, underPct: 36, floor: 18, ceiling: 42 },
];

const MovementIcon = ({ dir }: { dir: string }) => {
  if (dir === 'up') return <TrendingUp className="h-3 w-3 text-positive" />;
  if (dir === 'down') return <TrendingDown className="h-3 w-3 text-negative" />;
  return <Minus className="h-3 w-3 text-muted-foreground" />;
};

function SkaterDetail({ p }: { p: typeof skaterProps[0] }) {
  return (
    <div className="bg-muted/20 border-t border-border/30 px-4 py-4">
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3 sm:gap-4 sm:gap-2 lg:gap-3 sm:gap-4">
        <div className="space-y-2">
          <h4 className="text-[10px] uppercase tracking-widest text-muted-foreground font-semibold">Ice Time & Role</h4>
          <div className="grid grid-cols-2 gap-1.5 text-xs">
            <div className="bg-card rounded p-2 border border-border/50"><span className="text-muted-foreground block text-[10px]">TOI</span><span className="font-semibold">{p.toi}</span></div>
            <div className="bg-card rounded p-2 border border-border/50"><span className="text-muted-foreground block text-[10px]">PP Role</span><span className="font-semibold">{p.ppRole}</span></div>
            <div className="bg-card rounded p-2 border border-border/50"><span className="text-muted-foreground block text-[10px]">PP%</span><span className="font-semibold tabular-nums">{p.ppPct}</span></div>
            <div className="bg-card rounded p-2 border border-border/50"><span className="text-muted-foreground block text-[10px]">Szn Avg</span><span className="font-semibold tabular-nums">{p.seasonAvg}</span></div>
          </div>
        </div>
        <div className="space-y-2">
          <h4 className="text-[10px] uppercase tracking-widest text-muted-foreground font-semibold">Line Combo</h4>
          <div className="text-xs bg-card rounded p-2 border border-border/50">
            <span className="text-muted-foreground block text-[10px]">Linemates</span>
            <span className="font-semibold">{p.linePair}</span>
          </div>
          <div className="grid grid-cols-2 gap-1.5 text-xs">
            <div className="bg-card rounded p-2 border border-border/50"><span className="text-muted-foreground block text-[10px]">EV Goals L5</span><span className="font-semibold tabular-nums">{p.evGoals5}</span></div>
            <div className="bg-card rounded p-2 border border-border/50"><span className="text-muted-foreground block text-[10px]">PP Goals L5</span><span className="font-semibold tabular-nums">{p.ppGoals5}</span></div>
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
          <h4 className="text-[10px] uppercase tracking-widest text-muted-foreground font-semibold">Matchup</h4>
          <div className="space-y-1 text-xs text-muted-foreground">
            <p>vs <span className="text-foreground font-medium">{p.opp}</span></p>
            <p>B2B: <span className="text-positive">No</span></p>
            <p>Home/Away: Neutral</p>
            <div className="flex items-center gap-1.5 text-positive mt-1"><Shield className="h-3 w-3" />No flags</div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default function NHLDashboard() {
  const [expandedRow, setExpandedRow] = useState<string | null>(null);
  const [propFilter, setPropFilter] = useState('All');
  const [whyData, setWhyData] = useState<WhyBetData | null>(null);
  const filteredSkaters = propFilter === 'All' ? skaterProps : skaterProps.filter(p => p.prop === propFilter);
  const { alerts, processGames, clearAlerts, lastRefresh, gameCount, officialPlaysToday, aPlays, bPlays } = useEdgeAlerts();

  // Data now flows from Supabase odds_snapshots (populated by pull-odds edge function)

  const openWhyNHL = (p: { player: string; team: string; prop: string; side: 'over' | 'under'; line: number; bestBook: string; model: number; edge: number; confidence: number; risk: 'low' | 'medium' | 'high'; recommendation: 'strong' | 'lean' | 'pass'; overHit: number }) => {
    setWhyData({
      player: p.player, team: p.team, prop: p.prop, side: p.side, line: p.line,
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
            <h1 className="text-lg sm:text-xl font-bold tracking-tight">NHL Research Terminal</h1>
            <SeasonBadge sport="nhl" />
          </div>
          <p className="text-xs text-muted-foreground mt-0.5">{nhlGames.length} games · {skaterProps.length + goalieProps.length} tracked props · Sample data</p>
        </div>
      </div>

      {/* ─── LIVE SYSTEM ─── */}
      <AutomationOverview lastRefresh={lastRefresh} gameCount={gameCount} alertCount={alerts.length} officialPlays={officialPlaysToday} aPlays={aPlays} bPlays={bPlays} />
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-3 sm:gap-4">
        <div className="space-y-2 sm:space-y-3 md:space-y-4">
          <DbAlertsPanel sportKey="icehockey_nhl" />
          <EdgeAlertsPanel alerts={alerts} onClear={clearAlerts} />
        </div>
        <LiveOddsPanel onGamesLoaded={processGames} sportKey="icehockey_nhl" />
      </div>

      {/* Best Edges */}
      <div className="bg-card border border-border rounded-lg">
        <div className="px-4 py-3 border-b border-border flex items-center gap-2">
          <Zap className="h-3.5 w-3.5 text-positive" />
          <h2 className="text-xs sm:text-sm font-semibold">Best NHL Edges Today</h2>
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
                <th className="text-left p-3 font-medium">TOI</th>
                <th className="text-left p-3 font-medium">PP</th>
                <th className="text-left p-3 font-medium">Risk</th>
                <th className="text-left p-3 font-medium">Signal</th>
                <th className="text-left p-3 font-medium">Book</th>
                <th className="text-center p-3 font-medium">Why</th>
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
                  <td className="p-3 text-right tabular-nums text-xs font-medium text-positive">{p.overHit}%</td>
                  <td className="p-3 text-xs text-muted-foreground">{p.toi}</td>
                  <td className="p-3 text-xs text-muted-foreground">{p.ppRole}</td>
                  <td className="p-3"><StatusBadge type={p.risk} /></td>
                  <td className="p-3"><StatusBadge type={p.recommendation} /></td>
                  <td className="p-3 text-xs text-muted-foreground">{p.bestBook}</td>
                  <td className="p-3"><WhyButton onClick={() => openWhyNHL(p)} quickReason={`Model: ${p.model.toFixed(1)} vs ${p.line}`} /></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Games */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
        {nhlGames.map(g => (
          <div key={g.id} className="bg-card border border-border rounded-lg p-3 sm:p-4">
            <div className="flex items-center justify-between mb-2">
              <span className="text-[10px] uppercase tracking-wider text-muted-foreground">{g.time}</span>
              <span className="text-[10px] tabular-nums font-medium text-primary">{g.propCount} props</span>
            </div>
            <p className="font-semibold text-sm">{g.away} @ {g.home}</p>
            <div className="flex gap-3 mt-1.5 text-xs text-muted-foreground">
              <span>ML: {g.line}</span><span>O/U: {g.total}</span>
            </div>
            <p className="text-[10px] sm:text-[11px] text-muted-foreground mt-1 italic">{g.note}</p>
            {g.b2b.home && <p className="text-[11px] text-caution mt-1 flex items-center gap-1"><AlertTriangle className="h-3 w-3" />{g.home} on B2B</p>}
          </div>
        ))}
      </div>

      {/* Skater Prop Board */}
      <div className="bg-card border border-border rounded-lg">
        <div className="flex items-center justify-between px-3 sm:px-4 py-3 border-b border-border flex-wrap gap-2">
          <div className="flex items-center gap-2">
            <BarChart3 className="h-3.5 w-3.5 text-muted-foreground" />
            <h2 className="text-xs sm:text-sm font-semibold">Skater Prop Board</h2>
            <span className="text-[10px] tabular-nums text-muted-foreground">{filteredSkaters.length} props</span>
          </div>
          <div className="flex gap-1.5">
            {['All', 'Points', 'Shots', 'Assists'].map(f => (
              <button key={f} onClick={() => setPropFilter(f)} className={`px-2.5 py-1 text-[10px] rounded-md font-medium transition-colors ${propFilter === f ? 'bg-primary text-primary-foreground' : 'bg-secondary text-secondary-foreground hover:bg-muted'}`}>{f}</button>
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
                <th className="text-left p-3 font-medium">TOI</th>
                <th className="text-left p-3 font-medium">PP</th>
                <th className="text-left p-3 font-medium">Line Combo</th>
                <th className="text-right p-3 font-medium">L5 Avg</th>
                <th className="text-center p-3 font-medium">Move</th>
                <th className="text-left p-3 font-medium">Risk</th>
                <th className="text-left p-3 font-medium">Signal</th>
                <th className="text-left p-3 font-medium">Book</th>
                <th className="text-center p-3 font-medium">Why</th>
              </tr>
            </thead>
            <tbody>
              {filteredSkaters.map(p => (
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
                    <td className="p-3 text-right tabular-nums text-xs font-medium">{p.seasonAvg}</td>
                    <td className="p-3 text-center"><MovementIcon dir={p.movement} /></td>
                    <td className="p-3"><StatusBadge type={p.risk} /></td>
                    <td className="p-3"><StatusBadge type={p.recommendation} /></td>
                    <td className="p-3 text-xs text-muted-foreground">{p.bestBook}</td>
                    <td className="p-3"><WhyButton onClick={() => openWhyNHL(p)} quickReason={`Model: ${p.model.toFixed(1)} vs ${p.line}`} /></td>
                  </tr>
                  {expandedRow === p.id && <tr><td colSpan={18}><SkaterDetail p={p} /></td></tr>}
                </Fragment>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Goalie Board */}
      <div className="bg-card border border-border rounded-lg">
        <div className="px-4 py-3 border-b border-border flex items-center gap-2">
          <BarChart3 className="h-3.5 w-3.5 text-muted-foreground" />
          <h2 className="text-xs sm:text-sm font-semibold">Goalie Prop Board</h2>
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
                <th className="text-left p-3 font-medium">SV%</th>
                <th className="text-left p-3 font-medium">GAA</th>
                <th className="text-left p-3 font-medium">Record</th>
                <th className="text-left p-3 font-medium">Opp Off</th>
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
                  <td className="p-3 text-xs tabular-nums text-muted-foreground">{g.svPct}</td>
                  <td className="p-3 text-xs tabular-nums text-muted-foreground">{g.gaa}</td>
                  <td className="p-3 text-xs text-muted-foreground">{g.record}</td>
                  <td className="p-3 text-xs text-muted-foreground">{g.oppOff}</td>
                  <td className="p-3"><StatusBadge type={g.risk} /></td>
                  <td className="p-3"><StatusBadge type={g.recommendation} /></td>
                  <td className="p-3 text-xs text-muted-foreground">{g.bestBook}</td>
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
            <p className="text-[10px] text-muted-foreground">{lineDiscrepancies.length} discrepancies</p>
          </div>
          <div className="p-3 space-y-3">
            {lineDiscrepancies.map(d => (
              <div key={d.id} className="border border-border/50 rounded-md p-3 space-y-1.5">
                <div className="flex items-center justify-between">
                  <span className="text-sm font-medium">{d.player} — {d.market}</span>
                  {d.diff > 0 && <span className="text-[10px] tabular-nums font-medium text-caution">Δ {d.diff}</span>}
                </div>
                {'note' in d && d.note ? (
                  <p className="text-[10px] text-muted-foreground">{d.note}</p>
                ) : (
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
                )}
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
            <h3 className="text-xs font-semibold">Team Context</h3>
          </div>
          <div className="p-3 space-y-3 text-xs">
            <div className="border border-border/50 rounded-md p-3 space-y-1.5">
              <h4 className="font-medium">Line Combinations</h4>
              <div className="space-y-1 text-muted-foreground">
                <div><span className="text-foreground font-medium">EDM L1:</span> Hyman–McDavid–Draisaitl</div>
                <div><span className="text-foreground font-medium">TOR L1:</span> Nylander–Matthews–Marner</div>
                <div><span className="text-foreground font-medium">NYR L1:</span> Kreider–Zibanejad–Panarin</div>
              </div>
            </div>
            <div className="border border-border/50 rounded-md p-3 space-y-1.5">
              <h4 className="font-medium">Power Play Units</h4>
              <div className="space-y-1 text-muted-foreground">
                <div><span className="text-foreground font-medium">EDM PP1:</span> 28.4% · McDavid QB</div>
                <div><span className="text-foreground font-medium">TOR PP1:</span> 24.1% · Matthews net-front</div>
                <div><span className="text-foreground font-medium">COL PP1:</span> 25.8% · MacKinnon QB</div>
              </div>
            </div>
            <div className="border border-border/50 rounded-md p-3 space-y-1.5">
              <h4 className="font-medium">Shot Tendencies</h4>
              <div className="space-y-1 text-muted-foreground">
                <div><span className="text-foreground font-medium">EDM:</span> 33.2 shots/gm (5th)</div>
                <div><span className="text-foreground font-medium">COL:</span> 32.8 shots/gm (7th)</div>
                <div><span className="text-foreground font-medium">CAR:</span> 34.1 shots/gm (2nd)</div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
