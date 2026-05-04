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
  if (roughScore >= 60 && edgePct >= 1.5) {
    return { recommendation: 'Medium — Monitor', confidence: 'Medium', bucket: 'Medium', stars: 3 };
  }
  return { recommendation: 'Avoid — No Edge', confidence: 'Low', bucket: 'Avoid', stars: 1 };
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
    let bestHomeML: number | null = null;
    let bestAwayML: number | null = null;
    let bestHomeSpread: number | null = null;
    let bestAwaySpread: number | null = null;
    let bestHomeBook = '';
    let bestAwayBook = '';

    // Find best lines across tracked books
    for (const row of rows) {
      // Only consider tracked books for best line
      const bookName = row.bookmaker ?? '';
      const isTracked = TRACKED_BOOKS.some(b =>
        bookName.toLowerCase().includes(b.toLowerCase())
      );
      if (!isTracked && TRACKED_BOOKS.length > 0) continue;

      const prevBestHome = bestHomeML;
      bestHomeML = betterMoneyline(bestHomeML, row.moneyline_home);
      if (bestHomeML !== prevBestHome) bestHomeBook = bookName;

      const prevBestAway = bestAwayML;
      bestAwayML = betterMoneyline(bestAwayML, row.moneyline_away);
      if (bestAwayML !== prevBestAway) bestAwayBook = bookName;

      bestHomeSpread = betterSpread(bestHomeSpread, row.spread_home);
      bestAwaySpread = betterSpread(bestAwaySpread, row.spread_away);
    }

    // If no tracked book lines found, use all available
    if (bestHomeML === null || bestAwayML === null) {
      for (const row of rows) {
        const prevBestHome = bestHomeML;
        bestHomeML = betterMoneyline(bestHomeML, row.moneyline_home);
        if (bestHomeML !== prevBestHome) bestHomeBook = row.bookmaker ?? '';

        const prevBestAway = bestAwayML;
        bestAwayML = betterMoneyline(bestAwayML, row.moneyline_away);
        if (bestAwayML !== prevBestAway) bestAwayBook = row.bookmaker ?? '';

        bestHomeSpread = betterSpread(bestHomeSpread, row.spread_home);
        bestAwaySpread = betterSpread(bestAwaySpread, row.spread_away);
      }
    }

    if (bestHomeML === null || bestAwayML === null) continue;

    // Calculate implied probabilities
    const rawHomeProb = americanToImpliedProb(bestHomeML);
    const rawAwayProb = americanToImpliedProb(bestAwayML);
    const norm = normalizeProbabilities(rawHomeProb, rawAwayProb);

    // Apply home advantage model
    const homeAdvantage = getHomeAdvantageBySport(sportKey);
    const modelHome = Math.min(norm.home + homeAdvantage, 0.95);
    const modelAway = Math.max(norm.away - homeAdvantage, 0.05);

    // Calculate edge percentages
    const homeEdgePct = (modelHome - norm.home) * 100;
    const awayEdgePct = (modelAway - norm.away) * 100;

    // Note: home edge is always positive due to home advantage model
    // We also check the raw edge: if implied prob is much lower than model
    const rawHomeEdge = (modelHome - rawHomeProb) * 100;
    const rawAwayEdge = (modelAway - rawAwayProb) * 100;

    // Use the larger of the two edge calculations
    const effectiveHomeEdge = Math.max(homeEdgePct, rawHomeEdge);
    const effectiveAwayEdge = Math.max(awayEdgePct, rawAwayEdge);

    const bookCount = rows.length;
    const homeClass = classifyEdge(effectiveHomeEdge, bookCount);
    const awayClass = classifyEdge(effectiveAwayEdge, bookCount);

    // Home edge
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
        moneyline: bestHomeML,
        implied_pct: Math.round(norm.home * 1000) / 10,
        model_pct: Math.round(modelHome * 1000) / 10,
        edge_pct: Math.round(effectiveHomeEdge * 100) / 100,
        recommendation: homeClass.recommendation,
        confidence: homeClass.confidence,
        best_book: bestHomeBook,
        spread_home: bestHomeSpread,
        spread_away: bestAwaySpread,
      });
    }

    // Away edge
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
        moneyline: bestAwayML,
        implied_pct: Math.round(norm.away * 1000) / 10,
        model_pct: Math.round(modelAway * 1000) / 10,
        edge_pct: Math.round(effectiveAwayEdge * 100) / 100,
        recommendation: awayClass.recommendation,
        confidence: awayClass.confidence,
        best_book: bestAwayBook,
        spread_home: bestHomeSpread,
        spread_away: bestAwaySpread,
      });
    }
  }

  return edges;
}

/* ─── Stage 3: Generate Alerts from Edges ─── */

function generateAlerts(
  edges: ProcessedEdge[],
  sportName: string,
): any[] {
  const alerts: any[] = [];

  for (const edge of edges) {
    // SE24: only alert on edges >= 1.5% (Medium bucket minimum)
    if (edge.edge_pct < 1.5) continue;

    // SE24 tier mapping: A = SE24 Elite (5%+), B = Strong (3%+), C = Medium (1.5%+)
    const tier = edge.edge_pct >= 5 ? 'A'
      : edge.edge_pct >= 3 ? 'B'
      : 'C';

    const alertKey = `${edge.game_id}::${edge.side}::${edge.market}`;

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
    });
  }

  return alerts;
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
    // Options: { sports: ["baseball_mlb"], includeProps: true, maxPropsGames: 6 }
    let sportsToFetch = ALL_SPORTS;
    let includeProps = false;
    let maxPropsGames = 6; // Conservative: max games to fetch props for per sport
    try {
      if (req.method === 'POST') {
        const body = await req.json().catch(() => ({}));
        if (body.sports && Array.isArray(body.sports)) {
          sportsToFetch = ALL_SPORTS.filter(s => body.sports.includes(s.key));
        }
        if (body.includeProps === true) includeProps = true;
        if (typeof body.maxPropsGames === 'number') maxPropsGames = Math.min(body.maxPropsGames, 12);
      }
    } catch {
      // No body or invalid JSON — fetch all sports
    }

    console.log(`Pipeline starting for ${sportsToFetch.length} sports: ${sportsToFetch.map(s => s.name).join(', ')}`);

    const results: Record<string, { rows: number; edges: number; alerts: number; error?: string }> = {};
    let totalRows = 0;
    let totalEdges = 0;
    let totalAlerts = 0;

    for (const sport of sportsToFetch) {
      try {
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

        // ═══════════════════════════════════════════
        // STAGE 3: Generate Alerts
        // ═══════════════════════════════════════════
        console.log(`[Stage 3] Generating alerts for ${sport.name}...`);
        const alerts = generateAlerts(edges, sport.name);

        if (alerts.length > 0) {
          // Delete old alerts for this sport (replace with fresh)
          await supabase
            .from('alerts')
            .delete()
            .eq('sport_key', sport.key)
            .eq('status', 'new');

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
            // Only fetch today's games, capped at maxPropsGames
            const now = new Date();
            const todayStr = now.toISOString().slice(0, 10);
            const todaysGames = events
              .filter((e: any) => e.commence_time?.startsWith(todayStr))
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
