import { X, Trophy, AlertTriangle, Shield, TrendingUp, ChevronRight, Scale } from 'lucide-react';
import { StatusBadge, EdgeDisplay } from '@/components/StatusBadge';
import { SizingBadge } from '@/components/BetSizing';
import { quickSize } from '@/lib/bet-sizing';
import type { PropOpportunity } from '@/lib/types';

interface CompareBetsProps {
  bets: [PropOpportunity, PropOpportunity];
  onClose: () => void;
}

function MetricRow({ label, valA, valB, higherIsBetter = true }: {
  label: string; valA: number; valB: number; higherIsBetter?: boolean;
}) {
  const aWins = higherIsBetter ? valA > valB : valA < valB;
  const bWins = higherIsBetter ? valB > valA : valB < valA;
  const tied = valA === valB;
  return (
    <div className="grid grid-cols-[1fr_auto_1fr] items-center gap-3 py-2 border-b border-border/30">
      <div className={`text-right tabular-nums text-sm font-bold ${aWins && !tied ? 'text-positive' : 'text-foreground'}`}>
        {typeof valA === 'number' ? (label.includes('%') || label.includes('Edge') || label.includes('Hit') ? `${valA.toFixed(1)}%` : valA.toFixed(1)) : valA}
        {aWins && !tied && <span className="text-[9px] ml-1 text-positive">✓</span>}
      </div>
      <span className="text-[10px] text-muted-foreground uppercase tracking-wider w-20 text-center">{label}</span>
      <div className={`text-left tabular-nums text-sm font-bold ${bWins && !tied ? 'text-positive' : 'text-foreground'}`}>
        {bWins && !tied && <span className="text-[9px] mr-1 text-positive">✓</span>}
        {typeof valB === 'number' ? (label.includes('%') || label.includes('Edge') || label.includes('Hit') ? `${valB.toFixed(1)}%` : valB.toFixed(1)) : valB}
      </div>
    </div>
  );
}

const riskOrder = { low: 1, medium: 2, high: 3 } as const;

function generateRecommendation(a: PropOpportunity, b: PropOpportunity): string {
  const aScore = a.edge * 0.4 + a.confidence * 0.4 + (4 - riskOrder[a.riskTier]) * 10 * 0.2;
  const bScore = b.edge * 0.4 + b.confidence * 0.4 + (4 - riskOrder[b.riskTier]) * 10 * 0.2;
  const winner = aScore >= bScore ? a : b;
  const loser = aScore >= bScore ? b : a;
  const label = aScore >= bScore ? 'Bet A' : 'Bet B';
  const loserLabel = aScore >= bScore ? 'Bet B' : 'Bet A';

  if (Math.abs(aScore - bScore) < 2) {
    return `Both bets are close in overall value. ${label} has a slight edge (+${winner.edge.toFixed(1)}% vs +${loser.edge.toFixed(1)}%), but ${loserLabel} has ${loser.riskTier === 'low' ? 'lower risk' : 'comparable risk'}. Either is reasonable — pick based on your slate exposure.`;
  }
  return `${label} (${winner.player}) is the stronger choice with +${winner.edge.toFixed(1)}% edge and ${winner.confidence} confidence. ${loserLabel} has ${loser.edge < winner.edge ? 'less edge' : 'lower confidence'} and ${loser.riskTier} risk. If choosing one, ${label} provides better expected value.`;
}

function getSupportingFactors(p: PropOpportunity): string[] {
  const factors: string[] = [];
  if (p.edge >= 7) factors.push('Strong model edge vs sportsbook line');
  else if (p.edge >= 4) factors.push('Moderate model edge vs line');
  if (p.confidence >= 75) factors.push('High projection confidence');
  else if (p.confidence >= 60) factors.push('Solid confidence level');
  factors.push(p.rationale.split('.')[0]);
  if (p.riskTier === 'low') factors.push('Stable role and low variance');
  return factors;
}

function getRiskFactors(p: PropOpportunity): string[] {
  const risks: string[] = [];
  if (p.riskTier === 'high') risks.push('High outcome volatility');
  if (p.riskTier === 'medium') risks.push('Moderate variance in outcomes');
  if (p.confidence < 65) risks.push('Below-average model confidence');
  risks.push('Line may move before game time');
  if (p.edge < 5) risks.push('Edge is thin — small line movement erases value');
  return risks;
}

export function CompareBets({ bets, onClose }: CompareBetsProps) {
  const [a, b] = bets;
  const simHitA = Math.round(50 + a.edge * 1.5);
  const simHitB = Math.round(50 + b.edge * 1.5);
  const recommendation = generateRecommendation(a, b);
  const aFactors = getSupportingFactors(a);
  const bFactors = getSupportingFactors(b);
  const aRisks = getRiskFactors(a);
  const bRisks = getRiskFactors(b);

  return (
    <div className="fixed inset-0 z-50 flex items-start justify-center pt-12 pb-8 overflow-y-auto">
      <div className="fixed inset-0 bg-background/80 backdrop-blur-sm" onClick={onClose} />
      <div className="relative bg-card border border-border rounded-xl shadow-2xl w-full max-w-3xl mx-4">
        {/* Header */}
        <div className="flex items-center justify-between p-4 border-b border-border">
          <div className="flex items-center gap-2">
            <Scale className="h-4 w-4 text-primary" />
            <h2 className="text-sm font-semibold">Compare Bets</h2>
            <span className="text-[10px] text-muted-foreground">Side-by-side analysis</span>
          </div>
          <button onClick={onClose} className="p-1 rounded hover:bg-muted transition-colors">
            <X className="h-4 w-4 text-muted-foreground" />
          </button>
        </div>

        {/* Bet Headers */}
        <div className="grid grid-cols-2 divide-x divide-border/40">
          {[a, b].map((p, i) => (
            <div key={p.id} className="p-4 pb-3">
              <div className="flex items-center gap-2 mb-1.5">
                <span className="text-[9px] font-bold uppercase tracking-wider bg-muted text-muted-foreground px-1.5 py-0.5 rounded">Bet {i === 0 ? 'A' : 'B'}</span>
                <span className="text-[9px] font-semibold uppercase text-muted-foreground">{p.sport.toUpperCase()}</span>
                <StatusBadge type={p.recommendation} />
              </div>
              <p className="font-bold text-sm">{p.player}</p>
              <p className="text-xs text-muted-foreground">{p.propType} · {p.side.toUpperCase()} {p.line} · {p.sportsbook}</p>
              <p className="text-[10px] text-muted-foreground mt-0.5">{p.game}</p>
            </div>
          ))}
        </div>

        {/* Key Metrics Comparison */}
        <div className="px-6 py-3 border-t border-border">
          <p className="text-[10px] text-muted-foreground uppercase tracking-wider mb-2">Key Metrics</p>
          <MetricRow label="Edge %" valA={a.edge} valB={b.edge} />
          <MetricRow label="Confidence" valA={a.confidence} valB={b.confidence} />
          <MetricRow label="Projection" valA={a.modelProjection} valB={b.modelProjection} />
          <MetricRow label="Sim Hit %" valA={simHitA} valB={simHitB} />
          <div className="grid grid-cols-[1fr_auto_1fr] items-center gap-3 py-2 border-b border-border/30">
            <div className="text-right">
              <StatusBadge type={a.riskTier} className="text-[9px]" />
            </div>
            <span className="text-[10px] text-muted-foreground uppercase tracking-wider w-20 text-center">Risk</span>
            <div className="text-left">
              <StatusBadge type={b.riskTier} className="text-[9px]" />
            </div>
          </div>
          <MetricRow label="Line" valA={a.line} valB={b.line} higherIsBetter={false} />
          <div className="grid grid-cols-[1fr_auto_1fr] items-center gap-3 py-2 border-b border-border/30">
            <div className="text-right">
              <SizingBadge sizing={quickSize(a.edge, a.confidence, a.riskTier)} />
            </div>
            <span className="text-[10px] text-muted-foreground uppercase tracking-wider w-20 text-center">Size</span>
            <div className="text-left">
              <SizingBadge sizing={quickSize(b.edge, b.confidence, b.riskTier)} />
            </div>
          </div>
        </div>

        {/* Supporting & Risk Factors */}
        <div className="grid grid-cols-2 divide-x divide-border/40 border-t border-border">
          {[{ factors: aFactors, risks: aRisks, label: 'A' }, { factors: bFactors, risks: bRisks, label: 'B' }].map((side) => (
            <div key={side.label} className="p-4">
              <div className="mb-3">
                <div className="flex items-center gap-1.5 mb-1.5">
                  <TrendingUp className="h-3 w-3 text-positive" />
                  <p className="text-[10px] text-muted-foreground uppercase tracking-wider">Supporting Factors</p>
                </div>
                <div className="space-y-1">
                  {side.factors.map((f, i) => (
                    <p key={i} className="text-[11px] text-muted-foreground leading-relaxed flex items-start gap-1.5">
                      <span className="text-positive mt-0.5">•</span>{f}
                    </p>
                  ))}
                </div>
              </div>
              <div>
                <div className="flex items-center gap-1.5 mb-1.5">
                  <AlertTriangle className="h-3 w-3 text-caution" />
                  <p className="text-[10px] text-muted-foreground uppercase tracking-wider">Risk Factors</p>
                </div>
                <div className="space-y-1">
                  {side.risks.map((r, i) => (
                    <p key={i} className="text-[11px] text-caution/80 leading-relaxed flex items-start gap-1.5">
                      <span className="text-caution mt-0.5">•</span>{r}
                    </p>
                  ))}
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* AI Recommendation */}
        <div className="p-4 border-t border-border bg-primary/5 rounded-b-xl">
          <div className="flex items-center gap-1.5 mb-2">
            <Trophy className="h-3.5 w-3.5 text-primary" />
            <p className="text-[10px] text-primary uppercase tracking-wider font-semibold">AI Recommendation</p>
          </div>
          <p className="text-[12px] text-muted-foreground leading-relaxed">{recommendation}</p>
        </div>
      </div>
    </div>
  );
}
