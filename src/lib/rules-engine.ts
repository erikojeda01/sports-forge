/**
 * Silent Edge Rules Engine
 * Classifies bets into tiers and recommends stakes based on edge %.
 */

export type BetTier = 'A PLAY' | 'B PLAY' | 'C PLAY' | 'PASS';

export interface TierResult {
  tier: BetTier;
  stake: number;          // recommended units
  isOfficial: boolean;    // A + B = official plays
  className: string;      // tailwind token class
}

export function classifyEdge(edge: number | null | undefined): TierResult {
  if (edge == null || edge < 0.5)
    return { tier: 'PASS', stake: 0, isOfficial: false, className: 'text-negative' };
  if (edge >= 3)
    return { tier: 'A PLAY', stake: 1.0, isOfficial: true, className: 'text-positive' };
  if (edge >= 1.5)
    return { tier: 'B PLAY', stake: 0.5, isOfficial: true, className: 'text-positive' };
  return { tier: 'C PLAY', stake: 0.25, isOfficial: false, className: 'text-amber-400' };
}

export function tierLabel(tier: string | null | undefined): TierResult {
  const t = (tier ?? '').toUpperCase();
  if (t === 'A PLAY' || t === 'A') return { tier: 'A PLAY', stake: 1.0, isOfficial: true, className: 'text-positive' };
  if (t === 'B PLAY' || t === 'B') return { tier: 'B PLAY', stake: 0.5, isOfficial: true, className: 'text-positive' };
  if (t === 'C PLAY' || t === 'C') return { tier: 'C PLAY', stake: 0.25, isOfficial: false, className: 'text-amber-400' };
  return { tier: 'PASS', stake: 0, isOfficial: false, className: 'text-negative' };
}

export function isOfficialPlay(tier: string | null | undefined): boolean {
  const t = (tier ?? '').toUpperCase();
  return t === 'A PLAY' || t === 'B PLAY' || t === 'A' || t === 'B';
}

export function formatStake(units: number): string {
  if (units <= 0) return '—';
  return `${units.toFixed(units % 1 === 0 ? 0 : 2)}u`;
}

/**
 * Calculate CLV (Closing Line Value).
 * Converts American odds to implied probability, then computes difference.
 */
export function americanToImplied(odds: number): number {
  if (odds > 0) return 100 / (odds + 100) * 100;
  return Math.abs(odds) / (Math.abs(odds) + 100) * 100;
}

export function calculateCLV(oddsTaken: number, closingOdds: number): { clv: number; quality: 'positive' | 'negative' | 'neutral' } {
  const impliedTaken = americanToImplied(oddsTaken);
  const impliedClosing = americanToImplied(closingOdds);
  const clv = impliedClosing - impliedTaken;
  const quality = clv > 0.5 ? 'positive' : clv < -0.5 ? 'negative' : 'neutral';
  return { clv, quality };
}

export function clvQualityLabel(quality: string | null | undefined): { label: string; className: string } {
  if (quality === 'positive') return { label: 'Positive CLV', className: 'text-positive' };
  if (quality === 'negative') return { label: 'Negative CLV', className: 'text-negative' };
  if (quality === 'neutral') return { label: 'Neutral', className: 'text-muted-foreground' };
  return { label: '—', className: 'text-muted-foreground' };
}
