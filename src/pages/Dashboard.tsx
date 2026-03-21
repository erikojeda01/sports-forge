import { useState } from 'react';
import { ArrowUpRight, TrendingUp, TrendingDown, Minus, ChevronRight, ExternalLink, Zap, Eye, BarChart3, Info } from 'lucide-react';
import { Link } from 'react-router-dom';
import { LineChart, Line, XAxis, YAxis, ResponsiveContainer, Tooltip, AreaChart, Area } from 'recharts';
import { StatusBadge, ConfidenceBar, EdgeDisplay } from '@/components/StatusBadge';
import { PropDetailDrawer } from '@/components/mlb/PropDetailDrawer';
import { topProps, todaysGames, lineDiscrepancies, betHistory, analyticsData } from '@/lib/mock-data';
import type { Recommendation, RiskTier, BetStatus } from '@/lib/types';

const openBets = betHistory.filter(b => b.status === 'open');
const settledBets = betHistory.filter(b => b.status !== 'open');
const wins = settledBets.filter(b => b.status === 'win').length;
const losses = settledBets.filter(b => b.status === 'loss').length;
const pushes = settledBets.filter(b => b.status === 'push').length;
const totalPnl = settledBets.reduce((s, b) => s + (b.pnl || 0), 0);

const sortedProps = [...topProps].sort((a, b) => b.edge - a.edge);

function StatCard({ label, value, sub, trend }: { label: string; value: string; sub?: string; trend?: 'up' | 'down' | 'flat' }) {
  return (
    <div className="bg-card border border-border rounded-lg p-4">
      <p className="text-xs text-muted-foreground mb-1">{label}</p>
      <div className="flex items-end gap-2">
        <span className="text-xl font-semibold tabular-nums">{value}</span>
        {trend === 'up' && <TrendingUp className="h-4 w-4 text-positive" />}
        {trend === 'down' && <TrendingDown className="h-4 w-4 text-negative" />}
        {trend === 'flat' && <Minus className="h-4 w-4 text-muted-foreground" />}
      </div>
      {sub && <p className="text-xs text-muted-foreground mt-1">{sub}</p>}
    </div>
  );
}

export default function Dashboard() {
  const mlbGames = todaysGames.filter(g => g.sport === 'mlb');
  const nbaGames = todaysGames.filter(g => g.sport === 'nba');
  const [activeDrawer, setActiveDrawer] = useState<{ player: string; propType: string; data?: any } | null>(null);

  return (
    <div className="space-y-5 max-w-[1400px]">
      {activeDrawer && (
        <PropDetailDrawer
          player={activeDrawer.player}
          propType={activeDrawer.propType}
          data={activeDrawer.data}
          onClose={() => setActiveDrawer(null)}
        />
      )}

      <div>
        <h1 className="text-2xl font-bold tracking-tight">Dashboard</h1>
        <p className="text-sm text-muted-foreground mt-1">Today's overview and top opportunities</p>
      </div>

      {/* Summary Stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-3">
        <StatCard label="Open Bets" value={String(openBets.length)} sub={`$${openBets.reduce((s, b) => s + b.stake, 0)} at risk`} />
        <StatCard label="Win Rate" value={`${analyticsData.winRate}%`} trend="up" sub="Last 30 days" />
        <StatCard label="ROI" value={`${analyticsData.roi}%`} trend="up" />
        <StatCard label="Total P&L" value={`$${totalPnl.toFixed(0)}`} trend={totalPnl > 0 ? 'up' : 'down'} />
        <StatCard label="Avg CLV" value={`+${analyticsData.avgCLV}%`} trend="up" />
        <StatCard label="Record" value={`${wins}W-${losses}L-${pushes}P`} />
      </div>

      {/* ─── BEST EDGES TODAY ─── */}
      <section className="bg-card border border-border rounded-lg">
        <div className="flex items-center gap-2 p-4 border-b border-border">
          <Zap className="h-4 w-4 text-caution" />
          <h2 className="text-sm font-semibold">Best Edges Today</h2>
          <span className="text-[10px] text-muted-foreground tabular-nums bg-muted px-1.5 py-0.5 rounded">{sortedProps.length}</span>
          <div className="group relative ml-1">
            <Info className="h-3.5 w-3.5 text-muted-foreground cursor-help" />
            <div className="absolute left-1/2 -translate-x-1/2 top-6 z-50 w-80 rounded-lg border border-border bg-popover p-3 text-xs text-popover-foreground shadow-xl opacity-0 pointer-events-none group-hover:opacity-100 group-hover:pointer-events-auto transition-opacity duration-150">
              <p className="font-semibold mb-1.5">How Best Edges Work</p>
              <p className="text-muted-foreground leading-relaxed mb-2">Each row compares the sportsbook line vs. the model's projected outcome, showing expected edge, confidence, and risk level.</p>
              <p className="text-muted-foreground leading-relaxed mb-2"><span className="text-foreground font-medium">Edge %</span> = difference between model probability and implied odds probability.</p>
              <div className="space-y-1 text-muted-foreground">
                <p><span className="text-positive font-medium">Strong Play</span> — high edge + high confidence</p>
                <p><span className="text-caution font-medium">Lean</span> — moderate edge or higher uncertainty</p>
                <p><span className="text-muted-foreground font-medium">Pass</span> — no clear advantage or too much risk</p>
              </div>
              <p className="text-muted-foreground/70 mt-2 text-[10px]">Ranked by edge. Always review context before placing a bet.</p>
            </div>
          </div>
          <span className="text-[10px] text-muted-foreground ml-auto">All sports · ranked by edge</span>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-[13px]">
            <thead>
              <tr className="border-b border-border text-[10px] text-muted-foreground uppercase tracking-wider">
                <th className="text-left p-2.5 pl-4 font-medium">Signal</th>
                <th className="text-left p-2.5 font-medium">Sport</th>
                <th className="text-left p-2.5 font-medium">Player</th>
                <th className="text-left p-2.5 font-medium">Prop</th>
                <th className="text-center p-2.5 font-medium">Side</th>
                <th className="text-center p-2.5 font-medium border-l border-border/40">Line</th>
                <th className="text-center p-2.5 font-medium">Model</th>
                <th className="text-center p-2.5 font-medium">Edge</th>
                <th className="text-center p-2.5 font-medium border-l border-border/40">Conf</th>
                <th className="text-center p-2.5 font-medium">Risk</th>
                <th className="text-left p-2.5 font-medium border-l border-border/40">Book</th>
                <th className="text-center p-2.5 font-medium"></th>
              </tr>
            </thead>
            <tbody>
              {sortedProps.map((p) => (
                <tr key={p.id} className="border-b border-border/40 hover:bg-muted/30 transition-colors">
                  <td className="p-2.5 pl-4"><StatusBadge type={p.recommendation} /></td>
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
                    <span className={`tabular-nums font-bold ${p.confidence >= 75 ? 'text-positive' : p.confidence >= 60 ? 'text-foreground' : 'text-muted-foreground'}`}>
                      {p.confidence}
                    </span>
                  </td>
                  <td className="p-2.5 text-center"><StatusBadge type={p.riskTier} className="text-[9px]" /></td>
                  <td className="p-2.5 text-xs border-l border-border/40"><span className="text-primary font-medium">{p.sportsbook}</span></td>
                  <td className="p-2.5 text-center">
                    <button
                      onClick={() => setActiveDrawer({ player: p.player, propType: p.propType, data: p })}
                      className="p-1 rounded hover:bg-primary/10 transition-colors"
                    >
                      <ExternalLink className="h-3.5 w-3.5 text-primary" />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {/* Charts */}
      <div className="grid lg:grid-cols-2 gap-4">
        <div className="bg-card border border-border rounded-lg p-4">
          <h2 className="text-sm font-semibold mb-3">Bankroll Trend</h2>
          <ResponsiveContainer width="100%" height={180}>
            <AreaChart data={analyticsData.bankrollHistory}>
              <defs>
                <linearGradient id="bankGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="hsl(142,71%,45%)" stopOpacity={0.3} />
                  <stop offset="95%" stopColor="hsl(142,71%,45%)" stopOpacity={0} />
                </linearGradient>
              </defs>
              <XAxis dataKey="date" tick={{ fontSize: 10, fill: 'hsl(215,12%,50%)' }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fontSize: 10, fill: 'hsl(215,12%,50%)' }} axisLine={false} tickLine={false} domain={['dataMin - 200', 'dataMax + 200']} />
              <Tooltip contentStyle={{ background: 'hsl(222,22%,11%)', border: '1px solid hsl(220,14%,18%)', borderRadius: '6px', fontSize: 12 }} />
              <Area type="monotone" dataKey="value" stroke="hsl(142,71%,45%)" fill="url(#bankGrad)" strokeWidth={2} />
            </AreaChart>
          </ResponsiveContainer>
        </div>
        <div className="bg-card border border-border rounded-lg p-4">
          <h2 className="text-sm font-semibold mb-3">CLV Trend</h2>
          <ResponsiveContainer width="100%" height={180}>
            <LineChart data={analyticsData.clvHistory}>
              <XAxis dataKey="date" tick={{ fontSize: 10, fill: 'hsl(215,12%,50%)' }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fontSize: 10, fill: 'hsl(215,12%,50%)' }} axisLine={false} tickLine={false} />
              <Tooltip contentStyle={{ background: 'hsl(222,22%,11%)', border: '1px solid hsl(220,14%,18%)', borderRadius: '6px', fontSize: 12 }} />
              <Line type="monotone" dataKey="clv" stroke="hsl(38,90%,50%)" strokeWidth={2} dot={{ r: 3 }} />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Today's Slate */}
      <div>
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
      </div>

      {/* Open Bets */}
      <div className="bg-card border border-border rounded-lg">
        <div className="flex items-center justify-between p-4 border-b border-border">
          <h2 className="text-sm font-semibold">Open Bets</h2>
          <Link to="/tracker" className="text-xs text-primary hover:underline">View All</Link>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-border text-xs text-muted-foreground">
                <th className="text-left p-3 font-medium">Player</th>
                <th className="text-left p-3 font-medium">Prop</th>
                <th className="text-left p-3 font-medium">Side</th>
                <th className="text-right p-3 font-medium">Line</th>
                <th className="text-right p-3 font-medium">Odds</th>
                <th className="text-right p-3 font-medium">Stake</th>
                <th className="text-right p-3 font-medium">Edge</th>
                <th className="text-left p-3 font-medium">Confidence</th>
              </tr>
            </thead>
            <tbody>
              {openBets.map((b) => (
                <tr key={b.id} className="border-b border-border/50">
                  <td className="p-3 font-medium">{b.player}</td>
                  <td className="p-3 text-muted-foreground">{b.propType}</td>
                  <td className="p-3"><span className={b.side === 'over' ? 'text-positive' : 'text-negative'}>{b.side.toUpperCase()}</span></td>
                  <td className="p-3 text-right tabular-nums">{b.line}</td>
                  <td className="p-3 text-right tabular-nums">{b.odds > 0 ? `+${b.odds}` : b.odds}</td>
                  <td className="p-3 text-right tabular-nums">${b.stake}</td>
                  <td className="p-3 text-right"><EdgeDisplay value={b.edge} /></td>
                  <td className="p-3"><ConfidenceBar value={b.confidence} /></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Line Discrepancies */}
      <div className="bg-card border border-border rounded-lg">
        <div className="flex items-center justify-between p-4 border-b border-border">
          <h2 className="text-sm font-semibold">Sportsbook Line Discrepancies</h2>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-border text-xs text-muted-foreground">
                <th className="text-left p-3 font-medium">Player</th>
                <th className="text-left p-3 font-medium">Market</th>
                <th className="text-right p-3 font-medium">Best Over</th>
                <th className="text-left p-3 font-medium">Book</th>
                <th className="text-right p-3 font-medium">Best Under</th>
                <th className="text-left p-3 font-medium">Book</th>
                <th className="text-right p-3 font-medium">Consensus</th>
                <th className="text-left p-3 font-medium">Movement</th>
              </tr>
            </thead>
            <tbody>
              {lineDiscrepancies.map((ld) => (
                <tr key={ld.id} className="border-b border-border/50 hover:bg-muted/30 transition-colors">
                  <td className="p-3 font-medium">{ld.player}</td>
                  <td className="p-3 text-muted-foreground">{ld.market}</td>
                  <td className="p-3 text-right tabular-nums text-positive">{ld.bestOver.line}</td>
                  <td className="p-3 text-xs text-primary font-medium">{ld.bestOver.book}</td>
                  <td className="p-3 text-right tabular-nums text-negative">{ld.bestUnder.line}</td>
                  <td className="p-3 text-xs text-primary font-medium">{ld.bestUnder.book}</td>
                  <td className="p-3 text-right tabular-nums">{ld.consensus}</td>
                  <td className="p-3">
                    {ld.movement === 'up' && <TrendingUp className="h-3.5 w-3.5 text-positive" />}
                    {ld.movement === 'down' && <TrendingDown className="h-3.5 w-3.5 text-negative" />}
                    {ld.movement === 'stable' && <Minus className="h-3.5 w-3.5 text-muted-foreground" />}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
