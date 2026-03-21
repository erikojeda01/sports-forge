import { useState } from 'react';
import { BarChart, Bar, LineChart, Line, XAxis, YAxis, ResponsiveContainer, Tooltip, CartesianGrid, AreaChart, Area, PieChart, Pie, Cell } from 'recharts';
import { analyticsData } from '@/lib/mock-data';
import { StatusBadge, ConfidenceBar, EdgeDisplay } from '@/components/StatusBadge';
import { HelpTip } from '@/components/HelpTip';
import { TrendingUp, TrendingDown, AlertTriangle, Target, Brain, Zap, Eye, Ban, CheckCircle, XCircle } from 'lucide-react';

const tooltipStyle = { background: 'hsl(222,22%,11%)', border: '1px solid hsl(220,14%,18%)', borderRadius: '6px', fontSize: 12 };
const tickStyle = { fontSize: 10, fill: 'hsl(215,12%,50%)' };

type ActiveTab = 'overview' | 'process' | 'clv' | 'mistakes' | 'film' | 'discovery';

const bySportsbook = [
  { book: 'FanDuel', bets: 42, winRate: 61.9, roi: 12.4, pnl: 890 },
  { book: 'DraftKings', bets: 34, winRate: 55.9, roi: 6.8, pnl: 420 },
  { book: 'BetMGM', bets: 28, winRate: 57.1, roi: 8.2, pnl: 510 },
  { book: 'Caesars', bets: 22, winRate: 54.5, roi: 4.1, pnl: 185 },
  { book: 'ESPN BET', bets: 12, winRate: 58.3, roi: 9.1, pnl: 230 },
  { book: 'Fanatics', bets: 9, winRate: 66.7, roi: 15.2, pnl: 312 },
];

const byOverUnder = [
  { side: 'Over', bets: 98, winRate: 59.2, roi: 9.8 },
  { side: 'Under', bets: 49, winRate: 53.1, roi: 4.2 },
];

const mistakeData = [
  { category: 'Overweight Recency', count: 8, pnlImpact: -340, description: 'Betting on hot streaks without structural edge' },
  { category: 'Insufficient Edge', count: 5, pnlImpact: -215, description: 'Placing bets below edge threshold' },
  { category: 'Ignored Context', count: 3, pnlImpact: -180, description: 'Missing lineup, weather, or role changes' },
  { category: 'Bad Timing', count: 4, pnlImpact: -120, description: 'Not waiting for optimal line movement' },
  { category: 'Chased Loss', count: 2, pnlImpact: -190, description: 'Increasing stake after losses without edge' },
];

const clvBuckets = [
  { range: '+5% or more', bets: 12, winRate: 75.0 },
  { range: '+3% to +5%', bets: 28, winRate: 64.3 },
  { range: '+1% to +3%', bets: 34, winRate: 58.8 },
  { range: '0% to +1%', bets: 22, winRate: 54.5 },
  { range: 'Negative CLV', bets: 18, winRate: 44.4 },
];

const filmImpactData = {
  withFilm: { bets: 38, winRate: 68.4, roi: 14.8, avgEdge: 7.2 },
  withoutFilm: { bets: 109, winRate: 51.2, roi: 5.1, avgEdge: 4.8 },
};

const edgeDiscovery = [
  { insight: 'MLB Strikeouts — your strongest market', signal: 'strong' as const, detail: '65.6% win rate, 14.2% ROI. K% matchup analysis is your edge.', action: 'Increase allocation' },
  { insight: 'Confidence 75+ bets are highly calibrated', signal: 'strong' as const, detail: '71.0% win rate, 16.8% ROI. Trust high-confidence calls.', action: 'Maintain discipline' },
  { insight: 'NBA Points — marginal edge at best', signal: 'lean' as const, detail: '50.0% win rate, 2.8% ROI. Minutes variance too high.', action: 'Reduce volume' },
  { insight: 'Confidence <50 bets are losing money', signal: 'pass' as const, detail: '37.5% win rate, -8.6% ROI. Stop betting below threshold.', action: 'Stop betting' },
  { insight: 'Film-supported bets outperform by 17%', signal: 'strong' as const, detail: '68.4% vs 51.2% win rate. Qualitative context is valuable.', action: 'Film more games' },
  { insight: 'FanDuel consistently offers best lines', signal: 'strong' as const, detail: '12.4% ROI vs 6.8% avg. Line shopping to FD first.', action: 'Prioritize FanDuel' },
];

const trendAlerts = [
  { alert: 'CLV trending up — 4.1% avg this week', type: 'positive' as const },
  { alert: 'NBA under-bets losing last 10 — review thesis', type: 'negative' as const },
  { alert: 'Bankroll up 4.9% this week — on pace', type: 'positive' as const },
  { alert: 'Combo prop ROI declining — consider reducing', type: 'caution' as const },
];

export default function Analytics() {
  const [activeTab, setActiveTab] = useState<ActiveTab>('overview');

  const tabs: { key: ActiveTab; label: string; icon: any }[] = [
    { key: 'overview', label: 'Overview', icon: Target },
    { key: 'process', label: 'Process', icon: CheckCircle },
    { key: 'clv', label: 'CLV', icon: TrendingUp },
    { key: 'mistakes', label: 'Mistakes', icon: AlertTriangle },
    { key: 'film', label: 'Film Impact', icon: Eye },
    { key: 'discovery', label: 'Edge Discovery', icon: Zap },
  ];

  return (
    <div className="space-y-5 max-w-[1800px]">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Process Diagnostics & Edge Discovery</h1>
        <p className="text-sm text-muted-foreground mt-1">Performance analysis, decision quality metrics, and continuous improvement</p>
      </div>

      {/* Top Stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-8 gap-3">
        {[
          { label: 'Total Bets', value: analyticsData.totalBets.toString(), help: undefined as any },
          { label: 'Win Rate', value: `${analyticsData.winRate}%`, positive: true },
          { label: 'ROI', value: `${analyticsData.roi}%`, positive: true, help: 'roi' as const },
          { label: 'Total P&L', value: `$${analyticsData.totalPnl.toFixed(0)}`, positive: true },
          { label: 'Avg Edge', value: `+${analyticsData.avgEdge}%`, help: 'edge' as const },
          { label: 'Avg CLV', value: `+${analyticsData.avgCLV}%`, positive: true, help: 'clv' as const },
          { label: '+CLV Rate', value: '72.4%', positive: true },
          { label: 'Process Grade', value: 'B+', positive: true },
        ].map(({ label, value, positive, help }) => (
          <div key={label} className="bg-card border border-border rounded-lg p-3">
            <div className="flex items-center gap-1">
              <p className="text-[10px] uppercase tracking-wider text-muted-foreground">{label}</p>
              {help && <HelpTip term={help} />}
            </div>
            <p className={`text-lg font-semibold tabular-nums mt-1 ${positive ? 'text-positive' : ''}`}>{value}</p>
          </div>
        ))}
      </div>

      {/* Trend Alerts */}
      <div className="grid md:grid-cols-4 gap-3">
        {trendAlerts.map((a, i) => (
          <div key={i} className={`px-3 py-2 rounded-lg border text-xs flex items-center gap-2 ${a.type === 'positive' ? 'bg-positive/5 border-positive/20 text-positive' : a.type === 'negative' ? 'bg-negative/5 border-negative/20 text-negative' : 'bg-caution/5 border-caution/20 text-caution'}`}>
            {a.type === 'positive' ? <TrendingUp className="w-3.5 h-3.5 shrink-0" /> : a.type === 'negative' ? <TrendingDown className="w-3.5 h-3.5 shrink-0" /> : <AlertTriangle className="w-3.5 h-3.5 shrink-0" />}
            {a.alert}
          </div>
        ))}
      </div>

      {/* Tab Navigation */}
      <div className="flex gap-1 border-b border-border pb-0">
        {tabs.map(t => (
          <button key={t.key} onClick={() => setActiveTab(t.key)}
            className={`flex items-center gap-1.5 px-4 py-2 text-xs font-medium transition-colors border-b-2 -mb-px ${activeTab === t.key ? 'text-primary border-primary' : 'text-muted-foreground border-transparent hover:text-foreground'}`}>
            <t.icon className="w-3.5 h-3.5" />
            {t.label}
          </button>
        ))}
      </div>

      {/* OVERVIEW TAB */}
      {activeTab === 'overview' && (
        <div className="space-y-4">
          {/* Charts */}
          <div className="grid lg:grid-cols-2 gap-4">
            <div className="bg-card border border-border rounded-lg p-4">
              <h2 className="text-sm font-semibold mb-3">Bankroll Curve</h2>
              <ResponsiveContainer width="100%" height={200}>
                <AreaChart data={analyticsData.bankrollHistory}>
                  <defs>
                    <linearGradient id="bankGrad2" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="hsl(152,56%,38%)" stopOpacity={0.3} />
                      <stop offset="95%" stopColor="hsl(152,56%,38%)" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="hsl(220,14%,18%)" />
                  <XAxis dataKey="date" tick={tickStyle} axisLine={false} tickLine={false} />
                  <YAxis tick={tickStyle} axisLine={false} tickLine={false} />
                  <Tooltip contentStyle={tooltipStyle} />
                  <Area type="monotone" dataKey="value" stroke="hsl(152,56%,38%)" fill="url(#bankGrad2)" strokeWidth={2} />
                </AreaChart>
              </ResponsiveContainer>
            </div>
            <div className="bg-card border border-border rounded-lg p-4">
              <h2 className="text-sm font-semibold mb-3">CLV Trend</h2>
              <ResponsiveContainer width="100%" height={200}>
                <LineChart data={analyticsData.clvHistory}>
                  <CartesianGrid strokeDasharray="3 3" stroke="hsl(220,14%,18%)" />
                  <XAxis dataKey="date" tick={tickStyle} axisLine={false} tickLine={false} />
                  <YAxis tick={tickStyle} axisLine={false} tickLine={false} />
                  <Tooltip contentStyle={tooltipStyle} />
                  <Line type="monotone" dataKey="clv" stroke="hsl(38,90%,50%)" strokeWidth={2} dot={{ r: 3, fill: 'hsl(38,90%,50%)' }} />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* Tables */}
          <div className="grid lg:grid-cols-2 gap-4">
            <div className="bg-card border border-border rounded-lg">
              <div className="p-3 border-b border-border"><h2 className="text-sm font-semibold">Performance by Sport</h2></div>
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-border text-[10px] uppercase tracking-wider text-muted-foreground">
                    <th className="text-left p-3 font-medium">Sport</th>
                    <th className="text-right p-3 font-medium">Bets</th>
                    <th className="text-right p-3 font-medium">Win%</th>
                    <th className="text-right p-3 font-medium">ROI</th>
                    <th className="text-right p-3 font-medium">P&L</th>
                  </tr>
                </thead>
                <tbody>
                  {analyticsData.bySport.map(s => (
                    <tr key={s.sport} className="border-b border-border/50">
                      <td className="p-3 font-medium">{s.sport}</td>
                      <td className="p-3 text-right tabular-nums text-muted-foreground">{s.bets}</td>
                      <td className="p-3 text-right tabular-nums">{s.winRate}%</td>
                      <td className={`p-3 text-right tabular-nums font-medium ${s.roi > 0 ? 'text-positive' : 'text-negative'}`}>{s.roi}%</td>
                      <td className={`p-3 text-right tabular-nums ${s.pnl > 0 ? 'text-positive' : 'text-negative'}`}>${s.pnl.toFixed(0)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <div className="bg-card border border-border rounded-lg">
              <div className="p-3 border-b border-border"><h2 className="text-sm font-semibold">Performance by Sportsbook</h2></div>
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-border text-[10px] uppercase tracking-wider text-muted-foreground">
                    <th className="text-left p-3 font-medium">Book</th>
                    <th className="text-right p-3 font-medium">Bets</th>
                    <th className="text-right p-3 font-medium">Win%</th>
                    <th className="text-right p-3 font-medium">ROI</th>
                    <th className="text-right p-3 font-medium">P&L</th>
                  </tr>
                </thead>
                <tbody>
                  {bySportsbook.map(s => (
                    <tr key={s.book} className="border-b border-border/50">
                      <td className="p-3 font-medium">{s.book}</td>
                      <td className="p-3 text-right tabular-nums text-muted-foreground">{s.bets}</td>
                      <td className="p-3 text-right tabular-nums">{s.winRate}%</td>
                      <td className={`p-3 text-right tabular-nums font-medium ${s.roi > 0 ? 'text-positive' : 'text-negative'}`}>{s.roi}%</td>
                      <td className={`p-3 text-right tabular-nums ${s.pnl > 0 ? 'text-positive' : 'text-negative'}`}>${s.pnl.toFixed(0)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* Prop Type + Confidence */}
          <div className="grid lg:grid-cols-2 gap-4">
            <div className="bg-card border border-border rounded-lg">
              <div className="p-3 border-b border-border"><h2 className="text-sm font-semibold">Performance by Prop Type</h2></div>
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-border text-[10px] uppercase tracking-wider text-muted-foreground">
                    <th className="text-left p-3 font-medium">Prop Type</th>
                    <th className="text-right p-3 font-medium">Bets</th>
                    <th className="text-right p-3 font-medium">Win%</th>
                    <th className="text-right p-3 font-medium">ROI</th>
                  </tr>
                </thead>
                <tbody>
                  {analyticsData.byPropType.map(p => (
                    <tr key={p.type} className="border-b border-border/50">
                      <td className="p-3 font-medium">{p.type}</td>
                      <td className="p-3 text-right tabular-nums text-muted-foreground">{p.bets}</td>
                      <td className="p-3 text-right tabular-nums">{p.winRate}%</td>
                      <td className={`p-3 text-right tabular-nums font-medium ${p.roi > 0 ? 'text-positive' : 'text-negative'}`}>{p.roi}%</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <div className="bg-card border border-border rounded-lg">
              <div className="p-3 border-b border-border">
                <h2 className="text-sm font-semibold">Confidence Calibration</h2>
                <p className="text-[10px] text-muted-foreground mt-0.5">Higher confidence should yield better results</p>
              </div>
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-border text-[10px] uppercase tracking-wider text-muted-foreground">
                    <th className="text-left p-3 font-medium">Tier</th>
                    <th className="text-right p-3 font-medium">Bets</th>
                    <th className="text-right p-3 font-medium">Win%</th>
                    <th className="text-right p-3 font-medium">ROI</th>
                    <th className="text-left p-3 font-medium">Signal</th>
                  </tr>
                </thead>
                <tbody>
                  {analyticsData.byConfidence.map(c => (
                    <tr key={c.tier} className="border-b border-border/50">
                      <td className="p-3 font-medium">{c.tier}</td>
                      <td className="p-3 text-right tabular-nums text-muted-foreground">{c.bets}</td>
                      <td className="p-3 text-right tabular-nums">{c.winRate}%</td>
                      <td className={`p-3 text-right tabular-nums font-medium ${c.roi > 0 ? 'text-positive' : 'text-negative'}`}>{c.roi}%</td>
                      <td className="p-3"><StatusBadge type={c.roi > 10 ? 'strong' : c.roi > 0 ? 'lean' : 'pass'} /></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* Over vs Under */}
          <div className="bg-card border border-border rounded-lg">
            <div className="p-3 border-b border-border"><h2 className="text-sm font-semibold">Over vs Under Performance</h2></div>
            <div className="grid grid-cols-2">
              {byOverUnder.map(s => (
                <div key={s.side} className="p-4 text-center border-r border-border last:border-r-0">
                  <p className="text-[10px] uppercase tracking-wider text-muted-foreground">{s.side}</p>
                  <p className="text-2xl font-bold tabular-nums mt-1">{s.winRate}%</p>
                  <p className="text-xs text-muted-foreground">{s.bets} bets · {s.roi}% ROI</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* PROCESS TAB */}
      {activeTab === 'process' && (
        <div className="space-y-4">
          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-4">
            {[
              { label: 'Best Sport by ROI', value: 'MLB', detail: '+11.3% ROI', positive: true },
              { label: 'Worst Sport by ROI', value: 'NHL', detail: '+2.1% ROI', positive: false },
              { label: 'Best Prop Type', value: 'Strikeouts', detail: '+14.2% ROI', positive: true },
              { label: 'Worst Prop Type', value: 'Points (NBA)', detail: '+2.8% ROI', positive: false },
              { label: 'Best Sportsbook', value: 'Fanatics', detail: '+15.2% ROI', positive: true },
              { label: 'Worst Sportsbook', value: 'Caesars', detail: '+4.1% ROI', positive: false },
              { label: 'Best Confidence Band', value: '75-100', detail: '71.0% Win', positive: true },
              { label: 'Worst Confidence Band', value: '<50', detail: '37.5% Win', positive: false },
            ].map(({ label, value, detail, positive }) => (
              <div key={label} className="bg-card border border-border rounded-lg p-4">
                <p className="text-[10px] uppercase tracking-wider text-muted-foreground">{label}</p>
                <p className="text-lg font-semibold mt-1">{value}</p>
                <p className={`text-xs tabular-nums mt-0.5 ${positive ? 'text-positive' : 'text-caution'}`}>{detail}</p>
              </div>
            ))}
          </div>

          <div className="bg-card border border-border rounded-lg p-4">
            <h2 className="text-sm font-semibold mb-3">ROI by Sport</h2>
            <ResponsiveContainer width="100%" height={200}>
              <BarChart data={analyticsData.bySport}>
                <CartesianGrid strokeDasharray="3 3" stroke="hsl(220,14%,18%)" />
                <XAxis dataKey="sport" tick={tickStyle} axisLine={false} tickLine={false} />
                <YAxis tick={tickStyle} axisLine={false} tickLine={false} />
                <Tooltip contentStyle={tooltipStyle} />
                <Bar dataKey="roi" fill="hsl(152,56%,38%)" radius={[3, 3, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      )}

      {/* CLV TAB */}
      {activeTab === 'clv' && (
        <div className="space-y-4">
          <div className="grid md:grid-cols-4 gap-3">
            {[
              { label: 'Avg CLV', value: `+${analyticsData.avgCLV}%`, positive: true },
              { label: '+CLV Rate', value: '72.4%', positive: true },
              { label: 'CLV This Week', value: '+4.1%', positive: true },
              { label: 'Best CLV Bet', value: '+8.1%', positive: true },
            ].map(({ label, value, positive }) => (
              <div key={label} className="bg-card border border-border rounded-lg p-3">
                <p className="text-[10px] uppercase tracking-wider text-muted-foreground">{label}</p>
                <p className={`text-lg font-semibold tabular-nums mt-1 ${positive ? 'text-positive' : ''}`}>{value}</p>
              </div>
            ))}
          </div>

          <div className="bg-card border border-border rounded-lg">
            <div className="p-3 border-b border-border"><h2 className="text-sm font-semibold">CLV vs Win Rate</h2></div>
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-border text-[10px] uppercase tracking-wider text-muted-foreground">
                  <th className="text-left p-3 font-medium">CLV Range</th>
                  <th className="text-right p-3 font-medium">Bets</th>
                  <th className="text-right p-3 font-medium">Win Rate</th>
                  <th className="text-left p-3 font-medium">Signal</th>
                </tr>
              </thead>
              <tbody>
                {clvBuckets.map(c => (
                  <tr key={c.range} className="border-b border-border/50">
                    <td className="p-3 font-medium">{c.range}</td>
                    <td className="p-3 text-right tabular-nums text-muted-foreground">{c.bets}</td>
                    <td className={`p-3 text-right tabular-nums font-medium ${c.winRate >= 60 ? 'text-positive' : c.winRate >= 50 ? 'text-caution' : 'text-negative'}`}>{c.winRate}%</td>
                    <td className="p-3"><StatusBadge type={c.winRate >= 60 ? 'strong' : c.winRate >= 50 ? 'lean' : 'pass'} /></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="bg-card border border-border rounded-lg p-4">
            <h2 className="text-sm font-semibold mb-3">CLV Trend Over Time</h2>
            <ResponsiveContainer width="100%" height={200}>
              <AreaChart data={analyticsData.clvHistory}>
                <defs>
                  <linearGradient id="clvGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="hsl(38,90%,50%)" stopOpacity={0.3} />
                    <stop offset="95%" stopColor="hsl(38,90%,50%)" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="hsl(220,14%,18%)" />
                <XAxis dataKey="date" tick={tickStyle} axisLine={false} tickLine={false} />
                <YAxis tick={tickStyle} axisLine={false} tickLine={false} />
                <Tooltip contentStyle={tooltipStyle} />
                <Area type="monotone" dataKey="clv" stroke="hsl(38,90%,50%)" fill="url(#clvGrad)" strokeWidth={2} />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>
      )}

      {/* MISTAKES TAB */}
      {activeTab === 'mistakes' && (
        <div className="space-y-4">
          <div className="bg-negative/5 border border-negative/20 rounded-lg p-4">
            <h3 className="text-sm font-semibold flex items-center gap-1.5 text-negative mb-2"><AlertTriangle className="w-4 h-4" /> Total Leak from Mistakes</h3>
            <p className="text-3xl font-bold text-negative tabular-nums">-$1,045</p>
            <p className="text-xs text-muted-foreground mt-1">22 bets classified as process errors across {mistakeData.length} categories</p>
          </div>

          <div className="bg-card border border-border rounded-lg">
            <div className="p-3 border-b border-border"><h2 className="text-sm font-semibold">Mistake Category Breakdown</h2></div>
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-border text-[10px] uppercase tracking-wider text-muted-foreground">
                  <th className="text-left p-3 font-medium">Category</th>
                  <th className="text-right p-3 font-medium">Count</th>
                  <th className="text-right p-3 font-medium">P&L Impact</th>
                  <th className="text-left p-3 font-medium">Description</th>
                </tr>
              </thead>
              <tbody>
                {mistakeData.map(m => (
                  <tr key={m.category} className="border-b border-border/50">
                    <td className="p-3 font-medium">{m.category}</td>
                    <td className="p-3 text-right tabular-nums">{m.count}</td>
                    <td className="p-3 text-right tabular-nums text-negative font-medium">${m.pnlImpact}</td>
                    <td className="p-3 text-xs text-muted-foreground">{m.description}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="grid md:grid-cols-2 gap-4">
            <div className="bg-card border border-border rounded-lg p-4">
              <h3 className="text-sm font-semibold mb-3">Variance vs Bad Process</h3>
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-sm text-muted-foreground">Variance Losses (good process)</span>
                  <span className="text-sm font-medium text-caution tabular-nums">12 bets</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-sm text-muted-foreground">Bad Process Losses</span>
                  <span className="text-sm font-medium text-negative tabular-nums">22 bets</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-sm text-muted-foreground">Lucky Wins (weak process)</span>
                  <span className="text-sm font-medium text-caution tabular-nums">8 bets</span>
                </div>
              </div>
            </div>
            <div className="bg-card border border-border rounded-lg p-4">
              <h3 className="text-sm font-semibold mb-3">Confidence Miscalibration</h3>
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-sm text-muted-foreground">Overconfident calls (Conf 70+ but lost)</span>
                  <span className="text-sm font-medium text-negative tabular-nums">9</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-sm text-muted-foreground">Underconfident wins (Conf &lt;55 but won)</span>
                  <span className="text-sm font-medium text-positive tabular-nums">6</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* FILM IMPACT TAB */}
      {activeTab === 'film' && (
        <div className="space-y-4">
          <div className="bg-primary/5 border border-primary/20 rounded-lg p-4">
            <h3 className="text-sm font-semibold flex items-center gap-1.5 mb-3"><Brain className="w-4 h-4 text-primary" /> Film Intelligence Impact</h3>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              {[
                { label: 'With Film — Win Rate', value: `${filmImpactData.withFilm.winRate}%`, sub: `${filmImpactData.withFilm.bets} bets` },
                { label: 'Without Film — Win Rate', value: `${filmImpactData.withoutFilm.winRate}%`, sub: `${filmImpactData.withoutFilm.bets} bets` },
                { label: 'Film Edge', value: '+17.2%', positive: true },
                { label: 'Film ROI Premium', value: `+${(filmImpactData.withFilm.roi - filmImpactData.withoutFilm.roi).toFixed(1)}%`, positive: true },
              ].map(({ label, value, sub, positive }) => (
                <div key={label} className="text-center">
                  <p className="text-[10px] uppercase tracking-wider text-muted-foreground">{label}</p>
                  <p className={`text-2xl font-bold tabular-nums mt-1 ${positive ? 'text-positive' : ''}`}>{value}</p>
                  {sub && <p className="text-[10px] text-muted-foreground">{sub}</p>}
                </div>
              ))}
            </div>
          </div>

          <div className="grid md:grid-cols-2 gap-4">
            <div className="bg-card border border-border rounded-lg p-4">
              <h3 className="text-sm font-semibold mb-3">With Film Context</h3>
              <div className="space-y-2 text-sm">
                <div className="flex justify-between"><span className="text-muted-foreground">Avg Edge</span><span className="font-medium tabular-nums text-positive">+{filmImpactData.withFilm.avgEdge}%</span></div>
                <div className="flex justify-between"><span className="text-muted-foreground">ROI</span><span className="font-medium tabular-nums text-positive">{filmImpactData.withFilm.roi}%</span></div>
                <div className="flex justify-between"><span className="text-muted-foreground">Win Rate</span><span className="font-medium tabular-nums text-positive">{filmImpactData.withFilm.winRate}%</span></div>
              </div>
            </div>
            <div className="bg-card border border-border rounded-lg p-4">
              <h3 className="text-sm font-semibold mb-3">Without Film Context</h3>
              <div className="space-y-2 text-sm">
                <div className="flex justify-between"><span className="text-muted-foreground">Avg Edge</span><span className="font-medium tabular-nums">+{filmImpactData.withoutFilm.avgEdge}%</span></div>
                <div className="flex justify-between"><span className="text-muted-foreground">ROI</span><span className="font-medium tabular-nums">{filmImpactData.withoutFilm.roi}%</span></div>
                <div className="flex justify-between"><span className="text-muted-foreground">Win Rate</span><span className="font-medium tabular-nums">{filmImpactData.withoutFilm.winRate}%</span></div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* EDGE DISCOVERY TAB */}
      {activeTab === 'discovery' && (
        <div className="space-y-4">
          <div className="bg-primary/5 border border-primary/20 rounded-lg p-4">
            <h3 className="text-sm font-semibold flex items-center gap-1.5 mb-1"><Zap className="w-4 h-4 text-primary" /> AI-Powered Edge Discovery</h3>
            <p className="text-xs text-muted-foreground">Recommendations based on your betting history and process quality</p>
          </div>

          <div className="space-y-3">
            {edgeDiscovery.map((e, i) => (
              <div key={i} className="bg-card border border-border rounded-lg p-4 hover:border-primary/20 transition-colors">
                <div className="flex items-center justify-between mb-2">
                  <div className="flex items-center gap-2">
                    <StatusBadge type={e.signal} />
                    <h4 className="text-sm font-semibold">{e.insight}</h4>
                  </div>
                  <span className="text-xs font-medium px-2.5 py-1 rounded border border-primary/20 bg-primary/5 text-primary">{e.action}</span>
                </div>
                <p className="text-xs text-muted-foreground leading-relaxed">{e.detail}</p>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
