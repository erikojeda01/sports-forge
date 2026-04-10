-- Create a sequence for user_bets.id
CREATE SEQUENCE IF NOT EXISTS user_bets_id_seq;

-- Backfill existing NULL ids
UPDATE user_bets SET id = nextval('user_bets_id_seq') WHERE id IS NULL;

-- Set default so future inserts auto-generate an id
ALTER TABLE user_bets ALTER COLUMN id SET DEFAULT nextval('user_bets_id_seq');

-- Sync sequence to max existing id
SELECT setval('user_bets_id_seq', COALESCE((SELECT MAX(id) FROM user_bets), 0) + 1);