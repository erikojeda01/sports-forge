import { useState, useMemo } from 'react';
import {
  ChevronDown, Zap, X, Shield, TrendingUp, BarChart3, Target,
  CheckCircle2, AlertTriangle, Crosshair, BookOpen, ArrowRight, Lightbulb,
} from 'lucide-react';
import { EVGauge } from '@/components/EVGauge';
import { useAlerts, usePlays } from '@/hooks/use-supabase-data';
import { useAuth } from '@/hooks/use-auth';
import { useSportsVisibility } from '@/hooks/use-sports-visibility';
import { SignedOutState, NoDataState } from '@/components/AuthStates';
import { Skeleton } from '@/components/ui/skeleton';
import { Link } from 'react-router-dom';
import type { Recommendation } from '@/lib/types';

/* ─── Map play data ─── */
interface EdgeData {
  id: string;
  sport: string;
  sportLabel: string;
  awayTeam: string;
  homeTeam: string;
  pickTeam: string;
  isHome: boolean;
  moneyline: number | null;
  betType: string;
  line: string;
  edge: number;
  confidence: number;
  recommendation: Recommendation;
  gameTime: string;
  gameDate: string;
  sportsbook: string;
  se24Score: number | null;
  rationale: string;
  modelProjection: number | null;
  impliedProb: number | null;
  fairProb: number | null;
  riskTier: string;
  trapFlags: string[];
  books: { name: string; line: string; odds: string }[];
  // 4-System fields
  systems: string[];
  systemCount: number;
  bestSystemScore: number | null;
  bestSystemTier: string | null;
  bestSystemStars: number | null;
  systemScores: Record<string, any> | null;
}

/* ─── System badge colors ─── */
const SYSTEM_COLORS: Record<string, { bg: string; text: string; border: string }> = {
  'SE24':      { bg: 'bg-blue-500/10', text: 'text-blue-400', border: 'border-blue-500/30' },
  'The King':  { bg: 'bg-amber-500/10', text: 'text-amber-400', border: 'border-amber-500/30' },
  'The Magic': { bg: 'bg-purple-500/10', text: 'text-purple-400', border: 'border-purple-500/30' },
  'The Chef':  { bg: 'bg-emerald-500/10', text: 'text-emerald-400', border: 'border-emerald-500/30' },
};

function SystemBadge({ name }: { name: string }) {
  const colors = SYSTEM_COLORS[name] ?? { bg: 'bg-muted/20', text: 'text-muted-foreground', border: 'border-border' };
  return (
    <span className={`text-[8px] font-bold uppercase tracking-wider px-1.5 py-0.5 rounded border ${colors.bg} ${colors.text} ${colors.border}`}>
      {name}
    </span>
  );
}

function mapPlayToEdge(p: any): EdgeData {
  const edge = p.edge_percent ?? 0;
  const confidence = p.confidence_score ?? 50;
  const rec: Recommendation = edge >= 7 && confidence >= 70 ? 'strong' : edge >= 4 ? 'lean' : 'pass';
  const sport = p.sport ?? 'mlb';
  const sportLabel = sport.includes('mlb') || sport.includes('baseball') ? 'MLB'
    : sport.includes('nba') || sport.includes('basketball') ? 'NBA'
    : sport.includes('nfl') || sport.includes('football') ? 'NFL'
    : sport.includes('nhl') || sport.includes('hockey') ? 'NHL'
    : sport.includes('soccer') ? 'Soccer'
    : sport.includes('golf') || sport.includes('pga') ? 'PGA'
    : sport.toUpperCase();

  const riskTier = edge >= 7 && confidence >= 70 ? 'low' : edge >= 4 ? 'medium' : 'high';

  // Parse sportsbook data if available
  const books = [];
  if (p.best_book) books.push({ name: p.best_book, line: p.pick_label ?? '—', odds: p.best_odds ?? '—' });
  if (p.books && Array.isArray(p.books)) {
    p.books.forEach((b: any) => books.push({ name: b.name, line: b.line ?? '—', odds: b.odds ?? '—' }));
  }

  const homeTeam = p.home_team ?? 'TBD';
  const awayTeam = p.away_team ?? 'TBD';
  const pickTeam = p.team ?? p.pick_team ?? homeTeam;
  const isHome = pickTeam === homeTeam;
  const moneyline: number | null = typeof p.moneyline === 'number' ? p.moneyline : null;

  return {
    id: String(p.id),
    sport,
    sportLabel,
    awayTeam,
    homeTeam,
    pickTeam,
    isHome,
    moneyline,
    betType: p.market ?? 'Spread',
    line: p.pick_label ?? '—',
    edge,
    confidence,
    recommendation: rec,
    gameTime: p.commence_time ? new Date(p.commence_time).toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' }) : '',
    gameDate: p.commence_time ? new Date(p.commence_time).toLocaleDateString('en-US', { month: 'short', day: 'numeric' }) : 'Today',
    sportsbook: p.best_book ?? 'Best Book',
    se24Score: p.se24_score ?? null,
    rationale: p.rationale ?? 'Edge detected based on model analysis of line movement, market consensus, and historical patterns.',
    modelProjection: p.model_projection ?? null,
    impliedProb: p.implied_prob ?? null,
    fairProb: p.fair_prob ?? null,
    riskTier,
    trapFlags: p.trap_flags ?? [],
    books,
    systems: p.systems ?? ['SE24'],
    systemCount: p.system_count ?? 1,
    bestSystemScore: p.best_system_score ?? null,
    bestSystemTier: p.best_system_tier ?? null,
    bestSystemStars: p.best_system_stars ?? null,
    systemScores: p.system_scores ?? null,
  };
}

/* ─── Compact Edge Card (list item) ─── */
function EdgeCard({ edge, onTap }: { edge: EdgeData; onTap: () => void }) {
  const isBestBet = edge.recommendation === 'strong';
  const multiSystem = edge.systemCount > 1;

  return (
    <button
      onClick={onTap}
      className={`w-full text-left bg-card border rounded-xl p-4 hover:border-primary/30 active:scale-[0.98] transition-all ${
        multiSystem ? 'border-primary/30' : 'border-border/60'
      }`}
    >
      {/* Top row: sport + time + system badges */}
      <div className="flex items-center justify-between mb-2">
        <div className="flex items-center gap-2">
          <span className="text-[10px] font-bold text-muted-foreground uppercase tracking-wider">
            {edge.sportLabel}
          </span>
          <span className="text-[10px] text-muted-foreground/50">
            {edge.gameDate} {edge.gameTime}
          </span>
        </div>
        <div className="flex items-center gap-1">
          {multiSystem && (
            <span className="text-[8px] font-bold uppercase tracking-wider px-1.5 py-0.5 rounded bg-primary/15 text-primary border border-primary/30">
              {edge.systemCount}x
            </span>
          )}
          {isBestBet && (
            <span className="text-[8px] font-bold uppercase tracking-wider px-1.5 py-0.5 rounded bg-primary/15 text-primary border border-primary/30">
              Best Bet
            </span>
          )}
        </div>
      </div>

      {/* System badges row */}
      {edge.systems.length > 0 && (
        <div className="flex items-center gap-1 mb-2 flex-wrap">
          {edge.systems.map(s => <SystemBadge key={s} name={s} />)}
          {edge.bestSystemScore && (
            <span className="text-[9px] font-bold text-muted-foreground/60 ml-1 tabular-nums">
              {Math.round(Number(edge.bestSystemScore))}/100
            </span>
          )}
        </div>
      )}

      {/* Main row: matchup left, edge + gauge right */}
      <div className="flex items-center justify-between">
        <div className="min-w-0 flex-1">
          <h3 className="text-base font-black tracking-tight truncate">
            <span className="text-foreground">{edge.pickTeam}</span>
            <span className="text-sm text-muted-foreground/60 font-normal">
              {' '}{edge.isHome ? 'vs' : '@'} {edge.isHome ? edge.awayTeam : edge.homeTeam}
            </span>
          </h3>
          <div className="flex items-center gap-3 mt-1">
            <span className="text-xs font-semibold">
              {edge.pickTeam} {edge.betType === 'Moneyline' ? 'ML' : edge.betType}{' '}
              {edge.moneyline !== null
                ? (edge.moneyline > 0 ? `+${edge.moneyline}` : edge.moneyline)
                : edge.line}
            </span>
            <span className="text-xs font-bold text-primary">+{Number(edge.edge).toFixed(1)}%</span>
          </div>
        </div>
        <EVGauge value={edge.edge} size={56} strokeWidth={3.5} />
      </div>
    </button>
  );
}

/* ─── Why-this-pick explanation builder ─── */
type WhyPoint = { icon: any; title: string; description: string; color: string };

function generateWhyExplanation(edge: EdgeData): WhyPoint[] {
  const points: WhyPoint[] = [];

  // 1. Edge explanation — WHY there's a mathematical edge
  const edgeVal = Number(edge.edge);
  if (edge.modelProjection && edge.impliedProb) {
    points.push({
      icon: TrendingUp,
      title: 'Model vs Market Gap',
      description: `Our model projects ${edge.pickTeam} at ${edge.modelProjection}% win probability, but the sportsbook implies only ${edge.impliedProb}%. That ${edgeVal.toFixed(1)}% gap is your edge — the market is undervaluing this team.`,
      color: 'bg-primary/15 text-primary',
    });
  } else {
    points.push({
      icon: TrendingUp,
      title: `+${edgeVal.toFixed(1)}% Edge Detected`,
      description: `The model found a ${edgeVal.toFixed(1)}% gap between fair value and the best available line. ${
        edgeVal >= 8 ? 'This is an unusually large edge — the market is significantly mispricing this outcome.' :
        edgeVal >= 5 ? 'This is a strong edge — well above the typical 2-3% threshold for a quality bet.' :
        edgeVal >= 3 ? 'This is a solid edge with clear value above the break-even point.' :
        'This is a moderate edge worth monitoring.'
      }`,
      color: 'bg-primary/15 text-primary',
    });
  }

  // 2. System consensus — WHY multiple systems agree
  if (edge.systemCount >= 3) {
    points.push({
      icon: Shield,
      title: `${edge.systemCount} of 4 Systems Agree`,
      description: `${edge.systems.join(', ')} all independently flagged this as a qualified play. When multiple scoring models with different methodologies converge on the same pick, it significantly increases confidence.`,
      color: 'bg-blue-500/15 text-blue-400',
    });
  } else if (edge.systemCount === 2) {
    points.push({
      icon: Shield,
      title: `${edge.systems.join(' + ')} Confirmed`,
      description: `Two independent systems identified value here. Each system uses different criteria — ${
        edge.systems.includes('The King') ? 'The King weights market depth and home advantage heavily' :
        edge.systems.includes('The Magic') ? 'The Magic focuses on matchup analysis and market disagreement' :
        edge.systems.includes('The Chef') ? 'The Chef is the most conservative, requiring strong market data' :
        'SE24 provides the baseline edge calculation'
      }, adding a second layer of validation.`,
      color: 'bg-blue-500/15 text-blue-400',
    });
  }

  // 3. Line value — WHY this specific line/book
  if (edge.moneyline !== null) {
    const ml = edge.moneyline;
    points.push({
      icon: Target,
      title: `Best Line: ${edge.pickTeam} ${ml > 0 ? '+' : ''}${ml}`,
      description: `${edge.sportsbook} is offering the most favorable line. ${
        ml > 0
          ? `At +${ml}, you're getting plus-money on a team our model says should be closer to even or favored. The payout exceeds the actual risk.`
          : `At ${ml}, the juice is lower than it should be based on this team's true win probability. You're paying less than fair price.`
      }`,
      color: 'bg-amber-500/15 text-amber-400',
    });
  }

  // 4. Risk assessment
  points.push({
    icon: edge.riskTier === 'low' ? CheckCircle2 : edge.riskTier === 'medium' ? BarChart3 : AlertTriangle,
    title: `Risk: ${edge.riskTier.charAt(0).toUpperCase() + edge.riskTier.slice(1)}`,
    description: edge.riskTier === 'low'
      ? 'Strong edge with high confidence across multiple systems. This is the type of spot our model performs best on historically.'
      : edge.riskTier === 'medium'
        ? 'Solid value spot with moderate confidence. The edge is real but book movement or late-breaking news could narrow it.'
        : 'The edge exists but confidence is lower. Consider a smaller position size or wait for line movement to confirm.',
    color: edge.riskTier === 'low' ? 'bg-primary/15 text-primary' : edge.riskTier === 'medium' ? 'bg-amber-500/15 text-amber-400' : 'bg-red-500/15 text-red-400',
  });

  // 5. System-specific insight (pick the best scoring system and explain its logic)
  if (edge.systemScores) {
    const bestSystem = Object.entries(edge.systemScores)
      .sort(([, a]: any, [, b]: any) => (b.score ?? 0) - (a.score ?? 0))[0];
    if (bestSystem) {
      const [sysName, data] = bestSystem as [string, any];
      const sysColors = SYSTEM_COLORS[sysName];
      let sysExplanation = '';
      if (sysName === 'SE24') {
        sysExplanation = `SE24 scored this ${Math.round(data.score)}/100 based on raw edge magnitude (${Math.round(data.baseEdge)}/40) and market coverage (${Math.round(data.market)} pts). ${data.baseEdge >= 30 ? 'The edge is exceptionally strong.' : 'Solid base edge with decent market support.'}`;
      } else if (sysName === 'The King') {
        sysExplanation = `The King scored ${Math.round(data.score)}/100. Edge strength (${Math.round(data.baseEdge)}/40) + market depth (${Math.round(data.market)}/20) + situational factors (${Math.round(data.situational)}/20)${data.numerology > 0 ? ` + alignment bonus (+${Math.round(data.numerology)})` : ''}. ${data.score >= 75 ? 'Kobe-level conviction.' : 'Qualified play by King standards.'}`;
      } else if (sysName === 'The Magic') {
        sysExplanation = `The Magic scored ${Math.round(data.score)}/100 using 9-layer analysis. Stricter thresholds than other systems — when Magic qualifies a pick, it means the edge survived conservative filters including matchup memory and volume checks.`;
      } else if (sysName === 'The Chef') {
        sysExplanation = `The Chef scored ${Math.round(data.score)}/100 — our most conservative system. Chef requires verified market data from 2+ books, passes a trap detection gate, and needs strong base edge. This passing Chef's filter is a high-confidence signal.`;
      }
      points.push({
        icon: Crosshair,
        title: `${sysName} Breakdown`,
        description: sysExplanation,
        color: `${sysColors?.bg ?? 'bg-muted/15'} ${sysColors?.text ?? 'text-muted-foreground'}`,
      });
    }
  }

  return points;
}

/* ─── Full Detail Drawer ─── */
function EdgeDetailDrawer({ edge, onClose }: { edge: EdgeData; onClose: () => void }) {
  const riskColor = edge.riskTier === 'low' ? 'text-primary' : edge.riskTier === 'medium' ? 'text-caution' : 'text-negative';
  const riskBg = edge.riskTier === 'low' ? 'bg-primary/10' : edge.riskTier === 'medium' ? 'bg-caution/10' : 'bg-negative/10';
  const confColor = edge.confidence >= 75 ? 'text-primary' : edge.confidence >= 50 ? 'text-caution' : 'text-muted-foreground';

  return (
    <>
      {/* Backdrop */}
      <div className="fixed inset-0 bg-black/60 z-50 animate-in fade-in duration-200" onClick={onClose} />

      {/* Drawer */}
      <div className="fixed inset-x-0 bottom-0 z-50 bg-background border-t border-border rounded-t-2xl max-h-[90vh] overflow-y-auto animate-in slide-in-from-bottom duration-300 safe-area-bottom">
        {/* Handle + close */}
        <div className="sticky top-0 bg-background/95 backdrop-blur-md z-10 px-4 pt-3 pb-2 border-b border-border/40">
          <div className="w-10 h-1 rounded-full bg-muted-foreground/20 mx-auto mb-3" />
          <div className="flex items-center justify-between">
            <div>
              <div className="flex items-center gap-2 mb-0.5">
                <span className="text-[10px] font-bold text-muted-foreground uppercase tracking-wider">{edge.sportLabel}</span>
                <span className="text-[10px] text-muted-foreground/50">{edge.gameDate} {edge.gameTime}</span>
                {edge.recommendation === 'strong' && (
                  <span className="text-[8px] font-bold uppercase px-1.5 py-0.5 rounded bg-primary/15 text-primary border border-primary/30">Best Bet</span>
                )}
              </div>
              <h2 className="text-xl font-black tracking-tight">
                <span className="text-foreground">{edge.pickTeam}</span>
                <span className="text-base text-muted-foreground/60 font-normal">
                  {' '}{edge.isHome ? 'vs' : '@'} {edge.isHome ? edge.awayTeam : edge.homeTeam}
                </span>
              </h2>
            </div>
            <button
              onClick={onClose}
              className="h-8 w-8 rounded-full bg-muted/50 flex items-center justify-center hover:bg-muted transition-colors"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>

        <div className="p-4 space-y-4">

          {/* ─── Key Metrics Row ─── */}
          <div className="flex items-center justify-between">
            <div className="flex-1">
              <div className="grid grid-cols-3 gap-3">
                <div className="bg-card border border-border/60 rounded-lg p-3 text-center">
                  <span className="text-[9px] text-muted-foreground/60 uppercase tracking-wider block mb-1">Edge</span>
                  <span className="text-lg font-black text-primary tabular-nums">+{Number(edge.edge).toFixed(1)}%</span>
                </div>
                <div className="bg-card border border-border/60 rounded-lg p-3 text-center">
                  <span className="text-[9px] text-muted-foreground/60 uppercase tracking-wider block mb-1">Confidence</span>
                  <span className={`text-lg font-black tabular-nums ${confColor}`}>{Math.round(Number(edge.confidence))}</span>
                </div>
                <div className="bg-card border border-border/60 rounded-lg p-3 text-center">
                  <span className="text-[9px] text-muted-foreground/60 uppercase tracking-wider block mb-1">Risk</span>
                  <span className={`text-sm font-bold uppercase ${riskColor}`}>{edge.riskTier}</span>
                </div>
              </div>
            </div>
          </div>

          {/* ─── The Play ─── */}
          <section className="bg-card border border-primary/20 rounded-xl p-4">
            <div className="flex items-center gap-2 mb-2">
              <Target className="h-4 w-4 text-primary" />
              <span className="text-[10px] font-bold text-primary uppercase tracking-wider">The Play</span>
            </div>
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-bold">
                  {edge.pickTeam} {edge.betType === 'Moneyline' ? 'ML' : edge.betType}
                </p>
                <p className="text-xl font-black">
                  {edge.moneyline !== null
                    ? (edge.moneyline > 0 ? `+${edge.moneyline}` : edge.moneyline)
                    : edge.line}
                </p>
              </div>
              <EVGauge value={edge.edge} size={72} strokeWidth={4} />
            </div>
            <p className="text-[10px] text-muted-foreground/60 mt-2">
              Best available at <span className="text-foreground font-medium">{edge.sportsbook}</span>
            </p>
          </section>

          {/* ─── Why This Pick ─── */}
          <section className="bg-card border border-border/60 rounded-xl p-4">
            <div className="flex items-center gap-2 mb-3">
              <Lightbulb className="h-4 w-4 text-primary" />
              <span className="text-[10px] font-bold text-muted-foreground uppercase tracking-wider">Why This Pick</span>
            </div>
            <div className="space-y-3">
              {generateWhyExplanation(edge).map((point, i) => (
                <div key={i} className="flex items-start gap-2.5">
                  <div className={`h-5 w-5 rounded-full flex items-center justify-center shrink-0 mt-0.5 ${point.color}`}>
                    <point.icon className="h-3 w-3" />
                  </div>
                  <div>
                    <span className="text-xs font-semibold block">{point.title}</span>
                    <span className="text-[11px] text-muted-foreground leading-relaxed">{point.description}</span>
                  </div>
                </div>
              ))}
            </div>
          </section>

          {/* ─── System Scores ─── */}
          {edge.systems.length > 0 && (
            <section className="bg-card border border-border/60 rounded-xl p-4">
              <div className="flex items-center gap-2 mb-3">
                <Shield className="h-4 w-4 text-primary" />
                <span className="text-[10px] font-bold text-muted-foreground uppercase tracking-wider">
                  System Analysis ({edge.systemCount} of 4 agree)
                </span>
              </div>
              {/* System badges */}
              <div className="flex items-center gap-1.5 mb-3 flex-wrap">
                {edge.systems.map(s => <SystemBadge key={s} name={s} />)}
              </div>
              {/* Best score */}
              {edge.bestSystemScore && (
                <div className="flex items-center justify-between mb-3">
                  <div>
                    <span className="text-2xl font-black tabular-nums">{Math.round(Number(edge.bestSystemScore))}</span>
                    <span className="text-xs text-muted-foreground/60 ml-1">/ 100</span>
                  </div>
                  <div className="text-right">
                    <span className={`text-xs font-bold uppercase px-2 py-1 rounded ${
                      edge.bestSystemScore >= 85 ? 'bg-primary/10 text-primary' :
                      edge.bestSystemScore >= 75 ? 'bg-amber-500/10 text-amber-400' :
                      edge.bestSystemScore >= 65 ? 'bg-blue-500/10 text-blue-400' :
                      'bg-muted/20 text-muted-foreground'
                    }`}>
                      {edge.bestSystemTier ?? 'Qualified'}
                    </span>
                    <div className="text-[10px] text-muted-foreground/50 mt-0.5">
                      {'★'.repeat(edge.bestSystemStars ?? 0)}{'☆'.repeat(5 - (edge.bestSystemStars ?? 0))}
                    </div>
                  </div>
                </div>
              )}
              {/* Per-system breakdown */}
              {edge.systemScores && Object.keys(edge.systemScores).length > 0 && (
                <div className="space-y-2">
                  {Object.entries(edge.systemScores).map(([sysName, data]: [string, any]) => {
                    const colors = SYSTEM_COLORS[sysName] ?? SYSTEM_COLORS['SE24'];
                    return (
                      <div key={sysName} className={`p-2.5 rounded-lg border ${colors.border} ${colors.bg}`}>
                        <div className="flex items-center justify-between mb-1">
                          <span className={`text-[10px] font-bold uppercase ${colors.text}`}>{sysName}</span>
                          <span className="text-xs font-bold tabular-nums">{Math.round(Number(data.score))}/100</span>
                        </div>
                        <div className="flex items-center gap-2 text-[9px] text-muted-foreground/60">
                          <span>Base:{Math.round(Number(data.baseEdge))}</span>
                          <span>Mkt:{Math.round(Number(data.market))}</span>
                          <span>Sit:{Math.round(Number(data.situational))}</span>
                          {Number(data.numerology) > 0 && <span>Num:+{Math.round(Number(data.numerology))}</span>}
                          {data.trapStatus !== 'clean' && (
                            <span className="text-caution">Trap:{data.trapStatus}</span>
                          )}
                        </div>
                        <span className={`text-[9px] font-medium ${colors.text}`}>{data.tier}</span>
                      </div>
                    );
                  })}
                </div>
              )}
            </section>
          )}

          {/* ─── SE24 Score (legacy fallback) ─── */}
          {edge.se24Score && !edge.systemScores && (
            <section className="bg-card border border-border/60 rounded-xl p-4">
              <div className="flex items-center gap-2 mb-2">
                <Shield className="h-4 w-4 text-primary" />
                <span className="text-[10px] font-bold text-muted-foreground uppercase tracking-wider">SE24 Score</span>
              </div>
              <div className="flex items-center justify-between">
                <div>
                  <span className="text-2xl font-black tabular-nums">{Math.round(Number(edge.se24Score))}</span>
                  <span className="text-xs text-muted-foreground/60 ml-1">/ 100</span>
                </div>
                <span className={`text-xs font-bold uppercase px-2 py-1 rounded ${
                  edge.se24Score >= 75 ? 'bg-primary/10 text-primary' :
                  edge.se24Score >= 50 ? 'bg-caution/10 text-caution' :
                  'bg-negative/10 text-negative'
                }`}>
                  {edge.se24Score >= 75 ? 'Strong' : edge.se24Score >= 50 ? 'Moderate' : 'Weak'}
                </span>
              </div>
            </section>
          )}

          {/* ─── Model Analysis ─── */}
          <section className="bg-card border border-border/60 rounded-xl p-4">
            <div className="flex items-center gap-2 mb-3">
              <BarChart3 className="h-4 w-4 text-primary" />
              <span className="text-[10px] font-bold text-muted-foreground uppercase tracking-wider">Model Analysis</span>
            </div>

            {edge.modelProjection && (
              <div className="grid grid-cols-2 gap-2 mb-3">
                <div className="bg-muted/30 rounded-lg p-2.5">
                  <span className="text-[9px] text-muted-foreground/60 uppercase block">Model Projection</span>
                  <span className="text-sm font-bold">{edge.modelProjection}</span>
                </div>
                <div className="bg-muted/30 rounded-lg p-2.5">
                  <span className="text-[9px] text-muted-foreground/60 uppercase block">Fair Prob</span>
                  <span className="text-sm font-bold">{edge.fairProb ? `${edge.fairProb}%` : '—'}</span>
                </div>
              </div>
            )}

            <p className="text-xs text-muted-foreground leading-relaxed">{edge.rationale}</p>
          </section>

          {/* ─── Trap Flags ─── */}
          {edge.trapFlags.length > 0 && (
            <section className="bg-card border border-caution/20 rounded-xl p-4">
              <div className="flex items-center gap-2 mb-2">
                <AlertTriangle className="h-4 w-4 text-caution" />
                <span className="text-[10px] font-bold text-caution uppercase tracking-wider">Trap Flags</span>
              </div>
              <div className="space-y-1.5">
                {edge.trapFlags.map((flag, i) => (
                  <div key={i} className="flex items-start gap-2">
                    <div className="h-1.5 w-1.5 rounded-full bg-caution mt-1.5 shrink-0" />
                    <span className="text-xs text-muted-foreground">{flag}</span>
                  </div>
                ))}
              </div>
            </section>
          )}

          {/* ─── Sportsbook Comparison ─── */}
          {edge.books.length > 0 && (
            <section className="bg-card border border-border/60 rounded-xl p-4">
              <div className="flex items-center gap-2 mb-3">
                <BookOpen className="h-4 w-4 text-primary" />
                <span className="text-[10px] font-bold text-muted-foreground uppercase tracking-wider">Line Shopping</span>
              </div>
              <div className="space-y-2">
                {edge.books.map((book, i) => (
                  <div key={i} className={`flex items-center justify-between p-2.5 rounded-lg ${i === 0 ? 'bg-primary/8 border border-primary/20' : 'bg-muted/20'}`}>
                    <span className={`text-xs font-semibold ${i === 0 ? 'text-foreground' : 'text-muted-foreground'}`}>{book.name}</span>
                    <div className="flex items-center gap-4">
                      <span className="text-xs font-medium">{book.line}</span>
                      <span className={`text-xs font-bold tabular-nums ${i === 0 ? 'text-primary' : 'text-muted-foreground'}`}>{book.odds}</span>
                    </div>
                    {i === 0 && (
                      <span className="text-[8px] font-bold uppercase text-primary bg-primary/10 px-1.5 py-0.5 rounded">Best</span>
                    )}
                  </div>
                ))}
              </div>
            </section>
          )}

          {/* ─── Action buttons ─── */}
          <div className="grid grid-cols-2 gap-2.5 pb-8">
            <Link
              to="/tracker"
              className="flex items-center justify-center gap-2 py-3 text-sm font-bold rounded-xl bg-primary text-primary-foreground hover:bg-primary/90 transition-colors"
            >
              <Crosshair className="h-4 w-4" />
              Track This Bet
            </Link>
            <Link
              to="/simulation"
              className="flex items-center justify-center gap-2 py-3 text-sm font-semibold rounded-xl border border-border bg-card hover:border-primary/30 transition-colors"
            >
              <BarChart3 className="h-4 w-4" />
              Simulate
            </Link>
          </div>
        </div>
      </div>
    </>
  );
}

/* ─── Main Page ─── */
export default function Edges() {
  const { user } = useAuth();
  const { data: alertsRaw, isLoading: alertsLoading } = useAlerts();
  const { data: playsRaw, isLoading: playsLoading } = usePlays();
  const { enabledSports } = useSportsVisibility();
  const [sportFilter, setSportFilter] = useState('all');
  const [systemFilter, setSystemFilter] = useState('all');
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const [selectedEdge, setSelectedEdge] = useState<EdgeData | null>(null);

  const isLoading = alertsLoading && playsLoading;

  // Build sport options from user's enabled sports
  const SPORTS = useMemo(() => [
    { value: 'all', label: 'All Sports' },
    ...enabledSports.map(s => ({ value: s.id, label: s.label })),
  ], [enabledSports]);

  const edges = useMemo(() => {
    // Prefer alerts (from pull-odds pipeline — has real team names)
    // Fall back to plays table if no alerts
    const alertEdges = (alertsRaw ?? [])
      .filter((a: any) => {
        // Filter out old n8n template entries with {$json...} placeholders
        const t = `${a.team ?? ''}${a.home_team ?? ''}${a.away_team ?? ''}`;
        return !t.includes('json') && !t.includes('{') && !t.includes('}');
      })
      .map((a: any): EdgeData => {
      const sportKey = a.sport_key ?? '';
      const sportLabel = a.sport ?? (
        sportKey.includes('mlb') || sportKey.includes('baseball') ? 'MLB'
        : sportKey.includes('nba') || sportKey.includes('basketball') ? 'NBA'
        : sportKey.includes('nfl') || sportKey.includes('football') ? 'NFL'
        : sportKey.includes('nhl') || sportKey.includes('hockey') ? 'NHL'
        : sportKey.includes('soccer') ? 'Soccer'
        : sportKey.includes('golf') || sportKey.includes('pga') ? 'PGA'
        : sportKey.toUpperCase()
      );
      const edge = a.edge_pct ?? 0;
      const confidence = edge >= 5 ? 85 : edge >= 3 ? 70 : 55;
      const rec: Recommendation = edge >= 5 ? 'strong' : edge >= 3 ? 'lean' : 'pass';
      const homeTeam = a.home_team ?? 'TBD';
      const awayTeam = a.away_team ?? 'TBD';
      const pickTeam = a.team ?? (a.side === 'home' ? homeTeam : awayTeam);
      const isHome = pickTeam === homeTeam;
      const ml: number | null = typeof a.moneyline === 'number' ? a.moneyline : null;
      return {
        id: a.alert_key ?? String(a.id ?? Math.random()),
        sport: sportKey,
        sportLabel,
        awayTeam,
        homeTeam,
        pickTeam,
        isHome,
        moneyline: ml,
        betType: a.market === 'h2h' ? 'Moneyline' : a.market ?? 'Spread',
        line: ml !== null ? (ml > 0 ? `+${ml}` : String(ml)) : '—',
        edge,
        confidence,
        recommendation: rec,
        gameTime: a.commence_time ? new Date(a.commence_time).toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' }) : '',
        gameDate: a.commence_time ? new Date(a.commence_time).toLocaleDateString('en-US', { month: 'short', day: 'numeric' }) : 'Today',
        sportsbook: a.best_book ?? 'Best Book',
        se24Score: null,
        rationale: `${a.recommendation ?? 'Edge detected'}. Model: ${a.model_pct ?? '—'}% vs implied ${a.implied_pct ?? '—'}%.`,
        modelProjection: a.model_pct ?? null,
        impliedProb: a.implied_pct ?? null,
        fairProb: a.model_pct ?? null,
        riskTier: edge >= 5 ? 'low' : edge >= 3 ? 'medium' : 'high',
        trapFlags: [],
        books: a.best_book ? [{ name: a.best_book, line: a.moneyline ? String(a.moneyline) : '—', odds: '—' }] : [],
        systems: a.systems ?? ['SE24'],
        systemCount: a.system_count ?? 1,
        bestSystemScore: a.best_system_score ?? null,
        bestSystemTier: a.best_system_tier ?? null,
        bestSystemStars: a.best_system_stars ?? null,
        systemScores: a.system_scores ?? null,
      };
    });

    // Also include plays data if available
    const playEdges = (playsRaw ?? []).map(mapPlayToEdge);

    // Merge: alerts first, then plays (deduped by rough match)
    const allEdges = [...alertEdges, ...playEdges];

    const sorted = allEdges
      .filter(e => {
        // Sport filter
        if (sportFilter !== 'all') {
          if (!e.sport.toLowerCase().includes(sportFilter.toLowerCase()) &&
              e.sportLabel.toLowerCase() !== sportFilter.toLowerCase()) return false;
        }
        // System filter
        if (systemFilter !== 'all') {
          if (!e.systems.includes(systemFilter)) return false;
        }
        return true;
      })
      .sort((a, b) => {
        // Sort by system count (multi-system picks first), then by edge
        if (b.systemCount !== a.systemCount) return b.systemCount - a.systemCount;
        return b.edge - a.edge;
      });

    // Safety net: dedupe both sides of the same game+market — keep the first
    // (highest edge after sorting). The pipeline already dedupes, but if old
    // rows linger we don't want them showing both sides.
    const seen = new Set<string>();
    return sorted.filter(e => {
      const teams = [e.homeTeam, e.awayTeam].sort().join('|');
      const key = `${teams}|${e.betType}`;
      if (seen.has(key)) return false;
      seen.add(key);
      return true;
    });
  }, [alertsRaw, playsRaw, sportFilter, systemFilter]);

  if (!user) return <SignedOutState />;

  const selectedSport = SPORTS.find(s => s.value === sportFilter) ?? SPORTS[0];

  return (
    <>
      <div className="space-y-3 max-w-2xl mx-auto">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-lg font-black tracking-tight">Edge Finder</h1>
            <p className="text-[11px] text-muted-foreground">Tap any play for full details</p>
          </div>

          {/* Sport dropdown */}
          <div className="relative">
            <button
              onClick={() => setDropdownOpen(!dropdownOpen)}
              className="flex items-center gap-1.5 px-3 py-2 text-xs font-medium rounded-lg border border-border bg-card hover:border-primary/30 transition-colors"
            >
              {selectedSport.label}
              <ChevronDown className={`h-3.5 w-3.5 transition-transform ${dropdownOpen ? 'rotate-180' : ''}`} />
            </button>
            {dropdownOpen && (
              <>
                <div className="fixed inset-0 z-40" onClick={() => setDropdownOpen(false)} />
                <div className="absolute right-0 top-full mt-1 z-50 bg-card border border-border rounded-lg shadow-xl py-1 min-w-[140px]">
                  {SPORTS.map(s => (
                    <button
                      key={s.value}
                      onClick={() => { setSportFilter(s.value); setDropdownOpen(false); }}
                      className={`w-full text-left px-3 py-2.5 text-xs hover:bg-muted/50 transition-colors ${
                        sportFilter === s.value ? 'text-primary font-semibold' : 'text-muted-foreground'
                      }`}
                    >
                      {s.label}
                    </button>
                  ))}
                </div>
              </>
            )}
          </div>
        </div>

        {/* System filter chips */}
        <div className="flex items-center gap-1.5 overflow-x-auto pb-1 -mx-1 px-1">
          {['all', 'SE24', 'The King', 'The Magic', 'The Chef'].map(sys => {
            const isActive = systemFilter === sys;
            const colors = sys === 'all' ? null : SYSTEM_COLORS[sys];
            return (
              <button
                key={sys}
                onClick={() => setSystemFilter(sys)}
                className={`shrink-0 text-[10px] font-bold uppercase tracking-wider px-2.5 py-1.5 rounded-lg border transition-all ${
                  isActive
                    ? colors
                      ? `${colors.bg} ${colors.text} ${colors.border}`
                      : 'bg-primary/15 text-primary border-primary/30'
                    : 'bg-card text-muted-foreground/50 border-border/40 hover:border-border'
                }`}
              >
                {sys === 'all' ? 'All Systems' : sys}
              </button>
            );
          })}
        </div>

        {/* Summary */}
        <div className="flex items-center gap-2 text-[10px] text-muted-foreground/60">
          <Zap className="h-3 w-3 text-primary" />
          <span>{edges.length} edges detected</span>
          <span className="text-muted-foreground/30">|</span>
          <span>Updated just now</span>
        </div>

        {/* Edge cards list */}
        {isLoading ? (
          <div className="space-y-2.5">
            {[1,2,3,4].map(i => <Skeleton key={i} className="h-24 w-full rounded-xl" />)}
          </div>
        ) : edges.length === 0 ? (
          <NoDataState message="No edges detected — check back when games are closer to start time." />
        ) : (
          <div className="space-y-2.5">
            {edges.map(edge => (
              <EdgeCard key={edge.id} edge={edge} onTap={() => setSelectedEdge(edge)} />
            ))}
          </div>
        )}
      </div>

      {/* Detail drawer */}
      {selectedEdge && (
        <EdgeDetailDrawer edge={selectedEdge} onClose={() => setSelectedEdge(null)} />
      )}
    </>
  );
}
