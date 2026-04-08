import { Flame, Bell, Trash2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import type { EdgeAlert } from '@/hooks/use-edge-alerts';

function formatOdds(v: number) {
  return v > 0 ? `+${v}` : `${v}`;
}

export function EdgeAlertsPanel({
  alerts,
  onClear,
}: {
  alerts: EdgeAlert[];
  onClear: () => void;
}) {
  if (alerts.length === 0) {
    return (
      <div className="bg-card border border-border rounded-lg">
        <div className="px-4 py-3 border-b border-border flex items-center gap-2">
          <Bell className="h-3.5 w-3.5 text-muted-foreground" />
          <h3 className="text-xs font-semibold">Edge Alerts</h3>
        </div>
        <p className="text-xs text-muted-foreground text-center py-6">
          No alerts yet — fetch odds to detect B+ plays.
        </p>
      </div>
    );
  }

  return (
    <div className="bg-card border border-border rounded-lg">
      {/* Header */}
      <div className="px-4 py-3 border-b border-border flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Bell className="h-3.5 w-3.5 text-primary" />
          <h3 className="text-xs font-semibold">Edge Alerts</h3>
          <span className="text-[10px] font-bold bg-primary/15 text-primary px-1.5 py-0.5 rounded-full">
            {alerts.length}
          </span>
        </div>
        <Button
          size="sm"
          variant="ghost"
          onClick={onClear}
          className="h-6 text-[10px] gap-1 text-muted-foreground hover:text-foreground"
        >
          <Trash2 className="h-3 w-3" />
          Clear
        </Button>
      </div>

      <div className="p-2 space-y-1.5 max-h-[320px] overflow-y-auto">
        {alerts.map((a) => (
          <div
            key={a.id}
            className={`rounded-md px-3 py-2.5 border transition-colors ${
              a.isStrong
                ? 'bg-positive/5 border-positive/20'
                : 'bg-primary/5 border-primary/20'
            }`}
          >
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-1.5">
                {a.isStrong && <Flame className="h-3.5 w-3.5 text-positive" />}
                <span className="text-xs font-semibold">{a.team}</span>
                <span className="text-[10px] text-muted-foreground">
                  vs {a.opponent}
                </span>
              </div>
              <span
                className={`text-xs font-bold tabular-nums ${
                  a.isStrong ? 'text-positive' : 'text-primary'
                }`}
              >
                +{a.edge.toFixed(1)}%
              </span>
            </div>

            <div className="mt-1.5 grid grid-cols-3 gap-2 text-[10px]">
              <div>
                <span className="text-muted-foreground block">ML</span>
                <span className="font-semibold tabular-nums">
                  {formatOdds(a.moneyline)}
                </span>
              </div>
              <div>
                <span className="text-muted-foreground block">Model</span>
                <span className="font-semibold tabular-nums">
                  {a.modelPct.toFixed(1)}%
                </span>
              </div>
              <div>
                <span className="text-muted-foreground block">Implied</span>
                <span className="font-semibold tabular-nums">
                  {a.impliedPct.toFixed(1)}%
                </span>
              </div>
            </div>

            <div className="mt-1 flex items-center justify-between">
              <span
                className={`text-[9px] font-bold uppercase tracking-wider ${
                  a.isStrong ? 'text-positive' : 'text-primary'
                }`}
              >
                {a.isStrong ? 'STRONG PLAY' : 'PLAYABLE'}
              </span>
              <span className="text-[9px] text-muted-foreground tabular-nums">
                {new Date(a.timestamp).toLocaleTimeString([], {
                  hour: '2-digit',
                  minute: '2-digit',
                })}
              </span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
