import { DollarSign, Info } from 'lucide-react';
import { type SizingResult, getStateLabel } from '@/lib/bet-sizing';
import { cn } from '@/lib/utils';

const stateStyles: Record<SizingResult['state'], string> = {
  full: 'bg-positive/10 text-positive border-positive/20',
  standard: 'bg-primary/10 text-primary border-primary/20',
  reduced: 'bg-caution/10 text-caution border-caution/20',
  minimal: 'bg-muted text-muted-foreground border-border',
  blocked: 'bg-negative/10 text-negative border-negative/20',
};

/** Compact inline badge for tables */
export function SizingBadge({ sizing, className }: { sizing: SizingResult; className?: string }) {
  return (
    <span className={cn('inline-flex items-center gap-1 text-[10px] font-bold px-1.5 py-0.5 rounded border tabular-nums', stateStyles[sizing.state], className)}>
      {sizing.state === 'blocked' ? 'NO BET' : `${sizing.units.toFixed(2)}u`}
    </span>
  );
}

/** Slightly larger display for cards */
export function SizingDisplay({ sizing, showDollars = true, className }: { sizing: SizingResult; showDollars?: boolean; className?: string }) {
  return (
    <div className={cn('flex items-center gap-2', className)}>
      <SizingBadge sizing={sizing} />
      {showDollars && sizing.state !== 'blocked' && (
        <span className="text-[10px] text-muted-foreground tabular-nums">${sizing.dollars}</span>
      )}
    </div>
  );
}

/** Full sizing card with explanation (for detail panels) */
export function SizingCard({ sizing, className }: { sizing: SizingResult; className?: string }) {
  const b = sizing.breakdown;
  return (
    <div className={cn('bg-card border border-border rounded-lg p-4', className)}>
      <div className="flex items-center justify-between mb-3">
        <div className="flex items-center gap-2">
          <DollarSign className="h-4 w-4 text-primary" />
          <p className="text-xs font-semibold">Recommended Size</p>
        </div>
        <span className={cn('text-[10px] font-bold px-2 py-0.5 rounded border', stateStyles[sizing.state])}>
          {getStateLabel(sizing.state)}
        </span>
      </div>

      {sizing.state !== 'blocked' ? (
        <>
          <div className="flex items-baseline gap-3 mb-3">
            <span className="text-2xl font-black tabular-nums">{sizing.units.toFixed(2)}u</span>
            <span className="text-sm text-muted-foreground tabular-nums">${sizing.dollars}</span>
          </div>

          <div className="space-y-1.5 mb-3">
            {[
              { label: 'Edge contribution', value: `×${b.edgeMultiplier.toFixed(2)}`, good: b.edgeMultiplier >= 1 },
              { label: 'Confidence', value: `×${b.confidenceMultiplier.toFixed(2)}`, good: b.confidenceMultiplier >= 1 },
              { label: 'Risk penalty', value: `×${b.riskPenalty.toFixed(2)}`, good: b.riskPenalty >= 1 },
              { label: 'Session adjustment', value: `×${b.sessionPenalty.toFixed(2)}`, good: b.sessionPenalty >= 1 },
              { label: 'Behavior adjustment', value: `×${b.behaviorPenalty.toFixed(2)}`, good: b.behaviorPenalty >= 1 },
            ].map(row => (
              <div key={row.label} className="flex items-center justify-between text-[11px]">
                <span className="text-muted-foreground">{row.label}</span>
                <span className={cn('tabular-nums font-medium', row.good ? 'text-foreground' : 'text-caution')}>
                  {row.value}
                </span>
              </div>
            ))}
            {b.capApplied && (
              <p className="text-[10px] text-caution flex items-center gap-1 mt-1">
                <Info className="h-3 w-3" /> Capped by bankroll rules
              </p>
            )}
          </div>
        </>
      ) : (
        <p className="text-sm text-negative font-semibold mb-3">Bet blocked</p>
      )}

      {sizing.warnings.length > 0 && (
        <div className="space-y-1 pt-2 border-t border-border/50">
          {sizing.warnings.map((w, i) => (
            <p key={i} className="text-[10px] text-caution flex items-start gap-1">
              <span className="mt-0.5">⚠</span> {w}
            </p>
          ))}
        </div>
      )}

      <p className="text-[10px] text-muted-foreground mt-2 leading-relaxed">{sizing.reason}</p>
    </div>
  );
}

/** Tooltip-style explanation for "Why this size?" */
export function SizingTooltip({ sizing }: { sizing: SizingResult }) {
  const b = sizing.breakdown;
  return (
    <div className="group relative inline-flex">
      <button className="text-[9px] text-muted-foreground hover:text-foreground transition-colors underline decoration-dotted underline-offset-2">
        Why?
      </button>
      <div className="absolute bottom-full left-1/2 -translate-x-1/2 mb-2 z-50 w-56 rounded-lg border border-border bg-popover p-3 text-[10px] text-popover-foreground shadow-xl opacity-0 pointer-events-none group-hover:opacity-100 group-hover:pointer-events-auto transition-opacity">
        <p className="font-semibold mb-1.5">Size Breakdown</p>
        <div className="space-y-1">
          <div className="flex justify-between"><span className="text-muted-foreground">Edge</span><span className="tabular-nums">×{b.edgeMultiplier.toFixed(2)}</span></div>
          <div className="flex justify-between"><span className="text-muted-foreground">Confidence</span><span className="tabular-nums">×{b.confidenceMultiplier.toFixed(2)}</span></div>
          <div className="flex justify-between"><span className="text-muted-foreground">Risk</span><span className={cn('tabular-nums', b.riskPenalty < 1 ? 'text-caution' : '')}>×{b.riskPenalty.toFixed(2)}</span></div>
          {b.sessionPenalty < 1 && <div className="flex justify-between"><span className="text-muted-foreground">Session</span><span className="tabular-nums text-caution">×{b.sessionPenalty.toFixed(2)}</span></div>}
          {b.behaviorPenalty < 1 && <div className="flex justify-between"><span className="text-muted-foreground">Behavior</span><span className="tabular-nums text-caution">×{b.behaviorPenalty.toFixed(2)}</span></div>}
        </div>
        {b.capApplied && <p className="text-caution mt-1">Capped by max % per bet</p>}
      </div>
    </div>
  );
}
