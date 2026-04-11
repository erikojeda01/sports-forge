
-- Backfill unit_amount for existing bets missing it
-- Tier A = 1.0 unit
UPDATE user_bets SET unit_amount = 1.0 WHERE id IN (5, 6, 8) AND unit_amount IS NULL AND tier = 'A';
