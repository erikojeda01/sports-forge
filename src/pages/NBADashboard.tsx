import { StatusBadge, ConfidenceBar, EdgeDisplay } from '@/components/StatusBadge';

const nbaGames = [
  { id: '1', away: 'BOS', home: 'MIA', time: '7:30 PM ET', injuries: ['Jimmy Butler (GTD — knee)'], propCount: 42 },
  { id: '2', away: 'DEN', home: 'LAL', time: '10:00 PM ET', injuries: ['Anthony Davis (Probable)'], propCount: 38 },
];

const nbaProps = [
  { id: '1', player: 'Jayson Tatum', team: 'BOS', prop: 'Points', line: 27.5, model: 29.8, edge: 5.2, confidence: 65, side: 'over' as const, book: 'DraftKings', minutes: 36.2, usage: 31.4, pace: 'Fast', risk: 'medium' as const, recommendation: 'lean' as const },
  { id: '2', player: 'Nikola Jokić', team: 'DEN', prop: 'PRA', line: 42.5, model: 45.1, edge: 4.8, confidence: 68, side: 'over' as const, book: 'FanDuel', minutes: 34.8, usage: 29.2, pace: 'Moderate', risk: 'low' as const, recommendation: 'lean' as const },
  { id: '3', player: 'Jaylen Brown', team: 'BOS', prop: 'Rebounds', line: 5.5, model: 6.2, edge: 6.1, confidence: 63, side: 'over' as const, book: 'BetMGM', minutes: 35.1, usage: 27.8, pace: 'Fast', risk: 'medium' as const, recommendation: 'lean' as const },
  { id: '4', player: 'Bam Adebayo', team: 'MIA', prop: 'Assists', line: 3.5, model: 4.2, edge: 7.3, confidence: 71, side: 'over' as const, book: 'Caesars', minutes: 34.5, usage: 22.1, pace: 'Moderate', risk: 'low' as const, recommendation: 'strong' as const },
  { id: '5', player: 'LeBron James', team: 'LAL', prop: 'Points', line: 25.5, model: 24.2, edge: -3.1, confidence: 38, side: 'under' as const, book: 'ESPN BET', minutes: 33.0, usage: 28.5, pace: 'Moderate', risk: 'high' as const, recommendation: 'pass' as const },
  { id: '6', player: 'Anthony Edwards', team: 'MIN', prop: 'Threes', line: 3.5, model: 3.1, edge: -2.8, confidence: 41, side: 'under' as const, book: 'DraftKings', minutes: 36.5, usage: 32.1, pace: 'Fast', risk: 'high' as const, recommendation: 'pass' as const },
];

export default function NBADashboard() {
  return (
    <div className="space-y-6 max-w-[1400px]">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">NBA Dashboard</h1>
        <p className="text-sm text-muted-foreground mt-1">{nbaGames.length} games today</p>
      </div>

      {/* Games */}
      <div className="grid md:grid-cols-2 gap-3">
        {nbaGames.map((g) => (
          <div key={g.id} className="bg-card border border-border rounded-lg p-4">
            <div className="flex items-center justify-between mb-2">
              <span className="text-xs text-muted-foreground">{g.time}</span>
              <span className="text-xs text-primary tabular-nums">{g.propCount} props</span>
            </div>
            <p className="font-semibold">{g.away} @ {g.home}</p>
            {g.injuries.map((inj, i) => (
              <p key={i} className="text-xs text-caution mt-1">{inj}</p>
            ))}
          </div>
        ))}
      </div>

      {/* Player Prop Board */}
      <div className="bg-card border border-border rounded-lg">
        <div className="flex items-center justify-between p-4 border-b border-border">
          <h2 className="text-sm font-semibold">Player Prop Board</h2>
          <div className="flex gap-2">
            {['All', 'Points', 'Rebounds', 'Assists', 'PRA', 'Threes'].map(f => (
              <button key={f} className="px-3 py-1 text-xs rounded-md bg-secondary text-secondary-foreground hover:bg-muted transition-colors">{f}</button>
            ))}
          </div>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-border text-xs text-muted-foreground">
                <th className="text-left p-3 font-medium">Player</th>
                <th className="text-left p-3 font-medium">Prop</th>
                <th className="text-left p-3 font-medium">Side</th>
                <th className="text-right p-3 font-medium">Line</th>
                <th className="text-right p-3 font-medium">Model</th>
                <th className="text-right p-3 font-medium">Edge</th>
                <th className="text-left p-3 font-medium">Conf</th>
                <th className="text-right p-3 font-medium">Min</th>
                <th className="text-right p-3 font-medium">USG%</th>
                <th className="text-left p-3 font-medium">Pace</th>
                <th className="text-left p-3 font-medium">Risk</th>
                <th className="text-left p-3 font-medium">Signal</th>
                <th className="text-left p-3 font-medium">Book</th>
              </tr>
            </thead>
            <tbody>
              {nbaProps.map((p) => (
                <tr key={p.id} className="border-b border-border/50 hover:bg-muted/30 transition-colors">
                  <td className="p-3 font-medium">{p.player}</td>
                  <td className="p-3 text-muted-foreground">{p.prop}</td>
                  <td className="p-3"><span className={p.side === 'over' ? 'text-positive' : 'text-negative'}>{p.side.toUpperCase()}</span></td>
                  <td className="p-3 text-right tabular-nums">{p.line}</td>
                  <td className="p-3 text-right tabular-nums font-medium">{p.model.toFixed(1)}</td>
                  <td className="p-3 text-right"><EdgeDisplay value={p.edge} /></td>
                  <td className="p-3"><ConfidenceBar value={p.confidence} /></td>
                  <td className="p-3 text-right tabular-nums text-muted-foreground">{p.minutes}</td>
                  <td className="p-3 text-right tabular-nums text-muted-foreground">{p.usage}%</td>
                  <td className="p-3 text-xs text-muted-foreground">{p.pace}</td>
                  <td className="p-3"><StatusBadge type={p.risk} /></td>
                  <td className="p-3"><StatusBadge type={p.recommendation} /></td>
                  <td className="p-3 text-xs text-muted-foreground">{p.book}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
