import { playerDetails, type RecentGame, type PlayerSeasonStats, type PlayerSplitStats } from '@/lib/mlb-data';

function StatCell({ label, value, highlight }: { label: string; value: string; highlight?: boolean }) {
  return (
    <div className="text-center">
      <div className={`text-sm font-semibold tabular-nums ${highlight ? 'text-positive' : ''}`}>{value}</div>
      <div className="text-[10px] text-muted-foreground uppercase tracking-wider mt-0.5">{label}</div>
    </div>
  );
}

export function PlayerDetailPanel({ player }: { player: string }) {
  const data = playerDetails[player];
  if (!data) {
    return (
      <div className="p-4 text-sm text-muted-foreground">No detailed data available for {player}.</div>
    );
  }

  const { season: s, splits, last5, notes } = data;

  return (
    <div className="bg-background/60 border-t border-border/50 animate-in slide-in-from-top-2 duration-200">
      <div className="p-4 space-y-4">
        {/* Season Stats Row */}
        <div>
          <div className="text-[10px] uppercase tracking-widest text-muted-foreground/70 font-semibold mb-2">2026 Season Stats</div>
          <div className="flex flex-wrap gap-x-6 gap-y-2">
            <StatCell label="AVG" value={s.avg} highlight={parseFloat(s.avg) >= .290} />
            <StatCell label="OBP" value={s.obp} highlight={parseFloat(s.obp) >= .380} />
            <StatCell label="SLG" value={s.slg} highlight={parseFloat(s.slg) >= .500} />
            <StatCell label="OPS" value={s.ops} highlight={parseFloat(s.ops) >= .900} />
            <StatCell label="HR" value={String(s.hr)} />
            <StatCell label="RBI" value={String(s.rbi)} />
            <StatCell label="SB" value={String(s.sb)} />
            <StatCell label="K%" value={s.kRate} />
            <StatCell label="BB%" value={s.bbRate} />
            <StatCell label="Hard Hit" value={s.hardHitRate} highlight={parseFloat(s.hardHitRate) >= 45} />
            <StatCell label="Barrel" value={s.barrelRate} highlight={parseFloat(s.barrelRate) >= 15} />
            <StatCell label="wRC+" value={String(s.wRCPlus)} highlight={s.wRCPlus >= 150} />
            <StatCell label="PA" value={String(s.pa)} />
          </div>
        </div>

        {/* Splits */}
        <div className="grid grid-cols-2 gap-3">
          <div className="bg-card/50 border border-border/40 rounded p-3">
            <div className="text-[10px] uppercase tracking-widest text-muted-foreground/70 font-semibold mb-1.5">vs RHP ({splits.vsR.sample} PA)</div>
            <div className="flex gap-4">
              <StatCell label="AVG" value={splits.vsR.avg} />
              <StatCell label="OPS" value={splits.vsR.ops} />
              <StatCell label="K%" value={splits.vsR.kRate} />
            </div>
          </div>
          <div className="bg-card/50 border border-border/40 rounded p-3">
            <div className="text-[10px] uppercase tracking-widest text-muted-foreground/70 font-semibold mb-1.5">vs LHP ({splits.vsL.sample} PA)</div>
            <div className="flex gap-4">
              <StatCell label="AVG" value={splits.vsL.avg} />
              <StatCell label="OPS" value={splits.vsL.ops} />
              <StatCell label="K%" value={splits.vsL.kRate} />
            </div>
          </div>
        </div>

        {/* Recent Games */}
        <div>
          <div className="text-[10px] uppercase tracking-widest text-muted-foreground/70 font-semibold mb-2">Last 5 Games</div>
          <div className="overflow-x-auto">
            <table className="w-full text-xs">
              <thead>
                <tr className="text-[10px] text-muted-foreground/70 uppercase tracking-wider">
                  <th className="text-left p-1.5 font-medium">Date</th>
                  <th className="text-left p-1.5 font-medium">Opp</th>
                  <th className="text-left p-1.5 font-medium">Result</th>
                  <th className="text-center p-1.5 font-medium">AB</th>
                  <th className="text-center p-1.5 font-medium">H</th>
                  <th className="text-center p-1.5 font-medium">HR</th>
                  <th className="text-center p-1.5 font-medium">RBI</th>
                  <th className="text-center p-1.5 font-medium">BB</th>
                  <th className="text-center p-1.5 font-medium">K</th>
                  <th className="text-center p-1.5 font-medium">TB</th>
                </tr>
              </thead>
              <tbody>
                {last5.map((g, i) => (
                  <tr key={i} className="border-t border-border/20">
                    <td className="p-1.5 text-muted-foreground tabular-nums">{g.date}</td>
                    <td className="p-1.5 font-medium">{g.opp}</td>
                    <td className="p-1.5">
                      <span className={g.result.startsWith('W') ? 'text-positive' : 'text-negative'}>{g.result}</span>
                    </td>
                    <td className="p-1.5 text-center tabular-nums">{g.ab}</td>
                    <td className="p-1.5 text-center tabular-nums font-medium">{g.h}</td>
                    <td className="p-1.5 text-center tabular-nums">{g.hr > 0 ? <span className="text-positive font-medium">{g.hr}</span> : '0'}</td>
                    <td className="p-1.5 text-center tabular-nums">{g.rbi}</td>
                    <td className="p-1.5 text-center tabular-nums">{g.bb}</td>
                    <td className="p-1.5 text-center tabular-nums">{g.k}</td>
                    <td className="p-1.5 text-center tabular-nums font-medium">{g.tb}</td>
                  </tr>
                ))}
              </tbody>
              <tfoot>
                <tr className="border-t border-border/40 text-muted-foreground">
                  <td className="p-1.5" colSpan={3}>
                    <span className="text-[10px] uppercase tracking-wider font-semibold">L5 Avg</span>
                  </td>
                  <td className="p-1.5 text-center tabular-nums">{(last5.reduce((a, g) => a + g.ab, 0) / 5).toFixed(0)}</td>
                  <td className="p-1.5 text-center tabular-nums font-medium">{(last5.reduce((a, g) => a + g.h, 0) / 5).toFixed(1)}</td>
                  <td className="p-1.5 text-center tabular-nums">{(last5.reduce((a, g) => a + g.hr, 0) / 5).toFixed(1)}</td>
                  <td className="p-1.5 text-center tabular-nums">{(last5.reduce((a, g) => a + g.rbi, 0) / 5).toFixed(1)}</td>
                  <td className="p-1.5 text-center tabular-nums">{(last5.reduce((a, g) => a + g.bb, 0) / 5).toFixed(1)}</td>
                  <td className="p-1.5 text-center tabular-nums">{(last5.reduce((a, g) => a + g.k, 0) / 5).toFixed(1)}</td>
                  <td className="p-1.5 text-center tabular-nums font-medium">{(last5.reduce((a, g) => a + g.tb, 0) / 5).toFixed(1)}</td>
                </tr>
              </tfoot>
            </table>
          </div>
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
