import { useState, Fragment } from 'react';
import { StatusBadge, ConfidenceBar, EdgeDisplay } from '@/components/StatusBadge';
import { HelpTip } from '@/components/HelpTip';
import { WhyThisBet, WhyButton, type WhyBetData } from '@/components/WhyThisBet';
import { SeasonBadge } from '@/components/SeasonBadge';
import { LiveOddsPanel } from '@/components/nba/LiveOddsPanel';
import { DbAlertsPanel } from '@/components/nba/DbAlertsPanel';
import { EdgeAlertsPanel } from '@/components/nba/EdgeAlertsPanel';
import { AutomationOverview } from '@/components/nba/AutomationOverview';
import { useEdgeAlerts } from '@/hooks/use-edge-alerts';
import { TrendingUp, TrendingDown, Minus, ChevronDown, ChevronRight, Zap, Cloud, AlertTriangle, Shield, BarChart3, CheckCircle, XCircle } from 'lucide-react';

const nflGames = [
  { id: '1', away: 'KC', home: 'BAL', time: 'Sun 1:00 PM ET', spread: 'BAL -1.5', total: 48.5, weather: 'Clear 68°F', injuries: ['Rashod Bateman (Q — knee)', 'Isiah Pacheco (Q — ribs)'], propCount: 56, script: 'Competitive — full usage expected', vegasImplied: { away: 23.5, home: 25 }, awayRunRate: 42, homeRunRate: 46, awayPassRate: 58, homePassRate: 54 },
  { id: '2', away: 'SF', home: 'DAL', time: 'Sun 4:25 PM ET', spread: 'SF -3', total: 46.5, weather: 'Dome', injuries: ['Deebo Samuel (Q — shoulder)'], propCount: 52, script: 'SF controls pace — expect ground game', vegasImplied: { away: 24.75, home: 21.75 }, awayRunRate: 48, homeRunRate: 38, awayPassRate: 52, homePassRate: 62 },
  { id: '3', away: 'MIA', home: 'BUF', time: 'Mon 8:15 PM ET', spread: 'BUF -3.5', total: 51.5, weather: '38°F Wind 18mph', injuries: ['Tua Tagovailoa (Probable)', 'Jaylen Waddle (Q — ankle)'], propCount: 44, script: 'Cold/wind caps deep passing — underneath routes', vegasImplied: { away: 24, home: 27.5 }, awayRunRate: 36, homeRunRate: 44, awayPassRate: 64, homePassRate: 56 },
];

const qbProps = [
  { id: 'qb1', player: 'Patrick Mahomes', team: 'KC', opp: 'BAL', prop: 'Pass Yards', line: 275.5, model: 292, edge: 4.2, confidence: 66, side: 'over' as const, risk: 'medium' as const, recommendation: 'lean' as const, movement: 'up' as const, book: 'FanDuel', bestBook: 'DraftKings', bestLine: 274.5, compLine: 22.5, tdLine: 2.5, rushLine: 28.5, intLine: 0.5, overHit: 61, last5: [298, 261, 314, 248, 282], seasonAvg: 278.4, oppPassRk: 12, reasonsFor: ['BAL 12th vs pass — exploitable secondary', 'Mahomes 292+ in 3 of last 5', 'KC likely trailing — pass-heavy script'], reasonsAgainst: ['BAL pass rush elite — pressure rate 32%', 'Kelce may draw double coverage'], flags: [] },
  { id: 'qb2', player: 'Lamar Jackson', team: 'BAL', opp: 'KC', prop: 'Rush Yards', line: 62.5, model: 71, edge: 7.8, confidence: 73, side: 'over' as const, risk: 'low' as const, recommendation: 'strong' as const, movement: 'stable' as const, book: 'BetMGM', bestBook: 'BetMGM', bestLine: 62.5, compLine: 235.5, tdLine: 2.5, rushLine: 62.5, intLine: 0.5, overHit: 72, last5: [78, 55, 92, 64, 71], seasonAvg: 68.4, oppPassRk: 8, reasonsFor: ['KC 22nd vs rushing QBs — weak edge contain', 'Lamar 68+ in 4 of last 5', 'Designed runs increasing in game plan', 'BAL home — favorable game script'], reasonsAgainst: ['KC may spy Lamar with LB'], flags: [] },
  { id: 'qb3', player: 'Brock Purdy', team: 'SF', opp: 'DAL', prop: 'Pass Yards', line: 248.5, model: 261, edge: 3.6, confidence: 60, side: 'over' as const, risk: 'medium' as const, recommendation: 'lean' as const, movement: 'down' as const, book: 'Caesars', bestBook: 'ESPN BET', bestLine: 247.5, compLine: 21.5, tdLine: 1.5, rushLine: 18.5, intLine: 0.5, overHit: 58, last5: [272, 234, 288, 221, 256], seasonAvg: 254.2, oppPassRk: 18, reasonsFor: ['DAL 18th vs pass — secondary struggles', 'Deebo creates YAC volume'], reasonsAgainst: ['SF run-heavy — may not need to pass', 'Game script may favor ground if leading'], flags: ['Deebo Samuel Q — shoulder'] },
  { id: 'qb4', player: 'Josh Allen', team: 'BUF', opp: 'MIA', prop: 'Pass TDs', line: 2.5, model: 2.1, edge: -4.8, confidence: 35, side: 'under' as const, risk: 'high' as const, recommendation: 'pass' as const, movement: 'stable' as const, book: 'DraftKings', bestBook: 'DraftKings', bestLine: 2.5, compLine: 265.5, tdLine: 2.5, rushLine: 42.5, intLine: 0.5, overHit: 38, last5: [3, 1, 2, 3, 2], seasonAvg: 2.2, oppPassRk: 14, reasonsFor: ['Home game advantage'], reasonsAgainst: ['Cold/wind caps deep passing', 'Allen may run more in cold weather', 'MIA secondary improving — Ramsey effect', 'Under 2.5 in 3 of last 5'], flags: ['Weather: 38°F Wind 18mph'] },
  { id: 'qb5', player: 'Dak Prescott', team: 'DAL', opp: 'SF', prop: 'Pass Yards', line: 262.5, model: 278, edge: 4.1, confidence: 62, side: 'over' as const, risk: 'medium' as const, recommendation: 'lean' as const, movement: 'up' as const, book: 'BetMGM', bestBook: 'FanDuel', bestLine: 261.5, compLine: 24.5, tdLine: 1.5, rushLine: 12.5, intLine: 0.5, overHit: 60, last5: [288, 244, 302, 256, 271], seasonAvg: 268.8, oppPassRk: 6, reasonsFor: ['DAL likely trailing — high-volume passing', 'Lamb elite target — 30% target share'], reasonsAgainst: ['SF 6th vs pass — elite secondary', 'Negative game script may increase turnovers'], flags: [] },
];

const skillProps = [
  { id: 's1', player: 'Tyreek Hill', team: 'MIA', pos: 'WR', opp: 'BUF', prop: 'Rec Yards', line: 72.5, model: 64, edge: -5.1, confidence: 37, side: 'under' as const, risk: 'high' as const, recommendation: 'pass' as const, movement: 'down' as const, book: 'DraftKings', bestBook: 'DraftKings', snapShare: 94, targetShare: 28, routePart: 92, rzRole: 'Primary', last5: [88, 42, 104, 55, 71], seasonAvg: 74.2, overHit: 42, oppPosRk: 4, adot: 12.4, yac: 4.8, reasonsFor: ['Volume getter — 28% target share'], reasonsAgainst: ['Weather: 38°F Wind 18mph — limits deep routes', 'BUF 4th vs WR — White Island coverage', 'Hill ADOT 12.4 — wind kills deep game', 'Under in 3 of last 5'], flags: ['Weather: Cold/Wind'] },
  { id: 's2', player: "Ja'Marr Chase", team: 'CIN', pos: 'WR', opp: '-', prop: 'Receptions', line: 5.5, model: 6.4, edge: 5.1, confidence: 63, side: 'over' as const, risk: 'low' as const, recommendation: 'lean' as const, movement: 'stable' as const, book: 'BetMGM', bestBook: 'BetMGM', snapShare: 95, targetShare: 31, routePart: 96, rzRole: 'Primary', last5: [7, 4, 8, 5, 6], seasonAvg: 6.1, overHit: 64, oppPosRk: 0, adot: 10.8, yac: 5.2, reasonsFor: ['31% target share — highest on team', 'Over in 3 of last 5'], reasonsAgainst: ['Volatile — 4 rec in game 2'], flags: [] },
  { id: 's3', player: 'Derrick Henry', team: 'BAL', pos: 'RB', opp: 'KC', prop: 'Rush Yards', line: 82.5, model: 91, edge: 6.5, confidence: 70, side: 'over' as const, risk: 'low' as const, recommendation: 'lean' as const, movement: 'up' as const, book: 'Caesars', bestBook: 'FanDuel', snapShare: 68, targetShare: 4, routePart: 22, rzRole: 'Primary', last5: [102, 78, 95, 64, 88], seasonAvg: 86.4, overHit: 66, oppPosRk: 18, adot: 0, yac: 0, reasonsFor: ['KC 18th vs RB rush — soft front', 'Henry 86+ in 4 of last 5', 'BAL home — positive game script', 'Henry 22+ carries/g average'], reasonsAgainst: ['If BAL trails, run game abandoned', 'Pacheco matchup less relevant'], flags: [] },
  { id: 's4', player: 'Travis Kelce', team: 'KC', pos: 'TE', opp: 'BAL', prop: 'Rec Yards', line: 52.5, model: 58, edge: 5.8, confidence: 64, side: 'over' as const, risk: 'medium' as const, recommendation: 'lean' as const, movement: 'stable' as const, book: 'FanDuel', bestBook: 'BetMGM', snapShare: 82, targetShare: 22, routePart: 78, rzRole: 'Secondary', last5: [64, 42, 71, 38, 55], seasonAvg: 54.8, overHit: 60, oppPosRk: 14, adot: 7.2, yac: 5.8, reasonsFor: ['BAL 14th vs TE — soft zone coverage', 'Kelce ADOT only 7.2 — short routes unaffected by weather', 'Mahomes–Kelce connection reliable in big games'], reasonsAgainst: ['BAL may bracket Kelce with safety', 'Kelce volatile — 38 yds 2 games ago'], flags: [] },
  { id: 's5', player: 'Christian McCaffrey', team: 'SF', pos: 'RB', opp: 'DAL', prop: 'Rush+Rec Yds', line: 108.5, model: 118, edge: 5.4, confidence: 68, side: 'over' as const, risk: 'low' as const, recommendation: 'lean' as const, movement: 'up' as const, book: 'DraftKings', bestBook: 'DraftKings', snapShare: 72, targetShare: 14, routePart: 58, rzRole: 'Primary', last5: [124, 98, 132, 88, 115], seasonAvg: 112.6, overHit: 64, oppPosRk: 22, adot: 4.2, yac: 6.4, reasonsFor: ['DAL 22nd vs RB — weak run defense', 'CMC dual-threat — rush + receiving', 'SF positive game script favors run', 'Over in 3 of last 5'], reasonsAgainst: ['72% snap share — not every-down', 'Deebo Q — if out, defense keys on CMC'], flags: [] },
  { id: 's6', player: 'CeeDee Lamb', team: 'DAL', pos: 'WR', opp: 'SF', prop: 'Receptions', line: 6.5, model: 7.2, edge: 4.8, confidence: 62, side: 'over' as const, risk: 'medium' as const, recommendation: 'lean' as const, movement: 'stable' as const, book: 'Caesars', bestBook: 'Caesars', snapShare: 96, targetShare: 30, routePart: 94, rzRole: 'Primary', last5: [8, 5, 9, 6, 7], seasonAvg: 7.0, overHit: 61, oppPosRk: 8, adot: 9.4, yac: 4.6, reasonsFor: ['30% target share — volume receiver', 'DAL likely trailing — pass volume up', 'Lamb versatile — slot/outside routes'], reasonsAgainst: ['SF 8th vs WR — strong coverage', 'Game script may bring pressure/INTs'], flags: [] },
  { id: 's7', player: 'Stefon Diggs', team: 'BUF', pos: 'WR', opp: 'MIA', prop: 'Rec Yards', line: 68.5, model: 74, edge: 4.8, confidence: 63, side: 'over' as const, risk: 'medium' as const, recommendation: 'lean' as const, movement: 'up' as const, book: 'FanDuel', bestBook: 'ESPN BET', snapShare: 90, targetShare: 26, routePart: 88, rzRole: 'Primary', last5: [82, 58, 91, 64, 75], seasonAvg: 72.4, overHit: 59, oppPosRk: 16, adot: 10.2, yac: 3.8, reasonsFor: ['MIA 16th vs WR — beatable secondary', 'BUF home — Allen–Diggs chemistry', 'Over in 3 of last 5'], reasonsAgainst: ['Cold/wind may reduce deep targets', 'Allen may lean on rushing more'], flags: ['Weather: Cold/Wind'] },
  { id: 's8', player: 'Mark Andrews', team: 'BAL', pos: 'TE', opp: 'KC', prop: 'Receptions', line: 4.5, model: 5.2, edge: 5.6, confidence: 64, side: 'over' as const, risk: 'low' as const, recommendation: 'lean' as const, movement: 'stable' as const, book: 'DraftKings', bestBook: 'BetMGM', snapShare: 78, targetShare: 18, routePart: 74, rzRole: 'Primary RZ', last5: [6, 4, 7, 3, 5], seasonAvg: 5.0, overHit: 62, oppPosRk: 20, adot: 8.4, yac: 4.2, reasonsFor: ['KC 20th vs TE — soft zone middle', 'Andrews RZ primary — high-value targets', 'Lamar–Andrews trust in big games'], reasonsAgainst: ['Andrews inconsistent — 3 rec in game 4'], flags: [] },
  { id: 's9', player: 'Deebo Samuel', team: 'SF', pos: 'WR', opp: 'DAL', prop: 'Rush+Rec Yds', line: 72.5, model: 78, edge: 4.2, confidence: 58, side: 'over' as const, risk: 'medium' as const, recommendation: 'lean' as const, movement: 'down' as const, book: 'FanDuel', bestBook: 'Caesars', snapShare: 74, targetShare: 16, routePart: 82, rzRole: 'Secondary', last5: [84, 62, 94, 58, 78], seasonAvg: 76.8, overHit: 58, oppPosRk: 14, adot: 6.8, yac: 8.2, reasonsFor: ['Dual-threat — rush + receiving yards', 'High YAC rate — 8.2 avg', 'DAL weak run D'], reasonsAgainst: ['Shoulder Q — may be limited', 'If Deebo limited, Samuel Jr may absorb snaps'], flags: ['Questionable — shoulder'] },
];

const bestEdges = [...qbProps, ...skillProps].filter(p => p.edge > 0).sort((a, b) => b.edge * b.confidence - a.edge * a.confidence).slice(0, 7);

const lineDiscrepancies = [
  { id: '1', player: 'Lamar Jackson', market: 'Rush Yds', bestOver: { line: 62.5, book: 'BetMGM' }, bestUnder: { line: 64.5, book: 'FanDuel' }, consensus: 63.5, diff: 2.0 },
  { id: '2', player: 'D. Henry', market: 'Rush Yds', bestOver: { line: 81.5, book: 'FanDuel' }, bestUnder: { line: 84.5, book: 'DraftKings' }, consensus: 82.5, diff: 3.0 },
  { id: '3', player: 'Kelce', market: 'Rec Yds', bestOver: { line: 51.5, book: 'BetMGM' }, bestUnder: { line: 54.5, book: 'FanDuel' }, consensus: 52.5, diff: 3.0 },
  { id: '4', player: 'CMC', market: 'Rush+Rec', bestOver: { line: 107.5, book: 'DraftKings' }, bestUnder: { line: 110.5, book: 'Caesars' }, consensus: 108.5, diff: 3.0 },
  { id: '5', player: 'Dak', market: 'Pass Yds', bestOver: { line: 261.5, book: 'FanDuel' }, bestUnder: { line: 264.5, book: 'BetMGM' }, consensus: 262.5, diff: 3.0 },
];

const simulations = [
  { id: '1', player: 'L. Jackson', prop: 'Rush Yds', line: 62.5, mean: 70.2, median: 68, overPct: 72, underPct: 28, floor: 22, ceiling: 128, ev: '+3.2u' },
  { id: '2', player: 'D. Henry', prop: 'Rush Yds', line: 82.5, mean: 89.4, median: 86, overPct: 66, underPct: 34, floor: 28, ceiling: 158, ev: '+1.8u' },
  { id: '3', player: 'CMC', prop: 'Rush+Rec', line: 108.5, mean: 116.8, median: 114, overPct: 64, underPct: 36, floor: 52, ceiling: 184, ev: '+1.5u' },
  { id: '4', player: 'Mahomes', prop: 'Pass Yds', line: 275.5, mean: 290.6, median: 288, overPct: 61, underPct: 39, floor: 188, ceiling: 402, ev: '+1.1u' },
  { id: '5', player: 'Andrews', prop: 'Receptions', line: 4.5, mean: 5.1, median: 5, overPct: 62, underPct: 38, floor: 1, ceiling: 9, ev: '+1.2u' },
];

const MovementIcon = ({ dir }: { dir: string }) => {
  if (dir === 'up') return <TrendingUp className="h-3 w-3 text-positive" />;
  if (dir === 'down') return <TrendingDown className="h-3 w-3 text-negative" />;
  return <Minus className="h-3 w-3 text-muted-foreground" />;
};

function QBDetail({ p }: { p: typeof qbProps[0] }) {
  return (
    <div className="bg-muted/20 border-t border-border/30 px-4 py-4 space-y-4">
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3 sm:gap-4 sm:gap-2 lg:gap-3 sm:gap-4">
        <div className="space-y-2">
          <h4 className="text-[10px] uppercase tracking-widest text-muted-foreground font-semibold">Season Context</h4>
          <div className="grid grid-cols-2 gap-1.5 text-xs">
            <div className="bg-card rounded p-2 border border-border/50"><span className="text-muted-foreground block text-[10px]">Szn Avg</span><span className="font-semibold tabular-nums">{p.seasonAvg}</span></div>
            <div className="bg-card rounded p-2 border border-border/50"><span className="text-muted-foreground block text-[10px]">Opp Pass Rk</span><span className="font-semibold tabular-nums">#{p.oppPassRk}</span></div>
            <div className="bg-card rounded p-2 border border-border/50"><span className="text-muted-foreground block text-[10px]">CMP Line</span><span className="font-semibold tabular-nums">{p.compLine}</span></div>
            <div className="bg-card rounded p-2 border border-border/50"><span className="text-muted-foreground block text-[10px]">TD Line</span><span className="font-semibold tabular-nums">{p.tdLine}</span></div>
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
          <div className="text-[10px] text-muted-foreground">Hit rate: <span className="font-medium text-foreground">{p.last5.filter(v => v > p.line).length}/5</span></div>
        </div>
        <div className="space-y-2">
          <h4 className="text-[10px] uppercase tracking-widest text-muted-foreground font-semibold">Game Context</h4>
          <div className="space-y-1 text-xs text-muted-foreground">
            <p>Opponent: <span className="text-foreground font-medium">{p.opp}</span></p>
            <p>Rush line: <span className="text-foreground font-medium">{p.rushLine}</span></p>
            <p>INT line: <span className="text-foreground font-medium">{p.intLine}</span></p>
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
          <div className="space-y-1 text-xs">
            {p.flags.length > 0 ? p.flags.map((f, i) => (
              <div key={i} className="flex items-center gap-1.5 text-caution"><AlertTriangle className="h-3 w-3" />{f}</div>
            )) : (
              <div className="flex items-center gap-1.5 text-positive"><Shield className="h-3 w-3" />No flags</div>
            )}
          </div>
        </div>
      </div>
      <div className="grid grid-cols-2 gap-3 sm:gap-4">
        <div className="bg-card rounded border border-border/50 p-3 space-y-1.5">
          <h4 className="text-[10px] uppercase tracking-widest text-positive font-semibold flex items-center gap-1"><CheckCircle className="h-3 w-3" />Reasons For</h4>
          {p.reasonsFor.map((r, i) => <p key={i} className="text-xs text-muted-foreground">• {r}</p>)}
        </div>
        <div className="bg-card rounded border border-border/50 p-3 space-y-1.5">
          <h4 className="text-[10px] uppercase tracking-widest text-negative font-semibold flex items-center gap-1"><XCircle className="h-3 w-3" />Reasons Against</h4>
          {p.reasonsAgainst.map((r, i) => <p key={i} className="text-xs text-muted-foreground">• {r}</p>)}
        </div>
      </div>
    </div>
  );
}

function SkillDetail({ p }: { p: typeof skillProps[0] }) {
  return (
    <div className="bg-muted/20 border-t border-border/30 px-4 py-4 space-y-4">
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3 sm:gap-4 sm:gap-2 lg:gap-3 sm:gap-4">
        <div className="space-y-2">
          <h4 className="text-[10px] uppercase tracking-widest text-muted-foreground font-semibold">Usage Profile</h4>
          <div className="grid grid-cols-2 gap-1.5 text-xs">
            <div className="bg-card rounded p-2 border border-border/50"><span className="text-muted-foreground block text-[10px]">Snap%</span><span className="font-semibold tabular-nums">{p.snapShare}%</span></div>
            <div className="bg-card rounded p-2 border border-border/50"><span className="text-muted-foreground block text-[10px]">Tgt Share</span><span className="font-semibold tabular-nums">{p.targetShare}%</span></div>
            <div className="bg-card rounded p-2 border border-border/50"><span className="text-muted-foreground block text-[10px]">Route%</span><span className="font-semibold tabular-nums">{p.routePart}%</span></div>
            <div className="bg-card rounded p-2 border border-border/50"><span className="text-muted-foreground block text-[10px]">RZ Role</span><span className="font-semibold">{p.rzRole}</span></div>
            <div className="bg-card rounded p-2 border border-border/50"><span className="text-muted-foreground block text-[10px]">ADOT</span><span className="font-semibold tabular-nums">{p.adot}</span></div>
            <div className="bg-card rounded p-2 border border-border/50"><span className="text-muted-foreground block text-[10px]">Opp vs {p.pos}</span><span className="font-semibold tabular-nums">#{p.oppPosRk}</span></div>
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
          <div className="text-[10px] text-muted-foreground">Szn avg: <span className="font-medium text-foreground">{p.seasonAvg}</span> · Hit: {p.last5.filter(v => v > p.line).length}/5</div>
        </div>
        <div className="space-y-2">
          <h4 className="text-[10px] uppercase tracking-widest text-muted-foreground font-semibold">Matchup Context</h4>
          <div className="space-y-1 text-xs text-muted-foreground">
            <p>Opponent: <span className="text-foreground font-medium">{p.opp}</span></p>
            <p>Opp vs {p.pos}: <span className="text-foreground font-medium">#{p.oppPosRk}</span></p>
            <p>Script: {p.pos === 'RB' ? 'Ground-heavy if leading' : 'Pass-heavy if trailing'}</p>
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
          <div className="space-y-1 text-xs">
            {p.flags.length > 0 ? p.flags.map((f, i) => (
              <div key={i} className="flex items-center gap-1.5 text-caution"><AlertTriangle className="h-3 w-3" />{f}</div>
            )) : (
              <div className="flex items-center gap-1.5 text-positive"><Shield className="h-3 w-3" />Starter — no rotation risk</div>
            )}
          </div>
        </div>
      </div>
      <div className="grid grid-cols-2 gap-3 sm:gap-4">
        <div className="bg-card rounded border border-border/50 p-3 space-y-1.5">
          <h4 className="text-[10px] uppercase tracking-widest text-positive font-semibold flex items-center gap-1"><CheckCircle className="h-3 w-3" />Reasons For</h4>
          {p.reasonsFor.map((r, i) => <p key={i} className="text-xs text-muted-foreground">• {r}</p>)}
        </div>
        <div className="bg-card rounded border border-border/50 p-3 space-y-1.5">
          <h4 className="text-[10px] uppercase tracking-widest text-negative font-semibold flex items-center gap-1"><XCircle className="h-3 w-3" />Reasons Against</h4>
          {p.reasonsAgainst.map((r, i) => <p key={i} className="text-xs text-muted-foreground">• {r}</p>)}
        </div>
      </div>
    </div>
  );
}

export default function NFLDashboard() {
  const [expandedSkill, setExpandedSkill] = useState<string | null>(null);
  const [expandedQB, setExpandedQB] = useState<string | null>(null);
  const [tab, setTab] = useState<'skill' | 'qb'>('skill');
  const [whyData, setWhyData] = useState<WhyBetData | null>(null);
  const { alerts, processGames, clearAlerts, lastRefresh, gameCount, officialPlaysToday, aPlays, bPlays } = useEdgeAlerts();

  // Data now flows from Supabase odds_snapshots (populated by pull-odds edge function)

  const openWhyNFL = (p: { player: string; team: string; prop: string; side: 'over' | 'under'; line: number; book: string; model: number; edge: number; confidence: number; risk: 'low' | 'medium' | 'high'; recommendation: 'strong' | 'lean' | 'pass'; overHit: number; reasonsFor: string[]; reasonsAgainst: string[]; flags: string[] }) => {
    setWhyData({
      player: p.player, team: p.team, prop: p.prop, side: p.side, line: p.line,
      book: p.book, modelProjection: p.model, edge: p.edge,
      confidence: p.confidence, risk: p.risk, recommendation: p.recommendation,
      simHitRate: p.overHit,
      reasonsFor: p.reasonsFor, reasonsAgainst: p.reasonsAgainst,
      uncertaintyFlags: p.flags.length ? p.flags : undefined,
    });
  };

  return (
    <div className="space-y-5 max-w-[1400px]">
      {whyData && <WhyThisBet data={whyData} onClose={() => setWhyData(null)} />}
      <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-3 sm:gap-0">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-lg sm:text-xl font-bold tracking-tight">NFL Research Terminal</h1>
            <SeasonBadge sport="nfl" />
          </div>
          <p className="text-xs text-muted-foreground mt-0.5">{nflGames.length} games · Week 14 sample data · {qbProps.length + skillProps.length} tracked props</p>
        </div>
      </div>

      {/* ─── LIVE SYSTEM ─── */}
      <AutomationOverview lastRefresh={lastRefresh} gameCount={gameCount} alertCount={alerts.length} officialPlays={officialPlaysToday} aPlays={aPlays} bPlays={bPlays} />
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-3 sm:gap-4">
        <div className="space-y-2 sm:space-y-3 md:space-y-4">
          <DbAlertsPanel sportKey="americanfootball_nfl" />
          <EdgeAlertsPanel alerts={alerts} onClear={clearAlerts} />
        </div>
        <LiveOddsPanel onGamesLoaded={processGames} sportKey="americanfootball_nfl" />
      </div>

      {/* Best Edges */}
      <div className="bg-card border border-border rounded-lg">
        <div className="px-4 py-3 border-b border-border flex items-center gap-2">
          <Zap className="h-3.5 w-3.5 text-positive" />
          <h2 className="text-xs sm:text-sm font-semibold">Best NFL Edges This Week</h2>
          <HelpTip term="edge" />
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
                <th className="text-right p-3 font-medium">Szn Avg</th>
                <th className="text-left p-3 font-medium">Risk</th>
                <th className="text-left p-3 font-medium">Signal</th>
                <th className="text-left p-3 font-medium">Best Book</th>
                <th className="text-center p-3 font-medium">Why</th>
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
                  <td className="p-3 text-right tabular-nums text-xs font-medium">{'seasonAvg' in p ? (p as any).seasonAvg : ''}</td>
                  <td className="p-3"><StatusBadge type={p.risk} /></td>
                  <td className="p-3"><StatusBadge type={p.recommendation} /></td>
                  <td className="p-3 text-xs text-muted-foreground">{p.bestBook}</td>
                  <td className="p-3"><WhyButton onClick={() => openWhyNFL(p)} quickReason={p.reasonsFor[0]} /></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Weekly Slate */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
        {nflGames.map(g => (
          <div key={g.id} className="bg-card border border-border rounded-lg p-3 sm:p-4">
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
            <div className="grid grid-cols-2 gap-x-4 gap-y-0.5 mt-2 text-[10px]">
              <div className="flex justify-between text-muted-foreground"><span>Implied {g.away}</span><span className="font-medium text-foreground">{g.vegasImplied.away}</span></div>
              <div className="flex justify-between text-muted-foreground"><span>Implied {g.home}</span><span className="font-medium text-foreground">{g.vegasImplied.home}</span></div>
              <div className="flex justify-between text-muted-foreground"><span>{g.away} Run%</span><span className="font-medium text-foreground">{g.awayRunRate}%</span></div>
              <div className="flex justify-between text-muted-foreground"><span>{g.home} Run%</span><span className="font-medium text-foreground">{g.homeRunRate}%</span></div>
            </div>
            <p className="text-[10px] sm:text-[11px] text-muted-foreground mt-1.5 italic">{g.script}</p>
            {g.injuries.map((inj, i) => (
              <p key={i} className="text-[11px] text-caution mt-1 flex items-center gap-1"><AlertTriangle className="h-3 w-3 shrink-0" />{inj}</p>
            ))}
          </div>
        ))}
      </div>

      {/* Prop Board Tabs */}
      <div className="bg-card border border-border rounded-lg">
        <div className="flex items-center justify-between px-3 sm:px-4 py-3 border-b border-border flex-wrap gap-2">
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
                  <th className="text-right p-3 font-medium">Szn Avg</th>
                  <th className="text-center p-3 font-medium">Move</th>
                  <th className="text-left p-3 font-medium">Risk</th>
                  <th className="text-left p-3 font-medium">Signal</th>
                   <th className="text-left p-3 font-medium">Book</th>
                   <th className="text-center p-3 font-medium">Why</th>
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
                      <td className="p-3"><WhyButton onClick={() => openWhyNFL(p)} quickReason={p.reasonsFor[0]} /></td>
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
                  <th className="w-6 p-3"></th>
                  <th className="text-left p-3 font-medium">Player</th>
                  <th className="text-left p-3 font-medium">Opp</th>
                  <th className="text-left p-3 font-medium">Prop</th>
                  <th className="text-left p-3 font-medium">Side</th>
                  <th className="text-right p-3 font-medium">Line</th>
                  <th className="text-right p-3 font-medium">Model</th>
                  <th className="text-right p-3 font-medium">Edge</th>
                  <th className="text-left p-3 font-medium">Conf</th>
                  <th className="text-right p-3 font-medium">Sim O%</th>
                  <th className="text-right p-3 font-medium">Szn Avg</th>
                  <th className="text-center p-3 font-medium">Opp Pass</th>
                  <th className="text-center p-3 font-medium">Move</th>
                  <th className="text-left p-3 font-medium">Risk</th>
                  <th className="text-left p-3 font-medium">Signal</th>
                   <th className="text-left p-3 font-medium">Book</th>
                   <th className="text-center p-3 font-medium">Why</th>
                </tr>
              </thead>
              <tbody>
                {qbProps.map(p => (
                  <Fragment key={p.id}>
                    <tr className="border-b border-border/50 hover:bg-muted/30 transition-colors cursor-pointer" onClick={() => setExpandedQB(expandedQB === p.id ? null : p.id)}>
                      <td className="p-3 text-muted-foreground">{expandedQB === p.id ? <ChevronDown className="h-3 w-3" /> : <ChevronRight className="h-3 w-3" />}</td>
                      <td className="p-3"><span className="font-medium">{p.player}</span> <span className="text-[10px] text-muted-foreground">{p.team}</span></td>
                      <td className="p-3 text-xs text-muted-foreground">{p.opp}</td>
                      <td className="p-3 text-muted-foreground">{p.prop}</td>
                      <td className="p-3"><span className={p.side === 'over' ? 'text-positive font-medium' : 'text-negative font-medium'}>{p.side.toUpperCase()}</span></td>
                      <td className="p-3 text-right tabular-nums">{p.line}</td>
                      <td className="p-3 text-right tabular-nums font-semibold">{p.model}</td>
                      <td className="p-3 text-right"><EdgeDisplay value={p.edge} /></td>
                      <td className="p-3"><ConfidenceBar value={p.confidence} /></td>
                      <td className="p-3 text-right tabular-nums text-xs font-medium text-positive">{p.overHit}%</td>
                      <td className="p-3 text-right tabular-nums text-xs font-medium">{p.seasonAvg}</td>
                      <td className="p-3 text-center text-xs">#{p.oppPassRk}</td>
                      <td className="p-3 text-center"><MovementIcon dir={p.movement} /></td>
                      <td className="p-3"><StatusBadge type={p.risk} /></td>
                      <td className="p-3"><StatusBadge type={p.recommendation} /></td>
                      <td className="p-3 text-xs text-muted-foreground">{p.bestBook}</td>
                      <td className="p-3 text-center"><WhyButton onClick={() => openWhyNFL(p)} /></td>
                    </tr>
                    {expandedQB === p.id && <tr><td colSpan={17}><QBDetail p={p} /></td></tr>}
                  </Fragment>
                ))}
              </tbody>
            </table>
          )}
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
                <div className="flex justify-between text-[10px] text-muted-foreground">
                  <span>Mean: <span className="font-medium text-foreground">{s.mean}</span></span>
                  <span>Med: <span className="font-medium text-foreground">{s.median}</span></span>
                  <span>Floor: <span className="font-medium text-foreground">{s.floor}</span></span>
                  <span>Ceil: <span className="font-medium text-foreground">{s.ceiling}</span></span>
                  <span>EV: <span className="font-medium text-positive">{s.ev}</span></span>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="bg-card border border-border rounded-lg">
          <div className="px-3 sm:px-4 py-3 border-b border-border">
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
                <div className="text-muted-foreground">Run/Pass: {g.away} {g.awayRunRate}/{g.awayPassRate} · {g.home} {g.homeRunRate}/{g.homePassRate}</div>
                {g.injuries.map((inj, i) => <div key={i} className="text-caution">{inj}</div>)}
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
