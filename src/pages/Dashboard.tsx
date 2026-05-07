import { useState, useMemo } from 'react';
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
import { quickSize } from '@/lib/bet-sizing';
import { SizingBadge, SizingDisplay, SizingTooltip } from '@/components/BetSizing';
import { Skeleton } from '@/components/ui/skeleton';
import { useGames, usePlays, useAlerts, usePlayerProps, useUserBets, useLineDiscrepancies, usePerformanceSnapshots } from '@/hooks/use-supabase-data';
import { useQueryClient } from '@tanstack/react-query';
import { useAuth } from '@/hooks/use-auth';
import { SignedOutState, NoDataState } from '@/components/AuthStates';
import type { PropOpportunity, Recommendation, RiskTier, Sportsbook, Side } from '@/lib/types';
import { useIsMobile } from '@/hooks/use-mobile';
import { MobileDashboard } from '@/components/MobileDashboard';

// ─── Map Supabase rows to app types ───

function confToNum(c: any): number {
  if (typeof c === 'number') return c > 0 ? c : 50;
  if (typeof c === 'string') {
    const n = parseFloat(c);
    if (!isNaN(n) && n > 0) return n;
    const map: Record<string, number> = {
      'high': 85,
      'medium-high': 78,
      'medium': 65,
      'low-medium': 52,
      'low': 40,
    };
    return map[c.toLowerCase()] ?? 50;
  }
  return 50;
}

function mapPlayToProps(p: any): PropOpportunity {
  const edge = Number(p.edge_percent ?? 0);
  const confidence = Number(p.confidence_score ?? 50);
  const line = Number(p.line ?? 0);
  const odds = Number(p.odds ?? -110);
  const risk: RiskTier = edge >= 7 && confidence >= 70 ? 'low' : edge >= 4 ? 'medium' : 'high';
  const rec: Recommendation = edge >= 7 && confidence >= 70 ? 'strong' : edge >= 4 ? 'lean' : 'pass';
  return {
    id: String(p.id),
    sport: (p.sport ?? 'mlb') as any,
    game: `${p.team ?? ''}`,
    player: p.player_name ?? 'Unknown',
    team: p.team ?? '',
    propType: p.market ?? '',
    side: (p.side ?? 'over') as Side,
    sportsbook: (p.book ?? 'FanDuel') as Sportsbook,
    line,
    odds,
    consensus: line,
    modelProjection: line + edge * 0.1,
    edge,
    confidence,
    riskTier: risk,
    recommendation: rec,
    rationale: p.reasoning ?? '',
  };
}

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

function LoadingSkeleton({ rows = 3 }: { rows?: number }) {
  return (
    <div className="space-y-3 p-4">
      {Array.from({ length: rows }).map((_, i) => (
        <Skeleton key={i} className="h-10 w-full" />
      ))}
    </div>
  );
}

function EmptyState({ message }: { message: string }) {
  return (
    <div className="flex flex-col items-center justify-center py-8 text-center">
      <Info className="h-6 w-6 text-muted-foreground/40 mb-2" />
      <p className="text-sm text-muted-foreground">{message}</p>
    </div>
  );
}

export default function Dashboard() {
  const isMobile = useIsMobile();
  const queryClient = useQueryClient();
  const { user } = useAuth();

  // On mobile, render the clean mockup-style dashboard
  if (isMobile) return <MobileDashboard />;

  // ─── Supabase queries ───
  const { data: gamesRaw, isLoading: gamesLoading } = useGames();
  const { data: playsRaw, isLoading: playsLoading } = usePlays();
  const { data: alertsRaw, isLoading: alertsLoading } = useAlerts();
  const { data: propsRaw } = usePlayerProps();
  const { data: userBetsRaw, isLoading: betsLoading } = useUserBets();
  const { data: lineDiscRaw, isLoading: linesLoading } = useLineDiscrepancies();
  const { data: perfRaw, isLoading: perfLoading } = usePerformanceSnapshots();

  // ─── Transform data: merge alerts (real pipeline) + plays ───
  const sortedProps = useMemo(() => {
    // Map alerts (from pull-odds pipeline) into PropOpportunity format
    const alertProps = (alertsRaw ?? [])
      .filter((a: any) => {
        // Filter out old n8n template entries with {$json...} placeholders
        const t = `${a.team ?? ''}${a.home_team ?? ''}${a.away_team ?? ''}`;
        return !t.includes('json') && !t.includes('{') && !t.includes('}');
      })
      // Dedupe both sides of same game+market — keep highest edge.
      .sort((a: any, b: any) => Math.abs(b.edge_pct ?? 0) - Math.abs(a.edge_pct ?? 0))
      .filter((a: any, _i: number, arr: any[]) =>
        arr.findIndex((x: any) => x.home_team === a.home_team && x.away_team === a.away_team && x.market === a.market) === _i
      )
      .map((a: any): PropOpportunity => {
      const edge = Number(a.edge_pct ?? 0);
      const confidence = Math.round(confToNum(a.confidence));
      const moneyline = Number(a.moneyline ?? -110);
      const modelPct = Number(a.model_pct ?? 0);
      const risk = edge >= 5 && confidence >= 70 ? 'low' as const : edge >= 3 ? 'medium' as const : 'high' as const;
      const rec = edge >= 5 ? 'strong' as const : edge >= 3 ? 'lean' as const : 'pass' as const;
      const sportKey = a.sport_key ?? '';
      const sport = sportKey.includes('mlb') || sportKey.includes('baseball') ? 'mlb'
        : sportKey.includes('nba') || sportKey.includes('basketball') ? 'nba'
        : sportKey.includes('nfl') || sportKey.includes('football') ? 'nfl'
        : sportKey.includes('nhl') || sportKey.includes('hockey') ? 'nhl'
        : sportKey.includes('soccer') || sportKey.includes('epl') || sportKey.includes('liga') ? 'soccer'
        : sportKey.includes('golf') || sportKey.includes('pga') ? 'pga'
        : 'mlb';
      // For h2h, "side" carries the picked team name (the only meaningful side label).
      // For non-h2h prop alerts (rare in the alerts table), fall back to a.side.
      const isH2H = a.market === 'h2h';
      const pickedTeam = a.team ?? (a.side === 'home' ? a.home_team : a.away_team) ?? 'TBD';
      return {
        id: a.alert_key ?? String(a.id ?? Math.random()),
        sport: sport as any,
        game: (a.away_team && a.home_team) ? `${a.away_team} @ ${a.home_team}` : a.team ?? 'TBD',
        player: pickedTeam,
        team: pickedTeam,
        propType: a.market === 'h2h' ? 'Moneyline' : a.market ?? 'Spread',
        // PropOpportunity.side is typed 'over'|'under'. For h2h alerts there's no over/under,
        // so we keep 'over' as a placeholder — the table renders the picked team via
        // game/player columns, not via the side column for h2h rows.
        side: (isH2H ? 'over' : (a.side ?? 'over')) as any,
        sportsbook: (a.best_book ?? 'FanDuel') as any,
        line: moneyline,
        odds: moneyline,
        consensus: 0,
        modelProjection: modelPct,
        edge,
        confidence,
        riskTier: risk,
        recommendation: rec,
        rationale: `${a.recommendation ?? 'Edge detected'}. Model: ${a.model_pct ?? '—'}% vs implied ${a.implied_pct ?? '—'}%.`,
      };
    });
    // Also include plays if any — but filter out old template/junk data
    const playProps = (playsRaw ?? [])
      .filter((p: any) => {
        if (p.is_active === false) return false;
        // Skip entries with n8n template placeholders or empty team names
        const team = p.team ?? '';
        if (team.includes('json') || team.includes('{') || team.includes('}') || !team.trim()) return false;
        return true;
      })
      .map(mapPlayToProps);
    // Prefer alerts (from real pipeline) — only add plays that aren't duplicates
    const alertIds = new Set(alertProps.map(a => a.id));
    const uniquePlays = playProps.filter(p => !alertIds.has(p.id));
    return [...alertProps, ...uniquePlays].sort((a, b) => b.edge - a.edge);
  }, [alertsRaw, playsRaw]);

  const focusPlays = useMemo(() =>
    sortedProps.filter(p => p.recommendation === 'strong').slice(0, 4),
    [sortedProps]
  );

  const openBets = useMemo(() =>
    (userBetsRaw ?? []).filter((b: any) => !b.result || b.result === 'open'),
    [userBetsRaw]
  );

  const settledBets = useMemo(() =>
    (userBetsRaw ?? []).filter((b: any) => b.result && b.result !== 'open'),
    [userBetsRaw]
  );

  const wins = settledBets.filter((b: any) => b.result === 'win').length;
  const losses = settledBets.filter((b: any) => b.result === 'loss').length;
  const pushes = settledBets.filter((b: any) => b.result === 'push').length;
  const totalPnl = settledBets.reduce((s: number, b: any) => {
    const stake = Number(b.stake ?? 0);
    const odds = Number(b.odds ?? 0);
    if (b.result === 'win' && odds && stake) {
      return s + (odds > 0 ? stake * (odds / 100) : stake * (100 / Math.abs(odds)));
    }
    if (b.result === 'loss') return s - stake;
    return s;
  }, 0);

  const games = useMemo(() => gamesRaw ?? [], [gamesRaw]);

  const lineDiscrepancies = useMemo(() => lineDiscRaw ?? [], [lineDiscRaw]);

  const perfSnapshots = useMemo(() => {
    if (!perfRaw?.length) return { bankrollHistory: [], clvHistory: [] };
    const sorted = [...perfRaw].sort((a: any, b: any) => (a.snapshot_date ?? '').localeCompare(b.snapshot_date ?? ''));
    return {
      bankrollHistory: sorted.map((s: any) => ({ date: s.snapshot_date ?? '', value: s.bankroll ?? 0 })),
      clvHistory: sorted.map((s: any) => ({ date: s.snapshot_date ?? '', clv: s.clv ?? 0 })),
    };
  }, [perfRaw]);

  // ─── Computed stats ───
  const totalEdges = sortedProps.length;
  const strongPlays = sortedProps.filter(p => p.recommendation === 'strong').length;
  const leanPlays = sortedProps.filter(p => p.recommendation === 'lean').length;
  const avgConfidence = totalEdges > 0 ? Math.round(sortedProps.reduce((s, p) => s + p.confidence, 0) / totalEdges) : 0;
  const highVolCount = sortedProps.filter(p => p.riskTier === 'high').length;
  const recommendedBets = strongPlays >= 4 ? '3–5' : strongPlays >= 2 ? '2–4' : '1–2';
  const bankroll = Number((perfRaw?.length ? (perfRaw[perfRaw.length - 1] as any).bankroll : null) ?? 0);
  const totalRecommendedRisk = focusPlays.length * 50;
  const riskPct = bankroll > 0 ? ((totalRecommendedRisk / bankroll) * 100).toFixed(1) : '0';

  const winRate = (wins + losses) > 0 ? ((wins / (wins + losses)) * 100).toFixed(1) : '0';
  const roi = totalPnl !== 0 && settledBets.length > 0
    ? ((totalPnl / settledBets.reduce((s: number, b: any) => s + Number(b.stake ?? 0), 0)) * 100).toFixed(1)
    : '0';
  const avgCLV = perfRaw?.length ? (perfRaw.reduce((s: number, p: any) => s + Number(p.clv ?? 0), 0) / perfRaw.length).toFixed(1) : '0';

  const dailyWarnings: string[] = [];
  if (totalEdges > 0 && avgConfidence < 65) dailyWarnings.push('Limited high-confidence edges today — be selective');
  if (totalEdges > 0 && highVolCount > totalEdges * 0.5) dailyWarnings.push('High volatility slate — reduce exposure');
  if (totalEdges > 0 && strongPlays < 2) dailyWarnings.push('Few strong plays — consider smaller unit sizes');
  if (focusPlays.length >= 5) dailyWarnings.push('Many strong edges — avoid overexposure, pick the best');

  const strategyNotes = totalEdges > 0 ? [
    strongPlays >= 3 ? 'Strong slate — focus on highest-edge opportunities' : 'Limited strong signals — be patient and wait for value',
    avgConfidence >= 70 ? 'Model confidence is high today — trust projections' : 'Model confidence is moderate — lean on context and film',
    highVolCount <= 2 ? 'Low-volatility slate favors steady plays' : 'High-variance props available — size down if taking them',
  ] : ['No active plays detected — check back later'];

  // ─── Local state ───
  const [activeDrawer, setActiveDrawer] = useState<{ player: string; propType: string; data?: any } | null>(null);
  const [whyData, setWhyData] = useState<WhyBetData | null>(null);
  const [compareIds, setCompareIds] = useState<Set<string>>(new Set());
  const [showCompare, setShowCompare] = useState(false);
  const [sessionActive, setSessionActive] = useState(false);
  const [sessionSetup, setSessionSetup] = useState(false);
  const [sessionConfig, setSessionConfig] = useState({ bankroll: 500, maxBets: 5, maxLoss: 150, targetProfit: 200 });
  const [sessionStartTime, setSessionStartTime] = useState<string | null>(null);

  // ── Live session stats computed from bets placed after session start ──
  const sessionStats = useMemo(() => {
    if (!sessionActive || !sessionStartTime || !userBetsRaw?.length) {
      return { betsPlaced: 0, pnl: 0, wins: 0, losses: 0 };
    }
    const sessionBets = userBetsRaw.filter((b: any) => (b.created_at ?? '') >= sessionStartTime);
    const sWins = sessionBets.filter((b: any) => b.result === 'win').length;
    const sLosses = sessionBets.filter((b: any) => b.result === 'loss').length;
    const sPnl = sessionBets.reduce((s: number, b: any) => s + (b.profit ?? 0), 0);
    return { betsPlaced: sessionBets.length, pnl: Math.round(sPnl * 100) / 100, wins: sWins, losses: sLosses };
  }, [sessionActive, sessionStartTime, userBetsRaw]);
  const [dismissedAlerts, setDismissedAlerts] = useState<Set<string>>(new Set());

  const behaviorAlerts = losses >= 2 ? [{ id: 'streak', message: `You're on a ${losses}-loss streak — consider reducing bet size`, severity: 'warning' as const }] : [];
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

  const openWhy = (p: PropOpportunity) => {
    setWhyData({
      player: p.player, team: p.team, prop: p.propType, side: p.side, line: p.line,
      book: p.sportsbook, odds: p.odds, modelProjection: p.modelProjection, edge: p.edge,
      confidence: p.confidence, risk: p.riskTier, recommendation: p.recommendation,
      simHitRate: Math.round(50 + p.edge * 1.5),
      reasonsFor: [p.rationale || 'Edge-based opportunity identified by model'],
      reasonsAgainst: ['Line may move before game time'],
      uncertaintyFlags: ['Variance possible in any single outcome'],
    });
  };

  const handleRefresh = () => {
    queryClient.invalidateQueries({ queryKey: ['games'] });
    queryClient.invalidateQueries({ queryKey: ['plays'] });
    queryClient.invalidateQueries({ queryKey: ['alerts'] });
    queryClient.invalidateQueries({ queryKey: ['player_props'] });
    queryClient.invalidateQueries({ queryKey: ['user_bets'] });
    queryClient.invalidateQueries({ queryKey: ['line_discrepancies'] });
    queryClient.invalidateQueries({ queryKey: ['performance_snapshots'] });
    toast.success('Data refreshed', { description: 'All data reloaded from Supabase' });
  };

  const isLoading = gamesLoading || playsLoading || alertsLoading || betsLoading || linesLoading || perfLoading;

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
      <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-3">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold tracking-tight">Decision Center</h1>
          <p className="text-xs sm:text-sm text-muted-foreground mt-0.5">Today's highest-value opportunities</p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          {!sessionActive && (
            <button
              onClick={() => setSessionSetup(true)}
              className="flex items-center gap-1.5 px-2 sm:px-3 py-1.5 text-[11px] sm:text-xs font-medium bg-positive/10 text-positive border border-positive/20 rounded-md hover:bg-positive/20 transition-colors whitespace-nowrap"
            >
              <Timer className="h-3 w-3" /> <span className="hidden sm:inline">Start Session</span><span className="sm:hidden">Session</span>
            </button>
          )}
          <Link to="/simulation" className="flex items-center gap-1 sm:gap-1.5 px-2 sm:px-3 py-1.5 text-[11px] sm:text-xs font-medium bg-card border border-border rounded-md hover:bg-muted/50 transition-colors whitespace-nowrap">
            <Play className="h-3 w-3" /> <span className="hidden sm:inline">Simulate</span>
          </Link>
          <Link to="/tracker" className="flex items-center gap-1 sm:gap-1.5 px-2 sm:px-3 py-1.5 text-[11px] sm:text-xs font-medium bg-card border border-border rounded-md hover:bg-muted/50 transition-colors whitespace-nowrap">
            <Plus className="h-3 w-3" /> <span className="hidden sm:inline">Add Bet</span><span className="sm:hidden">Bet</span>
          </Link>
          <Link to="/film" className="flex items-center gap-1 sm:gap-1.5 px-2 sm:px-3 py-1.5 text-[11px] sm:text-xs font-medium bg-card border border-border rounded-md hover:bg-muted/50 transition-colors whitespace-nowrap">
            <Film className="h-3 w-3" /> <span className="hidden sm:inline">Film</span>
          </Link>
          <button
            onClick={handleRefresh}
            className="flex items-center gap-1 sm:gap-1.5 px-2 sm:px-3 py-1.5 text-[11px] sm:text-xs font-medium bg-primary/10 text-primary border border-primary/20 rounded-md hover:bg-primary/20 transition-colors whitespace-nowrap"
          >
            <RefreshCw className={`h-3 w-3 ${isLoading ? 'animate-spin' : ''}`} /> <span className="hidden sm:inline">Refresh</span>
          </button>
        </div>
      </div>

      {/* ─── SESSION MODE SETUP MODAL ─── */}
      {sessionSetup && (
        <div className="fixed inset-0 z-50 flex items-center justify-center">
          <div className="fixed inset-0 bg-background/80 backdrop-blur-sm" onClick={() => setSessionSetup(false)} />
          <div className="relative bg-card border border-border rounded-xl shadow-2xl w-full max-w-md mx-4 p-4 sm:p-6">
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
              onClick={() => { setSessionActive(true); setSessionSetup(false); setSessionStartTime(new Date().toISOString()); }}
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
            onClick={() => { setSessionActive(false); setSessionStartTime(null); }}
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
      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-7 gap-2">
        <StatCard label="Open Bets" value={String(openBets.length)} sub={`$${openBets.reduce((s: number, b: any) => s + Number(b.stake ?? 0), 0)} at risk`} />
        <StatCard label="Win Rate" value={`${winRate}%`} trend={Number(winRate) > 55 ? 'up' : Number(winRate) > 45 ? 'flat' : 'down'} sub="All time" />
        <StatCard label="ROI" value={`${roi}%`} trend={Number(roi) > 0 ? 'up' : 'down'} />
        <StatCard label="P&L" value={`$${Number(totalPnl).toFixed(0)}`} trend={totalPnl > 0 ? 'up' : totalPnl < 0 ? 'down' : 'flat'} />
        <StatCard label="Avg CLV" value={`+${avgCLV}%`} trend="up" />
        <StatCard label="Record" value={`${wins}W–${losses}L–${pushes}P`} />
        {(() => {
          // ── Live Discipline Score computed from real bet data ──
          const allBets = userBetsRaw ?? [];
          const settled = allBets.filter((b: any) => b.result === 'win' || b.result === 'loss' || b.result === 'push');
          const today = new Date().toISOString().slice(0, 10);
          const betsToday = allBets.filter((b: any) => (b.created_at ?? '').startsWith(today)).length;
          const systemFollowed = allBets.filter((b: any) => b.followed_system === true).length;
          const systemRate = allBets.length > 0 ? Math.round((systemFollowed / allBets.length) * 100) : 100;
          // Frequency check: penalize if > 5 bets today
          const freqPenalty = betsToday > 5 ? 15 : betsToday > 3 ? 5 : 0;
          // Streak detection: consecutive losses at end
          let lossStreak = 0;
          for (let i = settled.length - 1; i >= 0; i--) {
            if ((settled[i] as any).result === 'loss') lossStreak++;
            else break;
          }
          const streakPenalty = lossStreak >= 4 ? 20 : lossStreak >= 3 ? 10 : lossStreak >= 2 ? 5 : 0;
          // Compute score: starts at 100, penalized by system deviation, frequency, and tilt
          const rawScore = Math.max(0, Math.min(100, systemRate - freqPenalty - streakPenalty));
          const scoreColor = rawScore >= 80 ? 'text-positive' : rawScore >= 60 ? 'text-caution' : 'text-negative';
          const scoreLabel = rawScore >= 80 ? 'Strong' : rawScore >= 60 ? 'Moderate' : 'At Risk';
          return (
            <div className="bg-card border border-border rounded-lg p-3.5">
              <p className="text-[10px] text-muted-foreground uppercase tracking-wider mb-1">Discipline</p>
              <div className="flex items-end gap-2">
                <span className={`text-lg font-bold tabular-nums ${scoreColor}`}>{rawScore}</span>
                <Shield className={`h-3.5 w-3.5 ${scoreColor}`} />
              </div>
              <p className="text-[10px] text-muted-foreground mt-0.5">{scoreLabel} · {betsToday} bets today{lossStreak >= 2 ? ` · ${lossStreak}L streak` : ''}</p>
            </div>
          );
        })()}
      </div>

      {/* ─── TODAY'S PLAN — DAILY BRIEFING ─── */}
      <section className="bg-card border border-primary/20 rounded-lg overflow-hidden">
        <div className="flex items-center gap-2 p-3 sm:p-4 border-b border-border bg-primary/5">
          <BookOpen className="h-3.5 sm:h-4 w-3.5 sm:w-4 text-primary" />
          <h2 className="text-xs sm:text-sm font-semibold">Today's Plan</h2>
          <span className="text-[9px] sm:text-[10px] text-muted-foreground">Daily strategy briefing</span>
        </div>

        {playsLoading ? <LoadingSkeleton rows={2} /> : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 divide-y lg:divide-y-0 lg:divide-x divide-border/40">
            {/* Recommended Bets */}
            <div className="p-3 sm:p-4">
              <p className="text-[9px] sm:text-[10px] text-muted-foreground uppercase tracking-wider mb-2">Recommended Bets</p>
              <p className="text-lg sm:text-2xl font-black tabular-nums text-primary">{recommendedBets}</p>
              <p className="text-[11px] text-muted-foreground mt-1">
                {strongPlays} strong · {leanPlays} lean · {totalEdges} total edges
              </p>
              <div className="mt-2.5 flex items-center gap-1.5">
                <CircleDot className="h-3 w-3 text-positive" />
                <span className="text-[10px] text-muted-foreground">Avg confidence: <span className="font-bold text-foreground">{avgConfidence}</span></span>
              </div>
            </div>

            {/* Exposure Summary */}
            <div className="p-3 sm:p-4">
              <p className="text-[9px] sm:text-[10px] text-muted-foreground uppercase tracking-wider mb-2">Exposure Summary</p>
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
            <div className="p-3 sm:p-4">
              <div className="flex items-center gap-1.5 mb-2">
                <Lightbulb className="h-3 w-3 text-caution" />
                <p className="text-[9px] sm:text-[10px] text-muted-foreground uppercase tracking-wider">Strategy Notes</p>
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
            <div className="p-3 sm:p-4">
              {dailyWarnings.length > 0 && (
                <div className="mb-3">
                  <p className="text-[9px] sm:text-[10px] text-muted-foreground uppercase tracking-wider mb-2">⚠ Risk Warnings</p>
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
                  <p className="text-[9px] sm:text-[10px] text-muted-foreground uppercase tracking-wider">Discipline Reminder</p>
                </div>
                <p className="text-[11px] text-muted-foreground leading-relaxed">Stay within your edge threshold. Avoid emotional adjustments. Trust the process over any single result.</p>
              </div>
            </div>
          </div>
        )}
      </section>

      {/* ─── TOP OPPORTUNITIES ─── */}
      <section>
        <div className="flex items-center gap-2 mb-3">
          <Target className="h-3.5 sm:h-4 w-3.5 sm:w-4 text-primary" />
          <h2 className="text-xs sm:text-sm font-semibold">Top Opportunities</h2>
          <span className="text-[9px] sm:text-[10px] text-muted-foreground">Highest-quality edges available</span>
        </div>
        {playsLoading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
            {[1,2,3].map(i => <Skeleton key={i} className="h-48 w-full rounded-lg" />)}
          </div>
        ) : focusPlays.length === 0 ? (
          <EmptyState message="No qualifying opportunities at this time" />
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
            {focusPlays.slice(0, 3).map((p, i) => {
              const labelMap = [
                { text: 'Highest Confidence', color: 'bg-positive/10 text-positive border-positive/20' },
                { text: 'Strongest Edge', color: 'bg-primary/10 text-primary border-primary/20' },
                { text: 'Most Stable', color: 'bg-muted text-muted-foreground border-border' },
              ];
              const label = labelMap[i] ?? labelMap[2];
              return (
                <div key={p.id} className="bg-card border border-border rounded-lg p-3 sm:p-4 relative group hover:border-primary/30 transition-colors">
                  <div className="flex items-center justify-between mb-2.5 gap-2">
                    <span className={`text-[8px] sm:text-[9px] font-bold uppercase tracking-wider px-2 py-0.5 rounded border ${label.color}`}>
                      {label.text}
                    </span>
                    <span className="text-[8px] sm:text-[9px] font-semibold uppercase text-muted-foreground whitespace-nowrap">{p.sport.toUpperCase()}</span>
                  </div>
                  <p className="font-bold text-xs sm:text-sm">{p.player}</p>
                  <p className="text-[11px] sm:text-xs text-muted-foreground">{p.propType} · {p.side.toUpperCase()} {p.line}</p>
                  <p className="text-[9px] sm:text-[10px] text-muted-foreground mt-0.5">{p.game}</p>

                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-1.5 sm:gap-2 mt-3 pt-3 border-t border-border/50">
                    <div>
                      <p className="text-[8px] sm:text-[9px] text-muted-foreground uppercase">Edge</p>
                      <p className={`text-xs sm:text-sm font-black tabular-nums ${p.edge >= 7 ? 'text-positive' : 'text-caution'}`}>+{Number(p.edge).toFixed(1)}%</p>
                    </div>
                    <div>
                      <p className="text-[8px] sm:text-[9px] text-muted-foreground uppercase">Conf</p>
                      <p className={`text-xs sm:text-sm font-bold tabular-nums ${p.confidence >= 75 ? 'text-positive' : 'text-foreground'}`}>{p.confidence}</p>
                    </div>
                    <div>
                      <p className="text-[8px] sm:text-[9px] text-muted-foreground uppercase">Risk</p>
                      <StatusBadge type={p.riskTier} className="text-[8px] sm:text-[9px]" />
                    </div>
                    <div>
                      <p className="text-[8px] sm:text-[9px] text-muted-foreground uppercase">Size</p>
                      <SizingDisplay sizing={quickSize(p.edge, p.confidence, p.riskTier)} showDollars={false} />
                    </div>
                  </div>

                  <p className="text-[10px] sm:text-[11px] text-muted-foreground mt-2.5 leading-relaxed line-clamp-2">{p.rationale}</p>

                  <div className="flex items-center gap-1 sm:gap-1.5 mt-3">
                    <button
                      onClick={() => setActiveDrawer({ player: p.player, propType: p.propType, data: p })}
                      className="flex-1 text-[9px] sm:text-[10px] font-medium px-2 py-1.5 rounded bg-primary/10 text-primary hover:bg-primary/20 transition-colors text-center"
                    >Analyze</button>
                    <Link
                      to="/simulation"
                      className="flex-1 text-[9px] sm:text-[10px] font-medium px-2 py-1.5 rounded bg-muted text-muted-foreground hover:text-foreground transition-colors text-center"
                    >Simulate</Link>
                    <Link
                      to="/tracker"
                      className="flex-1 text-[9px] sm:text-[10px] font-medium px-2 py-1.5 rounded bg-muted text-muted-foreground hover:text-foreground transition-colors text-center"
                    >+ Bet</Link>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </section>

      {/* ─── BEST EDGES TABLE ─── */}
      <section className="bg-card border border-border rounded-lg overflow-hidden">
        <div className="flex items-center gap-2 p-3 sm:p-4 border-b border-border overflow-x-auto">
          <Zap className="h-3.5 sm:h-4 w-3.5 sm:w-4 text-primary shrink-0" />
          <h2 className="text-xs sm:text-sm font-semibold whitespace-nowrap">Highest Edge Plays</h2>
          <span className="text-[9px] sm:text-[10px] text-muted-foreground tabular-nums bg-muted px-1.5 py-0.5 rounded whitespace-nowrap">{sortedProps.length}</span>
          <span className="text-[9px] sm:text-[10px] text-muted-foreground whitespace-nowrap">All sports</span>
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
        {(playsLoading && alertsLoading) ? <LoadingSkeleton rows={5} /> : sortedProps.length === 0 ? (
          <EmptyState message="No edges detected — run the odds pipeline to fetch fresh data" />
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-[12px] sm:text-[13px]">
              <thead>
                <tr className="border-b border-border text-[9px] sm:text-[10px] text-muted-foreground uppercase tracking-wider whitespace-nowrap">
                  <th className="text-center p-2 sm:p-2.5 pl-2 sm:pl-3 font-medium w-6 sm:w-8 shrink-0">
                    <Scale className="h-3 w-3 mx-auto text-muted-foreground/50" />
                  </th>
                  <th className="text-left p-2 sm:p-2.5 font-medium"><span className="flex items-center gap-1">Signal <HelpTip term="signal" /></span></th>
                  <th className="text-left p-2 sm:p-2.5 font-medium">Sport</th>
                  <th className="text-left p-2 sm:p-2.5 font-medium">Player</th>
                  <th className="text-left p-2 sm:p-2.5 font-medium">Prop</th>
                  <th className="text-center p-2 sm:p-2.5 font-medium">Side</th>
                  <th className="text-center p-2 sm:p-2.5 font-medium border-l border-border/40">Line</th>
                  <th className="text-center p-2 sm:p-2.5 font-medium"><span className="flex items-center justify-center gap-1">Model <HelpTip term="projection" /></span></th>
                  <th className="text-center p-2 sm:p-2.5 font-medium"><span className="flex items-center justify-center gap-1">Edge <HelpTip term="edge" /></span></th>
                  <th className="text-center p-2 sm:p-2.5 font-medium border-l border-border/40"><span className="flex items-center justify-center gap-1">Conf <HelpTip term="confidence" /></span></th>
                  <th className="text-center p-2 sm:p-2.5 font-medium"><span className="flex items-center justify-center gap-1">Risk <HelpTip term="risk" /></span></th>
                  <th className="text-center p-2 sm:p-2.5 font-medium border-l border-border/40">Size</th>
                  <th className="text-left p-2 sm:p-2.5 font-medium">Book</th>
                  <th className="text-left p-2 sm:p-2.5 font-medium">Reason</th>
                  <th className="text-center p-2 sm:p-2.5 font-medium">Why</th>
                  <th className="text-center p-2 sm:p-2.5 font-medium shrink-0"></th>
                </tr>
              </thead>
              <tbody>
                {sortedProps.map((p) => {
                  const isSelected = compareIds.has(p.id);
                  return (
                    <tr key={p.id} className={`border-b border-border/40 hover:bg-muted/30 transition-colors whitespace-nowrap ${isSelected ? 'bg-primary/5 border-primary/20' : ''}`}>
                      <td className="p-2 sm:p-2.5 pl-2 sm:pl-3 text-center shrink-0">
                        <button
                          onClick={() => toggleCompare(p.id)}
                          disabled={!isSelected && compareIds.size >= 2}
                          className={`h-4 w-4 rounded border transition-colors flex items-center justify-center ${
                            isSelected ? 'bg-primary border-primary' : 'border-border hover:border-muted-foreground disabled:opacity-30'
                          }`}
                        >
                          {isSelected && <span className="text-[8px] sm:text-[9px] font-bold text-primary-foreground">✓</span>}
                        </button>
                      </td>
                      <td className="p-2 sm:p-2.5"><StatusBadge type={p.recommendation} /></td>
                      <td className="p-2 sm:p-2.5"><span className="text-[9px] sm:text-[10px] font-semibold uppercase text-muted-foreground">{p.sport.toUpperCase()}</span></td>
                      <td className="p-2 sm:p-2.5">
                        <div>
                          <span className="font-semibold text-[12px] sm:text-[13px]">{p.player}</span>
                          <p className="text-[9px] sm:text-[10px] text-muted-foreground">{p.game}</p>
                        </div>
                      </td>
                      <td className="p-2 sm:p-2.5 text-muted-foreground">{p.propType}</td>
                      <td className="p-2 sm:p-2.5 text-center">
                        {p.propType === 'Moneyline' ? (
                          <span className="text-[11px] sm:text-xs font-bold text-foreground">{p.team || p.player}</span>
                        ) : (
                          <span className={`text-[11px] sm:text-xs font-bold ${p.side === 'over' ? 'text-positive' : 'text-negative'}`}>{p.side.toUpperCase()}</span>
                        )}
                      </td>
                      <td className="p-2 sm:p-2.5 text-center tabular-nums border-l border-border/40">{p.line}</td>
                      <td className="p-2 sm:p-2.5 text-center tabular-nums font-bold">{Number(p.modelProjection).toFixed(1)}</td>
                      <td className="p-2 sm:p-2.5 text-center">
                        <span className={`tabular-nums text-xs sm:text-sm font-black ${p.edge >= 7 ? 'text-positive' : p.edge >= 4 ? 'text-caution' : 'text-muted-foreground'}`}>
                          +{Number(p.edge).toFixed(1)}%
                        </span>
                      </td>
                      <td className="p-2 sm:p-2.5 text-center border-l border-border/40">
                        <div className="flex items-center justify-center gap-1">
                          <div className="h-1 w-6 sm:w-8 rounded-full bg-muted overflow-hidden">
                            <div
                              className={`h-full rounded-full ${p.confidence >= 75 ? 'bg-positive' : p.confidence >= 60 ? 'bg-caution' : 'bg-muted-foreground'}`}
                              style={{ width: `${p.confidence}%` }}
                            />
                          </div>
                          <span className={`tabular-nums text-[10px] sm:text-xs font-bold ${p.confidence >= 75 ? 'text-positive' : p.confidence >= 60 ? 'text-foreground' : 'text-muted-foreground'}`}>
                            {p.confidence}
                          </span>
                        </div>
                      </td>
                      <td className="p-2 sm:p-2.5 text-center"><StatusBadge type={p.riskTier} className="text-[8px] sm:text-[9px]" /></td>
                      <td className="p-2 sm:p-2.5 text-center border-l border-border/40">
                        <div className="flex items-center justify-center gap-1">
                          <SizingBadge sizing={quickSize(p.edge, p.confidence, p.riskTier)} />
                          <SizingTooltip sizing={quickSize(p.edge, p.confidence, p.riskTier)} />
                        </div>
                      </td>
                      <td className="p-2 sm:p-2.5 text-[11px] sm:text-xs"><span className="text-primary font-medium">{p.sportsbook}</span></td>
                      <td className="p-2 sm:p-2.5 text-[10px] sm:text-[11px] text-muted-foreground max-w-xs sm:max-w-[160px] truncate">{p.rationale?.split('.')[0] || '—'}</td>
                      <td className="p-2 sm:p-2.5">
                        <WhyButton onClick={() => openWhy(p)} quickReason={p.rationale?.split('.')[0] || ''} />
                      </td>
                      <td className="p-2 sm:p-2.5 text-center shrink-0">
                        <button
                          onClick={() => setActiveDrawer({ player: p.player, propType: p.propType, data: p })}
                          className="p-1 rounded hover:bg-primary/10 transition-colors"
                        >
                          <ExternalLink className="h-3 sm:h-3.5 w-3 sm:w-3.5 text-primary" />
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </section>

      {/* ─── COMPARE BAR ─── */}
      {compareIds.size > 0 && (
        <div className="sticky bottom-4 z-40 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 bg-card border border-primary/30 rounded-lg px-3 sm:px-4 py-3 shadow-xl">
          <div className="flex flex-wrap items-center gap-2 sm:gap-3">
            <Scale className="h-3.5 sm:h-4 w-3.5 sm:w-4 text-primary" />
            <span className="text-xs sm:text-sm font-semibold">Compare Bets</span>
            <span className="text-[9px] sm:text-[10px] text-muted-foreground">{compareIds.size}/2 selected</span>
            {comparePair.map(p => (
              <span key={p.id} className="text-[9px] sm:text-[11px] bg-primary/10 text-primary px-2 py-0.5 rounded font-medium line-clamp-1">
                {p.player} · {p.propType}
              </span>
            ))}
          </div>
          <div className="flex items-center gap-2">
            <button onClick={() => setCompareIds(new Set())} className="text-[9px] sm:text-[11px] text-muted-foreground hover:text-foreground transition-colors px-2 py-1">
              Clear
            </button>
            <button
              onClick={() => canCompare && setShowCompare(true)}
              disabled={!canCompare}
              className="text-[9px] sm:text-[11px] font-semibold px-3 sm:px-4 py-1.5 rounded bg-primary text-primary-foreground hover:bg-primary/90 disabled:opacity-40 disabled:cursor-not-allowed transition-colors whitespace-nowrap"
            >
              Compare
            </button>
          </div>
        </div>
      )}

      {/* ─── OPEN BETS ─── */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-3">
        <section className="lg:col-span-2 bg-card border border-border rounded-lg overflow-hidden">
          <div className="flex items-center justify-between p-3 sm:p-3.5 border-b border-border gap-2">
            <div className="flex items-center gap-2 min-w-0">
              <Eye className="h-3.5 sm:h-4 w-3.5 sm:w-4 text-primary shrink-0" />
              <h2 className="text-xs sm:text-sm font-semibold">Open Positions</h2>
              <span className="text-[9px] sm:text-[10px] text-muted-foreground tabular-nums bg-muted px-1.5 py-0.5 rounded whitespace-nowrap">{openBets.length}</span>
            </div>
            <Link to="/tracker" className="text-[9px] sm:text-[10px] text-primary hover:underline font-medium whitespace-nowrap">Full →</Link>
          </div>
          {!user ? (
            <SignedOutState title="Sign in to view your bets" message="Your open positions and bet history require authentication." />
          ) : betsLoading ? <LoadingSkeleton rows={3} /> : openBets.length === 0 ? (
            <NoDataState message="No open positions — add bets via the tracker" />
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-[12px] sm:text-[13px]">
                <thead>
                  <tr className="border-b border-border text-[9px] sm:text-[10px] text-muted-foreground uppercase tracking-wider whitespace-nowrap">
                    <th className="text-left p-2 sm:p-2.5 pl-3 sm:pl-4 font-medium">Player</th>
                    <th className="text-left p-2 sm:p-2.5 font-medium">Prop</th>
                    <th className="text-center p-2 sm:p-2.5 font-medium">Side</th>
                    <th className="text-center p-2 sm:p-2.5 font-medium border-l border-border/40">Line</th>
                    <th className="text-center p-2 sm:p-2.5 font-medium">Odds</th>
                    <th className="text-right p-2 sm:p-2.5 font-medium border-l border-border/40">Stake</th>
                    <th className="text-left p-2 sm:p-2.5 font-medium">Book</th>
                  </tr>
                </thead>
                <tbody>
                  {openBets.map((b: any) => (
                    <tr key={b.id} className="border-b border-border/40 hover:bg-muted/30 transition-colors whitespace-nowrap">
                      <td className="p-2 sm:p-2.5 pl-3 sm:pl-4 font-semibold">{b.player_name ?? '—'}</td>
                      <td className="p-2 sm:p-2.5 text-muted-foreground">{b.market ?? '—'}</td>
                      <td className="p-2 sm:p-2.5 text-center">
                        <span className={`text-[10px] sm:text-xs font-bold ${b.side === 'over' ? 'text-positive' : 'text-negative'}`}>{(b.side ?? '').toUpperCase()}</span>
                      </td>
                      <td className="p-2 sm:p-2.5 text-center tabular-nums border-l border-border/40">{b.line ?? '—'}</td>
                      <td className="p-2 sm:p-2.5 text-center tabular-nums">{b.odds ?? '—'}</td>
                      <td className="p-2 sm:p-2.5 text-right tabular-nums font-medium border-l border-border/40">${b.stake ?? 0}</td>
                      <td className="p-2 sm:p-2.5 text-[10px] sm:text-xs text-primary font-medium">{b.sportsbook ?? '—'}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>

        {/* Film Insights placeholder */}
        <section className="bg-card border border-border rounded-lg">
          <div className="flex items-center gap-2 p-3 sm:p-3.5 border-b border-border">
            <Film className="h-3.5 sm:h-4 w-3.5 sm:w-4 text-primary" />
            <h2 className="text-xs sm:text-sm font-semibold">Film Insights</h2>
          </div>
          <EmptyState message="Film insights will appear here as you add notes" />
          <div className="p-3 sm:p-3.5 border-t border-border/40">
            <Link to="/film" className="text-[9px] sm:text-[10px] text-primary hover:underline font-medium">Add film →</Link>
          </div>
        </section>
      </div>

      {/* ─── CHARTS ─── */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-3">
        <div className="bg-card border border-border rounded-lg p-3 sm:p-4 overflow-hidden">
          <h2 className="text-xs sm:text-sm font-semibold mb-3">Bankroll Trend</h2>
          {!user ? (
            <SignedOutState title="Sign in to view trends" message="Performance charts require authentication." />
          ) : perfLoading ? <Skeleton className="h-40 w-full" /> : perfSnapshots.bankrollHistory.length === 0 ? (
            <NoDataState message="No performance snapshots yet" />
          ) : (
            <ResponsiveContainer width="100%" height={160}>
              <AreaChart data={perfSnapshots.bankrollHistory}>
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
          )}
        </div>
        <div className="bg-card border border-border rounded-lg p-3 sm:p-4 overflow-hidden">
          <h2 className="text-xs sm:text-sm font-semibold mb-3">CLV Trend</h2>
          {!user ? (
            <SignedOutState title="Sign in to view CLV" message="CLV tracking requires authentication." />
          ) : perfLoading ? <Skeleton className="h-40 w-full" /> : perfSnapshots.clvHistory.length === 0 ? (
            <NoDataState message="No CLV data yet" />
          ) : (
            <ResponsiveContainer width="100%" height={160}>
              <LineChart data={perfSnapshots.clvHistory}>
                <XAxis dataKey="date" tick={{ fontSize: 10, fill: 'hsl(var(--muted-foreground))' }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fontSize: 10, fill: 'hsl(var(--muted-foreground))' }} axisLine={false} tickLine={false} />
                <Tooltip contentStyle={{ background: 'hsl(var(--card))', border: '1px solid hsl(var(--border))', borderRadius: '6px', fontSize: 12 }} />
                <Line type="monotone" dataKey="clv" stroke="hsl(var(--caution))" strokeWidth={2} dot={{ r: 3 }} />
              </LineChart>
            </ResponsiveContainer>
          )}
        </div>
      </div>

      {/* ─── TODAY'S SLATE ─── */}
      <section>
        <h2 className="text-xs sm:text-sm font-semibold mb-3">Today's Slate</h2>
        {gamesLoading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
            {[1,2,3].map(i => <Skeleton key={i} className="h-32 w-full rounded-lg" />)}
          </div>
        ) : games.length === 0 ? (
          <EmptyState message="No games scheduled — add games to your Supabase 'games' table" />
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
            {games.map((g: any) => (
              <Link
                key={g.id}
                to={`/${g.sport ?? 'mlb'}`}
                className="bg-card border border-border rounded-lg p-3 sm:p-4 hover:border-primary/30 transition-colors group"
              >
                <div className="flex items-center justify-between mb-2 gap-2">
                  <span className="text-[9px] sm:text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">{(g.sport ?? '').toUpperCase()}</span>
                  <span className="text-[9px] sm:text-xs text-muted-foreground whitespace-nowrap">{g.game_time ? new Date(g.game_time).toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' }) : '—'}</span>
                </div>
                <p className="font-semibold text-xs sm:text-sm">{g.away_team ?? '?'} @ {g.home_team ?? '?'}</p>
                <div className="flex items-center justify-between mt-3">
                  <span className="text-[9px] sm:text-xs text-primary tabular-nums">{g.props_tracked ?? 0} props tracked</span>
                  <ChevronRight className="h-3 sm:h-3.5 w-3 sm:w-3.5 text-muted-foreground group-hover:text-primary transition-colors shrink-0" />
                </div>
              </Link>
            ))}
          </div>
        )}
      </section>

      {/* ─── LINE DISCREPANCIES ─── */}
      <section className="bg-card border border-border rounded-lg overflow-hidden">
        <div className="flex items-center gap-2 p-3 sm:p-3.5 border-b border-border">
          <BarChart3 className="h-3.5 sm:h-4 w-3.5 sm:w-4 text-primary shrink-0" />
          <h2 className="text-xs sm:text-sm font-semibold">Sportsbook Line Discrepancies</h2>
        </div>
        {linesLoading ? <LoadingSkeleton rows={3} /> : lineDiscrepancies.length === 0 ? (
          <EmptyState message="No line discrepancies detected" />
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-[12px] sm:text-[13px]">
              <thead>
                <tr className="border-b border-border text-[9px] sm:text-[10px] text-muted-foreground uppercase tracking-wider whitespace-nowrap">
                  <th className="text-left p-2 sm:p-2.5 pl-3 sm:pl-4 font-medium">Player</th>
                  <th className="text-left p-2 sm:p-2.5 font-medium">Market</th>
                  <th className="text-center p-2 sm:p-2.5 font-medium border-l border-border/40">Best Over</th>
                  <th className="text-left p-2 sm:p-2.5 font-medium">Book</th>
                  <th className="text-center p-2 sm:p-2.5 font-medium border-l border-border/40">Best Under</th>
                  <th className="text-left p-2 sm:p-2.5 font-medium">Book</th>
                  <th className="text-center p-2 sm:p-2.5 font-medium border-l border-border/40">Consensus</th>
                  <th className="text-center p-2 sm:p-2.5 font-medium">Move</th>
                </tr>
              </thead>
              <tbody>
                {lineDiscrepancies.map((ld: any) => (
                  <tr key={ld.id} className="border-b border-border/40 hover:bg-muted/30 transition-colors whitespace-nowrap">
                    <td className="p-2 sm:p-2.5 pl-3 sm:pl-4 font-semibold">{ld.player_name ?? '—'}</td>
                    <td className="p-2 sm:p-2.5 text-muted-foreground">{ld.market ?? '—'}</td>
                    <td className="p-2 sm:p-2.5 text-center tabular-nums text-positive font-medium border-l border-border/40">{ld.best_over_line ?? '—'}</td>
                    <td className="p-2 sm:p-2.5 text-[10px] sm:text-xs text-primary font-medium">{ld.best_over_book ?? '—'}</td>
                    <td className="p-2 sm:p-2.5 text-center tabular-nums text-negative font-medium border-l border-border/40">{ld.best_under_line ?? '—'}</td>
                    <td className="p-2 sm:p-2.5 text-[10px] sm:text-xs text-primary font-medium">{ld.best_under_book ?? '—'}</td>
                    <td className="p-2 sm:p-2.5 text-center tabular-nums border-l border-border/40">{ld.consensus_line ?? '—'}</td>
                    <td className="p-2 sm:p-2.5 text-center">
                      {ld.movement === 'up' && <TrendingUp className="h-3 sm:h-3.5 w-3 sm:w-3.5 text-positive mx-auto" />}
                      {ld.movement === 'down' && <TrendingDown className="h-3 sm:h-3.5 w-3 sm:w-3.5 text-negative mx-auto" />}
                      {(!ld.movement || ld.movement === 'stable') && <Minus className="h-3 sm:h-3.5 w-3 sm:w-3.5 text-muted-foreground mx-auto" />}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
}
