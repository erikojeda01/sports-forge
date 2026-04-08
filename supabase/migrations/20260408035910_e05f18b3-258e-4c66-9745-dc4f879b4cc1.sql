ALTER TABLE public.user_bets
  ADD COLUMN IF NOT EXISTS rec_stake double precision,
  ADD COLUMN IF NOT EXISTS followed_system boolean DEFAULT true,
  ADD COLUMN IF NOT EXISTS clv_quality text,
  ADD COLUMN IF NOT EXISTS notes text;