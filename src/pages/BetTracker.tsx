import { useState } from 'react';
import { BookOpen, TrendingUp, Target, BarChart3, CheckCircle, XCircle, Minus, ArrowUpRight } from 'lucide-react';
import { useTrackedBets, type TrackedBet } from '@/hooks/use-tracked-bets';
import { useAuth } from '@/hooks/use-auth';

function formatPct(val: number | null | undefined) {
  if (val == null) return '—';
  return `${val.toFixed(1)}%`;
}

function formatOdds(val: number | null | undefined) {
  if (val == null) return '—';
  return val > 0 ? `+${val}` : `${val}`;
}

function tierColor(tier: string | null) {
  if (!tier) return 'text-muted-foreground';
  const t = tier.toUpperCase();
  if (t === 'STRONG PLAY' || t === 'PLAYABLE') return 'text-positive';
  if (t === 'LEAN') return 'text-amber-400';
  return 'text-negative';
}

function resultBadge(result: string | null) {
  if (!result || result === 'open') {
    return <span className="px-2 py-0.5 rounded text-[10px] font-semibold bg-muted text-muted-foreground border border-border">OPEN</span>;
  }
  if (result === 'win') {
    return <span className="inline-flex items-center gap-0.5 px-2 py-0.5 rounded text-[10px] font-semibold bg-positive/10 text-positive border border-positive/20"><CheckCircle className="h-2.5 w-2.5" />WIN</span>;
  }
  if (result === 'loss') {
    return <span className="inline-flex items-center gap-0.5 px-2 py-0.5 rounded text-[10px] font-semibold bg-negative/10 text-negative border border-negative/20"><XCircle className="h-2.5 w-2.5" />LOSS</span>;
  }
  return <span className="inline-flex items-center gap-0.5 px-2 py-0.5 rounded text-[10px] font-semibold bg-muted text-muted-foreground border border-border"><Minus className="h-2.5 w-2.5" />PUSH</span>;
}

export default function BetTracker() {
  const { user } = useAuth();
  const { bets, loading, updateResult } = useTrackedBets();
  const [resultFilter, setResultFilter] = useState<'all' | 'open' | 'win' | 'loss' | 'push'>('all');

  const filtered = bets.filter((b) => resultFilter === 'all' || b.result === resultFilter);

  // Summary calculations
  const settled = bets.filter((b) => b.result === 'win' || b.result === 'loss' || b.result === 'push');
  const wins = settled.filter((b) => b.result === 'win').length;
  const losses = settled.filter((b) => b.result === 'loss').length;
  const winRate = settled.length > 0 ? (wins / settled.length) * 100 : 0;
  const avgEdge = bets.length > 0 ? bets.reduce((s, b) => s + (b.edge_pct ?? 0), 0) / bets.length : 0;
  const avgCLV = settled.length > 0 ? settled.reduce((s, b) => s + (b.clv ?? 0), 0) / settled.length : 0;

  // Simple ROI: wins count as +1 unit, losses as -1 unit (for illustration)
  const unitsWon = wins - losses;
  const roi = settled.length > 0 ? (unitsWon / settled.length) * 100 : 0;

  const summaryCards = [
    { label: 'Total Bets', value: bets.length.toString(), icon: BookOpen },
    { label: 'Win Rate', value: `${winRate.toFixed(1)}%`, icon: Target, positive: winRate >= 50 },
    { label: 'ROI', value: `${roi >= 0 ? '+' : ''}${roi.toFixed(1)}%`, icon: TrendingUp, positive: roi >= 0 },
    { label: 'Avg Edge', value: `${avgEdge >= 0 ? '+' : ''}${avgEdge.toFixed(1)}%`, icon: BarChart3, positive: avgEdge >= 0 },
    { label: 'Avg CLV', value: `${avgCLV >= 0 ? '+' : ''}${avgCLV.toFixed(1)}%`, icon: ArrowUpRight, positive: avgCLV >= 0 },
  ];

  const filters: { key: typeof resultFilter; label: string }[] = [
    { key: 'all', label: 'All' },
    { key: 'open', label: 'Open' },
    { key: 'win', label: 'Wins' },
    { key: 'loss', label: 'Losses' },
    { key: 'push', label: 'Pushes' },
  ];

  if (!user) {
    return (
      <div className="flex items-center justify-center py-20">
        <div className="text-center space-y-2">
          <BookOpen className="h-8 w-8 text-muted-foreground mx-auto" />
          <p className="text-sm text-muted-foreground">Sign in to access the Bet Tracker.</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-5 max-w-[1400px]">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold tracking-tight flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-lg bg-primary/10 flex items-center justify-center">
            <BookOpen className="w-4.5 h-4.5 text-primary" />
          </div>
          Bet Tracker
        </h1>
        <p className="text-sm text-muted-foreground mt-1">
          {bets.length} tracked bets · Edge intelligence · CLV tracking
        </p>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-2 md:grid-cols-5 gap-3">
        {summaryCards.map(({ label, value, icon: Icon, positive }) => (
          <div key={label} className="bg-card border border-border rounded-lg px-4 py-3">
            <div className="flex items-center gap-2 mb-1">
              <Icon className="h-3.5 w-3.5 text-muted-foreground" />
              <span className="text-[10px] text-muted-foreground uppercase tracking-wide">{label}</span>
            </div>
            <span className={`text-lg font-bold tabular-nums ${positive === true ? 'text-positive' : positive === false ? 'text-negative' : 'text-foreground'}`}>
              {value}
            </span>
          </div>
        ))}
      </div>

      {/* Filter bar */}
      <div className="flex items-center gap-1.5">
        {filters.map((f) => (
          <button
            key={f.key}
            onClick={() => setResultFilter(f.key)}
            className={`px-3 py-1 rounded-full text-xs font-semibold transition-colors ${
              resultFilter === f.key
                ? 'bg-primary text-primary-foreground'
                : 'bg-muted/50 text-muted-foreground hover:bg-muted'
            }`}
          >
            {f.label}
          </button>
        ))}
      </div>

      {/* Bet Table */}
      <div className="bg-card border border-border rounded-lg overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-xs">
            <thead>
              <tr className="border-b border-border bg-muted/30">
                <th className="text-left px-3 py-2.5 text-muted-foreground font-medium">Game</th>
                <th className="text-left px-3 py-2.5 text-muted-foreground font-medium">Team</th>
                <th className="text-center px-3 py-2.5 text-muted-foreground font-medium">Odds</th>
                <th className="text-center px-3 py-2.5 text-muted-foreground font-medium">Implied</th>
                <th className="text-center px-3 py-2.5 text-muted-foreground font-medium">Model</th>
                <th className="text-center px-3 py-2.5 text-muted-foreground font-medium">Edge</th>
                <th className="text-center px-3 py-2.5 text-muted-foreground font-medium">Tier</th>
                <th className="text-center px-3 py-2.5 text-muted-foreground font-medium">Result</th>
                <th className="text-center px-3 py-2.5 text-muted-foreground font-medium">CLV</th>
                <th className="text-center px-3 py-2.5 text-muted-foreground font-medium">Actions</th>
              </tr>
            </thead>
            <tbody>
              {loading && (
                <tr>
                  <td colSpan={10} className="text-center py-8 text-muted-foreground">Loading…</td>
                </tr>
              )}
              {!loading && filtered.length === 0 && (
                <tr>
                  <td colSpan={10} className="text-center py-8 text-muted-foreground">
                    {bets.length === 0
                      ? 'No bets tracked yet. Add bets from the Live Odds panel.'
                      : 'No bets match this filter.'}
                  </td>
                </tr>
              )}
              {filtered.map((bet) => (
                <tr key={bet.id ?? bet.created_at} className="border-b border-border/30 hover:bg-muted/20 transition-colors">
                  <td className="px-3 py-2.5 font-medium max-w-[180px] truncate">{bet.game || '—'}</td>
                  <td className="px-3 py-2.5 font-semibold">{bet.team || '—'}</td>
                  <td className="text-center px-3 py-2.5 tabular-nums font-semibold">{formatOdds(bet.odds)}</td>
                  <td className="text-center px-3 py-2.5 tabular-nums text-muted-foreground">{formatPct(bet.implied_pct)}</td>
                  <td className="text-center px-3 py-2.5 tabular-nums font-medium">{formatPct(bet.model_pct)}</td>
                  <td className="text-center px-3 py-2.5 tabular-nums font-semibold text-positive">{formatPct(bet.edge_pct)}</td>
                  <td className="text-center px-3 py-2.5">
                    <span className={`font-bold uppercase tracking-wide text-[10px] ${tierColor(bet.tier)}`}>{bet.tier || '—'}</span>
                  </td>
                  <td className="text-center px-3 py-2.5">{resultBadge(bet.result)}</td>
                  <td className="text-center px-3 py-2.5 tabular-nums">
                    {bet.clv != null ? (
                      <span className={bet.clv >= 0 ? 'text-positive' : 'text-negative'}>
                        {bet.clv >= 0 ? '+' : ''}{bet.clv.toFixed(1)}%
                      </span>
                    ) : '—'}
                  </td>
                  <td className="text-center px-3 py-2.5">
                    {bet.result === 'open' && bet.id != null && (
                      <div className="flex items-center justify-center gap-1">
                        <button
                          onClick={() => updateResult(bet.id!, 'win')}
                          className="px-1.5 py-0.5 rounded text-[9px] font-semibold bg-positive/10 text-positive hover:bg-positive/20 transition-colors"
                        >
                          W
                        </button>
                        <button
                          onClick={() => updateResult(bet.id!, 'loss')}
                          className="px-1.5 py-0.5 rounded text-[9px] font-semibold bg-negative/10 text-negative hover:bg-negative/20 transition-colors"
                        >
                          L
                        </button>
                        <button
                          onClick={() => updateResult(bet.id!, 'push')}
                          className="px-1.5 py-0.5 rounded text-[9px] font-semibold bg-muted text-muted-foreground hover:bg-muted/80 transition-colors"
                        >
                          P
                        </button>
                      </div>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
