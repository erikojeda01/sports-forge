-- ============================================================
-- scored_edges: Output from the 7-layer Silent Edge scoring engine
-- Each row is a scored opportunity (game-level or prop-level)
-- ============================================================

create table if not exists public.scored_edges (
  id              uuid primary key default gen_random_uuid(),
  sport_key       text not null,                        -- e.g. 'baseball_mlb'
  game_id         text not null,                        -- from Odds API
  commence_time   timestamptz,
  home_team       text,
  away_team       text,

  -- What's being scored
  edge_type       text not null default 'game',         -- 'game', 'prop', 'total'
  player_name     text,                                 -- null for game-level edges
  market          text not null,                        -- 'h2h', 'spreads', 'totals', 'strikeouts', 'total_bases', etc.
  side            text not null,                        -- 'home', 'away', 'over', 'under'
  line            numeric,                              -- spread/total/prop line

  -- Odds data
  best_odds       integer,                              -- best American odds found
  best_book       text,                                 -- sportsbook with best odds
  implied_prob    numeric not null,                     -- implied probability from odds

  -- 7-Layer scores (each 0-100, weighted into final)
  layer1_model_edge   numeric default 0,                -- Layer 1: Model probability vs implied
  layer2_market       numeric default 0,                -- Layer 2: Market behavior / sharp money signals
  layer3_bvp          numeric default 0,                -- Layer 3: BvP matchup advantage
  layer4_sequencing   numeric default 0,                -- Layer 4: Pitcher sequencing / pitch mix
  layer5_power        numeric default 0,                -- Layer 5: HR / power projection
  layer6_lineup       numeric default 0,                -- Layer 6: Lineup construction impact
  layer7_history      numeric default 0,                -- Layer 7: Previous matchup history

  -- Composite scores
  raw_edge_pct    numeric not null default 0,           -- raw edge = model_prob - implied_prob
  confidence      integer not null default 0,           -- 0-100 composite confidence
  final_score     numeric not null default 0,           -- 0-100 weighted final score
  tier            text not null default 'PASS',         -- 'A', 'B', 'C', 'PASS'
  is_silent_lock  boolean default false,                -- passed Silent Lock elite filter

  -- Trap detection
  trap_flags      text[] default '{}',                  -- e.g. ['velocity_decline', 'bvp_reversal']
  is_trapped      boolean default false,                -- if true, edge is suppressed

  -- Metadata
  rationale       text,                                 -- human-readable explanation
  scored_at       timestamptz not null default now(),
  expires_at      timestamptz,                          -- game commence_time

  -- One scored edge per game+market+side+player
  constraint scored_edges_unique unique (game_id, market, side, player_name)
);

create index if not exists idx_scored_edges_sport on public.scored_edges (sport_key);
create index if not exists idx_scored_edges_tier on public.scored_edges (tier) where tier in ('A', 'B');
create index if not exists idx_scored_edges_lock on public.scored_edges (is_silent_lock) where is_silent_lock = true;
create index if not exists idx_scored_edges_scored on public.scored_edges (scored_at);

alter table public.scored_edges enable row level security;

create policy "Authenticated users can read scored edges"
  on public.scored_edges for select
  to authenticated
  using (true);

create policy "Service role can manage scored edges"
  on public.scored_edges for all
  to service_role
  using (true)
  with check (true);
