import { useState } from 'react';
import {
  X, CheckCircle, AlertTriangle, Shield, Brain, FileText,
  ChevronRight, Info,
} from 'lucide-react';

export interface ChecklistData {
  reason: string;
  reasonText?: string;
  meetsStrategy: boolean | null;
  confidence: number;
  withinUnitSize: boolean;
  withinExposure: boolean;
  riskLevel: 'low' | 'medium' | 'high';
  supportingFactors: string[];
  reasonsAgainst: string;
  filmNotes?: string;
  simSnapshot?: string;
}

const REASONS = [
  { id: 'edge', label: 'Edge-based', desc: 'Model projects value above market line' },
  { id: 'matchup', label: 'Matchup advantage', desc: 'Favorable contextual matchup identified' },
  { id: 'film', label: 'Film insight', desc: 'Qualitative observation from video review' },
  { id: 'market', label: 'Market inefficiency', desc: 'Sportsbook line is off-market vs consensus' },
  { id: 'other', label: 'Other', desc: 'Custom reason' },
];

const SUPPORTING = [
  { id: 'model', label: 'Model edge' },
  { id: 'simulation', label: 'Simulation result' },
  { id: 'film', label: 'Film insight' },
  { id: 'matchup', label: 'Matchup context' },
];

interface Props {
  onSubmit: (data: ChecklistData) => void;
  onCancel: () => void;
  betSummary?: { player: string; prop: string; line: number; sportsbook: string };
}

export function PreBetChecklist({ onSubmit, onCancel, betSummary }: Props) {
  const [step, setStep] = useState(0);
  const [data, setData] = useState<ChecklistData>({
    reason: '',
    meetsStrategy: null,
    confidence: 65,
    withinUnitSize: true,
    withinExposure: true,
    riskLevel: 'medium',
    supportingFactors: [],
    reasonsAgainst: '',
  });

  const steps = ['Why', 'Strategy', 'Risk', 'Evidence', 'Review'];
  const canProceed = () => {
    if (step === 0) return !!data.reason && (data.reason !== 'other' || !!data.reasonText);
    if (step === 1) return data.meetsStrategy !== null;
    if (step === 2) return true;
    if (step === 3) return data.reasonsAgainst.trim().length >= 10 && data.supportingFactors.length > 0;
    return true;
  };

  const warnings: string[] = [];
  if (data.confidence < 50) warnings.push('Confidence is below 50 — historically unprofitable range');
  if (!data.withinUnitSize) warnings.push('Bet exceeds your unit size rules');
  if (!data.withinExposure) warnings.push('Bet exceeds your daily exposure limit');
  if (data.meetsStrategy === false) warnings.push('This bet does not meet your stated strategy');
  if (data.riskLevel === 'high' && data.confidence < 70) warnings.push('High risk with moderate confidence — proceed carefully');

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm">
      <div className="bg-card border border-border rounded-xl shadow-2xl w-full max-w-lg mx-4 overflow-hidden">
        {/* Header */}
        <div className="flex items-center justify-between p-4 border-b border-border">
          <div className="flex items-center gap-2">
            <Shield className="h-4 w-4 text-primary" />
            <h2 className="text-sm font-bold">Pre-Bet Discipline Check</h2>
          </div>
          <button onClick={onCancel} className="p-1 rounded hover:bg-muted transition-colors">
            <X className="h-4 w-4 text-muted-foreground" />
          </button>
        </div>

        {/* Bet Summary */}
        {betSummary && (
          <div className="px-4 py-2.5 bg-muted/30 border-b border-border/50 text-xs">
            <span className="font-semibold">{betSummary.player}</span>
            <span className="text-muted-foreground"> · {betSummary.prop} · {betSummary.line} · {betSummary.sportsbook}</span>
          </div>
        )}

        {/* Step Indicator */}
        <div className="flex items-center gap-1 px-4 pt-3">
          {steps.map((s, i) => (
            <div key={s} className="flex items-center gap-1 flex-1">
              <div className={`h-1.5 flex-1 rounded-full transition-colors ${i <= step ? 'bg-primary' : 'bg-muted'}`} />
            </div>
          ))}
        </div>
        <div className="px-4 pt-1 pb-3">
          <p className="text-[10px] text-muted-foreground uppercase tracking-wider">{steps[step]} · Step {step + 1} of {steps.length}</p>
        </div>

        {/* Content */}
        <div className="px-4 pb-4 min-h-[260px]">
          {step === 0 && (
            <div className="space-y-3">
              <p className="text-sm font-semibold">Why are you placing this bet?</p>
              <div className="space-y-2">
                {REASONS.map(r => (
                  <button
                    key={r.id}
                    onClick={() => setData(d => ({ ...d, reason: r.id }))}
                    className={`w-full text-left p-3 rounded-lg border transition-colors ${
                      data.reason === r.id ? 'border-primary bg-primary/5' : 'border-border hover:border-muted-foreground/30'
                    }`}
                  >
                    <p className="text-sm font-medium">{r.label}</p>
                    <p className="text-[11px] text-muted-foreground">{r.desc}</p>
                  </button>
                ))}
              </div>
              {data.reason === 'other' && (
                <input
                  value={data.reasonText || ''}
                  onChange={e => setData(d => ({ ...d, reasonText: e.target.value }))}
                  placeholder="Describe your reasoning..."
                  className="w-full bg-muted/50 border border-border rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-1 focus:ring-primary"
                />
              )}
            </div>
          )}

          {step === 1 && (
            <div className="space-y-4">
              <div>
                <p className="text-sm font-semibold mb-2">Does this bet meet your strategy?</p>
                <div className="flex gap-2">
                  {[true, false].map(v => (
                    <button
                      key={String(v)}
                      onClick={() => setData(d => ({ ...d, meetsStrategy: v }))}
                      className={`flex-1 p-3 rounded-lg border text-sm font-medium transition-colors ${
                        data.meetsStrategy === v
                          ? v ? 'border-positive bg-positive/5 text-positive' : 'border-negative bg-negative/5 text-negative'
                          : 'border-border hover:border-muted-foreground/30'
                      }`}
                    >
                      {v ? 'Yes' : 'No'}
                    </button>
                  ))}
                </div>
              </div>
              <div>
                <p className="text-sm font-semibold mb-2">Confidence Level: <span className={`tabular-nums ${data.confidence >= 70 ? 'text-positive' : data.confidence >= 50 ? 'text-caution' : 'text-negative'}`}>{data.confidence}</span></p>
                <input
                  type="range"
                  min={0} max={100}
                  value={data.confidence}
                  onChange={e => setData(d => ({ ...d, confidence: Number(e.target.value) }))}
                  className="w-full accent-primary"
                />
                <div className="flex justify-between text-[10px] text-muted-foreground">
                  <span>Low</span><span>Medium</span><span>High</span>
                </div>
              </div>
            </div>
          )}

          {step === 2 && (
            <div className="space-y-4">
              <div>
                <p className="text-sm font-semibold mb-2">Risk Classification</p>
                <div className="flex gap-2">
                  {(['low', 'medium', 'high'] as const).map(r => (
                    <button
                      key={r}
                      onClick={() => setData(d => ({ ...d, riskLevel: r }))}
                      className={`flex-1 p-3 rounded-lg border text-sm font-medium capitalize transition-colors ${
                        data.riskLevel === r
                          ? r === 'low' ? 'border-positive bg-positive/5 text-positive'
                            : r === 'medium' ? 'border-caution bg-caution/5 text-caution'
                            : 'border-negative bg-negative/5 text-negative'
                          : 'border-border hover:border-muted-foreground/30'
                      }`}
                    >{r}</button>
                  ))}
                </div>
              </div>
              <div>
                <p className="text-sm font-semibold mb-2">Bankroll Compliance</p>
                <div className="space-y-2">
                  {[
                    { key: 'withinUnitSize', label: 'Within unit size limits' },
                    { key: 'withinExposure', label: 'Within daily exposure limits' },
                  ].map(item => (
                    <button
                      key={item.key}
                      onClick={() => setData(d => ({ ...d, [item.key]: !(d as any)[item.key] }))}
                      className={`w-full flex items-center gap-3 p-3 rounded-lg border transition-colors ${
                        (data as any)[item.key] ? 'border-positive/30 bg-positive/5' : 'border-negative/30 bg-negative/5'
                      }`}
                    >
                      <CheckCircle className={`h-4 w-4 ${(data as any)[item.key] ? 'text-positive' : 'text-negative'}`} />
                      <span className="text-sm">{item.label}</span>
                    </button>
                  ))}
                </div>
              </div>
            </div>
          )}

          {step === 3 && (
            <div className="space-y-4">
              <div>
                <p className="text-sm font-semibold mb-2">Supporting Factors</p>
                <div className="grid grid-cols-2 gap-2">
                  {SUPPORTING.map(s => {
                    const active = data.supportingFactors.includes(s.id);
                    return (
                      <button
                        key={s.id}
                        onClick={() => setData(d => ({
                          ...d,
                          supportingFactors: active
                            ? d.supportingFactors.filter(f => f !== s.id)
                            : [...d.supportingFactors, s.id],
                        }))}
                        className={`p-2.5 rounded-lg border text-xs font-medium transition-colors ${
                          active ? 'border-primary bg-primary/5 text-primary' : 'border-border hover:border-muted-foreground/30'
                        }`}
                      >{s.label}</button>
                    );
                  })}
                </div>
              </div>
              <div>
                <p className="text-sm font-semibold mb-1">Reasons Against <span className="text-negative">*</span></p>
                <p className="text-[10px] text-muted-foreground mb-2">Force critical thinking — what could go wrong?</p>
                <textarea
                  value={data.reasonsAgainst}
                  onChange={e => setData(d => ({ ...d, reasonsAgainst: e.target.value }))}
                  placeholder="e.g., Pitcher has short leash, bullpen could limit innings..."
                  rows={3}
                  className="w-full bg-muted/50 border border-border rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-1 focus:ring-primary resize-none"
                />
                {data.reasonsAgainst.trim().length < 10 && (
                  <p className="text-[10px] text-negative mt-1">Minimum 10 characters required</p>
                )}
              </div>
            </div>
          )}

          {step === 4 && (
            <div className="space-y-3">
              <p className="text-sm font-semibold">Review & Confirm</p>
              {warnings.length > 0 && (
                <div className="bg-negative/5 border border-negative/20 rounded-lg p-3 space-y-1.5">
                  {warnings.map((w, i) => (
                    <div key={i} className="flex items-start gap-2">
                      <AlertTriangle className="h-3.5 w-3.5 text-negative shrink-0 mt-0.5" />
                      <p className="text-xs text-negative">{w}</p>
                    </div>
                  ))}
                </div>
              )}
              <div className="bg-muted/30 rounded-lg p-3 space-y-2 text-xs">
                <Row label="Reason" value={REASONS.find(r => r.id === data.reason)?.label || data.reasonText || '—'} />
                <Row label="Meets Strategy" value={data.meetsStrategy ? 'Yes' : 'No'} color={data.meetsStrategy ? 'text-positive' : 'text-negative'} />
                <Row label="Confidence" value={String(data.confidence)} color={data.confidence >= 70 ? 'text-positive' : data.confidence >= 50 ? 'text-caution' : 'text-negative'} />
                <Row label="Risk" value={data.riskLevel} color={data.riskLevel === 'low' ? 'text-positive' : data.riskLevel === 'medium' ? 'text-caution' : 'text-negative'} />
                <Row label="Bankroll" value={data.withinUnitSize && data.withinExposure ? 'Compliant' : 'Violation'} color={data.withinUnitSize && data.withinExposure ? 'text-positive' : 'text-negative'} />
                <Row label="Supporting" value={data.supportingFactors.map(f => SUPPORTING.find(s => s.id === f)?.label).join(', ') || '—'} />
                <div className="pt-1 border-t border-border/50">
                  <p className="text-muted-foreground mb-0.5">Reasons Against:</p>
                  <p className="text-foreground">{data.reasonsAgainst}</p>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="flex items-center justify-between p-4 border-t border-border bg-muted/20">
          <button
            onClick={() => step > 0 ? setStep(s => s - 1) : onCancel()}
            className="text-xs text-muted-foreground hover:text-foreground transition-colors"
          >
            {step > 0 ? '← Back' : 'Cancel'}
          </button>
          <button
            disabled={!canProceed()}
            onClick={() => step < 4 ? setStep(s => s + 1) : onSubmit(data)}
            className={`flex items-center gap-1.5 px-4 py-2 rounded-lg text-xs font-semibold transition-colors ${
              canProceed()
                ? step === 4
                  ? 'bg-positive text-positive-foreground hover:bg-positive/90'
                  : 'bg-primary text-primary-foreground hover:bg-primary/90'
                : 'bg-muted text-muted-foreground cursor-not-allowed'
            }`}
          >
            {step === 4 ? 'Confirm & Place Bet' : 'Continue'}
            <ChevronRight className="h-3 w-3" />
          </button>
        </div>
      </div>
    </div>
  );
}

function Row({ label, value, color }: { label: string; value: string; color?: string }) {
  return (
    <div className="flex justify-between">
      <span className="text-muted-foreground">{label}</span>
      <span className={`font-medium capitalize ${color || ''}`}>{value}</span>
    </div>
  );
}
