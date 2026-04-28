/**
 * Silent Edge 24 (SE24) Rules Engine
 * Classifies bets into SE24 buckets and recommends stakes based on edge %.
 *
 * BUCKETS:
 *   SE24 Elite (5-Star) = 85+ score, base edge 24+, no traps → Full unit play
 *   Strong (4-Star)     = 75-84 score, qualified edge → Half unit play
 *   Medium (3-Star)     = 60-74 score, visible edge → Quarter unit (monitor)
 *   Avoid (1-2 Star)    = <60 score, coin flip, or trapped → No play
 */

export type BetTier = 'SE24 ELITE' | 'STRONG' | 'MEDIUM' | 'PASS';

export interface TierResult {
  tier: BetTier;
  stake: number;          // recommended units
  isOfficial: boolean;    // SE24 Elite + Strong = official plays
  className: string;      // tailwind token class
  stars: number;          // 1-5 star rating
  bucket: string;         // display bucket name
}

export function classifyEdge(edge: number | null | undefined): TierResult {
  if (edge == null || edge < 1.5)
    return { tier: 'PASS', stake: 0, isOfficial: false, className: 'text-negative', stars: 1, bucket: 'Avoid' };
  if (edge >= 5)
    return { tier: 'SE24 ELITE', stake: 1.0, isOfficial: true, className: 'text-positive', stars: 5, bucket: 'SE24 Elite' };
  if (edge >= 3)
    return { tier: 'STRONG', stake: 0.5, isOfficial: true, className: 'text-positive', stars: 4, bucket: 'Strong' };
  return { tier: 'MEDIUM', stake: 0.25, isOfficial: false, className: 'text-amber-400', stars: 3, bucket: 'Medium' };
}

export function tierLabel(tier: string | null | undefined): TierResult {
  const t = (tier ?? '').toUpperCase();
  if (t === 'SE24 ELITE' || t === 'A' || t === 'A PLAY') return { tier: 'SE24 ELITE', stake: 1.0, isOfficial: true, className: 'text-positive', stars: 5, bucket: 'SE24 Elite' };
  if (t === 'STRONG' || t === 'B' || t === 'B PLAY') return { tier: 'STRONG', stake: 0.5, isOfficial: true, className: 'text-positive', stars: 4, bucket: 'Strong' };
  if (t === 'MEDIUM' || t === 'C' || t === 'C PLAY') return { tier: 'MEDIUM', stake: 0.25, isOfficial: false, className: 'text-amber-400', stars: 3, bucket: 'Medium' };
  return { tier: 'PASS', stake: 0, isOfficial: false, className: 'text-negative', stars: 1, bucket: 'Avoid' };
}

export function isOfficialPlay(tier: string | null | undefined): boolean {
  const t = (tier ?? '').toUpperCase();
  return t === 'SE24 ELITE' || t === 'STRONG' || t === 'A PLAY' || t === 'B PLAY' || t === 'A' || t === 'B';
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
