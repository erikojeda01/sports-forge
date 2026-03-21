import { bullpenData } from '@/lib/mlb-data';
import { Shield } from 'lucide-react';

export function BullpenPanel() {
  // Only show bullpens for today's games
  const relevantTeams = ['NYY', 'BOS', 'HOU', 'TEX', 'LAD', 'SF', 'ATL', 'NYM', 'CHC', 'MIL'];
  const pens = bullpenData.filter(b => relevantTeams.includes(b.team));

  return (
    <div className="bg-card border border-border rounded-lg">
      <div className="p-4 border-b border-border flex items-center gap-2">
        <Shield className="h-4 w-4 text-muted-foreground" />
        <h2 className="text-sm font-semibold">Bullpen Context</h2>
        <span className="text-[10px] text-muted-foreground ml-auto">Today's game bullpens</span>
      </div>
      <div className="grid md:grid-cols-2 gap-px bg-border/30">
        {pens.map((bp) => (
          <div key={bp.team} className="p-3 bg-card hover:bg-muted/20 transition-colors">
            <div className="flex items-center justify-between mb-2">
              <span className="font-semibold text-sm">{bp.team}</span>
              <span className={`text-xs tabular-nums font-medium ${bp.bullpenRank <= 10 ? 'text-positive' : bp.bullpenRank >= 20 ? 'text-negative' : 'text-caution'}`}>
                #{bp.bullpenRank} ERA {bp.bullpenERA}
              </span>
            </div>
            <div className="space-y-1 text-xs">
              <div className="flex justify-between">
                <span className="text-muted-foreground">Closer</span>
                <span>{bp.closer} <span className="text-muted-foreground tabular-nums">({bp.closerERA} ERA)</span></span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">Setup</span>
                <span>{bp.setupArm} <span className="text-muted-foreground tabular-nums">({bp.setupERA} ERA)</span></span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">Rest</span>
                <span className={bp.restStatus.includes('Fresh') || bp.restStatus.includes('rested') ? 'text-positive' : 'text-caution'}>
                  {bp.restStatus}
                </span>
              </div>
            </div>
            <p className="text-[11px] text-muted-foreground mt-2 leading-relaxed">{bp.notes}</p>
          </div>
        ))}
      </div>
    </div>
  );
}
