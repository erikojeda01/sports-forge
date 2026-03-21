import { StatusBadge, ConfidenceBar, EdgeDisplay } from '@/components/StatusBadge';

const nflProps = [
  { id: '1', player: 'Patrick Mahomes', team: 'KC', prop: 'Pass Yards', line: 275.5, model: 288, edge: 3.8, confidence: 61, side: 'over', risk: 'medium' as const, recommendation: 'lean' as const, snapShare: '100%', targetShare: '-', book: 'FanDuel' },
  { id: '2', player: 'Tyreek Hill', team: 'MIA', prop: 'Receiving Yards', line: 72.5, model: 81, edge: 6.2, confidence: 67, side: 'over', risk: 'medium' as const, recommendation: 'lean' as const, snapShare: '92%', targetShare: '28%', book: 'DraftKings' },
  { id: '3', player: "Ja'Marr Chase", team: 'CIN', prop: 'Receptions', line: 5.5, model: 6.4, edge: 5.1, confidence: 63, side: 'over', risk: 'low' as const, recommendation: 'lean' as const, snapShare: '95%', targetShare: '31%', book: 'BetMGM' },
  { id: '4', player: 'Derrick Henry', team: 'BAL', prop: 'Rush Yards', line: 82.5, model: 89, edge: 4.5, confidence: 64, side: 'over', risk: 'low' as const, recommendation: 'lean' as const, snapShare: '68%', targetShare: '-', book: 'Caesars' },
];

export default function NFLDashboard() {
  return (
    <div className="space-y-6 max-w-[1400px]">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">NFL Dashboard</h1>
        <p className="text-sm text-muted-foreground mt-1">Off-season — Showing sample data structure</p>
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
                <th className="text-left p-3 font-medium">Team</th>
                <th className="text-left p-3 font-medium">Prop</th>
                <th className="text-left p-3 font-medium">Side</th>
                <th className="text-right p-3 font-medium">Line</th>
                <th className="text-right p-3 font-medium">Model</th>
                <th className="text-right p-3 font-medium">Edge</th>
                <th className="text-left p-3 font-medium">Conf</th>
                <th className="text-left p-3 font-medium">Snap%</th>
                <th className="text-left p-3 font-medium">Tgt%</th>
                <th className="text-left p-3 font-medium">Risk</th>
                <th className="text-left p-3 font-medium">Signal</th>
              </tr>
            </thead>
            <tbody>
              {nflProps.map((p) => (
                <tr key={p.id} className="border-b border-border/50 hover:bg-muted/30 transition-colors">
                  <td className="p-3 font-medium">{p.player}</td>
                  <td className="p-3 text-muted-foreground">{p.team}</td>
                  <td className="p-3 text-muted-foreground">{p.prop}</td>
                  <td className="p-3"><span className="text-positive">{p.side.toUpperCase()}</span></td>
                  <td className="p-3 text-right tabular-nums">{p.line}</td>
                  <td className="p-3 text-right tabular-nums font-medium">{p.model}</td>
                  <td className="p-3 text-right"><EdgeDisplay value={p.edge} /></td>
                  <td className="p-3"><ConfidenceBar value={p.confidence} /></td>
                  <td className="p-3 text-xs text-muted-foreground">{p.snapShare}</td>
                  <td className="p-3 text-xs text-muted-foreground">{p.targetShare}</td>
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
