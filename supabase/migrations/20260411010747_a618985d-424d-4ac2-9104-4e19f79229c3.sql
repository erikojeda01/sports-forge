-- Reset one alert to 'new' for testing
UPDATE public.alerts
SET status = 'new', viewed_at = NULL, bet_id = NULL
WHERE id = 'cacdd0f2-7a86-401d-88f2-68c024ec8d1d';

-- Initialize bankroll settings for test user
INSERT INTO public.bankroll_settings (user_id, starting_bankroll, current_bankroll, unit_size, max_units_per_bet, max_units_per_day)
VALUES ('0cd89d0a-5e76-48f6-974e-f6321e1244a6', 1000, 1000, 10, 1, 5)
ON CONFLICT (user_id) DO NOTHING;

-- Backfill dollar_amount on existing open bets
UPDATE public.user_bets
SET dollar_amount = 25
WHERE result = 'open' AND dollar_amount IS NULL;