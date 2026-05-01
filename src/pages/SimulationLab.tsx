import { useState } from 'react';
import { toast } from 'sonner';
import { BarChart, Bar, XAxis, YAxis, ResponsiveContainer, Tooltip, CartesianGrid, AreaChart, Area } from 'recharts';
import { sampleSimulation } from '@/lib/mock-data';
import { ConfidenceBar, EdgeDisplay, StatusBadge } from '@/components/StatusBadge';
import { HelpTip } from '@/components/HelpTip';
import { Sliders, Save, RotateCcw, ChevronDown, ChevronUp, TrendingUp, TrendingDown, AlertTriangle, Zap, Target } from 'lucide-react';

const tooltipStyle = { background: 'hsl(222,22%,11%)', border: '1px solid hsl(220,14%,18%)', borderRadius: '6px', fontSize: 12 };
const tickStyle = { fontSize: 10, fill: 'hsl(215,12%,50%)' };

interface Scenario {
  id: string; name: string; adjustments: Record<string, number>;
  hitRate: number; ev: number; confidence: number; mean: number;
}

const baseScenarios: Scenario[] = [
  { id: 'base', name: 'Baseline', adjustments: {}, hitRate: 64.7, ev: 14.52, confidence: 78, mean: 2.14 },
  { id: 'bullpen', name: 'Weak Bullpen', adjustments: { bullpenImpact: +0.15 }, hitRate: 68.2, ev: 18.90, confidence: 81, mean: 2.31 },
  { id: 'rain', name: 'Rain Delay Risk', adjustments: { weatherImpact: -0.2, pitchCount: -10 }, hitRate: 58.1, ev: 6.20, confidence: 62, mean: 1.88 },
  { id: 'lineup', name: 'Lineup Downgrade', adjustments: { battingOrder: -1, protection: -0.1 }, hitRate: 56.3, ev: 3.80, confidence: 55, mean: 1.79 },
  { id: 'platoon', name: 'Platoon Advantage', adjustments: { platoonBoost: +0.25 }, hitRate: 71.4, ev: 24.10, confidence: 85, mean: 2.48 },
];

const savedSims = [
  { id: 's1', date: '2026-03-20', player: 'Juan Soto', prop: 'Total Bases O1.5', result: 'Win', hitRate: 63.2, ev: 12.8 },
  { id: 's2', date: '2026-03-19', player: 'Spencer Strider', prop: 'Strikeouts O7.5', result: 'Win', hitRate: 71.4, ev: 21.3 },
  { id: 's3', date: '2026-03-18', player: 'Yordan Alvarez', prop: 'H+R+RBI O2.5', result: 'Loss', hitRate: 53.8, ev: 3.8 },
  { id: 's4', date: '2026-03-17', player: 'Pete Alonso', prop: 'Total Bases O1.5', result: 'Push', hitRate: 57.6, ev: 5.2 },
];

const sensitivityFactors = [
  { factor: 'Batting Order Position', baseImpact: '+0.3 TB', sensitivity: 'High', direction: 'up' as const },
  { factor: 'Pitcher Handedness (LHP)', baseImpact: '+0.18 TB', sensitivity: 'High', direction: 'up' as const },
  { factor: 'Wind Out to RF', baseImpact: '+0.12 TB', sensitivity: 'Medium', direction: 'up' as const },
  { factor: 'Park Factor (Fenway)', baseImpact: '+0.08 TB', sensitivity: 'Low', direction: 'up' as const },
  { factor: 'Pitch Count Risk', baseImpact: '-0.15 TB', sensitivity: 'Medium', direction: 'down' as const },
  { factor: 'Bullpen Quality', baseImpact: '+0.05 TB', sensitivity: 'Low', direction: 'up' as const },
];

const keyDrivers = [
  { driver: 'LHP matchup — career .648 SLG vs lefties', impact: 38, direction: 'positive' as const },
  { driver: 'Batting 2nd — guaranteed 4+ PAs', impact: 22, direction: 'positive' as const },
  { driver: 'Fenway wind out to RF', impact: 15, direction: 'positive' as const },
  { driver: 'Paxton short leash — bullpen exposure', impact: 12, direction: 'positive' as const },
  { driver: 'Cold weather hitting suppression', impact: -8, direction: 'negative' as const },
  { driver: 'Cole on mound — game pace slower', impact: -5, direction: 'negative' as const },
];

export default function SimulationLab() {
  const [runs] = useState(1000);
  const [activeScenario, setActiveScenario] = useState('base');
  const [showSaved, setShowSaved] = useState(false);
  const sim = sampleSimulation;
  const scenario = baseScenarios.find(s => s.id === activeScenario) || baseScenarios[0];

  // Adjustable parameters
  const [adjustments, setAdjustments] = useState({
    roleReduction: 0, paceChange: 0, injuryLimit: 0, blowoutRisk: 0,
    weatherImpact: 0, bullpenImpact: 0, battingOrder: 0, matchupAdj: 0,
  });

  const adjustmentLabels = [
    { key: 'roleReduction', label: 'Role Reduction', min: -3, max: 0 },
    { key: 'paceChange', label: 'Pace Change', min: -2, max: 2 },
    { key: 'weatherImpact', label: 'Weather Impact', min: -3, max: 1 },
    { key: 'bullpenImpact', label: 'Bullpen Impact', min: -1, max: 2 },
    { key: 'battingOrder', label: 'Batting Order Δ', min: -3, max: 3 },
    { key: 'matchupAdj', label: 'Matchup Adj', min: -2, max: 3 },
  ];

  return (
    <div className="space-y-3 sm:space-y-5 max-w-[1800px]">
      {/* Beta Preview Banner */}
      <div className="bg-caution/5 border border-caution/20 rounded-lg px-3 sm:px-4 py-3 flex flex-col sm:flex-row items-start gap-3">
        <AlertTriangle className="h-4 w-4 text-caution shrink-0 mt-0.5" />
        <div className="min-w-0">
          <p className="text-xs sm:text-sm font-semibold text-caution">Beta Preview</p>
          <p className="text-[10px] sm:text-[11px] text-muted-foreground">Simulation engine is in development. Results shown are sample data — real Monte Carlo simulations coming soon.</p>
        </div>
      </div>

      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
        <div>
          <h1 className="text-lg sm:text-2xl font-bold tracking-tight">Simulation Lab</h1>
          <p className="text-xs sm:text-sm text-muted-foreground mt-1">Monte Carlo scenario testing & probability workspace</p>
        </div>
        <div className="flex flex-col sm:flex-row gap-2 shrink-0 w-full sm:w-auto">
          <button onClick={() => setShowSaved(!showSaved)}
            className="px-3 sm:px-4 py-2 text-xs sm:text-sm font-medium rounded-md bg-secondary text-secondary-foreground hover:bg-muted transition-colors flex items-center justify-center gap-1.5">
            <Save className="w-3.5 h-3.5" /> <span className="hidden sm:inline">Saved</span> ({savedSims.length})
          </button>
          <button
            onClick={() => {
              toast.loading('Running simulation…', { id: 'sim', description: `${runs.toLocaleString()} iterations · ${scenario.name} scenario` });
              setTimeout(() => {
                toast.success('Simulation complete', { id: 'sim', description: `Preview mode — real simulations coming soon. Hit rate: ${scenario.hitRate}% · EV: +$${scenario.ev.toFixed(2)} per $100` });
              }, 1500);
            }}
            className="px-3 sm:px-4 py-2 text-xs sm:text-sm font-medium rounded-md bg-primary text-primary-foreground hover:bg-primary/90 transition-colors">
            Run Simulation
          </button>
        </div>
      </div>

      {/* Saved Simulations - Mobile responsive */}
      {showSaved && (
        <div className="bg-card border border-border rounded-lg overflow-hidden">
          <div className="p-2 sm:p-3 border-b border-border">
            <h2 className="text-xs sm:text-sm font-semibold">Saved Simulations</h2>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-[11px] sm:text-sm whitespace-nowrap">
              <thead>
                <tr className="border-b border-border text-[9px] uppercase tracking-wider text-muted-foreground">
                  <th className="text-left p-2 sm:p-3 font-medium">Date</th>
                  <th className="text-left p-2 sm:p-3 font-medium">Player</th>
                  <th className="text-left p-2 sm:p-3 font-medium">Prop</th>
                  <th className="text-right p-2 sm:p-3 font-medium">Hit Rate</th>
                  <th className="text-right p-2 sm:p-3 font-medium">EV</th>
                  <th className="text-left p-2 sm:p-3 font-medium">Result</th>
                </tr>
              </thead>
              <tbody>
                {savedSims.map(s => (
                  <tr key={s.id} className="border-b border-border/50 hover:bg-muted/30 cursor-pointer transition-colors">
                    <td className="p-2 sm:p-3 text-[11px] sm:text-xs text-muted-foreground tabular-nums">{s.date}</td>
                    <td className="p-2 sm:p-3 font-medium">{s.player}</td>
                    <td className="p-2 sm:p-3 text-muted-foreground">{s.prop}</td>
                    <td className="p-2 sm:p-3 text-right tabular-nums text-positive">{s.hitRate}%</td>
                    <td className="p-2 sm:p-3 text-right tabular-nums text-positive">+${s.ev.toFixed(2)}</td>
                    <td className="p-2 sm:p-3"><StatusBadge type={s.result.toLowerCase() as any} /></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Main Grid - Stack on mobile */}
      <div className="grid lg:grid-cols-12 gap-3 sm:gap-4">
        {/* Left Panel: Inputs - Scrollable cards on mobile */}
        <div className="lg:col-span-3 space-y-3 sm:space-y-4">
          {/* Parameters */}
          <div className="bg-card border border-border rounded-lg p-3 sm:p-4 space-y-3">
            <h2 className="text-xs sm:text-sm font-semibold flex items-center gap-1.5"><Target className="w-3.5 h-3.5 text-primary shrink-0" /> <span>Simulation Parameters</span> <HelpTip term="simulation" /></h2>
            {[
              { label: 'Sport', value: 'MLB' },
              { label: 'Player', value: 'Aaron Judge' },
              { label: 'Prop Type', value: 'Total Bases' },
              { label: 'Line', value: '1.5' },
              { label: 'Sportsbook', value: 'FanDuel' },
              { label: 'Odds', value: '-130' },
              { label: 'Projection', value: '2.14' },
              { label: 'Volatility', value: 'Medium' },
              { label: 'Matchup Adj.', value: '+0.3 (vs LHP)' },
              { label: 'Runs', value: `${runs.toLocaleString()}` },
            ].map(({ label, value }) => (
              <div key={label} className="flex items-center justify-between">
                <span className="text-xs text-muted-foreground">{label}</span>
                <span className="text-sm font-medium tabular-nums">{value}</span>
              </div>
            ))}
          </div>

          {/* Scenario Adjustments */}
          <div className="bg-card border border-border rounded-lg p-3 sm:p-4 space-y-3">
            <h2 className="text-xs sm:text-sm font-semibold flex items-center gap-1.5"><Sliders className="w-3.5 h-3.5 text-primary shrink-0" /> Scenario Adjustments</h2>
            {adjustmentLabels.map(({ key, label, min, max }) => (
              <div key={key} className="space-y-1">
                <div className="flex justify-between">
                  <span className="text-xs text-muted-foreground">{label}</span>
                  <span className="text-xs tabular-nums font-medium">
                    {(adjustments as any)[key] > 0 ? '+' : ''}{(adjustments as any)[key]}
                  </span>
                </div>
                <input type="range" min={min} max={max} value={(adjustments as any)[key]}
                  onChange={e => setAdjustments(prev => ({ ...prev, [key]: parseInt(e.target.value) }))}
                  className="w-full h-1.5 appearance-none bg-muted rounded-full cursor-pointer [&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:w-3 [&::-webkit-slider-thumb]:h-3 [&::-webkit-slider-thumb]:rounded-full [&::-webkit-slider-thumb]:bg-primary" />
              </div>
            ))}
            <button onClick={() => setAdjustments({ roleReduction: 0, paceChange: 0, injuryLimit: 0, blowoutRisk: 0, weatherImpact: 0, bullpenImpact: 0, battingOrder: 0, matchupAdj: 0 })}
              className="w-full mt-2 px-3 py-1.5 text-xs font-medium rounded-md bg-secondary text-secondary-foreground hover:bg-muted transition-colors flex items-center justify-center gap-1.5">
              <RotateCcw className="w-3 h-3" /> Reset
            </button>
          </div>

          {/* Quick Scenarios */}
          <div className="bg-card border border-border rounded-lg p-3 sm:p-4 space-y-2">
            <h2 className="text-xs sm:text-sm font-semibold mb-1">Quick Scenarios</h2>
            {baseScenarios.map(s => (
              <button key={s.id} onClick={() => setActiveScenario(s.id)}
                className={`w-full text-left px-3 py-2 text-xs rounded-md transition-colors ${activeScenario === s.id ? 'bg-primary/10 border border-primary/30 text-primary' : 'bg-secondary hover:bg-muted text-muted-foreground'}`}>
                <div className="flex justify-between items-center">
                  <span className="font-medium">{s.name}</span>
                  <span className="tabular-nums">{s.hitRate}%</span>
                </div>
              </button>
            ))}
          </div>
        </div>

        {/* Right Panel: Results */}
        <div className="lg:col-span-9 space-y-3 sm:space-y-4">
          {/* Scenario Comparison Bar */}
          <div className="bg-card border border-border rounded-lg p-3 sm:p-4">
            <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between mb-3 gap-2">
              <h2 className="text-xs sm:text-sm font-semibold">Baseline vs {scenario.name}</h2>
              <StatusBadge type={scenario.hitRate >= 60 ? 'strong' : scenario.hitRate >= 50 ? 'lean' : 'pass'} />
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-2 md:grid-cols-4 gap-2 sm:gap-4">
              {[
                { label: 'Hit Rate', base: '64.7%', adjusted: `${scenario.hitRate}%`, delta: scenario.hitRate - 64.7, positive: scenario.hitRate >= 64.7 },
                { label: 'EV per $100', base: '+$14.52', adjusted: `+$${scenario.ev.toFixed(2)}`, delta: scenario.ev - 14.52, positive: scenario.ev >= 14.52 },
                { label: 'Confidence', base: '78', adjusted: scenario.confidence.toString(), delta: scenario.confidence - 78, positive: scenario.confidence >= 78 },
                { label: 'Mean Result', base: '2.14', adjusted: scenario.mean.toFixed(2), delta: scenario.mean - 2.14, positive: scenario.mean >= 2.14 },
              ].map(({ label, base, adjusted, delta, positive }) => (
                <div key={label} className="bg-muted/20 rounded-lg p-2 sm:p-3">
                  <p className="text-[9px] sm:text-[10px] uppercase tracking-wider text-muted-foreground">{label}</p>
                  <div className="flex items-baseline gap-2 mt-1">
                    <span className="text-base sm:text-lg font-semibold tabular-nums">{adjusted}</span>
                    {activeScenario !== 'base' && (
                      <span className={`text-xs tabular-nums ${positive ? 'text-positive' : 'text-negative'}`}>
                        {delta > 0 ? '▲' : '▼'} {Math.abs(delta).toFixed(1)}
                      </span>
                    )}
                  </div>
                  <p className="text-[9px] sm:text-[10px] text-muted-foreground mt-0.5">Base: {base}</p>
                </div>
              ))}
            </div>
          </div>

          {/* Distribution Chart */}
          <div className="bg-card border border-border rounded-lg p-3 sm:p-4">
            <h2 className="text-xs sm:text-sm font-semibold mb-3">Simulation Distribution ({runs.toLocaleString()} runs)</h2>
            <ResponsiveContainer width="100%" height={180}>
              <BarChart data={sim.distribution}>
                <CartesianGrid strokeDasharray="3 3" stroke="hsl(220,14%,18%)" />
                <XAxis dataKey="value" tick={tickStyle} axisLine={false} tickLine={false} label={{ value: 'Total Bases', position: 'insideBottom', offset: -5, style: { fontSize: 10, fill: 'hsl(215,12%,50%)' } }} />
                <YAxis tick={tickStyle} axisLine={false} tickLine={false} />
                <Tooltip contentStyle={tooltipStyle} />
                <Bar dataKey="count" fill="hsl(152,56%,38%)" radius={[3, 3, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>

          {/* Summary Stats + Percentiles */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3 sm:gap-4">
            <div className="bg-card border border-border rounded-lg p-3 sm:p-4">
              <h2 className="text-xs sm:text-sm font-semibold mb-3">Analysis Summary</h2>
              <div className="space-y-2 text-sm">
                {[
                  { k: `Over ${sim.distribution[0] ? '1.5' : ''} Probability`, v: `${scenario.hitRate}%`, cls: 'text-positive font-semibold' },
                  { k: 'Implied Probability (Odds)', v: '56.5%', cls: '' },
                  { k: 'Edge', v: `+${(scenario.hitRate - 56.5).toFixed(1)}%`, cls: 'text-positive font-semibold' },
                  { k: 'Expected Value', v: `+$${scenario.ev.toFixed(2)} per $100`, cls: 'text-positive' },
                  { k: 'Likely Outcome Range', v: '1–3 Total Bases', cls: '' },
                  { k: 'Volatility', v: 'Medium', cls: 'text-caution' },
                ].map(({ k, v, cls }) => (
                  <div key={k} className="flex justify-between">
                    <span className="text-muted-foreground">{k}</span>
                    <span className={`font-medium tabular-nums ${cls}`}>{v}</span>
                  </div>
                ))}
                <div className="flex justify-between items-center pt-1">
                  <span className="text-muted-foreground">Confidence</span>
                  <ConfidenceBar value={scenario.confidence} />
                </div>
              </div>
            </div>

            <div className="bg-card border border-border rounded-lg p-3 sm:p-4">
              <h2 className="text-xs sm:text-sm font-semibold mb-3">Percentile Bands</h2>
              <div className="grid grid-cols-2 gap-2 sm:gap-4 mb-4">
                {[
                  { label: 'P10 (Floor)', value: sim.p10 },
                  { label: 'P25', value: sim.p25 },
                  { label: 'P75', value: sim.p75 },
                  { label: 'P90 (Ceiling)', value: sim.p90 },
                ].map(({ label, value }) => (
                  <div key={label} className="text-center bg-muted/20 rounded-lg p-2">
                    <p className="text-[10px] text-muted-foreground">{label}</p>
                    <p className="text-lg font-semibold tabular-nums mt-0.5">{value}</p>
                  </div>
                ))}
              </div>
              <div className="h-3 rounded-full bg-muted relative overflow-hidden">
                <div className="absolute h-full bg-negative/30 rounded-l-full" style={{ left: '0%', width: '10%' }} />
                <div className="absolute h-full bg-caution/30" style={{ left: '10%', width: '15%' }} />
                <div className="absolute h-full bg-positive/30" style={{ left: '25%', width: '50%' }} />
                <div className="absolute h-full bg-caution/30" style={{ left: '75%', width: '15%' }} />
                <div className="absolute h-full bg-positive/20 rounded-r-full" style={{ left: '90%', width: '10%' }} />
                <div className="absolute top-0 h-full w-0.5 bg-primary" style={{ left: `${(sim.mean / 7) * 100}%` }} />
              </div>
              <div className="flex justify-between mt-1 text-[10px] text-muted-foreground">
                <span>Floor: {sim.p10}</span>
                <span>Mean: {sim.mean.toFixed(1)}</span>
                <span>Ceiling: {sim.p90}</span>
              </div>
            </div>
          </div>

          {/* Sensitivity Analysis + Key Drivers */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3 sm:gap-4">
            <div className="bg-card border border-border rounded-lg p-3 sm:p-4">
              <h2 className="text-xs sm:text-sm font-semibold mb-3 flex items-center gap-1.5"><Sliders className="w-3.5 h-3.5 text-primary shrink-0" /> Sensitivity Analysis</h2>
              <div className="space-y-2">
                {sensitivityFactors.map((f, i) => (
                  <div key={i} className="flex items-center justify-between text-sm">
                    <span className="text-xs text-muted-foreground flex-1">{f.factor}</span>
                    <span className={`text-xs tabular-nums font-medium mr-3 ${f.direction === 'up' ? 'text-positive' : 'text-negative'}`}>{f.baseImpact}</span>
                    <StatusBadge type={f.sensitivity === 'High' ? 'high' : f.sensitivity === 'Medium' ? 'medium' : 'low'} label={f.sensitivity} />
                  </div>
                ))}
              </div>
            </div>

            <div className="bg-card border border-border rounded-lg p-3 sm:p-4">
              <h2 className="text-xs sm:text-sm font-semibold mb-3 flex items-center gap-1.5"><Zap className="w-3.5 h-3.5 text-primary shrink-0" /> Key Drivers of Outcome</h2>
              <div className="space-y-2">
                {keyDrivers.map((d, i) => (
                  <div key={i} className="flex items-center gap-2">
                    <div className={`w-1 h-6 rounded-full ${d.direction === 'positive' ? 'bg-positive' : 'bg-negative'}`} />
                    <div className="flex-1">
                      <p className="text-xs text-muted-foreground">{d.driver}</p>
                    </div>
                    <div className={`flex items-center gap-1 text-xs font-medium tabular-nums ${d.direction === 'positive' ? 'text-positive' : 'text-negative'}`}>
                      {d.direction === 'positive' ? <TrendingUp className="w-3 h-3" /> : <TrendingDown className="w-3 h-3" />}
                      {d.impact > 0 ? '+' : ''}{d.impact}%
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Assumptions + Notes */}
          <div className="bg-card border border-border rounded-lg p-3 sm:p-4">
            <h2 className="text-xs sm:text-sm font-semibold mb-3 flex items-center gap-1.5"><AlertTriangle className="w-3.5 h-3.5 text-caution shrink-0" /> Key Assumptions & Uncertainty</h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-2 sm:gap-3">
              {[
                { assumption: 'Batting 2nd in order', confidence: 'Confirmed', color: 'text-positive' },
                { assumption: 'Paxton starts (LHP)', confidence: 'Confirmed', color: 'text-positive' },
                { assumption: 'Wind out to RF continues', confidence: 'Moderate', color: 'text-caution' },
                { assumption: 'No late scratch', confidence: 'Likely', color: 'text-positive' },
                { assumption: 'Normal pitch count', confidence: 'Moderate', color: 'text-caution' },
                { assumption: 'BOS bullpen availability', confidence: 'Uncertain', color: 'text-negative' },
              ].map((a, i) => (
                <div key={i} className="flex items-center justify-between bg-muted/20 rounded px-3 py-2">
                  <span className="text-xs text-muted-foreground">{a.assumption}</span>
                  <span className={`text-[10px] font-medium ${a.color}`}>{a.confidence}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
