-- Clean up stale alerts with null team names (from before the fix)
-- These are the "???" entries showing in the app
DELETE FROM alerts WHERE home_team IS NULL OR away_team IS NULL;

-- Also clean up any alerts with edge_pct below the new 1.5% threshold
DELETE FROM alerts WHERE edge_pct < 1.5 AND result IS NULL;
