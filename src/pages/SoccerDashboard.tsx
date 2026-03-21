import { StatusBadge, ConfidenceBar, EdgeDisplay } from '@/components/StatusBadge';

const soccerProps = [
  { id: '1', player: 'Erling Haaland', team: 'MCI', prop: 'Shots on Target', line: 1.5, model: 2.1, edge: 7.2, confidence: 69, side: 'over', role: 'Striker', book: 'FanDuel', risk: 'low' as const, recommendation: 'lean' as const },
  { id: '2', player: 'Mohamed Salah', team: 'LIV', prop: 'Shots', line: 2.5, model: 3.0, edge: 5.1, confidence: 64, side: 'over', role: 'RW', book: 'DraftKings', risk: 'medium' as const, recommendation: 'lean' as const },
];

export default function SoccerDashboard() {
  return (
    <div className="space-y-6 max-w-[1400px]">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Soccer Dashboard</h1>
        <p className="text-sm text-muted-foreground mt-1">Football prop research</p>
      </div>

      <div className="bg-card border border-border rounded-lg">
        <div className="p-4 border-b border-border">
          <h2 className="text-sm font-semibold">Player Prop Board</h2>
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
                <th className="text-left p-3 font-medium">Role</th>
                <th className="text-left p-3 font-medium">Risk</th>
                <th className="text-left p-3 font-medium">Signal</th>
              </tr>
            </thead>
            <tbody>
              {soccerProps.map((p) => (
                <tr key={p.id} className="border-b border-border/50 hover:bg-muted/30 transition-colors">
                  <td className="p-3 font-medium">{p.player}</td>
                  <td className="p-3 text-muted-foreground">{p.prop}</td>
                  <td className="p-3"><span className="text-positive">{p.side.toUpperCase()}</span></td>
                  <td className="p-3 text-right tabular-nums">{p.line}</td>
                  <td className="p-3 text-right tabular-nums font-medium">{p.model.toFixed(1)}</td>
                  <td className="p-3 text-right"><EdgeDisplay value={p.edge} /></td>
                  <td className="p-3"><ConfidenceBar value={p.confidence} /></td>
                  <td className="p-3 text-xs text-muted-foreground">{p.role}</td>
                  <td className="p-3"><StatusBadge type={p.risk} /></td>
                  <td className="p-3"><StatusBadge type={p.recommendation} /></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
