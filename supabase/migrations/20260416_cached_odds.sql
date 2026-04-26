-- ============================================================
-- cached_odds: Backend-cached odds from The Odds API
-- Polled by edge function on a schedule, served to all users.
-- This keeps API costs flat regardless of user count.
-- ============================================================

create table if not exists public.cached_odds (
  id            uuid primary key default gen_random_uuid(),
  sport_key     text not null,                    -- e.g. 'baseball_mlb', 'basketball_nba'
  game_id       text not null,                    -- The Odds API game id
  commence_time timestamptz,                      -- scheduled game start
  home_team     text,
  away_team     text,
  bookmaker     text not null,                    -- e.g. 'fanduel', 'draftkings'
  market        text not null default 'h2h',      -- h2h, spreads, totals
  outcomes      jsonb not null default '[]'::jsonb,-- [{name, price, point?}]
  last_update   timestamptz not null default now(),-- when odds were captured
  fetched_at    timestamptz not null default now(),-- when our poller ran

  -- Deduplicate: one row per game+bookmaker+market
  constraint cached_odds_unique unique (game_id, bookmaker, market)
);

-- Fast lookups by sport (dashboard loads) and staleness checks
create index if not exists idx_cached_odds_sport on public.cached_odds (sport_key);
create index if not exists idx_cached_odds_fetched on public.cached_odds (fetched_at);

-- Enable RLS — all authenticated users can read (they're paying customers)
alter table public.cached_odds enable row level security;

create policy "Authenticated users can read cached odds"
  on public.cached_odds for select
  to authenticated
  using (true);

-- Only the service_role (edge function) can write
create policy "Service role can manage cached odds"
  on public.cached_odds for all
  to service_role
  using (true)
  with check (true);

-- ============================================================
-- odds_refresh_log: Tracks each poll cycle for monitoring
-- ============================================================

create table if not exists public.odds_refresh_log (
  id          uuid primary key default gen_random_uuid(),
  started_at  timestamptz not null default now(),
  finished_at timestamptz,
  sports      text[] not null default '{}',
  credits_used int default 0,
  games_found  int default 0,
  status      text not null default 'running',  -- running, success, error
  error       text
);

alter table public.odds_refresh_log enable row level security;

create policy "Authenticated users can read refresh logs"
  on public.odds_refresh_log for select
  to authenticated
  using (true);

create policy "Service role can manage refresh logs"
  on public.odds_refresh_log for all
  to service_role
  using (true)
  with check (true);
