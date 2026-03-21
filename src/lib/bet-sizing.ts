// ── Auto Bet Sizing Engine ──
// Risk-adjusted fractional Kelly approach with behavioral guardrails

export interface SizingInputs {
  bankroll: number;
  unitSize: number;        // base unit in dollars
  maxPctPerBet: number;    // e.g. 5 = 5%
  maxDailyExposure: number;// % of bankroll
  kellyFraction: number;   // 0.1 – 1.0 (default 0.25 = quarter Kelly)

  // Bet-level
  edge: number;            // e.g. 8.2
  confidence: number;      // 0–100
  riskTier: 'low' | 'medium' | 'high';
  modelProb: number;       // 0–1
  impliedProb: number;     // 0–1

  // Session state (optional)
  sessionActive?: boolean;
  sessionBankroll?: number;
  sessionBetsRemaining?: number;
  sessionDrawdown?: number;  // current loss in session
  sessionMaxLoss?: number;

  // Behavioral (optional)
  losingStreak?: number;
  recentBetCount?: number;  // bets in last 20 min
  betSizeIncreasing?: boolean;
  checklistSkipped?: boolean;
}

export type SizeState = 'full' | 'standard' | 'reduced' | 'minimal' | 'blocked';

export interface SizingResult {
  units: number;
  dollars: number;
  state: SizeState;
  reason: string;
  breakdown: {
    baseUnits: number;
    edgeMultiplier: number;
    confidenceMultiplier: number;
    riskPenalty: number;
    sessionPenalty: number;
    behaviorPenalty: number;
    capApplied: boolean;
  };
  warnings: string[];
}

const STATE_LABELS: Record<SizeState, string> = {
  full: 'Full Size',
  standard: 'Standard Size',
  reduced: 'Reduced Size',
  minimal: 'Minimal Size',
  blocked: 'No Bet',
};

export function getStateLabel(state: SizeState): string {
  return STATE_LABELS[state];
}

export function calculateBetSize(inputs: SizingInputs): SizingResult {
  const warnings: string[] = [];

  // ── Step 1: Kelly-based raw sizing ──
  // Kelly = (edge / odds_ratio), but simplified: edge * kellyFraction
  const kellyRaw = (inputs.edge / 100) * inputs.kellyFraction;
  const baseUnits = Math.max(kellyRaw * (inputs.bankroll / inputs.unitSize), 0);

  // ── Step 2: Edge multiplier (scale up for large edges) ──
  const edgeMultiplier = inputs.edge >= 8 ? 1.2
    : inputs.edge >= 5 ? 1.0
    : inputs.edge >= 3 ? 0.8
    : 0.5;

  // ── Step 3: Confidence multiplier ──
  const confidenceMultiplier = inputs.confidence >= 80 ? 1.15
    : inputs.confidence >= 70 ? 1.0
    : inputs.confidence >= 60 ? 0.85
    : inputs.confidence >= 50 ? 0.65
    : 0.4;

  // ── Step 4: Risk/volatility penalty ──
  const riskPenalty = inputs.riskTier === 'low' ? 1.0
    : inputs.riskTier === 'medium' ? 0.75
    : 0.5;

  // ── Step 5: Session penalty ──
  let sessionPenalty = 1.0;
  if (inputs.sessionActive) {
    const remaining = (inputs.sessionMaxLoss || 0) - Math.abs(inputs.sessionDrawdown || 0);
    if (remaining <= 0) {
      return blocked('Session loss limit reached', { baseUnits, edgeMultiplier, confidenceMultiplier, riskPenalty, sessionPenalty: 0, behaviorPenalty: 1, capApplied: false }, warnings);
    }
    if (inputs.sessionBetsRemaining !== undefined && inputs.sessionBetsRemaining <= 0) {
      return blocked('Session max bets reached', { baseUnits, edgeMultiplier, confidenceMultiplier, riskPenalty, sessionPenalty: 0, behaviorPenalty: 1, capApplied: false }, warnings);
    }
    const drawdownPct = Math.abs(inputs.sessionDrawdown || 0) / (inputs.sessionBankroll || inputs.bankroll);
    if (drawdownPct > 0.5) {
      sessionPenalty = 0.4;
      warnings.push('Heavy session drawdown — size heavily reduced');
    } else if (drawdownPct > 0.25) {
      sessionPenalty = 0.7;
      warnings.push('Moderate session drawdown — size reduced');
    }
  }

  // ── Step 6: Behavioral penalty ──
  let behaviorPenalty = 1.0;
  if ((inputs.losingStreak || 0) >= 3) {
    behaviorPenalty *= 0.5;
    warnings.push('Losing streak detected — size halved');
  } else if ((inputs.losingStreak || 0) >= 2) {
    behaviorPenalty *= 0.75;
    warnings.push('On a 2-loss streak — size reduced');
  }
  if ((inputs.recentBetCount || 0) >= 5) {
    behaviorPenalty *= 0.6;
    warnings.push('High bet frequency — possible tilt');
  } else if ((inputs.recentBetCount || 0) >= 3) {
    behaviorPenalty *= 0.8;
    warnings.push('Multiple recent bets — consider slowing down');
  }
  if (inputs.betSizeIncreasing) {
    behaviorPenalty *= 0.7;
    warnings.push('Bet size increasing after losses');
  }
  if (inputs.checklistSkipped) {
    behaviorPenalty *= 0.6;
    warnings.push('Checklist was skipped');
  }

  // ── Step 7: Calculate final units ──
  let finalUnits = baseUnits * edgeMultiplier * confidenceMultiplier * riskPenalty * sessionPenalty * behaviorPenalty;

  // ── Step 8: Apply caps ──
  const maxDollars = inputs.bankroll * (inputs.maxPctPerBet / 100);
  const maxUnits = maxDollars / inputs.unitSize;
  let capApplied = false;
  if (finalUnits > maxUnits) {
    finalUnits = maxUnits;
    capApplied = true;
  }

  // Minimum 0.25u if bet is viable
  finalUnits = Math.max(Math.round(finalUnits * 4) / 4, 0.25);
  const dollars = Math.round(finalUnits * inputs.unitSize);

  // ── Determine state ──
  let state: SizeState;
  if (finalUnits >= 1.5) state = 'full';
  else if (finalUnits >= 1.0) state = 'standard';
  else if (finalUnits >= 0.5) state = 'reduced';
  else state = 'minimal';

  // ── Build reason ──
  const parts: string[] = [];
  if (inputs.edge >= 7) parts.push('strong edge');
  else if (inputs.edge >= 4) parts.push('solid edge');
  else parts.push('thin edge');
  if (inputs.confidence >= 75) parts.push('high confidence');
  else if (inputs.confidence >= 60) parts.push('moderate confidence');
  else parts.push('low confidence');
  if (inputs.riskTier === 'high') parts.push('high volatility');
  if (warnings.length) parts.push(warnings[0].toLowerCase());
  if (capApplied) parts.push('capped by bankroll rules');
  const reason = `${finalUnits.toFixed(2)}u — ${parts.join(', ')}`;

  return {
    units: finalUnits,
    dollars,
    state,
    reason,
    breakdown: { baseUnits, edgeMultiplier, confidenceMultiplier, riskPenalty, sessionPenalty, behaviorPenalty, capApplied },
    warnings,
  };
}

function blocked(reason: string, breakdown: SizingResult['breakdown'], warnings: string[]): SizingResult {
  warnings.push(reason);
  return { units: 0, dollars: 0, state: 'blocked', reason: `No Bet — ${reason}`, breakdown, warnings };
}

// ── Quick sizing for display in tables ──
export function quickSize(edge: number, confidence: number, riskTier: 'low' | 'medium' | 'high'): SizingResult {
  return calculateBetSize({
    bankroll: 5000, unitSize: 50, maxPctPerBet: 5, maxDailyExposure: 15,
    kellyFraction: 0.25, edge, confidence, riskTier,
    modelProb: 0.5 + edge / 200, impliedProb: 0.5,
  });
}
