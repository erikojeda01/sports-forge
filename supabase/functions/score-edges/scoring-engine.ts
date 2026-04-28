/**
 * Silent Edge 24 (SE24) — Combined Scoring Engine
 *
 * Merges the SE24 100-point filtration system with the 7-layer
 * data intelligence pipeline into one unified scoring engine.
 *
 * ARCHITECTURE:
 *   A. Base Edge Score (0-40 pts)
 *      - Starting personnel advantage (0-14) ← Layer 1 Model Edge + Layer 3 BvP + Layer 4 Sequencing
 *      - Offense vs matchup fit (0-8) ← Layer 5 Power + Layer 3 BvP
 *      - Bullpen / late-game support (0-6) ← Layer 4 Sequencing + pitcher stats
 *      - Home/road split / venue fit (0-5) ← Layer 7 History + home advantage model
 *      - Recent form (0-4) ← Layer 1 streak/trend data
 *      - Injury / lineup edge (0-3) ← Layer 6 Lineup
 *
 *   B. Market Alignment Score (-15 to +20 pts)
 *      - Line movement support (0 to +8) ← Layer 2 Market Behavior
 *      - Price reasonableness (0 to +5) ← odds spread analysis
 *      - Public/sharp behavior (0 to +4) ← book disagreement signals
 *      - Reverse line movement (-10 to 0) ← sharp divergence detection
 *      - Overpricing / bait (-5 to 0) ← price bloat detection
 *
 *   C. Situational / Pattern Score (-10 to +20 pts)
 *      - Rest / fatigue edge (0 to +5)
 *      - Travel edge (0 to +4)
 *      - Weather / venue fit (-3 to +4) ← Layer 5 park factors
 *      - Bounce-back / scheduling (0 to +3)
 *      - Matchup history (0 to +2) ← Layer 7 History
 *      - Contradictory context (-10 to 0)
 *
 *   D. Bonus Layer (0-10 pts)
 *      - Reserved for future enhancement signals
 *      - Only applied when real edge already exists
 *
 *   E. Trap Detection (auto-remove)
 *      - 5 Major Triggers: sharp divergence, hidden weakness, ballpark distortion, price bloat, missing stability
 *      - 1 major = remove, 2 moderate = remove
 *
 * DECISION THRESHOLDS:
 *   85-100 = SE24 Elite (Silent Lock candidate)
 *   75-84  = Strong
 *   60-74  = Medium (informational only)
 *   <60    = Avoid / Coin Flip / Trap
 *
 * SE24 ENTRY CONDITIONS (all must be true):
 *   1. Base Edge Score >= 24/40
 *   2. No major trap trigger active
 *   3. Final score >= 85 (or >= 80 on small clean slates)
 *   4. Market layer not materially against
 *   5. Situational layer not materially against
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
      key: string;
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
  iso?: number;
  woba?: number;
  wrc_plus?: number;
  ops_vs_lhp?: number;
  ops_vs_rhp?: number;
  // Pitching
  era?: number;
  whip?: number;
  k_per_9?: number;
  bb_per_9?: number;
  hr_per_9?: number;
  fip?: number;
  xfip?: number;
  pitch_count_avg?: number;
  handedness?: 'L' | 'R';
  last_2_starts_era?: number;
  // General (NBA/NFL/NHL)
  ppg?: number;
  rpg?: number;
  apg?: number;
  fg_pct?: number;
  three_pct?: number;
  // Recent form
  last5_avg?: number;
  last10_avg?: number;
  last7_rpg?: number;
  last14_rpg?: number;
  streak?: number;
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
    type: string;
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
  overall: number;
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

export interface SituationalContext {
  is_home: boolean;
  travel_miles?: number;
  rest_days?: number;
  is_back_to_back?: boolean;
  timezone_change?: number;
  weather_severity?: number;       // 0 = perfect, 1-3 = mild/moderate/severe
  is_outdoor?: boolean;
  bullpen_era?: number;
  bullpen_usage_last3?: number;    // innings used last 3 days
  opponent_bullpen_era?: number;
  team_rpg?: number;               // runs per game
  opponent_rpg?: number;
  team_ops?: number;
  team_wrc_plus?: number;
  home_record_pct?: number;        // win % at home
  road_record_pct?: number;        // win % on road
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
  // SE24 100-point breakdown
  layer1_model_edge: number;   // Base Edge Score (0-40)
  layer2_market: number;       // Market Alignment (-15 to +20)
  layer3_bvp: number;          // Situational/Pattern (-10 to +20)
  layer4_sequencing: number;   // Bonus Layer (0-10)
  layer5_power: number;        // (legacy compat — stores sub-scores)
  layer6_lineup: number;       // (legacy compat — stores sub-scores)
  layer7_history: number;      // (legacy compat — stores sub-scores)
  raw_edge_pct: number;
  confidence: number;
  final_score: number;         // SE24 total out of 100
  tier: 'A' | 'B' | 'C' | 'PASS';
  is_silent_lock: boolean;
  trap_flags: string[];
  is_trapped: boolean;
  rationale: string;
  expires_at: string;
}

/* ─── Utility Functions ─── */

export function oddsToImpliedProb(odds: number): number {
  if (odds > 0) return 100 / (odds + 100);
  return Math.abs(odds) / (Math.abs(odds) + 100);
}

export function oddsToDecimal(odds: number): number {
  if (odds > 0) return (odds / 100) + 1;
  return (100 / Math.abs(odds)) + 1;
}

function clamp(val: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, val));
}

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

/* ─── Home Advantage Model ─── */

function getHomeAdvantageBySport(sportKey: string): number {
  const advantages: Record<string, number> = {
    'basketball_nba': 0.025,
    'baseball_mlb': 0.018,
    'icehockey_nhl': 0.020,
    'americanfootball_nfl': 0.022,
    'americanfootball_ncaaf': 0.030,
    'basketball_ncaab': 0.030,
    'soccer_epl': 0.020,
    'soccer_spain_la_liga': 0.020,
  };
  return advantages[sportKey] ?? 0.015;
}

/* ═══════════════════════════════════════════════════════════════
   CATEGORY A: BASE EDGE SCORE (0-40 points)
   The foundation. No play qualifies without a real base edge.

   Sub-components:
     - Personnel advantage: 0-14
     - Offense vs matchup fit: 0-8
     - Bullpen / late-game: 0-6
     - Home/road + venue: 0-5
     - Recent form: 0-4
     - Injury / lineup edge: 0-3
   ═══════════════════════════════════════════════════════════════ */

export function scoreBaseEdge(
  impliedProb: number,
  side: string,
  sport: string,
  opts: {
    playerStats?: PlayerStats;
    opponentStats?: PlayerStats;
    bvpMatchups?: BvPMatchup[];
    pitcherSeq?: PitcherSequencing;
    parkFactor?: ParkFactor;
    lineup?: LineupData;
    situation?: SituationalContext;
    playerName?: string;
  } = {},
): {
  total: number;
  personnel: number;
  offense: number;
  bullpen: number;
  venue: number;
  form: number;
  lineup: number;
  modelProb: number;
  edgePct: number;
  details: string[];
} {
  const details: string[] = [];
  let modelProb = impliedProb;

  // ─── Personnel Advantage (0-14) ───
  let personnel = 0;

  if (sport === 'baseball_mlb') {
    // Starting pitcher edge
    if (opts.playerStats?.era !== undefined && opts.opponentStats?.era !== undefined) {
      const eraAdvantage = opts.opponentStats.era - (opts.playerStats.era ?? 4.50);
      if (eraAdvantage >= 2.0) { personnel += 10; details.push(`Dominant SP edge: ${eraAdvantage.toFixed(2)} ERA gap`); }
      else if (eraAdvantage >= 1.0) { personnel += 7; details.push(`Strong SP edge: ${eraAdvantage.toFixed(2)} ERA gap`); }
      else if (eraAdvantage >= 0.5) { personnel += 4; details.push(`Moderate SP edge`); }
      else if (eraAdvantage <= -1.0) { personnel -= 2; details.push(`SP disadvantage`); }
    }

    // WHIP advantage
    if (opts.playerStats?.whip !== undefined && opts.opponentStats?.whip !== undefined) {
      const whipAdv = opts.opponentStats.whip - (opts.playerStats.whip ?? 1.30);
      if (whipAdv >= 0.30) { personnel += 3; details.push('WHIP advantage'); }
      else if (whipAdv >= 0.15) personnel += 1;
    }

    // K rate advantage
    if (opts.playerStats?.k_per_9 !== undefined) {
      if (opts.playerStats.k_per_9 >= 10) { personnel += 2; details.push('Elite K rate'); }
      else if (opts.playerStats.k_per_9 >= 8) personnel += 1;
    }

    // Handedness split vulnerability
    if (opts.opponentStats?.handedness && opts.situation?.team_ops) {
      // If opponent pitcher throws into our best split
      const hand = opts.opponentStats.handedness;
      const opsVsHand = hand === 'L' ? (opts.playerStats?.ops_vs_lhp ?? 0) : (opts.playerStats?.ops_vs_rhp ?? 0);
      if (opsVsHand >= 0.820) { personnel += 2; details.push(`Strong vs ${hand}HP`); }
    }

    // Adjust model probability
    modelProb += (personnel / 14) * 0.06;
  } else {
    // NBA / NHL / NFL — personnel is about starting lineup strength
    if (opts.playerStats?.ppg && opts.playerStats.ppg >= 25) { personnel += 8; details.push('Star player edge'); }
    else if (opts.playerStats?.ppg && opts.playerStats.ppg >= 20) { personnel += 5; }
    if (opts.lineup?.confirmed) { personnel += 3; details.push('Lineup confirmed'); }
    else personnel += 1;
    if (opts.situation?.is_back_to_back === false) { personnel += 2; details.push('Rested'); }
    modelProb += (personnel / 14) * 0.04;
  }
  personnel = clamp(personnel, 0, 14);

  // ─── Offense vs Matchup Fit (0-8) ───
  let offense = 0;

  if (sport === 'baseball_mlb') {
    if (opts.situation?.team_ops && opts.situation.team_ops >= 0.780) { offense += 4; details.push(`Strong team OPS: ${opts.situation.team_ops.toFixed(3)}`); }
    else if (opts.situation?.team_ops && opts.situation.team_ops >= 0.730) offense += 2;

    if (opts.situation?.team_wrc_plus && opts.situation.team_wrc_plus >= 110) { offense += 3; details.push('Elite wRC+'); }
    else if (opts.situation?.team_wrc_plus && opts.situation.team_wrc_plus >= 100) offense += 1;

    // BvP matchup bonus
    if (opts.bvpMatchups && opts.bvpMatchups.length > 0 && opts.playerName) {
      const m = opts.bvpMatchups.find(x => x.batter.toLowerCase() === opts.playerName!.toLowerCase());
      if (m && m.pa >= 10 && m.avg >= 0.300) { offense += 2; details.push(`BvP: ${m.avg.toFixed(3)} in ${m.pa} PA`); }
    }

    modelProb += (offense / 8) * 0.03;
  } else {
    if (opts.playerStats?.fg_pct && opts.playerStats.fg_pct >= 0.48) { offense += 4; }
    if (opts.playerStats?.three_pct && opts.playerStats.three_pct >= 0.38) { offense += 3; }
    modelProb += (offense / 8) * 0.02;
  }
  offense = clamp(offense, 0, 8);

  // ─── Bullpen / Late-Game Support (0-6) ───
  let bullpen = 3; // neutral baseline

  if (sport === 'baseball_mlb' && opts.situation) {
    if (opts.situation.bullpen_era !== undefined) {
      if (opts.situation.bullpen_era <= 3.20) { bullpen = 6; details.push('Elite bullpen'); }
      else if (opts.situation.bullpen_era <= 3.80) bullpen = 5;
      else if (opts.situation.bullpen_era >= 5.00) { bullpen = 1; details.push('Weak bullpen'); }
      else if (opts.situation.bullpen_era >= 4.50) bullpen = 2;
    }
    // Overworked bullpen penalty
    if (opts.situation.bullpen_usage_last3 !== undefined && opts.situation.bullpen_usage_last3 >= 12) {
      bullpen = Math.max(0, bullpen - 2);
      details.push('Bullpen overworked');
    }
  }
  bullpen = clamp(bullpen, 0, 6);

  // ─── Home/Road Split + Venue Fit (0-5) ───
  let venue = 2; // neutral

  if (opts.situation?.is_home) {
    venue += 2; // home advantage
    if (opts.situation.home_record_pct && opts.situation.home_record_pct >= 0.600) {
      venue += 1;
      details.push(`Strong home: ${(opts.situation.home_record_pct * 100).toFixed(0)}%`);
    }
    modelProb += getHomeAdvantageBySport(sport);
  } else {
    if (opts.situation?.road_record_pct && opts.situation.road_record_pct >= 0.550) {
      venue += 1;
      details.push('Strong road team');
    }
  }

  // Park factor (MLB)
  if (sport === 'baseball_mlb' && opts.parkFactor) {
    if (opts.parkFactor.run_factor >= 1.10) {
      // Hitter park — helps offense-first teams
      if ((opts.situation?.team_ops ?? 0) >= 0.750) venue += 1;
    } else if (opts.parkFactor.run_factor <= 0.90) {
      // Pitcher park — helps pitching-first teams
      if ((opts.playerStats?.era ?? 5) <= 3.50) venue += 1;
    }
  }
  venue = clamp(venue, 0, 5);

  // ─── Recent Form (0-4) ───
  let form = 2; // neutral

  if (sport === 'baseball_mlb' && opts.situation) {
    if (opts.situation.last7_rpg && opts.situation.last14_rpg) {
      const trend = opts.situation.last7_rpg - opts.situation.last14_rpg;
      if (trend >= 1.0) { form = 4; details.push('Hot last 7'); }
      else if (trend >= 0.3) form = 3;
      else if (trend <= -1.0) { form = 0; details.push('Cold last 7'); }
      else if (trend <= -0.3) form = 1;
    }
  } else if (opts.playerStats) {
    if (opts.playerStats.streak && opts.playerStats.streak >= 4) { form = 4; details.push('Hot streak'); }
    else if (opts.playerStats.streak && opts.playerStats.streak >= 2) form = 3;
    else if (opts.playerStats.streak && opts.playerStats.streak <= -3) { form = 0; details.push('Cold streak'); }
  }
  form = clamp(form, 0, 4);

  // ─── Injury / Lineup Edge (0-3) ───
  let lineupScore = 1; // neutral

  if (opts.lineup) {
    if (opts.lineup.confirmed) {
      lineupScore += 1;
      // Check lineup quality
      const top5 = opts.lineup.order.slice(0, 5).filter(o => o.ops);
      if (top5.length >= 3) {
        const avgOps = top5.reduce((s, o) => s + (o.ops ?? 0), 0) / top5.length;
        if (avgOps >= 0.800) { lineupScore += 1; details.push('Strong confirmed lineup'); }
      }
    } else {
      lineupScore = 0; // unconfirmed = no credit
    }
  }
  lineupScore = clamp(lineupScore, 0, 3);

  // ─── Model Probability Final ───
  modelProb = clamp(modelProb, 0.05, 0.95);
  const edgePct = (modelProb - impliedProb) * 100;

  const total = personnel + offense + bullpen + venue + form + lineupScore;

  return {
    total: clamp(total, 0, 40),
    personnel, offense, bullpen, venue, form, lineup: lineupScore,
    modelProb,
    edgePct: Math.round(edgePct * 100) / 100,
    details,
  };
}

/* ═══════════════════════════════════════════════════════════════
   CATEGORY B: MARKET ALIGNMENT SCORE (-15 to +20 points)
   The market can strengthen confidence or destroy it.
   ═══════════════════════════════════════════════════════════════ */

export function scoreMarketAlignment(
  game: OddsInput,
  market: string,
  outcomeName: string,
  edgePct: number,
): {
  total: number;
  lineMovement: number;
  priceReason: number;
  sharpPublic: number;
  rlmPenalty: number;
  overpricePenalty: number;
  signals: string[];
} {
  const signals: string[] = [];

  // Collect all odds for this outcome across books
  const allOdds: number[] = [];
  const allBooks: string[] = [];
  for (const bk of game.bookmakers) {
    const mkt = bk.markets.find(m => m.key === market);
    if (!mkt) continue;
    const outcome = mkt.outcomes.find(o => o.name === outcomeName);
    if (outcome) {
      allOdds.push(outcome.price);
      allBooks.push(bk.key);
    }
  }

  // ─── Line Movement Support (0 to +8) ───
  let lineMovement = 0;
  if (allOdds.length >= 2) {
    const maxOdds = Math.max(...allOdds);
    const minOdds = Math.min(...allOdds);
    const spread = Math.abs(oddsToImpliedProb(minOdds) - oddsToImpliedProb(maxOdds)) * 100;

    // Books agree and edge is real = line movement supports
    if (spread < 2 && edgePct >= 2) {
      lineMovement = 8;
      signals.push('line_settled_with_edge');
    } else if (spread < 3) {
      lineMovement = 5;
      signals.push('line_mostly_settled');
    } else if (spread >= 5) {
      lineMovement = 3; // disagreement — edge exists but unstable
      signals.push('wide_book_disagreement');
    }
  }

  // ─── Price Reasonableness (0 to +5) ───
  let priceReason = 0;
  if (allOdds.length >= 2) {
    const avgImpl = allOdds.map(o => oddsToImpliedProb(o)).reduce((s, p) => s + p, 0) / allOdds.length;
    const bestImpl = Math.min(...allOdds.map(o => oddsToImpliedProb(o)));

    // Best available line is better than consensus = value
    const valueDiff = (avgImpl - bestImpl) * 100;
    if (valueDiff >= 3) { priceReason = 5; signals.push('strong_line_value'); }
    else if (valueDiff >= 1.5) { priceReason = 3; signals.push('moderate_value'); }
    else priceReason = 1;
  }

  // ─── Public / Sharp Behavior (0 to +4) ───
  let sharpPublic = 2; // neutral when no data
  if (allOdds.length >= 4) {
    // Deep market = more reliable
    sharpPublic = 4;
    signals.push('deep_market');
  } else if (allOdds.length >= 3) {
    sharpPublic = 3;
  }

  // ─── Reverse Line Movement Penalty (0 to -10) ───
  let rlmPenalty = 0;
  // RLM detection: if the best odds are getting worse while edge exists
  // We can detect this from spread patterns across books
  if (allOdds.length >= 3) {
    const sortedOdds = [...allOdds].sort((a, b) => a - b);
    const medianOdds = sortedOdds[Math.floor(sortedOdds.length / 2)];
    const bestOdds = Math.max(...allOdds);

    // If most books have moved against our side but one outlier remains
    const outlierDiff = Math.abs(oddsToImpliedProb(medianOdds) - oddsToImpliedProb(bestOdds)) * 100;
    if (outlierDiff >= 5 && edgePct < 3) {
      rlmPenalty = -8;
      signals.push('possible_rlm_against');
    } else if (outlierDiff >= 3 && edgePct < 2) {
      rlmPenalty = -4;
      signals.push('minor_rlm_concern');
    }
  }

  // ─── Overpricing / Bait Penalty (0 to -5) ───
  let overpricePenalty = 0;
  if (allOdds.length >= 2) {
    const bestOdds = Math.max(...allOdds);
    const bestImpl = oddsToImpliedProb(bestOdds);

    // If favorite is priced very heavy but edge is only moderate
    if (bestImpl >= 0.65 && edgePct < 3) {
      overpricePenalty = -5;
      signals.push('heavy_favorite_bait');
    } else if (bestImpl >= 0.60 && edgePct < 2) {
      overpricePenalty = -3;
      signals.push('moderate_overprice_risk');
    }
  }

  const total = lineMovement + priceReason + sharpPublic + rlmPenalty + overpricePenalty;

  return {
    total: clamp(total, -15, 20),
    lineMovement, priceReason, sharpPublic, rlmPenalty, overpricePenalty,
    signals,
  };
}

/* ═══════════════════════════════════════════════════════════════
   CATEGORY C: SITUATIONAL / PATTERN SCORE (-10 to +20 points)
   Context can add trust or destroy the side.
   ═══════════════════════════════════════════════════════════════ */

export function scoreSituational(
  sport: string,
  situation?: SituationalContext,
  teamWinPct?: number,
  headToHeadGames?: number,
): {
  total: number;
  rest: number;
  travel: number;
  weather: number;
  schedule: number;
  history: number;
  contradiction: number;
  details: string[];
} {
  const details: string[] = [];

  // ─── Rest / Fatigue Edge (0 to +5) ───
  let rest = 0;
  if (situation) {
    if (situation.rest_days !== undefined) {
      if (situation.rest_days >= 2) { rest = 5; details.push('Well rested'); }
      else if (situation.rest_days >= 1) rest = 3;
    }
    if (situation.is_back_to_back) {
      rest = 0;
      details.push('Back-to-back');
    }
  }

  // ─── Travel Edge (0 to +4) ───
  let travel = 2; // neutral
  if (situation) {
    if (situation.is_home) {
      travel = 4; // home = no travel
    } else if (situation.travel_miles !== undefined) {
      if (situation.travel_miles >= 1500) {
        travel = 0;
        details.push('Long road trip');
      } else if (situation.travel_miles >= 800) {
        travel = 1;
      }
    }
    if (situation.timezone_change !== undefined && Math.abs(situation.timezone_change) >= 2) {
      travel = Math.max(0, travel - 2);
      details.push('Timezone shift');
    }
  }

  // ─── Weather / Venue Fit (-3 to +4) ───
  let weather = 1; // neutral
  if (situation) {
    if (situation.is_outdoor && situation.weather_severity !== undefined) {
      if (situation.weather_severity >= 3) {
        weather = -3;
        details.push('Severe weather');
      } else if (situation.weather_severity >= 2) {
        weather = -1;
        details.push('Moderate weather concern');
      } else {
        weather = 2; // good weather
      }
    } else if (!situation.is_outdoor) {
      weather = 2; // indoor = no weather risk
    }
  }

  // ─── Bounce-back / Scheduling Support (0 to +3) ───
  let schedule = 1; // neutral
  // Could detect series openers, rest advantages, etc.
  if (situation?.is_home && situation.rest_days && situation.rest_days >= 1) {
    schedule = 3;
    details.push('Home + rested');
  }

  // ─── Matchup History (0 to +2) ───
  let history = 1; // neutral
  if (teamWinPct !== undefined && headToHeadGames !== undefined && headToHeadGames >= 5) {
    if (teamWinPct >= 0.65) { history = 2; details.push(`H2H dominance: ${(teamWinPct * 100).toFixed(0)}%`); }
    else if (teamWinPct <= 0.35) { history = 0; details.push('H2H struggles'); }
  }

  // ─── Contradictory Context (-10 to 0) ───
  let contradiction = 0;
  if (situation) {
    let contradictions = 0;
    if (situation.is_back_to_back) contradictions++;
    if (situation.travel_miles && situation.travel_miles >= 1500) contradictions++;
    if (situation.weather_severity && situation.weather_severity >= 3) contradictions++;
    if (situation.bullpen_usage_last3 && situation.bullpen_usage_last3 >= 12) contradictions++;
    if (situation.timezone_change && Math.abs(situation.timezone_change) >= 2) contradictions++;

    if (contradictions >= 3) {
      contradiction = -10;
      details.push('Multiple context contradictions');
    } else if (contradictions >= 2) {
      contradiction = -6;
      details.push('Some context concerns');
    } else if (contradictions >= 1) {
      contradiction = -2;
    }
  }

  const total = rest + travel + weather + schedule + history + contradiction;

  return {
    total: clamp(total, -10, 20),
    rest, travel, weather, schedule, history, contradiction,
    details,
  };
}

/* ═══════════════════════════════════════════════════════════════
   CATEGORY D: BONUS LAYER (0-10 points)
   Only applied when real edge already exists (base >= 24).
   Reserved for future enhancement signals + data quality bonus.
   ═══════════════════════════════════════════════════════════════ */

export function scoreBonus(
  baseEdge: number,
  dataCompleteness: number, // 0-1, how many data fields we actually have
  alignmentCount: number,   // how many sub-layers agree
): { total: number; details: string[] } {
  const details: string[] = [];

  // Bonus only applies if base edge is strong enough
  if (baseEdge < 24) return { total: 0, details: ['Base edge insufficient for bonus'] };

  let total = 0;

  // Data quality bonus (0-4): more data = higher confidence
  if (dataCompleteness >= 0.8) {
    total += 4;
    details.push('Excellent data coverage');
  } else if (dataCompleteness >= 0.5) {
    total += 2;
    details.push('Good data coverage');
  } else {
    total += 1;
  }

  // Multi-layer alignment bonus (0-4): when all signals point same direction
  if (alignmentCount >= 5) {
    total += 4;
    details.push('Strong multi-layer alignment');
  } else if (alignmentCount >= 3) {
    total += 2;
    details.push('Moderate alignment');
  }

  // Consistency bonus (0-2): base edge is convincing
  if (baseEdge >= 32) {
    total += 2;
    details.push('Dominant base edge');
  } else if (baseEdge >= 28) {
    total += 1;
  }

  return { total: clamp(total, 0, 10), details };
}

/* ═══════════════════════════════════════════════════════════════
   CATEGORY E: SE24 TRAP DETECTION ENGINE
   5 Major Triggers + Moderate Triggers
   1 major = auto-remove, 2 moderate = auto-remove
   ═══════════════════════════════════════════════════════════════ */

export function detectSE24Traps(
  baseEdge: number,
  marketScore: number,
  marketSignals: string[],
  edgePct: number,
  sport: string,
  opts: {
    parkFactor?: ParkFactor;
    playerStats?: PlayerStats;
    opponentStats?: PlayerStats;
    situation?: SituationalContext;
    lineup?: LineupData;
    impliedProb?: number;
  } = {},
): { trapped: boolean; majorTraps: string[]; moderateTraps: string[]; allFlags: string[] } {
  const majorTraps: string[] = [];
  const moderateTraps: string[] = [];

  // ═══ MAJOR TRIGGER A — Sharp Divergence ═══
  // Public heavily on one side but line moves the other way
  if (marketSignals.includes('possible_rlm_against') && edgePct < 3) {
    majorTraps.push('SHARP_DIVERGENCE: Line moving against despite public support');
  }

  // ═══ MAJOR TRIGGER B — Surface Favorite / Hidden Matchup Weakness ═══
  if (sport === 'baseball_mlb') {
    // Favorite's pitcher throws into opponent's best handedness split
    if (opts.playerStats?.handedness && opts.opponentStats) {
      const hand = opts.playerStats.handedness;
      const oppOpsVsHand = hand === 'L' ? (opts.opponentStats.ops_vs_lhp ?? 0) : (opts.opponentStats.ops_vs_rhp ?? 0);
      if (oppOpsVsHand >= 0.820 && edgePct < 5) {
        majorTraps.push(`HIDDEN_WEAKNESS: Opponent crushes ${hand}HP (${oppOpsVsHand.toFixed(3)} OPS)`);
      }
    }
    // Bullpen edge is fake because bullpen is exhausted
    if (opts.situation?.bullpen_usage_last3 && opts.situation.bullpen_usage_last3 >= 12 && opts.situation.bullpen_era && opts.situation.bullpen_era <= 3.50) {
      majorTraps.push('HIDDEN_WEAKNESS: Bullpen stats look good but unit is overworked');
    }
  }

  // ═══ MAJOR TRIGGER C — Ballpark / Environment Distortion ═══
  if (sport === 'baseball_mlb' && opts.parkFactor) {
    // High-offense park undermines pitching edge
    if (opts.parkFactor.overall >= 1.15 && baseEdge >= 20) {
      const pitcherDriven = (opts.playerStats?.era ?? 5) <= 3.50;
      if (pitcherDriven) {
        majorTraps.push(`BALLPARK_DISTORTION: Park factor ${opts.parkFactor.overall.toFixed(2)} undermines pitching edge`);
      }
    }
  }

  // ═══ MAJOR TRIGGER D — Price Bloat ═══
  // Favorite priced as dominant but internal score says only moderate
  if (opts.impliedProb && opts.impliedProb >= 0.65 && baseEdge < 28) {
    majorTraps.push('PRICE_BLOAT: Heavy favorite price not justified by matchup strength');
  }

  // ═══ MAJOR TRIGGER E — Missing Stability ═══
  if (opts.lineup && !opts.lineup.confirmed) {
    // Unconfirmed lineup when it materially matters
    if (baseEdge >= 20 && baseEdge < 30) {
      majorTraps.push('MISSING_STABILITY: Lineup unconfirmed with borderline edge');
    }
  }

  // ═══ MODERATE TRIGGERS ═══

  // Narrative/revenge overpricing
  if (marketSignals.includes('heavy_favorite_bait')) {
    moderateTraps.push('MODERATE: Possible narrative/public overpricing');
  }

  // Poor recent form masked by brand value
  if (opts.playerStats?.streak !== undefined && opts.playerStats.streak <= -3 && edgePct >= 2) {
    moderateTraps.push('MODERATE: Cold streak masked by edge signals');
  }

  // Fatigue spot still drawing action
  if (opts.situation?.is_back_to_back && edgePct >= 2) {
    moderateTraps.push('MODERATE: Back-to-back fatigue spot');
  }

  // Narrow edge being treated like a lock
  if (edgePct >= 1.5 && edgePct < 3 && baseEdge >= 28) {
    moderateTraps.push('MODERATE: Narrow edge — not a lock');
  }

  // Market weakly against
  if (marketScore < -5) {
    moderateTraps.push('MODERATE: Market signals weakly against');
  }

  // ═══ TRAP RULE SUMMARY ═══
  // 1 major = remove, 2 moderate = remove
  const trapped = majorTraps.length >= 1 || moderateTraps.length >= 2;

  return {
    trapped,
    majorTraps,
    moderateTraps,
    allFlags: [...majorTraps, ...moderateTraps],
  };
}

/* ═══════════════════════════════════════════════════════════════
   SE24 COMPOSITE SCORING + CLASSIFICATION
   ═══════════════════════════════════════════════════════════════ */

export function computeSE24Score(
  baseEdge: number,
  marketAlignment: number,
  situational: number,
  bonus: number,
  trapped: boolean,
  trapFlags: string[],
): {
  finalScore: number;
  stars: number;
  bucket: 'SE24 Elite' | 'Strong' | 'Medium' | 'Avoid';
  tier: 'A' | 'B' | 'C' | 'PASS';
  isSilentLock: boolean;
  confidence: number;
} {
  const rawScore = baseEdge + marketAlignment + situational + bonus;
  const finalScore = clamp(Math.round(rawScore), 0, 100);

  // Star rating
  let stars: number;
  if (finalScore >= 90 && !trapped) stars = 5;
  else if (finalScore >= 80 && !trapped) stars = 4;
  else if (finalScore >= 70) stars = 3;
  else if (finalScore >= 60) stars = 2;
  else stars = 1;

  // Bucket classification
  let bucket: 'SE24 Elite' | 'Strong' | 'Medium' | 'Avoid';
  let tier: 'A' | 'B' | 'C' | 'PASS';

  if (trapped) {
    bucket = 'Avoid';
    tier = 'PASS';
  } else if (finalScore >= 85 && baseEdge >= 24) {
    bucket = 'SE24 Elite';
    tier = 'A';
  } else if (finalScore >= 75 && baseEdge >= 20) {
    bucket = 'Strong';
    tier = 'B';
  } else if (finalScore >= 60) {
    bucket = 'Medium';
    tier = 'C';
  } else {
    bucket = 'Avoid';
    tier = 'PASS';
  }

  // SE24 Elite requires ALL conditions:
  // 1. Base >= 24, 2. No major trap, 3. Score >= 85, 4. Market not against, 5. Situation not against
  if (tier === 'A' && (baseEdge < 24 || marketAlignment < -5 || situational < -5)) {
    bucket = 'Strong';
    tier = 'B';
  }

  // Silent Lock = SE24 Elite + 5 stars + fully clean
  const isSilentLock = bucket === 'SE24 Elite' && stars === 5 && trapFlags.length === 0 && finalScore >= 90;

  // Confidence (0-100)
  const confidence = clamp(Math.round(finalScore * 0.85 + (trapped ? -20 : 0) + (stars >= 4 ? 10 : 0)), 0, 100);

  return { finalScore, stars, bucket, tier, isSilentLock, confidence };
}

/* ═══════════════════════════════════════════════════════════════
   COIN FLIP DETECTION
   ═══════════════════════════════════════════════════════════════ */

export function isCoinFlip(
  baseEdge: number,
  marketScore: number,
  situationalScore: number,
  edgePct: number,
): boolean {
  // Both sides score closely in base edge
  if (baseEdge < 20) return true;
  // Market is neutral or mixed
  if (Math.abs(marketScore) <= 3) {
    // Situational doesn't create separation
    if (Math.abs(situationalScore) <= 5) {
      // Win probability feels close to 50/50
      if (edgePct < 2) return true;
    }
  }
  return false;
}

/* ═══════════════════════════════════════════════════════════════
   RATIONALE GENERATOR
   Produces human-readable "Why" explanation (2-5 sentences)
   ═══════════════════════════════════════════════════════════════ */

export function generateSE24Rationale(
  bucket: string,
  stars: number,
  baseDetails: string[],
  marketSignals: string[],
  situationalDetails: string[],
  trapFlags: string[],
  edgePct: number,
  isSilentLock: boolean,
): string {
  const parts: string[] = [];

  if (isSilentLock) {
    parts.push('SILENT LOCK — all layers fully aligned with elite confidence.');
  }

  // Lead with the base edge reason
  const topDetails = baseDetails.slice(0, 3);
  if (topDetails.length > 0) {
    parts.push(`Base edge driven by: ${topDetails.join(', ')}.`);
  }

  if (edgePct >= 5) {
    parts.push(`Strong ${edgePct.toFixed(1)}% model edge over implied probability.`);
  } else if (edgePct >= 3) {
    parts.push(`Playable ${edgePct.toFixed(1)}% model edge detected.`);
  } else if (edgePct >= 1.5) {
    parts.push(`Small ${edgePct.toFixed(1)}% edge — proceed with caution.`);
  }

  // Market context
  if (marketSignals.includes('line_settled_with_edge')) {
    parts.push('Market has settled and supports the edge.');
  } else if (marketSignals.includes('possible_rlm_against')) {
    parts.push('Caution: possible reverse line movement detected.');
  }

  // Situational context
  const sitTop = situationalDetails.slice(0, 2);
  if (sitTop.length > 0) {
    parts.push(`Context: ${sitTop.join(', ')}.`);
  }

  // Traps
  if (trapFlags.length > 0) {
    parts.push(`Trap warning: ${trapFlags[0]}.`);
  }

  if (bucket === 'Avoid') {
    parts.push('Game does not qualify — remove from slate.');
  }

  return parts.join(' ');
}

/* ═══════════════════════════════════════════════════════════════
   MAIN SE24 SCORING PIPELINE
   Orchestrates all categories for a single edge opportunity
   ═══════════════════════════════════════════════════════════════ */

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
    situation?: SituationalContext;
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

  // ─── CATEGORY A: Base Edge (0-40) ───
  const baseResult = scoreBaseEdge(impliedProb, side, game.sport_key, {
    playerStats: opts.playerStats,
    opponentStats: opts.opponentStats,
    bvpMatchups: opts.bvpMatchups,
    pitcherSeq: opts.pitcherSeq,
    parkFactor: opts.parkFactor,
    lineup: opts.lineup,
    situation: opts.situation,
    playerName: opts.playerName,
  });

  // Skip if no meaningful edge at all
  if (baseResult.edgePct < 0.5 && baseResult.total < 15) return null;

  // ─── CATEGORY B: Market Alignment (-15 to +20) ───
  const marketResult = scoreMarketAlignment(game, market, outcomeName, baseResult.edgePct);

  // ─── CATEGORY C: Situational / Pattern (-10 to +20) ───
  const sitResult = scoreSituational(game.sport_key, opts.situation, opts.teamWinPct, opts.headToHeadGames);

  // ─── Count data completeness for bonus ───
  let fieldsAvailable = 0;
  let fieldsTotal = 7;
  if (opts.playerStats) fieldsAvailable++;
  if (opts.opponentStats) fieldsAvailable++;
  if (opts.bvpMatchups && opts.bvpMatchups.length > 0) fieldsAvailable++;
  if (opts.pitcherSeq) fieldsAvailable++;
  if (opts.parkFactor) fieldsAvailable++;
  if (opts.lineup) fieldsAvailable++;
  if (opts.situation) fieldsAvailable++;

  // Count aligned sub-layers (scoring above neutral)
  let alignmentCount = 0;
  if (baseResult.personnel >= 7) alignmentCount++;
  if (baseResult.offense >= 4) alignmentCount++;
  if (baseResult.bullpen >= 4) alignmentCount++;
  if (baseResult.venue >= 3) alignmentCount++;
  if (baseResult.form >= 3) alignmentCount++;
  if (marketResult.total >= 5) alignmentCount++;
  if (sitResult.total >= 5) alignmentCount++;

  // ─── CATEGORY D: Bonus (0-10) ───
  const bonusResult = scoreBonus(baseResult.total, fieldsAvailable / fieldsTotal, alignmentCount);

  // ─── CATEGORY E: Trap Detection ───
  const traps = detectSE24Traps(
    baseResult.total,
    marketResult.total,
    marketResult.signals,
    baseResult.edgePct,
    game.sport_key,
    {
      parkFactor: opts.parkFactor,
      playerStats: opts.playerStats,
      opponentStats: opts.opponentStats,
      situation: opts.situation,
      lineup: opts.lineup,
      impliedProb,
    },
  );

  // ─── Coin Flip Check ───
  if (isCoinFlip(baseResult.total, marketResult.total, sitResult.total, baseResult.edgePct)) {
    // Still produce the edge but mark as PASS
    const coinFlipTraps = [...traps.allFlags, 'COIN_FLIP: Insufficient separation'];
    const { finalScore, stars, bucket, tier, isSilentLock: sl, confidence } = computeSE24Score(
      baseResult.total, marketResult.total, sitResult.total, 0, true, coinFlipTraps,
    );

    const rationale = generateSE24Rationale(
      bucket, stars, baseResult.details, marketResult.signals,
      sitResult.details, coinFlipTraps, baseResult.edgePct, false,
    );

    const edgeType = opts.playerName ? 'prop' : market === 'totals' ? 'total' : 'game';
    const line = game.bookmakers[0]?.markets.find(m => m.key === market)?.outcomes.find(o => o.name === outcomeName)?.point ?? null;

    return {
      game_id: game.game_id, sport_key: game.sport_key, commence_time: game.commence_time,
      home_team: game.home_team, away_team: game.away_team, edge_type: edgeType,
      player_name: opts.playerName ?? null, market, side, line,
      best_odds: bestOddsData.odds, best_book: bestOddsData.book,
      implied_prob: Math.round(impliedProb * 1000) / 1000,
      layer1_model_edge: baseResult.total,
      layer2_market: marketResult.total,
      layer3_bvp: sitResult.total,
      layer4_sequencing: 0,
      layer5_power: baseResult.personnel,
      layer6_lineup: baseResult.lineup,
      layer7_history: sitResult.history,
      raw_edge_pct: baseResult.edgePct,
      confidence, final_score: finalScore, tier: 'PASS',
      is_silent_lock: false, trap_flags: coinFlipTraps, is_trapped: true,
      rationale, expires_at: game.commence_time,
    };
  }

  // ─── SE24 Composite Score ───
  const { finalScore, stars, bucket, tier, isSilentLock: silentLock, confidence } = computeSE24Score(
    baseResult.total, marketResult.total, sitResult.total, bonusResult.total,
    traps.trapped, traps.allFlags,
  );

  // ─── Rationale ───
  const rationale = generateSE24Rationale(
    bucket, stars,
    [...baseResult.details, ...bonusResult.details],
    marketResult.signals,
    sitResult.details,
    traps.allFlags,
    baseResult.edgePct,
    silentLock,
  );

  // ─── Build Edge ───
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
    // SE24 category scores stored in layer fields for DB compatibility
    layer1_model_edge: baseResult.total,       // Base Edge (0-40)
    layer2_market: marketResult.total,          // Market Alignment (-15 to +20)
    layer3_bvp: sitResult.total,               // Situational (-10 to +20)
    layer4_sequencing: bonusResult.total,       // Bonus (0-10)
    layer5_power: baseResult.personnel,         // Sub-detail: personnel score
    layer6_lineup: baseResult.lineup,           // Sub-detail: lineup score
    layer7_history: sitResult.history,          // Sub-detail: history score
    raw_edge_pct: baseResult.edgePct,
    confidence,
    final_score: finalScore,
    tier,
    is_silent_lock: silentLock,
    trap_flags: traps.allFlags,
    is_trapped: traps.trapped,
    rationale,
    expires_at: game.commence_time,
  };
}
