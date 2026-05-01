import { useState, Fragment } from 'react';
import { StatusBadge, ConfidenceBar, EdgeDisplay } from '@/components/StatusBadge';
import { SeasonBadge } from '@/components/SeasonBadge';
import { LiveOddsPanel } from '@/components/nba/LiveOddsPanel';
import { DbAlertsPanel } from '@/components/nba/DbAlertsPanel';
import { EdgeAlertsPanel } from '@/components/nba/EdgeAlertsPanel';
import { AutomationOverview } from '@/components/nba/AutomationOverview';
import { WhyThisBet, WhyButton, type WhyBetData } from '@/components/WhyThisBet';
import { useEdgeAlerts } from '@/hooks/use-edge-alerts';
import { TrendingUp, TrendingDown, Minus, ChevronDown, ChevronRight, Zap, Cloud, AlertTriangle, Shield, BarChart3 } from 'lucide-react';

const ncaafGames = [
  { id: '1', away: '#3 Ohio State', home: '#7 Penn State', time: 'Sat 12:00 PM ET', spread: 'OSU -3.5', total: 46.5, weather: 'Partly Cloudy 52°F', injuries: ['TreVeyon Henderson (Q — hamstring)'], propCount: 28, script: 'Rivalry game — tight script likely', vegasImplied: { away: 25, home: 21.5 }, awayOffEff: 38.2, homeDefEff: 18.4, homeField: '+3.1' },
  { id: '2', away: '#1 Georgia', home: '#12 Ole Miss', time: 'Sat 3:30 PM ET', spread: 'UGA -6', total: 53.5, weather: 'Clear 71°F', injuries: [], propCount: 24, script: 'High-scoring — elite offenses both sides', vegasImplied: { away: 29.75, home: 23.75 }, awayOffEff: 41.6, homeDefEff: 22.8, homeField: '+2.8' },
  { id: '3', away: '#5 Texas', home: '#14 Oklahoma', time: 'Sat 7:00 PM ET', spread: 'TEX -4.5', total: 50.5, weather: 'Clear 68°F', injuries: ['Quinn Ewers (Probable — oblique)'], propCount: 22, script: 'Red River — emotions + chaos factor', vegasImplied: { away: 27.5, home: 23 }, awayOffEff: 39.4, homeDefEff: 20.1, homeField: 'Neutral' },
  { id: '4', away: '#8 Michigan', home: 'Iowa', time: 'Sat 3:30 PM ET', spread: 'MICH -7.5', total: 38.5, weather: '48°F Wind 14mph', injuries: [], propCount: 18, script: 'Low-scoring defensive grind', vegasImplied: { away: 23, home: 15.5 }, awayOffEff: 32.8, homeDefEff: 16.2, homeField: '+2.4' },
];

const gameBettingBoard = [
  { id: '1', matchup: 'Ohio State @ Penn State', spread: -3.5, spreadModel: -2.8, spreadEdge: 1.8, total: 46.5, totalModel: 44.2, totalEdge: -3.2, ml: -175, confidence: 58, signal: 'lean' as const, risk: 'medium' as const, book: 'FanDuel', bestBook: 'DraftKings', bestSpread: -3, movement: 'down' as const, volatility: 'high' as const },
  { id: '2', matchup: 'Georgia @ Ole Miss', spread: -6, spreadModel: -7.2, spreadEdge: 3.4, total: 53.5, totalModel: 55.8, totalEdge: 2.8, ml: -240, confidence: 72, signal: 'strong' as const, risk: 'low' as const, book: 'BetMGM', bestBook: 'Caesars', bestSpread: -5.5, movement: 'up' as const, volatility: 'medium' as const },
  { id: '3', matchup: 'Texas @ Oklahoma', spread: -4.5, spreadModel: -5.1, spreadEdge: 1.2, total: 50.5, totalModel: 49.8, totalEdge: -0.8, ml: -195, confidence: 54, signal: 'lean' as const, risk: 'high' as const, book: 'Caesars', bestBook: 'BetMGM', bestSpread: -4, movement: 'stable' as const, volatility: 'high' as const },
  { id: '4', matchup: 'Michigan @ Iowa', spread: -7.5, spreadModel: -9.4, spreadEdge: 4.6, total: 38.5, totalModel: 36.1, totalEdge: -3.8, ml: -320, confidence: 68, signal: 'lean' as const, risk: 'low' as const, book: 'DraftKings', bestBook: 'FanDuel', bestSpread: -7, movement: 'stable' as const, volatility: 'low' as const },
  { id: '5', matchup: 'Alabama @ Tennessee', spread: -1.5, spreadModel: -0.4, spreadEdge: -2.8, total: 51.5, totalModel: 52.6, totalEdge: 1.4, ml: -125, confidence: 42, signal: 'pass' as const, risk: 'high' as const, book: 'ESPN BET', bestBook: 'Caesars', bestSpread: -1, movement: 'up' as const, volatility: 'high' as const },
];

const playerProps = [
  { id: 'p1', player: 'Carson Beck', team: 'UGA', opp: 'Ole Miss', pos: 'QB', prop: 'Pass Yards', line: 272.5, model: 288, edge: 4.1, confidence: 66, side: 'over' as const, risk: 'medium' as const, recommendation: 'lean' as const, movement: 'up' as const, book: 'FanDuel', bestBook: 'DraftKings', bestLine: 271.5, last5: [298, 254, 312, 268, 285], seasonAvg: 281.4, volatility: 'medium' as const, overHit: 62, reasonsFor: ['Ole Miss 42nd pass defense — exploitable', 'High total — pass volume expected', 'Beck 280+ in 3 of last 5'], reasonsAgainst: ['UGA may lean on run game if leading', 'Rivalry intensity — more conservative?'], flags: [] },
  { id: 'p2', player: 'Quinn Ewers', team: 'TEX', opp: 'Oklahoma', pos: 'QB', prop: 'Pass Yards', line: 248.5, model: 241, edge: -2.1, confidence: 38, side: 'under' as const, risk: 'high' as const, recommendation: 'pass' as const, movement: 'down' as const, book: 'BetMGM', bestBook: 'BetMGM', bestLine: 248.5, last5: [262, 218, 274, 232, 248], seasonAvg: 252.8, volatility: 'high' as const, overHit: 44, reasonsFor: [], reasonsAgainst: ['Oblique concern — may limit throws', 'Red River chaos — unpredictable', 'OU 18th vs pass — not soft enough'], flags: ['Probable — oblique'] },
  { id: 'p3', player: 'TreVeyon Henderson', team: 'OSU', opp: 'Penn State', pos: 'RB', prop: 'Rush Yards', line: 72.5, model: 68, edge: -3.8, confidence: 40, side: 'under' as const, risk: 'high' as const, recommendation: 'pass' as const, movement: 'stable' as const, book: 'DraftKings', bestBook: 'DraftKings', bestLine: 72.5, last5: [88, 54, 98, 62, 78], seasonAvg: 76.4, volatility: 'high' as const, overHit: 46, reasonsFor: ['OSU elite rushing attack'], reasonsAgainst: ['Hamstring Q — may be limited', 'PSU 8th rush defense — stout front', 'Committee backfield risk'], flags: ['Q — hamstring'] },
  { id: 'p4', player: 'Jaxon Dart', team: 'Ole Miss', opp: 'Georgia', pos: 'QB', prop: 'Pass Yards', line: 258.5, model: 268, edge: 2.8, confidence: 60, side: 'over' as const, risk: 'medium' as const, recommendation: 'lean' as const, movement: 'up' as const, book: 'Caesars', bestBook: 'FanDuel', bestLine: 257.5, last5: [284, 242, 298, 256, 272], seasonAvg: 264.2, volatility: 'medium' as const, overHit: 58, reasonsFor: ['Trailing game script likely vs UGA', 'Dart forced to pass volume', 'UGA secondary beatable deep'], reasonsAgainst: ['UGA pass rush — quick pressure', 'Turnover risk in high-pressure spots'], flags: [] },
  { id: 'p5', player: 'Bucky Irving', team: 'UGA', opp: 'Ole Miss', pos: 'RB', prop: 'Rush Yards', line: 68.5, model: 78, edge: 7.2, confidence: 70, side: 'over' as const, risk: 'low' as const, recommendation: 'strong' as const, movement: 'stable' as const, book: 'BetMGM', bestBook: 'BetMGM', bestLine: 68.5, last5: [82, 74, 94, 62, 88], seasonAvg: 80.8, volatility: 'medium' as const, overHit: 68, reasonsFor: ['Ole Miss 64th rush D — soft front', 'UGA positive script — run heavy', '68+ in 4 of last 5', 'Feature back role solidified'], reasonsAgainst: ['Committee risk if game gets away'], flags: [] },
  { id: 'p6', player: 'Marvin Harrison Jr', team: 'OSU', opp: 'Penn State', pos: 'WR', prop: 'Rec Yards', line: 78.5, model: 84, edge: 4.4, confidence: 64, side: 'over' as const, risk: 'medium' as const, recommendation: 'lean' as const, movement: 'up' as const, book: 'FanDuel', bestBook: 'Caesars', bestLine: 77.5, last5: [92, 64, 108, 72, 86], seasonAvg: 82.4, volatility: 'medium' as const, overHit: 62, reasonsFor: ['Elite talent — 30% target share', 'PSU secondary 24th — beatable outside', 'MHJ big-game performer'], reasonsAgainst: ['PSU may bracket MHJ with safety help', 'Low total suggests defensive game'], flags: [] },
];

const bestEdges = [...gameBettingBoard.filter(g => g.spreadEdge > 2).map(g => ({ id: g.id, player: g.matchup, prop: 'Spread', side: 'away' as const, line: g.spread, model: g.spreadModel, edge: g.spreadEdge, confidence: g.confidence, risk: g.risk, book: g.bestBook, simHit: Math.round(50 + g.spreadEdge * 3), signal: g.signal, type: 'game' })), ...playerProps.filter(p => p.edge > 2).map(p => ({ id: p.id, player: p.player, prop: p.prop, side: p.side, line: p.line, model: p.model, edge: p.edge, confidence: p.confidence, risk: p.risk, book: p.bestBook, simHit: p.overHit, signal: p.recommendation, type: 'player' }))].sort((a, b) => b.edge * b.confidence - a.edge * a.confidence).slice(0, 8);

const lineDiscrepancies = [
  { id: '1', market: 'OSU @ PSU Spread', bestOver: { line: -3, book: 'DraftKings' }, bestUnder: { line: -4, book: 'Caesars' }, consensus: -3.5, diff: 1.0 },
  { id: '2', market: 'UGA @ Ole Miss Total', bestOver: { line: 53, book: 'FanDuel' }, bestUnder: { line: 54.5, book: 'BetMGM' }, consensus: 53.5, diff: 1.5 },
  { id: '3', market: 'B. Irving Rush Yds', bestOver: { line: 68.5, book: 'BetMGM' }, bestUnder: { line: 71.5, book: 'FanDuel' }, consensus: 70, diff: 3.0 },
  { id: '4', market: 'C. Beck Pass Yds', bestOver: { line: 271.5, book: 'DraftKings' }, bestUnder: { line: 274.5, book: 'Caesars' }, consensus: 272.5, diff: 3.0 },
];

const simulations = [
  { id: '1', label: 'UGA Spread -6', line: 6, mean: 7.4, median: 7, overPct: 62, underPct: 38, floor: -14, ceiling: 28, ev: '+1.6u' },
  { id: '2', label: 'B. Irving Rush', line: 68.5, mean: 78.2, median: 76, overPct: 68, underPct: 32, floor: 24, ceiling: 138, ev: '+2.1u' },
  { id: '3', label: 'C. Beck Pass', line: 272.5, mean: 286.4, median: 282, overPct: 62, underPct: 38, floor: 168, ceiling: 398, ev: '+1.2u' },
  { id: '4', label: 'MICH Spread -7.5', line: 7.5, mean: 9.8, median: 10, overPct: 64, underPct: 36, floor: -8, ceiling: 28, ev: '+1.4u' },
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
          <h4 className="text-[10px] uppercase tracking-widest text-muted-foreground font-semibold">Season Context</h4>
          <div className="grid grid-cols-2 gap-1.5 text-xs">
            <div className="bg-card rounded p-2 border border-border/50"><span className="text-muted-foreground block text-[10px]">Szn Avg</span><span className="font-semibold tabular-nums">{p.seasonAvg}</span></div>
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
          {p.flags.length > 0 && (
            <div className="mt-2 space-y-0.5">{p.flags.map((f, i) => <div key={i} className="text-[10px] text-caution flex items-center gap-1"><AlertTriangle className="h-3 w-3" />{f}</div>)}</div>
          )}
        </div>
      </div>
    </div>
  );
}

export default function NCAAFDashboard() {
  const [expandedProp, setExpandedProp] = useState<string | null>(null);
  const [expandedGame, setExpandedGame] = useState<string | null>(null);
  const [propFilter, setPropFilter] = useState('All');
  const [whyData, setWhyData] = useState<WhyBetData | null>(null);
  const propTypes = ['All', 'Pass Yards', 'Rush Yards', 'Rec Yards', 'TDs'];
  const { alerts, processGames, clearAlerts, lastRefresh, gameCount, officialPlaysToday, aPlays, bPlays } = useEdgeAlerts();

  // Data now flows from Supabase odds_snapshots (populated by pull-odds edge function)

  const openWhyNCAAF = (p: { player: string; team?: string; prop: string; side: string; line: number; model: number; edge: number; confidence: number; risk: string; book: string; simHit?: number; reasonsFor?: string[]; reasonsAgainst?: string[] }) => {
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
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 sm:gap-0">
        <div>
          <div className="flex items-center gap-2 flex-wrap">
            <h1 className="text-lg sm:text-xl font-bold tracking-tight">NCAAF Research Terminal</h1>
            <SeasonBadge sport="ncaaf" />
          </div>
          <p className="text-xs text-muted-foreground mt-0.5">College Football · Week 8 · Saturday Slate</p>
        </div>
        <div className="flex items-center gap-2">
          <VolatilityBadge level="high" />
          <span className="text-[10px] text-muted-foreground">College markets = wider edges + higher variance</span>
        </div>
      </div>

      {/* ─── LIVE SYSTEM ─── */}
      <AutomationOverview lastRefresh={lastRefresh} gameCount={gameCount} alertCount={alerts.length} officialPlays={officialPlaysToday} aPlays={aPlays} bPlays={bPlays} />
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-3 sm:gap-4">
        <div className="space-y-2 sm:space-y-3 md:space-y-4">
          <DbAlertsPanel sportKey="americanfootball_ncaaf" />
          <EdgeAlertsPanel alerts={alerts} onClear={clearAlerts} />
        </div>
        <LiveOddsPanel onGamesLoaded={processGames} sportKey="americanfootball_ncaaf" />
      </div>

      {/* Game Slate */}
      <div>
        <h2 className="text-xs font-semibold uppercase tracking-widest text-muted-foreground mb-3">Weekly Slate</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-2 lg:gap-3">
          {ncaafGames.map(g => (
            <div key={g.id} className="bg-card border border-border/60 rounded-lg p-3 space-y-2">
              <div className="flex justify-between items-start">
                <div>
                  <div className="text-sm font-semibold">{g.away}</div>
                  <div className="text-sm text-muted-foreground">@ {g.home}</div>
                </div>
                <span className="text-[10px] text-muted-foreground">{g.time}</span>
              </div>
              <div className="flex gap-2 text-[10px]">
                <span className="bg-muted px-1 py-0.5 sm:px-1.5 rounded text-foreground font-medium tabular-nums">{g.spread}</span>
                <span className="bg-muted px-1 py-0.5 sm:px-1.5 rounded text-muted-foreground tabular-nums">O/U {g.total}</span>
              </div>
              <div className="flex items-center gap-1 text-[10px] text-muted-foreground">
                <Cloud className="h-3 w-3" />{g.weather}
              </div>
              <div className="grid grid-cols-2 gap-1 text-[10px]">
                <div className="bg-muted/50 rounded px-1.5 py-1"><span className="text-muted-foreground">Off Eff</span> <span className="text-foreground font-medium tabular-nums">{g.awayOffEff}</span></div>
                <div className="bg-muted/50 rounded px-1.5 py-1"><span className="text-muted-foreground">Def Eff</span> <span className="text-foreground font-medium tabular-nums">{g.homeDefEff}</span></div>
              </div>
              {g.injuries.length > 0 && (
                <div className="text-[10px] text-caution flex items-center gap-1"><AlertTriangle className="h-3 w-3" />{g.injuries[0]}</div>
              )}
              <div className="text-[10px] text-muted-foreground">{g.propCount} props tracked</div>
            </div>
          ))}
        </div>
      </div>

      {/* Best Edges */}
      <div>
        <div className="flex items-center gap-2 mb-3">
          <Zap className="h-4 w-4 text-caution" />
          <h2 className="text-xs font-semibold uppercase tracking-widest text-muted-foreground">Best NCAAF Edges Today</h2>
        </div>
        <div className="bg-card border border-border/60 rounded-lg overflow-hidden">
          <table className="w-full text-xs">
            <thead><tr className="border-b border-border/40 text-[10px] uppercase tracking-widest text-muted-foreground">
              <th className="text-left py-2 px-3">Play</th>
              <th className="text-left py-2 px-3">Prop</th>
              <th className="text-center py-2 px-3">Side</th>
              <th className="text-center py-2 px-3">Line</th>
              <th className="text-center py-2 px-3">Model</th>
              <th className="text-center py-2 px-3">Edge</th>
              <th className="text-center py-2 px-3">Conf</th>
              <th className="text-center py-2 px-3">Sim Hit</th>
              <th className="text-center py-2 px-3">Signal</th>
              <th className="text-center py-2 px-3">Book</th>
            </tr></thead>
            <tbody>{bestEdges.map(e => (
              <tr key={e.id} className="border-b border-border/20 hover:bg-muted/30 transition-colors">
                <td className="py-2 px-3 font-medium">{e.player}</td>
                <td className="py-2 px-3 text-muted-foreground">{e.prop}</td>
                <td className="py-2 px-3 text-center"><span className={`text-[10px] font-bold uppercase ${e.side === 'over' || e.side === 'away' ? 'text-positive' : 'text-negative'}`}>{e.side}</span></td>
                <td className="py-2 px-3 text-center tabular-nums">{e.line}</td>
                <td className="py-2 px-3 text-center tabular-nums font-semibold">{e.model}</td>
                <td className="py-2 px-3 text-center"><EdgeDisplay value={e.edge} /></td>
                <td className="py-2 px-3 text-center"><ConfidenceBar value={e.confidence} /></td>
                <td className="py-2 px-3 text-center tabular-nums font-medium">{e.simHit}%</td>
                <td className="py-2 px-3 text-center"><StatusBadge type={e.signal} /></td>
                <td className="py-2 px-3 text-center text-muted-foreground">{e.book}</td>
              </tr>
            ))}</tbody>
          </table>
        </div>
      </div>

      {/* Game Betting Board */}
      <div>
        <h2 className="text-xs font-semibold uppercase tracking-widest text-muted-foreground mb-3">Game Betting Board</h2>
        <div className="bg-card border border-border/60 rounded-lg overflow-hidden">
          <table className="w-full text-xs">
            <thead><tr className="border-b border-border/40 text-[10px] uppercase tracking-widest text-muted-foreground">
              <th className="text-left py-2 px-3">Matchup</th>
              <th className="text-center py-2 px-3">Spread</th>
              <th className="text-center py-2 px-3">Model</th>
              <th className="text-center py-2 px-3">Edge</th>
              <th className="text-center py-2 px-3">Total</th>
              <th className="text-center py-2 px-3">Tot Model</th>
              <th className="text-center py-2 px-3">Tot Edge</th>
              <th className="text-center py-2 px-3">Conf</th>
              <th className="text-center py-2 px-3">Vol</th>
              <th className="text-center py-2 px-3">Signal</th>
              <th className="text-center py-2 px-3">Best Book</th>
              <th className="text-center py-2 px-3"><TrendingUp className="h-3 w-3 mx-auto" /></th>
            </tr></thead>
            <tbody>{gameBettingBoard.map(g => (
              <Fragment key={g.id}>
                <tr className="border-b border-border/20 hover:bg-muted/30 cursor-pointer transition-colors" onClick={() => setExpandedGame(expandedGame === g.id ? null : g.id)}>
                  <td className="py-2 px-3 font-medium flex items-center gap-1.5">{expandedGame === g.id ? <ChevronDown className="h-3 w-3" /> : <ChevronRight className="h-3 w-3 text-muted-foreground" />}{g.matchup}</td>
                  <td className="py-2 px-3 text-center tabular-nums font-semibold">{g.spread}</td>
                  <td className="py-2 px-3 text-center tabular-nums">{g.spreadModel}</td>
                  <td className="py-2 px-3 text-center"><EdgeDisplay value={g.spreadEdge} /></td>
                  <td className="py-2 px-3 text-center tabular-nums">{g.total}</td>
                  <td className="py-2 px-3 text-center tabular-nums">{g.totalModel}</td>
                  <td className="py-2 px-3 text-center"><EdgeDisplay value={g.totalEdge} /></td>
                  <td className="py-2 px-3 text-center"><ConfidenceBar value={g.confidence} /></td>
                  <td className="py-2 px-3 text-center"><VolatilityBadge level={g.volatility} /></td>
                  <td className="py-2 px-3 text-center"><StatusBadge type={g.signal} /></td>
                  <td className="py-2 px-3 text-center text-muted-foreground text-[10px]">{g.bestBook} ({g.bestSpread})</td>
                  <td className="py-2 px-3 text-center"><MovementIcon dir={g.movement} /></td>
                </tr>
                {expandedGame === g.id && (
                  <tr><td colSpan={12}>
                    <div className="bg-muted/20 border-t border-border/30 px-4 py-3 grid grid-cols-2 sm:grid-cols-4 gap-3 text-[10px] sm:text-[11px]">
                      <div className="bg-card rounded p-2 border border-border/50">
                        <span className="text-[10px] text-muted-foreground block">Coaching Tendency</span>
                        <span className="text-foreground">Run-heavy in rivalry games</span>
                      </div>
                      <div className="bg-card rounded p-2 border border-border/50">
                        <span className="text-[10px] text-muted-foreground block">Home Field</span>
                        <span className="text-foreground font-medium tabular-nums">+3.1 pts advantage</span>
                      </div>
                      <div className="bg-card rounded p-2 border border-border/50">
                        <span className="text-[10px] text-muted-foreground block">Depth Chart</span>
                        <span className="text-foreground">No significant changes</span>
                      </div>
                      <div className="bg-card rounded p-2 border border-border/50">
                        <span className="text-[10px] text-muted-foreground block">Travel / Fatigue</span>
                        <span className="text-foreground">Short trip — no impact</span>
                      </div>
                    </div>
                  </td></tr>
                )}
              </Fragment>
            ))}</tbody>
          </table>
        </div>
      </div>

      {/* Player Prop Board */}
      <div>
        <div className="flex items-center justify-between mb-3">
          <h2 className="text-xs font-semibold uppercase tracking-widest text-muted-foreground">Player Prop Board</h2>
          <div className="flex gap-1">
            {propTypes.map(t => (
              <button key={t} onClick={() => setPropFilter(t)} className={`text-[10px] px-2 py-1 rounded transition-colors ${propFilter === t ? 'bg-primary/20 text-primary font-semibold' : 'text-muted-foreground hover:text-foreground'}`}>{t}</button>
            ))}
          </div>
        </div>
        <div className="bg-card border border-border/60 rounded-lg overflow-hidden">
          <table className="w-full text-xs">
            <thead><tr className="border-b border-border/40 text-[10px] uppercase tracking-widest text-muted-foreground">
              <th className="text-left py-2 px-3">Player</th>
              <th className="text-left py-2 px-3">Team</th>
              <th className="text-left py-2 px-3">Opp</th>
              <th className="text-left py-2 px-3">Prop</th>
              <th className="text-center py-2 px-3">Side</th>
              <th className="text-center py-2 px-3">Line</th>
              <th className="text-center py-2 px-3">Model</th>
              <th className="text-center py-2 px-3">Edge</th>
              <th className="text-center py-2 px-3">Conf</th>
              <th className="text-center py-2 px-3">Vol</th>
              <th className="text-center py-2 px-3">Signal</th>
              <th className="text-center py-2 px-3">Book</th>
              <th className="text-center py-2 px-3"><TrendingUp className="h-3 w-3 mx-auto" /></th>
            </tr></thead>
            <tbody>{playerProps.filter(p => propFilter === 'All' || p.prop === propFilter).map(p => (
              <Fragment key={p.id}>
                <tr className="border-b border-border/20 hover:bg-muted/30 cursor-pointer transition-colors" onClick={() => setExpandedProp(expandedProp === p.id ? null : p.id)}>
                  <td className="py-2 px-3 font-medium flex items-center gap-1.5">{expandedProp === p.id ? <ChevronDown className="h-3 w-3" /> : <ChevronRight className="h-3 w-3 text-muted-foreground" />}{p.player}</td>
                  <td className="py-2 px-3 text-muted-foreground">{p.team}</td>
                  <td className="py-2 px-3 text-muted-foreground">{p.opp}</td>
                  <td className="py-2 px-3">{p.prop}</td>
                  <td className="py-2 px-3 text-center"><span className={`text-[10px] font-bold uppercase ${p.side === 'over' ? 'text-positive' : 'text-negative'}`}>{p.side}</span></td>
                  <td className="py-2 px-3 text-center tabular-nums font-semibold">{p.line}</td>
                  <td className="py-2 px-3 text-center tabular-nums font-semibold">{p.model}</td>
                  <td className="py-2 px-3 text-center"><EdgeDisplay value={p.edge} /></td>
                  <td className="py-2 px-3 text-center"><ConfidenceBar value={p.confidence} /></td>
                  <td className="py-2 px-3 text-center"><VolatilityBadge level={p.volatility} /></td>
                  <td className="py-2 px-3 text-center"><StatusBadge type={p.recommendation} /></td>
                  <td className="py-2 px-3 text-center text-muted-foreground">{p.bestBook}</td>
                  <td className="py-2 px-3 text-center"><MovementIcon dir={p.movement} /></td>
                </tr>
                {expandedProp === p.id && <tr><td colSpan={13}><PropDetail p={p} /></td></tr>}
              </Fragment>
            ))}</tbody>
          </table>
        </div>
      </div>

      {/* Line Shopping + Simulations */}
      <div className="grid grid-cols-2 gap-3 sm:gap-4">
        {/* Line Discrepancies */}
        <div>
          <h2 className="text-xs font-semibold uppercase tracking-widest text-muted-foreground mb-3">Line Shopping</h2>
          <div className="bg-card border border-border/60 rounded-lg overflow-hidden">
            <table className="w-full text-xs">
              <thead><tr className="border-b border-border/40 text-[10px] uppercase tracking-widest text-muted-foreground">
                <th className="text-left py-2 px-3">Market</th>
                <th className="text-center py-2 px-3">Best Over</th>
                <th className="text-center py-2 px-3">Consensus</th>
                <th className="text-center py-2 px-3">Best Under</th>
                <th className="text-center py-2 px-3">Diff</th>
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

        {/* Simulation */}
        <div>
          <h2 className="text-xs font-semibold uppercase tracking-widest text-muted-foreground mb-3">Simulation Snapshots</h2>
          <div className="bg-card border border-border/60 rounded-lg overflow-hidden">
            <table className="w-full text-xs">
              <thead><tr className="border-b border-border/40 text-[10px] uppercase tracking-widest text-muted-foreground">
                <th className="text-left py-2 px-3">Prop</th>
                <th className="text-center py-2 px-3">Line</th>
                <th className="text-center py-2 px-3">Mean</th>
                <th className="text-center py-2 px-3">Over%</th>
                <th className="text-center py-2 px-3">Range</th>
                <th className="text-center py-2 px-3">EV</th>
              </tr></thead>
              <tbody>{simulations.map(s => (
                <tr key={s.id} className="border-b border-border/20 hover:bg-muted/30">
                  <td className="py-2 px-3 font-medium">{s.label}</td>
                  <td className="py-2 px-3 text-center tabular-nums">{s.line}</td>
                  <td className="py-2 px-3 text-center tabular-nums font-semibold">{s.mean}</td>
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
