/**
 * Silent Edge — 7-Layer Scoring Engine
 *
 * The proprietary intelligence system behind Silent Edge.
 * Takes raw odds + player stats and produces scored edges
 * with confidence ratings, tier classifications, and trap detection.
 *
 * LAYERS:
 *   1. Model Edge      — Model probability vs implied probability
 *   2. Market Behavior  — Sharp money signals, line movement, steam
 *   3. BvP Matchups     — Batter vs pitcher historical advantage
 *   4. Pitcher Sequencing — Pitch mix, velocity, whiff rates
 *   5. Power Projection — HR probability, park factors, weather
 *   6. Lineup Construction — Batting order strength, confirmed vs projected
 *   7. Matchup History  — Team/player head-to-head historical performance
 */

/* ─── Types ─── */

export interface OddsInput {
  game_id: string;
  sport_key: string;
  commence_time: string;
  home_team: string;
  away_team: string;
  bookmakers: Array<{
    key: string;
    markets: Array<{
      key: string; // h2h, spreads, totals
      outcomes: Array<{ name: string; price: number; point?: number }>;
    }>;
  }>;
}

export interface PlayerStats {
  name: string;
  team: string;
  // Batting
  avg?: number;
  obp?: number;
  slg?: number;
  ops?: number;
  hr?: number;
  ab?: number;
  hits?: number;
  rbi?: number;
  sb?: number;
  k_rate?: number;
  bb_rate?: number;
  iso?: number; // isolated power
  woba?: number;
  // Pitching
  era?: number;
  whip?: number;
  k_per_9?: number;
  bb_per_9?: number;
  hr_per_9?: number;
  fip?: number;
  pitch_count_avg?: number;
  // General (NBA/NFL/NHL)
  ppg?: number;
  rpg?: number;
  apg?: number;
  fg_pct?: number;
  three_pct?: number;
  // Recent form
  last5_avg?: number;
  last10_avg?: number;
  streak?: number; // positive = hot, negative = cold
}

export interface BvPMatchup {
  batter: string;
  pitcher: string;
  pa: number;
  avg: number;
  slg: number;
  hr: number;
  k_rate: number;
  bb_rate: number;
}

export interface PitcherSequencing {
  pitcher: string;
  pitches: Array<{
    type: string;     // 'FF', 'SL', 'CH', 'CU', 'SI', etc.
    usage_pct: number;
    avg_velo: number;
    whiff_rate: number;
    put_away_rate: number;
  }>;
  avg_velo_last5: number;
  avg_velo_season: number;
  first_pitch_strike_pct: number;
}

export interface ParkFactor {
  park: string;
  overall: number;    // >1 = hitter friendly, <1 = pitcher friendly
  hr_factor: number;
  run_factor: number;
}

export interface LineupData {
  team: string;
  confirmed: boolean;
  order: Array<{
    position: number;
    player: string;
    avg?: number;
    ops?: number;
  }>;
}

export interface ScoredEdge {
  game_id: string;
  sport_key: string;
  commence_time: string;
  home_team: string;
  away_team: string;
  edge_type: 'game' | 'prop' | 'total';
  player_name: string | null;
  market: string;
  side: string;
  line: number | null;
  best_odds: number;
  best_book: string;
  implied_prob: number;
  layer1_model_edge: number;
  layer2_market: number;
  layer3_bvp: number;
  layer4_sequencing: number;
  layer5_power: number;
  layer6_lineup: number;
  layer7_history: number;
  raw_edge_pct: number;
  confidence: number;
  final_score: number;
  tier: 'A' | 'B' | 'C' | 'PASS';
  is_silent_lock: boolean;
  trap_flags: string[];
  is_trapped: boolean;
  rationale: string;
  expires_at: string;
}

/* ─── Layer Weights ─── */

const WEIGHTS: Record<string, Record<string, number>> = {
  // Sport-specific layer weights (must sum to 1.0)
  baseball_mlb: {
    model_edge: 0.25,
    market: 0.10,
    bvp: 0.20,
    sequencing: 0.15,
    power: 0.10,
    lineup: 0.10,
    history: 0.10,
  },
  basketball_nba: {
    model_edge: 0.30,
    market: 0.15,
    bvp: 0.00,        // no BvP in basketball
    sequencing: 0.00,
    power: 0.00,
    lineup: 0.20,
    history: 0.35,
  },
  americanfootball_nfl: {
    model_edge: 0.30,
    market: 0.15,
    bvp: 0.00,
    sequencing: 0.00,
    power: 0.00,
    lineup: 0.20,
    history: 0.35,
  },
  icehockey_nhl: {
    model_edge: 0.30,
    market: 0.15,
    bvp: 0.00,
    sequencing: 0.00,
    power: 0.00,
    lineup: 0.20,
    history: 0.35,
  },
  // Default for other sports
  default: {
    model_edge: 0.35,
    market: 0.15,
    bvp: 0.00,
    sequencing: 0.00,
    power: 0.00,
    lineup: 0.15,
    history: 0.35,
  },
};

/* ─── Utility Functions ─── */

/** Convert American odds to implied probability */
export function oddsToImpliedProb(odds: number): number {
  if (odds > 0) return 100 / (odds + 100);
  return Math.abs(odds) / (Math.abs(odds) + 100);
}

/** Convert American odds to decimal */
export function oddsToDecimal(odds: number): number {
  if (odds > 0) return (odds / 100) + 1;
  return (100 / Math.abs(odds)) + 1;
}

/** Clamp value between min and max */
function clamp(val: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, val));
}

/** Find best odds across all bookmakers for a given outcome */
function findBestOdds(game: OddsInput, market: string, outcomeName: string): { odds: number; book: string } | null {
  let best: { odds: number; book: string } | null = null;

  for (const bk of game.bookmakers) {
    const mkt = bk.markets.find(m => m.key === market);
    if (!mkt) continue;
    const outcome = mkt.outcomes.find(o => o.name === outcomeName);
    if (!outcome) continue;

    if (!best || outcome.price > best.odds) {
      best = { odds: outcome.price, book: bk.key };
    }
  }
  return best;
}

/* ═══════════════════════════════════════════════════
   LAYER 1: MODEL EDGE
   Core probability model vs market implied probability
   ═══════════════════════════════════════════════════ */

export function scoreLayer1_ModelEdge(
  impliedProb: number,
  playerStats?: PlayerStats,
  opponentStats?: PlayerStats,
  sport?: string,
): { score: number; modelProb: number; edgePct: number } {
  // Build a model probability from available stats
  let modelProb = impliedProb; // start at market price

  if (sport === 'baseball_mlb' && playerStats) {
    // For MLB props, use batting/pitching metrics to adjust
    if (playerStats.ops && playerStats.ops > 0) {
      // OPS-based adjustment: league avg OPS ~.720
      const opsAdv = (playerStats.ops - 0.720) / 0.720;
      modelProb += opsAdv * 0.08; // up to ~8% adjustment for elite hitters
    }
    if (playerStats.woba && playerStats.woba > 0) {
      const wobaAdv = (playerStats.woba - 0.320) / 0.320;
      modelProb += wobaAdv * 0.05;
    }
    // Recent form bonus
    if (playerStats.streak && playerStats.streak > 3) {
      modelProb += 0.02; // hot streak bonus
    } else if (playerStats.streak && playerStats.streak < -3) {
      modelProb -= 0.02; // cold streak penalty
    }
  }

  if (sport === 'baseball_mlb' && opponentStats) {
    // Pitcher weakness adjustment
    if (opponentStats.era && opponentStats.era > 4.50) {
      modelProb += 0.03; // weak pitcher = more edge for batters
    }
    if (opponentStats.whip && opponentStats.whip > 1.40) {
      modelProb += 0.02;
    }
    if (opponentStats.k_per_9 && opponentStats.k_per_9 < 7.0) {
      modelProb += 0.015; // low-K pitcher = better for hitter props
    }
  }

  if ((sport === 'basketball_nba' || sport === 'americanfootball_nfl' || sport === 'icehockey_nhl') && playerStats) {
    // General sport: recent form adjustment
    if (playerStats.last5_avg && playerStats.last10_avg) {
      const recentTrend = (playerStats.last5_avg - playerStats.last10_avg) / (playerStats.last10_avg || 1);
      modelProb += recentTrend * 0.04;
    }
    if (playerStats.streak && playerStats.streak > 3) {
      modelProb += 0.015;
    }
  }

  modelProb = clamp(modelProb, 0.05, 0.95);
  const edgePct = (modelProb - impliedProb) * 100;

  // Score: 0-100 based on edge magnitude
  const score = clamp(Math.abs(edgePct) * 8, 0, 100);

  return { score, modelProb, edgePct };
}

/* ═══════════════════════════════════════════════════
   LAYER 2: MARKET BEHAVIOR
   Line movement, steam moves, sharp money signals
   ═══════════════════════════════════════════════════ */

export function scoreLayer2_MarketBehavior(
  game: OddsInput,
  market: string,
  outcomeName: string,
): { score: number; signals: string[] } {
  const signals: string[] = [];

  // Collect all odds for this outcome across books
  const allOdds: number[] = [];
  for (const bk of game.bookmakers) {
    const mkt = bk.markets.find(m => m.key === market);
    if (!mkt) continue;
    const outcome = mkt.outcomes.find(o => o.name === outcomeName);
    if (outcome) allOdds.push(outcome.price);
  }

  if (allOdds.length < 2) return { score: 30, signals: ['insufficient_books'] };

  // Consensus spread — how much do books disagree?
  const maxOdds = Math.max(...allOdds);
  const minOdds = Math.min(...allOdds);
  const spread = Math.abs(oddsToImpliedProb(minOdds) - oddsToImpliedProb(maxOdds)) * 100;

  let score = 40; // baseline

  // Wide disagreement = potential edge (one book is off)
  if (spread > 5) {
    score += 25;
    signals.push('wide_book_disagreement');
  } else if (spread > 3) {
    score += 15;
    signals.push('moderate_disagreement');
  }

  // If best odds are significantly better than average → sharp signal
  const avgOdds = allOdds.reduce((s, o) => s + o, 0) / allOdds.length;
  const bestVsAvg = Math.abs(oddsToImpliedProb(avgOdds) - oddsToImpliedProb(maxOdds)) * 100;
  if (bestVsAvg > 3) {
    score += 20;
    signals.push('outlier_book_detected');
  }

  // Number of books offering this market — more books = more reliable
  if (allOdds.length >= 5) {
    score += 10;
    signals.push('deep_market');
  }

  return { score: clamp(score, 0, 100), signals };
}

/* ═══════════════════════════════════════════════════
   LAYER 3: BvP MATCHUP ENGINE
   Historical batter vs pitcher performance
   ═══════════════════════════════════════════════════ */

export function scoreLayer3_BvP(
  matchups: BvPMatchup[],
  batterName?: string,
): { score: number; advantage: string; detail: string } {
  if (!matchups.length || !batterName) {
    return { score: 50, advantage: 'neutral', detail: 'No BvP data available' };
  }

  const m = matchups.find(x => x.batter.toLowerCase() === batterName.toLowerCase());
  if (!m) return { score: 50, advantage: 'neutral', detail: 'No matchup data for this batter' };

  let score = 50; // neutral baseline
  let advantage = 'neutral';
  const details: string[] = [];

  // Sample size check — need at least 10 PA for reliability
  if (m.pa < 10) {
    return { score: 50, advantage: 'small_sample', detail: `Only ${m.pa} PA — insufficient sample` };
  }

  // AVG analysis (league avg ~.250)
  if (m.avg >= 0.350) {
    score += 25;
    details.push(`Elite AVG: ${m.avg.toFixed(3)}`);
  } else if (m.avg >= 0.300) {
    score += 15;
    details.push(`Strong AVG: ${m.avg.toFixed(3)}`);
  } else if (m.avg < 0.200) {
    score -= 20;
    details.push(`Weak AVG: ${m.avg.toFixed(3)}`);
  }

  // SLG analysis (league avg ~.400)
  if (m.slg >= 0.600) {
    score += 20;
    details.push(`Elite SLG: ${m.slg.toFixed(3)}`);
  } else if (m.slg >= 0.500) {
    score += 10;
    details.push(`Good SLG: ${m.slg.toFixed(3)}`);
  } else if (m.slg < 0.300) {
    score -= 15;
    details.push(`Weak SLG: ${m.slg.toFixed(3)}`);
  }

  // K rate analysis
  if (m.k_rate < 0.15) {
    score += 10;
    details.push(`Low K rate: ${(m.k_rate * 100).toFixed(1)}%`);
  } else if (m.k_rate > 0.30) {
    score -= 15;
    details.push(`High K rate: ${(m.k_rate * 100).toFixed(1)}%`);
  }

  // HR factor
  if (m.pa >= 15 && m.hr >= 3) {
    score += 15;
    details.push(`HR power: ${m.hr} HR in ${m.pa} PA`);
  }

  score = clamp(score, 0, 100);
  advantage = score >= 70 ? 'strong' : score >= 55 ? 'moderate' : score <= 35 ? 'disadvantage' : 'neutral';

  return { score, advantage, detail: details.join(' | ') || 'Neutral matchup' };
}

/* ═══════════════════════════════════════════════════
   LAYER 4: PITCHER SEQUENCING
   Pitch mix analysis, velocity trends, whiff rates
   ═══════════════════════════════════════════════════ */

export function scoreLayer4_PitcherSequencing(
  seq?: PitcherSequencing,
): { score: number; flags: string[] } {
  if (!seq) return { score: 50, flags: ['no_sequencing_data'] };

  let score = 50;
  const flags: string[] = [];

  // Velocity decline detection
  if (seq.avg_velo_last5 && seq.avg_velo_season) {
    const veloDecline = seq.avg_velo_season - seq.avg_velo_last5;
    if (veloDecline >= 2.0) {
      score += 20; // velocity dropping = hitter advantage
      flags.push('velocity_decline_major');
    } else if (veloDecline >= 1.0) {
      score += 10;
      flags.push('velocity_decline_minor');
    } else if (veloDecline <= -1.0) {
      score -= 10; // velocity increasing = pitcher advantage
      flags.push('velocity_increasing');
    }
  }

  // Pitch mix diversity — more diverse = harder to hit
  const pitchCount = seq.pitches.length;
  if (pitchCount <= 2) {
    score += 15; // limited arsenal = hitter advantage
    flags.push('limited_pitch_arsenal');
  } else if (pitchCount >= 5) {
    score -= 10;
    flags.push('diverse_arsenal');
  }

  // Whiff rate analysis — pitcher's best pitch
  const bestWhiff = Math.max(...seq.pitches.map(p => p.whiff_rate));
  if (bestWhiff < 0.25) {
    score += 15; // no dominant put-away pitch
    flags.push('weak_put_away');
  } else if (bestWhiff >= 0.40) {
    score -= 15; // elite whiff = pitcher advantage
    flags.push('elite_whiff_pitch');
  }

  // First pitch strike rate
  if (seq.first_pitch_strike_pct < 0.55) {
    score += 10; // pitcher falls behind = more hittable counts
    flags.push('low_first_strike_pct');
  } else if (seq.first_pitch_strike_pct >= 0.68) {
    score -= 10;
    flags.push('high_first_strike_pct');
  }

  return { score: clamp(score, 0, 100), flags };
}

/* ═══════════════════════════════════════════════════
   LAYER 5: POWER / HR PROJECTION
   Park factors + batter power metrics + weather
   ═══════════════════════════════════════════════════ */

export function scoreLayer5_PowerProjection(
  batterStats?: PlayerStats,
  parkFactor?: ParkFactor,
): { score: number; hrProb: string } {
  let score = 50;

  if (batterStats) {
    // ISO (isolated power) — league avg ~.150
    if (batterStats.iso && batterStats.iso >= 0.250) {
      score += 25;
    } else if (batterStats.iso && batterStats.iso >= 0.200) {
      score += 15;
    } else if (batterStats.iso && batterStats.iso < 0.100) {
      score -= 20;
    }

    // HR rate per AB
    if (batterStats.hr && batterStats.ab && batterStats.ab > 50) {
      const hrRate = batterStats.hr / batterStats.ab;
      if (hrRate >= 0.06) score += 15;      // elite (1 HR per ~17 AB)
      else if (hrRate >= 0.04) score += 8;  // good
      else if (hrRate < 0.02) score -= 10;  // weak
    }
  }

  if (parkFactor) {
    // Park HR factor adjustment
    if (parkFactor.hr_factor >= 1.15) {
      score += 15; // hitter-friendly park
    } else if (parkFactor.hr_factor >= 1.05) {
      score += 8;
    } else if (parkFactor.hr_factor <= 0.85) {
      score -= 15; // pitcher's park
    } else if (parkFactor.hr_factor <= 0.95) {
      score -= 8;
    }
  }

  score = clamp(score, 0, 100);
  const hrProb = score >= 75 ? 'elevated' : score >= 55 ? 'moderate' : 'low';

  return { score, hrProb };
}

/* ═══════════════════════════════════════════════════
   LAYER 6: LINEUP CONSTRUCTION
   Confirmed vs projected, batting order strength
   ═══════════════════════════════════════════════════ */

export function scoreLayer6_Lineup(
  lineup?: LineupData,
  playerName?: string,
): { score: number; lineupPosition: number | null; confirmed: boolean } {
  if (!lineup) return { score: 50, lineupPosition: null, confirmed: false };

  let score = 50;
  let lineupPosition: number | null = null;

  // Confirmed lineup gets a reliability boost
  if (lineup.confirmed) {
    score += 10;
  } else {
    score -= 5; // projected lineups are less reliable
  }

  // Find the player in the order
  if (playerName) {
    const entry = lineup.order.find(o => o.player.toLowerCase().includes(playerName.toLowerCase()));
    if (entry) {
      lineupPosition = entry.position;

      // Top of order = more PA opportunity
      if (entry.position <= 3) {
        score += 15;
      } else if (entry.position <= 5) {
        score += 8;
      } else if (entry.position >= 8) {
        score -= 10;
      }
    } else {
      // Player not in lineup — big negative
      score -= 30;
    }
  }

  // Overall lineup strength (avg OPS of top 5)
  const top5 = lineup.order.slice(0, 5).filter(o => o.ops);
  if (top5.length >= 3) {
    const avgOps = top5.reduce((s, o) => s + (o.ops ?? 0), 0) / top5.length;
    if (avgOps >= 0.800) score += 10;      // strong lineup
    else if (avgOps < 0.680) score -= 10;  // weak lineup
  }

  return { score: clamp(score, 0, 100), lineupPosition, confirmed: lineup.confirmed };
}

/* ═══════════════════════════════════════════════════
   LAYER 7: PREVIOUS MATCHUP HISTORY
   Team/player head-to-head historical trends
   ═══════════════════════════════════════════════════ */

export function scoreLayer7_MatchupHistory(
  teamWinPct?: number,         // team's win % against this opponent (0-1)
  headToHeadGames?: number,    // sample size
  playerAvgVsTeam?: number,    // player's avg stat vs this team
  playerSeasonAvg?: number,    // player's season average for comparison
): { score: number; trend: string } {
  let score = 50;
  let trend = 'neutral';

  // Team head-to-head
  if (teamWinPct !== undefined && headToHeadGames && headToHeadGames >= 5) {
    if (teamWinPct >= 0.65) {
      score += 20;
      trend = 'strong_historical';
    } else if (teamWinPct >= 0.55) {
      score += 10;
      trend = 'slight_historical';
    } else if (teamWinPct <= 0.35) {
      score -= 20;
      trend = 'weak_historical';
    } else if (teamWinPct <= 0.45) {
      score -= 10;
      trend = 'slight_disadvantage';
    }
  }

  // Player performance vs this team
  if (playerAvgVsTeam !== undefined && playerSeasonAvg !== undefined && playerSeasonAvg > 0) {
    const vsTeamAdv = (playerAvgVsTeam - playerSeasonAvg) / playerSeasonAvg;
    if (vsTeamAdv >= 0.15) {
      score += 15;
      trend = trend === 'neutral' ? 'player_favors' : trend;
    } else if (vsTeamAdv <= -0.15) {
      score -= 15;
      trend = trend === 'neutral' ? 'player_struggles' : trend;
    }
  }

  return { score: clamp(score, 0, 100), trend };
}

/* ═══════════════════════════════════════════════════
   TRAP DETECTION
   Identifies edges that look good on paper but have
   hidden risk factors
   ═══════════════════════════════════════════════════ */

export function detectTraps(
  layers: { l1: number; l2: number; l3: number; l4: number; l5: number; l6: number; l7: number },
  marketSignals: string[],
  sequencingFlags: string[],
  bvpAdvantage: string,
): { trapped: boolean; flags: string[] } {
  const flags: string[] = [];

  // Trap 1: Model says edge but BvP says disadvantage
  if (layers.l1 >= 60 && layers.l3 <= 30 && bvpAdvantage === 'disadvantage') {
    flags.push('bvp_reversal');
  }

  // Trap 2: Good edge but pitcher velocity is increasing (getting stronger)
  if (layers.l1 >= 60 && sequencingFlags.includes('velocity_increasing')) {
    flags.push('velocity_trap');
  }

  // Trap 3: Edge exists but sharp money is on the other side
  if (layers.l1 >= 60 && layers.l2 <= 25) {
    flags.push('sharp_money_opposite');
  }

  // Trap 4: Historical matchup strongly disagrees with model
  if (layers.l1 >= 60 && layers.l7 <= 25) {
    flags.push('history_disagrees');
  }

  // Trap 5: Player not in confirmed lineup
  if (layers.l6 <= 20) {
    flags.push('lineup_uncertainty');
  }

  // Trap 6: Elite whiff pitcher vs model saying over on K-related props
  if (sequencingFlags.includes('elite_whiff_pitch') && layers.l4 <= 30) {
    flags.push('elite_pitcher_trap');
  }

  // An edge is trapped if it has 2+ trap flags
  const trapped = flags.length >= 2;

  return { trapped, flags };
}

/* ═══════════════════════════════════════════════════
   COMPOSITE SCORING + TIER CLASSIFICATION
   Combines all layers into final score
   ═══════════════════════════════════════════════════ */

export function computeFinalScore(
  sport: string,
  layers: { l1: number; l2: number; l3: number; l4: number; l5: number; l6: number; l7: number },
): { finalScore: number; confidence: number } {
  const w = WEIGHTS[sport] || WEIGHTS.default;

  const finalScore =
    layers.l1 * w.model_edge +
    layers.l2 * w.market +
    layers.l3 * w.bvp +
    layers.l4 * w.sequencing +
    layers.l5 * w.power +
    layers.l6 * w.lineup +
    layers.l7 * w.history;

  // Confidence is a separate metric — how sure are we about data quality?
  // Higher when more layers have data (not stuck at default 50)
  const layerValues = [layers.l1, layers.l2, layers.l3, layers.l4, layers.l5, layers.l6, layers.l7];
  const nonDefault = layerValues.filter(v => v !== 50).length;
  const dataQuality = (nonDefault / 7) * 30; // up to 30 points for data coverage

  const confidence = clamp(Math.round(finalScore * 0.7 + dataQuality), 0, 100);

  return { finalScore: Math.round(finalScore * 10) / 10, confidence };
}

export function classifyTier(finalScore: number, edgePct: number, isTrapped: boolean): 'A' | 'B' | 'C' | 'PASS' {
  if (isTrapped) return edgePct >= 3 ? 'C' : 'PASS'; // trapped edges get downgraded
  if (finalScore >= 72 && edgePct >= 5) return 'A';
  if (finalScore >= 58 && edgePct >= 3) return 'B';
  if (finalScore >= 45 && edgePct >= 1.5) return 'C';
  return 'PASS';
}

export function isSilentLock(tier: string, confidence: number, finalScore: number, trapFlags: string[]): boolean {
  // Silent Lock = Tier A + confidence >= 78 + no trap flags + score >= 80
  return tier === 'A' && confidence >= 78 && finalScore >= 80 && trapFlags.length === 0;
}

/* ═══════════════════════════════════════════════════
   RATIONALE GENERATOR
   Produces human-readable explanation of the edge
   ═══════════════════════════════════════════════════ */

export function generateRationale(
  edge: Partial<ScoredEdge>,
  bvpDetail: string,
  marketSignals: string[],
  trapFlags: string[],
): string {
  const parts: string[] = [];

  if (edge.raw_edge_pct && edge.raw_edge_pct > 0) {
    parts.push(`${edge.raw_edge_pct.toFixed(1)}% model edge detected`);
  }

  if (edge.layer3_bvp && edge.layer3_bvp >= 65) {
    parts.push(`BvP advantage: ${bvpDetail}`);
  }

  if (marketSignals.includes('wide_book_disagreement')) {
    parts.push('Books disagree significantly — line not settled');
  }
  if (marketSignals.includes('outlier_book_detected')) {
    parts.push(`Best odds at ${edge.best_book} — outlier value`);
  }

  if (edge.layer4_sequencing && edge.layer4_sequencing >= 65) {
    parts.push('Pitcher sequencing favors batter');
  }

  if (edge.is_silent_lock) {
    parts.push('SILENT LOCK — all layers aligned, elite confidence');
  }

  if (trapFlags.length > 0) {
    parts.push(`Caution: ${trapFlags.join(', ')}`);
  }

  return parts.join('. ') + '.';
}

/* ═══════════════════════════════════════════════════
   MAIN SCORING PIPELINE
   Orchestrates all layers for a single edge opportunity
   ═══════════════════════════════════════════════════ */

export function scoreOpportunity(
  game: OddsInput,
  market: string,
  outcomeName: string,
  side: string,
  opts: {
    playerName?: string;
    playerStats?: PlayerStats;
    opponentStats?: PlayerStats;
    bvpMatchups?: BvPMatchup[];
    pitcherSeq?: PitcherSequencing;
    parkFactor?: ParkFactor;
    lineup?: LineupData;
    teamWinPct?: number;
    headToHeadGames?: number;
    playerAvgVsTeam?: number;
    playerSeasonAvg?: number;
  } = {},
): ScoredEdge | null {
  // Find best available odds
  const bestOddsData = findBestOdds(game, market, outcomeName);
  if (!bestOddsData) return null;

  const impliedProb = oddsToImpliedProb(bestOddsData.odds);

  // Run all 7 layers
  const l1Result = scoreLayer1_ModelEdge(impliedProb, opts.playerStats, opts.opponentStats, game.sport_key);
  const l2Result = scoreLayer2_MarketBehavior(game, market, outcomeName);
  const l3Result = scoreLayer3_BvP(opts.bvpMatchups ?? [], opts.playerName);
  const l4Result = scoreLayer4_PitcherSequencing(opts.pitcherSeq);
  const l5Result = scoreLayer5_PowerProjection(opts.playerStats, opts.parkFactor);
  const l6Result = scoreLayer6_Lineup(opts.lineup, opts.playerName);
  const l7Result = scoreLayer7_MatchupHistory(opts.teamWinPct, opts.headToHeadGames, opts.playerAvgVsTeam, opts.playerSeasonAvg);

  const layers = {
    l1: l1Result.score,
    l2: l2Result.score,
    l3: l3Result.score,
    l4: l4Result.score,
    l5: l5Result.score,
    l6: l6Result.score,
    l7: l7Result.score,
  };

  // Skip if no meaningful edge
  if (l1Result.edgePct < 1.0) return null;

  // Trap detection
  const traps = detectTraps(layers, l2Result.signals, l4Result.flags, l3Result.advantage);

  // Composite scoring
  const { finalScore, confidence } = computeFinalScore(game.sport_key, layers);
  const tier = classifyTier(finalScore, l1Result.edgePct, traps.trapped);
  const silentLock = isSilentLock(tier, confidence, finalScore, traps.flags);

  // Generate rationale
  const rationale = generateRationale(
    { raw_edge_pct: l1Result.edgePct, layer3_bvp: layers.l3, layer4_sequencing: layers.l4, best_book: bestOddsData.book, is_silent_lock: silentLock },
    l3Result.detail,
    l2Result.signals,
    traps.flags,
  );

  // Determine edge type
  const edgeType = opts.playerName ? 'prop' : market === 'totals' ? 'total' : 'game';
  const line = game.bookmakers[0]?.markets.find(m => m.key === market)?.outcomes.find(o => o.name === outcomeName)?.point ?? null;

  return {
    game_id: game.game_id,
    sport_key: game.sport_key,
    commence_time: game.commence_time,
    home_team: game.home_team,
    away_team: game.away_team,
    edge_type: edgeType,
    player_name: opts.playerName ?? null,
    market,
    side,
    line,
    best_odds: bestOddsData.odds,
    best_book: bestOddsData.book,
    implied_prob: Math.round(impliedProb * 1000) / 1000,
    layer1_model_edge: layers.l1,
    layer2_market: layers.l2,
    layer3_bvp: layers.l3,
    layer4_sequencing: layers.l4,
    layer5_power: layers.l5,
    layer6_lineup: layers.l6,
    layer7_history: layers.l7,
    raw_edge_pct: Math.round(l1Result.edgePct * 100) / 100,
    confidence,
    final_score: finalScore,
    tier,
    is_silent_lock: silentLock,
    trap_flags: traps.flags,
    is_trapped: traps.trapped,
    rationale,
    expires_at: game.commence_time,
  };
}
