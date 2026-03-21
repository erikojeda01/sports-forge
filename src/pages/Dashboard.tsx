import { useState, useCallback } from 'react';
import { toast } from 'sonner';
import {
  ArrowUpRight, TrendingUp, TrendingDown, Minus, ChevronRight, ExternalLink,
  Zap, Eye, BarChart3, Info, Target, Play, Plus, RefreshCw, FileText,
  AlertTriangle, ArrowUp, ArrowDown, Clock, Activity, Film, Shield,
  ChevronDown, ChevronUp, Crosshair, BookOpen, CircleDot, Lightbulb, Scale,
  Timer, X, StopCircle,
} from 'lucide-react';
import { Link } from 'react-router-dom';
import { LineChart, Line, XAxis, YAxis, ResponsiveContainer, Tooltip, AreaChart, Area } from 'recharts';
import { StatusBadge, ConfidenceBar, EdgeDisplay } from '@/components/StatusBadge';
import { HelpTip } from '@/components/HelpTip';
import { PropDetailDrawer } from '@/components/mlb/PropDetailDrawer';
import { WhyThisBet, WhyButton, type WhyBetData } from '@/components/WhyThisBet';
import { CompareBets } from '@/components/CompareBets';
import { topProps, todaysGames, lineDiscrepancies, betHistory, analyticsData } from '@/lib/mock-data';
import { quickSize } from '@/lib/bet-sizing';
import { SizingBadge, SizingDisplay, SizingTooltip } from '@/components/BetSizing';
import type { PropOpportunity, Recommendation, RiskTier } from '@/lib/types';

const openBets = betHistory.filter(b => b.status === 'open');
const settledBets = betHistory.filter(b => b.status !== 'open');
const wins = settledBets.filter(b => b.status === 'win').length;
const losses = settledBets.filter(b => b.status === 'loss').length;
const pushes = settledBets.filter(b => b.status === 'push').length;
const totalPnl = settledBets.reduce((s, b) => s + (b.pnl || 0), 0);

const sortedProps = [...topProps].sort((a, b) => b.edge - a.edge);
const focusPlays = sortedProps.filter(p => p.recommendation === 'strong').slice(0, 4);

// Daily plan data
const totalEdges = sortedProps.length;
const strongPlays = sortedProps.filter(p => p.recommendation === 'strong').length;
const leanPlays = sortedProps.filter(p => p.recommendation === 'lean').length;
const avgConfidence = Math.round(sortedProps.reduce((s, p) => s + p.confidence, 0) / sortedProps.length);
const highVolCount = sortedProps.filter(p => p.riskTier === 'high').length;
const recommendedBets = strongPlays >= 4 ? '3–5' : strongPlays >= 2 ? '2–4' : '1–2';
const totalRecommendedRisk = focusPlays.length * 50; // mock unit $50
const bankroll = 5000;
const riskPct = ((totalRecommendedRisk / bankroll) * 100).toFixed(1);

const dailyWarnings: string[] = [];
if (avgConfidence < 65) dailyWarnings.push('Limited high-confidence edges today — be selective');
if (highVolCount > totalEdges * 0.5) dailyWarnings.push('High volatility slate — reduce exposure');
if (strongPlays < 2) dailyWarnings.push('Few strong plays — consider smaller unit sizes');
if (focusPlays.length >= 5) dailyWarnings.push('Many strong edges — avoid overexposure, pick the best');

const strategyNotes = [
  strongPlays >= 3 ? 'Strong MLB slate — focus on pitcher strikeouts and batter total bases' : 'Limited strong signals — be patient and wait for value',
  avgConfidence >= 70 ? 'Model confidence is high today — trust projections' : 'Model confidence is moderate — lean on context and film',
  highVolCount <= 2 ? 'Low-volatility slate favors steady plays' : 'High-variance props available — size down if taking them',
];

// Mock edge movement data
const edgeMovement = [
  { player: 'Shohei Ohtani', prop: 'Total Bases O1.5', edge: 9.1, prevEdge: 7.4, direction: 'up' as const, book: 'Fanatics' },
  { player: 'Aaron Judge', prop: 'Total Bases O1.5', edge: 8.2, prevEdge: 6.9, direction: 'up' as const, book: 'FanDuel' },
  { player: 'Framber Valdez', prop: 'Strikeouts O5.5', edge: 7.1, prevEdge: 7.8, direction: 'down' as const, book: 'BetMGM' },
  { player: 'Jayson Tatum', prop: 'Points O27.5', edge: 5.2, prevEdge: 6.1, direction: 'down' as const, book: 'DraftKings' },
];

const riskFlags: Record<string, string[]> = {
  'Aaron Judge': ['Wind factor'],
  'Mookie Betts': ['Day game after night'],
  'Framber Valdez': [],
  'Shohei Ohtani': [],
  'Shota Imanaga': ['Pitch count watch'],
  'Jayson Tatum': ['B2B risk'],
  'Gerrit Cole': [],
  'Ronald Acuña Jr.': ['Knee management'],
};

const filmHighlights = [
  { player: 'Aaron Judge', note: 'Consistently squaring up breaking balls from LHP in last 3 games', impact: 'bullish' as const, sport: 'MLB' },
  { player: 'Jayson Tatum', note: 'Drawing double teams more frequently, creating kick-out opportunities', impact: 'bearish' as const, sport: 'NBA' },
  { player: 'Framber Valdez', note: 'Curveball spin rate up 4% — generating more whiffs in zone', impact: 'bullish' as const, sport: 'MLB' },
];

const systemInsights = [
  { label: 'Strongest Sport', value: 'MLB', detail: '+14.2% ROI', trend: 'up' as const },
  { label: 'Best Prop Type', value: 'Strikeouts', detail: '68% hit rate', trend: 'up' as const },
  { label: 'Confidence Sweet Spot', value: '70–80', detail: '71% win rate', trend: 'up' as const },
  { label: 'Weakest Market', value: 'H+R+RBI', detail: '−3.1% ROI', trend: 'down' as const },
];

function StatCard({ label, value, sub, trend }: { label: string; value: string; sub?: string; trend?: 'up' | 'down' | 'flat' }) {
  return (
    <div className="bg-card border border-border rounded-lg p-3.5">
      <p className="text-[10px] text-muted-foreground uppercase tracking-wider mb-1">{label}</p>
      <div className="flex items-end gap-2">
        <span className="text-lg font-bold tabular-nums">{value}</span>
        {trend === 'up' && <TrendingUp className="h-3.5 w-3.5 text-positive" />}
        {trend === 'down' && <TrendingDown className="h-3.5 w-3.5 text-negative" />}
        {trend === 'flat' && <Minus className="h-3.5 w-3.5 text-muted-foreground" />}
      </div>
      {sub && <p className="text-[10px] text-muted-foreground mt-0.5">{sub}</p>}
    </div>
  );
}

export default function Dashboard() {
  const mlbGames = todaysGames.filter(g => g.sport === 'mlb');
  const nbaGames = todaysGames.filter(g => g.sport === 'nba');
  const [activeDrawer, setActiveDrawer] = useState<{ player: string; propType: string; data?: any } | null>(null);
  const [whyData, setWhyData] = useState<WhyBetData | null>(null);
  const [compareIds, setCompareIds] = useState<Set<string>>(new Set());
  const [showCompare, setShowCompare] = useState(false);

  // Session Mode
  const [sessionActive, setSessionActive] = useState(false);
  const [sessionSetup, setSessionSetup] = useState(false);
  const [sessionConfig, setSessionConfig] = useState({ bankroll: 500, maxBets: 5, maxLoss: 150, targetProfit: 200 });
  const [sessionStats, setSessionStats] = useState({ betsPlaced: 2, pnl: 65, wins: 1, losses: 1 });

  // Behavior alerts
  const [dismissedAlerts, setDismissedAlerts] = useState<Set<string>>(new Set());
  const behaviorAlerts = [
    { id: 'streak', message: "You're on a 2-loss streak — consider reducing bet size", severity: 'warning' as const },
  ];
  const activeAlerts = behaviorAlerts.filter(a => !dismissedAlerts.has(a.id));

  const toggleCompare = (id: string) => {
    setCompareIds(prev => {
      const next = new Set(prev);
      if (next.has(id)) { next.delete(id); } else if (next.size < 2) { next.add(id); }
      return next;
    });
  };
  const comparePair = sortedProps.filter(p => compareIds.has(p.id));
  const canCompare = comparePair.length === 2;

  const openWhy = (p: typeof topProps[0]) => {
    setWhyData({
      player: p.player, team: p.team, prop: p.propType, side: p.side, line: p.line,
      book: p.sportsbook, odds: p.odds, modelProjection: p.modelProjection, edge: p.edge,
      confidence: p.confidence, risk: p.riskTier, recommendation: p.recommendation,
      simHitRate: Math.round(50 + p.edge * 1.5),
      reasonsFor: [p.rationale],
      reasonsAgainst: riskFlags[p.player]?.length ? riskFlags[p.player].map(f => `Risk flag: ${f}`) : ['No major concerns identified'],
      uncertaintyFlags: ['Line may move before game time'],
    });
  };

  return (
    <div className="space-y-4 max-w-[1440px]">
      {activeDrawer && (
        <PropDetailDrawer
          player={activeDrawer.player}
          propType={activeDrawer.propType}
          data={activeDrawer.data}
          onClose={() => setActiveDrawer(null)}
        />
      )}
      {whyData && <WhyThisBet data={whyData} onClose={() => setWhyData(null)} />}
      {showCompare && canCompare && (
        <CompareBets
          bets={comparePair as [PropOpportunity, PropOpportunity]}
          onClose={() => { setShowCompare(false); setCompareIds(new Set()); }}
        />
      )}

      {/* ─── HEADER + QUICK ACTIONS ─── */}
      <div className="flex items-start justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Decision Center</h1>
          <p className="text-sm text-muted-foreground mt-0.5">Today's highest-value opportunities</p>
        </div>
        <div className="flex items-center gap-2">
          {!sessionActive && (
            <button
              onClick={() => setSessionSetup(true)}
              className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium bg-positive/10 text-positive border border-positive/20 rounded-md hover:bg-positive/20 transition-colors"
            >
              <Timer className="h-3 w-3" /> Start Session
            </button>
          )}
          <Link to="/simulation" className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium bg-card border border-border rounded-md hover:bg-muted/50 transition-colors">
            <Play className="h-3 w-3" /> Simulate
          </Link>
          <Link to="/tracker" className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium bg-card border border-border rounded-md hover:bg-muted/50 transition-colors">
            <Plus className="h-3 w-3" /> Add Bet
          </Link>
          <Link to="/film" className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium bg-card border border-border rounded-md hover:bg-muted/50 transition-colors">
            <Film className="h-3 w-3" /> Film Note
          </Link>
          <button
            onClick={() => { toast.success('Data refreshed', { description: 'All projections and lines updated' }); }}
            className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium bg-primary/10 text-primary border border-primary/20 rounded-md hover:bg-primary/20 transition-colors"
          >
            <RefreshCw className="h-3 w-3" /> Refresh
          </button>
        </div>
      </div>

      {/* ─── SESSION MODE SETUP MODAL ─── */}
      {sessionSetup && (
        <div className="fixed inset-0 z-50 flex items-center justify-center">
          <div className="fixed inset-0 bg-background/80 backdrop-blur-sm" onClick={() => setSessionSetup(false)} />
          <div className="relative bg-card border border-border rounded-xl shadow-2xl w-full max-w-md mx-4 p-6">
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-2">
                <Timer className="h-4 w-4 text-positive" />
                <h3 className="text-sm font-semibold">Start Betting Session</h3>
              </div>
              <button onClick={() => setSessionSetup(false)} className="p-1 rounded hover:bg-muted"><X className="h-4 w-4 text-muted-foreground" /></button>
            </div>
            <p className="text-[11px] text-muted-foreground mb-4">Set limits before you begin. This helps enforce discipline and track performance.</p>
            <div className="space-y-3">
              {[
                { label: 'Session Bankroll', key: 'bankroll', prefix: '$' },
                { label: 'Max Bets', key: 'maxBets', prefix: '' },
                { label: 'Max Loss Limit', key: 'maxLoss', prefix: '$' },
                { label: 'Target Profit (optional)', key: 'targetProfit', prefix: '$' },
              ].map(field => (
                <div key={field.key}>
                  <label className="text-[10px] text-muted-foreground uppercase tracking-wider">{field.label}</label>
                  <div className="flex items-center gap-1 mt-1">
                    {field.prefix && <span className="text-xs text-muted-foreground">{field.prefix}</span>}
                    <input
                      type="number"
                      value={(sessionConfig as any)[field.key]}
                      onChange={e => setSessionConfig(prev => ({ ...prev, [field.key]: Number(e.target.value) }))}
                      className="w-full bg-muted/30 border border-border rounded px-3 py-1.5 text-sm tabular-nums focus:outline-none focus:ring-1 focus:ring-primary"
                    />
                  </div>
                </div>
              ))}
            </div>
            <button
              onClick={() => { setSessionActive(true); setSessionSetup(false); setSessionStats({ betsPlaced: 0, pnl: 0, wins: 0, losses: 0 }); }}
              className="w-full mt-5 py-2 text-sm font-semibold rounded-lg bg-positive text-positive-foreground hover:bg-positive/90 transition-colors"
            >
              Begin Session
            </button>
          </div>
        </div>
      )}

      {/* ─── ACTIVE SESSION BAR ─── */}
      {sessionActive && (
        <div className="bg-positive/5 border border-positive/20 rounded-lg px-4 py-3 flex items-center justify-between">
          <div className="flex items-center gap-4">
            <div className="flex items-center gap-1.5">
              <Timer className="h-3.5 w-3.5 text-positive animate-pulse" />
              <span className="text-xs font-bold text-positive uppercase tracking-wider">Session Active</span>
            </div>
            <div className="flex items-center gap-4 text-[11px]">
              <span className="text-muted-foreground">Bets: <span className={`font-bold ${sessionStats.betsPlaced >= sessionConfig.maxBets ? 'text-negative' : 'text-foreground'}`}>{sessionStats.betsPlaced}/{sessionConfig.maxBets}</span></span>
              <span className="text-muted-foreground">P&L: <span className={`font-bold tabular-nums ${sessionStats.pnl >= 0 ? 'text-positive' : 'text-negative'}`}>{sessionStats.pnl >= 0 ? '+' : ''}${sessionStats.pnl}</span></span>
              <span className="text-muted-foreground">Record: <span className="font-bold text-foreground">{sessionStats.wins}W–{sessionStats.losses}L</span></span>
              <span className="text-muted-foreground">Loss limit: <span className="font-bold text-foreground">${sessionConfig.maxLoss - Math.abs(Math.min(sessionStats.pnl, 0))} remaining</span></span>
            </div>
          </div>
          <button
            onClick={() => setSessionActive(false)}
            className="flex items-center gap-1.5 px-3 py-1.5 text-[10px] font-semibold bg-negative/10 text-negative border border-negative/20 rounded-md hover:bg-negative/20 transition-colors"
          >
            <StopCircle className="h-3 w-3" /> End Session
          </button>
        </div>
      )}

      {/* ─── BEHAVIOR ALERTS ─── */}
      {activeAlerts.length > 0 && (
        <div className="space-y-2">
          {activeAlerts.map(alert => (
            <div key={alert.id} className="flex items-center justify-between bg-caution/5 border border-caution/20 rounded-lg px-4 py-2.5">
              <div className="flex items-center gap-2">
                <AlertTriangle className="h-3.5 w-3.5 text-caution shrink-0" />
                <span className="text-[12px] text-caution">{alert.message}</span>
              </div>
              <div className="flex items-center gap-2">
                <button
                  onClick={() => setDismissedAlerts(prev => new Set([...prev, alert.id]))}
                  className="text-[10px] text-muted-foreground hover:text-foreground px-2 py-1 rounded transition-colors"
                >Dismiss</button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* ─── SUMMARY STATS ─── */}
      <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-7 gap-2.5">
        <StatCard label="Open Bets" value={String(openBets.length)} sub={`$${openBets.reduce((s, b) => s + b.stake, 0)} at risk`} />
        <StatCard label="Win Rate" value={`${analyticsData.winRate}%`} trend="up" sub="Last 30 days" />
        <StatCard label="ROI" value={`${analyticsData.roi}%`} trend="up" />
        <StatCard label="P&L" value={`$${totalPnl.toFixed(0)}`} trend={totalPnl > 0 ? 'up' : 'down'} />
        <StatCard label="Avg CLV" value={`+${analyticsData.avgCLV}%`} trend="up" />
        <StatCard label="Record" value={`${wins}W–${losses}L–${pushes}P`} />
        <Link to="/discipline" className="bg-card border border-border rounded-lg p-3.5 hover:border-primary/30 transition-colors">
          <p className="text-[10px] text-muted-foreground uppercase tracking-wider mb-1">Discipline</p>
          <div className="flex items-end gap-2">
            <span className="text-lg font-bold tabular-nums text-caution">74</span>
            <Shield className="h-3.5 w-3.5 text-caution" />
          </div>
          <p className="text-[10px] text-muted-foreground mt-0.5">View details →</p>
        </Link>
      </div>

      {/* ─── TODAY'S PLAN — DAILY BRIEFING ─── */}
      <section className="bg-card border border-primary/20 rounded-lg overflow-hidden">
        <div className="flex items-center gap-2 p-4 border-b border-border bg-primary/5">
          <BookOpen className="h-4 w-4 text-primary" />
          <h2 className="text-sm font-semibold">Today's Plan</h2>
          <span className="text-[10px] text-muted-foreground">Daily strategy briefing</span>
        </div>

        <div className="grid lg:grid-cols-4 divide-y lg:divide-y-0 lg:divide-x divide-border/40">
          {/* Recommended Bets */}
          <div className="p-4">
            <p className="text-[10px] text-muted-foreground uppercase tracking-wider mb-2">Recommended Bets</p>
            <p className="text-2xl font-black tabular-nums text-primary">{recommendedBets}</p>
            <p className="text-[11px] text-muted-foreground mt-1">
              {strongPlays} strong · {leanPlays} lean · {totalEdges} total edges
            </p>
            <div className="mt-2.5 flex items-center gap-1.5">
              <CircleDot className="h-3 w-3 text-positive" />
              <span className="text-[10px] text-muted-foreground">Avg confidence: <span className="font-bold text-foreground">{avgConfidence}</span></span>
            </div>
          </div>

          {/* Exposure Summary */}
          <div className="p-4">
            <p className="text-[10px] text-muted-foreground uppercase tracking-wider mb-2">Exposure Summary</p>
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-[11px] text-muted-foreground">Recommended risk</span>
                <span className="text-sm font-bold tabular-nums">${totalRecommendedRisk}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-[11px] text-muted-foreground">% of bankroll</span>
                <span className={`text-sm font-bold tabular-nums ${Number(riskPct) > 10 ? 'text-caution' : 'text-positive'}`}>{riskPct}%</span>
              </div>
              <div className="h-1.5 w-full rounded-full bg-muted overflow-hidden">
                <div className={`h-full rounded-full transition-all ${Number(riskPct) > 10 ? 'bg-caution' : 'bg-positive'}`} style={{ width: `${Math.min(Number(riskPct) * 5, 100)}%` }} />
              </div>
              <div className="flex items-center gap-3 text-[10px] text-muted-foreground">
                <span>Low: {sortedProps.filter(p => p.riskTier === 'low').length}</span>
                <span>Med: {sortedProps.filter(p => p.riskTier === 'medium').length}</span>
                <span>High: {highVolCount}</span>
              </div>
            </div>
          </div>

          {/* Strategy Notes */}
          <div className="p-4">
            <div className="flex items-center gap-1.5 mb-2">
              <Lightbulb className="h-3 w-3 text-caution" />
              <p className="text-[10px] text-muted-foreground uppercase tracking-wider">Strategy Notes</p>
            </div>
            <div className="space-y-1.5">
              {strategyNotes.map((note, i) => (
                <p key={i} className="text-[11px] text-muted-foreground leading-relaxed flex items-start gap-1.5">
                  <span className="text-primary mt-0.5">•</span>
                  {note}
                </p>
              ))}
            </div>
          </div>

          {/* Warnings & Discipline */}
          <div className="p-4">
            {dailyWarnings.length > 0 && (
              <div className="mb-3">
                <p className="text-[10px] text-muted-foreground uppercase tracking-wider mb-2">⚠ Risk Warnings</p>
                <div className="space-y-1.5">
                  {dailyWarnings.map((w, i) => (
                    <p key={i} className="text-[11px] text-caution leading-relaxed flex items-start gap-1.5">
                      <AlertTriangle className="h-3 w-3 mt-0.5 shrink-0" />
                      {w}
                    </p>
                  ))}
                </div>
              </div>
            )}
            <div className="bg-muted/30 rounded-md p-3 border border-border/50">
              <div className="flex items-center gap-1.5 mb-1">
                <Shield className="h-3 w-3 text-primary" />
                <p className="text-[10px] text-muted-foreground uppercase tracking-wider">Discipline Reminder</p>
              </div>
              <p className="text-[11px] text-muted-foreground leading-relaxed">Stay within your edge threshold. Avoid emotional adjustments. Trust the process over any single result.</p>
            </div>
          </div>
        </div>
      </section>

      {/* ─── TOP OPPORTUNITIES — SIMPLIFIED HERO ─── */}
      <section>
        <div className="flex items-center gap-2 mb-3">
          <Target className="h-4 w-4 text-primary" />
          <h2 className="text-sm font-semibold">Top Opportunities</h2>
          <span className="text-[10px] text-muted-foreground">Highest-quality edges available</span>
        </div>
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-3">
          {focusPlays.slice(0, 3).map((p, i) => {
            const labelMap = [
              { text: 'Highest Confidence', color: 'bg-positive/10 text-positive border-positive/20' },
              { text: 'Strongest Edge', color: 'bg-primary/10 text-primary border-primary/20' },
              { text: 'Most Stable', color: 'bg-muted text-muted-foreground border-border' },
            ];
            const label = labelMap[i];
            return (
              <div key={p.id} className="bg-card border border-border rounded-lg p-4 relative group hover:border-primary/30 transition-colors">
                <div className="flex items-center justify-between mb-2.5">
                  <span className={`text-[9px] font-bold uppercase tracking-wider px-2 py-0.5 rounded border ${label.color}`}>
                    {label.text}
                  </span>
                  <span className="text-[9px] font-semibold uppercase text-muted-foreground">{p.sport.toUpperCase()}</span>
                </div>
                <p className="font-bold text-sm">{p.player}</p>
                <p className="text-xs text-muted-foreground">{p.propType} · {p.side.toUpperCase()} {p.line}</p>
                <p className="text-[10px] text-muted-foreground mt-0.5">{p.game}</p>

                <div className="grid grid-cols-4 gap-2 mt-3 pt-3 border-t border-border/50">
                  <div>
                    <p className="text-[9px] text-muted-foreground uppercase">Edge</p>
                    <p className={`text-sm font-black tabular-nums ${p.edge >= 7 ? 'text-positive' : 'text-caution'}`}>+{p.edge.toFixed(1)}%</p>
                  </div>
                  <div>
                    <p className="text-[9px] text-muted-foreground uppercase">Conf</p>
                    <p className={`text-sm font-bold tabular-nums ${p.confidence >= 75 ? 'text-positive' : 'text-foreground'}`}>{p.confidence}</p>
                  </div>
                  <div>
                    <p className="text-[9px] text-muted-foreground uppercase">Risk</p>
                    <StatusBadge type={p.riskTier} className="text-[9px]" />
                  </div>
                  <div>
                    <p className="text-[9px] text-muted-foreground uppercase">Size</p>
                    <SizingDisplay sizing={quickSize(p.edge, p.confidence, p.riskTier)} showDollars={false} />
                  </div>
                </div>

                <p className="text-[11px] text-muted-foreground mt-2.5 leading-relaxed line-clamp-2">{p.rationale}</p>

                {riskFlags[p.player]?.length > 0 && (
                  <div className="flex flex-wrap gap-1 mt-2">
                    {riskFlags[p.player].map(f => (
                      <span key={f} className="text-[9px] bg-caution/10 text-caution border border-caution/20 px-1.5 py-0.5 rounded flex items-center gap-0.5">
                        <AlertTriangle className="h-2.5 w-2.5" />{f}
                      </span>
                    ))}
                  </div>
                )}

                <div className="flex items-center gap-1.5 mt-3">
                  <button
                    onClick={() => setActiveDrawer({ player: p.player, propType: p.propType, data: p })}
                    className="flex-1 text-[10px] font-medium px-2 py-1.5 rounded bg-primary/10 text-primary hover:bg-primary/20 transition-colors text-center"
                  >Analyze</button>
                  <Link
                    to="/simulation"
                    className="flex-1 text-[10px] font-medium px-2 py-1.5 rounded bg-muted text-muted-foreground hover:text-foreground transition-colors text-center"
                  >Simulate</Link>
                  <Link
                    to="/tracker"
                    className="flex-1 text-[10px] font-medium px-2 py-1.5 rounded bg-muted text-muted-foreground hover:text-foreground transition-colors text-center"
                  >+ Bet</Link>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* ─── BEST EDGES TABLE ─── */}
      <section className="bg-card border border-border rounded-lg">
        <div className="flex items-center gap-2 p-4 border-b border-border">
          <Zap className="h-4 w-4 text-primary" />
          <h2 className="text-sm font-semibold">Highest Edge Plays</h2>
          <span className="text-[10px] text-muted-foreground tabular-nums bg-muted px-1.5 py-0.5 rounded">{sortedProps.length}</span>
          <span className="text-[10px] text-muted-foreground">All sports · ranked by edge</span>
          <div className="group relative ml-auto">
            <div className="flex items-center justify-center h-5 w-5 rounded-full border border-border hover:border-muted-foreground/50 cursor-help transition-colors">
              <span className="text-[10px] font-bold text-muted-foreground">?</span>
            </div>
            <div className="absolute right-0 top-7 z-50 w-80 rounded-lg border border-border bg-popover p-4 text-xs text-popover-foreground shadow-xl opacity-0 pointer-events-none group-hover:opacity-100 group-hover:pointer-events-auto transition-opacity duration-150">
              <p className="font-semibold mb-2">How Edge Works</p>
              <p className="text-muted-foreground leading-relaxed mb-2">Edge is calculated by comparing the model's predicted probability to the sportsbook's implied probability.</p>
              <p className="text-muted-foreground leading-relaxed mb-2">If the model believes an outcome happens more often than the odds suggest, that difference becomes the edge.</p>
              <div className="bg-muted/40 rounded-md px-3 py-2 mb-2">
                <p className="text-[10px] text-muted-foreground uppercase tracking-wider mb-1">Example</p>
                <p className="text-foreground leading-relaxed">If a bet has a <span className="font-bold text-positive">60%</span> chance to hit, but the odds imply only <span className="font-bold">52%</span>, the edge is <span className="font-bold text-positive">+8%</span>.</p>
              </div>
              <p className="text-muted-foreground/70 leading-relaxed">Positive edge means long-term value, not guaranteed short-term results.</p>
            </div>
          </div>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-[13px]">
            <thead>
              <tr className="border-b border-border text-[10px] text-muted-foreground uppercase tracking-wider">
                <th className="text-center p-2.5 pl-3 font-medium w-8">
                  <Scale className="h-3 w-3 mx-auto text-muted-foreground/50" />
                </th>
                <th className="text-left p-2.5 font-medium"><span className="flex items-center gap-1">Signal <HelpTip term="signal" /></span></th>
                <th className="text-left p-2.5 font-medium">Sport</th>
                <th className="text-left p-2.5 font-medium">Player</th>
                <th className="text-left p-2.5 font-medium">Prop</th>
                <th className="text-center p-2.5 font-medium">Side</th>
                <th className="text-center p-2.5 font-medium border-l border-border/40">Line</th>
                <th className="text-center p-2.5 font-medium"><span className="flex items-center justify-center gap-1">Model <HelpTip term="projection" /></span></th>
                <th className="text-center p-2.5 font-medium"><span className="flex items-center justify-center gap-1">Edge <HelpTip term="edge" /></span></th>
                <th className="text-center p-2.5 font-medium border-l border-border/40"><span className="flex items-center justify-center gap-1">Conf <HelpTip term="confidence" /></span></th>
                <th className="text-center p-2.5 font-medium"><span className="flex items-center justify-center gap-1">Risk <HelpTip term="risk" /></span></th>
                <th className="text-center p-2.5 font-medium border-l border-border/40">Size</th>
                <th className="text-left p-2.5 font-medium">Book</th>
                <th className="text-left p-2.5 font-medium">Reason</th>
                <th className="text-center p-2.5 font-medium"><span className="flex items-center justify-center gap-1">Move <HelpTip term="lineMovement" /></span></th>
                <th className="text-center p-2.5 font-medium">Flags</th>
                <th className="text-center p-2.5 font-medium">Why</th>
                <th className="text-center p-2.5 font-medium"></th>
              </tr>
            </thead>
            <tbody>
              {sortedProps.map((p) => {
                const flags = riskFlags[p.player] || [];
                const movement = edgeMovement.find(e => e.player === p.player);
                const isSelected = compareIds.has(p.id);
                return (
                  <tr key={p.id} className={`border-b border-border/40 hover:bg-muted/30 transition-colors ${isSelected ? 'bg-primary/5 border-primary/20' : ''}`}>
                    <td className="p-2.5 pl-3 text-center">
                      <button
                        onClick={() => toggleCompare(p.id)}
                        disabled={!isSelected && compareIds.size >= 2}
                        className={`h-4 w-4 rounded border transition-colors flex items-center justify-center ${
                          isSelected ? 'bg-primary border-primary' : 'border-border hover:border-muted-foreground disabled:opacity-30'
                        }`}
                      >
                        {isSelected && <span className="text-[9px] font-bold text-primary-foreground">✓</span>}
                      </button>
                    </td>
                    <td className="p-2.5"><StatusBadge type={p.recommendation} /></td>
                    <td className="p-2.5"><span className="text-[10px] font-semibold uppercase text-muted-foreground">{p.sport.toUpperCase()}</span></td>
                    <td className="p-2.5">
                      <div>
                        <span className="font-semibold">{p.player}</span>
                        <p className="text-[10px] text-muted-foreground">{p.game}</p>
                      </div>
                    </td>
                    <td className="p-2.5 text-muted-foreground">{p.propType}</td>
                    <td className="p-2.5 text-center">
                      <span className={`text-xs font-bold ${p.side === 'over' ? 'text-positive' : 'text-negative'}`}>{p.side.toUpperCase()}</span>
                    </td>
                    <td className="p-2.5 text-center tabular-nums border-l border-border/40">{p.line}</td>
                    <td className="p-2.5 text-center tabular-nums font-bold">{p.modelProjection.toFixed(1)}</td>
                    <td className="p-2.5 text-center">
                      <span className={`tabular-nums text-sm font-black ${p.edge >= 7 ? 'text-positive' : p.edge >= 4 ? 'text-caution' : 'text-muted-foreground'}`}>
                        +{p.edge.toFixed(1)}%
                      </span>
                    </td>
                    <td className="p-2.5 text-center border-l border-border/40">
                      <div className="flex items-center justify-center gap-1.5">
                        <div className="h-1 w-8 rounded-full bg-muted overflow-hidden">
                          <div
                            className={`h-full rounded-full ${p.confidence >= 75 ? 'bg-positive' : p.confidence >= 60 ? 'bg-caution' : 'bg-muted-foreground'}`}
                            style={{ width: `${p.confidence}%` }}
                          />
                        </div>
                        <span className={`tabular-nums text-xs font-bold ${p.confidence >= 75 ? 'text-positive' : p.confidence >= 60 ? 'text-foreground' : 'text-muted-foreground'}`}>
                          {p.confidence}
                        </span>
                      </div>
                    </td>
                    <td className="p-2.5 text-center"><StatusBadge type={p.riskTier} className="text-[9px]" /></td>
                    <td className="p-2.5 text-center border-l border-border/40">
                      <div className="flex items-center justify-center gap-1">
                        <SizingBadge sizing={quickSize(p.edge, p.confidence, p.riskTier)} />
                        <SizingTooltip sizing={quickSize(p.edge, p.confidence, p.riskTier)} />
                      </div>
                    </td>
                    <td className="p-2.5 text-xs"><span className="text-primary font-medium">{p.sportsbook}</span></td>
                    <td className="p-2.5 text-[11px] text-muted-foreground max-w-[160px] truncate">{p.rationale.split('.')[0]}</td>
                    <td className="p-2.5 text-center">
                      {movement ? (
                        movement.direction === 'up'
                          ? <ArrowUp className="h-3.5 w-3.5 text-positive mx-auto" />
                          : <ArrowDown className="h-3.5 w-3.5 text-negative mx-auto" />
                      ) : <Minus className="h-3 w-3 text-muted-foreground/40 mx-auto" />}
                    </td>
                    <td className="p-2.5 text-center">
                      {flags.length > 0 ? (
                        <span className="text-[9px] bg-caution/10 text-caution px-1.5 py-0.5 rounded whitespace-nowrap">{flags[0]}</span>
                      ) : (
                        <Shield className="h-3 w-3 text-positive/50 mx-auto" />
                      )}
                    </td>
                    <td className="p-2.5">
                      <WhyButton onClick={() => openWhy(p)} quickReason={p.rationale.split('.')[0]} />
                    </td>
                    <td className="p-2.5 text-center">
                      <button
                        onClick={() => setActiveDrawer({ player: p.player, propType: p.propType, data: p })}
                        className="p-1 rounded hover:bg-primary/10 transition-colors"
                      >
                        <ExternalLink className="h-3.5 w-3.5 text-primary" />
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </section>

      {/* ─── COMPARE BAR ─── */}
      {compareIds.size > 0 && (
        <div className="sticky bottom-4 z-40 flex items-center justify-between bg-card border border-primary/30 rounded-lg px-4 py-3 shadow-xl">
          <div className="flex items-center gap-3">
            <Scale className="h-4 w-4 text-primary" />
            <span className="text-sm font-semibold">Compare Bets</span>
            <span className="text-[10px] text-muted-foreground">{compareIds.size}/2 selected</span>
            {comparePair.map(p => (
              <span key={p.id} className="text-[11px] bg-primary/10 text-primary px-2 py-0.5 rounded font-medium">
                {p.player} · {p.propType}
              </span>
            ))}
          </div>
          <div className="flex items-center gap-2">
            <button onClick={() => setCompareIds(new Set())} className="text-[11px] text-muted-foreground hover:text-foreground transition-colors px-2 py-1">
              Clear
            </button>
            <button
              onClick={() => canCompare && setShowCompare(true)}
              disabled={!canCompare}
              className="text-[11px] font-semibold px-4 py-1.5 rounded bg-primary text-primary-foreground hover:bg-primary/90 disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
            >
              Compare
            </button>
          </div>
        </div>
      )}

      {/* ─── LIVE EDGE MOVEMENT + SYSTEM INSIGHTS ─── */}
      <div className="grid lg:grid-cols-2 gap-3">
        {/* Live Edge Movement */}
        <section className="bg-card border border-border rounded-lg">
          <div className="flex items-center gap-2 p-3.5 border-b border-border">
            <Activity className="h-4 w-4 text-primary" />
            <h2 className="text-sm font-semibold">Live Edge Movement</h2>
          </div>
          <div className="divide-y divide-border/40">
            {edgeMovement.map((em, i) => {
              const delta = em.edge - em.prevEdge;
              const isUp = delta > 0;
              return (
                <div key={i} className="flex items-center gap-3 px-4 py-3">
                  <div className={`flex items-center justify-center h-6 w-6 rounded ${isUp ? 'bg-positive/10' : 'bg-negative/10'}`}>
                    {isUp ? <ArrowUp className="h-3.5 w-3.5 text-positive" /> : <ArrowDown className="h-3.5 w-3.5 text-negative" />}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-semibold">{em.player}</p>
                    <p className="text-[10px] text-muted-foreground">{em.prop} · {em.book}</p>
                  </div>
                  <div className="text-right">
                    <p className={`text-sm font-black tabular-nums ${isUp ? 'text-positive' : 'text-negative'}`}>
                      {isUp ? '+' : ''}{delta.toFixed(1)}%
                    </p>
                    <p className="text-[10px] text-muted-foreground tabular-nums">
                      {em.prevEdge.toFixed(1)}% → {em.edge.toFixed(1)}%
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
        </section>

        {/* System Insights */}
        <section className="bg-card border border-border rounded-lg">
          <div className="flex items-center gap-2 p-3.5 border-b border-border">
            <Crosshair className="h-4 w-4 text-caution" />
            <h2 className="text-sm font-semibold">System Insights</h2>
            <span className="text-[10px] text-muted-foreground ml-auto">Based on your history</span>
          </div>
          <div className="grid grid-cols-2 divide-x divide-border/40">
            {systemInsights.map((si, i) => (
              <div key={i} className={`p-4 ${i >= 2 ? 'border-t border-border/40' : ''}`}>
                <p className="text-[10px] text-muted-foreground uppercase tracking-wider">{si.label}</p>
                <p className="text-sm font-bold mt-1">{si.value}</p>
                <div className="flex items-center gap-1 mt-0.5">
                  {si.trend === 'up' ? <TrendingUp className="h-3 w-3 text-positive" /> : <TrendingDown className="h-3 w-3 text-negative" />}
                  <span className={`text-xs tabular-nums font-medium ${si.trend === 'up' ? 'text-positive' : 'text-negative'}`}>{si.detail}</span>
                </div>
              </div>
            ))}
          </div>
        </section>
      </div>

      {/* ─── OPEN BETS + FILM HIGHLIGHTS ─── */}
      <div className="grid lg:grid-cols-3 gap-3">
        {/* Open Bets — Enhanced */}
        <section className="lg:col-span-2 bg-card border border-border rounded-lg">
          <div className="flex items-center justify-between p-3.5 border-b border-border">
            <div className="flex items-center gap-2">
              <Eye className="h-4 w-4 text-primary" />
              <h2 className="text-sm font-semibold">Open Positions</h2>
              <span className="text-[10px] text-muted-foreground tabular-nums bg-muted px-1.5 py-0.5 rounded">{openBets.length}</span>
            </div>
            <Link to="/tracker" className="text-[10px] text-primary hover:underline font-medium">Full Tracker →</Link>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-[13px]">
              <thead>
                <tr className="border-b border-border text-[10px] text-muted-foreground uppercase tracking-wider">
                  <th className="text-left p-2.5 pl-4 font-medium">Player</th>
                  <th className="text-left p-2.5 font-medium">Prop</th>
                  <th className="text-center p-2.5 font-medium">Side</th>
                  <th className="text-center p-2.5 font-medium border-l border-border/40">Bet Line</th>
                  <th className="text-center p-2.5 font-medium">Current</th>
                  <th className="text-center p-2.5 font-medium">Δ</th>
                  <th className="text-center p-2.5 font-medium border-l border-border/40">Edge</th>
                  <th className="text-center p-2.5 font-medium">Conf</th>
                  <th className="text-right p-2.5 font-medium border-l border-border/40">Stake</th>
                </tr>
              </thead>
              <tbody>
                {openBets.map((b) => {
                  const currentLine = b.line + (Math.random() > 0.5 ? 0.5 : -0.5);
                  const lineDelta = currentLine - b.line;
                  return (
                    <tr key={b.id} className="border-b border-border/40 hover:bg-muted/30 transition-colors">
                      <td className="p-2.5 pl-4 font-semibold">{b.player}</td>
                      <td className="p-2.5 text-muted-foreground">{b.propType}</td>
                      <td className="p-2.5 text-center">
                        <span className={`text-xs font-bold ${b.side === 'over' ? 'text-positive' : 'text-negative'}`}>{b.side.toUpperCase()}</span>
                      </td>
                      <td className="p-2.5 text-center tabular-nums border-l border-border/40">{b.line}</td>
                      <td className="p-2.5 text-center tabular-nums font-medium">{currentLine.toFixed(1)}</td>
                      <td className="p-2.5 text-center">
                        <span className={`text-[11px] tabular-nums font-bold ${lineDelta > 0 ? (b.side === 'over' ? 'text-negative' : 'text-positive') : (b.side === 'over' ? 'text-positive' : 'text-negative')}`}>
                          {lineDelta > 0 ? '+' : ''}{lineDelta.toFixed(1)}
                        </span>
                      </td>
                      <td className="p-2.5 text-center border-l border-border/40"><EdgeDisplay value={b.edge} /></td>
                      <td className="p-2.5 text-center">
                        <div className="flex items-center justify-center gap-1">
                          <div className="h-1 w-6 rounded-full bg-muted overflow-hidden">
                            <div className={`h-full rounded-full ${b.confidence >= 75 ? 'bg-positive' : b.confidence >= 60 ? 'bg-caution' : 'bg-muted-foreground'}`} style={{ width: `${b.confidence}%` }} />
                          </div>
                          <span className="text-[11px] tabular-nums">{b.confidence}</span>
                        </div>
                      </td>
                      <td className="p-2.5 text-right tabular-nums font-medium border-l border-border/40">${b.stake}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </section>

        {/* Film Impact Highlights */}
        <section className="bg-card border border-border rounded-lg">
          <div className="flex items-center gap-2 p-3.5 border-b border-border">
            <Film className="h-4 w-4 text-primary" />
            <h2 className="text-sm font-semibold">Film Insights</h2>
          </div>
          <div className="divide-y divide-border/40">
            {filmHighlights.map((fh, i) => (
              <div key={i} className="p-3.5">
                <div className="flex items-center gap-2 mb-1.5">
                  <span className="text-[9px] font-bold uppercase text-muted-foreground">{fh.sport}</span>
                  <span className={`text-[9px] font-bold px-1.5 py-0.5 rounded ${
                    fh.impact === 'bullish' ? 'bg-positive/10 text-positive' : 'bg-negative/10 text-negative'
                  }`}>
                    {fh.impact.toUpperCase()}
                  </span>
                </div>
                <p className="text-xs font-semibold">{fh.player}</p>
                <p className="text-[11px] text-muted-foreground mt-0.5 leading-relaxed">{fh.note}</p>
              </div>
            ))}
            <div className="p-3.5">
              <Link to="/film" className="text-[10px] text-primary hover:underline font-medium">View all film insights →</Link>
            </div>
          </div>
        </section>
      </div>

      {/* ─── CHARTS ─── */}
      <div className="grid lg:grid-cols-2 gap-3">
        <div className="bg-card border border-border rounded-lg p-4">
          <h2 className="text-sm font-semibold mb-3">Bankroll Trend</h2>
          <ResponsiveContainer width="100%" height={160}>
            <AreaChart data={analyticsData.bankrollHistory}>
              <defs>
                <linearGradient id="bankGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="hsl(var(--positive))" stopOpacity={0.3} />
                  <stop offset="95%" stopColor="hsl(var(--positive))" stopOpacity={0} />
                </linearGradient>
              </defs>
              <XAxis dataKey="date" tick={{ fontSize: 10, fill: 'hsl(var(--muted-foreground))' }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fontSize: 10, fill: 'hsl(var(--muted-foreground))' }} axisLine={false} tickLine={false} domain={['dataMin - 200', 'dataMax + 200']} />
              <Tooltip contentStyle={{ background: 'hsl(var(--card))', border: '1px solid hsl(var(--border))', borderRadius: '6px', fontSize: 12 }} />
              <Area type="monotone" dataKey="value" stroke="hsl(var(--positive))" fill="url(#bankGrad)" strokeWidth={2} />
            </AreaChart>
          </ResponsiveContainer>
        </div>
        <div className="bg-card border border-border rounded-lg p-4">
          <h2 className="text-sm font-semibold mb-3">CLV Trend</h2>
          <ResponsiveContainer width="100%" height={160}>
            <LineChart data={analyticsData.clvHistory}>
              <XAxis dataKey="date" tick={{ fontSize: 10, fill: 'hsl(var(--muted-foreground))' }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fontSize: 10, fill: 'hsl(var(--muted-foreground))' }} axisLine={false} tickLine={false} />
              <Tooltip contentStyle={{ background: 'hsl(var(--card))', border: '1px solid hsl(var(--border))', borderRadius: '6px', fontSize: 12 }} />
              <Line type="monotone" dataKey="clv" stroke="hsl(var(--caution))" strokeWidth={2} dot={{ r: 3 }} />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* ─── TODAY'S SLATE ─── */}
      <section>
        <h2 className="text-sm font-semibold mb-3">Today's Slate</h2>
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-3">
          {[...mlbGames, ...nbaGames].map((g) => (
            <Link
              key={g.id}
              to={`/${g.sport}`}
              className="bg-card border border-border rounded-lg p-4 hover:border-primary/30 transition-colors group"
            >
              <div className="flex items-center justify-between mb-2">
                <span className="text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">{g.sport.toUpperCase()}</span>
                <span className="text-xs text-muted-foreground">{g.time}</span>
              </div>
              <p className="font-semibold text-sm">{g.awayTeam} @ {g.homeTeam}</p>
              {g.probablePitchers && (
                <p className="text-xs text-muted-foreground mt-1">{g.probablePitchers.away} vs {g.probablePitchers.home}</p>
              )}
              <div className="flex items-center justify-between mt-3">
                <span className="text-xs text-primary tabular-nums">{g.propCount} props tracked</span>
                <ChevronRight className="h-3.5 w-3.5 text-muted-foreground group-hover:text-primary transition-colors" />
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* ─── LINE DISCREPANCIES ─── */}
      <section className="bg-card border border-border rounded-lg">
        <div className="flex items-center gap-2 p-3.5 border-b border-border">
          <BarChart3 className="h-4 w-4 text-primary" />
          <h2 className="text-sm font-semibold">Sportsbook Line Discrepancies</h2>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-[13px]">
            <thead>
              <tr className="border-b border-border text-[10px] text-muted-foreground uppercase tracking-wider">
                <th className="text-left p-2.5 pl-4 font-medium">Player</th>
                <th className="text-left p-2.5 font-medium">Market</th>
                <th className="text-center p-2.5 font-medium border-l border-border/40">Best Over</th>
                <th className="text-left p-2.5 font-medium">Book</th>
                <th className="text-center p-2.5 font-medium border-l border-border/40">Best Under</th>
                <th className="text-left p-2.5 font-medium">Book</th>
                <th className="text-center p-2.5 font-medium border-l border-border/40">Consensus</th>
                <th className="text-center p-2.5 font-medium">Move</th>
              </tr>
            </thead>
            <tbody>
              {lineDiscrepancies.map((ld) => (
                <tr key={ld.id} className="border-b border-border/40 hover:bg-muted/30 transition-colors">
                  <td className="p-2.5 pl-4 font-semibold">{ld.player}</td>
                  <td className="p-2.5 text-muted-foreground">{ld.market}</td>
                  <td className="p-2.5 text-center tabular-nums text-positive font-medium border-l border-border/40">{ld.bestOver.line}</td>
                  <td className="p-2.5 text-xs text-primary font-medium">{ld.bestOver.book}</td>
                  <td className="p-2.5 text-center tabular-nums text-negative font-medium border-l border-border/40">{ld.bestUnder.line}</td>
                  <td className="p-2.5 text-xs text-primary font-medium">{ld.bestUnder.book}</td>
                  <td className="p-2.5 text-center tabular-nums border-l border-border/40">{ld.consensus}</td>
                  <td className="p-2.5 text-center">
                    {ld.movement === 'up' && <TrendingUp className="h-3.5 w-3.5 text-positive mx-auto" />}
                    {ld.movement === 'down' && <TrendingDown className="h-3.5 w-3.5 text-negative mx-auto" />}
                    {ld.movement === 'stable' && <Minus className="h-3.5 w-3.5 text-muted-foreground mx-auto" />}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
