/**
 * pull-odds — Supabase Edge Function (3-Stage Pipeline)
 *
 * Replaces ALL n8n workflows in a single function:
 *   Stage 1: Fetch odds from The Odds API → save to odds_snapshots
 *   Stage 2: Process edges (best lines, implied prob, model edge) → save to scored_edges
 *   Stage 3: Generate alerts for actionable edges → save to alerts
 *
 * Can be triggered by:
 *   - pg_cron (scheduled, e.g. every hour)
 *   - Manual POST request
 *
 * POST body (optional): { sports: ["basketball_nba"] }  — pull specific sports only
 * If no body, pulls ALL sports.
 *
 * Environment variables:
 *   ODDS_API_KEY             — from the-odds-api.com
 *   SUPABASE_URL             (auto-provided)
 *   SUPABASE_SERVICE_ROLE_KEY (auto-provided)
 */

import { createClient } from 'npm:@supabase/supabase-js@2';

/* ─── Sports Configuration ─── */

const ALL_SPORTS = [
  { key: 'basketball_nba', name: 'NBA' },
  { key: 'baseball_mlb', name: 'MLB' },
  { key: 'icehockey_nhl', name: 'NHL' },
  { key: 'soccer_epl', name: 'EPL' },
  { key: 'soccer_spain_la_liga', name: 'La Liga' },
  { key: 'basketball_ncaab', name: 'NCAAB' },
  { key: 'americanfootball_ncaaf', name: 'NCAAF' },
];

/** Player prop markets to pull per sport (conservative — only high-value markets) */
const PROP_MARKETS: Record<string, string[]> = {
  'baseball_mlb': ['pitcher_strikeouts', 'batter_hits', 'batter_total_bases', 'batter_home_runs'],
  'basketball_nba': ['player_points', 'player_rebounds', 'player_assists', 'player_threes'],
  'icehockey_nhl': ['player_points', 'player_shots_on_goal'],
  'americanfootball_nfl': ['player_pass_yds', 'player_rush_yds', 'player_reception_yds', 'player_anytime_td'],
};

/** Sports that support player props fetching */
const PROPS_SPORTS = new Set(Object.keys(PROP_MARKETS));

const TRACKED_BOOKS = ['FanDuel', 'DraftKings', 'BetMGM'];

const ODDS_API_BASE = 'https://api.the-odds-api.com/v4/sports';

/* ─── Types ─── */

interface OddsOutcome {
  name: string;
  price: number;
  point?: number;
}

interface OddsMarket {
  key: string;
  outcomes: OddsOutcome[];
}

interface OddsBookmaker {
  key: string;
  title: string;
  markets: OddsMarket[];
}

interface OddsGame {
  id: string;
  sport_key: string;
  commence_time: string;
  home_team: string;
  away_team: string;
  bookmakers: OddsBookmaker[];
}

interface ProcessedEdge {
  game_id: string;
  sport_key: string;
  commence_time: string;
  home_team: string;
  away_team: string;
  side: string;
  team: string;
  market: string;
  moneyline: number;
  implied_pct: number;
  model_pct: number;
  edge_pct: number;
  recommendation: string;
  confidence: string;
  best_book: string;
  spread_home: number | null;
  spread_away: number | null;
}

/* ─── Edge Detection Utilities (from n8n Code nodes) ─── */

/** Convert American odds to implied probability */
function americanToImpliedProb(odds: number): number {
  if (odds > 0) return 100 / (odds + 100);
  return Math.abs(odds) / (Math.abs(odds) + 100);
}

/** Normalize two probabilities to sum to 1 */
function normalizeProbabilities(homeProb: number, awayProb: number): { home: number; away: number } {
  const total = homeProb + awayProb;
  if (total === 0) return { home: 0.5, away: 0.5 };
  return { home: homeProb / total, away: awayProb / total };
}

/** Get home advantage adjustment by sport */
function getHomeAdvantageBySport(sportKey: string): number {
  const advantages: Record<string, number> = {
    'basketball_nba': 0.015,        // +1.5%
    'baseball_mlb': 0.010,          // +1.0%
    'icehockey_nhl': 0.010,         // +1.0%
    'americanfootball_nfl': 0.012,  // +1.2%
    'americanfootball_ncaaf': 0.015,// +1.5%
    'basketball_ncaab': 0.015,      // +1.5%
    'soccer_epl': 0.012,            // +1.2%
    'soccer_spain_la_liga': 0.012,  // +1.2%
  };
  return advantages[sportKey] ?? 0.010;
}

/** Compare moneylines — returns the better (higher payout) one */
function betterMoneyline(a: number | null, b: number | null): number | null {
  if (a === null && b === null) return null;
  if (a === null) return b;
  if (b === null) return a;
  // Higher positive = better payout; less negative = better payout
  // Compare by implied probability: lower implied prob = better for bettor
  const implA = americanToImpliedProb(a);
  const implB = americanToImpliedProb(b);
  return implA <= implB ? a : b;
}

/** Compare spreads — returns the more favorable spread for home */
function betterSpread(a: number | null, b: number | null): number | null {
  if (a === null && b === null) return null;
  if (a === null) return b;
  if (b === null) return a;
  // Higher spread = more points given = better for the team getting points
  return a >= b ? a : b;
}

/** SE24 edge classification with bucket system */
function classifyEdge(edgePct: number, bookCount: number): { recommendation: string; confidence: string; bucket: string; stars: number } {
  // SE24 scoring: combine edge magnitude + market depth into a rough score
  const marketBonus = bookCount >= 5 ? 12 : bookCount >= 3 ? 8 : 3;
  const baseEdge = Math.min(edgePct * 5, 40); // scale edge to 0-40
  const roughScore = baseEdge + marketBonus + 10; // +10 baseline situational

  if (roughScore >= 85 && edgePct >= 5) {
    return { recommendation: 'SE24 Elite — Strong Play', confidence: 'High', bucket: 'SE24 Elite', stars: 5 };
  }
  if (roughScore >= 75 && edgePct >= 3) {
    return { recommendation: 'Strong — Qualified Play', confidence: 'Medium-High', bucket: 'Strong', stars: 4 };
  }
  if (roughScore >= 50 && edgePct >= 1.5) {
    return { recommendation: 'Lean — Value Spot', confidence: 'Medium', bucket: 'Lean', stars: 3 };
  }
  if (edgePct >= 1.5) {
    return { recommendation: 'Monitor — Slight Edge', confidence: 'Low-Medium', bucket: 'Monitor', stars: 2 };
  }
  return { recommendation: 'Avoid — No Edge', confidence: 'Low', bucket: 'Avoid', stars: 1 };
}

/* ─── 4-SYSTEM SCORING ENGINE ─── */

/** Calculate daily numerology core from a date string */
function getDailyCore(dateStr?: string): number {
  const d = dateStr ? new Date(dateStr) : new Date();
  const digits = `${d.getFullYear()}${String(d.getMonth() + 1).padStart(2, '0')}${String(d.getDate()).padStart(2, '0')}`;
  let sum = digits.split('').reduce((s, c) => s + parseInt(c, 10), 0);
  while (sum > 9 && sum !== 11 && sum !== 22 && sum !== 33) {
    sum = String(sum).split('').reduce((s, c) => s + parseInt(c, 10), 0);
  }
  return sum;
}

/** Reduce a team name to a gematria single digit (A=1..Z=26) */
function teamGematria(name: string): number {
  let sum = 0;
  for (const ch of name.toUpperCase()) {
    const code = ch.charCodeAt(0) - 64;
    if (code >= 1 && code <= 26) sum += code;
  }
  while (sum > 9 && sum !== 11 && sum !== 22 && sum !== 33) {
    sum = String(sum).split('').reduce((s, c) => s + parseInt(c, 10), 0);
  }
  return sum;
}

/** Numerology bonus: date core alignment with team names (0–10) */
function calcNumerologyBonus(dailyCore: number, teamName: string, opponentName: string): number {
  let bonus = 0;
  const teamCore = teamGematria(teamName);
  const oppCore = teamGematria(opponentName);
  if (teamCore === dailyCore) bonus += 3;
  else if (Math.abs(teamCore - dailyCore) === 1) bonus += 1;
  // Extra if opponent is misaligned
  if (oppCore !== dailyCore && teamCore === dailyCore) bonus += 2;
  return Math.min(bonus, 10);
}

interface SystemScore {
  system: string;       // 'SE24' | 'The King' | 'The Magic' | 'The Chef'
  totalScore: number;   // 0-100
  tier: string;         // system-specific tier name
  stars: number;        // 1-5
  breakdown: {
    baseEdge: number;
    market: number;
    situational: number;
    numerology: number;
    trapStatus: string;  // 'clean' | 'moderate' | 'removed'
  };
  qualified: boolean;   // passes all filters
}

/**
 * The King (Kobe/KB24) — 100-point ML scoring
 * Base Edge (0-40) + Market (-15 to +20) + Situational (-10 to +20) + Numerology (0-10)
 */
function scoreTheKing(
  rawEdgePct: number,
  bookCount: number,
  impliedRange: number,
  isHome: boolean,
  sportKey: string,
  teamName: string,
  opponentName: string,
  dailyCore: number,
): SystemScore {
  // Base Edge (0-40): scale raw edge. 8%+ = 40, 0% = 0
  const baseEdge = Math.max(0, Math.min(40, rawEdgePct * 5));

  // Market (-15 to +20): book count + market disagreement + line value
  let market = 0;
  if (bookCount >= 6) market += 10;
  else if (bookCount >= 4) market += 6;
  else if (bookCount >= 2) market += 3;
  else market -= 5; // thin market = negative
  // Market disagreement bonus (books disagree = opportunity)
  market += Math.min(impliedRange * 60, 10);
  // Clamp
  market = Math.max(-15, Math.min(20, market));

  // Situational (-10 to +20): home advantage weighted by sport + general factors
  let situational = 0;
  const homeAdv = getHomeAdvantageBySport(sportKey);
  if (isHome) {
    situational += Math.round(homeAdv * 500); // e.g. 0.015 → +7.5
  } else {
    situational -= Math.round(homeAdv * 200); // road penalty
  }
  // More books covering = more liquid market = slight positive
  if (bookCount >= 5) situational += 3;
  situational = Math.max(-10, Math.min(20, situational));

  // Numerology bonus (0-10)
  const numerology = calcNumerologyBonus(dailyCore, teamName, opponentName);

  // Trap detection
  let trapStatus = 'clean';
  // Trap A: Sharp Divergence — if edge is positive but very thin with lots of books, might be trap
  if (rawEdgePct < 1.0 && bookCount >= 5 && impliedRange > 0.04) trapStatus = 'moderate';
  // Trap D: Price Bloat — big favorite with tiny edge
  if (rawEdgePct < 0.8 && baseEdge < 10) trapStatus = 'moderate';

  const totalScore = Math.max(0, Math.min(100, baseEdge + market + situational + numerology));

  // Auto-removal: Base Edge < 24/40, or total < 60
  const autoRemoved = baseEdge < 24 || totalScore < 60 || trapStatus === 'removed';

  // Tier mapping per Kobe v4.0 §2.1
  let tier: string;
  let stars: number;
  if (totalScore >= 85) { tier = 'KB24 Elite'; stars = 5; }
  else if (totalScore >= 75) { tier = 'Kobe Strong'; stars = 4; }
  else if (totalScore >= 65) { tier = 'Kobe Medium'; stars = 3; }
  else if (totalScore >= 60) { tier = 'Kobe Light'; stars = 2; }
  else { tier = 'Below Threshold'; stars = 1; }

  return {
    system: 'The King',
    totalScore,
    tier,
    stars,
    breakdown: { baseEdge, market, situational, numerology, trapStatus },
    qualified: !autoRemoved && totalScore >= 65,
  };
}

/**
 * The Magic (Mamba/M24) — Prop + ML scoring (9-layer simplified for available data)
 * Uses stricter thresholds, rewards market disagreement heavily
 */
function scoreTheMagic(
  rawEdgePct: number,
  bookCount: number,
  impliedRange: number,
  isHome: boolean,
  sportKey: string,
  teamName: string,
  opponentName: string,
  dailyCore: number,
): SystemScore {
  // Player Base Edge (0-30): scale edge more conservatively
  const baseEdge = Math.max(0, Math.min(30, rawEdgePct * 3.75));

  // Matchup Memory + Counterpart (0-15): approximated from market depth
  const matchupScore = bookCount >= 5 ? 10 : bookCount >= 3 ? 6 : 3;

  // Volume / Opportunity (0-13): proxy from book count + sport activity
  const volumeScore = Math.min(13, bookCount * 2);

  // Conditions / Context (-10 to +10): home/away + sport weight
  let conditions = 0;
  if (isHome) conditions += 4;
  else conditions -= 2;
  conditions = Math.max(-10, Math.min(10, conditions));

  // Hunger Index (-10 to +10): without press data, use market signal as proxy
  // Large market disagreement = books uncertain = potential hunger signal
  let hunger = 0;
  if (impliedRange > 0.05) hunger += 4; // books very spread = interesting matchup
  else if (impliedRange > 0.03) hunger += 2;
  hunger = Math.max(-10, Math.min(10, hunger));

  // Market Alignment (-12 to +10): edge quality + book coverage
  let market = 0;
  if (rawEdgePct >= 5) market += 8;
  else if (rawEdgePct >= 3) market += 5;
  else if (rawEdgePct >= 1) market += 2;
  else market -= 4;
  if (bookCount < 3) market -= 5; // thin market penalty
  market = Math.max(-12, Math.min(10, market));

  // Numerology bonus (0-5) — capped lower than King
  const numerology = Math.min(5, calcNumerologyBonus(dailyCore, teamName, opponentName));

  const rawTotal = baseEdge + matchupScore + volumeScore + conditions + hunger + market + numerology;
  const totalScore = Math.max(0, Math.min(100, rawTotal));

  // Trap detection
  let trapStatus = 'clean';
  if (rawEdgePct < 1.5 && bookCount < 3) trapStatus = 'moderate';
  if (baseEdge < 18) trapStatus = 'removed'; // Hard filter: base below 18/30

  // Tier mapping per Mamba §4
  let tier: string;
  let stars: number;
  if (totalScore >= 88) { tier = 'M24 Elite'; stars = 5; }
  else if (totalScore >= 78) { tier = 'Mamba Strong'; stars = 4; }
  else if (totalScore >= 62) { tier = 'Mamba Medium'; stars = 3; }
  else { tier = 'Below Threshold'; stars = 1; }

  const autoRemoved = trapStatus === 'removed' || totalScore < 62;

  return {
    system: 'The Magic',
    totalScore,
    tier,
    stars,
    breakdown: {
      baseEdge,
      market,
      situational: conditions + hunger + matchupScore + volumeScore,
      numerology,
      trapStatus,
    },
    qualified: !autoRemoved && totalScore >= 62,
  };
}

/**
 * The Chef (Ledger-True 2.0) — Most conservative 7-layer scoring
 * Requires market data or auto-remove. Fewer, higher-conviction plays.
 * Base (0-40) + Market (0-20) + Situational (0-20) + Numerology (0-10)
 * With trap pass/fail gate and confirmation pass/fail gate
 */
function scoreTheChef(
  rawEdgePct: number,
  bookCount: number,
  impliedRange: number,
  isHome: boolean,
  sportKey: string,
  teamName: string,
  opponentName: string,
  dailyCore: number,
): SystemScore {
  // Layer 1 — Base Edge (0-40): requires meaningful edge
  const baseEdge = Math.max(0, Math.min(40, rawEdgePct * 5));
  // Auto-fail if base below 10 (i.e. rawEdge < 2%)
  if (baseEdge < 10) {
    return {
      system: 'The Chef',
      totalScore: 0,
      tier: 'Auto-Removed',
      stars: 0,
      breakdown: { baseEdge, market: 0, situational: 0, numerology: 0, trapStatus: 'removed' },
      qualified: false,
    };
  }

  // Layer 2 — Market (0-20): MUST have market data (>=2 books) or auto-remove
  if (bookCount < 2) {
    return {
      system: 'The Chef',
      totalScore: 0,
      tier: 'Auto-Removed (No Market)',
      stars: 0,
      breakdown: { baseEdge, market: 0, situational: 0, numerology: 0, trapStatus: 'removed' },
      qualified: false,
    };
  }
  let market = 0;
  // Sharp line movement proxy: high edge with many books = sharp alignment
  if (rawEdgePct >= 5 && bookCount >= 4) market += 15;
  else if (rawEdgePct >= 3 && bookCount >= 3) market += 10;
  else if (rawEdgePct >= 2) market += 7;
  else if (rawEdgePct >= 1) market += 5;
  else market += 2;
  // Wide line variance = Trigger F → auto-remove (loosened from 0.08 to 0.12)
  if (impliedRange > 0.12) {
    return {
      system: 'The Chef',
      totalScore: 0,
      tier: 'Auto-Removed (Wide Variance)',
      stars: 0,
      breakdown: { baseEdge, market, situational: 0, numerology: 0, trapStatus: 'removed' },
      qualified: false,
    };
  }
  market = Math.min(20, market);

  // Layer 3 — Situational (0-20)
  let situational = 5; // baseline
  if (isHome) situational += 5;
  if (bookCount >= 5) situational += 3;
  // Sport-specific: MLB pitcher matchups, NHL goalie, NBA rest — approximated
  situational = Math.min(20, situational);

  // Layer 4 — Numerology bonus (0-10)
  const numerology = calcNumerologyBonus(dailyCore, teamName, opponentName);

  // Layer 5 — Trap Detection (pass/fail)
  let trapStatus = 'clean';
  // Trigger A: Hidden weakness on favorite (thin edge on heavy fav)
  if (rawEdgePct < 1.0 && baseEdge >= 25) trapStatus = 'moderate';
  // Trigger B: Statistically narrow edge treated as lock
  if (rawEdgePct < 2.0 && bookCount >= 5) {
    // Many books agree on tight line — could be noise
    if (impliedRange < 0.01) trapStatus = 'moderate';
  }

  const totalScore = Math.max(0, Math.min(100, baseEdge + market + situational + numerology));

  // Tier mapping per Ledger-True 2.0 §5
  let tier: string;
  let stars: number;
  if (totalScore >= 85) { tier = 'Chef Elite'; stars = 5; }
  else if (totalScore >= 75) { tier = 'Chef Strong'; stars = 4; }
  else if (totalScore >= 65) { tier = 'Chef Medium'; stars = 3; }
  else if (totalScore >= 55) { tier = 'Chef Light'; stars = 2; }
  else { tier = 'Below Threshold'; stars = 1; }

  // Chef qualifies at 60+ (lowered from 75 to produce real picks)
  const qualified = totalScore >= 60 && trapStatus !== 'removed';

  return {
    system: 'The Chef',
    totalScore,
    tier,
    stars,
    breakdown: { baseEdge, market, situational, numerology, trapStatus },
    qualified,
  };
}

/** Run all 4 systems on a single edge and return qualifying results */
function runAllSystems(
  rawEdgePct: number,
  bookCount: number,
  impliedRange: number,
  isHome: boolean,
  sportKey: string,
  teamName: string,
  opponentName: string,
): { systems: string[]; scores: SystemScore[]; bestTier: string; bestStars: number; bestScore: number } {
  const dailyCore = getDailyCore();

  // SE24 (existing system) — always runs
  const se24Class = classifyEdge(rawEdgePct, bookCount);
  const se24: SystemScore = {
    system: 'SE24',
    totalScore: Math.min(100, Math.round(rawEdgePct * 5 + (bookCount >= 5 ? 12 : bookCount >= 3 ? 8 : 3) + 10)),
    tier: se24Class.bucket,
    stars: se24Class.stars,
    breakdown: {
      baseEdge: Math.min(40, Math.round(rawEdgePct * 5)),
      market: bookCount >= 5 ? 12 : bookCount >= 3 ? 8 : 3,
      situational: 10,
      numerology: 0,
      trapStatus: 'clean',
    },
    qualified: rawEdgePct >= 1.5,
  };

  // The King (Kobe/KB24)
  const king = scoreTheKing(rawEdgePct, bookCount, impliedRange, isHome, sportKey, teamName, opponentName, dailyCore);

  // The Magic (Mamba/M24)
  const magic = scoreTheMagic(rawEdgePct, bookCount, impliedRange, isHome, sportKey, teamName, opponentName, dailyCore);

  // The Chef (Ledger-True 2.0)
  const chef = scoreTheChef(rawEdgePct, bookCount, impliedRange, isHome, sportKey, teamName, opponentName, dailyCore);

  const allScores = [se24, king, magic, chef];
  const qualifiedSystems = allScores.filter(s => s.qualified);
  const systemNames = qualifiedSystems.map(s => s.system);

  // Find the best result across all qualifying systems
  let bestTier = se24.tier;
  let bestStars = se24.stars;
  let bestScore = se24.totalScore;
  for (const s of qualifiedSystems) {
    if (s.totalScore > bestScore) {
      bestScore = s.totalScore;
      bestTier = s.tier;
      bestStars = s.stars;
    }
  }

  return { systems: systemNames, scores: allScores, bestTier, bestStars, bestScore };
}

/* ─── Stage 2: Process Odds Snapshots into Edges ─── */

function processOddsToEdges(
  snapshots: any[],
  sportKey: string,
  sportName: string,
): ProcessedEdge[] {
  // Group snapshots by game_id
  const gameMap = new Map<string, any[]>();
  for (const snap of snapshots) {
    const rows = gameMap.get(snap.game_id) || [];
    rows.push(snap);
    gameMap.set(snap.game_id, rows);
  }

  const edges: ProcessedEdge[] = [];

  for (const [gameId, rows] of gameMap) {
    const first = rows[0];
    const bookCount = rows.length;

    // Collect ALL moneylines per side across all books
    const homeLines: { ml: number; book: string }[] = [];
    const awayLines: { ml: number; book: string }[] = [];
    let bestHomeSpread: number | null = null;
    let bestAwaySpread: number | null = null;

    for (const row of rows) {
      if (row.moneyline_home != null) homeLines.push({ ml: row.moneyline_home, book: row.bookmaker ?? '' });
      if (row.moneyline_away != null) awayLines.push({ ml: row.moneyline_away, book: row.bookmaker ?? '' });
      bestHomeSpread = betterSpread(bestHomeSpread, row.spread_home);
      bestAwaySpread = betterSpread(bestAwaySpread, row.spread_away);
    }

    if (homeLines.length < 2 || awayLines.length < 2) continue;

    // Calculate consensus (average implied prob across all books)
    const avgHomeImplied = homeLines.reduce((s, l) => s + americanToImpliedProb(l.ml), 0) / homeLines.length;
    const avgAwayImplied = awayLines.reduce((s, l) => s + americanToImpliedProb(l.ml), 0) / awayLines.length;

    // Fair probabilities: normalize consensus and add home advantage
    const normConsensus = normalizeProbabilities(avgHomeImplied, avgAwayImplied);
    const homeAdvantage = getHomeAdvantageBySport(sportKey);
    const modelHome = Math.min(normConsensus.home + homeAdvantage, 0.95);
    const modelAway = Math.max(normConsensus.away - homeAdvantage, 0.05);

    // Find best available line per side (lowest implied prob = best for bettor)
    const bestHome = homeLines.reduce((best, cur) =>
      americanToImpliedProb(cur.ml) < americanToImpliedProb(best.ml) ? cur : best
    );
    const bestAway = awayLines.reduce((best, cur) =>
      americanToImpliedProb(cur.ml) < americanToImpliedProb(best.ml) ? cur : best
    );

    // Edge = model fair probability vs best book's implied probability
    // If model says 55% and best book implies 50%, edge = +5%
    const bestHomeImplied = americanToImpliedProb(bestHome.ml);
    const bestAwayImplied = americanToImpliedProb(bestAway.ml);
    const homeEdge = (modelHome - bestHomeImplied) * 100;
    const awayEdge = (modelAway - bestAwayImplied) * 100;

    // Also check line spread across books (market disagreement = opportunity)
    const homeImpliedRange = Math.max(...homeLines.map(l => americanToImpliedProb(l.ml))) -
                              Math.min(...homeLines.map(l => americanToImpliedProb(l.ml)));
    const awayImpliedRange = Math.max(...awayLines.map(l => americanToImpliedProb(l.ml))) -
                              Math.min(...awayLines.map(l => americanToImpliedProb(l.ml)));
    // Add half the market disagreement as edge bonus (books disagree = opportunity)
    const homeEdgeWithSpread = homeEdge + homeImpliedRange * 50;
    const awayEdgeWithSpread = awayEdge + awayImpliedRange * 50;

    const effectiveHomeEdge = Math.max(homeEdge, homeEdgeWithSpread);
    const effectiveAwayEdge = Math.max(awayEdge, awayEdgeWithSpread);

    const homeClass = classifyEdge(effectiveHomeEdge, bookCount);
    const awayClass = classifyEdge(effectiveAwayEdge, bookCount);

    // Home edge — threshold raised to 1.5% for quality filtering
    if (effectiveHomeEdge >= 1.5) {
      edges.push({
        game_id: gameId,
        sport_key: sportKey,
        commence_time: first.commence_time,
        home_team: first.home_team,
        away_team: first.away_team,
        side: 'home',
        team: first.home_team,
        market: 'h2h',
        moneyline: bestHome.ml,
        implied_pct: Math.round(bestHomeImplied * 1000) / 10,
        model_pct: Math.round(modelHome * 1000) / 10,
        edge_pct: Math.round(effectiveHomeEdge * 100) / 100,
        recommendation: homeClass.recommendation,
        confidence: homeClass.confidence,
        best_book: bestHome.book,
        spread_home: bestHomeSpread,
        spread_away: bestAwaySpread,
      });
    }

    // Away edge — same 1.5% threshold
    if (effectiveAwayEdge >= 1.5) {
      edges.push({
        game_id: gameId,
        sport_key: sportKey,
        commence_time: first.commence_time,
        home_team: first.home_team,
        away_team: first.away_team,
        side: 'away',
        team: first.away_team,
        market: 'h2h',
        moneyline: bestAway.ml,
        implied_pct: Math.round(bestAwayImplied * 1000) / 10,
        model_pct: Math.round(modelAway * 1000) / 10,
        edge_pct: Math.round(effectiveAwayEdge * 100) / 100,
        recommendation: awayClass.recommendation,
        confidence: awayClass.confidence,
        best_book: bestAway.book,
        spread_home: bestHomeSpread,
        spread_away: bestAwaySpread,
      });
    }
  }

  // Dedupe by game_id+market — keep best edge per game.
  // game_id is the API's stable key, more reliable than team-name comparison.
  const dedupMap = new Map<string, ProcessedEdge>();
  for (const edge of edges) {
    const key = `${edge.game_id}|${edge.market}`;
    const existing = dedupMap.get(key);
    if (!existing || edge.edge_pct > existing.edge_pct) {
      dedupMap.set(key, edge);
    }
  }
  return Array.from(dedupMap.values());
}

/* ─── Stage 3: Generate Alerts from Edges (4-System Engine) ─── */

function generateAlerts(
  edges: ProcessedEdge[],
  sportName: string,
  /** Map of game_id → number of bookmakers covering that game */
  bookCountMap: Map<string, number>,
  /** Map of game_id → implied probability range for home/away */
  impliedRangeMap: Map<string, { home: number; away: number }>,
): any[] {
  const alerts: any[] = [];

  for (const edge of edges) {
    // Must have at least 1.5% raw edge to even consider (tightened from 0.5%)
    if (edge.edge_pct < 1.5) continue;

    const bookCount = bookCountMap.get(edge.game_id) ?? 2;
    const ranges = impliedRangeMap.get(edge.game_id) ?? { home: 0, away: 0 };
    const impliedRange = edge.side === 'home' ? ranges.home : ranges.away;
    const isHome = edge.side === 'home';

    // Run all 4 systems
    const result = runAllSystems(
      edge.edge_pct,
      bookCount,
      impliedRange,
      isHome,
      edge.sport_key,
      edge.team,
      isHome ? edge.away_team : edge.home_team,
    );

    // Require at least 2 systems to agree for high-quality picks
    // (single-system picks are noise — multiple agreement = real signal)
    if (result.systems.length < 2) continue;

    // SE24 tier for backward compatibility
    const tier = edge.edge_pct >= 5 ? 'A'
      : edge.edge_pct >= 3 ? 'B'
      : edge.edge_pct >= 1 ? 'C'
      : 'D';

    const alertKey = `${edge.game_id}::${edge.side}::${edge.market}`;

    // Build score breakdown for all systems
    const systemBreakdowns: Record<string, any> = {};
    for (const s of result.scores) {
      if (s.qualified) {
        systemBreakdowns[s.system] = {
          score: s.totalScore,
          tier: s.tier,
          stars: s.stars,
          ...s.breakdown,
        };
      }
    }

    alerts.push({
      game_id: edge.game_id,
      sport_key: edge.sport_key,
      sport: sportName,
      side: edge.side,
      team: edge.team,
      home_team: edge.home_team,
      away_team: edge.away_team,
      market: edge.market,
      edge_pct: edge.edge_pct,
      tier,
      moneyline: edge.moneyline,
      implied_pct: edge.implied_pct,
      model_pct: edge.model_pct,
      recommendation: edge.recommendation,
      confidence: edge.confidence,
      alert_key: alertKey,
      status: 'new',
      created_at: new Date().toISOString(),
      // 4-System fields
      systems: result.systems,                    // e.g. ["SE24", "The King", "The Chef"]
      best_system_score: result.bestScore,        // highest score across systems
      best_system_tier: result.bestTier,          // tier from best-scoring system
      best_system_stars: result.bestStars,        // stars from best-scoring system
      system_count: result.systems.length,        // how many systems agree
      system_scores: systemBreakdowns,            // detailed per-system breakdown
    });
  }

  // Dedupe: for each game+market, keep only the side with the highest edge.
  // You can't have an edge on both sides of the same moneyline/spread, so the
  // model-picked side with the larger edge is the real signal; the other is
  // bookmaker juice on the opposite outcome.
  const dedupedByGame = new Map<string, any>();
  for (const alert of alerts) {
    const teams = [alert.home_team ?? '', alert.away_team ?? ''].sort().join('|');
    const key = `${teams}|${alert.market}`;
    const existing = dedupedByGame.get(key);
    if (!existing || (alert.edge_pct ?? 0) > (existing.edge_pct ?? 0)) {
      dedupedByGame.set(key, alert);
    }
  }

  return Array.from(dedupedByGame.values());
}

/* ─── Main handler ─── */

Deno.serve(async (req) => {
  try {
    const apiKey = Deno.env.get('ODDS_API_KEY');
    if (!apiKey) {
      console.error('ODDS_API_KEY is not set');
      return new Response(
        JSON.stringify({ error: 'ODDS_API_KEY not configured' }),
        { status: 500, headers: { 'Content-Type': 'application/json' } },
      );
    }

    const supabase = createClient(
      Deno.env.get('SUPABASE_URL')!,
      Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!,
    );

    // Allow filtering to specific sports via POST body
    // Options: { sports: ["baseball_mlb"], includeProps: false, maxPropsGames: 6 }
    let sportsToFetch = ALL_SPORTS;
    // Default to true so cron-triggered runs always populate player props.
    // Caller can opt out with `{ includeProps: false }`.
    let includeProps = true;
    let maxPropsGames = 6; // Conservative: max games to fetch props for per sport
    try {
      if (req.method === 'POST') {
        const body = await req.json().catch(() => ({}));
        if (body.sports && Array.isArray(body.sports)) {
          sportsToFetch = ALL_SPORTS.filter(s => body.sports.includes(s.key));
        }
        if (body.includeProps === false) includeProps = false;
        if (typeof body.maxPropsGames === 'number') maxPropsGames = Math.min(body.maxPropsGames, 12);
      }
    } catch {
      // No body or invalid JSON — fetch all sports with props on
    }

    console.log(`Pipeline starting for ${sportsToFetch.length} sports: ${sportsToFetch.map(s => s.name).join(', ')}`);

    // Global 24h cleanup: drop stale ungraded alerts AND stale player props
    // before fetching anything new. Catches off-season sports and prevents
    // the UI from leaking yesterday's data into today's view.
    {
      const yesterday = new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString();
      const { error: alertPurgeErr } = await supabase
        .from('alerts')
        .delete()
        .is('result', null)
        .lt('created_at', yesterday);
      if (alertPurgeErr) console.warn('24h alert purge error:', alertPurgeErr.message);
      else console.log('Cleaned stale ungraded alerts older than 24h');

      const { error: propPurgeErr } = await supabase
        .from('player_props')
        .delete()
        .lt('captured_at', yesterday);
      if (propPurgeErr) console.warn('24h prop purge error:', propPurgeErr.message);
      else console.log('Cleaned stale player_props older than 24h');
    }

    const results: Record<string, { rows: number; edges: number; alerts: number; error?: string }> = {};
    let totalRows = 0;
    let totalEdges = 0;
    let totalAlerts = 0;

    for (const sport of sportsToFetch) {
      try {
        // Always clear old ungraded alerts for this sport up front, BEFORE
        // any early-exit (API failure, 0 games). Otherwise stale rows leak
        // into the UI for sports that no longer have games today.
        await supabase
          .from('alerts')
          .delete()
          .eq('sport_key', sport.key)
          .is('result', null);

        // ═══════════════════════════════════════════
        // STAGE 1: Fetch from The Odds API
        // ═══════════════════════════════════════════
        const url = `${ODDS_API_BASE}/${sport.key}/odds?apiKey=${apiKey}&regions=us&markets=h2h,spreads&oddsFormat=american`;
        console.log(`[Stage 1] Fetching ${sport.name}...`);

        const response = await fetch(url);

        if (!response.ok) {
          const errText = await response.text();
          console.error(`${sport.name} API error (${response.status}): ${errText}`);
          results[sport.key] = { rows: 0, edges: 0, alerts: 0, error: `API ${response.status}` };
          continue;
        }

        // Log remaining API requests
        const remaining = response.headers.get('x-requests-remaining');
        const used = response.headers.get('x-requests-used');
        console.log(`${sport.name}: API requests used=${used}, remaining=${remaining}`);

        const games: OddsGame[] = await response.json();

        if (!games || games.length === 0) {
          console.log(`${sport.name}: No games found`);
          results[sport.key] = { rows: 0, edges: 0, alerts: 0 };
          continue;
        }

        // Transform data (same logic as n8n Code node)
        const rows: any[] = [];

        for (const game of games) {
          for (const bookmaker of game.bookmakers) {
            if (!bookmaker.markets) continue;

            const h2hMarket = bookmaker.markets.find(m => m.key === 'h2h');
            const spreadsMarket = bookmaker.markets.find(m => m.key === 'spreads');

            let moneylineHome: number | null = null;
            let moneylineAway: number | null = null;
            let spreadHome: number | null = null;
            let spreadAway: number | null = null;

            if (h2hMarket?.outcomes) {
              for (const outcome of h2hMarket.outcomes) {
                if (outcome.name === game.home_team) moneylineHome = outcome.price;
                if (outcome.name === game.away_team) moneylineAway = outcome.price;
              }
            }

            if (spreadsMarket?.outcomes) {
              for (const outcome of spreadsMarket.outcomes) {
                if (outcome.name === game.home_team) spreadHome = outcome.point ?? null;
                if (outcome.name === game.away_team) spreadAway = outcome.point ?? null;
              }
            }

            if (moneylineHome !== null && moneylineAway !== null) {
              rows.push({
                game_id: game.id,
                sports_key: game.sport_key.trim(),
                sport: sport.name,
                commence_time: game.commence_time,
                home_team: game.home_team,
                away_team: game.away_team,
                bookmaker: bookmaker.title ?? bookmaker.key,
                market: 'h2h,spreads',
                moneyline_home: moneylineHome,
                moneyline_away: moneylineAway,
                spread_home: spreadHome,
                spread_away: spreadAway,
                captured_at: new Date().toISOString(),
              });
            }
          }
        }

        // Save to odds_snapshots
        if (rows.length > 0) {
          // Delete old snapshots for this sport first (replace with fresh data)
          await supabase
            .from('odds_snapshots')
            .delete()
            .eq('sports_key', sport.key);

          // Insert in batches of 500
          const BATCH_SIZE = 500;
          for (let i = 0; i < rows.length; i += BATCH_SIZE) {
            const batch = rows.slice(i, i + BATCH_SIZE);
            const { error: insertErr } = await supabase
              .from('odds_snapshots')
              .insert(batch);

            if (insertErr) {
              console.error(`${sport.name} insert error:`, insertErr.message);
              results[sport.key] = { rows: 0, edges: 0, alerts: 0, error: insertErr.message };
              continue;
            }
          }

          console.log(`[Stage 1] ${sport.name}: ${rows.length} snapshot rows saved`);
          totalRows += rows.length;
        } else {
          console.log(`${sport.name}: No odds data to save`);
          results[sport.key] = { rows: 0, edges: 0, alerts: 0 };
          continue;
        }

        // ═══════════════════════════════════════════
        // STAGE 2: Process Edges
        // ═══════════════════════════════════════════
        console.log(`[Stage 2] Processing edges for ${sport.name}...`);
        const edges = processOddsToEdges(rows, sport.key, sport.name);
        console.log(`[Stage 2] ${sport.name}: ${edges.length} edges detected`);
        totalEdges += edges.length;

        // Build supplementary maps for 4-system scoring
        const bookCountMap = new Map<string, number>();
        const impliedRangeMap = new Map<string, { home: number; away: number }>();
        {
          const gameRows = new Map<string, any[]>();
          for (const row of rows) {
            const list = gameRows.get(row.game_id) || [];
            list.push(row);
            gameRows.set(row.game_id, list);
          }
          for (const [gid, gRows] of gameRows) {
            bookCountMap.set(gid, gRows.length);
            const hImps = gRows.filter(r => r.moneyline_home != null).map(r => americanToImpliedProb(r.moneyline_home));
            const aImps = gRows.filter(r => r.moneyline_away != null).map(r => americanToImpliedProb(r.moneyline_away));
            impliedRangeMap.set(gid, {
              home: hImps.length > 1 ? Math.max(...hImps) - Math.min(...hImps) : 0,
              away: aImps.length > 1 ? Math.max(...aImps) - Math.min(...aImps) : 0,
            });
          }
        }

        // ═══════════════════════════════════════════
        // STAGE 3: Generate Alerts (4-System Engine)
        // ═══════════════════════════════════════════
        // (Old ungraded alerts were already cleared at the top of this sport's loop.)
        console.log(`[Stage 3] Generating alerts for ${sport.name} (4-system engine)...`);
        const alerts = generateAlerts(edges, sport.name, bookCountMap, impliedRangeMap);

        if (alerts.length > 0) {
          // Upsert alerts (use alert_key for dedup)
          const { error: alertErr } = await supabase
            .from('alerts')
            .upsert(alerts, { onConflict: 'alert_key' });

          if (alertErr) {
            console.error(`${sport.name} alert insert error:`, alertErr.message);
          } else {
            console.log(`[Stage 3] ${sport.name}: ${alerts.length} alerts saved`);
          }
          totalAlerts += alerts.length;
        } else {
          console.log(`[Stage 3] ${sport.name}: No qualifying alerts`);
        }

        // ═══════════════════════════════════════════
        // STAGE 4: Player Props (optional, conservative)
        // ═══════════════════════════════════════════
        let propsCount = 0;
        if (includeProps && PROPS_SPORTS.has(sport.key)) {
          const markets = PROP_MARKETS[sport.key];
          const marketsParam = markets.join(',');
          console.log(`[Stage 4] Fetching player props for ${sport.name} (markets: ${marketsParam})...`);

          // First get events list (costs 0 requests — it's free)
          const eventsUrl = `${ODDS_API_BASE}/${sport.key}/events?apiKey=${apiKey}`;
          const eventsRes = await fetch(eventsUrl);
          if (eventsRes.ok) {
            const events: any[] = await eventsRes.json();
            // Fetch games within the next 24 hours (handles timezone edge cases)
            const now = new Date();
            const cutoff = new Date(now.getTime() + 24 * 60 * 60 * 1000);
            const todaysGames = events
              .filter((e: any) => {
                if (!e.commence_time) return false;
                const gameTime = new Date(e.commence_time);
                return gameTime >= new Date(now.getTime() - 4 * 60 * 60 * 1000) && gameTime <= cutoff;
              })
              .slice(0, maxPropsGames);

            console.log(`[Stage 4] ${sport.name}: ${todaysGames.length} games today (of ${events.length} total), fetching props...`);

            for (const event of todaysGames) {
              try {
                const propsUrl = `${ODDS_API_BASE}/${sport.key}/events/${event.id}/odds?apiKey=${apiKey}&regions=us&markets=${marketsParam}&oddsFormat=american`;
                const propsRes = await fetch(propsUrl);

                if (!propsRes.ok) {
                  console.warn(`[Stage 4] Props fetch failed for ${event.id}: ${propsRes.status}`);
                  continue;
                }

                const remaining = propsRes.headers.get('x-requests-remaining');
                console.log(`[Stage 4] Props API remaining=${remaining}`);

                const propsData: any = await propsRes.json();
                const propRows: any[] = [];

                for (const bookmaker of (propsData.bookmakers ?? [])) {
                  for (const market of (bookmaker.markets ?? [])) {
                    for (const outcome of (market.outcomes ?? [])) {
                      propRows.push({
                        game_id: event.id,
                        sport_key: sport.key,
                        sport: sport.name,
                        commence_time: event.commence_time,
                        home_team: propsData.home_team ?? event.home_team,
                        away_team: propsData.away_team ?? event.away_team,
                        bookmaker: bookmaker.title ?? bookmaker.key,
                        market: market.key,
                        player: outcome.description ?? outcome.name,
                        side: outcome.name, // 'Over' or 'Under'
                        line: outcome.point ?? null,
                        odds: outcome.price,
                        captured_at: new Date().toISOString(),
                      });
                    }
                  }
                }

                if (propRows.length > 0) {
                  const { error: propErr } = await supabase
                    .from('player_props')
                    .upsert(propRows, { onConflict: 'game_id,bookmaker,market,player,side', ignoreDuplicates: false });

                  if (propErr) {
                    console.warn(`[Stage 4] Props insert error for ${event.id}: ${propErr.message}`);
                  } else {
                    propsCount += propRows.length;
                  }
                }
              } catch (propErr: any) {
                console.warn(`[Stage 4] Props error for event ${event.id}: ${propErr.message}`);
              }
            }
            console.log(`[Stage 4] ${sport.name}: ${propsCount} prop lines saved`);
          }
        }

        results[sport.key] = { rows: rows.length, edges: edges.length, alerts: alerts.length, props: propsCount };

      } catch (sportErr: any) {
        console.error(`${sport.name} error:`, sportErr.message);
        results[sport.key] = { rows: 0, edges: 0, alerts: 0, error: sportErr.message };
      }
    }

    console.log(`✓ Pipeline complete. ${totalRows} rows, ${totalEdges} edges, ${totalAlerts} alerts across ${sportsToFetch.length} sports.`);

    return new Response(
      JSON.stringify({
        success: true,
        totalRows,
        totalEdges,
        totalAlerts,
        sports: results,
        pulledAt: new Date().toISOString(),
      }),
      { status: 200, headers: { 'Content-Type': 'application/json' } },
    );

  } catch (err: any) {
    console.error('Pull-odds pipeline error:', err);
    return new Response(
      JSON.stringify({ error: err.message }),
      { status: 500, headers: { 'Content-Type': 'application/json' } },
    );
  }
});
