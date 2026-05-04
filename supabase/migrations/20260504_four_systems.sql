-- 4-System Scoring Engine: Add system columns to alerts table
-- Systems: SE24, The King (KB24), The Magic (M24), The Chef (Ledger-True 2.0)

-- Array of system names that qualified this pick (e.g. {"SE24","The King","The Chef"})
ALTER TABLE alerts ADD COLUMN IF NOT EXISTS systems text[] DEFAULT '{}';

-- Best score across all qualifying systems (0-100)
ALTER TABLE alerts ADD COLUMN IF NOT EXISTS best_system_score integer;

-- Tier name from the highest-scoring system
ALTER TABLE alerts ADD COLUMN IF NOT EXISTS best_system_tier text;

-- Star rating from the highest-scoring system (1-5)
ALTER TABLE alerts ADD COLUMN IF NOT EXISTS best_system_stars integer;

-- How many of the 4 systems agree on this pick
ALTER TABLE alerts ADD COLUMN IF NOT EXISTS system_count integer DEFAULT 1;

-- Detailed per-system breakdown (JSON object keyed by system name)
ALTER TABLE alerts ADD COLUMN IF NOT EXISTS system_scores jsonb DEFAULT '{}';

-- Index for filtering by system
CREATE INDEX IF NOT EXISTS idx_alerts_systems ON alerts USING GIN (systems);
CREATE INDEX IF NOT EXISTS idx_alerts_system_count ON alerts (system_count DESC);
CREATE INDEX IF NOT EXISTS idx_alerts_best_system_score ON alerts (best_system_score DESC NULLS LAST);
