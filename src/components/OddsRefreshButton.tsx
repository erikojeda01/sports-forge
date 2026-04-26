import { RefreshCw } from 'lucide-react';

interface OddsRefreshButtonProps {
  onRefresh: () => void;
  loading: boolean;
  cooldownRemaining: number;
  lastRefresh: number | null;
}

/**
 * Refresh button with built-in 30-second cooldown indicator.
 * Prevents users from hammering the refresh and burning through cached data.
 */
export function OddsRefreshButton({ onRefresh, loading, cooldownRemaining, lastRefresh }: OddsRefreshButtonProps) {
  const onCooldown = cooldownRemaining > 0;
  const disabled = loading || onCooldown;

  const label = loading
    ? 'Refreshing...'
    : onCooldown
    ? `${cooldownRemaining}s`
    : 'Refresh Odds';

  const timeSince = lastRefresh
    ? `Updated ${Math.round((Date.now() - lastRefresh) / 1000)}s ago`
    : null;

  return (
    <div className="flex items-center gap-2">
      <button
        onClick={onRefresh}
        disabled={disabled}
        className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-[11px] font-medium rounded-md border transition-all ${
          disabled
            ? 'border-border text-muted-foreground/50 cursor-not-allowed'
            : 'border-primary/30 text-primary hover:bg-primary/5 cursor-pointer'
        }`}
      >
        <RefreshCw className={`h-3 w-3 ${loading ? 'animate-spin' : ''}`} />
        {label}
      </button>
      {timeSince && !loading && (
        <span className="text-[10px] text-muted-foreground/50">{timeSince}</span>
      )}
    </div>
  );
}
