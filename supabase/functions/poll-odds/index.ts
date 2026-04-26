/**
 * poll-odds — Supabase Edge Function
 *
 * Polls The Odds API for live odds across all active sports,
 * upserts results into the `cached_odds` table, and logs the run.
 *
 * Designed to be invoked on a cron schedule (every 2–5 minutes)
 * via Supabase pg_cron or an external scheduler (n8n, GitHub Actions, etc).
 *
 * Environment variables required:
 *   ODDS_API_KEY        — Your key from the-odds-api.com
 *   SUPABASE_URL        — Auto-provided by Supabase
 *   SUPABASE_SERVICE_ROLE_KEY — Auto-provided by Supabase
 */

import { createClient } from 'https://esm.sh/@supabase/supabase-js@2';

/* ─── Config ─── */

const ODDS_API_BASE = 'https://api.the-odds-api.com/v4';

// Sports to poll — maps sport_key to a readable label
const ACTIVE_SPORTS: Record<string, string> = {
  'baseball_mlb':           'MLB',
  'basketball_nba':         'NBA',
  'americanfootball_nfl':   'NFL',
  'icehockey_nhl':          'NHL',
  'soccer_usa_mls':                'Soccer (MLS)',
  'golf_pga_championship_winner':  'PGA Championship',
  'golf_masters_tournament_winner':'The Masters',
  'americanfootball_ncaaf':        'NCAAF',
  'basketball_ncaab':              'NCAAB',
};

// Markets to fetch per call — each one costs 1 credit per region
const MARKETS = ['h2h', 'spreads', 'totals'];
const REGIONS = ['us'];  // 1 region keeps costs low

/* ─── Handler ─── */

Deno.serve(async (req) => {
  try {
    // ─── Auth guard: only allow cron (service_role) or requests with valid auth ───
    const authHeader = req.headers.get('Authorization');
    const serviceRoleKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!;

    // Allow if called via pg_cron/pg_net (sends service_role key) or internal Supabase invocation
    const isServiceRole = authHeader === `Bearer ${serviceRoleKey}`;
    const isCronCall = req.headers.get('x-supabase-cron') === 'true';

    if (!isServiceRole && !isCronCall) {
      // Verify the caller is an authenticated user (for manual triggers from admin)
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

    const ODDS_API_KEY = Deno.env.get('ODDS_API_KEY');
    if (!ODDS_API_KEY) {
      return new Response(JSON.stringify({ error: 'ODDS_API_KEY not configured' }), {
        status: 500,
        headers: { 'Content-Type': 'application/json' },
      });
    }

    const supabase = createClient(
      Deno.env.get('SUPABASE_URL')!,
      serviceRoleKey,
    );

    // Start log entry
    const { data: logEntry } = await supabase
      .from('odds_refresh_log')
      .insert({ sports: Object.keys(ACTIVE_SPORTS), status: 'running' })
      .select('id')
      .single();

    const logId = logEntry?.id;
    let totalGames = 0;
    let totalCreditsUsed = 0;
    const errors: string[] = [];

    for (const [sportKey, sportLabel] of Object.entries(ACTIVE_SPORTS)) {
      try {
        const url = new URL(`${ODDS_API_BASE}/sports/${sportKey}/odds`);
        url.searchParams.set('apiKey', ODDS_API_KEY);
        url.searchParams.set('regions', REGIONS.join(','));
        url.searchParams.set('markets', MARKETS.join(','));
        url.searchParams.set('oddsFormat', 'american');

        const res = await fetch(url.toString());

        // Track credit usage from response headers
        const creditsUsed = parseInt(res.headers.get('x-requests-used') ?? '0', 10);
        const creditsRemaining = parseInt(res.headers.get('x-requests-remaining') ?? '0', 10);
        totalCreditsUsed = creditsUsed; // cumulative from API

        if (!res.ok) {
          const errText = await res.text();
          errors.push(`${sportLabel}: ${res.status} ${errText}`);
          continue;
        }

        const games = await res.json();
        totalGames += games.length;

        // Build upsert rows
        const rows: Array<Record<string, unknown>> = [];
        const now = new Date().toISOString();

        for (const game of games) {
          for (const bookmaker of game.bookmakers ?? []) {
            for (const market of bookmaker.markets ?? []) {
              rows.push({
                sport_key: sportKey,
                game_id: game.id,
                commence_time: game.commence_time,
                home_team: game.home_team,
                away_team: game.away_team,
                bookmaker: bookmaker.key,
                market: market.key,
                outcomes: market.outcomes,
                last_update: bookmaker.last_update ?? now,
                fetched_at: now,
              });
            }
          }
        }

        // Upsert in batches of 500
        for (let i = 0; i < rows.length; i += 500) {
          const batch = rows.slice(i, i + 500);
          const { error: upsertErr } = await supabase
            .from('cached_odds')
            .upsert(batch, { onConflict: 'game_id,bookmaker,market' });

          if (upsertErr) {
            errors.push(`${sportLabel} upsert: ${upsertErr.message}`);
          }
        }

        // Brief pause between sports to be nice to the API
        await new Promise(resolve => setTimeout(resolve, 200));

      } catch (err: any) {
        errors.push(`${sportLabel}: ${err.message}`);
      }
    }

    // Clean up old odds (games that started > 6 hours ago)
    const cutoff = new Date(Date.now() - 6 * 60 * 60 * 1000).toISOString();
    await supabase
      .from('cached_odds')
      .delete()
      .lt('commence_time', cutoff);

    // Update log entry
    const status = errors.length > 0 ? 'error' : 'success';
    if (logId) {
      await supabase
        .from('odds_refresh_log')
        .update({
          finished_at: new Date().toISOString(),
          credits_used: totalCreditsUsed,
          games_found: totalGames,
          status,
          error: errors.length > 0 ? errors.join('; ') : null,
        })
        .eq('id', logId);
    }

    return new Response(JSON.stringify({
      status,
      games_found: totalGames,
      credits_used: totalCreditsUsed,
      errors: errors.length > 0 ? errors : undefined,
    }), {
      status: 200,
      headers: { 'Content-Type': 'application/json' },
    });

  } catch (err: any) {
    return new Response(JSON.stringify({ error: err.message }), {
      status: 500,
      headers: { 'Content-Type': 'application/json' },
    });
  }
});
