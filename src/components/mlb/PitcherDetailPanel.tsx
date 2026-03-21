import { pitcherDetails } from '@/lib/mlb-data';

function StatCell({ label, value, highlight }: { label: string; value: string; highlight?: boolean }) {
  return (
    <div className="text-center">
      <div className={`text-sm font-semibold tabular-nums ${highlight ? 'text-positive' : ''}`}>{value}</div>
      <div className="text-[10px] text-muted-foreground uppercase tracking-wider mt-0.5">{label}</div>
    </div>
  );
}

export function PitcherDetailPanel({ pitcher }: { pitcher: string }) {
  const data = pitcherDetails[pitcher];
  if (!data) {
    return <div className="p-4 text-sm text-muted-foreground">No detailed data for {pitcher}.</div>;
  }

  const { season: s, lastStarts, notes } = data;

  return (
    <div className="bg-background/60 border-t border-border/50 animate-in slide-in-from-top-2 duration-200">
      <div className="p-4 space-y-4">
        {/* Season Stats */}
        <div>
          <div className="text-[10px] uppercase tracking-widest text-muted-foreground/70 font-semibold mb-2">2026 Season Stats</div>
          <div className="flex flex-wrap gap-x-6 gap-y-2">
            <StatCell label="ERA" value={s.era} highlight={parseFloat(s.era) <= 3.00} />
            <StatCell label="WHIP" value={s.whip} highlight={parseFloat(s.whip) <= 1.10} />
            <StatCell label="K/9" value={s.kPer9} highlight={parseFloat(s.kPer9) >= 9.0} />
            <StatCell label="BB/9" value={s.bbPer9} />
            <StatCell label="K" value={String(s.k)} />
            <StatCell label="IP" value={s.ip} />
            <StatCell label="FIP" value={s.fip} highlight={parseFloat(s.fip) <= 3.00} />
            <StatCell label="GB%" value={s.groundballRate} />
            <StatCell label="Avg PC" value={String(s.avgPitchCount)} />
            <StatCell label="QS%" value={s.qualityStartPct} highlight={parseInt(s.qualityStartPct) >= 70} />
          </div>
        </div>

        {/* Recent Starts */}
        <div>
          <div className="text-[10px] uppercase tracking-widest text-muted-foreground/70 font-semibold mb-2">Last 4 Starts</div>
          <table className="w-full text-xs">
            <thead>
              <tr className="text-[10px] text-muted-foreground/70 uppercase tracking-wider">
                <th className="text-left p-1.5 font-medium">Date</th>
                <th className="text-left p-1.5 font-medium">Opp</th>
                <th className="text-center p-1.5 font-medium">IP</th>
                <th className="text-center p-1.5 font-medium">H</th>
                <th className="text-center p-1.5 font-medium">ER</th>
                <th className="text-center p-1.5 font-medium">K</th>
                <th className="text-center p-1.5 font-medium">BB</th>
                <th className="text-center p-1.5 font-medium">PC</th>
                <th className="text-center p-1.5 font-medium">Dec</th>
              </tr>
            </thead>
            <tbody>
              {lastStarts.map((g, i) => (
                <tr key={i} className="border-t border-border/20">
                  <td className="p-1.5 text-muted-foreground tabular-nums">{g.date}</td>
                  <td className="p-1.5 font-medium">{g.opp}</td>
                  <td className="p-1.5 text-center tabular-nums">{g.ip}</td>
                  <td className="p-1.5 text-center tabular-nums">{g.h}</td>
                  <td className="p-1.5 text-center tabular-nums">{g.er}</td>
                  <td className="p-1.5 text-center tabular-nums font-medium">{g.k}</td>
                  <td className="p-1.5 text-center tabular-nums">{g.bb}</td>
                  <td className="p-1.5 text-center tabular-nums">{g.pitches}</td>
                  <td className="p-1.5 text-center">
                    <span className={g.decision === 'W' ? 'text-positive font-medium' : g.decision === 'L' ? 'text-negative font-medium' : 'text-muted-foreground'}>
                      {g.decision}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Notes */}
        {notes.length > 0 && (
          <div className="flex flex-wrap gap-2">
            {notes.map((n, i) => (
              <span key={i} className="text-[11px] px-2 py-1 rounded bg-secondary/60 text-secondary-foreground border border-border/30">
                {n}
              </span>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
