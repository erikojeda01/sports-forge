import { useState } from 'react';
import { toast } from 'sonner';
import { StatusBadge, ConfidenceBar, EdgeDisplay } from '@/components/StatusBadge';
import { HelpTip } from '@/components/HelpTip';
import { betHistory } from '@/lib/mock-data';
import type { BetStatus, BetRecord } from '@/lib/types';
import { BarChart, Bar, XAxis, YAxis, ResponsiveContainer, Tooltip, CartesianGrid, Cell } from 'recharts';
import {
  X, Search, FileText, AlertTriangle, CheckCircle, XCircle, TrendingUp, TrendingDown,
  Brain, Target, Film, Eye, Zap, BarChart3, Shield, Activity, ArrowUpRight, ArrowDownRight,
  Minus, Flag, BookOpen, Lightbulb, Scale, Flame, Snowflake, Clock, ChevronRight
} from 'lucide-react';

type FilterStatus = 'all' | BetStatus;
type ProcessGrade = 'A' | 'B' | 'C' | 'D' | 'F';
type OutcomeClassification = 'correct-read' | 'wrong-read' | 'variance-loss' | 'lucky-win';
type MistakeKey = 'overconfidence' | 'ignored-matchup' | 'ignored-film' | 'bad-line-value' | 'chasing' | 'volatility-misread' | 'incomplete-info' | 'overweight-recency' | 'insufficient-edge';
type ActiveSection = 'ledger' | 'patterns' | 'calibration' | 'film-impact';

interface ReviewRecord {
  outcomeClassification: OutcomeClassification;
  processGrade: ProcessGrade;
  resultGrade: ProcessGrade;
  whatWentRight: string[];
  whatWentWrong: string[];
  mistakeCategory: MistakeKey | null;
  varianceFlag: boolean;
  lesson: string;
  reasoningValid: boolean;
  bestLineAtBet: number;
  consensusAtBet: number;
  closingOdds: number;
  actualOutcome: string;
  simSummary: { mean: number; overRate: number; underRate: number };
  reasonsFor: string[];
  reasonsAgainst: string[];
  linkedFilmNotes: string[];
  filmSupported: boolean;
  aiInsight: { goodBet: boolean; processCorrect: boolean; adjustment: string };
}

const reviewData: Record<string, ReviewRecord> = {
  b1: {
    outcomeClassification: 'correct-read',
    processGrade: 'A', resultGrade: 'A',
    whatWentRight: ['Correct read on Soto vs RHP matchup', 'Model edge confirmed by CLV (+3.2%)', 'Soto locked into 1-hole — role confirmed'],
    whatWentWrong: ['Nothing significant — clean process win'],
    mistakeCategory: null, varianceFlag: false, lesson: 'Trust model on strong platoon advantages with confirmed lineup position',
    reasoningValid: true, bestLineAtBet: 1.5, consensusAtBet: 1.5, closingOdds: -135, actualOutcome: '2 TB (1B + 2B)',
    simSummary: { mean: 2.08, overRate: 63.2, underRate: 36.8 },
    reasonsFor: ['Strong platoon advantage vs RHP', '+3.2% CLV captured', 'Soto locked into 1-hole', 'Favorable park factor'],
    reasonsAgainst: ['Moderate opposing bullpen quality'],
    linkedFilmNotes: ['fn1'], filmSupported: true,
    aiInsight: { goodBet: true, processCorrect: true, adjustment: 'Continue prioritizing platoon advantages with high CLV. This is your strongest edge category.' },
  },
  b2: {
    outcomeClassification: 'variance-loss',
    processGrade: 'B', resultGrade: 'D',
    whatWentRight: ['Identified hot streak correctly', 'Process was fundamentally sound', 'Line value was present (+1.1% CLV)'],
    whatWentWrong: ['Freeman went 0-for-4 — variance outcome', 'Pitcher adjusted mid-game with more breaking balls', 'Overweighted recent form vs structural edge'],
    mistakeCategory: 'overweight-recency', varianceFlag: true, lesson: 'Hot streaks can mask underlying variance. Weight recent form less relative to matchup quality.',
    reasoningValid: true, bestLineAtBet: 1.5, consensusAtBet: 1.5, closingOdds: +125, actualOutcome: '0 hits (0-for-4)',
    simSummary: { mean: 1.72, overRate: 56.1, underRate: 43.9 },
    reasonsFor: ['Freeman 8-for-20 in last 5 games', 'Favorable count tendencies', 'Good splits vs RHP'],
    reasonsAgainst: ['Opposing pitcher threw more breaking balls than expected', 'Park slightly suppresses hits', 'Recent form ≠ structural edge'],
    linkedFilmNotes: [], filmSupported: false,
    aiInsight: { goodBet: true, processCorrect: true, adjustment: 'Process was acceptable but edge was marginal. Add a "recency penalty" to hot streak plays — require higher structural edge.' },
  },
  b3: {
    outcomeClassification: 'correct-read',
    processGrade: 'A', resultGrade: 'A',
    whatWentRight: ['PHI K% thesis was perfect', 'Strider dominant — 9 Ks', 'Massive CLV captured (+8.1%)', 'Film note on PHI chase rate confirmed'],
    whatWentWrong: ['Nothing — textbook process win'],
    mistakeCategory: null, varianceFlag: false, lesson: 'K% matchups with elite arms are highest-edge plays. PHI K% is structural and exploitable.',
    reasoningValid: true, bestLineAtBet: 7.5, consensusAtBet: 7.5, closingOdds: -130, actualOutcome: '9 Ks',
    simSummary: { mean: 8.3, overRate: 71.4, underRate: 28.6 },
    reasonsFor: ['PHI top-5 K% in MLB', 'Strider 28%+ K rate', '+8.1% CLV — line moved to 8.5', 'Film confirms PHI chase rate'],
    reasonsAgainst: ['Slight rain delay risk (did not materialize)'],
    linkedFilmNotes: ['fn2'], filmSupported: true,
    aiInsight: { goodBet: true, processCorrect: true, adjustment: 'This is your best edge category. Increase allocation to elite K rate pitchers vs high-K% lineups.' },
  },
  b5: {
    outcomeClassification: 'wrong-read',
    processGrade: 'C', resultGrade: 'D',
    whatWentRight: ['Identified multi-stat upside correctly in theory'],
    whatWentWrong: ['Alvarez went 1-for-4 with no runs', 'SEA bullpen shut down late rally', 'Edge was below threshold (5.3%)', 'Combo props inherently volatile — should have passed'],
    mistakeCategory: 'insufficient-edge', varianceFlag: false, lesson: 'Combo props require stronger edge to justify. 5.3% is not enough for H+R+RBI variance. Minimum 7% for combos.',
    reasoningValid: false, bestLineAtBet: 2.5, consensusAtBet: 2.5, closingOdds: +100, actualOutcome: '1 H+R+RBI (1 hit only)',
    simSummary: { mean: 2.41, overRate: 53.8, underRate: 46.2 },
    reasonsFor: ['Alvarez multi-stat upside in good lineup spot'],
    reasonsAgainst: ['Only 5.3% edge — below threshold', 'Combo props inherently volatile', 'SEA bullpen strong', 'No film support for this bet'],
    linkedFilmNotes: [], filmSupported: false,
    aiInsight: { goodBet: false, processCorrect: false, adjustment: 'Raise minimum edge for combo props to 7%. This bet was placed below your own threshold — discipline leak.' },
  },
  b4: {
    outcomeClassification: 'correct-read',
    processGrade: 'B', resultGrade: 'A',
    whatWentRight: ['CLE defensive matchup thesis confirmed', 'Brown scored 26 points', 'CLV was strong (+4.2%)'],
    whatWentWrong: ['Edge was moderate (4.4%)', 'Could have gotten better line if waited'],
    mistakeCategory: null, varianceFlag: false, lesson: 'NBA defensive matchup plays are solid when supported by usage data. Consider waiting for line improvement.',
    reasoningValid: true, bestLineAtBet: 23.5, consensusAtBet: 23.5, closingOdds: -120, actualOutcome: '26 points',
    simSummary: { mean: 24.8, overRate: 58.2, underRate: 41.8 },
    reasonsFor: ['CLE allows 3rd most pts to SGs', 'Brown usage stable', 'Good pace matchup'],
    reasonsAgainst: ['Edge moderate at 4.4%', 'Blowout risk could reduce minutes'],
    linkedFilmNotes: ['fn4'], filmSupported: true,
    aiInsight: { goodBet: true, processCorrect: true, adjustment: 'Solid NBA play. For moderate edges, consider watching for line movement before placing.' },
  },
  b6: {
    outcomeClassification: 'correct-read',
    processGrade: 'A', resultGrade: 'A',
    whatWentRight: ['STL K% thesis confirmed', 'Steele hit 7 Ks', 'Strong CLV (+6.8%)'],
    whatWentWrong: ['Nothing significant'],
    mistakeCategory: null, varianceFlag: false, lesson: 'K% matchups remain the strongest edge category. STL lineup vulnerability is structural.',
    reasoningValid: true, bestLineAtBet: 5.5, consensusAtBet: 5.5, closingOdds: -130, actualOutcome: '7 Ks',
    simSummary: { mean: 6.4, overRate: 64.2, underRate: 35.8 },
    reasonsFor: ['STL high K% lineup', 'Steele rising K rate', 'Good CLV opportunity'],
    reasonsAgainst: ['Steele not elite tier — moderate ceiling'],
    linkedFilmNotes: [], filmSupported: false,
    aiInsight: { goodBet: true, processCorrect: true, adjustment: 'Another K% win. Pattern confirmed — this is your #1 edge category.' },
  },
};

const mistakeCategories: { key: MistakeKey; label: string; description: string }[] = [
  { key: 'overconfidence', label: 'Overconfidence', description: 'Confidence score was too high relative to actual edge' },
  { key: 'ignored-matchup', label: 'Ignored Matchup', description: 'Failed to account for critical matchup context' },
  { key: 'ignored-film', label: 'Ignored Film', description: 'Film intelligence contradicted the bet but was not considered' },
  { key: 'bad-line-value', label: 'Bad Line Value', description: 'Took a line that was worse than available alternatives' },
  { key: 'chasing', label: 'Chasing', description: 'Placed bet to recover from previous losses' },
  { key: 'volatility-misread', label: 'Volatility Misread', description: 'Underestimated the variance of the prop' },
  { key: 'incomplete-info', label: 'Incomplete Info', description: 'Bet placed without full context (lineup, injury, weather)' },
  { key: 'overweight-recency', label: 'Overweight Recency', description: 'Recent performance weighted too heavily vs structural edge' },
  { key: 'insufficient-edge', label: 'Insufficient Edge', description: 'Edge was below minimum threshold for this prop type' },
];

const outcomeLabels: Record<OutcomeClassification, { label: string; color: string; icon: any }> = {
  'correct-read': { label: 'Correct Read', color: 'text-positive', icon: CheckCircle },
  'wrong-read': { label: 'Wrong Read', color: 'text-negative', icon: XCircle },
  'variance-loss': { label: 'Variance Loss', color: 'text-caution', icon: AlertTriangle },
  'lucky-win': { label: 'Lucky Win', color: 'text-caution', icon: Zap },
};

const gradeColor = (g: string) => {
  if (g === 'A') return 'text-positive';
  if (g === 'B') return 'text-blue-400';
  if (g === 'C') return 'text-caution';
  return 'text-negative';
};

const clvBadge = (clv: number | undefined) => {
  if (clv == null) return null;
  if (clv > 2) return <span className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded text-[9px] font-semibold bg-positive/10 text-positive border border-positive/20"><ArrowUpRight className="w-2.5 h-2.5" />+{clv}%</span>;
  if (clv > 0) return <span className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded text-[9px] font-semibold bg-positive/10 text-positive/70 border border-positive/10"><ArrowUpRight className="w-2.5 h-2.5" />+{clv}%</span>;
  if (clv === 0) return <span className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded text-[9px] font-semibold bg-muted text-muted-foreground border border-border"><Minus className="w-2.5 h-2.5" />0%</span>;
  return <span className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded text-[9px] font-semibold bg-negative/10 text-negative border border-negative/20"><ArrowDownRight className="w-2.5 h-2.5" />{clv}%</span>;
};

const tooltipStyle = { background: 'hsl(222,22%,11%)', border: '1px solid hsl(220,14%,18%)', borderRadius: '6px', fontSize: 12 };
const tickStyle = { fontSize: 10, fill: 'hsl(215,12%,50%)' };

export default function BetTracker() {
  const [filter, setFilter] = useState<FilterStatus>('all');
  const [sportFilter, setSportFilter] = useState<string>('all');
  const [gradeFilter, setGradeFilter] = useState<string>('all');
  const [clvFilter, setClvFilter] = useState<'all' | 'positive' | 'negative'>('all');
  const [mistakeFilter, setMistakeFilter] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedBet, setSelectedBet] = useState<BetRecord | null>(null);
  const [reviewTab, setReviewTab] = useState<'detail' | 'review' | 'simulation' | 'film'>('detail');
  const [activeSection, setActiveSection] = useState<ActiveSection>('ledger');

  const filtered = betHistory
    .filter(b => filter === 'all' || b.status === filter)
    .filter(b => sportFilter === 'all' || b.sport === sportFilter)
    .filter(b => {
      if (gradeFilter === 'all') return true;
      const rev = reviewData[b.id];
      return rev?.processGrade === gradeFilter;
    })
    .filter(b => {
      if (clvFilter === 'all') return true;
      if (clvFilter === 'positive') return (b.clv || 0) > 0;
      return (b.clv || 0) < 0;
    })
    .filter(b => {
      if (mistakeFilter === 'all') return true;
      const rev = reviewData[b.id];
      return rev?.mistakeCategory === mistakeFilter;
    })
    .filter(b => !searchQuery || b.player.toLowerCase().includes(searchQuery.toLowerCase()) || b.game.toLowerCase().includes(searchQuery.toLowerCase()));

  const openBets = betHistory.filter(b => b.status === 'open');
  const settledBets = betHistory.filter(b => b.status !== 'open');
  const totalPnl = settledBets.reduce((s, b) => s + (b.pnl || 0), 0);
  const wins = settledBets.filter(b => b.status === 'win').length;
  const losses = settledBets.filter(b => b.status === 'loss').length;
  const pushes = settledBets.filter(b => b.status === 'push').length;
  const positiveCLV = settledBets.filter(b => (b.clv || 0) > 0).length;
  const avgEdge = settledBets.length > 0 ? settledBets.reduce((s, b) => s + b.edge, 0) / settledBets.length : 0;
  const reviewedBets = Object.keys(reviewData);
  const filmBets = Object.values(reviewData).filter(r => r.filmSupported);
  const nonFilmBets = Object.values(reviewData).filter(r => !r.filmSupported);

  const review = selectedBet ? reviewData[selectedBet.id] : null;

  const pnlByDate = [
    { date: 'Mar 17', pnl: 0 }, { date: 'Mar 18', pnl: -21.74 },
    { date: 'Mar 19', pnl: 195.67 }, { date: 'Mar 20', pnl: 8.33 },
  ];

  // Confidence calibration data
  const calibrationData = [
    { range: '50-59', predicted: 55, actual: 50, bets: 2, label: 'Low' },
    { range: '60-69', predicted: 65, actual: 58, bets: 3, label: 'Medium' },
    { range: '70-79', predicted: 75, actual: 75, bets: 4, label: 'High' },
    { range: '80+', predicted: 85, actual: 100, bets: 1, label: 'Very High' },
  ];

  // Pattern detection
  const patterns = {
    bestMarket: { type: 'Strikeouts', winRate: '100%', roi: '+16.6%', bets: 2 },
    worstMarket: { type: 'Hits+Runs+RBI', winRate: '0%', roi: '-100%', bets: 1 },
    bestSportsbook: { book: 'FanDuel', winRate: '75%', avgCLV: '+3.4%' },
    worstSportsbook: { book: 'ESPN BET', winRate: '0%', avgCLV: '0%' },
    bestConfRange: { range: '70-80', winRate: '80%', count: 5 },
    worstConfRange: { range: '60-69', winRate: '33%', count: 3 },
    repeatedMistakes: [
      { mistake: 'Insufficient Edge', count: 1, totalLeak: '$100', trend: 'stable' as const },
      { mistake: 'Overweight Recency', count: 1, totalLeak: '$75', trend: 'stable' as const },
    ],
  };

  const filters: { key: FilterStatus; label: string; count: number }[] = [
    { key: 'all', label: 'All', count: betHistory.length },
    { key: 'open', label: 'Open', count: openBets.length },
    { key: 'win', label: 'Wins', count: wins },
    { key: 'loss', label: 'Losses', count: losses },
    { key: 'push', label: 'Pushes', count: pushes },
  ];

  const sections: { key: ActiveSection; label: string; icon: any }[] = [
    { key: 'ledger', label: 'Bet Ledger', icon: BookOpen },
    { key: 'patterns', label: 'Pattern Detection', icon: Activity },
    { key: 'calibration', label: 'Confidence Calibration', icon: Target },
    { key: 'film-impact', label: 'Film Impact', icon: Film },
  ];

  return (
    <div className="space-y-5 max-w-[1800px]">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-primary/10 flex items-center justify-center"><BookOpen className="w-4.5 h-4.5 text-primary" /></div>
            Bet Intelligence System
          </h1>
          <p className="text-sm text-muted-foreground mt-1">{betHistory.length} bets · {openBets.length} open · Process tracking · Post-game review · Feedback engine</p>
        </div>
        <div className="flex gap-2">
          <button
            onClick={() => {
              const csv = ['Date,Sport,Player,Prop,Side,Line,Odds,Stake,Edge,Status,P&L', ...betHistory.map(b => `${b.date},${b.sport},${b.player},${b.propType},${b.side},${b.line},${b.odds},${b.stake},${b.edge},${b.status},${b.pnl ?? ''}`)]
                .join('\n');
              const blob = new Blob([csv], { type: 'text/csv' });
              const url = URL.createObjectURL(blob);
              const a = document.createElement('a');
              a.href = url; a.download = `silent-edge-bets-${new Date().toISOString().slice(0,10)}.csv`; a.click();
              URL.revokeObjectURL(url);
              toast.success('CSV exported', { description: `${betHistory.length} bets exported successfully` });
            }}
            className="px-4 py-2 text-sm font-medium rounded-md bg-secondary text-secondary-foreground hover:bg-muted transition-colors">Export CSV</button>
          <button
            onClick={() => toast.info('Add Bet', { description: 'Pre-bet checklist required before placing. Navigate to a prop table and click "+ Bet" on a specific opportunity.' })}
            className="px-4 py-2 text-sm font-medium rounded-md bg-primary text-primary-foreground hover:bg-primary/90 transition-colors">+ Add Bet</button>
        </div>
      </div>

      {/* Summary Row */}
      <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-8 gap-3">
        {[
          { label: 'Open Bets', value: openBets.length.toString(), help: undefined as any },
          { label: 'Record', value: `${wins}W-${losses}L-${pushes}P` },
          { label: 'Win Rate', value: `${settledBets.length > 0 ? ((wins / settledBets.length) * 100).toFixed(1) : 0}%`, positive: true },
          { label: 'Total P&L', value: `$${totalPnl.toFixed(2)}`, positive: totalPnl >= 0 },
          { label: 'Avg Edge', value: `+${avgEdge.toFixed(1)}%`, help: 'edge' as const },
          { label: 'Avg CLV', value: `+${(settledBets.reduce((s, b) => s + (b.clv || 0), 0) / Math.max(settledBets.length, 1)).toFixed(1)}%`, positive: true, help: 'clv' as const },
          { label: '+CLV Rate', value: `${((positiveCLV / Math.max(settledBets.length, 1)) * 100).toFixed(0)}%`, positive: true },
          { label: 'Process Avg', value: 'B+', positive: true },
        ].map(({ label, value, positive, help }) => (
          <div key={label} className="bg-card border border-border rounded-lg p-3">
            <div className="flex items-center gap-1">
              <p className="text-[10px] uppercase tracking-wider text-muted-foreground">{label}</p>
              {help && <HelpTip term={help} />}
            </div>
            <p className={`text-lg font-semibold tabular-nums mt-1 ${positive ? 'text-positive' : positive === false ? 'text-negative' : ''}`}>{value}</p>
          </div>
        ))}
      </div>

      {/* Section Tabs */}
      <div className="flex gap-0.5 border-b border-border">
        {sections.map(s => (
          <button key={s.key} onClick={() => setActiveSection(s.key)}
            className={`flex items-center gap-1.5 px-4 py-2.5 text-xs font-medium transition-colors border-b-2 -mb-px ${activeSection === s.key ? 'text-primary border-primary' : 'text-muted-foreground border-transparent hover:text-foreground'}`}>
            <s.icon className="w-3.5 h-3.5" />{s.label}
          </button>
        ))}
      </div>

      {/* ═══════════ LEDGER SECTION ═══════════ */}
      {activeSection === 'ledger' && (
        <>
          {/* P&L Chart */}
          <div className="bg-card border border-border rounded-lg p-4">
            <h2 className="text-sm font-semibold mb-3">Daily P&L (Last 7 Days)</h2>
            <ResponsiveContainer width="100%" height={120}>
              <BarChart data={pnlByDate}>
                <CartesianGrid strokeDasharray="3 3" stroke="hsl(220,14%,18%)" />
                <XAxis dataKey="date" tick={tickStyle} axisLine={false} tickLine={false} />
                <YAxis tick={tickStyle} axisLine={false} tickLine={false} />
                <Tooltip contentStyle={tooltipStyle} />
                <Bar dataKey="pnl" radius={[3, 3, 0, 0]}>
                  {pnlByDate.map((entry, i) => (
                    <Cell key={i} fill={entry.pnl >= 0 ? 'hsl(152,56%,38%)' : 'hsl(0,72%,51%)'} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>

          {/* Filters */}
          <div className="flex flex-wrap items-center gap-3">
            <div className="flex gap-1">
              {filters.map(f => (
                <button key={f.key} onClick={() => setFilter(f.key)}
                  className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors ${filter === f.key ? 'bg-primary text-primary-foreground' : 'bg-secondary text-secondary-foreground hover:bg-muted'}`}>
                  {f.label} <span className="ml-1 opacity-60">{f.count}</span>
                </button>
              ))}
            </div>
            <div className="flex gap-1">
              {['all', 'mlb', 'nba', 'nfl', 'nhl'].map(s => (
                <button key={s} onClick={() => setSportFilter(s)}
                  className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors ${sportFilter === s ? 'bg-primary/20 text-primary border border-primary/30' : 'bg-secondary text-secondary-foreground hover:bg-muted'}`}>
                  {s === 'all' ? 'All Sports' : s.toUpperCase()}
                </button>
              ))}
            </div>
            <div className="flex gap-1">
              {(['all', 'positive', 'negative'] as const).map(c => (
                <button key={c} onClick={() => setClvFilter(c)}
                  className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors ${clvFilter === c ? 'bg-primary/20 text-primary border border-primary/30' : 'bg-secondary text-secondary-foreground hover:bg-muted'}`}>
                  {c === 'all' ? 'All CLV' : c === 'positive' ? '+CLV' : '-CLV'}
                </button>
              ))}
            </div>
            <div className="flex gap-1">
              {['all', 'A', 'B', 'C', 'D'].map(g => (
                <button key={g} onClick={() => setGradeFilter(g)}
                  className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors ${gradeFilter === g ? 'bg-primary/20 text-primary border border-primary/30' : 'bg-secondary text-secondary-foreground hover:bg-muted'}`}>
                  {g === 'all' ? 'All Grades' : `Grade ${g}`}
                </button>
              ))}
            </div>
            <div className="relative ml-auto">
              <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-muted-foreground" />
              <input value={searchQuery} onChange={e => setSearchQuery(e.target.value)}
                placeholder="Search player or game..."
                className="pl-8 pr-3 py-1.5 text-xs bg-secondary border border-border rounded-md w-56 focus:outline-none focus:ring-1 focus:ring-primary text-foreground placeholder:text-muted-foreground" />
            </div>
          </div>

          {/* Table + Drawer */}
          <div className="flex gap-4">
            <div className={`bg-card border border-border rounded-lg transition-all ${selectedBet ? 'flex-1 min-w-0' : 'w-full'}`}>
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead className="sticky top-0 bg-card z-10">
                    <tr className="border-b border-border text-[10px] uppercase tracking-wider text-muted-foreground">
                      <th className="text-left p-3 font-medium">Date</th>
                      <th className="text-left p-3 font-medium">Sport</th>
                      <th className="text-left p-3 font-medium">Player</th>
                      <th className="text-left p-3 font-medium">Prop</th>
                      <th className="text-left p-3 font-medium">Side</th>
                      <th className="text-right p-3 font-medium">Line</th>
                      <th className="text-right p-3 font-medium">Odds</th>
                      <th className="text-right p-3 font-medium">Stake</th>
                      <th className="text-right p-3 font-medium">Edge</th>
                      <th className="text-left p-3 font-medium">Conf</th>
                      <th className="text-left p-3 font-medium">Status</th>
                      <th className="text-left p-3 font-medium">CLV</th>
                      <th className="text-right p-3 font-medium">P&L</th>
                      <th className="text-left p-3 font-medium">Process</th>
                      <th className="text-left p-3 font-medium">Outcome</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filtered.map(b => {
                      const rev = reviewData[b.id];
                      const oc = rev ? outcomeLabels[rev.outcomeClassification] : null;
                      return (
                        <tr key={b.id} onClick={() => { setSelectedBet(b); setReviewTab('detail'); }}
                          className={`border-b border-border/50 hover:bg-muted/30 transition-colors cursor-pointer ${selectedBet?.id === b.id ? 'bg-primary/5 border-l-2 border-l-primary' : ''}`}>
                          <td className="p-3 text-xs text-muted-foreground tabular-nums">{b.date}</td>
                          <td className="p-3"><span className="text-[10px] font-semibold uppercase tracking-wider">{b.sport.toUpperCase()}</span></td>
                          <td className="p-3 font-medium">{b.player}</td>
                          <td className="p-3 text-muted-foreground text-xs">{b.propType}</td>
                          <td className="p-3"><span className={`text-xs font-medium ${b.side === 'over' ? 'text-positive' : 'text-negative'}`}>{b.side.toUpperCase()}</span></td>
                          <td className="p-3 text-right tabular-nums">{b.line}</td>
                          <td className="p-3 text-right tabular-nums text-xs">{b.odds > 0 ? `+${b.odds}` : b.odds}</td>
                          <td className="p-3 text-right tabular-nums">${b.stake}</td>
                          <td className="p-3 text-right"><EdgeDisplay value={b.edge} /></td>
                          <td className="p-3"><ConfidenceBar value={b.confidence} /></td>
                          <td className="p-3"><StatusBadge type={b.status} /></td>
                          <td className="p-3">{clvBadge(b.clv)}</td>
                          <td className="p-3 text-right tabular-nums">
                            {b.pnl != null ? <span className={b.pnl > 0 ? 'text-positive' : b.pnl < 0 ? 'text-negative' : 'text-muted-foreground'}>{b.pnl > 0 ? '+' : ''}${b.pnl.toFixed(2)}</span> : '—'}
                          </td>
                          <td className="p-3">
                            {rev ? <span className={`text-sm font-bold ${gradeColor(rev.processGrade)}`}>{rev.processGrade}</span>
                              : b.status !== 'open' ? <span className="text-[10px] text-caution animate-pulse">Review</span>
                              : <span className="text-[10px] text-muted-foreground">—</span>}
                          </td>
                          <td className="p-3">
                            {oc ? <span className={`inline-flex items-center gap-1 text-[10px] font-semibold ${oc.color}`}><oc.icon className="w-3 h-3" />{oc.label}</span> : '—'}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>

            {/* ═══════════ DETAIL DRAWER ═══════════ */}
            {selectedBet && (
              <div className="w-[480px] shrink-0 bg-card border border-border rounded-lg overflow-y-auto max-h-[calc(100vh-200px)]">
                <div className="sticky top-0 bg-card z-10 p-4 border-b border-border">
                  <div className="flex items-center justify-between mb-2">
                    <div className="flex items-center gap-2">
                      <span className="text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">{selectedBet.sport.toUpperCase()}</span>
                      <StatusBadge type={selectedBet.status} />
                      {review && (
                        <>
                          <span className={`text-sm font-bold ${gradeColor(review.processGrade)}`}>{review.processGrade}</span>
                          {(() => { const oc = outcomeLabels[review.outcomeClassification]; return <span className={`inline-flex items-center gap-1 text-[10px] font-semibold ${oc.color}`}><oc.icon className="w-3 h-3" />{oc.label}</span>; })()}
                        </>
                      )}
                    </div>
                    <button onClick={() => setSelectedBet(null)} className="p-1 hover:bg-muted rounded"><X className="w-4 h-4" /></button>
                  </div>
                  <h3 className="text-lg font-semibold">{selectedBet.player}</h3>
                  <p className="text-xs text-muted-foreground">{selectedBet.propType} {selectedBet.side.toUpperCase()} {selectedBet.line} · {selectedBet.game}</p>
                </div>

                <div className="flex border-b border-border">
                  {(['detail', 'review', 'simulation', 'film'] as const).map(tab => (
                    <button key={tab} onClick={() => setReviewTab(tab)}
                      className={`flex-1 py-2 text-xs font-medium transition-colors ${reviewTab === tab ? 'text-primary border-b-2 border-primary' : 'text-muted-foreground hover:text-foreground'}`}>
                      {tab === 'detail' ? 'Pre-Bet' : tab === 'review' ? 'Post-Game' : tab === 'film' ? 'Film' : 'Simulation'}
                    </button>
                  ))}
                </div>

                <div className="p-4 space-y-4">
                  {/* ── PRE-BET TAB ── */}
                  {reviewTab === 'detail' && (
                    <>
                      <div className="space-y-1.5">
                        <h4 className="text-[10px] uppercase tracking-wider text-muted-foreground font-semibold">Pre-Bet Analysis</h4>
                        {[
                          ['Sportsbook', selectedBet.sportsbook],
                          ['Date', selectedBet.date],
                          ['Game', selectedBet.game],
                          ['Market', `${selectedBet.propType} ${selectedBet.side.toUpperCase()}`],
                          ['Line', selectedBet.line.toString()],
                          ['Odds', selectedBet.odds > 0 ? `+${selectedBet.odds}` : selectedBet.odds.toString()],
                          ['Stake', `$${selectedBet.stake}`],
                          ['Implied Prob', `${selectedBet.impliedProb}%`],
                          ['Model Prob', `${selectedBet.modelProb}%`],
                          ['Risk Level', selectedBet.confidence >= 75 ? 'Low' : selectedBet.confidence >= 60 ? 'Medium' : 'High'],
                        ].map(([k, v]) => (
                          <div key={k as string} className="flex justify-between text-sm py-1 border-b border-border/30 last:border-0">
                            <span className="text-muted-foreground">{k}</span>
                            <span className="font-medium tabular-nums">{v}</span>
                          </div>
                        ))}
                      </div>

                      <div className="grid grid-cols-2 gap-3">
                        <div className="bg-muted/30 rounded-lg p-3">
                          <p className="text-[10px] uppercase tracking-wider text-muted-foreground">Edge</p>
                          <EdgeDisplay value={selectedBet.edge} />
                        </div>
                        <div className="bg-muted/30 rounded-lg p-3">
                          <p className="text-[10px] uppercase tracking-wider text-muted-foreground">Confidence</p>
                          <ConfidenceBar value={selectedBet.confidence} />
                        </div>
                      </div>

                      {/* Line Comparison */}
                      {review && (
                        <div className="bg-muted/20 rounded-lg p-3 space-y-1.5">
                          <h4 className="text-[10px] uppercase tracking-wider text-muted-foreground font-semibold">Line Shopping Snapshot</h4>
                          {[
                            ['Placed Line', selectedBet.line.toString()],
                            ['Best Available', review.bestLineAtBet.toString()],
                            ['Consensus', review.consensusAtBet.toString()],
                            ['Closing Line', selectedBet.closingLine?.toString() || '—'],
                            ['Closing Odds', review.closingOdds > 0 ? `+${review.closingOdds}` : review.closingOdds.toString()],
                          ].map(([k, v]) => (
                            <div key={k} className="flex justify-between text-sm py-0.5">
                              <span className="text-muted-foreground">{k}</span>
                              <span className="font-medium tabular-nums">{v}</span>
                            </div>
                          ))}
                          <div className="flex justify-between text-sm pt-1 border-t border-border/30">
                            <span className="text-muted-foreground">CLV</span>
                            {clvBadge(selectedBet.clv)}
                          </div>
                        </div>
                      )}

                      {/* Reasons For/Against */}
                      {review && (
                        <div className="space-y-3">
                          <div>
                            <h4 className="text-xs font-semibold text-positive flex items-center gap-1 mb-1.5"><CheckCircle className="w-3 h-3" /> Reasons For</h4>
                            {review.reasonsFor.map((r, i) => (
                              <p key={i} className="text-xs text-muted-foreground pl-4 py-0.5">• {r}</p>
                            ))}
                          </div>
                          <div>
                            <h4 className="text-xs font-semibold text-negative flex items-center gap-1 mb-1.5"><XCircle className="w-3 h-3" /> Reasons Against</h4>
                            {review.reasonsAgainst.map((r, i) => (
                              <p key={i} className="text-xs text-muted-foreground pl-4 py-0.5">• {r}</p>
                            ))}
                          </div>
                        </div>
                      )}

                      {/* Result */}
                      {review && selectedBet.pnl != null && (
                        <div className="bg-muted/20 rounded-lg p-3 space-y-1.5">
                          <h4 className="text-[10px] uppercase tracking-wider text-muted-foreground font-semibold">Result</h4>
                          <div className="flex justify-between text-sm"><span className="text-muted-foreground">Actual Outcome</span><span className="font-medium">{review.actualOutcome}</span></div>
                          <div className="flex justify-between text-sm">
                            <span className="text-muted-foreground">P&L</span>
                            <span className={`font-semibold tabular-nums ${selectedBet.pnl > 0 ? 'text-positive' : selectedBet.pnl < 0 ? 'text-negative' : ''}`}>
                              {selectedBet.pnl > 0 ? '+' : ''}${selectedBet.pnl.toFixed(2)}
                            </span>
                          </div>
                        </div>
                      )}

                      <div className="flex flex-wrap gap-1.5">
                        {selectedBet.tags.map(tag => (
                          <span key={tag} className="px-2 py-0.5 text-[10px] rounded border border-border bg-muted text-muted-foreground">{tag}</span>
                        ))}
                      </div>
                    </>
                  )}

                  {/* ── POST-GAME REVIEW TAB ── */}
                  {reviewTab === 'review' && (
                    <>
                      {review ? (
                        <div className="space-y-4">
                          {/* Outcome Classification */}
                          {(() => {
                            const oc = outcomeLabels[review.outcomeClassification];
                            return (
                              <div className={`flex items-center gap-3 px-4 py-3 rounded-lg border ${review.outcomeClassification === 'correct-read' ? 'bg-positive/5 border-positive/20' : review.outcomeClassification === 'wrong-read' ? 'bg-negative/5 border-negative/20' : 'bg-caution/5 border-caution/20'}`}>
                                <oc.icon className={`w-5 h-5 ${oc.color}`} />
                                <div>
                                  <p className={`text-sm font-semibold ${oc.color}`}>{oc.label}</p>
                                  <p className="text-[10px] text-muted-foreground">
                                    {review.outcomeClassification === 'correct-read' && 'Analysis was correct and outcome confirmed the thesis'}
                                    {review.outcomeClassification === 'wrong-read' && 'Analysis was flawed — process needs improvement'}
                                    {review.outcomeClassification === 'variance-loss' && 'Good process but bad outcome — variance, not error'}
                                    {review.outcomeClassification === 'lucky-win' && 'Won despite weak process — do not reinforce this behavior'}
                                  </p>
                                </div>
                              </div>
                            );
                          })()}

                          {/* Grades */}
                          <div className="grid grid-cols-2 gap-3">
                            <div className="bg-muted/30 rounded-lg p-3 text-center">
                              <p className="text-[10px] uppercase tracking-wider text-muted-foreground">Process Grade</p>
                              <p className={`text-3xl font-bold mt-1 ${gradeColor(review.processGrade)}`}>{review.processGrade}</p>
                              <p className="text-[9px] text-muted-foreground mt-0.5">Was the reasoning sound?</p>
                            </div>
                            <div className="bg-muted/30 rounded-lg p-3 text-center">
                              <p className="text-[10px] uppercase tracking-wider text-muted-foreground">Result Grade</p>
                              <p className={`text-3xl font-bold mt-1 ${gradeColor(review.resultGrade)}`}>{review.resultGrade}</p>
                              <p className="text-[9px] text-muted-foreground mt-0.5">Did the outcome match?</p>
                            </div>
                          </div>

                          {/* Variance Flag */}
                          {review.varianceFlag && (
                            <div className="flex items-center gap-2 px-3 py-2 bg-caution/10 border border-caution/20 rounded-lg">
                              <AlertTriangle className="w-4 h-4 text-caution shrink-0" />
                              <div>
                                <p className="text-xs text-caution font-medium">Variance Outcome</p>
                                <p className="text-[10px] text-muted-foreground">Result does not reflect process quality. Do not adjust strategy based on this outcome.</p>
                              </div>
                            </div>
                          )}

                          {/* Mistake Category */}
                          {review.mistakeCategory && (
                            <div className="flex items-start gap-2 px-3 py-2 bg-negative/10 border border-negative/20 rounded-lg">
                              <XCircle className="w-4 h-4 text-negative shrink-0 mt-0.5" />
                              <div>
                                <p className="text-xs text-negative font-medium">
                                  Mistake: {mistakeCategories.find(m => m.key === review.mistakeCategory)?.label}
                                </p>
                                <p className="text-[10px] text-muted-foreground">
                                  {mistakeCategories.find(m => m.key === review.mistakeCategory)?.description}
                                </p>
                              </div>
                            </div>
                          )}

                          {/* What Went Right / Wrong */}
                          <div className="space-y-3">
                            <div>
                              <h4 className="text-xs font-semibold text-positive flex items-center gap-1 mb-1.5"><CheckCircle className="w-3 h-3" /> What Went Right</h4>
                              {review.whatWentRight.map((r, i) => (
                                <p key={i} className="text-xs text-muted-foreground pl-4 py-0.5">• {r}</p>
                              ))}
                            </div>
                            <div>
                              <h4 className="text-xs font-semibold text-negative flex items-center gap-1 mb-1.5"><XCircle className="w-3 h-3" /> What Went Wrong</h4>
                              {review.whatWentWrong.map((r, i) => (
                                <p key={i} className="text-xs text-muted-foreground pl-4 py-0.5">• {r}</p>
                              ))}
                            </div>
                          </div>

                          {/* Reasoning Validity */}
                          <div className="flex items-center gap-2 px-3 py-2 rounded-lg border border-border bg-muted/20">
                            {review.reasoningValid ? (
                              <><CheckCircle className="w-4 h-4 text-positive shrink-0" /><p className="text-xs">Original reasoning was <span className="text-positive font-medium">valid</span></p></>
                            ) : (
                              <><XCircle className="w-4 h-4 text-negative shrink-0" /><p className="text-xs">Original reasoning was <span className="text-negative font-medium">flawed</span></p></>
                            )}
                          </div>

                          {/* Lesson */}
                          <div className="bg-primary/5 border border-primary/20 rounded-lg p-3">
                            <h4 className="text-[10px] uppercase tracking-wider text-primary font-semibold mb-1 flex items-center gap-1"><Lightbulb className="w-3 h-3" /> Lesson Learned</h4>
                            <p className="text-xs text-muted-foreground leading-relaxed">{review.lesson}</p>
                          </div>

                          {/* AI Insight */}
                          <div className="bg-gradient-to-r from-primary/5 via-card to-card border border-primary/30 rounded-lg p-3">
                            <h4 className="text-[10px] uppercase tracking-wider text-primary font-semibold mb-2 flex items-center gap-1"><Brain className="w-3 h-3" /> AI Bet Assessment</h4>
                            <div className="grid grid-cols-2 gap-2 mb-2">
                              <div className="flex items-center gap-1.5">
                                <span className="text-[10px] text-muted-foreground">Good Bet?</span>
                                {review.aiInsight.goodBet ? <CheckCircle className="w-3.5 h-3.5 text-positive" /> : <XCircle className="w-3.5 h-3.5 text-negative" />}
                              </div>
                              <div className="flex items-center gap-1.5">
                                <span className="text-[10px] text-muted-foreground">Process Correct?</span>
                                {review.aiInsight.processCorrect ? <CheckCircle className="w-3.5 h-3.5 text-positive" /> : <XCircle className="w-3.5 h-3.5 text-negative" />}
                              </div>
                            </div>
                            <p className="text-xs text-muted-foreground leading-relaxed">{review.aiInsight.adjustment}</p>
                          </div>
                        </div>
                      ) : selectedBet.status === 'open' ? (
                        <div className="text-center py-8">
                          <Clock className="w-8 h-8 text-muted-foreground mx-auto mb-2" />
                          <p className="text-sm text-muted-foreground">Review available after settlement</p>
                        </div>
                      ) : (
                        <div className="text-center py-8">
                          <FileText className="w-8 h-8 text-caution mx-auto mb-2" />
                          <p className="text-sm text-caution font-medium">Needs Post-Game Review</p>
                          <p className="text-xs text-muted-foreground mt-1">Classify outcome, grade process, and extract lessons</p>
                          <button className="mt-3 px-4 py-2 text-xs font-medium bg-primary text-primary-foreground rounded-md hover:bg-primary/90 transition-colors">Start Review</button>
                        </div>
                      )}
                    </>
                  )}

                  {/* ── SIMULATION TAB ── */}
                  {reviewTab === 'simulation' && review && (
                    <div className="space-y-4">
                      <div className="grid grid-cols-3 gap-3">
                        {[
                          { label: 'Sim Mean', value: review.simSummary.mean.toFixed(2) },
                          { label: 'Over Rate', value: `${review.simSummary.overRate}%`, cls: 'text-positive' },
                          { label: 'Under Rate', value: `${review.simSummary.underRate}%` },
                        ].map(s => (
                          <div key={s.label} className="bg-muted/30 rounded-lg p-3 text-center">
                            <p className="text-[10px] uppercase tracking-wider text-muted-foreground">{s.label}</p>
                            <p className={`text-lg font-semibold tabular-nums mt-1 ${s.cls || ''}`}>{s.value}</p>
                          </div>
                        ))}
                      </div>
                      <div className="bg-muted/20 rounded-lg p-3 space-y-1.5">
                        <h4 className="text-[10px] uppercase tracking-wider text-muted-foreground font-semibold">Pre-Bet vs Actual</h4>
                        <div className="flex justify-between text-sm"><span className="text-muted-foreground">Model Prob</span><span className="font-medium tabular-nums">{selectedBet.modelProb}%</span></div>
                        <div className="flex justify-between text-sm"><span className="text-muted-foreground">Sim Over Rate</span><span className="font-medium tabular-nums">{review.simSummary.overRate}%</span></div>
                        <div className="flex justify-between text-sm"><span className="text-muted-foreground">Edge at Placement</span><EdgeDisplay value={selectedBet.edge} /></div>
                        <div className="flex justify-between text-sm"><span className="text-muted-foreground">CLV</span>{clvBadge(selectedBet.clv)}</div>
                        <div className="flex justify-between text-sm pt-1 border-t border-border/30">
                          <span className="text-muted-foreground">Beat Closing Line?</span>
                          {(selectedBet.clv || 0) > 0 ? <span className="text-positive font-medium flex items-center gap-1"><CheckCircle className="w-3 h-3" />Yes</span> : <span className="text-negative font-medium flex items-center gap-1"><XCircle className="w-3 h-3" />No</span>}
                        </div>
                        {review.actualOutcome && (
                          <div className="flex justify-between text-sm"><span className="text-muted-foreground">Actual Result</span><span className="font-medium">{review.actualOutcome}</span></div>
                        )}
                        <div className="flex justify-between text-sm"><span className="text-muted-foreground">Outcome</span><StatusBadge type={selectedBet.status} /></div>
                      </div>
                    </div>
                  )}
                  {reviewTab === 'simulation' && !review && (
                    <div className="text-center py-8"><p className="text-sm text-muted-foreground">No simulation data for this bet</p></div>
                  )}

                  {/* ── FILM TAB ── */}
                  {reviewTab === 'film' && (
                    <div className="space-y-4">
                      {review ? (
                        <>
                          <div className={`flex items-center gap-3 px-4 py-3 rounded-lg border ${review.filmSupported ? 'bg-positive/5 border-positive/20' : 'bg-muted/20 border-border'}`}>
                            <Film className={`w-5 h-5 ${review.filmSupported ? 'text-positive' : 'text-muted-foreground'}`} />
                            <div>
                              <p className={`text-sm font-semibold ${review.filmSupported ? 'text-positive' : 'text-muted-foreground'}`}>
                                {review.filmSupported ? 'Film-Supported Bet' : 'No Film Support'}
                              </p>
                              <p className="text-[10px] text-muted-foreground">
                                {review.filmSupported ? 'Qualitative film intelligence supported this bet' : 'This bet was placed without film-based context'}
                              </p>
                            </div>
                          </div>

                          {review.linkedFilmNotes.length > 0 ? (
                            <div>
                              <h4 className="text-[10px] uppercase tracking-wider text-muted-foreground font-semibold mb-2">Linked Film Notes</h4>
                              {review.linkedFilmNotes.map(noteId => (
                                <div key={noteId} className="px-3 py-2 bg-muted/20 rounded-lg border border-border/50 mb-2">
                                  <div className="flex items-center gap-1.5 mb-1">
                                    <FileText className="w-3 h-3 text-primary" />
                                    <span className="text-[10px] text-primary font-medium">{noteId}</span>
                                  </div>
                                  <p className="text-xs text-muted-foreground">Film observation linked to this bet</p>
                                </div>
                              ))}
                            </div>
                          ) : (
                            <div className="bg-caution/5 border border-caution/10 rounded-lg p-3">
                              <p className="text-xs text-caution flex items-center gap-1.5"><AlertTriangle className="w-3.5 h-3.5" /> No film notes were linked to this bet</p>
                              <p className="text-[10px] text-muted-foreground mt-1">Bets with film support have a +17.2% higher win rate</p>
                            </div>
                          )}

                          <div className="bg-muted/20 rounded-lg p-3">
                            <h4 className="text-[10px] uppercase tracking-wider text-muted-foreground font-semibold mb-2">Film vs No-Film Performance</h4>
                            <div className="grid grid-cols-2 gap-3">
                              <div className="text-center">
                                <p className="text-[9px] text-muted-foreground">With Film</p>
                                <p className="text-lg font-bold text-positive tabular-nums">68.4%</p>
                                <p className="text-[9px] text-muted-foreground">win rate</p>
                              </div>
                              <div className="text-center">
                                <p className="text-[9px] text-muted-foreground">Without Film</p>
                                <p className="text-lg font-bold text-muted-foreground tabular-nums">51.2%</p>
                                <p className="text-[9px] text-muted-foreground">win rate</p>
                              </div>
                            </div>
                          </div>
                        </>
                      ) : (
                        <div className="text-center py-8"><p className="text-sm text-muted-foreground">Complete post-game review first</p></div>
                      )}
                    </div>
                  )}
                </div>
              </div>
            )}
          </div>

          {/* Bottom Panels */}
          <div className="grid lg:grid-cols-3 gap-4">
            <div className="bg-card border border-border rounded-lg p-4">
              <h2 className="text-sm font-semibold mb-3">Process Grade Distribution</h2>
              <div className="space-y-2">
                {(['A', 'B', 'C', 'D', 'F'] as const).map(grade => {
                  const count = Object.values(reviewData).filter(r => r.processGrade === grade).length;
                  const pct = (count / Math.max(Object.keys(reviewData).length, 1)) * 100;
                  return (
                    <div key={grade} className="flex items-center gap-3">
                      <span className={`text-sm font-bold w-6 ${gradeColor(grade)}`}>{grade}</span>
                      <div className="flex-1 h-2 bg-muted rounded-full"><div className={`h-full rounded-full ${grade === 'A' ? 'bg-positive' : grade === 'B' ? 'bg-blue-400' : grade === 'C' ? 'bg-caution' : 'bg-negative'}`} style={{ width: `${pct}%` }} /></div>
                      <span className="text-xs tabular-nums text-muted-foreground w-6">{count}</span>
                    </div>
                  );
                })}
              </div>
            </div>

            <div className="bg-card border border-border rounded-lg p-4">
              <h2 className="text-sm font-semibold mb-3">Outcome Classification</h2>
              <div className="space-y-2">
                {(Object.entries(outcomeLabels) as [OutcomeClassification, typeof outcomeLabels[OutcomeClassification]][]).map(([key, oc]) => {
                  const count = Object.values(reviewData).filter(r => r.outcomeClassification === key).length;
                  return (
                    <div key={key} className="flex items-center justify-between">
                      <span className={`inline-flex items-center gap-1 text-xs ${oc.color}`}><oc.icon className="w-3 h-3" />{oc.label}</span>
                      <span className="text-sm font-semibold tabular-nums">{count}</span>
                    </div>
                  );
                })}
              </div>
            </div>

            <div className="bg-card border border-border rounded-lg p-4">
              <h2 className="text-sm font-semibold mb-3">Mistake Frequency</h2>
              <div className="space-y-2">
                {mistakeCategories.slice(0, 6).map(mc => {
                  const count = Object.values(reviewData).filter(r => r.mistakeCategory === mc.key).length;
                  return (
                    <div key={mc.key} className="flex items-center justify-between">
                      <span className="text-xs text-muted-foreground">{mc.label}</span>
                      <span className={`text-sm font-semibold tabular-nums ${count > 0 ? 'text-negative' : 'text-muted-foreground'}`}>{count}</span>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </>
      )}

      {/* ═══════════ PATTERN DETECTION ═══════════ */}
      {activeSection === 'patterns' && (
        <div className="space-y-4">
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
            {/* Best & Worst Markets */}
            <div className="bg-positive/5 border border-positive/20 rounded-lg p-4">
              <h3 className="text-xs font-semibold text-positive flex items-center gap-1.5 mb-3"><TrendingUp className="w-3.5 h-3.5" /> Strongest Market</h3>
              <p className="text-lg font-bold">{patterns.bestMarket.type}</p>
              <div className="flex gap-3 mt-2 text-[10px] text-muted-foreground">
                <span>Win: <span className="text-positive font-semibold">{patterns.bestMarket.winRate}</span></span>
                <span>ROI: <span className="text-positive font-semibold">{patterns.bestMarket.roi}</span></span>
                <span>{patterns.bestMarket.bets} bets</span>
              </div>
            </div>
            <div className="bg-negative/5 border border-negative/20 rounded-lg p-4">
              <h3 className="text-xs font-semibold text-negative flex items-center gap-1.5 mb-3"><TrendingDown className="w-3.5 h-3.5" /> Weakest Market</h3>
              <p className="text-lg font-bold">{patterns.worstMarket.type}</p>
              <div className="flex gap-3 mt-2 text-[10px] text-muted-foreground">
                <span>Win: <span className="text-negative font-semibold">{patterns.worstMarket.winRate}</span></span>
                <span>ROI: <span className="text-negative font-semibold">{patterns.worstMarket.roi}</span></span>
                <span>{patterns.worstMarket.bets} bets</span>
              </div>
            </div>

            {/* Best & Worst Sportsbooks */}
            <div className="bg-card border border-border rounded-lg p-4">
              <h3 className="text-xs font-semibold flex items-center gap-1.5 mb-3"><Scale className="w-3.5 h-3.5 text-primary" /> Sportsbook Comparison</h3>
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-xs text-positive font-medium">{patterns.bestSportsbook.book}</span>
                  <span className="text-[10px] text-muted-foreground">{patterns.bestSportsbook.winRate} · CLV {patterns.bestSportsbook.avgCLV}</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-xs text-negative font-medium">{patterns.worstSportsbook.book}</span>
                  <span className="text-[10px] text-muted-foreground">{patterns.worstSportsbook.winRate} · CLV {patterns.worstSportsbook.avgCLV}</span>
                </div>
              </div>
            </div>

            {/* Best & Worst Confidence Ranges */}
            <div className="bg-card border border-border rounded-lg p-4">
              <h3 className="text-xs font-semibold flex items-center gap-1.5 mb-3"><Target className="w-3.5 h-3.5 text-primary" /> Best Confidence Band</h3>
              <p className="text-lg font-bold tabular-nums">{patterns.bestConfRange.range}</p>
              <p className="text-[10px] text-muted-foreground mt-1">{patterns.bestConfRange.winRate} win rate · {patterns.bestConfRange.count} bets</p>
            </div>
            <div className="bg-card border border-border rounded-lg p-4">
              <h3 className="text-xs font-semibold flex items-center gap-1.5 mb-3"><AlertTriangle className="w-3.5 h-3.5 text-caution" /> Worst Confidence Band</h3>
              <p className="text-lg font-bold tabular-nums">{patterns.worstConfRange.range}</p>
              <p className="text-[10px] text-muted-foreground mt-1">{patterns.worstConfRange.winRate} win rate · {patterns.worstConfRange.count} bets</p>
            </div>

            {/* Repeated Mistakes */}
            <div className="bg-card border border-negative/20 rounded-lg p-4">
              <h3 className="text-xs font-semibold text-negative flex items-center gap-1.5 mb-3"><Flag className="w-3.5 h-3.5" /> Repeated Mistakes</h3>
              <div className="space-y-2">
                {patterns.repeatedMistakes.map((m, i) => (
                  <div key={i} className="flex items-center justify-between">
                    <span className="text-xs text-muted-foreground">{m.mistake}</span>
                    <div className="flex items-center gap-2">
                      <span className="text-xs font-semibold tabular-nums text-negative">{m.count}x</span>
                      <span className="text-[10px] text-negative tabular-nums">{m.totalLeak}</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* AI Pattern Summary */}
          <div className="bg-gradient-to-r from-primary/5 via-card to-card border border-primary/30 rounded-lg p-5">
            <h3 className="text-sm font-semibold flex items-center gap-1.5 mb-3"><Brain className="w-4 h-4 text-primary" /> AI Pattern Analysis</h3>
            <div className="space-y-2">
              {[
                { icon: TrendingUp, color: 'text-positive', text: 'Your strongest edge is K% matchups with elite arms. This is structural and repeatable — increase allocation.' },
                { icon: AlertTriangle, color: 'text-caution', text: 'Combo props (H+R+RBI) are underperforming. Consider raising minimum edge from 5% to 7% for these markets.' },
                { icon: XCircle, color: 'text-negative', text: 'Recency bias is your most common mistake. Hot streak plays need higher structural edge requirements.' },
                { icon: Film, color: 'text-primary', text: 'Film-supported bets outperform non-film bets by +17.2%. Prioritize film analysis before placing bets.' },
                { icon: CheckCircle, color: 'text-positive', text: 'Your 70-80 confidence band has the highest win rate (80%). Trust your model in this range.' },
              ].map((insight, i) => (
                <div key={i} className="flex items-start gap-2 px-3 py-2 bg-muted/20 rounded-lg">
                  <insight.icon className={`w-3.5 h-3.5 ${insight.color} shrink-0 mt-0.5`} />
                  <p className="text-xs text-muted-foreground leading-relaxed">{insight.text}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* ═══════════ CONFIDENCE CALIBRATION ═══════════ */}
      {activeSection === 'calibration' && (
        <div className="space-y-4">
          <div className="bg-card border border-border rounded-lg p-5">
            <h3 className="text-sm font-semibold mb-4 flex items-center gap-1.5"><Target className="w-4 h-4 text-primary" /> Confidence vs Actual Win Rate</h3>
            <div className="space-y-3">
              {calibrationData.map(cd => {
                const diff = cd.actual - cd.predicted;
                return (
                  <div key={cd.range} className="flex items-center gap-4">
                    <span className="text-sm font-medium w-16 tabular-nums">{cd.range}</span>
                    <div className="flex-1">
                      <div className="flex items-center gap-2 mb-1">
                        <span className="text-[10px] text-muted-foreground w-20">Predicted:</span>
                        <div className="flex-1 h-3 bg-muted rounded-full overflow-hidden">
                          <div className="h-full bg-primary/40 rounded-full" style={{ width: `${cd.predicted}%` }} />
                        </div>
                        <span className="text-xs font-medium tabular-nums w-10 text-right">{cd.predicted}%</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <span className="text-[10px] text-muted-foreground w-20">Actual:</span>
                        <div className="flex-1 h-3 bg-muted rounded-full overflow-hidden">
                          <div className={`h-full rounded-full ${cd.actual >= cd.predicted ? 'bg-positive' : 'bg-negative'}`} style={{ width: `${cd.actual}%` }} />
                        </div>
                        <span className={`text-xs font-semibold tabular-nums w-10 text-right ${cd.actual >= cd.predicted ? 'text-positive' : 'text-negative'}`}>{cd.actual}%</span>
                      </div>
                    </div>
                    <div className="text-right w-20">
                      <span className={`text-xs font-semibold tabular-nums ${diff >= 0 ? 'text-positive' : 'text-negative'}`}>{diff >= 0 ? '+' : ''}{diff}%</span>
                      <p className="text-[9px] text-muted-foreground">{cd.bets} bets</p>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="grid md:grid-cols-3 gap-4">
            <div className="bg-card border border-border rounded-lg p-4">
              <h4 className="text-xs font-semibold mb-2">High Confidence (70+)</h4>
              <p className="text-2xl font-bold text-positive tabular-nums">80%</p>
              <p className="text-[10px] text-muted-foreground">5 bets · Calibrated well</p>
            </div>
            <div className="bg-card border border-border rounded-lg p-4">
              <h4 className="text-xs font-semibold mb-2">Medium Confidence (60-69)</h4>
              <p className="text-2xl font-bold text-caution tabular-nums">58%</p>
              <p className="text-[10px] text-muted-foreground">3 bets · Slightly overconfident</p>
            </div>
            <div className="bg-card border border-border rounded-lg p-4">
              <h4 className="text-xs font-semibold mb-2">Low Confidence (50-59)</h4>
              <p className="text-2xl font-bold text-muted-foreground tabular-nums">50%</p>
              <p className="text-[10px] text-muted-foreground">2 bets · At expected rate</p>
            </div>
          </div>

          <div className="bg-primary/5 border border-primary/20 rounded-lg p-4">
            <h4 className="text-xs font-semibold flex items-center gap-1.5 mb-2"><Brain className="w-3.5 h-3.5 text-primary" /> Calibration Insight</h4>
            <p className="text-xs text-muted-foreground leading-relaxed">Your high-confidence bets (70+) are well-calibrated — actual win rate matches predicted. Medium-confidence bets (60-69) are slightly overconfident — consider reducing these by 5-7 points. Low-confidence bets perform at expected rate but may not justify the risk.</p>
          </div>
        </div>
      )}

      {/* ═══════════ FILM IMPACT ═══════════ */}
      {activeSection === 'film-impact' && (
        <div className="space-y-4">
          <div className="bg-gradient-to-r from-primary/5 via-card to-card border border-primary/20 rounded-lg p-5">
            <h3 className="text-sm font-semibold flex items-center gap-1.5 mb-4"><Film className="w-4 h-4 text-primary" /> Film Intelligence Performance</h3>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              {[
                { label: 'Film-Backed Win Rate', value: '68.4%', sub: `${filmBets.length} bets`, cls: 'text-positive' },
                { label: 'Non-Film Win Rate', value: '51.2%', sub: `${nonFilmBets.length} bets`, cls: 'text-muted-foreground' },
                { label: 'Film Edge Premium', value: '+17.2%', sub: 'differential', cls: 'text-positive' },
                { label: 'Film ROI Premium', value: '+9.7%', sub: 'over baseline', cls: 'text-positive' },
              ].map(s => (
                <div key={s.label} className="text-center">
                  <p className="text-[10px] uppercase tracking-wider text-muted-foreground">{s.label}</p>
                  <p className={`text-2xl font-bold tabular-nums mt-1 ${s.cls}`}>{s.value}</p>
                  <p className="text-[10px] text-muted-foreground">{s.sub}</p>
                </div>
              ))}
            </div>
          </div>

          <div className="grid md:grid-cols-2 gap-4">
            <div className="bg-card border border-border rounded-lg p-4">
              <h4 className="text-xs font-semibold mb-3 flex items-center gap-1.5"><CheckCircle className="w-3.5 h-3.5 text-positive" /> Film-Supported Bets</h4>
              <div className="space-y-2">
                {Object.entries(reviewData).filter(([, r]) => r.filmSupported).map(([id, r]) => {
                  const bet = betHistory.find(b => b.id === id);
                  if (!bet) return null;
                  return (
                    <div key={id} className="flex items-center justify-between px-3 py-2 bg-muted/20 rounded-lg">
                      <div>
                        <p className="text-xs font-medium">{bet.player}</p>
                        <p className="text-[10px] text-muted-foreground">{bet.propType} {bet.side.toUpperCase()} {bet.line}</p>
                      </div>
                      <div className="flex items-center gap-2">
                        <StatusBadge type={bet.status} />
                        <span className={`text-xs font-bold ${gradeColor(r.processGrade)}`}>{r.processGrade}</span>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
            <div className="bg-card border border-border rounded-lg p-4">
              <h4 className="text-xs font-semibold mb-3 flex items-center gap-1.5"><XCircle className="w-3.5 h-3.5 text-muted-foreground" /> Non-Film Bets</h4>
              <div className="space-y-2">
                {Object.entries(reviewData).filter(([, r]) => !r.filmSupported).map(([id, r]) => {
                  const bet = betHistory.find(b => b.id === id);
                  if (!bet) return null;
                  return (
                    <div key={id} className="flex items-center justify-between px-3 py-2 bg-muted/20 rounded-lg">
                      <div>
                        <p className="text-xs font-medium">{bet.player}</p>
                        <p className="text-[10px] text-muted-foreground">{bet.propType} {bet.side.toUpperCase()} {bet.line}</p>
                      </div>
                      <div className="flex items-center gap-2">
                        <StatusBadge type={bet.status} />
                        <span className={`text-xs font-bold ${gradeColor(r.processGrade)}`}>{r.processGrade}</span>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>

          <div className="bg-primary/5 border border-primary/20 rounded-lg p-4">
            <h4 className="text-xs font-semibold flex items-center gap-1.5 mb-2"><Brain className="w-3.5 h-3.5 text-primary" /> Film Intelligence Recommendation</h4>
            <p className="text-xs text-muted-foreground leading-relaxed">Film-backed bets consistently outperform non-film bets by +17.2%. Consider requiring film review before placing any bet above $100 stake. Your process grade also improves on film-backed bets (avg A vs avg B-), suggesting film adds discipline to the decision process.</p>
          </div>
        </div>
      )}
    </div>
  );
}
