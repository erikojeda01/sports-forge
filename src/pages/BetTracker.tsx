import { useState } from 'react';
import { StatusBadge, ConfidenceBar, EdgeDisplay } from '@/components/StatusBadge';
import { betHistory } from '@/lib/mock-data';
import type { BetStatus, BetRecord } from '@/lib/types';
import { BarChart, Bar, XAxis, YAxis, ResponsiveContainer, Tooltip, CartesianGrid } from 'recharts';
import { X, ChevronDown, ChevronUp, Search, Filter, FileText, AlertTriangle, CheckCircle, XCircle, TrendingUp, TrendingDown } from 'lucide-react';

type FilterStatus = 'all' | BetStatus;
type ProcessGrade = 'A' | 'B' | 'C' | 'D' | 'F';

const reviewData: Record<string, {
  whatWentRight: string; whatWentWrong: string; processGrade: ProcessGrade; resultGrade: ProcessGrade;
  varianceTag: boolean; lesson: string; mistakeCategory: string | null; reasoningValid: boolean;
  bestLineAtBet: number; consensusAtBet: number;
  simSummary: { mean: number; overRate: number; underRate: number };
  reasonsFor: string[]; reasonsAgainst: string[]; linkedNotes: string[];
}> = {
  b1: {
    whatWentRight: 'Correct read on Soto vs RHP matchup. Model edge confirmed by CLV.',
    whatWentWrong: 'Nothing significant — clean process win.',
    processGrade: 'A', resultGrade: 'A', varianceTag: false, lesson: 'Trust model on strong platoon advantages',
    mistakeCategory: null, reasoningValid: true, bestLineAtBet: 1.5, consensusAtBet: 1.5,
    simSummary: { mean: 2.08, overRate: 63.2, underRate: 36.8 },
    reasonsFor: ['Strong platoon advantage vs RHP', '+3.2% CLV captured', 'Soto locked into 1-hole'],
    reasonsAgainst: ['Moderate opposing bullpen quality'],
    linkedNotes: ['fn1'],
  },
  b2: {
    whatWentRight: 'Identified hot streak correctly. Process was sound.',
    whatWentWrong: 'Freeman went 0-for-4 — variance. Pitcher adjusted mid-game.',
    processGrade: 'B', resultGrade: 'D', varianceTag: true, lesson: 'Hot streaks can mask underlying variance. Weight recent form less.',
    mistakeCategory: 'overweight-recency', reasoningValid: true, bestLineAtBet: 1.5, consensusAtBet: 1.5,
    simSummary: { mean: 1.72, overRate: 56.1, underRate: 43.9 },
    reasonsFor: ['Freeman 8-for-20 in last 5', 'Favorable count tendencies'],
    reasonsAgainst: ['Opposing pitcher threw more breaking balls', 'Park suppresses hits slightly'],
    linkedNotes: [],
  },
  b3: {
    whatWentRight: 'PHI K% thesis was perfect. Strider dominant. Massive CLV captured.',
    whatWentWrong: 'Nothing — textbook process win.',
    processGrade: 'A', resultGrade: 'A', varianceTag: false, lesson: 'K% matchups with elite arms are highest-edge plays',
    mistakeCategory: null, reasoningValid: true, bestLineAtBet: 7.5, consensusAtBet: 7.5,
    simSummary: { mean: 8.3, overRate: 71.4, underRate: 28.6 },
    reasonsFor: ['PHI top-5 K% in MLB', 'Strider 28%+ K rate', '+8.1% CLV — line moved to 8.5'],
    reasonsAgainst: ['Slight rain delay risk'],
    linkedNotes: ['fn2'],
  },
  b5: {
    whatWentRight: 'Identified multi-stat upside correctly.',
    whatWentWrong: 'Alvarez went 1-for-4 with no runs. SEA bullpen shut down late rally.',
    processGrade: 'C', resultGrade: 'D', varianceTag: false, lesson: 'Combo props have higher variance. Require stronger edge to justify.',
    mistakeCategory: 'insufficient-edge', reasoningValid: false, bestLineAtBet: 2.5, consensusAtBet: 2.5,
    simSummary: { mean: 2.41, overRate: 53.8, underRate: 46.2 },
    reasonsFor: ['Alvarez multi-stat upside in good lineup spot'],
    reasonsAgainst: ['Only 5.3% edge — below threshold', 'Combo props inherently volatile', 'SEA bullpen strong'],
    linkedNotes: [],
  },
};

const mistakeCategories = [
  { key: 'overweight-recency', label: 'Overweight Recency', color: 'text-caution' },
  { key: 'insufficient-edge', label: 'Insufficient Edge', color: 'text-negative' },
  { key: 'ignored-context', label: 'Ignored Context', color: 'text-negative' },
  { key: 'bad-timing', label: 'Bad Timing', color: 'text-caution' },
  { key: 'chased-loss', label: 'Chased Loss', color: 'text-negative' },
];

const gradeColor = (g: string) => {
  if (g === 'A') return 'text-positive';
  if (g === 'B') return 'text-blue-400';
  if (g === 'C') return 'text-caution';
  return 'text-negative';
};

const tooltipStyle = { background: 'hsl(222,22%,11%)', border: '1px solid hsl(220,14%,18%)', borderRadius: '6px', fontSize: 12 };
const tickStyle = { fontSize: 10, fill: 'hsl(215,12%,50%)' };

export default function BetTracker() {
  const [filter, setFilter] = useState<FilterStatus>('all');
  const [sportFilter, setSportFilter] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedBet, setSelectedBet] = useState<BetRecord | null>(null);
  const [reviewTab, setReviewTab] = useState<'detail' | 'review' | 'simulation'>('detail');

  const filtered = betHistory
    .filter(b => filter === 'all' || b.status === filter)
    .filter(b => sportFilter === 'all' || b.sport === sportFilter)
    .filter(b => !searchQuery || b.player.toLowerCase().includes(searchQuery.toLowerCase()) || b.game.toLowerCase().includes(searchQuery.toLowerCase()));

  const openBets = betHistory.filter(b => b.status === 'open');
  const settledBets = betHistory.filter(b => b.status !== 'open');
  const totalPnl = settledBets.reduce((s, b) => s + (b.pnl || 0), 0);
  const wins = settledBets.filter(b => b.status === 'win').length;
  const losses = settledBets.filter(b => b.status === 'loss').length;
  const pushes = settledBets.filter(b => b.status === 'push').length;
  const positiveCLV = settledBets.filter(b => (b.clv || 0) > 0).length;
  const avgEdge = settledBets.length > 0 ? settledBets.reduce((s, b) => s + b.edge, 0) / settledBets.length : 0;

  const review = selectedBet ? reviewData[selectedBet.id] : null;

  const pnlByDate = [
    { date: 'Mar 17', pnl: 0 }, { date: 'Mar 18', pnl: -21.74 },
    { date: 'Mar 19', pnl: 195.67 }, { date: 'Mar 20', pnl: 8.33 },
  ];

  const filters: { key: FilterStatus; label: string; count: number }[] = [
    { key: 'all', label: 'All', count: betHistory.length },
    { key: 'open', label: 'Open', count: openBets.length },
    { key: 'win', label: 'Wins', count: wins },
    { key: 'loss', label: 'Losses', count: losses },
    { key: 'push', label: 'Pushes', count: pushes },
  ];

  return (
    <div className="space-y-5 max-w-[1800px]">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Bet Intelligence Ledger</h1>
          <p className="text-sm text-muted-foreground mt-1">{betHistory.length} total bets · {openBets.length} open · Process tracking & review system</p>
        </div>
        <div className="flex gap-2">
          <button className="px-4 py-2 text-sm font-medium rounded-md bg-secondary text-secondary-foreground hover:bg-muted transition-colors">
            Export CSV
          </button>
          <button className="px-4 py-2 text-sm font-medium rounded-md bg-primary text-primary-foreground hover:bg-primary/90 transition-colors">
            + Add Bet
          </button>
        </div>
      </div>

      {/* Summary Row */}
      <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-8 gap-3">
        {[
          { label: 'Open Bets', value: openBets.length.toString() },
          { label: 'Record', value: `${wins}W-${losses}L-${pushes}P` },
          { label: 'Win Rate', value: `${settledBets.length > 0 ? ((wins / settledBets.length) * 100).toFixed(1) : 0}%`, positive: true },
          { label: 'Total P&L', value: `$${totalPnl.toFixed(2)}`, positive: totalPnl >= 0 },
          { label: 'Avg Edge', value: `+${avgEdge.toFixed(1)}%` },
          { label: 'Avg CLV', value: `+${(settledBets.reduce((s, b) => s + (b.clv || 0), 0) / Math.max(settledBets.length, 1)).toFixed(1)}%`, positive: true },
          { label: '+CLV Rate', value: `${((positiveCLV / Math.max(settledBets.length, 1)) * 100).toFixed(0)}%`, positive: true },
          { label: 'ROI', value: `${((totalPnl / settledBets.reduce((s, b) => s + b.stake, 0)) * 100).toFixed(1)}%`, positive: totalPnl >= 0 },
        ].map(({ label, value, positive }) => (
          <div key={label} className="bg-card border border-border rounded-lg p-3">
            <p className="text-[10px] uppercase tracking-wider text-muted-foreground">{label}</p>
            <p className={`text-lg font-semibold tabular-nums mt-1 ${positive ? 'text-positive' : positive === false ? 'text-negative' : ''}`}>{value}</p>
          </div>
        ))}
      </div>

      {/* P&L Chart */}
      <div className="bg-card border border-border rounded-lg p-4">
        <h2 className="text-sm font-semibold mb-3">Daily P&L (Last 7 Days)</h2>
        <ResponsiveContainer width="100%" height={120}>
          <BarChart data={pnlByDate}>
            <CartesianGrid strokeDasharray="3 3" stroke="hsl(220,14%,18%)" />
            <XAxis dataKey="date" tick={tickStyle} axisLine={false} tickLine={false} />
            <YAxis tick={tickStyle} axisLine={false} tickLine={false} />
            <Tooltip contentStyle={tooltipStyle} />
            <Bar dataKey="pnl" fill="hsl(152,56%,38%)" radius={[3, 3, 0, 0]} />
          </BarChart>
        </ResponsiveContainer>
      </div>

      {/* Filters + Search */}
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
        <div className="relative ml-auto">
          <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-muted-foreground" />
          <input value={searchQuery} onChange={e => setSearchQuery(e.target.value)}
            placeholder="Search player or game..."
            className="pl-8 pr-3 py-1.5 text-xs bg-secondary border border-border rounded-md w-56 focus:outline-none focus:ring-1 focus:ring-primary" />
        </div>
      </div>

      {/* Main Content: Table + Drawer */}
      <div className="flex gap-4">
        {/* Bet Ledger Table */}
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
                  <th className="text-right p-3 font-medium">CLV</th>
                  <th className="text-right p-3 font-medium">P&L</th>
                  <th className="text-left p-3 font-medium">Review</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((b) => {
                  const rev = reviewData[b.id];
                  return (
                    <tr key={b.id} onClick={() => setSelectedBet(b)}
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
                      <td className="p-3 text-right tabular-nums">{b.clv != null ? <span className={b.clv > 0 ? 'text-positive' : b.clv < 0 ? 'text-negative' : 'text-muted-foreground'}>{b.clv > 0 ? '+' : ''}{b.clv}%</span> : '—'}</td>
                      <td className="p-3 text-right tabular-nums">
                        {b.pnl != null ? <span className={b.pnl > 0 ? 'text-positive' : b.pnl < 0 ? 'text-negative' : 'text-muted-foreground'}>{b.pnl > 0 ? '+' : ''}{b.pnl.toFixed(2)}</span> : '—'}
                      </td>
                      <td className="p-3">
                        {rev ? (
                          <span className={`text-xs font-semibold ${gradeColor(rev.processGrade)}`}>{rev.processGrade}</span>
                        ) : b.status !== 'open' ? (
                          <span className="text-[10px] text-caution">Needs Review</span>
                        ) : <span className="text-[10px] text-muted-foreground">—</span>}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>

        {/* Detail Drawer */}
        {selectedBet && (
          <div className="w-[440px] shrink-0 bg-card border border-border rounded-lg overflow-y-auto max-h-[calc(100vh-200px)]">
            <div className="sticky top-0 bg-card z-10 p-4 border-b border-border">
              <div className="flex items-center justify-between mb-2">
                <div className="flex items-center gap-2">
                  <span className="text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">{selectedBet.sport.toUpperCase()}</span>
                  <StatusBadge type={selectedBet.status} />
                </div>
                <button onClick={() => setSelectedBet(null)} className="p-1 hover:bg-muted rounded"><X className="w-4 h-4" /></button>
              </div>
              <h3 className="text-lg font-semibold">{selectedBet.player}</h3>
              <p className="text-xs text-muted-foreground">{selectedBet.propType} {selectedBet.side.toUpperCase()} {selectedBet.line} · {selectedBet.game}</p>
            </div>

            {/* Drawer Tabs */}
            <div className="flex border-b border-border">
              {(['detail', 'review', 'simulation'] as const).map(tab => (
                <button key={tab} onClick={() => setReviewTab(tab)}
                  className={`flex-1 py-2 text-xs font-medium transition-colors ${reviewTab === tab ? 'text-primary border-b-2 border-primary' : 'text-muted-foreground hover:text-foreground'}`}>
                  {tab === 'detail' ? 'Bet Detail' : tab === 'review' ? 'Post-Game' : 'Simulation'}
                </button>
              ))}
            </div>

            <div className="p-4 space-y-4">
              {reviewTab === 'detail' && (
                <>
                  {/* Bet Info */}
                  <div className="space-y-2">
                    <h4 className="text-[10px] uppercase tracking-wider text-muted-foreground font-semibold">Bet Information</h4>
                    {[
                      ['Sportsbook', selectedBet.sportsbook],
                      ['Date', selectedBet.date],
                      ['Game', selectedBet.game],
                      ['Line', selectedBet.line.toString()],
                      ['Odds', selectedBet.odds > 0 ? `+${selectedBet.odds}` : selectedBet.odds.toString()],
                      ['Stake', `$${selectedBet.stake}`],
                      ['Implied Prob', `${selectedBet.impliedProb}%`],
                      ['Model Prob', `${selectedBet.modelProb}%`],
                    ].map(([k, v]) => (
                      <div key={k as string} className="flex justify-between text-sm">
                        <span className="text-muted-foreground">{k}</span>
                        <span className="font-medium tabular-nums">{v}</span>
                      </div>
                    ))}
                  </div>

                  {/* Edge & Confidence */}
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
                    <div className="bg-muted/20 rounded-lg p-3 space-y-2">
                      <h4 className="text-[10px] uppercase tracking-wider text-muted-foreground font-semibold">Line Comparison</h4>
                      {[
                        ['Placed Line', selectedBet.line.toString()],
                        ['Best Available', review.bestLineAtBet.toString()],
                        ['Consensus', review.consensusAtBet.toString()],
                        ['Closing Line', selectedBet.closingLine?.toString() || '—'],
                        ['CLV', selectedBet.clv != null ? `${selectedBet.clv > 0 ? '+' : ''}${selectedBet.clv}%` : '—'],
                      ].map(([k, v]) => (
                        <div key={k} className="flex justify-between text-sm">
                          <span className="text-muted-foreground">{k}</span>
                          <span className="font-medium tabular-nums">{v}</span>
                        </div>
                      ))}
                    </div>
                  )}

                  {/* Reasons For/Against */}
                  {review && (
                    <div className="space-y-3">
                      <div>
                        <h4 className="text-xs font-semibold text-positive flex items-center gap-1 mb-2"><CheckCircle className="w-3 h-3" /> Reasons For</h4>
                        {review.reasonsFor.map((r, i) => (
                          <p key={i} className="text-xs text-muted-foreground pl-4 py-0.5">• {r}</p>
                        ))}
                      </div>
                      <div>
                        <h4 className="text-xs font-semibold text-negative flex items-center gap-1 mb-2"><XCircle className="w-3 h-3" /> Reasons Against</h4>
                        {review.reasonsAgainst.map((r, i) => (
                          <p key={i} className="text-xs text-muted-foreground pl-4 py-0.5">• {r}</p>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Result */}
                  {selectedBet.pnl != null && (
                    <div className="bg-muted/20 rounded-lg p-3">
                      <h4 className="text-[10px] uppercase tracking-wider text-muted-foreground font-semibold mb-2">Result</h4>
                      <div className="flex justify-between text-sm">
                        <span className="text-muted-foreground">P&L</span>
                        <span className={`font-semibold tabular-nums ${selectedBet.pnl > 0 ? 'text-positive' : selectedBet.pnl < 0 ? 'text-negative' : ''}`}>
                          {selectedBet.pnl > 0 ? '+' : ''}${selectedBet.pnl.toFixed(2)}
                        </span>
                      </div>
                    </div>
                  )}

                  {/* Tags */}
                  <div className="flex flex-wrap gap-1.5">
                    {selectedBet.tags.map(tag => (
                      <span key={tag} className="px-2 py-0.5 text-[10px] rounded border border-border bg-muted text-muted-foreground">{tag}</span>
                    ))}
                  </div>
                </>
              )}

              {reviewTab === 'review' && (
                <>
                  {review ? (
                    <div className="space-y-4">
                      {/* Grades */}
                      <div className="grid grid-cols-2 gap-3">
                        <div className="bg-muted/30 rounded-lg p-3 text-center">
                          <p className="text-[10px] uppercase tracking-wider text-muted-foreground">Process Grade</p>
                          <p className={`text-3xl font-bold mt-1 ${gradeColor(review.processGrade)}`}>{review.processGrade}</p>
                        </div>
                        <div className="bg-muted/30 rounded-lg p-3 text-center">
                          <p className="text-[10px] uppercase tracking-wider text-muted-foreground">Result Grade</p>
                          <p className={`text-3xl font-bold mt-1 ${gradeColor(review.resultGrade)}`}>{review.resultGrade}</p>
                        </div>
                      </div>

                      {/* Variance Tag */}
                      {review.varianceTag && (
                        <div className="flex items-center gap-2 px-3 py-2 bg-caution/10 border border-caution/20 rounded-lg">
                          <AlertTriangle className="w-4 h-4 text-caution shrink-0" />
                          <p className="text-xs text-caution">Variance outcome — result does not reflect process quality</p>
                        </div>
                      )}

                      {/* Mistake Category */}
                      {review.mistakeCategory && (
                        <div className="flex items-center gap-2 px-3 py-2 bg-negative/10 border border-negative/20 rounded-lg">
                          <XCircle className="w-4 h-4 text-negative shrink-0" />
                          <p className="text-xs text-negative">Mistake: {mistakeCategories.find(m => m.key === review.mistakeCategory)?.label || review.mistakeCategory}</p>
                        </div>
                      )}

                      {/* What Went Right/Wrong */}
                      <div className="space-y-3">
                        <div>
                          <h4 className="text-xs font-semibold text-positive flex items-center gap-1 mb-1"><CheckCircle className="w-3 h-3" /> What Went Right</h4>
                          <p className="text-xs text-muted-foreground leading-relaxed">{review.whatWentRight}</p>
                        </div>
                        <div>
                          <h4 className="text-xs font-semibold text-negative flex items-center gap-1 mb-1"><XCircle className="w-3 h-3" /> What Went Wrong</h4>
                          <p className="text-xs text-muted-foreground leading-relaxed">{review.whatWentWrong}</p>
                        </div>
                      </div>

                      {/* Reasoning Validity */}
                      <div className="flex items-center gap-2 px-3 py-2 rounded-lg border border-border bg-muted/20">
                        {review.reasoningValid ? (
                          <>
                            <CheckCircle className="w-4 h-4 text-positive shrink-0" />
                            <p className="text-xs">Original reasoning was <span className="text-positive font-medium">valid</span></p>
                          </>
                        ) : (
                          <>
                            <XCircle className="w-4 h-4 text-negative shrink-0" />
                            <p className="text-xs">Original reasoning was <span className="text-negative font-medium">flawed</span></p>
                          </>
                        )}
                      </div>

                      {/* Lesson */}
                      <div className="bg-primary/5 border border-primary/20 rounded-lg p-3">
                        <h4 className="text-[10px] uppercase tracking-wider text-primary font-semibold mb-1">Lesson Learned</h4>
                        <p className="text-xs text-muted-foreground leading-relaxed">{review.lesson}</p>
                      </div>
                    </div>
                  ) : selectedBet.status === 'open' ? (
                    <div className="text-center py-8">
                      <FileText className="w-8 h-8 text-muted-foreground mx-auto mb-2" />
                      <p className="text-sm text-muted-foreground">Review available after settlement</p>
                    </div>
                  ) : (
                    <div className="text-center py-8">
                      <FileText className="w-8 h-8 text-caution mx-auto mb-2" />
                      <p className="text-sm text-caution font-medium">Needs Post-Game Review</p>
                      <p className="text-xs text-muted-foreground mt-1">Click to start review workflow</p>
                      <button className="mt-3 px-4 py-2 text-xs font-medium bg-primary text-primary-foreground rounded-md hover:bg-primary/90 transition-colors">
                        Start Review
                      </button>
                    </div>
                  )}
                </>
              )}

              {reviewTab === 'simulation' && review && (
                <div className="space-y-4">
                  <div className="grid grid-cols-3 gap-3">
                    <div className="bg-muted/30 rounded-lg p-3 text-center">
                      <p className="text-[10px] uppercase tracking-wider text-muted-foreground">Mean</p>
                      <p className="text-lg font-semibold tabular-nums mt-1">{review.simSummary.mean.toFixed(2)}</p>
                    </div>
                    <div className="bg-muted/30 rounded-lg p-3 text-center">
                      <p className="text-[10px] uppercase tracking-wider text-muted-foreground">Over Rate</p>
                      <p className="text-lg font-semibold tabular-nums mt-1 text-positive">{review.simSummary.overRate}%</p>
                    </div>
                    <div className="bg-muted/30 rounded-lg p-3 text-center">
                      <p className="text-[10px] uppercase tracking-wider text-muted-foreground">Under Rate</p>
                      <p className="text-lg font-semibold tabular-nums mt-1">{review.simSummary.underRate}%</p>
                    </div>
                  </div>

                  <div className="bg-muted/20 rounded-lg p-3 space-y-2">
                    <h4 className="text-[10px] uppercase tracking-wider text-muted-foreground font-semibold">Pre-Bet vs Actual</h4>
                    <div className="flex justify-between text-sm">
                      <span className="text-muted-foreground">Model Projection</span>
                      <span className="font-medium tabular-nums">{selectedBet.modelProb}%</span>
                    </div>
                    <div className="flex justify-between text-sm">
                      <span className="text-muted-foreground">Sim Over Rate</span>
                      <span className="font-medium tabular-nums">{review.simSummary.overRate}%</span>
                    </div>
                    <div className="flex justify-between text-sm">
                      <span className="text-muted-foreground">Outcome</span>
                      <StatusBadge type={selectedBet.status} />
                    </div>
                  </div>
                </div>
              )}

              {reviewTab === 'simulation' && !review && (
                <div className="text-center py-8">
                  <p className="text-sm text-muted-foreground">No simulation data for this bet</p>
                </div>
              )}
            </div>
          </div>
        )}
      </div>

      {/* Mistake Tracking Summary */}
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
                  <div className="flex-1 h-2 bg-muted rounded-full">
                    <div className={`h-full rounded-full ${grade === 'A' ? 'bg-positive' : grade === 'B' ? 'bg-blue-400' : grade === 'C' ? 'bg-caution' : 'bg-negative'}`}
                      style={{ width: `${pct}%` }} />
                  </div>
                  <span className="text-xs tabular-nums text-muted-foreground w-6">{count}</span>
                </div>
              );
            })}
          </div>
        </div>

        <div className="bg-card border border-border rounded-lg p-4">
          <h2 className="text-sm font-semibold mb-3">Mistake Categories</h2>
          <div className="space-y-2">
            {mistakeCategories.map(mc => {
              const count = Object.values(reviewData).filter(r => r.mistakeCategory === mc.key).length;
              return (
                <div key={mc.key} className="flex items-center justify-between">
                  <span className="text-xs text-muted-foreground">{mc.label}</span>
                  <span className={`text-sm font-semibold tabular-nums ${count > 0 ? mc.color : 'text-muted-foreground'}`}>{count}</span>
                </div>
              );
            })}
          </div>
        </div>

        <div className="bg-card border border-border rounded-lg p-4">
          <h2 className="text-sm font-semibold mb-3">Variance Tracking</h2>
          <div className="space-y-3">
            <div className="flex justify-between text-sm">
              <span className="text-muted-foreground">Variance Losses</span>
              <span className="font-medium tabular-nums text-caution">{Object.values(reviewData).filter(r => r.varianceTag).length}</span>
            </div>
            <div className="flex justify-between text-sm">
              <span className="text-muted-foreground">Bad Process Losses</span>
              <span className="font-medium tabular-nums text-negative">{Object.values(reviewData).filter(r => !r.reasoningValid && !r.varianceTag).length}</span>
            </div>
            <div className="flex justify-between text-sm">
              <span className="text-muted-foreground">Clean Wins</span>
              <span className="font-medium tabular-nums text-positive">{Object.values(reviewData).filter(r => r.processGrade === 'A' && r.resultGrade === 'A').length}</span>
            </div>
            <div className="mt-2 pt-2 border-t border-border">
              <p className="text-[10px] uppercase tracking-wider text-muted-foreground">Process Quality Index</p>
              <p className="text-2xl font-bold text-positive mt-1">B+</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
