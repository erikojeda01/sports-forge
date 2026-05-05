import { cn } from '@/lib/utils';

type BadgeType = 'strong' | 'lean' | 'pass' | 'win' | 'loss' | 'push' | 'open' | 'hot' | 'cold' | 'neutral' | 'low' | 'medium' | 'high';

const styles: Record<BadgeType, string> = {
  strong: 'bg-positive/10 text-positive border-positive/20',
  lean: 'bg-caution/10 text-caution border-caution/20',
  pass: 'bg-muted text-muted-foreground border-border',
  win: 'bg-positive/10 text-positive border-positive/20',
  loss: 'bg-negative/10 text-negative border-negative/20',
  push: 'bg-muted text-muted-foreground border-border',
  open: 'bg-primary/10 text-primary border-primary/20',
  hot: 'bg-positive/10 text-positive border-positive/20',
  cold: 'bg-negative/10 text-negative border-negative/20',
  neutral: 'bg-muted text-muted-foreground border-border',
  low: 'bg-positive/10 text-positive border-positive/20',
  medium: 'bg-caution/10 text-caution border-caution/20',
  high: 'bg-negative/10 text-negative border-negative/20',
};

const labels: Record<BadgeType, string> = {
  strong: 'Strong Play', lean: 'Lean', pass: 'Pass',
  win: 'Win', loss: 'Loss', push: 'Push', open: 'Open',
  hot: 'Hot', cold: 'Cold', neutral: 'Neutral',
  low: 'Low', medium: 'Medium', high: 'High',
};

export function StatusBadge({ type, label, className }: { type: BadgeType; label?: string; className?: string }) {
  return (
    <span className={cn(
      'inline-flex items-center px-2 py-0.5 text-xs font-medium rounded border',
      styles[type], className
    )}>
      {label || labels[type]}
    </span>
  );
}

export function ConfidenceBar({ value, className }: { value: number; className?: string }) {
  const v = Number(value) || 0;
  const color = v >= 75 ? 'bg-positive' : v >= 60 ? 'bg-caution' : v >= 50 ? 'bg-muted-foreground' : 'bg-negative';
  return (
    <div className={cn('flex items-center gap-2', className)}>
      <div className="h-1.5 w-16 rounded-full bg-muted">
        <div className={cn('h-full rounded-full transition-all', color)} style={{ width: `${Math.min(v, 100)}%` }} />
      </div>
      <span className="text-xs tabular-nums text-muted-foreground">{v}</span>
    </div>
  );
}

export function EdgeDisplay({ value }: { value: number }) {
  const v = Number(value) || 0;
  const color = v >= 7 ? 'text-positive' : v >= 4 ? 'text-caution' : v > 0 ? 'text-muted-foreground' : 'text-negative';
  return <span className={cn('tabular-nums text-sm font-medium', color)}>{v > 0 ? '+' : ''}{v.toFixed(1)}%</span>;
}
