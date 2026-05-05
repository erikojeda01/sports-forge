import { useState } from 'react';
import { BookOpen, CheckCircle, XCircle, Minus, Pencil, ChevronDown, ChevronUp } from 'lucide-react';
import { useTrackedBets, type TrackedBet } from '@/hooks/use-tracked-bets';
import { useBankroll } from '@/hooks/use-bankroll';
import { useAuth } from '@/hooks/use-auth';
import { tierLabel, formatStake, isOfficialPlay, clvQualityLabel } from '@/lib/rules-engine';
import { PerformanceDashboard } from '@/components/tracker/PerformanceDashboard';
import { BankrollDashboard } from '@/components/tracker/BankrollDashboard';
import { GradeDrawer } from '@/components/tracker/GradeDrawer';

function formatPct(val: number | null | undefined) {
  if (val == null) return '—';
  return `${Number(val).toFixed(1)}%`;
}

function formatOdds(val: number | null | undefined) {
  if (val == null) return '—';
  return val > 0 ? `+${val}` : `${val}`;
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

type TierFilter = 'all' | 'official' | 'A PLAY' | 'B PLAY' | 'C PLAY';
type ResultFilter = 'all' | 'open' | 'win' | 'loss' | 'push';

export default function BetTracker() {
  const { user } = useAuth();
  const { bets, loading, updateResult, gradeBet } = useTrackedBets();
  const { settings, initBankroll, updateSettings, adjustBankroll } = useBankroll();
  const [resultFilter, setResultFilter] = useState<ResultFilter>('all');
  const [tierFilter, setTierFilter] = useState<TierFilter>('all');
  const [gradingBet, setGradingBet] = useState<TrackedBet | null>(null);
  const [expandedId, setExpandedId] = useState<number | null>(null);

  const filtered = bets.filter((b) => {
    if (resultFilter !== 'all' && b.result !== resultFilter) return false;
    if (tierFilter === 'official' && !isOfficialPlay(b.tier)) return false;
    if (tierFilter === 'A PLAY' && b.tier?.toUpperCase() !== 'A PLAY') return false;
    if (tierFilter === 'B PLAY' && b.tier?.toUpperCase() !== 'B PLAY') return false;
    if (tierFilter === 'C PLAY' && b.tier?.toUpperCase() !== 'C PLAY') return false;
    return true;
  });

  const tierFilters: { key: TierFilter; label: string }[] = [
    { key: 'all', label: 'All' },
    { key: 'official', label: 'Official Plays' },
    { key: 'A PLAY', label: 'A' },
    { key: 'B PLAY', label: 'B' },
    { key: 'C PLAY', label: 'C' },
  ];

  const resultFilters: { key: ResultFilter; label: string }[] = [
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
    <div className="space-y-3 sm:space-y-5 max-w-[1400px]">
      {/* Header */}
      <div>
        <h1 className="text-lg sm:text-2xl font-bold tracking-tight flex flex-col sm:flex-row items-start sm:items-center gap-2.5">
          <div className="w-8 h-8 rounded-lg bg-primary/10 flex items-center justify-center shrink-0">
            <BookOpen className="w-4.5 h-4.5 text-primary" />
          </div>
          <span>Bet Tracker</span>
        </h1>
        <p className="text-xs sm:text-sm text-muted-foreground mt-1">
          {bets.length} tracked · Edge intelligence · CLV grading · Bankroll management
        </p>
      </div>

      {/* Bankroll Dashboard */}
      <BankrollDashboard
        settings={settings}
        bets={bets}
        onInit={initBankroll}
        onUpdate={updateSettings}
        onAdjust={adjustBankroll}
      />

      {/* Performance Dashboard */}
      <PerformanceDashboard bets={bets} />

      {/* Filter bars - Stack on mobile */}
      <div className="flex flex-col gap-2 sm:gap-4">
        <div className="flex items-center gap-1 overflow-x-auto pb-1 sm:gap-1.5">
          <span className="text-[10px] text-muted-foreground mr-2 shrink-0">Tier:</span>
          <div className="flex gap-1 sm:gap-1.5">
            {tierFilters.map((f) => (
              <button
                key={f.key}
                onClick={() => setTierFilter(f.key)}
                className={`px-2 sm:px-3 py-1 rounded-full text-xs font-semibold transition-colors whitespace-nowrap ${
                  tierFilter === f.key
                    ? 'bg-primary text-primary-foreground'
                    : 'bg-muted/50 text-muted-foreground hover:bg-muted'
                }`}
              >
                {f.label}
              </button>
            ))}
          </div>
        </div>
        <div className="flex items-center gap-1 overflow-x-auto pb-1 sm:gap-1.5">
          <span className="text-[10px] text-muted-foreground mr-2 shrink-0">Result:</span>
          <div className="flex gap-1 sm:gap-1.5">
            {resultFilters.map((f) => (
              <button
                key={f.key}
                onClick={() => setResultFilter(f.key)}
                className={`px-2 sm:px-3 py-1 rounded-full text-xs font-semibold transition-colors whitespace-nowrap ${
                  resultFilter === f.key
                    ? 'bg-primary text-primary-foreground'
                    : 'bg-muted/50 text-muted-foreground hover:bg-muted'
                }`}
              >
                {f.label}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Bet Table - Mobile responsive with horizontal scroll */}
      <div className="bg-card border border-border rounded-lg overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-[11px] sm:text-xs whitespace-nowrap">
            <thead>
              <tr className="border-b border-border bg-muted/30">
                <th className="w-6" />
                <th className="text-left px-2 sm:px-3 py-2 sm:py-2.5 text-[10px] text-muted-foreground font-medium">Game</th>
                <th className="text-left px-2 sm:px-3 py-2 sm:py-2.5 text-[10px] text-muted-foreground font-medium">Team</th>
                <th className="text-center px-2 sm:px-3 py-2 sm:py-2.5 text-[10px] text-muted-foreground font-medium">Odds</th>
                <th className="text-center px-2 sm:px-3 py-2 sm:py-2.5 text-[10px] text-muted-foreground font-medium">Edge</th>
                <th className="text-center px-2 sm:px-3 py-2 sm:py-2.5 text-[10px] text-muted-foreground font-medium">Tier</th>
                <th className="text-center px-2 sm:px-3 py-2 sm:py-2.5 text-[10px] text-muted-foreground font-medium">Size</th>
                <th className="text-center px-2 sm:px-3 py-2 sm:py-2.5 text-[10px] text-muted-foreground font-medium">System</th>
                <th className="text-center px-2 sm:px-3 py-2 sm:py-2.5 text-[10px] text-muted-foreground font-medium">Result</th>
                <th className="text-center px-2 sm:px-3 py-2 sm:py-2.5 text-[10px] text-muted-foreground font-medium">P&L</th>
                <th className="text-center px-2 sm:px-3 py-2 sm:py-2.5 text-[10px] text-muted-foreground font-medium">Actions</th>
              </tr>
            </thead>
            <tbody>
              {loading && (
                <tr>
                  <td colSpan={11} className="text-center py-8 text-muted-foreground">Loading…</td>
                </tr>
              )}
              {!loading && filtered.length === 0 && (
                <tr>
                  <td colSpan={11} className="text-center py-8 text-muted-foreground">
                    {bets.length === 0
                      ? 'No bets tracked yet. Add bets from the Live Odds panel.'
                      : 'No bets match these filters.'}
                  </td>
                </tr>
              )}
              {filtered.map((bet) => {
                const t = tierLabel(bet.tier);
                const isExpanded = expandedId === bet.id;
                const clvQ = clvQualityLabel(bet.clv_quality);
                return (
                  <>
                    <tr key={bet.id ?? bet.created_at} className="border-b border-border/30 hover:bg-muted/20 transition-colors">
                      <td className="px-1 py-2 sm:py-2.5">
                        <button
                          onClick={() => setExpandedId(isExpanded ? null : bet.id)}
                          className="p-0.5 rounded hover:bg-muted/50 text-muted-foreground"
                        >
                          {isExpanded ? <ChevronUp className="h-3 w-3" /> : <ChevronDown className="h-3 w-3" />}
                        </button>
                      </td>
                      <td className="px-2 sm:px-3 py-2 sm:py-2.5 font-medium max-w-[100px] sm:max-w-[160px] truncate text-[11px] sm:text-xs">{bet.game || '—'}</td>
                      <td className="px-2 sm:px-3 py-2 sm:py-2.5 font-semibold text-[11px] sm:text-xs">{bet.team || '—'}</td>
                      <td className="text-center px-2 sm:px-3 py-2 sm:py-2.5 tabular-nums font-semibold text-[11px] sm:text-xs">{formatOdds(bet.odds)}</td>
                      <td className="text-center px-2 sm:px-3 py-2 sm:py-2.5 tabular-nums font-semibold text-positive text-[11px] sm:text-xs">{formatPct(bet.edge_pct)}</td>
                      <td className="text-center px-2 sm:px-3 py-2 sm:py-2.5">
                        <span className={`font-bold uppercase tracking-wide text-[10px] ${t.className}`}>{bet.tier || '—'}</span>
                      </td>
                      <td className="text-center px-2 sm:px-3 py-2 sm:py-2.5 tabular-nums">
                        <div>
                          <span className="font-semibold text-[11px] sm:text-xs">{formatStake(bet.unit_amount ?? bet.rec_stake ?? 0)}</span>
                          {bet.dollar_amount != null && (
                            <span className="block text-[9px] text-muted-foreground">${Number(bet.dollar_amount).toFixed(2)}</span>
                          )}
                        </div>
                      </td>
                      <td className="text-center px-2 sm:px-3 py-2 sm:py-2.5">
                        {bet.followed_system === true && <CheckCircle className="h-3 w-3 text-positive mx-auto" />}
                        {bet.followed_system === false && <XCircle className="h-3 w-3 text-negative mx-auto" />}
                        {bet.followed_system == null && <span className="text-muted-foreground">—</span>}
                      </td>
                      <td className="text-center px-2 sm:px-3 py-2 sm:py-2.5">{resultBadge(bet.result)}</td>
                      <td className="text-center px-2 sm:px-3 py-2 sm:py-2.5 tabular-nums">
                        {bet.profit != null ? (
                          <span className={`font-semibold text-[11px] sm:text-xs ${Number(bet.profit) >= 0 ? 'text-positive' : 'text-negative'}`}>
                            {Number(bet.profit) >= 0 ? '+' : ''}${Number(bet.profit).toFixed(2)}
                          </span>
                        ) : '—'}
                      </td>
                      <td className="text-center px-2 sm:px-3 py-2 sm:py-2.5">
                        <div className="flex items-center justify-center gap-1 flex-wrap">
                          {bet.result === 'open' && bet.id != null && (
                            <>
                              <button
                                onClick={async () => {
                                  const profit = await gradeBet(bet.id!, { result: 'win' });
                                  if (typeof profit === 'number') await adjustBankroll(profit);
                                }}
                                className="px-1.5 py-0.5 rounded text-[9px] font-semibold bg-positive/10 text-positive hover:bg-positive/20 transition-colors"
                              >
                                W
                              </button>
                              <button
                                onClick={async () => {
                                  const profit = await gradeBet(bet.id!, { result: 'loss' });
                                  if (typeof profit === 'number') await adjustBankroll(profit);
                                }}
                                className="px-1.5 py-0.5 rounded text-[9px] font-semibold bg-negative/10 text-negative hover:bg-negative/20 transition-colors"
                              >
                                L
                              </button>
                              <button
                                onClick={async () => {
                                  const profit = await gradeBet(bet.id!, { result: 'push' });
                                  if (typeof profit === 'number') await adjustBankroll(profit);
                                }}
                                className="px-1.5 py-0.5 rounded text-[9px] font-semibold bg-muted text-muted-foreground hover:bg-muted/80 transition-colors"
                              >
                                P
                              </button>
                            </>
                          )}
                          <button
                            onClick={() => setGradingBet(bet)}
                            className="px-1.5 py-0.5 rounded text-[9px] font-semibold bg-primary/10 text-primary hover:bg-primary/20 transition-colors"
                            title="Grade & Review"
                          >
                            <Pencil className="h-2.5 w-2.5" />
                          </button>
                        </div>
                      </td>
                    </tr>
                    {isExpanded && (
                      <tr key={`${bet.id}-review`} className="bg-muted/10">
                        <td colSpan={11} className="px-3 sm:px-6 py-2 sm:py-3">
                          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-7 gap-2 sm:gap-4 text-[11px] sm:text-xs">
                            <div>
                              <span className="text-muted-foreground block text-[10px] uppercase tracking-wide mb-0.5">Tier</span>
                              <span className={`font-bold ${t.className}`}>{bet.tier || '—'}</span>
                            </div>
                            <div>
                              <span className="text-muted-foreground block text-[10px] uppercase tracking-wide mb-0.5">Units</span>
                              <span className="font-semibold">{formatStake(bet.unit_amount ?? bet.rec_stake ?? 0)}</span>
                            </div>
                            <div>
                              <span className="text-muted-foreground block text-[10px] uppercase tracking-wide mb-0.5">Dollar Amt</span>
                              <span className="font-semibold">{bet.dollar_amount != null ? `$${Number(bet.dollar_amount).toFixed(2)}` : '—'}</span>
                            </div>
                            <div>
                              <span className="text-muted-foreground block text-[10px] uppercase tracking-wide mb-0.5">Edge</span>
                              <span className="font-semibold text-positive">{formatPct(bet.edge_pct)}</span>
                            </div>
                            <div>
                              <span className="text-muted-foreground block text-[10px] uppercase tracking-wide mb-0.5">Closing Odds</span>
                              <span className="font-semibold tabular-nums">{formatOdds(bet.closing_line)}</span>
                            </div>
                            <div>
                              <span className="text-muted-foreground block text-[10px] uppercase tracking-wide mb-0.5">CLV Result</span>
                              {bet.clv != null ? (
                                <div>
                                  <span className={`font-semibold ${Number(bet.clv) >= 0 ? 'text-positive' : 'text-negative'}`}>
                                    {Number(bet.clv) >= 0 ? '+' : ''}{Number(bet.clv).toFixed(1)}%
                                  </span>
                                  <span className={`ml-1 text-[10px] ${clvQ.className}`}>{clvQ.label}</span>
                                </div>
                              ) : <span className="text-muted-foreground">—</span>}
                            </div>
                            <div>
                              <span className="text-muted-foreground block text-[10px] uppercase tracking-wide mb-0.5">P&L</span>
                              {bet.profit != null ? (
                                <span className={`font-semibold ${Number(bet.profit) >= 0 ? 'text-positive' : 'text-negative'}`}>
                                  {Number(bet.profit) >= 0 ? '+' : ''}${Number(bet.profit).toFixed(2)}
                                </span>
                              ) : <span className="text-muted-foreground">—</span>}
                            </div>
                          </div>
                          {bet.notes && (
                            <div className="mt-3 pt-3 border-t border-border/30">
                              <span className="text-muted-foreground text-[10px] uppercase tracking-wide">Notes</span>
                              <p className="text-xs text-foreground mt-1">{bet.notes}</p>
                            </div>
                          )}
                        </td>
                      </tr>
                    )}
                  </>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* Grade Drawer */}
      <GradeDrawer
        bet={gradingBet}
        open={gradingBet !== null}
        onOpenChange={(open) => { if (!open) setGradingBet(null); }}
        onGrade={async (id, updates) => {
          const profit = await gradeBet(id, updates);
          if (typeof profit === 'number') {
            await adjustBankroll(profit);
          }
          setGradingBet(null);
        }}
      />
    </div>
  );
}
