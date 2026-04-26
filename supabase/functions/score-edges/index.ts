/**
 * score-edges — Supabase Edge Function
 *
 * Reads cached odds from Supabase, fetches player stats from
 * MLB Stats API + BallDontLie, runs the 7-layer scoring engine,
 * and writes scored edges back to Supabase.
 *
 * Designed to run AFTER poll-odds, triggered by cron or chained.
 *
 * Environment variables:
 *   BALLDONTLIE_API_KEY  — API key for balldontlie.io
 *   SUPABASE_URL         — Auto-provided
 *   SUPABASE_SERVICE_ROLE_KEY — Auto-provided
 */

import { createClient } from 'https://esm.sh/@supabase/supabase-js@2';
import {
  scoreOpportunity,
  type OddsInput,
  type PlayerStats,
  type BvPMatchup,
  type PitcherSequencing,
  type ParkFactor,
  type LineupData,
  type ScoredEdge,
} from './scoring-engine.ts';

/* ─── Config ─── */

const MLB_STATS_BASE = 'https://statsapi.mlb.com/api/v1';
const BALLDONTLIE_BASE = 'https://api.balldontlie.io/v1';

const SPORT_LABELS: Record<string, string> = {
  'baseball_mlb': 'MLB',
  'basketball_nba': 'NBA',
  'americanfootball_nfl': 'NFL',
  'icehockey_nhl': 'NHL',
};

/* ─── MLB Stats API Helpers ─── */

async function fetchMLBSchedule(): Promise<any[]> {
  try {
    const today = new Date().toISOString().slice(0, 10);
    const res = await fetch(`${MLB_STATS_BASE}/schedule?sportId=1&date=${today}&hydrate=probablePitcher,lineups`);
    if (!res.ok) return [];
    const data = await res.json();
    return data.dates?.[0]?.games ?? [];
  } catch { return []; }
}

async function fetchMLBPlayerStats(playerId: number): Promise<PlayerStats | null> {
  try {
    const res = await fetch(`${MLB_STATS_BASE}/people/${playerId}/stats?stats=season&season=2026&group=hitting`);
    if (!res.ok) return null;
    const data = await res.json();
    const stat = data.stats?.[0]?.splits?.[0]?.stat;
    if (!stat) return null;

    return {
      name: '',
      team: '',
      avg: parseFloat(stat.avg) || 0,
      obp: parseFloat(stat.obp) || 0,
      slg: parseFloat(stat.slg) || 0,
      ops: parseFloat(stat.ops) || 0,
      hr: stat.homeRuns ?? 0,
      ab: stat.atBats ?? 0,
      hits: stat.hits ?? 0,
      rbi: stat.rbi ?? 0,
      sb: stat.stolenBases ?? 0,
      iso: (parseFloat(stat.slg) || 0) - (parseFloat(stat.avg) || 0),
    };
  } catch { return null; }
}

async function fetchMLBPitcherStats(playerId: number): Promise<PlayerStats | null> {
  try {
    const res = await fetch(`${MLB_STATS_BASE}/people/${playerId}/stats?stats=season&season=2026&group=pitching`);
    if (!res.ok) return null;
    const data = await res.json();
    const stat = data.stats?.[0]?.splits?.[0]?.stat;
    if (!stat) return null;

    return {
      name: '',
      team: '',
      era: parseFloat(stat.era) || 0,
      whip: parseFloat(stat.whip) || 0,
      k_per_9: parseFloat(stat.strikeoutsPer9Inn) || 0,
      bb_per_9: parseFloat(stat.walksPer9Inn) || 0,
      hr_per_9: parseFloat(stat.homeRunsPer9) || 0,
    };
  } catch { return null; }
}

/* ─── BallDontLie API Helpers ─── */

async function fetchBDLPlayerStats(sport: string, playerName: string, apiKey: string): Promise<PlayerStats | null> {
  try {
    const sportPath = sport === 'basketball_nba' ? 'nba' : sport === 'americanfootball_nfl' ? 'nfl' : 'nhl';
    const searchRes = await fetch(`${BALLDONTLIE_BASE}/${sportPath}/players?search=${encodeURIComponent(playerName)}`, {
      headers: { 'Authorization': apiKey },
    });
    if (!searchRes.ok) return null;
    const searchData = await searchRes.json();
    const player = searchData.data?.[0];
    if (!player) return null;

    // Get season averages
    const avgRes = await fetch(`${BALLDONTLIE_BASE}/${sportPath}/season_averages?season=2025&player_ids[]=${player.id}`, {
      headers: { 'Authorization': apiKey },
    });
    if (!avgRes.ok) return null;
    const avgData = await avgRes.json();
    const avg = avgData.data?.[0];
    if (!avg) return null;

    return {
      name: `${player.first_name} ${player.last_name}`,
      team: player.team?.full_name ?? '',
      ppg: avg.pts,
      rpg: avg.reb,
      apg: avg.ast,
      fg_pct: avg.fg_pct,
      three_pct: avg.fg3_pct,
    };
  } catch { return null; }
}

/* ─── Aggregate cached_odds into OddsInput format ─── */

function aggregateCachedOdds(rows: any[]): OddsInput[] {
  const gameMap = new Map<string, OddsInput>();

  for (const row of rows) {
    if (!gameMap.has(row.game_id)) {
      gameMap.set(row.game_id, {
        game_id: row.game_id,
        sport_key: row.sport_key,
        commence_time: row.commence_time,
        home_team: row.home_team ?? '',
        away_team: row.away_team ?? '',
        bookmakers: [],
      });
    }
    const game = gameMap.get(row.game_id)!;
    let bk = game.bookmakers.find(b => b.key === row.bookmaker);
    if (!bk) {
      bk = { key: row.bookmaker, markets: [] };
      game.bookmakers.push(bk);
    }
    bk.markets.push({ key: row.market, outcomes: row.outcomes ?? [] });
  }

  return Array.from(gameMap.values());
}

/* ─── Main Handler ─── */

Deno.serve(async (req) => {
  try {
    // ─── Auth guard: only allow cron (service_role) or authenticated users ───
    const authHeader = req.headers.get('Authorization');
    const serviceRoleKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!;

    const isServiceRole = authHeader === `Bearer ${serviceRoleKey}`;
    const isCronCall = req.headers.get('x-supabase-cron') === 'true';

    if (!isServiceRole && !isCronCall) {
      const supabaseAuth = createClient(
        Deno.env.get('SUPABASE_URL')!,
        Deno.env.get('SUPABASE_ANON_KEY') ?? serviceRoleKey,
      );
      const token = authHeader?.replace('Bearer ', '');
      if (!token) {
        return new Response(JSON.stringify({ error: 'Unauthorized' }), {
          status: 401, headers: { 'Content-Type': 'application/json' },
        });
      }
      const { data: { user }, error } = await supabaseAuth.auth.getUser(token);
      if (error || !user) {
        return new Response(JSON.stringify({ error: 'Invalid or expired token' }), {
          status: 401, headers: { 'Content-Type': 'application/json' },
        });
      }
    }

    const supabase = createClient(
      Deno.env.get('SUPABASE_URL')!,
      serviceRoleKey,
    );
    const bdlKey = Deno.env.get('BALLDONTLIE_API_KEY') ?? '';

    // 1. Read all cached odds
    const { data: cachedRows, error: fetchErr } = await supabase
      .from('cached_odds')
      .select('*');

    if (fetchErr) throw new Error(`Failed to read cached_odds: ${fetchErr.message}`);
    if (!cachedRows?.length) {
      return new Response(JSON.stringify({ status: 'skip', reason: 'No cached odds to score' }), {
        status: 200, headers: { 'Content-Type': 'application/json' },
      });
    }

    const games = aggregateCachedOdds(cachedRows);
    const allEdges: ScoredEdge[] = [];
    let statsApiCalls = 0;

    // 2. Fetch MLB schedule for pitcher/lineup data
    const mlbSchedule = await fetchMLBSchedule();
    statsApiCalls++;

    // 3. Score each game
    for (const game of games) {
      const isMLB = game.sport_key === 'baseball_mlb';

      // Find MLB game data if applicable
      let probablePitcherHome: any = null;
      let probablePitcherAway: any = null;
      let pitcherStatsHome: PlayerStats | null = null;
      let pitcherStatsAway: PlayerStats | null = null;

      if (isMLB) {
        const mlbGame = mlbSchedule.find((g: any) =>
          g.teams?.home?.team?.name?.includes(game.home_team.split(' ').pop()) ||
          g.teams?.away?.team?.name?.includes(game.away_team.split(' ').pop())
        );
        if (mlbGame) {
          probablePitcherHome = mlbGame.teams?.home?.probablePitcher;
          probablePitcherAway = mlbGame.teams?.away?.probablePitcher;

          if (probablePitcherHome?.id) {
            pitcherStatsHome = await fetchMLBPitcherStats(probablePitcherHome.id);
            statsApiCalls++;
          }
          if (probablePitcherAway?.id) {
            pitcherStatsAway = await fetchMLBPitcherStats(probablePitcherAway.id);
            statsApiCalls++;
          }
        }
      }

      // Score h2h (moneyline) markets
      for (const market of ['h2h', 'spreads', 'totals']) {
        const outcomes = game.bookmakers[0]?.markets.find(m => m.key === market)?.outcomes ?? [];

        for (const outcome of outcomes) {
          const side = outcome.name === game.home_team ? 'home'
            : outcome.name === game.away_team ? 'away'
            : outcome.name === 'Over' ? 'over'
            : outcome.name === 'Under' ? 'under'
            : outcome.name;

          const opponentStats = isMLB
            ? (side === 'home' ? pitcherStatsAway : pitcherStatsHome)
            : null;

          const edge = scoreOpportunity(game, market, outcome.name, side, {
            opponentStats: opponentStats ?? undefined,
          });

          if (edge && edge.tier !== 'PASS') {
            allEdges.push(edge);
          }
        }
      }
    }

    // 4. Write scored edges to Supabase
    if (allEdges.length > 0) {
      // Clear old scores first
      await supabase.from('scored_edges').delete().lt('scored_at', new Date(Date.now() - 2 * 60 * 60 * 1000).toISOString());

      // Upsert new scores in batches
      for (let i = 0; i < allEdges.length; i += 100) {
        const batch = allEdges.slice(i, i + 100);
        const { error: upsertErr } = await supabase
          .from('scored_edges')
          .upsert(batch, { onConflict: 'game_id,market,side,player_name' });

        if (upsertErr) {
          console.error('Upsert error:', upsertErr.message);
        }
      }
    }

    return new Response(JSON.stringify({
      status: 'success',
      edges_scored: allEdges.length,
      tier_a: allEdges.filter(e => e.tier === 'A').length,
      tier_b: allEdges.filter(e => e.tier === 'B').length,
      silent_locks: allEdges.filter(e => e.is_silent_lock).length,
      trapped: allEdges.filter(e => e.is_trapped).length,
      stats_api_calls: statsApiCalls,
      games_processed: games.length,
    }), {
      status: 200, headers: { 'Content-Type': 'application/json' },
    });

  } catch (err: any) {
    console.error('Scoring engine error:', err);
    return new Response(JSON.stringify({ error: err.message }), {
      status: 500, headers: { 'Content-Type': 'application/json' },
    });
  }
});
