import { useState, Fragment } from 'react';
import { StatusBadge, ConfidenceBar, EdgeDisplay } from '@/components/StatusBadge';
import { HelpTip } from '@/components/HelpTip';
import { WhyThisBet, WhyButton, type WhyBetData } from '@/components/WhyThisBet';
import { LiveOddsPanel } from '@/components/nba/LiveOddsPanel';
import { EdgeAlertsPanel } from '@/components/nba/EdgeAlertsPanel';
import { AutomationOverview } from '@/components/nba/AutomationOverview';
import { DbAlertsPanel } from '@/components/nba/DbAlertsPanel';
import { SeasonBadge } from '@/components/SeasonBadge';
import { PropDetailDrawer } from '@/components/mlb/PropDetailDrawer';
import { useEdgeAlerts } from '@/hooks/use-edge-alerts';
import { useTrackedBets } from '@/hooks/use-tracked-bets';
import { useAuth } from '@/hooks/use-auth';
import { toast } from 'sonner';
import { TrendingUp, TrendingDown, Minus, ChevronDown, ChevronRight, AlertTriangle, Clock, Zap, Shield, Eye, BarChart3, Target, CheckCircle, XCircle, Search, ExternalLink, Plus } from 'lucide-react';

/* ─── MOCK DATA ─── */

const nbaGames = [
  { id: '1', away: 'BOS', home: 'MIA', time: '7:30 PM ET', spread: 'BOS -4.5', total: 213.5, pace: 101.2, awayPace: 100.8, homePace: 97.4, awayORtg: 118.2, homeORtg: 112.4, awayDRtg: 110.1, homeDRtg: 113.8, injuries: ['Jimmy Butler (GTD — knee)', 'Kristaps Porziņģis (OUT — calf)'], propCount: 42, note: 'MIA shorthanded — usage shifts to Bam/Herro. BOS top-5 pace, expect high possessions.' },
  { id: '2', away: 'DEN', home: 'LAL', time: '10:00 PM ET', spread: 'DEN -2', total: 224.5, pace: 99.8, awayPace: 98.6, homePace: 100.2, awayORtg: 119.4, homeORtg: 114.8, awayDRtg: 112.6, homeDRtg: 115.2, injuries: ['Anthony Davis (Probable — back)'], propCount: 38, note: 'LAL on B2B — blowout risk favors DEN starters. Jokić historically dominant vs LAL frontcourt.' },
  { id: '3', away: 'MIN', home: 'OKC', time: '8:00 PM ET', spread: 'OKC -3', total: 218, pace: 100.4, awayPace: 98.8, homePace: 101.6, awayORtg: 115.2, homeORtg: 120.8, awayDRtg: 108.4, homeDRtg: 107.2, injuries: ['Chet Holmgren (OUT — hip)'], propCount: 35, note: 'Elite defensive matchup — both top-5 defenses. Tight minutes distribution expected.' },
];

const nbaProps = [
  { id: '1', player: 'Jayson Tatum', team: 'BOS', opp: 'MIA', prop: 'Points', line: 27.5, model: 29.8, edge: 5.2, confidence: 72, side: 'over' as const, book: 'DraftKings', bestBook: 'FanDuel', bestLine: 27.0, minutes: 36.2, usage: 31.4, pace: 103.2, oppDefRk: 8, oppStatRk: 14, risk: 'medium' as const, recommendation: 'lean' as const, movement: 'up' as const, recentAvg: 28.6, last5: [31, 24, 33, 27, 29], last10: [31,24,33,27,29,26,32,28,30,25], seasonAvg: 27.8, b2b: false, foulRisk: false, blowoutRisk: false, defMatchup: 'Caleb Martin', overHit: 64, underHit: 36, homeAway: 'Away', homeAvg: 28.4, awayAvg: 27.2, reasonsFor: ['MIA missing Butler — weaker wing D', 'BOS top-5 pace creates volume', 'Tatum 29.1 ppg in last 10 vs MIA'], reasonsAgainst: ['MIA zone may limit drives', 'Porziņģis OUT shifts defensive focus'], flags: [] },
  { id: '2', player: 'Nikola Jokić', team: 'DEN', opp: 'LAL', prop: 'PRA', line: 42.5, model: 46.1, edge: 6.8, confidence: 78, side: 'over' as const, book: 'FanDuel', bestBook: 'BetMGM', bestLine: 42.0, minutes: 34.8, usage: 29.2, pace: 99.8, oppDefRk: 15, oppStatRk: 18, risk: 'low' as const, recommendation: 'strong' as const, movement: 'down' as const, recentAvg: 45.2, last5: [48, 41, 52, 39, 46], last10: [48,41,52,39,46,44,50,38,47,43], seasonAvg: 44.6, b2b: false, foulRisk: false, blowoutRisk: false, defMatchup: 'AD/Vanderbilt', overHit: 68, underHit: 32, homeAway: 'Away', homeAvg: 45.8, awayAvg: 43.4, reasonsFor: ['LAL on B2B — fatigue factor', 'Jokić 48.2 PRA avg vs LAL career', 'AD limited — less rim protection', 'LAL 15th in opponent PRA allowed'], reasonsAgainst: ['Blowout risk could limit 4Q mins'], flags: [] },
  { id: '3', player: 'Jaylen Brown', team: 'BOS', opp: 'MIA', prop: 'Rebounds', line: 5.5, model: 6.4, edge: 6.1, confidence: 66, side: 'over' as const, book: 'BetMGM', bestBook: 'Caesars', bestLine: 5.5, minutes: 35.1, usage: 27.8, pace: 103.2, oppDefRk: 12, oppStatRk: 16, risk: 'medium' as const, recommendation: 'lean' as const, movement: 'stable' as const, recentAvg: 6.0, last5: [7, 5, 8, 4, 6], last10: [7,5,8,4,6,7,5,6,8,5], seasonAvg: 5.9, b2b: false, foulRisk: false, blowoutRisk: false, defMatchup: 'Haywood Highsmith', overHit: 62, underHit: 38, homeAway: 'Away', homeAvg: 6.2, awayAvg: 5.6, reasonsFor: ['Porziņģis OUT — more boards available', 'MIA smaller frontcourt without Butler'], reasonsAgainst: ['Brown plays perimeter — not natural rebounder'], flags: [] },
  { id: '4', player: 'Bam Adebayo', team: 'MIA', opp: 'BOS', prop: 'Assists', line: 3.5, model: 4.5, edge: 8.3, confidence: 74, side: 'over' as const, book: 'Caesars', bestBook: 'Caesars', bestLine: 3.5, minutes: 34.5, usage: 22.1, pace: 97.4, oppDefRk: 5, oppStatRk: 6, risk: 'low' as const, recommendation: 'strong' as const, movement: 'stable' as const, recentAvg: 4.8, last5: [5, 4, 6, 3, 5], last10: [5,4,6,3,5,4,5,6,3,4], seasonAvg: 4.2, b2b: false, foulRisk: false, blowoutRisk: false, defMatchup: 'Al Horford', overHit: 72, underHit: 28, homeAway: 'Home', homeAvg: 4.6, awayAvg: 3.8, reasonsFor: ['Butler GTD — Bam becomes primary facilitator', 'BOS allows 4.8 ast/g to opposing C/PF', 'Home game, high usage expected', '5+ assists in 4 of last 5'], reasonsAgainst: ['BOS elite defensive rotations'], flags: [] },
  { id: '5', player: 'LeBron James', team: 'LAL', opp: 'DEN', prop: 'Points', line: 25.5, model: 24.2, edge: -3.1, confidence: 38, side: 'under' as const, book: 'ESPN BET', bestBook: 'ESPN BET', bestLine: 25.5, minutes: 33.0, usage: 28.5, pace: 99.8, oppDefRk: 6, oppStatRk: 4, risk: 'high' as const, recommendation: 'pass' as const, movement: 'up' as const, recentAvg: 23.8, last5: [22, 28, 19, 25, 24], last10: [22,28,19,25,24,21,26,23,20,27], seasonAvg: 25.1, b2b: true, foulRisk: false, blowoutRisk: true, defMatchup: 'Aaron Gordon', overHit: 42, underHit: 58, homeAway: 'Home', homeAvg: 25.8, awayAvg: 24.4, reasonsFor: ['Home game — crowd energy'], reasonsAgainst: ['B2B fatigue — reduced minutes likely', 'DEN 6th in opponent PPG', 'Gordon elite wing defender', 'Blowout risk — may rest 4Q'], flags: ['Back-to-Back', 'Blowout Risk'] },
  { id: '6', player: 'Anthony Edwards', team: 'MIN', opp: 'OKC', prop: 'Threes', line: 3.5, model: 3.9, edge: 4.2, confidence: 61, side: 'over' as const, book: 'DraftKings', bestBook: 'FanDuel', bestLine: 3.5, minutes: 36.5, usage: 32.1, pace: 100.4, oppDefRk: 3, oppStatRk: 2, risk: 'medium' as const, recommendation: 'lean' as const, movement: 'stable' as const, recentAvg: 3.4, last5: [4, 2, 5, 3, 3], last10: [4,2,5,3,3,4,2,3,5,3], seasonAvg: 3.2, b2b: false, foulRisk: false, blowoutRisk: false, defMatchup: 'Lu Dort', overHit: 58, underHit: 42, homeAway: 'Away', homeAvg: 3.4, awayAvg: 3.0, reasonsFor: ['Edwards 8.2 3PA/g — high volume shooter', 'OKC plays aggressive D — open kickouts'], reasonsAgainst: ['Dort elite perimeter defender', 'OKC 2nd in opp 3PT% allowed'], flags: [] },
  { id: '7', player: 'Shai Gilgeous-Alexander', team: 'OKC', opp: 'MIN', prop: 'Points', line: 30.5, model: 32.4, edge: 4.6, confidence: 69, side: 'over' as const, book: 'BetMGM', bestBook: 'DraftKings', bestLine: 30.0, minutes: 35.2, usage: 33.8, pace: 100.4, oppDefRk: 4, oppStatRk: 3, risk: 'low' as const, recommendation: 'lean' as const, movement: 'up' as const, recentAvg: 31.8, last5: [34, 29, 36, 28, 31], last10: [34,29,36,28,31,33,27,35,30,32], seasonAvg: 31.2, b2b: false, foulRisk: false, blowoutRisk: false, defMatchup: 'Jaden McDaniels', overHit: 63, underHit: 37, homeAway: 'Home', homeAvg: 32.4, awayAvg: 30.0, reasonsFor: ['Home game — SGA +1.2 ppg at home', 'MVP usage — 33.8% highest in league', 'No Holmgren — SGA carries more load'], reasonsAgainst: ['MIN 4th in opponent PPG', 'McDaniels elite wing defender'], flags: [] },
  { id: '8', player: 'Karl-Anthony Towns', team: 'MIN', opp: 'OKC', prop: 'Rebounds', line: 9.5, model: 8.2, edge: -5.8, confidence: 34, side: 'under' as const, book: 'Caesars', bestBook: 'Caesars', bestLine: 9.5, minutes: 33.0, usage: 24.5, pace: 100.4, oppDefRk: 3, oppStatRk: 5, risk: 'high' as const, recommendation: 'pass' as const, movement: 'stable' as const, recentAvg: 8.4, last5: [7, 10, 8, 9, 8], last10: [7,10,8,9,8,7,11,8,9,7], seasonAvg: 8.8, b2b: false, foulRisk: true, blowoutRisk: false, defMatchup: 'Isaiah Hartenstein', overHit: 38, underHit: 62, homeAway: 'Away', homeAvg: 9.2, awayAvg: 8.4, reasonsFor: [], reasonsAgainst: ['OKC elite rebounding team', 'Hartenstein controls glass', 'KAT foul-prone — limited minutes risk', 'Under 9.5 in 4 of last 5 away games'], flags: ['Foul Trouble Risk'] },
  { id: '9', player: 'Tyler Herro', team: 'MIA', opp: 'BOS', prop: 'Points', line: 22.5, model: 24.8, edge: 5.9, confidence: 67, side: 'over' as const, book: 'FanDuel', bestBook: 'BetMGM', bestLine: 22.0, minutes: 35.8, usage: 29.4, pace: 97.4, oppDefRk: 5, oppStatRk: 7, risk: 'medium' as const, recommendation: 'lean' as const, movement: 'up' as const, recentAvg: 24.2, last5: [26, 22, 28, 20, 25], last10: [26,22,28,20,25,24,27,21,23,26], seasonAvg: 23.4, b2b: false, foulRisk: false, blowoutRisk: false, defMatchup: 'Derrick White', overHit: 64, underHit: 36, homeAway: 'Home', homeAvg: 24.2, awayAvg: 22.6, reasonsFor: ['Butler GTD — Herro usage spikes to 32%+ without him', 'Home game advantage', '24.2 ppg in last 5'], reasonsAgainst: ['BOS 5th in opponent PPG', 'White elite perimeter defender'], flags: [] },
  { id: '10', player: 'Jamal Murray', team: 'DEN', opp: 'LAL', prop: 'Assists', line: 6.5, model: 7.4, edge: 5.1, confidence: 64, side: 'over' as const, book: 'DraftKings', bestBook: 'Caesars', bestLine: 6.5, minutes: 33.4, usage: 24.8, pace: 99.8, oppDefRk: 15, oppStatRk: 18, risk: 'low' as const, recommendation: 'lean' as const, movement: 'stable' as const, recentAvg: 7.0, last5: [8, 6, 9, 5, 7], last10: [8,6,9,5,7,7,8,5,6,8], seasonAvg: 6.8, b2b: false, foulRisk: false, blowoutRisk: false, defMatchup: "D'Angelo Russell", overHit: 62, underHit: 38, homeAway: 'Away', homeAvg: 7.2, awayAvg: 6.4, reasonsFor: ['LAL poor help defense — kick-out assists', 'Jokić gravity creates passing lanes', 'Russell weak defender — Murray controls pace'], reasonsAgainst: ['Away game — slightly lower volume historically'], flags: [] },
  { id: '11', player: 'Derrick White', team: 'BOS', opp: 'MIA', prop: 'Points+Assists', line: 16.5, model: 18.2, edge: 5.4, confidence: 65, side: 'over' as const, book: 'BetMGM', bestBook: 'FanDuel', bestLine: 16.0, minutes: 33.8, usage: 18.2, pace: 103.2, oppDefRk: 8, oppStatRk: 12, risk: 'medium' as const, recommendation: 'lean' as const, movement: 'up' as const, recentAvg: 17.8, last5: [19, 15, 22, 14, 18], last10: [19,15,22,14,18,17,20,13,16,19], seasonAvg: 16.8, b2b: false, foulRisk: false, blowoutRisk: false, defMatchup: 'Terry Rozier', overHit: 63, underHit: 37, homeAway: 'Away', homeAvg: 17.4, awayAvg: 16.2, reasonsFor: ['Porziņģis OUT — White more involved in offense', 'Consistent 17+ in recent stretch'], reasonsAgainst: ['Lower usage player — dependent on flow'], flags: [] },
  { id: '12', player: 'Aaron Gordon', team: 'DEN', opp: 'LAL', prop: 'Rebounds', line: 6.5, model: 7.2, edge: 4.8, confidence: 63, side: 'over' as const, book: 'Caesars', bestBook: 'DraftKings', bestLine: 6.5, minutes: 32.4, usage: 14.8, pace: 99.8, oppDefRk: 15, oppStatRk: 20, risk: 'low' as const, recommendation: 'lean' as const, movement: 'stable' as const, recentAvg: 7.0, last5: [8, 6, 9, 5, 7], last10: [8,6,9,5,7,7,8,6,8,6], seasonAvg: 6.8, b2b: false, foulRisk: false, blowoutRisk: false, defMatchup: 'Rui Hachimura', overHit: 62, underHit: 38, homeAway: 'Away', homeAvg: 7.2, awayAvg: 6.4, reasonsFor: ['LAL weak on glass without elite rim protector', 'Gordon crashes boards aggressively'], reasonsAgainst: ['Lower minutes if blowout'], flags: [] },
];

const bestEdges = nbaProps
  .filter(p => p.edge > 0)
  .sort((a, b) => b.edge * b.confidence - a.edge * a.confidence)
  .slice(0, 6);

const lineDiscrepancies = [
  { id: '1', player: 'Jokić', market: 'PRA', bestOver: { line: 42.0, book: 'BetMGM' }, bestUnder: { line: 43.5, book: 'DraftKings' }, consensus: 42.5, diff: 1.5 },
  { id: '2', player: 'Tatum', market: 'Points', bestOver: { line: 27.0, book: 'FanDuel' }, bestUnder: { line: 28.5, book: 'Caesars' }, consensus: 27.5, diff: 1.5 },
  { id: '3', player: 'SGA', market: 'Points', bestOver: { line: 30.0, book: 'DraftKings' }, bestUnder: { line: 31.5, book: 'BetMGM' }, consensus: 30.5, diff: 1.5 },
  { id: '4', player: 'Herro', market: 'Points', bestOver: { line: 22.0, book: 'BetMGM' }, bestUnder: { line: 23.5, book: 'FanDuel' }, consensus: 22.5, diff: 1.5 },
  { id: '5', player: 'D. White', market: 'Pts+Ast', bestOver: { line: 16.0, book: 'FanDuel' }, bestUnder: { line: 17.5, book: 'Caesars' }, consensus: 16.5, diff: 1.5 },
];

const simulations = [
  { id: '1', player: 'Jokić', prop: 'PRA', line: 42.5, mean: 45.8, median: 45, overPct: 68, underPct: 32, floor: 28, ceiling: 62, ev: '+2.4u' },
  { id: '2', player: 'Adebayo', prop: 'Assists', line: 3.5, mean: 4.4, median: 4, overPct: 72, underPct: 28, floor: 1, ceiling: 8, ev: '+3.1u' },
  { id: '3', player: 'Edwards', prop: 'Threes', line: 3.5, mean: 3.8, median: 4, overPct: 58, underPct: 42, floor: 0, ceiling: 7, ev: '+0.8u' },
  { id: '4', player: 'Herro', prop: 'Points', line: 22.5, mean: 24.6, median: 24, overPct: 66, underPct: 34, floor: 10, ceiling: 38, ev: '+1.9u' },
  { id: '5', player: 'SGA', prop: 'Points', line: 30.5, mean: 32.2, median: 31, overPct: 63, underPct: 37, floor: 18, ceiling: 48, ev: '+1.4u' },
];

const MovementIcon = ({ dir }: { dir: string }) => {
  if (dir === 'up') return <TrendingUp className="h-3 w-3 text-positive" />;
  if (dir === 'down') return <TrendingDown className="h-3 w-3 text-negative" />;
  return <Minus className="h-3 w-3 text-muted-foreground" />;
};

/* ─── PLAYER DETAIL PANEL ─── */
function NBAPlayerDetail({ p }: { p: typeof nbaProps[0] }) {
  return (
    <div className="bg-muted/20 border-t border-border/30 px-4 py-4 space-y-4">
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3 sm:gap-4 sm:gap-2 lg:gap-3 sm:gap-4">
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
              <span className="text-muted-foreground block text-[10px]">Szn Avg</span>
              <span className="font-semibold tabular-nums">{p.seasonAvg}</span>
            </div>
            <div className="bg-card rounded p-2 border border-border/50">
              <span className="text-muted-foreground block text-[10px]">L5 Avg</span>
              <span className="font-semibold tabular-nums">{p.recentAvg}</span>
            </div>
            <div className="bg-card rounded p-2 border border-border/50">
              <span className="text-muted-foreground block text-[10px]">{p.homeAway}</span>
              <span className="font-semibold tabular-nums">{p.homeAway === 'Home' ? p.homeAvg : p.awayAvg}</span>
            </div>
            <div className="bg-card rounded p-2 border border-border/50">
              <span className="text-muted-foreground block text-[10px]">Opp Stat Rk</span>
              <span className="font-semibold tabular-nums">#{p.oppStatRk}</span>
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
                  <div className={`w-full rounded-sm ${hit ? 'bg-positive/60' : 'bg-negative/40'}`} style={{ height: `${(val / max) * 100}%`, minHeight: 4 }} />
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
                  <div className={`w-full rounded-sm ${hit ? 'bg-positive/50' : 'bg-negative/30'}`} style={{ height: `${(val / max) * 100}%`, minHeight: 3 }} />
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
            <div className="flex justify-between"><span className="text-muted-foreground">Opp vs {p.prop}</span><span className="font-medium">#{p.oppStatRk}</span></div>
            <div className="flex justify-between"><span className="text-muted-foreground">Pace Match</span><span className="font-medium">{p.pace > 102 ? 'Uptempo' : p.pace > 98 ? 'Average' : 'Slow'}</span></div>
            <div className="flex justify-between"><span className="text-muted-foreground">Venue</span><span className="font-medium">{p.homeAway}</span></div>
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
            {p.flags.length > 0 ? p.flags.map((f, i) => (
              <div key={i} className="flex items-center gap-1.5 text-caution"><AlertTriangle className="h-3 w-3" />{f}</div>
            )) : (
              <div className="flex items-center gap-1.5 text-positive"><Shield className="h-3 w-3" />No flags detected</div>
            )}
          </div>
        </div>
      </div>

      {/* Reasons For / Against */}
      <div className="grid grid-cols-2 gap-3 sm:gap-4">
        <div className="bg-card rounded border border-border/50 p-3 space-y-1.5">
          <h4 className="text-[10px] uppercase tracking-widest text-positive font-semibold flex items-center gap-1"><CheckCircle className="h-3 w-3" />Reasons For</h4>
          {p.reasonsFor.map((r, i) => (
            <p key={i} className="text-xs text-muted-foreground">• {r}</p>
          ))}
          {p.reasonsFor.length === 0 && <p className="text-xs text-muted-foreground italic">No strong reasons identified</p>}
        </div>
        <div className="bg-card rounded border border-border/50 p-3 space-y-1.5">
          <h4 className="text-[10px] uppercase tracking-widest text-negative font-semibold flex items-center gap-1"><XCircle className="h-3 w-3" />Reasons Against</h4>
          {p.reasonsAgainst.map((r, i) => (
            <p key={i} className="text-xs text-muted-foreground">• {r}</p>
          ))}
          {p.reasonsAgainst.length === 0 && <p className="text-xs text-muted-foreground italic">No strong concerns</p>}
        </div>
      </div>
    </div>
  );
}

/* ─── MAIN PAGE ─── */

export default function NBADashboard() {
  const [expandedRow, setExpandedRow] = useState<string | null>(null);
  const [propFilter, setPropFilter] = useState('All');
  const [whyData, setWhyData] = useState<WhyBetData | null>(null);
  const { alerts, processGames, clearAlerts, lastRefresh, gameCount, officialPlaysToday, aPlays, bPlays } = useEdgeAlerts();

  const openWhy = (p: typeof nbaProps[0]) => {
    setWhyData({
      player: p.player, team: p.team, prop: p.prop, side: p.side, line: p.line,
      book: p.book, modelProjection: p.model, edge: p.edge,
      confidence: p.confidence, risk: p.risk, recommendation: p.recommendation,
      simHitRate: p.overHit,
      reasonsFor: p.reasonsFor, reasonsAgainst: p.reasonsAgainst,
      uncertaintyFlags: p.flags.length ? p.flags : undefined,
    });
  };

  const [showWatchlist, setShowWatchlist] = useState(false);
  const [watchedPlayers, setWatchedPlayers] = useState<string[]>([]);
  const [activeDrawer, setActiveDrawer] = useState<{ player: string; propType: string; data?: any } | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const { addBet } = useTrackedBets();
  const { user } = useAuth();

  const toggleWatch = (playerId: string) => {
    setWatchedPlayers(prev =>
      prev.includes(playerId) ? prev.filter(id => id !== playerId) : [...prev, playerId]
    );
  };

  const handleAddBetFromDrawer = async (detail: any) => {
    if (!user) {
      toast.error('Sign in to place bets');
      return;
    }
    const result = await addBet({
      game: detail.game || `${detail.team}`,
      team: detail.team,
      odds: detail.odds ?? -110,
      implied_pct: detail.impliedProb ?? 50,
      model_pct: detail.fairProb ?? 55,
      edge_pct: detail.edge,
      tier: detail.confidence >= 75 ? 'A' : detail.confidence >= 60 ? 'B' : 'C',
      side: detail.side,
      sportsbook: detail.books?.[0]?.name || 'FanDuel',
      market: detail.propType,
      player_name: detail.player,
      line: detail.line,
    });
    if (result) {
      toast.success(`Bet added: ${detail.player} ${detail.propType} ${detail.side} ${detail.line}`);
    } else {
      toast.error('Failed to add bet');
    }
  };

  const handleWatchFromDrawer = (detail: any) => {
    toggleWatch(nbaProps.find(p => p.player === detail.player)?.id || '');
    toast.success(`${detail.player} added to watchlist`);
  };

  const handleAddBetFromProp = async (p: typeof nbaProps[0]) => {
    if (!user) {
      toast.error('Sign in to place bets');
      return;
    }
    const result = await addBet({
      game: `${p.team} vs ${p.opp}`,
      team: p.team,
      odds: -110,
      implied_pct: 50,
      model_pct: p.model,
      edge_pct: p.edge,
      tier: p.confidence >= 75 ? 'A' : p.confidence >= 60 ? 'B' : 'C',
      side: p.side,
      sportsbook: p.bestBook,
      market: p.prop,
      player_name: p.player,
      line: p.line,
    });
    if (result) {
      toast.success(`Bet added: ${p.player} ${p.prop} ${p.side} ${p.line}`);
    } else {
      toast.error('Failed to add bet');
    }
  };

  const propTypes = ['All', 'Points', 'Rebounds', 'Assists', 'PRA', 'Threes', 'Points+Assists'];
  const filteredProps = nbaProps
    .filter(p => propFilter === 'All' || p.prop === propFilter)
    .filter(p => !searchQuery || p.player.toLowerCase().includes(searchQuery.toLowerCase()) || p.team.toLowerCase().includes(searchQuery.toLowerCase()));

  return (
    <div className="space-y-2 sm:space-y-3 md:space-y-4 max-w-[1600px]">
      {/* Drawer */}
      {activeDrawer && (
        <PropDetailDrawer
          player={activeDrawer.player}
          propType={activeDrawer.propType}
          data={activeDrawer.data}
          onClose={() => setActiveDrawer(null)}
          onAddBet={handleAddBetFromDrawer}
          onWatch={handleWatchFromDrawer}
        />
      )}
      {whyData && <WhyThisBet data={whyData} onClose={() => setWhyData(null)} />}

      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-3 sm:gap-0">
        <div>
          <div className="flex items-center gap-3">
            <h1 className="text-lg sm:text-xl font-bold tracking-tight">NBA Research Terminal</h1>
            <SeasonBadge sport="nba" />
          </div>
          <p className="text-[10px] sm:text-[11px] text-muted-foreground mt-1 tabular-nums">
            {nbaGames.length} games · {nbaProps.length} tracked props · {bestEdges.length} edges · {watchedPlayers.length} watched
          </p>
        </div>
        <div className="flex items-center gap-2 w-full sm:w-auto">
          <div className="relative flex-1 sm:flex-initial">
            <Search className="h-3.5 w-3.5 absolute left-2.5 top-1/2 -translate-y-1/2 text-muted-foreground" />
            <input
              type="text"
              placeholder="Search players, teams..."
              value={searchQuery}
              onChange={e => setSearchQuery(e.target.value)}
              className="h-8 pl-8 pr-3 text-xs bg-secondary border border-border rounded-md focus:outline-none focus:ring-1 focus:ring-primary/50 w-full sm:w-56"
            />
          </div>
          <button
            onClick={() => setShowWatchlist(!showWatchlist)}
            className={`px-3 py-1.5 text-xs rounded transition-colors ${showWatchlist ? 'bg-primary text-primary-foreground' : 'bg-secondary text-secondary-foreground hover:bg-muted'}`}
          >
            <Eye className="h-3 w-3 inline mr-1" />Watchlist{watchedPlayers.length > 0 && ` (${watchedPlayers.length})`}
          </button>
        </div>
      </div>

      {/* Watchlist Panel */}
      {showWatchlist && (
        <div className="bg-card border border-primary/20 rounded-lg p-3 sm:p-4">
          <h3 className="text-sm font-semibold mb-3 flex items-center gap-2">
            <Eye className="h-4 w-4 text-primary" />
            Watched Players
            <span className="text-[10px] text-muted-foreground tabular-nums bg-muted px-1 py-0.5 sm:px-1.5 rounded">{watchedPlayers.length}</span>
          </h3>
          {watchedPlayers.length === 0 ? (
            <p className="text-xs text-muted-foreground">No players watched yet. Click the <ExternalLink className="h-3 w-3 inline" /> icon on any row to open the analysis drawer, then watch from there.</p>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-2 sm:gap-2">
              {nbaProps.filter(p => watchedPlayers.includes(p.id)).map(p => (
                <div key={p.id} className="bg-muted/30 rounded p-3 border border-border/50">
                  <div className="flex items-center justify-between mb-2">
                    <div>
                      <span className="text-sm font-semibold">{p.player}</span>
                      <span className="text-[10px] text-muted-foreground ml-1.5">{p.prop}</span>
                    </div>
                    <button onClick={() => toggleWatch(p.id)} className="text-[10px] text-negative hover:text-negative/80">Remove</button>
                  </div>
                  <div className="grid grid-cols-3 gap-1.5 text-[11px] mb-2">
                    <div className="bg-card rounded p-1.5 text-center">
                      <p className="text-[9px] text-muted-foreground uppercase">Line</p>
                      <p className="font-bold tabular-nums">{p.line}</p>
                    </div>
                    <div className="bg-card rounded p-1.5 text-center">
                      <p className="text-[9px] text-muted-foreground uppercase">Model</p>
                      <p className="font-bold tabular-nums text-foreground">{p.model.toFixed(1)}</p>
                    </div>
                    <div className="bg-card rounded p-1.5 text-center">
                      <p className="text-[9px] text-muted-foreground uppercase">Edge</p>
                      <p className={`font-bold tabular-nums ${p.edge > 0 ? 'text-positive' : 'text-negative'}`}>{p.edge > 0 ? '+' : ''}{p.edge.toFixed(1)}%</p>
                    </div>
                  </div>
                  <div className="flex gap-2">
                    <button
                      onClick={() => setActiveDrawer({ player: p.player, propType: p.prop, data: { ...p, game: `${p.team} vs ${p.opp}`, modelProjection: p.model, recommendation: p.recommendation, riskTier: p.risk, sportsbook: p.bestBook } })}
                      className="flex-1 flex items-center justify-center gap-1 py-1.5 text-[10px] font-medium rounded bg-primary/10 text-primary hover:bg-primary/20 transition-colors"
                    >
                      <BarChart3 className="h-3 w-3" /> Analyze
                    </button>
                    <button
                      onClick={() => handleAddBetFromProp(p)}
                      className="flex-1 flex items-center justify-center gap-1 py-1.5 text-[10px] font-medium rounded bg-secondary hover:bg-secondary/80 transition-colors"
                    >
                      <Plus className="h-3 w-3" /> Add Bet
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* ─── LIVE SYSTEM: Automation + Alerts + Odds ─── */}
      <AutomationOverview
        lastRefresh={lastRefresh}
        gameCount={gameCount}
        alertCount={alerts.length}
        officialPlays={officialPlaysToday}
        aPlays={aPlays}
        bPlays={bPlays}
      />
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-3 sm:gap-4">
        <div className="space-y-2 sm:space-y-3 md:space-y-4">
          <DbAlertsPanel sportKey="basketball_nba" />
          <EdgeAlertsPanel alerts={alerts} onClear={clearAlerts} />
        </div>
        <LiveOddsPanel onGamesLoaded={processGames} sportKey="basketball_nba" />
      </div>

      {/* Best Edges */}
      <div className="bg-card border border-border rounded-lg">
        <div className="px-4 py-3 border-b border-border flex items-center gap-2">
          <Zap className="h-3.5 w-3.5 text-positive" />
          <h2 className="text-xs sm:text-sm font-semibold">Best NBA Edges Today</h2>
          <HelpTip term="edge" />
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
                <th className="text-right p-3 font-medium">L5 Avg</th>
                <th className="text-left p-3 font-medium">Risk</th>
                <th className="text-left p-3 font-medium">Signal</th>
                <th className="text-left p-3 font-medium">Best Book</th>
                <th className="text-center p-3 font-medium">Why</th>
                <th className="text-center p-3 font-medium"></th>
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
                  <td className="p-3 text-right tabular-nums text-xs font-medium">{p.recentAvg}</td>
                  <td className="p-3"><StatusBadge type={p.risk} /></td>
                  <td className="p-3"><StatusBadge type={p.recommendation} /></td>
                  <td className="p-3 text-xs text-muted-foreground">{p.bestBook}</td>
                  <td className="p-3"><WhyButton onClick={() => openWhy(p)} quickReason={p.reasonsFor[0]} /></td>
                  <td className="p-3 text-center">
                    <button
                      onClick={() => setActiveDrawer({ player: p.player, propType: p.prop, data: { ...p, game: `${p.team} vs ${p.opp}`, modelProjection: p.model, recommendation: p.recommendation, riskTier: p.risk, sportsbook: p.bestBook } })}
                      className="p-1 rounded hover:bg-primary/10 transition-colors"
                      title="Full Analysis"
                    >
                      <ExternalLink className="h-3.5 w-3.5 text-primary" />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Today's Games with Pace/Rating Context */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
        {nbaGames.map((g) => (
          <div key={g.id} className="bg-card border border-border rounded-lg p-3 sm:p-4">
            <div className="flex items-center justify-between mb-2">
              <span className="text-[10px] uppercase tracking-wider text-muted-foreground">{g.time}</span>
              <span className="text-[10px] tabular-nums font-medium text-primary">{g.propCount} props</span>
            </div>
            <p className="font-semibold text-sm">{g.away} @ {g.home}</p>
            <div className="flex gap-3 mt-1.5 text-xs text-muted-foreground">
              <span>Spread: {g.spread}</span>
              <span>O/U: {g.total}</span>
            </div>
            <div className="grid grid-cols-2 gap-x-4 gap-y-0.5 mt-2 text-[10px]">
              <div className="flex justify-between text-muted-foreground"><span>{g.away} Pace</span><span className="font-medium text-foreground">{g.awayPace}</span></div>
              <div className="flex justify-between text-muted-foreground"><span>{g.home} Pace</span><span className="font-medium text-foreground">{g.homePace}</span></div>
              <div className="flex justify-between text-muted-foreground"><span>{g.away} ORtg</span><span className="font-medium text-foreground">{g.awayORtg}</span></div>
              <div className="flex justify-between text-muted-foreground"><span>{g.home} ORtg</span><span className="font-medium text-foreground">{g.homeORtg}</span></div>
              <div className="flex justify-between text-muted-foreground"><span>{g.away} DRtg</span><span className="font-medium text-foreground">{g.awayDRtg}</span></div>
              <div className="flex justify-between text-muted-foreground"><span>{g.home} DRtg</span><span className="font-medium text-foreground">{g.homeDRtg}</span></div>
            </div>
            <p className="text-[10px] sm:text-[11px] text-muted-foreground mt-2 italic">{g.note}</p>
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
        <div className="flex items-center justify-between px-3 sm:px-4 py-3 border-b border-border flex-wrap gap-2">
          <div className="flex items-center gap-2">
            <BarChart3 className="h-3.5 w-3.5 text-muted-foreground" />
            <h2 className="text-xs sm:text-sm font-semibold">Player Prop Board</h2>
            <span className="text-[10px] tabular-nums text-muted-foreground">{filteredProps.length} props</span>
          </div>
          <div className="flex gap-1.5 flex-wrap">
            {propTypes.map(f => (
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
                <th className="text-center p-3 font-medium">Why</th>
                <th className="text-center p-3 font-medium"></th>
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
                    <td className="p-3">
                      <WhyButton onClick={(e) => { e?.stopPropagation?.(); openWhy(p); }} quickReason={p.reasonsFor[0]} />
                    </td>
                    <td className="p-3 text-center">
                      <button
                        onClick={e => { e.stopPropagation(); setActiveDrawer({ player: p.player, propType: p.prop, data: { ...p, game: `${p.team} vs ${p.opp}`, modelProjection: p.model, recommendation: p.recommendation, riskTier: p.risk, sportsbook: p.bestBook } }); }}
                        className="p-1 rounded hover:bg-primary/10 transition-colors"
                        title="Full Analysis"
                      >
                        <ExternalLink className="h-3 w-3 text-primary" />
                      </button>
                    </td>
                  </tr>
                  {expandedRow === p.id && (
                    <tr>
                      <td colSpan={19}><NBAPlayerDetail p={p} /></td>
                    </tr>
                  )}
                </Fragment>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Bottom Triple: Line Shopping · Simulations · Matchup Context */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-3 sm:gap-4">
        {/* Line Discrepancies */}
        <div className="bg-card border border-border rounded-lg">
          <div className="px-3 sm:px-4 py-3 border-b border-border">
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

        {/* Simulations */}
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
                  <div className="bg-positive/30 rounded-l flex items-center justify-center text-[10px] font-semibold tabular-nums text-positive" style={{ width: `${s.overPct}%` }}>
                    O {s.overPct}%
                  </div>
                  <div className="bg-negative/30 rounded-r flex items-center justify-center text-[10px] font-semibold tabular-nums text-negative" style={{ width: `${s.underPct}%` }}>
                    U {s.underPct}%
                  </div>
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

        {/* Matchup Context */}
        <div className="bg-card border border-border rounded-lg">
          <div className="px-3 sm:px-4 py-3 border-b border-border">
            <h3 className="text-xs font-semibold">Matchup Context</h3>
          </div>
          <div className="p-3 space-y-3 text-xs">
            {nbaGames.map(g => (
              <div key={g.id} className="border border-border/50 rounded-md p-3 space-y-1.5">
                <h4 className="font-medium">{g.away} @ {g.home}</h4>
                <div className="flex items-center gap-1.5 text-muted-foreground"><Clock className="h-3 w-3" />{g.time}</div>
                <div className="text-muted-foreground">{g.note}</div>
                <div className="flex gap-3 text-muted-foreground">
                  <span>Combined Pace: {g.pace}</span>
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
