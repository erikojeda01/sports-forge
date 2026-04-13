import { cn } from '@/lib/utils';

export type SeasonState = 'active' | 'postseason' | 'inactive';

const styles: Record<SeasonState, string> = {
  active: 'bg-positive/15 text-positive border-positive/20',
  postseason: 'bg-caution/15 text-caution border-caution/20',
  inactive: 'bg-muted text-muted-foreground border-border',
};

const labels: Record<SeasonState, string> = {
  active: 'Active',
  postseason: 'Postseason',
  inactive: 'Inactive',
};

/**
 * Returns season state based on current month for each sport.
 * NBA: Oct–Apr active, Apr–Jun postseason, Jul–Sep inactive
 * NHL: Oct–Apr active, Apr–Jun postseason, Jul–Sep inactive
 * MLB: Mar–Sep active, Oct postseason, Nov–Feb inactive
 * NFL: Sep–Dec active, Jan postseason, Feb–Aug inactive
 * Soccer: Aug–May active, Jun–Jul inactive (varies by league)
 * NCAAF: Sep–Nov active, Dec–Jan postseason, Feb–Aug inactive
 * NCAAB: Nov–Mar active, Mar–Apr postseason, May–Oct inactive
 * College Baseball: Feb–Jun active, Jun postseason, Jul–Jan inactive
 * PGA: Jan–Aug active, Sep–Dec inactive (simplified)
 */
export function getSeasonState(sport: string): SeasonState {
  const month = new Date().getMonth(); // 0-indexed

  switch (sport) {
    case 'nba':
      if (month >= 9 || month <= 2) return 'active';     // Oct-Mar
      if (month >= 3 && month <= 5) return 'postseason';  // Apr-Jun
      return 'inactive';                                    // Jul-Sep
    case 'nhl':
      if (month >= 9 || month <= 2) return 'active';
      if (month >= 3 && month <= 5) return 'postseason';
      return 'inactive';
    case 'mlb':
      if (month >= 2 && month <= 8) return 'active';      // Mar-Sep
      if (month === 9) return 'postseason';                // Oct
      return 'inactive';
    case 'nfl':
      if (month >= 8 && month <= 11) return 'active';     // Sep-Dec
      if (month === 0) return 'postseason';                // Jan
      return 'inactive';
    case 'soccer':
      if (month >= 7 || month <= 4) return 'active';      // Aug-May
      return 'inactive';
    case 'ncaaf':
      if (month >= 8 && month <= 10) return 'active';     // Sep-Nov
      if (month === 11 || month === 0) return 'postseason'; // Dec-Jan
      return 'inactive';
    case 'ncaab':
      if (month >= 10 || (month >= 0 && month <= 1)) return 'active'; // Nov-Feb
      if (month >= 2 && month <= 3) return 'postseason';  // Mar-Apr
      return 'inactive';
    case 'college_baseball':
      if (month >= 1 && month <= 4) return 'active';      // Feb-May
      if (month === 5) return 'postseason';                // Jun
      return 'inactive';
    case 'pga':
      if (month >= 0 && month <= 7) return 'active';
      return 'inactive';
    default:
      return 'inactive';
  }
}

export function SeasonBadge({ sport, className }: { sport: string; className?: string }) {
  const state = getSeasonState(sport);
  return (
    <span className={cn(
      'inline-flex items-center px-2 py-0.5 text-[10px] font-semibold uppercase tracking-widest rounded border',
      styles[state],
      className
    )}>
      {labels[state]}
    </span>
  );
}
