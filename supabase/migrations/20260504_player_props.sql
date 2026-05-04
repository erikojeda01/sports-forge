-- Player Props table for storing prop lines from The Odds API
CREATE TABLE IF NOT EXISTS player_props (
  id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  game_id text NOT NULL,
  sport_key text NOT NULL,
  sport text NOT NULL,
  commence_time timestamptz,
  home_team text,
  away_team text,
  bookmaker text NOT NULL,
  market text NOT NULL,           -- e.g. 'pitcher_strikeouts', 'player_points'
  player text NOT NULL,           -- player name
  side text NOT NULL,             -- 'Over' or 'Under'
  line numeric,                   -- the prop line (e.g. 6.5 strikeouts)
  odds integer,                   -- American odds (e.g. -110)
  captured_at timestamptz DEFAULT now(),

  -- Dedup: one row per game+book+market+player+side
  CONSTRAINT player_props_unique UNIQUE (game_id, bookmaker, market, player, side)
);

-- Index for fast lookups
CREATE INDEX IF NOT EXISTS idx_player_props_sport ON player_props (sport_key);
CREATE INDEX IF NOT EXISTS idx_player_props_game ON player_props (game_id);
CREATE INDEX IF NOT EXISTS idx_player_props_player ON player_props (player);
CREATE INDEX IF NOT EXISTS idx_player_props_market ON player_props (market);

-- RLS: authenticated users can read, service role can write
ALTER TABLE player_props ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Authenticated users can read player_props"
  ON player_props FOR SELECT
  TO authenticated
  USING (true);

CREATE POLICY "Service role can manage player_props"
  ON player_props FOR ALL
  TO service_role
  USING (true)
  WITH CHECK (true);
