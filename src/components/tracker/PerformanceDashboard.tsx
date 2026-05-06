import { useMemo } from 'react';
import { BookOpen, TrendingUp, Target, BarChart3, ArrowUpRight, Shield } from 'lucide-react';
import type { TrackedBet } from '@/hooks/use-tracked-bets';
import { isOfficialPlay } from '@/lib/rules-engine';

interface Props {
  bets: TrackedBet[];
}

function tierRecord(bets: TrackedBet[], tier: string) {
  const tb = bets.filter((b) => b.tier?.toUpperCase() === tier);
  const settled = tb.filter((b) => b.result === 'win' || b.result === 'loss' || b.result === 'push');
  const w = settled.filter((b) => b.result === 'win').length;
  const l = settled.filter((b) => b.result === 'loss').length;
  const wr = settled.length > 0 ? (w / settled.length) * 100 : 0;
  return { total: tb.length, settled: settled.length, w, l, wr };
}

export function PerformanceDashboard({ bets }: Props) {
  const stats = useMemo(() => {
    const settled = bets.filter((b) => b.result === 'win' || b.result === 'loss' || b.result === 'push');
    const wins = settled.filter((b) => b.result === 'win').length;
    const losses = settled.filter((b) => b.result === 'loss').length;
    const winRate = settled.length > 0 ? (wins / settled.length) * 100 : 0;
    const avgEdge = bets.length > 0 ? bets.reduce((s, b) => s + Number(b.edge_pct ?? 0), 0) / bets.length : 0;
    const clvBets = settled.filter((b) => b.clv != null);
    const avgCLV = clvBets.length > 0 ? clvBets.reduce((s, b) => s + Number(b.clv ?? 0), 0) / clvBets.length : 0;
    const officialCount = bets.filter((b) => isOfficialPlay(b.tier)).length;
    // ROI = totalProfit / totalStaked * 100 (using real dollar amounts)
    const totalProfit = settled.reduce((s, b) => s + Number(b.profit ?? 0), 0);
    const totalStaked = settled.reduce((s, b) => s + Number(b.dollar_amount ?? b.unit_amount ?? 0), 0);
    const roi = totalStaked > 0 ? (totalProfit / totalStaked) * 100 : 0;
    const systemFollowed = bets.filter((b) => b.followed_system === true).length;
    const systemRate = bets.length > 0 ? (systemFollowed / bets.length) * 100 : 0;

    const aRecord = tierRecord(bets, 'A PLAY');
    const bRecord = tierRecord(bets, 'B PLAY');
    const cRecord = tierRecord(bets, 'C PLAY');

    return { settled: settled.length, wins, losses, winRate, avgEdge, avgCLV, officialCount, roi, systemRate, aRecord, bRecord, cRecord };
  }, [bets]);

  const cards = [
    { label: 'Total Bets', value: bets.length.toString(), icon: BookOpen },
    { label: 'Official Plays', value: stats.officialCount.toString(), icon: Target },
    { label: 'Win Rate', value: `${stats.winRate.toFixed(1)}%`, icon: Target, positive: stats.winRate >= 50 },
    { label: 'ROI', value: `${stats.roi >= 0 ? '+' : ''}${stats.roi.toFixed(1)}%`, icon: TrendingUp, positive: stats.roi >= 0 },
    { label: 'Avg Edge', value: `${stats.avgEdge >= 0 ? '+' : ''}${stats.avgEdge.toFixed(1)}%`, icon: BarChart3, positive: stats.avgEdge >= 0 },
    { label: 'Avg CLV', value: `${stats.avgCLV >= 0 ? '+' : ''}${stats.avgCLV.toFixed(1)}%`, icon: ArrowUpRight, positive: stats.avgCLV >= 0 },
    { label: 'System Rate', value: `${stats.systemRate.toFixed(0)}%`, icon: Shield, positive: stats.systemRate >= 80 },
  ];

  const tiers = [
    { label: 'A Play', ...stats.aRecord, className: 'text-positive' },
    { label: 'B Play', ...stats.bRecord, className: 'text-positive' },
    { label: 'C Play', ...stats.cRecord, className: 'text-amber-400' },
  ];

  return (
    <div className="space-y-4">
      {/* Main stats */}
      <div className="grid grid-cols-2 md:grid-cols-7 gap-3">
        {cards.map(({ label, value, icon: Icon, positive }) => (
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

      {/* Tier breakdown */}
      <div className="grid grid-cols-3 gap-3">
        {tiers.map((t) => (
          <div key={t.label} className="bg-card border border-border rounded-lg px-4 py-3">
            <span className={`text-[10px] font-bold uppercase tracking-wider ${t.className}`}>{t.label}</span>
            <div className="mt-2 space-y-1 text-xs">
              <div className="flex justify-between">
                <span className="text-muted-foreground">Record</span>
                <span className="font-semibold tabular-nums">{t.w}W – {t.l}L</span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">Win Rate</span>
                <span className={`font-semibold tabular-nums ${t.wr >= 50 ? 'text-positive' : t.settled > 0 ? 'text-negative' : 'text-muted-foreground'}`}>
                  {t.settled > 0 ? `${t.wr.toFixed(1)}%` : '—'}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">Total</span>
                <span className="font-medium tabular-nums">{t.total} bets</span>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
