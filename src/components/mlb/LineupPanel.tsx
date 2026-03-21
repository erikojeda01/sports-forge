import { teamLineups } from '@/lib/mlb-data';
import { Users, CheckCircle2, AlertCircle } from 'lucide-react';

export function LineupPanel() {
  return (
    <div className="bg-card border border-border rounded-lg">
      <div className="p-4 border-b border-border flex items-center gap-2">
        <Users className="h-4 w-4 text-muted-foreground" />
        <h2 className="text-sm font-semibold">Lineup & Batting Order Context</h2>
      </div>
      <div className="grid lg:grid-cols-2 gap-px bg-border/30">
        {teamLineups.map((lineup) => (
          <div key={lineup.team} className="bg-card p-4">
            <div className="flex items-center justify-between mb-3">
              <div className="flex items-center gap-2">
                <span className="font-semibold text-sm">{lineup.team} vs {lineup.opponent}</span>
                {lineup.confirmed ? (
                  <span className="flex items-center gap-1 text-[10px] text-positive">
                    <CheckCircle2 className="h-3 w-3" /> Confirmed
                  </span>
                ) : (
                  <span className="flex items-center gap-1 text-[10px] text-caution">
                    <AlertCircle className="h-3 w-3" /> Projected
                  </span>
                )}
              </div>
            </div>
            <table className="w-full text-xs">
              <thead>
                <tr className="text-[10px] text-muted-foreground/70 uppercase tracking-wider">
                  <th className="text-center p-1 font-medium w-8">#</th>
                  <th className="text-left p-1 font-medium">Player</th>
                  <th className="text-center p-1 font-medium">Pos</th>
                  <th className="text-center p-1 font-medium">Bat</th>
                  <th className="text-right p-1 font-medium">AVG</th>
                  <th className="text-right p-1 font-medium">OPS</th>
                  <th className="text-left p-1 font-medium">Last</th>
                </tr>
              </thead>
              <tbody>
                {lineup.slots.map((slot) => (
                  <tr key={slot.order} className="border-t border-border/20 hover:bg-muted/20 transition-colors">
                    <td className="p-1 text-center tabular-nums text-muted-foreground font-medium">{slot.order}</td>
                    <td className="p-1 font-medium">{slot.player}</td>
                    <td className="p-1 text-center text-muted-foreground">{slot.pos}</td>
                    <td className="p-1 text-center">
                      <span className={slot.hand === 'L' ? 'text-caution' : slot.hand === 'S' ? 'text-primary' : ''}>{slot.hand}</span>
                    </td>
                    <td className="p-1 text-right tabular-nums">{slot.avg}</td>
                    <td className={`p-1 text-right tabular-nums ${parseFloat(slot.ops) >= .850 ? 'text-positive font-medium' : ''}`}>{slot.ops}</td>
                    <td className="p-1 text-muted-foreground truncate max-w-[100px]">{slot.lastGame}</td>
                  </tr>
                ))}
              </tbody>
            </table>
            <p className="text-[11px] text-muted-foreground mt-2 leading-relaxed border-t border-border/30 pt-2">{lineup.notes}</p>
          </div>
        ))}
      </div>
    </div>
  );
}
