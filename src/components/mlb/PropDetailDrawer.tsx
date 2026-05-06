import { useState } from 'react';
import { X, TrendingUp, TrendingDown, AlertTriangle, CheckCircle, XCircle, BarChart3, BookOpen, Plus, Eye } from 'lucide-react';
import { StatusBadge, ConfidenceBar, EdgeDisplay } from '@/components/StatusBadge';
import type { Recommendation, RiskTier } from '@/lib/types';

export interface PropDetail {
  player: string;
  team: string;
  game: string;
  propType: string;
  side: 'over' | 'under';
  line: number;
  odds: number;
  recommendation: Recommendation;
  confidence: number;
  riskTier: RiskTier;
  edge: number;
  modelProjection: number;
  consensus: number;
  fairProb: number;
  impliedProb: number;
  // sportsbook comparison
  books: { name: string; line: number; odds: number; edge: number }[];
  // simulation
  simOverRate: number;
  simUnderRate: number;
  simMean: number;
  simMedian: number;
  simFloor: number;
  simCeiling: number;
  distribution: { value: number; pct: number }[];
  // reasons
  reasonsFor: string[];
  reasonsAgainst: string[];
  uncertaintyFlags: string[];
  // context
  contextCards: { label: string; value: string; note?: string; type?: 'positive' | 'negative' | 'neutral' }[];
}

// Pre-built prop details for known players
const propDetailDb: Record<string, PropDetail> = {
  'Aaron Judge-Total Bases': {
    player: 'Aaron Judge', team: 'NYY', game: 'NYY @ BOS', propType: 'Total Bases', side: 'over',
    line: 1.5, odds: -130, recommendation: 'strong', confidence: 78, riskTier: 'low', edge: 8.2,
    modelProjection: 2.1, consensus: 1.5, fairProb: 64.7, impliedProb: 56.5,
    books: [
      { name: 'FanDuel', line: 1.5, odds: -130, edge: 8.2 },
      { name: 'DraftKings', line: 1.5, odds: -135, edge: 7.4 },
      { name: 'BetMGM', line: 1.5, odds: -125, edge: 8.8 },
      { name: 'Caesars', line: 2.5, odds: +155, edge: 4.1 },
      { name: 'ESPN BET', line: 1.5, odds: -140, edge: 6.9 },
      { name: 'Fanatics', line: 1.5, odds: -128, edge: 8.4 },
    ],
    simOverRate: 64.7, simUnderRate: 35.3, simMean: 2.14, simMedian: 2.0, simFloor: 0, simCeiling: 7,
    distribution: [
      { value: 0, pct: 8.7 }, { value: 1, pct: 19.8 }, { value: 2, pct: 26.8 },
      { value: 3, pct: 24.1 }, { value: 4, pct: 13.2 }, { value: 5, pct: 5.2 }, { value: 6, pct: 1.6 }, { value: 7, pct: 0.6 },
    ],
    reasonsFor: [
      'Judge career .312/.410/.648 vs LHP — elite split',
      'Paxton allows 1.72 HR/9 — home run upside',
      'Fenway wind 12mph out to RF favors LH pull hitters',
      'Judge batting 2nd — high PA expectation (4.2+)',
      'Barrel rate 18.4% — top 3% in MLB',
    ],
    reasonsAgainst: [
      'Judge K rate 28.1% — can go 0-for with multiple Ks',
      'Paxton has been better at home this year (3.48 vs 4.92 ERA)',
    ],
    uncertaintyFlags: [
      'Day game after night game — fatigue possible',
      'Fenway wind can shift late innings',
    ],
    contextCards: [
      { label: 'Batting Order', value: '#2', note: '4.2 PA/game avg', type: 'positive' },
      { label: 'Handedness', value: 'R vs LHP', note: 'Career .648 SLG', type: 'positive' },
      { label: 'Opp Pitcher', value: 'J. Paxton (L)', note: '4.12 ERA, HR prone', type: 'positive' },
      { label: 'Pitch Count', value: '80-85 avg', note: 'Short leash', type: 'neutral' },
      { label: 'Bullpen', value: 'BOS #18 pen', note: 'Jansen slightly taxed', type: 'positive' },
      { label: 'Park Factor', value: '1.08 (H+)', note: 'Fenway hitter friendly', type: 'positive' },
      { label: 'Weather', value: '68°F, 12mph out', note: 'Wind to RF', type: 'positive' },
      { label: 'Recent Form', value: '8-20 L5', note: '.400 AVG, 16 TB', type: 'positive' },
    ],
  },
  'Shohei Ohtani-Total Bases': {
    player: 'Shohei Ohtani', team: 'LAD', game: 'LAD @ SF', propType: 'Total Bases', side: 'over',
    line: 1.5, odds: -140, recommendation: 'strong', confidence: 82, riskTier: 'low', edge: 9.1,
    modelProjection: 2.3, consensus: 1.5, fairProb: 67.4, impliedProb: 58.3,
    books: [
      { name: 'Fanatics', line: 1.5, odds: -140, edge: 9.1 },
      { name: 'FanDuel', line: 1.5, odds: -145, edge: 8.3 },
      { name: 'DraftKings', line: 1.5, odds: -138, edge: 9.4 },
      { name: 'BetMGM', line: 1.5, odds: -150, edge: 7.6 },
      { name: 'Caesars', line: 1.5, odds: -135, edge: 9.8 },
      { name: 'ESPN BET', line: 1.5, odds: -142, edge: 8.8 },
    ],
    simOverRate: 67.4, simUnderRate: 32.6, simMean: 2.31, simMedian: 2.0, simFloor: 0, simCeiling: 8,
    distribution: [
      { value: 0, pct: 6.2 }, { value: 1, pct: 16.4 }, { value: 2, pct: 28.1 },
      { value: 3, pct: 23.6 }, { value: 4, pct: 14.8 }, { value: 5, pct: 7.1 }, { value: 6, pct: 2.8 }, { value: 7, pct: 0.8 }, { value: 8, pct: 0.2 },
    ],
    reasonsFor: [
      'Ohtani .341 ISO this month — mashing everything',
      'Barrel rate 20.1% leads NL',
      'Webb allows fly balls — Oracle wind neutral tonight',
      'Leadoff hitter — guaranteed 4+ PA',
      'L vs R split favorable — .346 AVG vs RHP',
    ],
    reasonsAgainst: [
      'Webb is a quality starter — 3.12 ERA',
      'Oracle Park suppresses HR slightly (PF 0.91)',
    ],
    uncertaintyFlags: [
      'Webb sinker can limit hard contact',
    ],
    contextCards: [
      { label: 'Batting Order', value: '#1', note: '4.5 PA/game avg', type: 'positive' },
      { label: 'Handedness', value: 'L vs RHP', note: '.346 AVG vs R', type: 'positive' },
      { label: 'Opp Pitcher', value: 'L. Webb (R)', note: '3.12 ERA, sinker-heavy', type: 'neutral' },
      { label: 'Park Factor', value: '0.91 (P+)', note: 'Oracle suppresses slightly', type: 'negative' },
      { label: 'Weather', value: '61°F, 8mph in', note: 'Wind in from CF', type: 'negative' },
      { label: 'Recent Form', value: '9-20 L5', note: '.450 AVG, 19 TB', type: 'positive' },
    ],
  },
  'Framber Valdez-Strikeouts': {
    player: 'Framber Valdez', team: 'HOU', game: 'HOU @ TEX', propType: 'Strikeouts', side: 'over',
    line: 5.5, odds: -115, recommendation: 'strong', confidence: 74, riskTier: 'low', edge: 7.1,
    modelProjection: 6.3, consensus: 5.5, fairProb: 62.8, impliedProb: 53.5,
    books: [
      { name: 'BetMGM', line: 5.5, odds: -115, edge: 7.1 },
      { name: 'FanDuel', line: 5.5, odds: -120, edge: 6.4 },
      { name: 'DraftKings', line: 5.5, odds: -110, edge: 7.8 },
      { name: 'Caesars', line: 6.5, odds: +120, edge: 3.2 },
      { name: 'ESPN BET', line: 5.5, odds: -118, edge: 6.6 },
      { name: 'Fanatics', line: 5.5, odds: -112, edge: 7.4 },
    ],
    simOverRate: 62.8, simUnderRate: 37.2, simMean: 6.28, simMedian: 6.0, simFloor: 1, simCeiling: 11,
    distribution: [
      { value: 2, pct: 3.1 }, { value: 3, pct: 7.8 }, { value: 4, pct: 14.2 }, { value: 5, pct: 21.9 },
      { value: 6, pct: 22.4 }, { value: 7, pct: 16.1 }, { value: 8, pct: 8.8 }, { value: 9, pct: 3.8 }, { value: 10, pct: 1.4 }, { value: 11, pct: 0.5 },
    ],
    reasonsFor: [
      'TEX ranks 27th in K% vs LHP — swing-and-miss lineup',
      'Valdez averaging 6.8 K per start this season',
      'Workhorse — 100+ pitches regularly, deep into games',
      'Groundball rate 58% — low damage, long outings',
    ],
    reasonsAgainst: [
      'Valdez not a high-K pitcher by nature (8.6 K/9)',
      'Globe Life dome neutral — no environmental boost',
    ],
    uncertaintyFlags: [
      'Seager can work long ABs — pitch count risk',
    ],
    contextCards: [
      { label: 'Opp K Rate', value: '26.1%', note: 'TEX 27th vs LHP', type: 'positive' },
      { label: 'Avg Pitch Count', value: '101', note: 'Long leash', type: 'positive' },
      { label: 'K/9', value: '8.6', note: 'Above average', type: 'neutral' },
      { label: 'GB Rate', value: '58.2%', note: 'Limits damage', type: 'positive' },
      { label: 'Park Factor', value: '1.02', note: 'Dome — neutral', type: 'neutral' },
      { label: 'Recent K/Start', value: '6.5 avg', note: 'Last 4 starts', type: 'positive' },
    ],
  },
};

function getOrBuildPropDetail(player: string, propType: string, data?: Partial<PropDetail>): PropDetail {
  const key = `${player}-${propType}`;
  if (propDetailDb[key]) return propDetailDb[key];
  // Coerce DB-derived numerics — Supabase returns numeric columns as strings.
  const line = Number(data?.line || 0);
  const odds = Number(data?.odds || -110);
  const edge = Number(data?.edge || 4.0);
  const confidence = Number(data?.confidence || 60);
  const modelProjection = Number(data?.modelProjection || 0);
  const fallbackEdge = Number(data?.edge || 3);
  const projection = modelProjection || line || 1;
  return {
    player, team: data?.team || 'TBD', game: data?.game || '', propType, side: data?.side || 'over',
    line, odds, recommendation: data?.recommendation || 'lean',
    confidence, riskTier: data?.riskTier || 'medium', edge,
    modelProjection, consensus: line, fairProb: 55, impliedProb: 50,
    books: [
      { name: 'FanDuel', line, odds: -110, edge: fallbackEdge },
      { name: 'DraftKings', line, odds: -115, edge: fallbackEdge - 0.5 },
      { name: 'BetMGM', line, odds: -108, edge: fallbackEdge + 0.3 },
    ],
    simOverRate: 55 + fallbackEdge, simUnderRate: 45 - fallbackEdge,
    simMean: projection + 0.1, simMedian: projection,
    simFloor: 0, simCeiling: 5,
    distribution: [
      { value: 0, pct: 12 }, { value: 1, pct: 25 }, { value: 2, pct: 30 }, { value: 3, pct: 20 }, { value: 4, pct: 10 }, { value: 5, pct: 3 },
    ],
    reasonsFor: ['Model projects above the line', 'Favorable matchup context'],
    reasonsAgainst: ['Limited sample size this season'],
    uncertaintyFlags: ['Line may move before game time'],
    contextCards: [
      { label: 'Matchup', value: 'Favorable', type: 'positive' },
    ],
  };
}

interface Props {
  player: string;
  propType: string;
  data?: Partial<PropDetail>;
  onClose: () => void;
  onAddBet?: (detail: PropDetail) => void;
  onWatch?: (detail: PropDetail) => void;
}

export function PropDetailDrawer({ player, propType, data, onClose, onAddBet, onWatch }: Props) {
  const detail = getOrBuildPropDetail(player, propType, data);
  const [showAddBet, setShowAddBet] = useState(false);
  const [stake, setStake] = useState('100');
  const bestBook = [...detail.books].sort((a, b) => b.edge - a.edge)[0];
  const worstBook = [...detail.books].sort((a, b) => a.edge - b.edge)[0];

  return (
    <div className="fixed inset-0 z-50 flex justify-end" onClick={onClose}>
      <div className="absolute inset-0 bg-background/80 backdrop-blur-sm" />
      <div
        className="relative w-[640px] max-w-full h-full bg-card border-l border-border overflow-y-auto animate-in slide-in-from-right duration-300"
        onClick={e => e.stopPropagation()}
      >
        {/* Header */}
        <div className="sticky top-0 z-10 bg-card border-b border-border px-6 py-4">
          <div className="flex items-start justify-between">
            <div>
              <div className="flex items-center gap-2 mb-1">
                <h2 className="text-lg font-bold">{detail.player}</h2>
                <span className="text-xs text-muted-foreground">{detail.team}</span>
              </div>
              <div className="flex items-center gap-2">
                <span className="text-sm text-muted-foreground">{detail.propType}</span>
                <span className={`text-sm font-bold ${detail.side === 'over' ? 'text-positive' : 'text-negative'}`}>
                  {detail.side.toUpperCase()} {detail.line}
                </span>
                <span className="text-xs text-muted-foreground">({detail.odds > 0 ? '+' : ''}{detail.odds})</span>
              </div>
            </div>
            <button onClick={onClose} className="p-1.5 rounded hover:bg-muted transition-colors">
              <X className="h-4 w-4" />
            </button>
          </div>
          {/* Decision strip */}
          <div className="flex items-center gap-3 mt-3 pt-3 border-t border-border/50">
            <StatusBadge type={detail.recommendation} className="text-sm px-3 py-1" />
            <div className="flex items-center gap-1.5">
              <span className="text-xs text-muted-foreground">Confidence</span>
              <span className={`text-sm font-bold tabular-nums ${detail.confidence >= 75 ? 'text-positive' : detail.confidence >= 60 ? 'text-caution' : 'text-muted-foreground'}`}>{detail.confidence}</span>
            </div>
            <div className="flex items-center gap-1.5">
              <span className="text-xs text-muted-foreground">Edge</span>
              <EdgeDisplay value={detail.edge} />
            </div>
            <StatusBadge type={detail.riskTier} className="text-xs" />
            <div className="ml-auto flex gap-2">
              <button
                onClick={() => onWatch?.(detail)}
                className="flex items-center gap-1 px-2.5 py-1.5 text-xs font-medium rounded bg-secondary hover:bg-secondary/80 transition-colors"
              >
                <Eye className="h-3 w-3" /> Watch
              </button>
              <button
                onClick={() => setShowAddBet(!showAddBet)}
                className="flex items-center gap-1 px-2.5 py-1.5 text-xs font-medium rounded bg-primary text-primary-foreground hover:bg-primary/90 transition-colors"
              >
                <Plus className="h-3 w-3" /> Add Bet
              </button>
            </div>
          </div>
          {/* Quick bet entry */}
          {showAddBet && (
            <div className="mt-3 p-3 bg-muted/30 rounded border border-border/50 flex items-end gap-3">
              <div className="flex-1">
                <label className="text-[10px] uppercase tracking-wider text-muted-foreground font-medium">Book</label>
                <p className="text-sm font-medium mt-0.5">{bestBook.name}</p>
              </div>
              <div>
                <label className="text-[10px] uppercase tracking-wider text-muted-foreground font-medium">Line</label>
                <p className="text-sm font-medium tabular-nums mt-0.5">{detail.side.toUpperCase()} {bestBook.line}</p>
              </div>
              <div>
                <label className="text-[10px] uppercase tracking-wider text-muted-foreground font-medium">Odds</label>
                <p className="text-sm font-medium tabular-nums mt-0.5">{bestBook.odds > 0 ? '+' : ''}{bestBook.odds}</p>
              </div>
              <div>
                <label className="text-[10px] uppercase tracking-wider text-muted-foreground font-medium">Stake</label>
                <input
                  type="text"
                  value={stake}
                  onChange={e => setStake(e.target.value)}
                  className="w-20 h-8 mt-0.5 text-sm tabular-nums bg-secondary border border-border rounded px-2 focus:outline-none focus:ring-1 focus:ring-primary/50"
                />
              </div>
              <button
                onClick={() => { onAddBet?.(detail); setShowAddBet(false); }}
                className="h-8 px-4 text-xs font-semibold rounded bg-positive text-white hover:bg-positive/90 transition-colors"
              >
                Confirm
              </button>
            </div>
          )}
        </div>

        <div className="px-6 py-5 space-y-5">
          {/* ── MODEL vs MARKET ── */}
          <div className="grid grid-cols-4 gap-3">
            {[
              { label: 'Model Proj', value: detail.modelProjection.toFixed(2), highlight: true },
              { label: 'Line', value: String(detail.line) },
              { label: 'Fair Prob', value: `${detail.fairProb}%`, highlight: detail.fairProb > detail.impliedProb },
              { label: 'Implied Prob', value: `${detail.impliedProb}%` },
            ].map(s => (
              <div key={s.label} className="bg-muted/30 rounded p-3 text-center border border-border/30">
                <p className="text-[10px] uppercase tracking-wider text-muted-foreground font-medium">{s.label}</p>
                <p className={`text-lg font-bold tabular-nums mt-1 ${s.highlight ? 'text-positive' : ''}`}>{s.value}</p>
              </div>
            ))}
          </div>

          {/* ── SPORTSBOOK COMPARISON ── */}
          <section>
            <div className="flex items-center gap-2 mb-3">
              <BookOpen className="h-3.5 w-3.5 text-muted-foreground" />
              <h3 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">Sportsbook Comparison</h3>
            </div>
            <div className="space-y-1">
              {detail.books.sort((a, b) => b.edge - a.edge).map((bk) => {
                const isBest = bk.name === bestBook.name;
                const isWorst = bk.name === worstBook.name;
                return (
                  <div key={bk.name} className={`flex items-center gap-3 px-3 py-2 rounded text-[13px] transition-colors ${isBest ? 'bg-positive/5 border border-positive/20' : 'bg-muted/20 border border-transparent'}`}>
                    <span className={`w-24 font-medium ${isBest ? 'text-positive' : isWorst ? 'text-negative' : ''}`}>{bk.name}</span>
                    <span className="tabular-nums w-12 text-center">{bk.line}</span>
                    <span className="tabular-nums w-14 text-center text-muted-foreground">{bk.odds > 0 ? '+' : ''}{bk.odds}</span>
                    <div className="flex-1" />
                    <span className={`tabular-nums font-bold text-sm ${bk.edge >= 7 ? 'text-positive' : bk.edge >= 4 ? 'text-caution' : 'text-muted-foreground'}`}>
                      {bk.edge > 0 ? '+' : ''}{bk.edge.toFixed(1)}%
                    </span>
                    {isBest && <span className="text-[9px] font-semibold uppercase tracking-widest text-positive bg-positive/10 px-1.5 py-0.5 rounded">Best</span>}
                    {isWorst && <span className="text-[9px] font-semibold uppercase tracking-widest text-negative bg-negative/10 px-1.5 py-0.5 rounded">Worst</span>}
                  </div>
                );
              })}
            </div>
          </section>

          {/* ── SIMULATION ── */}
          <section>
            <div className="flex items-center gap-2 mb-3">
              <BarChart3 className="h-3.5 w-3.5 text-muted-foreground" />
              <h3 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">Simulation (1,000 runs)</h3>
            </div>
            {/* Probability bar */}
            <div className="mb-3">
              <div className="flex items-center gap-2 mb-1.5">
                <div className="flex-1 h-4 rounded-full bg-muted overflow-hidden flex">
                  <div className="bg-positive/70 h-full flex items-center justify-end pr-1.5 transition-all" style={{ width: `${detail.simOverRate}%` }}>
                    {detail.simOverRate > 15 && <span className="text-[9px] font-bold text-white">{detail.simOverRate.toFixed(1)}%</span>}
                  </div>
                  <div className="bg-negative/50 h-full flex items-center pl-1.5 transition-all" style={{ width: `${detail.simUnderRate}%` }}>
                    {detail.simUnderRate > 15 && <span className="text-[9px] font-bold text-white">{detail.simUnderRate.toFixed(1)}%</span>}
                  </div>
                </div>
              </div>
              <div className="flex justify-between text-[10px] tabular-nums">
                <span className="text-positive font-semibold">Over {detail.simOverRate.toFixed(1)}%</span>
                <span className="text-negative font-semibold">Under {detail.simUnderRate.toFixed(1)}%</span>
              </div>
            </div>
            {/* Distribution */}
            <div className="flex items-end gap-1 h-20 mb-2">
              {detail.distribution.map((d) => {
                const maxPct = Math.max(...detail.distribution.map(x => x.pct));
                const height = (d.pct / maxPct) * 100;
                const isAboveLine = d.value > detail.line;
                return (
                  <div key={d.value} className="flex-1 flex flex-col items-center gap-0.5">
                    <span className="text-[8px] tabular-nums text-muted-foreground">{d.pct.toFixed(0)}%</span>
                    <div
                      className={`w-full rounded-t transition-all ${isAboveLine ? 'bg-positive/50' : 'bg-negative/30'}`}
                      style={{ height: `${height}%`, minHeight: '2px' }}
                    />
                  </div>
                );
              })}
            </div>
            <div className="flex items-end gap-1">
              {detail.distribution.map(d => (
                <div key={d.value} className="flex-1 text-center text-[9px] tabular-nums text-muted-foreground">{d.value}</div>
              ))}
            </div>
            {/* Summary stats */}
            <div className="grid grid-cols-4 gap-2 mt-3">
              {[
                { label: 'Mean', value: detail.simMean.toFixed(2) },
                { label: 'Median', value: detail.simMedian.toFixed(1) },
                { label: 'Floor', value: String(detail.simFloor) },
                { label: 'Ceiling', value: String(detail.simCeiling) },
              ].map(s => (
                <div key={s.label} className="bg-muted/30 rounded p-2 text-center border border-border/30">
                  <p className="text-[9px] uppercase tracking-wider text-muted-foreground">{s.label}</p>
                  <p className="text-sm font-bold tabular-nums mt-0.5">{s.value}</p>
                </div>
              ))}
            </div>
          </section>

          {/* ── REASONS FOR / AGAINST / UNCERTAINTY ── */}
          <div className="grid grid-cols-1 gap-3">
            <div className="bg-positive/5 border border-positive/15 rounded p-3">
              <div className="flex items-center gap-1.5 mb-2">
                <CheckCircle className="h-3.5 w-3.5 text-positive" />
                <h4 className="text-xs font-semibold text-positive uppercase tracking-wider">Reasons For</h4>
              </div>
              <ul className="space-y-1">
                {detail.reasonsFor.map((r, i) => (
                  <li key={i} className="text-[12px] leading-relaxed text-foreground/90 flex gap-2">
                    <span className="text-positive mt-0.5">•</span>
                    {r}
                  </li>
                ))}
              </ul>
            </div>
            <div className="bg-negative/5 border border-negative/15 rounded p-3">
              <div className="flex items-center gap-1.5 mb-2">
                <XCircle className="h-3.5 w-3.5 text-negative" />
                <h4 className="text-xs font-semibold text-negative uppercase tracking-wider">Reasons Against</h4>
              </div>
              <ul className="space-y-1">
                {detail.reasonsAgainst.map((r, i) => (
                  <li key={i} className="text-[12px] leading-relaxed text-foreground/90 flex gap-2">
                    <span className="text-negative mt-0.5">•</span>
                    {r}
                  </li>
                ))}
              </ul>
            </div>
            {detail.uncertaintyFlags.length > 0 && (
              <div className="bg-caution/5 border border-caution/15 rounded p-3">
                <div className="flex items-center gap-1.5 mb-2">
                  <AlertTriangle className="h-3.5 w-3.5 text-caution" />
                  <h4 className="text-xs font-semibold text-caution uppercase tracking-wider">Uncertainty</h4>
                </div>
                <ul className="space-y-1">
                  {detail.uncertaintyFlags.map((r, i) => (
                    <li key={i} className="text-[12px] leading-relaxed text-foreground/90 flex gap-2">
                      <span className="text-caution mt-0.5">•</span>
                      {r}
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>

          {/* ── CONTEXT CARDS ── */}
          <section>
            <h3 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground mb-3">Matchup Context</h3>
            <div className="grid grid-cols-2 gap-2">
              {detail.contextCards.map((c) => (
                <div key={c.label} className={`rounded p-2.5 border ${
                  c.type === 'positive' ? 'bg-positive/5 border-positive/15' :
                  c.type === 'negative' ? 'bg-negative/5 border-negative/15' :
                  'bg-muted/30 border-border/30'
                }`}>
                  <p className="text-[9px] uppercase tracking-wider text-muted-foreground font-medium">{c.label}</p>
                  <p className={`text-sm font-bold mt-0.5 ${
                    c.type === 'positive' ? 'text-positive' : c.type === 'negative' ? 'text-negative' : ''
                  }`}>{c.value}</p>
                  {c.note && <p className="text-[10px] text-muted-foreground mt-0.5">{c.note}</p>}
                </div>
              ))}
            </div>
          </section>
        </div>
      </div>
    </div>
  );
}
