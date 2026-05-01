import { useState, Fragment } from 'react';
import { StatusBadge, ConfidenceBar, EdgeDisplay } from '@/components/StatusBadge';
import { SeasonBadge } from '@/components/SeasonBadge';
import { LiveOddsPanel } from '@/components/nba/LiveOddsPanel';
import { DbAlertsPanel } from '@/components/nba/DbAlertsPanel';
import { EdgeAlertsPanel } from '@/components/nba/EdgeAlertsPanel';
import { AutomationOverview } from '@/components/nba/AutomationOverview';
import { WhyThisBet, WhyButton, type WhyBetData } from '@/components/WhyThisBet';
import { useEdgeAlerts } from '@/hooks/use-edge-alerts';
import { TrendingUp, TrendingDown, Minus, ChevronDown, ChevronRight, Zap, Cloud, AlertTriangle } from 'lucide-react';

const games = [
  { id: '1', away: '#1 LSU', home: '#4 Vanderbilt', time: 'Fri 7:00 PM ET', ml: 'LSU -135', total: 9.5, weather: 'Clear 78°F Wind: 8mph Out', awayPitcher: 'Thatcher Hurd (R)', homePitcher: 'Carter Holton (L)', injuries: [], propCount: 12, bullpenNote: 'Vandy pen taxed — 14 IP last 3 days', awayERA: 3.42, homeERA: 3.18 },
  { id: '2', away: '#6 Tennessee', home: '#10 Florida', time: 'Fri 7:30 PM ET', ml: 'TENN -120', total: 8.5, weather: 'Humid 82°F Wind: 6mph In', awayPitcher: 'Drew Beam (R)', homePitcher: 'Jac Caglianone (L)', injuries: ['Christian Moore (Day-to-day — wrist)'], propCount: 10, bullpenNote: 'Florida pen fresh — off day yesterday', awayERA: 3.68, homeERA: 3.52 },
  { id: '3', away: '#3 Texas A&M', home: '#8 Arkansas', time: 'Sat 2:00 PM ET', ml: 'A&M -110', total: 10.5, weather: 'Partly Cloudy 74°F Wind: 12mph Out', awayPitcher: 'Ryan Prager (L)', homePitcher: 'Hagen Smith (L)', injuries: [], propCount: 8, bullpenNote: 'Both pens rested — series opener', awayERA: 3.22, homeERA: 3.88 },
  { id: '4', away: '#12 Wake Forest', home: '#5 Virginia', time: 'Sat 4:00 PM ET', ml: 'UVA -155', total: 8.5, weather: '68°F Clear', awayPitcher: 'Josh Hartle (L)', homePitcher: 'Evan Blanco (R)', injuries: [], propCount: 6, bullpenNote: 'UVA pen elite — 2.14 ERA', awayERA: 3.94, homeERA: 2.84 },
];

const pitcherBoard = [
  { id: 'pt1', pitcher: 'Thatcher Hurd', team: 'LSU', opp: 'Vanderbilt', hand: 'R', kLine: 6.5, kModel: 7.4, outsLine: 17.5, outsModel: 18.2, erLine: 2.5, erModel: 2.2, edge: 6.2, confidence: 68, recommendation: 'lean' as const, risk: 'medium' as const, movement: 'stable' as const, book: 'FanDuel', bestBook: 'DraftKings', bestKLine: 6, seasonK9: 10.8, oppKRate: 26.4, pitchCount: '85–95 expected', leash: 'Long — ace role', volatility: 'medium' as const, overHit: 66, last5K: [8, 5, 9, 6, 7], reasonsFor: ['Vandy 26% K rate — whiff-prone lineup', 'Hurd 10.8 K/9 — elite stuff', 'Over 6.5K in 3 of last 5'], reasonsAgainst: ['Vandy patient approach at times', 'SEC rivalry — may pitch cautiously early'] },
  { id: 'pt2', pitcher: 'Carter Holton', team: 'Vanderbilt', opp: 'LSU', hand: 'L', kLine: 7.5, kModel: 8.2, outsLine: 18.5, outsModel: 19.4, erLine: 2.5, erModel: 2.8, edge: 5.4, confidence: 64, recommendation: 'lean' as const, risk: 'medium' as const, movement: 'up' as const, book: 'BetMGM', bestBook: 'BetMGM', bestKLine: 7.5, seasonK9: 12.2, oppKRate: 24.8, pitchCount: '90–100 expected', leash: 'Friday ace — deep into games', volatility: 'medium' as const, overHit: 64, last5K: [9, 7, 10, 8, 8], reasonsFor: ['LSU 24.8% K rate — aggressive hitters', 'Holton 12.2 K/9 — best in SEC', 'Over in 4 of last 5'], reasonsAgainst: ['LSU lineup elite — can make contact', 'Bullpen taxed — may extend pitch count'] },
  { id: 'pt3', pitcher: 'Jac Caglianone', team: 'Florida', opp: 'Tennessee', hand: 'L', kLine: 6.5, kModel: 5.8, outsLine: 15.5, outsModel: 14.8, erLine: 3.5, erModel: 3.8, edge: -4.2, confidence: 40, recommendation: 'pass' as const, risk: 'high' as const, movement: 'down' as const, book: 'DraftKings', bestBook: 'DraftKings', bestKLine: 6.5, seasonK9: 8.4, oppKRate: 18.2, pitchCount: '75–85 expected', leash: 'Short — inconsistent outings', volatility: 'high' as const, overHit: 42, last5K: [4, 7, 3, 8, 5], reasonsFor: ['Dominant stuff when on'], reasonsAgainst: ['TENN only 18.2% K rate — contact team', 'Caglianone wild — 4.8 BB/9', 'Short leash — pen may come early', 'Under 6.5K in 3 of last 5'], },
  { id: 'pt4', pitcher: 'Hagen Smith', team: 'Arkansas', opp: 'Texas A&M', hand: 'L', kLine: 8.5, kModel: 9.4, outsLine: 18.5, outsModel: 19.8, erLine: 2.5, erModel: 2.0, edge: 5.8, confidence: 72, recommendation: 'strong' as const, risk: 'low' as const, movement: 'up' as const, book: 'Caesars', bestBook: 'FanDuel', bestKLine: 8, seasonK9: 13.6, oppKRate: 25.2, pitchCount: '95–105 expected', leash: 'Ace treatment — goes deep', volatility: 'low' as const, overHit: 72, last5K: [10, 8, 12, 9, 11], reasonsFor: ['A&M 25.2% K rate — aggressive approach', 'Smith 13.6 K/9 — best in college baseball', 'Over 8.5K in 4 of last 5', 'Series opener — full rest'], reasonsAgainst: ['A&M patient at times — walk rate concern'] },
];

const batterBoard = [
  { id: 'b1', player: 'Tommy White', team: 'LSU', opp: 'Holton (L)', prop: 'Total Bases', line: 1.5, model: 2.1, edge: 5.8, confidence: 64, side: 'over' as const, risk: 'medium' as const, recommendation: 'lean' as const, book: 'FanDuel', bestBook: 'DraftKings', bestLine: 1.5, order: 3, hand: 'R vs L', seasonAvg: 1.8, overHit: 62, last5: [3, 1, 2, 0, 3], volatility: 'high' as const, movement: 'stable' as const, reasonsFor: ['R vs L advantage — .342 BA vs lefties', 'White 3rd in order — max ABs', 'Wind blowing out 8mph'], reasonsAgainst: ['Holton elite — 12.2 K/9', 'College hitters volatile'] },
  { id: 'b2', player: 'Christian Moore', team: 'Tennessee', opp: 'Caglianone (L)', prop: 'Hits', line: 1.5, model: 1.2, edge: -3.4, confidence: 38, side: 'under' as const, risk: 'high' as const, recommendation: 'pass' as const, book: 'BetMGM', bestBook: 'BetMGM', bestLine: 1.5, order: 2, hand: 'R vs L', seasonAvg: 1.4, overHit: 44, last5: [2, 0, 1, 2, 1], volatility: 'high' as const, movement: 'down' as const, reasonsFor: [], reasonsAgainst: ['Day-to-day wrist — may be limited', 'Caglianone elite stuff when on', 'Only 1+ hits in 3 of last 5'] },
  { id: 'b3', player: 'Jace LaViolette', team: 'Texas A&M', opp: 'H. Smith (L)', prop: 'Total Bases', line: 1.5, model: 1.1, edge: -5.2, confidence: 34, side: 'under' as const, risk: 'high' as const, recommendation: 'pass' as const, book: 'DraftKings', bestBook: 'DraftKings', bestLine: 1.5, order: 4, hand: 'L vs L', seasonAvg: 1.6, overHit: 38, last5: [0, 2, 1, 0, 2], volatility: 'high' as const, movement: 'stable' as const, reasonsFor: [], reasonsAgainst: ['L vs L disadvantage — .228 BA vs LHP', 'Smith 13.6 K/9 — elite stuff', 'Under in 3 of last 5'] },
  { id: 'b4', player: 'Ethan Long', team: 'Arkansas', opp: 'Prager (L)', prop: 'Hits+Runs+RBI', line: 2.5, model: 3.2, edge: 4.8, confidence: 62, side: 'over' as const, risk: 'medium' as const, recommendation: 'lean' as const, book: 'FanDuel', bestBook: 'Caesars', bestLine: 2.5, order: 3, hand: 'R vs L', seasonAvg: 2.8, overHit: 60, last5: [4, 2, 3, 1, 4], volatility: 'medium' as const, movement: 'up' as const, reasonsFor: ['R vs L platoon advantage', '3rd in order — run production spot', 'Wind blowing out 12mph — hitter-friendly', 'Over in 3 of last 5'], reasonsAgainst: ['Prager solid — 3.22 ERA', 'College stat volatility'] },
];

const bestEdges = [...pitcherBoard.filter(p => p.edge > 3).map(p => ({ id: p.id, player: p.pitcher, prop: `K's O ${p.kLine}`, side: 'over' as const, line: p.kLine, model: p.kModel, edge: p.edge, confidence: p.confidence, risk: p.risk, book: p.bestBook, simHit: p.overHit, signal: p.recommendation })), ...batterBoard.filter(b => b.edge > 3).map(b => ({ id: b.id, player: b.player, prop: b.prop, side: b.side, line: b.line, model: b.model, edge: b.edge, confidence: b.confidence, risk: b.risk, book: b.bestBook, simHit: b.overHit, signal: b.recommendation }))].sort((a, b) => b.edge * b.confidence - a.edge * a.confidence).slice(0, 6);

const lineDiscrepancies = [
  { id: '1', market: 'H. Smith K\'s', bestOver: { line: 8, book: 'FanDuel' }, bestUnder: { line: 9, book: 'BetMGM' }, consensus: 8.5, diff: 1.0 },
  { id: '2', market: 'LSU @ Vandy Total', bestOver: { line: 9, book: 'DraftKings' }, bestUnder: { line: 10, book: 'Caesars' }, consensus: 9.5, diff: 1.0 },
  { id: '3', market: 'Holton K\'s', bestOver: { line: 7.5, book: 'BetMGM' }, bestUnder: { line: 8.5, book: 'FanDuel' }, consensus: 8, diff: 1.0 },
];

const simulations = [
  { id: '1', label: 'H. Smith K\'s', line: 8.5, mean: 9.6, median: 9, overPct: 72, underPct: 28, floor: 3, ceiling: 15, ev: '+2.4u' },
  { id: '2', label: 'Holton K\'s', line: 7.5, mean: 8.4, median: 8, overPct: 64, underPct: 36, floor: 2, ceiling: 14, ev: '+1.6u' },
  { id: '3', label: 'Hurd K\'s', line: 6.5, mean: 7.2, median: 7, overPct: 66, underPct: 34, floor: 2, ceiling: 12, ev: '+1.4u' },
  { id: '4', label: 'T. White TB', line: 1.5, mean: 2.0, median: 2, overPct: 62, underPct: 38, floor: 0, ceiling: 5, ev: '+1.0u' },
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

function PitcherDetail({ p }: { p: typeof pitcherBoard[0] }) {
  return (
    <div className="bg-muted/20 border-t border-border/30 px-4 py-4 space-y-4">
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3 sm:gap-2 lg:gap-3">
        <div className="space-y-2">
          <h4 className="text-[10px] uppercase tracking-widest text-muted-foreground font-semibold">Pitcher Profile</h4>
          <div className="grid grid-cols-2 gap-1.5 text-xs">
            <div className="bg-card rounded p-2 border border-border/50"><span className="text-muted-foreground block text-[10px]">K/9</span><span className="font-semibold tabular-nums">{p.seasonK9}</span></div>
            <div className="bg-card rounded p-2 border border-border/50"><span className="text-muted-foreground block text-[10px]">Opp K%</span><span className="font-semibold tabular-nums">{p.oppKRate}%</span></div>
            <div className="bg-card rounded p-2 border border-border/50"><span className="text-muted-foreground block text-[10px]">Pitch Count</span><span className="font-semibold text-[10px]">{p.pitchCount}</span></div>
            <div className="bg-card rounded p-2 border border-border/50"><span className="text-muted-foreground block text-[10px]">Leash</span><span className="font-semibold text-[10px]">{p.leash}</span></div>
          </div>
        </div>
        <div className="space-y-2">
          <h4 className="text-[10px] uppercase tracking-widest text-muted-foreground font-semibold">Last 5 K's</h4>
          <div className="flex items-end gap-1 h-14">
            {p.last5K.map((val, i) => {
              const max = Math.max(...p.last5K);
              const hit = val > p.kLine;
              return (
                <div key={i} className="flex-1 flex flex-col items-center gap-0.5">
                  <div className={`w-full rounded-sm ${hit ? 'bg-positive/60' : 'bg-negative/40'}`} style={{ height: `${(val / max) * 100}%`, minHeight: 4 }} />
                  <span className="text-[9px] tabular-nums text-muted-foreground">{val}</span>
                </div>
              );
            })}
          </div>
        </div>
        <div className="space-y-2 col-span-1">
          <h4 className="text-[10px] uppercase tracking-widest text-muted-foreground font-semibold">College Context</h4>
          <div className="bg-card rounded p-2 border border-border/50 text-[11px] space-y-1">
            <div className="text-caution font-medium">⚠ College = Higher Variance</div>
            <div className="text-muted-foreground">Bullpen reliability lower than pro level. Weather and roster changes impact outcomes more significantly.</div>
          </div>
        </div>
        <div className="space-y-2">
          <h4 className="text-[10px] uppercase tracking-widest text-muted-foreground font-semibold flex items-center gap-1"><span className="text-positive">✓</span> For</h4>
          <ul className="text-[11px] space-y-0.5 text-muted-foreground">{p.reasonsFor.map((r, i) => <li key={i} className="flex gap-1"><span className="text-positive shrink-0">+</span>{r}</li>)}</ul>
        </div>
        <div className="space-y-2">
          <h4 className="text-[10px] uppercase tracking-widest text-muted-foreground font-semibold flex items-center gap-1"><span className="text-negative">✗</span> Against</h4>
          <ul className="text-[11px] space-y-0.5 text-muted-foreground">{p.reasonsAgainst.map((r, i) => <li key={i} className="flex gap-1"><span className="text-negative shrink-0">−</span>{r}</li>)}</ul>
        </div>
      </div>
    </div>
  );
}

export default function CollegeBaseballDashboard() {
  const [expandedPitcher, setExpandedPitcher] = useState<string | null>(null);
  const [expandedBatter, setExpandedBatter] = useState<string | null>(null);
  const [whyData, setWhyData] = useState<WhyBetData | null>(null);
  const { alerts, processGames, clearAlerts, lastRefresh, gameCount, officialPlaysToday, aPlays, bPlays } = useEdgeAlerts();

  // Data now flows from Supabase odds_snapshots (populated by pull-odds edge function)

  const openWhyCBB = (p: { player: string; prop: string; side: string; line: number; model: number; edge: number; confidence: number; risk: string; book: string; simHit?: number }) => {
    setWhyData({
      player: p.player, team: '', prop: p.prop, side: p.side as 'over' | 'under', line: p.line,
      book: p.book, modelProjection: p.model, edge: p.edge,
      confidence: p.confidence, risk: p.risk as 'low' | 'medium' | 'high',
      recommendation: p.edge > 5 ? 'strong' : p.edge > 2 ? 'lean' : 'pass',
      simHitRate: p.simHit,
      reasonsFor: [`Model projects ${p.model} vs line ${p.line}`],
      reasonsAgainst: ['College markets = higher variance'],
    });
  };

  return (
    <div className="space-y-6">
      {whyData && <WhyThisBet data={whyData} onClose={() => setWhyData(null)} />}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 sm:gap-0">
        <div>
          <div className="flex items-center gap-2 flex-wrap">
            <h1 className="text-lg sm:text-xl font-bold tracking-tight">College Baseball Research Terminal</h1>
            <SeasonBadge sport="college_baseball" />
          </div>
          <p className="text-xs text-muted-foreground mt-0.5">NCAA Baseball · Friday/Saturday Series Slate</p>
        </div>
        <div className="flex items-center gap-2">
          <VolatilityBadge level="high" />
          <span className="text-[10px] text-muted-foreground">Pitching depth + bullpen variance = key college factor</span>
        </div>
      </div>

      {/* ─── LIVE SYSTEM ─── */}
      <AutomationOverview lastRefresh={lastRefresh} gameCount={gameCount} alertCount={alerts.length} officialPlays={officialPlaysToday} aPlays={aPlays} bPlays={bPlays} />
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-3 sm:gap-4">
        <div className="space-y-2 sm:space-y-3 md:space-y-4">
          <DbAlertsPanel sportKey="baseball_ncaa" />
          <EdgeAlertsPanel alerts={alerts} onClear={clearAlerts} />
        </div>
        <LiveOddsPanel onGamesLoaded={processGames} sportKey="baseball_college" />
      </div>

      {/* Game Slate */}
      <div>
        <h2 className="text-xs font-semibold uppercase tracking-widest text-muted-foreground mb-3">Series Slate</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-2 lg:gap-3">
          {games.map(g => (
            <div key={g.id} className="bg-card border border-border/60 rounded-lg p-3 space-y-2">
              <div className="flex justify-between items-start">
                <div><div className="text-sm font-semibold">{g.away}</div><div className="text-sm text-muted-foreground">@ {g.home}</div></div>
                <span className="text-[10px] text-muted-foreground">{g.time}</span>
              </div>
              <div className="flex gap-2 text-[10px]">
                <span className="bg-muted px-1 py-0.5 sm:px-1.5 rounded text-foreground font-medium tabular-nums">{g.ml}</span>
                <span className="bg-muted px-1 py-0.5 sm:px-1.5 rounded text-muted-foreground tabular-nums">O/U {g.total}</span>
              </div>
              <div className="text-[10px] space-y-0.5">
                <div className="text-muted-foreground">{g.awayPitcher} vs {g.homePitcher}</div>
                <div className="flex items-center gap-1 text-muted-foreground"><Cloud className="h-3 w-3" />{g.weather}</div>
              </div>
              <div className="grid grid-cols-2 gap-1 text-[10px]">
                <div className="bg-muted/50 rounded px-1.5 py-1"><span className="text-muted-foreground">Away ERA</span> <span className="text-foreground font-medium tabular-nums">{g.awayERA}</span></div>
                <div className="bg-muted/50 rounded px-1.5 py-1"><span className="text-muted-foreground">Home ERA</span> <span className="text-foreground font-medium tabular-nums">{g.homeERA}</span></div>
              </div>
              <div className="text-[10px] text-caution">{g.bullpenNote}</div>
              {g.injuries.length > 0 && <div className="text-[10px] text-caution flex items-center gap-1"><AlertTriangle className="h-3 w-3" />{g.injuries[0]}</div>}
            </div>
          ))}
        </div>
      </div>

      {/* Best Edges */}
      <div>
        <div className="flex items-center gap-2 mb-3"><Zap className="h-4 w-4 text-caution" /><h2 className="text-xs font-semibold uppercase tracking-widest text-muted-foreground">Best College Baseball Edges</h2></div>
        <div className="bg-card border border-border/60 rounded-lg overflow-hidden">
          <table className="w-full text-xs">
            <thead><tr className="border-b border-border/40 text-[10px] uppercase tracking-widest text-muted-foreground">
              <th className="text-left py-2 px-3">Player</th><th className="text-left py-2 px-3">Prop</th><th className="text-center py-2 px-3">Side</th><th className="text-center py-2 px-3">Line</th><th className="text-center py-2 px-3">Model</th><th className="text-center py-2 px-3">Edge</th><th className="text-center py-2 px-3">Conf</th><th className="text-center py-2 px-3">Sim</th><th className="text-center py-2 px-3">Signal</th><th className="text-center py-2 px-3">Book</th>
            </tr></thead>
            <tbody>{bestEdges.map(e => (
              <tr key={e.id} className="border-b border-border/20 hover:bg-muted/30">
                <td className="py-2 px-3 font-medium">{e.player}</td><td className="py-2 px-3 text-muted-foreground">{e.prop}</td>
                <td className="py-2 px-3 text-center"><span className={`text-[10px] font-bold uppercase ${e.side === 'over' ? 'text-positive' : 'text-negative'}`}>{e.side}</span></td>
                <td className="py-2 px-3 text-center tabular-nums">{e.line}</td><td className="py-2 px-3 text-center tabular-nums font-semibold">{e.model}</td>
                <td className="py-2 px-3 text-center"><EdgeDisplay value={e.edge} /></td><td className="py-2 px-3 text-center"><ConfidenceBar value={e.confidence} /></td>
                <td className="py-2 px-3 text-center tabular-nums font-medium">{e.simHit}%</td><td className="py-2 px-3 text-center"><StatusBadge type={e.signal} /></td>
                <td className="py-2 px-3 text-center text-muted-foreground">{e.book}</td>
              </tr>
            ))}</tbody>
          </table>
        </div>
      </div>

      {/* Pitcher Board */}
      <div>
        <h2 className="text-xs font-semibold uppercase tracking-widest text-muted-foreground mb-3">Pitching Matchup Board</h2>
        <div className="bg-card border border-border/60 rounded-lg overflow-hidden">
          <table className="w-full text-xs">
            <thead><tr className="border-b border-border/40 text-[10px] uppercase tracking-widest text-muted-foreground">
              <th className="text-left py-2 px-3">Pitcher</th><th className="text-left py-2 px-3">Team</th><th className="text-center py-2 px-3">Hand</th><th className="text-center py-2 px-3">K Line</th><th className="text-center py-2 px-3">K Model</th><th className="text-center py-2 px-3">Outs</th><th className="text-center py-2 px-3">ER</th><th className="text-center py-2 px-3">Edge</th><th className="text-center py-2 px-3">Conf</th><th className="text-center py-2 px-3">Vol</th><th className="text-center py-2 px-3">Signal</th><th className="text-center py-2 px-3">Book</th><th className="text-center py-2 px-3"><TrendingUp className="h-3 w-3 mx-auto" /></th>
            </tr></thead>
            <tbody>{pitcherBoard.map(p => (
              <Fragment key={p.id}>
                <tr className="border-b border-border/20 hover:bg-muted/30 cursor-pointer transition-colors" onClick={() => setExpandedPitcher(expandedPitcher === p.id ? null : p.id)}>
                  <td className="py-2 px-3 font-medium flex items-center gap-1.5">{expandedPitcher === p.id ? <ChevronDown className="h-3 w-3" /> : <ChevronRight className="h-3 w-3 text-muted-foreground" />}{p.pitcher}</td>
                  <td className="py-2 px-3 text-muted-foreground">{p.team}</td>
                  <td className="py-2 px-3 text-center"><span className={`text-[10px] font-bold ${p.hand === 'L' ? 'text-blue-400' : 'text-orange-400'}`}>{p.hand}</span></td>
                  <td className="py-2 px-3 text-center tabular-nums font-semibold">{p.kLine}</td><td className="py-2 px-3 text-center tabular-nums font-semibold">{p.kModel}</td>
                  <td className="py-2 px-3 text-center tabular-nums">{p.outsLine}</td><td className="py-2 px-3 text-center tabular-nums">{p.erLine}</td>
                  <td className="py-2 px-3 text-center"><EdgeDisplay value={p.edge} /></td><td className="py-2 px-3 text-center"><ConfidenceBar value={p.confidence} /></td>
                  <td className="py-2 px-3 text-center"><VolatilityBadge level={p.volatility} /></td>
                  <td className="py-2 px-3 text-center"><StatusBadge type={p.recommendation} /></td>
                  <td className="py-2 px-3 text-center text-muted-foreground">{p.bestBook}</td>
                  <td className="py-2 px-3 text-center"><MovementIcon dir={p.movement} /></td>
                </tr>
                {expandedPitcher === p.id && <tr><td colSpan={13}><PitcherDetail p={p} /></td></tr>}
              </Fragment>
            ))}</tbody>
          </table>
        </div>
      </div>

      {/* Batter Board */}
      <div>
        <h2 className="text-xs font-semibold uppercase tracking-widest text-muted-foreground mb-3">Batter Prop Board</h2>
        <div className="bg-card border border-border/60 rounded-lg overflow-hidden">
          <table className="w-full text-xs">
            <thead><tr className="border-b border-border/40 text-[10px] uppercase tracking-widest text-muted-foreground">
              <th className="text-left py-2 px-3">Player</th><th className="text-left py-2 px-3">Team</th><th className="text-center py-2 px-3">Order</th><th className="text-center py-2 px-3">Split</th><th className="text-left py-2 px-3">Prop</th><th className="text-center py-2 px-3">Side</th><th className="text-center py-2 px-3">Line</th><th className="text-center py-2 px-3">Model</th><th className="text-center py-2 px-3">Edge</th><th className="text-center py-2 px-3">Conf</th><th className="text-center py-2 px-3">Vol</th><th className="text-center py-2 px-3">Signal</th><th className="text-center py-2 px-3">Book</th>
            </tr></thead>
            <tbody>{batterBoard.map(b => (
              <Fragment key={b.id}>
                <tr className="border-b border-border/20 hover:bg-muted/30 cursor-pointer transition-colors" onClick={() => setExpandedBatter(expandedBatter === b.id ? null : b.id)}>
                  <td className="py-2 px-3 font-medium flex items-center gap-1.5">{expandedBatter === b.id ? <ChevronDown className="h-3 w-3" /> : <ChevronRight className="h-3 w-3 text-muted-foreground" />}{b.player}</td>
                  <td className="py-2 px-3 text-muted-foreground">{b.team}</td>
                  <td className="py-2 px-3 text-center tabular-nums font-medium">#{b.order}</td>
                  <td className="py-2 px-3 text-center text-[10px] text-muted-foreground">{b.hand}</td>
                  <td className="py-2 px-3">{b.prop}</td>
                  <td className="py-2 px-3 text-center"><span className={`text-[10px] font-bold uppercase ${b.side === 'over' ? 'text-positive' : 'text-negative'}`}>{b.side}</span></td>
                  <td className="py-2 px-3 text-center tabular-nums font-semibold">{b.line}</td><td className="py-2 px-3 text-center tabular-nums font-semibold">{b.model}</td>
                  <td className="py-2 px-3 text-center"><EdgeDisplay value={b.edge} /></td><td className="py-2 px-3 text-center"><ConfidenceBar value={b.confidence} /></td>
                  <td className="py-2 px-3 text-center"><VolatilityBadge level={b.volatility} /></td>
                  <td className="py-2 px-3 text-center"><StatusBadge type={b.recommendation} /></td>
                  <td className="py-2 px-3 text-center text-muted-foreground">{b.bestBook}</td>
                </tr>
                {expandedBatter === b.id && (
                  <tr><td colSpan={13}>
                    <div className="bg-muted/20 border-t border-border/30 px-4 py-3 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
                      <div className="space-y-1 text-xs">
                        <h4 className="text-[10px] uppercase tracking-widest text-muted-foreground font-semibold">Last 5</h4>
                        <div className="flex items-end gap-1 h-12">
                          {b.last5.map((val, i) => {
                            const max = Math.max(...b.last5, 1);
                            const hit = val > b.line;
                            return <div key={i} className="flex-1 flex flex-col items-center gap-0.5"><div className={`w-full rounded-sm ${hit ? 'bg-positive/60' : 'bg-negative/40'}`} style={{ height: `${(val / max) * 100}%`, minHeight: 4 }} /><span className="text-[9px] tabular-nums text-muted-foreground">{val}</span></div>;
                          })}
                        </div>
                      </div>
                      <div className="space-y-1"><h4 className="text-[10px] uppercase tracking-widest text-muted-foreground font-semibold">Context</h4><div className="grid grid-cols-2 gap-1 text-xs"><div className="bg-card rounded p-1.5 border border-border/50"><span className="text-muted-foreground block text-[10px]">Szn Avg</span><span className="font-semibold tabular-nums">{b.seasonAvg}</span></div><div className="bg-card rounded p-1.5 border border-border/50"><span className="text-muted-foreground block text-[10px]">Over Hit</span><span className="font-semibold tabular-nums">{b.overHit}%</span></div></div></div>
                      <div className="space-y-1"><h4 className="text-[10px] uppercase tracking-widest text-muted-foreground font-semibold flex items-center gap-1"><span className="text-positive">✓</span> For</h4><ul className="text-[11px] space-y-0.5 text-muted-foreground">{b.reasonsFor.map((r, i) => <li key={i} className="flex gap-1"><span className="text-positive shrink-0">+</span>{r}</li>)}</ul></div>
                      <div className="space-y-1"><h4 className="text-[10px] uppercase tracking-widest text-muted-foreground font-semibold flex items-center gap-1"><span className="text-negative">✗</span> Against</h4><ul className="text-[11px] space-y-0.5 text-muted-foreground">{b.reasonsAgainst.map((r, i) => <li key={i} className="flex gap-1"><span className="text-negative shrink-0">−</span>{r}</li>)}</ul></div>
                    </div>
                  </td></tr>
                )}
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
                  <td className="py-2 px-3 text-center"><span className={`font-bold tabular-nums ${l.diff >= 1.5 ? 'text-caution' : 'text-muted-foreground'}`}>{l.diff.toFixed(1)}</span></td>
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
                  <td className="py-2 px-3 text-center"><span className={`font-bold tabular-nums ${s.overPct >= 60 ? 'text-positive' : 'text-foreground'}`}>{s.overPct}%</span></td>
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
