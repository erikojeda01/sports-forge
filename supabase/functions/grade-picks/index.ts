/**
 * grade-picks — Nightly grading pipeline (runs at 1am EST via cron)
 *
 * 1. Fetches completed game scores from The Odds API
 * 2. Grades today's alerts (moneyline picks) as W/L/P
 * 3. Saves daily record summary to daily_records table
 * 4. Keeps running weekly totals
 *
 * Can also be triggered manually via POST.
 */

import { createClient } from 'npm:@supabase/supabase-js@2';

const ODDS_API_BASE = 'https://api.the-odds-api.com/v4/sports';

const ALL_SPORTS = [
  { key: 'basketball_nba', name: 'NBA' },
  { key: 'baseball_mlb', name: 'MLB' },
  { key: 'icehockey_nhl', name: 'NHL' },
  { key: 'americanfootball_nfl', name: 'NFL' },
  { key: 'soccer_epl', name: 'EPL' },
  { key: 'soccer_spain_la_liga', name: 'La Liga' },
];

interface GameScore {
  id: string;
  sport_key: string;
  home_team: string;
  away_team: string;
  commence_time: string;
  completed: boolean;
  scores: { name: string; score: string }[] | null;
}

Deno.serve(async (req) => {
  try {
    const apiKey = Deno.env.get('ODDS_API_KEY');
    if (!apiKey) {
      return new Response(JSON.stringify({ error: 'ODDS_API_KEY not configured' }), {
        status: 500,
        headers: { 'Content-Type': 'application/json' },
      });
    }

    const supabase = createClient(
      Deno.env.get('SUPABASE_URL')!,
      Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!,
    );

    // Allow override of target date via POST body
    let targetDate: string;
    try {
      if (req.method === 'POST') {
        const body = await req.json().catch(() => ({}));
        if (body.date) {
          targetDate = body.date; // "2026-05-04"
        } else {
          // Default: grade yesterday's picks (since this runs at 1am)
          const yesterday = new Date();
          yesterday.setDate(yesterday.getDate() - 1);
          targetDate = yesterday.toISOString().slice(0, 10);
        }
      } else {
        const yesterday = new Date();
        yesterday.setDate(yesterday.getDate() - 1);
        targetDate = yesterday.toISOString().slice(0, 10);
      }
    } catch {
      const yesterday = new Date();
      yesterday.setDate(yesterday.getDate() - 1);
      targetDate = yesterday.toISOString().slice(0, 10);
    }

    console.log(`Grading picks for: ${targetDate}`);

    // ═══════════════════════════════════════
    // Step 1: Get ungraded alerts for target date
    // ═══════════════════════════════════════
    const { data: ungradedAlerts, error: alertErr } = await supabase
      .from('alerts')
      .select('*')
      .is('result', null)
      .gte('created_at', `${targetDate}T00:00:00Z`)
      .lt('created_at', `${targetDate}T23:59:59Z`);

    if (alertErr) {
      console.error('Error fetching alerts:', alertErr.message);
      return new Response(JSON.stringify({ error: alertErr.message }), {
        status: 500,
        headers: { 'Content-Type': 'application/json' },
      });
    }

    if (!ungradedAlerts || ungradedAlerts.length === 0) {
      console.log('No ungraded alerts found for', targetDate);
      return new Response(JSON.stringify({
        success: true,
        message: 'No ungraded alerts',
        date: targetDate,
        graded: 0,
      }), { headers: { 'Content-Type': 'application/json' } });
    }

    console.log(`Found ${ungradedAlerts.length} ungraded alerts`);

    // ═══════════════════════════════════════
    // Step 2: Fetch scores from The Odds API
    // ═══════════════════════════════════════
    const sportKeys = [...new Set(ungradedAlerts.map((a: any) => a.sport_key))];
    const scoreMap = new Map<string, GameScore>();

    for (const sportKey of sportKeys) {
      try {
        // daysFrom=1 gets recent completed games
        const url = `${ODDS_API_BASE}/${sportKey}/scores?apiKey=${apiKey}&daysFrom=2`;
        console.log(`Fetching scores for ${sportKey}...`);
        const res = await fetch(url);

        if (!res.ok) {
          console.warn(`Scores API error for ${sportKey}: ${res.status}`);
          continue;
        }

        const remaining = res.headers.get('x-requests-remaining');
        console.log(`Scores API remaining=${remaining}`);

        const scores: GameScore[] = await res.json();
        for (const game of scores) {
          if (game.completed && game.scores) {
            scoreMap.set(game.id, game);
          }
        }
        console.log(`${sportKey}: ${scores.filter(g => g.completed).length} completed games`);
      } catch (err: any) {
        console.warn(`Error fetching scores for ${sportKey}: ${err.message}`);
      }
    }

    // ═══════════════════════════════════════
    // Step 3: Grade each alert
    // ═══════════════════════════════════════
    let wins = 0, losses = 0, pushes = 0, ungraded = 0;
    let totalEdge = 0;
    let bestPick = '';
    let bestEdge = 0;

    for (const alert of ungradedAlerts) {
      const game = scoreMap.get(alert.game_id);
      if (!game || !game.scores) {
        ungraded++;
        continue;
      }

      // Parse scores
      const homeScore = game.scores.find((s: any) => s.name === game.home_team);
      const awayScore = game.scores.find((s: any) => s.name === game.away_team);

      if (!homeScore || !awayScore) {
        ungraded++;
        continue;
      }

      const hScore = parseInt(homeScore.score, 10);
      const aScore = parseInt(awayScore.score, 10);
      const finalScore = `${game.away_team} ${aScore} - ${game.home_team} ${hScore}`;

      let result: string;
      if (alert.side === 'home') {
        result = hScore > aScore ? 'win' : hScore < aScore ? 'loss' : 'push';
      } else {
        result = aScore > hScore ? 'win' : aScore < hScore ? 'loss' : 'push';
      }

      // Update alert with result
      const { error: updateErr } = await supabase
        .from('alerts')
        .update({
          result,
          final_score: finalScore,
          graded_at: new Date().toISOString(),
        })
        .eq('id', alert.id);

      if (updateErr) {
        console.warn(`Error updating alert ${alert.id}: ${updateErr.message}`);
        continue;
      }

      if (result === 'win') wins++;
      else if (result === 'loss') losses++;
      else pushes++;

      totalEdge += alert.edge_pct ?? 0;

      // Track best pick
      if ((alert.edge_pct ?? 0) > bestEdge) {
        bestEdge = alert.edge_pct ?? 0;
        bestPick = `${alert.team} ML +${bestEdge.toFixed(1)}% edge — ${result.toUpperCase()}`;
      }
    }

    const totalGraded = wins + losses + pushes;
    const avgEdge = totalGraded > 0 ? totalEdge / totalGraded : 0;
    const winPct = (wins + losses) > 0 ? (wins / (wins + losses)) * 100 : 0;

    console.log(`Graded: ${totalGraded} (${wins}W-${losses}L-${pushes}P) | ${ungraded} unresolved`);

    // ═══════════════════════════════════════
    // Step 4: Save daily record
    // ═══════════════════════════════════════
    if (totalGraded > 0) {
      // Overall record for the day
      const { error: recordErr } = await supabase
        .from('daily_records')
        .upsert({
          record_date: targetDate,
          sport_key: null, // combined all sports
          total_picks: totalGraded,
          wins,
          losses,
          pushes,
          win_pct: Math.round(winPct * 10) / 10,
          avg_edge: Math.round(avgEdge * 100) / 100,
          best_pick_summary: bestPick,
          updated_at: new Date().toISOString(),
        }, { onConflict: 'record_date,sport_key' });

      if (recordErr) {
        console.error('Error saving daily record:', recordErr.message);
      } else {
        console.log(`Daily record saved: ${targetDate} — ${wins}W-${losses}L-${pushes}P`);
      }

      // Per-sport records
      const sportGroups = new Map<string, { w: number; l: number; p: number; edge: number; best: string; bestE: number }>();
      for (const alert of ungradedAlerts) {
        if (!alert.result && !scoreMap.has(alert.game_id)) continue;
        const game = scoreMap.get(alert.game_id);
        if (!game?.scores) continue;

        const sk = alert.sport_key ?? 'unknown';
        const group = sportGroups.get(sk) || { w: 0, l: 0, p: 0, edge: 0, best: '', bestE: 0 };

        // Re-determine result for grouping
        const homeScore = game.scores.find((s: any) => s.name === game.home_team);
        const awayScore = game.scores.find((s: any) => s.name === game.away_team);
        if (!homeScore || !awayScore) continue;
        const hS = parseInt(homeScore.score, 10);
        const aS = parseInt(awayScore.score, 10);
        let r: string;
        if (alert.side === 'home') r = hS > aS ? 'win' : hS < aS ? 'loss' : 'push';
        else r = aS > hS ? 'win' : aS < hS ? 'loss' : 'push';

        if (r === 'win') group.w++;
        else if (r === 'loss') group.l++;
        else group.p++;
        group.edge += alert.edge_pct ?? 0;

        if ((alert.edge_pct ?? 0) > group.bestE) {
          group.bestE = alert.edge_pct ?? 0;
          group.best = `${alert.team} ML +${group.bestE.toFixed(1)}% — ${r.toUpperCase()}`;
        }
        sportGroups.set(sk, group);
      }

      for (const [sk, g] of sportGroups) {
        const total = g.w + g.l + g.p;
        if (total === 0) continue;
        await supabase
          .from('daily_records')
          .upsert({
            record_date: targetDate,
            sport_key: sk,
            total_picks: total,
            wins: g.w,
            losses: g.l,
            pushes: g.p,
            win_pct: (g.w + g.l) > 0 ? Math.round((g.w / (g.w + g.l)) * 1000) / 10 : 0,
            avg_edge: Math.round((g.edge / total) * 100) / 100,
            best_pick_summary: g.best,
            updated_at: new Date().toISOString(),
          }, { onConflict: 'record_date,sport_key' });
      }
    }

    return new Response(JSON.stringify({
      success: true,
      date: targetDate,
      graded: totalGraded,
      wins,
      losses,
      pushes,
      unresolved: ungraded,
      winPct: Math.round(winPct * 10) / 10,
      avgEdge: Math.round(avgEdge * 100) / 100,
      bestPick: bestPick || null,
    }), {
      status: 200,
      headers: { 'Content-Type': 'application/json' },
    });

  } catch (err: any) {
    console.error('Grade-picks error:', err);
    return new Response(JSON.stringify({ error: err.message }), {
      status: 500,
      headers: { 'Content-Type': 'application/json' },
    });
  }
});
