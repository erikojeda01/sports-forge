import { X, CheckCircle, XCircle, AlertTriangle, BarChart3, Lightbulb, Target } from 'lucide-react';
import { StatusBadge, EdgeDisplay, ConfidenceBar } from '@/components/StatusBadge';
import type { Recommendation, RiskTier } from '@/lib/types';

export interface WhyBetData {
  player: string;
  team: string;
  prop: string;
  side: 'over' | 'under';
  line: number;
  book: string;
  odds?: number;
  modelProjection: number;
  edge: number;
  confidence: number;
  risk: RiskTier;
  recommendation: Recommendation;
  simHitRate?: number;
  reasonsFor: string[];
  reasonsAgainst: string[];
  uncertaintyFlags?: string[];
}

// Generate a natural-language summary from structured data
function buildSummary(d: WhyBetData): string {
  const projDir = d.side === 'over' ? 'higher' : 'lower';
  const edge = d.edge > 0 ? `+${d.edge.toFixed(1)}%` : `${d.edge.toFixed(1)}%`;
  const confLabel = d.confidence >= 75 ? 'strong' : d.confidence >= 60 ? 'moderate' : 'limited';
  return `This bet shows ${edge} edge because the model projects a ${projDir} outcome (${d.modelProjection.toFixed(1)}) than the sportsbook line (${d.line}), supported by ${confLabel} confidence from matchup context and recent performance trends.`;
}

function buildThinkingNote(d: WhyBetData): string {
  if (d.recommendation === 'strong') return 'This is a high-confidence play where the edge comes from both projection advantage and strong contextual support. Bet within your unit structure.';
  if (d.recommendation === 'lean') return 'This is a moderate-confidence play where the edge exists but uncertainty factors warrant a smaller position or further review.';
  return 'The model does not find a clear advantage. Either the market is efficient or uncertainty is too high. Consider passing.';
}

interface Props {
  data: WhyBetData;
  onClose: () => void;
}

export function WhyThisBet({ data, onClose }: Props) {
  const d = data;

  return (
    <div className="fixed inset-0 z-50 flex justify-end" onClick={onClose}>
      <div className="absolute inset-0 bg-background/80 backdrop-blur-sm" />
      <div
        className="relative w-[560px] max-w-full h-full bg-card border-l border-border overflow-y-auto animate-in slide-in-from-right duration-300"
        onClick={e => e.stopPropagation()}
      >
        {/* Header */}
        <div className="sticky top-0 z-10 bg-card border-b border-border px-5 py-4">
          <div className="flex items-start justify-between">
            <div>
              <div className="flex items-center gap-2 mb-1">
                <Lightbulb className="h-4 w-4 text-caution" />
                <h2 className="text-sm font-bold uppercase tracking-wider text-muted-foreground">Why This Bet?</h2>
              </div>
              <p className="text-lg font-bold">{d.player} <span className="text-muted-foreground text-sm font-normal">({d.team})</span></p>
              <div className="flex items-center gap-2 mt-1">
                <span className="text-sm text-muted-foreground">{d.prop}</span>
                <span className={`text-sm font-bold ${d.side === 'over' ? 'text-positive' : 'text-negative'}`}>
                  {d.side.toUpperCase()} {d.line}
                </span>
                {d.odds && <span className="text-xs text-muted-foreground">({d.odds > 0 ? '+' : ''}{d.odds})</span>}
              </div>
            </div>
            <button onClick={onClose} className="p-1.5 rounded hover:bg-muted transition-colors">
              <X className="h-4 w-4" />
            </button>
          </div>
          {/* Decision strip */}
          <div className="flex items-center gap-3 mt-3 pt-3 border-t border-border/50">
            <StatusBadge type={d.recommendation} className="text-sm px-3 py-1" />
            <EdgeDisplay value={d.edge} />
            <ConfidenceBar value={d.confidence} />
            <StatusBadge type={d.risk} className="text-xs" />
          </div>
        </div>

        <div className="px-5 py-5 space-y-5">
          {/* ── 1. SUMMARY ── */}
          <section>
            <h3 className="text-[10px] font-semibold uppercase tracking-widest text-muted-foreground mb-2 flex items-center gap-1.5">
              <Target className="h-3 w-3" /> Summary
            </h3>
            <p className="text-sm leading-relaxed text-foreground/90">{buildSummary(d)}</p>
          </section>

          {/* ── 2. KEY FACTORS ── */}
          <section>
            <h3 className="text-[10px] font-semibold uppercase tracking-widest text-positive mb-2 flex items-center gap-1.5">
              <CheckCircle className="h-3 w-3" /> Key Factors
            </h3>
            <div className="space-y-1.5">
              {/* Model vs Line */}
              <div className="flex items-start gap-2 text-sm">
                <span className="text-positive mt-0.5">•</span>
                <span className="text-foreground/80">
                  <span className="font-medium text-foreground">Model vs Line:</span> Projects{' '}
                  <span className="font-bold tabular-nums text-positive">{d.modelProjection.toFixed(1)}</span> vs{' '}
                  <span className="tabular-nums">{d.line}</span> line
                  {d.edge > 0 && <> — <span className="font-bold text-positive">+{d.edge.toFixed(1)}%</span> edge</>}
                </span>
              </div>
              {/* Reasons */}
              {d.reasonsFor.map((r, i) => (
                <div key={i} className="flex items-start gap-2 text-sm">
                  <span className="text-positive mt-0.5">•</span>
                  <span className="text-foreground/80">{r}</span>
                </div>
              ))}
              {/* Simulation */}
              {d.simHitRate && (
                <div className="flex items-start gap-2 text-sm">
                  <span className="text-positive mt-0.5">•</span>
                  <span className="text-foreground/80">
                    <span className="font-medium text-foreground">Simulation:</span>{' '}
                    <span className="font-bold tabular-nums text-positive">{d.simHitRate}%</span> hit rate over 1,000 runs
                  </span>
                </div>
              )}
            </div>
          </section>

          {/* ── 3. RISK FACTORS ── */}
          <section>
            <h3 className="text-[10px] font-semibold uppercase tracking-widest text-negative mb-2 flex items-center gap-1.5">
              <XCircle className="h-3 w-3" /> Risk Factors
            </h3>
            {d.reasonsAgainst.length > 0 ? (
              <div className="space-y-1.5">
                {d.reasonsAgainst.map((r, i) => (
                  <div key={i} className="flex items-start gap-2 text-sm">
                    <span className="text-negative mt-0.5">•</span>
                    <span className="text-foreground/80">{r}</span>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-sm text-muted-foreground italic">No major risk factors identified — verify context before betting.</p>
            )}
            {d.uncertaintyFlags && d.uncertaintyFlags.length > 0 && (
              <div className="mt-3 space-y-1.5">
                <h4 className="text-[10px] font-semibold uppercase tracking-widest text-caution flex items-center gap-1">
                  <AlertTriangle className="h-3 w-3" /> Uncertainty
                </h4>
                {d.uncertaintyFlags.map((f, i) => (
                  <div key={i} className="flex items-start gap-2 text-sm">
                    <span className="text-caution mt-0.5">•</span>
                    <span className="text-foreground/80">{f}</span>
                  </div>
                ))}
              </div>
            )}
          </section>

          {/* ── 4. DATA SNAPSHOT ── */}
          <section>
            <h3 className="text-[10px] font-semibold uppercase tracking-widest text-muted-foreground mb-2 flex items-center gap-1.5">
              <BarChart3 className="h-3 w-3" /> Data Snapshot
            </h3>
            <div className="grid grid-cols-3 gap-2.5">
              {[
                { label: 'Sportsbook Line', value: String(d.line), sub: d.book },
                { label: 'Model Projection', value: d.modelProjection.toFixed(1), highlight: true },
                { label: 'Edge', value: `${d.edge > 0 ? '+' : ''}${d.edge.toFixed(1)}%`, highlight: d.edge > 0 },
                { label: 'Confidence', value: String(d.confidence), highlight: d.confidence >= 70 },
                { label: 'Sim Hit Rate', value: d.simHitRate ? `${d.simHitRate}%` : '—', highlight: (d.simHitRate || 0) >= 60 },
                { label: 'Risk Level', value: d.risk.charAt(0).toUpperCase() + d.risk.slice(1) },
              ].map(s => (
                <div key={s.label} className="bg-muted/30 rounded-lg p-3 border border-border/30 text-center">
                  <p className="text-[9px] uppercase tracking-wider text-muted-foreground font-medium">{s.label}</p>
                  <p className={`text-base font-bold tabular-nums mt-1 ${s.highlight ? 'text-positive' : ''}`}>{s.value}</p>
                  {s.sub && <p className="text-[10px] text-muted-foreground mt-0.5">{s.sub}</p>}
                </div>
              ))}
            </div>
          </section>

          {/* ── 5. FINAL RECOMMENDATION ── */}
          <section className={`rounded-lg p-4 border ${
            d.recommendation === 'strong' ? 'bg-positive/5 border-positive/20' :
            d.recommendation === 'lean' ? 'bg-caution/5 border-caution/20' :
            'bg-muted/30 border-border/50'
          }`}>
            <div className="flex items-center gap-2 mb-2">
              <StatusBadge type={d.recommendation} className="text-sm px-3 py-1" />
              <span className="text-sm font-bold">Final Recommendation</span>
            </div>
            <p className="text-sm text-foreground/80 leading-relaxed">
              {d.recommendation === 'strong'
                ? `The model finds strong value on ${d.player} ${d.prop} ${d.side.toUpperCase()} ${d.line} with +${d.edge.toFixed(1)}% edge and ${d.confidence} confidence. This is a primary bet opportunity.`
                : d.recommendation === 'lean'
                ? `There is moderate value on ${d.player} ${d.prop} ${d.side.toUpperCase()} ${d.line}, but uncertainty factors suggest a smaller position or additional review before committing.`
                : `The model does not find sufficient edge on ${d.player} ${d.prop}. The market appears efficient or uncertainty is too high. Recommended to pass.`
              }
            </p>
          </section>

          {/* ── 6. HOW TO THINK ABOUT THIS ── */}
          <section className="bg-muted/20 rounded-lg p-4 border border-border/30">
            <h3 className="text-[10px] font-semibold uppercase tracking-widest text-muted-foreground mb-2 flex items-center gap-1.5">
              <Lightbulb className="h-3 w-3 text-caution" /> How to Think About This Bet
            </h3>
            <p className="text-sm text-muted-foreground leading-relaxed">{buildThinkingNote(d)}</p>
          </section>
        </div>
      </div>
    </div>
  );
}

/** Small inline "Why?" button with optional quick reason for tables */
export function WhyButton({ onClick, className, quickReason }: { onClick: () => void; className?: string; quickReason?: string }) {
  return (
    <div className={`inline-flex items-center gap-1.5 ${className || ''}`}>
      <button
        onClick={(e) => { e.stopPropagation(); onClick(); }}
        className="inline-flex items-center gap-0.5 px-1.5 py-0.5 text-[10px] font-semibold rounded border border-caution/30 bg-caution/5 text-caution hover:bg-caution/15 transition-colors shrink-0"
        title="Why this bet?"
      >
        <Lightbulb className="h-2.5 w-2.5" />
        Why?
      </button>
      {quickReason && (
        <span className="text-[10px] text-muted-foreground italic truncate max-w-[140px]" title={quickReason}>
          {quickReason}
        </span>
      )}
    </div>
  );
}
