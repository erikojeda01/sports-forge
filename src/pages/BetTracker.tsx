import { useState } from 'react';
import { StatusBadge, ConfidenceBar, EdgeDisplay } from '@/components/StatusBadge';
import { betHistory } from '@/lib/mock-data';
import type { BetStatus } from '@/lib/types';

type FilterStatus = 'all' | BetStatus;

export default function BetTracker() {
  const [filter, setFilter] = useState<FilterStatus>('all');

  const filtered = filter === 'all' ? betHistory : betHistory.filter(b => b.status === filter);
  const openBets = betHistory.filter(b => b.status === 'open');
  const settledBets = betHistory.filter(b => b.status !== 'open');
  const totalPnl = settledBets.reduce((s, b) => s + (b.pnl || 0), 0);
  const wins = settledBets.filter(b => b.status === 'win').length;
  const losses = settledBets.filter(b => b.status === 'loss').length;

  const filters: { key: FilterStatus; label: string }[] = [
    { key: 'all', label: 'All' },
    { key: 'open', label: 'Open' },
    { key: 'win', label: 'Wins' },
    { key: 'loss', label: 'Losses' },
    { key: 'push', label: 'Pushes' },
  ];

  return (
    <div className="space-y-6 max-w-[1400px]">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Bet Tracker</h1>
          <p className="text-sm text-muted-foreground mt-1">{betHistory.length} total bets · {openBets.length} open</p>
        </div>
        <button className="px-4 py-2 text-sm font-medium rounded-md bg-primary text-primary-foreground hover:bg-primary/90 transition-colors">
          + Add Bet
        </button>
      </div>

      {/* Summary */}
      <div className="grid grid-cols-2 md:grid-cols-5 gap-3">
        <div className="bg-card border border-border rounded-lg p-4">
          <p className="text-xs text-muted-foreground">Open Bets</p>
          <p className="text-xl font-semibold tabular-nums mt-1">{openBets.length}</p>
        </div>
        <div className="bg-card border border-border rounded-lg p-4">
          <p className="text-xs text-muted-foreground">Record</p>
          <p className="text-xl font-semibold tabular-nums mt-1">{wins}W-{losses}L</p>
        </div>
        <div className="bg-card border border-border rounded-lg p-4">
          <p className="text-xs text-muted-foreground">Win Rate</p>
          <p className="text-xl font-semibold tabular-nums mt-1">{settledBets.length > 0 ? ((wins / settledBets.length) * 100).toFixed(1) : 0}%</p>
        </div>
        <div className="bg-card border border-border rounded-lg p-4">
          <p className="text-xs text-muted-foreground">Total P&L</p>
          <p className={`text-xl font-semibold tabular-nums mt-1 ${totalPnl >= 0 ? 'text-positive' : 'text-negative'}`}>${totalPnl.toFixed(2)}</p>
        </div>
        <div className="bg-card border border-border rounded-lg p-4">
          <p className="text-xs text-muted-foreground">Avg CLV</p>
          <p className="text-xl font-semibold tabular-nums mt-1 text-positive">+{(settledBets.reduce((s, b) => s + (b.clv || 0), 0) / settledBets.length).toFixed(1)}%</p>
        </div>
      </div>

      {/* Filters */}
      <div className="flex gap-1">
        {filters.map(f => (
          <button
            key={f.key}
            onClick={() => setFilter(f.key)}
            className={`px-4 py-2 text-sm font-medium rounded-md transition-colors ${
              filter === f.key
                ? 'bg-primary text-primary-foreground'
                : 'bg-secondary text-secondary-foreground hover:bg-muted'
            }`}
          >
            {f.label}
          </button>
        ))}
      </div>

      {/* Bet Ledger */}
      <div className="bg-card border border-border rounded-lg">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="sticky top-0 bg-card z-10">
              <tr className="border-b border-border text-xs text-muted-foreground">
                <th className="text-left p-3 font-medium">Date</th>
                <th className="text-left p-3 font-medium">Player</th>
                <th className="text-left p-3 font-medium">Game</th>
                <th className="text-left p-3 font-medium">Prop</th>
                <th className="text-left p-3 font-medium">Side</th>
                <th className="text-right p-3 font-medium">Line</th>
                <th className="text-right p-3 font-medium">Odds</th>
                <th className="text-right p-3 font-medium">Stake</th>
                <th className="text-right p-3 font-medium">Edge</th>
                <th className="text-left p-3 font-medium">Conf</th>
                <th className="text-left p-3 font-medium">Status</th>
                <th className="text-right p-3 font-medium">CLV</th>
                <th className="text-right p-3 font-medium">P&L</th>
                <th className="text-left p-3 font-medium">Book</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((b) => (
                <tr key={b.id} className="border-b border-border/50 hover:bg-muted/30 transition-colors cursor-pointer">
                  <td className="p-3 text-xs text-muted-foreground tabular-nums">{b.date}</td>
                  <td className="p-3 font-medium">{b.player}</td>
                  <td className="p-3 text-muted-foreground">{b.game}</td>
                  <td className="p-3 text-muted-foreground">{b.propType}</td>
                  <td className="p-3"><span className={b.side === 'over' ? 'text-positive' : 'text-negative'}>{b.side.toUpperCase()}</span></td>
                  <td className="p-3 text-right tabular-nums">{b.line}</td>
                  <td className="p-3 text-right tabular-nums">{b.odds > 0 ? `+${b.odds}` : b.odds}</td>
                  <td className="p-3 text-right tabular-nums">${b.stake}</td>
                  <td className="p-3 text-right"><EdgeDisplay value={b.edge} /></td>
                  <td className="p-3"><ConfidenceBar value={b.confidence} /></td>
                  <td className="p-3"><StatusBadge type={b.status} /></td>
                  <td className="p-3 text-right tabular-nums text-muted-foreground">{b.clv != null ? `${b.clv > 0 ? '+' : ''}${b.clv}%` : '—'}</td>
                  <td className="p-3 text-right tabular-nums">
                    {b.pnl != null ? (
                      <span className={b.pnl > 0 ? 'text-positive' : b.pnl < 0 ? 'text-negative' : 'text-muted-foreground'}>
                        {b.pnl > 0 ? '+' : ''}{b.pnl.toFixed(2)}
                      </span>
                    ) : '—'}
                  </td>
                  <td className="p-3 text-xs text-muted-foreground">{b.sportsbook}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
