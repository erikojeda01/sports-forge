import { useState } from 'react';
import { BarChart, Bar, XAxis, YAxis, ResponsiveContainer, Tooltip, CartesianGrid } from 'recharts';
import { sampleSimulation } from '@/lib/mock-data';
import { ConfidenceBar } from '@/components/StatusBadge';

export default function SimulationLab() {
  const [runs] = useState(1000);
  const sim = sampleSimulation;

  return (
    <div className="space-y-6 max-w-[1400px]">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Simulation Lab</h1>
        <p className="text-sm text-muted-foreground mt-1">Monte Carlo simulation engine for prop analysis</p>
      </div>

      {/* Input Panel */}
      <div className="grid lg:grid-cols-3 gap-4">
        <div className="lg:col-span-1 bg-card border border-border rounded-lg p-4 space-y-4">
          <h2 className="text-sm font-semibold mb-2">Simulation Parameters</h2>
          <div className="space-y-3">
            {[
              { label: 'Sport', value: 'MLB' },
              { label: 'Player', value: 'Aaron Judge' },
              { label: 'Prop Type', value: 'Total Bases' },
              { label: 'Line', value: '1.5' },
              { label: 'Sportsbook', value: 'FanDuel' },
              { label: 'Baseline Projection', value: '2.14' },
              { label: 'Volatility', value: 'Medium' },
              { label: 'Matchup Adj.', value: '+0.3 (vs LHP)' },
              { label: 'Simulations', value: `${runs.toLocaleString()}` },
            ].map(({ label, value }) => (
              <div key={label} className="flex items-center justify-between">
                <span className="text-xs text-muted-foreground">{label}</span>
                <span className="text-sm font-medium tabular-nums">{value}</span>
              </div>
            ))}
          </div>
          <button className="w-full mt-4 px-4 py-2.5 text-sm font-medium rounded-md bg-primary text-primary-foreground hover:bg-primary/90 transition-colors">
            Run Simulation
          </button>
        </div>

        {/* Results */}
        <div className="lg:col-span-2 space-y-4">
          {/* Distribution Chart */}
          <div className="bg-card border border-border rounded-lg p-4">
            <h2 className="text-sm font-semibold mb-3">Simulation Distribution ({runs.toLocaleString()} runs)</h2>
            <ResponsiveContainer width="100%" height={240}>
              <BarChart data={sim.distribution}>
                <CartesianGrid strokeDasharray="3 3" stroke="hsl(220,14%,18%)" />
                <XAxis dataKey="value" tick={{ fontSize: 11, fill: 'hsl(215,12%,50%)' }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fontSize: 11, fill: 'hsl(215,12%,50%)' }} axisLine={false} tickLine={false} />
                <Tooltip contentStyle={{ background: 'hsl(222,22%,11%)', border: '1px solid hsl(220,14%,18%)', borderRadius: '6px', fontSize: 12 }} />
                <Bar dataKey="count" fill="hsl(152,56%,38%)" radius={[3, 3, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>

          {/* Summary Stats */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
            {[
              { label: 'Mean', value: sim.mean.toFixed(2) },
              { label: 'Median', value: sim.median.toFixed(1) },
              { label: 'Over Rate', value: `${sim.overRate}%`, positive: true },
              { label: 'Under Rate', value: `${sim.underRate}%` },
            ].map(({ label, value, positive }) => (
              <div key={label} className="bg-card border border-border rounded-lg p-3">
                <p className="text-xs text-muted-foreground">{label}</p>
                <p className={`text-lg font-semibold tabular-nums mt-1 ${positive ? 'text-positive' : ''}`}>{value}</p>
              </div>
            ))}
          </div>

          {/* Percentile Bands */}
          <div className="bg-card border border-border rounded-lg p-4">
            <h2 className="text-sm font-semibold mb-3">Percentile Bands</h2>
            <div className="grid grid-cols-4 gap-4">
              {[
                { label: 'P10', value: sim.p10 },
                { label: 'P25', value: sim.p25 },
                { label: 'P75', value: sim.p75 },
                { label: 'P90', value: sim.p90 },
              ].map(({ label, value }) => (
                <div key={label} className="text-center">
                  <p className="text-xs text-muted-foreground">{label}</p>
                  <p className="text-lg font-semibold tabular-nums mt-1">{value}</p>
                </div>
              ))}
            </div>
          </div>

          {/* EV & Probability */}
          <div className="bg-card border border-border rounded-lg p-4">
            <h2 className="text-sm font-semibold mb-3">Analysis Summary</h2>
            <div className="space-y-2 text-sm">
              <div className="flex justify-between">
                <span className="text-muted-foreground">Over 1.5 Probability</span>
                <span className="font-medium text-positive tabular-nums">64.7%</span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">Implied Probability (Odds)</span>
                <span className="font-medium tabular-nums">56.5%</span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">Edge</span>
                <span className="font-medium text-positive tabular-nums">+8.2%</span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">Expected Value</span>
                <span className="font-medium text-positive tabular-nums">+$14.52 per $100</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-muted-foreground">Confidence</span>
                <ConfidenceBar value={78} />
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">Likely Outcome Range</span>
                <span className="font-medium tabular-nums">1–3 Total Bases</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
