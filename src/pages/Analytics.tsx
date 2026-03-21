import { BarChart, Bar, LineChart, Line, XAxis, YAxis, ResponsiveContainer, Tooltip, CartesianGrid, AreaChart, Area } from 'recharts';
import { analyticsData } from '@/lib/mock-data';

const tooltipStyle = { background: 'hsl(222,22%,11%)', border: '1px solid hsl(220,14%,18%)', borderRadius: '6px', fontSize: 12 };
const tickStyle = { fontSize: 10, fill: 'hsl(215,12%,50%)' };

export default function Analytics() {
  return (
    <div className="space-y-6 max-w-[1400px]">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Analytics</h1>
        <p className="text-sm text-muted-foreground mt-1">Performance analysis and decision quality metrics</p>
      </div>

      {/* Top Stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-3">
        {[
          { label: 'Total Bets', value: analyticsData.totalBets },
          { label: 'Win Rate', value: `${analyticsData.winRate}%`, positive: true },
          { label: 'ROI', value: `${analyticsData.roi}%`, positive: true },
          { label: 'Total P&L', value: `$${analyticsData.totalPnl.toFixed(0)}`, positive: true },
          { label: 'Avg Edge', value: `+${analyticsData.avgEdge}%` },
          { label: 'Avg CLV', value: `+${analyticsData.avgCLV}%`, positive: true },
        ].map(({ label, value, positive }) => (
          <div key={label} className="bg-card border border-border rounded-lg p-4">
            <p className="text-xs text-muted-foreground">{label}</p>
            <p className={`text-xl font-semibold tabular-nums mt-1 ${positive ? 'text-positive' : ''}`}>{value}</p>
          </div>
        ))}
      </div>

      {/* Charts Row */}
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

      {/* Performance by Sport */}
      <div className="grid lg:grid-cols-2 gap-4">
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

        <div className="bg-card border border-border rounded-lg">
          <div className="p-4 border-b border-border">
            <h2 className="text-sm font-semibold">Performance by Sport</h2>
          </div>
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-border text-xs text-muted-foreground">
                <th className="text-left p-3 font-medium">Sport</th>
                <th className="text-right p-3 font-medium">Bets</th>
                <th className="text-right p-3 font-medium">Win%</th>
                <th className="text-right p-3 font-medium">ROI</th>
                <th className="text-right p-3 font-medium">P&L</th>
              </tr>
            </thead>
            <tbody>
              {analyticsData.bySport.map((s) => (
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
      </div>

      {/* Prop Type + Confidence Tier */}
      <div className="grid lg:grid-cols-2 gap-4">
        <div className="bg-card border border-border rounded-lg">
          <div className="p-4 border-b border-border">
            <h2 className="text-sm font-semibold">Performance by Prop Type</h2>
          </div>
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-border text-xs text-muted-foreground">
                <th className="text-left p-3 font-medium">Prop Type</th>
                <th className="text-right p-3 font-medium">Bets</th>
                <th className="text-right p-3 font-medium">Win%</th>
                <th className="text-right p-3 font-medium">ROI</th>
              </tr>
            </thead>
            <tbody>
              {analyticsData.byPropType.map((p) => (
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
          <div className="p-4 border-b border-border">
            <h2 className="text-sm font-semibold">Confidence Calibration</h2>
            <p className="text-xs text-muted-foreground mt-1">Higher confidence should yield better results</p>
          </div>
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-border text-xs text-muted-foreground">
                <th className="text-left p-3 font-medium">Confidence Tier</th>
                <th className="text-right p-3 font-medium">Bets</th>
                <th className="text-right p-3 font-medium">Win%</th>
                <th className="text-right p-3 font-medium">ROI</th>
              </tr>
            </thead>
            <tbody>
              {analyticsData.byConfidence.map((c) => (
                <tr key={c.tier} className="border-b border-border/50">
                  <td className="p-3 font-medium">{c.tier}</td>
                  <td className="p-3 text-right tabular-nums text-muted-foreground">{c.bets}</td>
                  <td className="p-3 text-right tabular-nums">{c.winRate}%</td>
                  <td className={`p-3 text-right tabular-nums font-medium ${c.roi > 0 ? 'text-positive' : 'text-negative'}`}>{c.roi}%</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
