-- Daily pick records: tracks W-L for each day's graded alerts
CREATE TABLE IF NOT EXISTS daily_records (
  id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  record_date date NOT NULL,
  sport_key text,                     -- NULL = all sports combined
  total_picks integer DEFAULT 0,
  wins integer DEFAULT 0,
  losses integer DEFAULT 0,
  pushes integer DEFAULT 0,
  win_pct numeric,
  avg_edge numeric,
  best_pick_summary text,             -- e.g. "NYY ML +4.2% edge — W"
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now(),

  CONSTRAINT daily_records_unique UNIQUE (record_date, sport_key)
);

CREATE INDEX IF NOT EXISTS idx_daily_records_date ON daily_records (record_date DESC);

-- Add result column to alerts so we can grade them
ALTER TABLE alerts ADD COLUMN IF NOT EXISTS result text;        -- 'win', 'loss', 'push', NULL=pending
ALTER TABLE alerts ADD COLUMN IF NOT EXISTS final_score text;   -- e.g. "NYY 5 - BOS 3"
ALTER TABLE alerts ADD COLUMN IF NOT EXISTS graded_at timestamptz;

-- RLS
ALTER TABLE daily_records ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Anyone can read daily_records"
  ON daily_records FOR SELECT
  TO authenticated
  USING (true);

CREATE POLICY "Service role can manage daily_records"
  ON daily_records FOR ALL
  TO service_role
  USING (true)
  WITH CHECK (true);

-- Also allow anon to read (for public record display)
CREATE POLICY "Anon can read daily_records"
  ON daily_records FOR SELECT
  TO anon
  USING (true);
