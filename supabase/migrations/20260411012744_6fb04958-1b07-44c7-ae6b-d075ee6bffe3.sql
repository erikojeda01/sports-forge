-- Backfill profit on graded wins missing it
-- Bet 8: $25 @ +250 → profit = 25 * (250/100) = 62.50
UPDATE user_bets SET profit = 62.50 WHERE id = 8 AND result = 'win' AND profit IS NULL;

-- Bet 9: no dollar_amount, set to 10 (1u default), odds -200 → profit = 10 * (100/200) = 5.00
UPDATE user_bets SET dollar_amount = 10, unit_amount = 1.0, profit = 5.00 WHERE id = 9 AND result = 'win' AND profit IS NULL;

-- Update bankroll: 1000 + 62.50 + 5.00 = 1067.50
UPDATE bankroll_settings SET current_bankroll = 1067.50 WHERE user_id = '0cd89d0a-5e76-48f6-974e-f6321e1244a6';