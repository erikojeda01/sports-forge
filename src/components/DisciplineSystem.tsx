import { useState } from 'react';
import {
  Shield, AlertTriangle, Brain, TrendingUp, TrendingDown, Activity,
  Clock, Target, Zap, ChevronRight, X, BarChart3, Timer,
} from 'lucide-react';
import { BarChart, Bar, XAxis, YAxis, ResponsiveContainer, Tooltip, LineChart, Line } from 'recharts';

const tooltipStyle = { background: 'hsl(var(--card))', border: '1px solid hsl(var(--border))', borderRadius: '6px', fontSize: 12 };
const tickStyle = { fontSize: 10, fill: 'hsl(var(--muted-foreground))' };

// ── Mock behavioral data ──
const behaviorMetrics = {
  disciplineScore: 74,
  betsToday: 3,
  betsThisWeek: 14,
  avgBetsPerDay: 2.4,
  avgBetSize: 42,
  checklistCompliance: 89,
  bankrollCompliance: 94,
  streakStatus: 'W3',
};

const frequencyData = [
  { day: 'Mon', bets: 3 }, { day: 'Tue', bets: 2 }, { day: 'Wed', bets: 4 },
  { day: 'Thu', bets: 1 }, { day: 'Fri', bets: 3 }, { day: 'Sat', bets: 5 },
  { day: 'Sun', bets: 2 },
];

const performanceAfterResult = [
  { scenario: 'After Win', nextWinRate: 61.2, nextROI: 11.4, bets: 48 },
  { scenario: 'After Loss', nextWinRate: 47.8, nextROI: -3.2, bets: 34 },
  { scenario: 'After 2+ Losses', nextWinRate: 38.5, nextROI: -12.1, bets: 13 },
  { scenario: 'After 3+ Wins', nextWinRate: 55.0, nextROI: 6.8, bets: 20 },
];

const timeOfDayPerf = [
  { time: '6–9am', winRate: 62.5, bets: 16, roi: 14.2 },
  { time: '9am–12pm', winRate: 58.1, bets: 31, roi: 8.4 },
  { time: '12–3pm', winRate: 52.3, bets: 44, roi: 3.1 },
  { time: '3–6pm', winRate: 55.6, bets: 27, roi: 6.2 },
  { time: '6–9pm', winRate: 48.2, bets: 22, roi: -2.8 },
  { time: '9pm+', winRate: 41.7, bets: 12, roi: -9.4 },
];

const confidenceTierPerf = [
  { tier: '80+', winRate: 73.3, roi: 18.6, bets: 15, color: 'hsl(var(--positive))' },
  { tier: '70–79', winRate: 64.1, roi: 12.4, bets: 39, color: 'hsl(var(--positive))' },
  { tier: '60–69', winRate: 53.8, roi: 4.2, bets: 52, color: 'hsl(var(--caution))' },
  { tier: '50–59', winRate: 44.4, roi: -5.1, bets: 27, color: 'hsl(var(--negative))' },
  { tier: '<50', winRate: 33.3, roi: -14.8, bets: 9, color: 'hsl(var(--negative))' },
];

const disciplineHistory = [
  { week: 'W1', score: 68 }, { week: 'W2', score: 71 }, { week: 'W3', score: 65 },
  { week: 'W4', score: 74 }, { week: 'W5', score: 78 }, { week: 'W6', score: 72 },
  { week: 'W7', score: 76 }, { week: 'W8', score: 74 },
];

const aiInsights = [
  {
    type: 'warning' as const,
    title: 'Post-Loss Tilt Detected',
    detail: 'Your win rate drops to 38.5% after consecutive losses. Bets placed within 30 minutes of a loss have −12.1% ROI.',
    action: 'Consider a mandatory cooldown period after 2+ consecutive losses.',
  },
  {
    type: 'positive' as const,
    title: 'Morning Bets Are Your Edge',
    detail: 'Bets placed before noon have 59.7% win rate and 10.8% ROI vs 47.1% and −4.2% after 6pm.',
    action: 'Shift more analysis and bet placement to morning sessions.',
  },
  {
    type: 'warning' as const,
    title: 'Overtrading on Saturdays',
    detail: 'Saturday average is 5 bets/day vs 2.4 weekday. Saturday ROI is −1.8% vs +8.2% weekday.',
    action: 'Cap Saturday bets at 3 maximum.',
  },
  {
    type: 'positive' as const,
    title: 'High-Confidence Calibration Excellent',
    detail: 'Confidence 75+ bets hit at 68.5% — well-calibrated. This is your strongest signal.',
    action: 'Continue trusting 75+ confidence calls.',
  },
  {
    type: 'caution' as const,
    title: 'Checklist Skips Correlate with Losses',
    detail: 'Bets placed without full checklist completion have 42% win rate vs 63% with checklist.',
    action: 'Enforce mandatory checklist for all bets.',
  },
];

const weeklyReview = {
  period: 'Mar 10–16, 2026',
  record: '9W–5L–0P',
  roi: 8.4,
  pnl: 385,
  disciplineScore: 74,
  topWin: 'Shohei Ohtani TB O1.5 (+$120)',
  worstLoss: 'Late NBA under after L streak (−$85)',
  keyLesson: 'Post-loss bets continue to underperform. Implementing a 2-hour cooldown after consecutive losses would have saved ~$140 this week.',
  improvement: 'Checklist compliance improved from 82% to 89% week-over-week.',
};

// ── Guardrail types ──
export interface GuardrailAlert {
  id: string;
  type: 'frequency' | 'tilt' | 'bankroll' | 'market' | 'speed';
  severity: 'warning' | 'danger';
  message: string;
  detail: string;
}

export function checkGuardrails(recentBets: { timestamp: number; stake: number; result?: string }[]): GuardrailAlert[] {
  const alerts: GuardrailAlert[] = [];
  const now = Date.now();
  const tenMin = 10 * 60 * 1000;
  const recentCount = recentBets.filter(b => now - b.timestamp < tenMin).length;
  if (recentCount >= 4) {
    alerts.push({
      id: 'freq', type: 'frequency', severity: recentCount >= 6 ? 'danger' : 'warning',
      message: `You've placed ${recentCount} bets in the last 10 minutes`,
      detail: 'Rapid betting correlates with lower win rates. Consider slowing down.',
    });
  }
  const lastThree = recentBets.slice(-3);
  if (lastThree.length === 3 && lastThree.every(b => b.result === 'loss')) {
    const latestStake = recentBets[recentBets.length - 1]?.stake || 0;
    const prevStake = recentBets[recentBets.length - 4]?.stake || latestStake;
    if (latestStake > prevStake * 1.3) {
      alerts.push({
        id: 'tilt', type: 'tilt', severity: 'danger',
        message: 'Increasing bet size after consecutive losses',
        detail: 'This pattern historically produces −12% ROI. Consider reducing stakes or taking a break.',
      });
    }
  }
  return alerts;
}

// ── Main Component ──
type Tab = 'discipline' | 'behavior' | 'guardrails' | 'coach' | 'sessions';

export function DisciplinePanel() {
  const [tab, setTab] = useState<Tab>('discipline');

  const tabs: { key: Tab; label: string; icon: any }[] = [
    { key: 'discipline', label: 'Discipline Score', icon: Shield },
    { key: 'behavior', label: 'Behavior Analytics', icon: Activity },
    { key: 'guardrails', label: 'Guardrails', icon: AlertTriangle },
    { key: 'sessions', label: 'Sessions', icon: Timer },
    { key: 'coach', label: 'AI Coach', icon: Brain },
  ];

  return (
    <div className="space-y-4">
      <div className="flex items-center gap-1 bg-muted/30 rounded-lg p-1">
        {tabs.map(t => (
          <button
            key={t.key}
            onClick={() => setTab(t.key)}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-medium transition-colors ${
              tab === t.key ? 'bg-card text-foreground shadow-sm' : 'text-muted-foreground hover:text-foreground'
            }`}
          >
            <t.icon className="h-3 w-3" />
            {t.label}
          </button>
        ))}
      </div>

      {tab === 'discipline' && <DisciplineScoreTab />}
      {tab === 'behavior' && <BehaviorTab />}
      {tab === 'guardrails' && <GuardrailsTab />}
      {tab === 'sessions' && <SessionsTab />}
      {tab === 'coach' && <CoachTab />}
    </div>
  );
}

function DisciplineScoreTab() {
  const score = behaviorMetrics.disciplineScore;
  const color = score >= 80 ? 'text-positive' : score >= 60 ? 'text-caution' : 'text-negative';
  const ringColor = score >= 80 ? 'stroke-positive' : score >= 60 ? 'stroke-caution' : 'stroke-negative';

  return (
    <div className="grid lg:grid-cols-3 gap-3">
      {/* Score Card */}
      <div className="bg-card border border-border rounded-lg p-5 flex flex-col items-center justify-center">
        <p className="text-[10px] text-muted-foreground uppercase tracking-wider mb-3">Discipline Score</p>
        <div className="relative w-28 h-28">
          <svg className="w-full h-full -rotate-90" viewBox="0 0 100 100">
            <circle cx="50" cy="50" r="42" fill="none" className="stroke-muted" strokeWidth="6" />
            <circle
              cx="50" cy="50" r="42" fill="none" className={ringColor} strokeWidth="6"
              strokeDasharray={`${score * 2.64} 264`}
              strokeLinecap="round"
            />
          </svg>
          <div className="absolute inset-0 flex items-center justify-center">
            <span className={`text-3xl font-black tabular-nums ${color}`}>{score}</span>
          </div>
        </div>
        <p className="text-xs text-muted-foreground mt-2">
          {score >= 80 ? 'Excellent discipline' : score >= 60 ? 'Good — room to improve' : 'Needs attention'}
        </p>
      </div>

      {/* Breakdown */}
      <div className="bg-card border border-border rounded-lg p-4 space-y-3">
        <p className="text-xs font-semibold">Score Breakdown</p>
        {[
          { label: 'Checklist Compliance', value: behaviorMetrics.checklistCompliance, weight: '30%' },
          { label: 'Bankroll Discipline', value: behaviorMetrics.bankrollCompliance, weight: '25%' },
          { label: 'Emotional Control', value: 68, weight: '25%' },
          { label: 'Process Quality', value: 71, weight: '20%' },
        ].map(item => (
          <div key={item.label}>
            <div className="flex justify-between text-[11px] mb-1">
              <span className="text-muted-foreground">{item.label} <span className="text-muted-foreground/50">({item.weight})</span></span>
              <span className={`font-bold tabular-nums ${item.value >= 80 ? 'text-positive' : item.value >= 60 ? 'text-caution' : 'text-negative'}`}>{item.value}</span>
            </div>
            <div className="h-1.5 rounded-full bg-muted overflow-hidden">
              <div
                className={`h-full rounded-full transition-all ${item.value >= 80 ? 'bg-positive' : item.value >= 60 ? 'bg-caution' : 'bg-negative'}`}
                style={{ width: `${item.value}%` }}
              />
            </div>
          </div>
        ))}
      </div>

      {/* Trend */}
      <div className="bg-card border border-border rounded-lg p-4">
        <p className="text-xs font-semibold mb-3">Weekly Trend</p>
        <ResponsiveContainer width="100%" height={140}>
          <LineChart data={disciplineHistory}>
            <XAxis dataKey="week" tick={tickStyle} axisLine={false} tickLine={false} />
            <YAxis tick={tickStyle} axisLine={false} tickLine={false} domain={[50, 100]} />
            <Tooltip contentStyle={tooltipStyle} />
            <Line type="monotone" dataKey="score" stroke="hsl(var(--primary))" strokeWidth={2} dot={{ r: 3 }} />
          </LineChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}

function BehaviorTab() {
  return (
    <div className="space-y-3">
      {/* Quick Stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-2.5">
        {[
          { label: 'Bets Today', value: String(behaviorMetrics.betsToday), sub: `Avg: ${behaviorMetrics.avgBetsPerDay}/day` },
          { label: 'This Week', value: String(behaviorMetrics.betsThisWeek) },
          { label: 'Avg Bet Size', value: `$${behaviorMetrics.avgBetSize}` },
          { label: 'Current Streak', value: behaviorMetrics.streakStatus, color: behaviorMetrics.streakStatus.startsWith('W') ? 'text-positive' : 'text-negative' },
        ].map(s => (
          <div key={s.label} className="bg-card border border-border rounded-lg p-3">
            <p className="text-[10px] text-muted-foreground uppercase tracking-wider">{s.label}</p>
            <p className={`text-lg font-bold tabular-nums mt-0.5 ${s.color || ''}`}>{s.value}</p>
            {s.sub && <p className="text-[10px] text-muted-foreground">{s.sub}</p>}
          </div>
        ))}
      </div>

      <div className="grid lg:grid-cols-2 gap-3">
        {/* Frequency */}
        <div className="bg-card border border-border rounded-lg p-4">
          <p className="text-xs font-semibold mb-3">Betting Frequency</p>
          <ResponsiveContainer width="100%" height={160}>
            <BarChart data={frequencyData}>
              <XAxis dataKey="day" tick={tickStyle} axisLine={false} tickLine={false} />
              <YAxis tick={tickStyle} axisLine={false} tickLine={false} />
              <Tooltip contentStyle={tooltipStyle} />
              <Bar dataKey="bets" fill="hsl(var(--primary))" radius={[3, 3, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>

        {/* Performance After Result */}
        <div className="bg-card border border-border rounded-lg p-4">
          <p className="text-xs font-semibold mb-3">Performance After Result</p>
          <table className="w-full text-[12px]">
            <thead>
              <tr className="text-[10px] text-muted-foreground uppercase tracking-wider border-b border-border">
                <th className="text-left pb-2 font-medium">Scenario</th>
                <th className="text-center pb-2 font-medium">Next Win%</th>
                <th className="text-center pb-2 font-medium">Next ROI</th>
                <th className="text-right pb-2 font-medium">Sample</th>
              </tr>
            </thead>
            <tbody>
              {performanceAfterResult.map(p => (
                <tr key={p.scenario} className="border-b border-border/40">
                  <td className="py-2 font-medium">{p.scenario}</td>
                  <td className={`py-2 text-center tabular-nums font-bold ${p.nextWinRate >= 55 ? 'text-positive' : p.nextWinRate >= 45 ? 'text-caution' : 'text-negative'}`}>{p.nextWinRate}%</td>
                  <td className={`py-2 text-center tabular-nums font-bold ${p.nextROI >= 0 ? 'text-positive' : 'text-negative'}`}>{p.nextROI > 0 ? '+' : ''}{p.nextROI}%</td>
                  <td className="py-2 text-right text-muted-foreground">{p.bets}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <div className="grid lg:grid-cols-2 gap-3">
        {/* Time of Day */}
        <div className="bg-card border border-border rounded-lg p-4">
          <p className="text-xs font-semibold mb-3">Performance by Time of Day</p>
          <table className="w-full text-[12px]">
            <thead>
              <tr className="text-[10px] text-muted-foreground uppercase tracking-wider border-b border-border">
                <th className="text-left pb-2 font-medium">Window</th>
                <th className="text-center pb-2 font-medium">Win%</th>
                <th className="text-center pb-2 font-medium">ROI</th>
                <th className="text-right pb-2 font-medium">Bets</th>
              </tr>
            </thead>
            <tbody>
              {timeOfDayPerf.map(t => (
                <tr key={t.time} className="border-b border-border/40">
                  <td className="py-2 font-medium">{t.time}</td>
                  <td className={`py-2 text-center tabular-nums font-bold ${t.winRate >= 55 ? 'text-positive' : t.winRate >= 48 ? 'text-caution' : 'text-negative'}`}>{t.winRate}%</td>
                  <td className={`py-2 text-center tabular-nums font-bold ${t.roi >= 0 ? 'text-positive' : 'text-negative'}`}>{t.roi > 0 ? '+' : ''}{t.roi}%</td>
                  <td className="py-2 text-right text-muted-foreground">{t.bets}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Confidence Calibration */}
        <div className="bg-card border border-border rounded-lg p-4">
          <p className="text-xs font-semibold mb-3">Confidence Tier Performance</p>
          <table className="w-full text-[12px]">
            <thead>
              <tr className="text-[10px] text-muted-foreground uppercase tracking-wider border-b border-border">
                <th className="text-left pb-2 font-medium">Tier</th>
                <th className="text-center pb-2 font-medium">Win%</th>
                <th className="text-center pb-2 font-medium">ROI</th>
                <th className="text-right pb-2 font-medium">Bets</th>
              </tr>
            </thead>
            <tbody>
              {confidenceTierPerf.map(c => (
                <tr key={c.tier} className="border-b border-border/40">
                  <td className="py-2 font-medium">{c.tier}</td>
                  <td className={`py-2 text-center tabular-nums font-bold ${c.winRate >= 55 ? 'text-positive' : c.winRate >= 45 ? 'text-caution' : 'text-negative'}`}>{c.winRate}%</td>
                  <td className={`py-2 text-center tabular-nums font-bold ${c.roi >= 0 ? 'text-positive' : 'text-negative'}`}>{c.roi > 0 ? '+' : ''}{c.roi}%</td>
                  <td className="py-2 text-right text-muted-foreground">{c.bets}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

function GuardrailsTab() {
  const mockAlerts: GuardrailAlert[] = [
    { id: '1', type: 'frequency', severity: 'warning', message: 'You\'ve placed 4 bets in the last 15 minutes', detail: 'Rapid betting correlates with 12% lower win rate in your history.' },
    { id: '2', type: 'tilt', severity: 'danger', message: 'Bet size increased 40% after consecutive losses', detail: 'Tilt-adjusted bets have −12.1% ROI historically. Consider reducing stake.' },
    { id: '3', type: 'market', severity: 'warning', message: 'Betting outside your preferred markets', detail: 'This prop type (combo) has −3.1% ROI in your history.' },
  ];

  return (
    <div className="space-y-3">
      {/* Active Alerts */}
      <div className="bg-card border border-border rounded-lg">
        <div className="flex items-center gap-2 p-3.5 border-b border-border">
          <AlertTriangle className="h-4 w-4 text-caution" />
          <p className="text-xs font-semibold">Active Guardrail Alerts</p>
          <span className="text-[10px] bg-negative/10 text-negative px-1.5 py-0.5 rounded font-bold">{mockAlerts.length}</span>
        </div>
        <div className="divide-y divide-border/40">
          {mockAlerts.map(a => (
            <div key={a.id} className={`p-4 ${a.severity === 'danger' ? 'bg-negative/5' : 'bg-caution/5'}`}>
              <div className="flex items-start gap-3">
                <div className={`p-1.5 rounded ${a.severity === 'danger' ? 'bg-negative/10' : 'bg-caution/10'}`}>
                  <AlertTriangle className={`h-4 w-4 ${a.severity === 'danger' ? 'text-negative' : 'text-caution'}`} />
                </div>
                <div className="flex-1">
                  <p className={`text-sm font-semibold ${a.severity === 'danger' ? 'text-negative' : 'text-caution'}`}>{a.message}</p>
                  <p className="text-xs text-muted-foreground mt-0.5">{a.detail}</p>
                  <div className="flex gap-2 mt-2">
                    <button className="text-[10px] px-2.5 py-1 rounded bg-muted text-muted-foreground hover:text-foreground transition-colors font-medium">Continue Anyway</button>
                    <button className="text-[10px] px-2.5 py-1 rounded bg-primary/10 text-primary hover:bg-primary/20 transition-colors font-medium">Cancel Bet</button>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Guardrail Rules */}
      <div className="bg-card border border-border rounded-lg p-4">
        <p className="text-xs font-semibold mb-3">Active Rules</p>
        <div className="space-y-2">
          {[
            { rule: 'Max 5 bets per 30-minute window', status: true },
            { rule: 'No bet size increase after 2+ consecutive losses', status: true },
            { rule: 'Mandatory pre-bet checklist for all bets', status: true },
            { rule: 'Max daily exposure: 15% of bankroll', status: true },
            { rule: '2-hour cooldown after 3 consecutive losses', status: false },
            { rule: 'Block bets with confidence below 50', status: false },
          ].map(r => (
            <div key={r.rule} className="flex items-center justify-between py-2 border-b border-border/30 last:border-0">
              <span className="text-xs">{r.rule}</span>
              <span className={`text-[9px] font-bold px-1.5 py-0.5 rounded ${r.status ? 'bg-positive/10 text-positive' : 'bg-muted text-muted-foreground'}`}>
                {r.status ? 'ACTIVE' : 'OFF'}
              </span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

function SessionsTab() {
  const pastSessions = [
    { date: 'Mar 20', bets: 4, record: '3W–1L', pnl: 145, roi: 18.1, discipline: 82, bestBet: 'Ohtani TB O1.5', worstBet: 'Tatum Pts O27.5', summary: 'Disciplined session. Stayed within limits. Strong MLB focus paid off.' },
    { date: 'Mar 19', bets: 6, record: '3W–3L', pnl: -25, roi: -2.1, discipline: 61, bestBet: 'Judge HR O0.5', worstBet: 'Late NBA parlay', summary: 'Exceeded bet limit by 1. Late NBA bets dragged down performance.' },
    { date: 'Mar 18', bets: 3, record: '2W–1L', pnl: 95, roi: 15.8, discipline: 91, bestBet: 'Valdez K O5.5', worstBet: 'Minor loss on low-edge play', summary: 'Excellent discipline. Only took high-confidence plays.' },
    { date: 'Mar 17', bets: 5, record: '2W–3L', pnl: -110, roi: -11.0, discipline: 48, bestBet: 'Cole K O6.5', worstBet: 'Chased losses with 2 extra bets', summary: 'Tilt detected after 2nd loss. Added 2 unplanned bets that both lost.' },
  ];

  return (
    <div className="space-y-3">
      <div className="grid grid-cols-2 md:grid-cols-4 gap-2.5">
        {[
          { label: 'Avg Session ROI', value: '+5.2%', color: 'text-positive' },
          { label: 'Avg Discipline', value: '70.5', color: 'text-caution' },
          { label: 'Total Sessions', value: '12', color: '' },
          { label: 'Best Session', value: '+$215', color: 'text-positive' },
        ].map(s => (
          <div key={s.label} className="bg-card border border-border rounded-lg p-3">
            <p className="text-[10px] text-muted-foreground uppercase tracking-wider">{s.label}</p>
            <p className={`text-lg font-bold tabular-nums mt-0.5 ${s.color}`}>{s.value}</p>
          </div>
        ))}
      </div>

      <div className="bg-card border border-border rounded-lg">
        <div className="flex items-center gap-2 p-3.5 border-b border-border">
          <Timer className="h-4 w-4 text-primary" />
          <p className="text-xs font-semibold">Session History</p>
        </div>
        <div className="divide-y divide-border/40">
          {pastSessions.map((s, i) => (
            <div key={i} className="p-4">
              <div className="flex items-center justify-between mb-2">
                <div className="flex items-center gap-3">
                  <span className="text-xs font-bold">{s.date}</span>
                  <span className="text-[10px] text-muted-foreground">{s.bets} bets · {s.record}</span>
                </div>
                <div className="flex items-center gap-3">
                  <span className={`text-sm font-black tabular-nums ${s.pnl >= 0 ? 'text-positive' : 'text-negative'}`}>
                    {s.pnl >= 0 ? '+' : ''}${s.pnl}
                  </span>
                  <span className={`text-[9px] font-bold px-1.5 py-0.5 rounded ${
                    s.discipline >= 80 ? 'bg-positive/10 text-positive' : s.discipline >= 60 ? 'bg-caution/10 text-caution' : 'bg-negative/10 text-negative'
                  }`}>
                    Discipline: {s.discipline}
                  </span>
                </div>
              </div>
              <p className="text-[11px] text-muted-foreground leading-relaxed">{s.summary}</p>
              <div className="flex gap-4 mt-1.5 text-[10px]">
                <span className="text-muted-foreground">Best: <span className="text-positive font-medium">{s.bestBet}</span></span>
                <span className="text-muted-foreground">Worst: <span className="text-negative font-medium">{s.worstBet}</span></span>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

function CoachTab() {
  return (
    <div className="space-y-3">
      {/* Weekly Review */}
      <div className="bg-card border border-border rounded-lg">
        <div className="flex items-center gap-2 p-3.5 border-b border-border">
          <Brain className="h-4 w-4 text-primary" />
          <p className="text-xs font-semibold">Weekly Review</p>
          <span className="text-[10px] text-muted-foreground ml-auto">{weeklyReview.period}</span>
        </div>
        <div className="p-4 space-y-3">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-2.5">
            <div className="bg-muted/30 rounded-lg p-3">
              <p className="text-[10px] text-muted-foreground uppercase">Record</p>
              <p className="text-sm font-bold">{weeklyReview.record}</p>
            </div>
            <div className="bg-muted/30 rounded-lg p-3">
              <p className="text-[10px] text-muted-foreground uppercase">ROI</p>
              <p className="text-sm font-bold text-positive">+{weeklyReview.roi}%</p>
            </div>
            <div className="bg-muted/30 rounded-lg p-3">
              <p className="text-[10px] text-muted-foreground uppercase">P&L</p>
              <p className="text-sm font-bold text-positive">+${weeklyReview.pnl}</p>
            </div>
            <div className="bg-muted/30 rounded-lg p-3">
              <p className="text-[10px] text-muted-foreground uppercase">Discipline</p>
              <p className="text-sm font-bold">{weeklyReview.disciplineScore}/100</p>
            </div>
          </div>
          <div className="space-y-2 text-xs">
            <div className="flex gap-2">
              <span className="text-positive font-medium shrink-0">Best Win:</span>
              <span className="text-muted-foreground">{weeklyReview.topWin}</span>
            </div>
            <div className="flex gap-2">
              <span className="text-negative font-medium shrink-0">Worst Loss:</span>
              <span className="text-muted-foreground">{weeklyReview.worstLoss}</span>
            </div>
            <div className="flex gap-2">
              <span className="text-primary font-medium shrink-0">Key Lesson:</span>
              <span className="text-muted-foreground">{weeklyReview.keyLesson}</span>
            </div>
            <div className="flex gap-2">
              <span className="text-caution font-medium shrink-0">Improvement:</span>
              <span className="text-muted-foreground">{weeklyReview.improvement}</span>
            </div>
          </div>
        </div>
      </div>

      {/* AI Insights */}
      <div className="bg-card border border-border rounded-lg">
        <div className="flex items-center gap-2 p-3.5 border-b border-border">
          <Zap className="h-4 w-4 text-caution" />
          <p className="text-xs font-semibold">AI Coach Insights</p>
        </div>
        <div className="divide-y divide-border/40">
          {aiInsights.map((insight, i) => (
            <div key={i} className="p-4">
              <div className="flex items-start gap-3">
                <div className={`p-1.5 rounded shrink-0 ${
                  insight.type === 'positive' ? 'bg-positive/10' :
                  insight.type === 'warning' ? 'bg-negative/10' : 'bg-caution/10'
                }`}>
                  {insight.type === 'positive' ? <TrendingUp className="h-3.5 w-3.5 text-positive" /> :
                   insight.type === 'warning' ? <AlertTriangle className="h-3.5 w-3.5 text-negative" /> :
                   <Activity className="h-3.5 w-3.5 text-caution" />}
                </div>
                <div>
                  <p className="text-sm font-semibold">{insight.title}</p>
                  <p className="text-xs text-muted-foreground mt-0.5 leading-relaxed">{insight.detail}</p>
                  <div className="flex items-center gap-1.5 mt-2 text-[10px] font-medium text-primary">
                    <Target className="h-3 w-3" />
                    {insight.action}
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
